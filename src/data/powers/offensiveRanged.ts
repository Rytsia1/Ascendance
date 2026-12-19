import type { PowerDefinition } from '../../types/powers';
import { addSkill } from '../../engine/stats';

export const OFFENSIVE_RANGED_POWERS: PowerDefinition[] = [
  // Energy / Elemental Rays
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
    id: 'dark_light_bolt',
    name: 'Dark Light Bolt (Dmg: 50)',
    category: 'offensive',
    cost: 75,
    isDlcVariant: true,
    exclusiveGroup: 'ray_slot',
    summary: 'Discharge inverted photonic spears that sear flesh while extinguishing ambient glare.',
    apply: (s) => {
      s.powers.rayName = 'dark light bolt';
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
    id: 'inventor_machine_gun',
    name: 'Arm-Mounted Machine Gun (Dmg: 20)',
    category: 'offensive',
    cost: 20,
    exclusiveGroup: 'ray_slot',
    inventorOnly: true,
    minIntelligence: 20,
    summary: 'Compact high-cadence autocannon integrated into your forearm mount.',
    apply: (s) => {
      s.powers.rayName = 'arm-mounted machine gun';
      s.powers.rayType = 'kinetic';
      s.powers.rayDamage = 20;
    },
  },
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
    id: 'inventor_light_laser',
    name: 'Light Laser Carbine (Dmg: 30)',
    category: 'offensive',
    cost: 30,
    exclusiveGroup: 'ray_slot',
    inventorOnly: true,
    minIntelligence: 30,
    summary: 'Compact coherent-beam emitter calibrated for pinpoint mid-range fire.',
    apply: (s) => {
      s.powers.rayName = 'light laser gun';
      s.powers.rayType = 'light';
      s.powers.rayDamage = 30;
    },
  },
  {
    id: 'inventor_plasma_rifle',
    name: 'Plasma Rifle (Dmg: 40)',
    category: 'offensive',
    cost: 60,
    exclusiveGroup: 'ray_slot',
    inventorOnly: true,
    minIntelligence: 40,
    summary: 'Superheated magnetic-bottle rifle firing searing bolts of ionized plasma.',
    apply: (s) => {
      s.powers.rayName = 'plasma rifle';
      s.powers.rayType = 'plasma';
      s.powers.rayDamage = 40;
    },
  },
  {
    id: 'inventor_heavy_plasma',
    name: 'Heavy Plasma Rifle (Dmg: 50)',
    category: 'offensive',
    cost: 75,
    exclusiveGroup: 'ray_slot',
    inventorOnly: true,
    minIntelligence: 50,
    summary: 'Overcharged dual-coil plasma rifle built to punch through armored barricades.',
    apply: (s) => {
      s.powers.rayName = 'heavy plasma rifle';
      s.powers.rayType = 'plasma';
      s.powers.rayDamage = 50;
    },
  },
  {
    id: 'inventor_missile',
    name: 'Back-Mounted Miniature Missile System (Dmg: 50)',
    category: 'offensive',
    cost: 75,
    exclusiveGroup: 'ray_slot',
    inventorOnly: true,
    minIntelligence: 50,
    summary: 'Shoulder-deployed micro-missile pod firing guided explosive salvos.',
    apply: (s) => {
      s.powers.rayName = 'miniature missile system';
      s.powers.rayType = 'explosive';
      s.powers.rayDamage = 50;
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
  // Super / AoE Rays (DLC)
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
    name: 'Supernova Blast (Dmg: 180, Charge + 50% Armor Pen)',
    category: 'offensive',
    cost: 250,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Charge for one round, then unleash an apocalyptic solar detonation that pierces half of enemy armor.',
    mechanicNote: 'Requires 1 preparation turn, ignores 50% Armor, and costs 15% current HP on discharge.',
    apply: (s) => {
      s.powers.superRayName = 'supernova blast';
      s.powers.superRayDamage = 180;
      s.powers.superRayRequiresCharge = true;
      s.powers.superRayRecoil = true;
    },
  },
  {
    id: 'absolute_zero',
    name: 'Absolute Zero Blast (Dmg: 180, Charge + 50% Armor Pen)',
    category: 'offensive',
    cost: 250,
    isDlcVariant: true,
    exclusiveGroup: 'super_ray_slot',
    summary: 'Drop local entropy near absolute zero to shatter through half of even heavy armor.',
    mechanicNote: 'Requires 1 preparation turn, ignores 50% Armor, and costs 15% current HP on discharge.',
    apply: (s) => {
      s.powers.superRayName = 'absolute zero blast';
      s.powers.superRayDamage = 180;
      s.powers.superRayRequiresCharge = true;
      s.powers.superRayRecoil = true;
    },
  },
  // Control / Debuffs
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
  {
    id: 'inventor_blinding_spray',
    name: 'Optical Flash & Blinding Spray (Stun)',
    category: 'offensive',
    cost: 50,
    exclusiveGroup: 'stun_slot',
    inventorOnly: true,
    minIntelligence: 40,
    summary: 'Wrist-mounted aerosol & strobe unit that blinds and disorients targets in close quarters.',
    apply: (s) => {
      s.powers.stunName = 'blinding spray';
    },
  },
  // Inventor Targeting Computers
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
      s.powers.targetingComputerTier = 1;
      s.powers.targetingComputerName = 'Rudimentary Targeting HUD (+20 Mksm)';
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
      s.powers.targetingComputerTier = 2;
      s.powers.targetingComputerName = 'Predictive Targeting Computer (+40 Mksm)';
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
      s.powers.targetingComputerTier = 3;
      s.powers.targetingComputerName = 'Quantum Lock-On Suite (+60 Mksm)';
    },
  },
];
