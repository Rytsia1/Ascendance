import type { GameState } from '../../types/gameState';
import type { EnemyDefinition } from '../../types/scene';
import { damageHp, healHp } from '../stats';
import {
  applyArmorMitigation,
  getArmorReductionPercent,
  getDeterministicVarianceFactor,
  getDifficultyCombatProfile,
  getPlayerDodgeScore,
} from './formulas';

export function resolveEnemyTurn(
  state: GameState,
  enemy: EnemyDefinition,
  skipEnemyAttackForInvis: boolean,
  log: string[],
): void {
  const c = state.activeCombat!;
  const p = state.powers;
  const profile = getDifficultyCombatProfile(state.difficulty);

  if (skipEnemyAttackForInvis) {
    log.push(
      `${c.enemyName} lashes out blindly at where you were standing a second ago, hitting nothing.`,
    );
    return;
  }

  if (c.enemyStunnedRounds > 0) {
    c.enemyStunnedRounds -= 1;
    log.push(
      `${c.enemyName} struggles against your disruption and cannot mount an attack this round!`,
    );
    return;
  }

  const defaultUseRanged = c.round % 2 === 0;
  let useRanged = defaultUseRanged;

  if (profile.smartAttackSelection) {
    const meleeImmune = p.immunities.includes('physical');
    const rangedImmune = p.immunities.includes(c.enemyDamageType);

    if (rangedImmune && !meleeImmune) {
      useRanged = false;
    } else if (meleeImmune && !rangedImmune) {
      useRanged = true;
    } else {
      const projectedMelee = c.enemyStrength + 6;
      const projectedRanged =
        c.enemyGearJammedRounds > 0
          ? Math.max(2, Math.round(c.enemyRangedDamage * 0.6))
          : c.enemyRangedDamage;

      if (projectedRanged > projectedMelee) {
        useRanged = true;
      } else if (projectedMelee > projectedRanged) {
        useRanged = false;
      } else {
        useRanged = defaultUseRanged;
      }
    }
  }

  const attackDesc = useRanged
    ? enemy.rangedDescriptions[c.round % enemy.rangedDescriptions.length]
    : enemy.attackDescriptions[c.round % enemy.attackDescriptions.length];
  const dmgType = useRanged ? c.enemyDamageType : 'physical';

  let rawEnemyDmg = useRanged ? c.enemyRangedDamage : c.enemyStrength + 6;
  const isHeavyStrike =
    profile.heavyStrikeEvery > 0 && c.round % profile.heavyStrikeEvery === 0;
  if (isHeavyStrike) {
    rawEnemyDmg = Math.round(rawEnemyDmg * profile.heavyStrikeMultiplier);
  }
  if (c.enemyEmotionDisruptedRounds > 0) {
    rawEnemyDmg = Math.max(2, Math.round(rawEnemyDmg * 0.75));
  }
  if ((c.enemyEnragedRounds ?? 0) > 0) {
    rawEnemyDmg = Math.round(rawEnemyDmg * 1.35);
  }
  if (useRanged && c.enemyGearJammedRounds > 0) {
    rawEnemyDmg = Math.max(2, Math.round(rawEnemyDmg * 0.6));
  }

  const playerDodge = getPlayerDodgeScore(state, c);
  const baseEnemyAccuracy =
    (c.enemyEnragedRounds ?? 0) > 0
      ? Math.round(c.enemyFighting * 0.75)
      : c.enemyFighting;
  const enemyAccuracy =
    baseEnemyAccuracy -
    (c.enemySlowedRounds > 0 ? 10 : 0) -
    (c.enemyEmotionDisruptedRounds > 0 ? 12 : 0) -
    (c.enemyDrowsyRounds > 0 ? 10 : 0) -
    (useRanged && c.enemyGearJammedRounds > 0 ? 8 : 0);

  const strikePrefix = isHeavyStrike ? '[Relentless Strike] ' : '';

  if (p.immunities.includes(dmgType)) {
    log.push(
      `${strikePrefix}${attackDesc} You walk right through it—your immunity to ${dmgType} nullifies every bit of damage!`,
    );
  } else if (playerDodge >= enemyAccuracy * profile.dodgeFullFactor) {
    log.push(`${strikePrefix}${attackDesc} You read the motion cleanly and evade without a scratch.`);
  } else {
    const glancing = playerDodge >= enemyAccuracy * profile.dodgeGlancingFactor;
    const variance = getDeterministicVarianceFactor(
      `enemy:${c.enemyId}:${c.round}:${useRanged ? 'ranged' : 'melee'}`,
    );
    const variedEnemyDmg = Math.max(1, Math.round(rawEnemyDmg * variance));
    const incoming = glancing ? Math.max(1, Math.floor(variedEnemyDmg * 0.55)) : variedEnemyDmg;
    const net = applyArmorMitigation(incoming, p.armorStrength);
    const armorPct = getArmorReductionPercent(p.armorStrength);
    const armorClause =
      armorPct > 0
        ? ` (${p.armorDescription || 'armor'} absorbs ${armorPct}%)`
        : '';
    damageHp(state, net);
    log.push(
      `${strikePrefix}${attackDesc} ${glancing ? 'You partially deflect it, taking' : 'It connects solidly for'} ${net} damage${armorClause}! (Your HP: ${state.hp}/${state.maxHp})`,
    );
  }
}

export function applyCombatEndOfRoundTicks(state: GameState, log: string[]): void {
  const c = state.activeCombat!;
  const p = state.powers;

  if (c.stunCooldownRounds > 0) {
    c.stunCooldownRounds -= 1;
  }
  if (c.invisibilityCooldownRounds > 0) {
    c.invisibilityCooldownRounds -= 1;
  }
  if (c.enemySlowedRounds > 0) {
    c.enemySlowedRounds -= 1;
  }
  if (c.enemyEmotionDisruptedRounds > 0) {
    c.enemyEmotionDisruptedRounds -= 1;
  }
  if ((c.enemyEnragedRounds ?? 0) > 0) {
    c.enemyEnragedRounds = Math.max(0, (c.enemyEnragedRounds ?? 0) - 1);
  }
  if (c.maneuverCooldowns) {
    for (const key of Object.keys(c.maneuverCooldowns)) {
      if (c.maneuverCooldowns[key] > 1) {
        c.maneuverCooldowns[key] -= 1;
      } else {
        delete c.maneuverCooldowns[key];
      }
    }
  }
  c.playerAllOutDodgePenalty = false;
  if (c.enemyDrowsyRounds > 0) {
    c.enemyDrowsyRounds -= 1;
  }
  if (c.enemyGearJammedRounds > 0) {
    c.enemyGearJammedRounds -= 1;
  }

  if (c.round === 1 && p.hasPhotoMemory) {
    log.push(
      `Photographic Memory locks onto ${c.enemyName}’s footwork and tells (+10 Accuracy & +10 Dodge from Round 2 onward)!`,
    );
  }

  if (state.hp > 0 && p.regenTier >= 2 && state.hp < state.maxHp) {
    const regenFrac = p.regenTier === 4 ? 0.2 : p.regenTier === 3 ? 0.1 : 0.05;
    const healed = healHp(state, Math.max(2, Math.round(state.maxHp * regenFrac)));
    if (healed > 0) {
      log.push(
        `Your cellular regeneration knits bruised tissue (+${healed} HP; now ${state.hp}/${state.maxHp}).`,
      );
    }
  }
}
