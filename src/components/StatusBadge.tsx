import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { STATUS_META } from '@/lib/status';
import { F } from '@/theme';
import type { AppointmentStatus } from '@/types/appointment';

export function StatusBadge({ status }: { status: AppointmentStatus }) {
  const meta = STATUS_META[status];

  return (
    <View style={[styles.badge, { backgroundColor: meta.bg, borderColor: meta.border }]}>
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <Text style={[styles.label, { color: meta.color }]}>{meta.label}</Text>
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
    paddingVertical: 4,
    borderRadius: 20,
    borderWidth: 1,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  label: { fontSize: 11, fontFamily: F.semibold, letterSpacing: 0.5 },
});
