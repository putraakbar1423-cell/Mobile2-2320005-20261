import { API_ENDPOINTS } from '../config/api';
import { getToken } from './authService';

export interface Pelanggan {
  id: number;
  nama_pelanggan: string;
  alamat: string | null;
  telepon: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface PelangganListResponse {
  success: boolean;
  data: Pelanggan[];
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface PelangganResponse {
  success: boolean;
  message?: string;
  pelanggan?: Pelanggan;
  error?: string;
}

export async function getPelangganList(params?: {
  search?: string;
  sort_by?: 'nama_pelanggan';
  sort_order?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}): Promise<PelangganListResponse> {
  const token = await getToken();
  
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append('search', params.search);
  if (params?.sort_by) queryParams.append('sort_by', params.sort_by);
  if (params?.sort_order) queryParams.append('sort_order', params.sort_order);
  if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
  if (params?.page) queryParams.append('page', params.page.toString());

  const url = `${API_ENDPOINTS.PELANGGAN}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Gagal mengambil daftar pelanggan');
  }

  return response.json();
}

export async function getPelangganDetail(id: number): Promise<PelangganResponse> {
  const token = await getToken();
  const response = await fetch(`${API_ENDPOINTS.PELANGGAN}/${id}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Pelanggan tidak ditemukan');
  }

  return response.json();
}

export async function createPelanggan(data: {
  nama_pelanggan: string;
  alamat?: string;
  telepon?: string;
  email?: string;
}): Promise<PelangganResponse> {
  const token = await getToken();
  
  console.log('createPelanggan - Sending request:', data);
  
  const response = await fetch(API_ENDPOINTS.PELANGGAN, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();
  console.log('createPelanggan - Response:', { status: response.status, result });
  
  if (!response.ok) {
    // Handle validation errors (422)
    if (result.errors) {
      const errorMessages = Object.entries(result.errors)
        .map(([field, messages]: [string, any]) => `${field}: ${messages.join(', ')}`)
        .join('\n');
      throw new Error(errorMessages);
    }
    throw new Error(result.message || `Gagal menambahkan pelanggan (${response.status})`);
  }

  return result;
}

export async function updatePelanggan(
  id: number,
  data: {
    nama_pelanggan: string;
    alamat?: string;
    telepon?: string;
    email?: string;
  }
): Promise<PelangganResponse> {
  const token = await getToken();
  const response = await fetch(`${API_ENDPOINTS.PELANGGAN}/${id}`, {
    method: 'PUT',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Gagal mengupdate pelanggan');
  }

  return result;
}

export async function deletePelanggan(id: number): Promise<PelangganResponse> {
  const token = await getToken();
  const response = await fetch(`${API_ENDPOINTS.PELANGGAN}/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Gagal menghapus pelanggan');
  }

  return result;
}
