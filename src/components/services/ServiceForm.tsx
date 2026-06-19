import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Field, GoldSwitch } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { ServiceForm as ServiceFormController } from './useServiceForm';

export function ServiceForm(props: {
  form: ServiceFormController;
  disabled?: boolean;
  activeHint?: string;
}) {
  const { t } = useI18n();
  const { values, set, error } = props.form;

  return (
    <View style={styles.root}>
      <Field
        label={t('form.name')}
        value={values.name}
        onChangeText={set.name}
        placeholder={t('form.namePlaceholder')}
        editable={!props.disabled}
      />

      <Field
        label={t('form.description')}
        value={values.description}
        onChangeText={set.description}
        placeholder={t('form.descriptionPlaceholder')}
        multiline
        editable={!props.disabled}
      />

      <View style={styles.row}>
        <Field
          label={t('form.duration')}
          value={values.duration}
          onChangeText={set.duration}
          placeholder="60"
          keyboardType="numeric"
          editable={!props.disabled}
          style={styles.half}
        />
        <View style={styles.gap} />
        <Field
          label={t('form.price')}
          value={values.price}
          onChangeText={set.price}
          placeholder="0.00"
          keyboardType="decimal-pad"
          editable={!props.disabled}
          style={styles.half}
        />
      </View>

      <View style={styles.toggleRow}>
        <View style={styles.toggleLabelWrap}>
          <Text style={styles.toggleLabel}>{t('form.active')}</Text>
          {props.activeHint ? (
            <Text style={styles.toggleHint}>{props.activeHint}</Text>
          ) : null}
        </View>
        <GoldSwitch
          value={values.isActive}
          onValueChange={set.isActive}
          disabled={props.disabled}
        />
      </View>

      {error !== null ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    gap: 12,
  },
  row: {
    flexDirection: 'row',
  },
  half: {
    flex: 1,
  },
  gap: {
    width: 12,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 2,
  },
  toggleLabelWrap: {
    gap: 1,
    flexShrink: 1,
  },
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
  error: {
    fontSize: 15,
    color: P.danger,
    fontWeight: '600',
  },
});
