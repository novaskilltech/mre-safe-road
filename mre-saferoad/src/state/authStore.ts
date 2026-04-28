import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_BASE } from '../config/api';

type AuthState = {
  userId?: string;
  token?: string;
  hydrated: boolean;
  ensureUser: () => Promise<void>;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      userId: undefined,
      token: undefined,
      hydrated: false,
      ensureUser: async () => {
        if (get().token) return;
        try {
          const res = await fetch(`${API_BASE}/auth/anon`, { method: 'POST' });
          if (!res.ok) throw new Error('auth_failed');
          const data = await res.json();
          set({ userId: data.userId ?? data.id, token: data.token });
        } catch (e) {
          console.warn('Anon auth failed, proceeding without backend', e);
        }
      },
    }),
    {
      name: 'auth-store',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => () => set({ hydrated: true }),
    }
  )
);

export function authHeaders() {
  const { token } = useAuthStore.getState();
  return token ? { Authorization: `Bearer ${token}` } : {};
}
