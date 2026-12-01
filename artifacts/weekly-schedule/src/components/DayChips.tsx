import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { DAYS, colors, fonts } from '../theme';

/** Seven compact day chips, Saturday first (rightmost in RTL). */
export function DayChips({
  selected,
  today,
  onSelect,
}: {
  selected: number;
  today: number;
  onSelect: (index: number) => void;
}) {
  return (
    <View style={styles.row} accessibilityRole="tablist">
      {DAYS.map((d, i) => {
        const on = i === selected;
        const isToday = i === today;
        return (
          <Pressable
            key={d.id}
            onPress={() => onSelect(i)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={d.name}
            style={styles.cell}
          >
            <View style={[styles.chip, on && styles.chipOn, isToday && !on && styles.chipToday]}>
              <Text style={[styles.letter, on && styles.letterOn]}>{d.short}</Text>
            </View>
            <View style={[styles.dot, isToday && styles.dotOn]} />
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    paddingHorizontal: 10,
    paddingTop: 12,
    paddingBottom: 6,
    backgroundColor: colors.bg,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  cell: { flex: 1, alignItems: 'center', paddingVertical: 2 },
  chip: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipOn: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  chipToday: {
    borderColor: colors.blue,
  },
  letter: {
    fontFamily: fonts.bold,
    fontSize: 17,
    color: colors.text2,
  },
  letterOn: { color: '#FFFFFF' },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 5,
    backgroundColor: 'transparent',
  },
  dotOn: { backgroundColor: colors.blue },
});
