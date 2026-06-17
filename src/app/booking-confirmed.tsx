import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui';
import { formatDateTime } from '@/lib/format';
import { P } from '@/theme';

export default function BookingConfirmedScreen() {
  const router = useRouter();
  const { service, startsAt, phone } = useLocalSearchParams<{
    service?: string;
    startsAt?: string;
    phone?: string;
  }>();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.inner}>
        <View style={styles.iconWrap}>
          <Text style={styles.icon}>OK</Text>
        </View>

        <Text style={styles.title}>Booking created</Text>
        <Text style={styles.subtitle}>
          We will see you at the salon. You can track your booking status in My bookings.
        </Text>

        <View style={styles.card}>
          {service ? <Detail label="Service" value={service} /> : null}
          {startsAt ? <Detail label="Date and time" value={formatDateTime(startsAt)} /> : null}
          {phone ? <Detail label="Phone" value={phone} /> : null}
        </View>

        <View style={styles.actions}>
          <Button
            label="My bookings"
            variant="primary"
            onPress={() =>
              router.replace({ pathname: '/my-bookings', params: phone ? { phone } : {} })
            }
            style={styles.actionBtn}
          />
          <Button
            label="Home"
            variant="ghost"
            onPress={() => router.replace('/')}
            style={styles.actionBtn}
          />
        </View>
      </View>
    </SafeAreaView>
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
  screen: { flex: 1, backgroundColor: P.bg },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 14,
  },
  iconWrap: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: P.activeBg,
    borderWidth: 1,
    borderColor: P.activeBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  icon: { fontSize: 34, color: P.activeGreen, fontWeight: '700' },
  title: { fontSize: 24, fontWeight: '800', color: P.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 14, color: P.textSub, textAlign: 'center', lineHeight: 21 },
  card: {
    width: '100%',
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 20,
    gap: 12,
    marginTop: 8,
  },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  detailLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  detailValue: { fontSize: 14, color: P.text, flexShrink: 1, textAlign: 'right' },
  actions: { width: '100%', gap: 10, marginTop: 8 },
  actionBtn: { width: '100%' },
});
