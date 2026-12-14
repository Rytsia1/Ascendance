import type { EnemyDefinition } from '../types/scene';

export const ENEMIES: Record<string, EnemyDefinition> = {
  volt_jack: {
    id: 'volt_jack',
    name: 'Volt-Jack',
    title: 'Rogue Electrokinetic Mercenary',
    pronouns: 'he',
    maxHp: 95,
    armor: 10,
    armorDescription: 'insulated copper-weave coat',
    strength: 18,
    agility: 24,
    fighting: 26,
    rangedDamage: 24,
    damageType: 'electricity',
    immunities: ['electricity'],
    openingLine:
      'Blue arcs snap across Volt-Jack’s gloved knuckles as he grins behind his cracked welding visor. "Fresh meta? Good. Let’s see how many volts you hold."',
    attackDescriptions: [
      'Volt-Jack lunges forward with an electrified haymaker aimed at your ribs.',
      'Volt-Jack spins low, sweeping a crackling baton across your guard.',
    ],
    rangedDescriptions: [
      'Volt-Jack thrusts both palms out, hurling a jagged spear of blue lightning across the plaza.',
      'Volt-Jack snaps his fingers and discharges a branching arc from a nearby streetlamp toward you.',
    ],
  },
  street_raider: {
    id: 'street_raider',
    name: 'Chrome-Jaw Enforcer',
    title: 'Obsidian Syndicate Bruiser',
    pronouns: 'he',
    maxHp: 65,
    armor: 6,
    armorDescription: 'padded tactical vest',
    strength: 15,
    agility: 14,
    fighting: 18,
    rangedDamage: 16,
    damageType: 'physical',
    immunities: [],
    openingLine:
      'The syndicate enforcer racks a compact SMG and sneers, metallic teeth glinting under the alley neon. "Wrong block to play hero."',
    attackDescriptions: [
      'The enforcer charges in, swinging a heavy iron pipe at your shoulder.',
      'He closes the distance and throws a vicious brass-knuckle hook.',
    ],
    rangedDescriptions: [
      'He fires a sharp three-round burst from his compact submachine gun.',
      'He drops behind a dumpster and snaps off two pistol shots at your center mass.',
    ],
  },
  aegis_null: {
    id: 'aegis_null',
    name: 'Aegis-Null',
    title: 'OmniCorp Black-Ops Exo-Enforcer',
    pronouns: 'she',
    maxHp: 145,
    armor: 18,
    armorDescription: 'matte-black Resonance-dampening exo-armor',
    strength: 30,
    agility: 28,
    fighting: 34,
    rangedDamage: 32,
    damageType: 'plasma',
    immunities: ['fire'],
    openingLine:
      'Hydraulic servos hiss as Aegis-Null steps between you and the harvesting core, her crimson visor locking onto your heat signature. "Unauthorized metahuman detected. Neutralizing."',
    attackDescriptions: [
      'Aegis-Null surges forward with servo-assisted momentum, driving a kinetic gauntlet toward your chest.',
      'Her armored forearm deploys a plasma-edged buckler as she slams straight into your stance.',
    ],
    rangedDescriptions: [
      'Aegis-Null raises her wrist emitter and fires a superheated plasma bolt across the catwalk.',
      'Shoulder micro-pods snap open, unleashing a tight volley of incandescent thermal darts.',
    ],
  },
  warden_kestrel: {
    id: 'warden_kestrel',
    name: 'Warden Kestrel',
    title: 'Vanguard Bureau Apex Interceptor',
    pronouns: 'he',
    maxHp: 140,
    armor: 16,
    armorDescription: 'hard-light Vanguard flight harness',
    strength: 26,
    agility: 34,
    fighting: 32,
    rangedDamage: 30,
    damageType: 'physical',
    immunities: ['ultrasound'],
    openingLine:
      'Warden Kestrel drops from the pier rafters on shimmering silver wings, energy tonfas humming. "Stand down, villain—Pier 9 is under Vanguard lockdown!"',
    attackDescriptions: [
      'Kestrel dives in a blinding arc, striking with twin hard-light tonfas.',
      'He pivots off a steel girder and launches a supersonic flying kick.',
    ],
    rangedDescriptions: [
      'Kestrel sweeps his wing-vanes forward, loosing a razor fan of kinetic feathers.',
      'He hovers above the crane and fires twin concussive pulses down at your cover.',
    ],
  },
};
