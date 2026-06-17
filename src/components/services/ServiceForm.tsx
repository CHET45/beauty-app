import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Field, GoldSwitch } from '@/components/ui';
import { P } from '@/theme';
import type { ServiceForm as ServiceFormController } from './useServiceForm';

export function ServiceForm(props: {
  form: ServiceFormController;
  disabled?: boolean;
  activeHint?: string;
}) {
  const { values, set, error } = props.form;

  return (
    <View style={styles.root}>
      <Field
        label="Name"
        value={values.name}
        onChangeText={set.name}
        placeholder="Example: Women's haircut"
        editable={!props.disabled}
      />

      <Field
        label="Description"
        value={values.description}
        onChangeText={set.description}
        placeholder="Short service description (optional)"
        multiline
        editable={!props.disabled}
      />

      <View style={styles.row}>
        <Field
          label="Duration (min)"
          value={values.duration}
          onChangeText={set.duration}
          placeholder="60"
          keyboardType="numeric"
          editable={!props.disabled}
          style={styles.half}
        />
        <View style={styles.gap} />
        <Field
          label="Price (EUR)"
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
          <Text style={styles.toggleLabel}>Active</Text>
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
    gap: 12,
    paddingVertical: 2,
  },
  toggleLabelWrap: {
    gap: 1,
  },
  toggleLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  toggleHint: {
    fontSize: 12,
    color: P.textMuted,
    textTransform: 'none',
    letterSpacing: 0,
  },
  error: {
    fontSize: 13,
    color: P.danger,
  },
});
