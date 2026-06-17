import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  deleteAppointment,
  fetchAppointments,
  updateAppointmentStatus,
} from '@/api/appointments';
import { fetchServices } from '@/api/services';
import { AdminAuthError } from '@/api/client';
import { AppointmentCard } from '@/components/AppointmentCard';
import { ConfirmModal } from '@/components/ConfirmModal';
import { DateRangePicker } from '@/components/DateRangePicker';
import { ScreenHeader } from '@/components/ScreenHeader';
import { SelectField, type SelectOption } from '@/components/SelectField';
import { EmptyState, ErrorState, Loading } from '@/components/StateView';
import { Button, Field, useHover } from '@/components/ui';
import { STATUS_META, STATUS_ORDER } from '@/lib/status';
import { useAdminAuth } from '@/lib/auth-context';
import { P } from '@/theme';
import type { Appointment, AppointmentStatus } from '@/types/appointment';
import type { Service } from '@/types/service';

const SORT_OPTIONS: SelectOption[] = [
  { label: 'Soonest first', value: 'soonest' },
  { label: 'Latest first', value: 'latest' },
  { label: 'Name A–Z', value: 'name' },
  { label: 'Status', value: 'status' },
  { label: 'Recently booked', value: 'recent' },
];

const SORT_MAP: Record<string, { sort: string; direction: string }> = {
  soonest: { sort: 'starts_at', direction: 'asc' },
  latest: { sort: 'starts_at', direction: 'desc' },
  name: { sort: 'customer_name', direction: 'asc' },
  status: { sort: 'status', direction: 'asc' },
  recent: { sort: 'created_at', direction: 'desc' },
};

const DEFAULT_SORT = 'soonest';

type FilterSnapshot = {
  status: AppointmentStatus | '';
  dateFrom: string;
  dateTo: string;
  phone: string;
  name: string;
  serviceId: string;
  sortKey: string;
};

const EMPTY_FILTERS: FilterSnapshot = {
  status: '',
  dateFrom: '',
  dateTo: '',
  phone: '',
  name: '',
  serviceId: '',
  sortKey: DEFAULT_SORT,
};

export default function AdminAppointmentsScreen() {
  const router = useRouter();
  const { signOut } = useAdminAuth();

  const [statusFilter, setStatusFilter] = useState<AppointmentStatus | ''>('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [phoneFilter, setPhoneFilter] = useState('');
  const [nameFilter, setNameFilter] = useState('');
  const [serviceFilter, setServiceFilter] = useState('');
  const [sortKey, setSortKey] = useState(DEFAULT_SORT);
  const [services, setServices] = useState<Service[]>([]);

  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [actioningId, setActioningId] = useState<number | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Appointment | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleAuthError = useCallback(
    (e: unknown): boolean => {
      if (e instanceof AdminAuthError) {
        void signOut();
        return true;
      }
      return false;
    },
    [signOut],
  );

  const load = useCallback(
    async (f: FilterSnapshot) => {
      setIsLoading(true);
      setError(null);
      setActionError(null);
      try {
        const order = SORT_MAP[f.sortKey] ?? SORT_MAP[DEFAULT_SORT];
        const data = await fetchAppointments({
          status: f.status || undefined,
          date_from: f.dateFrom || undefined,
          date_to: f.dateTo || undefined,
          phone: f.phone.trim() || undefined,
          name: f.name.trim() || undefined,
          service_id: f.serviceId ? Number(f.serviceId) : undefined,
          sort: order.sort,
          direction: order.direction,
        });
        setAppointments(data);
      } catch (e) {
        if (handleAuthError(e)) return;
        setError(e instanceof Error ? e.message : 'Failed to load bookings.');
      } finally {
        setIsLoading(false);
      }
    },
    [handleAuthError],
  );

  useEffect(() => {
    void load(EMPTY_FILTERS);
  }, [load]);

  // Populate the service filter dropdown. A failure here is non-fatal.
  useEffect(() => {
    fetchServices()
      .then(setServices)
      .catch((e) => {
        handleAuthError(e);
      });
  }, [handleAuthError]);

  function currentFilters(overrides?: Partial<FilterSnapshot>): FilterSnapshot {
    return {
      status: statusFilter,
      dateFrom,
      dateTo,
      phone: phoneFilter,
      name: nameFilter,
      serviceId: serviceFilter,
      sortKey,
      ...overrides,
    };
  }

  // Discrete controls (chips, dropdowns) apply immediately; text/date wait for Apply.
  function selectStatus(status: AppointmentStatus | '') {
    setStatusFilter(status);
    void load(currentFilters({ status }));
  }

  function selectService(serviceId: string) {
    setServiceFilter(serviceId);
    void load(currentFilters({ serviceId }));
  }

  function selectSort(key: string) {
    setSortKey(key);
    void load(currentFilters({ sortKey: key }));
  }

  function applyFilters() {
    void load(currentFilters());
  }

  function resetFilters() {
    setStatusFilter('');
    setDateFrom('');
    setDateTo('');
    setPhoneFilter('');
    setNameFilter('');
    setServiceFilter('');
    setSortKey(DEFAULT_SORT);
    void load(EMPTY_FILTERS);
  }

  async function changeStatus(appointment: Appointment, status: AppointmentStatus) {
    setActioningId(appointment.id);
    setActionError(null);
    try {
      const updated = await updateAppointmentStatus(appointment.id, status);
      setAppointments((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    } catch (e) {
      if (handleAuthError(e)) return;
      setActionError(e instanceof Error ? e.message : 'Failed to update status.');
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
      setAppointments((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      if (handleAuthError(e)) return;
      setActionError(e instanceof Error ? e.message : 'Failed to delete booking.');
    } finally {
      setIsDeleting(false);
    }
  }

  const serviceOptions: SelectOption[] = [
    { label: 'All services', value: '' },
    ...services.map((s) => ({ label: s.name, value: String(s.id) })),
  ];

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.inner}>
        <ScreenHeader
          title="Bookings"
          subtitle="Customer requests"
          onBack={() => router.replace('/admin')}
        />

        <FilterBar
          status={statusFilter}
          dateFrom={dateFrom}
          dateTo={dateTo}
          phone={phoneFilter}
          name={nameFilter}
          serviceId={serviceFilter}
          sortKey={sortKey}
          serviceOptions={serviceOptions}
          onSelectStatus={selectStatus}
          onChangeDateRange={(from, to) => {
            setDateFrom(from);
            setDateTo(to);
          }}
          onChangePhone={setPhoneFilter}
          onChangeName={setNameFilter}
          onSelectService={selectService}
          onSelectSort={selectSort}
          onApply={applyFilters}
          onReset={resetFilters}
        />

        {actionError ? <Text style={styles.actionError}>{actionError}</Text> : null}

        {isLoading ? (
          <Loading label="Loading bookings..." />
        ) : error ? (
          <ErrorState message={error} onRetry={applyFilters} />
        ) : (
          <FlatList
            data={appointments}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListHeaderComponent={
              appointments.length > 0 ? (
                <Text style={styles.resultCount}>
                  {appointments.length} {appointments.length === 1 ? 'booking' : 'bookings'}
                </Text>
              ) : null
            }
            ListEmptyComponent={
              <EmptyState
                icon="◷"
                title="No bookings"
                subtitle="There are no bookings for the selected filters."
              />
            }
            renderItem={({ item }) => (
              <AppointmentCard
                appointment={item}
                showCustomer
                footer={
                  <AppointmentActions
                    appointment={item}
                    busy={actioningId === item.id}
                    onChangeStatus={changeStatus}
                    onDelete={() => setDeleteTarget(item)}
                  />
                }
              />
            )}
          />
        )}
      </View>

      <ConfirmModal
        visible={deleteTarget !== null}
        title="Delete booking?"
        message={
          deleteTarget
            ? `"${deleteTarget.customer_name}" will be deleted permanently.`
            : ''
        }
        confirmLabel="Delete"
        confirmingLabel="Deleting..."
        loading={isDeleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </SafeAreaView>
  );
}

function FilterBar({
  status,
  dateFrom,
  dateTo,
  phone,
  name,
  serviceId,
  sortKey,
  serviceOptions,
  onSelectStatus,
  onChangeDateRange,
  onChangePhone,
  onChangeName,
  onSelectService,
  onSelectSort,
  onApply,
  onReset,
}: {
  status: AppointmentStatus | '';
  dateFrom: string;
  dateTo: string;
  phone: string;
  name: string;
  serviceId: string;
  sortKey: string;
  serviceOptions: SelectOption[];
  onSelectStatus: (status: AppointmentStatus | '') => void;
  onChangeDateRange: (from: string, to: string) => void;
  onChangePhone: (value: string) => void;
  onChangeName: (value: string) => void;
  onSelectService: (value: string) => void;
  onSelectSort: (value: string) => void;
  onApply: () => void;
  onReset: () => void;
}) {
  return (
    <View style={styles.filterCard}>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
        <FilterChip label="All" active={status === ''} onPress={() => onSelectStatus('')} />
        {STATUS_ORDER.map((s) => (
          <FilterChip
            key={s}
            label={STATUS_META[s].label}
            active={status === s}
            color={STATUS_META[s].color}
            onPress={() => onSelectStatus(s)}
          />
        ))}
      </ScrollView>

      <View style={styles.filterRow}>
        <Field
          label="Name"
          value={name}
          onChangeText={onChangeName}
          placeholder="Customer name"
          returnKeyType="search"
          onSubmitEditing={onApply}
          style={styles.filterField}
        />
        <View style={styles.filterGap} />
        <Field
          label="Phone"
          value={phone}
          onChangeText={onChangePhone}
          placeholder="20 000 000"
          keyboardType="phone-pad"
          returnKeyType="search"
          onSubmitEditing={onApply}
          style={styles.filterField}
        />
      </View>

      <View style={styles.filterRow}>
        <SelectField
          label="Service"
          value={serviceId}
          options={serviceOptions}
          placeholder="All services"
          onChange={onSelectService}
          style={styles.filterField}
        />
        <View style={styles.filterGap} />
        <SelectField
          label="Sort by"
          value={sortKey}
          options={SORT_OPTIONS}
          onChange={onSelectSort}
          style={styles.filterField}
        />
      </View>

      <DateRangePicker
        label="Date range"
        from={dateFrom}
        to={dateTo}
        onChange={onChangeDateRange}
      />

      <View style={styles.filterActions}>
        <Button label="Reset" variant="ghost" compact onPress={onReset} style={styles.filterBtn} />
        <Button label="Apply" variant="primary" compact onPress={onApply} style={styles.filterBtn} />
      </View>
    </View>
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
      onPress={onPress}
      style={[styles.chip, (active || hovered) && styles.chipActive]}
    >
      <Text style={[styles.chipText, active && { color: color ?? P.gold }]}>{label}</Text>
    </Pressable>
  );
}

function AppointmentActions({
  appointment,
  busy,
  onChangeStatus,
  onDelete,
}: {
  appointment: Appointment;
  busy: boolean;
  onChangeStatus: (appointment: Appointment, status: AppointmentStatus) => void;
  onDelete: () => void;
}) {
  return (
    <View style={styles.actions}>
      <View style={styles.statusButtons}>
        {STATUS_ORDER.map((s) => (
          <Button
            key={s}
            label={STATUS_META[s].label}
            variant={appointment.status === s ? 'goldGhost' : 'ghost'}
            compact
            disabled={busy || appointment.status === s}
            onPress={() => onChangeStatus(appointment, s)}
          />
        ))}
      </View>
      <Button label="Delete" variant="danger" compact onPress={onDelete} disabled={busy} />
    </View>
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
  filterCard: {
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 16,
    padding: 16,
    gap: 14,
    marginBottom: 16,
  },
  chipRow: { gap: 8, paddingVertical: 2 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.bg,
  },
  chipActive: { borderColor: P.borderHover, backgroundColor: P.surfaceHover },
  chipText: { fontSize: 13, fontWeight: '600', color: P.textSub },
  filterRow: { flexDirection: 'row' },
  filterField: { flex: 1 },
  filterGap: { width: 12 },
  filterActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  filterBtn: { minWidth: 110 },

  resultCount: {
    fontSize: 12,
    fontWeight: '600',
    color: P.textMuted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  actionError: { fontSize: 13, color: P.danger, fontWeight: '500', marginBottom: 12 },
  list: { paddingBottom: 48 },
  separator: { height: 12 },

  actions: {
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  statusButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
