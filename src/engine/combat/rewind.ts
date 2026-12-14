import type { CombatRoundSnapshot, GameState } from '../../types/gameState';

/**
 * Captures every piece of mutable combat & consumable state at the start of a round
 * so Time Rewind can restore the exact pre-round state without leaks.
 */
export function captureCombatRoundSnapshot(state: GameState): CombatRoundSnapshot {
  const c = state.activeCombat!;
  return {
    playerHp: state.hp,
    playerInventory: [...state.inventory],
    enemyHp: c.enemyHp,
    round: c.round,
    enemyWeakPointFound: c.enemyWeakPointFound,
    enemyStunnedRounds: c.enemyStunnedRounds,
    enemySlowedRounds: c.enemySlowedRounds,
    berserkActive: c.berserkActive,
    invisibleActive: c.invisibleActive,
    superRayCharged: c.superRayCharged,
  };
}

export function applyTimeRewind(state: GameState): boolean {
  const c = state.activeCombat;
  if (!c || !state.powers.hasTimeRewind || !c.previousRoundSnapshot || c.timeRewindUsed) {
    return false;
  }

  const snap = c.previousRoundSnapshot;
  state.hp = snap.playerHp;
  if (snap.playerInventory) {
    state.inventory = [...snap.playerInventory];
  }
  c.enemyHp = snap.enemyHp;
  c.round = snap.round;
  c.enemyWeakPointFound = snap.enemyWeakPointFound;
  c.enemyStunnedRounds = snap.enemyStunnedRounds;
  c.enemySlowedRounds = snap.enemySlowedRounds;
  c.berserkActive = snap.berserkActive;
  c.invisibleActive = snap.invisibleActive;
  c.superRayCharged = snap.superRayCharged;
  c.timeRewindUsed = true;
  c.previousRoundSnapshot = undefined;
  c.combatLog = [
    'Fractures of silver light ripple across the battlefield as you yank the last six seconds backward—undoing the previous exchange completely!',
  ];
  return true;
}
