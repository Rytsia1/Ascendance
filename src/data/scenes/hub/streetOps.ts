import type { SceneNode } from '../../../types/scene';
import { buildPostDefeatChoices } from '../../../engine/combat';
import { establishSyndicateOrWatch } from '../../../engine/hubEngine';
import { addSkill, fairAdd, recordAlignmentAction } from '../../../engine/stats';
import { recordHiddenMemory } from '../../../engine/memory';
import { getHubTimeSnapshot, markStreetOpAlertedIronjacks } from '../../../engine/hubTime';
import { spendHubSlot } from './helpers';

export const HUB_STREET_OPS_SCENES: Record<string, SceneNode> = {
  // --- NIGHT PATROL ---
  hub_patrol: {
    id: 'hub_patrol',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Night Patrol',
    heading: 'East Rail Night Patrol',
    paragraphs: (s) => {
      const clock = getHubTimeSnapshot(s);
      const lines = [
        `You ${s.powers.propulsionVerb} along the wet rail corridors of East Rail. Near a closed laundry on 11th Street, an Ironjacks enforcer in a spiked denim vest is cornering a late-shift nurse beside her parked hatchback.`,
      ];
      if (clock.eastRailEscalated) {
        lines.push(
          'After two nights without a patrol on this strip, the Ironjacks have grown brazen—not even bothering to check for witnesses under the buzzing sodium lamp.',
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'patrol_fight',
        label: 'Drop into the streetlight glare and take the Ironjacks enforcer head-on!',
        hint: { kind: 'path', label: 'Combat vs. Ironjacks Bruiser · Choose Fate After Victory' },
        effect: (s) => {
          spendHubSlot(s, 'patrol_combat');
        },
        nextSceneId: 'hub_patrol_combat',
      },
      {
        id: 'patrol_power_stealth',
        label: 'Use your powers (Invisibility / Telepathy / Mind Control / Stun) to drop him silently before anyone gets hurt.',
        visible: (s) =>
          Boolean(s.powers.invisibilityName) ||
          s.powers.hasTelepathy ||
          s.powers.hasMindControl ||
          Boolean(s.powers.stunName),
        hint: { kind: 'power', label: 'Witnessed · Hero +5 · +$350, Public Trust +12' },
        effect: (s) => {
          spendHubSlot(s, 'patrol_stealth');
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 5,
            visibility: 'witnessed_public',
            sceneId: 'hub_patrol_stealth',
          });
          s.money += 350;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 12);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 8);
          recordHiddenMemory(s, {
            id: 'hub_patrol_silent_save',
            subject: 'fairfield_streets',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'stealth',
            rumorChannels: ['street', 'precinct'],
            summary: 'dropped an 11th Street Ironjacks bruiser silently before anyone got hurt',
            sceneId: 'hub_patrol',
            rippleEcho:
              'A late-shift nurse on 11th Street tells everyone in the breakroom that the Ironjacks mugger hit the pavement before she even finished screaming.',
          });
          s.narrativeFeed.push(
            'You neutralize the enforcer silently before he can pull a weapon. Grateful neighborhood business owners slip you $350 and a tip on Ironjacks drop houses.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'patrol_vigilante_message',
        label: 'Break his weapon, drag him under a precinct camera, and take his $300 street roll as a tax for bothering working people.',
        hint: { kind: 'path', label: 'PD/Street · Vigilante +6 · +$300, Infamy +8' },
        effect: (s) => {
          spendHubSlot(s, 'patrol_vigilante');
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 6,
            visibility: 'public',
            sceneId: 'hub_patrol_vigilante',
          });
          s.money += 300;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 5);
          recordHiddenMemory(s, {
            id: 'hub_patrol_vigilante_tax',
            subject: 'ironjacks',
            category: 'cruelty',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'vigilantism',
            rumorChannels: ['precinct', 'underworld', 'street'],
            summary: 'zip-tied an Ironjacks enforcer beneath a Precinct 4 camera and taxed his street roll',
            sceneId: 'hub_patrol',
            rippleEcho:
              'Precinct 4’s night shift shares a grainy still of a bruised Ironjacks enforcer left gift-wrapped beneath their own front-door camera.',
          });
          s.narrativeFeed.push(
            'The nurse drives away safely while the bruised enforcer wakes up zip-tied beneath a 4th Precinct camera—minus $300 of dirty Ironjacks cash.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'patrol_back',
        label: 'Reconsider and return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_patrol_combat: {
    id: 'hub_patrol_combat',
    mode: 'combat',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Alley Clash',
    heading: 'Alley Clash — vs. Ironjacks Enforcer',
    paragraphs: () => ['The Ironjacks bruiser swings a weighted steel chain as you step into the light!'],
    combat: {
      enemyId: 'ironjack_raider',
      canSurrenderOrParley: false,
      victorySceneId: 'hub_patrol_win',
      defeatSceneId: 'hub_patrol_loss',
    },
  },

  hub_patrol_win: {
    id: 'hub_patrol_win',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Night Patrol',
    heading: 'One Block Quieter',
    onEnter: (s) => {
      addSkill(s, 'fighting', 5);
    },
    paragraphs: () => [
      'The Ironjacks bruiser crashes against the dumpster and stays down, his weighted chain clattering into the gutter. Behind you, the late-shift nurse catches her breath beside her hatchback—safe, watching in the sodium streetlight as you stand over the beaten enforcer.',
      'What do you do with him?',
    ],
    choices: buildPostDefeatChoices({
      enemyId: 'ironjack_raider',
      enemyName: 'the Ironjacks bruiser',
      enemyPronouns: 'he',
      sceneId: 'hub_patrol_win',
      nextSceneId: 'hub_main',
      memorySubject: 'fairfield_streets',
      streetVisibility: 'witnessed_public',
      killVisibility: 'public',
      threatenRewardRp: 10,
      onResolve: (s, disposition) => {
        if (disposition === 'spare' || disposition === 'arrest' || disposition === 'power_bonus') {
          s.money += 450;
          s.narrativeFeed.push(
            'The grateful nurse drives off safely, and by morning a neighborhood merchant pool leaves $450 at your dead-drop.',
          );
        } else if (disposition === 'threaten') {
          s.money += 250;
          markStreetOpAlertedIronjacks(s);
          s.narrativeFeed.push(
            'Before scrambling away, the bruised enforcer points out an Ironjacks dead-drop behind the 11th Street laundry (+$250).',
          );
        } else if (disposition === 'kill') {
          markStreetOpAlertedIronjacks(s);
          s.narrativeFeed.push(
            'The nurse slams her car door and speeds down 11th Street in pale shock. By morning, Precinct 4 has yellow tape strung across the entire block.',
          );
        }
      },
    }),
  },

  hub_patrol_loss: {
    id: 'hub_patrol_loss',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Night Patrol',
    heading: 'Tactical Retreat',
    onEnter: (s) => {
      s.hp = Math.max(6, Math.round(s.maxHp * 0.25));
    },
    paragraphs: () => [
      'The enforcer tags you across the ribs with his chain and sprints into a waiting van as headlights round the block. The nurse makes it away unharmed, though you limp home bruised and aching.',
    ],
    choices: [{ id: 'patrol_loss_return', label: 'Return to the Fairfield City Hub.', nextSceneId: 'hub_main' }],
  },

  // --- SMUGGLER LOCKUP HEIST ---
  hub_heist: {
    id: 'hub_heist',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Midnight Raid',
    heading: 'East Rail Smuggler Lockup',
    paragraphs: () => [
      'A padlocked freight garage beside the South Docks spur holds Ironjacks extortion cash and stolen industrial electronics behind motion floodlights and two armed watchmen.',
    ],
    choices: [
      {
        id: 'heist_stealth_or_power',
        label: 'Slip past security using your powers or technical skill (Teleport, Invisibility, Mind Control, Flight, or Engineering 30+).',
        visible: (s) =>
          s.powers.hasTeleport ||
          Boolean(s.powers.invisibilityName) ||
          s.powers.hasMindControl ||
          s.powers.hasFlight ||
          s.skills.engineering >= 30,
        hint: { kind: 'power', label: 'Secret Score · Villain +6 (Hidden) · +$1,600 & +15 RP' },
        effect: (s) => {
          spendHubSlot(s, 'heist_stealth');
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 6,
            visibility: 'secret',
            sceneId: 'hub_heist_stealth',
          });
          s.money += 1600;
          s.resourcePoints += 15;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 14);
          recordHiddenMemory(s, {
            id: 'hub_heist_ghosted',
            subject: 'ironjacks',
            category: 'deception',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'stealth',
            rumorChannels: [],
            summary: 'ghosted past sensors to empty the South Docks smuggler lockup unseen',
            sceneId: 'hub_heist',
          });
          s.narrativeFeed.push(
            'Clean raid! You ghost past every sensor and clear out $1,600 plus 15 Resource Points of stolen hardware.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'heist_vigilante_burn',
        label: 'Trash their weapon crates, keep $650 and 10 Resource Points for your own work, and tip off Fairfield PD anonymously.',
        hint: { kind: 'path', label: 'PD Sees Trail · Vigilante +6 · +$650 & +10 RP' },
        effect: (s) => {
          spendHubSlot(s, 'heist_vigilante_burn');
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 6,
            visibility: 'witnessed_uha',
            sceneId: 'hub_heist_vigilante',
          });
          s.money += 650;
          s.resourcePoints += 10;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
          recordHiddenMemory(s, {
            id: 'hub_heist_burned_cache',
            subject: 'ironjacks',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'vigilantism',
            rumorChannels: ['precinct', 'underworld', 'news'],
            summary: 'trashed an Ironjacks weapon cache and tipped off Fairfield PD anonymously',
            sceneId: 'hub_heist',
            rippleEcho:
              'Morning radio notes an anonymous tip led Precinct 4 straight to a trashed Ironjacks arms garage—though half the electronics were already gone.',
          });
          s.narrativeFeed.push(
            'You cripple an Ironjacks supply cache, walk away with $650 and 10 Resource Points, and leave sirens closing in behind you.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'heist_smash',
        label: 'Rip the roll-up door off its tracks, intimidate the watchmen, and claim every dollar inside!',
        hint: { kind: 'stat', label: 'PD Dossier · Villain +8 · +$1,200 & +10 RP · Halloway -10' },
        effect: (s) => {
          spendHubSlot(s, 'heist_smash');
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 8,
            visibility: 'witnessed_uha',
            sceneId: 'hub_heist_smash',
          });
          s.money += 1200;
          s.resourcePoints += 10;
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 18);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, -10);
          recordHiddenMemory(s, {
            id: 'hub_heist_smashed',
            subject: 'ironjacks',
            category: 'cruelty',
            visibility: 'witnessed',
            sentiment: 'negative',
            method: 'violence',
            rumorChannels: ['precinct', 'underworld', 'news', 'street'],
            summary: 'ripped the roll-up door off an Ironjacks smuggler lockup and terrified the watchmen',
            sceneId: 'hub_heist',
            rippleEcho:
              'By dawn, half of South Docks has seen photos of a steel garage shutter peeled back like tin foil and two shaken Ironjacks watchmen quitting on the spot.',
          });
          s.narrativeFeed.push(
            'You tear the shutter open, send the watchmen fleeing into the rail yard, and haul away $1,200 plus 10 Resource Points!',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'heist_bribe_watchmen',
        label: 'Slip $250 cash across the fence to the two underpaid watchmen so they walk off shift and hand over the lockup keys.',
        selectable: (s) => s.money >= 250,
        disabledReason: 'Needs $250.',
        hint: { kind: 'cost', label: 'Bribery · -$250 -> +$950 & +10 RP · Pragmatic +6' },
        effect: (s) => {
          spendHubSlot(s, 'heist_bribe');
          s.money -= 250;
          s.money += 950;
          s.resourcePoints += 10;
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -6);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 5,
            visibility: 'secret',
            sceneId: 'hub_heist_bribe',
          });
          recordHiddenMemory(s, {
            id: 'hub_heist_bribed',
            subject: 'ironjacks',
            category: 'deception',
            visibility: 'rumored',
            sentiment: 'uneasy',
            method: 'bribery',
            rumorChannels: ['underworld'],
            summary: 'bought off the Ironjacks lockup watchmen with $250 cash to walk out cleanly',
            sceneId: 'hub_heist',
            rippleEcho:
              'Over cheap beer near the docks, two former Ironjacks watchmen brag quietly that the newcomer paid better than Sledge ever did—without throwing a single punch.',
          });
          s.narrativeFeed.push(
            'Not a single alarm sounds. The watchmen pocket your $250, toss you the padlock keys, and walk away while you clear $950 and +10 Resource Points from the unguarded lockup.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'heist_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- FAIRFIELD OPERATIONS (CREW OR CIVIC WATCH) ---
  hub_operations: {
    id: 'hub_operations',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Operations',
    heading: 'Build Your Network in Fairfield',
    paragraphs: () => [
      'One masked figure cannot watch every block in Fairfield City alone. Whether you lean toward building a loyal underworld crew along South Docks or organizing a local Civic Watch across East Rail, having eyes on the street changes everything.',
      'What kind of operation will you establish?',
    ],
    choices: [
      {
        id: 'op_gambling',
        label: 'South Docks Backroom Syndicate (high-stakes card rooms and discreet street muscle).',
        hint: { kind: 'path', label: '1 Slot · Villain +8 · +$1,200 & 6 Crew Members' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          recordHiddenMemory(s, {
            id: 'hub_op_syndicate_gambling',
            subject: 'fairfield_streets',
            category: 'extortion',
            visibility: 'rumored',
            sentiment: 'uneasy',
            method: 'organization',
            rumorChannels: ['underworld'],
            summary: 'opened a South Docks Backroom Syndicate with street muscle',
            sceneId: 'hub_operations',
          });
          s.narrativeFeed.push(establishSyndicateOrWatch(s, 'syndicate', 'South Docks Backroom Syndicate'));
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_salvage_ring',
        label: 'Rail-Yard Black-Market Fence (skim stolen parts and gray-market gear across Chicago corridors).',
        hint: { kind: 'path', label: '1 Slot · Villain +8 · +$1,200, 6 Crew & +8 Resource Pts' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.resourcePoints += 8;
          recordHiddenMemory(s, {
            id: 'hub_op_salvage_fence',
            subject: 'fairfield_streets',
            category: 'deception',
            visibility: 'rumored',
            sentiment: 'uneasy',
            method: 'organization',
            rumorChannels: ['underworld', 'precinct'],
            summary: 'launched a Rail-Yard Black-Market Fence moving gray-market parts',
            sceneId: 'hub_operations',
          });
          s.narrativeFeed.push(
            establishSyndicateOrWatch(s, 'syndicate', 'Rail-Yard Black-Market Ring'),
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_watch_mesh',
        label: 'East Rail Neighborhood Rapid-Alert Watch (encrypted tip line for shopkeepers and paramedics).',
        hint: { kind: 'path', label: '1 Slot · Hero +8 · +$400 Support & Public Trust +20' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          recordHiddenMemory(s, {
            id: 'hub_op_civic_watch',
            subject: 'fairfield_streets',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'organization',
            rumorChannels: ['street', 'news', 'precinct'],
            summary: 'organized an East Rail Rapid-Alert Watch for local shopkeepers and paramedics',
            sceneId: 'hub_operations',
          });
          s.narrativeFeed.push(
            establishSyndicateOrWatch(s, 'watch_network', 'East Rail Rapid-Alert Watch'),
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_watch_recon',
        label: 'Fairfield Street Recon Collective (couriers and night-shift workers tracking gang movements).',
        hint: { kind: 'path', label: '1 Slot · Vigilante +6 · +$400 Support & Public Trust +15' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 6,
            visibility: 'witnessed_public',
            sceneId: 'hub_operations_recon',
          });
          recordHiddenMemory(s, {
            id: 'hub_op_street_recon',
            subject: 'fairfield_streets',
            category: 'loyalty',
            visibility: 'rumored',
            sentiment: 'neutral',
            method: 'vigilantism',
            rumorChannels: ['street', 'underworld'],
            summary: 'recruited night couriers into a Fairfield Street Recon Collective',
            sceneId: 'hub_operations',
          });
          s.narrativeFeed.push(
            establishSyndicateOrWatch(s, 'watch_network', 'Fairfield Street Recon Collective'),
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
