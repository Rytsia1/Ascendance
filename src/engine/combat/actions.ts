import type { GameState } from '../../types/gameState';
import { getPronouns } from '../stats';
import type { CombatActionOption } from './types';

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
  } else {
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
      hint: hasStim
        ? 'Consumes 1 stim (+30–40 HP)'
        : `First Aid check (+${Math.round(state.skills.firstAid * 0.45)} HP)`,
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
