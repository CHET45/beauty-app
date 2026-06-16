import type { Service, ServicePayload } from '@/types/service';
import { getAdminAuthHeaders, removeAdminToken } from '@/lib/auth';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost/api';

export class AdminAuthError extends Error {
  constructor(message = 'Admin login required.') {
    super(message);
    this.name = 'AdminAuthError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const authHeaders = await getAdminAuthHeaders();

  if (!authHeaders) {
    throw new AdminAuthError();
  }

  const res = await fetch(`${BASE}/admin${path}`, {
    ...init,
    headers: {
      ...authHeaders,
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init?.headers as Record<string, string> | undefined),
    },
  });

  if (res.status === 401 || res.status === 403) {
    await removeAdminToken();
    throw new AdminAuthError('Admin session expired.');
  }

  const json = await res.json().catch(() => ({})) as Record<string, unknown>;

  if (!res.ok) {
    throw new Error((json['message'] as string | undefined) ?? `HTTP ${res.status}`);
  }
  return json as T;
}

export async function fetchServices(): Promise<Service[]> {
  const json = await request<{ data: Service[] }>('/services');
  return json.data;
}

export async function createService(payload: ServicePayload): Promise<Service> {
  const json = await request<{ data: Service }>('/services', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return json.data;
}

export async function updateService(id: number, payload: ServicePayload): Promise<Service> {
  const json = await request<{ data: Service }>(`/services/${id}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return json.data;
}

export async function deleteServiceById(id: number): Promise<void> {
  await request(`/services/${id}`, { method: 'DELETE' });
}
