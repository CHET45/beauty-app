import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { fetchActiveServices } from '@/api/services';
import { PublicHeader, PUBLIC_CONTENT_MAX } from '@/components/PublicHeader';
import { EmptyState, ErrorState, Loading } from '@/components/StateView';
import { Button, ClockIcon, useElementHover } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { formatDuration, formatPrice } from '@/lib/format';
import { P } from '@/theme';
import type { Service } from '@/types/service';

const TWO_COL_WIDTH = 720;

export default function HomeScreen() {
  const router = useRouter();
  const { t } = useI18n();
  const { width } = useWindowDimensions();
  const columns = width >= TWO_COL_WIDTH ? 2 : 1;

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setServices(await fetchActiveServices());
    } catch (e) {
      setError(e instanceof Error ? e.message : t('home.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, [t]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SafeAreaView style={styles.screen}>
      <PublicHeader
        right={
          <Button
            label={t('common.myBookings')}
            variant="ghost"
            compact
            onPress={() => router.push('/my-bookings')}
          />
        }
      />

      {isLoading ? (
        <Loading label={t('home.loading')} />
      ) : error ? (
        <ErrorState message={error} onRetry={load} />
      ) : (
        <FlatList
          key={columns}
          data={services}
          keyExtractor={(item) => item.id.toString()}
          numColumns={columns}
          contentContainerStyle={styles.list}
          columnWrapperStyle={columns > 1 ? styles.row : undefined}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.hero}>
              <Text style={styles.heroTitle}>{t('home.title')}</Text>
              <Text style={styles.heroSubtitle}>{t('home.subtitle')}</Text>
            </View>
          }
          ListEmptyComponent={
            <EmptyState title={t('home.emptyTitle')} subtitle={t('home.emptySubtitle')} />
          }
          ListFooterComponent={<SiteFooter />}
          renderItem={({ item }) => (
            <View style={columns > 1 ? styles.cell : undefined}>
              <ServiceBrowseCard
                service={item}
                onBook={() => router.push({ pathname: '/book', params: { serviceId: String(item.id) } })}
              />
            </View>
          )}
        />
      )}
    </SafeAreaView>
  );
}

function ServiceBrowseCard({ service, onBook }: { service: Service; onBook: () => void }) {
  const { t } = useI18n();
  const { ref, hovered } = useElementHover();

  return (
    <Pressable ref={ref} onPress={onBook} style={[styles.card, hovered && styles.cardHover]}>
      <View style={styles.cardTop}>
        <Text style={styles.cardName} numberOfLines={2}>{service.name}</Text>
        <Text style={styles.cardPrice}>{formatPrice(service.price)}</Text>
      </View>

      {service.description ? (
        <Text style={styles.cardDesc} numberOfLines={3}>{service.description}</Text>
      ) : null}

      <View style={styles.cardFooter}>
        <View style={styles.metaRow}>
          <ClockIcon size={16} color={P.textMuted} />
          <Text style={styles.metaValue}>{formatDuration(service.duration_minutes)}</Text>
        </View>
        <Button label={t('common.choose')} variant="goldGhost" compact onPress={onBook} />
      </View>
    </Pressable>
  );
}

function SiteFooter() {
  const { t } = useI18n();
  return (
    <View style={styles.footer}>
      <Text style={styles.footerBrand}>{t('app.name')}</Text>
      <Text style={styles.footerText}>{t('app.copyright', { year: new Date().getFullYear() })}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },

  list: {
    width: '100%',
    maxWidth: PUBLIC_CONTENT_MAX,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 48,
  },
  row: { gap: 16 },
  cell: { flex: 1 },

  hero: { marginBottom: 24, gap: 8 },
  heroTitle: { fontSize: 32, fontWeight: '800', color: P.text, letterSpacing: -0.6 },
  heroSubtitle: { fontSize: 15, color: P.textSub, lineHeight: 23, maxWidth: 560 },

  card: {
    flex: 1,
    backgroundColor: P.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: P.border,
    padding: 20,
    marginBottom: 16,
    gap: 12,
  },
  cardHover: { borderColor: P.gold, backgroundColor: P.surfaceHover },
  cardTop: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 },
  cardName: { flex: 1, fontSize: 18, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  cardPrice: { fontSize: 18, fontWeight: '800', color: P.gold, letterSpacing: -0.2 },
  cardDesc: { fontSize: 15, color: P.textSub, lineHeight: 20 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 2,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  metaValue: { fontSize: 15, fontWeight: '600', color: P.textSub },

  footer: {
    marginTop: 16,
    paddingTop: 24,
    borderTopWidth: 1,
    borderTopColor: P.border,
    gap: 4,
  },
  footerBrand: { fontSize: 18, fontWeight: '800', color: P.gold, letterSpacing: -0.3 },
  footerText: { fontSize: 15, color: P.textMuted },
});
