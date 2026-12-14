import type { GameState } from '../../types/gameState';
import { damageHp, getPronouns, healHp } from '../stats';
import {
  applyDamageToEnemy,
  evaluateHitQuality,
  getEffectiveEnemyAgility,
} from './formulas';
import type { PlayerActionResult } from './types';

export function applyTimeRewind(state: GameState): boolean {
  const c = state.activeCombat;
  if (!c || !c.previousRoundSnapshot || c.timeRewindUsed) return false;

  const snap = c.previousRoundSnapshot;
  state.hp = snap.playerHp;
  c.enemyHp = snap.enemyHp;
  c.round = snap.round;
  c.enemyStunnedRounds = snap.enemyStunnedRounds;
  c.enemySlowedRounds = snap.enemySlowedRounds;
  c.berserkActive = snap.berserkActive;
  c.superRayCharged = snap.superRayCharged;
  c.timeRewindUsed = true;
  c.previousRoundSnapshot = undefined;
  c.combatLog = [
    'Fractures of silver light ripple across the battlefield as you yank the last six seconds backward—undoing the previous exchange completely!',
  ];
  return true;
}

export function resolvePlayerAction(
  state: GameState,
  actionId: string,
  log: string[],
): PlayerActionResult {
  const c = state.activeCombat!;
  const p = state.powers;
  const ep = getPronouns(c.enemyPronouns);
  const effEnemyAgi = getEffectiveEnemyAgility(c);
  const ambushBonus = c.invisibleActive ? 25 : 0;
  const strMult = c.berserkActive ? 2 : 1;

  let skipEnemyAttackForInvis = false;
  let playerBrokeInvis = true;

  switch (actionId) {
    case 'attack_elemental_weapon':
    case 'attack_claws':
    case 'attack_melee_weapon':
    case 'attack_unarmed': {
      const attackScore = state.skills.fighting + ambushBonus + (p.hasPrecognition ? 10 : 0);
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1, 0.6);

      let rawDmg = state.attributes.strength * strMult;
      let label = 'bare fists';
      if (actionId === 'attack_elemental_weapon' && p.elementalWeaponName) {
        rawDmg += 20;
        label = p.elementalWeaponName;
      } else if (actionId === 'attack_claws') {
        rawDmg += 20;
        label = 'razor claws';
      } else if (actionId === 'attack_melee_weapon' && state.meleeWeapon) {
        rawDmg += state.meleeWeapon.damageBonus + (p.channelMelee ? 20 : 0);
        label = state.meleeWeapon.name;
      }

      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `You surge forward and drive your ${label} cleanly into ${c.enemyName}’s guard.`,
        `${c.enemyName} twists half-aside, but your ${label} still carves a glancing blow.`,
        `${c.enemyName} reads your lunge and slips effortlessly past your ${label}.`,
      );
      break;
    }

    case 'attack_speed_flurry': {
      const attackScore = state.skills.fighting + p.speedMultiplier * 8 + ambushBonus;
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1, 0.5);
      const rawDmg = Math.round(state.attributes.strength * 0.75 + p.speedMultiplier * 8);
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `You become a blur around ${c.enemyName}, landing a blistering cascade of strikes before ${ep.subj} can blink.`,
        `${c.enemyName} raises a desperate guard, blocking half your rapid-fire blows.`,
        `Remarkably, ${c.enemyName} anticipates your vector and deflects the entire flurry.`,
      );
      break;
    }

    case 'attack_ranged_weapon': {
      const weapon = state.rangedWeapon;
      if (weapon) {
        const score = state.skills.marksmanship + ambushBonus;
        const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.6);
        const rawDmg = state.attributes.agility + weapon.damageBonus + (p.channelRanged ? 20 : 0);
        applyDamageToEnemy(
          c,
          rawDmg,
          'physical',
          quality,
          log,
          `You sight down your ${weapon.name} and put a tight burst right into ${c.enemyName}.`,
          `${c.enemyName} dives sideways, taking a grazing shot from your ${weapon.name}.`,
          `${c.enemyName} weaves out of your firing line—your shots spark harmlessly behind ${ep.obj}.`,
        );
      }
      break;
    }

    case 'attack_ray': {
      const score = state.skills.marksmanship + ambushBonus + 6;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.55);
      applyDamageToEnemy(
        c,
        p.rayDamage,
        p.rayType ?? 'energy',
        quality,
        log,
        `Your ${p.rayName} streaks across the arena and slams square into ${c.enemyName}!`,
        `${c.enemyName} twists away from the center of your ${p.rayName}, catching a scorching glancing blast.`,
        `${c.enemyName} vaults cleanly clear of your ${p.rayName}.`,
      );
      break;
    }

    case 'charge_super_ray': {
      c.superRayCharged = true;
      log.push(
        `Air distorts around you as you draw raw power inward, priming your ${p.superRayName} for next round!`,
      );
      break;
    }

    case 'attack_super_ray': {
      c.superRayCharged = false;
      if (p.superRayRecoil) {
        const recoil = Math.max(4, Math.floor(state.hp * 0.25));
        damageHp(state, recoil);
        log.push(`The extreme energy discharge sears your own nerves (-${recoil} HP recoil).`);
      }
      const score = state.skills.marksmanship + ambushBonus + 12;
      const quality = evaluateHitQuality(score, effEnemyAgi, 0.9, 0.45);
      applyDamageToEnemy(
        c,
        p.superRayDamage,
        p.rayType ?? 'plasma',
        quality,
        log,
        `You unleash your ${p.superRayName}—a cataclysmic wave engulfs ${c.enemyName}!`,
        `${c.enemyName} hurls ${ep.obj}self behind cover, surviving only the outer shockwave of your ${p.superRayName}.`,
        `Against all odds, ${c.enemyName} dodges clear of the blast radius!`,
      );
      break;
    }

    case 'attack_tk_throw': {
      const score = Math.round((state.skills.marksmanship + state.attributes.psyche) / 2) + ambushBonus;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.6);
      const rawDmg = Math.round(state.attributes.psyche * 0.7 + 12);
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `With a flick of your mind, you slam heavy steel debris directly into ${c.enemyName}.`,
        `${c.enemyName} deflects the worst of the flying wreckage, taking a bruised shoulder.`,
        `${c.enemyName} ducks cleanly beneath the telekinetic projectile.`,
      );
      break;
    }

    case 'attack_vampiric_touch':
    case 'attack_vampiric_ray': {
      const isTouch = actionId === 'attack_vampiric_touch';
      const score = (isTouch ? state.skills.fighting : state.skills.marksmanship) + ambushBonus + 5;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.55);
      const rawDmg = isTouch ? p.vampiricTouchDamage : p.vampiricRayDamage;
      const name = isTouch ? p.vampiricTouchName : p.vampiricRayName;
      const dealt = applyDamageToEnemy(
        c,
        rawDmg,
        'drain',
        quality,
        log,
        `Your ${name} locks onto ${c.enemyName}, siphoning raw life force out of ${ep.obj}!`,
        `${c.enemyName} wrenches free partway, though your ${name} still steals a pulse of energy.`,
        `${c.enemyName} breaks contact before your ${name} can take hold.`,
      );
      if (dealt > 0) {
        const healed = healHp(state, Math.ceil(dealt * 0.75));
        if (healed > 0) {
          log.push(`Stolen vitality knits your wounds (+${healed} HP; now ${state.hp}/${state.maxHp}).`);
        }
      }
      break;
    }

    case 'use_stun': {
      const score =
        Math.max(state.skills.fighting, state.skills.marksmanship, state.attributes.psyche) +
        ambushBonus +
        8;
      if (score >= effEnemyAgi * 0.75) {
        c.enemyStunnedRounds = 2;
        log.push(
          `Your ${p.stunName} catches ${c.enemyName} completely off-guard—${ep.subj} ${ep.isAre} staggered and immobilized!`,
        );
      } else {
        log.push(`${c.enemyName} anticipates your ${p.stunName} and leaps out of range.`);
      }
      break;
    }

    case 'use_slow': {
      c.enemySlowedRounds = 3;
      log.push(
        `Your ${p.slowName} settles over ${c.enemyName} like wet concrete—${ep.poss} movements drag to half speed!`,
      );
      break;
    }

    case 'activate_berserk': {
      c.berserkActive = true;
      log.push(
        `Adrenaline roars through your veins as you trigger your ${p.berserkName}! Your melee strength doubles, though precision gives way to raw fury.`,
      );
      break;
    }

    case 'activate_invisibility': {
      c.invisibleActive = true;
      skipEnemyAttackForInvis = true;
      playerBrokeInvis = false;
      log.push(
        `You trigger ${p.invisibilityName}, vanishing completely from sight. ${c.enemyName} sweeps the empty space in confusion—your next attack gains an ambush bonus!`,
      );
      break;
    }

    case 'analyze_weak_point': {
      c.enemyWeakPointFound = true;
      log.push(
        `Your eyes lock onto micro-fractures in ${c.enemyName}’s ${c.enemyArmorDescription}. Enemy effective Armor is halved for the rest of the battle!`,
      );
      break;
    }

    case 'use_first_aid': {
      const nanoIdx = state.inventory.indexOf('Bio-Repair Nano-Stim');
      const medIdx = state.inventory.indexOf('Trauma Med-Stim Pack');
      if (nanoIdx >= 0) {
        state.inventory.splice(nanoIdx, 1);
        const healed = healHp(state, 40);
        log.push(`You slam a Bio-Repair Nano-Stim into your shoulder (+${healed} HP).`);
      } else if (medIdx >= 0) {
        state.inventory.splice(medIdx, 1);
        const healed = healHp(state, 28);
        log.push(`You trigger a Trauma Med-Stim Pack behind cover (+${healed} HP).`);
      } else {
        const healed = healHp(state, Math.max(10, Math.round(state.skills.firstAid * 0.45)));
        log.push(`You duck behind cover and apply rapid field triage (+${healed} HP).`);
      }
      break;
    }

    case 'attempt_parley': {
      const persuasionScore =
        state.personality.charismatic +
        state.attributes.psyche +
        (p.hasEmotionManipulation ? 25 : 0) +
        (p.hasMindControl ? 30 : 0) +
        (c.enemyHp <= c.enemyMaxHp * 0.55 ? 25 : 0);
      if (persuasionScore >= 95 && c.parleySceneId) {
        return {
          skipEnemyAttackForInvis: false,
          playerBrokeInvis: false,
          parleySceneId: c.parleySceneId,
        };
      }
      log.push(
        `You call out to ${c.enemyName}, trying to talk ${ep.obj} down—but ${ep.subj} sneers and keeps pressing the attack! (Weaken ${ep.obj} further or boost PSY/Charisma.)`,
      );
      break;
    }
  }

  return { skipEnemyAttackForInvis, playerBrokeInvis };
}
