import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { createAppointment, fetchAvailableSlots } from '@/api/appointments';
import { fetchServiceSpecialists } from '@/api/specialists';
import { MonthCalendar } from '@/components/MonthCalendar';
import { PhoneInput } from '@/components/PhoneInput';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SpecialistAvatar } from '@/components/SpecialistAvatar';
import { ErrorState } from '@/components/StateView';
import { Button, Field } from '@/components/ui';
import { DEFAULT_DIAL } from '@/lib/countries';
import { useI18n } from '@/lib/i18n';
import { formatDate, formatDuration, formatPrice } from '@/lib/format';
import { useSafeBack } from '@/lib/navigation';
import { isValidPhoneNumber } from '@/lib/phone';
import { P } from '@/theme';
import type { Service } from '@/types/service';
import type { Specialist } from '@/types/specialist';
import type { Slot } from '@/types/appointment';

// "any" cache key — a booking with no specialist preference.
const ANY = 'any';

const TWO_COL_WIDTH = 900;

function todayKey(): string {
  const d = new Date();
  const p = (n: number) => `${n}`.padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export default function BookScreen() {
  const router = useRouter();
  const goBack = useSafeBack();
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const twoCol = width >= TWO_COL_WIDTH;
  const { serviceId } = useLocalSearchParams<{ serviceId?: string }>();
  const minKey = todayKey();

  const [service, setService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState(minKey);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  // null = "no preference" (the salon assigns a specialist later).
  const [selectedSpecialistId, setSelectedSpecialistId] = useState<number | null>(null);
  // Slots cached per specialist+date so re-selecting never re-fetches.
  const slotsCache = useRef<Map<string, Slot[]>>(new Map());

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
    async (date: string, specialistId: number | null) => {
      if (!serviceId) {
        setLoadError(t('book.noService'));
        setIsLoadingSlots(false);
        return;
      }

      setSelectedSlot(null);
      setFormError(null);

      // Serve cached slots for this specialist+date without a round-trip.
      const cacheKey = `${specialistId ?? ANY}:${date}`;
      const cached = slotsCache.current.get(cacheKey);
      if (cached) {
        setSlots(cached);
        setLoadError(null);
        setIsLoadingSlots(false);
        return;
      }

      setIsLoadingSlots(true);

      try {
        const data = await fetchAvailableSlots(Number(serviceId), date, specialistId);
        setService(data.service);
        setSlots(data.slots);
        slotsCache.current.set(cacheKey, data.slots);
        setLoadError(null);
      } catch (e) {
        setLoadError(e instanceof Error ? e.message : t('book.loadTimesError'));
      } finally {
        setIsLoadingSlots(false);
      }
    },
    [serviceId, t],
  );

  useEffect(() => {
    void loadSlots(selectedDate, selectedSpecialistId);
    if (serviceId) {
      fetchServiceSpecialists(Number(serviceId))
        .then(setSpecialists)
        .catch(() => {
          // Specialist choice is optional; a failure just hides the picker.
        });
    }
    // Only on first mount; date/specialist changes go through their handlers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function selectDate(date: string) {
    setSelectedDate(date);
    void loadSlots(date, selectedSpecialistId);
  }

  function selectSpecialist(specialistId: number | null) {
    setSelectedSpecialistId(specialistId);
    void loadSlots(selectedDate, specialistId);
  }

  async function submit() {
    if (!selectedSlot) {
      setFormError(t('book.errChooseTime'));
      return;
    }
    if (!name.trim()) {
      setFormError(t('book.errName'));
      return;
    }
    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      setFormError(t('book.errPhone'));
      return;
    }
    if (!isValidPhoneNumber(dialCode, trimmedPhone)) {
      setFormError(t('book.errPhoneInvalid'));
      return;
    }

    setIsSubmitting(true);
    setFormError(null);

    try {
      await createAppointment({
        service_id: Number(serviceId),
        specialist_id: selectedSpecialistId,
        customer_name: name.trim(),
        phone_country_code: dialCode,
        customer_phone: trimmedPhone,
        customer_email: email.trim() || null,
        starts_at: selectedSlot.starts_at,
        notes: notes.trim() || null,
      });

      router.replace({
        pathname: '/booking-confirmed',
        params: {
          service: service?.name ?? '',
          startsAt: selectedSlot.starts_at,
          phone: `${dialCode} ${trimmedPhone}`,
          price: service ? String(service.price) : '',
        },
      });
    } catch (e) {
      setFormError(e instanceof Error ? e.message : t('book.createError'));
    } finally {
      setIsSubmitting(false);
    }
  }

  const canConfirm = !!selectedSlot && name.trim().length > 0 && phone.trim().length > 0;

  if (loadError && !service) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.inner}>
          <ScreenHeader title={t('book.title')} onBack={goBack} />
          <ErrorState message={loadError} onRetry={() => loadSlots(selectedDate, selectedSpecialistId)} />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.inner}>
          <ScreenHeader title={t('book.title')} subtitle={t('book.subtitle')} onBack={goBack} />

          <View style={[styles.columns, twoCol && styles.columnsWide]}>
            <View style={styles.mainCol}>
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('book.specialist')}</Text>
                <SpecialistPicker
                  specialists={specialists}
                  selectedId={selectedSpecialistId}
                  onSelect={selectSpecialist}
                />
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('book.dateTime')}</Text>
                <View style={[styles.dtRow, twoCol && styles.dtRowWide]}>
                  <View style={twoCol ? styles.calCol : undefined}>
                    <MonthCalendar value={selectedDate} minKey={minKey} onChange={selectDate} />
                  </View>
                  <View style={[styles.slotsBlock, twoCol && styles.slotsCol]}>
                    <Text style={styles.slotsLabel}>
                      {t('book.freeTimeOn', { date: formatDate(selectedDate) })}
                    </Text>
                    <SlotGrid
                      slots={slots}
                      loading={isLoadingSlots}
                      selected={selectedSlot?.starts_at ?? null}
                      onSelect={setSelectedSlot}
                    />
                  </View>
                </View>
              </View>

              <View style={styles.section}>
                <Text style={styles.sectionTitle}>{t('book.yourDetails')}</Text>
                <Field
                  label={t('book.name')}
                  value={name}
                  onChangeText={setName}
                  placeholder={t('book.namePlaceholder')}
                />
                <PhoneInput
                  label={t('book.phone')}
                  dialCode={dialCode}
                  number={phone}
                  onChangeDialCode={setDialCode}
                  onChangeNumber={setPhone}
                  placeholder="26 345 789"
                />
                <Field
                  label={t('book.emailOptional')}
                  value={email}
                  onChangeText={setEmail}
                  placeholder={t('book.emailPlaceholder')}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <Field
                  label={t('book.notesOptional')}
                  value={notes}
                  onChangeText={setNotes}
                  placeholder={t('book.notesPlaceholder')}
                  multiline
                />
              </View>
            </View>

            <View style={[styles.summaryCol, twoCol && styles.summaryColWide]}>
              <OrderSummary
                service={service}
                specialist={specialists.find((s) => s.id === selectedSpecialistId) ?? null}
                selectedDate={selectedDate}
                selectedSlot={selectedSlot}
                formError={formError}
                isSubmitting={isSubmitting}
                canConfirm={canConfirm}
                onSubmit={submit}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function OrderSummary({
  service,
  specialist,
  selectedDate,
  selectedSlot,
  formError,
  isSubmitting,
  canConfirm,
  onSubmit,
}: {
  service: Service | null;
  specialist: Specialist | null;
  selectedDate: string;
  selectedSlot: Slot | null;
  formError: string | null;
  isSubmitting: boolean;
  canConfirm: boolean;
  onSubmit: () => void;
}) {
  const { t } = useI18n();

  return (
    <View style={styles.summary}>
      <Text style={styles.summaryHeading}>{t('book.orderSummary')}</Text>

      {service ? (
        <View style={styles.summaryService}>
          <View style={styles.serviceTile}>
            <Text style={styles.serviceTileText}>{service.name.charAt(0).toUpperCase()}</Text>
          </View>
          <View style={styles.summaryServiceText}>
            <Text style={styles.summaryName} numberOfLines={2}>{service.name}</Text>
            <View style={styles.summaryBadge}>
              <Text style={styles.summaryBadgeText}>{formatDuration(service.duration_minutes)}</Text>
            </View>
          </View>
        </View>
      ) : null}

      <View style={styles.summarySpecialist}>
        {specialist ? (
          <>
            <SpecialistAvatar name={specialist.name} photoUrl={specialist.photo_url} size={32} />
            <Text style={styles.summarySpecialistName} numberOfLines={1}>{specialist.name}</Text>
          </>
        ) : (
          <Text style={styles.summarySpecialistAny}>{t('book.anySpecialist')}</Text>
        )}
      </View>

      {selectedSlot ? (
        <View style={styles.summaryWhen}>
          <Text style={styles.summaryWhenDate}>{formatDate(selectedDate)}</Text>
          <Text style={styles.summaryWhenTime}>{selectedSlot.time}</Text>
        </View>
      ) : null}

      {service ? (
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>{t('book.total')}</Text>
          <Text style={styles.totalValue}>{formatPrice(service.price)}</Text>
        </View>
      ) : null}

      {formError ? <Text style={styles.error}>{formError}</Text> : null}

      <Button
        label={t('book.confirm')}
        variant="primary"
        onPress={onSubmit}
        disabled={isSubmitting || !canConfirm}
        loading={isSubmitting}
        loadingLabel={t('book.confirming')}
      />
    </View>
  );
}

function SpecialistPicker({
  specialists,
  selectedId,
  onSelect,
}: {
  specialists: Specialist[];
  selectedId: number | null;
  onSelect: (id: number | null) => void;
}) {
  const { t } = useI18n();
  const anyActive = selectedId === null;
  const makeAnySpecialistWide = specialists.length > 0 && specialists.length % 2 === 0;

  return (
    <View style={styles.specialistList}>
      <Pressable
        onPress={() => onSelect(null)}
        style={[
          styles.specialistCard,
          makeAnySpecialistWide && styles.specialistCardWide,
          anyActive && styles.specialistCardActive,
        ]}
      >
        <View style={styles.anyAvatar}>
          <Text style={styles.anyAvatarText}>✦</Text>
        </View>
        <View style={styles.specialistText}>
          <Text style={[styles.specialistName, anyActive && styles.specialistNameActive]} numberOfLines={1}>
            {t('book.anySpecialist')}
          </Text>
          <Text style={styles.specialistTitle} numberOfLines={2}>{t('book.anySpecialistHint')}</Text>
        </View>
      </Pressable>

      {specialists.map((s) => {
        const active = selectedId === s.id;
        return (
          <Pressable
            key={s.id}
            onPress={() => onSelect(s.id)}
            style={[styles.specialistCard, active && styles.specialistCardActive]}
          >
            <SpecialistAvatar name={s.name} photoUrl={s.photo_url} size={40} />
            <View style={styles.specialistText}>
              <Text style={[styles.specialistName, active && styles.specialistNameActive]} numberOfLines={1}>
                {s.name}
              </Text>
              {s.title ? (
                <Text style={styles.specialistTitle} numberOfLines={1}>{s.title}</Text>
              ) : null}
            </View>
          </Pressable>
        );
      })}
    </View>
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
  const { t } = useI18n();

  if (loading) {
    return (
      <View style={styles.slotsLoading}>
        <ActivityIndicator color={P.gold} />
      </View>
    );
  }

  const hasAvailable = slots.some((s) => s.available);
  if (!hasAvailable) {
    return <Text style={styles.muted}>{t('book.noSlots')}</Text>;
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
    maxWidth: 940,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 48,
  },

  columns: { gap: 16 },
  columnsWide: { flexDirection: 'row', alignItems: 'flex-start' },
  mainCol: { flex: 1.7, gap: 16 },
  summaryCol: { width: '100%' },
  summaryColWide: { flex: 1, maxWidth: 360, minWidth: 300 },

  section: {
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: P.text, letterSpacing: -0.2 },

  dtRow: { gap: 16 },
  dtRowWide: { flexDirection: 'row', alignItems: 'flex-start' },
  calCol: { flex: 1.2 },
  slotsCol: { flex: 1 },
  slotsBlock: { gap: 12 },
  slotsLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },

  specialistList: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  specialistCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minWidth: 180,
    flexGrow: 1,
    flexBasis: '46%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.input,
  },
  specialistCardWide: { flexBasis: '100%' },
  specialistCardActive: { borderColor: P.gold, backgroundColor: P.goldBg },
  specialistText: { flex: 1, gap: 2 },
  specialistName: { fontSize: 15, fontWeight: '700', color: P.text },
  specialistNameActive: { color: P.gold },
  specialistTitle: { fontSize: 15, color: P.textMuted, lineHeight: 16 },
  anyAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  anyAvatarText: { fontSize: 18, color: P.gold },

  summary: {
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 20,
    gap: 16,
  },
  summaryHeading: { fontSize: 17, fontWeight: '700', color: P.text, letterSpacing: -0.2 },
  summarySpecialist: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  summarySpecialistName: { flex: 1, fontSize: 15, fontWeight: '600', color: P.textSub },
  summarySpecialistAny: { fontSize: 15, fontWeight: '600', color: P.textMuted },
  summaryService: { flexDirection: 'row', gap: 14, alignItems: 'center' },
  serviceTile: {
    width: 52,
    height: 52,
    borderRadius: 13,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(126,82,38,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  serviceTileText: { fontSize: 22, fontWeight: '800', color: P.gold },
  summaryServiceText: { flex: 1, gap: 8 },
  summaryName: { fontSize: 17, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  summaryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: P.input,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  summaryBadgeText: { fontSize: 15, fontWeight: '700', color: P.textSub, letterSpacing: 0.2 },
  summaryWhen: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  summaryWhenDate: { fontSize: 15, color: P.textSub, flexShrink: 1 },
  summaryWhenTime: { fontSize: 16, fontWeight: '700', color: P.gold },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  totalLabel: { fontSize: 15, fontWeight: '700', color: P.textMuted, textTransform: 'uppercase', letterSpacing: 0.6 },
  totalValue: { fontSize: 22, fontWeight: '800', color: P.gold, letterSpacing: -0.3 },

  slotsLoading: { paddingVertical: 16, alignItems: 'center' },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  slot: {
    minWidth: 72,
    alignItems: 'center',
    paddingVertical: 11,
    paddingHorizontal: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.input,
  },
  slotOff: { opacity: 0.4, borderColor: P.inactiveBorder, backgroundColor: P.inactiveBg },
  slotActive: { borderColor: P.gold, backgroundColor: P.goldBg },
  slotText: { fontSize: 15, fontWeight: '600', color: P.text },
  slotTextOff: { color: P.textMuted, textDecorationLine: 'line-through' },
  slotTextActive: { color: P.gold, fontWeight: '700' },

  muted: { fontSize: 15, color: P.textMuted, lineHeight: 20 },
  error: { fontSize: 15, color: P.danger, fontWeight: '600' },
});
