import type { SceneNode } from '../../../types/scene';
import {
  fairAdd,
  getDeceasedFamilyMembers,
  getLivingFamilyMembers,
  healHp,
  recordAlignmentAction,
} from '../../../engine/stats';
import { spendHubSlot } from './helpers';

export const HUB_SOCIAL_SCENES: Record<string, SceneNode> = {
  // --- FAMILY VISITS (JOSHUA, AMANDA, BRIAN, ROSEMARY) ---
  hub_family: {
    id: 'hub_family',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Family',
    heading: (s) =>
      getLivingFamilyMembers(s).length > 0
        ? `The ${s.civilian.surname} Family`
        : 'Lakefront Memorial Bench',
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const deceased = getDeceasedFamilyMembers(s);

      if (living.length === 0) {
        return [
          'Lake Michigan wind bites through your jacket as you sit on the weathered cedar bench overlooking Fairfield’s breakwater. No one waiting at home; no missed calls from family.',
          `You think of Joshua, Amanda, Brian, and Rosemary ${s.civilian.surname}—and quietly ask yourself what they would think of the person you are becoming behind the mask.`,
        ];
      }

      const lines = [
        `Stepping out of the mask for an evening reminds you what is actually at stake in Fairfield City. Your surviving family: ${living.map((m) => `${m.firstName} (${m.role}, Bond ${m.relationship}%)`).join(' · ')}.`,
      ];
      if (deceased.length > 0) {
        lines.push(
          `Even on warm evenings, the empty chairs left by ${deceased.map((d) => d.firstName).join(', ')} linger quietly in the corners of the room.`,
        );
      }
      lines.push('Who will you spend this evening with?');
      return lines;
    },
    choices: [
      {
        id: 'family_visit_joshua',
        label: (s) =>
          `Have coffee and fix an old radio on the porch with your father, Joshua ${s.civilian.surname}.`,
        visible: (s) => s.family.joshua.alive,
        hint: { kind: 'relationship', label: '1 Slot · Joshua +18, Kind +6, +15 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_joshua');
          s.flags['visited_family_hub'] = true;
          s.family.joshua.relationship = fairAdd(s.family.joshua.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 6);
          const healed = healHp(s, 15);
          s.narrativeFeed.push(
            `Joshua doesn’t ask why your knuckles are scraped—he just hands you a hot mug and says, "Whatever you’re carrying out there, kid, don’t let Fairfield turn you hollow." (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_visit_amanda',
        label: (s) =>
          `Share a late dinner at the kitchen table with your mother, Amanda ${s.civilian.surname}.`,
        visible: (s) => s.family.amanda.alive,
        hint: { kind: 'relationship', label: '1 Slot · Amanda +18, Kind +8, +20 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_amanda');
          s.flags['visited_family_hub'] = true;
          s.family.amanda.relationship = fairAdd(s.family.amanda.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 8);
          const healed = healHp(s, 20);
          s.narrativeFeed.push(
            `Amanda catches the new bruise along your jawline before you even sit down, presses an ice pack into your palm, and makes you stay until your plate is clean. (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_visit_brian',
        label: (s) =>
          `Shoot pool and swap street rumors at a quiet corner tavern with your older brother, Brian ${s.civilian.surname}.`,
        visible: (s) => s.family.brian.alive,
        hint: { kind: 'relationship', label: '1 Slot · Brian +18, Cautious +6, +15 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_brian');
          s.flags['visited_family_hub'] = true;
          s.family.brian.relationship = fairAdd(s.family.brian.relationship, 18);
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          const healed = healHp(s, 15);
          s.narrativeFeed.push(
            `Brian laughs over a scratched cue ball and mentions that dockworkers saw Ironjacks runners scrambling out of East Rail after someone in a mask shook them up. (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_visit_rosemary',
        label: (s) =>
          `Walk the lakefront boardwalk and grab hot cider with your younger sister, Rosemary ${s.civilian.surname}.`,
        visible: (s) => s.family.rosemary.alive,
        hint: { kind: 'relationship', label: '1 Slot · Rosemary +18, Kind +8, +15 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_rosemary');
          s.flags['visited_family_hub'] = true;
          s.family.rosemary.relationship = fairAdd(s.family.rosemary.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 8);
          const healed = healHp(s, 15);
          s.narrativeFeed.push(
            `Rosemary sketches the Fairfield skyline in her pocket notebook and asks softly whether that new masked figure in East Rail is trying to help—or just starting a war. (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_help_bills',
        label: 'Quietly slip $200 into the household envelope to help cover groceries and winter utilities.',
        visible: (s) => getLivingFamilyMembers(s).length > 0 && !s.flags['helped_family_bills'],
        selectable: (s) => s.money >= 200,
        disabledReason: 'Needs $200.',
        hint: { kind: 'cost', label: 'Free Slot · -$200 · All Living Family +10, Kind +6' },
        effect: (s) => {
          s.money -= 200;
          s.flags['helped_family_bills'] = true;
          s.flags['visited_family_hub'] = true;
          for (const member of getLivingFamilyMembers(s)) {
            s.family[member.id].relationship = fairAdd(s.family[member.id].relationship, 10);
          }
          s.personality.kind = fairAdd(s.personality.kind, 6);
          s.narrativeFeed.push(
            'You leave $200 folded beside the utility bills—one small weight lifted off the people you still have left.',
          );
        },
        nextSceneId: 'hub_family',
      },
      {
        id: 'family_memorial_vigil',
        label: 'Sit by the breakwater in silence, honor their memory, and steady your resolve.',
        visible: (s) => getLivingFamilyMembers(s).length === 0,
        hint: { kind: 'relationship', label: '1 Slot · Cautious +8, +20 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_memorial');
          s.flags['visited_family_hub'] = true;
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
          const healed = healHp(s, 20);
          s.narrativeFeed.push(
            `You linger by the cold lake water until the noise in your head quiets down. (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- FAIRFIELD CITY CONTACTS ---
  hub_social: {
    id: 'hub_social',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Contacts',
    heading: 'Meet a Contact in Fairfield City',
    paragraphs: () => [
      'Fairfield City runs on quiet favors—from Precinct 4 detectives to South Docks brokers and visiting UHA staff. Who will you meet tonight?',
    ],
    choices: [
      {
        id: 'social_halloway',
        label: 'Meet Detective Claire Halloway behind Precinct 4 to share notes on Ironjacks suppliers.',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'relationship', label: '1 Slot · PD/UHA · Hero +4 · Halloway +18, Public Trust +8' },
        effect: (s) => {
          spendHubSlot(s, 'social_halloway');
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_uha',
            sceneId: 'hub_social_halloway',
          });
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 18);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 8);
          s.narrativeFeed.push(
            'Halloway hands you a coffee cup and shares precinct wire summaries—warning that bigger crews from Chicago are starting to eye Fairfield’s rail corridors.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_sal_broker',
        label: 'Rendezvous with South Docks broker Sal at the Half-Anchor lounge for street intel and gray-market leads.',
        hint: { kind: 'relationship', label: '1 Slot · Secret · Vigilante/Villain +4 · Sal +18, +$300' },
        effect: (s) => {
          spendHubSlot(s, 'social_sal');
          recordAlignmentAction(s, {
            axis: s.alignment.trueAlignment === 'villain' ? 'villain' : 'vigilante',
            amount: 4,
            visibility: 'secret',
            sceneId: 'hub_social_sal',
          });
          s.relationships.docksBroker = fairAdd(s.relationships.docksBroker, 18);
          s.money += 300;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 6);
          s.narrativeFeed.push(
            'Sal slides $300 across the booth for a tip on Sledge’s crew and remarks quietly that nobody has seen a real heavyweight since Knightmare vanished seven years ago.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_uha_liaison',
        label: 'Attend an informal rooftop check-in with a United Heroes Alliance (UHA) Midwest liaison passing through from Chicago.',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'relationship', label: '1 Slot · UHA Desk · Hero +5 · UHA Contact +20, Standing +12' },
        effect: (s) => {
          spendHubSlot(s, 'social_uha');
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 5,
            visibility: 'witnessed_uha',
            sceneId: 'hub_social_uha',
          });
          s.relationships.uhaContact = fairAdd(s.relationships.uhaContact, 20);
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, 12);
          s.narrativeFeed.push(
            'The UHA liaison doesn’t ask for your legal name—no registration, no leash—only offers an encrypted emergency beacon frequency if a disaster hits Fairfield faster than Chicago can scramble.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
