import type { GameState } from './gameState';

export type ThemeSetting = 'system' | 'light' | 'sepia' | 'dark';
export type FontSizeSetting = 'small' | 'medium' | 'large';
export type FontFamilySetting = 'serif' | 'sans';

export interface UserSettings {
  theme: ThemeSetting;
  fontSize: FontSizeSetting;
  fontFamily: FontFamilySetting;
  showHints: boolean;
  reduceMotion: boolean;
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

export type SaveParseResult =
  | {
      ok: true;
      state: GameState;
      warnings: string[];
      migratedFrom?: number;
    }
  | {
      ok: false;
      error: string;
      issues: string[];
    };

export type SaveSlotEntry =
  | { status: 'empty'; slotIndex: number }
  | {
      status: 'valid';
      slotIndex: number;
      slot: SaveSlot;
      warnings: string[];
      migratedFrom?: number;
    }
  | {
      status: 'corrupted';
      slotIndex: number;
      rawPayload: string;
      error: string;
      issues: string[];
    };

export interface CorruptBackupEntry {
  source: 'autosave' | 'checkpoint';
  capturedAt: string;
  rawPayload: string;
  error: string;
  issues: string[];
}

export interface StoredLoadResult {
  state: GameState | null;
  warnings: string[];
  migratedFrom?: number;
  quarantined?: CorruptBackupEntry;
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
