import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useHover } from '@/components/ui';
import { P } from '@/theme';

export type MultiSelectOption = { label: string; value: string };

export function MultiSelectField({
  label,
  values,
  options,
  placeholder = 'Select',
  disabled,
  compact,
  hideLabel,
  onChange,
  style,
}: {
  label: string;
  values: string[];
  options: MultiSelectOption[];
  placeholder?: string;
  disabled?: boolean;
  compact?: boolean;
  hideLabel?: boolean;
  onChange: (values: string[]) => void;
  style?: object;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.filter((o) => values.includes(o.value));
  const summary = selected.length > 0 ? selected.map((o) => o.label).join(', ') : placeholder;

  function toggle(value: string) {
    onChange(values.includes(value) ? values.filter((v) => v !== value) : [...values, value]);
  }

  return (
    <View style={style}>
      {!hideLabel ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        style={[styles.trigger, compact && styles.triggerCompact, disabled && styles.triggerDisabled]}
        onPress={() => !disabled && setOpen(true)}
      >
        <Text style={[styles.triggerText, selected.length === 0 && styles.placeholder]} numberOfLines={1}>
          {summary}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={styles.dialog} onPress={() => {}}>
            <Text style={styles.dialogTitle}>{label}</Text>
            <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
              {options.map((o) => (
                <OptionRow
                  key={o.value}
                  option={o}
                  checked={values.includes(o.value)}
                  onPress={() => toggle(o.value)}
                />
              ))}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function OptionRow({
  option,
  checked,
  onPress,
}: {
  option: MultiSelectOption;
  checked: boolean;
  onPress: () => void;
}) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable
      {...hoverProps}
      onPress={onPress}
      style={[styles.rowItem, (checked || hovered) && styles.rowItemActive]}
    >
      <View style={[styles.checkbox, checked && styles.checkboxOn]}>
        {checked ? <Text style={styles.checkboxMark}>✓</Text> : null}
      </View>
      <Text style={[styles.rowText, checked && styles.rowTextActive]} numberOfLines={1}>
        {option.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textSub,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  triggerDisabled: { opacity: 0.5 },
  triggerCompact: { minHeight: 36, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 7 },
  triggerText: { flex: 1, color: P.text, fontSize: 15 },
  placeholder: { color: P.textMuted },
  chevron: { color: P.textMuted, fontSize: 14 },

  overlay: {
    flex: 1,
    backgroundColor: P.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dialog: {
    backgroundColor: P.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: P.border,
    padding: 20,
    width: '100%',
    maxWidth: 380,
    maxHeight: '80%',
    gap: 12,
  },
  dialogTitle: { fontSize: 18, fontWeight: '700', color: P.text, letterSpacing: -0.2 },
  list: { maxHeight: 360 },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
  },
  rowItemActive: { backgroundColor: P.surfaceHover },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxOn: { backgroundColor: P.gold, borderColor: P.gold },
  checkboxMark: { color: P.onPrimary, fontSize: 15, fontWeight: '800' },
  rowText: { flex: 1, fontSize: 15, color: P.textSub },
  rowTextActive: { color: P.gold, fontWeight: '600' },
});
