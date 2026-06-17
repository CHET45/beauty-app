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
import { Flag } from '@/components/Flag';
import { controlLabelStyle, noOutline, useHover } from '@/components/ui';
import { COUNTRIES, findCountryByDial, type Country } from '@/lib/countries';
import { F, P } from '@/theme';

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
  const [pickerOpen, setPickerOpen] = useState(false);
  const country = findCountryByDial(dialCode);

  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        <Pressable style={styles.codeButton} onPress={() => setPickerOpen(true)}>
          {country ? <Flag iso={country.iso} size={20} /> : null}
          <Text style={styles.code}>{dialCode}</Text>
          <Text style={styles.chevron}>▾</Text>
        </Pressable>
        <TextInput
          style={[styles.numberInput, noOutline]}
          value={number}
          onChangeText={onChangeNumber}
          placeholder={placeholder ?? '20 000 000'}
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
          <Text style={styles.dialogTitle}>Select country</Text>
          <TextInput
            style={[styles.searchInput, noOutline]}
            value={search}
            onChangeText={setSearch}
            placeholder="Search country or code"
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
              <Text style={styles.empty}>No matches.</Text>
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
  label: controlLabelStyle,
  row: { flexDirection: 'row', gap: 8 },
  codeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: P.surfaceSunken,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  code: { color: P.text, fontSize: 15, fontFamily: F.semibold },
  chevron: { color: P.textMuted, fontSize: 11 },
  numberInput: {
    flex: 1,
    backgroundColor: P.surfaceSunken,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: P.text,
    fontSize: 15,
    fontFamily: F.body,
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
    borderRadius: 22,
    borderWidth: 1,
    borderColor: P.border,
    padding: 20,
    width: '100%',
    maxWidth: 380,
    maxHeight: '80%',
    gap: 12,
    shadowColor: '#3A2A14',
    shadowOpacity: 0.18,
    shadowRadius: 32,
    shadowOffset: { width: 0, height: 18 },
    elevation: 16,
  },
  dialogTitle: { fontSize: 20, color: P.text, fontFamily: F.display, letterSpacing: 0.2 },
  searchInput: {
    backgroundColor: P.surfaceSunken,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    color: P.text,
    fontSize: 15,
    fontFamily: F.body,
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
  rowItemActive: { backgroundColor: P.goldBg },
  rowName: { flex: 1, fontSize: 15, color: P.textSub, fontFamily: F.body },
  rowDial: { fontSize: 14, fontFamily: F.semibold, color: P.textMuted },
  rowDialActive: { color: P.gold },
  empty: { fontSize: 14, color: P.textMuted, padding: 12, fontFamily: F.body },
});
