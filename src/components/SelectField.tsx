import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useHover } from '@/components/ui';
import { P } from '@/theme';

export type SelectOption = { label: string; value: string };

export function SelectField({
  label,
  value,
  options,
  placeholder = 'All',
  onChange,
  style,
}: {
  label: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  onChange: (value: string) => void;
  style?: object;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={style}>
      <Text style={styles.label}>{label}</Text>
      <Pressable style={styles.trigger} onPress={() => setOpen(true)}>
        <Text style={[styles.triggerText, !selected && styles.placeholder]} numberOfLines={1}>
          {selected?.label ?? placeholder}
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
                  active={o.value === value}
                  onPress={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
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
  active,
  onPress,
}: {
  option: SelectOption;
  active: boolean;
  onPress: () => void;
}) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable
      {...hoverProps}
      onPress={onPress}
      style={[styles.rowItem, (active || hovered) && styles.rowItemActive]}
    >
      <Text style={[styles.rowText, active && styles.rowTextActive]} numberOfLines={1}>
        {option.label}
      </Text>
      {active ? <Text style={styles.check}>✓</Text> : null}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: P.bg,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
  },
  triggerText: { flex: 1, color: P.text, fontSize: 15 },
  placeholder: { color: P.textMuted },
  chevron: { color: P.textMuted, fontSize: 11 },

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
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
  },
  rowItemActive: { backgroundColor: P.surfaceHover },
  rowText: { flex: 1, fontSize: 15, color: P.textSub },
  rowTextActive: { color: P.gold, fontWeight: '600' },
  check: { color: P.gold, fontSize: 15, fontWeight: '700' },
});
