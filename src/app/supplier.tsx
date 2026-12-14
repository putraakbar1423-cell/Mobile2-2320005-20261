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
import { getSupplierList, deleteSupplier, Supplier } from "../services/supplierService";

export default function SupplierScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [supplierList, setSupplierList] = useState<Supplier[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    loadSupplierList();
  }, []);

  const loadSupplierList = async () => {
    try {
      setLoading(true);
      const response = await getSupplierList({
        search: searchQuery || undefined,
      });
      setSupplierList(response.data);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadSupplierList();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal refresh data");
    } finally {
      setRefreshing(false);
    }
  }, [searchQuery]);

  const handleSearch = async (text: string) => {
    setSearchQuery(text);
    try {
      const response = await getSupplierList({
        search: text || undefined,
      });
      setSupplierList(response.data);
    } catch (error: any) {
      console.error("Search error:", error);
    }
  };

  const handleSupplierPress = (supplierId: number) => {
    router.push(`/supplier-form?id=${supplierId}`);
  };

  const renderSupplierCard = ({ item }: { item: Supplier }) => (
    <TouchableOpacity
      style={contactStyles.contactCard}
      onPress={() => handleSupplierPress(item.id)}
      activeOpacity={0.7}
    >
      <View style={contactStyles.contactHeader}>
        <View style={contactStyles.contactInfo}>
          <Text style={contactStyles.contactName}>{item.nama_supplier}</Text>
          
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

        <TouchableOpacity style={contactStyles.editButton} onPress={() => handleSupplierPress(item.id)}>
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
          <Text style={{ marginTop: 12, color: "#666" }}>Memuat supplier...</Text>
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
            placeholder="Cari supplier..."
            value={searchQuery}
            onChangeText={handleSearch}
            placeholderTextColor="#999"
          />
        </View>
      </View>

      {/* Supplier List */}
      <FlatList
        data={supplierList}
        renderItem={renderSupplierCard}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={contactStyles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={contactStyles.emptyContainer}>
            <Ionicons name="business-outline" size={64} color="#ccc" />
            <Text style={contactStyles.emptyText}>Belum ada supplier</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={contactStyles.fab}
        onPress={() => router.push('/supplier-form')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}
