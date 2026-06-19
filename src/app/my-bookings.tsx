import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { fetchAppointmentsByPhone } from '@/api/appointments';
import { AppointmentCard } from '@/components/AppointmentCard';
import { PhoneInput } from '@/components/PhoneInput';
import { PublicHeader } from '@/components/PublicHeader';
import { EmptyState, ErrorState, Loading } from '@/components/StateView';
import { Button, ClockIcon } from '@/components/ui';
import { DEFAULT_DIAL, splitPhone } from '@/lib/countries';
import { useI18n } from '@/lib/i18n';
import { isValidPhoneNumber } from '@/lib/phone';
import { P } from '@/theme';
import type { Appointment } from '@/types/appointment';

export default function MyBookingsScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const params = useLocalSearchParams<{ phone?: string }>();

  const [dialCode, setDialCode] = useState(() => splitPhone(params.phone ?? '').dial || DEFAULT_DIAL);
  const [phone, setPhone] = useState(() => splitPhone(params.phone ?? '').number);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const search = useCallback(
    async (dial: string, number: string) => {
      const trimmed = number.trim();
      if (!trimmed) {
        setError(t('mybookings.errPhone'));
        return;
      }
      if (!isValidPhoneNumber(dial, trimmed)) {
        setError(t('mybookings.errPhoneInvalid'));
        return;
      }

      setIsLoading(true);
      setError(null);
      setHasSearched(true);

      try {
        setAppointments(await fetchAppointmentsByPhone(trimmed, dial));
      } catch (e) {
        setError(e instanceof Error ? e.message : t('mybookings.loadError'));
      } finally {
        setIsLoading(false);
      }
    },
    [t],
  );

  useEffect(() => {
    if (params.phone) {
      const seed = splitPhone(params.phone);
      void search(seed.dial || DEFAULT_DIAL, seed.number);
    }
    // Run once for a phone passed in via navigation params.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <SafeAreaView style={styles.screen}>
      <PublicHeader
        right={
          <Button label={t('common.services')} variant="ghost" compact onPress={() => router.replace('/')} />
        }
      />

      <FlatList
        data={hasSearched && !isLoading && !error ? appointments : []}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View>
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>{t('mybookings.title')}</Text>
              <Text style={styles.heroSubtitle}>{t('mybookings.subtitle')}</Text>
            </View>

            <View style={styles.searchCard}>
              <View style={styles.phoneWrap}>
                <PhoneInput
                  label={t('book.phone')}
                  dialCode={dialCode}
                  number={phone}
                  onChangeDialCode={setDialCode}
                  onChangeNumber={setPhone}
                  placeholder="26 345 789"
                  returnKeyType="search"
                  onSubmitEditing={() => search(dialCode, phone)}
                />
              </View>
              <Button
                label={t('mybookings.find')}
                variant="primary"
                onPress={() => search(dialCode, phone)}
                loading={isLoading}
                loadingLabel={t('mybookings.searching')}
                style={styles.findButton}
              />
            </View>

            {isLoading ? <Loading label={t('mybookings.loading')} /> : null}
            {!isLoading && error ? (
              <ErrorState message={error} onRetry={() => search(dialCode, phone)} />
            ) : null}
          </View>
        }
        ListEmptyComponent={
          hasSearched && !isLoading && !error ? (
            <EmptyState
              icon={<ClockIcon size={28} color={P.gold} />}
              title={t('mybookings.emptyTitle')}
              subtitle={t('mybookings.emptySubtitle')}
            />
          ) : null
        }
        renderItem={({ item }) => <AppointmentCard appointment={item} />}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },
  list: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 36,
    paddingBottom: 48,
  },
  hero: { alignItems: 'center', gap: 10, marginBottom: 24 },
  heroTitle: { fontSize: 30, fontWeight: '800', color: P.gold, letterSpacing: -0.5, textAlign: 'center' },
  heroSubtitle: { fontSize: 15, color: P.textSub, lineHeight: 22, textAlign: 'center', maxWidth: 460 },

  searchCard: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 20,
    columnGap: 12,
    rowGap: 14,
    marginBottom: 16,
  },
  phoneWrap: { flexGrow: 1, flexShrink: 1, flexBasis: 430, minWidth: 240 },
  findButton: { flexGrow: 1, flexBasis: 150, minWidth: 150 },

  separator: { height: 12 },
});
