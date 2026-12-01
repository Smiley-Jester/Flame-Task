export type Category =
  | 'sleep'
  | 'study'
  | 'hack'
  | 'read'
  | 'family'
  | 'game'
  | 'media'
  | 'class'
  | 'sport'
  | 'free'
  | 'chore'
  | 'other';

export interface Block {
  id: string;
  title: string;
  /** minutes from midnight, 0..1439 */
  start: number;
  /** minutes from midnight, 0..1439. If end <= start the block crosses midnight. */
  end: number;
  category: Category;
  note?: string;
  /** approximate time, easy to move */
  flexible?: boolean;
}

export type DayId = 'sat' | 'sun' | 'mon' | 'tue' | 'wed' | 'thu' | 'fri';

export interface Day {
  id: DayId;
  blocks: Block[];
  note?: string;
}

export interface Week {
  days: Day[];
  version: 1;
}
