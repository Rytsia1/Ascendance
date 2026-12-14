import type { GameState, WeaponEquip } from '../types/gameState';

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  category: 'melee' | 'ranged' | 'armor' | 'utility';
  requiresPermit?: boolean;
  weapon?: WeaponEquip;
  armorBonus?: number;
  description: string;
}

export const ARMORY_ITEMS: ShopItem[] = [
  {
    id: 'blackjack',
    name: 'Weighted Blackjack Baton',
    price: 60,
    category: 'melee',
    weapon: { id: 'blackjack', name: 'weighted blackjack', damageBonus: 4, kind: 'melee' },
    description: 'Concealable baton for close quarters (Melee Dmg: STR + 4).',
  },
  {
    id: 'tactical_knife',
    name: 'Carbon Tactical Knife',
    price: 200,
    category: 'melee',
    weapon: { id: 'tactical_knife', name: 'carbon tactical knife', damageBonus: 8, kind: 'melee' },
    description: 'Balanced composite blade favored by urban operators (Melee Dmg: STR + 8).',
  },
  {
    id: 'monofilament_sword',
    name: 'Reinforced Katana Blade',
    price: 350,
    category: 'melee',
    weapon: { id: 'monofilament_sword', name: 'reinforced katana', damageBonus: 14, kind: 'melee' },
    description: 'Modern forged blade that bites through light vests (Melee Dmg: STR + 14).',
  },
  {
    id: 'compact_pistol',
    name: 'Fairfield 9mm Sidearm',
    price: 400,
    category: 'ranged',
    requiresPermit: true,
    weapon: {
      id: 'compact_pistol',
      name: '9mm handgun',
      damageBonus: 12,
      kind: 'ranged',
      ammoLabel: 'bullet',
    },
    description: 'Reliable semi-automatic sidearm (Ranged Dmg: AGI + 12). Requires permit or bribe.',
  },
  {
    id: 'heavy_handgun',
    name: 'Valkyrie .45 Tactical',
    price: 700,
    category: 'ranged',
    requiresPermit: true,
    weapon: {
      id: 'heavy_handgun',
      name: 'Valkyrie .45 tactical handgun',
      damageBonus: 18,
      kind: 'ranged',
      ammoLabel: 'round',
    },
    description: 'High-stopping-power tactical handgun (Ranged Dmg: AGI + 18). Requires permit or bribe.',
  },
  {
    id: 'kevlar_jacket',
    name: 'Ballistic Kevlar Jacket',
    price: 600,
    category: 'armor',
    armorBonus: 10,
    description: 'Discreet armored street jacket (+10 Armor, cannot stack with full Inventor Armor Suit).',
  },
  {
    id: 'medkit_pack',
    name: 'Trauma Med-Stim Pack',
    price: 150,
    category: 'utility',
    description: 'Single-use combat/field patch (+28 HP via First Aid).',
  },
];

export interface CraftingRecipe {
  id: string;
  name: string;
  resourceCost: number;
  minInt: number;
  minEngineering: number;
  description: string;
  isAvailable: (state: GameState) => boolean;
  apply: (state: GameState) => string;
}

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  {
    id: 'upgrade_armor_plating',
    name: 'Composite Alloy Armor Reinforcement (+8 Armor)',
    resourceCost: 15,
    minInt: 20,
    minEngineering: 15,
    description: 'Layer shock-dispersing titanium-polymer plates onto your gear (+8 Armor).',
    isAvailable: (s) => !s.flags['crafted_armor_plating'],
    apply: (s) => {
      s.powers.armorStrength += 8;
      if (!s.powers.armorDescription) {
        s.powers.armorDescription = 'custom reinforced plating';
      }
      s.flags['crafted_armor_plating'] = true;
      return `Reinforced your defenses! Armor is now ${s.powers.armorStrength}.`;
    },
  },
  {
    id: 'craft_ray_amplifier',
    name: 'High-Output Focusing Capacitor (+12 Ray / Blast Damage)',
    resourceCost: 20,
    minInt: 25,
    minEngineering: 20,
    description: 'Boosts your ranged emitter or builds a wrist arc-blaster (min 28 Dmg or +12 to existing Ray).',
    isAvailable: (s) => !s.flags['crafted_ray_amp'],
    apply: (s) => {
      if (s.powers.rayName) {
        s.powers.rayDamage += 12;
      } else {
        s.powers.rayName = 'prototype arc blaster';
        s.powers.rayType = 'plasma';
        s.powers.rayDamage = 28;
      }
      s.flags['crafted_ray_amp'] = true;
      return `Completed capacitor calibration! ${s.powers.rayName} now deals ${s.powers.rayDamage} base damage.`;
    },
  },
  {
    id: 'craft_flash_disruptor',
    name: 'Arc-Flash Stun Disruptor (Unlocks Stun Ability)',
    resourceCost: 15,
    minInt: 20,
    minEngineering: 15,
    description: 'Compact non-lethal pulse emitter that stuns opponents in combat.',
    isAvailable: (s) => !s.powers.stunName,
    apply: (s) => {
      s.powers.stunName = 'arc-flash disruptor';
      return 'Built an Arc-Flash Disruptor—you can now stun opponents in combat!';
    },
  },
  {
    id: 'craft_targeting_visor',
    name: 'Ballistic HUD Visor (+15 Marksmanship)',
    resourceCost: 12,
    minInt: 20,
    minEngineering: 10,
    description: 'Micro-projection lens overlays trajectories onto your field of view (+15 Marksmanship).',
    isAvailable: (s) => !s.flags['crafted_visor'],
    apply: (s) => {
      s.skills.marksmanship = Math.min(100, s.skills.marksmanship + 15);
      s.inventory.push('Ballistic HUD Visor');
      s.flags['crafted_visor'] = true;
      return `HUD Visor synchronized! Marksmanship is now ${s.skills.marksmanship}.`;
    },
  },
  {
    id: 'craft_nano_stim',
    name: 'Bio-Repair Nano-Stim (Restores 40 HP)',
    resourceCost: 8,
    minInt: 15,
    minEngineering: 10,
    description: 'Synthesize a rapid coagulant injector and store it in your utility belt.',
    isAvailable: () => true,
    apply: (s) => {
      s.inventory.push('Bio-Repair Nano-Stim');
      return 'Synthesized a Bio-Repair Nano-Stim and added it to your inventory.';
    },
  },
];
