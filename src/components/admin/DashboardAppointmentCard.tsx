import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SpecialistAvatar } from '@/components/SpecialistAvatar';
import { StatusBadge } from '@/components/StatusBadge';
import { Button, ClockIcon, useHover } from '@/components/ui';
import { SpecialistAssignmentButton } from '@/components/admin/SpecialistAssignmentButton';
import { formatDuration, formatPrice, formatTime } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Appointment, AppointmentStatus } from '@/types/appointment';
import type { Specialist } from '@/types/specialist';

export function DashboardAppointmentCard({
  appointment,
  specialists,
  busy,
  onChangeStatus,
  onAssignSpecialist,
}: {
  appointment: Appointment;
  specialists: Specialist[];
  busy: boolean;
  onChangeStatus: (appointment: Appointment, status: AppointmentStatus) => Promise<void>;
  onAssignSpecialist: (appointment: Appointment, specialistId: number) => Promise<boolean>;
}) {
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const compact = width < 680;
  const { hovered, hoverProps } = useHover();
  const [expanded, setExpanded] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [showOthers, setShowOthers] = useState(false);

  const assigned = appointment.specialist ?? null;
  const activeSpecialists = useMemo(
    () => specialists.filter((specialist) => specialist.is_active),
    [specialists],
  );
  const serviceSpecialists = activeSpecialists.filter((specialist) =>
    (specialist.service_ids ?? []).includes(appointment.service_id),
  );
  const otherSpecialists = activeSpecialists.filter((specialist) =>
    !(specialist.service_ids ?? []).includes(appointment.service_id),
  );
  const serviceName = appointment.service?.name
    ?? t('appt.serviceFallback', { id: appointment.service_id });
  const duration = Math.max(
    0,
    Math.round((new Date(appointment.ends_at).getTime() - new Date(appointment.starts_at).getTime()) / 60000),
  );

  async function assignSpecialist(specialistId: number) {
    if (await onAssignSpecialist(appointment, specialistId)) {
      setPickerOpen(false);
      setShowOthers(false);
    }
  }

  function togglePicker() {
    setPickerOpen((open) => !open);
    setShowOthers(false);
  }

  return (
    <View style={[styles.card, expanded && styles.cardExpanded]}>
      <Pressable
        {...hoverProps}
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={expanded ? t('admin.closeBookingDetails') : t('admin.openBookingDetails')}
        onPress={() => setExpanded((open) => !open)}
        style={[styles.summary, hovered && styles.summaryHovered, compact && styles.summaryCompact]}
      >
        <View style={styles.timeBlock}>
          <View style={styles.timeIcon}>
            <ClockIcon size={17} color={P.gold} />
          </View>
          <View>
            <Text style={styles.startTime}>{formatTime(appointment.starts_at)}</Text>
            <Text style={styles.endTime}>{formatTime(appointment.ends_at)}</Text>
          </View>
        </View>

        <View style={styles.bookingSummary}>
          <View style={styles.serviceRow}>
            <Text style={styles.serviceName} numberOfLines={1}>{serviceName}</Text>
          </View>
          <Text style={styles.customerName} numberOfLines={1}>{appointment.customer_name}</Text>
        </View>

        <View style={[styles.specialistSummary, compact && styles.specialistSummaryCompact]}>
          <SpecialistAvatar
            name={assigned?.name ?? t('appointments.specialistUnassigned')}
            photoUrl={assigned?.photo_url}
            size={34}
          />
          <View style={styles.specialistSummaryCopy}>
            <Text style={styles.miniLabel}>{t('appointments.specialist')}</Text>
            <Text
              style={[styles.specialistName, !assigned && styles.unassigned]}
              numberOfLines={1}
            >
              {assigned?.name ?? t('appointments.specialistUnassigned')}
            </Text>
          </View>
        </View>

        <View style={styles.summaryStatus}>
          <StatusBadge status={appointment.status} />
        </View>
        <MaterialCommunityIcons
          name={expanded ? 'chevron-up' : 'chevron-down'}
          size={22}
          color={P.textMuted}
        />
      </Pressable>

      {expanded ? (
        <View style={styles.expandedContent}>
          <View style={[styles.detailGrid, compact && styles.detailGridCompact]}>
            <Detail
              icon="phone-outline"
              label={t('appt.phone')}
              value={`${appointment.phone_country_code} ${appointment.customer_phone}`}
            />
            <Detail
              icon="email-outline"
              label={t('appt.email')}
              value={appointment.customer_email || t('admin.notProvided')}
            />
            <Detail
              icon="timer-outline"
              label={t('admin.duration')}
              value={formatDuration(duration)}
            />
            <Detail
              icon="cash-multiple"
              label={t('common.price')}
              value={formatPrice(appointment.service?.price ?? 0)}
            />
          </View>

          {appointment.notes ? (
            <View style={styles.notes}>
              <Text style={styles.miniLabel}>{t('appt.notes')}</Text>
              <Text style={styles.notesText}>{appointment.notes}</Text>
            </View>
          ) : null}

          <View style={styles.assignmentSection}>
            <View style={styles.assignmentHeader}>
              <View style={styles.assignmentIdentity}>
                <SpecialistAvatar
                  name={assigned?.name ?? t('appointments.specialistUnassigned')}
                  photoUrl={assigned?.photo_url}
                  size={42}
                />
                <View style={styles.assignmentCopy}>
                  <Text style={styles.miniLabel}>{t('admin.assignedSpecialist')}</Text>
                  <Text style={[styles.assignedName, !assigned && styles.unassigned]}>
                    {assigned?.name ?? t('appointments.specialistUnassigned')}
                  </Text>
                  {assigned ? (
                    <Text style={styles.specialistPhone}>
                      {assigned.phone || t('appointments.phoneMissing')}
                    </Text>
                  ) : null}
                </View>
              </View>
              {!assigned ? (
                <SpecialistAssignmentButton
                  assigned={false}
                  open={pickerOpen}
                  onPress={togglePicker}
                  disabled={busy}
                />
              ) : null}
            </View>

            {!assigned && pickerOpen ? (
              <DashboardSpecialistPicker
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

          {!assigned && (appointment.status === 'pending' || appointment.status === 'confirmed') ? (
            <Text style={styles.assignmentWarning}>{t('appointments.assignBeforeStatus')}</Text>
          ) : null}

          <View style={styles.actions}>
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
            {appointment.status === 'completed' || appointment.status === 'cancelled' ? (
              <Text style={styles.noActions}>{t('admin.noDashboardActions')}</Text>
            ) : null}
          </View>
        </View>
      ) : null}
    </View>
  );
}

function Detail({
  icon,
  label,
  value,
}: {
  icon: 'phone-outline' | 'email-outline' | 'timer-outline' | 'cash-multiple';
  label: string;
  value: string;
}) {
  return (
    <View style={styles.detail}>
      <View style={styles.detailIcon}>
        <MaterialCommunityIcons name={icon} size={17} color={P.gold} />
      </View>
      <View style={styles.detailCopy}>
        <Text style={styles.miniLabel}>{label}</Text>
        <Text style={styles.detailValue} numberOfLines={2}>{value}</Text>
      </View>
    </View>
  );
}

function DashboardSpecialistPicker({
  serviceSpecialists,
  otherSpecialists,
  showOthers,
  busy,
  onShowOthers,
  onShowService,
  onAssign,
}: {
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
    <View style={styles.picker}>
      <Text style={styles.pickerTitle}>
        {showOthers ? t('appointments.chooseOtherSpecialists') : t('appointments.selectSpecialist')}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.candidates}>
        {visible.map((specialist) => (
          <View key={specialist.id} style={styles.candidate}>
            <View style={styles.candidateIdentity}>
              <SpecialistAvatar name={specialist.name} photoUrl={specialist.photo_url} size={34} />
              <Text style={styles.candidateName} numberOfLines={2}>{specialist.name}</Text>
            </View>
            <Text style={styles.candidatePhone} numberOfLines={1}>
              {specialist.phone || t('appointments.phoneMissing')}
            </Text>
            <Button
              label={t('common.assign')}
              variant="ghost"
              compact
              onPress={() => onAssign(specialist.id)}
              disabled={busy}
              style={styles.assignButton}
            />
          </View>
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
      <MaterialCommunityIcons name={icon} size={25} color={P.gold} />
      <Text style={styles.modeButtonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 15,
    backgroundColor: P.surface,
    overflow: 'hidden',
  },
  cardExpanded: { borderColor: P.borderEdit },
  summary: {
    minHeight: 86,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  summaryHovered: { backgroundColor: P.surfaceHover },
  summaryCompact: { flexWrap: 'wrap', gap: 12 },
  timeBlock: { width: 92, flexDirection: 'row', alignItems: 'center', gap: 9 },
  timeIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: P.goldBg,
  },
  startTime: { fontSize: 15, lineHeight: 20, fontWeight: '800', color: P.text },
  endTime: { fontSize: 14, lineHeight: 20, color: P.textMuted },
  bookingSummary: { flex: 1, minWidth: 150, gap: 4 },
  serviceRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  serviceName: { flex: 1, fontSize: 15, lineHeight: 20, fontWeight: '700', color: P.text },
  customerName: { fontSize: 15, lineHeight: 22, color: P.textMuted },
  specialistSummary: { width: 180, flexDirection: 'row', alignItems: 'center', gap: 9 },
  specialistSummaryCompact: { width: 'auto', flexGrow: 1, minWidth: 170 },
  specialistSummaryCopy: { flex: 1, minWidth: 0 },
  miniLabel: {
    fontSize: 14, lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.75,
    textTransform: 'uppercase',
    color: P.textMuted,
  },
  specialistName: { fontSize: 15, lineHeight: 22, fontWeight: '700', color: P.text },
  unassigned: { color: P.danger, fontStyle: 'italic' },
  summaryStatus: { width: 108, alignItems: 'flex-start' },
  expandedContent: {
    gap: 16,
    padding: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: P.border,
    backgroundColor: '#FFFBF7',
  },
  detailGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  detailGridCompact: { gap: 10 },
  detail: {
    flexGrow: 1,
    flexBasis: 170,
    minWidth: 145,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 11,
    borderRadius: 11,
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
  },
  detailIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: P.goldBg,
  },
  detailCopy: { flex: 1, minWidth: 0 },
  detailValue: { fontSize: 15, lineHeight: 22, fontWeight: '600', color: P.textSub },
  notes: { gap: 4, padding: 13, borderRadius: 11, backgroundColor: '#F7ECE1' },
  notesText: { fontSize: 15, lineHeight: 22, color: P.textSub, fontStyle: 'italic' },
  assignmentSection: { gap: 12, paddingTop: 14, borderTopWidth: 1, borderTopColor: P.border },
  assignmentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 12,
  },
  assignmentIdentity: { flex: 1, minWidth: 190, flexDirection: 'row', alignItems: 'center', gap: 10 },
  assignmentCopy: { flex: 1, minWidth: 0 },
  assignedName: { fontSize: 15, lineHeight: 22, fontWeight: '700', color: P.text },
  specialistPhone: { fontSize: 14, lineHeight: 17, color: P.textMuted },
  picker: { gap: 9, padding: 12, borderRadius: 11, backgroundColor: '#FDF2E7' },
  pickerTitle: {
    fontSize: 14, lineHeight: 20,
    fontWeight: '700',
    letterSpacing: 0.75,
    textTransform: 'uppercase',
    color: P.textSub,
  },
  candidates: { gap: 9, paddingRight: 2 },
  candidate: {
    width: 170,
    gap: 8,
    padding: 11,
    borderWidth: 1,
    borderColor: P.borderHover,
    borderRadius: 10,
    backgroundColor: P.surface,
  },
  candidateIdentity: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  candidateName: { flex: 1, fontSize: 15, lineHeight: 22, fontWeight: '700', color: P.text },
  candidatePhone: { fontSize: 14, lineHeight: 20, color: P.textMuted },
  assignButton: { width: '100%' },
  modeButton: {
    width: 170,
    minHeight: 108,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    padding: 11,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: P.gold,
    borderRadius: 10,
    backgroundColor: P.goldBg,
  },
  modeButtonDisabled: { opacity: 0.5 },
  modeButtonText: { fontSize: 14, lineHeight: 17, fontWeight: '700', color: P.gold, textAlign: 'center' },
  assignmentWarning: { fontSize: 14, lineHeight: 17, color: P.danger, textAlign: 'right' },
  actions: {
    minHeight: 38,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 9,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  noActions: { fontSize: 14, lineHeight: 17, color: P.textMuted, fontStyle: 'italic' },
});
