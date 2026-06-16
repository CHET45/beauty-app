import { useState } from 'react';
import {
  Button,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { saveAdminToken } from '../../lib/auth';

type LoginResponse = {
  message: string;
  token: string;
  user: {
    id: number;
    name: string;
    email: string;
    is_admin: boolean;
  };
};

const API_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost/api';

export default function AdminLoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  async function login() {
    if (!email.trim()) {
      setErrorMessage('Введите email.');
      return;
    }

    if (!password.trim()) {
      setErrorMessage('Введите пароль.');
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      const response = await fetch(`${API_URL}/admin/login`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const json = await response.json();

      if (!response.ok) {
        throw new Error(
          json.message ?? `Ошибка логина. HTTP status: ${response.status}`
        );
      }

      const typedJson = json as LoginResponse;

      await saveAdminToken(typedJson.token);

      router.replace('/admin/appointments' as any);
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : 'Неизвестная ошибка'
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.card}>
        <Text style={styles.title}>Админ логин</Text>

        {errorMessage && <Text style={styles.errorText}>{errorMessage}</Text>}

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          keyboardType="email-address"
          placeholder="admin@example.com"
        />

        <Text style={styles.label}>Пароль</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          secureTextEntry
          placeholder="password"
        />

        <Button
          title={isSubmitting ? 'Входим...' : 'Войти'}
          onPress={login}
          disabled={isSubmitting}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    padding: 24,
    backgroundColor: '#f3f4f6',
    justifyContent: 'center',
  },
  card: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
  },
  label: {
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    padding: 10,
    backgroundColor: 'white',
  },
  errorText: {
    color: '#b91c1c',
    fontWeight: '600',
  },
});
