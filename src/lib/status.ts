import { P } from '@/theme';
import type { TKey } from '@/lib/i18n';
import type { AppointmentStatus } from '@/types/appointment';

type StatusMeta = {
  color: string;
  bg: string;
  border: string;
};

export const STATUS_META: Record<AppointmentStatus, StatusMeta> = {
  pending: { color: P.gold, bg: P.goldBg, border: 'rgba(126,82,38,0.30)' },
  confirmed: { color: P.activeGreen, bg: P.activeBg, border: P.activeBorder },
  completed: { color: P.info, bg: P.infoBg, border: P.infoBorder },
  cancelled: { color: P.danger, bg: P.dangerBg, border: P.dangerBorder },
};

// i18n keys for status labels (resolved with t() at the call site).
export const STATUS_LABEL_KEY: Record<AppointmentStatus, TKey> = {
  pending: 'status.pending',
  confirmed: 'status.confirmed',
  completed: 'status.completed',
  cancelled: 'status.cancelled',
};

export const STATUS_ORDER: AppointmentStatus[] = ['pending', 'confirmed', 'completed', 'cancelled'];
