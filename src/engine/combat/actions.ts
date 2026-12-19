import type { GameState } from '../../types/gameState';
import { getEffectiveRangedWeaponBonus, hasCraftedBowArrows } from '../../data/gear';
import { getPronouns } from '../stats';
import {
  getDifficultyCombatProfile,
  getEffectiveRayDamage,
  getEffectiveSpeedFlurryDamage,
  getEffectiveSuperRayDamage,
  getScaledDebuffRounds,
} from './formulas';
import {
  isCombatActionId,
  type CombatActionId,
  type CombatActionOption,
  type CombatActionValidationResult,
} from './types';

function hasCombatStim(state: GameState): boolean {
  return (
    state.inventory.includes('Bio-Repair Nano-Stim') ||
    state.inventory.includes('Trauma Med-Stim Pack')
  );
}

export function getAvailableCombatActions(state: GameState): CombatActionOption[] {
  const c = state.activeCombat;
  if (!c) return [];

  const actions: CombatActionOption[] = [];
  const p = state.powers;
  const ep = getPronouns(c.enemyPronouns);
  const strMult = c.berserkActive ? 2 : 1;

  // 1. Elemental Weapon / Claws / Melee Weapon / Unarmed
  if (p.elementalWeaponName) {
    actions.push({
      id: 'attack_elemental_weapon',
      label: `Strike ${ep.obj} with your ${p.elementalWeaponName}.`,
      hint: `Melee · Dmg ${state.attributes.strength * strMult + 20} · Fighting vs AGI`,
    });
  } else if (p.hasClaws) {
    actions.push({
      id: 'attack_claws',
      label: `Slash at ${ep.obj} with your razor claws.`,
      hint: `Melee · Dmg ${state.attributes.strength * strMult + 20} · Fighting vs AGI`,
    });
  }

  if (state.meleeWeapon) {
    const bonus = state.meleeWeapon.damageBonus + (p.channelMelee ? 20 : 0);
    actions.push({
      id: 'attack_melee_weapon',
      label: `Attack ${ep.obj} with your ${state.meleeWeapon.name}${p.channelMelee ? ' (energy-channeled)' : ''}.`,
      hint: `Melee · Dmg ${state.attributes.strength * strMult + bonus} · Fighting vs AGI`,
    });
  }

  actions.push({
    id: 'attack_unarmed',
    label: `Close in and punch ${ep.obj} bare-handed.`,
    hint: `Unarmed · Dmg ${state.attributes.strength * strMult} · Fighting vs AGI`,
  });

  // 2. Super Speed Flurry
  if (p.speedMultiplier > 1) {
    actions.push({
      id: 'attack_speed_flurry',
      label: `Blur around ${ep.obj} at x${p.speedMultiplier} speed and unleash a rapid punch barrage.`,
      hint: `Speed · Dmg ${getEffectiveSpeedFlurryDamage(state)} · AGI/Fighting vs AGI`,
    });
  }

  // 3. Ranged Weapon
  if (state.rangedWeapon) {
    const bonus = getEffectiveRangedWeaponBonus(state);
    const isBow = state.rangedWeapon.rangedClass === 'bow';
    const craftedTips = hasCraftedBowArrows(state);
    const projectile = state.rangedWeapon.ammoLabel ?? (isBow ? 'arrow' : 'round');
    const modifiers: string[] = [];
    if (craftedTips) modifiers.push('shock-tipped');
    if (p.channelRanged) modifiers.push(isBow ? 'energy-charged' : 'charged rounds');
    const modTag = modifiers.length > 0 ? ` (${modifiers.join(', ')})` : '';
    const article = /^[aeiou]/i.test(projectile) ? 'an' : 'a';
    actions.push({
      id: 'attack_ranged_weapon',
      label: isBow
        ? `Loose ${article} ${projectile} from your ${state.rangedWeapon.name} at ${ep.obj}${modTag}.`
        : `Fire your ${state.rangedWeapon.name} at ${ep.obj}${modTag}.`,
      hint: `${isBow ? 'Bow / Crossbow' : 'Firearm'} · Dmg ${state.attributes.agility + bonus} · Marksmanship vs AGI`,
    });
  }

  // 4. Energy / Elemental Ray
  if (p.rayName) {
    const rayStatTag =
      p.rayType === 'mental'
        ? 'PSY / Marksmanship'
        : state.powerOrigin === 'inventor' || p.rayType === 'kinetic' || p.rayType === 'explosive'
          ? 'INT / Marksmanship'
          : 'Elemental / Marksmanship';
    actions.push({
      id: 'attack_ray',
      label: `Unleash your ${p.rayName} toward ${c.enemyName}.`,
      hint: `Ray · Dmg ${getEffectiveRayDamage(state)} · ${rayStatTag} vs AGI`,
    });
  }

  // 5. Super / AoE Ray (with optional Charge turn)
  if (p.superRayName) {
    const effSuperDmg = getEffectiveSuperRayDamage(state);
    if (p.superRayRequiresCharge && !c.superRayCharged) {
      actions.push({
        id: 'charge_super_ray',
        label: `Channel catastrophic energy to charge your ${p.superRayName}.`,
        hint: `Prepare 1 turn (then Dmg ${effSuperDmg}, 50% Armor Pen)`,
      });
    } else {
      actions.push({
        id: 'attack_super_ray',
        label: `Detonate your ${p.superRayName} at full intensity!`,
        hint: `Super Ray · Dmg ${effSuperDmg}${p.superRayRequiresCharge ? ' · 50% Armor Pen' : ''}${p.superRayRecoil ? ' (15% HP recoil)' : ''}`,
      });
    }
  }

  // 6. Telekinesis Throw
  if (p.hasTelekinesis) {
    actions.push({
      id: 'attack_tk_throw',
      label: `Rip nearby debris from the ground and hurl it telekinetically at ${ep.obj}.`,
      hint: `Psychic · Dmg ${Math.round(state.attributes.psyche * 0.85 + 14)} · PSY vs AGI`,
    });
  }

  // 7. Vampiric Touch / Ray
  if (p.vampiricTouchName) {
    actions.push({
      id: 'attack_vampiric_touch',
      label: `Grab ${ep.obj} with your ${p.vampiricTouchName} to drain vitality.`,
      hint: `Drain Melee · Dmg ${p.vampiricTouchDamage} + 45% Heal`,
    });
  }
  if (p.vampiricRayName) {
    actions.push({
      id: 'attack_vampiric_ray',
      label: `Siphon ${ep.poss} life force with your ${p.vampiricRayName}.`,
      hint: `Drain Ray · Dmg ${p.vampiricRayDamage} + 45% Heal`,
    });
  }

  // 8. Control: Stun & Slow
  const stunRounds = getScaledDebuffRounds(2, state.difficulty);
  const slowRounds = getScaledDebuffRounds(3, state.difficulty);
  const emotionRounds = getScaledDebuffRounds(3, state.difficulty);
  const drowsyRounds = getScaledDebuffRounds(2, state.difficulty);
  const jamRounds = getScaledDebuffRounds(3, state.difficulty);
  const parleyTarget = getDifficultyCombatProfile(state.difficulty).parleyThreshold;

  if (p.stunName && c.enemyStunnedRounds === 0) {
    const stunCd = c.stunCooldownRounds ?? 0;
    actions.push({
      id: 'use_stun',
      label: `Immobilize ${c.enemyName} using your ${p.stunName}.`,
      hint:
        stunCd > 0
          ? `Cooldown · ${stunCd} ${stunCd === 1 ? 'round' : 'rounds'} remaining`
          : `Control · Stuns opponent for ${stunRounds} ${stunRounds === 1 ? 'round' : 'rounds'} (2r CD after recovery)`,
      disabled: stunCd > 0,
      disabledReason:
        stunCd > 0
          ? `${c.enemyName} is braced against another stun (${stunCd}r cooldown).`
          : undefined,
    });
  }
  if (p.slowName && c.enemySlowedRounds === 0) {
    actions.push({
      id: 'use_slow',
      label: `Weigh ${ep.obj} down with your ${p.slowName}.`,
      hint: `Control · Halves enemy Agility for ${slowRounds} ${slowRounds === 1 ? 'round' : 'rounds'}`,
    });
  }

  // 8b. Non-Combat Mental & Technical/Biological Tactical Powers
  if (p.hasTelepathy && !c.telepathyReadActive) {
    actions.push({
      id: 'use_telepathy_read',
      label: `Read ${c.enemyName}’s surface thoughts mid-duel to expose armor seams and escape plans.`,
      hint: `Telepathy · PSY vs ${c.enemyPsyche} · Halves Armor, +Dodge/Acc & Unlocks Intel`,
    });
  }
  if (p.hasEmotionManipulation && c.enemyEmotionDisruptedRounds === 0) {
    actions.push({
      id: 'use_emotion_disrupt',
      label: `Flood ${c.enemyName}’s nerves with dread and hesitation using Emotion Manipulation.`,
      hint: `Mental · ${emotionRounds} ${emotionRounds === 1 ? 'round' : 'rounds'} (-12 enemy Acc, -25% enemy Dmg, +Parley/Mind Control)`,
    });
  }
  if (p.hasMindControl && !c.mindControlUsed) {
    const weakened = c.enemyHp <= c.enemyMaxHp * 0.5;
    actions.push({
      id: 'use_mind_control',
      label: weakened
        ? `Seize ${c.enemyName}’s weakened willpower with Mind Control and compel ${ep.obj} to stand down!`
        : `Strike ${c.enemyName}’s mind with a sharp Mind Control command to break ${ep.poss} guard.`,
      hint: weakened
        ? `Mind Control (1/fight) · PSY vs ${c.enemyPsyche} · Compels Surrender/Parley (Secret Vigilante +3)`
        : `Mind Control (1/fight) · PSY vs ${c.enemyPsyche} · Stun 1r + Expose Guard (Secret Vigilante +3)`,
    });
  }
  if (p.hasDreamManipulation && !c.wakingHazeUsed) {
    actions.push({
      id: 'use_waking_haze',
      label: `Project a disorienting waking nightmare haze across ${c.enemyName}’s senses.`,
      hint: `Dream (1/fight) · Drowsy ${drowsyRounds} ${drowsyRounds === 1 ? 'round' : 'rounds'} (Slows AGI, -10 enemy Acc, +Mind Control)`,
    });
  }
  if (p.hasMaterialsMastery && !c.materialsSabotageUsed) {
    actions.push({
      id: 'use_materials_sabotage',
      label: `Strike the hidden stress line in ${c.enemyName}’s ${c.enemyArmorDescription} using Materials Mastery.`,
      hint: `Materials (1/fight) · Armor-piercing structural hit & halves enemy Armor`,
    });
  }
  if (p.hasInnateBiology) {
    actions.push({
      id: 'use_nerve_strike',
      label: `Target exposed peripheral nerve clusters on ${c.enemyName} using Innate Biology.`,
      hint: `Biology · Armor-bypassing precision strike (Fighting+First Aid)/2 + Expose on full hit`,
    });
  }
  if (p.hasInnateEngineering && c.enemyGearJammedRounds === 0) {
    actions.push({
      id: 'use_gear_jam',
      label: `Exploit mechanical flaws to jam ${c.enemyName}’s weapons and ranged gear.`,
      hint: `Engineering · ${jamRounds} ${jamRounds === 1 ? 'round' : 'rounds'} (-40% enemy ranged Dmg, -8 ranged Acc)`,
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
    const invisCd = c.invisibilityCooldownRounds ?? 0;
    actions.push({
      id: 'activate_invisibility',
      label: `Activate ${p.invisibilityName} to vanish from ${ep.poss} sight and set up an ambush.`,
      hint:
        invisCd > 0
          ? `Cooldown · ${invisCd} ${invisCd === 1 ? 'round' : 'rounds'} remaining`
          : 'Stealth · Evade this round + ambush accuracy (2r CD after strike)',
      disabled: invisCd > 0,
      disabledReason:
        invisCd > 0
          ? `${p.invisibilityName} is recharging (${invisCd}r cooldown).`
          : undefined,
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
      hint: 'Once per fight · Restores previous round HP & combat statuses',
    });
  }

  // 10. Field First Aid / Nano-Stim
  const hasStim = hasCombatStim(state);
  if (state.hp < state.maxHp && (hasStim || state.skills.firstAid >= 25)) {
    actions.push({
      id: 'use_first_aid',
      label: hasStim
        ? 'Inject a Trauma Med-Stim / Nano-Stim to patch your wounds.'
        : 'Take brief cover and apply rapid field First Aid.',
      hint: hasStim
        ? 'Consumes 1 stim (+28–40 HP)'
        : `First Aid check (+${Math.round(state.skills.firstAid * 0.45)} HP)`,
    });
  }

  // 11. Parley / Intimidate if available
  if (c.canSurrenderOrParley) {
    actions.push({
      id: 'attempt_parley',
      label: `Call for a truce or intimidate ${c.enemyName} into backing down.`,
      hint: `Charisma / PSY check (DC ${parleyTarget})`,
    });
  }

  return actions;
}

function getUnavailableReason(state: GameState, actionId: CombatActionId): string {
  const c = state.activeCombat!;
  const p = state.powers;

  switch (actionId) {
    case 'attack_elemental_weapon':
      return 'You do not possess an elemental weapon power.';
    case 'attack_claws':
      return p.elementalWeaponName
        ? 'Your elemental weapon replaces claws in this loadout.'
        : 'You do not possess razor claws.';
    case 'attack_melee_weapon':
      return 'You have no melee weapon equipped.';
    case 'attack_unarmed':
      return 'Unarmed strikes require an active combat encounter.';
    case 'attack_speed_flurry':
      return 'Requires Super Speed power.';
    case 'attack_ranged_weapon':
      return 'You have no ranged weapon equipped.';
    case 'attack_ray':
      return 'You do not possess a ranged energy ray power.';
    case 'charge_super_ray':
      if (!p.superRayName) return 'You do not possess a Super Ray power.';
      if (!p.superRayRequiresCharge) return 'Your Super Ray does not require charging.';
      return 'Your Super Ray is already charged and ready to fire.';
    case 'attack_super_ray':
      if (!p.superRayName) return 'You do not possess a Super Ray power.';
      return `You must charge ${p.superRayName} for 1 round before firing.`;
    case 'attack_tk_throw':
      return 'Requires Telekinesis power.';
    case 'attack_vampiric_touch':
      return 'Requires a Vampiric / Essence Drain Touch power.';
    case 'attack_vampiric_ray':
      return 'Requires a Vampiric / Essence Siphon Ray power.';
    case 'use_stun':
      return !p.stunName
        ? 'You do not possess a stun power.'
        : `${c.enemyName} is already stunned.`;
    case 'use_slow':
      return !p.slowName
        ? 'You do not possess a slow power.'
        : `${c.enemyName} is already slowed.`;
    case 'use_telepathy_read':
      return !p.hasTelepathy
        ? 'Requires Telepathy power.'
        : `You have already read ${c.enemyName}’s mind in this encounter.`;
    case 'use_emotion_disrupt':
      return !p.hasEmotionManipulation
        ? 'Requires Emotion Manipulation power.'
        : `${c.enemyName} is already emotionally rattled.`;
    case 'use_mind_control':
      return !p.hasMindControl
        ? 'Requires Mind Control power.'
        : 'You have already attempted Mind Control in this battle.';
    case 'use_waking_haze':
      return !p.hasDreamManipulation
        ? 'Requires Dream Manipulation power.'
        : 'You have already projected a waking dream haze in this battle.';
    case 'use_materials_sabotage':
      return !p.hasMaterialsMastery
        ? 'Requires Materials Mastery power.'
        : `You have already fractured ${c.enemyName}’s armor stress lines.`;
    case 'use_nerve_strike':
      return 'Requires Innate Biology power.';
    case 'use_gear_jam':
      return !p.hasInnateEngineering
        ? 'Requires Innate Engineering power.'
        : `${c.enemyName}’s gear is already jammed.`;
    case 'activate_berserk':
      return !p.berserkName
        ? 'You do not possess a Berserk power.'
        : 'Berserk is already active.';
    case 'activate_invisibility':
      return !p.invisibilityName
        ? 'You do not possess an Invisibility power.'
        : 'You are already unseen.';
    case 'analyze_weak_point':
      return !p.hasWeakPoint
        ? 'Requires Discover Weak Points power.'
        : `You have already identified ${c.enemyName}’s weak points.`;
    case 'use_time_rewind':
      if (!p.hasTimeRewind) return 'Requires Time Rewind power.';
      if (c.timeRewindUsed) return 'Time Rewind can only be used once per battle.';
      return 'There is no previous round to rewind to yet.';
    case 'use_first_aid':
      if (state.hp >= state.maxHp) return 'Your health is already full.';
      return 'Requires a Med-Stim/Nano-Stim or First Aid 25+.';
    case 'attempt_parley':
      return `${c.enemyName} is not open to parley in this encounter.`;
  }
}

/**
 * Authoritative combat action validator: ensures the action ID is recognized
 * and strictly satisfies every power, weapon, inventory, and status requirement.
 */
export function validateCombatAction(
  state: GameState,
  actionId: string,
): CombatActionValidationResult {
  if (!state.activeCombat) {
    return { ok: false, reason: 'No active combat encounter.' };
  }
  if (!isCombatActionId(actionId)) {
    return { ok: false, reason: `Unknown combat action "${actionId}".` };
  }

  const available = getAvailableCombatActions(state);
  const matched = available.find((opt) => opt.id === actionId);
  if (!matched) {
    return { ok: false, reason: getUnavailableReason(state, actionId) };
  }
  if (matched.disabled) {
    return {
      ok: false,
      reason: matched.disabledReason ?? `Combat action "${actionId}" is currently disabled.`,
    };
  }

  return { ok: true, actionId };
}
