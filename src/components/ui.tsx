import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { P } from '@/theme';

// RN's TextStyle has no `outlineStyle`; cast once here to drop the web focus ring.
export const noOutline = (Platform.OS === 'web'
  ? { outlineStyle: 'none' }
  : null) as unknown as TextStyle | null;

export function useHover() {
  const [hovered, setHovered] = useState(false);
  const hoverProps = useMemo(
    () =>
      ({
        onHoverIn: () => setHovered(true),
        onHoverOut: () => setHovered(false),
      }) as Record<string, unknown>,
    [],
  );
  return { hovered, hoverProps };
}

// Native `mouseenter`/`mouseleave` instead of RNW Pressable hover: the latter forces
// `contain: true`, which force-ends a parent's hover when a child Pressable is hovered
// (flicker). `mouseleave` ignores moves onto descendants, so the card's actions stay reachable.
export function useElementHover() {
  const ref = useRef<View>(null);
  const [hovered, setHovered] = useState(Platform.OS !== 'web');

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = ref.current as unknown as HTMLElement | null;
    if (!node) return;

    const enter = () => setHovered(true);
    const leave = () => setHovered(false);
    node.addEventListener('mouseenter', enter);
    node.addEventListener('mouseleave', leave);
    return () => {
      node.removeEventListener('mouseenter', enter);
      node.removeEventListener('mouseleave', leave);
    };
  }, []);

  return { ref, hovered };
}

export function GoldSwitch(props: {
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <Switch
      value={props.value}
      onValueChange={props.onValueChange}
      disabled={props.disabled}
      trackColor={{ false: P.inactiveGray, true: P.goldDim }}
      thumbColor={props.value ? P.gold : P.textMuted}
    />
  );
}

export function Field(props: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  secureTextEntry?: boolean;
  multiline?: boolean;
  editable?: boolean;
  onSubmitEditing?: () => void;
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  style?: StyleProp<ViewStyle>;
}) {
  return (
    <View style={props.style}>
      <Text style={fieldStyles.label}>{props.label}</Text>
      <TextInput
        style={[fieldStyles.input, props.multiline && fieldStyles.multiline, noOutline]}
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor={P.textMuted}
        keyboardType={props.keyboardType ?? 'default'}
        autoCapitalize={props.autoCapitalize}
        secureTextEntry={props.secureTextEntry}
        multiline={props.multiline}
        editable={props.editable ?? true}
        onSubmitEditing={props.onSubmitEditing}
        returnKeyType={props.returnKeyType}
      />
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  input: {
    backgroundColor: P.bg,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    color: P.text,
    fontSize: 15,
  },
  multiline: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
});

type ButtonVariant = 'primary' | 'ghost' | 'goldGhost' | 'danger' | 'dangerSolid';

const variantBox: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: P.gold, borderColor: P.gold },
  ghost: { backgroundColor: 'transparent', borderColor: P.border },
  goldGhost: { backgroundColor: P.goldBg, borderColor: 'rgba(201,169,110,0.35)' },
  danger: { backgroundColor: 'transparent', borderColor: P.dangerBorder },
  dangerSolid: { backgroundColor: P.danger, borderColor: P.danger },
};

const variantBoxHover: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: P.goldLight, borderColor: P.goldLight },
  ghost: { backgroundColor: P.surfaceHover, borderColor: P.borderHover },
  goldGhost: { backgroundColor: 'rgba(201,169,110,0.16)', borderColor: P.gold },
  danger: { backgroundColor: P.dangerBg, borderColor: P.danger },
  dangerSolid: { backgroundColor: P.dangerLight, borderColor: P.dangerLight },
};

const variantText: Record<ButtonVariant, TextStyle> = {
  primary: { color: P.bg },
  ghost: { color: P.textSub },
  goldGhost: { color: P.gold },
  danger: { color: P.danger },
  dangerSolid: { color: '#fff' },
};

export function Button(props: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  leftGlyph?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const { hovered, hoverProps } = useHover();
  const variant = props.variant ?? 'ghost';

  return (
    <Pressable
      {...hoverProps}
      onPress={props.onPress}
      disabled={props.disabled || props.loading}
      style={[
        buttonStyles.base,
        props.compact && buttonStyles.compact,
        variantBox[variant],
        hovered && !props.disabled && variantBoxHover[variant],
        props.disabled && buttonStyles.dim,
        props.style,
      ]}
    >
      {props.leftGlyph ? (
        <Text style={[buttonStyles.glyph, variantText[variant]]}>{props.leftGlyph}</Text>
      ) : null}
      <Text style={[buttonStyles.label, props.compact && buttonStyles.labelCompact, variantText[variant]]}>
        {props.loading ? props.loadingLabel ?? props.label : props.label}
      </Text>
    </Pressable>
  );
}

const buttonStyles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 12,
    borderWidth: 1,
  },
  compact: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  dim: {
    opacity: 0.5,
  },
  glyph: {
    fontSize: 18,
    fontWeight: '300',
    lineHeight: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 13,
  },
});
