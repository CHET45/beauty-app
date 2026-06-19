import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { SpecialistAvatar } from '@/components/SpecialistAvatar';
import { Button, useHover } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function SpecialistPhotoPicker({
  name,
  photoValue,
  disabled,
  size = 52,
  onChange,
}: {
  name: string;
  photoValue: string;
  disabled?: boolean;
  size?: number;
  onChange: (value: string) => void;
}) {
  const { t } = useI18n();
  const avatarHover = useHover();
  const [open, setOpen] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropRef = useRef<View>(null);

  const acceptData = useCallback(
    (mimeType: string, base64: string, sizeBytes?: number) => {
      if (!ALLOWED_TYPES.has(mimeType)) {
        setError(t('specForm.photoTypeError'));
        return;
      }
      if (sizeBytes !== undefined && sizeBytes > MAX_PHOTO_BYTES) {
        setError(t('specForm.photoSizeError'));
        return;
      }
      setError(null);
      onChange(`data:${mimeType};base64,${base64}`);
      setOpen(false);
    },
    [onChange, t],
  );

  useEffect(() => {
    if (!open || Platform.OS !== 'web') return;
    const node = dropRef.current as unknown as HTMLElement | null;
    if (!node) return;

    const prevent = (event: DragEvent) => event.preventDefault();
    const enter = (event: DragEvent) => {
      event.preventDefault();
      setDragging(true);
    };
    const leave = (event: DragEvent) => {
      event.preventDefault();
      setDragging(false);
    };
    const drop = (event: DragEvent) => {
      event.preventDefault();
      setDragging(false);
      const file = event.dataTransfer?.files?.[0];
      if (!file) return;
      if (!ALLOWED_TYPES.has(file.type)) {
        setError(t('specForm.photoTypeError'));
        return;
      }
      if (file.size > MAX_PHOTO_BYTES) {
        setError(t('specForm.photoSizeError'));
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        const value = typeof reader.result === 'string' ? reader.result : '';
        const base64 = value.split(',')[1];
        if (base64) acceptData(file.type, base64, file.size);
      };
      reader.readAsDataURL(file);
    };

    node.addEventListener('dragover', prevent);
    node.addEventListener('dragenter', enter);
    node.addEventListener('dragleave', leave);
    node.addEventListener('drop', drop);
    return () => {
      node.removeEventListener('dragover', prevent);
      node.removeEventListener('dragenter', enter);
      node.removeEventListener('dragleave', leave);
      node.removeEventListener('drop', drop);
    };
  }, [acceptData, open, t]);

  async function choosePhoto() {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.85,
      base64: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (!asset.base64) {
      setError(t('specForm.photoTypeError'));
      return;
    }
    acceptData(asset.mimeType ?? 'image/jpeg', asset.base64, asset.fileSize);
  }

  function openDialog() {
    if (disabled) return;
    setError(null);
    setOpen(true);
  }

  const hasPendingPhoto = photoValue.startsWith('data:image/');

  return (
    <>
      <Pressable
        {...avatarHover.hoverProps}
        accessibilityRole="button"
        accessibilityLabel={t('specForm.photoChange')}
        disabled={disabled}
        onPress={openDialog}
        style={[styles.avatarButton, { width: size, height: size, borderRadius: size / 2 }]}
      >
        <SpecialistAvatar name={name || '?'} photoUrl={photoValue || null} size={size} />
        <View style={[styles.avatarOverlay, avatarHover.hovered && styles.avatarOverlayVisible]}>
          <MaterialCommunityIcons name="camera-outline" size={20} color={P.onPrimary} />
        </View>
        {hasPendingPhoto ? (
          <View style={styles.pendingBadge}>
            <MaterialCommunityIcons name="check" size={12} color={P.onPrimary} />
          </View>
        ) : null}
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <View style={styles.dialog}>
            <View style={styles.header}>
              <View style={styles.headerText}>
                <Text style={styles.title}>{t('specForm.photoDialogTitle')}</Text>
                <Text style={styles.hint}>{t('specForm.photoDialogHint')}</Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.cancel')}
                onPress={() => setOpen(false)}
                style={styles.closeButton}
              >
                <MaterialCommunityIcons name="close" size={22} color="#655D51" />
              </Pressable>
            </View>

            <Pressable
              ref={dropRef}
              accessibilityRole="button"
              accessibilityLabel={t('specForm.photoChoose')}
              onPress={choosePhoto}
              style={[styles.dropZone, dragging && styles.dropZoneDragging]}
            >
              <MaterialCommunityIcons name="image-plus-outline" size={34} color={P.gold} />
              <Text style={styles.chooseText}>{t('specForm.photoChoose')}</Text>
              <Text style={styles.dropHint}>PNG, JPEG, WebP - max 5 MB</Text>
            </Pressable>

            {error ? <Text style={styles.error}>{error}</Text> : null}
            {hasPendingPhoto ? <Text style={styles.pending}>{t('specForm.photoPending')}</Text> : null}

            {photoValue ? (
              <Button
                label={t('specForm.photoRemove')}
                variant="danger"
                onPress={() => {
                  onChange('');
                  setOpen(false);
                }}
              />
            ) : null}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  avatarButton: { position: 'relative', overflow: 'hidden' },
  avatarOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(44,39,32,0.58)',
    opacity: 0,
  },
  avatarOverlayVisible: { opacity: 1 },
  pendingBadge: {
    position: 'absolute',
    right: 0,
    bottom: 0,
    width: 18,
    height: 18,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: P.gold,
    borderWidth: 1,
    borderColor: P.surface,
  },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: P.overlay,
  },
  dialog: {
    width: '100%',
    maxWidth: 440,
    gap: 16,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: P.borderHover,
    backgroundColor: P.surface,
  },
  header: { flexDirection: 'row', alignItems: 'flex-start', gap: 16 },
  headerText: { flex: 1, gap: 4 },
  title: { fontSize: 20, lineHeight: 28, fontWeight: '700', color: P.text },
  hint: { fontSize: 15, lineHeight: 20, color: P.textSub },
  closeButton: { padding: 5, borderRadius: 8 },
  dropZone: {
    minHeight: 150,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 20,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: P.borderHover,
    borderRadius: 12,
    backgroundColor: '#F7ECE1',
  },
  dropZoneDragging: { borderColor: P.gold, backgroundColor: P.goldBg },
  chooseText: { fontSize: 16, lineHeight: 22, fontWeight: '700', color: P.gold },
  dropHint: { fontSize: 15, lineHeight: 22, color: P.textMuted },
  error: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: P.danger },
  pending: { fontSize: 15, lineHeight: 22, color: P.textMuted },
});
