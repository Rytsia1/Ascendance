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
  const defMult = profile.defenseMultiplier;
  const isDreamDebuffed = Boolean(state.dreamDebuffedBosses?.includes(enemy.id));
  const dreamMult = isDreamDebuffed ? 0.85 : 1;
  const scaledHp = Math.max(1, Math.round(scaleEnemyStat(enemy.maxHp, mult) * dreamMult));
  const rawFraction =
    typeof config.initialHpFraction === 'function'
      ? config.initialHpFraction(state)
      : config.initialHpFraction;
  const hasFraction =
    typeof rawFraction === 'number' &&
    rawFraction > 0 &&
    rawFraction < 1;
  const startHp = hasFraction
    ? Math.max(1, Math.round(scaledHp * rawFraction!))
    : scaledHp;
  const hasAlias = state.civilian.alias && state.civilian.alias !== 'Unmasked';
  const aliasClause = hasAlias ? `as ${state.civilian.alias} ` : '';
  const align = state.alignment.trueAlignment;
  const alignmentCue =
    align === 'hero'
      ? `You square your shoulders—controlled, deliberate, determined to end this cleanly ${aliasClause}without crossing lines you can’t take back.`
      : align === 'villain'
        ? `A cold grin settles behind your stance—${enemy.name} is about to learn why Fairfield’s streets whisper ${hasAlias ? `${state.civilian.alias}’s` : 'your'} name with fear.`
        : align === 'vigilante'
          ? `No speeches, no precinct rules—you lock onto ${enemy.name}’s stance, ready to hit hard enough that ${enemy.pronouns === 'she' ? 'she' : 'he'} never forgets the lesson.`
          : null;

  const openingLog = [enemy.openingLine];
  if (alignmentCue) {
    openingLog.push(alignmentCue);
  }
  if (isDreamDebuffed) {
    openingLog.push(
      `Dark circles ring ${enemy.name}’s eyes—the relentless Nightmare you planted in ${enemy.pronouns === 'she' ? 'her' : 'his'} sleep leaves ${enemy.pronouns === 'she' ? 'her' : 'him'} visibly frayed (-15% HP, AGI & PSY)!`,
    );
  }
  if (hasFraction) {
    openingLog.push(
      `${enemy.name} enters the clash already bruised and spending reserves (${startHp}/${scaledHp} HP).`,
    );
  }

  const combat: ActiveCombatState = {
    enemyId: enemy.id,
    enemyName: enemy.name,
    enemyTitle: enemy.title,
    enemyPronouns: enemy.pronouns,
    enemyHp: startHp,
    enemyMaxHp: scaledHp,
    enemyArmor: scaleEnemyStat(enemy.armor, defMult, true),
    enemyArmorDescription: enemy.armorDescription,
    enemyStrength: scaleEnemyStat(enemy.strength, mult),
    enemyAgility: Math.max(4, Math.round(scaleEnemyStat(enemy.agility, defMult) * dreamMult)),
    enemyFighting: scaleEnemyStat(enemy.fighting, defMult),
    enemyPsyche: Math.max(4, Math.round(scaleEnemyStat(enemy.psyche, defMult) * dreamMult)),
    enemyRangedDamage: scaleEnemyStat(enemy.rangedDamage, mult),
    enemyDamageType: enemy.damageType,
    enemyImmunities: [...enemy.immunities],
    isDarkEncounter: Boolean(enemy.isDarkEncounter),
    isSealedOrMechanical: Boolean(enemy.isSealedOrMechanical),
    enemyWeakPointFound: false,
    enemyStunnedRounds: 0,
    stunCooldownRounds: 0,
    enemySlowedRounds: 0,
    enemyEmotionDisruptedRounds: 0,
    enemyEnragedRounds: 0,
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
    invisibilityCooldownRounds: 0,
    superRayCharged: false,
    timeRewindUsed: false,
    maneuverCooldowns: {},
    playerAllOutDodgePenalty: false,
    canSurrenderOrParley: Boolean(config.canSurrenderOrParley && config.parleySceneId),
    combatLog: openingLog,
    victorySceneId: config.victorySceneId,
    defeatSceneId: config.defeatSceneId,
    parleySceneId: config.parleySceneId,
  };

  state.activeCombat = combat;
  return combat;
}
