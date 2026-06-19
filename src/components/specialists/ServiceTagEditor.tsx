import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';
import type { Service } from '@/types/service';

export function ServiceTagEditor({
  values,
  services,
  disabled,
  onChange,
}: {
  values: string[];
  services: Service[];
  disabled?: boolean;
  onChange: (values: string[]) => void;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const selected = services.filter((service) => values.includes(String(service.id)));
  const available = services.filter((service) => !values.includes(String(service.id)));

  function remove(id: number) {
    onChange(values.filter((value) => value !== String(id)));
  }

  function add(id: number) {
    onChange([...values, String(id)]);
  }

  return (
    <>
      <View style={styles.tags}>
        {selected.map((service) => (
          <View key={service.id} style={styles.tag}>
            <Text style={styles.tagText}>{service.name}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('specForm.removeService', { name: service.name })}
              disabled={disabled}
              onPress={() => remove(service.id)}
              style={styles.removeButton}
            >
              <MaterialCommunityIcons name="close" size={15} color="#655D51" />
            </Pressable>
          </View>
        ))}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('specForm.addService')}
          disabled={disabled}
          onPress={() => setOpen(true)}
          style={[styles.addTag, disabled && styles.disabled]}
        >
          <MaterialCommunityIcons name="plus" size={18} color={P.gold} />
          <Text style={styles.addText}>{t('specForm.addService')}</Text>
        </Pressable>
      </View>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <View style={styles.overlay}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setOpen(false)} />
          <View style={styles.dialog}>
            <View style={styles.header}>
              <Text style={styles.title}>{t('specForm.chooseServices')}</Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={t('common.cancel')}
                onPress={() => setOpen(false)}
                style={styles.closeButton}
              >
                <MaterialCommunityIcons name="close" size={22} color="#655D51" />
              </Pressable>
            </View>
            {available.length > 0 ? (
              <View style={styles.availableTags}>
                {available.map((service) => (
                  <Pressable
                    key={service.id}
                    accessibilityRole="button"
                    accessibilityLabel={service.name}
                    onPress={() => add(service.id)}
                    style={styles.availableTag}
                  >
                    <MaterialCommunityIcons name="plus" size={16} color={P.gold} />
                    <Text style={styles.availableText}>{service.name}</Text>
                  </Pressable>
                ))}
              </View>
            ) : (
              <Text style={styles.empty}>{t('specForm.allServicesAdded')}</Text>
            )}
          </View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingLeft: 10,
    paddingRight: 5,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 8,
    backgroundColor: '#F7ECE1',
  },
  tagText: { fontSize: 15, lineHeight: 22, fontWeight: '600', color: P.textSub },
  removeButton: { padding: 3, borderRadius: 6 },
  addTag: {
    minHeight: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: P.gold,
    borderRadius: 8,
    backgroundColor: P.goldBg,
  },
  addText: { fontSize: 15, lineHeight: 22, fontWeight: '700', color: P.gold },
  disabled: { opacity: 0.5 },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: P.overlay,
  },
  dialog: {
    width: '100%',
    maxWidth: 420,
    gap: 16,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: P.borderHover,
    backgroundColor: P.surface,
  },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 16 },
  title: { fontSize: 20, lineHeight: 28, fontWeight: '700', color: P.text },
  closeButton: { padding: 5, borderRadius: 8 },
  availableTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  availableTag: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: P.borderHover,
    borderRadius: 9,
    backgroundColor: '#F7ECE1',
  },
  availableText: { fontSize: 15, lineHeight: 20, fontWeight: '600', color: P.textSub },
  empty: { fontSize: 15, lineHeight: 20, color: P.textMuted },
});
