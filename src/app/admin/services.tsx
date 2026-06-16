import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  AdminAuthError,
  createService,
  deleteServiceById,
  fetchServices,
  updateService,
} from '@/api/services';
import { AddModal } from '@/components/services/AddModal';
import { DeleteModal } from '@/components/services/DeleteModal';
import { P } from '@/components/services/palette';
import { ServiceCard } from '@/components/services/ServiceCard';
import { Button } from '@/components/services/ui';
import type { Service, ServicePayload } from '@/types/service';
import { useRouter } from 'expo-router';

export default function ServicesScreen() {
  const router = useRouter();

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      setServices(await fetchServices());
    } catch (e) {
      if (e instanceof AdminAuthError) {
        router.replace('/admin/login' as any);
        return;
      }

      setLoadError(e instanceof Error ? e.message : 'Failed to load services.');
    } finally {
      setIsLoading(false);
    }
  }, [router]);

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
      setDeleteError(e instanceof Error ? e.message : 'Failed to remove service.');
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget]);

  const closeDeleteModal = useCallback(() => {
    setDeleteTarget(null);
    setDeleteError(null);
  }, []);

  const activeCount = services.filter((s) => s.is_active).length;

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.inner}>
        <Header onAdd={() => setShowAddModal(true)} />

        {!isLoading && loadError === null && services.length > 0 ? (
          <StatsBar total={services.length} active={activeCount} />
        ) : null}

        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={P.gold} />
            <Text style={styles.loadingText}>Loading services…</Text>
          </View>
        ) : loadError !== null ? (
          <View style={styles.center}>
            <Text style={styles.errorIcon}>⚠</Text>
            <Text style={styles.errorTitle}>Something went wrong</Text>
            <Text style={styles.errorText}>{loadError}</Text>
            <Button label="Try Again" variant="ghost" onPress={load} style={styles.spacedBtn} />
          </View>
        ) : (
          <FlatList
            data={services}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={<EmptyState onAdd={() => setShowAddModal(true)} />}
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

      <DeleteModal
        service={deleteTarget}
        isDeleting={isDeleting}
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

function Header({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={styles.logoMark}>
          <Text style={styles.logoMarkText}>✦</Text>
        </View>
        <View>
          <Text style={styles.headerTitle}>Services</Text>
          <Text style={styles.headerSub}>Salon service catalog</Text>
        </View>
      </View>
      <Button label="Add Service" variant="goldGhost" leftGlyph="+" onPress={onAdd} />
    </View>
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

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>✦</Text>
      <Text style={styles.emptyTitle}>No services yet</Text>
      <Text style={styles.emptySub}>Add your first service to build your catalog</Text>
      <Button
        label="Add First Service"
        variant="goldGhost"
        leftGlyph="+"
        onPress={onAdd}
        style={styles.spacedBtn}
      />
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

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  logoMark: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoMarkText: { fontSize: 18, color: P.gold },
  headerTitle: { fontSize: 26, fontWeight: '800', color: P.text, letterSpacing: -0.5 },
  headerSub: { fontSize: 13, color: P.textMuted, marginTop: 1, letterSpacing: 0.2 },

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

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingBottom: 60,
  },
  loadingText: { fontSize: 14, color: P.textMuted, marginTop: 4 },
  errorIcon: { fontSize: 32, color: P.danger },
  errorTitle: { fontSize: 16, fontWeight: '700', color: P.text },
  errorText: { fontSize: 13, color: P.textMuted, textAlign: 'center' },
  spacedBtn: { marginTop: 8 },

  empty: { alignItems: 'center', paddingVertical: 80, gap: 12 },
  emptyIcon: { fontSize: 36, color: P.goldDim, marginBottom: 4 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: P.textSub },
  emptySub: { fontSize: 14, color: P.textMuted, textAlign: 'center' },
});
