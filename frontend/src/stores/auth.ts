import { create } from 'zustand';

interface AuthUser {
  username: string;
  email: string;
  name: string;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  restore: () => void;
}

const STORAGE_KEY = 'nams_auth';

function loadAuth(): { user: AuthUser | null; isAuthenticated: boolean } {
  if (typeof window === 'undefined') return { user: null, isAuthenticated: false };
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const data = JSON.parse(raw);
      if (data?.user && data?.isAuthenticated) return data;
    }
  } catch { /* ignore */ }
  return { user: null, isAuthenticated: false };
}

function saveAuth(user: AuthUser | null, isAuthenticated: boolean) {
  if (typeof window === 'undefined') return;
  try {
    if (isAuthenticated && user) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, isAuthenticated }));
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch { /* ignore */ }
}

export const useAuthStore = create<AuthState>((set, get) => {
  const saved = loadAuth();

  return {
    user: saved.user,
    isAuthenticated: saved.isAuthenticated,

    login: async (username: string, password: string) => {
      return new Promise((resolve) => {
        setTimeout(() => {
          if (username === 'Hub' && password === 'hub1234') {
            const user = { username: 'Hub', email: 'Hub@nams.local', name: 'Hub' };
            set({ user, isAuthenticated: true });
            saveAuth(user, true);
            resolve(true);
          } else {
            resolve(false);
          }
        }, 800);
      });
    },

    logout: () => {
      set({ user: null, isAuthenticated: false });
      saveAuth(null, false);
    },

    restore: () => {
      const saved = loadAuth();
      set({ user: saved.user, isAuthenticated: saved.isAuthenticated });
    },
  };
});
