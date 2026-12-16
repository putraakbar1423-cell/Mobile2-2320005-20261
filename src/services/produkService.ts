import { API_ENDPOINTS } from '../config/api';
import { getToken } from './authService';

// Types
export interface Kategori {
  id: number;
  nama_kategori: string;
  created_at: string;
  updated_at: string;
}

export interface Satuan {
  id: number;
  nama_satuan: string;
  created_at: string;
  updated_at: string;
}

export interface StokProduk {
  id: number;
  produk_id: number;
  jumlah_stok: number;
  created_at: string;
  updated_at: string;
}

export interface Produk {
  id: number;
  nama_produk: string;
  deskripsi: string | null;
  harga: string;
  kategori_id: number;
  satuan_id: number;
  gambar: string | null;
  gambar_url: string | null;
  created_at: string;
  updated_at: string;
  kategori?: Kategori;
  satuan?: Satuan;
  stok?: StokProduk;
}

export interface ProdukReferensi {
  kategori: Kategori[];
  satuan: Satuan[];
}

export interface ProdukListResponse {
  success: boolean;
  data: Produk[];
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface ProdukResponse {
  success: boolean;
  message?: string;
  produk?: Produk;
  kategori?: Kategori;
  satuan?: Satuan;
  error?: string;
}

export interface ReferensiResponse {
  success: boolean;
  kategori: Kategori[];
  satuan: Satuan[];
}

/**
 * Get reference data (kategori & satuan) for dropdowns
 */
export async function getReferensi(): Promise<ReferensiResponse> {
  const token = await getToken();
  const response = await fetch(API_ENDPOINTS.PRODUK_REFERENSI, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Gagal mengambil data referensi');
  }

  return response.json();
}

/**
 * Quick-add new kategori
 */
export async function createKategori(namaKategori: string): Promise<ProdukResponse> {
  const token = await getToken();
  
  console.log('createKategori - Sending request:', { nama_kategori: namaKategori });
  
  const response = await fetch(API_ENDPOINTS.KATEGORI, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      nama_kategori: namaKategori,
    }),
  });

  const data = await response.json();
  console.log('createKategori - Response:', { status: response.status, data });
  
  if (!response.ok) {
    // Handle validation errors (422)
    if (data.errors) {
      const errorMessages = Object.values(data.errors).flat().join(', ');
      throw new Error(errorMessages);
    }
    throw new Error(data.message || `Gagal menambahkan kategori (${response.status})`);
  }

  return data;
}

/**
 * Quick-add new satuan
 */
export async function createSatuan(namaSatuan: string): Promise<ProdukResponse> {
  const token = await getToken();
  
  console.log('createSatuan - Sending request:', { nama_satuan: namaSatuan });
  
  const response = await fetch(API_ENDPOINTS.SATUAN, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify({
      nama_satuan: namaSatuan,
    }),
  });

  const data = await response.json();
  console.log('createSatuan - Response:', { status: response.status, data });
  
  if (!response.ok) {
    // Handle validation errors (422)
    if (data.errors) {
      const errorMessages = Object.values(data.errors).flat().join(', ');
      throw new Error(errorMessages);
    }
    throw new Error(data.message || `Gagal menambahkan satuan (${response.status})`);
  }

  return data;
}

/**
 * Get all products with optional filters
 */
export async function getProdukList(params?: {
  search?: string;
  kategori_id?: number;
  sort_by?: 'nama_produk' | 'harga';
  sort_order?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}): Promise<ProdukListResponse> {
  const token = await getToken();
  
  // Build query string
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append('search', params.search);
  if (params?.kategori_id) queryParams.append('kategori_id', params.kategori_id.toString());
  if (params?.sort_by) queryParams.append('sort_by', params.sort_by);
  if (params?.sort_order) queryParams.append('sort_order', params.sort_order);
  if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
  if (params?.page) queryParams.append('page', params.page.toString());

  const url = `${API_ENDPOINTS.PRODUK}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Gagal mengambil daftar produk');
  }

  return response.json();
}

/**
 * Get single product detail
 */
export async function getProdukDetail(id: number): Promise<ProdukResponse> {
  const token = await getToken();
  const response = await fetch(`${API_ENDPOINTS.PRODUK}/${id}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Produk tidak ditemukan');
  }

  return response.json();
}

/**
 * Create new product with image
 */
export async function createProduk(data: {
  nama_produk: string;
  deskripsi?: string;
  harga: number;
  kategori_id: number;
  satuan_id: number;
  jumlah_stok: number;
  gambar?: {
    uri: string;
    name: string;
    type: string;
  };
}): Promise<ProdukResponse> {
  const token = await getToken();
  
  console.log('createProduk - Preparing data:', {
    nama_produk: data.nama_produk,
    harga: data.harga,
    kategori_id: data.kategori_id,
    satuan_id: data.satuan_id,
    jumlah_stok: data.jumlah_stok,
    hasImage: !!data.gambar
  });
  
  const formData = new FormData();

  formData.append('nama_produk', data.nama_produk);
  if (data.deskripsi) formData.append('deskripsi', data.deskripsi);
  formData.append('harga', data.harga.toString());
  formData.append('kategori_id', data.kategori_id.toString());
  formData.append('satuan_id', data.satuan_id.toString());
  formData.append('jumlah_stok', data.jumlah_stok.toString());

  // Handle image upload - WEB vs MOBILE
  if (data.gambar && data.gambar.uri) {
    console.log('createProduk - Adding image to FormData:', {
      uri: data.gambar.uri.substring(0, 50),
      name: data.gambar.name,
      type: data.gambar.type
    });
    
    // Check if running on web
    if (data.gambar.uri.startsWith('blob:') || data.gambar.uri.startsWith('http')) {
      // WEB: Fetch the blob and append as File
      try {
        const response = await fetch(data.gambar.uri);
        const blob = await response.blob();
        formData.append('gambar', blob, data.gambar.name);
        console.log('createProduk - Web: Image converted to Blob, size:', blob.size);
      } catch (error) {
        console.error('createProduk - Failed to fetch blob:', error);
        throw new Error('Gagal memproses gambar. Pastikan gambar valid.');
      }
    } else {
      // MOBILE: Use standard format
      formData.append('gambar', {
        uri: data.gambar.uri,
        name: data.gambar.name,
        type: data.gambar.type,
      } as any);
      console.log('createProduk - Mobile: Image added as object');
    }
  } else {
    console.log('createProduk - No image provided, skipping gambar field');
  }

  console.log('createProduk - Sending request to:', API_ENDPOINTS.PRODUK);

  try {
    const response = await fetch(API_ENDPOINTS.PRODUK, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
      body: formData,
    });

    console.log('createProduk - Response status:', response.status);
    console.log('createProduk - Response headers:', {
      contentType: response.headers.get('content-type'),
      contentLength: response.headers.get('content-length')
    });

    // Try to parse response
    let result: any;
    const contentType = response.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
      result = await response.json();
      console.log('createProduk - Response body:', result);
    } else {
      const text = await response.text();
      console.error('createProduk - Non-JSON response:', text.substring(0, 500));
      throw new Error(`Server error: Response bukan JSON. Status: ${response.status}`);
    }
    
    if (!response.ok) {
      // Handle validation errors (422)
      if (result.errors) {
        const errorMessages = Object.entries(result.errors)
          .map(([field, messages]: [string, any]) => `${field}: ${messages.join(', ')}`)
          .join('\n');
        throw new Error(errorMessages);
      }
      throw new Error(result.message || `Server error (${response.status}): ${result.error || 'Unknown error'}`);
    }

    return result;
  } catch (error: any) {
    console.error('createProduk - Catch error:', error);
    
    // Network error
    if (error.message === 'Failed to fetch' || error.message.includes('Network')) {
      throw new Error('Koneksi gagal. Periksa internet Anda atau coba lagi.');
    }
    
    // Re-throw other errors
    throw error;
  }
}

/**
 * Update existing product
 */
export async function updateProduk(
  id: number,
  data: {
    nama_produk: string;
    deskripsi?: string;
    harga: number;
    kategori_id: number;
    satuan_id: number;
    jumlah_stok: number;
    gambar?: {
      uri: string;
      name: string;
      type: string;
    };
  }
): Promise<ProdukResponse> {
  const token = await getToken();
  
  console.log('updateProduk - Preparing data:', {
    id,
    nama_produk: data.nama_produk,
    hasImage: !!data.gambar
  });
  
  const formData = new FormData();

  formData.append('_method', 'PUT'); // Laravel method spoofing
  formData.append('nama_produk', data.nama_produk);
  if (data.deskripsi) formData.append('deskripsi', data.deskripsi);
  formData.append('harga', data.harga.toString());
  formData.append('kategori_id', data.kategori_id.toString());
  formData.append('satuan_id', data.satuan_id.toString());
  formData.append('jumlah_stok', data.jumlah_stok.toString());

  // Handle image upload - WEB vs MOBILE
  if (data.gambar && data.gambar.uri) {
    console.log('updateProduk - Adding image to FormData');
    
    // Check if running on web
    if (data.gambar.uri.startsWith('blob:') || data.gambar.uri.startsWith('http')) {
      // WEB: Fetch the blob and append as File
      try {
        const response = await fetch(data.gambar.uri);
        const blob = await response.blob();
        formData.append('gambar', blob, data.gambar.name);
        console.log('updateProduk - Web: Image converted to Blob, size:', blob.size);
      } catch (error) {
        console.error('updateProduk - Failed to fetch blob:', error);
        throw new Error('Gagal memproses gambar. Pastikan gambar valid.');
      }
    } else {
      // MOBILE: Use standard format
      formData.append('gambar', {
        uri: data.gambar.uri,
        name: data.gambar.name,
        type: data.gambar.type,
      } as any);
      console.log('updateProduk - Mobile: Image added as object');
    }
  }

  console.log('updateProduk - Sending request to:', `${API_ENDPOINTS.PRODUK}/${id}`);

  try {
    const response = await fetch(`${API_ENDPOINTS.PRODUK}/${id}`, {
      method: 'POST', // Using POST with _method=PUT for FormData compatibility
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
      },
      body: formData,
    });

    console.log('updateProduk - Response status:', response.status);

    // Try to parse response
    let result: any;
    const contentType = response.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
      result = await response.json();
      console.log('updateProduk - Response body:', result);
    } else {
      const text = await response.text();
      console.error('updateProduk - Non-JSON response:', text.substring(0, 500));
      throw new Error(`Server error: Response bukan JSON. Status: ${response.status}`);
    }
    
    if (!response.ok) {
      // Handle validation errors (422)
      if (result.errors) {
        const errorMessages = Object.entries(result.errors)
          .map(([field, messages]: [string, any]) => `${field}: ${messages.join(', ')}`)
          .join('\n');
        throw new Error(errorMessages);
      }
      throw new Error(result.message || `Server error (${response.status}): ${result.error || 'Unknown error'}`);
    }

    return result;
  } catch (error: any) {
    console.error('updateProduk - Catch error:', error);
    
    // Network error
    if (error.message === 'Failed to fetch' || error.message.includes('Network')) {
      throw new Error('Koneksi gagal. Periksa internet Anda atau coba lagi.');
    }
    
    // Re-throw other errors
    throw error;
  }
}

/**
 * Delete product
 */
export async function deleteProduk(id: number): Promise<ProdukResponse> {
  const token = await getToken();
  const response = await fetch(`${API_ENDPOINTS.PRODUK}/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Gagal menghapus produk');
  }

  return result;
}
