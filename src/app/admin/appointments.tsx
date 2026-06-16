import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { getAdminAuthHeaders, removeAdminToken } from '../../lib/auth';

type Service = {
  id: number;
  name: string;
  duration_minutes: number;
  price: string;
  is_active: boolean;
};

type Appointment = {
  id: number;
  service_id: number;
  customer_name: string;
  customer_phone: string;
  starts_at: string;
  ends_at: string;
  status: string;
  notes: string | null;
  service?: Service;
};

type AppointmentsResponse = {
  data: Appointment[];
};

type AppointmentResponse = {
  message?: string;
  data: Appointment;
};

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost/api';

export default function AdminAppointmentsScreen() {
  const router = useRouter();

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [date, setDate] = useState('');

  const [isLoading, setIsLoading] = useState(true);
  const [isChanging, setIsChanging] = useState(false);

  const [message, setMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const redirectToLogin = useCallback(async () => {
    await removeAdminToken();
    router.replace('/admin/login' as any);
  }, [router]);

  async function logout() {
    const authHeaders = await getAdminAuthHeaders();

    if (authHeaders) {
      await fetch(`${API_URL}/admin/logout`, {
        method: 'POST',
        headers: authHeaders,
      }).catch(() => undefined);
    }

    await redirectToLogin();
  }

  const loadAppointments = useCallback(async () => {
    try {
      setIsLoading(true);
      setErrorMessage(null);
      setMessage(null);

      const authHeaders = await getAdminAuthHeaders();

      if (!authHeaders) {
        router.replace('/admin/login' as any);
        return;
      }

      const params = new URLSearchParams();

      if (date.trim()) {
        params.set('date', date.trim());
      }

      const queryString = params.toString();
      const url = queryString
        ? `${API_URL}/admin/appointments?${queryString}`
        : `${API_URL}/admin/appointments`;

      const response = await fetch(url, {
        headers: authHeaders,
      });

      if (response.status === 401 || response.status === 403) {
        await redirectToLogin();
        return;
      }

      if (!response.ok) {
        throw new Error(
          `Ошибка загрузки записей. HTTP status: ${response.status}`
        );
      }

      const json: AppointmentsResponse = await response.json();

      setAppointments(json.data);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Неизвестная ошибка'
      );
    } finally {
      setIsLoading(false);
    }
  }, [date, redirectToLogin, router]);

  async function updateStatus(appointmentId: number, status: string) {
    try {
      setIsChanging(true);
      setErrorMessage(null);
      setMessage(null);

      const authHeaders = await getAdminAuthHeaders();

      if (!authHeaders) {
        router.replace('/admin/login' as any);
        return;
      }

      const response = await fetch(
        `${API_URL}/admin/appointments/${appointmentId}/status`,
        {
          method: 'PATCH',
          headers: {
            ...authHeaders,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ status }),
        }
      );

      if (response.status === 401 || response.status === 403) {
        await redirectToLogin();
        return;
      }

      const json: AppointmentResponse | { message?: string } =
        await response.json();

      if (!response.ok) {
        throw new Error(
          json.message ??
            `Ошибка изменения статуса. HTTP status: ${response.status}`
        );
      }

      setMessage('Статус обновлен.');
      await loadAppointments();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Неизвестная ошибка'
      );
    } finally {
      setIsChanging(false);
    }
  }

  async function deleteAppointment(appointmentId: number) {
    try {
      setIsChanging(true);
      setErrorMessage(null);
      setMessage(null);

      const authHeaders = await getAdminAuthHeaders();

      if (!authHeaders) {
        router.replace('/admin/login' as any);
        return;
      }

      const response = await fetch(
        `${API_URL}/admin/appointments/${appointmentId}`,
        {
          method: 'DELETE',
          headers: authHeaders,
        }
      );

      if (response.status === 401 || response.status === 403) {
        await redirectToLogin();
        return;
      }

      const json = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          json.message ?? `Ошибка удаления. HTTP status: ${response.status}`
        );
      }

      setMessage('Запись удалена.');
      await loadAppointments();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Неизвестная ошибка'
      );
    } finally {
      setIsChanging(false);
    }
  }

  useEffect(() => {
    void loadAppointments();
  }, [loadAppointments]);

  return (
    <SafeAreaView style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Админ: записи клиентов</Text>

        <Button title="Выйти" onPress={logout} />

        {message && <Text style={styles.successText}>{message}</Text>}
        {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Фильтр</Text>

          <Text style={styles.label}>Дата</Text>
          <TextInput
            style={styles.input}
            value={date}
            onChangeText={setDate}
            placeholder="YYYY-MM-DD или пусто для всех"
          />

          <View style={styles.buttonGroup}>
            <Button
              title="Загрузить"
              onPress={loadAppointments}
              disabled={isLoading}
            />

            <Button
              title="Сбросить дату"
              onPress={() => {
                setDate('');
              }}
            />
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Список записей</Text>

          {isLoading ? (
            <View style={styles.loadingRow}>
              <ActivityIndicator />
              <Text>Загружаем записи...</Text>
            </View>
          ) : appointments.length === 0 ? (
            <Text style={styles.mutedText}>Записей нет.</Text>
          ) : (
            <View style={styles.appointmentList}>
              {appointments.map((appointment) => (
                <View key={appointment.id} style={styles.card}>
                  <Text style={styles.cardTitle}>
                    {appointment.service?.name ??
                      `Услуга #${appointment.service_id}`}
                  </Text>

                  <Text>Клиент: {appointment.customer_name}</Text>
                  <Text>Телефон: {appointment.customer_phone}</Text>
                  <Text>Начало: {appointment.starts_at}</Text>
                  <Text>Конец: {appointment.ends_at}</Text>
                  <Text>Статус: {appointment.status}</Text>

                  {appointment.notes && (
                    <Text>Заметки: {appointment.notes}</Text>
                  )}

                  <View style={styles.buttonGroup}>
                    <Button
                      title="Pending"
                      onPress={() => updateStatus(appointment.id, 'pending')}
                      disabled={isChanging || appointment.status === 'pending'}
                    />

                    <Button
                      title="Confirm"
                      onPress={() =>
                        updateStatus(appointment.id, 'confirmed')
                      }
                      disabled={
                        isChanging || appointment.status === 'confirmed'
                      }
                    />

                    <Button
                      title="Cancel"
                      onPress={() =>
                        updateStatus(appointment.id, 'cancelled')
                      }
                      disabled={
                        isChanging || appointment.status === 'cancelled'
                      }
                    />

                    <Button
                      title="Delete"
                      onPress={() => deleteAppointment(appointment.id)}
                      disabled={isChanging}
                    />
                  </View>
                </View>
              ))}
            </View>
          )}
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
  loadingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  appointmentList: {
    gap: 12,
  },
  card: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 10,
    padding: 12,
    gap: 4,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  buttonGroup: {
    marginTop: 8,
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
