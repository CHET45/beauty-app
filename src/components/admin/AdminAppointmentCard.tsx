import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SpecialistAvatar } from '@/components/SpecialistAvatar';
import { StatusBadge } from '@/components/StatusBadge';
import { Button } from '@/components/ui';
import { SpecialistAssignmentButton } from '@/components/admin/SpecialistAssignmentButton';
import { formatDate, formatPrice, formatTime } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Appointment, AppointmentStatus } from '@/types/appointment';
import type { Specialist } from '@/types/specialist';

export function AdminAppointmentCard({
  appointment,
  specialists,
  busy,
  onChangeStatus,
  onChangeSpecialist,
  onDelete,
}: {
  appointment: Appointment;
  specialists: Specialist[];
  busy: boolean;
  onChangeStatus: (appointment: Appointment, status: AppointmentStatus) => Promise<void>;
  onChangeSpecialist: (appointment: Appointment, specialistId: number) => Promise<boolean>;
  onDelete: () => void;
}) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const compact = width < 640;
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [showOthers, setShowOthers] = useState(false);

  const assignableSpecialists = useMemo(
    () => specialists.filter(
      (specialist) => specialist.is_active || specialist.id === appointment.specialist_id,
    ),
    [appointment.specialist_id, specialists],
  );
  const serviceSpecialists = assignableSpecialists.filter((specialist) =>
    (specialist.service_ids ?? []).includes(appointment.service_id),
  );
  const otherSpecialists = assignableSpecialists.filter((specialist) =>
    !(specialist.service_ids ?? []).includes(appointment.service_id),
  );

  const serviceName = appointment.service?.name ?? t('appt.serviceFallback', { id: appointment.service_id });
  const timeRange = `${formatTime(appointment.starts_at)}-${formatTime(appointment.ends_at)}`;
  const assigned = appointment.specialist ?? null;
  const requiresSpecialist = appointment.status === 'pending' || appointment.status === 'confirmed';
  const terminal = appointment.status === 'completed' || appointment.status === 'cancelled';

  async function assignSpecialist(specialistId: number) {
    const changed = await onChangeSpecialist(appointment, specialistId);
    if (changed) {
      setSelectorOpen(false);
      setShowOthers(false);
    }
  }

  function toggleSelector() {
    setSelectorOpen((open) => !open);
    setShowOthers(false);
  }

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={styles.serviceTitleRow}>
          <Text style={styles.serviceName}>{serviceName}</Text>
        </View>
        <View style={styles.topControls}>
          <StatusBadge status={appointment.status} />
          {terminal ? (
            <Button
              label={t('appointments.deleteBooking')}
              variant="danger"
              compact
              onPress={onDelete}
              disabled={busy}
            />
          ) : null}
        </View>
      </View>

      <View style={styles.whenRow}>
        <Text style={styles.date}>{formatDate(appointment.starts_at)}</Text>
        <View style={styles.dot} />
        <Text style={styles.time}>{timeRange}</Text>
      </View>

      <View style={[styles.detailsRow, compact && styles.detailsRowCompact]}>
        <Detail label={t('appt.customer')} value={appointment.customer_name} />
        <Detail
          label={t('appt.phone')}
          value={`${appointment.phone_country_code} ${appointment.customer_phone}`}
        />
        <View style={styles.priceBlock}>
          <Text style={styles.detailLabel}>{t('common.price')}</Text>
          <Text style={styles.price}>{formatPrice(appointment.service?.price ?? 0)}</Text>
        </View>
      </View>

      {appointment.notes ? (
        <View style={styles.notes}>
          <Text style={styles.detailLabel}>{t('appt.notes')}</Text>
          <Text style={styles.notesText}>{appointment.notes}</Text>
        </View>
      ) : null}

      <View style={styles.specialistSection}>
        <View style={styles.specialistRow}>
          <SpecialistAvatar
            name={assigned?.name ?? t('appointments.specialistUnassigned')}
            photoUrl={assigned?.photo_url}
            size={38}
          />
          <View style={styles.specialistCopy}>
            <Text style={styles.detailLabel}>
              {assigned ? t('appointments.specialist') : t('appointments.specialistUnassigned')}
            </Text>
            <View style={styles.specialistNameRow}>
              <Text style={[styles.specialistName, !assigned && styles.unassigned]} numberOfLines={1}>
                {assigned?.name ?? t('appointments.specialistUnassigned')}
              </Text>
              {requiresSpecialist ? (
                <SpecialistAssignmentButton
                  assigned={!!assigned}
                  open={selectorOpen}
                  onPress={toggleSelector}
                />
              ) : null}
            </View>
            {assigned ? (
              <Text style={styles.specialistPhone}>
                {assigned.phone || t('appointments.phoneMissing')}
              </Text>
            ) : null}
          </View>
        </View>

        {selectorOpen ? (
          <SpecialistPicker
            currentId={appointment.specialist_id}
            serviceSpecialists={serviceSpecialists}
            otherSpecialists={otherSpecialists}
            showOthers={showOthers}
            busy={busy}
            onShowOthers={() => setShowOthers(true)}
            onShowService={() => setShowOthers(false)}
            onAssign={assignSpecialist}
          />
        ) : null}
      </View>

      {requiresSpecialist ? (
        <View style={styles.actionsSection}>
          {!appointment.specialist_id ? (
            <Text style={styles.assignmentHint}>{t('appointments.assignBeforeStatus')}</Text>
          ) : null}
          <View style={styles.actionButtons}>
          {appointment.status === 'pending' ? (
            <>
              <Button
                label={t('appointments.declineBooking')}
                variant="danger"
                onPress={() => onChangeStatus(appointment, 'cancelled')}
                disabled={busy}
              />
              <Button
                label={t('appointments.confirmBooking')}
                variant="primary"
                onPress={() => onChangeStatus(appointment, 'confirmed')}
                disabled={busy || !appointment.specialist_id}
              />
            </>
          ) : null}
          {appointment.status === 'confirmed' ? (
            <>
              <Button
                label={t('appointments.cancelBooking')}
                variant="danger"
                onPress={() => onChangeStatus(appointment, 'cancelled')}
                disabled={busy}
              />
              <Button
                label={t('appointments.markCompleted')}
                variant="ghost"
                onPress={() => onChangeStatus(appointment, 'completed')}
                disabled={busy || !appointment.specialist_id}
              />
            </>
          ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function SpecialistPicker({
  currentId,
  serviceSpecialists,
  otherSpecialists,
  showOthers,
  busy,
  onShowOthers,
  onShowService,
  onAssign,
}: {
  currentId: number | null;
  serviceSpecialists: Specialist[];
  otherSpecialists: Specialist[];
  showOthers: boolean;
  busy: boolean;
  onShowOthers: () => void;
  onShowService: () => void;
  onAssign: (specialistId: number) => Promise<void>;
}) {
  const { t } = useI18n();
  const visible = showOthers ? otherSpecialists : serviceSpecialists;

  return (
    <View style={styles.pickerPanel}>
      <Text style={styles.pickerTitle}>
        {showOthers ? t('appointments.chooseOtherSpecialists') : t('appointments.selectSpecialist')}
      </Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.candidateList}
      >
        {visible.map((specialist) => (
          <SpecialistCandidate
            key={specialist.id}
            specialist={specialist}
            current={specialist.id === currentId}
            busy={busy}
            onAssign={() => onAssign(specialist.id)}
          />
        ))}
        {!showOthers ? (
          <PickerModeButton
            label={
              otherSpecialists.length > 0
                ? t('appointments.chooseOtherSpecialists')
                : t('appointments.noOtherSpecialists')
            }
            icon="account-multiple-plus-outline"
            disabled={otherSpecialists.length === 0}
            onPress={onShowOthers}
          />
        ) : (
          <PickerModeButton
            label={t('appointments.showServiceSpecialists')}
            icon="arrow-left"
            onPress={onShowService}
          />
        )}
      </ScrollView>
    </View>
  );
}

function SpecialistCandidate({
  specialist,
  current,
  busy,
  onAssign,
}: {
  specialist: Specialist;
  current: boolean;
  busy: boolean;
  onAssign: () => void;
}) {
  const { t } = useI18n();
  return (
    <View style={[styles.candidate, current && styles.candidateCurrent]}>
      <View style={styles.candidateHeader}>
        <SpecialistAvatar name={specialist.name} photoUrl={specialist.photo_url} size={34} />
        <Text style={styles.candidateName} numberOfLines={2}>{specialist.name}</Text>
      </View>
      <Text style={styles.candidatePhone} numberOfLines={1}>
        {specialist.phone || t('appointments.phoneMissing')}
      </Text>
      <Button
        label={current ? t('common.current') : t('common.assign')}
        variant={current ? 'primary' : 'ghost'}
        compact
        disabled={busy || current}
        onPress={onAssign}
        style={styles.candidateButton}
      />
    </View>
  );
}

function PickerModeButton({
  label,
  icon,
  disabled,
  onPress,
}: {
  label: string;
  icon: 'account-multiple-plus-outline' | 'arrow-left';
  disabled?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      onPress={onPress}
      style={[styles.modeButton, disabled && styles.modeButtonDisabled]}
    >
      <MaterialCommunityIcons name={icon} size={28} color={P.gold} />
      <Text style={styles.modeButtonText}>{label}</Text>
    </Pressable>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.detailBlock}>
      <Text style={styles.detailLabel}>{label}</Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: P.borderHover,
    borderRadius: 16,
    backgroundColor: P.surface,
  },
  topRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  topControls: { alignItems: 'flex-end', gap: 8 },
  serviceTitleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 9 },
  serviceName: { flex: 1, fontSize: 18, lineHeight: 24, fontWeight: '700', color: P.text },
  whenRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  date: { fontSize: 15, lineHeight: 20, color: P.textSub },
  dot: { width: 3, height: 3, borderRadius: 2, backgroundColor: P.textMuted },
  time: { fontSize: 15, lineHeight: 20, fontWeight: '700', color: P.text },
  detailsRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 24 },
  detailsRowCompact: { flexWrap: 'wrap', gap: 16 },
  detailBlock: { flex: 1, minWidth: 140, gap: 3 },
  detailLabel: {
    fontSize: 14, lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: P.textMuted,
  },
  detailValue: { fontSize: 15, lineHeight: 20, color: P.text },
  priceBlock: { minWidth: 90, alignItems: 'flex-end', gap: 3 },
  price: { fontSize: 20, lineHeight: 28, fontWeight: '700', color: P.text },
  notes: { gap: 4, padding: 14, borderRadius: 12, backgroundColor: '#F7ECE1' },
  notesText: { fontSize: 15, lineHeight: 20, fontStyle: 'italic', color: P.textSub },
  specialistSection: { gap: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: P.border },
  specialistRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  specialistCopy: { flex: 1, gap: 2 },
  specialistNameRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  specialistName: { maxWidth: 220, fontSize: 15, lineHeight: 20, fontWeight: '600', color: P.text },
  specialistPhone: { fontSize: 15, lineHeight: 22, color: P.textMuted },
  unassigned: { color: P.textMuted, fontStyle: 'italic' },
  pickerPanel: { gap: 10, padding: 14, borderRadius: 12, backgroundColor: '#FDF2E7' },
  pickerTitle: { fontSize: 14, lineHeight: 20, fontWeight: '700', letterSpacing: 0.8, textTransform: 'uppercase', color: P.textSub },
  candidateList: { gap: 10, paddingRight: 2 },
  candidate: { width: 178, gap: 10, padding: 12, borderWidth: 1, borderColor: P.borderHover, borderRadius: 10, backgroundColor: P.surface },
  candidateCurrent: { borderColor: P.gold },
  candidateHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  candidateName: { flex: 1, fontSize: 15, lineHeight: 22, fontWeight: '700', color: P.text },
  candidatePhone: { fontSize: 14, lineHeight: 20, color: P.textMuted },
  candidateButton: { width: '100%' },
  modeButton: { width: 178, minHeight: 122, alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, borderWidth: 1, borderStyle: 'dashed', borderColor: P.gold, borderRadius: 10, backgroundColor: P.goldBg },
  modeButtonDisabled: { opacity: 0.5 },
  modeButtonText: { fontSize: 15, lineHeight: 22, fontWeight: '700', textAlign: 'center', color: P.gold },
  actionsSection: { gap: 9, paddingTop: 14, borderTopWidth: 1, borderTopColor: P.border },
  assignmentHint: { fontSize: 15, lineHeight: 22, color: P.danger, textAlign: 'right' },
  actionButtons: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 10 },
});
