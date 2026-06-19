import { useCallback, useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import {
  createSpecialist,
  deleteSpecialistById,
  fetchSpecialists,
  updateSpecialist,
} from '@/api/specialists';
import { fetchServices } from '@/api/services';
import { AdminAuthError } from '@/api/client';
import {
  AdminContent,
  AdminPageActionButton,
  AdminPageHeader,
  AdminShell,
} from '@/components/admin/AdminShell';
import { ConfirmModal } from '@/components/ConfirmModal';
import { AddSpecialistModal } from '@/components/specialists/AddSpecialistModal';
import { SpecialistCard } from '@/components/specialists/SpecialistCard';
import { ErrorState, Loading } from '@/components/StateView';
import { Button } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Service } from '@/types/service';
import type { Specialist, SpecialistPayload } from '@/types/specialist';

export default function AdminSpecialistsScreen() {
  const { t } = useI18n();
  const { signOut } = useAdminAuth();

  const [specialists, setSpecialists] = useState<Specialist[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Specialist | null>(null);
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
      const [nextSpecialists, nextServices] = await Promise.all([
        fetchSpecialists(),
        fetchServices(),
      ]);
      setSpecialists(nextSpecialists);
      setServices(nextServices);
    } catch (e) {
      if (handleAuthError(e)) return;
      setLoadError(e instanceof Error ? e.message : t('specialists.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, [handleAuthError, t]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleCreate = useCallback(async (payload: SpecialistPayload) => {
    setIsSubmitting(true);
    try {
      const created = await createSpecialist(payload);
      setSpecialists((prev) => [created, ...prev]);
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const handleUpdate = useCallback(async (id: number, payload: SpecialistPayload) => {
    setIsSubmitting(true);
    try {
      const updated = await updateSpecialist(id, payload);
      setSpecialists((prev) => prev.map((s) => (s.id === id ? updated : s)));
    } finally {
      setIsSubmitting(false);
    }
  }, []);

  const handleToggle = useCallback(
    async (specialist: Specialist) => {
      await handleUpdate(specialist.id, {
        name: specialist.name,
        title: specialist.title,
        phone: specialist.phone ?? '',
        bio: specialist.bio,
        photo_url: specialist.photo_url,
        is_active: !specialist.is_active,
        service_ids: specialist.service_ids ?? [],
      });
    },
    [handleUpdate],
  );

  const handleConfirmDelete = useCallback(async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    setDeleteError(null);
    try {
      await deleteSpecialistById(deleteTarget.id);
      setSpecialists((prev) => prev.filter((s) => s.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e) {
      if (handleAuthError(e)) return;
      setDeleteError(e instanceof Error ? e.message : t('specialists.deleteError'));
    } finally {
      setIsDeleting(false);
    }
  }, [deleteTarget, handleAuthError, t]);

  const closeDeleteModal = useCallback(() => {
    setDeleteTarget(null);
    setDeleteError(null);
  }, []);

  const activeCount = specialists.filter((s) => s.is_active).length;

  return (
    <AdminShell active="specialists" mainBackgroundColor="#FFF8F3">
      <AdminContent>
        <View style={styles.content}>
          <AdminPageHeader
            title={t('specialists.title')}
            subtitle={t('specialists.subtitle')}
            action={(
              <AdminPageActionButton
              label={t('specialists.add')}
              onPress={() => setShowAddModal(true)}
              />
            )}
          />

          {isLoading ? (
            <Loading label={t('specialists.loading')} />
          ) : loadError !== null ? (
            <ErrorState message={loadError} onRetry={load} />
          ) : specialists.length === 0 ? (
            <SpecialistsEmpty onAdd={() => setShowAddModal(true)} />
          ) : (
            <FlatList
              data={specialists}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={styles.list}
              showsVerticalScrollIndicator={false}
              ItemSeparatorComponent={() => <View style={styles.separator} />}
              ListHeaderComponent={<StatsBar total={specialists.length} active={activeCount} />}
              renderItem={({ item }) => (
                <SpecialistCard
                  specialist={item}
                  services={services}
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
        title={t('specialists.deleteTitle')}
        message={deleteTarget ? t('specialists.deleteMsg', { name: deleteTarget.name }) : ''}
        confirmLabel={t('common.delete')}
        confirmingLabel={t('common.deleting')}
        loading={isDeleting}
        error={deleteError}
        onConfirm={handleConfirmDelete}
        onCancel={closeDeleteModal}
      />

      <AddSpecialistModal
        visible={showAddModal}
        services={services}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleCreate}
      />
    </AdminShell>
  );
}

function SpecialistsEmpty({ onAdd }: { onAdd: () => void }) {
  const { t } = useI18n();
  return (
    <View style={styles.emptyWrap}>
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconCircle}>
          <Text style={styles.emptyIcon}>☺</Text>
        </View>
        <Text style={styles.emptyTitle}>{t('specialists.emptyTitle')}</Text>
        <Text style={styles.emptySubtitle}>{t('specialists.emptySubtitle')}</Text>
        <Button
          label={t('specialists.addFirst')}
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
      <StatCard value={total} label={t('specialists.statTotal')} />
      <StatCard value={active} label={t('specialists.statActive')} color={P.gold} />
      <StatCard value={total - active} label={t('specialists.statInactive')} color="#655D51" />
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
