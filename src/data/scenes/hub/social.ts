import type { SceneNode } from '../../../types/scene';
import { fairAdd, healHp } from '../../../engine/stats';
import { spendHubSlot } from './helpers';

export const HUB_SOCIAL_SCENES: Record<string, SceneNode> = {
  hub_social: {
    id: 'hub_social',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Contacts & Bonds',
    heading: 'Meet a Contact in Neo-Metropolis',
    paragraphs: () => [
      'Allies can save your life when corporate assassins or Vanguard teams close in. Who will you meet tonight?',
    ],
    choices: [
      {
        id: 'social_elena',
        label: 'Meet Captain Elena Vance on a rain-washed precinct rooftop to trade Pier 9 intel.',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'relationship', label: '1 Slot · Elena +18 & Pier 9 Blueprint Intel' },
        effect: (s) => {
          spendHubSlot(s, 'social_elena');
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 18);
          s.flags['pier9_intel'] = true;
          s.flags['elena_backup'] = true;
          s.narrativeFeed.push(
            'Elena shares classified harbor patrol schedules and promises her squad will jam OmniCorp reinforcements when you strike Pier 9!',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_marcus',
        label: 'Grab late-night ramen with Marcus Chen and keep your humanity anchored.',
        hint: { kind: 'relationship', label: '1 Slot · Marcus +20, Kind +10, +15 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'social_marcus');
          s.relationships.marcusChen = fairAdd(s.relationships.marcusChen, 20);
          s.personality.kind = fairAdd(s.personality.kind, 10);
          const healed = healHp(s, 15);
          s.narrativeFeed.push(
            `An hour of laughter with Marcus steadies your nerves (+${healed} HP). Before parting, he slips you a rumor from his cousin at the docks about strange humming shipping containers on Pier 9.`,
          );
          s.flags['pier9_intel'] = true;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_nyx',
        label: 'Rendezvous with underworld fixer Nyx at the Velvet Static lounge.',
        hint: { kind: 'relationship', label: '1 Slot · Nyx +20, Pier 9 Keycard & +$300 tip' },
        effect: (s) => {
          spendHubSlot(s, 'social_nyx');
          s.relationships.nyx = fairAdd(s.relationships.nyx, 20);
          s.flags['pier9_intel'] = true;
          s.flags['nyx_keycard'] = true;
          s.inventory.push('Cloned Pier 9 Keycard');
          s.narrativeFeed.push(
            'Nyx slides a cloned OmniCorp keycard across the table. "Don’t die on Pier 9, rookie—you’re way too interesting to lose."',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_back',
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
