import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import {
  clearCorruptBackup,
  exportSaveToJson,
  getCorruptBackup,
  importSaveFromJson,
  isValidGameState,
  listSaveSlotEntries,
  loadAutoSaveResult,
  parseAndRecoverSave,
  writeSaveSlot,
} from '../engine/saveManager';
import { AUTOSAVE_KEY, SLOTS_KEY } from '../engine/save/storage';
import { buyArmoryItem, craftRecipe, establishSyndicateOrWatch } from '../engine/hubEngine';

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
}

describe('Resilient Save System (Zod, Migrations, Sanitization, Recovery & Quarantine)', () => {
  const originalStorageDescriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');

  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', {
      value: createMemoryStorage(),
      configurable: true,
      writable: true,
    });
  });

  afterEach(() => {
    if (originalStorageDescriptor) {
      Object.defineProperty(globalThis, 'localStorage', originalStorageDescriptor);
    }
  });

  it('round-trips full GameState cleanly via JSON export/import', () => {
    const state = createInitialGameState();
    state.civilian.alias = 'Nightspark';
    state.money = 4500;
    state.resourcePoints = 30;
    state.attributes.intelligence = 35;
    state.skills.engineering = 30;
    state.hasWeaponPermit = true;

    expect(buyArmoryItem(state, 'heavy_handgun').ok).toBe(true);
    expect(craftRecipe(state, 'upgrade_armor_plating').ok).toBe(true);
    establishSyndicateOrWatch(state, 'syndicate', 'Black-Market Tech Ring');

    const exported = exportSaveToJson(state);
    const imported = importSaveFromJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.warnings).toEqual([]);
      expect(imported.state.civilian.alias).toBe('Nightspark');
      expect(imported.state.rangedWeapon?.id).toBe('heavy_handgun');
      expect(imported.state.powers.armorStrength).toBe(8);
      expect(imported.state.syndicate.active).toBe(true);
      expect(imported.state.syndicate.memberCount).toBe(6);
    }
  });

  it('rejects empty attributes object and wrong types with exact Zod field paths', () => {
    const brokenEmptyAttrs = {
      ...createInitialGameState(),
      attributes: {},
    };
    const resEmpty = parseAndRecoverSave(brokenEmptyAttrs);
    expect(resEmpty.ok).toBe(false);
    expect(isValidGameState(brokenEmptyAttrs)).toBe(false);
    if (!resEmpty.ok) {
      expect(resEmpty.issues.some((i) => i.startsWith('attributes.strength:'))).toBe(true);
    }

    const brokenWrongType = {
      ...createInitialGameState(),
      attributes: {
        ...createInitialGameState().attributes,
        strength: 'titanic',
      },
    };
    const resType = parseAndRecoverSave(brokenWrongType);
    expect(resType.ok).toBe(false);
    if (!resType.ok) {
      expect(resType.issues.some((i) => i.startsWith('attributes.strength:'))).toBe(true);
    }

    expect(importSaveFromJson('not json').ok).toBe(false);
    expect(importSaveFromJson('{"hello":"world"}').ok).toBe(false);
  });

  it('rejects saves from unsupported future versions', () => {
    const futureSave = { ...createInitialGameState(), version: 99 };
    const res = parseAndRecoverSave(futureSave);
    expect(res.ok).toBe(false);
    if (!res.ok) {
      expect(res.error).toContain('v99');
    }
  });

  it('migrates legacy v1 saves cleanly to v2 while preserving progress', () => {
    const base = createInitialGameState();
    const v1Payload: Record<string, unknown> = {
      ...base,
      version: 1,
      money: 2450,
      civilian: { ...base.civilian, alias: 'LegacySpark' },
    };
    // Simulate fields absent in an older v1 snapshot
    delete v1Payload.dealerPronouns;
    delete v1Payload.hubCycle;
    delete v1Payload.narrativeFeed;

    const res = parseAndRecoverSave(v1Payload);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.migratedFrom).toBe(1);
      expect(res.state.version).toBe(2);
      expect(res.state.money).toBe(2450);
      expect(res.state.civilian.alias).toBe('LegacySpark');
      expect(res.state.dealerPronouns).toBe('she');
      expect(res.state.hubCycle).toBe(1);
      expect(res.warnings.some((w) => w.includes('v1 to v2'))).toBe(true);
    }
  });

  it('clamps out-of-range numbers and re-syncs maxHp/hp invariants with warnings', () => {
    const state = createInitialGameState();
    state.attributes.strength = 250;
    state.attributes.endurance = 20; // expects maxHp = 80
    state.maxHp = 999;
    state.hp = 500;
    state.money = -300;

    const res = parseAndRecoverSave(state);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.attributes.strength).toBe(100);
      expect(res.state.maxHp).toBe(80);
      expect(res.state.hp).toBe(80);
      expect(res.state.money).toBe(0);
      expect(res.warnings.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('recovers gracefully from removed scenes, enemies, powers, origins, and achievements', () => {
    const state = createInitialGameState();
    state.chapterNumber = 2;
    state.alignmentPath = 'hero';
    state.currentSceneId = 'ch99_deleted_scene';
    (state as unknown as { powerOrigin: string }).powerOrigin = 'cosmic_removed';
    state.powers.purchasedIds = ['flight', 'deleted_old_power'];
    state.unlockedAchievements = ['awakened', 'old_deleted_ach'];
    state.activeCombat = {
      enemyId: 'deleted_boss',
      enemyName: 'Ghost',
      enemyTitle: 'Removed',
      enemyPronouns: 'they',
      enemyHp: 50,
      enemyMaxHp: 50,
      enemyArmor: 5,
      enemyArmorDescription: 'none',
      enemyStrength: 10,
      enemyAgility: 10,
      enemyFighting: 10,
      enemyRangedDamage: 10,
      enemyDamageType: 'physical',
      enemyImmunities: [],
      enemyWeakPointFound: false,
      enemyStunnedRounds: 0,
      enemySlowedRounds: 0,
      round: 1,
      berserkActive: false,
      invisibleActive: false,
      superRayCharged: false,
      timeRewindUsed: false,
      canSurrenderOrParley: false,
      combatLog: [],
      victorySceneId: 'ch2_boss_victory',
      defeatSceneId: 'ch2_boss_defeat',
    };

    const res = parseAndRecoverSave(state);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.currentSceneId).toBe('hub_main');
      expect(res.state.activeCombat).toBeNull();
      expect(res.state.powerOrigin).toBeNull();
      expect(res.state.powers.purchasedIds).toEqual(['flight']);
      expect(res.state.unlockedAchievements).toEqual(['awakened']);
      expect(res.warnings.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('quarantines corrupted auto-saves and preserves corrupted manual slots without silent deletion', () => {
    // 1. Corrupt auto-save in localStorage
    const brokenAuto = JSON.stringify({ ...createInitialGameState(), attributes: {} });
    localStorage.setItem(AUTOSAVE_KEY, brokenAuto);

    const autoRes = loadAutoSaveResult();
    expect(autoRes.state).toBeNull();
    expect(autoRes.quarantined).toBeDefined();
    expect(getCorruptBackup()?.rawPayload).toBe(brokenAuto);

    clearCorruptBackup();
    expect(getCorruptBackup()).toBeNull();

    // 2. Corrupt Slot 0 while writing a valid save into Slot 1
    const rawSlots = Array.from({ length: 6 }, () => null as unknown);
    rawSlots[0] = {
      slotId: 'slot_1',
      label: 'Damaged Slot',
      savedAt: new Date().toISOString(),
      chapterTitle: 'Chapter 1',
      alias: 'Broken',
      alignmentPath: 'hero',
      state: { ...createInitialGameState(), attributes: {} },
    };
    localStorage.setItem(SLOTS_KEY, JSON.stringify(rawSlots));

    // Writing to slot 1 must NOT wipe slot 0's corrupted entry
    writeSaveSlot(1, createInitialGameState(), 'Healthy Slot');

    const entries = listSaveSlotEntries();
    expect(entries[0].status).toBe('corrupted');
    expect(entries[1].status).toBe('valid');
    if (entries[0].status === 'corrupted') {
      expect(entries[0].issues.some((i) => i.startsWith('attributes.strength:'))).toBe(true);
    }
  });
});
