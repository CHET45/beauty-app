import { useCallback, useEffect, useState } from 'react';
import { FlatList, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { fetchActiveServices } from '@/api/services';
import { ScreenHeader } from '@/components/ScreenHeader';
import { EmptyState, ErrorState, Loading } from '@/components/StateView';
import { Button, useHover } from '@/components/ui';
import { formatDuration, formatPrice } from '@/lib/format';
import { P } from '@/theme';
import type { Service } from '@/types/service';

export default function HomeScreen() {
  const router = useRouter();

  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      setServices(await fetchActiveServices());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to load services.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.inner}>
        <ScreenHeader
          title="Beauty Salon"
          subtitle="Choose a service and book online"
          right={
            <Button
              label="My bookings"
              variant="ghost"
              compact
              onPress={() => router.push('/my-bookings')}
            />
          }
        />

        {isLoading ? (
          <Loading label="Loading services..." />
        ) : error ? (
          <ErrorState message={error} onRetry={load} />
        ) : (
          <FlatList
            data={services}
            keyExtractor={(item) => item.id.toString()}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <EmptyState title="No services yet" subtitle="Check back soon. The catalog will be available shortly." />
            }
            ListFooterComponent={<AdminLink onPress={() => router.push('/admin/login')} />}
            renderItem={({ item }) => (
              <ServiceBrowseCard
                service={item}
                onBook={() => router.push({ pathname: '/book', params: { serviceId: String(item.id) } })}
              />
            )}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

function ServiceBrowseCard({ service, onBook }: { service: Service; onBook: () => void }) {
  const { hovered, hoverProps } = useHover();

  return (
    <Pressable {...hoverProps} onPress={onBook} style={[styles.card, hovered && styles.cardHover]}>
      <Text style={styles.cardName}>{service.name}</Text>
      {service.description ? (
        <Text style={styles.cardDesc} numberOfLines={2}>{service.description}</Text>
      ) : null}

      <View style={styles.cardMeta}>
        <View>
          <Text style={styles.metaLabel}>Duration</Text>
          <Text style={styles.metaValue}>{formatDuration(service.duration_minutes)}</Text>
        </View>
        <View style={styles.metaSep} />
        <View>
          <Text style={styles.metaLabel}>Price</Text>
          <Text style={styles.metaPrice}>{formatPrice(service.price)}</Text>
        </View>
        <View style={styles.flex} />
        <Text style={styles.bookHint}>Book</Text>
      </View>
    </Pressable>
  );
}

function AdminLink({ onPress }: { onPress: () => void }) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable {...hoverProps} onPress={onPress} style={styles.adminLink}>
      <Text style={[styles.adminLinkText, hovered && styles.adminLinkTextHover]}>
        Admin dashboard
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: P.bg },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: 820,
    alignSelf: 'center',
    paddingHorizontal: 24,
    paddingTop: 32,
  },
  list: { paddingBottom: 48 },
  separator: { height: 12 },

  card: {
    backgroundColor: P.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: P.border,
    padding: 20,
    gap: 10,
  },
  cardHover: { backgroundColor: P.surfaceHover, borderColor: P.borderHover },
  cardName: { fontSize: 19, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  cardDesc: { fontSize: 14, color: P.textSub, lineHeight: 20 },
  cardMeta: { flexDirection: 'row', alignItems: 'center', gap: 16, marginTop: 4 },
  metaLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: P.textMuted,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  metaValue: { fontSize: 15, fontWeight: '600', color: P.textSub, marginTop: 2 },
  metaPrice: { fontSize: 18, fontWeight: '700', color: P.gold, marginTop: 1, letterSpacing: -0.2 },
  metaSep: { width: 1, height: 28, backgroundColor: P.border },
  flex: { flex: 1 },
  bookHint: { fontSize: 14, fontWeight: '600', color: P.gold },

  adminLink: { alignItems: 'center', paddingVertical: 24 },
  adminLinkText: { fontSize: 13, color: P.textMuted, letterSpacing: 0.3 },
  adminLinkTextHover: { color: P.textSub },
});
