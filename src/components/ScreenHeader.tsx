import React, { type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { P } from '@/theme';
import { useHover } from '@/components/ui';

export function ScreenHeader({
  title,
  subtitle,
  glyph = '✦',
  onBack,
  right,
}: {
  title: string;
  subtitle?: string;
  glyph?: string;
  onBack?: () => void;
  right?: ReactNode;
}) {
  return (
    <View style={styles.header}>
      <View style={styles.left}>
        {onBack ? <BackButton onPress={onBack} /> : (
          <View style={styles.logo}>
            <Text style={styles.logoText}>{glyph}</Text>
          </View>
        )}
        <View style={styles.titles}>
          <Text style={styles.title} numberOfLines={1}>{title}</Text>
          {subtitle ? <Text style={styles.sub} numberOfLines={1}>{subtitle}</Text> : null}
        </View>
      </View>
      {right ? <View style={styles.right}>{right}</View> : null}
    </View>
  );
}

function BackButton({ onPress }: { onPress: () => void }) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable {...hoverProps} onPress={onPress} style={[styles.back, hovered && styles.backHover]}>
      <Text style={styles.backText}>←</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 24,
  },
  left: { flexDirection: 'row', alignItems: 'center', gap: 14, flexShrink: 1 },
  right: { flexShrink: 0 },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: { fontSize: 18, color: P.gold },
  back: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backHover: { borderColor: P.borderHover, backgroundColor: P.surfaceHover },
  backText: { fontSize: 20, color: P.textSub },
  titles: { flexShrink: 1 },
  title: { fontSize: 26, fontWeight: '800', color: P.text, letterSpacing: -0.5 },
  sub: { fontSize: 13, color: P.textMuted, marginTop: 1, letterSpacing: 0.2 },
});
