import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { createAppointment, fetchAvailableSlots } from '@/api/appointments';
import { PhoneInput } from '@/components/PhoneInput';
import { ScreenHeader } from '@/components/ScreenHeader';
import { ErrorState } from '@/components/StateView';
import { Button, Field } from '@/components/ui';
import { DEFAULT_DIAL } from '@/lib/countries';
import { buildDays, formatDuration, formatPrice, type DayOption } from '@/lib/format';
import { useSafeBack } from '@/lib/navigation';
import { P } from '@/theme';
import type { Service } from '@/types/service';
import type { Slot } from '@/types/appointment';

export default function BookScreen() {
  const router = useRouter();
  const goBack = useSafeBack();
  const { serviceId } = useLocalSearchParams<{ serviceId?: string }>();
  const days = useMemo(() => buildDays(14), []);

  const [service, setService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState(days[0].date);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  const [isLoadingSlots, setIsLoadingSlots] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [dialCode, setDialCode] = useState(DEFAULT_DIAL);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const loadSlots = useCallback(
    async (date: string) => {
      if (!serviceId) {
        setLoadError('No service selected.');
        setIsLoadingSlots(false);
        return;
      }

      setIsLoadingSlots(true);
      setSelectedSlot(null);
      setFormError(null);

      try {
        const data = await fetchAvailableSlots(Number(serviceId), date);
        setService(data.service);
        setSlots(data.slots);
        setLoadError(null);
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : 'Failed to load available times.');
      } finally {
        setIsLoadingSlots(false);
      }
    },
    [serviceId],
  );

  useEffect(() => {
    void loadSlots(selectedDate);
    // Only on first mount; date changes go through selectDate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectDate(date: string) {
    setSelectedDate(date);
    void loadSlots(date);
  }

  async function submit() {
    if (!selectedSlot) {
      setFormError('Choose an available time.');
      return;
    }
    if (!name.trim()) {
      setFormError('Enter your name.');
      return;
    }
    if (!phone.trim()) {
      setFormError('Enter your phone number.');
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      await createAppointment({
        service_id: Number(serviceId),
        customer_name: name.trim(),
        phone_country_code: dialCode,
        customer_phone: phone.trim(),
        customer_email: email.trim() || null,
        starts_at: selectedSlot.starts_at,
        notes: notes.trim() || null,
      });

      router.replace({
        pathname: '/booking-confirmed',
        params: {
          service: service?.name ?? '',
          startsAt: selectedSlot.starts_at,
          phone: `${dialCode} ${phone.trim()}`,
        },
      });
    } catch (e) {
      setFormError(e instanceof Error ? e.message : 'Failed to create booking.');
    } finally {
      setIsSubmitting(false);
    }
  }

  if (loadError && !service) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.inner}>
          <ScreenHeader title="Booking" onBack={goBack} />
          <ErrorState message={loadError} onRetry={() => loadSlots(selectedDate)} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.inner}>
          <ScreenHeader title="Booking" subtitle="Fill in your booking details" onBack={goBack} />

          {service ? (
            <View style={styles.summary}>
              <Text style={styles.summaryName}>{service.name}</Text>
              {service.description ? (
                <Text style={styles.summaryDesc}>{service.description}</Text>
              ) : null}
              <View style={styles.summaryMeta}>
                <Text style={styles.summaryMetaText}>{formatDuration(service.duration_minutes)}</Text>
                <View style={styles.dot} />
                <Text style={styles.summaryPrice}>{formatPrice(service.price)}</Text>
              </View>
            </View>
          ) : null}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Date</Text>
            <DateStrip days={days} selected={selectedDate} onSelect={selectDate} />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Time</Text>
            <SlotGrid
              slots={slots}
              loading={isLoadingSlots}
              selected={selectedSlot?.starts_at ?? null}
              onSelect={setSelectedSlot}
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Your details</Text>
            <Field label="Name" value={name} onChangeText={setName} placeholder="How should we address you?" />
            <PhoneInput
              label="Phone"
              dialCode={dialCode}
              number={phone}
              onChangeDialCode={setDialCode}
              onChangeNumber={setPhone}
              placeholder="20 000 000"
            />
            <Field
              label="Email (optional)"
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Field
              label="Notes (optional)"
              value={notes}
              onChangeText={setNotes}
              placeholder="Any requests for your booking"
              multiline
            />

            {formError ? <Text style={styles.error}>{formError}</Text> : null}

            <Button
              label="Book"
              variant="primary"
              onPress={submit}
              disabled={isSubmitting || !selectedSlot}
              loading={isSubmitting}
              loadingLabel="Creating booking..."
              style={styles.submit}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function DateStrip({
  days,
  selected,
  onSelect,
}: {
  days: DayOption[];
  selected: string;
  onSelect: (date: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.dateRow}
    >
      {days.map((d) => {
        const active = d.date === selected;
        return (
          <Pressable
            key={d.date}
            onPress={() => onSelect(d.date)}
            style={[styles.dayChip, active && styles.dayChipActive]}
          >
            <Text style={[styles.dayWeekday, active && styles.dayTextActive]}>{d.weekday}</Text>
            <Text style={[styles.dayNumber, active && styles.dayTextActive]}>{d.day}</Text>
            <Text style={[styles.dayMonth, active && styles.dayTextActive]}>{d.month}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function SlotGrid({
  slots,
  loading,
  selected,
  onSelect,
}: {
  slots: Slot[];
  loading: boolean;
  selected: string | null;
  onSelect: (slot: Slot) => void;
}) {
  if (loading) {
    return (
      <View style={styles.slotsLoading}>
        <ActivityIndicator color={P.gold} />
      </View>
    );
  }

  const hasAvailable = slots.some((s) => s.available);
  if (!hasAvailable) {
    return <Text style={styles.muted}>There are no available times on this day. Choose another date.</Text>;
  }

  return (
    <View style={styles.slotGrid}>
      {slots.map((slot) => {
        const active = selected === slot.starts_at;
        return (
          <Pressable
            key={slot.starts_at}
            disabled={!slot.available}
            onPress={() => onSelect(slot)}
            style={[
              styles.slot,
              !slot.available && styles.slotOff,
              active && styles.slotActive,
            ]}
          >
            <Text
              style={[
                styles.slotText,
                !slot.available && styles.slotTextOff,
                active && styles.slotTextActive,
              ]}
            >
              {slot.time}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },
  scroll: { flexGrow: 1 },
  inner: {
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
    gap: 16,
  },

  summary: {
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    borderRadius: 16,
    padding: 20,
    gap: 8,
  },
  summaryName: { fontSize: 20, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  summaryDesc: { fontSize: 14, color: P.textSub, lineHeight: 20 },
  summaryMeta: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 2 },
  summaryMetaText: { fontSize: 14, color: P.textSub },
  summaryPrice: { fontSize: 16, fontWeight: '700', color: P.gold },
  dot: { width: 4, height: 4, borderRadius: 2, backgroundColor: P.textMuted },

  section: {
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 20,
    gap: 14,
  },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: P.text, letterSpacing: -0.2 },

  dateRow: { gap: 10, paddingVertical: 2 },
  dayChip: {
    width: 58,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.bg,
    alignItems: 'center',
    gap: 2,
  },
  dayChipActive: { borderColor: P.gold, backgroundColor: P.goldBg },
  dayWeekday: { fontSize: 11, color: P.textMuted, textTransform: 'uppercase', letterSpacing: 0.4 },
  dayNumber: { fontSize: 20, fontWeight: '700', color: P.textSub },
  dayMonth: { fontSize: 11, color: P.textMuted },
  dayTextActive: { color: P.gold },

  slotsLoading: { paddingVertical: 16, alignItems: 'center' },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.bg,
  },
  slotOff: { opacity: 0.35, borderColor: P.inactiveBorder },
  slotActive: { borderColor: P.gold, backgroundColor: P.goldBg },
  slotText: { fontSize: 14, fontWeight: '600', color: P.textSub },
  slotTextOff: { color: P.textMuted, textDecorationLine: 'line-through' },
  slotTextActive: { color: P.gold },

  muted: { fontSize: 14, color: P.textMuted, lineHeight: 20 },
  error: { fontSize: 13, color: P.danger, fontWeight: '500' },
  submit: { marginTop: 4 },
});
