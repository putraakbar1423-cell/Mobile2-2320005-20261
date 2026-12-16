import { getStorageImageUrl } from "@/config/api";
import {
  clearAuthSession,
  fetchProfileApi,
  getAuthSession,
  logoutApi,
  updatePasswordApi,
  updateProfileApi,
  updateStoredUser,
  uploadProfilePhotoApi,
  UserData,
} from "@/services/authService";
import Alert from "@/components/Alert";
import { useAlert } from "@/hooks/useAlert";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  Alert as RNAlert,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024; // 5 MB

// Web-safe wrapper untuk SafeAreaView
const SafeView = Platform.OS === 'web' ? View : SafeAreaView;

export default function ProfilScreen() {
  const [user, setUser] = useState<UserData | null>(null);
  const [activeTab, setActiveTab] = useState<"profil" | "password">("profil");
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { alert, showError, showSuccess, showWarning, showInfo, hideAlert } = useAlert();
  
  console.log('ProfilScreen state:', { user: user?.name, isLoading, activeTab });

  // State Form Update Profil
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [noHp, setNoHp] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  // State Form Ganti Kata Sandi
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  // State Upload Foto Profil
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [loadingLogout, setLoadingLogout] = useState(false);

  const fillProfileForm = (u: UserData) => {
    setUser(u);
    setName(u.name || "");
    setEmail(u.email || "");
    setNoHp(u.no_hp || "");
  };

  useFocusEffect(
    useCallback(() => {
      let active = true;
      
      const loadProfile = async () => {
        setIsLoading(true);
        try {
          const session = await getAuthSession();
          
          console.log('Session data:', {
            hasSession: !!session,
            hasToken: !!session?.token,
            hasUser: !!session?.user,
            userName: session?.user?.name,
          });
          
          if (!session || !active) {
            console.log('No session found, redirecting to login');
            router.replace("/login");
            return;
          }
          
          fillProfileForm(session.user);
          setIsLoading(false);

          // Sinkronisasi dengan server
          try {
            console.log('Fetching fresh profile from server...');
            const fresh = await fetchProfileApi(session.token);
            console.log('Fresh profile received:', fresh);
            
            if (active && fresh.user) {
              fillProfileForm(fresh.user);
              await updateStoredUser(fresh.user);
            }
          } catch (fetchError: any) {
            console.error('Failed to fetch profile from server:', fetchError);
            
            // Jika error 401, token expired - force logout
            if (fetchError?.message?.includes('401') || fetchError?.message?.includes('Unauthenticated')) {
              showError("Sesi Anda telah berakhir. Silakan login kembali.");
              await clearAuthSession();
              setTimeout(() => {
                router.replace("/login");
              }, 1500);
              return;
            }
            
            // Error lain, tetap gunakan data local
            console.log('Using local session data due to fetch error');
          }
        } catch (error) {
          console.error('Profile load error:', error);
          setIsLoading(false);
          // Hanya redirect jika benar-benar tidak ada session
          if (active) {
            showError("Sesi Anda telah berakhir. Silakan login kembali.");
            setTimeout(() => {
              router.replace("/login");
            }, 1500);
          }
        }
      };

      loadProfile();

      return () => {
        active = false;
      };
    }, [showError]),
  );

  const handlePickPhoto = async (source: "camera" | "gallery") => {
    try {
      let permissionResult;
      
      // Request permissions (mobile only - web auto-handled by browser)
      if (Platform.OS !== 'web') {
        if (source === "camera") {
          permissionResult = await ImagePicker.requestCameraPermissionsAsync();
          if (!permissionResult.granted) {
            showWarning("Aplikasi memerlukan izin kamera untuk mengambil foto. Silakan aktifkan di pengaturan.");
            return;
          }
        } else {
          permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
          if (!permissionResult.granted) {
            showWarning("Aplikasi memerlukan izin galeri untuk memilih foto. Silakan aktifkan di pengaturan.");
            return;
          }
        }
      }

      const pickerOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.85,
      };

      let result;
      
      // Both web and mobile: use same API
      if (source === "camera") {
        // Web will show file picker with camera option
        // Mobile will open native camera
        result = await ImagePicker.launchCameraAsync(pickerOptions);
      } else {
        // Gallery/file picker for both platforms
        result = await ImagePicker.launchImageLibraryAsync(pickerOptions);
      }

      if (result.canceled || !result.assets || result.assets.length === 0) {
        return;
      }

      const asset = result.assets[0];
      
      if (asset.fileSize && asset.fileSize > MAX_PHOTO_BYTES) {
        showError("Ukuran foto maksimal 5 MB. Silakan pilih foto yang lebih kecil.");
        return;
      }

      await uploadPhoto(asset.uri, asset.fileName || "profile.jpg", asset.mimeType || "image/jpeg");
    } catch (error) {
      console.error("Pick photo error:", error);
      showError(
        error instanceof Error 
          ? error.message 
          : "Tidak dapat memilih foto. Silakan coba lagi."
      );
    }
  };

  const uploadPhoto = async (uri: string, fileName: string, mimeType: string) => {
    try {
      console.log('=== uploadPhoto START ===');
      console.log('URI:', uri.substring(0, 100) + '...');
      console.log('Filename:', fileName);
      console.log('MimeType:', mimeType);
      
      const session = await getAuthSession();
      
      console.log('Session check:', {
        hasSession: !!session,
        hasToken: !!session?.token,
        tokenLength: session?.token?.length,
      });
      
      if (!session?.token) {
        showError("Sesi Anda telah berakhir. Silakan login kembali.");
        setTimeout(() => router.replace("/login"), 1500);
        return;
      }

      setUploadingPhoto(true);
      
      console.log('Calling uploadProfilePhotoApi...');
      const res = await uploadProfilePhotoApi(session.token, {
        uri,
        fileName,
        mimeType,
      });

      console.log('Upload SUCCESS:', res);
      console.log('User foto field:', res.user.foto);
      if (res.user.foto) {
        console.log('Generated URL:', getStorageImageUrl(res.user.foto));
      }

      fillProfileForm(res.user);
      await updateStoredUser(res.user);
      
      showSuccess("Foto profil berhasil diperbarui ✨");
    } catch (error: any) {
      console.error('=== uploadPhoto ERROR ===');
      console.error('Error object:', error);
      console.error('Error message:', error?.message);
      console.error('Error stack:', error?.stack);
      
      // Parse error message
      let errorMessage = "Tidak dapat mengunggah foto. Silakan coba lagi.";
      
      if (error?.message) {
        if (error.message.includes('401')) {
          errorMessage = "Sesi Anda telah berakhir. Silakan login kembali.";
          await clearAuthSession();
          setTimeout(() => router.replace("/login"), 1500);
        } else if (error.message.includes('422')) {
          errorMessage = "Foto tidak valid. Pastikan ukuran < 5MB dan format JPG/PNG/WebP.";
        } else if (error.message.includes('500')) {
          errorMessage = "Server error. Silakan coba lagi nanti.";
        } else if (error.message.includes('Network')) {
          errorMessage = "Tidak dapat terhubung ke server. Periksa koneksi internet Anda.";
        } else {
          errorMessage = error.message;
        }
      }
      
      showError(errorMessage);
    } finally {
      setUploadingPhoto(false);
      console.log('=== uploadPhoto END ===');
    }
  };

  const handleUpdateProfile = async () => {
    if (!name.trim() || !email.trim()) {
      showError("Nama dan email wajib diisi");
      return;
    }

    const session = await getAuthSession();
    if (!session?.token) {
      showError("Sesi Anda telah berakhir. Silakan login kembali.");
      setTimeout(() => router.replace("/login"), 1500);
      return;
    }

    setSavingProfile(true);
    try {
      const res = await updateProfileApi(session.token, {
        name: name.trim(),
        email: email.trim(),
        no_hp: noHp.trim(),
      });

      fillProfileForm(res.user);
      await updateStoredUser(res.user);
      
      showSuccess("Profil berhasil diperbarui ✨");
    } catch (error) {
      console.error("Update profile error:", error);
      showError(
        error instanceof Error 
          ? error.message 
          : "Tidak dapat memperbarui profil. Silakan coba lagi."
      );
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      showError("Semua kolom password wajib diisi");
      return;
    }

    if (newPassword.length < 6) {
      showError("Password baru minimal 6 karakter");
      return;
    }

    if (newPassword !== confirmPassword) {
      showError("Password baru dan konfirmasi password tidak sama");
      return;
    }

    const session = await getAuthSession();
    if (!session?.token) {
      showError("Sesi Anda telah berakhir. Silakan login kembali.");
      setTimeout(() => router.replace("/login"), 1500);
      return;
    }

    setSavingPassword(true);
    try {
      await updatePasswordApi(session.token, {
        current_password: currentPassword,
        password: newPassword,
        password_confirmation: confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      
      showSuccess("Password berhasil diubah 🔐");
    } catch (error) {
      console.error("Change password error:", error);
      showError(
        error instanceof Error 
          ? error.message 
          : "Tidak dapat mengubah password. Pastikan password lama benar."
      );
    } finally {
      setSavingPassword(false);
    }
  };

  const confirmAndLogout = async () => {
    try {
      setLoadingLogout(true);
      const session = await getAuthSession();
      if (session?.token) {
        try {
          await logoutApi(session.token);
        } catch (error) {
          console.log("Logout API error:", error);
        }
      }
      await clearAuthSession();
      showInfo("Anda telah keluar. Sampai jumpa! 👋");
      setTimeout(() => {
        router.replace("/login");
      }, 1000);
    } catch (error) {
      console.log("Logout error:", error);
      await clearAuthSession();
      router.replace("/login");
    } finally {
      setLoadingLogout(false);
    }
  };

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      // Web: gunakan window.confirm
      if (window.confirm("Apakah Anda yakin ingin keluar?")) {
        confirmAndLogout();
      }
    } else {
      // Mobile: gunakan RNAlert
      RNAlert.alert(
        "Keluar dari Akun",
        "Apakah Anda yakin ingin keluar?",
        [
          {
            text: "Batal",
            style: "cancel",
          },
          {
            text: "Keluar",
            style: "destructive",
            onPress: confirmAndLogout,
          },
        ],
        { cancelable: true }
      );
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      const session = await getAuthSession();
      if (!session?.token) {
        showError("Sesi Anda telah berakhir. Silakan login kembali.");
        setTimeout(() => router.replace("/login"), 1500);
        return;
      }
      
      // Fetch fresh data from server
      const fresh = await fetchProfileApi(session.token);
      if (fresh.user) {
        fillProfileForm(fresh.user);
        await updateStoredUser(fresh.user);
        showSuccess("Profil berhasil direfresh ✨");
      }
    } catch (error: any) {
      console.error('Refresh error:', error);
      showError(
        error instanceof Error 
          ? error.message 
          : "Gagal refresh profil. Silakan coba lagi."
      );
    } finally {
      setRefreshing(false);
    }
  }, [showError, showSuccess]);

  return (
    <SafeView style={styles.container} {...(Platform.OS !== 'web' && { edges: ["top"] })}>
      <Alert
        visible={alert.visible}
        type={alert.type}
        message={alert.message}
        onDismiss={hideAlert}
      />
      
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profil Saya</Text>
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#4CAF50" />
          <Text style={styles.loadingText}>Memuat profil...</Text>
        </View>
      ) : (
        <KeyboardAvoidingView
          style={styles.keyboardView}
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          enabled={Platform.OS !== 'web'}
        >
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl 
              refreshing={refreshing} 
              onRefresh={onRefresh}
              colors={['#4CAF50']}
              tintColor="#4CAF50"
            />
          }
        >
          {/* Profile Header Card */}
          <View style={styles.profileCard}>
            {/* Avatar */}
            <View style={styles.avatarContainer}>
              {user?.foto && getStorageImageUrl(user.foto) ? (
                Platform.OS === 'web' ? (
                  <img 
                    src={getStorageImageUrl(user.foto) || undefined}
                    style={{
                      width: 90,
                      height: 90,
                      borderRadius: 45,
                      objectFit: 'cover',
                    }}
                    alt="Profile"
                  />
                ) : (
                  <Image
                    source={{ uri: getStorageImageUrl(user.foto)! }}
                    style={styles.avatarImage}
                    contentFit="cover"
                  />
                )
              ) : (
                <View style={styles.avatarPlaceholder}>
                  <Ionicons name="person" size={40} color="#4CAF50" />
                </View>
              )}
              {uploadingPhoto && (
                <View style={styles.avatarLoading}>
                  <ActivityIndicator color="#FFFFFF" size="small" />
                </View>
              )}
            </View>

            {/* User Info */}
            <Text style={styles.userName}>{user?.name || "Guest User"}</Text>
            <Text style={styles.userEmail}>{user?.email || ""}</Text>

            {/* Photo Upload Buttons */}
            <View style={styles.photoButtonsContainer}>
              <TouchableOpacity
                style={styles.photoButton}
                onPress={() => handlePickPhoto("camera")}
                disabled={uploadingPhoto}
              >
                <Ionicons name="camera" size={20} color="#4CAF50" />
                <Text style={styles.photoButtonText}>Kamera</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.photoButton}
                onPress={() => handlePickPhoto("gallery")}
                disabled={uploadingPhoto}
              >
                <Ionicons name="images" size={20} color="#4CAF50" />
                <Text style={styles.photoButtonText}>Galeri</Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.photoHint}>
              JPG/PNG/WebP | Maks 5 MB | Otomatis dikonversi ke WebP ringan
            </Text>
          </View>

          {/* Tab Selector */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[styles.tab, activeTab === "profil" && styles.tabActive]}
              onPress={() => setActiveTab("profil")}
            >
              <Ionicons
                name="person-circle-outline"
                size={18}
                color={activeTab === "profil" ? "#4CAF50" : "#9CA3AF"}
              />
              <Text
                style={[
                  styles.tabText,
                  activeTab === "profil" && styles.tabTextActive,
                ]}
              >
                Edit Profil
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === "password" && styles.tabActive,
              ]}
              onPress={() => setActiveTab("password")}
            >
              <Ionicons
                name="key-outline"
                size={18}
                color={activeTab === "password" ? "#4CAF50" : "#9CA3AF"}
              />
              <Text
                style={[
                  styles.tabText,
                  activeTab === "password" && styles.tabTextActive,
                ]}
              >
                Ganti Password
              </Text>
            </TouchableOpacity>
          </View>

          {/* Form Content */}
          {activeTab === "profil" ? (
            <View style={styles.formCard}>
              {/* Nama */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nama Lengkap</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="person-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    style={styles.input}
                    placeholder="Nama lengkap Anda"
                    placeholderTextColor="#D1D5DB"
                    value={name}
                    onChangeText={setName}
                    editable={!savingProfile}
                  />
                </View>
              </View>

              {/* Email */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="mail-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    style={styles.input}
                    placeholder="email@example.com"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    value={email}
                    onChangeText={setEmail}
                    editable={!savingProfile}
                  />
                </View>
              </View>

              {/* No HP */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Nomor HP</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="call-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    style={styles.input}
                    placeholder="08123456789"
                    placeholderTextColor="#D1D5DB"
                    keyboardType="phone-pad"
                    value={noHp}
                    onChangeText={setNoHp}
                    editable={!savingProfile}
                  />
                </View>
              </View>

              {/* Save Button */}
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  savingProfile && styles.saveButtonDisabled,
                ]}
                onPress={handleUpdateProfile}
                disabled={savingProfile}
              >
                {savingProfile ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Ionicons name="checkmark-circle" size={20} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>Simpan Perubahan</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.formCard}>
              {/* Current Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password Saat Ini</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="lock-closed-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    style={styles.input}
                    placeholder="Masukkan password saat ini"
                    placeholderTextColor="#D1D5DB"
                    secureTextEntry={!showCurrent}
                    autoCapitalize="none"
                    value={currentPassword}
                    onChangeText={setCurrentPassword}
                    editable={!savingPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowCurrent(!showCurrent)}
                    style={styles.eyeButton}
                  >
                    <Ionicons
                      name={showCurrent ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* New Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password Baru</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons name="key-outline" size={20} color="#9CA3AF" />
                  <TextInput
                    style={styles.input}
                    placeholder="Min. 6 karakter"
                    placeholderTextColor="#D1D5DB"
                    secureTextEntry={!showNew}
                    autoCapitalize="none"
                    value={newPassword}
                    onChangeText={setNewPassword}
                    editable={!savingPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowNew(!showNew)}
                    style={styles.eyeButton}
                  >
                    <Ionicons
                      name={showNew ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Confirm Password */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Konfirmasi Password Baru</Text>
                <View style={styles.inputWrapper}>
                  <Ionicons
                    name="checkmark-circle-outline"
                    size={20}
                    color="#9CA3AF"
                  />
                  <TextInput
                    style={styles.input}
                    placeholder="Ketik ulang password baru"
                    placeholderTextColor="#D1D5DB"
                    secureTextEntry={!showConfirm}
                    autoCapitalize="none"
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    editable={!savingPassword}
                  />
                  <TouchableOpacity
                    onPress={() => setShowConfirm(!showConfirm)}
                    style={styles.eyeButton}
                  >
                    <Ionicons
                      name={showConfirm ? "eye-off-outline" : "eye-outline"}
                      size={20}
                      color="#9CA3AF"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Save Password Button */}
              <TouchableOpacity
                style={[
                  styles.saveButton,
                  savingPassword && styles.saveButtonDisabled,
                ]}
                onPress={handleChangePassword}
                disabled={savingPassword}
              >
                {savingPassword ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <>
                    <Ionicons name="shield-checkmark" size={20} color="#FFFFFF" />
                    <Text style={styles.saveButtonText}>Ubah Password</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {/* Logout Button */}
          <TouchableOpacity
            style={styles.logoutButton}
            onPress={handleLogout}
            disabled={loadingLogout}
          >
            {loadingLogout ? (
              <ActivityIndicator color="#EF4444" size="small" />
            ) : (
              <>
                <Ionicons name="log-out-outline" size={20} color="#EF4444" />
                <Text style={styles.logoutText}>Keluar dari Akun</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
      )}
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
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
  },
  profileCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  avatarContainer: {
    position: "relative",
    marginBottom: 12,
  },
  avatarImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
  },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#F0FDF4",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "#4CAF50",
  },
  avatarLoading: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    borderRadius: 45,
    justifyContent: "center",
    alignItems: "center",
  },
  photoButtonsContainer: {
    flexDirection: "row",
    gap: 12,
    marginTop: 16,
    width: "100%",
  },
  photoButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#F0FDF4",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#4CAF50",
  },
  photoButtonText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#4CAF50",
  },
  photoHint: {
    fontSize: 11,
    color: "#9CA3AF",
    textAlign: "center",
    marginTop: 8,
  },
  userName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 4,
    textAlign: "center",
  },
  userEmail: {
    fontSize: 13,
    color: "#6B7280",
    textAlign: "center",
  },
  tabContainer: {
    flexDirection: "row",
    backgroundColor: "#E5E7EB",
    borderRadius: 12,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingVertical: 10,
    borderRadius: 10,
  },
  tabActive: {
    backgroundColor: "#FFFFFF",
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#6B7280",
  },
  tabTextActive: {
    color: "#4CAF50",
    fontWeight: "700",
  },
  formCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  inputGroup: {
    marginBottom: 14,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 10,
    paddingHorizontal: 12,
    height: 46,
    gap: 10,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: "#111827",
  },
  eyeButton: {
    padding: 4,
  },
  saveButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#4CAF50",
    borderRadius: 10,
    height: 46,
    marginTop: 6,
    shadowColor: "#4CAF50",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderColor: "#FEE2E2",
    borderRadius: 10,
    paddingVertical: 12,
  },
  logoutText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#EF4444",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: "#6B7280",
  },
});
