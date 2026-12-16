import type { EnemyDefinition } from '../types/scene';

export const ENEMIES: Record<string, EnemyDefinition> = {
  sledge_kovac: {
    id: 'sledge_kovac',
    name: 'Rusk "Sledge" Kovac',
    title: 'Ironjacks Street Enforcer',
    pronouns: 'he',
    maxHp: 90,
    armor: 10,
    armorDescription: 'hardened leather coat and dense Magliblirium-toughened skin',
    strength: 20,
    agility: 20,
    fighting: 24,
    psyche: 24,
    rangedDamage: 20,
    damageType: 'physical',
    immunities: [],
    isDarkEncounter: true,
    telepathyIntel: {
      flag: 'sledge_escape_route_known',
      revealLog:
        'Surface thoughts flash across Sledge’s mind: a stress seam along his hardened left collarbone—and his planned bolt-hole through the rusted Track 4 storm culvert if sirens close in!',
    },
    openingLine:
      'Rusk "Sledge" Kovac rolls his thick shoulders beneath the buzzing rail-yard floodlight and hefted a bent steel crowbar. "Another masked amateur playing UHA in East Rail? You picked the wrong alley, kid."',
    attackDescriptions: [
      'Sledge lunges through the puddles, swinging his heavy steel crowbar straight at your ribs.',
      'Sledge lowers his shoulder and bull-rushes forward, throwing a concrete-cracking haymaker.',
    ],
    rangedDescriptions: [
      'Sledge kicks a loose cinderblock into his palm and hurls it at your head with frightening speed.',
      'He rips a rusted rail bolt off a pallet and whips it across the yard toward your chest.',
    ],
  },
  ironjack_raider: {
    id: 'ironjack_raider',
    name: 'Ironjacks Bruiser',
    title: 'East Rail Street Thug',
    pronouns: 'he',
    maxHp: 62,
    armor: 6,
    armorDescription: 'surplus Kevlar work vest',
    strength: 15,
    agility: 14,
    fighting: 18,
    psyche: 14,
    rangedDamage: 16,
    damageType: 'physical',
    immunities: [],
    isDarkEncounter: true,
    telepathyIntel: {
      flag: 'ironjack_drop_known',
      revealLog:
        'You pull a panicked flash straight out of the bruiser’s head: weak Velcro straps on his surplus Kevlar vest and a hidden Ironjacks stash locker behind the 11th Street laundry!',
    },
    openingLine:
      'The Ironjacks bruiser racks a compact pistol beneath the flickering streetlamp and spits into the gutter. "Walk away, freak—this block pays us."',
    attackDescriptions: [
      'The bruiser charges in, swinging a taped-up iron pipe toward your shoulder.',
      'He closes the distance and throws a vicious brass-knuckle hook.',
    ],
    rangedDescriptions: [
      'He snaps off a sharp pair of shots from his compact 9mm pistol.',
      'He ducks behind a parked delivery van and fires a burst down the alley.',
    ],
  },
  rafe_enforcer: {
    id: 'rafe_enforcer',
    name: 'Rafe',
    title: 'Veteran Bank Crew Heavy',
    pronouns: 'he',
    maxHp: 85,
    armor: 8,
    armorDescription: 'thick canvas work jacket over a concealed soft-armor vest',
    strength: 21,
    agility: 16,
    fighting: 22,
    psyche: 20,
    rangedDamage: 16,
    damageType: 'physical',
    immunities: [],
    isDarkEncounter: false,
    telepathyIntel: {
      flag: 'rafe_knee_known',
      revealLog:
        'Behind Rafe’s practiced calm flashes a sharp twinge from an old bad left knee—and a quiet, bitter resolve to hold the line long enough for Ines to get clear.',
    },
    openingLine:
      'Rafe steps cleanly between you and the rest of the room, rolling his heavy shoulders under the canvas work jacket. "Sit down," he says, voice low and steady. "Nobody needs to bleed on this floor."',
    attackDescriptions: [
      'Rafe closes the gap in three economical strides and drives a brutal, short-range body hook toward your ribs.',
      'He catches your momentum with both thick forearms and slams a heavy shoulder check straight into your chest.',
    ],
    rangedDescriptions: [
      'Rafe sweeps a heavy metal stanchion off its base and hurls it low across the floor to cut your footing.',
      'He kicks a rolling steel cart straight into your path, forcing you to absorb the impact.',
    ],
  },
  ines_arc_suit: {
    id: 'ines_arc_suit',
    name: 'Ines',
    title: 'Salvaged Gunmetal Arc-Suit',
    pronouns: 'she',
    maxHp: 120,
    armor: 14,
    armorDescription:
      'seven feet of salvaged gunmetal plate bound in orange lineman tape, dorsal cooling vents glowing red-hot',
    strength: 24,
    agility: 15,
    fighting: 20,
    psyche: 22,
    rangedDamage: 24,
    damageType: 'electricity',
    immunities: ['electricity'],
    isDarkEncounter: false,
    telepathyIntel: {
      flag: 'ines_vents_known',
      revealLog:
        'Through the static hiss of the cracked helm, Ines’s panic is blindingly clear: the dorsal thermal vents are one clean strike from emergency shutdown, and she is choking on recycled heat.',
    },
    openingLine:
      'The seven-foot gunmetal suit lurches upright in Row Three, steam venting along its spine as blue charge builds across its gauntlets with the hum of an overloaded transformer.',
    attackDescriptions: [
      'Ines swings a tape-wrapped gunmetal gauntlet like a wrecking ball, trailing jagged blue static across the steel shelving.',
      'The suit surges forward on hydraulics, slamming an electrified shoulder straight down the narrow Annex aisle.',
    ],
    rangedDescriptions: [
      'The suit lifts an arm with a transformer roar and lashes a blinding bar of blue arc-lightning across the room.',
      'Ines vents superheated charge off her gauntlets in a crackling electrical whip that turns the steel racks orange.',
    ],
  },
  fairweather_courier: {
    id: 'fairweather_courier',
    name: 'Fairweather',
    title: 'Midtown Wind Courier',
    pronouns: 'she',
    maxHp: 95,
    armor: 5,
    armorDescription: 'reflective gray courier windbreaker and reinforced cycling gloves',
    strength: 15,
    agility: 26,
    fighting: 22,
    psyche: 24,
    rangedDamage: 22,
    damageType: 'physical',
    immunities: [],
    isDarkEncounter: false,
    telepathyIntel: {
      flag: 'fairweather_breath_known',
      revealLog:
        'Beneath Fairweather’s stubborn glare you catch a sharp stab from a bruised rib—she is rationing her last full inhale for the doorway and bluffing on empty lungs.',
    },
    openingLine:
      'Fairweather wipes blood off her lip with the back of a reflective cuff and plants one hand flat against the air. "Back off," she rasps, folders swirling around her boots. "I’m not letting anyone else walk out of this room."',
    attackDescriptions: [
      'Fairweather rides a sudden pocket of compressed air, darting inside your guard with a whipping elbow strike.',
      'She spins off a buckled steel rack on a cushion of wind and drives a hard kick straight at your center of mass.',
    ],
    rangedDescriptions: [
      'Fairweather snaps her palm flat and slams a concussive wall of wind down the Annex aisle, hurling folders and steel alike.',
      'She pulls the air tight around your lungs before detonating a violent downdraft across the concrete floor.',
    ],
  },
};
