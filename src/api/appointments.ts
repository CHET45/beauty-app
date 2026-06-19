import type { Appointment, AppointmentStatus, NewAppointment, Slot } from '@/types/appointment';
import type { Service } from '@/types/service';
import { adminFetch, publicFetch } from './client';

type SlotsResponse = {
  date: string;
  service: Service;
  specialist_id: number | null;
  slots: Slot[];
};

export async function fetchAvailableSlots(
  serviceId: number,
  date: string,
  specialistId?: number | null,
): Promise<SlotsResponse> {
  const json = await publicFetch<{ data: SlotsResponse }>('/available-slots', {
    query: { service_id: serviceId, date, specialist_id: specialistId ?? undefined },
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

// Returns every appointment; the admin app filters and sorts client-side.
export async function fetchAppointments(): Promise<Appointment[]> {
  const json = await adminFetch<{ data: Appointment[] }>('/appointments');
  return json.data;
}

export async function updateAppointmentStatus(id: number, status: AppointmentStatus): Promise<Appointment> {
  const json = await adminFetch<{ data: Appointment }>(`/appointments/${id}/status`, {
    method: 'PATCH',
    body: { status },
  });
  return json.data;
}

// Admin assignment may deliberately choose an active specialist outside the
// normal service list; the public booking flow remains service-restricted.
export async function updateAppointmentSpecialist(
  id: number,
  specialistId: number | null,
): Promise<Appointment> {
  const json = await adminFetch<{ data: Appointment }>(`/appointments/${id}`, {
    method: 'PATCH',
    body: { specialist_id: specialistId },
  });
  return json.data;
}

export async function deleteAppointment(id: number): Promise<void> {
  await adminFetch(`/appointments/${id}`, { method: 'DELETE' });
}
