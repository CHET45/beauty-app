import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { Button } from '@/components/ui';
import { useI18n } from '@/lib/i18n';
import { MONTHS_NOMINATIVE, MONTHS_SHORT, WEEKDAYS_MON } from '@/lib/i18n/store';
import { P } from '@/theme';

const pad = (n: number) => `${n}`.padStart(2, '0');
const toKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

function parseKey(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m: m - 1, d };
}

function shortLabel(key: string) {
  const { m, d } = parseKey(key);
  return `${MONTHS_SHORT[m]} ${d}`;
}

function rangeLabel(from: string, to: string) {
  if (!from && !to) return '';
  if (from && !to) return shortLabel(from);
  if (from === to) return shortLabel(from);
  return `${shortLabel(from)} – ${shortLabel(to)}`;
}

function monthCells(year: number, month: number): (number | null)[] {
  const firstWeekday = (new Date(year, month, 1).getDay() + 6) % 7; // Mon=0..Sun=6
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < firstWeekday; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

export function DateRangePicker({
  label,
  from,
  to,
  onChange,
  style,
  editorial = false,
}: {
  label: string;
  from: string;
  to: string;
  onChange: (from: string, to: string) => void;
  style?: object;
  editorial?: boolean;
}) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const value = rangeLabel(from, to);

  const initial = from ? parseKey(from) : { y: new Date().getFullYear(), m: new Date().getMonth() };
  const [view, setView] = useState({ year: initial.y, month: initial.m });

  function selectDay(key: string) {
    if (!from || (from && to)) {
      onChange(key, '');
    } else if (key >= from) {
      onChange(from, key);
    } else {
      onChange(key, from);
    }
  }

  const cells = useMemo(() => monthCells(view.year, view.month), [view]);
  const todayKey = toKey(new Date().getFullYear(), new Date().getMonth(), new Date().getDate());

  function shiftMonth(delta: number) {
    const next = new Date(view.year, view.month + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  }

  return (
    <View style={style}>
      <Text style={[styles.label, editorial && styles.labelEditorial]}>{label}</Text>
      <Pressable style={[styles.trigger, editorial && styles.triggerEditorial]} onPress={() => setOpen(true)}>
        <Text style={[styles.triggerText, editorial && styles.triggerTextEditorial, !value && styles.triggerPlaceholder]}>
          {value || t('appointments.allDates')}
        </Text>
        <MaterialCommunityIcons name="calendar-blank-outline" size={21} color={P.textSub} />
      </Pressable>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.overlay} onPress={() => setOpen(false)}>
          <Pressable style={styles.dialog} onPress={() => {}}>
            <View style={styles.header}>
              <Pressable style={styles.nav} onPress={() => shiftMonth(-1)}>
                <Text style={styles.navIcon}>‹</Text>
              </Pressable>
              <Text style={styles.monthTitle}>
                {MONTHS_NOMINATIVE[view.month]} {view.year}
              </Text>
              <Pressable style={styles.nav} onPress={() => shiftMonth(1)}>
                <Text style={styles.navIcon}>›</Text>
              </Pressable>
            </View>

            <View style={styles.weekRow}>
              {WEEKDAYS_MON.map((w, i) => (
                <Text key={`${w}${i}`} style={styles.weekday}>{w}</Text>
              ))}
            </View>

            <View style={styles.grid}>
              {cells.map((day, i) => {
                if (day === null) {
                  return <View key={`e${i}`} style={styles.cell} />;
                }
                const key = toKey(view.year, view.month, day);
                const isFrom = key === from;
                const isTo = key === to;
                const isEdge = isFrom || isTo;
                const inRange = !!from && !!to && key > from && key < to;
                const isToday = key === todayKey;

                return (
                  <View key={key} style={styles.cell}>
                    <Pressable
                      onPress={() => selectDay(key)}
                      style={[
                        styles.day,
                        inRange && styles.dayInRange,
                        isEdge && styles.dayEdge,
                      ]}
                    >
                      <Text
                        style={[
                          styles.dayText,
                          isToday && styles.dayTextToday,
                          (inRange || isEdge) && styles.dayTextActive,
                          isEdge && styles.dayTextEdge,
                        ]}
                      >
                        {day}
                      </Text>
                    </Pressable>
                  </View>
                );
              })}
            </View>

            <View style={styles.footer}>
              <Button
                label={t('date.clear')}
                variant="ghost"
                compact
                onPress={() => onChange('', '')}
                style={styles.footerBtn}
              />
              <Button
                label={t('date.done')}
                variant="primary"
                compact
                onPress={() => setOpen(false)}
                style={styles.footerBtn}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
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
  trigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: P.input,
    borderWidth: 1,
    borderColor: P.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 13,
  },
  triggerText: { color: P.text, fontSize: 15 },
  triggerPlaceholder: { color: P.textMuted },
  labelEditorial: {
    fontFamily: 'Georgia',
    fontSize: 14,
    letterSpacing: 0.45,
    textTransform: 'none',
  },
  triggerEditorial: { minHeight: 54, borderRadius: 8, paddingVertical: 14 },
  triggerTextEditorial: { fontFamily: 'Georgia', fontSize: 15 },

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
    maxWidth: 360,
    gap: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nav: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navIcon: { color: P.textSub, fontSize: 20, lineHeight: 22 },
  monthTitle: { fontSize: 16, fontWeight: '700', color: P.text, letterSpacing: -0.2 },

  weekRow: { flexDirection: 'row' },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '700',
    color: P.textMuted,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },

  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 2 },
  day: {
    flex: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dayInRange: { backgroundColor: P.goldBg, borderRadius: 0 },
  dayEdge: { backgroundColor: P.gold },
  dayText: { fontSize: 15, fontWeight: '600', color: P.textSub },
  dayTextToday: { color: P.gold },
  dayTextActive: { color: P.gold },
  dayTextEdge: { color: P.onPrimary },

  footer: { flexDirection: 'row', gap: 10, marginTop: 4 },
  footerBtn: { flex: 1 },
});
