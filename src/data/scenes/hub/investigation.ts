import type { GameState } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import { addSkill, fairAdd, recordAlignmentAction } from '../../../engine/stats';
import { recordHiddenMemory } from '../../../engine/memory';
import { getHubTimeSnapshot } from '../../../engine/hubTime';
import { spendHubSlot } from './helpers';

function resolveLeadCash(state: GameState, baseAmount: number): number {
  const { leadCashPenalty } = getHubTimeSnapshot(state);
  const ledgerBonus = state.flags['ironjacks_ledger_found'] ? 150 : 0;
  return Math.max(100, baseAmount - leadCashPenalty) + ledgerBonus;
}

function describeForensicEdge(
  p: Parameters<NonNullable<SceneNode['onEnter']>>[0]['powers'],
): string {
  const edges: string[] = [];
  if (p.hasMaterialsMastery) edges.push('Materials Mastery (stress-fracture & alloy tracing)');
  if (p.hasInnateBiology) edges.push('Innate Biology (blood & chemical residue analysis)');
  if (p.hasInnateEngineering) edges.push('Innate Engineering (burner-phone & lock decryption)');
  if (p.hasPhotoMemory) edges.push('Photographic Memory (cross-referencing plates & manifests)');
  if (p.hasNightVision) edges.push('See in the Dark (unlit alley forensic sweep)');
  if (p.sixthSenseName) edges.push(`Danger Sixth Sense (${p.sixthSenseName})`);
  if (p.hasPrecognition) edges.push('Combat Precognition (timing courier routes)');
  return edges.join(', ');
}

export const HUB_INVESTIGATION_SCENES: Record<string, SceneNode> = {
  hub_investigate: {
    id: 'hub_investigate',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Investigation',
    heading: 'Investigate Fairfield Leads & Minds',
    paragraphs: (s) => {
      const clock = getHubTimeSnapshot(s);
      const lines = [
        'East Rail is buzzing after your clash with Sledge Kovac. Rumors say the Ironjacks are scrambling to relocate a stash of stolen hardware and cash before bigger Chicago crews move in.',
      ];
      if (clock.leadState === 'hot') {
        lines.push(
          'The trail is still hot tonight—their runners haven’t rotated drop houses yet, and corner diners are still loose-lipped.',
        );
      } else if (clock.leadState === 'cooling') {
        lines.push(
          'Trail Cooling: Because earlier evenings went elsewhere, the Ironjacks have already moved part of their stash (-$100 cash value on dead-drops) and tightened runner schedules.',
        );
      } else if (clock.leadState === 'burned') {
        lines.push(
          'Trail Burned: Your loud East Rail street op spooked the Ironjacks completely—their dock clerks have skipped town (bribery leads are gone) and the remaining cache has been thinned out (-$150 cash value).',
        );
      }
      lines.push(
        'Raw strength kicks down doors, but non-combat powers—mental intrusion, dream-walking, forensic insight, and sharp observation—open doors nobody else even sees. How will you investigate tonight?',
      );
      if (s.flags['ironjacks_ledger_found']) {
        lines.push(
          'Your recovered Ironjacks ledger gives you a direct head start on their runner routes (+$150 bonus value on completed leads).',
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'inv_dream_walk',
        label: 'Wait until 2:00 a.m. and slip into a sleeping Ironjacks courier’s dreams using Dream Manipulation.',
        visible: (s) => s.powers.hasDreamManipulation,
        hint: { kind: 'power', label: '1 Slot · Nighttime Dream-Walk (Zero Physical Trace)' },
        nextSceneId: 'hub_dream_walk',
      },
      {
        id: 'inv_telepathy_stakeout',
        label: 'Sit quietly in an East Rail corner diner and scan off-duty Ironjacks runners with Telepathy.',
        visible: (s) => s.powers.hasTelepathy,
        hint: { kind: 'power', label: '1 Slot · Neutral Mind Read · +$400, Journalism +8 & Supply Intel' },
        effect: (s) => {
          const payout = resolveLeadCash(s, 400);
          spendHubSlot(s, 'investigate_telepathy');
          s.money += payout;
          const gained = addSkill(s, 'journalism', 8);
          s.flags['ironjacks_supply_mapped'] = true;
          recordHiddenMemory(s, {
            id: 'hub_inv_telepathy_diner',
            subject: 'ironjacks',
            category: 'mental_intrusion',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'psychic',
            rumorChannels: [],
            summary: 'skimmed locker codes telepathically from off-duty Ironjacks runners',
            sceneId: 'hub_investigate',
          });
          s.narrativeFeed.push(
            `Over lukewarm coffee, you skim locker codes and shipment drop times straight from two nervous runners’ minds—recovering $${payout} from an unguarded dead-drop and boosting Journalism +${gained}!`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'inv_mind_control_interrogate',
        label: 'Corner a lone Ironjacks lookout in an alley and override his willpower with Mind Control to extract drop-house codes.',
        visible: (s) => s.powers.hasMindControl,
        hint: { kind: 'power', label: '1 Slot · Secret Villain +4 · +$750, +6 RP, Infamy +8' },
        effect: (s) => {
          const payout = resolveLeadCash(s, 750);
          spendHubSlot(s, 'investigate_mind_control');
          s.money += payout;
          s.resourcePoints += 6;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
          s.flags['ironjacks_supply_mapped'] = true;
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 4,
            visibility: 'secret',
            sceneId: 'hub_investigate_mind_control',
          });
          recordHiddenMemory(s, {
            id: 'hub_mind_controlled_lookout',
            subject: 'ironjacks',
            category: 'mental_intrusion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'psychic',
            rumorChannels: [],
            summary: 'mind-controlled a lone Ironjacks lookout for drop-house keys',
            sceneId: 'hub_investigate',
            rippleEcho:
              'An Ironjacks lookout wakes up behind a dumpster with empty pockets and a pounding migraine—swearing to his crew that somebody walked straight inside his head.',
          });
          s.narrativeFeed.push(
            `You strip away the lookout’s hesitation with a single psychic command. He hands over his keys and forgets your face—leaving you $${payout} and +6 Resource Points richer, with a quiet stain on your conscience.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'inv_emotion_witness',
        label: 'Use Emotion Manipulation to calm a terrified East Rail shopkeeper so they can share what they witnessed without panicking.',
        visible: (s) => s.powers.hasEmotionManipulation,
        hint: { kind: 'power', label: '1 Slot · Witnessed · Hero +4 · +$350, Public Trust +10, Halloway +8' },
        effect: (s) => {
          const payout = resolveLeadCash(s, 350);
          spendHubSlot(s, 'investigate_emotion');
          s.money += payout;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 10);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 8);
          s.flags['ironjacks_supply_mapped'] = true;
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_public',
            sceneId: 'hub_investigate_emotion',
          });
          recordHiddenMemory(s, {
            id: 'hub_inv_emotion_calm',
            subject: 'fairfield_streets',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['street', 'precinct'],
            summary: 'calmed a terrified East Rail shopkeeper to obtain clean Ironjacks truck plates',
            sceneId: 'hub_investigate',
          });
          s.narrativeFeed.push(
            `Your calm empathic wave steadies the witness’s trembling hands. They give you exact truck plates and a $${payout} neighborhood reward, and Detective Halloway notes the clean lead.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'inv_forensic_utility',
        label: (s) =>
          `Run a specialized forensic & technical sweep using ${describeForensicEdge(s.powers)}.`,
        visible: (s) =>
          s.powers.hasMaterialsMastery ||
          s.powers.hasInnateBiology ||
          s.powers.hasInnateEngineering ||
          s.powers.hasPhotoMemory ||
          s.powers.hasNightVision ||
          Boolean(s.powers.sixthSenseName) ||
          s.powers.hasPrecognition,
        hint: { kind: 'skill', label: '1 Slot · +$350, +10 Resource Points & +8 Matching Skill' },
        effect: (s) => {
          const payout = resolveLeadCash(s, 350);
          spendHubSlot(s, 'investigate_forensic');
          s.money += payout;
          s.resourcePoints += 10;
          s.flags['ironjacks_supply_mapped'] = true;

          const skillTarget =
            s.powers.hasMaterialsMastery || s.powers.hasInnateEngineering
              ? 'engineering'
              : s.powers.hasInnateBiology
                ? 'firstAid'
                : 'journalism';
          const gained = addSkill(s, skillTarget, 8);
          recordHiddenMemory(s, {
            id: 'hub_inv_forensic_sweep',
            subject: 'ironjacks',
            category: 'loyalty',
            visibility: 'rumored',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: ['precinct', 'news'],
            summary: 'reconstructed the Ironjacks hidden rail transfer through forensic analysis',
            sceneId: 'hub_investigate',
          });
          s.narrativeFeed.push(
            `Using ${describeForensicEdge(s.powers)}, you reconstruct the Ironjacks’ hidden rail transfer—salvaging +10 Resource Points, $${payout}, and boosting ${skillTarget} +${gained}!`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'inv_street_legwork',
        label: 'Work the block the old-fashioned way—check security sightlines, talk to night clerks, and piece together receipts.',
        hint: { kind: 'skill', label: '1 Slot · +$250, Journalism +6, Law +4' },
        effect: (s) => {
          const payout = resolveLeadCash(s, 250);
          spendHubSlot(s, 'investigate_legwork');
          s.money += payout;
          const j = addSkill(s, 'journalism', 6);
          const l = addSkill(s, 'law', 4);
          s.flags['ironjacks_supply_mapped'] = true;
          recordHiddenMemory(s, {
            id: 'hub_inv_street_legwork',
            subject: 'fairfield_streets',
            category: 'loyalty',
            visibility: 'rumored',
            sentiment: 'neutral',
            method: 'forensics',
            rumorChannels: ['street'],
            summary: 'worked East Rail night clerks and receipts to trace Ironjacks manifests',
            sceneId: 'hub_investigate',
          });
          s.narrativeFeed.push(
            `Patient legwork around East Rail turns up a discarded manifest (+$${payout}, Journalism +${j}, Law +${l}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'inv_bribe_informant',
        label: 'Slip $150 to a nervous Ironjacks dock clerk at the corner diner to buy their complete delivery schedule.',
        selectable: (s) => getHubTimeSnapshot(s).leadState !== 'burned' && s.money >= 150,
        disabledReason: (s) =>
          getHubTimeSnapshot(s).leadState === 'burned'
            ? 'Lead Burned — Ironjacks pulled their dock clerks off the street after your loud East Rail op.'
            : 'Needs $150.',
        hint: (s) => ({
          kind: 'cost',
          label:
            getHubTimeSnapshot(s).leadState === 'burned'
              ? 'Unavailable — Clerk Skipped Town'
              : '1 Slot · Bribery · -$150 -> +$450, +4 RP, Pragmatic +5',
        }),
        effect: (s) => {
          const payout = resolveLeadCash(s, 450);
          spendHubSlot(s, 'investigate_bribe');
          s.money -= 150;
          s.money += payout;
          s.resourcePoints += 4;
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -5);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 6);
          s.flags['ironjacks_supply_mapped'] = true;
          recordHiddenMemory(s, {
            id: 'hub_inv_bribed_clerk',
            subject: 'ironjacks',
            category: 'deception',
            visibility: 'rumored',
            sentiment: 'uneasy',
            method: 'bribery',
            rumorChannels: ['underworld', 'street'],
            summary: 'bribed an Ironjacks dock clerk at a corner diner for their delivery schedule',
            sceneId: 'hub_investigate',
            rippleEcho:
              'Word slips down South Docks that somebody bought an Ironjacks manifest over pie and coffee—making every runner look sideways at the crew’s bookkeeper.',
          });
          s.narrativeFeed.push(
            `The clerk slides a folded carbon manifest under his saucer in exchange for your $150—leading you straight to an unguarded drop (+$${payout}, +4 Resource Points).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'inv_persuade_witness',
        label: 'Sit patiently with a frightened East Rail shopkeeper and talk them into trusting you with the Ironjacks’ truck plates.',
        hint: { kind: 'relationship', label: '1 Slot · Persuasion · +$300, Public Trust +8, Kind +6' },
        effect: (s) => {
          const payout = resolveLeadCash(s, 300);
          spendHubSlot(s, 'investigate_persuade');
          s.money += payout;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 8);
          s.personality.kind = fairAdd(s.personality.kind, 6);
          s.personality.openness = fairAdd(s.personality.openness, 5);
          s.flags['ironjacks_supply_mapped'] = true;
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_public',
            sceneId: 'hub_investigate_persuade',
          });
          recordHiddenMemory(s, {
            id: 'hub_inv_persuaded_clerk',
            subject: 'fairfield_streets',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['street', 'precinct'],
            summary: 'persuaded a frightened East Rail shopkeeper to share Ironjacks truck plates voluntarily',
            sceneId: 'hub_investigate',
            rippleEcho:
              'Shopkeepers along 9th Street quietly pass word that the newcomer actually listened instead of barking orders—earning a notebook full of license plates.',
          });
          s.narrativeFeed.push(
            `No threats, no powers—just patience and honesty. The shopkeeper hands over three license plates and a grateful $${payout} neighborhood tip pool.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'inv_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_dream_walk: {
    id: 'hub_dream_walk',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Dream-Walk',
    heading: 'Architecture of Sleep',
    paragraphs: () => [
      'At 2:15 a.m., rain drumming against East Rail tenement windows, you close your eyes and drift smoothly into the REM haze of an Ironjacks runner asleep three blocks away.',
      'His dreamscape is a tilted freight yard painted in sodium orange—every crate labeled with real drop-house codes his waking mind is too paranoid to write down. Nobody will ever know you were here unless you reach deeper and bend the dream itself.',
    ],
    choices: [
      {
        id: 'dream_silent_eavesdrop',
        label: 'Observe quietly without altering his mind—memorize the supply routes and slip back out before he wakes.',
        hint: { kind: 'power', label: '1 Slot · Morally Neutral · +$550, +8 RP, Journalism +6' },
        effect: (s) => {
          const payout = resolveLeadCash(s, 550);
          spendHubSlot(s, 'dream_walk_eavesdrop');
          s.money += payout;
          s.resourcePoints += 8;
          const gained = addSkill(s, 'journalism', 6);
          s.flags['ironjacks_supply_mapped'] = true;
          s.flags['dream_walked'] = true;
          recordHiddenMemory(s, {
            id: 'hub_dream_eavesdropped',
            subject: 'ironjacks',
            category: 'deception',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'psychic',
            rumorChannels: [],
            summary: 'eavesdropped silently inside an Ironjacks courier’s dream',
            sceneId: 'hub_dream_walk',
          });
          s.narrativeFeed.push(
            `You withdraw cleanly before dawn—walking straight to the unguarded rail cache you saw in his dream for $${payout}, +8 Resource Points, and Journalism +${gained}. Zero witnesses, zero traces.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'dream_plant_suggestion',
        label: 'Reshape his dream—planting a subtle subconscious compulsion to leave the Ironjacks’ main lockbox unlatched tomorrow night.',
        hint: { kind: 'path', label: '1 Slot · Secret Villain +5 · +$900, +10 RP (Zero Public Trace)' },
        effect: (s) => {
          const payout = resolveLeadCash(s, 900);
          spendHubSlot(s, 'dream_walk_suggest');
          s.money += payout;
          s.resourcePoints += 10;
          s.flags['ironjacks_supply_mapped'] = true;
          s.flags['dream_walked'] = true;
          recordHiddenMemory(s, {
            id: 'hub_dream_eavesdropped',
            subject: 'ironjacks',
            category: 'deception',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'psychic',
            rumorChannels: [],
            summary: 'eavesdropped silently inside an Ironjacks courier’s dream',
            sceneId: 'hub_dream_walk',
          });
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 5,
            visibility: 'secret',
            sceneId: 'hub_dream_walk_suggest',
          });
          recordHiddenMemory(s, {
            id: 'hub_dream_planted_suggestion',
            subject: 'ironjacks',
            category: 'mental_intrusion',
            visibility: 'secret',
            sentiment: 'negative',
            method: 'psychic',
            rumorChannels: [],
            summary: 'planted a subconscious dream compulsion to leave a lockbox unlatched',
            sceneId: 'hub_dream_walk',
            rippleEcho:
              'A young Ironjacks courier stares at an unbolted padlock he has no memory of leaving open—terrified of what his bosses will do when they find the empty locker.',
          });
          s.personality.kind = fairAdd(s.personality.kind, -6);
          s.narrativeFeed.push(
            `The next night, the runner leaves the lockbox latch unbolted without even knowing why. You clear $${payout} and +10 Resource Points effortlessly—crossing an invisible ethical line only you know about.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'dream_back',
        label: 'Pull back and return to the Investigation menu.',
        nextSceneId: 'hub_investigate',
      },
    ],
  },
};
