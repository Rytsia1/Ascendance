import type { ActiveCombatState, GameState } from '../../types/gameState';
import type { CombatSceneConfig } from '../../types/scene';
import { ENEMIES } from '../../data/enemies';
import { getDifficultyCombatProfile, scaleEnemyStat } from './formulas';

export function startCombatEncounter(
  state: GameState,
  config: CombatSceneConfig,
): ActiveCombatState {
  const enemy = ENEMIES[config.enemyId];
  if (!enemy) {
    throw new Error(`Unknown enemy ID: ${config.enemyId}`);
  }

  const profile = getDifficultyCombatProfile(state.difficulty);
  const mult = profile.statMultiplier;
  const scaledHp = scaleEnemyStat(enemy.maxHp, mult);
  const hasFraction =
    typeof config.initialHpFraction === 'number' &&
    config.initialHpFraction > 0 &&
    config.initialHpFraction < 1;
  const startHp = hasFraction
    ? Math.max(1, Math.round(scaledHp * config.initialHpFraction!))
    : scaledHp;
  const openingLog = hasFraction
    ? [
        enemy.openingLine,
        `${enemy.name} enters the clash already bruised and spending reserves (${startHp}/${scaledHp} HP).`,
      ]
    : [enemy.openingLine];

  const combat: ActiveCombatState = {
    enemyId: enemy.id,
    enemyName: enemy.name,
    enemyTitle: enemy.title,
    enemyPronouns: enemy.pronouns,
    enemyHp: startHp,
    enemyMaxHp: scaledHp,
    enemyArmor: scaleEnemyStat(enemy.armor, mult, true),
    enemyArmorDescription: enemy.armorDescription,
    enemyStrength: scaleEnemyStat(enemy.strength, mult),
    enemyAgility: scaleEnemyStat(enemy.agility, mult),
    enemyFighting: scaleEnemyStat(enemy.fighting, mult),
    enemyPsyche: scaleEnemyStat(enemy.psyche, mult),
    enemyRangedDamage: scaleEnemyStat(enemy.rangedDamage, mult),
    enemyDamageType: enemy.damageType,
    enemyImmunities: [...enemy.immunities],
    isDarkEncounter: Boolean(enemy.isDarkEncounter),
    enemyWeakPointFound: false,
    enemyStunnedRounds: 0,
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
    superRayCharged: false,
    timeRewindUsed: false,
    canSurrenderOrParley: Boolean(config.canSurrenderOrParley && config.parleySceneId),
    combatLog: openingLog,
    victorySceneId: config.victorySceneId,
    defeatSceneId: config.defeatSceneId,
    parleySceneId: config.parleySceneId,
  };

  state.activeCombat = combat;
  return combat;
}
