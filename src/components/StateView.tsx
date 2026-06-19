import React, { type ReactNode } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { P } from '@/theme';
import { Button } from '@/components/ui';
import { useI18n } from '@/lib/i18n';

export function Loading({ label }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator size="large" color={P.gold} />
      {label ? <Text style={styles.muted}>{label}</Text> : null}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.center}>
      <View style={styles.errorIconWrap}>
        <Text style={styles.errorIcon}>!</Text>
      </View>
      <Text style={styles.title}>{t('common.somethingWrong')}</Text>
      <Text style={styles.muted}>{message}</Text>
      {onRetry ? (
        <Button label={t('common.tryAgain')} variant="ghost" onPress={onRetry} style={styles.action} />
      ) : null}
    </View>
  );
}

export function EmptyState({
  icon = '✦',
  title,
  subtitle,
  action,
}: {
  icon?: string | ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <View style={styles.emptyIconWrap}>
        {typeof icon === 'string' ? <Text style={styles.emptyIcon}>{icon}</Text> : icon}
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
    gap: 12,
    paddingVertical: 60,
  },
  empty: { alignItems: 'center', paddingVertical: 64, gap: 12 },
  errorIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: P.dangerBg,
    borderWidth: 1,
    borderColor: P.dangerBorder,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorIcon: { fontSize: 28, fontWeight: '800', color: P.danger },
  emptyIconWrap: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(126,82,38,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  emptyIcon: { fontSize: 28, color: P.gold },
  title: { fontSize: 17, fontWeight: '700', color: P.text },
  emptyTitle: { fontSize: 19, fontWeight: '700', color: P.text, letterSpacing: -0.2 },
  muted: { fontSize: 15, color: P.textMuted, textAlign: 'center', maxWidth: 340, lineHeight: 20 },
  action: { marginTop: 8 },
});
