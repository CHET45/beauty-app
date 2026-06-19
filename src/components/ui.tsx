import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from 'react-native';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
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

// Uses native mouseenter/mouseleave: RNW Pressable hover flickers when a child
// Pressable is hovered, whereas mouseleave ignores moves onto descendants.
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

// Clock icon for durations and booking times across the app — the vector
// equivalent of the design system's Material Symbols `schedule` glyph.
export function ClockIcon({ size = 16, color = P.textMuted }: { size?: number; color?: string }) {
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center', overflow: 'visible' }}>
      <MaterialCommunityIcons
        name="clock-outline"
        size={size}
        color={color}
        style={{ lineHeight: size + 2 }}
      />
    </View>
  );
}

// People icon for the specialists/team section of the admin nav.
export function UsersIcon({ size = 18, color = P.textMuted }: { size?: number; color?: string }) {
  return <MaterialIcons name="groups" size={size} color={color} />;
}

export function GoldSwitch(props: {
  value: boolean;
  onValueChange: (v: boolean) => void;
  disabled?: boolean;
}) {
  const ref = useRef<View>(null);

  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = ref.current as unknown as HTMLElement | null;
    if (!node) return;

    const preventSystemGesture = (event: Event) => event.preventDefault();
    node.addEventListener('contextmenu', preventSystemGesture);
    node.addEventListener('selectstart', preventSystemGesture);
    node.addEventListener('dblclick', preventSystemGesture);
    return () => {
      node.removeEventListener('contextmenu', preventSystemGesture);
      node.removeEventListener('selectstart', preventSystemGesture);
      node.removeEventListener('dblclick', preventSystemGesture);
    };
  }, []);

  return (
    <Pressable
      ref={ref}
      accessibilityRole="switch"
      accessibilityState={{ checked: props.value, disabled: props.disabled }}
      aria-checked={props.value}
      onPress={() => props.onValueChange(!props.value)}
      disabled={props.disabled}
      style={[
        switchStyles.track,
        props.value ? switchStyles.trackActive : switchStyles.trackInactive,
        props.disabled && switchStyles.disabled,
      ]}
    >
      <View style={[switchStyles.thumb, props.value && switchStyles.thumbActive]} />
    </Pressable>
  );
}

const switchStyles = StyleSheet.create({
  track: {
    width: 44,
    height: 24,
    borderRadius: 12,
    padding: 2,
    userSelect: 'none',
  },
  trackActive: { backgroundColor: P.gold },
  trackInactive: { backgroundColor: '#EBE1D6' },
  thumb: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.borderHover,
  },
  thumbActive: { marginLeft: 20, borderColor: P.surface },
  disabled: { opacity: 0.55 },
});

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
  editorial?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={props.style}>
      <Text style={[fieldStyles.label, props.editorial && fieldStyles.labelEditorial]}>{props.label}</Text>
      <TextInput
        style={[
          fieldStyles.input,
          props.editorial && fieldStyles.inputEditorial,
          props.multiline && fieldStyles.multiline,
          focused && fieldStyles.inputFocused,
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
        onSubmitEditing={props.onSubmitEditing}
        returnKeyType={props.returnKeyType}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
    </View>
  );
}

const fieldStyles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textSub,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  input: {
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: P.text,
    fontSize: 15,
  },
  labelEditorial: {
    fontFamily: 'Georgia',
    fontSize: 14,
    letterSpacing: 0.45,
    textTransform: 'none',
  },
  inputEditorial: {
    minHeight: 54,
    borderRadius: 8,
    fontFamily: 'Georgia',
    fontSize: 15,
    paddingVertical: 14,
  },
  // "Light up" on focus: white surface + bronze border (DESIGN.md input rules).
  inputFocused: {
    backgroundColor: P.surface,
    borderColor: P.gold,
  },
  multiline: {
    minHeight: 88,
    textAlignVertical: 'top',
  },
});

type ButtonVariant = 'primary' | 'ghost' | 'goldGhost' | 'danger' | 'dangerSolid';

const variantBox: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: P.gold, borderColor: P.gold },
  ghost: { backgroundColor: P.surface, borderColor: P.border },
  goldGhost: { backgroundColor: P.goldBg, borderColor: 'rgba(126,82,38,0.30)' },
  danger: { backgroundColor: P.surface, borderColor: P.dangerBorder },
  dangerSolid: { backgroundColor: P.danger, borderColor: P.danger },
};

const variantBoxHover: Record<ButtonVariant, ViewStyle> = {
  primary: { backgroundColor: P.goldLight, borderColor: P.goldLight },
  ghost: { backgroundColor: P.surfaceHover, borderColor: P.borderHover },
  goldGhost: { backgroundColor: 'rgba(126,82,38,0.16)', borderColor: P.gold },
  danger: { backgroundColor: P.dangerBg, borderColor: P.danger },
  dangerSolid: { backgroundColor: P.dangerLight, borderColor: P.dangerLight },
};

const variantText: Record<ButtonVariant, TextStyle> = {
  primary: { color: P.onPrimary },
  ghost: { color: P.textSub },
  goldGhost: { color: P.gold },
  danger: { color: P.danger },
  dangerSolid: { color: P.onPrimary },
};

export function Button(props: {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  loadingLabel?: string;
  leftGlyph?: string;
  rightGlyph?: string;
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  glyphStyle?: StyleProp<TextStyle>;
}) {
  const { hovered, hoverProps } = useHover();
  const variant = props.variant ?? 'ghost';

  return (
    <Pressable
      {...hoverProps}
      accessibilityRole="button"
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
        <Text style={[buttonStyles.glyph, variantText[variant], props.glyphStyle]}>{props.leftGlyph}</Text>
      ) : null}
      <Text
        style={[
          buttonStyles.label,
          props.compact && buttonStyles.labelCompact,
          variantText[variant],
          props.labelStyle,
        ]}
      >
        {props.loading ? props.loadingLabel ?? props.label : props.label}
      </Text>
      {props.rightGlyph && !props.loading ? (
        <Text style={[buttonStyles.glyph, variantText[variant], props.glyphStyle]}>{props.rightGlyph}</Text>
      ) : null}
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
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  compact: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  dim: {
    opacity: 0.45,
  },
  glyph: {
    fontSize: 18,
    fontWeight: '400',
    lineHeight: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  labelCompact: {
    fontSize: 15,
  },
});
