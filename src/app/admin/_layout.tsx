import { Redirect, Stack, useSegments } from 'expo-router';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAdminAuth } from '@/lib/auth-context';
import { P } from '@/theme';

export default function AdminLayout() {
  const { token, isLoading } = useAdminAuth();
  const segments = useSegments();
  const onLogin = segments[segments.length - 1] === 'login';

  if (isLoading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={P.gold} />
      </View>
    );
  }

  if (!token && !onLogin) {
    return <Redirect href="/admin/login" />;
  }

  if (token && onLogin) {
    return <Redirect href="/admin" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: P.bg },
      }}
    />
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    backgroundColor: P.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
