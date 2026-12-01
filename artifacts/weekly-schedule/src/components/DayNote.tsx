import React from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, fonts } from '../theme';

/** «یادداشت روز» — saved on every keystroke by the parent. */
export function DayNote({
  value,
  onChange,
  minHeight = 96,
}: {
  value: string;
  onChange: (text: string) => void;
  minHeight?: number;
}) {
  return (
    <View>
      <Text style={styles.title}>یادداشت روز</Text>
      <TextInput
        value={value}
        onChangeText={onChange}
        multiline
        placeholder="چیزی برای این روز بنویسید…"
        placeholderTextColor={colors.text2}
        accessibilityLabel="یادداشت روز"
        textAlignVertical="top"
        style={[styles.input, { minHeight }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.text2,
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: 10,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 26,
    color: colors.text,
  },
});
