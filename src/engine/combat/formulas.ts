import type { ActiveCombatState, GameState } from '../../types/gameState';
import { getPronouns } from '../stats';
import type { HitQuality } from './types';

export const DIFFICULTY_HP_FACTOR: Record<string, number> = {
  ridiculously_easy: 0.75,
  very_easy: 0.85,
  easy: 0.92,
  normal: 1.0,
  hard: 1.1,
  very_hard: 1.2,
  impossible: 1.3,
};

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
