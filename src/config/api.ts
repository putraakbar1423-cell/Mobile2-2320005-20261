// Backend Laravel API Configuration
// NOBP: 2320005
// Repository: https://github.com/putraakbar1423-cell/LARAVEL-2320005-20261.git
// Ganti alamat IP ini dengan IPv4 laptop Anda (cek lewat perintah 'ipconfig' di CMD)
// Pastikan HP dan Laptop terhubung ke jaringan Wi-Fi yang sama.
export const API_BASE_URL = "https://laravel-2320005-20261.ethiodeploy.app//api";

export const API_ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/login`,
  REGISTER: `${API_BASE_URL}/register`,
  PROFILE: `${API_BASE_URL}/profile`,
  LOGOUT: `${API_BASE_URL}/logout`,
};
