import type { PowerDefinition } from '../types/powers';
import { addAttribute, addSkill } from '../engine/stats';

function addImmunity(immunities: string[], kind: string): void {
  if (!immunities.includes(kind)) {
    immunities.push(kind);
  }
}

export const POWER_CATALOG: PowerDefinition[] = [
  // =========================================================================
  // MOVEMENT POWERS
  // =========================================================================
  {
    id: 'swim',
    name: 'Aquatic Propulsion',
    category: 'movement',
    cost: 30,
    isDlcVariant: true,
    nonInventorOnly: true,
    summary: 'Swim at astonishing speeds through harbor waters and subterranean channels.',
    apply: (s) => {
      s.powers.hasSwim = true;
    },
  },
  {
    id: 'wall_crawl',
    name: 'Wall-Crawling',
    category: 'movement',
    cost: 20,
    nonInventorOnly: true,
    summary: 'Scale sheer skyscrapers and leap between rooftops with effortless grip.',
    apply: (s) => {
      s.powers.hasWallClimb = true;
      if (!s.powers.hasFlight && !s.powers.hasTeleport && !s.powers.hasWebSling) {
        s.powers.propulsionVerb = 'scale the nearest tower and bound across rooftops';
      }
    },
  },
  {
    id: 'inventor_wall_crawl',
    name: 'Mag-Grip Climbing System',
    category: 'movement',
    cost: 20,
    inventorOnly: true,
    minIntelligence: 20,
    summary: 'Electromagnetic pads built into your gloves and boots let you climb vertical surfaces.',
    mechanicNote: 'Requires INT 20+.',
    apply: (s) => {
      s.powers.hasWallClimb = true;
      if (!s.powers.hasFlight) {
        s.powers.propulsionVerb = 'engage your mag-grips and scale the facade';
      }
    },
  },
  {
    id: 'flight',
    name: 'Flight',
    category: 'movement',
    cost: 40,
    exclusiveGroup: 'flight_slot',
    nonInventorOnly: true,
    summary: 'Soar freely above Neo-Metropolis skyline at high speed.',
    apply: (s) => {
      s.powers.hasFlight = true;
      s.powers.propulsionVerb = 'launch into the sky and fly';
    },
  },
  {
    id: 'wings',
    name: 'Wings',
    category: 'movement',
    cost: 40,
    exclusiveGroup: 'flight_slot',
    nonInventorOnly: true,
    summary: 'Powerful wings sprout from your back, letting you glide and fly across the city.',
    apply: (s) => {
      s.powers.hasFlight = true;
      s.powers.propulsionVerb = 'spread your wings and soar';
    },
  },
  {
    id: 'inventor_flight',
    name: 'Thruster Flight System',
    category: 'movement',
    cost: 40,
    exclusiveGroup: 'flight_slot',
    inventorOnly: true,
    minIntelligence: 40,
    summary: 'Compact micro-turbine thrusters allow sustained urban flight.',
    mechanicNote: 'Requires INT 40+.',
    apply: (s) => {
      s.powers.hasFlight = true;
      s.powers.propulsionVerb = 'ignite your thrusters and streak through the air';
    },
  },
  {
    id: 'web_sling',
    name: 'Web-Slinging',
    category: 'movement',
    cost: 40,
    nonInventorOnly: true,
    summary: 'Project high-tensile bio-silk lines to swing rapidly through urban canyons.',
    apply: (s) => {
      s.powers.hasWebSling = true;
      if (!s.powers.hasFlight && !s.powers.hasTeleport) {
        s.powers.propulsionVerb = 'fire twin silk lines and swing between towers';
      }
    },
  },
  {
    id: 'teleportation',
    name: 'Teleportation',
    category: 'movement',
    cost: 50,
    nonInventorOnly: true,
    summary: 'Blink instantaneously to any spot you can see or clearly remember.',
    mechanicNote: 'Cramped environments limit combat teleporting, but it excels in infiltration.',
    apply: (s) => {
      s.powers.hasTeleport = true;
      s.powers.propulsionVerb = 'fold space and blink across the district';
    },
  },
  {
    id: 'super_jump',
    name: 'Acrobatic Super-Leaps (AGI +60)',
    category: 'movement',
    cost: 180,
    exclusiveGroup: 'agi_boost',
    nonInventorOnly: true,
    summary: 'Perform impossible leaps across blocks and evade fire with dazzling acrobatics.',
    apply: (s) => {
      addAttribute(s, 'agility', 60);
      if (!s.powers.hasFlight && !s.powers.hasTeleport) {
        s.powers.propulsionVerb = 'vault across rooftops in massive bounds';
      }
    },
  },
  {
    id: 'speed_x2',
    name: 'Super Speed x2',
    category: 'movement',
    cost: 60,
    exclusiveGroup: 'speed_slot',
    nonInventorOnly: true,
    summary: 'Move at twice peak human velocity and unleash rapid multi-strike flurries.',
    mechanicNote: 'Unlocks Speed Flurry combat attack (x2 multiplier).',
    apply: (s) => {
      s.powers.speedMultiplier = 2;
      if (s.powers.propulsionVerb === 'sprint') {
        s.powers.propulsionVerb = 'blur down the avenue at superhuman speed';
      }
    },
  },
  {
    id: 'speed_x4',
    name: 'Super Speed x4',
    category: 'movement',
    cost: 120,
    exclusiveGroup: 'speed_slot',
    nonInventorOnly: true,
    summary: 'Outrun pursuit vehicles and overwhelm opponents with fourfold strike speed.',
    mechanicNote: 'Unlocks Speed Flurry combat attack (x4 multiplier).',
    apply: (s) => {
      s.powers.speedMultiplier = 4;
      if (s.powers.propulsionVerb === 'sprint') {
        s.powers.propulsionVerb = 'tear through traffic as a living streak';
      }
    },
  },
  {
    id: 'speed_x8',
    name: 'Super Speed x8',
    category: 'movement',
    cost: 240,
    exclusiveGroup: 'speed_slot',
    nonInventorOnly: true,
    summary: 'Move faster than the eye can track—nearly unstoppable in open terrain.',
    mechanicNote: 'Unlocks Speed Flurry combat attack (x8 multiplier).',
    apply: (s) => {
      s.powers.speedMultiplier = 8;
      if (s.powers.propulsionVerb === 'sprint') {
        s.powers.propulsionVerb = 'shatter the wind in a supersonic blur';
      }
    },
  },

  // =========================================================================
  // ATTRIBUTE-ENHANCING POWERS
  // =========================================================================
  {
    id: 'str_10',
    name: 'Enhanced Strength I (STR +10)',
    category: 'attributes',
    cost: 10,
    exclusiveGroup: 'str_boost',
    summary: 'Stronger than an average human; bend iron bars with effort.',
    apply: (s) => addAttribute(s, 'strength', 10),
  },
  {
    id: 'str_20',
    name: 'Enhanced Strength II (STR +20)',
    category: 'attributes',
    cost: 30,
    exclusiveGroup: 'str_boost',
    summary: 'Olympic-grade power capable of tossing armored doors off their hinges.',
    apply: (s) => addAttribute(s, 'strength', 20),
  },
  {
    id: 'str_30',
    name: 'Superhuman Strength (STR +30)',
    category: 'attributes',
    cost: 60,
    exclusiveGroup: 'str_boost',
    summary: 'Lift multi-ton vehicles and deliver bone-shattering blows.',
    apply: (s) => addAttribute(s, 'strength', 30),
  },
  {
    id: 'str_40',
    name: 'Monstrous Strength (STR +40)',
    category: 'attributes',
    cost: 120,
    exclusiveGroup: 'str_boost',
    summary: 'Crush reinforced steel and stagger power-armored juggernauts.',
    apply: (s) => addAttribute(s, 'strength', 40),
  },
  {
    id: 'str_60',
    name: 'Titanic Strength (STR +60)',
    category: 'attributes',
    cost: 180,
    exclusiveGroup: 'str_boost',
    summary: 'Legendary strength rivaling the mightiest apex metahumans alive.',
    apply: (s) => addAttribute(s, 'strength', 60),
  },
  {
    id: 'agi_10',
    name: 'Enhanced Agility I (AGI +10)',
    category: 'attributes',
    cost: 10,
    exclusiveGroup: 'agi_boost',
    summary: 'Quicker balance and reflexes than ordinary people.',
    apply: (s) => addAttribute(s, 'agility', 10),
  },
  {
    id: 'agi_20',
    name: 'Enhanced Agility II (AGI +20)',
    category: 'attributes',
    cost: 30,
    exclusiveGroup: 'agi_boost',
    summary: 'Olympic gymnast coordination; difficult to pin down in battle.',
    apply: (s) => addAttribute(s, 'agility', 20),
  },
  {
    id: 'agi_30',
    name: 'Superhuman Agility (AGI +30)',
    category: 'attributes',
    cost: 60,
    exclusiveGroup: 'agi_boost',
    summary: 'Weave through gunfire with fluid, superhuman precision.',
    apply: (s) => addAttribute(s, 'agility', 30),
  },
  {
    id: 'agi_40',
    name: 'Incredible Agility (AGI +40)',
    category: 'attributes',
    cost: 120,
    exclusiveGroup: 'agi_boost',
    summary: 'Evade automatic fire and counterattack from impossible angles.',
    apply: (s) => addAttribute(s, 'agility', 40),
  },
  {
    id: 'agi_60',
    name: 'Unearthly Agility (AGI +60)',
    category: 'attributes',
    cost: 180,
    exclusiveGroup: 'agi_boost',
    summary: 'Dodge laser and plasma fire unless targeted by elite marksmen.',
    apply: (s) => addAttribute(s, 'agility', 60),
  },
  {
    id: 'end_10',
    name: 'Enhanced Endurance I (END +10, +40 HP)',
    category: 'attributes',
    cost: 10,
    exclusiveGroup: 'end_boost',
    summary: 'Greater stamina and resilience to physical punishment.',
    apply: (s) => addAttribute(s, 'endurance', 10),
  },
  {
    id: 'end_20',
    name: 'Enhanced Endurance II (END +20, +80 HP)',
    category: 'attributes',
    cost: 30,
    exclusiveGroup: 'end_boost',
    summary: 'Shrug off heavy blunt trauma and keep fighting through exhaustion.',
    apply: (s) => addAttribute(s, 'endurance', 20),
  },
  {
    id: 'end_30',
    name: 'Superhuman Endurance (END +30, +120 HP)',
    category: 'attributes',
    cost: 60,
    exclusiveGroup: 'end_boost',
    summary: 'Survive ballistic impacts and high-voltage shocks.',
    apply: (s) => addAttribute(s, 'endurance', 30),
  },
  {
    id: 'end_40',
    name: 'Monstrous Endurance (END +40, +160 HP)',
    category: 'attributes',
    cost: 120,
    exclusiveGroup: 'end_boost',
    summary: 'Walk through sustained gunfire that would drop a squad.',
    apply: (s) => addAttribute(s, 'endurance', 40),
  },
  {
    id: 'end_60',
    name: 'Unearthly Endurance (END +60, +240 HP)',
    category: 'attributes',
    cost: 180,
    exclusiveGroup: 'end_boost',
    summary: 'A living fortress capable of enduring heavy ordnance.',
    apply: (s) => addAttribute(s, 'endurance', 60),
  },
  {
    id: 'int_10',
    name: 'Enhanced Intellect I (INT +10)',
    category: 'attributes',
    cost: 10,
    exclusiveGroup: 'int_boost',
    summary: 'Sharp analytical mind; rapidly dissect modern technology.',
    apply: (s) => addAttribute(s, 'intelligence', 10),
  },
  {
    id: 'int_20',
    name: 'Enhanced Intellect II (INT +20)',
    category: 'attributes',
    cost: 30,
    exclusiveGroup: 'int_boost',
    summary: 'Peak human brilliance; unlocks Workshop crafting & Tier-1 Inventor gear.',
    apply: (s) => addAttribute(s, 'intelligence', 20),
  },
  {
    id: 'int_30',
    name: 'Genius Intellect (INT +30)',
    category: 'attributes',
    cost: 60,
    exclusiveGroup: 'int_boost',
    summary: 'Design advanced prototypes and bypass military encryption.',
    apply: (s) => addAttribute(s, 'intelligence', 30),
  },
  {
    id: 'int_40',
    name: 'Superhuman Intellect (INT +40)',
    category: 'attributes',
    cost: 120,
    exclusiveGroup: 'int_boost',
    summary: 'Comprehend Resonance quantum tech and craft top-tier systems.',
    apply: (s) => addAttribute(s, 'intelligence', 40),
  },
  {
    id: 'int_60',
    name: 'Transcendent Intellect (INT +60)',
    category: 'attributes',
    cost: 180,
    exclusiveGroup: 'int_boost',
    summary: 'A mind operating leagues beyond ordinary human science.',
    apply: (s) => addAttribute(s, 'intelligence', 60),
  },
  {
    id: 'psy_10',
    name: 'Enhanced Psyche I (PSY +10)',
    category: 'attributes',
    cost: 10,
    exclusiveGroup: 'psy_boost',
    summary: 'Steadfast willpower able to deflect minor psychic probes.',
    apply: (s) => addAttribute(s, 'psyche', 10),
  },
  {
    id: 'psy_20',
    name: 'Enhanced Psyche II (PSY +20)',
    category: 'attributes',
    cost: 30,
    exclusiveGroup: 'psy_boost',
    summary: 'Iron resolve; strengthens telekinetic and mental attacks.',
    apply: (s) => addAttribute(s, 'psyche', 20),
  },
  {
    id: 'psy_30',
    name: 'Superhuman Psyche (PSY +30)',
    category: 'attributes',
    cost: 60,
    exclusiveGroup: 'psy_boost',
    summary: 'Remarkable mental fortitude; very hard to control or intimidate.',
    apply: (s) => addAttribute(s, 'psyche', 30),
  },
  {
    id: 'psy_40',
    name: 'Indomitable Psyche (PSY +40)',
    category: 'attributes',
    cost: 120,
    exclusiveGroup: 'psy_boost',
    summary: 'Shrug off elite telepaths and project overwhelming psychic force.',
    apply: (s) => addAttribute(s, 'psyche', 40),
  },
  {
    id: 'psy_60',
    name: 'Unearthly Psyche (PSY +60)',
    category: 'attributes',
    cost: 180,
    exclusiveGroup: 'psy_boost',
    summary: 'Virtually invulnerable to mental intrusion.',
    apply: (s) => addAttribute(s, 'psyche', 60),
  },

  // =========================================================================
  // DEFENSIVE POWERS
  // =========================================================================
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
    summary: 'Pressurized currents soften incoming blows (Reduces incoming damage by 5).',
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
    summary: 'Dense dermal tissue blunts knives and light rounds (Dmg -10).',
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
    summary: 'Bullets flatten against your dense hide (Dmg -20).',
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
    summary: 'Interlocking bio-scales deflect heavy fire and blades (Dmg -30).',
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
    summary: 'Thin frozen plating forms over your body on command (Dmg -10).',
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
    summary: 'Thick frozen armor absorbs severe kinetic impacts (Dmg -20).',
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
    summary: 'Diamond-hard frost shell shrugs off heavy weaponry (Dmg -30).',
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
    summary: 'Shift your flesh into living alloy on demand (Dmg -30).',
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
    summary: 'Impervious mineral-dense armor plating capable of deflecting heavy ordnance (Dmg -40).',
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
    summary: 'Project a shimmering kinetic shield around yourself (Dmg -10).',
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
    summary: 'Deflect sustained gunfire and energy bolts with a focused barrier (Dmg -20).',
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
    summary: 'A near-impenetrable energy barrier protects you in battle (Dmg -30).',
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
    minIntelligence: 20,
    summary: 'Custom ballistic exo-suit rated against small-caliber rounds (Dmg -10).',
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
    minIntelligence: 40,
    summary: 'Reinforced alloy battle suit rated against rifle fire (Dmg -20).',
    mechanicNote: 'Requires INT 40+. Enables Inventor Armor Targeting & Resistances.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 20);
      s.powers.armorDescription = 'powered exo-armor Mk.II';
      s.powers.hasArmorSuit = true;
    },
  },
  {
    id: 'inventor_suit_30',
    name: 'Heavy Vanguard Suit Mk.III (Armor 30)',
    category: 'defensive',
    cost: 60,
    exclusiveGroup: 'armor_slot',
    inventorOnly: true,
    minIntelligence: 50,
    summary: 'Composite titanium-graphene suit rated against machine-gun fire (Dmg -30).',
    mechanicNote: 'Requires INT 50+.',
    apply: (s) => {
      s.powers.armorStrength = Math.max(s.powers.armorStrength, 30);
      s.powers.armorDescription = 'heavy Vanguard exo-armor';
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
    minIntelligence: 60,
    summary: 'Experimental Resonance-shielded battle armor rated against heavy artillery (Dmg -40).',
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

  // =========================================================================
  // OFFENSIVE POWERS
  // =========================================================================
  // --- Elemental / Natural Melee Weapons ---
  {
    id: 'claws',
    name: 'Razor Claws (Dmg: STR + 20)',
    category: 'offensive',
    cost: 30,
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
    summary: 'Infuse any equipped melee weapon with raw Resonance energy (+20 damage).',
    apply: (s) => {
      s.powers.channelMelee = true;
    },
  },
  {
    id: 'channel_ranged',
    name: 'Energy-Channeled Projectiles (+20 Ranged Dmg)',
    category: 'offensive',
    cost: 30,
    summary: 'Charge bullets or thrown projectiles with superhuman force (+20 damage).',
    apply: (s) => {
      s.powers.channelRanged = true;
    },
  },
  {
    id: 'inventor_saber',
    name: 'High-Frequency Saber (Melee +20)',
    category: 'offensive',
    cost: 20,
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
    inventorOnly: true,
    minIntelligence: 40,
    summary: 'Plasma-edge sword capable of slicing armored vehicles.',
    apply: (s) => {
      s.meleeWeapon = { id: 'energy_sword', name: 'pure energy sword', damageBonus: 40, kind: 'melee' };
    },
  },
  // --- Energy / Elemental Rays ---
  {
    id: 'air_bullets',
    name: 'Condensed Air Bullets (Dmg: 20)',
    category: 'offensive',
    cost: 20,
    exclusiveGroup: 'ray_slot',
    summary: 'Fire high-velocity slugs of compressed air at distant targets.',
    apply: (s) => {
      s.powers.rayName = 'condensed air bullets';
      s.powers.rayType = 'air';
      s.powers.rayDamage = 20;
    },
  },
  {
    id: 'water_blast',
    name: 'Hydro Blast (Dmg: 30)',
    category: 'offensive',
    cost: 30,
    exclusiveGroup: 'ray_slot',
    summary: 'Unleash a pressurized torrent of water that slams enemies off their feet.',
    apply: (s) => {
      s.powers.rayName = 'hydro blast';
      s.powers.rayType = 'water';
      s.powers.rayDamage = 30;
    },
  },
  {
    id: 'fire_bolt',
    name: 'Fire Bolt (Dmg: 30)',
    category: 'offensive',
    cost: 30,
    exclusiveGroup: 'ray_slot',
    summary: 'Hurl focused lances of searing flame.',
    apply: (s) => {
      s.powers.rayName = 'fire bolt';
      s.powers.rayType = 'fire';
      s.powers.rayDamage = 30;
    },
  },
  {
    id: 'telekinetic_blast',
    name: 'Telekinetic Blast (Dmg: 25)',
    category: 'offensive',
    cost: 30,
    exclusiveGroup: 'ray_slot',
    summary: 'Strike opponents with invisible bursts of psychic force.',
    apply: (s) => {
      s.powers.hasTelekinesis = true;
      s.powers.rayName = 'telekinetic blast';
      s.powers.rayType = 'mental';
      s.powers.rayDamage = 25;
    },
  },
  {
    id: 'telekinesis_master',
    name: 'Master Telekinesis (Dmg: 40 & Slow)',
    category: 'offensive',
    cost: 80,
    exclusiveGroup: 'ray_slot',
    summary: 'Hurl heavy debris, crush enemies with telekinetic waves, and pin them in place.',
    apply: (s) => {
      s.powers.hasTelekinesis = true;
      s.powers.rayName = 'telekinetic shockwave';
      s.powers.rayType = 'mental';
      s.powers.rayDamage = 40;
      if (!s.powers.slowName) {
        s.powers.slowName = 'telekinetic hold';
      }
    },
  },
  {
    id: 'ice_blast',
    name: 'Cryo Blast (Dmg: 40)',
    category: 'offensive',
    cost: 60,
    exclusiveGroup: 'ray_slot',
    summary: 'Project razor-sharp shards of subzero ice.',
    apply: (s) => {
      s.powers.rayName = 'ice blast';
      s.powers.rayType = 'ice';
      s.powers.rayDamage = 40;
    },
  },
  {
    id: 'pyrokinesis',
    name: 'Pyrokinesis (Dmg: 50)',
    category: 'offensive',
    cost: 75,
    exclusiveGroup: 'ray_slot',
    summary: 'Ignite targets and shape roaring walls of flame at will.',
    apply: (s) => {
      s.powers.rayName = 'pyrokinetic surge';
      s.powers.rayType = 'fire';
      s.powers.rayDamage = 50;
    },
  },
  {
    id: 'darkness_bolt',
    name: 'Umbral Energy Bolt (Dmg: 50)',
    category: 'offensive',
    cost: 75,
    exclusiveGroup: 'ray_slot',
    summary: 'Fire bolts of freezing, light-devouring dark energy.',
    apply: (s) => {
      s.powers.rayName = 'dark energy bolt';
      s.powers.rayType = 'darkness';
      s.powers.rayDamage = 50;
    },
  },
  {
    id: 'light_bolt',
    name: 'Pure Light Bolt (Dmg: 50)',
    category: 'offensive',
    cost: 75,
    exclusiveGroup: 'ray_slot',
    summary: 'Loose laser-bright beams of concentrated photonic energy.',
    apply: (s) => {
      s.powers.rayName = 'pure light bolt';
      s.powers.rayType = 'light';
      s.powers.rayDamage = 50;
    },
  },
  {
    id: 'fire_blast',
    name: 'Inferno Blast (Dmg: 60)',
    category: 'offensive',
    cost: 120,
    exclusiveGroup: 'ray_slot',
    summary: 'Unleash a devastating column of white-hot fire.',
    apply: (s) => {
      s.powers.rayName = 'inferno blast';
      s.powers.rayType = 'fire';
      s.powers.rayDamage = 60;
    },
  },
  {
    id: 'acid_bolt',
    name: 'Corrosive Acid Bolt (Dmg: 60)',
    category: 'offensive',
    cost: 120,
    exclusiveGroup: 'ray_slot',
    summary: 'Hurl pressurized streams of armor-melting acid.',
    apply: (s) => {
      s.powers.rayName = 'acid bolt';
      s.powers.rayType = 'acid';
      s.powers.rayDamage = 60;
    },
  },
  {
    id: 'lightning_bolt',
    name: 'Lightning Bolt (Dmg: 60)',
    category: 'offensive',
    cost: 120,
    exclusiveGroup: 'ray_slot',
    summary: 'Arc blinding bolts of high-voltage lightning from your hands.',
    apply: (s) => {
      s.powers.rayName = 'lightning bolt';
      s.powers.rayType = 'electricity';
      s.powers.rayDamage = 60;
    },
  },
  {
    id: 'hellfire',
    name: 'Hellfire Surge (Dmg: 60)',
    category: 'offensive',
    cost: 120,
    exclusiveGroup: 'ray_slot',
    summary: 'Summon unnatural crimson flames that scorch even armored foes.',
    apply: (s) => {
      s.powers.rayName = 'hellfire';
      s.powers.rayType = 'fire';
      s.powers.rayDamage = 60;
    },
  },
  {
    id: 'plasma_cannon',
    name: 'Solar Plasma Stream (Dmg: 80)',
    category: 'offensive',
    cost: 160,
    exclusiveGroup: 'ray_slot',
    summary: 'Channel superheated plasma capable of melting reinforced armor plating.',
    apply: (s) => {
      s.powers.rayName = 'plasma stream';
      s.powers.rayType = 'plasma';
      s.powers.rayDamage = 80;
    },
  },
  // Inventor Arm-Mounted Systems
  {
    id: 'inventor_gauss',
    name: 'Wrist-Mounted Gauss Rifle (Dmg: 30)',
    category: 'offensive',
    cost: 30,
    exclusiveGroup: 'ray_slot',
    inventorOnly: true,
    minIntelligence: 30,
    summary: 'Electromagnetic coilgun integrated into your vambrace.',
    apply: (s) => {
      s.powers.rayName = 'arm-mounted Gauss rifle';
      s.powers.rayType = 'kinetic';
      s.powers.rayDamage = 30;
    },
  },
  {
    id: 'inventor_laser',
    name: 'Heavy Laser Emitter (Dmg: 50)',
    category: 'offensive',
    cost: 75,
    exclusiveGroup: 'ray_slot',
    inventorOnly: true,
    minIntelligence: 50,
    summary: 'High-output coherent beam weapon mounted on your suit.',
    apply: (s) => {
      s.powers.rayName = 'heavy laser rifle';
      s.powers.rayType = 'light';
      s.powers.rayDamage = 50;
    },
  },
  {
    id: 'inventor_plasma',
    name: 'Arm-Mounted Plasma Cannon (Dmg: 80)',
    category: 'offensive',
    cost: 160,
    exclusiveGroup: 'ray_slot',
    inventorOnly: true,
    minIntelligence: 60,
    summary: 'Military-grade miniature plasma accelerator built by your own hands.',
    apply: (s) => {
      s.powers.rayName = 'arm-mounted plasma cannon';
      s.powers.rayType = 'plasma';
      s.powers.rayDamage = 80;
    },
  },
  // --- Super / AoE Rays (DLC) ---
  {
    id: 'meteorite_storm',
    name: 'Micro-Meteorite Storm (Dmg: 60)',
    category: 'offensive',
    cost: 90,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Rip shattered stone into a swirling barrage that hammers armored targets.',
    apply: (s) => {
      s.powers.superRayName = 'micro-meteorite storm';
      s.powers.superRayDamage = 60;
    },
  },
  {
    id: 'ice_cannon',
    name: 'Glacial Cannon (Dmg: 60)',
    category: 'offensive',
    cost: 90,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Condense a massive lance of subzero ice with crushing kinetic force.',
    apply: (s) => {
      s.powers.superRayName = 'ice cannon';
      s.powers.superRayDamage = 60;
    },
  },
  {
    id: 'plasma_outburst',
    name: 'Plasma Outburst (Dmg: 65)',
    category: 'offensive',
    cost: 100,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Gather radiant energy and discharge a sweeping plasma shockwave.',
    apply: (s) => {
      s.powers.superRayName = 'plasma outburst';
      s.powers.superRayDamage = 65;
    },
  },
  {
    id: 'ice_storm',
    name: 'Blizzard Storm (Dmg: 80)',
    category: 'offensive',
    cost: 160,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Summon a howling cyclone of razor ice across the battlefield.',
    apply: (s) => {
      s.powers.superRayName = 'ice storm';
      s.powers.superRayDamage = 80;
    },
  },
  {
    id: 'fire_meteorites',
    name: 'Molten Meteorites (Dmg: 80)',
    category: 'offensive',
    cost: 160,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Rain superheated slag and flaming boulders onto your foes.',
    apply: (s) => {
      s.powers.superRayName = 'fire meteorites';
      s.powers.superRayDamage = 80;
    },
  },
  {
    id: 'lightning_storm',
    name: 'Tempest Lightning Storm (Dmg: 100)',
    category: 'offensive',
    cost: 200,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Call down cascading forks of sky-splitting thunder.',
    apply: (s) => {
      s.powers.superRayName = 'lightning storm';
      s.powers.superRayDamage = 100;
    },
  },
  {
    id: 'hellfire_maelstrom',
    name: 'Hellfire Maelstrom (Dmg: 100)',
    category: 'offensive',
    cost: 200,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Engulf the entire engagement zone in a roaring vortex of hellfire.',
    apply: (s) => {
      s.powers.superRayName = 'hellfire maelstrom';
      s.powers.superRayDamage = 100;
    },
  },
  {
    id: 'supernova_blast',
    name: 'Supernova Blast (Dmg: 120, Charge + Recoil)',
    category: 'offensive',
    cost: 250,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Charge for one round, then unleash an apocalyptic solar detonation.',
    mechanicNote: 'Requires 1 preparation turn and costs 25% current HP on discharge.',
    apply: (s) => {
      s.powers.superRayName = 'supernova blast';
      s.powers.superRayDamage = 120;
      s.powers.superRayRequiresCharge = true;
      s.powers.superRayRecoil = true;
    },
  },
  {
    id: 'absolute_zero',
    name: 'Absolute Zero Blast (Dmg: 120, Charge + Recoil)',
    category: 'offensive',
    cost: 250,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Drop local entropy near absolute zero to shatter even heavy armor.',
    mechanicNote: 'Requires 1 preparation turn and costs 25% current HP on discharge.',
    apply: (s) => {
      s.powers.superRayName = 'absolute zero blast';
      s.powers.superRayDamage = 120;
      s.powers.superRayRequiresCharge = true;
      s.powers.superRayRecoil = true;
    },
  },
  // --- Control / Debuffs ---
  {
    id: 'slow_gravity',
    name: 'Gravity Field (Slow)',
    category: 'offensive',
    cost: 40,
    exclusiveGroup: 'slow_slot',
    summary: 'Spike local gravity to crush enemy mobility and halve their agility.',
    apply: (s) => {
      s.powers.slowName = 'gravity surge';
    },
  },
  {
    id: 'slow_air',
    name: 'Condense Air (Slow)',
    category: 'offensive',
    cost: 40,
    exclusiveGroup: 'slow_slot',
    summary: 'Thicken the atmosphere around opponents so every move feels underwater.',
    apply: (s) => {
      s.powers.slowName = 'condensed air field';
    },
  },
  {
    id: 'slow_stasis',
    name: 'Stasis Gun (Slow)',
    category: 'offensive',
    cost: 40,
    exclusiveGroup: 'slow_slot',
    inventorOnly: true,
    minIntelligence: 50,
    summary: 'Chrono-dampening projector slows targets dramatically.',
    apply: (s) => {
      s.powers.slowName = 'stasis gun';
    },
  },
  {
    id: 'stun_tornado',
    name: 'Mini-Tornadoes (Stun)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    summary: 'Spin localized whirlwinds that throw enemies off balance for 2 rounds.',
    apply: (s) => {
      s.powers.stunName = 'mini-tornadoes';
    },
  },
  {
    id: 'stun_freeze',
    name: 'Flash Freeze (Stun)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    summary: 'Encase an opponent’s limbs in brittle ice, immobilizing them.',
    apply: (s) => {
      s.powers.stunName = 'flash freeze';
    },
  },
  {
    id: 'stun_webs',
    name: 'Restraining Webs (Stun)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    summary: 'Snare targets in high-strength adhesive webbing.',
    apply: (s) => {
      s.powers.stunName = 'restraining webs';
    },
  },
  {
    id: 'stun_vines',
    name: 'Erupting Vines (Stun)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    summary: 'Command roots and reinforced vines to burst through concrete and bind foes.',
    apply: (s) => {
      s.powers.stunName = 'binding vines';
    },
  },
  {
    id: 'stun_light_blind',
    name: 'Solar Flash (Stun / Blind)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    summary: 'Emit a blinding photonic flare that disorients enemies.',
    apply: (s) => {
      s.powers.stunName = 'blinding light flash';
    },
  },
  {
    id: 'stun_dark_blind',
    name: 'Shroud of Darkness (Stun / Blind)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    summary: 'Engulf an opponent’s vision in impenetrable shadow.',
    apply: (s) => {
      s.powers.stunName = 'shroud of darkness';
    },
  },
  {
    id: 'stun_tremors',
    name: 'Micro-Tremors (Stun)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    summary: 'Shatter enemy footing with focused seismic jolts.',
    apply: (s) => {
      s.powers.stunName = 'focused micro-tremors';
    },
  },
  {
    id: 'stun_grenades',
    name: 'Concussion Stun Grenades (Stun)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    inventorOnly: true,
    minIntelligence: 40,
    summary: 'Micro-flashbangs calibrated to incapacitate hostiles without collateral ruin.',
    apply: (s) => {
      s.powers.stunName = 'stun grenades';
    },
  },
  // --- Vampiric & Berserk (DLC) ---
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
  // --- Inventor Targeting Computers ---
  {
    id: 'targeting_1',
    name: 'Rudimentary Targeting HUD (Marksmanship +20)',
    category: 'offensive',
    cost: 20,
    exclusiveGroup: 'targeting_slot',
    inventorOnly: true,
    requiresArmorSuit: true,
    minIntelligence: 20,
    summary: 'Ballistic telemetry overlay integrated into your armor visor.',
    apply: (s) => {
      addSkill(s, 'marksmanship', 20, false);
    },
  },
  {
    id: 'targeting_2',
    name: 'Predictive Targeting Computer (Marksmanship +40)',
    category: 'offensive',
    cost: 60,
    exclusiveGroup: 'targeting_slot',
    inventorOnly: true,
    requiresArmorSuit: true,
    minIntelligence: 40,
    summary: 'Tracks fast-moving metahumans and auto-compensates for recoil.',
    apply: (s) => {
      addSkill(s, 'marksmanship', 40, false);
    },
  },
  {
    id: 'targeting_3',
    name: 'Quantum Lock-On Suite (Marksmanship +60)',
    category: 'offensive',
    cost: 120,
    exclusiveGroup: 'targeting_slot',
    inventorOnly: true,
    requiresArmorSuit: true,
    minIntelligence: 60,
    summary: 'Near-infallible targeting AI wired directly to your suit weapons.',
    apply: (s) => {
      addSkill(s, 'marksmanship', 60, false);
    },
  },

  // =========================================================================
  // MISCELLANEOUS POWERS
  // =========================================================================
  {
    id: 'sixth_sense',
    name: 'Danger Sixth Sense',
    category: 'miscellaneous',
    cost: 20,
    isDlcVariant: true,
    exclusiveGroup: 'sixth_sense_slot',
    summary: 'Subtle tremors, whispers, or instincts alert you moments before ambushes strike.',
    apply: (s) => {
      const originLabelMap: Record<string, string> = {
        earth: 'whispers from the earth',
        water: 'whispers from surrounding water',
        air: 'air-pressure tremors',
        light: 'photon ripple sense',
        darkness: 'shadow warnings',
        animal: 'primal animal instinct',
        time: 'future reverberations',
        mental: 'psychic danger sense',
      };
      s.powers.sixthSenseName =
        (s.powerOrigin && originLabelMap[s.powerOrigin]) || 'danger sixth sense';
    },
  },
  {
    id: 'discover_weak_point',
    name: 'Discover Weak Points',
    category: 'miscellaneous',
    cost: 100,
    summary: 'Instantly analyze enemy armor joints and vulnerabilities, halving enemy Armor in combat.',
    apply: (s) => {
      s.powers.hasWeakPoint = true;
    },
  },
  {
    id: 'invisibility',
    name: 'Invisibility / Shadow Cloak',
    category: 'miscellaneous',
    cost: 50,
    exclusiveGroup: 'invisibility_slot',
    summary: 'Vanish from sight to bypass security or launch devastating ambush strikes.',
    apply: (s) => {
      s.powers.invisibilityName = s.powerOrigin === 'darkness' ? 'shadow form' : 'invisibility';
    },
  },
  {
    id: 'time_rewind',
    name: 'Rewind Time',
    category: 'miscellaneous',
    cost: 120,
    summary: 'Turn back several seconds once per battle to undo a catastrophic round.',
    apply: (s) => {
      s.powers.hasTimeRewind = true;
    },
  },
  {
    id: 'dream_manipulation',
    name: 'Dream Manipulation',
    category: 'miscellaneous',
    cost: 40,
    summary: 'Slip into sleeping minds to extract secrets or plant subtle suggestions.',
    apply: (s) => {
      s.powers.hasDreamManipulation = true;
    },
  },
  {
    id: 'telepathy',
    name: 'Telepathy',
    category: 'miscellaneous',
    cost: 40,
    summary: 'Read surface thoughts, detect lies, and anticipate hostile intentions.',
    apply: (s) => {
      s.powers.hasTelepathy = true;
    },
  },
  {
    id: 'mind_control',
    name: 'Mind Control',
    category: 'miscellaneous',
    cost: 80,
    summary: 'Override the willpower of weak-minded guards and adversaries.',
    apply: (s) => {
      s.powers.hasMindControl = true;
    },
  },
  {
    id: 'emotion_manipulation',
    name: 'Emotion Manipulation',
    category: 'miscellaneous',
    cost: 50,
    summary: 'Calm furious crowds, spark panic, or sway tense negotiations.',
    apply: (s) => {
      s.powers.hasEmotionManipulation = true;
    },
  },
  {
    id: 'combat_reflexes',
    name: 'Superhuman Reflexes (Fighting +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'React to punches and blades a split second before they connect.',
    apply: (s) => {
      addSkill(s, 'fighting', 30, false);
    },
  },
  {
    id: 'precognition',
    name: 'Combat Precognition (Fighting +30, Marksmanship +30)',
    category: 'miscellaneous',
    cost: 60,
    summary: 'Glimpse half a heartbeat into the future to anticipate every dodge.',
    apply: (s) => {
      s.powers.hasPrecognition = true;
      addSkill(s, 'fighting', 30, false);
      addSkill(s, 'marksmanship', 30, false);
    },
  },
  {
    id: 'super_eyesight',
    name: 'Superhuman Eyesight / Aim (Marksmanship +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Lock onto targets across city blocks with uncanny precision.',
    apply: (s) => {
      addSkill(s, 'marksmanship', 30, false);
    },
  },
  {
    id: 'innate_engineering',
    name: 'Innate Engineering (Engineering +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Intuitively grasp circuits, weapons, and Resonance machinery.',
    apply: (s) => {
      addSkill(s, 'engineering', 30, false);
    },
  },
  {
    id: 'innate_biology',
    name: 'Innate Biology (First Aid +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Understand cellular structure, toxins, and emergency trauma care.',
    apply: (s) => {
      addSkill(s, 'firstAid', 30, false);
    },
  },
  {
    id: 'materials_mastery',
    name: 'Materials Mastery (Engineering +20)',
    category: 'miscellaneous',
    cost: 20,
    summary: 'Sense structural stress in metals, concrete, and polymers.',
    apply: (s) => {
      addSkill(s, 'engineering', 20, false);
    },
  },
  {
    id: 'photo_memory',
    name: 'Photographic Memory (Journalism +30)',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Recall blueprints, faces, and evidence files with total fidelity.',
    apply: (s) => {
      addSkill(s, 'journalism', 30, false);
    },
  },
  {
    id: 'enhanced_learning',
    name: 'Enhanced Learning (2x Skill Training)',
    category: 'miscellaneous',
    cost: 50,
    summary: 'Doubles every skill gain you earn through training, missions, and study.',
    apply: (s) => {
      s.powers.hasEnhancedLearning = true;
    },
  },
  {
    id: 'night_vision',
    name: 'See in the Dark',
    category: 'miscellaneous',
    cost: 30,
    summary: 'Navigate blackout zones and midnight alleys as clearly as noon.',
    apply: (s) => {
      s.powers.hasNightVision = true;
    },
  },

  // =========================================================================
  // OTHER ABILITIES & STARTING WEALTH
  // =========================================================================
  {
    id: 'bg_bodybuilder_1',
    name: 'Amateur Bodybuilder (STR +5, END +5)',
    category: 'other',
    cost: 10,
    exclusiveGroup: 'bodybuilder_bg',
    summary: 'Years of weight training gave you a sturdy frame.',
    apply: (s) => {
      addAttribute(s, 'strength', 5);
      addAttribute(s, 'endurance', 5);
    },
  },
  {
    id: 'bg_bodybuilder_2',
    name: 'Pro Bodybuilder (STR +10, END +10)',
    category: 'other',
    cost: 20,
    exclusiveGroup: 'bodybuilder_bg',
    summary: 'Peak natural conditioning and impressive physical power.',
    apply: (s) => {
      addAttribute(s, 'strength', 10);
      addAttribute(s, 'endurance', 10);
    },
  },
  {
    id: 'bg_athlete_1',
    name: 'Amateur Athlete (AGI +5)',
    category: 'other',
    cost: 5,
    exclusiveGroup: 'athlete_bg',
    summary: 'Quick footwork from competitive sports.',
    apply: (s) => addAttribute(s, 'agility', 5),
  },
  {
    id: 'bg_athlete_2',
    name: 'Pro Athlete (AGI +10)',
    category: 'other',
    cost: 10,
    exclusiveGroup: 'athlete_bg',
    summary: 'Fluid balance and sprint speed honed on the track.',
    apply: (s) => addAttribute(s, 'agility', 10),
  },
  {
    id: 'bg_stubborn',
    name: 'Iron-Willed & Stubborn (PSY +7, INT -2)',
    category: 'other',
    cost: 5,
    summary: 'You refuse to bend when pushed, even when logic says you should.',
    apply: (s) => {
      addAttribute(s, 'psyche', 7);
      addAttribute(s, 'intelligence', -2);
    },
  },
  {
    id: 'bg_college_1',
    name: 'Honors Graduate (INT +5)',
    category: 'other',
    cost: 5,
    exclusiveGroup: 'college_bg',
    summary: 'Excelled during your undergraduate studies.',
    apply: (s) => addAttribute(s, 'intelligence', 5),
  },
  {
    id: 'bg_college_2',
    name: "Master's Degree (INT +10)",
    category: 'other',
    cost: 10,
    exclusiveGroup: 'college_bg',
    summary: 'Deep graduate-level expertise and analytical discipline.',
    apply: (s) => addAttribute(s, 'intelligence', 10),
  },
  {
    id: 'bg_college_3',
    name: 'Doctorate / PhD (INT +15)',
    category: 'other',
    cost: 15,
    exclusiveGroup: 'college_bg',
    summary: 'Published researcher with formidable intellectual rigor.',
    apply: (s) => addAttribute(s, 'intelligence', 15),
  },
  {
    id: 'bg_martial_1',
    name: 'Martial Arts Hobbyist (Fighting +10)',
    category: 'other',
    cost: 10,
    exclusiveGroup: 'martial_arts_bg',
    summary: 'You trained for years in kickboxing and grappling.',
    apply: (s) => addSkill(s, 'fighting', 10, false),
  },
  {
    id: 'bg_martial_2',
    name: 'Dedicated Martial Artist (Fighting +20)',
    category: 'other',
    cost: 20,
    exclusiveGroup: 'martial_arts_bg',
    summary: 'Sparring and combat forms are second nature to you.',
    apply: (s) => addSkill(s, 'fighting', 20, false),
  },
  {
    id: 'bg_sharp_eyes',
    name: 'Sharp Shooter Training (Marksmanship +10)',
    category: 'other',
    cost: 10,
    summary: 'Steady hands and crisp range discipline.',
    apply: (s) => addSkill(s, 'marksmanship', 10, false),
  },
  {
    id: 'bg_wealth_1000',
    name: 'Emergency Savings (+$1,000)',
    category: 'other',
    cost: 10,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $1,000 in liquid funds.',
    apply: (s) => {
      s.money += 1000;
    },
  },
  {
    id: 'bg_wealth_3000',
    name: 'Comfortable Cushion (+$3,000)',
    category: 'other',
    cost: 35,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $3,000 for gear, rent, or workshop parts.',
    apply: (s) => {
      s.money += 3000;
    },
  },
  {
    id: 'bg_wealth_10000',
    name: 'Trust Fund / Windfall (+$10,000)',
    category: 'other',
    cost: 100,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $10,000—enough to fund a workshop or early syndicate.',
    apply: (s) => {
      s.money += 10000;
    },
  },
];

export const POWER_BY_ID: Record<string, PowerDefinition> = Object.fromEntries(
  POWER_CATALOG.map((p) => [p.id, p]),
);
