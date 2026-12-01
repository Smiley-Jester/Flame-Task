import React, { useCallback, useState } from 'react';
import { StyleSheet, View, useWindowDimensions } from 'react-native';
import { Vazirmatn_400Regular } from '@expo-google-fonts/vazirmatn/400Regular';
import { Vazirmatn_500Medium } from '@expo-google-fonts/vazirmatn/500Medium';
import { Vazirmatn_700Bold } from '@expo-google-fonts/vazirmatn/700Bold';
import { Vazirmatn_800ExtraBold } from '@expo-google-fonts/vazirmatn/800ExtraBold';
import { useFonts } from '@expo-google-fonts/vazirmatn/useFonts';

import { BlockEditor } from './src/components/BlockEditor';
import { DayChips } from './src/components/DayChips';
import { DesktopWeek } from './src/components/DesktopWeek';
import { MobileDay } from './src/components/MobileDay';
import { SettingsSheet } from './src/components/SettingsSheet';
import { SleepBanner } from './src/components/SleepBanner';
import { createDefaultWeek } from './src/data/defaultWeek';
import { loadWeek, saveWeek } from './src/lib/storage';
import { sortBlocks } from './src/lib/time';
import { DAYS, DESKTOP_MIN_WIDTH, MOBILE_MAX_WIDTH, colors, todayIndex } from './src/theme';
import type { Block, Week } from './src/types';
import { setupWeb } from './src/web';

setupWeb();

interface EditorState {
  dayIndex: number;
  block: Block;
  isNew: boolean;
}

function newId(): string {
  return `b-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Vazirmatn_400Regular,
    Vazirmatn_500Medium,
    Vazirmatn_700Bold,
    Vazirmatn_800ExtraBold,
  });
  const { width } = useWindowDimensions();
  const isDesktop = width >= DESKTOP_MIN_WIDTH;

  const [week, setWeek] = useState<Week>(() => loadWeek());
  const [today] = useState(todayIndex);
  const [selected, setSelected] = useState(today);
  const [editor, setEditor] = useState<EditorState | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);

  /** Every change goes through here so it is written to localStorage immediately. */
  const commit = useCallback((next: Week) => {
    setWeek(next);
    saveWeek(next);
  }, []);

  const updateDay = (dayIndex: number, change: (day: Week['days'][number]) => Week['days'][number]) => {
    commit({ ...week, days: week.days.map((d, i) => (i === dayIndex ? change(d) : d)) });
  };

  const openBlock = (dayIndex: number, block: Block) => setEditor({ dayIndex, block, isNew: false });

  const openNew = (dayIndex: number) => {
    const sorted = sortBlocks(week.days[dayIndex].blocks);
    const last = sorted[sorted.length - 1];
    const start = last ? last.end : 8 * 60;
    const end = (start + 60) % 1440;
    setEditor({
      dayIndex,
      isNew: true,
      block: { id: newId(), title: '', start, end, category: 'other' },
    });
  };

  const saveBlock = (block: Block) => {
    if (!editor) return;
    updateDay(editor.dayIndex, (day) => {
      const exists = day.blocks.some((b) => b.id === block.id);
      return {
        ...day,
        blocks: exists
          ? day.blocks.map((b) => (b.id === block.id ? block : b))
          : [...day.blocks, block],
      };
    });
    setEditor(null);
  };

  const deleteBlock = () => {
    if (!editor) return;
    const id = editor.block.id;
    updateDay(editor.dayIndex, (day) => ({ ...day, blocks: day.blocks.filter((b) => b.id !== id) }));
    setEditor(null);
  };

  const setNote = (dayIndex: number, text: string) =>
    updateDay(dayIndex, (day) => {
      const next = { ...day };
      if (text) next.note = text;
      else delete next.note;
      return next;
    });

  if (!fontsLoaded && !fontError) {
    return <View style={styles.root} />;
  }

  const sleepBlock =
    week.days[selected].blocks.find((b) => b.category === 'sleep') ??
    week.days.flatMap((d) => d.blocks).find((b) => b.category === 'sleep');

  return (
    <View style={styles.root}>
      <View style={[styles.frame, isDesktop ? styles.frameDesktop : styles.frameMobile]}>
        <SleepBanner block={sleepBlock} onOpenSettings={() => setSettingsOpen(true)} />

        {isDesktop ? (
          <DesktopWeek
            week={week}
            selected={selected}
            today={today}
            onSelect={setSelected}
            onOpen={openBlock}
            onAdd={openNew}
            onNote={setNote}
          />
        ) : (
          <>
            <DayChips selected={selected} today={today} onSelect={setSelected} />
            <MobileDay
              key={week.days[selected].id}
              day={week.days[selected]}
              dayName={DAYS[selected].name}
              isToday={selected === today}
              onOpen={(b) => openBlock(selected, b)}
              onAdd={() => openNew(selected)}
              onNote={(t) => setNote(selected, t)}
            />
          </>
        )}
      </View>

      {editor ? (
        <BlockEditor
          key={editor.block.id}
          dayName={DAYS[editor.dayIndex].name}
          initial={editor.block}
          isNew={editor.isNew}
          dayBlocks={week.days[editor.dayIndex].blocks}
          isDesktop={isDesktop}
          onSave={saveBlock}
          onDelete={deleteBlock}
          onClose={() => setEditor(null)}
        />
      ) : null}

      {settingsOpen ? (
        <SettingsSheet
          week={week}
          isDesktop={isDesktop}
          onReset={() => commit(createDefaultWeek())}
          onImport={(w) => commit(w)}
          onClose={() => setSettingsOpen(false)}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  frame: { flex: 1, width: '100%', alignSelf: 'center', backgroundColor: colors.bg },
  frameMobile: { maxWidth: MOBILE_MAX_WIDTH },
  frameDesktop: { maxWidth: 1480 },
});
