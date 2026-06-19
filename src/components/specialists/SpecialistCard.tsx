import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { SpecialistAvatar } from '@/components/SpecialistAvatar';
import { GoldSwitch, noOutline, useElementHover, useHover } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Service } from '@/types/service';
import type { Specialist, SpecialistPayload } from '@/types/specialist';
import { ServiceTagEditor } from './ServiceTagEditor';
import { SpecialistPhotoPicker } from './SpecialistPhotoPicker';
import { useSpecialistForm } from './useSpecialistForm';

const PILL = {
  activeBg: '#F6DFBE',
  activeText: '#251A06',
  activeDot: '#695A40',
  inactiveBg: '#EBE1D6',
  inactiveText: '#51443B',
  inactiveDot: '#837469',
};

type Props = {
  specialist: Specialist;
  services: Service[];
  isSubmitting: boolean;
  isEditing: boolean;
  onEditStart: () => void;
  onEditEnd: () => void;
  onToggle: (specialist: Specialist) => Promise<void>;
  onUpdate: (id: number, payload: SpecialistPayload) => Promise<void>;
  onDeleteRequest: (specialist: Specialist) => void;
};

export function SpecialistCard({
  specialist,
  services,
  isSubmitting,
  isEditing,
  onEditStart,
  onEditEnd,
  onToggle,
  onUpdate,
  onDeleteRequest,
}: Props) {
  const { ref, hovered } = useElementHover();
  const { width } = useWindowDimensions();
  const compact = width < 640;

  return (
    <View
      ref={ref}
      style={[styles.card, hovered && !isEditing && styles.cardHovered, isEditing && styles.cardEditing]}
    >
      {isEditing ? (
        <CardEditor
          specialist={specialist}
          services={services}
          compact={compact}
          onUpdate={onUpdate}
          onDone={onEditEnd}
        />
      ) : (
        <CardView
          specialist={specialist}
          services={services}
          compact={compact}
          isSubmitting={isSubmitting}
          onEdit={onEditStart}
          onDelete={() => onDeleteRequest(specialist)}
          onToggle={() => onToggle(specialist)}
        />
      )}
    </View>
  );
}

function CardView(props: {
  specialist: Specialist;
  services: Service[];
  compact: boolean;
  isSubmitting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const { t } = useI18n();
  const { specialist, services, isSubmitting } = props;
  const ids = specialist.service_ids ?? [];
  const serviceNames = services.filter((service) => ids.includes(service.id)).map((service) => service.name);

  return (
    <View style={[view.root, props.compact && view.rootCompact]}>
      <View style={view.left}>
        <View style={view.headerRow}>
          <SpecialistAvatar name={specialist.name} photoUrl={specialist.photo_url} size={52} />
          <View style={view.headerText}>
            <Text style={view.name} numberOfLines={1}>{specialist.name}</Text>
            {specialist.title ? <Text style={view.title} numberOfLines={1}>{specialist.title}</Text> : null}
            {specialist.phone ? <Text style={view.phone} numberOfLines={1}>{specialist.phone}</Text> : null}
          </View>
          <StatusPill active={specialist.is_active} />
        </View>

        {specialist.bio ? <Text style={view.bio} numberOfLines={2}>{specialist.bio}</Text> : null}

        {serviceNames.length > 0 ? (
          <View style={view.tags}>
            {serviceNames.map((name) => (
              <View key={name} style={view.tag}>
                <Text style={view.tagText}>{name}</Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={view.noServices}>{t('specialists.noServices')}</Text>
        )}
      </View>

      <View style={[view.controls, props.compact && view.controlsCompact]}>
        <GoldSwitch value={specialist.is_active} onValueChange={props.onToggle} disabled={isSubmitting} />
        <View style={view.iconRow}>
          <IconButton name="edit" label={t('common.edit')} disabled={isSubmitting} onPress={props.onEdit} />
          <IconButton
            name="delete"
            label={t('common.delete')}
            danger
            disabled={isSubmitting}
            onPress={props.onDelete}
          />
        </View>
      </View>
    </View>
  );
}

function StatusPill({ active }: { active: boolean }) {
  const { t } = useI18n();
  return (
    <View style={[pill.base, { backgroundColor: active ? PILL.activeBg : PILL.inactiveBg }]}>
      <View style={[pill.dot, { backgroundColor: active ? PILL.activeDot : PILL.inactiveDot }]} />
      <Text style={[pill.text, { color: active ? PILL.activeText : PILL.inactiveText }]}>
        {active ? t('specialists.active') : t('specialists.inactive')}
      </Text>
    </View>
  );
}

function IconButton(props: {
  name: 'edit' | 'delete';
  label: string;
  danger?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { hovered, hoverProps } = useHover();
  const accent = props.danger ? P.danger : P.gold;
  return (
    <Pressable
      {...hoverProps}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      disabled={props.disabled}
      onPress={props.onPress}
      style={[
        iconButton.base,
        hovered && !props.disabled && (props.danger ? iconButton.dangerHover : iconButton.editHover),
        props.disabled && iconButton.disabled,
      ]}
    >
      <MaterialCommunityIcons
        name={props.name === 'edit' ? 'pencil-outline' : 'trash-can-outline'}
        size={24}
        color={hovered && !props.disabled ? accent : '#655D51'}
      />
    </Pressable>
  );
}

function CardEditor(props: {
  specialist: Specialist;
  services: Service[];
  compact: boolean;
  onUpdate: (id: number, payload: SpecialistPayload) => Promise<void>;
  onDone: () => void;
}) {
  const { t } = useI18n();
  const { specialist } = props;
  const form = useSpecialistForm({
    name: specialist.name,
    title: specialist.title ?? '',
    phone: specialist.phone ?? '',
    bio: specialist.bio ?? '',
    photo: specialist.photo_url ?? '',
    isActive: specialist.is_active,
    serviceIds: (specialist.service_ids ?? []).map(String),
  });
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    const payload = form.buildPayload();
    if (!payload) return;
    if (specialistMatchesPayload(specialist, payload)) {
      props.onDone();
      return;
    }
    setIsSaving(true);
    try {
      await props.onUpdate(specialist.id, payload);
      props.onDone();
    } catch (e) {
      form.setError(e instanceof Error ? e.message : t('specForm.saveError'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={[view.root, props.compact && view.rootCompact]}>
      <View style={view.left}>
        <View style={editor.headerRow}>
          <SpecialistPhotoPicker
            name={form.values.name || '?'}
            photoValue={form.values.photo.trim()}
            disabled={isSaving}
            size={52}
            onChange={form.set.photo}
          />
          <View style={editor.headerFields}>
            <TextInput
              accessibilityLabel={t('specForm.name')}
              value={form.values.name}
              onChangeText={form.set.name}
              placeholder={t('specForm.namePlaceholder')}
              placeholderTextColor={P.textMuted}
              editable={!isSaving}
              style={[editor.nameInput, noOutline]}
            />
            <TextInput
              accessibilityLabel={t('specForm.title')}
              value={form.values.title}
              onChangeText={form.set.title}
              placeholder={t('specForm.titlePlaceholder')}
              placeholderTextColor={P.textMuted}
              editable={!isSaving}
              style={[editor.titleInput, noOutline]}
            />
            <TextInput
              accessibilityLabel={t('specForm.phone')}
              value={form.values.phone}
              onChangeText={form.set.phone}
              placeholder={t('specForm.phonePlaceholder')}
              placeholderTextColor={P.textMuted}
              keyboardType="phone-pad"
              editable={!isSaving}
              style={[editor.titleInput, noOutline]}
            />
          </View>
          <StatusPill active={form.values.isActive} />
        </View>

        <TextInput
          accessibilityLabel={t('specForm.bio')}
          value={form.values.bio}
          onChangeText={form.set.bio}
          placeholder={t('specForm.bioPlaceholder')}
          placeholderTextColor={P.textMuted}
          editable={!isSaving}
          multiline
          style={[editor.bioInput, noOutline]}
        />

        <ServiceTagEditor
          values={form.values.serviceIds}
          services={props.services}
          disabled={isSaving}
          onChange={form.set.serviceIds}
        />

        {form.error !== null ? <Text style={editor.error}>{form.error}</Text> : null}
      </View>

      <View style={[view.controls, props.compact && view.controlsCompact]}>
        <GoldSwitch value={form.values.isActive} onValueChange={form.set.isActive} disabled={isSaving} />
        <View style={view.iconRow}>
          <EditorIconButton
            name="check"
            label={isSaving ? t('common.saving') : t('common.save')}
            primary
            disabled={isSaving}
            onPress={save}
          />
          <EditorIconButton name="close" label={t('common.cancel')} disabled={isSaving} onPress={props.onDone} />
        </View>
      </View>
    </View>
  );
}

function specialistMatchesPayload(specialist: Specialist, payload: SpecialistPayload): boolean {
  const currentIds = [...(specialist.service_ids ?? [])].sort((a, b) => a - b);
  const nextIds = [...payload.service_ids].sort((a, b) => a - b);
  return (
    specialist.name.trim() === payload.name &&
    (specialist.title?.trim() || null) === payload.title &&
    (specialist.phone?.trim() || '') === payload.phone &&
    (specialist.bio?.trim() || null) === payload.bio &&
    (specialist.photo_url?.trim() || null) === payload.photo_url &&
    specialist.is_active === payload.is_active &&
    currentIds.length === nextIds.length &&
    currentIds.every((id, index) => id === nextIds[index])
  );
}

function EditorIconButton(props: {
  name: 'check' | 'close';
  label: string;
  primary?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable
      {...hoverProps}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      disabled={props.disabled}
      onPress={props.onPress}
      style={[
        editor.iconButton,
        props.primary && editor.iconButtonPrimary,
        hovered && !props.disabled && !props.primary && editor.iconButtonHover,
        hovered && !props.disabled && props.primary && editor.iconButtonPrimaryHover,
        props.disabled && iconButton.disabled,
      ]}
    >
      <MaterialIcons name={props.name} size={24} color={props.primary ? P.onPrimary : '#655D51'} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: P.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: P.borderHover,
    overflow: 'hidden',
  },
  cardHovered: { borderColor: P.gold },
  cardEditing: { borderColor: P.gold },
});

const view = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'stretch', gap: 16, padding: 16 },
  rootCompact: { flexDirection: 'column' },
  left: { flex: 1 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  headerText: { flex: 1, gap: 2 },
  name: { fontSize: 18, lineHeight: 24, fontWeight: '600', color: P.text, letterSpacing: -0.2 },
  title: { fontSize: 15, lineHeight: 20, color: P.textSub },
  phone: { fontSize: 15, lineHeight: 22, color: P.textMuted },
  bio: { fontSize: 15, lineHeight: 20, color: P.textSub, marginBottom: 12 },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    backgroundColor: '#F7ECE1',
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  tagText: { fontSize: 15, lineHeight: 22, fontWeight: '600', color: P.textSub },
  noServices: { fontSize: 15, lineHeight: 20, color: P.textMuted },
  controls: {
    borderLeftWidth: 1,
    borderLeftColor: P.borderHover,
    paddingLeft: 16,
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    gap: 12,
  },
  controlsCompact: {
    flexDirection: 'row',
    alignItems: 'center',
    borderLeftWidth: 0,
    borderTopWidth: 1,
    borderTopColor: P.borderHover,
    paddingLeft: 0,
    paddingTop: 16,
  },
  iconRow: { flexDirection: 'row', gap: 8 },
});

const pill = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { fontSize: 14, fontWeight: '700', letterSpacing: 0.5 },
});

const iconButton = StyleSheet.create({
  base: { padding: 8, borderRadius: 8 },
  editHover: { backgroundColor: P.input },
  dangerHover: { backgroundColor: P.dangerBg },
  disabled: { opacity: 0.45 },
});

const editor = StyleSheet.create({
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  headerFields: { flex: 1, gap: 6 },
  nameInput: {
    minHeight: 34,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '600',
    color: P.text,
  },
  titleInput: {
    minHeight: 30,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 4,
    fontSize: 15,
    lineHeight: 20,
    color: P.textSub,
  },
  bioInput: {
    minHeight: 42,
    maxHeight: 62,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 7,
    fontSize: 15,
    lineHeight: 20,
    color: P.textSub,
    textAlignVertical: 'top',
    marginBottom: 10,
  },
  error: { marginTop: 8, fontSize: 15, lineHeight: 22, fontWeight: '600', color: P.danger },
  iconButton: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.surface,
  },
  iconButtonHover: { backgroundColor: P.input, borderColor: P.borderHover },
  iconButtonPrimary: { backgroundColor: P.gold, borderColor: P.gold },
  iconButtonPrimaryHover: { backgroundColor: P.goldLight, borderColor: P.goldLight },
});
