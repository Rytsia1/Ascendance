import type { GameState, WeaponEquip } from '../types/gameState';

export interface StartingWeaponOption {
  id: string;
  label: string;
  hintLabel: string;
  weapon: WeaponEquip;
  narrativePickup: string;
}

export const STARTING_MELEE_WEAPONS: StartingWeaponOption[] = [
  {
    id: 'starting_knife',
    label:
      'A folding carbon-steel combat knife—light, concealable, and reliable when an alley closes in.',
    hintLabel: 'Melee Weapon · STR + 4',
    weapon: {
      id: 'starting_knife',
      name: 'folding combat knife',
      damageBonus: 4,
      kind: 'melee',
    },
    narrativePickup:
      'You slide the folding combat knife into your jacket lining—quiet steel if a fight turns close.',
  },
  {
    id: 'starting_baton',
    label:
      'A collapsible steel street baton—built to break holds and drop threats without drawing a blade.',
    hintLabel: 'Melee Weapon · STR + 4',
    weapon: {
      id: 'starting_baton',
      name: 'collapsible street baton',
      damageBonus: 4,
      kind: 'melee',
    },
    narrativePickup:
      'You clip the collapsible baton to your belt—compact reach that hits far harder than bare knuckles.',
  },
  {
    id: 'starting_escrima',
    label:
      'A pair of balanced hardwood escrima sticks—fast, bruising, and effortless to whip into motion.',
    hintLabel: 'Melee Weapon · STR + 5',
    weapon: {
      id: 'starting_escrima',
      name: 'balanced escrima sticks',
      damageBonus: 5,
      kind: 'melee',
    },
    narrativePickup:
      'You strap the balanced escrima sticks across your bag—snappy close-quarters striking tools.',
  },
  {
    id: 'starting_sword',
    label:
      'A tempered steel street katana—harder to conceal, but unmatched reach and cutting edge for a starter blade.',
    hintLabel: 'Melee Weapon · STR + 6',
    weapon: {
      id: 'starting_sword',
      name: 'tempered steel katana',
      damageBonus: 6,
      kind: 'melee',
    },
    narrativePickup:
      'You wrap the tempered steel katana in dark canvas—serious reach if anyone steps inside your guard.',
  },
];

export const STARTING_RANGED_WEAPONS: StartingWeaponOption[] = [
  {
    id: 'starting_handgun',
    label:
      'A compact 9mm revolver—loud, decisive firearm stopping power whenever you need distance.',
    hintLabel: 'Firearm · AGI + 8',
    weapon: {
      id: 'starting_handgun',
      name: 'compact 9mm revolver',
      damageBonus: 8,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: 'bullet',
    },
    narrativePickup:
      'You check the cylinder on your compact 9mm revolver—solid firearm stopping power at range.',
  },
  {
    id: 'starting_bow',
    label:
      'A collapsible recurve hunting bow and quiver—silent, permit-free, and ready for custom-crafted arrows later.',
    hintLabel: 'Bow · AGI + 6 · Quiet & Upgradeable',
    weapon: {
      id: 'starting_bow',
      name: 'recurve hunting bow',
      damageBonus: 6,
      kind: 'ranged',
      rangedClass: 'bow',
      ammoLabel: 'arrow',
    },
    narrativePickup:
      'You string the recurve hunting bow and sling a slim quiver—quiet ranged precision without shell casings.',
  },
  {
    id: 'starting_crossbow',
    label:
      'A compact street crossbow—heavier draw than a recurve bow, permit-free, and compatible with custom bolts.',
    hintLabel: 'Crossbow (Bow) · AGI + 8 · Permit-Free',
    weapon: {
      id: 'starting_crossbow',
      name: 'compact street crossbow',
      damageBonus: 8,
      kind: 'ranged',
      rangedClass: 'bow',
      ammoLabel: 'bolt',
    },
    narrativePickup:
      'You lock a bolt across the compact street crossbow—steady, punchy ranged fire without a firearm trail.',
  },
];

export const CRAFTED_ARROWHEAD_BONUS = 8;

export function hasCraftedBowArrows(state: GameState): boolean {
  return Boolean(state.rangedWeapon?.rangedClass === 'bow' && state.flags['crafted_tactical_arrows']);
}

export function getEffectiveRangedWeaponBonus(state: GameState): number {
  if (!state.rangedWeapon) return 0;
  return (
    state.rangedWeapon.damageBonus +
    (hasCraftedBowArrows(state) ? CRAFTED_ARROWHEAD_BONUS : 0) +
    (state.powers.channelRanged ? 20 : 0)
  );
}

export function getRangedWeaponClassLabel(weapon: WeaponEquip): string {
  return weapon.rangedClass === 'bow' ? 'Bow / Crossbow' : 'Firearm';
}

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
      rangedClass: 'firearm',
      ammoLabel: 'bullet',
    },
    description: 'Reliable semi-automatic sidearm (Firearm · Ranged Dmg: AGI + 12). Requires permit or bribe.',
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
      rangedClass: 'firearm',
      ammoLabel: 'round',
    },
    description: 'High-stopping-power tactical handgun (Firearm · Ranged Dmg: AGI + 18). Requires permit or bribe.',
  },
  {
    id: 'compound_bow',
    name: 'Tactical Compound Bow',
    price: 350,
    category: 'ranged',
    requiresPermit: false,
    weapon: {
      id: 'compound_bow',
      name: 'tactical compound bow',
      damageBonus: 12,
      kind: 'ranged',
      rangedClass: 'bow',
      ammoLabel: 'arrow',
    },
    description: 'High-tension carbon hunting bow (Bow · Ranged Dmg: AGI + 12). Permit-free & silent.',
  },
  {
    id: 'combat_crossbow',
    name: 'Precision Combat Crossbow',
    price: 650,
    category: 'ranged',
    requiresPermit: false,
    weapon: {
      id: 'combat_crossbow',
      name: 'precision combat crossbow',
      damageBonus: 18,
      kind: 'ranged',
      rangedClass: 'bow',
      ammoLabel: 'bolt',
    },
    description: 'Heavy-draw composite tactical crossbow (Bow · Ranged Dmg: AGI + 18). Permit-free.',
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
    id: 'craft_tactical_arrows',
    name: 'Shock & Explosive Arrowheads (+8 Bow / Crossbow Dmg)',
    resourceCost: 12,
    minInt: 15,
    minEngineering: 15,
    description:
      'Machine micro-concussive shock tips for your bow or crossbow (+8 Ranged Dmg on all equipped bows/crossbows).',
    isAvailable: (s) =>
      s.rangedWeapon?.rangedClass === 'bow' && !s.flags['crafted_tactical_arrows'],
    apply: (s) => {
      s.flags['crafted_tactical_arrows'] = true;
      s.inventory.push('Custom Shock & Explosive Arrowheads');
      const weaponName = s.rangedWeapon?.name ?? 'bow';
      return `Machined a quiver of Shock & Explosive Arrowheads! Your ${weaponName} now gains +${CRAFTED_ARROWHEAD_BONUS} bonus damage in combat.`;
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
