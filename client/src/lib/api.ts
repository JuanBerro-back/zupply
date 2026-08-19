/**
 * Zupply Fetch Wrapper & API Client
 * Provee la función bn() para peticiones HTTP autenticadas con manejo de errores y JWT
 */

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export interface RequestOptions extends RequestInit {
  data?: any;
  params?: Record<string, string | number | boolean | undefined>;
}

export async function bn<T = any>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const token = localStorage.getItem('zupply_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint.startsWith('/') ? '' : '/'}${endpoint}`;

  if (options.params) {
    const query = new URLSearchParams();
    Object.entries(options.params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        query.append(key, String(val));
      }
    });
    const queryString = query.toString();
    if (queryString) {
      url += (url.includes('?') ? '&' : '?') + queryString;
    }
  }

  const config: RequestInit = {
    method: options.method || (options.data ? 'POST' : 'GET'),
    headers,
    ...options
  };

  if (options.data) {
    config.body = JSON.stringify(options.data);
  }

  try {
    const response = await fetch(url, config);

    if (response.status === 401) {
      // Unauthorized: clear token if expired
      localStorage.removeItem('zupply_token');
      localStorage.removeItem('zupply_user');
      if (!window.location.pathname.includes('login')) {
        window.dispatchEvent(new CustomEvent('zupply_auth_expired'));
      }
    }

    const json = await response.json().catch(() => null);

    if (!response.ok) {
      throw new Error(json?.error || `Error ${response.status}: ${response.statusText}`);
    }

    return json as T;
  } catch (error: any) {
    console.error(`[API Error ${options.method || 'GET'} ${url}]:`, error);
    throw error;
  }
}

export const api = {
  get: <T = any>(url: string, params?: Record<string, any>) => bn<T>(url, { method: 'GET', params }),
  post: <T = any>(url: string, data?: any) => bn<T>(url, { method: 'POST', data }),
  patch: <T = any>(url: string, data?: any) => bn<T>(url, { method: 'PATCH', data }),
  put: <T = any>(url: string, data?: any) => bn<T>(url, { method: 'PUT', data }),
  delete: <T = any>(url: string) => bn<T>(url, { method: 'DELETE' }),
};
