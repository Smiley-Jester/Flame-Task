import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { exportJson, pickJsonFile } from '../lib/files';
import { parseWeek, serializeWeek } from '../lib/storage';
import { colors, fonts, safeBottom } from '../theme';
import type { Week } from '../types';
import { Btn, ConfirmBox } from './ui';

type Confirm = { kind: 'reset' } | { kind: 'import'; week: Week } | null;
type Status = { ok: boolean; text: string } | null;

export function SettingsSheet({
  week,
  isDesktop,
  onReset,
  onImport,
  onClose,
}: {
  week: Week;
  isDesktop: boolean;
  onReset: () => void;
  onImport: (week: Week) => void;
  onClose: () => void;
}) {
  const [confirm, setConfirm] = useState<Confirm>(null);
  const [status, setStatus] = useState<Status>(null);

  const doExport = async () => {
    try {
      await exportJson(serializeWeek(week), 'weekly-schedule.json');
      setStatus({ ok: true, text: 'فایل پشتیبان ساخته شد.' });
    } catch {
      setStatus({ ok: false, text: 'خروجی گرفتن انجام نشد.' });
    }
  };

  const doImport = async () => {
    setStatus(null);
    const text = await pickJsonFile();
    if (text === null) return;
    const result = parseWeek(text);
    if (!result.ok) {
      setStatus({ ok: false, text: result.reason });
      return;
    }
    setConfirm({ kind: 'import', week: result.week });
  };

  const rows: { label: string; hint: string; onPress: () => void }[] = [
    {
      label: 'خروجی گرفتن',
      hint: 'ذخیرهٔ همهٔ برنامه و یادداشت‌ها در یک فایل',
      onPress: doExport,
    },
    {
      label: 'بازیابی از فایل',
      hint: 'جایگزینی برنامه با فایلی که قبلاً ذخیره کرده‌اید',
      onPress: doImport,
    },
    {
      label: 'بازنشانی به برنامه پیشفرض',
      hint: 'همهٔ تغییرات شما پاک می‌شود',
      onPress: () => setConfirm({ kind: 'reset' }),
    },
  ];

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <View style={[styles.root, isDesktop ? styles.rootDesktop : styles.rootMobile]}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={onClose}
          accessibilityLabel="بستن"
        />
        <View style={[styles.sheet, isDesktop ? styles.sheetDesktop : styles.sheetMobile]}>
          <Text style={styles.heading}>تنظیمات</Text>

          <View style={styles.list}>
            {rows.map((r) => (
              <Pressable
                key={r.label}
                onPress={r.onPress}
                accessibilityRole="button"
                style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.inkSoft }]}
              >
                <Text
                  style={[
                    styles.rowLabel,
                    r.label.startsWith('بازنشانی') && { color: colors.danger },
                  ]}
                >
                  {r.label}
                </Text>
                <Text style={styles.rowHint}>{r.hint}</Text>
              </Pressable>
            ))}
          </View>

          {status ? (
            <Text style={[styles.status, { color: status.ok ? colors.success : colors.danger }]}>
              {status.text}
            </Text>
          ) : null}

          <View style={{ marginTop: 18 }}>
            <Btn label="بستن" onPress={onClose} />
          </View>
          <View style={{ height: safeBottom }} />
        </View>

        {confirm?.kind === 'reset' ? (
          <ConfirmBox
            title="بازنشانی برنامه؟"
            body="همهٔ فعالیت‌ها و یادداشت‌ها به برنامهٔ پیش‌فرض برمی‌گردند و تغییرات شما از بین می‌رود."
            confirmLabel="بازنشانی"
            danger
            onConfirm={() => {
              onReset();
              setConfirm(null);
              setStatus({ ok: true, text: 'برنامه به حالت پیش‌فرض برگشت.' });
            }}
            onCancel={() => setConfirm(null)}
          />
        ) : null}

        {confirm?.kind === 'import' ? (
          <ConfirmBox
            title="جایگزین شود؟"
            body="فایل معتبر است. با ادامه، برنامهٔ فعلی با محتوای فایل جایگزین می‌شود."
            confirmLabel="جایگزین کن"
            onConfirm={() => {
              onImport(confirm.week);
              setConfirm(null);
              setStatus({ ok: true, text: 'برنامه از فایل بازیابی شد.' });
            }}
            onCancel={() => setConfirm(null)}
          />
        ) : null}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: 'rgba(30,58,95,0.5)',
    alignItems: 'center',
  },
  rootMobile: { justifyContent: 'flex-end' },
  rootDesktop: { justifyContent: 'center' },
  sheet: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: colors.surface,
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 20,
  },
  sheetMobile: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  sheetDesktop: { borderRadius: 14 },
  heading: {
    fontFamily: fonts.black,
    fontSize: 22,
    lineHeight: 34,
    color: colors.ink,
  },
  list: {
    marginTop: 12,
    borderRadius: 12,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.line,
  },
  row: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: colors.line,
  },
  rowLabel: {
    fontFamily: fonts.bold,
    fontSize: 16,
    color: colors.text,
  },
  rowHint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text2,
    marginTop: 3,
  },
  status: {
    fontFamily: fonts.medium,
    fontSize: 14,
    marginTop: 14,
    textAlign: 'center',
  },
});
