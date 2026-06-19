import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import type { Service, ServicePayload } from '@/types/service';
import { formatDuration, formatPrice } from '@/lib/format';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import { ClockIcon, GoldSwitch, noOutline, useElementHover, useHover } from '@/components/ui';
import { useServiceForm } from './useServiceForm';

// Status-pill colors come straight from the design mockup (champagne "active",
// warm grey "inactive") rather than the app's green/grey status scale.
const PILL = {
  activeBg: '#F6DFBE',
  activeText: '#251A06',
  activeDot: '#695A40',
  inactiveBg: '#EBE1D6',
  inactiveText: '#51443B',
  inactiveDot: '#837469',
};

type Props = {
  service: Service;
  isSubmitting: boolean;
  isEditing: boolean;
  onEditStart: () => void;
  onEditEnd: () => void;
  onToggle: (service: Service) => Promise<void>;
  onUpdate: (id: number, payload: ServicePayload) => Promise<void>;
  onDeleteRequest: (service: Service) => void;
};

export function ServiceCard({
  service,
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
      style={[
        styles.card,
        hovered && !isEditing && styles.cardHovered,
        isEditing && styles.cardEditing,
      ]}
    >
      {isEditing ? (
        <CardEditor
          service={service}
          compact={compact}
          onUpdate={onUpdate}
          onDone={onEditEnd}
        />
      ) : (
        <CardView
          service={service}
          compact={compact}
          isSubmitting={isSubmitting}
          onEdit={onEditStart}
          onDelete={() => onDeleteRequest(service)}
          onToggle={() => onToggle(service)}
        />
      )}
    </View>
  );
}

function CardView(props: {
  service: Service;
  compact: boolean;
  isSubmitting: boolean;
  onEdit: () => void;
  onDelete: () => void;
  onToggle: () => void;
}) {
  const { t } = useI18n();
  const { service, isSubmitting } = props;

  return (
    <View style={[view.root, props.compact && view.rootCompact]}>
      <View style={view.left}>
        <View style={view.headerRow}>
          <Text style={view.name} numberOfLines={2}>
            {service.name}
          </Text>
          <StatusPill active={service.is_active} />
        </View>

        {service.description ? (
          <Text style={view.description} numberOfLines={2}>
            {service.description}
          </Text>
        ) : null}

        <View style={view.meta}>
          <View style={view.metaItem}>
            <ClockIcon size={18} color="#655D51" />
            <Text style={view.metaText}>{formatDuration(service.duration_minutes)}</Text>
          </View>
          <View style={view.metaDivider} />
          <Text style={view.metaPrice}>{formatPrice(service.price)}</Text>
        </View>
      </View>

      <View style={[view.controls, props.compact && view.controlsCompact]}>
        <GoldSwitch value={service.is_active} onValueChange={props.onToggle} disabled={isSubmitting} />
        <View style={view.iconRow}>
          <IconButton
            name="edit"
            label={t('common.edit')}
            disabled={isSubmitting}
            onPress={props.onEdit}
          />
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
        {active ? t('services.active') : t('services.inactive')}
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
      onPress={props.onPress}
      disabled={props.disabled}
      accessibilityRole="button"
      accessibilityLabel={props.label}
      style={[
        iconBtn.base,
        hovered && !props.disabled && (props.danger ? iconBtn.dangerHover : iconBtn.editHover),
        props.disabled && iconBtn.disabled,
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
  service: Service;
  compact: boolean;
  onUpdate: (id: number, payload: ServicePayload) => Promise<void>;
  onDone: () => void;
}) {
  const { t } = useI18n();
  const { service } = props;
  const form = useServiceForm({
    name: service.name,
    description: service.description ?? '',
    duration: String(service.duration_minutes),
    price: String(service.price),
    isActive: service.is_active,
  });
  const [isSaving, setIsSaving] = useState(false);

  async function save() {
    const payload = form.buildPayload();
    if (!payload) return;
    if (serviceMatchesPayload(service, payload)) {
      props.onDone();
      return;
    }
    setIsSaving(true);
    try {
      await props.onUpdate(service.id, payload);
      props.onDone();
    } catch (e) {
      form.setError(e instanceof Error ? e.message : t('form.saveError'));
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <View style={[view.root, props.compact && view.rootCompact]}>
      <View style={view.left}>
        <View style={editor.headerRow}>
          <TextInput
            accessibilityLabel={t('form.name')}
            value={form.values.name}
            onChangeText={form.set.name}
            placeholder={t('form.namePlaceholder')}
            placeholderTextColor={P.textMuted}
            editable={!isSaving}
            style={[editor.nameInput, noOutline]}
          />
          <StatusPill active={form.values.isActive} />
        </View>

        <TextInput
          accessibilityLabel={t('form.description')}
          value={form.values.description}
          onChangeText={form.set.description}
          placeholder={t('form.descriptionPlaceholder')}
          placeholderTextColor={P.textMuted}
          editable={!isSaving}
          multiline
          style={[editor.descriptionInput, noOutline]}
        />

        <View style={editor.meta}>
          <View style={editor.metaControl}>
            <ClockIcon size={18} color="#655D51" />
            <TextInput
              accessibilityLabel={t('form.duration')}
              value={form.values.duration}
              onChangeText={form.set.duration}
              placeholder="60"
              placeholderTextColor={P.textMuted}
              keyboardType="numeric"
              editable={!isSaving}
              style={[editor.durationInput, noOutline]}
            />
            <Text style={editor.metaSuffix}>min</Text>
          </View>
          <View style={view.metaDivider} />
          <View style={editor.metaControl}>
            <Text style={editor.pricePrefix}>€</Text>
            <TextInput
              accessibilityLabel={t('form.price')}
              value={form.values.price}
              onChangeText={form.set.price}
              placeholder="0.00"
              placeholderTextColor={P.textMuted}
              keyboardType="decimal-pad"
              editable={!isSaving}
              style={[editor.priceInput, noOutline]}
            />
          </View>
        </View>

        {form.error !== null ? <Text style={editor.error}>{form.error}</Text> : null}
      </View>

      <View style={[view.controls, props.compact && view.controlsCompact]}>
        <GoldSwitch
          value={form.values.isActive}
          onValueChange={form.set.isActive}
          disabled={isSaving}
        />
        <View style={view.iconRow}>
          <EditorIconButton
            name="check"
            label={isSaving ? t('common.saving') : t('common.save')}
            primary
            disabled={isSaving}
            onPress={save}
          />
          <EditorIconButton
            name="close"
            label={t('common.cancel')}
            disabled={isSaving}
            onPress={props.onDone}
          />
        </View>
      </View>
    </View>
  );
}

function serviceMatchesPayload(service: Service, payload: ServicePayload): boolean {
  return (
    service.name.trim() === payload.name &&
    (service.description?.trim() || null) === payload.description &&
    service.duration_minutes === payload.duration_minutes &&
    Number(service.price) === payload.price &&
    service.is_active === payload.is_active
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
        props.disabled && iconBtn.disabled,
      ]}
    >
      <MaterialIcons
        name={props.name}
        size={24}
        color={props.primary ? P.onPrimary : '#655D51'}
      />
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
  // Design hover: border lights up to bronze (no drop shadow).
  cardHovered: { borderColor: P.gold },
  cardEditing: {
    borderColor: P.gold,
  },
});

const view = StyleSheet.create({
  root: { flexDirection: 'row', alignItems: 'stretch', gap: 16, padding: 16 },
  rootCompact: { flexDirection: 'column' },
  left: { flex: 1 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flexWrap: 'wrap',
    marginBottom: 8,
  },
  name: { fontSize: 18, lineHeight: 24, fontWeight: '600', color: P.text, letterSpacing: -0.2 },
  description: { fontSize: 15, color: P.textSub, lineHeight: 20, marginBottom: 16 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  metaText: { fontSize: 15, color: '#655D51' },
  metaDivider: { width: 1, height: 16, backgroundColor: P.borderHover },
  metaPrice: { fontSize: 18, fontWeight: '700', color: P.text, letterSpacing: -0.2 },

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

const iconBtn = StyleSheet.create({
  base: { padding: 8, borderRadius: 8 },
  editHover: { backgroundColor: P.input },
  dangerHover: { backgroundColor: P.dangerBg },
  disabled: { opacity: 0.45 },
});

const editor = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 8,
  },
  nameInput: {
    flex: 1,
    minWidth: 160,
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
  descriptionInput: {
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
    marginBottom: 12,
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 12, flexWrap: 'wrap' },
  metaControl: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    paddingHorizontal: 10,
  },
  durationInput: {
    width: 48,
    backgroundColor: 'transparent',
    paddingHorizontal: 2,
    paddingVertical: 6,
    fontSize: 15, lineHeight: 22,
    color: P.text,
    textAlign: 'right',
  },
  metaSuffix: { fontSize: 15, color: '#655D51' },
  pricePrefix: { fontSize: 18, fontWeight: '700', color: P.text },
  priceInput: {
    width: 72,
    backgroundColor: 'transparent',
    paddingHorizontal: 2,
    paddingVertical: 6,
    fontSize: 16,
    lineHeight: 20,
    fontWeight: '700',
    color: P.text,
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
