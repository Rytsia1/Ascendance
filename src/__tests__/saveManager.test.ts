import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createInitialGameState, GAME_STATE_VERSION } from '../engine/initialState';
import {
  clearCorruptBackup,
  exportSaveToJson,
  getCorruptBackup,
  importSaveFromJson,
  isValidGameState,
  listSaveSlotEntries,
  loadAutoSaveResult,
  loadSettings,
  parseAndRecoverSave,
  saveSettings,
  writeSaveSlot,
} from '../engine/saveManager';
import { AUTOSAVE_KEY, SETTINGS_KEY, SLOTS_KEY } from '../engine/save/storage';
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

describe('Resilient Save System (Zod v4, Migrations, Sanitization, Recovery & Quarantine)', () => {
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

  it('round-trips full v4 GameState (including family, 3-layer alignment & book progress) cleanly via JSON export/import', () => {
    const state = createInitialGameState();
    state.civilian.alias = 'Ashfall';
    state.money = 4500;
    state.resourcePoints = 30;
    state.attributes.intelligence = 35;
    state.skills.engineering = 30;
    state.hasWeaponPermit = true;
    state.childhoodBackground = 'east_rail';
    state.family.joshua = { alive: false, relationship: 0, lossCause: 'an industrial accident' };
    state.family.rosemary = { alive: true, relationship: 78 };
    state.completedChapters = ['act1_prologue'];

    expect(buyArmoryItem(state, 'heavy_handgun').ok).toBe(true);
    expect(craftRecipe(state, 'upgrade_armor_plating').ok).toBe(true);
    establishSyndicateOrWatch(state, 'syndicate', 'South Docks Backroom Syndicate');

    const exported = exportSaveToJson(state);
    expect(exported).toContain('"format": "ascendance-save"');

    const imported = importSaveFromJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.warnings).toEqual([]);
      expect(imported.state.version).toBe(GAME_STATE_VERSION);
      expect(imported.state.civilian.alias).toBe('Ashfall');
      expect(imported.state.childhoodBackground).toBe('east_rail');
      expect(imported.state.family.joshua.alive).toBe(false);
      expect(imported.state.family.rosemary.relationship).toBe(78);
      expect(imported.state.completedChapters).toEqual(['act1_prologue']);
      expect(imported.state.rangedWeapon?.id).toBe('heavy_handgun');
      expect(imported.state.powers.armorStrength).toBe(8);
      expect(imported.state.syndicate.active).toBe(true);
      expect(imported.state.syndicate.memberCount).toBe(6);
    }
  });

  it('rejects empty attributes object, wrong types, and broken family objects with exact Zod paths', () => {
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

    const brokenFamily = {
      ...createInitialGameState(),
      family: { joshua: { alive: 'yes', relationship: 50 } },
    };
    const resFamily = parseAndRecoverSave(brokenFamily);
    expect(resFamily.ok).toBe(false);
    if (!resFamily.ok) {
      expect(resFamily.issues.some((i) => i.startsWith('family.'))).toBe(true);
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

  it('migrates legacy v1 saves sequentially to v4 while mapping Fairfield contacts, family & 3-layer alignment', () => {
    const base = createInitialGameState();
    const legacyV1: Record<string, unknown> = {
      ...base,
      version: 1,
      money: 2450,
      alignmentPath: 'hero',
      civilian: { ...base.civilian, alias: 'LegacySpark' },
      relationships: {
        elenaVance: 72,
        marcusChen: 65,
        nyx: 55,
        armoryDealer: 60,
      },
      factions: {
        publicTrust: 70,
        vanguardStanding: 68,
        underworldInfamy: 20,
      },
    };
    delete legacyV1.dealerPronouns;
    delete legacyV1.hubCycle;
    delete legacyV1.narrativeFeed;
    delete legacyV1.family;
    delete legacyV1.alignmentScores;
    delete legacyV1.alignment;
    delete legacyV1.actNumber;
    delete legacyV1.completedChapters;
    delete legacyV1.childhoodBackground;

    const res = parseAndRecoverSave(legacyV1);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.migratedFrom).toBe(1);
      expect(res.state.version).toBe(4);
      expect(res.state.actNumber).toBe(1);
      expect(res.state.money).toBe(2450);
      expect(res.state.civilian.alias).toBe('LegacySpark');
      expect(res.state.relationships.detectiveHalloway).toBe(72);
      expect(res.state.relationships.docksBroker).toBe(55);
      expect(res.state.factions.uhaStanding).toBe(68);
      expect(res.state.family.joshua.alive).toBe(true);
      expect(res.state.family.rosemary.alive).toBe(true);
      expect(res.state.alignment.trueAlignment).toBe('hero');
      expect(res.state.alignment.publicPerception).toBe('hero');
      expect(res.state.alignment.uhaPerception).toBe('hero');
      expect(res.state.alignmentPath).toBe('hero');
      expect(res.warnings.some((w) => w.includes('v1 to v2'))).toBe(true);
      expect(res.warnings.some((w) => w.includes('v2 to v3'))).toBe(true);
      expect(res.warnings.some((w) => w.includes('v3 to v4'))).toBe(true);
    }
  });

  it('clamps out-of-range numbers, syncs maxHp/hp, and preserves trueAlignment inertia while syncing mirrors', () => {
    const state = createInitialGameState();
    state.attributes.strength = 250;
    state.attributes.endurance = 20; // expects maxHp = 80
    state.maxHp = 999;
    state.hp = 500;
    state.money = -300;
    state.family.amanda.relationship = 140;
    state.alignment.trueAlignment = 'hero';
    state.alignment.trueScores = { hero: 15, vigilante: 22, villain: -4 };
    state.alignmentPath = 'vigilante'; // stale mirror vs trueAlignment

    const res = parseAndRecoverSave(state);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.attributes.strength).toBe(100);
      expect(res.state.maxHp).toBe(80);
      expect(res.state.hp).toBe(80);
      expect(res.state.money).toBe(0);
      expect(res.state.family.amanda.relationship).toBe(100);
      expect(res.state.alignment.trueScores.villain).toBe(0);
      // Preserves inertia (stays hero until Chapter Checkpoint!) and syncs mirror
      expect(res.state.alignment.trueAlignment).toBe('hero');
      expect(res.state.alignmentPath).toBe('hero');
      expect(res.warnings.length).toBeGreaterThanOrEqual(5);
    }
  });

  it('recovers gracefully from removed legacy scenes, enemies, powers, origins, and achievements', () => {
    const state = createInitialGameState();
    state.chapterNumber = 1;
    state.flags['ch1_completed_patrol'] = true;
    state.alignmentScores = { hero: 14, vigilante: 0, villain: 0 };
    state.alignmentPath = 'hero';
    state.currentSceneId = 'legacy_removed_scene';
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
      enemyPsyche: 12,
      enemyRangedDamage: 10,
      enemyDamageType: 'physical',
      enemyImmunities: [],
      isDarkEncounter: false,
      enemyWeakPointFound: false,
      enemyStunnedRounds: 0,
      stunCooldownRounds: 0,
      enemySlowedRounds: 0,
      enemyEmotionDisruptedRounds: 0,
      enemyDrowsyRounds: 0,
      enemyGearJammedRounds: 0,
      enemyExposed: false,
      telepathyReadActive: false,
      mindControlUsed: false,
      wakingHazeUsed: false,
      materialsSabotageUsed: false,
      round: 1,
      berserkActive: false,
      invisibleActive: false,
      invisibilityCooldownRounds: 0,
      superRayCharged: false,
      timeRewindUsed: false,
      canSurrenderOrParley: false,
      combatLog: [],
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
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
    const brokenAuto = JSON.stringify({ ...createInitialGameState(), attributes: {} });
    localStorage.setItem(AUTOSAVE_KEY, brokenAuto);

    const autoRes = loadAutoSaveResult();
    expect(autoRes.state).toBeNull();
    expect(autoRes.quarantined).toBeDefined();
    expect(getCorruptBackup()?.rawPayload).toBe(brokenAuto);

    clearCorruptBackup();
    expect(getCorruptBackup()).toBeNull();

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

    writeSaveSlot(1, createInitialGameState(), 'Healthy Slot');

    const entries = listSaveSlotEntries();
    expect(entries[0].status).toBe('corrupted');
    expect(entries[1].status).toBe('valid');
    if (entries[0].status === 'corrupted') {
      expect(entries[0].issues.some((i) => i.startsWith('attributes.strength:'))).toBe(true);
    }
  });

  it('auto-hydrates new non-combat PowerLoadout flags from purchasedIds on existing v4 saves', () => {
    const rawState = structuredClone(createInitialGameState()) as unknown as Record<string, unknown>;
    const powers = rawState.powers as Record<string, unknown>;
    powers.purchasedIds = ['materials_mastery', 'innate_biology', 'innate_engineering', 'photo_memory'];
    delete powers.hasMaterialsMastery;
    delete powers.hasInnateBiology;
    delete powers.hasInnateEngineering;
    delete powers.hasPhotoMemory;

    const res = parseAndRecoverSave(rawState);
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.state.powers.hasMaterialsMastery).toBe(true);
      expect(res.state.powers.hasInnateBiology).toBe(true);
      expect(res.state.powers.hasInnateEngineering).toBe(true);
      expect(res.state.powers.hasPhotoMemory).toBe(true);
    }
  });

  it('round-trips hidden memories and defaults missing memories array on older v4 saves', () => {
    const state = createInitialGameState();
    state.memories.push({
      id: 'ch1_halloway_mind_fogged',
      actNumber: 1,
      chapterNumber: 1,
      sceneId: 'ch1_gray_aftermath',
      subject: 'halloway',
      category: 'coverup',
      visibility: 'secret',
      sentiment: 'uneasy',
      rippleEcho: 'Three missing seconds in East Rail.',
      calledBack: false,
    });

    const exported = exportSaveToJson(state);
    const imported = importSaveFromJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.memories).toHaveLength(1);
      expect(imported.state.memories[0].id).toBe('ch1_halloway_mind_fogged');
    }

    const legacyV4 = structuredClone(createInitialGameState()) as unknown as Record<string, unknown>;
    delete legacyV4.memories;
    const recovered = parseAndRecoverSave(legacyV4);
    expect(recovered.ok).toBe(true);
    if (recovered.ok) {
      expect(recovered.state.memories).toEqual([]);
    }
  });

  it('round-trips HomeType, FamilyLocation (with_player / New York), unmaskedIdentity, and 6 new occupations', () => {
    const state = createInitialGameState();
    state.civilian.occupation = 'paralegal';
    state.civilian.homeType = 'rowhouse_hollis';
    state.civilian.unmaskedIdentity = true;
    state.family.rosemary = { alive: true, relationship: 75, location: 'with_player' };
    state.family.joshua = {
      alive: false,
      relationship: 0,
      lossCause: 'a botched Fairfield PD raid',
      lossCategory: 'police',
    };
    state.family.brian = {
      alive: false,
      relationship: 0,
      lossCause: 'collateral damage during Frozenstar vs. Meltdown',
      lossCategory: 'collateral_frozenstar_meltdown',
    };
    state.family.amanda = {
      alive: true,
      relationship: 72,
      location: 'out_of_city',
      cityName: 'New York',
    };

    const exported = exportSaveToJson(state);
    const imported = importSaveFromJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.civilian.occupation).toBe('paralegal');
      expect(imported.state.civilian.homeType).toBe('rowhouse_hollis');
      expect(imported.state.civilian.unmaskedIdentity).toBe(true);
      expect(imported.state.family.rosemary.location).toBe('with_player');
      expect(imported.state.family.joshua.lossCategory).toBe('police');
      expect(imported.state.family.brian.lossCategory).toBe('collateral_frozenstar_meltdown');
      expect(imported.state.family.amanda.location).toBe('out_of_city');
      expect(imported.state.family.amanda.cityName).toBe('New York');
    }
  });

  it('round-trips LifeBackgroundState (age 24, childhood traits, HS crush, post-HS path) and 7-tier HomeType with v4 defaults', () => {
    const state = createInitialGameState();
    state.civilian.homeType = 'meridian_penthouse';
    state.background = {
      age: 24,
      childhoodPrimary: 'agility',
      childhoodSecondary: 'intelligence',
      childhoodWeakness: 'strength',
      highSchoolCrush: 'maya',
      highSchoolAchievement: 'school_paper',
      postHsPath: 'military',
    };

    const exported = exportSaveToJson(state);
    const imported = importSaveFromJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.civilian.homeType).toBe('meridian_penthouse');
      expect(imported.state.background).toEqual(state.background);
    }

    const olderV4 = structuredClone(createInitialGameState()) as unknown as Record<string, unknown>;
    delete olderV4.background;
    const recovered = parseAndRecoverSave(olderV4);
    expect(recovered.ok).toBe(true);
    if (recovered.ok) {
      expect(recovered.state.background).toEqual({ age: 24 });
    }
  });

  it('round-trips gender, mixed ethnicity, appearance, everyday clothes & custom costume with v4 defaults', () => {
    const state = createInitialGameState();
    state.civilian.gender = 'Non-Binary';
    state.civilian.ethnicity = ['East Asian', 'Hispanic / Latino'];
    state.civilian.appearance = {
      height: 'Tall',
      bodyBuild: 'Broad-shouldered',
      face: 'Warm & expressive',
      hairStyle: 'Curly / coiled',
      hairColor: 'Black',
      eyeColor: 'Amber',
      distinguishingMark: 'Wire-rimmed glasses',
      everydayClothes: 'Thrifted wool coat over a knit sweater',
    };
    state.civilian.costumeSummary = 'Deep navy tactical coat with brushed steel half-mask';

    const exported = exportSaveToJson(state);
    const imported = importSaveFromJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.civilian.gender).toBe('Non-Binary');
      expect(imported.state.civilian.ethnicity).toEqual(['East Asian', 'Hispanic / Latino']);
      expect(imported.state.civilian.appearance).toEqual(state.civilian.appearance);
      expect(imported.state.civilian.costumeSummary).toBe(
        'Deep navy tactical coat with brushed steel half-mask',
      );
    }

    const legacyV4 = structuredClone(createInitialGameState()) as unknown as Record<string, unknown>;
    const civ = legacyV4.civilian as Record<string, unknown>;
    delete civ.gender;
    delete civ.ethnicity;
    delete civ.appearance;
    const recovered = parseAndRecoverSave(legacyV4);
    expect(recovered.ok).toBe(true);
    if (recovered.ok) {
      expect(recovered.state.civilian.gender).toBe('Unspecified');
      expect(recovered.state.civilian.ethnicity).toEqual([]);
      expect(recovered.state.civilian.appearance.everydayClothes).toBeTruthy();
    }
  });

  it('defaults reduceMotion to false for legacy user settings and persists reduceMotion updates', () => {
    localStorage.setItem(
      SETTINGS_KEY,
      JSON.stringify({
        theme: 'sepia',
        fontSize: 'large',
        fontFamily: 'sans',
        showHints: false,
      }),
    );

    const upgraded = loadSettings();
    expect(upgraded).toEqual({
      theme: 'sepia',
      fontSize: 'large',
      fontFamily: 'sans',
      showHints: false,
      reduceMotion: false,
    });

    saveSettings({ ...upgraded, reduceMotion: true });
    expect(loadSettings().reduceMotion).toBe(true);
  });

  it('preserves super_jump (Primal Super-Leaps) and applied attributes cleanly on legacy saves', () => {
    const legacy = createInitialGameState();
    legacy.powerOrigin = 'animal';
    legacy.attributes.agility = 68;
    legacy.powers.purchasedIds = ['super_jump', 'claws'];
    legacy.powers.hasClaws = true;

    const recovered = parseAndRecoverSave(legacy);
    expect(recovered.ok).toBe(true);
    if (recovered.ok) {
      expect(recovered.warnings).toEqual([]);
      expect(recovered.state.powers.purchasedIds).toEqual(['super_jump', 'claws']);
      expect(recovered.state.attributes.agility).toBe(68);
    }
  });
});
