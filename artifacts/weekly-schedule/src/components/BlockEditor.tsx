import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import {
  crossesMidnight,
  duration,
  fmtDuration,
  overlapTitles,
} from '../lib/time';
import { CATEGORIES, CATEGORY_ORDER, colors, fonts, safeBottom } from '../theme';
import type { Block, Category } from '../types';
import { TimeField } from './TimeField';
import { Btn, ConfirmBox, FieldLabel } from './ui';

/** Add / edit sheet. Mounted only while open, so its state always starts from `initial`. */
export function BlockEditor({
  dayName,
  initial,
  isNew,
  dayBlocks,
  isDesktop,
  onSave,
  onDelete,
  onClose,
}: {
  dayName: string;
  initial: Block;
  isNew: boolean;
  dayBlocks: Block[];
  isDesktop: boolean;
  onSave: (block: Block) => void;
  onDelete: () => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState(initial.title);
  const [start, setStart] = useState(initial.start);
  const [end, setEnd] = useState(initial.end);
  const [note, setNote] = useState(initial.note ?? '');
  const [category, setCategory] = useState<Category>(initial.category);
  const [flexible, setFlexible] = useState(!!initial.flexible);
  const [error, setError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const draft: Block = { id: initial.id, title: title.trim(), start, end, category };
  if (note.trim()) draft.note = note.trim();
  if (flexible) draft.flexible = true;

  const clashes = overlapTitles(draft, dayBlocks);

  const save = () => {
    if (!draft.title) {
      setError('عنوان فعالیت را وارد کنید.');
      return;
    }
    onSave(draft);
  };

  return (
    <Modal transparent animationType="fade" visible onRequestClose={onClose}>
      <View style={[styles.root, isDesktop ? styles.rootDesktop : styles.rootMobile]}>
        <View style={[styles.sheet, isDesktop ? styles.sheetDesktop : styles.sheetMobile]}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.content}
          >
            <Text style={styles.heading}>{isNew ? 'فعالیت جدید' : 'ویرایش فعالیت'}</Text>
            <Text style={styles.sub}>{dayName}</Text>

            <View style={styles.field}>
              <FieldLabel>عنوان</FieldLabel>
              <TextInput
                value={title}
                onChangeText={(t) => {
                  setTitle(t);
                  if (error) setError('');
                }}
                placeholder="عنوان فعالیت"
                placeholderTextColor={colors.text2}
                accessibilityLabel="عنوان فعالیت"
                style={styles.input}
              />
              {error ? <Text style={styles.error}>{error}</Text> : null}
            </View>

            <View style={styles.times}>
              <TimeField label="شروع" value={start} onChange={setStart} />
              <TimeField label="پایان" value={end} onChange={setEnd} />
            </View>
            <Text style={styles.hint}>
              {`مدت: ${fmtDuration(duration(start, end))}`}
              {crossesMidnight(start, end) ? ' — از نیمه‌شب می‌گذرد' : ''}
            </Text>
            {clashes.map((c) => (
              <Text key={c} style={styles.warn}>
                {`این بازه با «${c}» همپوشانی دارد`}
              </Text>
            ))}

            <View style={styles.field}>
              <FieldLabel>یادداشت</FieldLabel>
              <TextInput
                value={note}
                onChangeText={setNote}
                multiline
                placeholder="یادداشت (اختیاری)"
                placeholderTextColor={colors.text2}
                accessibilityLabel="یادداشت فعالیت"
                textAlignVertical="top"
                style={[styles.input, styles.noteInput]}
              />
            </View>

            <View style={styles.field}>
              <FieldLabel>دسته</FieldLabel>
              <View style={styles.cats}>
                {CATEGORY_ORDER.map((id) => {
                  const on = id === category;
                  return (
                    <Pressable
                      key={id}
                      onPress={() => setCategory(id)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: on }}
                      style={[styles.cat, on && styles.catOn]}
                    >
                      <View style={[styles.dot, { backgroundColor: CATEGORIES[id].color }]} />
                      <Text style={[styles.catText, on && styles.catTextOn]}>
                        {CATEGORIES[id].label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            <Pressable
              onPress={() => setFlexible((v) => !v)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: flexible }}
              style={styles.flexRow}
            >
              <View style={[styles.box, flexible && styles.boxOn]}>
                {flexible ? <View style={styles.boxMark} /> : null}
              </View>
              <Text style={styles.flexText}>زمان تقریبی و منعطف</Text>
            </Pressable>

            <View style={styles.actions}>
              <Btn label="ذخیره" variant="primary" onPress={save} flex={2} />
              <Btn label="انصراف" onPress={onClose} flex={1} />
              {!isNew ? (
                <Btn
                  label="حذف"
                  variant="dangerOutline"
                  onPress={() => setConfirmDelete(true)}
                  flex={1}
                />
              ) : null}
            </View>
            <View style={{ height: safeBottom }} />
          </ScrollView>
        </View>

        {confirmDelete ? (
          <ConfirmBox
            title="این فعالیت حذف شود؟"
            body={`«${initial.title || draft.title}» از برنامهٔ ${dayName} برداشته می‌شود.`}
            confirmLabel="حذف"
            danger
            onConfirm={onDelete}
            onCancel={() => setConfirmDelete(false)}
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
    maxWidth: 520,
    maxHeight: '94%',
    backgroundColor: colors.surface,
  },
  sheetMobile: {
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  sheetDesktop: { borderRadius: 14 },
  content: {
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 20,
  },
  heading: {
    fontFamily: fonts.black,
    fontSize: 22,
    lineHeight: 34,
    color: colors.ink,
  },
  sub: {
    fontFamily: fonts.medium,
    fontSize: 14,
    color: colors.text2,
    marginBottom: 14,
  },
  field: { marginTop: 14 },
  input: {
    minHeight: 48,
    borderWidth: 1,
    borderColor: colors.lineStrong,
    borderRadius: 10,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontFamily: fonts.regular,
    fontSize: 16,
    color: colors.text,
  },
  noteInput: { minHeight: 88, lineHeight: 26 },
  times: { flexDirection: 'row', gap: 14, marginTop: 14 },
  hint: {
    fontFamily: fonts.regular,
    fontSize: 13,
    color: colors.text2,
    marginTop: 8,
  },
  warn: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 22,
    color: colors.danger,
    marginTop: 4,
  },
  error: {
    fontFamily: fonts.medium,
    fontSize: 13,
    color: colors.danger,
    marginTop: 6,
  },
  cats: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    paddingHorizontal: 12,
    minHeight: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: colors.line,
    backgroundColor: colors.surface,
  },
  catOn: {
    borderColor: colors.ink,
    backgroundColor: colors.inkSoft,
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  catText: {
    fontFamily: fonts.regular,
    fontSize: 14,
    color: colors.text,
  },
  catTextOn: {
    fontFamily: fonts.bold,
    color: colors.ink,
  },
  flexRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
    minHeight: 36,
  },
  box: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: colors.lineStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  boxMark: {
    width: 10,
    height: 10,
    borderRadius: 2,
    backgroundColor: '#FFFFFF',
  },
  flexText: {
    fontFamily: fonts.regular,
    fontSize: 15,
    color: colors.text,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 24,
  },
});
