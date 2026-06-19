import type { AdminUser } from '@/types/user';
import { adminFetch, publicFetch } from './client';

export async function adminLogin(email: string, password: string): Promise<string> {
  const json = await publicFetch<{ token: string }>('/admin/login', {
    method: 'POST',
    body: { email, password },
  });
  return json.token;
}

export async function fetchAdminUser(): Promise<AdminUser> {
  const json = await adminFetch<{ data: AdminUser }>('/me');
  return json.data;
}

export async function adminLogout(): Promise<void> {
  try {
    await adminFetch('/logout', { method: 'POST' });
  } catch {
    // Best-effort server revoke; the local token is cleared regardless.
  }
}
