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
import { F, P } from '@/theme';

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
      thumbColor={props.value ? P.gold : P.surface}
      // @ts-expect-error web-only sizing prop
      activeThumbColor={P.gold}
    />
  );
}

// Shared label used by Field and the custom select/phone/date triggers.
export const controlLabelStyle: TextStyle = {
  fontSize: 11.5,
  fontFamily: F.semibold,
  color: P.textMuted,
  letterSpacing: 0.8,
  textTransform: 'uppercase',
  marginBottom: 6,
};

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
  const [focused, setFocused] = useState(false);

  return (
    <View style={props.style}>
      <Text style={fieldStyles.label}>{props.label}</Text>
      <TextInput
        style={[
          fieldStyles.input,
          props.multiline && fieldStyles.multiline,
          focused && fieldStyles.inputFocused,
          props.editable === false && fieldStyles.inputDisabled,
          noOutline,
        ]}
        value={props.value}
        onChangeText={props.onChangeText}
        placeholder={props.placeholder}
        placeholderTextColor={P.textMuted}
        keyboardType={props.keyboardType ?? 'default'}
        autoCapitalize={props.autoCapitalize}
        secureTextEntry={props.secureTextEntry}
        multiline={props.multiline}
        editable={props.editable ?? true}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onSubmitEditing={props.onSubmitEditing}
        returnKeyType={props.returnKeyType}
      />
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  label: controlLabelStyle,
  input: {
    backgroundColor: P.surfaceSunken,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: P.text,
    fontSize: 15,
    fontFamily: F.body,
  },
  inputFocused: {
    borderColor: P.gold,
    backgroundColor: P.surface,
  },
  inputDisabled: {
    opacity: 0.55,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
});

type ButtonVariant = 'primary' | 'ghost' | 'goldGhost' | 'danger' | 'dangerSolid';

const variantBox: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: P.gold, borderColor: P.gold },
  ghost: { backgroundColor: P.surface, borderColor: P.border },
  goldGhost: { backgroundColor: P.goldBg, borderColor: 'rgba(154,106,60,0.32)' },
  danger: { backgroundColor: 'transparent', borderColor: P.dangerBorder },
  dangerSolid: { backgroundColor: P.danger, borderColor: P.danger },
};

const variantBoxHover: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: P.goldLight, borderColor: P.goldLight },
  ghost: { backgroundColor: P.surfaceHover, borderColor: P.borderHover },
  goldGhost: { backgroundColor: 'rgba(154,106,60,0.18)', borderColor: P.gold },
  danger: { backgroundColor: P.dangerBg, borderColor: P.danger },
  dangerSolid: { backgroundColor: P.dangerLight, borderColor: P.dangerLight },
};

const variantText: Record<ButtonVariant, TextStyle> = {
  primary: { color: P.onGold },
  ghost: { color: P.textSub },
  goldGhost: { color: P.gold },
  danger: { color: P.danger },
  dangerSolid: { color: P.onGold },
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
    paddingHorizontal: 20,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  compact: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 9,
  },
  dim: {
    opacity: 0.45,
  },
  glyph: {
    fontSize: 18,
    fontFamily: F.medium,
    lineHeight: 20,
  },
  label: {
    fontSize: 14.5,
    fontFamily: F.semibold,
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 13,
  },
});
