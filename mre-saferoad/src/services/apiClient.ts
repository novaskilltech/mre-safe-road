import { authHeaders } from '../state/authStore';

export async function apiFetch(path: string, init?: RequestInit) {
  const headers = {
    ...(init?.headers || {}),
    ...authHeaders(),
  };
  return fetch(path, { ...init, headers });
}
