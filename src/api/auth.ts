import { adminFetch, publicFetch } from './client';

export async function adminLogin(email: string, password: string): Promise<string> {
  const json = await publicFetch<{ token: string }>('/admin/login', {
    method: 'POST',
    body: { email, password },
  });
  return json.token;
}

export async function adminLogout(): Promise<void> {
  try {
    await adminFetch('/logout', { method: 'POST' });
  } catch {
    // Best-effort server revoke; the local token is cleared regardless.
  }
}
