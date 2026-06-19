import { Pressable, StyleSheet, Text } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useHover } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';

export function SpecialistAssignmentButton({
  assigned,
  open = false,
  disabled = false,
  onPress,
}: {
  assigned: boolean;
  open?: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { t } = useI18n();
  const { hovered, hoverProps } = useHover();
  const label = assigned
    ? t('appointments.changeSpecialist')
    : t('appointments.assignSpecialist');

  return (
    <Pressable
      {...hoverProps}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ expanded: open, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        (hovered || open) && styles.buttonActive,
        disabled && styles.buttonDisabled,
      ]}
    >
      <MaterialCommunityIcons
        name={assigned ? 'account-switch-outline' : 'account-plus-outline'}
        size={17}
        color={P.gold}
      />
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 2,
    paddingHorizontal: 5,
    borderRadius: 7,
  },
  buttonActive: { backgroundColor: P.goldBg },
  buttonDisabled: { opacity: 0.5 },
  label: { fontSize: 15, lineHeight: 22, fontWeight: '700', color: P.gold },
});
