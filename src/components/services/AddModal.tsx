import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import type { ServicePayload } from '@/types/service';
import { F, P } from '@/theme';
import { Button, useHover } from '@/components/ui';
import { ServiceForm } from './ServiceForm';
import { useServiceForm } from './useServiceForm';

type Props = {
  visible: boolean;
  onClose: () => void;
  onSubmit: (payload: ServicePayload) => Promise<void>;
};

export function AddModal({ visible, onClose, onSubmit }: Props) {
  const form = useServiceForm();
  const [isCreating, setIsCreating] = useState(false);
  const close = useHover();

  function handleClose() {
    form.reset();
    onClose();
  }

  async function handleSubmit() {
    const payload = form.buildPayload();
    if (!payload) return;
    setIsCreating(true);
    try {
      await onSubmit(payload);
      handleClose();
    } catch (e) {
      form.setError(e instanceof Error ? e.message : 'Failed to create service.');
    } finally {
      setIsCreating(false);
    }
  }

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={handleClose}>
      <KeyboardAvoidingView
        style={styles.overlay}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={StyleSheet.absoluteFill} onPress={handleClose} />

        <View style={styles.sheet}>
          <View style={styles.header}>
            <View>
              <Text style={styles.title}>New service</Text>
              <Text style={styles.subtitle}>Add it to the salon catalog</Text>
            </View>
            <Pressable
              {...close.hoverProps}
              onPress={handleClose}
              style={[styles.closeBtn, close.hovered && styles.closeBtnHover]}
            >
              <Text style={styles.closeText}>✕</Text>
            </Pressable>
          </View>

          <ScrollView
            style={styles.body}
            contentContainerStyle={styles.bodyContent}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <ServiceForm
              form={form}
              disabled={isCreating}
              activeHint="Visible to customers immediately"
            />
          </ScrollView>

          <View style={styles.footer}>
            <Button label="Cancel" variant="ghost" onPress={handleClose} disabled={isCreating} style={styles.cancel} />
            <Button
              label="Create"
              variant="primary"
              onPress={handleSubmit}
              disabled={isCreating}
              loading={isCreating}
              loadingLabel="Creating..."
              style={styles.create}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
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
  sheet: {
    backgroundColor: P.surface,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: P.border,
    width: '100%',
    maxWidth: 500,
    overflow: 'hidden',
    shadowColor: '#3A2A14',
    shadowOpacity: 0.18,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 18 },
    elevation: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    padding: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: P.border,
  },
  title: { fontSize: 22, color: P.text, fontFamily: F.display, letterSpacing: 0.2 },
  subtitle: { fontSize: 13, color: P.textMuted, marginTop: 2, fontFamily: F.body },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: P.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  closeBtnHover: { borderColor: P.borderHover, backgroundColor: P.surfaceHover },
  closeText: { fontSize: 14, color: P.textMuted, fontFamily: F.semibold },
  body: { maxHeight: 400 },
  bodyContent: { padding: 24 },
  footer: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: P.border,
  },
  cancel: { flex: 1 },
  create: { flex: 2 },
});
