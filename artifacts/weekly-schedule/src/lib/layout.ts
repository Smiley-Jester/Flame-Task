import type { Block, Day } from '../types';
import { duration, toFa } from './time';

/** Pixels per minute in the desktop weekly grid. */
export const SCALE = 1;

export interface Axis {
  /** first minute shown (always on an hour) */
  origin: number;
  /** last minute shown, may exceed 1440 for blocks that run past midnight */
  end: number;
}

export interface Placed {
  block: Block;
  top: number;
  height: number;
  lane: number;
  lanes: number;
}

/** One shared time axis for all seven days so rows line up across columns. */
export function computeAxis(days: Day[]): Axis {
  const all = days.flatMap((d) => d.blocks);
  if (all.length === 0) return { origin: 360, end: 1800 };
  const minStart = Math.min(...all.map((b) => b.start));
  const maxEnd = Math.max(...all.map((b) => b.start + duration(b.start, b.end)));
  const origin = Math.floor(minStart / 60) * 60;
  let end = Math.ceil(maxEnd / 60) * 60;
  if (end - origin < 360) end = origin + 360;
  return { origin, end };
}

/** Hour marks for the axis: { minute, label } with Persian two-digit labels. */
export function hourMarks(axis: Axis): { minute: number; label: string }[] {
  const out: { minute: number; label: string }[] = [];
  for (let m = axis.origin; m <= axis.end; m += 60) {
    const h = Math.floor(m / 60) % 24;
    out.push({ minute: m, label: toFa(h < 10 ? '0' + h : String(h)) });
  }
  return out;
}

/** Positions one day's blocks on the axis; overlapping blocks share lanes. */
export function layoutDay(blocks: Block[], axis: Axis): Placed[] {
  const items = [...blocks]
    .sort((a, b) => a.start - b.start)
    .map((block) => {
      const s = block.start;
      const e = Math.min(s + duration(block.start, block.end), axis.end);
      return { block, s, e, lane: 0, lanes: 1 };
    });

  let cluster: typeof items = [];
  let laneEnds: number[] = [];
  let clusterEnd = -Infinity;

  const flush = () => {
    for (const it of cluster) it.lanes = Math.max(laneEnds.length, 1);
    cluster = [];
    laneEnds = [];
    clusterEnd = -Infinity;
  };

  for (const it of items) {
    if (it.s >= clusterEnd) flush();
    let lane = laneEnds.findIndex((end) => end <= it.s);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(it.e);
    } else {
      laneEnds[lane] = it.e;
    }
    it.lane = lane;
    cluster.push(it);
    clusterEnd = Math.max(clusterEnd, it.e);
  }
  flush();

  return items.map((it) => ({
    block: it.block,
    top: (it.s - axis.origin) * SCALE,
    height: Math.max(it.e - it.s, 5) * SCALE,
    lane: it.lane,
    lanes: it.lanes,
  }));
}
