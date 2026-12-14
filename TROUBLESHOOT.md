# 🔧 Troubleshooting: "Simpan Kategori/Produk Tidak Terjadi Apa-Apa"

## 🚨 GEJALA

Ketika klik tombol **Simpan** di:
- Tambah Kategori (modal quick-add)
- Tambah Satuan (modal quick-add)
- Tambah Produk (form)

**Tidak ada feedback:** Tidak ada alert sukses, tidak ada alert error, tidak ada apa-apa.

---

## 🔍 DIAGNOSIS

### **Step 1: Cek Console Log**

#### **Jika Test di Local (Expo):**

```bash
cd d:\reactnativeexpo2026\mobileputra
npx expo start --clear
```

Setelah app terbuka, buka **Metro console** (terminal tempat expo running).

Coba tambah kategori, lalu lihat console. Akan muncul:

**✅ Sukses:**
```
Creating kategori: Makanan
Kategori response: { success: true, kategori: {...} }
```

**❌ Error - Backend Belum Migration:**
```
Creating kategori: Makanan
Kategori error: Error: SQLSTATE[42S02]: Base table or view not found: 1146 Table 'database.kategoris' doesn't exist
```

**❌ Error - API Unreachable:**
```
Creating kategori: Makanan
Kategori error: Error: Network request failed
```

**❌ Error - Unauthorized:**
```
Creating kategori: Makanan
Kategori error: Error: Unauthenticated.
```

---

#### **Jika Test di Browser:**

Buka **Developer Tools** (tekan `F12`), pilih tab **Console**.

Coba tambah kategori, lihat error message di console.

---

### **Step 2: Cek API Backend**

#### **A. Health Check:**

Buka browser, akses:
```
https://laravel-2320005-20261.ethiodeploy.app/api/health
```

**Expected response:**
```json
{
  "status": "ok",
  "database": "connected"
}
```

Jika error 500 atau "database disconnected" → **Backend bermasalah**

---

#### **B. Debug Endpoint:**

```
https://laravel-2320005-20261.ethiodeploy.app/api/debug
```

Cek:
- `storage_writable: true` ✅
- `storage_link_exists: true` ✅
- `db_connection: "mysql"` ✅

---

### **Step 3: Cek Migrations**

Login ke **EthioDeploy console/SSH**, jalankan:

```bash
php artisan migrate:status
```

**Expected output:**
```
+------+-------------------------------------------+-------+
| Ran? | Migration                                 | Batch |
+------+-------------------------------------------+-------+
| Yes  | 2024_xxx_create_kategoris_table          |   1   |
| Yes  | 2024_xxx_create_satuans_table            |   1   |
| Yes  | 2024_xxx_create_produks_table            |   1   |
| Yes  | 2024_xxx_create_stok_produks_table       |   1   |
| Yes  | 2024_xxx_create_pelanggans_table         |   1   |
| Yes  | 2024_xxx_create_suppliers_table          |   1   |
+------+-------------------------------------------+-------+
```

Jika ada yang **"No"** atau migration tidak terlist → **Belum di-migrate!**

---

## 🛠️ SOLUSI BERDASARKAN ERROR

### **A. Error: "Table doesn't exist" / "SQLSTATE[42S02]"**

**Root Cause:** Backend belum di-migrate di production.

**Solusi:**

1. Login ke EthioDeploy console
2. Jalankan:

```bash
cd /path/to/putraappapi
php artisan migrate --force
php artisan db:seed --class=KategoriSatuanSeeder
php artisan optimize:clear
```

3. Test lagi di frontend

**📄 Panduan lengkap:** Lihat `DEPLOY-ETHIODEPLOY.md`

---

### **B. Error: "Network request failed"**

**Root Cause:** API base URL salah atau backend tidak running.

**Solusi:**

Cek file `src/config/api.ts`:

```typescript
export const API_BASE_URL = "https://laravel-2320005-20261.ethiodeploy.app/api";
```

Pastikan URL-nya benar dan backend bisa diakses.

---

### **C. Error: "Unauthenticated" / 401**

**Root Cause:** Token tidak valid atau sudah expired.

**Solusi:**

1. Logout dari app
2. Login lagi
3. Test lagi

Atau hapus storage:

```bash
# Android
adb shell pm clear com.anonymous.mobileputra

# iOS
(uninstall & reinstall app)

# Web
# Clear browser localStorage (F12 → Application → Local Storage → Clear)
```

---

### **D. Alert Tidak Muncul di Web**

**Root Cause:** `Alert.alert()` React Native tidak bekerja di web browser.

**Solusi Sementara:**

Buka `produk-form.tsx`, ganti semua `Alert.alert()` dengan `window.alert()`:

```typescript
// Before
Alert.alert("Sukses", "Kategori berhasil ditambahkan");

// After (web-compatible)
if (Platform.OS === 'web') {
  window.alert("Sukses: Kategori berhasil ditambahkan");
} else {
  Alert.alert("Sukses", "Kategori berhasil ditambahkan");
}
```

**Atau install react-native-web-alert:**

```bash
npm install react-native-web-alert
```

---

### **E. Image Upload Error 422**

**Root Cause:** Format upload gambar salah (web vs mobile berbeda).

**Solusi:** Sudah diperbaiki di `produkService.ts`, menggunakan format:

```typescript
{
  uri: data.gambar.uri,
  name: data.gambar.name,
  type: data.gambar.type,
} as any
```

---

## ✅ QUICK FIX CHECKLIST

Lakukan step-by-step:

- [ ] **Cek console log** di Metro/Browser (F12)
- [ ] **Test API health:** `https://...ethiodeploy.app/api/health`
- [ ] **Login ke EthioDeploy console**
- [ ] **Run migration:** `php artisan migrate --force`
- [ ] **Seed data:** `php artisan db:seed --class=KategoriSatuanSeeder`
- [ ] **Clear cache:** `php artisan optimize:clear`
- [ ] **Test lagi** tambah kategori di app
- [ ] **Cek console log lagi** (harus muncul success response)

---

## 📱 PLATFORM-SPECIFIC ISSUES

### **Android:**
- Pastikan HP dan laptop di Wi-Fi yang sama (jika test local)
- Clear app data: Settings → Apps → MobilePutra → Clear Data

### **iOS:**
- Trust certificate jika pake HTTPS local
- Restart Metro: `npx expo start --clear`

### **Web:**
- Clear browser cache & localStorage
- Test di Incognito mode
- Gunakan Chrome DevTools untuk lihat Network requests

---

## 🎯 AFTER FIX

Setelah semua langkah di atas, behavior yang benar:

1. ✅ Klik "+ Tambah Kategori"
2. ✅ Isi "Makanan"
3. ✅ Klik "Simpan"
4. ✅ **Alert muncul:** "Sukses: Kategori berhasil ditambahkan" ✅
5. ✅ Modal tertutup
6. ✅ Dropdown kategori otomatis terisi "Makanan"
7. ✅ Console log: `Kategori response: { success: true, ... }`

---

**Last Updated:** November 28, 2026
**NOBP:** 2320005
