import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { SpecialistAvatar } from '@/components/SpecialistAvatar';
import { useHover } from '@/components/ui';
import { P } from '@/theme';

export type SelectOption = {
  label: string;
  value: string;
  avatar?: { name: string; photoUrl?: string | null };
};

export function SelectField({
  label,
  value,
  options,
  placeholder = 'All',
  onChange,
  style,
  editorial = false,
}: {
  label: string;
  value: string;
  options: SelectOption[];
  placeholder?: string;
  onChange: (value: string) => void;
  style?: object;
  editorial?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={style}>
      <Text style={[styles.label, editorial && styles.labelEditorial]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${selected?.label ?? placeholder}`}
        accessibilityState={{ expanded: open }}
        style={[styles.trigger, editorial && styles.triggerEditorial]}
        onPress={() => setOpen(true)}
      >
        {selected?.avatar ? (
          <SpecialistAvatar
            name={selected.avatar.name}
            photoUrl={selected.avatar.photoUrl}
            size={28}
          />
        ) : null}
        <Text
          style={[styles.triggerText, editorial && styles.triggerTextEditorial, !selected && styles.placeholder]}
          numberOfLines={1}
        >
          {selected?.label ?? placeholder}
        </Text>
        <MaterialCommunityIcons name="chevron-down" size={18} color={P.textMuted} />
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
      {option.avatar ? (
        <SpecialistAvatar
          name={option.avatar.name}
          photoUrl={option.avatar.photoUrl}
          size={34}
        />
      ) : null}
      <Text style={[styles.rowText, active && styles.rowTextActive]} numberOfLines={1}>
        {option.label}
      </Text>
      {active ? <Text style={styles.check}>✓</Text> : null}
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
  triggerText: { flex: 1, color: P.text, fontSize: 15 },
  placeholder: { color: P.textMuted },
  labelEditorial: {
    fontFamily: 'Georgia',
    fontSize: 14,
    letterSpacing: 0.45,
    textTransform: 'none',
  },
  triggerEditorial: { minHeight: 54, borderRadius: 8, paddingVertical: 14 },
  triggerTextEditorial: { fontFamily: 'Georgia', fontSize: 15 },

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
