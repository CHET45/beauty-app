import { adminFetch, publicFetch } from './client';

export type AdminUser = {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
};

export async function adminLogin(email: string, password: string): Promise<{ token: string; user: AdminUser }> {
  const json = await publicFetch<{ token: string; user: AdminUser }>('/admin/login', {
    method: 'POST',
    body: { email, password },
  });
  return { token: json.token, user: json.user };
}

export async function adminLogout(): Promise<void> {
  // Best-effort: revoke the token server-side, but never block the local sign-out.
  try {
    await adminFetch('/logout', { method: 'POST' });
  } catch {
    // ignore — the local token is cleared regardless.
  }
}
