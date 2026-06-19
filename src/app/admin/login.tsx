import React, { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type KeyboardTypeOptions,
} from 'react-native';
import { useRouter } from 'expo-router';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { adminLogin } from '@/api/auth';
import { Button, noOutline, useHover } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';

export default function AdminLoginScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { signIn } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!email.trim()) {
      setError(t('login.errEmail'));
      return;
    }
    if (!password) {
      setError(t('login.errPassword'));
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const token = await adminLogin(email.trim(), password);
      await signIn(token);
      router.replace('/admin');
    } catch (e) {
      setError(e instanceof Error ? e.message : t('login.error'));
    } finally {
      setIsSubmitting(false);
    }
  }

  function submitOnEnter() {
    if (email.trim() && password && !isSubmitting) {
      void submit();
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.center}>
        <View style={styles.card}>
          <View style={styles.logo}>
            <MaterialCommunityIcons name="shield-account-outline" size={28} color={P.gold} />
          </View>

          <View style={styles.heading}>
            <Text style={styles.title}>{t('login.title')}</Text>
            <Text style={styles.subtitle}>{t('login.subtitle')}</Text>
          </View>

          <AuthField label={t('login.email')}>
            <AuthInput
              icon={<MaterialCommunityIcons name="email-outline" size={18} color={P.textMuted} />}
              value={email}
              onChangeText={setEmail}
              placeholder={t('login.emailPlaceholder')}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              onSubmitEditing={submitOnEnter}
            />
          </AuthField>

          <AuthField label={t('login.password')}>
            <AuthInput
              icon={<MaterialCommunityIcons name="lock-outline" size={18} color={P.textMuted} />}
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPassword}
              returnKeyType="go"
              onSubmitEditing={submitOnEnter}
              right={
                <Pressable
                  onPress={() => setShowPassword((v) => !v)}
                  hitSlop={8}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? t('login.hide') : t('login.show')}
                >
                  <MaterialCommunityIcons
                    name={showPassword ? 'eye-outline' : 'eye-off-outline'}
                    size={20}
                    color={P.textMuted}
                  />
                </Pressable>
              }
            />
          </AuthField>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <Button
            label={t('login.signIn')}
            variant="primary"
            rightGlyph="→"
            onPress={submit}
            disabled={isSubmitting}
            loading={isSubmitting}
            loadingLabel={t('login.signingIn')}
            style={styles.submit}
          />

          <View style={styles.divider} />

          <BackLink label={t('login.backToSite')} onPress={() => router.replace('/')} />
        </View>
      </View>
    </SafeAreaView>
  );
}

function AuthField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
    </View>
  );
}

function AuthInput({
  icon,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  returnKeyType,
  onSubmitEditing,
  right,
}: {
  icon: React.ReactNode;
  value: string;
  onChangeText: (v: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: KeyboardTypeOptions;
  autoCapitalize?: 'none' | 'sentences' | 'words' | 'characters';
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
  onSubmitEditing?: () => void;
  right?: React.ReactNode;
}) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={[styles.inputBox, focused && styles.inputBoxFocused]}>
      {icon}
      <TextInput
        style={[styles.input, noOutline]}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={P.textMuted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType ?? 'default'}
        autoCapitalize={autoCapitalize}
        returnKeyType={returnKeyType}
        onSubmitEditing={onSubmitEditing}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      />
      {right ? <View style={styles.inputRight}>{right}</View> : null}
    </View>
  );
}

function BackLink({ label, onPress }: { label: string; onPress: () => void }) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable {...hoverProps} onPress={onPress} style={styles.backLink}>
      <MaterialCommunityIcons
        name="arrow-left"
        size={18}
        color={hovered ? P.gold : P.textSub}
      />
      <Text style={[styles.backText, hovered && styles.backTextHover]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },
  center: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 48,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 22,
    padding: 32,
    gap: 16,
  },
  logo: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(126,82,38,0.20)',
    justifyContent: 'center',
    alignItems: 'center',
    alignSelf: 'center',
  },
  heading: { gap: 4, alignItems: 'center', marginBottom: 4 },
  title: { fontSize: 24, fontWeight: '800', color: P.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 15, color: P.textMuted, lineHeight: 20, textAlign: 'center' },

  field: { gap: 6 },
  fieldLabel: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textSub,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  inputBoxFocused: { backgroundColor: P.surface, borderColor: P.gold },
  input: { flex: 1, color: P.text, fontSize: 15 },
  inputRight: { paddingLeft: 8 },

  error: { fontSize: 15, color: P.danger, fontWeight: '600', alignSelf: 'stretch' },
  submit: { width: '100%', marginTop: 4 },
  divider: { height: 1, backgroundColor: P.border, alignSelf: 'stretch' },
  backLink: { flexDirection: 'row', alignItems: 'center', gap: 7, paddingVertical: 2, alignSelf: 'center' },
  backText: { fontSize: 15, color: P.textSub, fontWeight: '600' },
  backTextHover: { color: P.gold },
});
