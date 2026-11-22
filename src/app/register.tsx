import { useState } from "react";
import {
View,
Text,
TextInput,
TouchableOpacity,
KeyboardAvoidingView,
Platform,
ScrollView,
Alert,
ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { authStyles, authStylesExtended } from "../styles/authstyles";
import { registerApi, saveAuthSession } from "@/services/authService";
export default function RegisterScreen() {
const [nama, setNama] = useState("");
const [email, setEmail] = useState("");
const [noHp, setNoHp] = useState("");
const [password, setPassword] = useState("");
const [confirmPassword, setConfirmPassword] = useState("");
const [showPassword, setShowPassword] = useState(false);
const [showConfirm, setShowConfirm] = useState(false);
const [loading, setLoading] = useState(false);
const [errorMessage, setErrorMessage] = useState<string | null>(null);
const [focusedField, setFocusedField] = useState<
"nama" | "email" | "no_hp" | "password" | "confirm" | null
>(null);
const handleRegister = async () => {
  setErrorMessage(null); // Reset error message
  
  if (!nama.trim() || !email.trim() || !noHp.trim() || !password.trim() || !confirmPassword.trim()) {
    setErrorMessage("Semua kolom formulir wajib diisi.");
    return;
  }
  
  if (password.length < 6) {
    setErrorMessage("Kata sandi minimal terdiri dari 6 karakter.");
    return;
  }
  
  if (password !== confirmPassword) {
    setErrorMessage("Konfirmasi kata sandi tidak sama dengan kata sandi.");
    return;
  }

  setLoading(true);
  try {
    console.log("Attempting register...", { nama, email, noHp });
    const result = await registerApi({
      name: nama.trim(),
      email: email.trim(),
      no_hp: noHp.trim(),
      password,
      password_confirmation: confirmPassword,
    });

    console.log("Register successful:", result);
    
    // Auto login setelah register berhasil
    await saveAuthSession(result.user, result.token);
    
    // Redirect ke home
    router.replace("/(tabs)/home");
  } catch (error) {
    console.log("Register error:", error);
    const message =
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan saat mendaftar.";
    
    console.log("Setting error message:", message);
    setErrorMessage(message);
  } finally {
    setLoading(false);
  }
};
return (
<SafeAreaView style={authStyles.safeArea}>
<KeyboardAvoidingView
style={authStyles.flexContainer}
behavior={Platform.OS === "ios" ? "padding" : "height"}
>
<ScrollView
contentContainerStyle={authStyles.scrollContent}
keyboardShouldPersistTaps="handled"
showsVerticalScrollIndicator={false}
>
{/* Tombol Kembali Kustom */}
<TouchableOpacity style={authStyles.topBackButton} onPress={() => router.back()}>
<Ionicons name="arrow-back" size={20} color="#0F172A" />
</TouchableOpacity>
<View style={authStyles.headerArea}>
<View style={authStyles.logoBadge}>
<Ionicons name="person-add" size={28} color="#2563EB" />
</View>
<Text style={authStyles.title}>Buat Akun Baru</Text>
<Text style={authStyles.subtitle}>
Lengkapi data diri Anda untuk mendaftarkan akun baru
</Text>
</View>

{/* Error Message Banner */}
{errorMessage && (
<View
style={{
backgroundColor: "#FEE2E2",
borderLeftWidth: 4,
borderLeftColor: "#DC2626",
padding: 14,
borderRadius: 12,
marginBottom: 16,
flexDirection: "row",
alignItems: "center",
}}
>
<Ionicons name="alert-circle" size={22} color="#DC2626" />
<Text
style={{
flex: 1,
marginLeft: 10,
fontSize: 13.5,
color: "#991B1B",
lineHeight: 20,
}}
>
{errorMessage}
</Text>
<TouchableOpacity onPress={() => setErrorMessage(null)}>
<Ionicons name="close" size={20} color="#991B1B" />
</TouchableOpacity>
</View>
)}

<View style={authStyles.card}>
{/* Nama Lengkap */}
<View style={authStyles.formGroup}>
<Text style={authStyles.label}>Nama Lengkap</Text>
<View
style={[
authStyles.inputWrapper,
focusedField === "nama" && authStyles.inputWrapperFocused,
]}
>
<Ionicons
name="person-outline"
size={20}
color={focusedField === "nama" ? "#2563EB" : "#64748B"}
style={authStyles.inputIcon}
/>
<TextInput
style={authStyles.input}
placeholder="Contoh: Muhammad Rizki"
placeholderTextColor="#94A3B8"
value={nama}
onChangeText={setNama}
onFocus={() => setFocusedField("nama")}
onBlur={() => setFocusedField(null)}
editable={!loading}
/>
</View>
</View>
{/* Email */}
<View style={authStyles.formGroup}>
<Text style={authStyles.label}>Alamat Email</Text>
<View
style={[
authStyles.inputWrapper,
focusedField === "email" && authStyles.inputWrapperFocused,
]}
>
<Ionicons
name="mail-outline"
size={20}
color={focusedField === "email" ? "#2563EB" : "#64748B"}
style={authStyles.inputIcon}
/>
<TextInput
style={authStyles.input}
placeholder="nama@kampus.ac.id"
placeholderTextColor="#94A3B8"
keyboardType="email-address"
autoCapitalize="none"
value={email}
onChangeText={setEmail}
onFocus={() => setFocusedField("email")}
onBlur={() => setFocusedField(null)}
editable={!loading}
/>
</View>
</View>

{/* No HP */}
<View style={authStyles.formGroup}>
<Text style={authStyles.label}>Nomor HP</Text>
<View
style={[
authStyles.inputWrapper,
focusedField === "no_hp" && authStyles.inputWrapperFocused,
]}
>
<Ionicons
name="phone-portrait-outline"
size={20}
color={focusedField === "no_hp" ? "#2563EB" : "#64748B"}
style={authStyles.inputIcon}
/>
<TextInput
style={authStyles.input}
placeholder="Contoh: 081234567890"
placeholderTextColor="#94A3B8"
keyboardType="phone-pad"
value={noHp}
onChangeText={setNoHp}
onFocus={() => setFocusedField("no_hp")}
onBlur={() => setFocusedField(null)}
editable={!loading}
/>
</View>
</View>

{/* Password */}
<View style={authStyles.formGroup}>
<Text style={authStyles.label}>Kata Sandi</Text>
<View
style={[
authStyles.inputWrapper,
focusedField === "password" && authStyles.inputWrapperFocused,
]}
>
<Ionicons
name="lock-closed-outline"
size={20}
color={focusedField === "password" ? "#2563EB" : "#64748B"}
style={authStyles.inputIcon}
/>
<TextInput
style={authStyles.input}
placeholder="Minimal 6 karakter"
placeholderTextColor="#94A3B8"
secureTextEntry={!showPassword}
autoCapitalize="none"
value={password}
onChangeText={setPassword}
onFocus={() => setFocusedField("password")}
onBlur={() => setFocusedField(null)}
editable={!loading}
/>
<TouchableOpacity
style={authStyles.eyeButton}
onPress={() => setShowPassword(!showPassword)}
>
<Ionicons
name={showPassword ? "eye-off-outline" : "eye-outline"}
size={20}
color="#64748B"
/>
</TouchableOpacity>
</View>
<Text style={authStyles.helperText}>Gunakan kombinasi huruf dan angka.</Text>
</View>
{/* Konfirmasi Password */}
<View style={authStyles.formGroup}>
<Text style={authStyles.label}>Konfirmasi Kata Sandi</Text>
<View
style={[
authStyles.inputWrapper,
focusedField === "confirm" && authStyles.inputWrapperFocused,
]}
>
<Ionicons
name="checkmark-circle-outline"
size={20}
color={focusedField === "confirm" ? "#2563EB" : "#64748B"}
style={authStyles.inputIcon}
/>
<TextInput
style={authStyles.input}
placeholder="Ulangi kata sandi"
placeholderTextColor="#94A3B8"
secureTextEntry={!showConfirm}
autoCapitalize="none"
value={confirmPassword}
onChangeText={setConfirmPassword}
onFocus={() => setFocusedField("confirm")}
onBlur={() => setFocusedField(null)}
editable={!loading}
/>
<TouchableOpacity
style={authStyles.eyeButton}
onPress={() => setShowConfirm(!showConfirm)}
>
<Ionicons
name={showConfirm ? "eye-off-outline" : "eye-outline"}
size={20}
color="#64748B"
/>
</TouchableOpacity>
</View>
</View>
<TouchableOpacity
style={[
authStyles.primaryButton,
loading && authStylesExtended.primaryButtonDisabled,
]}
activeOpacity={0.85}
disabled={loading}
onPress={handleRegister}
>
{loading ? (
<ActivityIndicator color="#FFFFFF" />
) : (
<>
<Text style={authStyles.primaryButtonText}>Daftar Akun</Text>
<Ionicons name="checkmark" size={19} color="#FFFFFF" />
</>
)}
</TouchableOpacity>
<View style={[authStyles.footerRow, { marginTop: 18 }]}>
<Text style={authStyles.footerText}>Sudah memiliki akun?</Text>
<TouchableOpacity onPress={() => router.back()}>
<Text style={authStyles.footerLink}>Masuk di sini</Text>
</TouchableOpacity>
</View>
</View>
</ScrollView>
</KeyboardAvoidingView>
</SafeAreaView>
);
}