import React from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';

import { duration, fmtDuration, fmtTime } from '../lib/time';
import { MOBILE_MAX_WIDTH, colors, fonts, safeTop } from '../theme';
import type { Block } from '../types';
import { Moon } from './ui';

/**
 * Pinned at the very top. Everything shown is read straight from the real
 * sleep block, so editing that block updates the banner at once.
 */
export function SleepBanner({
  block,
  onOpenSettings,
}: {
  block: Block | undefined;
  onOpenSettings: () => void;
}) {
  const { width } = useWindowDimensions();
  // About 40px; on narrow phones the size scales down so the line never wraps.
  const usable = Math.min(width, MOBILE_MAX_WIDTH) - 40;
  const fontSize = Math.max(24, Math.min(36, Math.floor(usable / 11)));

  const headline = block
    ? `خواب — ${fmtTime(block.start)} تا ${fmtTime(block.end)}`
    : 'خواب — تنظیم نشده';
  const length = block ? fmtDuration(duration(block.start, block.end)) : '';

  return (
    <View style={styles.outer}>
      <View style={styles.inner}>
        <View style={styles.top}>
          <View style={styles.meta}>
            <Moon size={16} color="#FFFFFF" bg={colors.ink} />
            {length ? <Text style={styles.length}>{length}</Text> : null}
          </View>
          <Pressable
            onPress={onOpenSettings}
            accessibilityRole="button"
            accessibilityLabel="تنظیمات"
            hitSlop={10}
            style={({ pressed }) => [styles.settings, pressed && { opacity: 0.7 }]}
          >
            <Text style={styles.settingsText}>تنظیمات</Text>
          </Pressable>
        </View>
        <Text style={[styles.headline, { fontSize, lineHeight: Math.round(fontSize * 1.3) }]}>
          {headline}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: { backgroundColor: colors.ink, paddingTop: safeTop },
  inner: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
  top: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  length: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.onInkSoft,
  },
  settings: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(199,210,254,0.4)',
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  settingsText: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.onInkSoft,
  },
  headline: {
    fontFamily: fonts.black,
    color: '#FFFFFF',
    marginTop: 4,
  },
});
