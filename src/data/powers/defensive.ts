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
    name: 'Air Cushion Barrier (Armor 5 · -16% Dmg)',
    category: 'defensive',
    cost: 5,
    isDlcVariant: true,
    exclusiveGroup: 'armor_slot',
    summary: 'Pressurized currents soften incoming blows (Reduces incoming damage by 16%).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 5);
      s.powers.armorDescription = 'air cushion barrier';
    },
  },
  {
    id: 'strong_skin_10',
    name: 'Toughened Skin (Armor 10 · -28% Dmg)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    summary: 'Dense dermal tissue blunts knives and light rounds (-28% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'toughened skin';
    },
  },
  {
    id: 'strong_skin_20',
    name: 'Reinforced Skin (Armor 20 · -43% Dmg)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    summary: 'Bullets flatten against your dense hide (-43% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'extremely strong skin';
    },
  },
  {
    id: 'scales_30',
    name: 'Armored Scales (Armor 30 · -54% Dmg)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    summary: 'Interlocking bio-scales deflect heavy fire and blades (-54% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'armored scales';
    },
  },
  {
    id: 'ice_armor_10',
    name: 'Frost Coat (Armor 10 · -28% Dmg)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    summary: 'Thin frozen plating forms over your body on command (-28% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'thin ice armor';
    },
  },
  {
    id: 'ice_armor_20',
    name: 'Glacial Plate (Armor 20 · -43% Dmg)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    summary: 'Thick frozen armor absorbs severe kinetic impacts (-43% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'thick ice armor';
    },
  },
  {
    id: 'ice_armor_30',
    name: 'Crystalline Ice Armor (Armor 30 · -54% Dmg)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    summary: 'Diamond-hard frost shell shrugs off heavy weaponry (-54% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'crystalline ice armor';
    },
  },
  {
    id: 'metallic_skin_30',
    name: 'Metallic Skin (Armor 30 · -54% Dmg)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    summary: 'Shift your flesh into living alloy on demand (-54% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'metallic skin';
    },
  },
  {
    id: 'armored_skin_40',
    name: 'Juggernaut Carapace (Armor 40 · -61% Dmg)',
    category: 'defensive',
    cost: 100,
    exclusiveGroup: 'armor_slot',
    nonInventorOnly: true,
    summary: 'Impervious mineral-dense armor plating capable of deflecting heavy ordnance (-61% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 40);
      s.powers.armorDescription = 'armored carapace';
    },
  },
  {
    id: 'force_field_10',
    name: 'Weak Force Field (Armor 10 · -28% Dmg)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    nonInventorOnly: true,
    summary: 'Project a shimmering kinetic shield around yourself (-28% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'kinetic force field';
    },
  },
  {
    id: 'force_field_20',
    name: 'Force Field (Armor 20 · -43% Dmg)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    nonInventorOnly: true,
    summary: 'Deflect sustained gunfire and energy bolts with a focused barrier (-43% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'force field';
    },
  },
  {
    id: 'force_field_30',
    name: 'Aegis Force Field (Armor 30 · -54% Dmg)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    nonInventorOnly: true,
    summary: 'A near-impenetrable energy barrier protects you in battle (-54% incoming damage).',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'strong force field';
    },
  },
  {
    id: 'inventor_suit_10',
    name: 'Tactical Exo-Weave (Armor 10 · -28% Dmg)',
    category: 'defensive',
    cost: 10,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    minIntelligence: 20,
    summary: 'Custom ballistic exo-suit rated against small-caliber rounds (-28% incoming damage).',
    mechanicNote: 'Requires INT 20+. Enables Inventor Armor Targeting & Resistances.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 10);
      s.powers.armorDescription = 'tactical exo-weave armor';
      s.powers.hasArmorSuit = true;
    },
  },
  {
    id: 'inventor_suit_20',
    name: 'Powered Exo-Armor Mk.II (Armor 20 · -43% Dmg)',
    category: 'defensive',
    cost: 30,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    minIntelligence: 40,
    summary: 'Reinforced alloy battle suit rated against rifle fire (-43% incoming damage).',
    mechanicNote: 'Requires INT 40+. Enables Inventor Armor Targeting & Resistances.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'powered exo-armor Mk.II';
      s.powers.hasArmorSuit = true;
    },
  },
  {
    id: 'inventor_suit_30',
    name: 'Heavy Bastion Suit Mk.III (Armor 30 · -54% Dmg)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    minIntelligence: 50,
    summary: 'Composite titanium-graphene suit rated against machine-gun fire (-54% incoming damage).',
    mechanicNote: 'Requires INT 50+.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'heavy Bastion exo-armor';
      s.powers.hasArmorSuit = true;
    },
  },
  {
    id: 'inventor_suit_40',
    name: 'Apex Siege Armor Mk.IV (Armor 40 · -61% Dmg)',
    category: 'defensive',
    cost: 100,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    minIntelligence: 60,
    summary: 'Experimental alloy battle armor rated against heavy artillery (-61% incoming damage).',
    mechanicNote: 'Requires INT 60+.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 40);
      s.powers.armorDescription = 'Apex Siege power armor';
      s.powers.hasArmorSuit = true;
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
