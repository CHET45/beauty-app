import { DarkTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AdminAuthProvider } from '@/lib/auth-context';
import { P } from '@/theme';

const navTheme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    background: P.bg,
    card: P.bg,
    primary: P.gold,
    text: P.text,
    border: P.border,
  },
};

export default function RootLayout() {
  return (
    <AdminAuthProvider>
      <ThemeProvider value={navTheme}>
        <StatusBar style="light" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: P.bg },
          }}
        />
      </ThemeProvider>
    </AdminAuthProvider>
  );
}
