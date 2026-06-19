import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';

export const PUBLIC_CONTENT_MAX = 940;

export function PublicHeader({ right }: { right?: ReactNode }) {
  const router = useRouter();
  const { t } = useI18n();

  return (
    <View style={styles.headerWrap}>
      <View style={styles.header}>
        <Pressable style={styles.brandRow} onPress={() => router.replace('/')} accessibilityRole="link">
          <View style={styles.brandMark}>
            <Text style={styles.brandMarkText}>✦</Text>
          </View>
          <Text style={styles.brand}>{t('app.name')}</Text>
        </Pressable>
        {right ? <View style={styles.headerActions}>{right}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    borderBottomWidth: 1,
    borderBottomColor: P.border,
    backgroundColor: P.surface,
  },
  header: {
    width: '100%',
    maxWidth: PUBLIC_CONTENT_MAX,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 24,
    paddingVertical: 14,
  },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  brandMark: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(126,82,38,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkText: { fontSize: 16, color: P.gold },
  brand: { fontSize: 22, fontWeight: '800', color: P.gold, letterSpacing: -0.4 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 0 },
});
