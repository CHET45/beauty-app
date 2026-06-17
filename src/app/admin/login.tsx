import { useState } from 'react';
import { SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { adminLogin } from '@/api/auth';
import { Button, Field } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { P } from '@/theme';

export default function AdminLoginScreen() {
  const router = useRouter();
  const { signIn } = useAdminAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    if (!email.trim()) {
      setError('Enter your email.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const { token } = await adminLogin(email.trim(), password);
      await signIn(token);
      router.replace('/admin');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to sign in.');
    } finally {
      setIsSubmitting(false);
    }
  }

  // Submit on Enter, but only when both fields are filled.
  function submitOnEnter() {
    if (email.trim() && password && !isSubmitting) {
      void submit();
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <View style={styles.logo}>
          <Text style={styles.logoText}>✦</Text>
        </View>

        <View style={styles.heading}>
          <Text style={styles.title}>Admin dashboard</Text>
          <Text style={styles.subtitle}>Sign in to manage services and bookings</Text>
        </View>

        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          placeholder="admin@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          returnKeyType="next"
          onSubmitEditing={submitOnEnter}
        />
        <Field
          label="Password"
          value={password}
          onChangeText={setPassword}
          placeholder="••••••••"
          secureTextEntry
          returnKeyType="go"
          onSubmitEditing={submitOnEnter}
        />

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Button
          label="Sign in"
          variant="primary"
          onPress={submit}
          disabled={isSubmitting}
          loading={isSubmitting}
          loadingLabel="Signing in..."
          style={styles.submit}
        />

        <Button label="Back to salon site" variant="ghost" onPress={() => router.replace('/')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: P.bg,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 20,
    padding: 28,
    gap: 16,
  },
  logo: {
    width: 52,
    height: 52,
    borderRadius: 14,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(201,169,110,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: { fontSize: 22, color: P.gold },
  heading: { gap: 4 },
  title: { fontSize: 22, fontWeight: '800', color: P.text, letterSpacing: -0.4 },
  subtitle: { fontSize: 14, color: P.textMuted, lineHeight: 20 },
  error: { fontSize: 13, color: P.danger, fontWeight: '500' },
  submit: { marginTop: 4 },
});
