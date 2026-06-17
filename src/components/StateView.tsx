import React, { type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { P } from '@/theme';
import { Button } from '@/components/ui';

export function Loading({ label }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={P.gold} />
      {label ? <Text style={styles.muted}>{label}</Text> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <View style={styles.center}>
      <Text style={styles.errorIcon}>⚠</Text>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.muted}>{message}</Text>
      {onRetry ? <Button label="Try again" variant="ghost" onPress={onRetry} style={styles.action} /> : null}
    </View>
  );
}

export function EmptyState({
  icon = '✦',
  title,
  subtitle,
  action,
}: {
  icon?: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {subtitle ? <Text style={styles.muted}>{subtitle}</Text> : null}
      {action ? <View style={styles.action}>{action}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 60,
  },
  empty: { alignItems: 'center', paddingVertical: 72, gap: 10 },
  errorIcon: { fontSize: 32, color: P.danger },
  emptyIcon: { fontSize: 36, color: P.goldDim, marginBottom: 4 },
  title: { fontSize: 16, fontWeight: '700', color: P.text },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: P.textSub },
  muted: { fontSize: 13, color: P.textMuted, textAlign: 'center', maxWidth: 320 },
  action: { marginTop: 8 },
});
