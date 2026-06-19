import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_LABEL_KEY, STATUS_META } from '@/lib/status';
import { useI18n } from '@/lib/i18n';
import type { AppointmentStatus } from '@/types/appointment';

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const { t } = useI18n();
  const meta = STATUS_META[status];

  return (
    <View style={[styles.badge, { backgroundColor: meta.bg, borderColor: meta.border }]}>
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text style={[styles.label, { color: meta.color }]}>{t(STATUS_LABEL_KEY[status])}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
    borderWidth: 1,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { fontSize: 14, fontWeight: '700', letterSpacing: 0.4 },
});
