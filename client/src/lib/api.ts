import axios from 'axios';
import type {
  AdminUser,
  LoginResponse,
  SiteSettings,
  Tour,
  TourPayload,
  ToursResponse,
} from '../types';

const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:8000/api';

export const TOKEN_STORAGE_KEY = 'ojana_admin_token';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export async function fetchActiveTours(): Promise<ToursResponse> {
  const response = await api.get<ToursResponse>('/tours');
  return response.data;
}

export async function fetchTourBySlug(slug: string): Promise<Tour> {
  const response = await api.get<{ data: Tour }>(`/tours/${slug}`);
  return response.data.data;
}

export async function fetchPublicSettings(): Promise<SiteSettings> {
  const response = await api.get<{ data: SiteSettings }>('/settings/public');
  return response.data.data;
}

export async function checkApiHealth(): Promise<{
  status: string;
  service: string;
  database: string;
}> {
  const response = await api.get('/health');
  return response.data;
}

// Auth API
export async function loginAdmin(
  email: string,
  password: string
): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>('/auth/login', {
    email,
    password,
  });
  return response.data;
}

export async function fetchCurrentAdmin(): Promise<AdminUser> {
  const response = await api.get<{ admin: AdminUser }>('/auth/me');
  return response.data.admin;
}

// Admin Tours CRUD API
export async function fetchAdminTours(): Promise<ToursResponse> {
  const response = await api.get<ToursResponse>('/admin/tours');
  return response.data;
}

export async function fetchAdminTourById(id: string): Promise<Tour> {
  const response = await api.get<{ data: Tour }>(`/admin/tours/${id}`);
  return response.data.data;
}

export async function createAdminTour(payload: TourPayload): Promise<Tour> {
  const response = await api.post<{ data: Tour }>('/admin/tours', payload);
  return response.data.data;
}

export async function updateAdminTour(
  id: string,
  payload: Partial<TourPayload>
): Promise<Tour> {
  const response = await api.put<{ data: Tour }>(`/admin/tours/${id}`, payload);
  return response.data.data;
}

export async function deleteAdminTour(id: string): Promise<void> {
  await api.delete(`/admin/tours/${id}`);
}

// Admin Settings API
export async function updateAdminSettings(payload: {
  defaultWhatsappNumber: string;
  siteTitle: string;
  agencyEmail: string;
}): Promise<SiteSettings> {
  const response = await api.put<{ data: SiteSettings }>('/admin/settings', payload);
  return response.data.data;
}

// Admin Image Upload API
export async function uploadAdminImage(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('image', file);
  const response = await api.post<{ url: string }>('/admin/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    timeout: 30000,
  });
  return response.data.url;
}
