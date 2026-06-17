import { useCallback, useEffect, useState } from 'react';
import { FlatList, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import {
  createService,
  deleteServiceById,
  fetchServices,
  updateService,
} from '@/api/services';
import { AdminAuthError } from '@/api/client';
import { ConfirmModal } from '@/components/ConfirmModal';
import { ScreenHeader } from '@/components/ScreenHeader';
import { AddModal } from '@/components/services/AddModal';
import { ServiceCard } from '@/components/services/ServiceCard';
import { EmptyState, ErrorState, Loading } from '@/components/StateView';
import { Button } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { P } from '@/theme';
import type { Service, ServicePayload } from '@/types/service';

export default function AdminServicesScreen() {
  const router = useRouter();
  const { signOut } = useAdminAuth();

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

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

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setServices(await fetchServices());
    } catch (e) {
      if (handleAuthError(e)) return;
      setLoadError(e instanceof Error ? e.message : 'Failed to load services.');
    } finally {
      setIsLoading(false);
    }
  }, [handleAuthError]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = useCallback(async (payload: ServicePayload) => {
    setIsSubmitting(true);
    try {
      const created = await createService(payload);
      setServices((prev) => [created, ...prev]);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const handleUpdate = useCallback(async (id: number, payload: ServicePayload) => {
    setIsSubmitting(true);
    try {
      const updated = await updateService(id, payload);
      setServices((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const handleToggle = useCallback(
    async (service: Service) => {
      await handleUpdate(service.id, {
        name: service.name,
        description: service.description,
        duration_minutes: service.duration_minutes,
        price: Number(service.price),
        is_active: !service.is_active,
      });
    },
    [handleUpdate],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteServiceById(deleteTarget.id);
      setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      if (handleAuthError(e)) return;
      setDeleteError(e instanceof Error ? e.message : 'Failed to delete service.');
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, handleAuthError]);

  const closeDeleteModal = useCallback(() => {
    setDeleteTarget(null);
    setDeleteError(null);
  }, []);

  const activeCount = services.filter((s) => s.is_active).length;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.inner}>
        <ScreenHeader
          title="Services"
          subtitle="Salon service catalog"
          onBack={() => router.replace('/admin')}
          right={<Button label="Add" variant="goldGhost" leftGlyph="+" onPress={() => setShowAddModal(true)} />}
        />

        {!isLoading && loadError === null && services.length > 0 ? (
          <StatsBar total={services.length} active={activeCount} />
        ) : null}

        {isLoading ? (
          <Loading label="Loading services..." />
        ) : loadError !== null ? (
          <ErrorState message={loadError} onRetry={load} />
        ) : (
          <FlatList
            data={services}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <EmptyState
                title="No services yet"
                subtitle="Add the first service to start building the catalog."
                action={
                  <Button
                    label="Add service"
                    variant="goldGhost"
                    leftGlyph="+"
                    onPress={() => setShowAddModal(true)}
                  />
                }
              />
            }
            renderItem={({ item }) => (
              <ServiceCard
                service={item}
                isSubmitting={isSubmitting}
                onToggle={handleToggle}
                onUpdate={handleUpdate}
                onDeleteRequest={setDeleteTarget}
              />
            )}
          />
        )}
      </View>

      <ConfirmModal
        visible={deleteTarget !== null}
        title="Delete service?"
        message={
          deleteTarget
            ? `"${deleteTarget.name}" will be deleted permanently.`
            : ''
        }
        confirmLabel="Delete"
        confirmingLabel="Deleting..."
        loading={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
      />

      <AddModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleCreate}
      />
    </SafeAreaView>
  );
}

function StatsBar({ total, active }: { total: number; active: number }) {
  return (
    <View style={styles.statsBar}>
      <Stat value={total} label="total" />
      <View style={styles.statDivider} />
      <Stat value={active} label="active" color={P.activeGreen} />
      <View style={styles.statDivider} />
      <Stat value={total - active} label="inactive" color={P.textMuted} />
    </View>
  );
}

function Stat({ value, label, color }: { value: number; label: string; color?: string }) {
  return (
    <View style={styles.statChip}>
      <Text style={[styles.statChipValue, color ? { color } : null]}>{value}</Text>
      <Text style={styles.statChipLabel}>{label}</Text>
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
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  statChip: { flex: 1, alignItems: 'center', gap: 2 },
  statChipValue: { fontSize: 20, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  statChipLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  statDivider: { width: 1, height: 32, backgroundColor: P.border },
  list: { paddingBottom: 48 },
  separator: { height: 10 },
});
