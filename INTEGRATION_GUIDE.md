# 📱 Guide Integrasi React Native dengan Laravel API

## ✅ Setup Selesai!

### File yang Sudah Dibuat:

1. **`src/config/api.ts`** ✅
   - Konfigurasi BASE_URL dan endpoints API
   - IP: http://192.168.1.49:8000/api

2. **`src/services/authService.ts`** ✅
   - `loginApi()` - Login ke backend
   - `registerApi()` - Register user baru
   - `logoutApi()` - Logout dan hapus token
   - `saveAuthSession()` - Simpan token & user ke AsyncStorage
   - `getAuthSession()` - Ambil token & user dari AsyncStorage
   - `clearAuthSession()` - Hapus sesi dari AsyncStorage

3. **AsyncStorage** ✅
   - Package `@react-native-async-storage/async-storage` sudah terinstall

4. **Route Fix** ✅
   - `login.tsx` sudah diperbaiki dari `"../home"` menjadi `"/(tabs)/home"`

---

## 🚀 Cara Menggunakan

### 1. Update `src/app/login.tsx`

Ganti fungsi `handleLogin` dengan kode berikut:

```typescript
import { loginApi, saveAuthSession } from "@/services/authService";

const [loading, setLoading] = useState(false);

const handleLogin = async () => {
  if (!email.trim() || !password.trim()) {
    Alert.alert(
      "Input Belum Lengkap",
      "Silakan masukkan email dan password Anda."
    );
    return;
  }

  setLoading(true);
  try {
    const result = await loginApi({
      email: email.trim(),
      password,
    });

    await saveAuthSession(result.user, result.token);
    router.replace("/(tabs)/home");
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan saat masuk ke akun.";
    Alert.alert("Login Gagal", message);
  } finally {
    setLoading(false);
  }
};
```

Jangan lupa tambahkan loading indicator di tombol:

```typescript
<TouchableOpacity
  style={[
    authStyles.primaryButton,
    loading && authStyles.primaryButtonDisabled,
  ]}
  activeOpacity={0.85}
  disabled={loading}
  onPress={handleLogin}
>
  {loading ? (
    <ActivityIndicator color="#FFFFFF" />
  ) : (
    <>
      <Text style={authStyles.primaryButtonText}>Masuk Sekarang</Text>
      <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
    </>
  )}
</TouchableOpacity>
```

---

### 2. Update `src/app/register.tsx`

Ganti fungsi `handleRegister` dengan:

```typescript
import { registerApi } from "@/services/authService";

const [noHp, setNoHp] = useState("");
const [loading, setLoading] = useState(false);

const handleRegister = async () => {
  if (
    !nama.trim() ||
    !email.trim() ||
    !noHp.trim() ||
    !password.trim() ||
    !confirmPassword.trim()
  ) {
    Alert.alert("Pendaftaran Gagal", "Semua kolom formulir wajib diisi.");
    return;
  }

  if (password.length < 6) {
    Alert.alert("Kata Sandi Lemah", "Kata sandi minimal terdiri dari 6 karakter.");
    return;
  }

  if (password !== confirmPassword) {
    Alert.alert("Tidak Cocok", "Konfirmasi kata sandi tidak sama dengan kata sandi.");
    return;
  }

  setLoading(true);
  try {
    const result = await registerApi({
      name: nama.trim(),
      email: email.trim(),
      no_hp: noHp.trim(),
      password,
      password_confirmation: confirmPassword,
    });

    Alert.alert(
      "Pendaftaran Berhasil!",
      `Akun atas nama ${result.user.name} telah tersimpan ke database. Silakan masuk melalui halaman Login.`,
      [{ text: "Ke Login", onPress: () => router.back() }]
    );
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Terjadi kesalahan saat mendaftarkan akun.";
    Alert.alert("Pendaftaran Gagal", message);
  } finally {
    setLoading(false);
  }
};
```

Tambahkan input field untuk Nomor HP:

```typescript
{/* Nomor HP */}
<View style={authStyles.formGroup}>
  <Text style={authStyles.label}>Nomor HP / WhatsApp</Text>
  <View
    style={[
      authStyles.inputWrapper,
      focusedField === "noHp" && authStyles.inputWrapperFocused,
    ]}
  >
    <Ionicons
      name="call-outline"
      size={20}
      color={focusedField === "noHp" ? "#2563EB" : "#64748B"}
      style={authStyles.inputIcon}
    />
    <TextInput
      style={authStyles.input}
      placeholder="Contoh: 081234567890"
      placeholderTextColor="#94A3B8"
      keyboardType="phone-pad"
      editable={!loading}
      value={noHp}
      onChangeText={setNoHp}
      onFocus={() => setFocusedField("noHp")}
      onBlur={() => setFocusedField(null)}
    />
  </View>
</View>
```

---

### 3. Update `src/app/index.tsx` (Auto-Login)

Tambahkan cek sesi saat aplikasi dibuka:

```typescript
import { getAuthSession } from "@/services/authService";
import { authStyles } from "@/styles/authStyles";
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, View } from "react-native";

export default function Index() {
  const [checking, setChecking] = useState(true);
  const [hasSession, setHasSession] = useState(false);

  useEffect(() => {
    getAuthSession()
      .then((session) => {
        setHasSession(Boolean(session?.token));
      })
      .finally(() => {
        setChecking(false);
      });
  }, []);

  if (checking) {
    return (
      <View style={authStyles.loadingContainer}>
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return <Redirect href={hasSession ? "/(tabs)/home" : "/login"} />;
}
```

Tambahkan style `loadingContainer` di `src/styles/authStyles.ts`:

```typescript
loadingContainer: {
  flex: 1,
  justifyContent: "center",
  alignItems: "center",
  backgroundColor: "#F8FAFC",
},
primaryButtonDisabled: {
  opacity: 0.65,
},
```

---

### 4. Update `src/app/(tabs)/home.tsx`

Tampilkan data user dari AsyncStorage:

```typescript
import { getAuthSession, UserData } from "@/services/authService";
import { useEffect, useState } from "react";

export default function HomeScreen() {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    getAuthSession().then((session) => {
      if (session) setUser(session.user);
    });
  }, []);

  // Di dalam render, tampilkan nama user:
  // <Text style={homeStyles.greetingTitle}>
  //   Halo, {user?.name || "Selamat Datang"}!
  // </Text>
  // <Text style={homeStyles.greetingEmail}>
  //   {user?.email || "mahasiswa@kampus.ac.id"}
  // </Text>
}
```

---

### 5. Update `src/app/(tabs)/profil.tsx` (dengan Logout)

```typescript
import {
  clearAuthSession,
  getAuthSession,
  logoutApi,
  UserData,
} from "@/services/authService";
import { router } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator } from "react-native";

export default function ProfilScreen() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loadingLogout, setLoadingLogout] = useState(false);

  useEffect(() => {
    getAuthSession().then((session) => {
      if (session) setUser(session.user);
    });
  }, []);

  const handleLogout = async () => {
    setLoadingLogout(true);
    try {
      const session = await getAuthSession();
      if (session?.token) {
        await logoutApi(session.token);
      }
      await clearAuthSession();
      router.replace("/login");
    } finally {
      setLoadingLogout(false);
    }
  };

  return (
    // ...
    <TouchableOpacity
      style={tabStyles.logoutButton}
      activeOpacity={0.8}
      disabled={loadingLogout}
      onPress={handleLogout}
    >
      {loadingLogout ? (
        <ActivityIndicator color="#DC2626" />
      ) : (
        <>
          <Ionicons name="log-out-outline" size={20} color="#DC2626" />
          <Text style={tabStyles.logoutButtonText}>Keluar dari Akun</Text>
        </>
      )}
    </TouchableOpacity>
  );
}
```

---

## 🧪 Testing Flow

### 1. Test Register:
1. Buka aplikasi di Expo Go
2. Klik "Daftar Sekarang"
3. Isi form (termasuk Nomor HP)
4. Submit → Data masuk ke MySQL `db_putra_app`

### 2. Test Login:
1. Masukkan email & password yang sudah register
2. Submit → Dapat token dari server
3. Token & user data tersimpan di AsyncStorage
4. Redirect ke Home

### 3. Test Auto-Login:
1. Tutup aplikasi Expo Go
2. Buka lagi
3. Langsung masuk ke Home (tidak perlu login ulang)

### 4. Test Logout:
1. Masuk ke tab Profil
2. Klik "Keluar dari Akun"
3. Token dihapus dari server & AsyncStorage
4. Redirect ke Login

---

## 🔍 Troubleshooting

### "Tidak dapat terhubung ke server Laravel"

**Solusi:**
1. Pastikan Laravel server berjalan:
   ```bash
   cd d:\reactnativeexpo2026\putraappapi
   php artisan serve --host=0.0.0.0 --port=8000
   ```

2. Cek IP laptop dengan `ipconfig` di CMD
3. Update IP di `src/config/api.ts`
4. Pastikan HP dan laptop di Wi-Fi yang **SAMA**
5. Cek firewall Windows (allow port 8000)

### "Email sudah terdaftar"

**Normal!** Validasi Laravel bekerja. Gunakan email berbeda.

### "401 Unauthorized" saat akses /profile

Token expired atau tidak valid. Login ulang.

---

## 📊 Server Status

### Laravel Backend:
- **URL:** http://192.168.1.49:8000
- **Endpoints:**
  - POST `/api/register`
  - POST `/api/login`
  - GET `/api/profile` (protected)
  - POST `/api/logout` (protected)

### Expo Metro:
- **URL:** exp://192.168.1.49:8081
- **Web:** http://localhost:8081

---

## 📝 Next Steps

1. ✅ Update file `login.tsx` dengan kode integrasi API
2. ✅ Update file `register.tsx` dengan kode integrasi API
3. ✅ Update file `index.tsx` untuk auto-login
4. ✅ Update file `home.tsx` untuk tampilkan data user
5. ✅ Update file `profil.tsx` untuk logout functionality
6. ✅ Test end-to-end flow
7. ✅ Verifikasi data di MySQL

---

**Created by:** Kiro AI Assistant  
**Date:** November 21, 2026  
**Status:** Ready for Integration ✨
