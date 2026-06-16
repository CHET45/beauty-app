import type { Service, ServicePayload } from '@/types/service';

const BASE = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost/api';

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      ...(init?.headers as Record<string, string> | undefined),
    },
  });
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
