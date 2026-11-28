import { API_ENDPOINTS } from "@/config/api";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const AUTH_TOKEN_KEY = "@putraapp_token";
const AUTH_USER_KEY = "@putraapp_user";

export interface UserData {
  id: number;
  name: string;
  email: string;
  no_hp: string | null;
  foto: string | null;
}

export interface AuthResponse {
  success: boolean;
  message: string;
  token: string;
  user: UserData;
}

export interface AuthSession {
  token: string;
  user: UserData;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  no_hp: string;
  password: string;
  password_confirmation: string;
}

// Helper pembantu agar parsing error dari Laravel 13 seragam dan rapi
async function handleApiResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Handle 401 Unauthorized specifically
    if (response.status === 401) {
      throw new Error("401: Token tidak valid atau sudah kadaluarsa. Silakan login kembali.");
    }
    
    // Jika Laravel mengembalikan error validasi 422 (misal: { errors: { email: ["..."] } })
    if (data?.errors) {
      const firstKey = Object.keys(data.errors)[0];
      const firstMsg = data.errors[firstKey]?.[0];
      if (firstMsg) {
        throw new Error(firstMsg);
      }
    }
    throw new Error(
      data?.message || `Permintaan gagal dengan status HTTP ${response.status}.`
    );
  }

  return data as T;
}

// 1. Perintah API Login
export async function loginApi(payload: LoginPayload): Promise<AuthResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.LOGIN, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    const result = await handleApiResponse<AuthResponse>(response);
    
    // Double check: Laravel bisa return status 200 dengan success: false
    if (!result.success) {
      throw new Error(result.message || "Login gagal.");
    }
    
    return result;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server Laravel. Pastikan server berjalan (--host=0.0.0.0) dan IP Wi-Fi sudah benar."
      );
    }
    throw error;
  }
}

// 2. Perintah API Register
export async function registerApi(
  payload: RegisterPayload
): Promise<AuthResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.REGISTER, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    return await handleApiResponse<AuthResponse>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server Laravel. Periksa koneksi Wi-Fi dan alamat API_BASE_URL."
      );
    }
    throw error;
  }
}

// 3. Perintah API Logout (Menghapus token di database server)
export async function logoutApi(token: string): Promise<void> {
  try {
    await fetch(API_ENDPOINTS.LOGOUT, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
  } catch {
    // Jika jaringan sedang terputus saat logout, sesi lokal di HP tetap kita bersihkan
  }
}

// 4. Helper Penyimpanan Sesi AsyncStorage (Simpan, Baca, Hapus)
export async function saveAuthSession(
  user: UserData,
  token: string
): Promise<void> {
  await AsyncStorage.multiSet([
    [AUTH_TOKEN_KEY, token],
    [AUTH_USER_KEY, JSON.stringify(user)],
  ]);
}

export async function getAuthSession(): Promise<AuthSession | null> {
  const values = await AsyncStorage.multiGet([AUTH_TOKEN_KEY, AUTH_USER_KEY]);
  const token = values[0]?.[1];
  const userJson = values[1]?.[1];

  if (!token || !userJson) {
    return null;
  }

  try {
    return { token, user: JSON.parse(userJson) as UserData };
  } catch {
    return null;
  }
}

export async function clearAuthSession(): Promise<void> {
  await AsyncStorage.multiRemove([AUTH_TOKEN_KEY, AUTH_USER_KEY]);
}

export interface UpdateProfilePayload {
  name: string;
  email: string;
  no_hp: string;
}

export interface UpdatePasswordPayload {
  current_password: string;
  password: string;
  password_confirmation: string;
}

export interface ProfileResponse {
  success: boolean;
  message?: string;
  user: UserData;
  foto_url?: string;
}

export interface BasicMessageResponse {
  success: boolean;
  message: string;
}

export interface PhotoUploadAsset {
  uri: string;
  fileName?: string | null;
  mimeType?: string | null;
}

// 5. Ambil Profil Terbaru dari Server Laravel
export async function fetchProfileApi(token: string): Promise<ProfileResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.PROFILE, {
      method: "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
    });
    return await handleApiResponse<ProfileResponse>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Tidak dapat terhubung ke server Laravel. Periksa koneksi Wi-Fi Anda.",
      );
    }
    throw error;
  }
}

// 6. Perbarui Nama, Email, dan Nomor HP
export async function updateProfileApi(
  token: string,
  payload: UpdateProfilePayload,
): Promise<ProfileResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.UPDATE_PROFILE, {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return await handleApiResponse<ProfileResponse>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Gagal menghubungi server saat menyimpan profil. Cek koneksi Wi-Fi.",
      );
    }
    throw error;
  }
}

// 7. Ganti Kata Sandi
export async function updatePasswordApi(
  token: string,
  payload: UpdatePasswordPayload,
): Promise<BasicMessageResponse> {
  try {
    const response = await fetch(API_ENDPOINTS.UPDATE_PASSWORD, {
      method: "PUT",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(payload),
    });
    return await handleApiResponse<BasicMessageResponse>(response);
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        "Gagal menghubungi server saat mengganti kata sandi. Cek koneksi Wi-Fi.",
      );
    }
    throw error;
  }
}

// 8. Upload Foto Profil (FormData Multipart — Mendukung HP & Expo Web)
export async function uploadProfilePhotoApi(
  token: string,
  asset: PhotoUploadAsset,
): Promise<ProfileResponse> {
  try {
    console.log('uploadProfilePhotoApi called with:', {
      hasToken: !!token,
      tokenPreview: token?.substring(0, 20) + '...',
      uri: asset.uri?.substring(0, 50),
      fileName: asset.fileName,
      mimeType: asset.mimeType,
      platform: Platform.OS,
    });

    if (Platform.OS === "web") {
      // Web: use FormData with Blob
      const formData = new FormData();
      const fallbackExt =
        asset.mimeType === "image/png"
          ? "png"
          : asset.mimeType === "image/webp"
            ? "webp"
            : "jpg";
      const fileName = asset.fileName || `profile_${Date.now()}.${fallbackExt}`;
      
      console.log('Web: Converting to blob...');
      
      if (asset.uri.startsWith('blob:') || asset.uri.startsWith('data:') || asset.uri.startsWith('http')) {
        const blobResponse = await fetch(asset.uri);
        const blob = await blobResponse.blob();
        formData.append("foto", blob, fileName);
        console.log('Web: Blob size:', blob.size);
      } else {
        const blobResponse = await fetch(asset.uri);
        const blob = await blobResponse.blob();
        formData.append("foto", blob, fileName);
        console.log('Web: Blob size:', blob.size);
      }

      console.log('Sending request to:', API_ENDPOINTS.UPDATE_PHOTO); // USE REAL ENDPOINT

      const response = await fetch(API_ENDPOINTS.UPDATE_PHOTO, { // USE REAL ENDPOINT
        method: "POST",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`, // ADD TOKEN BACK
        },
        body: formData,
      });

      console.log('Upload response status:', response.status);
      
      const responseText = await response.text();
      console.log('Response body:', responseText);
      
      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error('Failed to parse response as JSON:', e);
        throw new Error('Server returned invalid response');
      }
      
      if (!response.ok) {
        if (data?.errors) {
          console.error('Validation errors:', data.errors);
        }
        throw new Error(data?.message || `HTTP ${response.status}`);
      }
      
      console.log('Upload success:', data);
      return data as ProfileResponse;
      
    } else {
      // Mobile: use XMLHttpRequest for better file upload support
      console.log('Mobile: Using XMLHttpRequest for file upload');
      
      return new Promise((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        
        xhr.onload = () => {
          console.log('XHR response status:', xhr.status);
          console.log('XHR response:', xhr.responseText);
          
          try {
            const data = JSON.parse(xhr.responseText);
            
            if (xhr.status >= 200 && xhr.status < 300) {
              console.log('Upload success:', data);
              resolve(data as ProfileResponse);
            } else {
              console.error('Upload failed:', data);
              if (data?.errors) {
                console.error('Validation errors:', data.errors);
              }
              reject(new Error(data?.message || `HTTP ${xhr.status}`));
            }
          } catch (e) {
            console.error('Failed to parse response:', e);
            reject(new Error('Server returned invalid response'));
          }
        };
        
        xhr.onerror = () => {
          console.error('XHR error');
          reject(new Error('Network request failed'));
        };
        
        xhr.open('POST', API_ENDPOINTS.UPDATE_PHOTO); // USE REAL ENDPOINT
        xhr.setRequestHeader('Accept', 'application/json');
        xhr.setRequestHeader('Authorization', `Bearer ${token}`); // ADD TOKEN BACK
        
        const formData = new FormData();
        const fileName = asset.fileName || `profile_${Date.now()}.jpg`;
        
        // React Native FormData syntax
        formData.append('foto', {
          uri: asset.uri,
          type: asset.mimeType || 'image/jpeg',
          name: fileName,
        } as any);
        
        console.log('Sending XHR request with FormData');
        xhr.send(formData);
      });
    }
  } catch (error) {
    console.error('uploadProfilePhotoApi error:', error);
    
    if (error instanceof TypeError) {
      throw new Error(
        "Gagal mengunggah foto ke server. Pastikan server menyala (--host=0.0.0.0).",
      );
    }
    throw error;
  }
}

// 9. Perbarui Data User Tersimpan di AsyncStorage Tanpa Menghapus Token
export async function updateStoredUser(user: UserData): Promise<void> {
  await AsyncStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
}
