import { useCallback, useEffect, useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { fetchAppointmentsByPhone } from '@/api/appointments';
import { AppointmentCard } from '@/components/AppointmentCard';
import { PhoneInput } from '@/components/PhoneInput';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, Loading } from '@/components/StateView';
import { Button } from '@/components/ui';
import { DEFAULT_DIAL, splitPhone } from '@/lib/countries';
import { useSafeBack } from '@/lib/navigation';
import { P } from '@/theme';
import type { Appointment } from '@/types/appointment';

export default function MyBookingsScreen() {
  const goBack = useSafeBack();
  const params = useLocalSearchParams<{ phone?: string }>();

  const [dialCode, setDialCode] = useState(() => splitPhone(params.phone ?? '').dial || DEFAULT_DIAL);
  const [phone, setPhone] = useState(() => splitPhone(params.phone ?? '').number);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const search = useCallback(async (dial: string, number: string) => {
    const trimmed = number.trim();
    if (!trimmed) {
      setError('Enter your phone number.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setHasSearched(true);

    try {
      setAppointments(await fetchAppointmentsByPhone(trimmed, dial));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load bookings.');
    } finally {
      setIsLoading(false);
    }
  }, []);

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
      <View style={styles.inner}>
        <ScreenHeader
          title="My bookings"
          subtitle="Search by phone number"
          onBack={goBack}
        />

        <View style={styles.searchCard}>
          <PhoneInput
            label="Phone"
            dialCode={dialCode}
            number={phone}
            onChangeDialCode={setDialCode}
            onChangeNumber={setPhone}
            placeholder="20 000 000"
            returnKeyType="search"
            onSubmitEditing={() => search(dialCode, phone)}
          />
          <Button
            label="Find bookings"
            variant="primary"
            onPress={() => search(dialCode, phone)}
            loading={isLoading}
            loadingLabel="Searching..."
          />
        </View>

        {isLoading ? (
          <Loading label="Loading bookings..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => search(dialCode, phone)} />
        ) : hasSearched ? (
          <FlatList
            data={appointments}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <EmptyState
                title="No bookings found"
                subtitle="There are no bookings for this number yet. Check the number or book a service."
              />
            }
            renderItem={({ item }) => <AppointmentCard appointment={item} />}
          />
        ) : (
          <Text style={styles.hint}>
            Enter the phone number you used for booking to see your appointments.
          </Text>
        )}
      </View>
    </SafeAreaView>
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
  searchCard: {
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 20,
    gap: 14,
    marginBottom: 16,
  },
  list: { paddingBottom: 48 },
  separator: { height: 12 },
  hint: { fontSize: 14, color: P.textMuted, lineHeight: 21, paddingHorizontal: 4 },
});
