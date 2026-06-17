import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { controlLabelStyle, useHover } from '@/components/ui';
import { F, P } from '@/theme';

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
  label: controlLabelStyle,
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    backgroundColor: P.surfaceSunken,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  triggerText: { flex: 1, color: P.text, fontSize: 15, fontFamily: F.body },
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
    borderRadius: 22,
    borderWidth: 1,
    borderColor: P.border,
    padding: 20,
    width: '100%',
    maxWidth: 380,
    maxHeight: '80%',
    gap: 12,
    shadowColor: '#3A2A14',
    shadowOpacity: 0.18,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 18 },
    elevation: 16,
  },
  dialogTitle: { fontSize: 20, color: P.text, fontFamily: F.display, letterSpacing: 0.2 },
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
  rowItemActive: { backgroundColor: P.goldBg },
  rowText: { flex: 1, fontSize: 15, color: P.textSub, fontFamily: F.body },
  rowTextActive: { color: P.gold, fontFamily: F.semibold },
  check: { color: P.gold, fontSize: 15, fontFamily: F.bold },
});
