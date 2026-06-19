import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Field, GoldSwitch } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Service } from '@/types/service';
import type { SpecialistForm as SpecialistFormController } from './useSpecialistForm';
import { ServiceTagEditor } from './ServiceTagEditor';
import { SpecialistPhotoPicker } from './SpecialistPhotoPicker';

export function SpecialistForm(props: {
  form: SpecialistFormController;
  services: Service[];
  disabled?: boolean;
  activeHint?: string;
}) {
  const { t } = useI18n();
  const { values, set, error } = props.form;

  return (
    <View style={styles.root}>
      <View style={styles.photoRow}>
        <SpecialistPhotoPicker
          name={values.name || '?'}
          photoValue={values.photo.trim()}
          disabled={props.disabled}
          size={56}
          onChange={set.photo}
        />
        <View style={styles.photoCopy}>
          <Text style={styles.photoLabel}>{t('specForm.photo')}</Text>
          <Text style={styles.photoHint}>{t('specForm.photoChange')}</Text>
        </View>
      </View>

      <Field
        label={t('specForm.name')}
        value={values.name}
        onChangeText={set.name}
        placeholder={t('specForm.namePlaceholder')}
        editable={!props.disabled}
      />

      <Field
        label={t('specForm.title')}
        value={values.title}
        onChangeText={set.title}
        placeholder={t('specForm.titlePlaceholder')}
        editable={!props.disabled}
      />

      <Field
        label={t('specForm.phone')}
        value={values.phone}
        onChangeText={set.phone}
        placeholder={t('specForm.phonePlaceholder')}
        keyboardType="phone-pad"
        editable={!props.disabled}
      />

      <View style={styles.servicesField}>
        <Text style={styles.fieldLabel}>{t('specForm.services')}</Text>
        <ServiceTagEditor
        values={values.serviceIds}
        services={props.services}
        disabled={props.disabled}
        onChange={set.serviceIds}
        />
      </View>

      <Field
        label={t('specForm.bio')}
        value={values.bio}
        onChangeText={set.bio}
        placeholder={t('specForm.bioPlaceholder')}
        multiline
        editable={!props.disabled}
      />

      <View style={styles.toggleRow}>
        <View style={styles.toggleLabelWrap}>
          <Text style={styles.toggleLabel}>{t('specForm.active')}</Text>
          {props.activeHint ? <Text style={styles.toggleHint}>{props.activeHint}</Text> : null}
        </View>
        <GoldSwitch value={values.isActive} onValueChange={set.isActive} disabled={props.disabled} />
      </View>

      {error !== null ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 12 },
  photoRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photoCopy: { flex: 1, gap: 2 },
  photoLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textSub,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  photoHint: { fontSize: 15, lineHeight: 22, color: P.textMuted },
  servicesField: { gap: 6 },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textSub,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 2,
  },
  toggleLabelWrap: { gap: 1, flexShrink: 1 },
  toggleLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textSub,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  toggleHint: {
    fontSize: 15,
    color: P.textMuted,
    textTransform: 'none',
    letterSpacing: 0,
    fontWeight: '400',
  },
  error: { fontSize: 15, color: P.danger, fontWeight: '600' },
});
