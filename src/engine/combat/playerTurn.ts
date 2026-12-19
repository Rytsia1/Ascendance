import type { GameState } from '../../types/gameState';
import { ENEMIES } from '../../data/enemies';
import { getEffectiveRangedWeaponBonus, hasCraftedBowArrows } from '../../data/gear';
import { damageHp, getPronouns, healHp, recordAlignmentAction } from '../stats';
import {
  applyDamageToEnemy,
  evaluateHitQuality,
  getDifficultyCombatProfile,
  getEffectiveEnemyAgility,
  getEffectiveRayAccuracy,
  getEffectiveRayDamage,
  getEffectiveSpeedFlurryDamage,
  getEffectiveSuperRayDamage,
  getPlayerAccuracyBonus,
  getScaledDebuffRounds,
} from './formulas';
import type { CombatActionId, PlayerActionResult } from './types';

function assertNeverAction(action: never): never {
  throw new Error(`Unhandled combat action: ${String(action)}`);
}

export function resolvePlayerAction(
  state: GameState,
  actionId: Exclude<CombatActionId, 'use_time_rewind'>,
  log: string[],
): PlayerActionResult {
  const c = state.activeCombat!;
  const p = state.powers;
  const ep = getPronouns(c.enemyPronouns);
  const profile = getDifficultyCombatProfile(state.difficulty);
  const effEnemyAgi = getEffectiveEnemyAgility(c);
  const accBonus = getPlayerAccuracyBonus(state, c);
  const exposedMult = c.enemyExposed ? 1.25 : 1;
  const strMult = c.berserkActive ? 2 : 1;

  let skipEnemyAttackForInvis = false;
  let playerBrokeInvis = true;

  switch (actionId) {
    case 'attack_elemental_weapon':
    case 'attack_claws':
    case 'attack_melee_weapon':
    case 'attack_unarmed': {
      const attackScore = state.skills.fighting + accBonus + (p.hasPrecognition ? 10 : 0);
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

      rawDmg = Math.round(rawDmg * exposedMult);
      c.enemyExposed = false;

      const align = state.alignment.trueAlignment;
      const meleeFullLine =
        align === 'hero'
          ? `You surge forward with disciplined precision, driving your ${label} cleanly through ${c.enemyName}’s guard to put ${ep.obj} down fast.`
          : align === 'villain'
            ? `You smash straight through ${c.enemyName}’s guard with brutal contempt, letting your ${label} leave a mark ${ep.subj} won’t forget.`
            : align === 'vigilante'
              ? `You punish the opening ruthlessly, driving your ${label} straight into ${c.enemyName}’s ribs before ${ep.subj} can reset.`
              : `You surge forward and drive your ${label} cleanly into ${c.enemyName}’s guard.`;

      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        meleeFullLine,
        `${c.enemyName} twists half-aside, but your ${label} still carves a glancing blow.`,
        `${c.enemyName} reads your lunge and slips effortlessly past your ${label}.`,
      );
      break;
    }

    case 'attack_speed_flurry': {
      const attackScore =
        Math.max(state.skills.fighting, state.attributes.agility) +
        p.speedMultiplier * 6 +
        accBonus;
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1, 0.5);
      const rawDmg = Math.round(getEffectiveSpeedFlurryDamage(state) * exposedMult);
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `You become a blur around ${c.enemyName}, landing a blistering cascade of strikes before ${ep.subj} can blink.`,
        `${c.enemyName} raises a desperate guard, blocking half your rapid-fire blows.`,
        `Remarkably, ${c.enemyName} anticipates your vector and deflects the entire flurry.`,
        { varianceKey: `${c.enemyId}:${c.round}:speed_flurry` },
      );
      break;
    }

    case 'attack_ranged_weapon': {
      const weapon = state.rangedWeapon;
      if (weapon) {
        const score = state.skills.marksmanship + accBonus;
        const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.6);
        const rawDmg = Math.round(
          (state.attributes.agility + getEffectiveRangedWeaponBonus(state)) * exposedMult,
        );
        const isBow = weapon.rangedClass === 'bow';
        const craftedTips = hasCraftedBowArrows(state);
        const projectile = weapon.ammoLabel ?? (isBow ? 'arrow' : 'round');
        c.enemyExposed = false;
        applyDamageToEnemy(
          c,
          rawDmg,
          'physical',
          quality,
          log,
          isBow
            ? craftedTips
              ? `You loose a shock-tipped ${projectile} from your ${weapon.name}—it punches cleanly into ${c.enemyName} and detonates with a sharp concussive flash!`
              : `You draw and loose a clean ${projectile} from your ${weapon.name}, driving it straight into ${c.enemyName}.`
            : `You sight down your ${weapon.name} and put a tight burst right into ${c.enemyName}.`,
          isBow
            ? `${c.enemyName} twists half-aside, catching a stinging graze from your ${weapon.name}’s ${projectile}.`
            : `${c.enemyName} dives sideways, taking a grazing shot from your ${weapon.name}.`,
          isBow
            ? `${c.enemyName} sidesteps cleanly—your ${projectile} whistles past ${ep.obj} and buries itself in the wall.`
            : `${c.enemyName} weaves out of your firing line—your shots spark harmlessly behind ${ep.obj}.`,
        );
      }
      break;
    }

    case 'attack_ray': {
      const score = getEffectiveRayAccuracy(state, accBonus, 6);
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.55);
      const rawDmg = Math.round(getEffectiveRayDamage(state) * exposedMult);
      c.enemyExposed = false;
      const isMissile = p.rayType === 'explosive';
      const isKineticMount = p.rayType === 'kinetic';
      const rayAlignNote =
        state.alignment.trueAlignment === 'villain'
          ? ' Raw dominance crackles in the wake of the blast!'
          : state.alignment.trueAlignment === 'hero'
            ? ' You hold the angle tight to keep bystanders clear!'
            : state.alignment.trueAlignment === 'vigilante'
              ? ' You pour every ounce of pressure into breaking their stance!'
              : '';
      applyDamageToEnemy(
        c,
        rawDmg,
        p.rayType ?? 'energy',
        quality,
        log,
        isMissile
          ? `Your ${p.rayName} locks on and fires a screaming salvo of micro-missiles straight into ${c.enemyName}!${rayAlignNote}`
          : isKineticMount
            ? `Your ${p.rayName} barks to life, hammering high-velocity slugs squarely into ${c.enemyName}!${rayAlignNote}`
            : `Your ${p.rayName} streaks across the arena and slams square into ${c.enemyName}!${rayAlignNote}`,
        isMissile
          ? `${c.enemyName} dives away from the main barrage, catching only the outer blast of your ${p.rayName}.`
          : isKineticMount
            ? `${c.enemyName} rolls behind cover, taking a stinging burst from your ${p.rayName}.`
            : `${c.enemyName} twists away from the center of your ${p.rayName}, catching a scorching glancing blast.`,
        isMissile
          ? `${c.enemyName} darts through the smoke and evades every micro-missile from your ${p.rayName}.`
          : isKineticMount
            ? `${c.enemyName} sprints across your tracking arc—your ${p.rayName} tears only empty concrete behind ${ep.obj}.`
            : `${c.enemyName} vaults cleanly clear of your ${p.rayName}.`,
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
        const recoil = Math.max(4, Math.floor(state.hp * 0.15));
        damageHp(state, recoil);
        log.push(`The extreme energy discharge sears your own nerves (-${recoil} HP recoil).`);
      }
      const score = getEffectiveRayAccuracy(state, accBonus, 12);
      const quality = evaluateHitQuality(score, effEnemyAgi, 0.9, 0.45);
      const rawDmg = Math.round(getEffectiveSuperRayDamage(state) * exposedMult);
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        p.rayType ?? 'plasma',
        quality,
        log,
        `You unleash your ${p.superRayName}—a cataclysmic wave engulfs ${c.enemyName}!`,
        `${c.enemyName} hurls ${ep.obj}self behind cover, surviving only the outer shockwave of your ${p.superRayName}.`,
        `Against all odds, ${c.enemyName} dodges clear of the blast radius!`,
        {
          armorPenetrationFraction: p.superRayRequiresCharge ? 0.5 : 0,
          varianceKey: `${c.enemyId}:${c.round}:super_ray`,
        },
      );
      break;
    }

    case 'attack_tk_throw': {
      const score =
        Math.max(
          state.attributes.psyche,
          Math.round((state.skills.marksmanship + state.attributes.psyche) / 2),
        ) + accBonus;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.6);
      const rawDmg = Math.round((state.attributes.psyche * 0.85 + 14) * exposedMult);
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `With a flick of your mind, you slam heavy steel debris directly into ${c.enemyName}.`,
        `${c.enemyName} deflects the worst of the flying wreckage, taking a bruised shoulder.`,
        `${c.enemyName} ducks cleanly beneath the telekinetic projectile.`,
        { varianceKey: `${c.enemyId}:${c.round}:tk_throw` },
      );
      break;
    }

    case 'attack_vampiric_touch':
    case 'attack_vampiric_ray': {
      const isTouch = actionId === 'attack_vampiric_touch';
      const score = (isTouch ? state.skills.fighting : state.skills.marksmanship) + accBonus + 5;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.55);
      const rawDmg = Math.round(
        (isTouch ? p.vampiricTouchDamage : p.vampiricRayDamage) * exposedMult,
      );
      c.enemyExposed = false;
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
        const healed = healHp(state, Math.ceil(dealt * 0.45));
        if (healed > 0) {
          log.push(`Stolen vitality knits your wounds (+${healed} HP; now ${state.hp}/${state.maxHp}).`);
        }
      }
      break;
    }

    case 'use_stun': {
      const score =
        Math.max(state.skills.fighting, state.skills.marksmanship, state.attributes.psyche) +
        accBonus +
        8;
      if (score >= effEnemyAgi * profile.stunHitFactor) {
        const stunRounds = getScaledDebuffRounds(2, state.difficulty);
        c.enemyStunnedRounds = stunRounds;
        c.stunCooldownRounds = stunRounds + 2;
        log.push(
          `Your ${p.stunName} catches ${c.enemyName} completely off-guard—${ep.subj} ${ep.isAre} staggered and immobilized for ${stunRounds} ${stunRounds === 1 ? 'round' : 'rounds'}!`,
        );
      } else {
        log.push(`${c.enemyName} anticipates your ${p.stunName} and leaps out of range.`);
      }
      break;
    }

    case 'use_slow': {
      const slowRounds = getScaledDebuffRounds(3, state.difficulty);
      c.enemySlowedRounds = slowRounds;
      log.push(
        `Your ${p.slowName} settles over ${c.enemyName} like wet concrete—${ep.poss} movements drag to half speed for ${slowRounds} ${slowRounds === 1 ? 'round' : 'rounds'}!`,
      );
      break;
    }

    case 'use_telepathy_read': {
      const readScore =
        state.attributes.psyche +
        10 +
        (c.enemyEmotionDisruptedRounds > 0 ? 8 : 0) +
        (c.enemyDrowsyRounds > 0 ? 6 : 0);
      if (readScore >= c.enemyPsyche) {
        c.telepathyReadActive = true;
        c.enemyWeakPointFound = true;
        log.push(
          `You slip into ${c.enemyName}’s surface thoughts—telegraphing ${ep.poss} next strike (+12 Dodge, +10 Accuracy) and exposing vulnerabilities in ${ep.poss} ${c.enemyArmorDescription} (Armor halved)!`,
        );
        const intel = ENEMIES[c.enemyId]?.telepathyIntel;
        if (intel) {
          state.flags[intel.flag] = true;
          c.revealedIntelFlag = intel.flag;
          log.push(intel.revealLog);
        }
      } else {
        log.push(
          `You probe ${c.enemyName}’s mind, but ${ep.poss} fierce mental static pushes you back! (Try rattling ${ep.obj} with Emotion Manipulation or boosting PSY.)`,
        );
      }
      break;
    }

    case 'use_emotion_disrupt': {
      const emotionRounds = getScaledDebuffRounds(3, state.difficulty);
      c.enemyEmotionDisruptedRounds = emotionRounds;
      log.push(
        `A sharp surge of engineered dread washes through ${c.enemyName}’s chest! ${ep.possCap} breathing hitches—accuracy drops and every swing loses conviction for ${emotionRounds} ${emotionRounds === 1 ? 'round' : 'rounds'}.`,
      );
      break;
    }

    case 'use_mind_control': {
      c.mindControlUsed = true;
      recordAlignmentAction(state, {
        axis: 'vigilante',
        amount: 3,
        visibility: 'secret',
        sceneId: `combat_mind_control_${c.enemyId}`,
      });

      const mindPower =
        state.attributes.psyche +
        (c.enemyEmotionDisruptedRounds > 0 ? 10 : 0) +
        (c.telepathyReadActive ? 8 : 0) +
        (c.enemyDrowsyRounds > 0 ? 8 : 0);

      if (mindPower >= c.enemyPsyche) {
        const weakened = c.enemyHp <= c.enemyMaxHp * 0.5;
        const overwhelmsThug =
          c.enemyId !== 'sledge_kovac' && mindPower >= c.enemyPsyche + 25;

        if (weakened || overwhelmsThug) {
          if (c.parleySceneId) {
            log.push(
              `You drive an iron command straight into ${c.enemyName}’s exhausted mind—${ep.poss} fingers go limp and ${ep.subj} steps back in glazed obedience.`,
            );
            return {
              skipEnemyAttackForInvis: false,
              playerBrokeInvis: false,
              parleySceneId: c.parleySceneId,
            };
          }
          c.enemyHp = 0;
          log.push(
            `You override ${c.enemyName}’s failing willpower completely—compelling ${ep.obj} to drop ${ep.poss} weapon and sink to ${ep.poss} knees!`,
          );
        } else {
          c.enemyStunnedRounds = Math.max(c.enemyStunnedRounds, 1);
          c.enemyExposed = true;
          log.push(
            `You snap a psychic command into ${c.enemyName}’s motor cortex! ${ep.subjCap} locks up for a heartbeat—dropping ${ep.poss} guard completely wide open (Stunned 1r + Exposed next strike)!`,
          );
        }
      } else {
        log.push(
          `${c.enemyName} clenches ${ep.poss} teeth and fights off your Mind Control override! (Weaken ${ep.obj} or combine with Emotion/Telepathy first.)`,
        );
      }
      break;
    }

    case 'use_waking_haze': {
      c.wakingHazeUsed = true;
      const drowsyRounds = getScaledDebuffRounds(2, state.difficulty);
      c.enemyDrowsyRounds = drowsyRounds;
      log.push(
        `Dream-static bleeds across the edges of ${c.enemyName}’s vision—${ep.poss} reflexes blur in a heavy waking nightmare haze for ${drowsyRounds} ${drowsyRounds === 1 ? 'round' : 'rounds'}!`,
      );
      break;
    }

    case 'use_materials_sabotage': {
      c.materialsSabotageUsed = true;
      c.enemyWeakPointFound = true;
      const dmg = Math.round((state.skills.engineering * 0.45 + 10) * exposedMult);
      c.enemyExposed = false;
      c.enemyHp = Math.max(0, c.enemyHp - dmg);
      log.push(
        `You feel the exact structural stress fault inside ${c.enemyName}’s ${c.enemyArmorDescription} and strike it cleanly—fracturing ${ep.poss} defenses (Armor halved) and dealing ${dmg} armor-piercing shock damage! (${c.enemyName} HP: ${c.enemyHp}/${c.enemyMaxHp})`,
      );
      break;
    }

    case 'use_nerve_strike': {
      const score = Math.round((state.skills.fighting + state.skills.firstAid) / 2) + accBonus;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.55);
      const baseDmg = Math.round(
        (state.skills.firstAid * 0.45 + state.attributes.agility * 0.5 + 8) * exposedMult,
      );
      c.enemyExposed = false;
      if (quality === 'miss') {
        log.push(
          `You dart in for a brachial nerve strike, but ${c.enemyName} twists out of reach.`,
        );
      } else {
        const net = quality === 'full' ? baseDmg : Math.floor(baseDmg / 2);
        c.enemyHp = Math.max(0, c.enemyHp - net);
        if (quality === 'full') {
          c.enemyExposed = true;
          log.push(
            `Using Innate Biology, you drive a surgical strike straight into ${c.enemyName}’s nerve cluster—bypassing armor for ${net} damage and leaving ${ep.poss} guard exposed! (${c.enemyName} HP: ${c.enemyHp}/${c.enemyMaxHp})`,
          );
        } else {
          log.push(
            `You clip a secondary nerve line along ${c.enemyName}’s shoulder, bypassing armor for ${net} damage. (${c.enemyName} HP: ${c.enemyHp}/${c.enemyMaxHp})`,
          );
        }
      }
      break;
    }

    case 'use_gear_jam': {
      const jamRounds = getScaledDebuffRounds(3, state.difficulty);
      c.enemyGearJammedRounds = jamRounds;
      log.push(
        `Reading the mechanical leverage in ${c.enemyName}’s gear, you warp ${ep.poss} firing mechanism and balance—crippling ${ep.poss} ranged attacks for ${jamRounds} ${jamRounds === 1 ? 'round' : 'rounds'}!`,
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
      const bioMult = p.hasInnateBiology ? 1.25 : 1;
      const nanoIdx = state.inventory.indexOf('Bio-Repair Nano-Stim');
      const medIdx = state.inventory.indexOf('Trauma Med-Stim Pack');
      if (nanoIdx >= 0) {
        state.inventory.splice(nanoIdx, 1);
        const healed = healHp(state, Math.round(40 * bioMult));
        log.push(`You slam a Bio-Repair Nano-Stim into your shoulder (+${healed} HP).`);
      } else if (medIdx >= 0) {
        state.inventory.splice(medIdx, 1);
        const healed = healHp(state, Math.round(28 * bioMult));
        log.push(`You trigger a Trauma Med-Stim Pack behind cover (+${healed} HP).`);
      } else {
        const healed = healHp(
          state,
          Math.max(10, Math.round(state.skills.firstAid * 0.45 * bioMult)),
        );
        log.push(
          `You duck behind cover and apply ${p.hasInnateBiology ? 'anatomically precise' : 'rapid'} field triage (+${healed} HP).`,
        );
      }
      break;
    }

    case 'attempt_parley': {
      const persuasionScore =
        state.personality.charismatic +
        state.attributes.psyche +
        (p.hasEmotionManipulation ? 25 : 0) +
        (p.hasMindControl ? 30 : 0) +
        (c.enemyEmotionDisruptedRounds > 0 ? 20 : 0) +
        (c.telepathyReadActive ? 15 : 0) +
        (c.enemyHp <= c.enemyMaxHp * 0.55 ? 25 : 0);
      if (persuasionScore >= profile.parleyThreshold && c.parleySceneId) {
        return {
          skipEnemyAttackForInvis: false,
          playerBrokeInvis: false,
          parleySceneId: c.parleySceneId,
        };
      }
      log.push(
        `You call out to ${c.enemyName}, trying to talk ${ep.obj} down—but ${ep.subj} sneers and keeps pressing the attack! (Weaken ${ep.obj} further or use Emotion Manipulation / Telepathy.)`,
      );
      break;
    }

    default:
      assertNeverAction(actionId);
  }

  return { skipEnemyAttackForInvis, playerBrokeInvis };
}
