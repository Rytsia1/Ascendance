import type { SceneNode } from '../../../types/scene';
import { addSkill, fairAdd, recordAlignmentAction } from '../../../engine/stats';
import { recordHiddenMemory } from '../../../engine/memory';
import { spendHubSlot } from './helpers';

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
      const lines = [
        'East Rail is buzzing after your clash with Sledge Kovac. Rumors say the Ironjacks are scrambling to relocate a stash of stolen hardware and cash before bigger Chicago crews move in.',
        'Raw strength kicks down doors, but non-combat powers—mental intrusion, dream-walking, forensic insight, and sharp observation—open doors nobody else even sees. How will you investigate tonight?',
      ];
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
          spendHubSlot(s, 'investigate_telepathy');
          const bonus = s.flags['ironjacks_ledger_found'] ? 150 : 0;
          s.money += 400 + bonus;
          const gained = addSkill(s, 'journalism', 8);
          s.flags['ironjacks_supply_mapped'] = true;
          s.narrativeFeed.push(
            `Over lukewarm coffee, you skim locker codes and shipment drop times straight from two nervous runners’ minds—recovering $${400 + bonus} from an unguarded dead-drop and boosting Journalism +${gained}!`,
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
          spendHubSlot(s, 'investigate_mind_control');
          const bonus = s.flags['ironjacks_ledger_found'] ? 150 : 0;
          s.money += 750 + bonus;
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
            sceneId: 'hub_investigate',
            rippleEcho:
              'An Ironjacks lookout wakes up behind a dumpster with empty pockets and a pounding migraine—swearing to his crew that somebody walked straight inside his head.',
          });
          s.narrativeFeed.push(
            `You strip away the lookout’s hesitation with a single psychic command. He hands over his keys and forgets your face—leaving you $${750 + bonus} and +6 Resource Points richer, with a quiet stain on your conscience.`,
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
          spendHubSlot(s, 'investigate_emotion');
          const bonus = s.flags['ironjacks_ledger_found'] ? 150 : 0;
          s.money += 350 + bonus;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 10);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 8);
          s.flags['ironjacks_supply_mapped'] = true;
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_public',
            sceneId: 'hub_investigate_emotion',
          });
          s.narrativeFeed.push(
            `Your calm empathic wave steadies the witness’s trembling hands. They give you exact truck plates and a $${350 + bonus} neighborhood reward, and Detective Halloway notes the clean lead.`,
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
          spendHubSlot(s, 'investigate_forensic');
          const bonus = s.flags['ironjacks_ledger_found'] ? 150 : 0;
          s.money += 350 + bonus;
          s.resourcePoints += 10;
          s.flags['ironjacks_supply_mapped'] = true;

          const skillTarget =
            s.powers.hasMaterialsMastery || s.powers.hasInnateEngineering
              ? 'engineering'
              : s.powers.hasInnateBiology
                ? 'firstAid'
                : 'journalism';
          const gained = addSkill(s, skillTarget, 8);
          s.narrativeFeed.push(
            `Using ${describeForensicEdge(s.powers)}, you reconstruct the Ironjacks’ hidden rail transfer—salvaging +10 Resource Points, $${350 + bonus}, and boosting ${skillTarget} +${gained}!`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'inv_street_legwork',
        label: 'Work the block the old-fashioned way—check security sightlines, talk to night clerks, and piece together receipts.',
        hint: { kind: 'skill', label: '1 Slot · +$250, Journalism +6, Law +4' },
        effect: (s) => {
          spendHubSlot(s, 'investigate_legwork');
          const bonus = s.flags['ironjacks_ledger_found'] ? 150 : 0;
          s.money += 250 + bonus;
          const j = addSkill(s, 'journalism', 6);
          const l = addSkill(s, 'law', 4);
          s.flags['ironjacks_supply_mapped'] = true;
          s.narrativeFeed.push(
            `Patient legwork around East Rail turns up a discarded manifest (+$${250 + bonus}, Journalism +${j}, Law +${l}).`,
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
          spendHubSlot(s, 'dream_walk_eavesdrop');
          const bonus = s.flags['ironjacks_ledger_found'] ? 150 : 0;
          s.money += 550 + bonus;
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
            sceneId: 'hub_dream_walk',
          });
          s.narrativeFeed.push(
            `You withdraw cleanly before dawn—walking straight to the unguarded rail cache you saw in his dream for $${550 + bonus}, +8 Resource Points, and Journalism +${gained}. Zero witnesses, zero traces.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'dream_plant_suggestion',
        label: 'Reshape his dream—planting a subtle subconscious compulsion to leave the Ironjacks’ main lockbox unlatched tomorrow night.',
        hint: { kind: 'path', label: '1 Slot · Secret Villain +5 · +$900, +10 RP (Zero Public Trace)' },
        effect: (s) => {
          spendHubSlot(s, 'dream_walk_suggest');
          const bonus = s.flags['ironjacks_ledger_found'] ? 150 : 0;
          s.money += 900 + bonus;
          s.resourcePoints += 10;
          s.flags['ironjacks_supply_mapped'] = true;
          s.flags['dream_walked'] = true;
          recordHiddenMemory(s, {
            id: 'hub_dream_eavesdropped',
            subject: 'ironjacks',
            category: 'deception',
            visibility: 'secret',
            sentiment: 'neutral',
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
            sceneId: 'hub_dream_walk',
            rippleEcho:
              'A young Ironjacks courier stares at an unbolted padlock he has no memory of leaving open—terrified of what his bosses will do when they find the empty locker.',
          });
          s.personality.kind = fairAdd(s.personality.kind, -6);
          s.narrativeFeed.push(
            `The next night, the runner leaves the lockbox latch unbolted without even knowing why. You clear $${900 + bonus} and +10 Resource Points effortlessly—crossing an invisible ethical line only you know about.`,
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
