import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { adminLogout, fetchAdminUser } from '@/api/auth';
import { AdminAuthError } from '@/api/client';
import type { AdminUser } from '@/types/user';
import { getAdminToken, removeAdminToken, saveAdminToken } from './auth';

type AdminAuthState = {
  token: string | null;
  user: AdminUser | null;
  isLoading: boolean;
  signIn: (token: string) => Promise<void>;
  signOut: () => Promise<void>;
};

const AdminAuthContext = createContext<AdminAuthState | undefined>(undefined);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AdminUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadUser = useCallback(async () => {
    try {
      setUser(await fetchAdminUser());
    } catch (e) {
      // A stale/invalid token surfaces here; the API client already cleared it,
      // so drop the session locally too.
      if (e instanceof AdminAuthError) {
        await removeAdminToken();
        setToken(null);
        setUser(null);
      }
    }
  }, []);

  useEffect(() => {
    let active = true;
    getAdminToken().then((stored) => {
      if (!active) return;
      setToken(stored);
      setIsLoading(false);
      if (stored) void loadUser();
    });
    return () => {
      active = false;
    };
  }, [loadUser]);

  const signIn = useCallback(
    async (newToken: string) => {
      await saveAdminToken(newToken);
      setToken(newToken);
      await loadUser();
    },
    [loadUser],
  );

  const signOut = useCallback(async () => {
    await adminLogout();
    await removeAdminToken();
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, isLoading, signIn, signOut }),
    [token, user, isLoading, signIn, signOut],
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthState {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error('useAdminAuth must be used within an AdminAuthProvider.');
  }
  return ctx;
}
