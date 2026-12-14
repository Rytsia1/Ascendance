import type { GameState } from '../../types/gameState';
import { ENEMIES } from '../../data/enemies';
import { applyCombatEndOfRoundTicks, resolveEnemyTurn } from './enemyTurn';
import { applyTimeRewind, resolvePlayerAction } from './playerTurn';
import type { CombatTurnOutcome } from './types';

export type { CombatActionOption, CombatTurnOutcome, HitQuality } from './types';
export { startCombatEncounter } from './encounter';
export { getAvailableCombatActions } from './actions';
export {
  DIFFICULTY_HP_FACTOR,
  getEffectiveEnemyAgility,
  getEffectiveEnemyArmor,
  evaluateHitQuality,
  getPlayerDodgeScore,
} from './formulas';

export function resolveCombatTurn(state: GameState, actionId: string): CombatTurnOutcome {
  const c = state.activeCombat;
  if (!c) return { status: 'victory' };

  if (actionId === 'use_time_rewind' && applyTimeRewind(state)) {
    return { status: 'ongoing' };
  }

  const enemy = ENEMIES[c.enemyId];
  const log: string[] = [];

  // Save snapshot for potential Time Rewind next round
  c.previousRoundSnapshot = {
    playerHp: state.hp,
    enemyHp: c.enemyHp,
    round: c.round,
    enemyStunnedRounds: c.enemyStunnedRounds,
    enemySlowedRounds: c.enemySlowedRounds,
    berserkActive: c.berserkActive,
    superRayCharged: c.superRayCharged,
  };

  // Syndicate / Watch network opening assist bonus on round 1 if active
  if (
    c.round === 1 &&
    state.syndicate.active &&
    state.syndicate.readinessBonus > 0 &&
    c.enemyId !== 'street_raider'
  ) {
    const bonusDmg = state.syndicate.readinessBonus;
    c.enemyHp = Math.max(1, c.enemyHp - bonusDmg);
    log.push(
      state.syndicate.mode === 'syndicate'
        ? `Your syndicate crew lays down distracting covering fire as the fight erupts, rattling ${c.enemyName} for ${bonusDmg} damage!`
        : `Your Civic Watch spotters flash strobe markers and relay ${c.enemyName}’s blind spots, letting you open with a crisp ${bonusDmg}-damage strike!`,
    );
  }

  const playerOutcome = resolvePlayerAction(state, actionId, log);
  if (playerOutcome.parleySceneId) {
    state.activeCombat = null;
    return { status: 'parley', nextSceneId: playerOutcome.parleySceneId };
  }

  if (playerOutcome.playerBrokeInvis && c.invisibleActive) {
    c.invisibleActive = false;
  }

  if (c.enemyHp <= 0) {
    const victoryId = c.victorySceneId;
    state.activeCombat = null;
    return { status: 'victory', nextSceneId: victoryId };
  }

  resolveEnemyTurn(state, enemy, playerOutcome.skipEnemyAttackForInvis, log);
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
