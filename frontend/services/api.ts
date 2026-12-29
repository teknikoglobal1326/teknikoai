import { ApiResponse } from '@/types';

export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';
export const BACKEND_ORIGIN = process.env.NEXT_PUBLIC_BACKEND_ORIGIN || 'http://localhost:5000';

export function resolveMediaUrl(url?: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  return `${BACKEND_ORIGIN}${url.startsWith('/') ? '' : '/'}${url}`;
}

export function getStoredToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('cti_access_token');
}

export function setStoredTokens(accessToken: string, refreshToken?: string) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('cti_access_token', accessToken);
  if (refreshToken) {
    localStorage.setItem('cti_refresh_token', refreshToken);
  }
}

export function clearStoredTokens() {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('cti_access_token');
  localStorage.removeItem('cti_refresh_token');
}

async function tryRefreshToken(): Promise<string | null> {
  if (typeof window === 'undefined') return null;
  const refreshToken = localStorage.getItem('cti_refresh_token');
  if (!refreshToken) return null;
  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const json = await res.json();
    if (json?.data?.accessToken) {
      setStoredTokens(json.data.accessToken, json.data.refreshToken);
      return json.data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit & { skipAuth?: boolean } = {}
): Promise<ApiResponse<T>> {
  const { skipAuth, headers: customHeaders, ...rest } = options;
  const token = !skipAuth ? getStoredToken() : null;

  const headers: Record<string, string> = {
    ...(rest.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
    ...(customHeaders as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let res = await fetch(`${API_URL}${endpoint}`, {
    ...rest,
    headers,
    credentials: 'include',
    cache: rest.cache || 'no-store',
  });

  if (res.status === 401 && !skipAuth && typeof window !== 'undefined') {
    const newToken = await tryRefreshToken();
    if (newToken) {
      headers['Authorization'] = `Bearer ${newToken}`;
      res = await fetch(`${API_URL}${endpoint}`, {
        ...rest,
        headers,
        credentials: 'include',
        cache: 'no-store',
      });
    }
  }

  const json = await res.json().catch(() => ({
    success: false,
    message: `Request failed with status ${res.status}`,
  }));

  if (!res.ok || !json.success) {
    const errMsg =
      json?.errors?.[0]?.message || json?.message || `HTTP Error ${res.status}`;
    throw new Error(errMsg);
  }

  return json as ApiResponse<T>;
}

export async function uploadSingleFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('file', file);
  const res = await apiRequest<{ url: string }>('/uploads/single', {
    method: 'POST',
    body: formData,
  });
  return res.data.url;
}

export async function downloadAuthorizedFile(endpoint: string, filename: string) {
  const token = getStoredToken();
  const res = await fetch(`${API_URL}${endpoint}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: 'include',
  });
  if (!res.ok) {
    throw new Error('Failed to download file');
  }
  const blob = await res.blob();
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.URL.revokeObjectURL(url);
}
