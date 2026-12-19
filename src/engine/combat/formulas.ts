import type { ActiveCombatState, DifficultyId, GameState } from '../../types/gameState';
import { getPronouns } from '../stats';
import type { HitQuality } from './types';

export interface DifficultyCombatProfile {
  /** Scales enemy maxHp, strength, and rangedDamage. */
  statMultiplier: number;
  /** Gentler scaling for enemy armor, agility, fighting, and psyche so Hard+ stays fair and hittable. */
  defenseMultiplier: number;
  parleyThreshold: number;
  stunHitFactor: number;
  debuffDurationPenalty: number;
  smartAttackSelection: boolean;
  heavyStrikeEvery: number;
  heavyStrikeMultiplier: number;
  dodgeFullFactor: number;
  dodgeGlancingFactor: number;
  threatNote: string;
}

export const DIFFICULTY_COMBAT_PROFILES: Record<DifficultyId, DifficultyCombatProfile> = {
  ridiculously_easy: {
    statMultiplier: 0.8,
    defenseMultiplier: 0.8,
    parleyThreshold: 80,
    stunHitFactor: 0.65,
    debuffDurationPenalty: 0,
    smartAttackSelection: false,
    heavyStrikeEvery: 0,
    heavyStrikeMultiplier: 1,
    dodgeFullFactor: 1.3,
    dodgeGlancingFactor: 0.85,
    threatNote: 'Enemies at 0.80x stats, forgiving dodge & parley.',
  },
  very_easy: {
    statMultiplier: 0.85,
    defenseMultiplier: 0.85,
    parleyThreshold: 85,
    stunHitFactor: 0.7,
    debuffDurationPenalty: 0,
    smartAttackSelection: false,
    heavyStrikeEvery: 0,
    heavyStrikeMultiplier: 1,
    dodgeFullFactor: 1.35,
    dodgeGlancingFactor: 0.88,
    threatNote: 'Enemies at 0.85x stats, forgiving combat pressure.',
  },
  easy: {
    statMultiplier: 0.92,
    defenseMultiplier: 0.92,
    parleyThreshold: 90,
    stunHitFactor: 0.72,
    debuffDurationPenalty: 0,
    smartAttackSelection: false,
    heavyStrikeEvery: 0,
    heavyStrikeMultiplier: 1,
    dodgeFullFactor: 1.4,
    dodgeGlancingFactor: 0.92,
    threatNote: 'Enemies at 0.92x stats.',
  },
  normal: {
    statMultiplier: 1.0,
    defenseMultiplier: 1.0,
    parleyThreshold: 95,
    stunHitFactor: 0.75,
    debuffDurationPenalty: 0,
    smartAttackSelection: false,
    heavyStrikeEvery: 0,
    heavyStrikeMultiplier: 1,
    dodgeFullFactor: 1.45,
    dodgeGlancingFactor: 0.95,
    threatNote: 'Baseline 1.00x enemy stats and standard tactics.',
  },
  hard: {
    statMultiplier: 1.25,
    defenseMultiplier: 1.15,
    parleyThreshold: 105,
    stunHitFactor: 0.85,
    debuffDurationPenalty: 0,
    smartAttackSelection: true,
    heavyStrikeEvery: 3,
    heavyStrikeMultiplier: 1.15,
    dodgeFullFactor: 1.5,
    dodgeGlancingFactor: 1.0,
    threatNote: 'Enemies at 1.25x HP/Offense (1.15x Defense), adaptive AI, heavy strikes every 3rd round.',
  },
  very_hard: {
    statMultiplier: 1.5,
    defenseMultiplier: 1.25,
    parleyThreshold: 115,
    stunHitFactor: 0.95,
    debuffDurationPenalty: 1,
    smartAttackSelection: true,
    heavyStrikeEvery: 2,
    heavyStrikeMultiplier: 1.2,
    dodgeFullFactor: 1.55,
    dodgeGlancingFactor: 1.05,
    threatNote: 'Enemies at 1.50x HP/Offense (1.25x Defense), adaptive AI, heavy strikes every 2nd round, -1r debuffs.',
  },
  impossible: {
    statMultiplier: 1.7,
    defenseMultiplier: 1.35,
    parleyThreshold: 125,
    stunHitFactor: 1.0,
    debuffDurationPenalty: 1,
    smartAttackSelection: true,
    heavyStrikeEvery: 2,
    heavyStrikeMultiplier: 1.25,
    dodgeFullFactor: 1.6,
    dodgeGlancingFactor: 1.1,
    threatNote: 'Enemies at 1.70x HP/Offense (1.35x Defense), ruthless AI, +25% heavy strikes every 2nd round.',
  },
};

export const DIFFICULTY_HP_FACTOR: Record<DifficultyId, number> = {
  ridiculously_easy: DIFFICULTY_COMBAT_PROFILES.ridiculously_easy.statMultiplier,
  very_easy: DIFFICULTY_COMBAT_PROFILES.very_easy.statMultiplier,
  easy: DIFFICULTY_COMBAT_PROFILES.easy.statMultiplier,
  normal: DIFFICULTY_COMBAT_PROFILES.normal.statMultiplier,
  hard: DIFFICULTY_COMBAT_PROFILES.hard.statMultiplier,
  very_hard: DIFFICULTY_COMBAT_PROFILES.very_hard.statMultiplier,
  impossible: DIFFICULTY_COMBAT_PROFILES.impossible.statMultiplier,
};

export function getDifficultyCombatProfile(difficulty: DifficultyId): DifficultyCombatProfile {
  return DIFFICULTY_COMBAT_PROFILES[difficulty] ?? DIFFICULTY_COMBAT_PROFILES.normal;
}

export function scaleEnemyStat(
  baseValue: number,
  multiplier: number,
  allowZero = false,
): number {
  if (allowZero && baseValue <= 0) return 0;
  return Math.max(1, Math.round(baseValue * multiplier));
}

export function getScaledDebuffRounds(baseRounds: number, difficulty: DifficultyId): number {
  const penalty = getDifficultyCombatProfile(difficulty).debuffDurationPenalty;
  return Math.max(1, baseRounds - penalty);
}

/** Diminishing-returns percentage armor mitigation: armor / (armor + 26), capped at 70%. */
export function getArmorReductionFraction(armor: number): number {
  if (armor <= 0) return 0;
  return Math.min(0.7, armor / (armor + 26));
}

/** Rounded integer percentage (0..70) for display in CombatView, Power Forge, and Stats. */
export function getArmorReductionPercent(armor: number): number {
  return Math.round(getArmorReductionFraction(armor) * 100);
}

/** Applies percentage armor reduction, guaranteeing at least 1 damage on any non-immune hit. */
export function applyArmorMitigation(rawDamage: number, armor: number): number {
  if (rawDamage <= 0) return 0;
  const reduction = getArmorReductionFraction(armor);
  return Math.max(1, Math.round(rawDamage * (1 - reduction)));
}

/**
 * Deterministic ±10% combat variance multiplier in [0.90, 1.10].
 * Keeps exchanges feeling organic across rounds while remaining 100% reproducible for Time Rewind and unit tests.
 */
export function getDeterministicVarianceFactor(seedKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < seedKey.length; i++) {
    hash ^= seedKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  const bucket = (hash >>> 0) % 21; // 0..20
  return 0.9 + bucket * 0.01; // 0.90 .. 1.10
}

export function getEffectiveEnemyAgility(combat: ActiveCombatState): number {
  let agi = combat.enemyAgility;
  if (combat.enemyStunnedRounds > 0) agi = Math.floor(agi * 0.25);
  else if (combat.enemySlowedRounds > 0) agi = Math.floor(agi * 0.5);
  else if (combat.enemyDrowsyRounds > 0) agi = Math.floor(agi * 0.65);
  if ((combat.enemyEnragedRounds ?? 0) > 0) {
    agi = Math.floor(agi * 0.75);
  }
  return Math.max(2, agi);
}

export function getEffectiveEnemyArmor(combat: ActiveCombatState): number {
  return combat.enemyWeakPointFound ? Math.floor(combat.enemyArmor / 2) : combat.enemyArmor;
}

export function evaluateHitQuality(
  attackScore: number,
  enemyAgility: number,
  fullFactor = 1,
  partialFactor = 0.6,
): HitQuality {
  if (attackScore >= enemyAgility * fullFactor) return 'full';
  if (attackScore >= enemyAgility * partialFactor) return 'partial';
  return 'miss';
}

export function getPlayerDodgeScore(state: GameState, combat: ActiveCombatState): number {
  const p = state.powers;
  const penalties =
    (combat.berserkActive ? 8 : 0) + (combat.playerAllOutDodgePenalty ? 20 : 0);
  return (
    Math.max(4, state.attributes.agility - penalties) +
    (p.speedMultiplier > 1 ? p.speedMultiplier * 3 : 0) +
    (p.hasPrecognition ? 12 : 0) +
    (p.sixthSenseName ? 6 : 0) +
    (combat.telepathyReadActive ? 12 : 0) +
    (p.hasPhotoMemory && combat.round >= 2 ? 10 : 0) +
    (p.hasNightVision && combat.isDarkEncounter ? 6 : 0)
  );
}

export function getPlayerAccuracyBonus(state: GameState, combat: ActiveCombatState): number {
  const p = state.powers;
  return (
    (combat.invisibleActive ? 25 : 0) +
    (combat.enemyExposed ? 20 : 0) +
    (combat.telepathyReadActive ? 10 : 0) +
    (p.hasPhotoMemory && combat.round >= 2 ? 10 : 0) +
    (p.hasNightVision && combat.isDarkEncounter ? 8 : 0)
  );
}

/** Shared helper for Speed Flurry base damage (scales with Agility + Speed Multiplier). */
export function getEffectiveSpeedFlurryDamage(state: GameState): number {
  return Math.round(state.attributes.agility * 0.85 + state.powers.speedMultiplier * 10);
}

/** Shared helper for Ranged Ray accuracy score (origin-appropriate attribute or Marksmanship). */
export function getEffectiveRayAccuracy(
  state: GameState,
  accBonus: number,
  extraBonus = 6,
): number {
  const rayType = state.powers.rayType;
  const base =
    rayType === 'mental'
      ? Math.max(state.skills.marksmanship, state.attributes.psyche)
      : state.powerOrigin === 'inventor' || rayType === 'kinetic' || rayType === 'explosive'
        ? Math.max(
            state.skills.marksmanship,
            Math.round(state.attributes.intelligence * 0.7 + state.skills.marksmanship * 0.4),
          )
        : Math.max(
            state.skills.marksmanship,
            Math.round((state.attributes.psyche + state.attributes.agility) * 0.55),
          );
  return base + accBonus + extraBonus;
}

/** Shared helper for Ranged Ray base damage (light scaling with relevant origin attribute). */
export function getEffectiveRayDamage(state: GameState): number {
  const base = state.powers.rayDamage;
  if (base <= 0) return 0;
  const rayType = state.powers.rayType;
  const attrBonus =
    rayType === 'mental'
      ? Math.round(state.attributes.psyche * 0.25)
      : state.powerOrigin === 'inventor' || rayType === 'kinetic' || rayType === 'explosive'
        ? Math.round(state.attributes.intelligence * 0.2)
        : Math.round(Math.max(state.attributes.psyche, state.attributes.agility) * 0.15);
  return base + attrBonus;
}

/** Shared helper for Super / AoE Ray base damage (light attribute scaling). */
export function getEffectiveSuperRayDamage(state: GameState): number {
  const base = state.powers.superRayDamage;
  if (base <= 0) return 0;
  const attrBonus = Math.round(Math.max(state.attributes.psyche, state.attributes.agility) * 0.15);
  return base + attrBonus;
}

export function applyDamageToEnemy(
  combat: ActiveCombatState,
  rawDamage: number,
  damageType: string,
  hitQuality: HitQuality,
  log: string[],
  hitText: string,
  partialText: string,
  missText: string,
  options?: { armorPenetrationFraction?: number; varianceKey?: string },
): number {
  const ep = getPronouns(combat.enemyPronouns);
  if (hitQuality === 'miss') {
    log.push(missText);
    return 0;
  }
  if (combat.enemyImmunities.includes(damageType)) {
    log.push(
      `${combat.enemyName} laughs as ${ep.subj} shrugs off your ${damageType} attack—completely immune!`,
    );
    return 0;
  }
  const baseArmor = getEffectiveEnemyArmor(combat);
  const pen = options?.armorPenetrationFraction ?? 0;
  const effectiveArmor = pen > 0 ? Math.floor(baseArmor * (1 - pen)) : baseArmor;
  const variance = getDeterministicVarianceFactor(
    options?.varianceKey ?? `${combat.enemyId}:${combat.round}:${damageType}:${rawDamage}`,
  );
  const variedRaw = Math.max(1, Math.round(rawDamage * variance));
  const scaled = hitQuality === 'full' ? variedRaw : Math.max(1, Math.floor(variedRaw / 2));
  const net = applyArmorMitigation(scaled, effectiveArmor);
  combat.enemyHp = Math.max(0, combat.enemyHp - net);
  log.push(
    `${hitQuality === 'full' ? hitText : partialText} (${net} damage dealt; ${combat.enemyName} HP: ${combat.enemyHp}/${combat.enemyMaxHp}).`,
  );
  return net;
}
