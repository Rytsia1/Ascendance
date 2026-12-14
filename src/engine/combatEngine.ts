import type { ActiveCombatState, GameState } from '../types/gameState';
import type { CombatSceneConfig } from '../types/scene';
import { ENEMIES } from '../data/enemies';
import { damageHp, getPronouns, healHp } from './stats';

export interface CombatActionOption {
  id: string;
  label: string;
  hint?: string;
  disabled?: boolean;
  disabledReason?: string;
}

export function startCombatEncounter(state: GameState, config: CombatSceneConfig): ActiveCombatState {
  const enemy = ENEMIES[config.enemyId];
  if (!enemy) {
    throw new Error(`Unknown enemy ID: ${config.enemyId}`);
  }

  // Slight difficulty scaling on harder modes, modest softening on very easy
  const diffHpFactor: Record<string, number> = {
    ridiculously_easy: 0.75,
    very_easy: 0.85,
    easy: 0.92,
    normal: 1.0,
    hard: 1.1,
    very_hard: 1.2,
    impossible: 1.3,
  };
  const scale = diffHpFactor[state.difficulty] ?? 1.0;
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
    enemyRangedDamage: enemy.rangedDamage,
    enemyDamageType: enemy.damageType,
    enemyImmunities: [...enemy.immunities],
    enemyWeakPointFound: false,
    enemyStunnedRounds: 0,
    enemySlowedRounds: 0,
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

export function getAvailableCombatActions(state: GameState): CombatActionOption[] {
  const c = state.activeCombat;
  if (!c) return [];

  const actions: CombatActionOption[] = [];
  const p = state.powers;
  const ep = getPronouns(c.enemyPronouns);

  // 1. Elemental Weapon / Claws / Melee Weapon / Unarmed
  if (p.elementalWeaponName) {
    const strMult = c.berserkActive ? 2 : 1;
    actions.push({
      id: 'attack_elemental_weapon',
      label: `Strike ${ep.obj} with your ${p.elementalWeaponName}.`,
      hint: `Melee · Dmg ${state.attributes.strength * strMult + 20} · Fighting vs AGI`,
    });
  } else if (p.hasClaws) {
    const strMult = c.berserkActive ? 2 : 1;
    actions.push({
      id: 'attack_claws',
      label: `Slash at ${ep.obj} with your razor claws.`,
      hint: `Melee · Dmg ${state.attributes.strength * strMult + 20} · Fighting vs AGI`,
    });
  }

  if (state.meleeWeapon) {
    const strMult = c.berserkActive ? 2 : 1;
    const bonus = state.meleeWeapon.damageBonus + (p.channelMelee ? 20 : 0);
    actions.push({
      id: 'attack_melee_weapon',
      label: `Attack ${ep.obj} with your ${state.meleeWeapon.name}${p.channelMelee ? ' (energy-channeled)' : ''}.`,
      hint: `Melee · Dmg ${state.attributes.strength * strMult + bonus} · Fighting vs AGI`,
    });
  } else {
    const strMult = c.berserkActive ? 2 : 1;
    actions.push({
      id: 'attack_unarmed',
      label: `Close in and punch ${ep.obj} bare-handed.`,
      hint: `Melee · Dmg ${state.attributes.strength * strMult} · Fighting vs AGI`,
    });
  }

  // 2. Super Speed Flurry
  if (p.speedMultiplier > 1) {
    actions.push({
      id: 'attack_speed_flurry',
      label: `Blur around ${ep.obj} at x${p.speedMultiplier} speed and unleash a rapid punch barrage.`,
      hint: `Speed · Dmg ${Math.round(state.attributes.strength * 0.75 + p.speedMultiplier * 8)}`,
    });
  }

  // 3. Ranged Weapon
  if (state.rangedWeapon) {
    const bonus = state.rangedWeapon.damageBonus + (p.channelRanged ? 20 : 0);
    actions.push({
      id: 'attack_ranged_weapon',
      label: `Fire your ${state.rangedWeapon.name} at ${ep.obj}${p.channelRanged ? ' (charged rounds)' : ''}.`,
      hint: `Ranged · Dmg ${state.attributes.agility + bonus} · Marksmanship vs AGI`,
    });
  }

  // 4. Energy / Elemental Ray
  if (p.rayName) {
    actions.push({
      id: 'attack_ray',
      label: `Unleash your ${p.rayName} toward ${c.enemyName}.`,
      hint: `Ray · Dmg ${p.rayDamage} · Marksmanship vs AGI`,
    });
  }

  // 5. Super / AoE Ray (with optional Charge turn)
  if (p.superRayName) {
    if (p.superRayRequiresCharge && !c.superRayCharged) {
      actions.push({
        id: 'charge_super_ray',
        label: `Channel catastrophic energy to charge your ${p.superRayName}.`,
        hint: `Prepare 1 turn (leaves opening, then Dmg ${p.superRayDamage})`,
      });
    } else {
      actions.push({
        id: 'attack_super_ray',
        label: `Detonate your ${p.superRayName} at full intensity!`,
        hint: `Super Ray · Dmg ${p.superRayDamage}${p.superRayRecoil ? ' (25% HP recoil)' : ''}`,
      });
    }
  }

  // 6. Telekinesis Throw
  if (p.hasTelekinesis) {
    actions.push({
      id: 'attack_tk_throw',
      label: `Rip nearby debris from the ground and hurl it telekinetically at ${ep.obj}.`,
      hint: `Psychic · Dmg ${Math.round(state.attributes.psyche * 0.7 + 12)} · (Marksmanship+PSY)/2`,
    });
  }

  // 7. Vampiric Touch / Ray
  if (p.vampiricTouchName) {
    actions.push({
      id: 'attack_vampiric_touch',
      label: `Grab ${ep.obj} with your ${p.vampiricTouchName} to drain vitality.`,
      hint: `Drain Melee · Dmg ${p.vampiricTouchDamage} + Heal`,
    });
  }
  if (p.vampiricRayName) {
    actions.push({
      id: 'attack_vampiric_ray',
      label: `Siphon ${ep.poss} life force with your ${p.vampiricRayName}.`,
      hint: `Drain Ray · Dmg ${p.vampiricRayDamage} + Heal`,
    });
  }

  // 8. Control: Stun & Slow
  if (p.stunName && c.enemyStunnedRounds === 0) {
    actions.push({
      id: 'use_stun',
      label: `Immobilize ${c.enemyName} using your ${p.stunName}.`,
      hint: 'Control · Stuns opponent for 2 rounds',
    });
  }
  if (p.slowName && c.enemySlowedRounds === 0) {
    actions.push({
      id: 'use_slow',
      label: `Weigh ${ep.obj} down with your ${p.slowName}.`,
      hint: 'Control · Halves enemy Agility for 3 rounds',
    });
  }

  // 9. Tactical Buffs & Utility
  if (p.berserkName && !c.berserkActive) {
    actions.push({
      id: 'activate_berserk',
      label: `Unleash your ${p.berserkName} (doubles melee STR for the rest of the fight).`,
      hint: 'Buff · 2x STR melee, slight dodge penalty',
    });
  }
  if (p.invisibilityName && !c.invisibleActive) {
    actions.push({
      id: 'activate_invisibility',
      label: `Activate ${p.invisibilityName} to vanish from ${ep.poss} sight and set up an ambush.`,
      hint: 'Stealth · Evade this round + bonus accuracy next strike',
    });
  }
  if (p.hasWeakPoint && !c.enemyWeakPointFound) {
    actions.push({
      id: 'analyze_weak_point',
      label: `Analyze ${c.enemyName}'s stance and armor seams to locate weak points.`,
      hint: 'Tactical · Halves enemy effective Armor permanently',
    });
  }
  if (p.hasTimeRewind && !c.timeRewindUsed && c.previousRoundSnapshot) {
    actions.push({
      id: 'use_time_rewind',
      label: `Rewind time to undo last round’s damage!`,
      hint: 'Once per fight · Restores previous round HP & state',
    });
  }

  // 10. Field First Aid / Nano-Stim
  const hasStim =
    state.inventory.includes('Bio-Repair Nano-Stim') ||
    state.inventory.includes('Trauma Med-Stim Pack');
  if (state.hp < state.maxHp && (hasStim || state.skills.firstAid >= 25)) {
    actions.push({
      id: 'use_first_aid',
      label: hasStim
        ? 'Inject a Trauma Med-Stim / Nano-Stim to patch your wounds.'
        : 'Take brief cover and apply rapid field First Aid.',
      hint: hasStim ? 'Consumes 1 stim (+30–40 HP)' : `First Aid check (+${Math.round(state.skills.firstAid * 0.45)} HP)`,
    });
  }

  // 11. Parley / Intimidate if available
  if (c.canSurrenderOrParley) {
    actions.push({
      id: 'attempt_parley',
      label: `Call for a truce or intimidate ${c.enemyName} into backing down.`,
      hint: 'Charisma / PSY / Reputation check',
    });
  }

  return actions;
}

export interface CombatTurnOutcome {
  status: 'ongoing' | 'victory' | 'defeat' | 'parley';
  nextSceneId?: string;
}

function getEffectiveEnemyAgility(c: ActiveCombatState): number {
  let agi = c.enemyAgility;
  if (c.enemyStunnedRounds > 0) agi = Math.floor(agi * 0.25);
  else if (c.enemySlowedRounds > 0) agi = Math.floor(agi * 0.5);
  return Math.max(2, agi);
}

function getEffectiveEnemyArmor(c: ActiveCombatState): number {
  return c.enemyWeakPointFound ? Math.floor(c.enemyArmor / 2) : c.enemyArmor;
}

function applyDamageToEnemy(
  c: ActiveCombatState,
  rawDamage: number,
  damageType: string,
  hitQuality: 'full' | 'partial' | 'miss',
  log: string[],
  hitText: string,
  partialText: string,
  missText: string,
): number {
  const ep = getPronouns(c.enemyPronouns);
  if (hitQuality === 'miss') {
    log.push(missText);
    return 0;
  }
  if (c.enemyImmunities.includes(damageType)) {
    log.push(`${c.enemyName} laughs as ${ep.subj} shrugs off your ${damageType} attack—completely immune!`);
    return 0;
  }
  const effectiveArmor = getEffectiveEnemyArmor(c);
  const scaled = hitQuality === 'full' ? rawDamage : Math.floor(rawDamage / 2);
  const net = Math.max(0, scaled - effectiveArmor);
  if (net <= 0) {
    log.push(
      `${hitQuality === 'full' ? hitText : partialText} However, ${ep.poss} ${c.enemyArmorDescription} completely absorbs the impact!`,
    );
    return 0;
  }
  c.enemyHp = Math.max(0, c.enemyHp - net);
  log.push(
    `${hitQuality === 'full' ? hitText : partialText} (${net} damage dealt; ${c.enemyName} HP: ${c.enemyHp}/${c.enemyMaxHp}).`,
  );
  return net;
}

export function resolveCombatTurn(state: GameState, actionId: string): CombatTurnOutcome {
  const c = state.activeCombat;
  if (!c) return { status: 'victory' };

  const enemy = ENEMIES[c.enemyId];
  const ep = getPronouns(c.enemyPronouns);
  const log: string[] = [];

  // Special case: Time Rewind immediately rolls back state without advancing enemy turn
  if (actionId === 'use_time_rewind' && c.previousRoundSnapshot && !c.timeRewindUsed) {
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
    return { status: 'ongoing' };
  }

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

  const effEnemyAgi = getEffectiveEnemyAgility(c);
  const ambushBonus = c.invisibleActive ? 25 : 0;
  const p = state.powers;
  const strMult = c.berserkActive ? 2 : 1;

  // Syndicate / Watch network opening assist bonus on round 1 if active
  if (c.round === 1 && state.syndicate.active && state.syndicate.readinessBonus > 0 && c.enemyId !== 'street_raider') {
    const bonusDmg = state.syndicate.readinessBonus;
    c.enemyHp = Math.max(1, c.enemyHp - bonusDmg);
    log.push(
      state.syndicate.mode === 'syndicate'
        ? `Your syndicate crew lays down distracting covering fire as the fight erupts, rattling ${c.enemyName} for ${bonusDmg} damage!`
        : `Your Civic Watch spotters flash strobe markers and relay ${c.enemyName}’s blind spots, letting you open with a crisp ${bonusDmg}-damage strike!`,
    );
  }

  // --- PLAYER ACTION ---
  let skipEnemyAttackForInvis = false;
  let playerBrokeInvis = true;

  switch (actionId) {
    case 'attack_elemental_weapon':
    case 'attack_claws':
    case 'attack_melee_weapon':
    case 'attack_unarmed': {
      const attackScore = state.skills.fighting + ambushBonus + (p.hasPrecognition ? 10 : 0);
      const quality: 'full' | 'partial' | 'miss' =
        attackScore >= effEnemyAgi ? 'full' : attackScore >= effEnemyAgi * 0.6 ? 'partial' : 'miss';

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
      const quality: 'full' | 'partial' | 'miss' =
        attackScore >= effEnemyAgi ? 'full' : attackScore >= effEnemyAgi * 0.5 ? 'partial' : 'miss';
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
        const quality: 'full' | 'partial' | 'miss' =
          score >= effEnemyAgi ? 'full' : score >= effEnemyAgi * 0.6 ? 'partial' : 'miss';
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
      const quality: 'full' | 'partial' | 'miss' =
        score >= effEnemyAgi ? 'full' : score >= effEnemyAgi * 0.55 ? 'partial' : 'miss';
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
      const quality: 'full' | 'partial' | 'miss' =
        score >= effEnemyAgi * 0.9 ? 'full' : score >= effEnemyAgi * 0.45 ? 'partial' : 'miss';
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
      const quality: 'full' | 'partial' | 'miss' =
        score >= effEnemyAgi ? 'full' : score >= effEnemyAgi * 0.6 ? 'partial' : 'miss';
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
      const quality: 'full' | 'partial' | 'miss' =
        score >= effEnemyAgi ? 'full' : score >= effEnemyAgi * 0.55 ? 'partial' : 'miss';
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
      const score = Math.max(state.skills.fighting, state.skills.marksmanship, state.attributes.psyche) + ambushBonus + 8;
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
        const target = c.parleySceneId;
        state.activeCombat = null;
        return { status: 'parley', nextSceneId: target };
      }
      log.push(
        `You call out to ${c.enemyName}, trying to talk ${ep.obj} down—but ${ep.subj} sneers and keeps pressing the attack! (Weaken ${ep.obj} further or boost PSY/Charisma.)`,
      );
      break;
    }
  }

  if (playerBrokeInvis && c.invisibleActive) {
    c.invisibleActive = false;
  }

  // Check enemy defeat
  if (c.enemyHp <= 0) {
    const victoryId = c.victorySceneId;
    state.activeCombat = null;
    return { status: 'victory', nextSceneId: victoryId };
  }

  // --- ENEMY TURN ---
  if (skipEnemyAttackForInvis) {
    log.push(`${c.enemyName} lashes out blindly at where you were standing a second ago, hitting nothing.`);
  } else if (c.enemyStunnedRounds > 0) {
    c.enemyStunnedRounds -= 1;
    log.push(
      `${c.enemyName} struggles against your restraint and cannot mount an attack this round!`,
    );
  } else {
    const useRanged = c.round % 2 === 0;
    const attackDesc = useRanged
      ? enemy.rangedDescriptions[c.round % enemy.rangedDescriptions.length]
      : enemy.attackDescriptions[c.round % enemy.attackDescriptions.length];
    const dmgType = useRanged ? c.enemyDamageType : 'physical';
    const rawEnemyDmg = useRanged ? c.enemyRangedDamage : c.enemyStrength + 6;

    const playerDodge =
      Math.max(5, state.attributes.agility - (c.berserkActive ? 8 : 0)) +
      (p.speedMultiplier > 1 ? p.speedMultiplier * 3 : 0) +
      (p.hasPrecognition ? 12 : 0) +
      (p.sixthSenseName ? 6 : 0);
    const enemyAccuracy = c.enemyFighting - (c.enemySlowedRounds > 0 ? 10 : 0);

    if (p.immunities.includes(dmgType)) {
      log.push(`${attackDesc} You walk right through it—your immunity to ${dmgType} nullifies every bit of damage!`);
    } else if (playerDodge >= enemyAccuracy * 1.45) {
      log.push(`${attackDesc} You read the motion cleanly and evade without a scratch.`);
    } else {
      const glancing = playerDodge >= enemyAccuracy * 0.95;
      const incoming = glancing ? Math.floor(rawEnemyDmg * 0.55) : rawEnemyDmg;
      const net = Math.max(0, incoming - p.armorStrength);
      if (net <= 0) {
        log.push(
          `${attackDesc} Your ${p.armorDescription || 'defenses'} absorbs the entire blow!`,
        );
      } else {
        damageHp(state, net);
        log.push(
          `${attackDesc} ${glancing ? 'You partially deflect it, taking' : 'It connects solidly for'} ${net} damage! (Your HP: ${state.hp}/${state.maxHp})`,
        );
      }
    }
  }

  // Decrement slow timer
  if (c.enemySlowedRounds > 0) {
    c.enemySlowedRounds -= 1;
  }

  // Player in-combat Regeneration
  if (state.hp > 0 && p.regenTier >= 2 && state.hp < state.maxHp) {
    const regenFrac = p.regenTier === 4 ? 0.2 : p.regenTier === 3 ? 0.1 : 0.05;
    const healed = healHp(state, Math.max(2, Math.round(state.maxHp * regenFrac)));
    if (healed > 0) {
      log.push(`Your cellular regeneration knits bruised tissue (+${healed} HP; now ${state.hp}/${state.maxHp}).`);
    }
  }

  if (state.hp <= 0) {
    const defeatId = c.defeatSceneId;
    state.activeCombat = null;
    return { status: 'defeat', nextSceneId: defeatId };
  }

  c.round += 1;
  c.combatLog = log;
  return { status: 'ongoing' };
}
