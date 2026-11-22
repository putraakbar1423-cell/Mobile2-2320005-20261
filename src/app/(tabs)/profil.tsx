import { tabStyles } from "../../styles/tabstyles";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ScrollView, Text, TouchableOpacity, View, ActivityIndicator, Alert } from "react-native";
import { getAuthSession, logoutApi, clearAuthSession, UserData } from "@/services/authService";

export default function ProfilScreen() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const session = await getAuthSession();
      if (session) {
        setUser(session.user);
      }
    } catch (error) {
      console.log("Error loading user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      "Konfirmasi Logout",
      "Apakah Anda yakin ingin keluar dari akun?",
      [
        { text: "Batal", style: "cancel" },
        {
          text: "Ya, Keluar",
          style: "destructive",
          onPress: async () => {
            setLoggingOut(true);
            try {
              const session = await getAuthSession();
              if (session?.token) {
                await logoutApi(session.token);
              }
              await clearAuthSession();
              router.replace("/login");
            } catch (error) {
              console.log("Logout error:", error);
              await clearAuthSession();
              router.replace("/login");
            } finally {
              setLoggingOut(false);
            }
          },
        },
      ]
    );
  };

  if (loading) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#F8FAFC" }}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={{ marginTop: 10, color: "#64748B" }}>Memuat profil...</Text>
      </View>
    );
  }

  return (
<ScrollView
style={tabStyles.screenContainer}
contentContainerStyle={tabStyles.scrollContent}
showsVerticalScrollIndicator={false}
>
<View style={tabStyles.card}>
<View style={tabStyles.profileAvatar}>
<Ionicons name="person" size={30} color="#2563EB" />
</View>
<Text style={tabStyles.sectionTitle}>Profil Pengguna</Text>
<Text style={tabStyles.sectionSubtitle}>
Informasi akun aktif dan pengaturan sesi aplikasi Mobile 2.
</Text>

{/* User Info */}
<View style={{ marginTop: 20, gap: 12 }}>
<View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
<Ionicons name="person-outline" size={20} color="#64748B" />
<View style={{ flex: 1 }}>
<Text style={{ fontSize: 12, color: "#64748B", marginBottom: 2 }}>Nama Lengkap</Text>
<Text style={{ fontSize: 15, color: "#0F172A", fontWeight: "600" }}>{user?.name || "-"}</Text>
</View>
</View>

<View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
<Ionicons name="mail-outline" size={20} color="#64748B" />
<View style={{ flex: 1 }}>
<Text style={{ fontSize: 12, color: "#64748B", marginBottom: 2 }}>Email</Text>
<Text style={{ fontSize: 15, color: "#0F172A", fontWeight: "600" }}>{user?.email || "-"}</Text>
</View>
</View>

<View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
<Ionicons name="phone-portrait-outline" size={20} color="#64748B" />
<View style={{ flex: 1 }}>
<Text style={{ fontSize: 12, color: "#64748B", marginBottom: 2 }}>No HP</Text>
<Text style={{ fontSize: 15, color: "#0F172A", fontWeight: "600" }}>{user?.no_hp || "-"}</Text>
</View>
</View>
</View>
</View>
<TouchableOpacity
style={tabStyles.logoutButton}
activeOpacity={0.8}
disabled={loggingOut}
onPress={handleLogout}
>
{loggingOut ? (
<ActivityIndicator color="#DC2626" />
) : (
<>
<Ionicons name="log-out-outline" size={20} color="#DC2626" />
<Text style={tabStyles.logoutButtonText}>Keluar dari Akun</Text>
</>
)}
</TouchableOpacity>
</ScrollView>
);
}
