// Backend Laravel API Configuration
// NOBP: 2320005
// Repository: https://github.com/putraakbar1423-cell/LARAVEL-2320005-20261.git
// Ganti alamat IP ini dengan IPv4 laptop Anda (cek lewat perintah 'ipconfig' di CMD)
// Pastikan HP dan Laptop terhubung ke jaringan Wi-Fi yang sama.
export const API_BASE_URL = "https://laravel-2320005-20261.ethiodeploy.app/api";
export const STORAGE_BASE_URL = "https://laravel-2320005-20261.ethiodeploy.app/storage";

export const API_ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/login`,
  REGISTER: `${API_BASE_URL}/register`,
  PROFILE: `${API_BASE_URL}/profile`,
  LOGOUT: `${API_BASE_URL}/logout`,
  UPDATE_PROFILE: `${API_BASE_URL}/profile`,
  UPDATE_PASSWORD: `${API_BASE_URL}/profile/password`,
  UPDATE_PHOTO: `${API_BASE_URL}/profile/photo`,
  DEBUG_UPLOAD: `${API_BASE_URL}/debug-upload`, // Debug endpoint
  
  // Modul 13: Produk Endpoints
  PRODUK: `${API_BASE_URL}/produk`,
  PRODUK_REFERENSI: `${API_BASE_URL}/produk/referensi`,
  KATEGORI: `${API_BASE_URL}/produk/kategori`,
  SATUAN: `${API_BASE_URL}/produk/satuan`,
  
  // Modul 13: Pelanggan & Supplier Endpoints
  PELANGGAN: `${API_BASE_URL}/pelanggan`,
  SUPPLIER: `${API_BASE_URL}/supplier`,
};

/**
 * Helper untuk generate full URL foto dari storage Laravel
 * @param photoPath - Path relatif foto dari database (contoh: "profile_photos/xxx.jpg")
 * @returns Full URL foto atau null jika path kosong
 */
export function getStorageImageUrl(photoPath: string | null | undefined): string | null {
  if (!photoPath) return null;
  
  // Jika sudah full URL, return as-is
  if (photoPath.startsWith('http://') || photoPath.startsWith('https://')) {
    return photoPath;
  }
  
  // Jika path dimulai dengan /, hapus karena STORAGE_BASE_URL sudah include /storage
  const cleanPath = photoPath.startsWith('/') ? photoPath.substring(1) : photoPath;
  
  return `${STORAGE_BASE_URL}/${cleanPath}`;
}
