import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { formatDateTime, formatPrice } from '@/lib/format';
import { P } from '@/theme';

export default function BookingConfirmedScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { service, startsAt, phone, price } = useLocalSearchParams<{
    service?: string;
    startsAt?: string;
    phone?: string;
    price?: string;
  }>();

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.inner}>
        <View style={styles.card}>
          <View style={styles.iconWrap}>
            <Text style={styles.icon}>✓</Text>
          </View>

          <Text style={styles.title}>{t('confirm.title')}</Text>
          <Text style={styles.subtitle}>{t('confirm.subtitle')}</Text>

          {service || startsAt || phone ? (
            <View style={styles.details}>
              {service ? <Detail label={t('confirm.service')} value={service} /> : null}
              {startsAt ? <Detail label={t('confirm.dateTime')} value={formatDateTime(startsAt)} /> : null}
              {phone ? <Detail label={t('confirm.phone')} value={phone} /> : null}
              {price ? <Detail label={t('book.total')} value={formatPrice(price)} accent /> : null}
            </View>
          ) : null}

          <View style={styles.actions}>
            <Button
              label={t('common.myBookings')}
              variant="primary"
              onPress={() =>
                router.replace({ pathname: '/my-bookings', params: phone ? { phone } : {} })
              }
              style={styles.actionBtn}
            />
            <Button
              label={t('confirm.home')}
              variant="ghost"
              onPress={() => router.replace('/')}
              style={styles.actionBtn}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

function Detail({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <View style={styles.detailRow}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={[styles.detailValue, accent && styles.detailValueAccent]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
    paddingHorizontal: 24,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 22,
    paddingHorizontal: 28,
    paddingVertical: 36,
    alignItems: 'center',
    gap: 14,
  },
  iconWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: P.gold,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  icon: { fontSize: 38, color: P.onPrimary, fontWeight: '800' },
  title: { fontSize: 24, fontWeight: '800', color: P.gold, letterSpacing: -0.4, textAlign: 'center' },
  subtitle: { fontSize: 15, color: P.textSub, textAlign: 'center', lineHeight: 21 },
  details: {
    width: '100%',
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 18,
    gap: 12,
    marginTop: 8,
  },
  detailRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 12 },
  detailLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  detailValue: { fontSize: 15, color: P.text, flexShrink: 1, textAlign: 'right', fontWeight: '500' },
  detailValueAccent: { fontSize: 16, fontWeight: '800', color: P.gold },
  actions: { width: '100%', gap: 10, marginTop: 8 },
  actionBtn: { width: '100%' },
});
