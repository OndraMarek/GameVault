export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:7154';

const AUTH_TOKEN_KEY = 'gamevault_auth_token';

export function getAuthToken(): string | null {
  try {
    return localStorage.getItem(AUTH_TOKEN_KEY);
  } catch (error) {
    console.warn('Failed to read auth token:', error);
    return null;
  }
}

export function setAuthToken(token: string): void {
  try {
    localStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch (error) {
    console.warn('Failed to persist auth token:', error);
  }
}

export function clearAuthToken(): void {
  try {
    localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch (error) {
    console.warn('Failed to clear auth token:', error);
  }
}

export async function apiFetch(
  path: string,
  init: RequestInit = {},
): Promise<Response> {
  const token = getAuthToken();
  const headers = new Headers(init.headers);

  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  return fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers,
  });
}

export async function extractApiError(
  response: Response,
  fallback: string,
): Promise<string> {
  try {
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('application/json')) {
      const data = await response.json();
      if (data && typeof data.message === 'string' && data.message.trim()) {
        return data.message;
      }
      if (data && typeof data.title === 'string' && data.title.trim()) {
        return data.title;
      }
    } else {
      const text = await response.text();
      if (text.trim()) return text.trim();
    }
  } catch (error) {
    console.warn('Failed to parse API error response:', error);
  }
  return fallback;
}
