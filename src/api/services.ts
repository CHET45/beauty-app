import type { Service, ServicePayload } from '@/types/service';
import { adminFetch, publicFetch } from './client';

// Public: only active services, shown to customers.
export async function fetchActiveServices(): Promise<Service[]> {
  const json = await publicFetch<{ data: Service[] }>('/services');
  return json.data;
}

// Admin: full catalog including inactive services.
export async function fetchServices(): Promise<Service[]> {
  const json = await adminFetch<{ data: Service[] }>('/services');
  return json.data;
}

export async function createService(payload: ServicePayload): Promise<Service> {
  const json = await adminFetch<{ data: Service }>('/services', {
    method: 'POST',
    body: payload,
  });
  return json.data;
}

export async function updateService(id: number, payload: ServicePayload): Promise<Service> {
  const json = await adminFetch<{ data: Service }>(`/services/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return json.data;
}

export async function deleteServiceById(id: number): Promise<void> {
  await adminFetch(`/services/${id}`, { method: 'DELETE' });
}
