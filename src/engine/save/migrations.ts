import { GAME_STATE_VERSION } from '../initialState';

export const CURRENT_SAVE_VERSION = GAME_STATE_VERSION;

export type MigrationStep = (data: Record<string, unknown>) => {
  next: Record<string, unknown>;
  notes: string[];
};

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

/**
 * Sequential schema migrations (v1 -> v2 -> v3 -> v4).
 * Never fabricate missing core gameplay blocks (such as empty `attributes: {}`);
 * let Zod reject genuinely corrupted core payloads!
 */
const MIGRATIONS: Record<number, MigrationStep> = {
  1: (raw) => {
    const next: Record<string, unknown> = { ...raw };
    const notes: string[] = [];

    if (next.dealerPronouns === undefined) next.dealerPronouns = 'she';
    if (next.hubCycle === undefined) next.hubCycle = 1;
    if (next.cheatsUsed === undefined) next.cheatsUsed = [];
    if (next.allForOneUnlocked === undefined) next.allForOneUnlocked = false;
    if (next.cheatAutoFinishWork === undefined) next.cheatAutoFinishWork = false;
    if (next.narrativeFeed === undefined) next.narrativeFeed = [];
    if (next.hubCompletedActivities === undefined) next.hubCompletedActivities = [];

    if (isPlainRecord(next.syndicate) && next.syndicate.readinessBonus === undefined) {
      next.syndicate = {
        ...next.syndicate,
        readinessBonus: next.syndicate.active ? 15 : 0,
      };
    }
    if (isPlainRecord(next.powers) && next.powers.immunities === undefined) {
      next.powers = { ...next.powers, immunities: [] };
    }

    next.version = 2;
    notes.push('Migrated save format from v1 to v2.');
    return { next, notes };
  },

  2: (raw) => {
    const next: Record<string, unknown> = { ...raw };
    const notes: string[] = [];

    // Migrate to Ascendance (Fairfield City) v3: family, childhood, emergent alignment, updated contacts/factions
    if (next.childhoodBackground === undefined) {
      next.childhoodBackground = 'undecided';
    }
    if (next.family === undefined) {
      next.family = {
        joshua: { alive: true, relationship: 60 },
        amanda: { alive: true, relationship: 65 },
        brian: { alive: true, relationship: 60 },
        rosemary: { alive: true, relationship: 70 },
      };
    }
    if (next.alignmentScores === undefined) {
      const prevPath = next.alignmentPath;
      next.alignmentScores = {
        hero: prevPath === 'hero' ? 20 : 0,
        vigilante: prevPath === 'vigilante' ? 20 : 0,
        villain: prevPath === 'villain' ? 20 : 0,
      };
    }

    if (isPlainRecord(next.relationships)) {
      const r = next.relationships;
      if (r.detectiveHalloway === undefined) {
        next.relationships = {
          detectiveHalloway: typeof r.elenaVance === 'number' ? r.elenaVance : 50,
          armoryDealer: typeof r.armoryDealer === 'number' ? r.armoryDealer : 50,
          docksBroker: typeof r.nyx === 'number' ? r.nyx : 45,
          uhaContact: 50,
        };
      }
    }

    if (isPlainRecord(next.factions)) {
      const f = next.factions;
      if (f.uhaStanding === undefined) {
        next.factions = {
          publicTrust: typeof f.publicTrust === 'number' ? f.publicTrust : 50,
          uhaStanding: typeof f.vanguardStanding === 'number' ? f.vanguardStanding : 50,
          underworldInfamy: typeof f.underworldInfamy === 'number' ? f.underworldInfamy : 15,
        };
      }
    }

    next.version = 3;
    notes.push('Migrated save from v2 to v3 (Ascendance: Fairfield City, Family & Emergent Alignment).');
    return { next, notes };
  },

  3: (raw) => {
    const next: Record<string, unknown> = { ...raw };
    const notes: string[] = [];

    if (next.actNumber === undefined) {
      next.actNumber = 1;
    }

    if (next.completedChapters === undefined) {
      const flags = isPlainRecord(next.flags) ? next.flags : {};
      const completed: string[] = [];
      if (flags.completed_prologue) completed.push('act1_prologue');
      if (flags.ch1_completed_patrol || flags.ch1_summary_reached) completed.push('act1_ch1');
      next.completedChapters = completed;
    }

    if (next.alignment === undefined) {
      const prevPath =
        next.alignmentPath === 'hero' ||
        next.alignmentPath === 'vigilante' ||
        next.alignmentPath === 'villain'
          ? next.alignmentPath
          : 'undecided';
      const rawScores = isPlainRecord(next.alignmentScores) ? next.alignmentScores : {};
      const trueScores = {
        hero: typeof rawScores.hero === 'number' ? rawScores.hero : prevPath === 'hero' ? 15 : 0,
        vigilante:
          typeof rawScores.vigilante === 'number'
            ? rawScores.vigilante
            : prevPath === 'vigilante'
              ? 15
              : 0,
        villain:
          typeof rawScores.villain === 'number'
            ? rawScores.villain
            : prevPath === 'villain'
              ? 15
              : 0,
      };
      const motivation =
        prevPath === 'hero'
          ? 'protect_fairfield'
          : prevPath === 'vigilante'
            ? 'own_justice'
            : prevPath === 'villain'
              ? 'seize_control'
              : null;
      const perceived = prevPath === 'undecided' ? 'unknown' : prevPath;

      next.alignment = {
        startingMotivation: motivation,
        startingPath: prevPath === 'undecided' ? null : prevPath,
        trueAlignment: prevPath,
        trueScores,
        driftScenes: { hero: [], vigilante: [], villain: [] },
        publicPerception: perceived,
        publicScores: { ...trueScores },
        publicWitnessedScenes: { hero: [], vigilante: [], villain: [] },
        uhaPerception: perceived,
        uhaScores: { ...trueScores },
        uhaWitnessedScenes: { hero: [], vigilante: [], villain: [] },
        history: [],
        lastCheckpointReport: null,
      };
    }

    next.version = 4;
    notes.push(
      'Migrated save from v3 to v4 (3-Layer Alignment with Inertia & 4-Act Book Architecture).',
    );
    return { next, notes };
  },
};

export type MigrationOutcome =
  | {
      ok: true;
      data: Record<string, unknown>;
      migratedFrom?: number;
      warnings: string[];
    }
  | {
      ok: false;
      error: string;
      issues: string[];
    };

export function migrateRawSave(raw: unknown): MigrationOutcome {
  if (!isPlainRecord(raw)) {
    return {
      ok: false,
      error: 'Save data must be a JSON object.',
      issues: ['(root): Expected object'],
    };
  }

  const rawVersion = raw.version;
  if (typeof rawVersion !== 'number' || !Number.isInteger(rawVersion) || rawVersion < 1) {
    return {
      ok: false,
      error: 'Save is missing a valid integer schema version.',
      issues: [`version: Expected integer >= 1, received ${String(rawVersion)}`],
    };
  }

  if (rawVersion > CURRENT_SAVE_VERSION) {
    return {
      ok: false,
      error: `Save version v${rawVersion} is newer than this game build (supports up to v${CURRENT_SAVE_VERSION}).`,
      issues: [`version: Unsupported future version v${rawVersion}`],
    };
  }

  let currentVersion = rawVersion;
  let working: Record<string, unknown> = structuredClone(raw);
  const warnings: string[] = [];

  while (currentVersion < CURRENT_SAVE_VERSION) {
    const step = MIGRATIONS[currentVersion];
    if (!step) {
      return {
        ok: false,
        error: `No migration path found from save version v${currentVersion} to v${CURRENT_SAVE_VERSION}.`,
        issues: [`version: Missing migrator for v${currentVersion}`],
      };
    }
    const result = step(working);
    working = result.next;
    warnings.push(...result.notes);
    currentVersion += 1;
  }

  return {
    ok: true,
    data: working,
    migratedFrom: rawVersion < CURRENT_SAVE_VERSION ? rawVersion : undefined,
    warnings,
  };
}
