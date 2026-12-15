import type { ActiveCombatState, DifficultyId, GameState } from '../../types/gameState';
import { getPronouns } from '../stats';
import type { HitQuality } from './types';

export interface DifficultyCombatProfile {
  statMultiplier: number;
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
    statMultiplier: 1.35,
    parleyThreshold: 105,
    stunHitFactor: 0.85,
    debuffDurationPenalty: 0,
    smartAttackSelection: true,
    heavyStrikeEvery: 3,
    heavyStrikeMultiplier: 1.15,
    dodgeFullFactor: 1.5,
    dodgeGlancingFactor: 1.0,
    threatNote: 'Enemies at 1.35x stats, adaptive AI, heavy strikes every 3rd round, harder parley.',
  },
  very_hard: {
    statMultiplier: 1.8,
    parleyThreshold: 115,
    stunHitFactor: 0.95,
    debuffDurationPenalty: 1,
    smartAttackSelection: true,
    heavyStrikeEvery: 2,
    heavyStrikeMultiplier: 1.2,
    dodgeFullFactor: 1.55,
    dodgeGlancingFactor: 1.05,
    threatNote: 'Enemies at 1.80x stats, adaptive AI, heavy strikes every 2nd round, -1r debuff duration.',
  },
  impossible: {
    statMultiplier: 2.0,
    parleyThreshold: 125,
    stunHitFactor: 1.0,
    debuffDurationPenalty: 1,
    smartAttackSelection: true,
    heavyStrikeEvery: 2,
    heavyStrikeMultiplier: 1.25,
    dodgeFullFactor: 1.6,
    dodgeGlancingFactor: 1.1,
    threatNote: 'Enemies at 2.00x stats, ruthless AI, +25% heavy strikes every 2nd round, high debuff & parley resistance.',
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

export function getEffectiveEnemyAgility(combat: ActiveCombatState): number {
  let agi = combat.enemyAgility;
  if (combat.enemyStunnedRounds > 0) agi = Math.floor(agi * 0.25);
  else if (combat.enemySlowedRounds > 0) agi = Math.floor(agi * 0.5);
  else if (combat.enemyDrowsyRounds > 0) agi = Math.floor(agi * 0.65);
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
  return (
    Math.max(5, state.attributes.agility - (combat.berserkActive ? 8 : 0)) +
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

export function applyDamageToEnemy(
  combat: ActiveCombatState,
  rawDamage: number,
  damageType: string,
  hitQuality: HitQuality,
  log: string[],
  hitText: string,
  partialText: string,
  missText: string,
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
  const effectiveArmor = getEffectiveEnemyArmor(combat);
  const scaled = hitQuality === 'full' ? rawDamage : Math.floor(rawDamage / 2);
  const net = Math.max(0, scaled - effectiveArmor);
  if (net <= 0) {
    log.push(
      `${hitQuality === 'full' ? hitText : partialText} However, ${ep.poss} ${combat.enemyArmorDescription} completely absorbs the impact!`,
    );
    return 0;
  }
  combat.enemyHp = Math.max(0, combat.enemyHp - net);
  log.push(
    `${hitQuality === 'full' ? hitText : partialText} (${net} damage dealt; ${combat.enemyName} HP: ${combat.enemyHp}/${combat.enemyMaxHp}).`,
  );
  return net;
}
