import { Ionicons } from "@expo/vector-icons";
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  TextInput, 
  Image,
  ActivityIndicator,
  RefreshControl,
  Alert
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState, useEffect, useCallback } from "react";
import { useRouter } from "expo-router";
import { Picker } from "@react-native-picker/picker";
import { produkStyles } from "../../styles/produkStyles";
import { getProdukList, getReferensi, deleteProduk, Produk, Kategori } from "../../services/produkService";

export default function ProdukScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [produkList, setProdukList] = useState<Produk[]>([]);
  const [kategoriList, setKategoriList] = useState<Kategori[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedKategori, setSelectedKategori] = useState<number | null>(null);

  // Load data on mount
  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([loadProdukList(), loadReferensi()]);
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal memuat data");
    } finally {
      setLoading(false);
    }
  };

  const loadProdukList = async () => {
    try {
      const response = await getProdukList({
        search: searchQuery || undefined,
        kategori_id: selectedKategori || undefined,
      });
      setProdukList(response.data);
    } catch (error: any) {
      throw error;
    }
  };

  const loadReferensi = async () => {
    try {
      const response = await getReferensi();
      setKategoriList(response.kategori);
    } catch (error: any) {
      console.error("Failed to load referensi:", error);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await loadProdukList();
    } catch (error: any) {
      Alert.alert("Error", error.message || "Gagal refresh data");
    } finally {
      setRefreshing(false);
    }
  }, [searchQuery, selectedKategori]);

  const handleSearch = async (text: string) => {
    setSearchQuery(text);
    try {
      const response = await getProdukList({
        search: text || undefined,
        kategori_id: selectedKategori || undefined,
      });
      setProdukList(response.data);
    } catch (error: any) {
      console.error("Search error:", error);
    }
  };

  const handleKategoriFilter = async (kategoriId: number | null) => {
    setSelectedKategori(kategoriId);
    try {
      const response = await getProdukList({
        search: searchQuery || undefined,
        kategori_id: kategoriId || undefined,
      });
      setProdukList(response.data);
    } catch (error: any) {
      console.error("Filter error:", error);
    }
  };

  const handleProdukPress = (produkId: number) => {
    router.push(`/produk-form?id=${produkId}`);
  };

  const formatPrice = (price: string | number) => {
    const numPrice = typeof price === 'string' ? parseFloat(price) : price;
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(numPrice);
  };

  const renderProductCard = ({ item }: { item: Produk }) => {
    const stok = item.stok?.jumlah_stok || 0;
    const isOutOfStock = stok === 0;

    return (
      <TouchableOpacity
        style={produkStyles.productCard}
        onPress={() => handleProdukPress(item.id)}
        activeOpacity={0.7}
      >
        <Image
          source={
            item.gambar_url 
              ? { uri: item.gambar_url }
              : require('../../../assets/images/icon.png')
          }
          style={produkStyles.productImage}
          resizeMode="cover"
        />
        {!item.gambar_url && (
          <View style={[produkStyles.productImage, produkStyles.placeholderImage]}>
            <Ionicons name="image-outline" size={48} color="#999" />
          </View>
        )}
        
        <View style={produkStyles.productInfo}>
          <Text style={produkStyles.productName} numberOfLines={2}>
            {item.nama_produk}
          </Text>
          <Text style={produkStyles.productCategory} numberOfLines={1}>
            {item.kategori?.nama_kategori}
          </Text>
          <View style={produkStyles.productFooter}>
            <Text style={produkStyles.productPrice}>
              {formatPrice(item.harga)}
            </Text>
            <View style={[
              produkStyles.stockBadge,
              isOutOfStock && produkStyles.outOfStockBadge
            ]}>
              <Text style={produkStyles.stockBadgeText}>
                {stok} {item.satuan?.nama_satuan}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={produkStyles.container} edges={["top"]}>
        <View style={produkStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={{ marginTop: 12, color: "#666" }}>Memuat produk...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={produkStyles.container} edges={["top"]}>
      {/* Header with Search & Filter */}
      <View style={produkStyles.headerContainer}>
        <View style={produkStyles.searchContainer}>
          <Ionicons name="search" size={20} color="#666" style={produkStyles.searchIcon} />
          <TextInput
            style={produkStyles.searchInput}
            placeholder="Cari produk..."
            value={searchQuery}
            onChangeText={handleSearch}
            placeholderTextColor="#999"
          />
        </View>
        
        <View style={produkStyles.filterRow}>
          <View style={produkStyles.filterPicker}>
            <Picker
              selectedValue={selectedKategori}
              onValueChange={handleKategoriFilter}
            >
              <Picker.Item label="Semua Kategori" value={null} />
              {kategoriList.map((kat) => (
                <Picker.Item key={kat.id} label={kat.nama_kategori} value={kat.id} />
              ))}
            </Picker>
          </View>
        </View>
      </View>

      {/* Product List */}
      <FlatList
        data={produkList}
        renderItem={renderProductCard}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={produkStyles.listContent}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={produkStyles.emptyContainer}>
            <Ionicons name="cube-outline" size={64} color="#ccc" />
            <Text style={produkStyles.emptyText}>Belum ada produk</Text>
          </View>
        }
      />

      {/* Floating Action Button */}
      <TouchableOpacity
        style={produkStyles.fab}
        onPress={() => router.push('/produk-form')}
        activeOpacity={0.8}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

