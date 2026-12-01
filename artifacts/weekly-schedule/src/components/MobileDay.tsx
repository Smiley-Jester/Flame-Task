import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { duration, fmtDuration, fmtTime, overlapTitles, sortBlocks } from '../lib/time';
import { CATEGORIES, colors, fonts, safeBottom } from '../theme';
import type { Block, Day } from '../types';
import { DayNote } from './DayNote';
import { Btn } from './ui';

function BlockRow({
  block,
  warnings,
  onPress,
}: {
  block: Block;
  warnings: string[];
  onPress: () => void;
}) {
  const cat = CATEGORIES[block.category];
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${block.title}، ${fmtTime(block.start)} تا ${fmtTime(block.end)}`}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.inkSoft }]}
    >
      <View style={[styles.edge, { backgroundColor: cat.color }]} />
      <View style={styles.times}>
        <Text style={styles.start}>{fmtTime(block.start)}</Text>
        <Text style={styles.end}>{fmtTime(block.end)}</Text>
      </View>
      <View style={styles.body}>
        <Text style={styles.title}>{block.title}</Text>
        {block.note ? <Text style={styles.note}>{block.note}</Text> : null}
        <View style={styles.metaRow}>
          <View style={[styles.catPill, { backgroundColor: cat.color + '22' }]}>
            <Text style={[styles.catText, { color: cat.color }]}>{cat.label}</Text>
          </View>
          <Text style={styles.meta}>{fmtDuration(duration(block.start, block.end))}</Text>
          {block.flexible ? (
            <View style={styles.flex}>
              <View style={[styles.ring, { borderColor: cat.color }]} />
              <Text style={styles.meta}>منعطف</Text>
            </View>
          ) : null}
        </View>
        {warnings.map((w) => (
          <Text key={w} style={styles.warn}>
            {`این بازه با «${w}» همپوشانی دارد`}
          </Text>
        ))}
      </View>
    </Pressable>
  );
}

/** Mobile view: one day as a vertical timeline, the add button, then the day note. */
export function MobileDay({
  day,
  dayName,
  isToday,
  onOpen,
  onAdd,
  onNote,
}: {
  day: Day;
  dayName: string;
  isToday: boolean;
  onOpen: (block: Block) => void;
  onAdd: () => void;
  onNote: (text: string) => void;
}) {
  const sorted = sortBlocks(day.blocks);
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.head}>
        <Text style={styles.dayName}>{dayName}</Text>
        {isToday ? (
          <View style={styles.todayBadge}>
            <Text style={styles.today}>امروز</Text>
          </View>
        ) : null}
      </View>

      <View style={styles.list}>
        {sorted.length === 0 ? (
          <Text style={styles.empty}>هنوز فعالیتی برای این روز ثبت نشده است.</Text>
        ) : (
          sorted.map((b) => (
            <BlockRow
              key={b.id}
              block={b}
              warnings={overlapTitles(b, day.blocks)}
              onPress={() => onOpen(b)}
            />
          ))
        )}
      </View>

      <View style={styles.add}>
        <Btn label="+ افزودن فعالیت" onPress={onAdd} variant="primary" />
      </View>

      <View style={styles.noteWrap}>
        <DayNote value={day.note ?? ''} onChange={onNote} />
      </View>
      <View style={{ height: safeBottom }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 40 },
  head: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 12,
  },
  dayName: {
    fontFamily: fonts.black,
    fontSize: 28,
    lineHeight: 40,
    color: colors.ink,
  },
  todayBadge: {
    backgroundColor: colors.blue,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 20,
  },
  today: {
    fontFamily: fonts.medium,
    fontSize: 12,
    color: '#FFFFFF',
  },
  list: {
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  empty: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text2,
    paddingVertical: 28,
    paddingHorizontal: 16,
    textAlign: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  edge: { width: 4 },
  times: {
    width: 58,
    paddingVertical: 14,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  start: {
    fontFamily: fonts.bold,
    fontSize: 14,
    lineHeight: 22,
    color: colors.text,
  },
  end: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.text2,
  },
  body: { flex: 1, paddingVertical: 12, paddingEnd: 12, paddingStart: 4 },
  title: {
    fontFamily: fonts.bold,
    fontSize: 16,
    lineHeight: 26,
    color: colors.text,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 22,
    color: colors.text2,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 6,
  },
  catPill: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  catText: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  meta: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    color: colors.text2,
  },
  flex: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  ring: { width: 8, height: 8, borderRadius: 4, borderWidth: 1.5 },
  warn: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 20,
    color: colors.danger,
    marginTop: 4,
  },
  add: { marginTop: 18 },
  noteWrap: { marginTop: 28 },
});
