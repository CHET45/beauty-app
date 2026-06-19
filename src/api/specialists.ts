import type { Specialist, SpecialistPayload } from '@/types/specialist';
import { adminFetch, publicFetch } from './client';

// Public: active specialists who offer a given service (booking screen).
export async function fetchServiceSpecialists(serviceId: number): Promise<Specialist[]> {
  const json = await publicFetch<{ data: Specialist[] }>(`/services/${serviceId}/specialists`);
  return json.data;
}

export async function fetchSpecialists(): Promise<Specialist[]> {
  const json = await adminFetch<{ data: Specialist[] }>('/specialists');
  return json.data;
}

export async function createSpecialist(payload: SpecialistPayload): Promise<Specialist> {
  const json = await adminFetch<{ data: Specialist }>('/specialists', {
    method: 'POST',
    body: payload,
  });
  return json.data;
}

export async function updateSpecialist(id: number, payload: SpecialistPayload): Promise<Specialist> {
  const json = await adminFetch<{ data: Specialist }>(`/specialists/${id}`, {
    method: 'PUT',
    body: payload,
  });
  return json.data;
}

export async function deleteSpecialistById(id: number): Promise<void> {
  await adminFetch(`/specialists/${id}`, { method: 'DELETE' });
}
