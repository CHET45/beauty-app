import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { F, P } from '@/theme';
import { Button } from '@/components/ui';

type Tone = 'danger' | 'gold';

type Props = {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  confirmingLabel?: string;
  tone?: Tone;
  icon?: string;
  loading?: boolean;
  error?: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export function ConfirmModal({
  visible,
  title,
  message,
  confirmLabel,
  confirmingLabel,
  tone = 'danger',
  icon = '!',
  loading = false,
  error,
  onConfirm,
  onCancel,
}: Props) {
  const danger = tone === 'danger';

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Pressable style={[styles.dialog, danger ? styles.dialogDanger : styles.dialogGold]} onPress={() => {}}>
          <View style={[styles.iconWrap, danger ? styles.iconWrapDanger : styles.iconWrapGold]}>
            <Text style={[styles.icon, danger ? styles.iconDanger : styles.iconGold]}>{icon}</Text>
          </View>

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.body}>{message}</Text>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <View style={styles.actions}>
            <Button label="Cancel" variant="ghost" onPress={onCancel} disabled={loading} style={styles.btn} />
            <Button
              label={confirmLabel}
              variant={danger ? 'dangerSolid' : 'primary'}
              onPress={onConfirm}
              disabled={loading}
              loading={loading}
              loadingLabel={confirmingLabel}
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
    borderRadius: 22,
    borderWidth: 1,
    padding: 32,
    width: '100%',
    maxWidth: 400,
    alignItems: 'center',
    gap: 12,
    shadowColor: '#3A2A14',
    shadowOpacity: 0.18,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 18 },
    elevation: 16,
  },
  dialogDanger: { borderColor: P.dangerBorder },
  dialogGold: { borderColor: 'rgba(201,169,110,0.35)' },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  iconWrapDanger: { backgroundColor: P.dangerBg, borderColor: P.dangerBorder },
  iconWrapGold: { backgroundColor: P.goldBg, borderColor: 'rgba(201,169,110,0.35)' },
  icon: { fontSize: 26, fontFamily: F.bold, lineHeight: 32 },
  iconDanger: { color: P.danger },
  iconGold: { color: P.gold },
  title: { fontSize: 23, color: P.text, fontFamily: F.display, letterSpacing: 0.2, textAlign: 'center' },
  body: { fontSize: 14, color: P.textSub, textAlign: 'center', lineHeight: 22, fontFamily: F.body },
  error: { fontSize: 13, color: P.danger, textAlign: 'center', fontFamily: F.medium },
  actions: { flexDirection: 'row', gap: 12, marginTop: 8, width: '100%' },
  btn: { flex: 1 },
});
