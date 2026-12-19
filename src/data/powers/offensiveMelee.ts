import type { PowerDefinition } from '../../types/powers';

export const OFFENSIVE_MELEE_POWERS: PowerDefinition[] = [
  // Elemental / Natural Melee Weapons
  {
    id: 'claws',
    name: 'Razor Claws (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Retractable razor-sharp claws tear through Kevlar and flesh alike.',
    apply: (s) => {
      s.powers.hasClaws = true;
    },
  },
  {
    id: 'fire_sword',
    name: 'Flame Blade (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Manifest a searing sword of condensed fire in your hand.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'fire sword';
    },
  },
  {
    id: 'ice_sword',
    name: 'Frost Blade (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Conjure a razor-edged crystalline ice blade.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'ice sword';
    },
  },
  {
    id: 'earth_hammer',
    name: 'Tectonic Hammer (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Shape dense stone and ore into a crushing warhammer.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'earth hammer';
    },
  },
  {
    id: 'metal_fists',
    name: 'Living Metal Fists (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Solidify your forearms into dense metallic rams for devastating strikes.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'metallic fists';
    },
  },
  {
    id: 'water_whip',
    name: 'Hydro Whip (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Lash foes with a high-pressure whip of cutting water.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'water whip';
    },
  },
  {
    id: 'light_spear',
    name: 'Radiant Spear (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Form a hardened spear of blazing solid light.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'spear of light';
    },
  },
  {
    id: 'light_whip',
    name: 'Photon Whip (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Wield a searing lash of coherent light.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'whip of light';
    },
  },
  {
    id: 'dark_scythe',
    name: 'Umbral Scythe (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Carve a wicked scythe from solid darkness.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'dark scythe';
    },
  },
  {
    id: 'shadow_daggers',
    name: 'Shadow Daggers (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'elemental_weapon_slot',
    summary: 'Materialize twin obsidian-like blades from ambient shadows.',
    apply: (s) => {
      s.powers.elementalWeaponName = 'shadow daggers';
    },
  },
  {
    id: 'channel_melee',
    name: 'Energy-Channeled Melee (+20 Weapon Dmg)',
    category: 'offensive',
    cost: 30,
    summary:
      'Infuse any equipped melee weapon with raw Magliblirium energy (+20 damage). Includes a tuned combat blade if unarmed.',
    apply: (s) => {
      s.powers.channelMelee = true;
      if (!s.meleeWeapon) {
        s.meleeWeapon = {
          id: 'channeled_blade',
          name: 'tuned alloy combat blade',
          damageBonus: 10,
          kind: 'melee',
        };
      }
    },
  },
  {
    id: 'channel_ranged',
    name: 'Energy-Channeled Projectiles (+20 Ranged Dmg & Silenced)',
    category: 'offensive',
    cost: 30,
    summary:
      'Charge bullets or arrows with superhuman force (+20 damage) and muffle the acoustic crack of your shots.',
    apply: (s) => {
      s.powers.channelRanged = true;
      s.powers.channelRangedSilenced = true;
    },
  },
  {
    id: 'inventor_saber',
    name: 'High-Frequency Saber (Melee +20)',
    category: 'offensive',
    cost: 20,
    exclusiveGroup: 'inventor_melee_slot',
    inventorOnly: true,
    minIntelligence: 20,
    summary: 'Vibrating alloy blade equipped immediately as your melee weapon.',
    apply: (s) => {
      s.meleeWeapon = { id: 'hf_saber', name: 'high-frequency saber', damageBonus: 20, kind: 'melee' };
    },
  },
  {
    id: 'inventor_hammer',
    name: 'Kinetic Energy Hammer (Melee +30)',
    category: 'offensive',
    cost: 30,
    exclusiveGroup: 'inventor_melee_slot',
    inventorOnly: true,
    minIntelligence: 30,
    summary: 'Electromagnetic shock-hammer equipped immediately as your melee weapon.',
    apply: (s) => {
      s.meleeWeapon = { id: 'energy_hammer', name: 'energy hammer', damageBonus: 30, kind: 'melee' };
    },
  },
  {
    id: 'inventor_energy_sword',
    name: 'Pure Energy Blade (Melee +40)',
    category: 'offensive',
    cost: 60,
    exclusiveGroup: 'inventor_melee_slot',
    inventorOnly: true,
    minIntelligence: 40,
    summary: 'Plasma-edge sword capable of slicing armored vehicles.',
    apply: (s) => {
      s.meleeWeapon = { id: 'energy_sword', name: 'pure energy sword', damageBonus: 40, kind: 'melee' };
    },
  },
  // Vampiric & Berserk (DLC)
  {
    id: 'vampiric_touch',
    name: 'Vampiric / Essence Drain Touch (Dmg 40 + Heal)',
    category: 'offensive',
    cost: 80,
    isDlcVariant: true,
    exclusiveGroup: 'vampiric_touch_slot',
    summary: 'Drain vital force through direct contact—damage dealt restores your own HP.',
    apply: (s) => {
      s.powers.vampiricTouchName = 'vital drain touch';
      s.powers.vampiricTouchDamage = 40;
    },
  },
  {
    id: 'vampiric_ray',
    name: 'Essence Siphon Ray (Dmg 30 + Heal)',
    category: 'offensive',
    cost: 60,
    isDlcVariant: true,
    exclusiveGroup: 'vampiric_ray_slot',
    summary: 'Tether a draining beam to enemies from range, stealing HP to mend wounds.',
    apply: (s) => {
      s.powers.vampiricRayName = 'essence siphon ray';
      s.powers.vampiricRayDamage = 30;
    },
  },
  {
    id: 'light_vampiric_touch',
    name: 'Inner Light Absorption (Dmg 30 + Heal)',
    category: 'offensive',
    cost: 60,
    isDlcVariant: true,
    exclusiveGroup: 'vampiric_touch_slot',
    summary: 'Draw bio-photonic vitality straight out of an opponent through direct touch to mend your wounds.',
    apply: (s) => {
      s.powers.vampiricTouchName = 'inner light absorption';
      s.powers.vampiricTouchDamage = 30;
    },
  },
  {
    id: 'light_vampiric_ray',
    name: 'Radiant Siphon Ray (Dmg 20 + Heal)',
    category: 'offensive',
    cost: 40,
    isDlcVariant: true,
    exclusiveGroup: 'vampiric_ray_slot',
    summary: 'A lighter, lower-cost photonic tether that drains enemy vitality from across the room.',
    apply: (s) => {
      s.powers.vampiricRayName = 'radiant siphon ray';
      s.powers.vampiricRayDamage = 20;
    },
  },
  {
    id: 'berserk_rage',
    name: 'Berserk / Blood Boil (2x STR in Combat)',
    category: 'offensive',
    cost: 30,
    isDlcVariant: true,
    exclusiveGroup: 'berserk_slot',
    summary: 'Channel primal fury to double your STR damage in melee at the cost of recklessness.',
    apply: (s) => {
      s.powers.berserkName = 'berserk surge';
    },
  },
];
