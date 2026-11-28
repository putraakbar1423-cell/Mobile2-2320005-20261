import { Ionicons } from "@expo/vector-icons";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const DUMMY_TRANSAKSI = [
  {
    id: "1",
    customer: "Pelanggan A",
    items: 3,
    total: "Rp 125.000",
    date: "2 jam lalu",
  },
  {
    id: "2",
    customer: "Pelanggan B",
    items: 5,
    total: "Rp 230.500",
    date: "5 jam lalu",
  },
  {
    id: "3",
    customer: "Pelanggan C",
    items: 2,
    total: "Rp 48.000",
    date: "1 hari lalu",
  },
];

export default function TransaksiScreen() {
  return (
    <SafeAreaView style={styles.container} edges={["top"]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Transaksi</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.badgeBlue}>
            <Ionicons name="cart" size={14} color="#3B82F6" />
            <Text style={styles.badgeText}>Riwayat Penjualan</Text>
          </View>
          <Text style={styles.infoTitle}>Daftar Transaksi</Text>
          <Text style={styles.infoSubtitle}>
            Pantau dan kelola transaksi penjualan harian
          </Text>
        </View>

        {/* Transaction List */}
        {DUMMY_TRANSAKSI.map((item) => (
          <View key={item.id} style={styles.transactionCard}>
            <View style={styles.transactionLeft}>
              <View style={styles.transactionIcon}>
                <Ionicons name="cart-outline" size={24} color="#6366F1" />
              </View>
              <View style={styles.transactionInfo}>
                <Text style={styles.transactionCustomer}>{item.customer}</Text>
                <Text style={styles.transactionMeta}>
                  {item.items} item • {item.date}
                </Text>
              </View>
            </View>
            <Text style={styles.transactionTotal}>{item.total}</Text>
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
  badgeBlue: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#DBEAFE",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    marginBottom: 10,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#1E40AF",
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
  transactionCard: {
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
  transactionLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    flex: 1,
  },
  transactionIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#EEF2FF",
    alignItems: "center",
    justifyContent: "center",
  },
  transactionInfo: {
    flex: 1,
  },
  transactionCustomer: {
    fontSize: 15,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  transactionMeta: {
    fontSize: 12,
    color: "#6B7280",
  },
  transactionTotal: {
    fontSize: 15,
    fontWeight: "700",
    color: "#6366F1",
  },
});
