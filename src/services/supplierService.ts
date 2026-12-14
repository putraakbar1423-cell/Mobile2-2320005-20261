import { API_ENDPOINTS } from '../config/api';
import { getToken } from './authService';

export interface Supplier {
  id: number;
  nama_supplier: string;
  alamat: string | null;
  telepon: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupplierListResponse {
  success: boolean;
  data: Supplier[];
  pagination: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

export interface SupplierResponse {
  success: boolean;
  message?: string;
  supplier?: Supplier;
  error?: string;
}

export async function getSupplierList(params?: {
  search?: string;
  sort_by?: 'nama_supplier';
  sort_order?: 'asc' | 'desc';
  per_page?: number;
  page?: number;
}): Promise<SupplierListResponse> {
  const token = await getToken();
  
  const queryParams = new URLSearchParams();
  if (params?.search) queryParams.append('search', params.search);
  if (params?.sort_by) queryParams.append('sort_by', params.sort_by);
  if (params?.sort_order) queryParams.append('sort_order', params.sort_order);
  if (params?.per_page) queryParams.append('per_page', params.per_page.toString());
  if (params?.page) queryParams.append('page', params.page.toString());

  const url = `${API_ENDPOINTS.SUPPLIER}${queryParams.toString() ? '?' + queryParams.toString() : ''}`;
  
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Gagal mengambil daftar supplier');
  }

  return response.json();
}

export async function getSupplierDetail(id: number): Promise<SupplierResponse> {
  const token = await getToken();
  const response = await fetch(`${API_ENDPOINTS.SUPPLIER}/${id}`, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error('Supplier tidak ditemukan');
  }

  return response.json();
}

export async function createSupplier(data: {
  nama_supplier: string;
  alamat?: string;
  telepon?: string;
  email?: string;
}): Promise<SupplierResponse> {
  const token = await getToken();
  
  console.log('createSupplier - Sending request:', data);
  
  const response = await fetch(API_ENDPOINTS.SUPPLIER, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(data),
  });

  const result = await response.json();
  console.log('createSupplier - Response:', { status: response.status, result });
  
  if (!response.ok) {
    // Handle validation errors (422)
    if (result.errors) {
      const errorMessages = Object.entries(result.errors)
        .map(([field, messages]: [string, any]) => `${field}: ${messages.join(', ')}`)
        .join('\n');
      throw new Error(errorMessages);
    }
    throw new Error(result.message || `Gagal menambahkan supplier (${response.status})`);
  }

  return result;
}

export async function updateSupplier(
  id: number,
  data: {
    nama_supplier: string;
    alamat?: string;
    telepon?: string;
    email?: string;
  }
): Promise<SupplierResponse> {
  const token = await getToken();
  const response = await fetch(`${API_ENDPOINTS.SUPPLIER}/${id}`, {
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
    throw new Error(result.message || 'Gagal mengupdate supplier');
  }

  return result;
}

export async function deleteSupplier(id: number): Promise<SupplierResponse> {
  const token = await getToken();
  const response = await fetch(`${API_ENDPOINTS.SUPPLIER}/${id}`, {
    method: 'DELETE',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Accept': 'application/json',
    },
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.message || 'Gagal menghapus supplier');
  }

  return result;
}
