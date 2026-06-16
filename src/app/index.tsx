import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

type Service = {
  id: number;
  name: string;
  duration_minutes: number;
  price: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
};

type Slot = {
  time: string;
  starts_at: string;
  ends_at: string;
  available: boolean;
};

type ServicesResponse = {
  data: Service[];
};

type AvailableSlotsResponse = {
  data: {
    date: string;
    service: Service;
    slots: Slot[];
  };
};

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost/api';

export default function BookingScreen() {
  const [services, setServices] = useState<Service[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);

  const [date, setDate] = useState('2026-06-20');
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<Slot | null>(null);

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');

  const [isLoadingServices, setIsLoadingServices] = useState(true);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadServices = useCallback(async () => {
    try {
      setIsLoadingServices(true);
      setErrorMessage(null);

      const response = await fetch(`${API_URL}/services`);

      if (!response.ok) {
        throw new Error(`Ошибка загрузки услуг. HTTP status: ${response.status}`);
      }

      const json: ServicesResponse = await response.json();

      const activeServices = json.data.filter((service) => service.is_active);

      setServices(activeServices);

      setSelectedServiceId((current) => current ?? activeServices[0]?.id ?? null);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Неизвестная ошибка');
    } finally {
      setIsLoadingServices(false);
    }
  }, []);

  async function loadAvailableSlots() {
    if (!selectedServiceId) {
      setErrorMessage('Выберите услугу.');
      return;
    }

    if (!date.trim()) {
      setErrorMessage('Введите дату.');
      return;
    }

    try {
      setIsLoadingSlots(true);
      setErrorMessage(null);
      setMessage(null);
      setSelectedSlot(null);

      const params = new URLSearchParams({
        service_id: String(selectedServiceId),
        date: date.trim(),
      });

      const response = await fetch(`${API_URL}/available-slots?${params.toString()}`);

      if (!response.ok) {
        throw new Error(`Ошибка загрузки слотов. HTTP status: ${response.status}`);
      }

      const json: AvailableSlotsResponse = await response.json();

      setSlots(json.data.slots);
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Неизвестная ошибка');
    } finally {
      setIsLoadingSlots(false);
    }
  }

  function validateBookingForm() {
    if (!selectedServiceId) {
      return 'Выберите услугу.';
    }

    if (!selectedSlot) {
      return 'Выберите свободное время.';
    }

    if (!customerName.trim()) {
      return 'Введите имя.';
    }

    if (!customerPhone.trim()) {
      return 'Введите телефон.';
    }

    return null;
  }

  async function createAppointment() {
    const validationError = validateBookingForm();

    if (validationError) {
      setErrorMessage(validationError);
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);
      setMessage(null);

      const response = await fetch(`${API_URL}/appointments`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          service_id: selectedServiceId,
          customer_name: customerName.trim(),
          customer_phone: customerPhone.trim(),
          starts_at: selectedSlot?.starts_at,
        }),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(json.message ?? `Ошибка записи. HTTP status: ${response.status}`);
      }

      setMessage('Запись создана.');
      setCustomerName('');
      setCustomerPhone('');
      setSelectedSlot(null);

      await loadAvailableSlots();
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Неизвестная ошибка');
    } finally {
      setIsSubmitting(false);
    }
  }

  useEffect(() => {
    void loadServices();
  }, [loadServices]);

  const selectedService = services.find((service) => service.id === selectedServiceId);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Запись в салон</Text>

        {message && <Text style={styles.successText}>{message}</Text>}
        {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>1. Выберите услугу</Text>

          {isLoadingServices ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator />
              <Text>Загружаем услуги...</Text>
            </View>
          ) : (
            <View style={styles.optionList}>
              {services.map((service) => {
                const isSelected = service.id === selectedServiceId;

                return (
                  <Pressable
                    key={service.id}
                    style={[styles.optionCard, isSelected && styles.selectedCard]}
                    onPress={() => {
                      setSelectedServiceId(service.id);
                      setSlots([]);
                      setSelectedSlot(null);
                    }}
                  >
                    <Text style={styles.optionTitle}>{service.name}</Text>
                    <Text>{service.duration_minutes} мин.</Text>
                    <Text>{service.price} €</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Выберите дату</Text>

          <Text style={styles.label}>Дата</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={(value) => {
              setDate(value);
              setSlots([]);
              setSelectedSlot(null);
            }}
            placeholder="YYYY-MM-DD"
          />

          <Button
            title={isLoadingSlots ? 'Загружаем...' : 'Показать свободное время'}
            onPress={loadAvailableSlots}
            disabled={isLoadingSlots || !selectedServiceId}
          />

          {selectedService && (
            <Text style={styles.mutedText}>
              Выбрана услуга: {selectedService.name}, {selectedService.duration_minutes} мин.
            </Text>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>3. Выберите время</Text>

          {isLoadingSlots ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator />
              <Text>Загружаем времена...</Text>
            </View>
          ) : (
            <View style={styles.slotGrid}>
              {slots.length === 0 && (
                <Text style={styles.mutedText}>Сначала загрузите свободное время.</Text>
              )}

              {slots.map((slot) => {
                const isSelected = selectedSlot?.starts_at === slot.starts_at;

                return (
                  <Pressable
                    key={slot.starts_at}
                    disabled={!slot.available}
                    onPress={() => setSelectedSlot(slot)}
                    style={[
                      styles.slotButton,
                      !slot.available && styles.unavailableSlot,
                      isSelected && styles.selectedSlot,
                    ]}
                  >
                    <Text style={!slot.available ? styles.unavailableSlotText : undefined}>
                      {slot.time}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>4. Ваши данные</Text>

          <Text style={styles.label}>Имя</Text>
          <TextInput
            style={styles.input}
            value={customerName}
            onChangeText={setCustomerName}
            placeholder="Например: Anna"
          />

          <Text style={styles.label}>Телефон</Text>
          <TextInput
            style={styles.input}
            value={customerPhone}
            onChangeText={setCustomerPhone}
            placeholder="+37111111111"
            keyboardType="phone-pad"
          />

          <Button
            title={isSubmitting ? 'Создаем запись...' : 'Записаться'}
            onPress={createAppointment}
            disabled={isSubmitting}
          />
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  content: {
    padding: 24,
    gap: 16,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  section: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  label: {
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    backgroundColor: 'white',
  },
  optionList: {
    gap: 10,
  },
  optionCard: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    padding: 12,
  },
  selectedCard: {
    borderColor: '#111827',
    backgroundColor: '#e5e7eb',
  },
  optionTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  slotGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  slotButton: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: 'white',
  },
  selectedSlot: {
    borderColor: '#111827',
    backgroundColor: '#e5e7eb',
  },
  unavailableSlot: {
    backgroundColor: '#f3f4f6',
    borderColor: '#e5e7eb',
  },
  unavailableSlotText: {
    color: '#9ca3af',
    textDecorationLine: 'line-through',
  },
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mutedText: {
    color: '#6b7280',
  },
  errorText: {
    color: '#b91c1c',
    fontWeight: '600',
  },
  successText: {
    color: '#166534',
    fontWeight: '600',
  },
});
