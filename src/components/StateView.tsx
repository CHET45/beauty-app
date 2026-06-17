import React, { type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { F, P } from '@/theme';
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
      <View style={[styles.iconWrap, styles.iconWrapDanger]}>
        <Text style={styles.errorIcon}>{'!'}</Text>
      </View>
      <Text style={styles.title}>Something went wrong</Text>
      <Text style={styles.muted}>{message}</Text>
      {onRetry ? <Button label="Try again" variant="ghost" onPress={onRetry} style={styles.action} /> : null}
    </View>
  );
}

export function EmptyState({
  icon = '\u2767',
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
      <View style={styles.iconWrap}>
        <Text style={styles.emptyIcon}>{icon}</Text>
      </View>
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
    gap: 10,
    paddingVertical: 60,
  },
  empty: { alignItems: 'center', paddingVertical: 64, gap: 8 },
  iconWrap: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(154,106,60,0.22)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  iconWrapDanger: {
    backgroundColor: P.dangerBg,
    borderColor: P.dangerBorder,
  },
  errorIcon: { fontSize: 30, color: P.danger, fontFamily: F.bold, lineHeight: 36 },
  emptyIcon: { fontSize: 28, color: P.gold, lineHeight: 34 },
  title: { fontSize: 19, color: P.text, fontFamily: F.display },
  emptyTitle: { fontSize: 21, color: P.text, fontFamily: F.display, letterSpacing: 0.2 },
  muted: { fontSize: 13.5, color: P.textMuted, textAlign: 'center', maxWidth: 340, lineHeight: 20, fontFamily: F.body },
  action: { marginTop: 10 },
});
