import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import type { ApiResponse } from '@printconnect/shared';

const API_BASE = 'http://localhost:3001/api/v1';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  const token = await SecureStore.getItemAsync('access_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;

export async function apiGet<T>(url: string): Promise<T> {
  const { data } = await api.get<ApiResponse<T>>(url);
  return data.data as T;
}

export async function apiPost<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.post<ApiResponse<T>>(url, body);
  return data.data as T;
}

export async function apiPut<T>(url: string, body?: unknown): Promise<T> {
  const { data } = await api.put<ApiResponse<T>>(url, body);
  return data.data as T;
}

export async function apiDelete(url: string): Promise<void> {
  await api.delete(url);
}

export async function apiUpload(url: string, fileUri: string, fileName: string): Promise<string> {
  const formData = new FormData();
  formData.append('file', {
    uri: fileUri,
    name: fileName,
    type: 'application/sla',
  } as any);
  const { data } = await api.post<ApiResponse<{ url: string }>>(url, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data!.url;
}
