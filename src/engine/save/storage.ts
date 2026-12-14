import type { CorruptBackupEntry } from '../../types/save';

export const AUTOSAVE_KEY = 'ascendant_autosave_v1';
export const SLOTS_KEY = 'ascendant_slots_v1';
export const CHECKPOINT_KEY = 'ascendant_checkpoint_v1';
export const SETTINGS_KEY = 'ascendant_settings_v1';
export const GLOBAL_ACHIEVEMENTS_KEY = 'ascendant_achievements_v1';
export const CORRUPT_BACKUP_KEY = 'ascendant_corrupt_backup_v1';

export const MANUAL_SLOT_COUNT = 6;

export function safeStorageGet(key: string): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeStorageSet(key: string, value: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(key, value);
  } catch {
    // Storage quota or private mode fallback: keep running in memory.
  }
}

export function safeStorageRemove(key: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(key);
  } catch {
    // Ignore storage removal failure.
  }
}

export function quarantineCorruptSave(
  source: 'autosave' | 'checkpoint',
  rawPayload: string,
  error: string,
  issues: string[],
): CorruptBackupEntry {
  const entry: CorruptBackupEntry = {
    source,
    capturedAt: new Date().toISOString(),
    rawPayload,
    error,
    issues,
  };
  safeStorageSet(CORRUPT_BACKUP_KEY, JSON.stringify(entry));
  return entry;
}

export function getCorruptBackup(): CorruptBackupEntry | null {
  const raw = safeStorageGet(CORRUPT_BACKUP_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CorruptBackupEntry>;
    if (
      (parsed.source === 'autosave' || parsed.source === 'checkpoint') &&
      typeof parsed.rawPayload === 'string' &&
      typeof parsed.error === 'string'
    ) {
      return {
        source: parsed.source,
        capturedAt: typeof parsed.capturedAt === 'string' ? parsed.capturedAt : '',
        rawPayload: parsed.rawPayload,
        error: parsed.error,
        issues: Array.isArray(parsed.issues)
          ? parsed.issues.filter((i): i is string => typeof i === 'string')
          : [],
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearCorruptBackup(): void {
  safeStorageRemove(CORRUPT_BACKUP_KEY);
}
