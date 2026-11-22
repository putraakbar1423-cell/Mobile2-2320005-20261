import { homeStyles } from "../../styles/homestyles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { Alert, ScrollView, Text, TouchableOpacity, View, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { getAuthSession, UserData } from "@/services/authService";

export default function HomeScreen() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const session = await getAuthSession();
      if (session) {
        setUser(session.user);
      } else {
        // Jika tidak ada session, redirect ke login
        router.replace("/login");
      }
    } catch (error) {
      console.log("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMenuPress = (menuName: string, targetRoute?: string) => {
    if (targetRoute) {
      router.push(targetRoute as never);
    } else {
      Alert.alert(
        menuName,
        `Fitur ${menuName} siap dikembangkan pada tahapan modul berikutnya.`,
      );
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={homeStyles.safeArea}>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={{ marginTop: 10, color: "#64748B" }}>Memuat data...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
<SafeAreaView style={homeStyles.safeArea} edges={[]}>
<ScrollView
style={homeStyles.scrollContainer}
contentContainerStyle={homeStyles.scrollContent}
showsVerticalScrollIndicator={false}
>
{/* Kartu Sambutan Sederhana */}
<View style={homeStyles.welcomeCard}>
<View style={homeStyles.statusBadge}>
<Ionicons name="checkmark-circle" size={15} color="#059669" />
<Text style={homeStyles.statusBadgeText}>
Login Berhasil
</Text>
</View>
<Text style={homeStyles.greetingTitle}>Halo, Selamat Datang!</Text>
<Text style={homeStyles.greetingEmail}>
{user?.name || "User"}
</Text>
<Text style={{ fontSize: 13, color: "#64748B", marginTop: 4 }}>
{user?.email || ""}
</Text>
</View>
{/* Menu Cepat Bergaya Marketplace */}
<View style={homeStyles.menuCard}>
<View style={homeStyles.menuHeader}>
<Text style={homeStyles.menuSectionTitle}>
Layanan &amp; Menu Utama
</Text>
<Text style={homeStyles.menuSectionSubtitle}>
Pintasan cepat pengelolaan operasional minimarket
</Text>
</View>
<View style={homeStyles.menuGrid}>
{/* 1. Produk */}
<TouchableOpacity
style={homeStyles.menuItem}
activeOpacity={0.75}
onPress={() => handleMenuPress("Produk", "/produk")}
>
<View style={[homeStyles.menuIconWrapper, homeStyles.iconBgBlue]}>
<Ionicons name="cube" size={26} color="#2563EB" />
</View>
<Text style={homeStyles.menuLabel}>Produk</Text>
</TouchableOpacity>
{/* 2. Pelanggan */}
<TouchableOpacity
style={homeStyles.menuItem}
activeOpacity={0.75}
onPress={() => handleMenuPress("Pelanggan")}
>
<View
style={[homeStyles.menuIconWrapper, homeStyles.iconBgGreen]}
>
<Ionicons name="people" size={26} color="#059669" />
</View>
<Text style={homeStyles.menuLabel}>Pelanggan</Text>
</TouchableOpacity>
{/* 3. Supplier */}
<TouchableOpacity
style={homeStyles.menuItem}
activeOpacity={0.75}
onPress={() => handleMenuPress("Supplier")}
>
<View
style={[homeStyles.menuIconWrapper, homeStyles.iconBgAmber]}
>
<Ionicons name="business" size={26} color="#D97706" />
</View>
<Text style={homeStyles.menuLabel}>Supplier</Text>
</TouchableOpacity>
{/* 4. Barang Masuk */}
<TouchableOpacity
style={homeStyles.menuItem}
activeOpacity={0.75}
onPress={() => handleMenuPress("Barang Masuk")}
>
<View style={[homeStyles.menuIconWrapper, homeStyles.iconBgTeal]}>
<Ionicons name="download" size={26} color="#0D9488" />
</View>
<Text style={homeStyles.menuLabel}>Barang Masuk</Text>
</TouchableOpacity>
{/* 5. Barang Keluar */}
<TouchableOpacity
style={homeStyles.menuItem}
activeOpacity={0.75}
onPress={() => handleMenuPress("Barang Keluar")}
>
<View style={[homeStyles.menuIconWrapper, homeStyles.iconBgRose]}>
<Ionicons name="share" size={26} color="#E11D48" />
</View>
<Text style={homeStyles.menuLabel}>Barang Keluar</Text>
</TouchableOpacity>
</View>
</View>
</ScrollView>
</SafeAreaView>
);
}
