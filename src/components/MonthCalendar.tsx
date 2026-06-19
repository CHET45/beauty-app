import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MONTHS_NOMINATIVE, WEEKDAYS_MON } from '@/lib/i18n/store';
import { P } from '@/theme';

const pad = (n: number) => `${n}`.padStart(2, '0');
const toKey = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

function parseKey(key: string) {
  const [y, m, d] = key.split('-').map(Number);
  return { y, m: m - 1, d };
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

// Inline single-date month calendar. Days before `minKey` are disabled.
export function MonthCalendar({
  value,
  minKey,
  onChange,
}: {
  value: string;
  minKey: string;
  onChange: (date: string) => void;
}) {
  const initial = value ? parseKey(value) : parseKey(minKey);
  const [view, setView] = useState({ year: initial.y, month: initial.m });

  const cells = useMemo(() => monthCells(view.year, view.month), [view]);
  const min = parseKey(minKey);
  // Can't navigate to a month entirely before the minimum month.
  const atMinMonth = view.year === min.y && view.month === min.m;

  function shiftMonth(delta: number) {
    if (delta < 0 && atMinMonth) return;
    const next = new Date(view.year, view.month + delta, 1);
    setView({ year: next.getFullYear(), month: next.getMonth() });
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Pressable
          style={[styles.nav, atMinMonth && styles.navDisabled]}
          onPress={() => shiftMonth(-1)}
          disabled={atMinMonth}
        >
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
          const selected = key === value;
          const disabled = key < minKey;

          return (
            <View key={key} style={styles.cell}>
              <Pressable
                onPress={() => onChange(key)}
                disabled={disabled}
                style={[styles.day, selected && styles.daySelected]}
              >
                <Text
                  style={[
                    styles.dayText,
                    disabled && styles.dayTextDisabled,
                    selected && styles.dayTextSelected,
                  ]}
                >
                  {day}
                </Text>
              </Pressable>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { gap: 10 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  nav: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: P.border,
    backgroundColor: P.input,
    alignItems: 'center',
    justifyContent: 'center',
  },
  navDisabled: { opacity: 0.4 },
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
  cell: { width: `${100 / 7}%`, aspectRatio: 1, padding: 3 },
  day: {
    flex: 1,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  daySelected: { backgroundColor: P.gold },
  dayText: { fontSize: 15, fontWeight: '600', color: P.text },
  dayTextDisabled: { color: P.inactiveGray },
  dayTextSelected: { color: P.onPrimary, fontWeight: '700' },
});
