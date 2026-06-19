import React, { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SpecialistAvatar } from '@/components/SpecialistAvatar';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate, formatDuration, formatPrice, formatTime } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Appointment } from '@/types/appointment';

export function AppointmentCard({
  appointment,
  showCustomer = false,
  footer,
}: {
  appointment: Appointment;
  showCustomer?: boolean;
  footer?: ReactNode;
}) {
  const { t } = useI18n();
  const serviceName =
    appointment.service?.name ?? t('appt.serviceFallback', { id: appointment.service_id });
  const timeRange = `${formatTime(appointment.starts_at)}–${formatTime(appointment.ends_at)}`;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.name} numberOfLines={2}>{serviceName}</Text>
        <StatusBadge status={appointment.status} />
      </View>

      <View style={styles.when}>
        <InfoBlock
          label={t('confirm.dateTime')}
          value={`${formatDate(appointment.starts_at)}, ${timeRange}`}
        />
        <InfoBlock
          label={t('common.duration')}
          value={formatDuration(appointment.service?.duration_minutes ?? 0)}
        />
        <InfoBlock
          label={t('common.price')}
          value={formatPrice(appointment.service?.price ?? 0)}
          accent
        />
      </View>

      <View style={styles.specialistPanel}>
        <SpecialistAvatar
          name={appointment.specialist?.name ?? t('appt.specialistNone')}
          photoUrl={appointment.specialist?.photo_url}
          size={40}
        />
        <View style={styles.specialistCopy}>
          <Text style={styles.sectionLabel}>{t('appt.specialist')}</Text>
          <Text
            style={[styles.specialistName, !appointment.specialist && styles.specialistNone]}
            numberOfLines={1}
          >
            {appointment.specialist?.name ?? t('appt.specialistNone')}
          </Text>
          {appointment.specialist?.title ? (
            <Text style={styles.specialistTitle} numberOfLines={1}>
              {appointment.specialist.title}
            </Text>
          ) : null}
        </View>
        {appointment.specialist?.phone ? (
          <Text style={styles.specialistPhone}>{appointment.specialist.phone}</Text>
        ) : null}
      </View>

      {showCustomer ? (
        <View style={styles.details}>
          <Detail label={t('appt.customer')} value={appointment.customer_name} />
          <Detail
            label={t('appt.phone')}
            value={`${appointment.phone_country_code} ${appointment.customer_phone}`}
          />
          {appointment.customer_email ? <Detail label={t('appt.email')} value={appointment.customer_email} /> : null}
        </View>
      ) : null}

      {appointment.notes ? (
        <View style={styles.notes}>
          <Text style={styles.notesLabel}>{t('appt.notes')}</Text>
          <Text style={styles.notesText}>{appointment.notes}</Text>
        </View>
      ) : null}

      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </View>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function InfoBlock({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <View style={styles.infoBlock}>
      <Text style={styles.sectionLabel}>{label}</Text>
      <Text style={[styles.infoValue, accent && styles.infoValueAccent]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: P.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: P.border,
    padding: 20,
    gap: 14,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  name: { flex: 1, fontSize: 18, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  when: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  infoBlock: {
    flexGrow: 1,
    flexBasis: 150,
    minWidth: 130,
    gap: 3,
    padding: 12,
    borderRadius: 11,
    backgroundColor: P.input,
  },
  sectionLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  infoValue: { fontSize: 15, lineHeight: 22, fontWeight: '600', color: P.textSub },
  infoValueAccent: { color: P.gold, fontWeight: '800' },
  specialistPanel: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  specialistCopy: { flex: 1, minWidth: 0, gap: 1 },
  specialistName: { fontSize: 15, lineHeight: 21, fontWeight: '700', color: P.textSub },
  specialistTitle: { fontSize: 14, lineHeight: 20, color: P.textMuted },
  specialistPhone: { fontSize: 14, lineHeight: 20, fontWeight: '600', color: P.textSub },
  specialistNone: { fontSize: 15, color: P.textMuted, fontStyle: 'italic' },
  details: {
    gap: 8,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  detailLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  detailValue: { fontSize: 15, color: P.text, flexShrink: 1, textAlign: 'right' },
  notes: {
    gap: 4,
    backgroundColor: P.input,
    borderRadius: 12,
    padding: 14,
  },
  notesLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  notesText: { fontSize: 15, color: P.textSub, lineHeight: 20 },
  footer: { gap: 10, paddingTop: 4 },
});
