import React, { useMemo, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Flag } from '@/components/Flag';
import { noOutline, useHover } from '@/components/ui';
import { COUNTRIES, findCountryByDial, type Country } from '@/lib/countries';
import { useI18n } from '@/lib/i18n';
import { P } from '@/theme';

export function PhoneInput({
  label,
  dialCode,
  number,
  onChangeDialCode,
  onChangeNumber,
  placeholder,
  onSubmitEditing,
  returnKeyType,
}: {
  label: string;
  dialCode: string;
  number: string;
  onChangeDialCode: (dial: string) => void;
  onChangeNumber: (value: string) => void;
  placeholder?: string;
  onSubmitEditing?: () => void;
  returnKeyType?: 'done' | 'go' | 'next' | 'search' | 'send';
}) {
  const { t } = useI18n();
  const [pickerOpen, setPickerOpen] = useState(false);
  const country = findCountryByDial(dialCode);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('country.select')}
          style={styles.codeButton}
          onPress={() => setPickerOpen(true)}
        >
          {country ? <Flag iso={country.iso} size={20} /> : null}
          <Text style={styles.code}>{dialCode}</Text>
          <MaterialCommunityIcons name="chevron-down" size={19} color={P.textSub} />
        </Pressable>
        <TextInput
          style={[styles.numberInput, noOutline]}
          value={number}
          onChangeText={onChangeNumber}
          placeholder={placeholder ?? '26 345 789'}
          placeholderTextColor={P.textMuted}
          keyboardType="phone-pad"
          onSubmitEditing={onSubmitEditing}
          returnKeyType={returnKeyType}
        />
      </View>

      <CountryPicker
        visible={pickerOpen}
        selectedDial={dialCode}
        onClose={() => setPickerOpen(false)}
        onSelect={(c) => {
          onChangeDialCode(c.dial);
          setPickerOpen(false);
        }}
      />
    </View>
  );
}

function CountryPicker({
  visible,
  selectedDial,
  onClose,
  onSelect,
}: {
  visible: boolean;
  selectedDial: string;
  onClose: () => void;
  onSelect: (country: Country) => void;
}) {
  const { t } = useI18n();
  const [search, setSearch] = useState('');

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) => c.name.toLowerCase().includes(q) || c.dial.includes(q),
    );
  }, [search]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.dialog} onPress={() => {}}>
          <Text style={styles.dialogTitle}>{t('country.select')}</Text>
          <TextInput
            style={[styles.searchInput, noOutline]}
            value={search}
            onChangeText={setSearch}
            placeholder={t('country.search')}
            placeholderTextColor={P.textMuted}
            autoCapitalize="none"
          />

          <ScrollView style={styles.list} keyboardShouldPersistTaps="handled">
            {results.map((c) => (
              <CountryRow
                key={c.iso}
                country={c}
                active={c.dial === selectedDial}
                onPress={() => onSelect(c)}
              />
            ))}
            {results.length === 0 ? (
              <Text style={styles.empty}>{t('country.noMatches')}</Text>
            ) : null}
          </ScrollView>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

function CountryRow({
  country,
  active,
  onPress,
}: {
  country: Country;
  active: boolean;
  onPress: () => void;
}) {
  const { hovered, hoverProps } = useHover();
  return (
    <Pressable
      {...hoverProps}
      onPress={onPress}
      style={[styles.rowItem, (active || hovered) && styles.rowItemActive]}
    >
      <Flag iso={country.iso} size={26} />
      <Text style={styles.rowName} numberOfLines={1}>{country.name}</Text>
      <Text style={[styles.rowDial, active && styles.rowDialActive]}>{country.dial}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: {
    fontSize: 14,
    fontWeight: '700',
    color: P.textSub,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  row: { flexDirection: 'row', gap: 8 },
  codeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  code: { color: P.text, fontSize: 15, fontWeight: '600' },
  numberInput: {
    flex: 1,
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: P.text,
    fontSize: 15,
  },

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
    borderColor: P.border,
    padding: 20,
    width: '100%',
    maxWidth: 380,
    maxHeight: '80%',
    gap: 12,
  },
  dialogTitle: { fontSize: 18, fontWeight: '700', color: P.text, letterSpacing: -0.2 },
  searchInput: {
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
    color: P.text,
    fontSize: 15,
  },
  list: { maxHeight: 360 },
  rowItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
    borderRadius: 10,
  },
  rowItemActive: { backgroundColor: P.surfaceHover },
  rowName: { flex: 1, fontSize: 15, color: P.textSub },
  rowDial: { fontSize: 15, fontWeight: '600', color: P.textMuted },
  rowDialActive: { color: P.gold },
  empty: { fontSize: 15, color: P.textMuted, padding: 12 },
});
