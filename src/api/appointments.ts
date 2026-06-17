import type { Appointment, AppointmentStatus, NewAppointment, Slot } from '@/types/appointment';
import type { Service } from '@/types/service';
import { adminFetch, publicFetch } from './client';

type SlotsResponse = {
  date: string;
  service: Service;
  slots: Slot[];
};

// Public booking flow.
export async function fetchAvailableSlots(serviceId: number, date: string): Promise<SlotsResponse> {
  const json = await publicFetch<{ data: SlotsResponse }>('/available-slots', {
    query: { service_id: serviceId, date },
  });
  return json.data;
}

export async function createAppointment(payload: NewAppointment): Promise<Appointment> {
  const json = await publicFetch<{ data: Appointment }>('/appointments', {
    method: 'POST',
    body: payload,
  });
  return json.data;
}

export async function fetchAppointmentsByPhone(
  phone: string,
  countryCode?: string,
): Promise<Appointment[]> {
  const json = await publicFetch<{ data: Appointment[] }>('/appointments', {
    query: countryCode ? { phone, phone_country_code: countryCode } : { phone },
  });
  return json.data;
}

// Admin management.
export type AppointmentFilters = {
  date?: string;
  date_from?: string;
  date_to?: string;
  status?: string;
  phone?: string;
  name?: string;
  service_id?: number;
  sort?: string;
  direction?: string;
};

export async function fetchAppointments(filters: AppointmentFilters = {}): Promise<Appointment[]> {
  const json = await adminFetch<{ data: Appointment[] }>('/appointments', { query: filters });
  return json.data;
}

export async function updateAppointmentStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
  const json = await adminFetch<{ data: Appointment }>(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
  return json.data;
}

export async function deleteAppointment(id: number): Promise<void> {
  await adminFetch(`/appointments/${id}`, { method: 'DELETE' });
}
