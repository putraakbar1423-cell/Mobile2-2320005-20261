import { Ionicons } from "@expo/vector-icons";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "expo-router";
import { contactStyles } from "../styles/contactStyles";
import { getPelangganList, deletePelanggan, Pelanggan } from "../services/pelangganService";

export default function PelangganScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [pelangganList, setPelangganList] = useState<Pelanggan[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadPelangganList();
  }, []);

  const loadPelangganList = async () => {
    try {
      setLoading(true);
      const response = await getPelangganList({
        search: searchQuery || undefined,
      });
      setPelangganList(response.data);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadPelangganList();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal refresh data");
    } finally {
      setRefreshing(false);
    }
  }, [searchQuery]);

  const handleSearch = async (text: string) => {
    setSearchQuery(text);
    try {
      const response = await getPelangganList({
        search: text || undefined,
      });
      setPelangganList(response.data);
    } catch (error: any) {
      console.error("Search error:", error);
    }
  };

  const handlePelangganPress = (pelangganId: number) => {
    router.push(`/pelanggan-form?id=${pelangganId}`);
  };

  const renderPelangganCard = ({ item }: { item: Pelanggan }) => (
    <TouchableOpacity
      style={contactStyles.contactCard}
      onPress={() => handlePelangganPress(item.id)}
      activeOpacity={0.7}
    >
      <View style={contactStyles.contactHeader}>
        <View style={contactStyles.contactInfo}>
          <Text style={contactStyles.contactName}>{item.nama_pelanggan}</Text>
          
          {item.telepon && (
            <View style={contactStyles.contactDetail}>
              <Ionicons name="call-outline" size={16} color="#666" style={contactStyles.contactDetailIcon} />
              <Text style={contactStyles.contactDetailText}>{item.telepon}</Text>
            </View>
          )}
          
          {item.email && (
            <View style={contactStyles.contactDetail}>
              <Ionicons name="mail-outline" size={16} color="#666" style={contactStyles.contactDetailIcon} />
              <Text style={contactStyles.contactDetailText}>{item.email}</Text>
            </View>
          )}
          
          {item.alamat && (
            <View style={contactStyles.contactDetail}>
              <Ionicons name="location-outline" size={16} color="#666" style={contactStyles.contactDetailIcon} />
              <Text style={contactStyles.contactDetailText} numberOfLines={1}>{item.alamat}</Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={contactStyles.editButton} onPress={() => handlePelangganPress(item.id)}>
          <Ionicons name="chevron-forward" size={20} color="#999" />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <SafeAreaView style={contactStyles.container} edges={["top"]}>
        <View style={contactStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={{ marginTop: 12, color: "#666" }}>Memuat pelanggan...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={contactStyles.container} edges={["top"]}>
      {/* Header with Search */}
      <View style={contactStyles.headerContainer}>
        <View style={contactStyles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={contactStyles.searchIcon} />
          <TextInput
            style={contactStyles.searchInput}
            placeholder="Cari pelanggan..."
            value={searchQuery}
            onChangeText={handleSearch}
            placeholderTextColor="#999"
          />
        </View>
      </View>

      {/* Pelanggan List */}
      <FlatList
        data={pelangganList}
        renderItem={renderPelangganCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={contactStyles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={contactStyles.emptyContainer}>
            <Ionicons name="people-outline" size={64} color="#ccc" />
            <Text style={contactStyles.emptyText}>Belum ada pelanggan</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={contactStyles.fab}
        onPress={() => router.push('/pelanggan-form')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
