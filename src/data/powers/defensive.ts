import type { PowerDefinition } from '../../types/powers';

function addImmunity(immunities: string[], kind: string): void {
  if (!immunities.includes(kind)) {
    immunities.push(kind);
  }
}

export const DEFENSIVE_POWERS: PowerDefinition[] = [
  {
    id: 'water_immunity',
    name: 'Aquatic Adaptation & No-Slip',
    category: 'defensive',
    cost: 10,
    summary: 'Breathe underwater indefinitely and remain immune to water hazards and slipping.',
    apply: (s) => {
      addImmunity(s.powers.immunities, 'water');
    },
  },
  {
    id: 'air_cushion',
    name: 'Air Cushion Barrier (Armor 5)',
    category: 'defensive',
    cost: 5,
    isDlcVariant: true,
    exclusiveGroup: 'armor_slot',
    summary: 'Pressurized currents soften incoming blows.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 5);
      s.powers.armorDescription = 'air cushion barrier';
    },
  },
  {
    id: 'strong_skin_10',
    name: 'Toughened Skin (Armor 10)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    summary: 'Dense dermal tissue blunts knives and light rounds.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'toughened skin';
    },
  },
  {
    id: 'strong_skin_20',
    name: 'Reinforced Skin (Armor 20)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    summary: 'Bullets flatten against your dense hide.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'extremely strong skin';
    },
  },
  {
    id: 'scales_30',
    name: 'Armored Scales (Armor 30)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    summary: 'Interlocking bio-scales deflect heavy fire and blades.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'armored scales';
    },
  },
  {
    id: 'ice_armor_10',
    name: 'Frost Coat (Armor 10)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    summary: 'Thin frozen plating forms over your body on command.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'thin ice armor';
    },
  },
  {
    id: 'ice_armor_20',
    name: 'Glacial Plate (Armor 20)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    summary: 'Thick frozen armor absorbs severe kinetic impacts.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'thick ice armor';
    },
  },
  {
    id: 'ice_armor_30',
    name: 'Crystalline Ice Armor (Armor 30)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    summary: 'Diamond-hard frost shell shrugs off heavy weaponry.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'crystalline ice armor';
    },
  },
  {
    id: 'metallic_skin_30',
    name: 'Metallic Skin (Armor 30)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    summary: 'Shift your flesh into living alloy on demand.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'metallic skin';
    },
  },
  {
    id: 'armored_skin_40',
    name: 'Juggernaut Carapace (Armor 40)',
    category: 'defensive',
    cost: 100,
    exclusiveGroup: 'armor_slot',
    nonInventorOnly: true,
    summary: 'Impervious mineral-dense armor plating capable of deflecting heavy ordnance.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 40);
      s.powers.armorDescription = 'armored carapace';
    },
  },
  {
    id: 'force_field_10',
    name: 'Weak Force Field (Armor 10)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    nonInventorOnly: true,
    summary: 'Project a shimmering kinetic shield around yourself.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'kinetic force field';
    },
  },
  {
    id: 'force_field_20',
    name: 'Force Field (Armor 20)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    nonInventorOnly: true,
    summary: 'Deflect sustained gunfire and energy bolts with a focused barrier.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'force field';
    },
  },
  {
    id: 'force_field_30',
    name: 'Aegis Force Field (Armor 30)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    nonInventorOnly: true,
    summary: 'A near-impenetrable energy barrier protects you in battle.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'strong force field';
    },
  },
  {
    id: 'inventor_suit_10',
    name: 'Tactical Exo-Weave (Armor 10)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'powered_suit',
    minIntelligence: 20,
    summary: 'Custom ballistic exo-suit rated against small-caliber rounds.',
    mechanicNote: 'Requires INT 20+. Enables Inventor Armor Targeting & Resistances.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'tactical exo-weave armor';
      s.powers.hasArmorSuit = true;
    },
  },
  {
    id: 'inventor_suit_20',
    name: 'Powered Exo-Armor Mk.II (Armor 20)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'powered_suit',
    minIntelligence: 40,
    summary: 'Reinforced alloy battle suit rated against rifle fire.',
    mechanicNote: 'Requires INT 40+. Enables Inventor Armor Targeting & Resistances.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'powered exo-armor Mk.II';
      s.powers.hasArmorSuit = true;
    },
  },
  {
    id: 'inventor_suit_30',
    name: 'Heavy Bastion Suit Mk.III (Armor 30)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'powered_suit',
    minIntelligence: 50,
    summary: 'Composite titanium-graphene suit rated against machine-gun fire.',
    mechanicNote: 'Requires INT 50+.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'heavy Bastion exo-armor';
      s.powers.hasArmorSuit = true;
    },
  },
  {
    id: 'inventor_suit_40',
    name: 'Apex Siege Armor Mk.IV (Armor 40)',
    category: 'defensive',
    cost: 100,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'powered_suit',
    minIntelligence: 60,
    summary: 'Experimental alloy battle armor rated against heavy artillery.',
    mechanicNote: 'Requires INT 60+.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 40);
      s.powers.armorDescription = 'Apex Siege power armor';
      s.powers.hasArmorSuit = true;
    },
  },
  {
    id: 'reinforced_costume_5',
    name: 'Slash-Weave Costume Lining (Armor 5)',
    category: 'defensive',
    cost: 5,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'costume_gadgets',
    minIntelligence: 10,
    summary: 'Micro-filament lining woven directly into your street costume to turn blades.',
    mechanicNote: 'Requires INT 10+ · Costume-Integrated Gadgets mode.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 5);
      s.powers.armorDescription = 'slash-weave reinforced costume';
    },
  },
  {
    id: 'reinforced_costume_10',
    name: 'Kevlar-Weave Costume (Armor 10)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'costume_gadgets',
    minIntelligence: 20,
    summary: 'Concealed ballistic fibers stitched throughout your costume to stop small-caliber rounds.',
    mechanicNote: 'Requires INT 20+ · Costume-Integrated Gadgets mode.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'Kevlar-weave costume';
    },
  },
  {
    id: 'reinforced_costume_20',
    name: 'Ballistic Nanoweave Costume (Armor 20)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'costume_gadgets',
    minIntelligence: 40,
    summary: 'Shear-thickening polymer costume armor that stiffens instantly under rifle impact.',
    mechanicNote: 'Requires INT 40+ · Costume-Integrated Gadgets mode.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'ballistic nanoweave costume';
    },
  },
  {
    id: 'gadget_force_field_10',
    name: 'Micro Force-Field Emitter (Armor 10)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'costume_gadgets',
    minIntelligence: 40,
    summary: 'Belt-mounted kinetic emitter projecting a compact defensive shimmer.',
    mechanicNote: 'Requires INT 40+ · Costume-Integrated Gadgets mode.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'micro force-field emitter';
    },
  },
  {
    id: 'gadget_force_field_20',
    name: 'Tactical Force-Field Belt (Armor 20)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'costume_gadgets',
    minIntelligence: 50,
    summary: 'High-draw magnetic field belt that deflects sustained gunfire and energy bolts.',
    mechanicNote: 'Requires INT 50+ · Costume-Integrated Gadgets mode.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'tactical force-field belt';
    },
  },
  {
    id: 'gadget_force_field_30',
    name: 'Aegis Field Projector (Armor 30)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    inventorModeRequired: 'costume_gadgets',
    minIntelligence: 70,
    summary: 'Miniaturized military-grade barrier harness capable of absorbing heavy ordnance.',
    mechanicNote: 'Requires INT 70+ · Costume-Integrated Gadgets mode.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'Aegis field projector';
    },
  },
  {
    id: 'regen_slow',
    name: 'Slow Regeneration',
    category: 'defensive',
    cost: 20,
    exclusiveGroup: 'regen_slot',
    summary: 'Recover 25% of your max HP automatically between hub activities.',
    apply: (s) => {
      s.powers.regenTier = 1;
    },
  },
  {
    id: 'regen_daily',
    name: 'Daily Regeneration',
    category: 'defensive',
    cost: 50,
    exclusiveGroup: 'regen_slot',
    summary: 'Recover 60% HP between activities and heal 5% max HP per combat round.',
    apply: (s) => {
      s.powers.regenTier = 2;
    },
  },
  {
    id: 'regen_fast',
    name: 'Rapid Regeneration',
    category: 'defensive',
    cost: 100,
    exclusiveGroup: 'regen_slot',
    summary: 'Heal 10% max HP every combat round and recover fully after downtime.',
    apply: (s) => {
      s.powers.regenTier = 3;
    },
  },
  {
    id: 'regen_extreme',
    name: 'Hyper-Regeneration',
    category: 'defensive',
    cost: 150,
    exclusiveGroup: 'regen_slot',
    summary: 'Wounds seal before your foes’ eyes: heal 20% max HP every single combat round.',
    apply: (s) => {
      s.powers.regenTier = 4;
    },
  },
  {
    id: 'resist_fire',
    name: 'Fire Immunity',
    category: 'defensive',
    cost: 20,
    summary: 'Completely immune to fire, thermal blasts, and flames.',
    apply: (s) => addImmunity(s.powers.immunities, 'fire'),
  },
  {
    id: 'resist_electricity',
    name: 'Electricity Immunity',
    category: 'defensive',
    cost: 20,
    summary: 'Shrug off high-voltage arcs, tasers, and lightning attacks.',
    apply: (s) => addImmunity(s.powers.immunities, 'electricity'),
  },
  {
    id: 'resist_acid',
    name: 'Acid Immunity',
    category: 'defensive',
    cost: 20,
    summary: 'Corrosive chemicals and toxins slide harmlessly off your body.',
    apply: (s) => addImmunity(s.powers.immunities, 'acid'),
  },
  {
    id: 'resist_ultrasound',
    name: 'Sonic / Ultrasound Immunity',
    category: 'defensive',
    cost: 20,
    summary: 'Immune to concussive sonic weapons and acoustic disruptors.',
    apply: (s) => addImmunity(s.powers.immunities, 'ultrasound'),
  },
];
