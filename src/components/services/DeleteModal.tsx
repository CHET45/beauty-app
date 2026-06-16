import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import type { Service } from '@/types/service';
import { P } from './palette';
import { Button } from './ui';

type Props = {
  service: Service | null;
  isDeleting: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export function DeleteModal({ service, isDeleting, error, onConfirm, onCancel }: Props) {
  return (
    <Modal
      visible={service !== null}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={styles.dialog} onPress={() => {}}>
          <View style={styles.iconWrap}>
            <Text style={styles.icon}>⚠</Text>
          </View>

          <Text style={styles.title}>Remove Service?</Text>
          <Text style={styles.body}>
            {'This will permanently remove\n'}
            <Text style={styles.highlight}>"{service?.name}"</Text>
            {'\nfrom your catalog. This cannot be undone.'}
          </Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.actions}>
            <Button label="Cancel" variant="ghost" onPress={onCancel} disabled={isDeleting} style={styles.btn} />
            <Button
              label="Remove"
              variant="dangerSolid"
              onPress={onConfirm}
              disabled={isDeleting}
              loading={isDeleting}
              loadingLabel="Removing…"
              style={styles.btn}
            />
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: P.overlay,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dialog: {
    backgroundColor: P.surface,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: P.dangerBorder,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: 12,
  },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: P.dangerBg,
    borderWidth: 1,
    borderColor: P.dangerBorder,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  icon: { fontSize: 24, color: P.danger },
  title: { fontSize: 20, fontWeight: '700', color: P.text, letterSpacing: -0.3 },
  body: { fontSize: 14, color: P.textSub, textAlign: 'center', lineHeight: 22 },
  highlight: { color: P.text, fontWeight: '600' },
  error: { fontSize: 13, color: P.danger, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8, width: '100%' },
  btn: { flex: 1 },
});
