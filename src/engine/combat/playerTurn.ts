import type { GameState, SpecialtyArrowType, WeaponEquip } from '../../types/gameState';
import { ENEMIES } from '../../data/enemies';
import {
  SPECIALTY_ARROW_SPECS,
  getBestOwnedBow,
  getEffectiveRangedWeaponBonus,
  getOwnedMeleeWeapons,
  getOwnedRangedWeapons,
  hasCraftedBowArrows,
} from '../../data/gear';
import { damageHp, getPronouns, healHp, recordAlignmentAction } from '../stats';
import {
  applyArmorMitigation,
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
import type { CombatActionId, PlayerActionResult, StaticCombatActionId } from './types';

function setManeuverCooldown(state: GameState, key: string, rounds: number): void {
  const c = state.activeCombat!;
  if (!c.maneuverCooldowns) c.maneuverCooldowns = {};
  // +1 because applyCombatEndOfRoundTicks decrements by 1 at the end of this round
  c.maneuverCooldowns[key] = rounds + 1;
}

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
  let skipEnemyTurn = false;
  let playerBrokeInvis = true;

  // Handle dynamic owned melee weapon IDs (`attack_melee_weapon:<weaponId>`)
  if (actionId.startsWith('attack_melee_weapon:')) {
    const weaponId = actionId.slice('attack_melee_weapon:'.length);
    const weapon = getOwnedMeleeWeapons(state).find((w) => w.id === weaponId);
    if (weapon) {
      const attackScore = state.skills.fighting + accBonus + (p.hasPrecognition ? 10 : 0);
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1, 0.6);
      const rawDmg = Math.round(
        (state.attributes.strength * strMult + weapon.damageBonus + (p.channelMelee ? 20 : 0)) *
          exposedMult,
      );
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `You surge forward and drive your ${weapon.name} cleanly through ${c.enemyName}’s guard.`,
        `${c.enemyName} twists half-aside, but your ${weapon.name} still carves a glancing blow.`,
        `${c.enemyName} reads your lunge and slips past your ${weapon.name}.`,
      );
    }
    return { skipEnemyAttackForInvis, skipEnemyTurn, playerBrokeInvis };
  }

  // Handle dynamic owned ranged weapon IDs (`attack_ranged_weapon:<weaponId>`)
  if (actionId.startsWith('attack_ranged_weapon:')) {
    const weaponId = actionId.slice('attack_ranged_weapon:'.length);
    const weapon = getOwnedRangedWeapons(state).find((w) => w.id === weaponId);
    if (weapon) {
      const score = state.skills.marksmanship + accBonus;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.6);
      const rawDmg = Math.round(
        (state.attributes.agility + getEffectiveRangedWeaponBonus(state, weapon)) * exposedMult,
      );
      const isBow = weapon.rangedClass === 'bow';
      const projectile = weapon.ammoLabel ?? (isBow ? 'arrow' : 'round');
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        isBow
          ? `You loose a clean ${projectile} from your ${weapon.name}, driving it straight into ${c.enemyName}.`
          : `You sight down your ${weapon.name} and put a tight ${projectile} right into ${c.enemyName}.`,
        `${c.enemyName} twists half-aside, catching a stinging graze from your ${weapon.name}.`,
        `${c.enemyName} weaves cleanly out of your firing line.`,
      );
    }
    return { skipEnemyAttackForInvis, skipEnemyTurn, playerBrokeInvis };
  }

  // Handle crafted specialty arrows (`attack_bow_arrow:<arrowType>`)
  if (actionId.startsWith('attack_bow_arrow:')) {
    const arrowType = actionId.slice('attack_bow_arrow:'.length) as SpecialtyArrowType;
    const spec = SPECIALTY_ARROW_SPECS[arrowType];
    const bow = getBestOwnedBow(state);
    if (spec && bow) {
      const score = state.skills.marksmanship + accBonus + 4;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.55);
      const rawDmg = Math.round(
        (state.attributes.agility +
          bow.damageBonus +
          spec.damageBonus +
          (p.channelRanged ? 20 : 0)) *
          exposedMult,
      );
      c.enemyExposed = false;
      const dealt = applyDamageToEnemy(
        c,
        rawDmg,
        spec.damageType,
        quality,
        log,
        `You loose a ${spec.shortLabel} from your ${bow.name}—it slams squarely into ${c.enemyName}!`,
        `${c.enemyName} twists half-clear, catching a glancing hit from your ${spec.shortLabel}.`,
        `${c.enemyName} ducks aside as your ${spec.shortLabel} whistles past ${ep.obj}.`,
        {
          armorPenetrationFraction: spec.armorPenetrationFraction,
          varianceKey: `${c.enemyId}:${c.round}:arrow:${spec.id}`,
        },
      );
      if (dealt > 0 && spec.appliesStun && quality !== 'miss') {
        const stunRounds = getScaledDebuffRounds(2, state.difficulty);
        c.enemyStunnedRounds = stunRounds;
        c.stunCooldownRounds = stunRounds + 2;
        log.push(
          `Arc-discharge jolts through ${c.enemyName}’s nerves—${ep.subj} ${ep.isAre} stunned for ${stunRounds} ${stunRounds === 1 ? 'round' : 'rounds'}!`,
        );
      } else if (dealt > 0 && spec.appliesSlow && quality === 'full') {
        c.enemySlowedRounds = Math.max(c.enemySlowedRounds, 1);
        log.push(`Frost rimes ${c.enemyName}’s joints—slowing ${ep.poss} reflexes for 1 round!`);
      }
    }
    return { skipEnemyAttackForInvis, skipEnemyTurn, playerBrokeInvis };
  }

  const staticActionId = actionId as Exclude<StaticCombatActionId, 'use_time_rewind'>;
  switch (staticActionId) {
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
      const sealedMult = c.isSealedOrMechanical ? 0.5 : 1;
      const rawDmg = Math.round(
        (isTouch ? p.vampiricTouchDamage : p.vampiricRayDamage) * exposedMult * sealedMult,
      );
      c.enemyExposed = false;
      const name = isTouch ? p.vampiricTouchName : p.vampiricRayName;
      const sealedNote = c.isSealedOrMechanical
        ? ' (sealed plating dampens the siphon by 50%)'
        : '';
      const dealt = applyDamageToEnemy(
        c,
        rawDmg,
        'drain',
        quality,
        log,
        `Your ${name} locks onto ${c.enemyName}, siphoning raw life force out of ${ep.obj}${sealedNote}!`,
        `${c.enemyName} wrenches free partway, though your ${name} still steals a pulse of energy${sealedNote}.`,
        `${c.enemyName} breaks contact before your ${name} can take hold.`,
      );
      if (dealt > 0) {
        const healed = healHp(state, Math.ceil(dealt * 0.45));
        if (healed > 0) {
          log.push(`Stolen vitality knits your wounds (+${healed} HP; now ${state.hp}/${state.maxHp}).`);
        }
      } else if (isTouch && quality === 'miss') {
        const counterRaw = Math.max(2, Math.round((c.enemyStrength + 4) * 0.5));
        const counterNet = applyArmorMitigation(counterRaw, p.armorStrength);
        damageHp(state, counterNet);
        log.push(
          `Reaching in point-blank leaves you open—${c.enemyName} punishes the missed grab with a sharp counter-strike for ${counterNet} damage! (Your HP: ${state.hp}/${state.maxHp})`,
        );
      }
      break;
    }

    // --- PHASE 2: 14 ADVANCED COMBAT MANEUVERS ---
    case 'maneuver_thunderclap': {
      setManeuverCooldown(state, 'maneuver_thunderclap', 3);
      const rawDmg = Math.round(state.attributes.strength * 0.5 * exposedMult);
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        'full',
        log,
        `BOOM! You slam your palms together—a deafening shockwave blasts ${c.enemyName} backward, rattling ${ep.poss} inner ear and halving ${ep.poss} combat stats!`,
        '',
        '',
        { varianceKey: `${c.enemyId}:${c.round}:thunderclap` },
      );
      c.enemyStrength = Math.max(4, Math.floor(c.enemyStrength * 0.5));
      c.enemyAgility = Math.max(4, Math.floor(c.enemyAgility * 0.5));
      c.enemyFighting = Math.max(4, Math.floor(c.enemyFighting * 0.5));
      c.enemyPsyche = Math.max(4, Math.floor(c.enemyPsyche * 0.5));
      skipEnemyTurn = true;
      log.push(`Reeling from the sonic blast, ${c.enemyName} loses ${ep.poss} turn—you press the opening!`);
      break;
    }

    case 'maneuver_light_slap': {
      const attackScore = state.skills.fighting + accBonus + 10;
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 0.9, 0.5);
      const rawDmg = Math.round(state.attributes.strength * 0.45 * exposedMult);
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `Holding back your lethal force, you crack ${c.enemyName} cleanly across the jaw with a controlled open-palm slap.`,
        `${c.enemyName} jerks back, catching only the sting of your restrained slap.`,
        `${c.enemyName} ducks beneath your open hand.`,
      );
      if (!state.flags[`light_slap_hero_${c.enemyId}`]) {
        state.flags[`light_slap_hero_${c.enemyId}`] = true;
        recordAlignmentAction(state, {
          axis: 'hero',
          amount: 1,
          visibility: 'witnessed_public',
          sceneId: `combat_light_slap_${c.enemyId}`,
        });
      }
      break;
    }

    case 'maneuver_kick': {
      setManeuverCooldown(state, 'maneuver_kick', 2);
      const attackScore = state.skills.fighting + accBonus;
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1.25, 0.8);
      const rawDmg = Math.round(state.attributes.strength * strMult * 1.5 * exposedMult);
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `You pivot hard and drive a thunderous spinning kick straight into ${c.enemyName}’s ribs!`,
        `${c.enemyName} gets a forearm up just in time, absorbing half the momentum of your kick.`,
        `${c.enemyName} steps inside your arc and slips past the kick cleanly.`,
        { varianceKey: `${c.enemyId}:${c.round}:kick` },
      );
      break;
    }

    case 'maneuver_headbutt': {
      setManeuverCooldown(state, 'maneuver_headbutt', 2);
      const attackScore = state.skills.fighting + accBonus;
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1.55, 1.0);
      const rawDmg = Math.round(state.attributes.strength * strMult * 3 * exposedMult);
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `Trusting your armor, you smash your forehead straight into ${c.enemyName}’s face with bone-rattling force!`,
        `${c.enemyName} jolts back at the last millisecond, taking a bruising glancing clash.`,
        `${c.enemyName} sidesteps your headbutt—leaving you lunging through empty air!`,
        { varianceKey: `${c.enemyId}:${c.round}:headbutt` },
      );
      break;
    }

    case 'maneuver_wall_drop_smash': {
      setManeuverCooldown(state, 'maneuver_wall_drop_smash', 2);
      const attackScore =
        Math.max(state.skills.fighting, state.attributes.agility) + accBonus + 6;
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1.2, 0.75);
      const rawDmg = Math.round(state.attributes.strength * strMult * 3 * exposedMult);
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `You race straight up the wall and launch downward like a meteor, crushing ${c.enemyName} beneath a devastating drop smash!`,
        `${c.enemyName} rolls half-clear as your impact cracks the concrete beside ${ep.obj}.`,
        `${c.enemyName} dives clear before your drop smash hits the floor.`,
        { varianceKey: `${c.enemyId}:${c.round}:wall_drop` },
      );
      break;
    }

    case 'maneuver_flight_dive': {
      setManeuverCooldown(state, 'maneuver_flight_dive', 2);
      const attackScore =
        Math.max(state.skills.fighting, state.attributes.agility) + accBonus + 12;
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1.0, 0.55);
      const rawDmg = Math.round(
        (state.attributes.strength * strMult + state.attributes.agility * 0.75 + 15) * exposedMult,
      );
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `You rocket upward and dive back down at breakneck speed, slamming into ${c.enemyName} before ${ep.subj} can track the angle!`,
        `${c.enemyName} braces against your slipstream, taking a heavy glancing blow.`,
        `${c.enemyName} drops flat as you streak inches over ${ep.poss} head.`,
        { varianceKey: `${c.enemyId}:${c.round}:flight_dive` },
      );
      break;
    }

    case 'maneuver_teleport_ambush': {
      setManeuverCooldown(state, 'maneuver_teleport_ambush', 3);
      const bestMelee = getOwnedMeleeWeapons(state).reduce<WeaponEquip | null>(
        (best, w) => (!best || w.damageBonus > best.damageBonus ? w : best),
        null,
      );
      const weaponBonus = bestMelee ? bestMelee.damageBonus + (p.channelMelee ? 20 : 0) : 0;
      const rawDmg = Math.round(
        (state.attributes.strength * strMult + weaponBonus + 20) * exposedMult,
      );
      c.enemyExposed = false;
      const hitLabel = bestMelee ? bestMelee.name : 'fists';
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        'full',
        log,
        `With a crack of displaced air, you vanish and reappear directly behind ${c.enemyName}—blindsiding ${ep.obj} with your ${hitLabel}!`,
        '',
        '',
        { varianceKey: `${c.enemyId}:${c.round}:tp_ambush` },
      );
      skipEnemyTurn = true;
      log.push(`${c.enemyName} spins around too late to counter—you keep the initiative for a free follow-up turn!`);
      break;
    }

    case 'maneuver_grapple': {
      setManeuverCooldown(state, 'maneuver_grapple', 2);
      const myFight = state.skills.fighting + accBonus * 0.5;
      const ratio = myFight / Math.max(1, c.enemyFighting);
      c.enemyExposed = false;

      if (ratio >= 2.0) {
        if (c.enemyHp <= c.enemyMaxHp * 0.65) {
          c.enemyHp = 0;
          log.push(
            `You slip effortlessly behind ${c.enemyName} and lock in a textbook rear-naked chokehold—cutting off ${ep.poss} air until ${ep.subj} slumps unconscious to the floor!`,
          );
        } else {
          const dmg = Math.round(state.attributes.strength * strMult * 1.4);
          applyDamageToEnemy(
            c,
            dmg,
            'physical',
            'full',
            log,
            `You dominate the clinch and slam ${c.enemyName} onto the concrete in a brutal chokehold throw!`,
            '',
            '',
          );
          c.enemyStunnedRounds = Math.max(c.enemyStunnedRounds, 1);
          c.enemyFighting = Math.max(4, Math.floor(c.enemyFighting * 0.7));
          log.push(`${c.enemyName} gasps for air (Stunned 1r, Fighting -30%)!`);
        }
      } else if (ratio >= 1.5) {
        const dmg = Math.round(state.attributes.strength * strMult * 1.1);
        applyDamageToEnemy(
          c,
          dmg,
          'physical',
          'full',
          log,
          `You sweep ${c.enemyName} off ${ep.poss} feet and wrench ${ep.poss} knee in a punishing leg-lock!`,
          '',
          '',
        );
        c.enemyAgility = Math.max(4, Math.floor(c.enemyAgility * 0.65));
        c.enemyFighting = Math.max(4, Math.floor(c.enemyFighting * 0.65));
        c.enemyStrength = Math.max(4, Math.floor(c.enemyStrength * 0.9));
        log.push(`${c.enemyName} limps free badly compromised (-35% AGI/Fighting, -10% STR)!`);
      } else if (ratio >= 1.0) {
        const dmg = Math.round(state.attributes.strength * strMult * 0.8);
        applyDamageToEnemy(
          c,
          dmg,
          'physical',
          'full',
          log,
          `You trap ${c.enemyName}’s lead wrist and torque ${ep.obj} into a tight arm-lock before ${ep.subj} breaks free!`,
          '',
          '',
        );
        c.enemyFighting = Math.max(4, Math.floor(c.enemyFighting * 0.8));
        c.enemyStrength = Math.max(4, Math.floor(c.enemyStrength * 0.8));
        log.push(`${c.enemyName} shakes out a strained shoulder (-20% Fighting/STR).`);
      } else if (ratio >= 0.75) {
        const dmg = Math.max(4, Math.round(state.attributes.strength * 0.5));
        applyDamageToEnemy(
          c,
          dmg,
          'physical',
          'partial',
          log,
          '',
          `You catch ${c.enemyName}’s ankle in a sharp leg-trip, spoiling ${ep.poss} balance (-10% AGI).`,
          '',
        );
        c.enemyAgility = Math.max(4, Math.floor(c.enemyAgility * 0.9));
      } else {
        log.push(
          `You shoot in for a grapple, but ${c.enemyName}’s superior stance shrugs your hold off cleanly.`,
        );
      }
      break;
    }

    case 'maneuver_all_out_melee': {
      c.playerAllOutDodgePenalty = true;
      const bestMelee = getOwnedMeleeWeapons(state).reduce<WeaponEquip | null>(
        (best, w) => (!best || w.damageBonus > best.damageBonus ? w : best),
        null,
      );
      const weaponBonus = bestMelee ? bestMelee.damageBonus + (p.channelMelee ? 20 : 0) : 0;
      const allOutExtra = p.channelMelee ? 40 : 20;
      const attackScore = state.skills.fighting + accBonus + 6;
      const quality = evaluateHitQuality(attackScore, effEnemyAgi, 1, 0.55);
      const rawDmg = Math.round(
        (state.attributes.strength * strMult + weaponBonus + allOutExtra) * exposedMult,
      );
      c.enemyExposed = false;
      const label = bestMelee ? bestMelee.name : 'bare fists';
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `Throwing defense to the wind, you pour everything behind an all-out ${label} strike that crashes through ${c.enemyName}’s guard! (-20 Dodge this round)`,
        `You swing all-out with your ${label}, carving a heavy glancing blow while leaving your flanks exposed!`,
        `Your reckless all-out swing misses ${c.enemyName}—leaving you wide open!`,
        { varianceKey: `${c.enemyId}:${c.round}:all_out` },
      );
      break;
    }

    case 'maneuver_speed_ranged': {
      setManeuverCooldown(state, 'maneuver_speed_ranged', 2);
      const ownedRanged = getOwnedRangedWeapons(state);
      const bestRanged = ownedRanged.reduce(
        (best, w) =>
          getEffectiveRangedWeaponBonus(state, w) > getEffectiveRangedWeaponBonus(state, best)
            ? w
            : best,
        ownedRanged[0],
      );
      if (bestRanged) {
        const speedMultFactor = p.speedMultiplier >= 8 ? 2.25 : p.speedMultiplier >= 4 ? 1.85 : 1.5;
        const score = state.skills.marksmanship + accBonus + p.speedMultiplier * 3;
        const quality = evaluateHitQuality(score, effEnemyAgi, 1, 0.55);
        const rawDmg = Math.round(
          (state.attributes.agility + getEffectiveRangedWeaponBonus(state, bestRanged)) *
            speedMultFactor *
            exposedMult,
        );
        c.enemyExposed = false;
        applyDamageToEnemy(
          c,
          rawDmg,
          'physical',
          quality,
          log,
          `Blurring at x${p.speedMultiplier} speed, you circle ${c.enemyName} and hammer ${ep.obj} with a relentless volley from your ${bestRanged.name}!`,
          `${c.enemyName} throws up cover against your super-speed volley, still catching multiple rounds.`,
          `Somehow ${c.enemyName} anticipates your sprint line and dodges the volley!`,
          { varianceKey: `${c.enemyId}:${c.round}:speed_ranged` },
        );
      }
      break;
    }

    case 'maneuver_env_throw': {
      setManeuverCooldown(state, 'maneuver_env_throw', 2);
      const score =
        Math.round((state.skills.marksmanship + state.attributes.strength) / 2) + accBonus;
      const quality = evaluateHitQuality(score, effEnemyAgi, 1.0, 0.6);
      const rawDmg = Math.round(
        (state.attributes.strength * 0.8 + state.skills.marksmanship * 0.5) * exposedMult,
      );
      c.enemyExposed = false;
      applyDamageToEnemy(
        c,
        rawDmg,
        'physical',
        quality,
        log,
        `You wrench loose a chunk of concrete and steel hardware and hurl it squarely into ${c.enemyName}!`,
        `${c.enemyName} deflects the flying debris at the last second, taking a heavy bruise.`,
        `${c.enemyName} ducks cleanly beneath the hurled wreckage.`,
        { varianceKey: `${c.enemyId}:${c.round}:env_throw` },
      );
      break;
    }

    case 'maneuver_tk_finisher': {
      c.enemyHp = 0;
      c.enemyExposed = false;
      log.push(
        `Your telekinetic grip locks completely around ${c.enemyName}, hoisting ${ep.obj} helplessly off the floor and slamming ${ep.poss} resistance shut in one decisive motion!`,
      );
      break;
    }

    case 'maneuver_emotion_enrage': {
      setManeuverCooldown(state, 'maneuver_emotion_enrage', 3);
      c.enemyEnragedRounds = 3;
      log.push(
        `You twist ${c.enemyName}’s adrenaline into blinding fury! ${ep.subjCap} roars and swings wild—stronger (+35% Dmg) but hopelessly sloppy (-25% AGI & Fighting) for 3 rounds!`,
      );
      break;
    }

    case 'maneuver_telepathy_overload': {
      setManeuverCooldown(state, 'maneuver_telepathy_overload', 3);
      const dmg = Math.round(state.attributes.psyche * 0.75 * exposedMult);
      c.enemyExposed = false;
      c.enemyHp = Math.max(0, c.enemyHp - dmg);
      c.enemyAgility = Math.max(4, Math.floor(c.enemyAgility * 0.88));
      c.enemyFighting = Math.max(4, Math.floor(c.enemyFighting * 0.88));
      skipEnemyTurn = true;
      log.push(
        `You drive a white-hot telepathic Brain Overload straight through ${c.enemyName}’s defenses—bypassing armor for ${dmg} psychic damage, permanently rattling ${ep.poss} reflexes (-12% AGI/Fighting), and seizing an extra free turn! (${c.enemyName} HP: ${c.enemyHp}/${c.enemyMaxHp})`,
      );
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
      assertNeverAction(staticActionId);
  }

  return { skipEnemyAttackForInvis, skipEnemyTurn, playerBrokeInvis };
}
