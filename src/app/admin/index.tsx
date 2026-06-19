import { useCallback, useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import {
  fetchAppointments,
  updateAppointmentSpecialist,
  updateAppointmentStatus,
} from '@/api/appointments';
import { AdminAuthError } from '@/api/client';
import { fetchSpecialists } from '@/api/specialists';
import {
  AdminContent,
  AdminPageHeader,
  AdminShell,
} from '@/components/admin/AdminShell';
import { DashboardAppointmentCard } from '@/components/admin/DashboardAppointmentCard';
import { ErrorState, Loading } from '@/components/StateView';
import { Button, ClockIcon } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { formatPrice } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Appointment, AppointmentStatus } from '@/types/appointment';
import type { Specialist } from '@/types/specialist';

type Summary = {
  bookingsToday: number;
  bookingsYesterday: number;
  needsAttention: number;
  unassigned: number;
  revenueToday: number;
  today: Appointment[];
};

function dayKey(offsetDays = 0): string {
  const date = new Date();
  date.setDate(date.getDate() + offsetDays);
  const pad = (value: number) => `${value}`.padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function longToday(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export default function AdminDashboardScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { signOut } = useAdminAuth();
  const [data, setData] = useState<Summary | null>(null);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actioningId, setActioningId] = useState<number | null>(null);

  const handleAuthError = useCallback((errorValue: unknown) => {
    if (errorValue instanceof AdminAuthError) {
      void signOut();
      return true;
    }
    return false;
  }, [signOut]);

  const buildSummary = useCallback((appointments: Appointment[]): Summary => {
    const todayKey = dayKey();
    const yesterdayKey = dayKey(-1);
    const today = appointments
      .filter((appointment) => appointment.starts_at.slice(0, 10) === todayKey)
      .sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    const needsAttention = today.filter((appointment) =>
      appointment.status === 'pending'
      || (appointment.status === 'confirmed' && !appointment.specialist_id),
    ).length;

    return {
      bookingsToday: today.length,
      bookingsYesterday: appointments.filter(
        (appointment) => appointment.starts_at.slice(0, 10) === yesterdayKey,
      ).length,
      needsAttention,
      unassigned: today.filter((appointment) =>
        !appointment.specialist_id
        && (appointment.status === 'pending' || appointment.status === 'confirmed'),
      ).length,
      revenueToday: today
        .filter((appointment) => appointment.status !== 'cancelled')
        .reduce((sum, appointment) => sum + Number(appointment.service?.price ?? 0), 0),
      today,
    };
  }, []);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const [appointments, specialistList] = await Promise.all([
        fetchAppointments(),
        fetchSpecialists(),
      ]);
      setData(buildSummary(appointments));
      setSpecialists(specialistList);
    } catch (errorValue) {
      if (handleAuthError(errorValue)) return;
      setError(errorValue instanceof Error ? errorValue.message : t('admin.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, [buildSummary, handleAuthError, t]);

  useEffect(() => {
    void load();
  }, [load]);

  function replaceAppointment(updated: Appointment) {
    setData((current) => {
      if (!current) return current;
      const appointments = current.today.map((appointment) =>
        appointment.id === updated.id ? updated : appointment,
      );
      return {
        ...current,
        needsAttention: appointments.filter((appointment) =>
          appointment.status === 'pending'
          || (appointment.status === 'confirmed' && !appointment.specialist_id),
        ).length,
        unassigned: appointments.filter((appointment) =>
          !appointment.specialist_id
          && (appointment.status === 'pending' || appointment.status === 'confirmed'),
        ).length,
        revenueToday: appointments
          .filter((appointment) => appointment.status !== 'cancelled')
          .reduce((sum, appointment) => sum + Number(appointment.service?.price ?? 0), 0),
        today: appointments,
      };
    });
  }

  async function changeStatus(appointment: Appointment, status: AppointmentStatus) {
    if ((status === 'confirmed' || status === 'completed') && !appointment.specialist_id) {
      setActionError(t('appointments.assignBeforeStatus'));
      return;
    }
    setActioningId(appointment.id);
    setActionError(null);
    try {
      replaceAppointment(await updateAppointmentStatus(appointment.id, status));
    } catch (errorValue) {
      if (handleAuthError(errorValue)) return;
      setActionError(errorValue instanceof Error ? errorValue.message : t('appointments.statusError'));
    } finally {
      setActioningId(null);
    }
  }

  async function assignSpecialist(appointment: Appointment, specialistId: number): Promise<boolean> {
    if (appointment.specialist_id) return false;
    setActioningId(appointment.id);
    setActionError(null);
    try {
      replaceAppointment(await updateAppointmentSpecialist(appointment.id, specialistId));
      return true;
    } catch (errorValue) {
      if (handleAuthError(errorValue)) return false;
      setActionError(errorValue instanceof Error ? errorValue.message : t('appointments.specialistError'));
      return false;
    } finally {
      setActioningId(null);
    }
  }

  const delta = data ? data.bookingsToday - data.bookingsYesterday : 0;
  const deltaLabel = delta === 0
    ? t('admin.sameAsYesterday')
    : t('admin.fromYesterday', { delta: delta > 0 ? `+${delta}` : `${delta}` });

  return (
    <AdminShell active="dashboard" mainBackgroundColor="#FFF8F3">
      <AdminContent>
        <AdminPageHeader
          title={t('admin.dashTitle')}
          subtitle={longToday()}
        />

        {isLoading ? (
          <Loading />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : data ? (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
            <View style={styles.statGrid}>
              <StatCard
                icon={<ClockIcon size={20} color={P.gold} />}
                label={t('admin.statBookingsToday')}
                value={String(data.bookingsToday)}
                hint={deltaLabel}
              />
              <StatCard
                icon={<MaterialCommunityIcons name="alert-circle-outline" size={21} color={P.danger} />}
                label={t('admin.statNeedsAttention')}
                value={String(data.needsAttention)}
                hint={t('admin.unassignedCount', { count: data.unassigned })}
                danger={data.needsAttention > 0}
              />
              <StatCard
                icon={<MaterialCommunityIcons name="cash-multiple" size={21} color={P.activeGreen} />}
                label={t('admin.statRevenue')}
                value={formatPrice(data.revenueToday)}
                hint={t('admin.nonCancelledRevenue')}
                success
              />
            </View>

            <View style={styles.scheduleHeader}>
              <View style={styles.scheduleTitles}>
                <Text style={styles.scheduleTitle}>{t('admin.todaySchedule')}</Text>
                <Text style={styles.scheduleHint}>{t('admin.todayScheduleHint')}</Text>
              </View>
              <Button
                label={t('admin.viewAll')}
                variant="ghost"
                compact
                onPress={() => router.replace('/admin/appointments')}
              />
            </View>

            {actionError ? <Text style={styles.actionError}>{actionError}</Text> : null}

            {data.today.length === 0 ? (
              <View style={styles.emptyToday}>
                <View style={styles.emptyIcon}>
                  <MaterialCommunityIcons name="calendar-check-outline" size={28} color={P.gold} />
                </View>
                <Text style={styles.emptyTitle}>{t('admin.noToday')}</Text>
                <Text style={styles.emptySubtitle}>{t('admin.noTodayHint')}</Text>
              </View>
            ) : (
              <View style={styles.appointmentList}>
                {data.today.map((appointment) => (
                  <DashboardAppointmentCard
                    key={appointment.id}
                    appointment={appointment}
                    specialists={specialists}
                    busy={actioningId === appointment.id}
                    onChangeStatus={changeStatus}
                    onAssignSpecialist={assignSpecialist}
                  />
                ))}
              </View>
            )}
          </ScrollView>
        ) : null}
      </AdminContent>
    </AdminShell>
  );
}

function StatCard({
  icon,
  label,
  value,
  hint,
  danger,
  success,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  hint: string;
  danger?: boolean;
  success?: boolean;
}) {
  return (
    <View style={styles.statCard}>
      <View style={[
        styles.statIcon,
        danger && styles.statIconDanger,
        success && styles.statIconSuccess,
      ]}>
        {icon}
      </View>
      <View style={styles.statCopy}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={[
          styles.statValue,
          danger && styles.statValueDanger,
          success && styles.statValueSuccess,
        ]}>
          {value}
        </Text>
      </View>
      <Text style={styles.statHint} numberOfLines={2}>{hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingBottom: 48, gap: 22 },
  statGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  statCard: {
    flexGrow: 1,
    flexBasis: 220,
    minWidth: 190,
    minHeight: 120,
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
    gap: 12,
    padding: 17,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 15,
    backgroundColor: P.surface,
  },
  statIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: P.goldBg,
  },
  statIconDanger: { backgroundColor: P.dangerBg },
  statIconSuccess: { backgroundColor: P.activeBg },
  statCopy: { flex: 1, minWidth: 100, gap: 3 },
  statLabel: { fontSize: 14, lineHeight: 20, fontWeight: '700', color: P.textMuted },
  statValue: { fontSize: 27, lineHeight: 32, fontWeight: '800', color: P.text, letterSpacing: -0.4 },
  statValueDanger: { color: P.danger },
  statValueSuccess: { color: P.activeGreen },
  statHint: { width: '100%', fontSize: 14, lineHeight: 20, color: P.textMuted },
  scheduleHeader: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 16,
    paddingTop: 4,
  },
  scheduleTitles: { flex: 1, gap: 3 },
  scheduleTitle: { fontSize: 19, lineHeight: 26, fontWeight: '800', color: P.text },
  scheduleHint: { fontSize: 15, lineHeight: 22, color: P.textMuted },
  actionError: {
    padding: 11,
    borderWidth: 1,
    borderColor: P.dangerBorder,
    borderRadius: 10,
    backgroundColor: P.dangerBg,
    color: P.danger,
    fontSize: 15, lineHeight: 22,
  },
  appointmentList: { gap: 10 },
  emptyToday: {
    alignItems: 'center',
    gap: 7,
    paddingVertical: 42,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 15,
    backgroundColor: P.surface,
  },
  emptyIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 3,
    backgroundColor: P.goldBg,
  },
  emptyTitle: { fontSize: 15, lineHeight: 21, fontWeight: '700', color: P.text },
  emptySubtitle: { fontSize: 15, lineHeight: 22, color: P.textMuted, textAlign: 'center' },
});
