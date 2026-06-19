import { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import {
  deleteAppointment,
  fetchAppointments,
  updateAppointmentSpecialist,
  updateAppointmentStatus,
} from '@/api/appointments';
import { AdminAuthError } from '@/api/client';
import { fetchServices } from '@/api/services';
import { fetchSpecialists } from '@/api/specialists';
import { AdminAppointmentCard } from '@/components/admin/AdminAppointmentCard';
import {
  AdminContent,
  AdminPageHeader,
  AdminShell,
} from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ConfirmModal';
import { DateRangePicker } from '@/components/DateRangePicker';
import { SelectField, type SelectOption } from '@/components/SelectField';
import { EmptyState, ErrorState, Loading } from '@/components/StateView';
import { Button, ClockIcon, Field, useHover } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { STATUS_LABEL_KEY, STATUS_META, STATUS_ORDER } from '@/lib/status';
import { P } from '@/theme';
import type { Appointment, AppointmentStatus } from '@/types/appointment';
import type { Service } from '@/types/service';
import type { Specialist } from '@/types/specialist';

function sortAppointments(list: Appointment[]): Appointment[] {
  return [...list].sort((a, b) => a.starts_at.localeCompare(b.starts_at));
}

export default function AdminAppointmentsScreen() {
  const { t } = useI18n();
  const { signOut } = useAdminAuth();
  const { width } = useWindowDimensions();
  const compact = width < 720;

  const [scope, setScope] = useState<'upcoming' | 'past'>('upcoming');
  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [phoneFilter, setPhoneFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [specialistFilter, setSpecialistFilter] = useState('');
  const [services, setServices] = useState<Service[]>([]);
  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actioningId, setActioningId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleAuthError = useCallback(
    (errorValue: unknown): boolean => {
      if (errorValue instanceof AdminAuthError) {
        void signOut();
        return true;
      }
      return false;
    },
    [signOut],
  );

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setActionError(null);
    try {
      setAppointments(await fetchAppointments());
    } catch (errorValue) {
      if (handleAuthError(errorValue)) return;
      setError(errorValue instanceof Error ? errorValue.message : t('appointments.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, [handleAuthError, t]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    Promise.all([fetchServices(), fetchSpecialists()])
      .then(([nextServices, nextSpecialists]) => {
        setServices(nextServices);
        setSpecialists(nextSpecialists);
      })
      .catch((errorValue) => {
        handleAuthError(errorValue);
      });
  }, [handleAuthError]);

  function resetFilters() {
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
    setPhoneFilter('');
    setNameFilter('');
    setServiceFilter('');
    setSpecialistFilter('');
  }

  async function changeStatus(appointment: Appointment, status: AppointmentStatus) {
    if ((status === 'confirmed' || status === 'completed') && !appointment.specialist_id) {
      setActionError(t('appointments.assignBeforeStatus'));
      return;
    }
    setActioningId(appointment.id);
    setActionError(null);
    try {
      const updated = await updateAppointmentStatus(appointment.id, status);
      setAppointments((current) => current.map((item) => (item.id === updated.id ? updated : item)));
    } catch (errorValue) {
      if (handleAuthError(errorValue)) return;
      setActionError(errorValue instanceof Error ? errorValue.message : t('appointments.statusError'));
    } finally {
      setActioningId(null);
    }
  }

  async function changeSpecialist(appointment: Appointment, specialistId: number) {
    setActioningId(appointment.id);
    setActionError(null);
    try {
      const updated = await updateAppointmentSpecialist(appointment.id, specialistId);
      setAppointments((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      return true;
    } catch (errorValue) {
      if (handleAuthError(errorValue)) return false;
      setActionError(errorValue instanceof Error ? errorValue.message : t('appointments.specialistError'));
      return false;
    } finally {
      setActioningId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setActionError(null);
    try {
      await deleteAppointment(deleteTarget.id);
      setAppointments((current) => current.filter((item) => item.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (errorValue) {
      if (handleAuthError(errorValue)) return;
      setActionError(errorValue instanceof Error ? errorValue.message : t('appointments.deleteError'));
    } finally {
      setIsDeleting(false);
    }
  }

  const serviceOptions: SelectOption[] = [
    { label: t('appointments.allServices'), value: '' },
    ...services.map((service) => ({ label: service.name, value: String(service.id) })),
  ];
  const specialistOptions: SelectOption[] = [
    { label: t('appointments.allSpecialists'), value: '' },
    ...specialists.map((specialist) => ({
      label: specialist.name,
      value: String(specialist.id),
      avatar: { name: specialist.name, photoUrl: specialist.photo_url },
    })),
  ];

  const filtered = useMemo(() => {
    const phoneDigits = phoneFilter.replace(/\D+/g, '');
    const nameQuery = nameFilter.trim().toLowerCase();
    const result = appointments.filter((appointment) => {
      if (statusFilter && appointment.status !== statusFilter) return false;
      if (serviceFilter && String(appointment.service_id) !== serviceFilter) return false;
      if (specialistFilter && String(appointment.specialist_id ?? '') !== specialistFilter) return false;
      if (nameQuery && !appointment.customer_name.toLowerCase().includes(nameQuery)) return false;
      if (phoneDigits && !appointment.customer_phone.replace(/\D+/g, '').includes(phoneDigits)) return false;
      const day = appointment.starts_at.slice(0, 10);
      if (dateFrom && day < dateFrom) return false;
      if (dateTo && day > dateTo) return false;
      return true;
    });
    return sortAppointments(result);
  }, [appointments, statusFilter, serviceFilter, specialistFilter, nameFilter, phoneFilter, dateFrom, dateTo]);

  const pad = (value: number) => `${value}`.padStart(2, '0');
  const now = new Date();
  const nowString = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}:${pad(now.getSeconds())}`;
  const visible = filtered.filter((appointment) =>
    scope === 'upcoming' ? appointment.starts_at >= nowString : appointment.starts_at < nowString,
  );

  return (
    <AdminShell active="bookings" mainBackgroundColor="#FFF8F3">
      <AdminContent>
        <View style={styles.content}>
          <AdminPageHeader
            title={t('appointments.title')}
            subtitle={t('appointments.subtitle')}
          />

          <FilterBar
            compact={compact}
            status={statusFilter}
            dateFrom={dateFrom}
            dateTo={dateTo}
            phone={phoneFilter}
            name={nameFilter}
            serviceId={serviceFilter}
            specialistId={specialistFilter}
            serviceOptions={serviceOptions}
            specialistOptions={specialistOptions}
            onSelectStatus={setStatusFilter}
            onChangeDateRange={(from, to) => {
              setDateFrom(from);
              setDateTo(to);
            }}
            onChangePhone={setPhoneFilter}
            onChangeName={setNameFilter}
            onSelectService={setServiceFilter}
            onSelectSpecialist={setSpecialistFilter}
            onReset={resetFilters}
          />

          <View style={styles.scopeRow}>
            <ScopeTab
              label={t('appointments.scopeUpcoming')}
              active={scope === 'upcoming'}
              onPress={() => setScope('upcoming')}
            />
            <ScopeTab
              label={t('appointments.scopePast')}
              active={scope === 'past'}
              onPress={() => setScope('past')}
            />
          </View>

          {actionError ? <Text style={styles.actionError}>{actionError}</Text> : null}

          {isLoading ? (
            <Loading label={t('appointments.loading')} />
          ) : error ? (
            <ErrorState message={error} onRetry={load} />
          ) : (
            <FlatList
              data={visible}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              ListEmptyComponent={
                <EmptyState
                  icon={<ClockIcon size={28} color={P.gold} />}
                  title={t('appointments.emptyTitle')}
                  subtitle={scope === 'upcoming' ? t('appointments.emptyUpcoming') : t('appointments.emptyPast')}
                />
              }
              renderItem={({ item }) => (
                <AdminAppointmentCard
                  appointment={item}
                  specialists={specialists}
                  busy={actioningId === item.id}
                  onChangeStatus={changeStatus}
                  onChangeSpecialist={changeSpecialist}
                  onDelete={() => setDeleteTarget(item)}
                />
              )}
            />
          )}
        </View>
      </AdminContent>

      <ConfirmModal
        visible={deleteTarget !== null}
        title={t('appointments.deleteTitle')}
        message={deleteTarget ? t('appointments.deleteMsg', { name: deleteTarget.customer_name }) : ''}
        confirmLabel={t('common.delete')}
        confirmingLabel={t('common.deleting')}
        loading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </AdminShell>
  );
}

function FilterBar({
  compact,
  status,
  dateFrom,
  dateTo,
  phone,
  name,
  serviceId,
  specialistId,
  serviceOptions,
  specialistOptions,
  onSelectStatus,
  onChangeDateRange,
  onChangePhone,
  onChangeName,
  onSelectService,
  onSelectSpecialist,
  onReset,
}: {
  compact: boolean;
  status: AppointmentStatus | '';
  dateFrom: string;
  dateTo: string;
  phone: string;
  name: string;
  serviceId: string;
  specialistId: string;
  serviceOptions: SelectOption[];
  specialistOptions: SelectOption[];
  onSelectStatus: (status: AppointmentStatus | '') => void;
  onChangeDateRange: (from: string, to: string) => void;
  onChangePhone: (value: string) => void;
  onChangeName: (value: string) => void;
  onSelectService: (value: string) => void;
  onSelectSpecialist: (value: string) => void;
  onReset: () => void;
}) {
  const { t } = useI18n();
  return (
    <View style={styles.filterCard}>
      <View style={styles.chipRow}>
        <FilterChip label={t('appointments.filterAll')} active={status === ''} onPress={() => onSelectStatus('')} />
        {STATUS_ORDER.map((itemStatus) => (
          <FilterChip
            key={itemStatus}
            label={t(STATUS_LABEL_KEY[itemStatus])}
            active={status === itemStatus}
            color={STATUS_META[itemStatus].color}
            onPress={() => onSelectStatus(itemStatus)}
          />
        ))}
      </View>

      <View style={[styles.filterRow, compact && styles.filterRowCompact]}>
        <Field
          label={t('appointments.filterName')}
          value={name}
          onChangeText={onChangeName}
          placeholder={t('appointments.filterNamePlaceholder')}
          editorial
          style={styles.filterField}
        />
        <View style={styles.filterGap} />
        <Field
          label={t('appointments.filterPhone')}
          value={phone}
          onChangeText={onChangePhone}
          placeholder="+371 26345789"
          keyboardType="phone-pad"
          editorial
          style={styles.filterField}
        />
        <View style={styles.filterGap} />
        <SelectField
          label={t('appointments.filterService')}
          value={serviceId}
          options={serviceOptions}
          placeholder={t('appointments.allServices')}
          onChange={onSelectService}
          editorial
          style={styles.filterField}
        />
      </View>

      <View style={[styles.filterRow, compact && styles.filterRowCompact]}>
        <SelectField
          label={t('appointments.filterSpecialist')}
          value={specialistId}
          options={specialistOptions}
          placeholder={t('appointments.allSpecialists')}
          onChange={onSelectSpecialist}
          editorial
          style={styles.filterField}
        />
        <View style={styles.filterGap} />
        <DateRangePicker
          label={t('appointments.dateRange')}
          from={dateFrom}
          to={dateTo}
          onChange={onChangeDateRange}
          editorial
          style={styles.filterField}
        />
        {!compact ? (
          <>
            <View style={styles.filterGap} />
            <View style={styles.filterField} />
          </>
        ) : null}
      </View>

      <View style={styles.filterActions}>
        <Button
          label={t('appointments.reset')}
          variant="ghost"
          compact
          onPress={onReset}
          style={styles.filterButton}
          labelStyle={styles.filterButtonText}
        />
      </View>
    </View>
  );
}

function ScopeTab({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      style={[styles.scopeTab, active && styles.scopeTabActive]}
    >
      <Text style={[styles.scopeTabText, active && styles.scopeTabTextActive]}>{label}</Text>
    </Pressable>
  );
}

function FilterChip({
  label,
  active,
  color,
  onPress,
}: {
  label: string;
  active: boolean;
  color?: string;
  onPress: () => void;
}) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable
      {...hoverProps}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      style={[styles.chip, active && styles.chipActive, !active && hovered && styles.chipHover]}
    >
      <Text style={[styles.chipText, active && { color: color ?? P.gold }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, width: '100%', maxWidth: 820, alignSelf: 'center' },
  filterCard: { gap: 20, padding: 24, marginBottom: 14, borderWidth: 1, borderColor: P.borderHover, borderRadius: 16, backgroundColor: P.surface },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 20, paddingVertical: 9, borderRadius: 999, borderWidth: 1, borderColor: P.borderHover, backgroundColor: P.surface },
  chipActive: { borderColor: P.gold, backgroundColor: P.goldBg },
  chipHover: { borderColor: P.gold, backgroundColor: P.surfaceHover },
  chipText: { fontFamily: 'Georgia', fontSize: 16, lineHeight: 22, fontWeight: '600', color: P.textSub },
  filterRow: { flexDirection: 'row' },
  filterRowCompact: { flexDirection: 'column', gap: 12 },
  filterField: { flex: 1 },
  filterGap: { width: 16 },
  filterActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 4, paddingTop: 16, borderTopWidth: 1, borderTopColor: P.border },
  filterButton: { minWidth: 144, minHeight: 46 },
  filterButtonText: { fontFamily: 'Georgia', fontSize: 16, fontWeight: '600', color: P.text },
  scopeRow: { alignSelf: 'flex-start', flexDirection: 'row', gap: 4, marginBottom: 14, padding: 4, borderWidth: 1, borderColor: P.border, borderRadius: 12, backgroundColor: P.input },
  scopeTab: { minWidth: 100, alignItems: 'center', paddingHorizontal: 16, paddingVertical: 9, borderWidth: 1, borderColor: 'transparent', borderRadius: 9 },
  scopeTabActive: { borderColor: P.borderHover, backgroundColor: P.surface },
  scopeTabText: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: P.textMuted },
  scopeTabTextActive: { color: P.gold },
  actionError: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: P.danger, marginBottom: 12 },
  list: { paddingBottom: 48 },
  separator: { height: 14 },
});
