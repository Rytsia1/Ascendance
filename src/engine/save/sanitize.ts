import type {
  AlignmentScores,
  Attributes,
  CoreAlignment,
  Factions,
  FamilyMemberId,
  GameState,
  Personality,
  PowerOriginId,
  Relationships,
  Skills,
} from '../../types/gameState';
import { ACHIEVEMENTS } from '../../data/achievements';
import { ENEMIES } from '../../data/enemies';
import { ORIGIN_BY_ID } from '../../data/origins';
import { POWER_BY_ID } from '../../data/powers';
import { KNOWN_SCENE_IDS } from '../../data/scenes';
import { syncAlignmentMirrors } from '../alignment';

/** Power IDs retired from Power Forge; stripped silently from legacy saves while preserving applied stats. */
const RETIRED_POWER_IDS = new Set<string>();

export interface SaveReferenceContext {
  sceneIds: Set<string>;
  powerIds: Set<string>;
  originIds: Set<string>;
  enemyIds: Set<string>;
  achievementIds: Set<string>;
}

export function getDefaultReferenceContext(): SaveReferenceContext {
  return {
    sceneIds: new Set(KNOWN_SCENE_IDS),
    powerIds: new Set(Object.keys(POWER_BY_ID)),
    originIds: new Set(Object.keys(ORIGIN_BY_ID)),
    enemyIds: new Set(Object.keys(ENEMIES)),
    achievementIds: new Set(ACHIEVEMENTS.map((a) => a.id)),
  };
}

function clampAndWarn(
  value: number,
  min: number,
  max: number,
  label: string,
  warnings: string[],
): number {
  const rounded = Math.round(value);
  const clamped = Math.max(min, Math.min(max, rounded));
  if (clamped !== value) {
    warnings.push(`Adjusted ${label} from ${value} to ${clamped} (valid range: ${min}–${max}).`);
  }
  return clamped;
}

function chooseSafeFallbackScene(state: GameState, sceneIds: Set<string>): string {
  if (state.chapterNumber >= 1 && state.flags['ch1_completed_patrol'] && sceneIds.has('hub_main')) {
    return 'hub_main';
  }
  if (state.powerOrigin && sceneIds.has('ch1_start')) {
    return 'ch1_start';
  }
  if (sceneIds.has('title_screen')) {
    return 'title_screen';
  }
  const firstScene = sceneIds.values().next().value;
  return firstScene ?? 'title_screen';
}

export function sanitizeAndRecoverGameState(
  input: GameState,
  refs: SaveReferenceContext = getDefaultReferenceContext(),
): { state: GameState; warnings: string[] } {
  const state = structuredClone(input);
  const warnings: string[] = [];

  // 1. Clamp core attributes (1..100)
  for (const key of Object.keys(state.attributes) as Array<keyof Attributes>) {
    state.attributes[key] = clampAndWarn(
      state.attributes[key],
      1,
      100,
      `attributes.${key}`,
      warnings,
    );
  }

  // 2. Clamp skills (0..100)
  for (const key of Object.keys(state.skills) as Array<keyof Skills>) {
    state.skills[key] = clampAndWarn(state.skills[key], 0, 100, `skills.${key}`, warnings);
  }

  // 3. Clamp personality, relationships, factions, family relationships (0..100)
  for (const key of Object.keys(state.personality) as Array<keyof Personality>) {
    state.personality[key] = clampAndWarn(
      state.personality[key],
      0,
      100,
      `personality.${key}`,
      warnings,
    );
  }
  for (const key of Object.keys(state.relationships) as Array<keyof Relationships>) {
    state.relationships[key] = clampAndWarn(
      state.relationships[key],
      0,
      100,
      `relationships.${key}`,
      warnings,
    );
  }
  for (const key of Object.keys(state.factions) as Array<keyof Factions>) {
    state.factions[key] = clampAndWarn(state.factions[key], 0, 100, `factions.${key}`, warnings);
  }
  for (const memberId of ['joshua', 'amanda', 'brian', 'rosemary'] as FamilyMemberId[]) {
    state.family[memberId].relationship = clampAndWarn(
      state.family[memberId].relationship,
      0,
      100,
      `family.${memberId}.relationship`,
      warnings,
    );
  }

  // 4. Sanitize 3-layer alignment scores & synchronize mirrors (preserving inertia!)
  state.actNumber = clampAndWarn(state.actNumber, 1, 4, 'actNumber', warnings);
  state.completedChapters = Array.from(new Set(state.completedChapters));

  // Deduplicate hidden choice memories by ID silently (preserving latest record)
  const memoryMap = new Map<string, GameState['memories'][number]>();
  for (const mem of state.memories) {
    memoryMap.set(mem.id, mem);
  }
  state.memories = Array.from(memoryMap.values());

  const scoreBuckets: Array<{ label: string; scores: AlignmentScores }> = [
    { label: 'alignment.trueScores', scores: state.alignment.trueScores },
    { label: 'alignment.publicScores', scores: state.alignment.publicScores },
    { label: 'alignment.uhaScores', scores: state.alignment.uhaScores },
  ];
  for (const bucket of scoreBuckets) {
    for (const axis of ['hero', 'vigilante', 'villain'] as CoreAlignment[]) {
      if (bucket.scores[axis] < 0) {
        warnings.push(`Adjusted negative ${bucket.label}.${axis} to 0.`);
        bucket.scores[axis] = 0;
      }
    }
  }
  for (const axis of ['hero', 'vigilante', 'villain'] as CoreAlignment[]) {
    state.alignment.driftScenes[axis] = Array.from(new Set(state.alignment.driftScenes[axis]));
    state.alignment.publicWitnessedScenes[axis] = Array.from(
      new Set(state.alignment.publicWitnessedScenes[axis]),
    );
    state.alignment.uhaWitnessedScenes[axis] = Array.from(
      new Set(state.alignment.uhaWitnessedScenes[axis]),
    );
  }
  if (state.alignmentPath !== state.alignment.trueAlignment) {
    warnings.push(
      `Synchronized alignmentPath mirror from "${state.alignmentPath}" to "${state.alignment.trueAlignment}".`,
    );
  }
  syncAlignmentMirrors(state);

  // 5. Sync HP invariant (maxHp = END * 4, hp in 0..maxHp)
  const expectedMaxHp = Math.max(4, state.attributes.endurance * 4);
  if (state.maxHp !== expectedMaxHp) {
    warnings.push(
      `Re-synced maxHp from ${state.maxHp} to ${expectedMaxHp} (END ${state.attributes.endurance} × 4).`,
    );
    state.maxHp = expectedMaxHp;
  }
  if (state.hp < 0 || state.hp > state.maxHp) {
    const clampedHp = Math.max(0, Math.min(state.maxHp, Math.round(state.hp)));
    warnings.push(`Adjusted hp from ${state.hp} to ${clampedHp} (max HP: ${state.maxHp}).`);
    state.hp = clampedHp;
  }

  // 6. Clamp civilian work progress, economy, points, hub slots
  state.civilian.workProgress = clampAndWarn(
    state.civilian.workProgress,
    0,
    100,
    'civilian.workProgress',
    warnings,
  );
  if (state.money < 0) {
    warnings.push(`Adjusted negative money ($${state.money}) to $0.`);
    state.money = 0;
  }
  if (state.resourcePoints < 0) {
    warnings.push(`Adjusted negative resourcePoints (${state.resourcePoints}) to 0.`);
    state.resourcePoints = 0;
  }
  if (state.hubSlotsRemaining < 0) {
    warnings.push(`Adjusted negative hubSlotsRemaining (${state.hubSlotsRemaining}) to 0.`);
    state.hubSlotsRemaining = 0;
  }
  if (state.heroPointsRemaining < 0) {
    warnings.push(`Adjusted negative heroPointsRemaining (${state.heroPointsRemaining}) to 0.`);
    state.heroPointsRemaining = 0;
  }
  if (state.powers.armorStrength < 0) {
    warnings.push(`Adjusted negative armorStrength (${state.powers.armorStrength}) to 0.`);
    state.powers.armorStrength = 0;
  }

  // 7. Referential integrity: Power Origin
  if (state.powerOrigin !== null && !refs.originIds.has(state.powerOrigin)) {
    warnings.push(
      `Power origin "${state.powerOrigin}" no longer exists in this version; cleared origin safely.`,
    );
    state.powerOrigin = null;
  } else if (state.powerOrigin !== null) {
    state.powerOrigin = state.powerOrigin as PowerOriginId;
  }

  // 8. Referential integrity: Purchased Power IDs
  const removedPowers: string[] = [];
  let retiredStripped = false;
  const validPowers = Array.from(
    new Set(
      state.powers.purchasedIds.filter((id) => {
        if (RETIRED_POWER_IDS.has(id)) {
          retiredStripped = true;
          return false;
        }
        const exists = refs.powerIds.has(id);
        if (!exists) removedPowers.push(id);
        return exists;
      }),
    ),
  );
  if (retiredStripped || removedPowers.length > 0) {
    state.powers.purchasedIds = validPowers;
  }
  if (removedPowers.length > 0) {
    warnings.push(`Removed unrecognized power ID(s) from loadout: ${removedPowers.join(', ')}.`);
  }
  // Auto-hydrate non-combat utility boolean flags from purchasedIds for backward-compatible v4 saves
  if (state.powers.purchasedIds.includes('materials_mastery')) state.powers.hasMaterialsMastery = true;
  if (state.powers.purchasedIds.includes('innate_biology')) state.powers.hasInnateBiology = true;
  if (state.powers.purchasedIds.includes('innate_engineering')) state.powers.hasInnateEngineering = true;
  if (state.powers.purchasedIds.includes('photo_memory')) state.powers.hasPhotoMemory = true;

  // Backfill rangedClass for legacy v1–v4 saves carrying ranged weapons without rangedClass
  if (state.rangedWeapon && !state.rangedWeapon.rangedClass) {
    const looksLikeBow =
      /arrow|bolt/i.test(state.rangedWeapon.ammoLabel ?? '') ||
      /bow|crossbow/i.test(state.rangedWeapon.id) ||
      /bow|crossbow/i.test(state.rangedWeapon.name);
    state.rangedWeapon.rangedClass = looksLikeBow ? 'bow' : 'firearm';
  }

  // 9. Referential integrity: Unlocked Achievements
  const removedAchs: string[] = [];
  const validAchs = Array.from(
    new Set(
      state.unlockedAchievements.filter((id) => {
        const exists = refs.achievementIds.has(id);
        if (!exists) removedAchs.push(id);
        return exists;
      }),
    ),
  );
  if (removedAchs.length > 0) {
    state.unlockedAchievements = validAchs;
    warnings.push(`Skipped unrecognized achievement ID(s): ${removedAchs.join(', ')}.`);
  }

  // 10. Referential integrity: Active Combat
  if (state.activeCombat) {
    const c = state.activeCombat;
    const combatBroken =
      !refs.enemyIds.has(c.enemyId) ||
      !refs.sceneIds.has(c.victorySceneId) ||
      !refs.sceneIds.has(c.defeatSceneId) ||
      (c.parleySceneId !== undefined && !refs.sceneIds.has(c.parleySceneId));

    if (combatBroken) {
      const fallback = chooseSafeFallbackScene(state, refs.sceneIds);
      warnings.push(
        `Active combat encounter ("${c.enemyId}") references outdated content; safely exited combat to "${fallback}".`,
      );
      state.activeCombat = null;
      state.currentSceneId = fallback;
    } else if (c.enemyHp > c.enemyMaxHp || c.enemyHp < 0) {
      c.enemyHp = Math.max(0, Math.min(c.enemyMaxHp, Math.round(c.enemyHp)));
      warnings.push(`Clamped active enemy HP within 0–${c.enemyMaxHp}.`);
    }
  }

  // 11. Referential integrity: Current Scene ID
  if (!refs.sceneIds.has(state.currentSceneId)) {
    const oldScene = state.currentSceneId;
    const fallback = chooseSafeFallbackScene(state, refs.sceneIds);
    state.currentSceneId = fallback;
    state.activeCombat = null;
    warnings.push(
      `Scene "${oldScene}" no longer exists in this version; relocated safely to "${fallback}".`,
    );
  }

  return { state, warnings };
}
