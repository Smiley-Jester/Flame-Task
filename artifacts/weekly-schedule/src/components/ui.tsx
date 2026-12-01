import React from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, fonts } from '../theme';

type Variant = 'primary' | 'secondary' | 'danger' | 'dangerOutline';

export function Btn({
  label,
  onPress,
  variant = 'secondary',
  flex,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: Variant;
  flex?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const filled = variant === 'primary' || variant === 'danger';
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ pressed }) => [
        styles.btn,
        variant === 'primary' && styles.btnPrimary,
        variant === 'danger' && styles.btnDanger,
        variant === 'dangerOutline' && styles.btnDangerOutline,
        flex !== undefined && { flex },
        pressed && { opacity: 0.8 },
        style,
      ]}
    >
      <Text
        style={[
          styles.btnText,
          filled && { color: '#FFFFFF' },
          variant === 'dangerOutline' && { color: colors.danger },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function FieldLabel({ children }: { children: string }) {
  return <Text style={styles.fieldLabel}>{children}</Text>;
}

/** Confirmation panel drawn over the surrounding modal (no native alert on the web). */
export function ConfirmBox({
  title,
  body,
  confirmLabel,
  danger,
  onConfirm,
  onCancel,
}: {
  title: string;
  body?: string;
  confirmLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <View style={styles.overlay} accessibilityViewIsModal>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{title}</Text>
        {body ? <Text style={styles.cardBody}>{body}</Text> : null}
        <View style={styles.cardRow}>
          <Btn
            label={confirmLabel}
            onPress={onConfirm}
            variant={danger ? 'danger' : 'primary'}
            flex={1}
          />
          <Btn label="انصراف" onPress={onCancel} flex={1} />
        </View>
      </View>
    </View>
  );
}

/** Crescent moon drawn from two circles; `bg` must match the surface behind it. */
export function Moon({ size, color, bg }: { size: number; color: string; bg: string }) {
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden>
      <View
        style={{
          position: 'absolute',
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        }}
      />
      <View
        style={{
          position: 'absolute',
          width: size * 0.82,
          height: size * 0.82,
          borderRadius: size * 0.41,
          backgroundColor: bg,
          top: -size * 0.12,
          left: -size * 0.16,
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  btn: {
    minHeight: 48,
    paddingHorizontal: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnPrimary: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  btnDanger: {
    backgroundColor: colors.danger,
    borderColor: colors.danger,
  },
  btnDangerOutline: {
    borderColor: colors.danger,
  },
  btnText: {
    fontFamily: fonts.bold,
    fontSize: 15,
    color: colors.ink,
  },
  fieldLabel: {
    fontFamily: fonts.bold,
    fontSize: 13,
    color: colors.text2,
    marginBottom: 6,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(30,58,95,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    width: '100%',
    maxWidth: 360,
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 22,
  },
  cardTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    color: colors.text,
  },
  cardBody: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 26,
    color: colors.text,
    marginTop: 8,
  },
  cardRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 22,
  },
});
