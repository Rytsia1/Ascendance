import type { ActiveCombatState, GameState } from '../../types/gameState';
import type { CombatSceneConfig } from '../../types/scene';
import { ENEMIES } from '../../data/enemies';
import { DIFFICULTY_HP_FACTOR } from './formulas';

export function startCombatEncounter(
  state: GameState,
  config: CombatSceneConfig,
): ActiveCombatState {
  const enemy = ENEMIES[config.enemyId];
  if (!enemy) {
    throw new Error(`Unknown enemy ID: ${config.enemyId}`);
  }

  const scale = DIFFICULTY_HP_FACTOR[state.difficulty] ?? 1.0;
  const scaledHp = Math.round(enemy.maxHp * scale);

  const combat: ActiveCombatState = {
    enemyId: enemy.id,
    enemyName: enemy.name,
    enemyTitle: enemy.title,
    enemyPronouns: enemy.pronouns,
    enemyHp: scaledHp,
    enemyMaxHp: scaledHp,
    enemyArmor: enemy.armor,
    enemyArmorDescription: enemy.armorDescription,
    enemyStrength: enemy.strength,
    enemyAgility: enemy.agility,
    enemyFighting: enemy.fighting,
    enemyPsyche: enemy.psyche,
    enemyRangedDamage: enemy.rangedDamage,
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
    combatLog: [enemy.openingLine],
    victorySceneId: config.victorySceneId,
    defeatSceneId: config.defeatSceneId,
    parleySceneId: config.parleySceneId,
  };

  state.activeCombat = combat;
  return combat;
}
