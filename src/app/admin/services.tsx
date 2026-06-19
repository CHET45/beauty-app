import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import {
  createService,
  deleteServiceById,
  fetchServices,
  updateService,
} from '@/api/services';
import { AdminAuthError } from '@/api/client';
import {
  AdminContent,
  AdminPageActionButton,
  AdminPageHeader,
  AdminShell,
} from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ConfirmModal';
import { AddModal } from '@/components/services/AddModal';
import { ServiceCard } from '@/components/services/ServiceCard';
import { ErrorState, Loading } from '@/components/StateView';
import { Button } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Service, ServicePayload } from '@/types/service';

export default function AdminServicesScreen() {
  const { t } = useI18n();
  const { signOut } = useAdminAuth();

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Service | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  // Only one card may be in edit mode at a time.
  const [editingId, setEditingId] = useState<number | null>(null);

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
      setLoadError(e instanceof Error ? e.message : t('services.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, [handleAuthError, t]);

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
      setDeleteError(e instanceof Error ? e.message : t('services.deleteError'));
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, handleAuthError, t]);

  const closeDeleteModal = useCallback(() => {
    setDeleteTarget(null);
    setDeleteError(null);
  }, []);

  const activeCount = services.filter((s) => s.is_active).length;

  return (
    <AdminShell active="services" mainBackgroundColor="#FFF8F3">
      <AdminContent>
        <View style={styles.content}>
          <AdminPageHeader
            title={t('services.title')}
            subtitle={t('services.subtitle')}
            action={(
              <AdminPageActionButton
              label={t('services.add')}
              onPress={() => setShowAddModal(true)}
              />
            )}
          />

          {isLoading ? (
            <Loading label={t('services.loading')} />
          ) : loadError !== null ? (
            <ErrorState message={loadError} onRetry={load} />
          ) : services.length === 0 ? (
            <ServicesEmpty onAdd={() => setShowAddModal(true)} />
          ) : (
            <FlatList
              data={services}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              ListHeaderComponent={<StatsBar total={services.length} active={activeCount} />}
              renderItem={({ item }) => (
                <ServiceCard
                  service={item}
                  isSubmitting={isSubmitting}
                  isEditing={editingId === item.id}
                  onEditStart={() => setEditingId(item.id)}
                  onEditEnd={() => setEditingId(null)}
                  onToggle={handleToggle}
                  onUpdate={handleUpdate}
                  onDeleteRequest={setDeleteTarget}
                />
              )}
            />
          )}
        </View>
      </AdminContent>

      <ConfirmModal
        visible={deleteTarget !== null}
        title={t('services.deleteTitle')}
        message={deleteTarget ? t('services.deleteMsg', { name: deleteTarget.name }) : ''}
        confirmLabel={t('common.delete')}
        confirmingLabel={t('common.deleting')}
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
    </AdminShell>
  );
}

function ServicesEmpty({ onAdd }: { onAdd: () => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconCircle}>
          <Text style={styles.emptyIcon}>✂</Text>
        </View>
        <Text style={styles.emptyTitle}>{t('services.emptyTitle')}</Text>
        <Text style={styles.emptySubtitle}>{t('services.emptySubtitle')}</Text>
        <Button
          label={t('services.addFirst')}
          variant="primary"
          leftGlyph="+"
          onPress={onAdd}
          style={styles.emptyButton}
        />
      </View>
    </View>
  );
}

function StatsBar({ total, active }: { total: number; active: number }) {
  const { t } = useI18n();
  return (
    <View style={styles.statsRow}>
      <StatCard value={total} label={t('services.statTotal')} />
      <StatCard value={active} label={t('services.statActive')} color={P.gold} />
      <StatCard value={total - active} label={t('services.statInactive')} color="#655D51" />
    </View>
  );
}

function StatCard({ value, label, color }: { value: number; label: string; color?: string }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statCardLabel}>{label}</Text>
      <Text style={[styles.statCardValue, color ? { color } : null]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, width: '100%', maxWidth: 820, alignSelf: 'center' },
  statsRow: { flexDirection: 'row', gap: 16, marginBottom: 24 },
  statCard: {
    flex: 1,
    backgroundColor: '#F7ECE1',
    borderWidth: 1,
    borderColor: P.borderHover,
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 4,
  },
  statCardLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: '#655D51',
    letterSpacing: 0.9,
    textTransform: 'uppercase',
  },
  statCardValue: { fontSize: 24, lineHeight: 32, fontWeight: '700', color: P.text, letterSpacing: -0.4 },
  list: { paddingBottom: 48 },
  separator: { height: 16 },

  emptyWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 32 },
  emptyCard: {
    width: '100%',
    maxWidth: 460,
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 22,
    paddingHorizontal: 32,
    paddingVertical: 40,
    alignItems: 'center',
    gap: 12,
  },
  emptyIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(126,82,38,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  emptyIcon: { fontSize: 30, color: P.gold },
  emptyTitle: { fontSize: 21, fontWeight: '800', color: P.text, letterSpacing: -0.3, textAlign: 'center' },
  emptySubtitle: { fontSize: 15, color: P.textMuted, lineHeight: 21, textAlign: 'center', maxWidth: 340 },
  emptyButton: { marginTop: 10 },
});
