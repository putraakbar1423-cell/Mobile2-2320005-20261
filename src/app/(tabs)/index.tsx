import { getAuthSession, UserData } from "@/services/authService";
import { Ionicons } from "@expo/vector-icons";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

// Web-safe wrapper untuk SafeAreaView
const SafeView = Platform.OS === 'web' ? View : SafeAreaView;

export default function HomeScreen() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useFocusEffect(
    useCallback(() => {
      getAuthSession().then((session) => {
        if (session) setUser(session.user);
        setLoading(false);
      });
    }, []),
  );

  const handleMenuPress = (menuName: string, targetRoute?: string) => {
    if (targetRoute) {
      router.push(targetRoute as never);
    } else {
      if (Platform.OS === 'web') {
        window.alert(`Fitur ${menuName} siap dikembangkan pada tahapan modul berikutnya.`);
      } else {
        Alert.alert(
          menuName,
          `Fitur ${menuName} siap dikembangkan pada tahapan modul berikutnya.`,
        );
      }
    }
  };

  if (loading) {
    return (
      <SafeView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Memuat data...</Text>
        </View>
      </SafeView>
    );
  }

  return (
    <SafeView style={styles.container} {...(Platform.OS !== 'web' && { edges: ["top"] })}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>Selamat Datang</Text>
          <Text style={styles.headerTitle}>Minimarket App</Text>
        </View>
        <View style={styles.headerIcons}>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="search-outline" size={24} color="#1F2937" />
          </TouchableOpacity>
          <TouchableOpacity style={styles.iconButton}>
            <Ionicons name="notifications-outline" size={24} color="#1F2937" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Card */}
        <View style={styles.welcomeCard}>
          <View style={styles.statusBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#10B981" />
            <Text style={styles.statusBadgeText}>Login Berhasil</Text>
          </View>
          <Text style={styles.greetingTitle}>Halo, Selamat Datang!</Text>
          <Text style={styles.greetingName}>{user?.name || "User"}</Text>
          <Text style={styles.greetingEmail}>{user?.email || ""}</Text>
        </View>

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Layanan & Menu Utama</Text>
            <Text style={styles.sectionSubtitle}>
              Pintasan cepat pengelolaan operasional minimarket
            </Text>
          </View>

          <View style={styles.menuGrid}>
            {/* Produk */}
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuPress("Produk", "/(tabs)/produk")}
            >
              <View style={[styles.menuIcon, { backgroundColor: "#DCFCE7" }]}>
                <Ionicons name="cube" size={28} color="#10B981" />
              </View>
              <Text style={styles.menuLabel}>Produk</Text>
            </TouchableOpacity>

            {/* Pelanggan */}
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuPress("Pelanggan", "/pelanggan")}
            >
              <View style={[styles.menuIcon, { backgroundColor: "#DBEAFE" }]}>
                <Ionicons name="people" size={28} color="#3B82F6" />
              </View>
              <Text style={styles.menuLabel}>Pelanggan</Text>
            </TouchableOpacity>

            {/* Supplier */}
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuPress("Supplier", "/supplier")}
            >
              <View style={[styles.menuIcon, { backgroundColor: "#FEF3C7" }]}>
                <Ionicons name="business" size={28} color="#F59E0B" />
              </View>
              <Text style={styles.menuLabel}>Supplier</Text>
            </TouchableOpacity>

            {/* Barang Masuk */}
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuPress("Barang Masuk")}
            >
              <View style={[styles.menuIcon, { backgroundColor: "#D1FAE5" }]}>
                <Ionicons name="download" size={28} color="#059669" />
              </View>
              <Text style={styles.menuLabel}>Barang Masuk</Text>
            </TouchableOpacity>

            {/* Barang Keluar */}
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuPress("Barang Keluar")}
            >
              <View style={[styles.menuIcon, { backgroundColor: "#FEE2E2" }]}>
                <Ionicons name="share" size={28} color="#EF4444" />
              </View>
              <Text style={styles.menuLabel}>Barang Keluar</Text>
            </TouchableOpacity>

            {/* Transaksi */}
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuPress("Transaksi", "/(tabs)/transaksi")}
            >
              <View style={[styles.menuIcon, { backgroundColor: "#E0E7FF" }]}>
                <Ionicons name="cart" size={28} color="#6366F1" />
              </View>
              <Text style={styles.menuLabel}>Transaksi</Text>
            </TouchableOpacity>

            {/* Laporan */}
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuPress("Laporan", "/(tabs)/report")}
            >
              <View style={[styles.menuIcon, { backgroundColor: "#FCE7F3" }]}>
                <Ionicons name="stats-chart" size={28} color="#EC4899" />
              </View>
              <Text style={styles.menuLabel}>Laporan</Text>
            </TouchableOpacity>

            {/* Profil */}
            <TouchableOpacity
              style={styles.menuItem}
              activeOpacity={0.7}
              onPress={() => handleMenuPress("Profil", "/(tabs)/profil")}
            >
              <View style={[styles.menuIcon, { backgroundColor: "#F3E8FF" }]}>
                <Ionicons name="person" size={28} color="#A855F7" />
              </View>
              <Text style={styles.menuLabel}>Profil</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    ...(Platform.OS === 'web' && {
      paddingTop: 0,
      maxWidth: 1200,
      marginHorizontal: 'auto' as any,
      width: '100%',
    }),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 14,
    color: "#6B7280",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: "#FFFFFF",
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
  },
  headerSubtitle: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 2,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
  },
  headerIcons: {
    flexDirection: "row",
    gap: 12,
  },
  iconButton: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  welcomeCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  statusBadge: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#DCFCE7",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginBottom: 12,
  },
  statusBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#059669",
  },
  greetingTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  greetingName: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4CAF50",
    marginBottom: 2,
  },
  greetingEmail: {
    fontSize: 13,
    color: "#6B7280",
  },
  menuSection: {
    marginBottom: 20,
  },
  sectionHeader: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
  },
  sectionSubtitle: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 18,
  },
  menuGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  menuItem: {
    width: "31%",
    aspectRatio: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  menuIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    fontSize: 12,
    fontWeight: "600",
    color: "#374151",
    textAlign: "center",
  },
});
