import React, { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { STEP, fmtTime, parseTime, snap, toEn, toFa } from '../lib/time';
import { colors, fonts } from '../theme';
import { FieldLabel } from './ui';

/**
 * 24-hour HH:MM field with Persian digits and five-minute steps.
 * Typing "1530", "۱۵:۳۰" or "15:30" all work; the value snaps to five minutes.
 */
export function TimeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (minutes: number) => void;
}) {
  const [text, setText] = useState(fmtTime(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) setText(fmtTime(value));
  }, [value, focused]);

  const commit = () => {
    const parsed = parseTime(text);
    if (parsed !== null) {
      const v = snap(parsed);
      onChange(v);
      setText(fmtTime(v));
    } else {
      setText(fmtTime(value));
    }
    setFocused(false);
  };

  const step = (delta: number) => onChange(snap(value + delta));

  return (
    <View style={styles.wrap}>
      <FieldLabel>{label}</FieldLabel>
      <View style={styles.row}>
        <Pressable
          onPress={() => step(-STEP)}
          accessibilityRole="button"
          accessibilityLabel={`${toFa(STEP)} دقیقه کمتر`}
          style={({ pressed }) => [styles.step, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.stepText}>−</Text>
        </Pressable>
        <TextInput
          value={text}
          onChangeText={(t) => setText(toFa(toEn(t)))}
          onFocus={() => setFocused(true)}
          onBlur={commit}
          onSubmitEditing={commit}
          inputMode="numeric"
          maxLength={5}
          selectTextOnFocus
          accessibilityLabel={label}
          style={styles.input}
        />
        <Pressable
          onPress={() => step(STEP)}
          accessibilityRole="button"
          accessibilityLabel={`${toFa(STEP)} دقیقه بیشتر`}
          style={({ pressed }) => [styles.step, pressed && { opacity: 0.6 }]}
        >
          <Text style={styles.stepText}>+</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1 },
  row: {
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.lineStrong,
  },
  step: {
    width: 44,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.inkSoft,
  },
  stepText: {
    fontFamily: fonts.bold,
    fontSize: 22,
    color: colors.ink,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: 48,
    backgroundColor: colors.surface,
    textAlign: 'center',
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
    paddingHorizontal: 4,
  },
});
