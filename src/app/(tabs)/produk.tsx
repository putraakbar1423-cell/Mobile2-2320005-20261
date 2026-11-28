import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DUMMY_PRODUK = [
  { id: "1", nama: "Minyak Goreng 2L", stok: "45 pcs", harga: "Rp 38.000" },
  { id: "2", nama: "Beras Premium 5kg", stok: "18 karung", harga: "Rp 72.500" },
  { id: "3", nama: "Gula Pasir 1kg", stok: "30 pcs", harga: "Rp 17.500" },
  { id: "4", nama: "Mie Instan", stok: "120 bungkus", harga: "Rp 2.500" },
  { id: "5", nama: "Susu UHT 1L", stok: "35 kotak", harga: "Rp 18.000" },
];

export default function ProdukScreen() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Produk</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.badgeGreen}>
            <Ionicons name="cube" size={14} color="#10B981" />
            <Text style={styles.badgeText}>Inventaris Barang</Text>
          </View>
          <Text style={styles.infoTitle}>Daftar Produk</Text>
          <Text style={styles.infoSubtitle}>
            Kelola dan pantau stok produk minimarket Anda
          </Text>
        </View>

        {/* Product List */}
        {DUMMY_PRODUK.map((item) => (
          <View key={item.id} style={styles.productCard}>
            <View style={styles.productLeft}>
              <View style={styles.productIcon}>
                <Ionicons name="cube-outline" size={24} color="#4CAF50" />
              </View>
              <View style={styles.productInfo}>
                <Text style={styles.productName}>{item.nama}</Text>
                <Text style={styles.productStock}>Stok: {item.stok}</Text>
              </View>
            </View>
            <Text style={styles.productPrice}>{item.harga}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "700",
    color: "#1F2937",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  infoCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  badgeGreen: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },
  infoTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  infoSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  productCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  productLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  productIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#F0FDF4",
    alignItems: "center",
    justifyContent: "center",
  },
  productInfo: {
    flex: 1,
  },
  productName: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  productStock: {
    fontSize: 12,
    color: "#6B7280",
  },
  productPrice: {
    fontSize: 15,
    fontWeight: "700",
    color: "#4CAF50",
  },
});
