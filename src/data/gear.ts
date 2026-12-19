import type {
  ArmorVestTier,
  GameState,
  SpecialtyArrowType,
  WeaponEquip,
} from '../types/gameState';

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

export interface SpecialtyArrowSpec {
  id: SpecialtyArrowType;
  name: string;
  shortLabel: string;
  damageBonus: number;
  damageType: 'physical' | 'fire' | 'ice' | 'explosive' | 'electricity';
  armorPenetrationFraction: number;
  appliesStun?: boolean;
  appliesSlow?: boolean;
  description: string;
}

export const SPECIALTY_ARROW_SPECS: Record<SpecialtyArrowType, SpecialtyArrowSpec> = {
  perforating: {
    id: 'perforating',
    name: 'Perforating Armor-Piercing Arrows',
    shortLabel: 'Perforating Arrow',
    damageBonus: 10,
    damageType: 'physical',
    armorPenetrationFraction: 0.5,
    description: 'Hardened tungsten-core tips (+10 Dmg, ignores 50% Armor).',
  },
  incendiary: {
    id: 'incendiary',
    name: 'Incendiary Flame Arrows',
    shortLabel: 'Incendiary Arrow',
    damageBonus: 10,
    damageType: 'fire',
    armorPenetrationFraction: 0,
    description: 'Thermite-tipped shafts that ignite on impact (+10 Fire Dmg).',
  },
  cryo: {
    id: 'cryo',
    name: 'Cryo-Freeze Arrows',
    shortLabel: 'Cryo Arrow',
    damageBonus: 15,
    damageType: 'ice',
    armorPenetrationFraction: 0,
    appliesSlow: true,
    description: 'Liquid-nitrogen capsules (+15 Ice Dmg & 1r Slow on full hit).',
  },
  exploding: {
    id: 'exploding',
    name: 'Exploding Warhead Arrows',
    shortLabel: 'Exploding Arrow',
    damageBonus: 20,
    damageType: 'explosive',
    armorPenetrationFraction: 0.25,
    description: 'Micro-shaped demolition tips (+20 Explosive Dmg, 25% Armor Pen).',
  },
  stun: {
    id: 'stun',
    name: 'Arc-Stun Arrows',
    shortLabel: 'Stun Arrow',
    damageBonus: 4,
    damageType: 'electricity',
    armorPenetrationFraction: 0,
    appliesStun: true,
    description: 'Taser-discharge tips that stun targets at bow range.',
  },
};

export function getOwnedMeleeWeapons(state: GameState): WeaponEquip[] {
  const list = [...(state.ownedMeleeWeapons ?? [])];
  if (state.meleeWeapon && !list.some((w) => w.id === state.meleeWeapon!.id)) {
    list.unshift(state.meleeWeapon);
  }
  return list;
}

export function getOwnedRangedWeapons(state: GameState): WeaponEquip[] {
  const list = [...(state.ownedRangedWeapons ?? [])];
  if (state.rangedWeapon && !list.some((w) => w.id === state.rangedWeapon!.id)) {
    list.unshift(state.rangedWeapon);
  }
  return list;
}

export function addOwnedWeapon(state: GameState, weapon: WeaponEquip): void {
  if (weapon.kind === 'melee') {
    const existing = getOwnedMeleeWeapons(state);
    if (!existing.some((w) => w.id === weapon.id)) {
      existing.push({ ...weapon });
    }
    state.ownedMeleeWeapons = existing;
    state.meleeWeapon = { ...weapon };
  } else {
    const existing = getOwnedRangedWeapons(state);
    if (!existing.some((w) => w.id === weapon.id)) {
      existing.push({ ...weapon });
    }
    state.ownedRangedWeapons = existing;
    state.rangedWeapon = { ...weapon };
  }
}

export function hasOwnedBow(state: GameState): boolean {
  return getOwnedRangedWeapons(state).some((w) => w.rangedClass === 'bow');
}

export function getBestOwnedBow(state: GameState): WeaponEquip | null {
  const bows = getOwnedRangedWeapons(state).filter((w) => w.rangedClass === 'bow');
  if (bows.length === 0) return null;
  return bows.reduce((best, cur) => (cur.damageBonus > best.damageBonus ? cur : best), bows[0]);
}

export function hasCraftedBowArrows(state: GameState, weapon?: WeaponEquip | null): boolean {
  const target = weapon ?? state.rangedWeapon;
  return Boolean(target?.rangedClass === 'bow' && state.flags['crafted_tactical_arrows']);
}

export function getEffectiveRangedWeaponBonus(
  state: GameState,
  weapon?: WeaponEquip | null,
): number {
  const target = weapon ?? state.rangedWeapon;
  if (!target) return 0;
  return (
    target.damageBonus +
    (hasCraftedBowArrows(state, target) ? CRAFTED_ARROWHEAD_BONUS : 0) +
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
  backRoom?: boolean;
  minStrength?: number;
  minMarksmanship?: number;
  minFighting?: number;
  armorTier?: 'helmet' | Exclude<ArmorVestTier, 'none'>;
  weapon?: WeaponEquip;
  armorBonus?: number;
  description: string;
}

export const ARMORY_BACK_ROOM_TRUST = 60;

export const ARMORY_ITEMS: ShopItem[] = [
  // Front-counter gear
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
    armorTier: 'kevlar',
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

  // Back-Room Military Arsenal (Unlocked at Sloane Trust >= 60)
  {
    id: 'sog_seal_knife',
    name: 'SOG SEAL Tactical Knife',
    price: 350,
    category: 'melee',
    backRoom: true,
    weapon: { id: 'sog_seal_knife', name: 'SOG SEAL knife', damageBonus: 14, kind: 'melee' },
    description: 'Back-Room Military Spec · Full-tang combat blade (Melee Dmg: STR + 14).',
  },
  {
    id: 'lhr_combat_knife',
    name: 'LHR Military Combat Knife',
    price: 500,
    category: 'melee',
    backRoom: true,
    minFighting: 10,
    weapon: { id: 'lhr_combat_knife', name: 'LHR combat knife', damageBonus: 18, kind: 'melee' },
    description: 'Back-Room Military Spec · Heavy combat blade (Fighting 10+ · Melee Dmg: STR + 18).',
  },
  {
    id: 'magnum_44',
    name: '.44 Magnum Heavy Revolver',
    price: 500,
    category: 'ranged',
    requiresPermit: true,
    backRoom: true,
    minMarksmanship: 10,
    weapon: {
      id: 'magnum_44',
      name: '.44 Magnum revolver',
      damageBonus: 15,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: 'slug',
    },
    description: 'Back-Room · Brutal heavy revolver (Mksm 10+ · Firearm · Ranged Dmg: AGI + 15).',
  },
  {
    id: 'desert_eagle',
    name: 'Desert Eagle .50 AE',
    price: 1500,
    category: 'ranged',
    requiresPermit: true,
    backRoom: true,
    weapon: {
      id: 'desert_eagle',
      name: 'Desert Eagle',
      damageBonus: 15,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: 'heavy round',
    },
    description: 'Back-Room · High-caliber semi-auto hand cannon (Firearm · Ranged Dmg: AGI + 15).',
  },
  {
    id: 'kalashnikov',
    name: 'Kalashnikov Assault Rifle',
    price: 1500,
    category: 'ranged',
    requiresPermit: true,
    backRoom: true,
    minMarksmanship: 6,
    minStrength: 6,
    weapon: {
      id: 'kalashnikov',
      name: 'Kalashnikov rifle',
      damageBonus: 15,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: 'burst',
    },
    description: 'Back-Room · Rugged 7.62mm automatic rifle (STR 6+, Mksm 6+ · AGI + 15).',
  },
  {
    id: 'm16_rifle',
    name: 'M16 Tactical Rifle',
    price: 4000,
    category: 'ranged',
    requiresPermit: true,
    backRoom: true,
    minMarksmanship: 10,
    minStrength: 10,
    weapon: {
      id: 'm16_rifle',
      name: 'M16 tactical rifle',
      damageBonus: 15,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: 'burst',
    },
    description: 'Back-Room · Precision military carbine (STR 10+, Mksm 10+ · AGI + 15).',
  },
  {
    id: 'hk_mp5',
    name: 'H&K MP5 Submachine Gun',
    price: 4500,
    category: 'ranged',
    requiresPermit: true,
    backRoom: true,
    minMarksmanship: 6,
    minStrength: 10,
    weapon: {
      id: 'hk_mp5',
      name: 'H&K MP5',
      damageBonus: 20,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: 'burst',
    },
    description: 'Back-Room · Tight-grouping tactical SMG (STR 10+, Mksm 6+ · AGI + 20).',
  },
  {
    id: 'uzi_smg',
    name: 'Uzi Submachine Gun',
    price: 5000,
    category: 'ranged',
    requiresPermit: true,
    backRoom: true,
    minMarksmanship: 6,
    minStrength: 6,
    weapon: {
      id: 'uzi_smg',
      name: 'Uzi submachine gun',
      damageBonus: 20,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: 'spray',
    },
    description: 'Back-Room · Compact high-cadence SMG (STR 6+, Mksm 6+ · AGI + 20).',
  },
  {
    id: 'barrett_50',
    name: 'Barrett .50 Cal Anti-Materiel Rifle',
    price: 9000,
    category: 'ranged',
    requiresPermit: true,
    backRoom: true,
    minMarksmanship: 20,
    minStrength: 10,
    weapon: {
      id: 'barrett_50',
      name: 'Barrett .50 cal rifle',
      damageBonus: 25,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: '.50 cal round',
    },
    description: 'Back-Room · Long-range anti-armor sniper rifle (STR 10+, Mksm 20+ · AGI + 25).',
  },
  {
    id: 'browning_m2',
    name: 'Browning M2 Heavy Machine Gun',
    price: 9000,
    category: 'ranged',
    requiresPermit: true,
    backRoom: true,
    minMarksmanship: 6,
    minStrength: 20,
    weapon: {
      id: 'browning_m2',
      name: 'Browning M2 heavy machine gun',
      damageBonus: 30,
      kind: 'ranged',
      rangedClass: 'firearm',
      ammoLabel: 'heavy volley',
    },
    description: 'Back-Room · Superhuman-portable .50 cal HMG (STR 20+, Mksm 6+ · AGI + 30).',
  },
  {
    id: 'combat_helmet',
    name: 'Ballistic Combat Helmet',
    price: 200,
    category: 'armor',
    backRoom: true,
    armorTier: 'helmet',
    armorBonus: 5,
    description: 'Back-Room · Reinforced head protection (+5 Armor, stacks with torso vests).',
  },
  {
    id: 'heavy_kevlar',
    name: 'Heavy Kevlar Tactical Jacket',
    price: 1000,
    category: 'armor',
    backRoom: true,
    minFighting: 10,
    minStrength: 10,
    armorTier: 'heavy_kevlar',
    armorBonus: 15,
    description: 'Back-Room · Heavy rifle-rated Kevlar vest (STR 10+, Fighting 10+ · +15 Armor).',
  },
  {
    id: 'interceptor_armor',
    name: 'Interceptor Military Body Armor',
    price: 1600,
    category: 'armor',
    backRoom: true,
    minFighting: 10,
    minStrength: 20,
    armorTier: 'interceptor',
    armorBonus: 20,
    description: 'Back-Room · Ceramic-plate military harness (STR 20+, Fighting 10+ · +20 Armor).',
  },
];

export interface CraftingRecipe {
  id: string;
  name: string;
  resourceCost: number;
  minInt: number;
  minEngineering: number;
  minIntPlusEng?: number;
  description: string;
  craftedLabel?: string;
  isAvailable: (state: GameState) => boolean;
  apply: (state: GameState) => string;
}

export const CRAFTING_RECIPES: CraftingRecipe[] = [
  // Core Upgrades
  {
    id: 'upgrade_armor_plating',
    name: 'Composite Alloy Armor Reinforcement (+8 Armor)',
    resourceCost: 15,
    minInt: 20,
    minEngineering: 15,
    description: 'Layer shock-dispersing titanium-polymer plates onto your gear (+8 Armor).',
    craftedLabel: 'Workshop Composite Armor Reinforcement (+8 Armor)',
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
    craftedLabel: 'Workshop Focusing Capacitor / Prototype Arc Blaster',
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
    craftedLabel: 'Workshop Arc-Flash Stun Disruptor (Stun)',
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
    craftedLabel: 'Workshop Ballistic HUD Visor (+15 Marksmanship)',
    isAvailable: (s) => !s.flags['crafted_visor'],
    apply: (s) => {
      s.skills.marksmanship = Math.min(100, s.skills.marksmanship + 15);
      if (!s.powers.targetingComputerName) {
        s.powers.targetingComputerTier = 1;
        s.powers.targetingComputerName = 'Workshop Ballistic HUD Visor (+15 Mksm)';
      }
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
    isAvailable: (s) => hasOwnedBow(s) && !s.flags['crafted_tactical_arrows'],
    apply: (s) => {
      s.flags['crafted_tactical_arrows'] = true;
      s.inventory.push('Custom Shock & Explosive Arrowheads');
      const bow = getBestOwnedBow(s);
      return `Machined a quiver of Shock & Explosive Arrowheads! Your ${bow?.name ?? 'bow'} now gains +${CRAFTED_ARROWHEAD_BONUS} bonus damage in combat.`;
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

  // Mobility Systems (M13)
  {
    id: 'craft_wall_crawl_system',
    name: 'Electro-Adhesive Wall-Crawling System (Unlocks Wall-Climb)',
    resourceCost: 20,
    minInt: 10,
    minEngineering: 10,
    minIntPlusEng: 20,
    description: 'Micro-suction pads & magnetic boot clamps that let you scale shear walls and launch drop smashes.',
    craftedLabel: 'Workshop Wall-Crawling System (Wall-Climb)',
    isAvailable: (s) => !s.powers.hasWallClimb,
    apply: (s) => {
      s.powers.hasWallClimb = true;
      return 'Built an Electro-Adhesive Wall-Crawling System—you can now scale vertical walls and execute Drop Smashes!';
    },
  },
  {
    id: 'craft_flight_system',
    name: 'Micro-Thruster Flight System (Unlocks Flight)',
    resourceCost: 40,
    minInt: 20,
    minEngineering: 20,
    minIntPlusEng: 40,
    description: 'Vectored repulsor thrusters enabling true sustained flight and tactical dive strikes.',
    craftedLabel: 'Workshop Micro-Thruster Flight System (Flight)',
    isAvailable: (s) => !s.powers.hasFlight,
    apply: (s) => {
      s.powers.hasFlight = true;
      s.powers.propulsionVerb = 'fly';
      return 'Completed your Micro-Thruster Flight System—Fairfield’s skyline is yours!';
    },
  },

  // 3-Tier Costume Reinforcement (non-suit heroes)
  {
    id: 'craft_costume_weave_5',
    name: 'Costume Reinforcement I: Knife-Proof Lining (Armor 5)',
    resourceCost: 5,
    minInt: 10,
    minEngineering: 5,
    description: 'Stitch slash-resistant aramid thread directly into your street costume (sets min Armor 5).',
    craftedLabel: 'Reinforced Costume Weave (Armor 5)',
    isAvailable: (s) => !s.powers.hasArmorSuit && s.powers.armorStrength < 5,
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 5);
      s.powers.armorDescription = 'knife-proof reinforced costume';
      return `Reinforced your field costume! Armor is now ${s.powers.armorStrength}.`;
    },
  },
  {
    id: 'craft_costume_weave_10',
    name: 'Costume Reinforcement II: Small-Caliber Weave (Armor 10)',
    resourceCost: 10,
    minInt: 20,
    minEngineering: 10,
    description: 'Weave layered ballistic fibers throughout your costume (sets min Armor 10).',
    craftedLabel: 'Small-Caliber Costume Weave (Armor 10)',
    isAvailable: (s) => !s.powers.hasArmorSuit && s.powers.armorStrength < 10,
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'small-caliber bulletproof costume';
      return `Upgraded your costume weave! Armor is now ${s.powers.armorStrength}.`;
    },
  },
  {
    id: 'craft_costume_weave_20',
    name: 'Costume Reinforcement III: Full Ballistic Nanoweave (Armor 20)',
    resourceCost: 30,
    minInt: 40,
    minEngineering: 25,
    description: 'Integrate shear-thickening armor polymer across your costume (sets min Armor 20).',
    craftedLabel: 'Ballistic Nanoweave Costume (Armor 20)',
    isAvailable: (s) => !s.powers.hasArmorSuit && s.powers.armorStrength < 20,
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'ballistic nanoweave costume';
      return `Finished full ballistic nanoweave! Armor is now ${s.powers.armorStrength}.`;
    },
  },

  // Hi-Tech Crafted Melee Weapons (added to Owned Arsenal)
  {
    id: 'craft_hf_saber',
    name: 'Craft High-Frequency Saber (Melee +20)',
    resourceCost: 20,
    minInt: 20,
    minEngineering: 15,
    description: 'Build an ultrasonic vibrating alloy blade and add it to your melee arsenal.',
    craftedLabel: 'Crafted High-Frequency Saber (Melee +20)',
    isAvailable: (s) => !getOwnedMeleeWeapons(s).some((w) => w.id === 'hf_saber'),
    apply: (s) => {
      addOwnedWeapon(s, {
        id: 'hf_saber',
        name: 'high-frequency saber',
        damageBonus: 20,
        kind: 'melee',
      });
      return 'Forged a High-Frequency Saber (+20 Melee) and added it to your arsenal!';
    },
  },
  {
    id: 'craft_energy_hammer',
    name: 'Craft Kinetic Energy Hammer (Melee +30)',
    resourceCost: 30,
    minInt: 30,
    minEngineering: 20,
    description: 'Build an electromagnetic impact warhammer and add it to your melee arsenal.',
    craftedLabel: 'Crafted Kinetic Energy Hammer (Melee +30)',
    isAvailable: (s) => !getOwnedMeleeWeapons(s).some((w) => w.id === 'energy_hammer'),
    apply: (s) => {
      addOwnedWeapon(s, {
        id: 'energy_hammer',
        name: 'energy hammer',
        damageBonus: 30,
        kind: 'melee',
      });
      return 'Assembled a Kinetic Energy Hammer (+30 Melee) and added it to your arsenal!';
    },
  },
  {
    id: 'craft_energy_sword',
    name: 'Craft Pure Energy Sword (Melee +40)',
    resourceCost: 60,
    minInt: 40,
    minEngineering: 40,
    minIntPlusEng: 80,
    description: 'Construct a magnetic-containment plasma blade capable of slicing armored vehicles.',
    craftedLabel: 'Crafted Pure Energy Sword (Melee +40)',
    isAvailable: (s) => !getOwnedMeleeWeapons(s).some((w) => w.id === 'energy_sword'),
    apply: (s) => {
      addOwnedWeapon(s, {
        id: 'energy_sword',
        name: 'pure energy sword',
        damageBonus: 40,
        kind: 'melee',
      });
      return 'Ignited your Pure Energy Sword (+40 Melee) and added it to your arsenal!';
    },
  },

  // Hi-Tech Mounted Ranged Systems (M13)
  {
    id: 'craft_arm_mg',
    name: 'Build Arm-Mounted Machine Gun (Ray Dmg 20)',
    resourceCost: 20,
    minInt: 20,
    minEngineering: 15,
    description: 'Compact forearm autocannon firing kinetic bursts (sets/upgrades mounted ray to Dmg 20).',
    craftedLabel: 'Workshop Arm-Mounted Machine Gun (Dmg 20)',
    isAvailable: (s) => s.powers.rayDamage < 20,
    apply: (s) => {
      s.powers.rayName = 'arm-mounted machine gun';
      s.powers.rayType = 'kinetic';
      s.powers.rayDamage = 20;
      return 'Mounted an Arm-Mounted Machine Gun (Dmg 20) to your field rig!';
    },
  },
  {
    id: 'craft_arm_gauss',
    name: 'Build Arm-Mounted Gauss Rifle (Ray Dmg 30)',
    resourceCost: 30,
    minInt: 30,
    minEngineering: 20,
    description: 'Electromagnetic coilgun launching hyper-velocity slugs (sets/upgrades mounted ray to Dmg 30).',
    craftedLabel: 'Workshop Arm-Mounted Gauss Rifle (Dmg 30)',
    isAvailable: (s) => s.powers.rayDamage < 30,
    apply: (s) => {
      s.powers.rayName = 'arm-mounted Gauss rifle';
      s.powers.rayType = 'kinetic';
      s.powers.rayDamage = 30;
      return 'Calibrated an Arm-Mounted Gauss Rifle (Dmg 30)!';
    },
  },
  {
    id: 'craft_light_laser',
    name: 'Build Arm-Mounted Light Laser Gun (Ray Dmg 30)',
    resourceCost: 30,
    minInt: 30,
    minEngineering: 20,
    description: 'Coherent photonic beam carbine mounted to your forearm (Dmg 30).',
    craftedLabel: 'Workshop Light Laser Gun (Dmg 30)',
    isAvailable: (s) => s.powers.rayDamage < 30,
    apply: (s) => {
      s.powers.rayName = 'light laser gun';
      s.powers.rayType = 'light';
      s.powers.rayDamage = 30;
      return 'Built an Arm-Mounted Light Laser Gun (Dmg 30)!';
    },
  },
  {
    id: 'craft_plasma_rifle',
    name: 'Build Arm-Mounted Plasma Rifle (Ray Dmg 40)',
    resourceCost: 60,
    minInt: 40,
    minEngineering: 25,
    description: 'Magnetic-bottle plasma rifle discharging ionized bolts (Dmg 40).',
    craftedLabel: 'Workshop Plasma Rifle (Dmg 40)',
    isAvailable: (s) => s.powers.rayDamage < 40,
    apply: (s) => {
      s.powers.rayName = 'plasma rifle';
      s.powers.rayType = 'plasma';
      s.powers.rayDamage = 40;
      return 'Completed an Arm-Mounted Plasma Rifle (Dmg 40)!';
    },
  },
  {
    id: 'craft_heavy_laser',
    name: 'Build Heavy Laser Rifle (Ray Dmg 50)',
    resourceCost: 75,
    minInt: 50,
    minEngineering: 30,
    description: 'High-output coherent beam emitter (Dmg 50).',
    craftedLabel: 'Workshop Heavy Laser Rifle (Dmg 50)',
    isAvailable: (s) => s.powers.rayDamage < 50,
    apply: (s) => {
      s.powers.rayName = 'heavy laser rifle';
      s.powers.rayType = 'light';
      s.powers.rayDamage = 50;
      return 'Built a Heavy Laser Rifle (Dmg 50)!';
    },
  },
  {
    id: 'craft_heavy_plasma',
    name: 'Build Heavy Plasma Rifle (Ray Dmg 50)',
    resourceCost: 75,
    minInt: 50,
    minEngineering: 30,
    description: 'Dual-coil overcharged plasma emitter (Dmg 50).',
    craftedLabel: 'Workshop Heavy Plasma Rifle (Dmg 50)',
    isAvailable: (s) => s.powers.rayDamage < 50,
    apply: (s) => {
      s.powers.rayName = 'heavy plasma rifle';
      s.powers.rayType = 'plasma';
      s.powers.rayDamage = 50;
      return 'Built a Heavy Plasma Rifle (Dmg 50)!';
    },
  },
  {
    id: 'craft_micro_missile',
    name: 'Build Shoulder-Mounted Micro-Missile Pod (Ray Dmg 50)',
    resourceCost: 75,
    minInt: 50,
    minEngineering: 30,
    description: 'Guided explosive micro-missile salvo system (Dmg 50).',
    craftedLabel: 'Workshop Micro-Missile Pod (Dmg 50)',
    isAvailable: (s) => s.powers.rayDamage < 50,
    apply: (s) => {
      s.powers.rayName = 'miniature missile system';
      s.powers.rayType = 'explosive';
      s.powers.rayDamage = 50;
      return 'Installed a Shoulder-Mounted Micro-Missile Pod (Dmg 50)!';
    },
  },
  {
    id: 'craft_arm_plasma_cannon',
    name: 'Build Arm-Mounted Plasma Cannon (Ray Dmg 80)',
    resourceCost: 160,
    minInt: 80,
    minEngineering: 80,
    minIntPlusEng: 160,
    description: 'Experimental apex plasma accelerator capable of melting heavy armor (Dmg 80).',
    craftedLabel: 'Workshop Arm-Mounted Plasma Cannon (Dmg 80)',
    isAvailable: (s) => s.powers.rayDamage < 80,
    apply: (s) => {
      s.powers.rayName = 'arm-mounted plasma cannon';
      s.powers.rayType = 'plasma';
      s.powers.rayDamage = 80;
      return 'Brought your Arm-Mounted Plasma Cannon (Dmg 80) online!';
    },
  },

  // Crowd-Control Gadgets
  {
    id: 'craft_stasis_gun',
    name: 'Build Stasis Gun (Unlocks Slow)',
    resourceCost: 40,
    minInt: 40,
    minEngineering: 20,
    description: 'Chrono-dampening projector that halves enemy Agility in combat.',
    craftedLabel: 'Workshop Stasis Gun (Slow)',
    isAvailable: (s) => !s.powers.slowName,
    apply: (s) => {
      s.powers.slowName = 'stasis gun';
      return 'Built a Stasis Gun—you can now slow opponents in combat!';
    },
  },
  {
    id: 'craft_blinding_spray',
    name: 'Build Optical Blinding Spray (Unlocks Stun)',
    resourceCost: 50,
    minInt: 35,
    minEngineering: 15,
    description: 'Close-quarters flash aerosol & strobe unit that blinds enemies.',
    craftedLabel: 'Workshop Blinding Spray (Stun)',
    isAvailable: (s) => !s.powers.stunName,
    apply: (s) => {
      s.powers.stunName = 'blinding spray';
      return 'Built an Optical Blinding Spray—you can now stun opponents in combat!';
    },
  },
  {
    id: 'craft_stun_grenades',
    name: 'Build Concussion Stun Grenades (Unlocks Stun)',
    resourceCost: 50,
    minInt: 40,
    minEngineering: 20,
    description: 'Non-lethal micro-flashbangs calibrated for metahuman encounters.',
    craftedLabel: 'Workshop Stun Grenades (Stun)',
    isAvailable: (s) => !s.powers.stunName,
    apply: (s) => {
      s.powers.stunName = 'stun grenades';
      return 'Fabricated Concussion Stun Grenades—you can now stun opponents in combat!';
    },
  },

  // 5 Specialty Arrow Types (M13 — requires owned bow/crossbow)
  {
    id: 'craft_arrows_perforating',
    name: 'Craft Perforating Armor-Piercing Arrows',
    resourceCost: 10,
    minInt: 15,
    minEngineering: 10,
    description: 'Tungsten-core bow arrows/bolts (+10 Dmg & ignores 50% enemy Armor).',
    isAvailable: (s) =>
      hasOwnedBow(s) && !(s.craftedArrowTypes ?? []).includes('perforating'),
    apply: (s) => {
      s.craftedArrowTypes = [...(s.craftedArrowTypes ?? []), 'perforating'];
      s.inventory.push('Perforating Armor-Piercing Arrows');
      return 'Machined Perforating Arrows (+10 Dmg, 50% Armor Pen)—ready in combat!';
    },
  },
  {
    id: 'craft_arrows_incendiary',
    name: 'Craft Incendiary Flame Arrows',
    resourceCost: 10,
    minInt: 15,
    minEngineering: 10,
    description: 'Thermite-tipped bow arrows/bolts (+10 Fire Dmg).',
    isAvailable: (s) =>
      hasOwnedBow(s) && !(s.craftedArrowTypes ?? []).includes('incendiary'),
    apply: (s) => {
      s.craftedArrowTypes = [...(s.craftedArrowTypes ?? []), 'incendiary'];
      s.inventory.push('Incendiary Flame Arrows');
      return 'Prepared Incendiary Flame Arrows (+10 Fire Dmg)—ready in combat!';
    },
  },
  {
    id: 'craft_arrows_cryo',
    name: 'Craft Cryo-Freeze Arrows',
    resourceCost: 15,
    minInt: 20,
    minEngineering: 15,
    description: 'Pressurized cryo-capsule arrows/bolts (+15 Ice Dmg & 1r Slow on full hit).',
    isAvailable: (s) => hasOwnedBow(s) && !(s.craftedArrowTypes ?? []).includes('cryo'),
    apply: (s) => {
      s.craftedArrowTypes = [...(s.craftedArrowTypes ?? []), 'cryo'];
      s.inventory.push('Cryo-Freeze Arrows');
      return 'Synthesized Cryo-Freeze Arrows (+15 Ice Dmg + Slow)—ready in combat!';
    },
  },
  {
    id: 'craft_arrows_exploding',
    name: 'Craft Exploding Warhead Arrows',
    resourceCost: 20,
    minInt: 25,
    minEngineering: 20,
    description: 'Micro-demolition bow arrows/bolts (+20 Explosive Dmg, 25% Armor Pen).',
    isAvailable: (s) =>
      hasOwnedBow(s) && !(s.craftedArrowTypes ?? []).includes('exploding'),
    apply: (s) => {
      s.craftedArrowTypes = [...(s.craftedArrowTypes ?? []), 'exploding'];
      s.inventory.push('Exploding Warhead Arrows');
      return 'Armed Exploding Warhead Arrows (+20 Explosive Dmg)—ready in combat!';
    },
  },
  {
    id: 'craft_arrows_stun',
    name: 'Craft Arc-Stun Arrows',
    resourceCost: 50,
    minInt: 30,
    minEngineering: 20,
    description: 'High-voltage taser arrows/bolts that stun enemies from range.',
    isAvailable: (s) => hasOwnedBow(s) && !(s.craftedArrowTypes ?? []).includes('stun'),
    apply: (s) => {
      s.craftedArrowTypes = [...(s.craftedArrowTypes ?? []), 'stun'];
      s.inventory.push('Arc-Stun Arrows');
      return 'Built Arc-Stun Arrows (Ranged Stun)—ready in combat!';
    },
  },
];
