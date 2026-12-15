import type { GameState } from '../../types/gameState';
import type {
  SaveParseResult,
  SaveSlot,
  SaveSlotEntry,
  StoredLoadResult,
  UserSettings,
} from '../../types/save';
import { GAME_STATE_VERSION, cloneGameState } from '../initialState';
import { migrateRawSave } from './migrations';
import { getDefaultReferenceContext, sanitizeAndRecoverGameState, type SaveReferenceContext } from './sanitize';
import {
  ExportedSaveEnvelopeSchema,
  GameStateSchema,
  SaveSlotMetadataSchema,
  UserSettingsSchema,
  asTypedGameState,
  formatZodIssues,
} from './schema';
import {
  AUTOSAVE_KEY,
  CHECKPOINT_KEY,
  GLOBAL_ACHIEVEMENTS_KEY,
  MANUAL_SLOT_COUNT,
  SETTINGS_KEY,
  SLOTS_KEY,
  clearCorruptBackup,
  getCorruptBackup,
  quarantineCorruptSave,
  safeStorageGet,
  safeStorageRemove,
  safeStorageSet,
} from './storage';

export { MANUAL_SLOT_COUNT, getCorruptBackup, clearCorruptBackup };
export type { SaveReferenceContext };

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'system',
  fontSize: 'medium',
  fontFamily: 'serif',
  showHints: false,
  reduceMotion: false,
};

/**
 * Core pipeline:
 * Unwrap envelope (if present) -> Version check & sequential migrations ->
 * Strict Zod deep validation -> Domain clamping/re-sync & Smart Referential Recovery.
 */
export function parseAndRecoverSave(
  raw: unknown,
  refs?: SaveReferenceContext,
): SaveParseResult {
  let candidate: unknown = raw;

  // Support both exported envelope { format, version, state } and raw GameState objects
  if (raw && typeof raw === 'object' && !Array.isArray(raw) && 'state' in raw) {
    const envCheck = ExportedSaveEnvelopeSchema.safeParse(raw);
    if (envCheck.success) {
      candidate = envCheck.data.state;
    } else if ('format' in raw) {
      return {
        ok: false,
        error: 'Invalid save file envelope.',
        issues: formatZodIssues(envCheck.error),
      };
    } else {
      candidate = (raw as { state: unknown }).state;
    }
  }

  const migrated = migrateRawSave(candidate);
  if (!migrated.ok) {
    return migrated;
  }

  const parsed = GameStateSchema.safeParse(migrated.data);
  if (!parsed.success) {
    const issues = formatZodIssues(parsed.error);
    return {
      ok: false,
      error: `Save validation failed (${issues.length} issue${issues.length === 1 ? '' : 's'}).`,
      issues,
    };
  }

  const sanitized = sanitizeAndRecoverGameState(
    asTypedGameState(parsed.data),
    refs ?? getDefaultReferenceContext(),
  );

  return {
    ok: true,
    state: sanitized.state,
    warnings: [...migrated.warnings, ...sanitized.warnings],
    migratedFrom: migrated.migratedFrom,
  };
}

/**
 * Strict type guard backed by the full Zod schema + migration pipeline.
 */
export function isValidGameState(raw: unknown): raw is GameState {
  const result = parseAndRecoverSave(raw);
  return result.ok;
}

export function saveAutoSave(state: GameState): void {
  safeStorageSet(AUTOSAVE_KEY, JSON.stringify(state));
}

export function loadAutoSaveResult(refs?: SaveReferenceContext): StoredLoadResult {
  const raw = safeStorageGet(AUTOSAVE_KEY);
  if (!raw) return { state: null, warnings: [] };

  try {
    const parsed: unknown = JSON.parse(raw);
    const result = parseAndRecoverSave(parsed, refs);
    if (result.ok) {
      // Persist upgraded/sanitized auto-save cleanly if migrated
      if (result.migratedFrom !== undefined) {
        saveAutoSave(result.state);
      }
      return {
        state: result.state,
        warnings: result.warnings,
        migratedFrom: result.migratedFrom,
      };
    }
    const quarantined = quarantineCorruptSave('autosave', raw, result.error, result.issues);
    return { state: null, warnings: [], quarantined };
  } catch {
    const quarantined = quarantineCorruptSave(
      'autosave',
      raw,
      'Corrupted auto-save JSON syntax.',
      ['(root): Invalid JSON'],
    );
    return { state: null, warnings: [], quarantined };
  }
}

export function loadAutoSave(): GameState | null {
  return loadAutoSaveResult().state;
}

export function clearAutoSave(): void {
  safeStorageRemove(AUTOSAVE_KEY);
}

export function saveChapterCheckpoint(state: GameState): void {
  safeStorageSet(CHECKPOINT_KEY, JSON.stringify(state));
}

export function loadChapterCheckpointResult(refs?: SaveReferenceContext): StoredLoadResult {
  const raw = safeStorageGet(CHECKPOINT_KEY);
  if (!raw) return { state: null, warnings: [] };

  try {
    const parsed: unknown = JSON.parse(raw);
    const result = parseAndRecoverSave(parsed, refs);
    if (result.ok) {
      return {
        state: result.state,
        warnings: result.warnings,
        migratedFrom: result.migratedFrom,
      };
    }
    const quarantined = quarantineCorruptSave('checkpoint', raw, result.error, result.issues);
    return { state: null, warnings: [], quarantined };
  } catch {
    const quarantined = quarantineCorruptSave(
      'checkpoint',
      raw,
      'Corrupted chapter checkpoint JSON syntax.',
      ['(root): Invalid JSON'],
    );
    return { state: null, warnings: [], quarantined };
  }
}

export function loadChapterCheckpoint(): GameState | null {
  return loadChapterCheckpointResult().state;
}

function readRawSlotArray(): unknown[] {
  const raw = safeStorageGet(SLOTS_KEY);
  const empty: unknown[] = Array.from({ length: MANUAL_SLOT_COUNT }, () => null);
  if (!raw) return empty;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return empty;
    return empty.map((_, idx) => parsed[idx] ?? null);
  } catch {
    return empty;
  }
}

export function listSaveSlotEntries(refs?: SaveReferenceContext): SaveSlotEntry[] {
  const rawSlots = readRawSlotArray();
  return rawSlots.map((item, slotIndex): SaveSlotEntry => {
    if (item === null || item === undefined) {
      return { status: 'empty', slotIndex };
    }
    const metaCheck = SaveSlotMetadataSchema.safeParse(item);
    if (!metaCheck.success) {
      return {
        status: 'corrupted',
        slotIndex,
        rawPayload: JSON.stringify(item, null, 2),
        error: 'Corrupted save slot metadata.',
        issues: formatZodIssues(metaCheck.error),
      };
    }

    const stateResult = parseAndRecoverSave(metaCheck.data.state, refs);
    if (!stateResult.ok) {
      return {
        status: 'corrupted',
        slotIndex,
        rawPayload: JSON.stringify(item, null, 2),
        error: stateResult.error,
        issues: stateResult.issues,
      };
    }

    const slot: SaveSlot = {
      slotId: metaCheck.data.slotId,
      label: metaCheck.data.label,
      savedAt: metaCheck.data.savedAt,
      chapterTitle: metaCheck.data.chapterTitle,
      alias: metaCheck.data.alias,
      alignmentPath: metaCheck.data.alignmentPath,
      state: stateResult.state,
    };

    return {
      status: 'valid',
      slotIndex,
      slot,
      warnings: stateResult.warnings,
      migratedFrom: stateResult.migratedFrom,
    };
  });
}

export function listSaveSlots(): Array<SaveSlot | null> {
  return listSaveSlotEntries().map((entry) => (entry.status === 'valid' ? entry.slot : null));
}

export function writeSaveSlot(
  slotIndex: number,
  state: GameState,
  customLabel?: string,
): SaveSlot[] {
  const rawSlots = readRawSlotArray();
  if (slotIndex < 0 || slotIndex >= MANUAL_SLOT_COUNT) {
    return listSaveSlots().filter((s): s is SaveSlot => s !== null);
  }
  const label =
    customLabel?.trim() ||
    `${state.civilian.alias !== 'Unmasked' ? state.civilian.alias : state.civilian.firstName} — ${state.chapterTitle}`;
  const slot: SaveSlot = {
    slotId: `slot_${slotIndex + 1}`,
    label,
    savedAt: new Date().toISOString(),
    chapterTitle: state.chapterTitle,
    alias: state.civilian.alias,
    alignmentPath: state.alignmentPath,
    state: cloneGameState(state),
  };
  // Preserve other slots (even corrupted ones) untouched
  rawSlots[slotIndex] = slot;
  safeStorageSet(SLOTS_KEY, JSON.stringify(rawSlots));
  return listSaveSlots().filter((s): s is SaveSlot => s !== null);
}

export function deleteSaveSlot(slotIndex: number): void {
  const rawSlots = readRawSlotArray();
  if (slotIndex < 0 || slotIndex >= MANUAL_SLOT_COUNT) return;
  rawSlots[slotIndex] = null;
  safeStorageSet(SLOTS_KEY, JSON.stringify(rawSlots));
}

export function exportSaveToJson(state: GameState): string {
  return JSON.stringify(
    {
      format: 'ascendance-save',
      version: GAME_STATE_VERSION,
      exportedAt: new Date().toISOString(),
      state,
    },
    null,
    2,
  );
}

export function importSaveFromJson(
  jsonText: string,
  refs?: SaveReferenceContext,
): SaveParseResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      error: 'Invalid JSON syntax.',
      issues: ['(root): Could not parse JSON'],
    };
  }
  return parseAndRecoverSave(parsed, refs);
}

export function loadSettings(): UserSettings {
  const raw = safeStorageGet(SETTINGS_KEY);
  if (!raw) return { ...DEFAULT_SETTINGS };
  try {
    const parsed: unknown = JSON.parse(raw);
    const checked = UserSettingsSchema.safeParse(parsed);
    if (checked.success) {
      return checked.data;
    }
    return { ...DEFAULT_SETTINGS };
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
