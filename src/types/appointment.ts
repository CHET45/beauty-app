import type { Service } from './service';
import type { Specialist } from './specialist';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export type Slot = {
  time: string;
  starts_at: string;
  ends_at: string;
  available: boolean;
};

export type Appointment = {
  id: number;
  service_id: number;
  specialist_id: number | null;
  customer_name: string;
  phone_country_code: string;
  customer_phone: string;
  customer_email: string | null;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  notes: string | null;
  service?: Service;
  specialist?: Specialist | null;
};

export type NewAppointment = {
  service_id: number;
  // null / omitted = "no preference"; the salon assigns a specialist later.
  specialist_id?: number | null;
  customer_name: string;
  phone_country_code: string;
  customer_phone: string;
  customer_email?: string | null;
  starts_at: string;
  notes?: string | null;
};
