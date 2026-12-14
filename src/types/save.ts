import type { GameState } from './gameState';

export type ThemeSetting = 'system' | 'light' | 'sepia' | 'dark';
export type FontSizeSetting = 'small' | 'medium' | 'large';
export type FontFamilySetting = 'serif' | 'sans';

export interface UserSettings {
  theme: ThemeSetting;
  fontSize: FontSizeSetting;
  fontFamily: FontFamilySetting;
  showHints: boolean;
}

export interface SaveSlot {
  slotId: string;
  label: string;
  savedAt: string;
  chapterTitle: string;
  alias: string;
  alignmentPath: string;
  state: GameState;
}

export interface HistoryEntry {
  state: GameState;
  label: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  points: number;
  hidden?: boolean;
  check: (state: GameState) => boolean;
}
