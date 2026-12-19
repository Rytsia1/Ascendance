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
    enemyStrength: c.enemyStrength,
    enemyAgility: c.enemyAgility,
    enemyFighting: c.enemyFighting,
    enemyPsyche: c.enemyPsyche,
    round: c.round,
    enemyWeakPointFound: c.enemyWeakPointFound,
    enemyStunnedRounds: c.enemyStunnedRounds,
    stunCooldownRounds: c.stunCooldownRounds ?? 0,
    enemySlowedRounds: c.enemySlowedRounds,
    enemyEmotionDisruptedRounds: c.enemyEmotionDisruptedRounds,
    enemyEnragedRounds: c.enemyEnragedRounds ?? 0,
    enemyDrowsyRounds: c.enemyDrowsyRounds,
    enemyGearJammedRounds: c.enemyGearJammedRounds,
    enemyExposed: c.enemyExposed,
    telepathyReadActive: c.telepathyReadActive,
    mindControlUsed: c.mindControlUsed,
    wakingHazeUsed: c.wakingHazeUsed,
    materialsSabotageUsed: c.materialsSabotageUsed,
    revealedIntelFlag: c.revealedIntelFlag,
    berserkActive: c.berserkActive,
    invisibleActive: c.invisibleActive,
    invisibilityCooldownRounds: c.invisibilityCooldownRounds ?? 0,
    superRayCharged: c.superRayCharged,
    maneuverCooldowns: { ...(c.maneuverCooldowns ?? {}) },
  };
}

export function applyTimeRewind(state: GameState): boolean {
  const c = state.activeCombat;
  if (!c || !state.powers.hasTimeRewind || !c.previousRoundSnapshot || c.timeRewindUsed) {
    return false;
  }

  const snap = c.previousRoundSnapshot;
  // Roll back any combat intel flag unlocked during the rewound round
  if (c.revealedIntelFlag && c.revealedIntelFlag !== snap.revealedIntelFlag) {
    delete state.flags[c.revealedIntelFlag];
  }

  state.hp = snap.playerHp;
  if (snap.playerInventory) {
    state.inventory = [...snap.playerInventory];
  }
  c.enemyHp = snap.enemyHp;
  if (typeof snap.enemyStrength === 'number') c.enemyStrength = snap.enemyStrength;
  if (typeof snap.enemyAgility === 'number') c.enemyAgility = snap.enemyAgility;
  if (typeof snap.enemyFighting === 'number') c.enemyFighting = snap.enemyFighting;
  if (typeof snap.enemyPsyche === 'number') c.enemyPsyche = snap.enemyPsyche;
  c.round = snap.round;
  c.enemyWeakPointFound = snap.enemyWeakPointFound;
  c.enemyStunnedRounds = snap.enemyStunnedRounds;
  c.stunCooldownRounds = snap.stunCooldownRounds ?? 0;
  c.enemySlowedRounds = snap.enemySlowedRounds;
  c.enemyEmotionDisruptedRounds = snap.enemyEmotionDisruptedRounds;
  c.enemyEnragedRounds = snap.enemyEnragedRounds ?? 0;
  c.enemyDrowsyRounds = snap.enemyDrowsyRounds;
  c.enemyGearJammedRounds = snap.enemyGearJammedRounds;
  c.enemyExposed = snap.enemyExposed;
  c.telepathyReadActive = snap.telepathyReadActive;
  c.mindControlUsed = snap.mindControlUsed;
  c.wakingHazeUsed = snap.wakingHazeUsed;
  c.materialsSabotageUsed = snap.materialsSabotageUsed;
  c.revealedIntelFlag = snap.revealedIntelFlag;
  c.berserkActive = snap.berserkActive;
  c.invisibleActive = snap.invisibleActive;
  c.invisibilityCooldownRounds = snap.invisibilityCooldownRounds ?? 0;
  c.superRayCharged = snap.superRayCharged;
  c.maneuverCooldowns = { ...(snap.maneuverCooldowns ?? {}) };
  c.playerAllOutDodgePenalty = false;
  c.timeRewindUsed = true;
  c.previousRoundSnapshot = undefined;
  c.combatLog = [
    'Fractures of silver light ripple across the battlefield as you yank the last six seconds backward—undoing the previous exchange completely!',
  ];
  return true;
}
