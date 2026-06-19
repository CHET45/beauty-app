import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { AdminAuthProvider } from '@/lib/auth-context';
import { I18nProvider } from '@/lib/i18n';
import { setupFonts } from '@/lib/fonts';
import { P } from '@/theme';

setupFonts();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: P.bg,
    card: P.bg,
    primary: P.gold,
    text: P.text,
    border: P.border,
  },
};

export default function RootLayout() {
  return (
    <I18nProvider>
      <AdminAuthProvider>
        <ThemeProvider value={navTheme}>
          <StatusBar style="dark" />
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: P.bg },
            }}
          />
        </ThemeProvider>
      </AdminAuthProvider>
    </I18nProvider>
  );
}
