import type { SceneNode } from '../../../types/scene';
import { establishSyndicateOrWatch } from '../../../engine/hubEngine';
import { addSkill, fairAdd } from '../../../engine/stats';
import { spendHubSlot } from './helpers';

export const HUB_STREET_OPS_SCENES: Record<string, SceneNode> = {
  // --- NIGHT PATROL (HERO / VIGILANTE) ---
  hub_patrol: {
    id: 'hub_patrol',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Night Patrol',
    heading: 'Neon District Patrol',
    paragraphs: (s) => [
      `You ${s.powers.propulsionVerb} along the sodium-lit avenues of the Neon District. Half an hour in, police scanners—and muffled shouting in an alley behind a pawn shop—catch your attention.`,
      'A hulking Obsidian Syndicate bruiser known as Chrome-Jaw is shaking down an elderly shopkeeper at gunpoint while two lookouts linger near the street corner.',
    ],
    choices: [
      {
        id: 'patrol_fight',
        label: 'Drop straight into the alley and take Chrome-Jaw down in combat!',
        hint: { kind: 'path', label: 'Combat · +$450 Reward, Public Trust +15, Fighting +5' },
        effect: (s) => {
          spendHubSlot(s, 'patrol');
        },
        nextSceneId: 'hub_patrol_combat',
      },
      {
        id: 'patrol_power_stealth',
        label: 'Use your powers (Invisibility / Telepathy / Mind Control / Stun) to neutralize him without a prolonged brawl.',
        visible: (s) =>
          Boolean(s.powers.invisibilityName) ||
          s.powers.hasTelepathy ||
          s.powers.hasMindControl ||
          Boolean(s.powers.stunName),
        hint: { kind: 'power', label: 'Clean Takedown · +$350, Public Trust +12' },
        effect: (s) => {
          spendHubSlot(s, 'patrol');
          s.money += 350;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 12);
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 8);
          s.narrativeFeed.push(
            'You neutralize Chrome-Jaw effortlessly before he can fire a shot! Grateful merchants pass along $350 and tip you off about OmniCorp trucks rolling into Harbor Pier 9.',
          );
          s.flags['pier9_intel'] = true;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'patrol_back',
        label: 'Reconsider and return to the Hub menu.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_patrol_combat: {
    id: 'hub_patrol_combat',
    mode: 'combat',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Alley Clash',
    heading: 'Alley Clash — vs. Chrome-Jaw Enforcer',
    paragraphs: () => ['Chrome-Jaw spins around as you drop into the alley light!'],
    combat: {
      enemyId: 'street_raider',
      canSurrenderOrParley: false,
      victorySceneId: 'hub_patrol_win',
      defeatSceneId: 'hub_patrol_loss',
    },
  },

  hub_patrol_win: {
    id: 'hub_patrol_win',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Night Patrol',
    heading: 'Streets Safer Tonight',
    onEnter: (s) => {
      s.money += 450;
      addSkill(s, 'fighting', 5);
      s.factions.publicTrust = fairAdd(s.factions.publicTrust, 15);
      s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 10);
      s.flags['pier9_intel'] = true;
    },
    paragraphs: () => [
      'Chrome-Jaw crashes into a stack of crates and stays down. The lookouts scatter into the rain.',
      'The grateful shopkeeper presses a $450 thank-you envelope into your palm, and on Chrome-Jaw’s burner phone you find a shipment timestamp linking Obsidian gear smugglers to Harbor Pier 9!',
    ],
    choices: [{ id: 'patrol_win_return', label: 'Return to the City Hub.', nextSceneId: 'hub_main' }],
  },

  hub_patrol_loss: {
    id: 'hub_patrol_loss',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Night Patrol',
    heading: 'Tactical Retreat',
    onEnter: (s) => {
      s.hp = Math.max(6, Math.round(s.maxHp * 0.25));
    },
    paragraphs: () => [
      'Chrome-Jaw catches you with a vicious counter and ducks into a waiting getaway van as sirens wail nearby. The shopkeeper is unharmed, though you limp back to your apartment badly bruised.',
    ],
    choices: [{ id: 'patrol_loss_return', label: 'Return to the City Hub.', nextSceneId: 'hub_main' }],
  },

  // --- VILLAIN HEIST ---
  hub_heist: {
    id: 'hub_heist',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Midnight Heist',
    heading: 'OmniCorp Supply Depot Heist',
    paragraphs: () => [
      'An unmanned OmniCorp logistics annex on 4th Street houses payroll lockboxes and experimental Resonance hardware behind laser-grid shutters and armed private guards.',
    ],
    choices: [
      {
        id: 'heist_stealth_or_power',
        label: 'Bypass security using your powers or technical skill (Teleport, Invisibility, Mind Control, Flight, or Engineering 30+).',
        visible: (s) =>
          s.powers.hasTeleport ||
          Boolean(s.powers.invisibilityName) ||
          s.powers.hasMindControl ||
          s.powers.hasFlight ||
          s.skills.engineering >= 30,
        hint: { kind: 'power', label: 'Clean Heist · +$1,800 & +15 Resource Points' },
        effect: (s) => {
          spendHubSlot(s, 'heist');
          s.money += 1800;
          s.resourcePoints += 15;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 15);
          s.flags['pier9_intel'] = true;
          s.narrativeFeed.push(
            'Flawless heist! You ghost past every sensor, walking out with $1,800, 15 Resource Points, and Pier 9 security access codes.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'heist_smash',
        label: 'Smash straight through the reinforced loading door and intimidate the night guard!',
        hint: { kind: 'stat', label: 'STR / Aggressive · +$1,200 & +10 Resource Points' },
        effect: (s) => {
          spendHubSlot(s, 'heist');
          s.money += 1200;
          s.resourcePoints += 10;
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 18);
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, -12);
          s.narrativeFeed.push(
            'You rip the shutter off its tracks, send the terrified guard running, and haul away $1,200 plus 10 Resource Points!',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'heist_back',
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- SYNDICATE (VILLAIN) OR CIVIC WATCH (HERO/VIGILANTE) ---
  hub_operations: {
    id: 'hub_operations',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Operations Desk',
    heading: (s) =>
      s.alignmentPath === 'villain' ? 'Found Your Criminal Syndicate' : 'Organize a Civic Watch Network',
    paragraphs: (s) =>
      s.alignmentPath === 'villain'
        ? [
            'Lone wolves get hunted down by Vanguard squads. With Nyx’s introductions, you can claim your first territory in Neo-Metropolis—recruiting six loyal street enforcers, establishing a weekly income stream, and securing tactical backup for the Pier 9 raid.',
            'What criminal enterprise will anchor your rising empire?',
          ]
        : [
            'You cannot be everywhere in Neo-Metropolis at once. By uniting trusted local tipsters, bike couriers, and tech-savvy volunteers under an encrypted mesh channel, you can build a Civic Watch Network that funds gear and feeds you live tactical intel at Pier 9.',
            'How will you structure your network?',
          ],
    choices: [
      {
        id: 'op_gambling',
        label: 'Underground High-Stakes Gambling Network (run backroom tables with discreet protection).',
        visible: (s) => s.alignmentPath === 'villain',
        hint: { kind: 'path', label: '1 Slot · +$1,200 Income + 6 Enforcers + Pier 9 Assist' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.narrativeFeed.push(establishSyndicateOrWatch(s, 'syndicate', 'Underground Gambling Network'));
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_tech_smuggling',
        label: 'Black-Market Resonance Tech Smuggling (fence stolen corporate prototypes).',
        visible: (s) => s.alignmentPath === 'villain',
        hint: { kind: 'path', label: '1 Slot · +$1,200 Income + 6 Enforcers + 8 Resource Pts' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.resourcePoints += 8;
          s.narrativeFeed.push(
            establishSyndicateOrWatch(s, 'syndicate', 'Black-Market Tech Smuggling Ring'),
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_protection',
        label: 'District Protection Racket (displace rival gangs through sheer fear).',
        visible: (s) => s.alignmentPath === 'villain',
        hint: { kind: 'path', label: '1 Slot · +$1,200 Income + Aggressive +12 + Pier 9 Assist' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.narrativeFeed.push(
            establishSyndicateOrWatch(s, 'syndicate', 'Neon District Protection Racket'),
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_watch_mesh',
        label: 'Neighborhood Rapid-Alert Mesh (encrypted tip line for citizens and EMTs).',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'path', label: '1 Slot · +$400 Support + Public Trust +20 + Pier 9 Assist' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.narrativeFeed.push(
            establishSyndicateOrWatch(s, 'watch_network', 'Neighborhood Rapid-Alert Watch'),
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_watch_intel',
        label: 'Whistleblower & Hacker Collective (track OmniCorp convoys and black-site manifests).',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'path', label: '1 Slot · +$400 Support + Pier 9 Intel + Boss Assist' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.flags['pier9_intel'] = true;
          s.narrativeFeed.push(
            establishSyndicateOrWatch(s, 'watch_network', 'Whistleblower & Recon Collective'),
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_back',
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
