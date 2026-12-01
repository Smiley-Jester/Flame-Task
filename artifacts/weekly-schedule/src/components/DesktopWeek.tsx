import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { SCALE, computeAxis, hourMarks, layoutDay, type Placed } from '../lib/layout';
import { fmtTime, overlapTitles } from '../lib/time';
import { CATEGORIES, DAYS, colors, fonts } from '../theme';
import type { Block, Day, Week } from '../types';
import { DayNote } from './DayNote';
import { Btn } from './ui';

const AXIS_WIDTH = 48;

function PlacedBlock({
  placed,
  warnings,
  onPress,
}: {
  placed: Placed;
  warnings: string[];
  onPress: () => void;
}) {
  const { block, top, height, lane, lanes } = placed;
  const cat = CATEGORIES[block.category];
  const showTimes = height >= 36;
  const showNote = height >= 72 && !!block.note;
  const showWarn = height >= 64 && warnings.length > 0;
  const pct = 100 / lanes;

  return (
    <View
      style={{
        position: 'absolute',
        top,
        height,
        width: `${pct}%` as unknown as number,
        right: `${lane * pct}%` as unknown as number,
        padding: 1.5,
      }}
    >
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${block.title}، ${fmtTime(block.start)} تا ${fmtTime(block.end)}`}
        style={({ pressed }) => [
          styles.block,
          { borderLeftColor: cat.color },
          pressed && { backgroundColor: colors.inkSoft },
        ]}
      >
        <View style={styles.blockBody}>
          <Text style={styles.blockTitle} numberOfLines={showTimes ? 2 : 1}>
            {block.title}
          </Text>
          {showTimes ? (
            <Text style={styles.blockTime}>
              {fmtTime(block.start)} – {fmtTime(block.end)}
              {block.flexible ? '  ·  منعطف' : ''}
            </Text>
          ) : null}
          {showNote ? (
            <Text style={styles.blockNote} numberOfLines={2}>
              {block.note}
            </Text>
          ) : null}
          {showWarn ? (
            <Text style={styles.blockWarn} numberOfLines={2}>
              {`همپوشانی با «${warnings[0]}»`}
            </Text>
          ) : null}
        </View>
        {block.flexible && !showTimes ? (
          <View style={[styles.ring, { borderColor: cat.color }]} />
        ) : null}
      </Pressable>
    </View>
  );
}

/** Desktop: seven columns on one shared time axis, heights proportional to duration. */
export function DesktopWeek({
  week,
  selected,
  today,
  onSelect,
  onOpen,
  onAdd,
  onNote,
}: {
  week: Week;
  selected: number;
  today: number;
  onSelect: (index: number) => void;
  onOpen: (dayIndex: number, block: Block) => void;
  onAdd: (dayIndex: number) => void;
  onNote: (dayIndex: number, text: string) => void;
}) {
  const axis = useMemo(() => computeAxis(week.days), [week]);
  const marks = useMemo(() => hourMarks(axis), [axis]);
  const total = (axis.end - axis.origin) * SCALE;

  // Current time line (updates every minute)
  const [nowMin, setNowMin] = useState(() => {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  });
  useEffect(() => {
    const id = setInterval(() => {
      const d = new Date();
      setNowMin(d.getHours() * 60 + d.getMinutes());
    }, 30_000);
    return () => clearInterval(id);
  }, []);

  const nowTop =
    nowMin >= axis.origin && nowMin <= axis.end
      ? (nowMin - axis.origin) * SCALE
      : null;

  return (
    <View style={styles.root}>
      <View style={styles.headRow}>
        <View style={{ width: AXIS_WIDTH }} />
        {DAYS.map((d, i) => {
          const on = i === selected;
          const isToday = i === today;
          return (
            <Pressable
              key={d.id}
              onPress={() => onSelect(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              style={[styles.headCell, on && styles.headCellOn]}
            >
              <Text style={[styles.headName, on && styles.headNameOn]}>{d.name}</Text>
              {isToday ? (
                <View style={styles.todayPill}>
                  <Text style={styles.headToday}>امروز</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        <View style={styles.gridRow}>
          <View style={{ width: AXIS_WIDTH, height: total }}>
            {marks.map((m) => (
              <Text
                key={m.minute}
                style={[styles.hourLabel, { top: (m.minute - axis.origin) * SCALE - 9 }]}
              >
                {m.label}
              </Text>
            ))}
          </View>
          {week.days.map((day: Day, di) => (
            <View key={day.id} style={[styles.col, { height: total }]}>
              {marks.map((m) => (
                <View
                  key={m.minute}
                  style={[styles.hourLine, { top: (m.minute - axis.origin) * SCALE }]}
                />
              ))}
              {layoutDay(day.blocks, axis).map((p) => (
                <PlacedBlock
                  key={p.block.id}
                  placed={p}
                  warnings={overlapTitles(p.block, day.blocks)}
                  onPress={() => onOpen(di, p.block)}
                />
              ))}
              {/* Current time line only on today's column */}
              {di === today && nowTop !== null ? (
                <View style={[styles.nowLine, { top: nowTop }]} pointerEvents="none">
                  <View style={styles.nowDot} />
                </View>
              ) : null}
            </View>
          ))}
        </View>

        <View style={styles.footRow}>
          <View style={{ width: AXIS_WIDTH }} />
          {week.days.map((day, di) => (
            <View key={day.id} style={styles.footCell}>
              <Btn label="+ افزودن" onPress={() => onAdd(di)} />
              <View style={{ height: 12 }} />
              <DayNote
                value={day.note ?? ''}
                onChange={(t) => onNote(di, t)}
                minHeight={72}
              />
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  headRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
    backgroundColor: colors.surface,
  },
  headCell: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 12,
    gap: 4,
  },
  headCellOn: {
    backgroundColor: colors.inkSoft,
  },
  headName: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.text2,
  },
  headNameOn: {
    color: colors.ink,
  },
  todayPill: {
    backgroundColor: colors.blue,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  headToday: {
    fontFamily: fonts.medium,
    fontSize: 11,
    color: '#FFFFFF',
  },
  scrollContent: { paddingBottom: 32 },
  gridRow: { flexDirection: 'row' },
  col: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: colors.line,
    position: 'relative',
    backgroundColor: colors.surface,
  },
  hourLabel: {
    position: 'absolute',
    right: 6,
    fontFamily: fonts.medium,
    fontSize: 12,
    color: colors.text2,
  },
  hourLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: colors.line,
  },
  nowLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.now,
    zIndex: 10,
  },
  nowDot: {
    position: 'absolute',
    left: -4,
    top: -3,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.now,
  },
  block: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: colors.line,
    borderLeftWidth: 4,
    overflow: 'hidden',
  },
  blockBody: {
    flex: 1,
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  blockTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 18,
    color: colors.text,
  },
  blockTime: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 16,
    color: colors.text2,
    marginTop: 1,
  },
  blockNote: {
    fontFamily: fonts.regular,
    fontSize: 11,
    lineHeight: 15,
    color: colors.text2,
    marginTop: 2,
  },
  blockWarn: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 15,
    color: colors.danger,
    marginTop: 2,
  },
  ring: {
    position: 'absolute',
    top: 6,
    left: 6,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  footRow: {
    flexDirection: 'row',
    paddingTop: 16,
    paddingHorizontal: 4,
  },
  footCell: {
    flex: 1,
    paddingHorizontal: 6,
  },
});
