import type { GameState } from '../../types/gameState';
import { ENEMIES } from '../../data/enemies';
import { validateCombatAction } from './actions';
import { applyCombatEndOfRoundTicks, resolveEnemyTurn } from './enemyTurn';
import { resolvePlayerAction } from './playerTurn';
import { applyTimeRewind, captureCombatRoundSnapshot } from './rewind';
import type { CombatActionId, CombatTurnOutcome } from './types';

export { COMBAT_ACTION_IDS, isCombatActionId } from './types';
export type {
  CombatActionId,
  CombatActionOption,
  CombatActionValidationResult,
  CombatTurnOutcome,
  HitQuality,
} from './types';
export { startCombatEncounter } from './encounter';
export { getAvailableCombatActions, validateCombatAction } from './actions';
export { captureCombatRoundSnapshot, applyTimeRewind } from './rewind';
export { buildPostDefeatChoices, resolveBonusPowerKind } from './postDefeat';
export type {
  PostDefeatBonusPowerKind,
  PostDefeatConfig,
  PostDefeatDisposition,
} from './postDefeat';
export {
  DIFFICULTY_COMBAT_PROFILES,
  DIFFICULTY_HP_FACTOR,
  getDifficultyCombatProfile,
  scaleEnemyStat,
  getScaledDebuffRounds,
  getArmorReductionFraction,
  getArmorReductionPercent,
  applyArmorMitigation,
  getDeterministicVarianceFactor,
  getEffectiveEnemyAgility,
  getEffectiveEnemyArmor,
  evaluateHitQuality,
  getPlayerDodgeScore,
  getPlayerAccuracyBonus,
  getEffectiveSpeedFlurryDamage,
  getEffectiveRayAccuracy,
  getEffectiveRayDamage,
  getEffectiveSuperRayDamage,
} from './formulas';
export type { DifficultyCombatProfile } from './formulas';

export function resolveCombatTurn(
  state: GameState,
  actionId: CombatActionId | string,
): CombatTurnOutcome {
  const c = state.activeCombat;
  if (!c) return { status: 'rejected', reason: 'No active combat encounter.' };

  // Validate action strictly BEFORE snapshotting, round-1 assists, or enemy turns
  const validation = validateCombatAction(state, actionId);
  if (!validation.ok) {
    return { status: 'rejected', reason: validation.reason };
  }

  const validActionId = validation.actionId;

  if (validActionId === 'use_time_rewind') {
    if (applyTimeRewind(state)) {
      return { status: 'ongoing' };
    }
    return { status: 'rejected', reason: 'Time Rewind could not be applied.' };
  }

  const enemy = ENEMIES[c.enemyId];
  const log: string[] = [];

  // Capture complete mutable combat & consumable state BEFORE any turn mutations
  c.previousRoundSnapshot = captureCombatRoundSnapshot(state);

  // Syndicate / Watch network opening assist bonus on round 1 if active
  if (
    c.round === 1 &&
    state.syndicate.active &&
    state.syndicate.readinessBonus > 0 &&
    c.enemyId !== 'ironjack_raider'
  ) {
    const bonusDmg = state.syndicate.readinessBonus;
    c.enemyHp = Math.max(1, c.enemyHp - bonusDmg);
    log.push(
      state.syndicate.mode === 'syndicate'
        ? `Your syndicate crew lays down distracting covering fire as the fight erupts, rattling ${c.enemyName} for ${bonusDmg} damage!`
        : `Your Civic Watch spotters flash strobe markers and relay ${c.enemyName}’s blind spots, letting you open with a crisp ${bonusDmg}-damage strike!`,
    );
  }

  const playerOutcome = resolvePlayerAction(state, validActionId, log);
  if (playerOutcome.parleySceneId) {
    state.activeCombat = null;
    return { status: 'parley', nextSceneId: playerOutcome.parleySceneId };
  }

  if (playerOutcome.playerBrokeInvis && c.invisibleActive) {
    c.invisibleActive = false;
    c.invisibilityCooldownRounds = 2;
  }

  if (c.enemyHp <= 0) {
    const victoryId = c.victorySceneId;
    const bossId = c.enemyId;
    if (!state.bossVictories) {
      state.bossVictories = {};
    }
    const existingDiffs = state.bossVictories[bossId] ?? [];
    if (!existingDiffs.includes(state.difficulty)) {
      state.bossVictories[bossId] = [...existingDiffs, state.difficulty];
    }
    state.activeCombat = null;
    return { status: 'victory', nextSceneId: victoryId };
  }

  if (!playerOutcome.skipEnemyTurn) {
    resolveEnemyTurn(state, enemy, playerOutcome.skipEnemyAttackForInvis, log);
  }
  applyCombatEndOfRoundTicks(state, log);

  if (state.hp <= 0) {
    const defeatId = c.defeatSceneId;
    state.activeCombat = null;
    return { status: 'defeat', nextSceneId: defeatId };
  }

  c.round += 1;
  c.combatLog = log;
  return { status: 'ongoing' };
}
