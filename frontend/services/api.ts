import { ApiResponse } from '@/types';

// Deployed by default; opt in to local development with NEXT_PUBLIC_TEKNIKO_LOCAL_BACKEND=true.
export const BACKEND_ORIGIN = process.env.NODE_ENV === 'development' && process.env.NEXT_PUBLIC_TEKNIKO_LOCAL_BACKEND === 'true'
  ? 'http://127.0.0.1:5000' : 'https://konnect.teknikoai.com';
// Browser calls are same-origin. Server-side SEO and sitemap calls need an absolute URL.
export const API_URL = typeof window === 'undefined'
  ? `${BACKEND_ORIGIN}/api`
  : '/backend-api';

export function resolveMediaUrl(url?: string): string {
  const value = url?.trim();
  if (!value) return '';
  if (/^(data:|blob:)/i.test(value)) return value;
  if (value.startsWith('/backend-api/')) return value;
  try {
    const parsed = new URL(value, BACKEND_ORIGIN + '/');
    const local = ['localhost', '127.0.0.1', '[::1]', '0.0.0.0'].includes(parsed.hostname);
    const live = parsed.hostname === new URL(BACKEND_ORIGIN).hostname;
    if ((local || live) && /^\/(?:api\/)?uploads\//.test(parsed.pathname)) {
      const path = parsed.pathname.replace(/^\/(?:api\/)?uploads\//, '/uploads/');
      return `/backend-media${path.slice("/uploads".length)}${parsed.search}${parsed.hash}`;
    }
    if (local) return `${BACKEND_ORIGIN}${parsed.pathname}${parsed.search}${parsed.hash}`;
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    return parsed.href;
  } catch {
    return '';
  }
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
