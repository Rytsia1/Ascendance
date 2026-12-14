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
    rangedDamage: 20,
    damageType: 'physical',
    immunities: [],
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
    rangedDamage: 16,
    damageType: 'physical',
    immunities: [],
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
};
