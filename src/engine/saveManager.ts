import type { GameState } from '../types/gameState';
import type { SaveSlot, UserSettings } from '../types/save';
import { GAME_STATE_VERSION, cloneGameState } from './initialState';

const AUTOSAVE_KEY = 'ascendant_autosave_v1';
const SLOTS_KEY = 'ascendant_slots_v1';
const CHECKPOINT_KEY = 'ascendant_checkpoint_v1';
const SETTINGS_KEY = 'ascendant_settings_v1';
const GLOBAL_ACHIEVEMENTS_KEY = 'ascendant_achievements_v1';

export const MANUAL_SLOT_COUNT = 6;

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  fontSize: 'medium',
  fontFamily: 'serif',
  showHints: true,
};

function safeStorageGet(key: string): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeStorageSet(key: string, value: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, value);
  } catch {
    // Storage quota or private mode fallback: keep running in memory.
  }
}

function safeStorageRemove(key: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(key);
  } catch {
    // Ignore storage removal failure.
  }
}

export function isValidGameState(raw: unknown): raw is GameState {
  if (!raw || typeof raw !== 'object') return false;
  const candidate = raw as Partial<GameState>;
  return (
    typeof candidate.version === 'number' &&
    typeof candidate.currentSceneId === 'string' &&
    typeof candidate.hp === 'number' &&
    typeof candidate.maxHp === 'number' &&
    candidate.attributes !== undefined &&
    candidate.skills !== undefined &&
    candidate.powers !== undefined &&
    candidate.civilian !== undefined
  );
}

export function saveAutoSave(state: GameState): void {
  safeStorageSet(AUTOSAVE_KEY, JSON.stringify(state));
}

export function loadAutoSave(): GameState | null {
  const raw = safeStorageGet(AUTOSAVE_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isValidGameState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function clearAutoSave(): void {
  safeStorageRemove(AUTOSAVE_KEY);
}

export function saveChapterCheckpoint(state: GameState): void {
  safeStorageSet(CHECKPOINT_KEY, JSON.stringify(state));
}

export function loadChapterCheckpoint(): GameState | null {
  const raw = safeStorageGet(CHECKPOINT_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    return isValidGameState(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function listSaveSlots(): Array<SaveSlot | null> {
  const raw = safeStorageGet(SLOTS_KEY);
  const empty: Array<SaveSlot | null> = Array.from({ length: MANUAL_SLOT_COUNT }, () => null);
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return empty;
    return empty.map((_, idx) => {
      const item = parsed[idx];
      if (item && typeof item === 'object' && isValidGameState((item as SaveSlot).state)) {
        return item as SaveSlot;
      }
      return null;
    });
  } catch {
    return empty;
  }
}

export function writeSaveSlot(slotIndex: number, state: GameState, customLabel?: string): SaveSlot[] {
  const slots = listSaveSlots();
  if (slotIndex < 0 || slotIndex >= MANUAL_SLOT_COUNT) {
    return slots.filter((s): s is SaveSlot => s !== null);
  }
  const label =
    customLabel?.trim() ||
    `${state.civilian.alias !== 'Unmasked' ? state.civilian.alias : state.civilian.firstName} — ${state.chapterTitle}`;
  slots[slotIndex] = {
    slotId: `slot_${slotIndex + 1}`,
    label,
    savedAt: new Date().toISOString(),
    chapterTitle: state.chapterTitle,
    alias: state.civilian.alias,
    alignmentPath: state.alignmentPath,
    state: cloneGameState(state),
  };
  safeStorageSet(SLOTS_KEY, JSON.stringify(slots));
  return slots.filter((s): s is SaveSlot => s !== null);
}

export function deleteSaveSlot(slotIndex: number): void {
  const slots = listSaveSlots();
  if (slotIndex < 0 || slotIndex >= MANUAL_SLOT_COUNT) return;
  slots[slotIndex] = null;
  safeStorageSet(SLOTS_KEY, JSON.stringify(slots));
}

export function exportSaveToJson(state: GameState): string {
  return JSON.stringify(
    {
      format: 'ascendant-neo-metropolis-save',
      version: GAME_STATE_VERSION,
      exportedAt: new Date().toISOString(),
      state,
    },
    null,
    2,
  );
}

export function importSaveFromJson(jsonText: string): { ok: true; state: GameState } | { ok: false; error: string } {
  try {
    const parsed: unknown = JSON.parse(jsonText);
    if (isValidGameState(parsed)) {
      return { ok: true, state: parsed };
    }
    if (parsed && typeof parsed === 'object' && 'state' in parsed) {
      const inner = (parsed as { state: unknown }).state;
      if (isValidGameState(inner)) {
        return { ok: true, state: inner };
      }
    }
    return { ok: false, error: 'File does not contain a valid Ascendant: Neo-Metropolis save.' };
  } catch {
    return { ok: false, error: 'Invalid JSON syntax.' };
  }
}

export function loadSettings(): UserSettings {
  const raw = safeStorageGet(SETTINGS_KEY);
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const parsed = JSON.parse(raw) as Partial<UserSettings>;
    return {
      theme: parsed.theme ?? DEFAULT_SETTINGS.theme,
      fontSize: parsed.fontSize ?? DEFAULT_SETTINGS.fontSize,
      fontFamily: parsed.fontFamily ?? DEFAULT_SETTINGS.fontFamily,
      showHints: typeof parsed.showHints === 'boolean' ? parsed.showHints : DEFAULT_SETTINGS.showHints,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: UserSettings): void {
  safeStorageSet(SETTINGS_KEY, JSON.stringify(settings));
}

export function loadGlobalAchievements(): string[] {
  const raw = safeStorageGet(GLOBAL_ACHIEVEMENTS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
  } catch {
    return [];
  }
}

export function saveGlobalAchievements(ids: string[]): void {
  const unique = Array.from(new Set(ids));
  safeStorageSet(GLOBAL_ACHIEVEMENTS_KEY, JSON.stringify(unique));
}
