import { P } from '@/theme';
import type { AppointmentStatus } from '@/types/appointment';

type StatusMeta = {
  label: string;
  color: string;
  bg: string;
  border: string;
};

export const STATUS_META: Record<AppointmentStatus, StatusMeta> = {
  pending: { label: 'Pending', color: P.gold, bg: P.goldBg, border: 'rgba(201,169,110,0.30)' },
  confirmed: { label: 'Confirmed', color: P.activeGreen, bg: P.activeBg, border: P.activeBorder },
  completed: { label: 'Completed', color: P.info, bg: P.infoBg, border: P.infoBorder },
  cancelled: { label: 'Cancelled', color: P.danger, bg: P.dangerBg, border: P.dangerBorder },
};

export const STATUS_ORDER: AppointmentStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];
