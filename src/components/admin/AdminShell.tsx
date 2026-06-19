import React, { type ReactNode } from 'react';
import {
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter, type Href } from 'expo-router';
import { MaterialCommunityIcons, MaterialIcons } from '@expo/vector-icons';
import { Button, useHover } from '@/components/ui';
import { useAdminAuth } from '@/lib/auth-context';
import { useI18n, type TKey } from '@/lib/i18n';
import { P } from '@/theme';

export type AdminSection = 'dashboard' | 'bookings' | 'services' | 'specialists';

const WIDE = 900;

type NavItem = {
  key: AdminSection;
  labelKey: TKey;
  glyph?: string;
  icon?: (color: string, size: number) => ReactNode;
  route: Href;
};

// Outlined Material glyphs matching the design mockup.
const NAV: NavItem[] = [
  {
    key: 'dashboard',
    labelKey: 'admin.navDashboard',
    icon: (color, size) => (
      <MaterialCommunityIcons name="view-dashboard-outline" size={size} color={color} />
    ),
    route: '/admin',
  },
  {
    key: 'bookings',
    labelKey: 'admin.navBookings',
    icon: (color, size) => (
      <MaterialCommunityIcons name="calendar-blank-outline" size={size} color={color} />
    ),
    route: '/admin/appointments',
  },
  {
    key: 'services',
    labelKey: 'admin.navServices',
    icon: (color, size) => <MaterialIcons name="content-cut" size={size} color={color} />,
    route: '/admin/services',
  },
  {
    key: 'specialists',
    labelKey: 'admin.navSpecialists',
    icon: (color, size) => (
      <MaterialCommunityIcons name="account-group-outline" size={size} color={color} />
    ),
    route: '/admin/specialists',
  },
];

function initials(name?: string): string {
  if (!name) return 'A';
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
}

export function AdminShell({
  active,
  children,
  mainBackgroundColor,
}: {
  active: AdminSection;
  children: ReactNode;
  mainBackgroundColor?: string;
}) {
  const { width } = useWindowDimensions();
  const wide = width >= WIDE;
  const router = useRouter();
  const { t } = useI18n();
  const { user, signOut } = useAdminAuth();

  if (wide) {
    return (
      <SafeAreaView style={styles.screen}>
        <View style={styles.row}>
          <View style={styles.sidebar}>
            <View style={styles.brandBlock}>
              <View style={styles.brandMark}>
                <Text style={styles.brandMarkText}>✦</Text>
              </View>
              <View style={styles.brandTitles}>
                <Text style={styles.brandName}>{t('admin.panel')}</Text>
                <Text style={styles.brandSub}>{t('admin.panelSub')}</Text>
              </View>
            </View>

            <View style={styles.nav}>
              {NAV.map((item) => (
                <NavRow
                  key={item.key}
                  glyph={item.glyph}
                  icon={item.icon}
                  label={t(item.labelKey)}
                  active={item.key === active}
                  onPress={() => router.replace(item.route)}
                />
              ))}
            </View>

            <View style={styles.sidebarFooter}>
              <View style={styles.profile}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initials(user?.name)}</Text>
                </View>
                <View style={styles.profileTitles}>
                  <Text style={styles.profileName} numberOfLines={1}>{user?.name ?? '—'}</Text>
                  <Text style={styles.profileRole} numberOfLines={1}>{t('admin.role')}</Text>
                </View>
              </View>
              <Button label={t('admin.signOut')} variant="ghost" onPress={signOut} style={styles.signOut} />
            </View>
          </View>

          <View style={[styles.main, mainBackgroundColor ? { backgroundColor: mainBackgroundColor } : null]}>
            {children}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.topbar}>
        <View style={styles.brandRowNarrow}>
          <View style={styles.brandMarkSmall}>
            <Text style={styles.brandMarkText}>✦</Text>
          </View>
          <Text style={styles.brandNameNarrow}>{t('admin.panel')}</Text>
        </View>
        <Button label={t('admin.signOut')} variant="ghost" compact onPress={signOut} />
      </View>

      <View style={styles.tabRow}>
        {NAV.map((item) => (
          <Tab
            key={item.key}
            glyph={item.glyph}
            icon={item.icon}
            label={t(item.labelKey)}
            active={item.key === active}
            onPress={() => router.replace(item.route)}
          />
        ))}
      </View>

      <View
        style={[
          styles.mainNarrow,
          mainBackgroundColor ? { backgroundColor: mainBackgroundColor } : null,
        ]}
      >
        {children}
      </View>
    </SafeAreaView>
  );
}

export function AdminPageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  const { width } = useWindowDimensions();
  const compact = width < 720;

  return (
    <View style={[styles.pageHeader, compact && styles.pageHeaderCompact]}>
      <View style={styles.pageTitles}>
        <Text style={styles.pageTitle} numberOfLines={1}>{title}</Text>
        {subtitle ? <Text style={styles.pageSubtitle}>{subtitle}</Text> : null}
      </View>
      {action ? <View style={[styles.pageAction, compact && styles.pageActionCompact]}>{action}</View> : null}
    </View>
  );
}

export function AdminPageActionButton({
  label,
  onPress,
}: {
  label: string;
  onPress: () => void;
}) {
  const { width } = useWindowDimensions();
  return (
    <Button
      label={label}
      variant="primary"
      leftGlyph="+"
      onPress={onPress}
      style={[styles.pageActionButton, width < 720 && styles.pageActionButtonCompact]}
      labelStyle={styles.pageActionButtonLabel}
      glyphStyle={styles.pageActionButtonGlyph}
    />
  );
}

// Centers admin content at a comfortable reading width inside the main area.
export function AdminContent({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  return <View style={[styles.content, width < 720 && styles.contentCompact]}>{children}</View>;
}

function NavRow({
  glyph,
  icon,
  label,
  active,
  onPress,
}: {
  glyph?: string;
  icon?: (color: string, size: number) => ReactNode;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable
      {...hoverProps}
      onPress={onPress}
      style={[styles.navRow, active ? styles.navRowActive : hovered && styles.navRowHover]}
    >
      {icon ? (
        <View style={styles.navIconSlot}>{icon(active ? P.onPrimary : P.textMuted, 24)}</View>
      ) : (
        <Text style={[styles.navGlyph, active && styles.navTextActive]}>{glyph}</Text>
      )}
      <Text style={[styles.navLabel, active && styles.navTextActive]}>{label}</Text>
    </Pressable>
  );
}

function Tab({
  glyph,
  icon,
  label,
  active,
  onPress,
}: {
  glyph?: string;
  icon?: (color: string, size: number) => ReactNode;
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={[styles.tab, active && styles.tabActive]}>
      {icon ? (
        icon(active ? P.onPrimary : P.textMuted, 20)
      ) : (
        <Text style={[styles.tabGlyph, active && styles.tabTextActive]}>{glyph}</Text>
      )}
      <Text style={[styles.tabLabel, active && styles.tabTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },
  row: { flex: 1, flexDirection: 'row' },

  sidebar: {
    width: 256,
    backgroundColor: P.input,
    borderRightWidth: 1,
    borderRightColor: P.border,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  brandBlock: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 8, marginBottom: 28 },
  brandMark: {
    width: 40,
    height: 40,
    borderRadius: 11,
    backgroundColor: P.surface,
    borderWidth: 1,
    borderColor: P.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkSmall: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: P.goldBg,
    borderWidth: 1,
    borderColor: 'rgba(126,82,38,0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandMarkText: { fontSize: 16, color: P.gold },
  brandTitles: { flexShrink: 1 },
  brandName: { fontSize: 16, fontWeight: '800', color: P.text, letterSpacing: -0.2 },
  brandSub: { fontSize: 15, color: P.textMuted, marginTop: 1 },

  nav: { gap: 4 },
  navRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
  },
  navRowActive: { backgroundColor: P.gold },
  navRowHover: { backgroundColor: P.surfaceHover },
  navGlyph: { fontSize: 16, color: P.textMuted, width: 20, textAlign: 'center' },
  navIconSlot: { width: 24, alignItems: 'center' },
  navLabel: { fontSize: 15, fontWeight: '600', color: P.textSub },
  navTextActive: { color: P.onPrimary },

  sidebarFooter: { marginTop: 'auto', gap: 14, paddingTop: 16 },
  profile: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 4,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: P.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 15, fontWeight: '800', color: P.onPrimary, letterSpacing: 0.3 },
  profileTitles: { flexShrink: 1 },
  profileName: { fontSize: 15, fontWeight: '700', color: P.text },
  profileRole: { fontSize: 15, color: P.textMuted, marginTop: 1 },
  signOut: { width: '100%' },

  main: { flex: 1 },

  topbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
    backgroundColor: P.surface,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
  },
  brandRowNarrow: { flexDirection: 'row', alignItems: 'center', gap: 10, flexShrink: 1 },
  brandNameNarrow: { fontSize: 16, fontWeight: '800', color: P.text, letterSpacing: -0.2 },

  tabRow: {
    flexDirection: 'row',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: P.surface,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 10,
    paddingVertical: 9,
    borderRadius: 9,
  },
  tabActive: { backgroundColor: P.gold },
  tabGlyph: { fontSize: 15, color: P.textMuted },
  tabLabel: { fontSize: 15, fontWeight: '600', color: P.textSub },
  tabTextActive: { color: P.onPrimary },

  mainNarrow: { flex: 1 },

  content: {
    flex: 1,
    width: '100%',
    maxWidth: 868,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 48,
  },
  contentCompact: { paddingTop: 28 },
  pageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 24,
    marginBottom: 48,
  },
  pageHeaderCompact: { alignItems: 'stretch', flexDirection: 'column', gap: 16, marginBottom: 24 },
  pageTitles: { flex: 1, gap: 4 },
  pageTitle: { fontSize: 24, lineHeight: 32, fontWeight: '600', color: P.text, letterSpacing: -0.3 },
  pageSubtitle: { fontSize: 15, lineHeight: 24, color: '#655D51' },
  pageAction: { flexShrink: 0 },
  pageActionCompact: { width: '100%' },
  pageActionButton: { height: 50, paddingHorizontal: 24, paddingVertical: 0, borderRadius: 8 },
  pageActionButtonCompact: { width: '100%' },
  pageActionButtonLabel: { fontSize: 16, lineHeight: 22, fontWeight: '600', letterSpacing: 0 },
  pageActionButtonGlyph: { fontSize: 20, lineHeight: 22 },
});
