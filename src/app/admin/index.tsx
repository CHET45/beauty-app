import { Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ScreenHeader } from '@/components/ScreenHeader';
import { Button, useHover } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { P } from '@/theme';

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { signOut } = useAdminAuth();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.inner}>
        <ScreenHeader
          title="Admin"
          subtitle="Salon management panel"
          right={<Button label="Sign out" variant="ghost" compact onPress={signOut} />}
        />

        <View style={styles.grid}>
          <NavCard
            glyph="✦"
            title="Services"
            subtitle="Service catalog: add, edit, deactivate"
            onPress={() => router.push('/admin/services')}
          />
          <NavCard
            glyph="◷"
            title="Bookings"
            subtitle="Customer requests, statuses, and schedule"
            onPress={() => router.push('/admin/appointments')}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function NavCard({
  glyph,
  title,
  subtitle,
  onPress,
}: {
  glyph: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const { hovered, hoverProps } = useHover();

  return (
    <Pressable {...hoverProps} onPress={onPress} style={[styles.card, hovered && styles.cardHover]}>
      <View style={styles.cardIcon}>
        <Text style={styles.cardGlyph}>{glyph}</Text>
      </View>
      <View style={styles.cardBody}>
        <Text style={styles.cardTitle}>{title}</Text>
        <Text style={styles.cardSub}>{subtitle}</Text>
      </View>
      <Text style={styles.cardArrow}>→</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  grid: { gap: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 20,
  },
  cardHover: { backgroundColor: P.surfaceHover, borderColor: P.borderHover },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardGlyph: { fontSize: 20, color: P.gold },
  cardBody: { flex: 1, gap: 3 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  cardSub: { fontSize: 13, color: P.textMuted, lineHeight: 18 },
  cardArrow: { fontSize: 18, color: P.textMuted },
});
