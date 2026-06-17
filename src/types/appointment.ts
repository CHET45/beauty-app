import type { Service } from './service';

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
  customer_name: string;
  phone_country_code: string;
  customer_phone: string;
  customer_email: string | null;
  starts_at: string;
  ends_at: string;
  status: AppointmentStatus;
  notes: string | null;
  service?: Service;
};

export type NewAppointment = {
  service_id: number;
  customer_name: string;
  phone_country_code: string;
  customer_phone: string;
  customer_email?: string | null;
  starts_at: string;
  notes?: string | null;
};
