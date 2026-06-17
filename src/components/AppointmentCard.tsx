import React, { type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { StatusBadge } from '@/components/StatusBadge';
import { formatDate, formatTime } from '@/lib/format';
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
  const serviceName = appointment.service?.name ?? `Service #${appointment.service_id}`;
  const timeRange = `${formatTime(appointment.starts_at)}-${formatTime(appointment.ends_at)}`;

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <Text style={styles.name} numberOfLines={2}>{serviceName}</Text>
        <StatusBadge status={appointment.status} />
      </View>

      <View style={styles.when}>
        <Text style={styles.date}>{formatDate(appointment.starts_at)}</Text>
        <Text style={styles.time}>{timeRange}</Text>
      </View>

      {showCustomer ? (
        <View style={styles.details}>
          <Detail label="Customer" value={appointment.customer_name} />
          <Detail
            label="Phone"
            value={`${appointment.phone_country_code} ${appointment.customer_phone}`}
          />
          {appointment.customer_email ? <Detail label="Email" value={appointment.customer_email} /> : null}
        </View>
      ) : null}

      {appointment.notes ? (
        <View style={styles.notes}>
          <Text style={styles.notesLabel}>Notes</Text>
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
  when: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  date: { fontSize: 14, color: P.textSub },
  time: { fontSize: 15, fontWeight: '700', color: P.gold, letterSpacing: 0.2 },
  details: {
    gap: 6,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  detailLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  detailValue: { fontSize: 14, color: P.textSub, flexShrink: 1, textAlign: 'right' },
  notes: {
    gap: 3,
    backgroundColor: P.bg,
    borderRadius: 10,
    padding: 12,
  },
  notesLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  notesText: { fontSize: 14, color: P.textSub, lineHeight: 20 },
  footer: { gap: 10, paddingTop: 4 },
});
