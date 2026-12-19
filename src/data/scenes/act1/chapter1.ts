import type { SceneNode } from '../../../types/scene';
import {
  addSkill,
  evaluateChapterCheckpoint,
  fairAdd,
  getDeceasedFamilyMembers,
  getLivingFamilyMembers,
  recordAlignmentAction,
} from '../../../engine/stats';
import { formatAlignmentName, getIdentityTensionProfile } from '../../../engine/alignment';
import { recordHiddenMemory, selectUnseenRipples } from '../../../engine/memory';
import {
  getUtilityPowerBeat,
  hasSuperEyesight,
} from '../utilityPowerReactivity';
import { buildInterludeFalloutSummary } from '../../../engine/hubTime';
import { buildPostDefeatChoices } from '../../../engine/combat';
import {
  buildAftermathPersonalityChoices,
  buildBodegaPersonalityChoices,
  buildSledgePersonalityChoices,
  getAftermathVoiceLine,
  getBodegaVoiceLine,
  getCh1StartVoiceLine,
  getEndSummaryVoiceLine,
  getSledgeVoiceLine,
} from '../../../engine/personalityVoice';
import {
  getBodegaAppearanceAndHeritageLine,
  getBodegaProfileChoice,
  getFieldSilhouetteParagraph,
  getHallowayAftermathProfileLine,
  getHallowayProfileChoice,
  getIdentityDescriptor,
  getOriginReactivity,
  getRadioVisualDescription,
  getSledgeAppearanceAndHeritageLine,
  getSledgeProfileChoice,
  isUnmasked,
} from '../characterReactivity';

export const CHAPTER1_SCENES: Record<string, SceneNode> = {
  ch1_start: {
    id: 'ch1_start',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Cold Rain Over East Rail',
    isCheckpoint: true,
    heading: 'The First Real Night',
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const deceased = getDeceasedFamilyMembers(s);

      const morningLine =
        living.length > 0
          ? `Your phone buzzes beside your coffee mug—a morning text from ${living[0].firstName}: "Stay off East Rail after dark if you can. Word is the Ironjacks have a powered heavy leaning on the corner shops again. Text me when you get home." You type back a quick "I will" and lock the screen, glancing at your ${s.civilian.costumeSummary.toLowerCase()} stuffed inside the hall closet.`
          : `Rain taps against the blinds of your ${s.civilian.apartment}. On the dresser sits a faded photograph of ${deceased.map((d) => d.firstName).join(', ')}—four faces that still make the room feel too wide. Beside the radio, your ${s.civilian.costumeSummary.toLowerCase()} lies folded and ready.`;

      const origin = getOriginReactivity(s);
      const lines = [
        morningLine,
        'Fairfield City sits forty minutes outside Chicago—close enough to catch big-city freight and spillover gangs, far enough that the United Heroes Alliance rarely drops by unless a skyscraper is falling. Lately, a local crew called the Ironjacks has stopped using crowbars and started using an enforcer named Rusk "Sledge" Kovac, rumored to have found a scrap of Magliblirium years ago.',
      ];
      if (origin) {
        lines.push(origin.ch1ReadyTell);
      }
      lines.push(
        getCh1StartVoiceLine(s),
        'Three months of solitary practice are over. Tonight, the storm clouds roll in off Lake Michigan, and East Rail is waiting.',
      );
      return lines;
    },
    choices: [
      {
        id: 'ch1_head_out_careful',
        label: (s) =>
          isUnmasked(s)
            ? `Head out as ${s.civilian.alias}—bare-faced—tune a pocket scanner to Fairfield PD, and scout East Rail methodically.`
            : 'Suit up as your alias, tune a pocket scanner to Fairfield PD, and scout East Rail methodically.',
        hint: { kind: 'stat', label: 'Cautious +6, Journalism +4' },
        effect: (s) => {
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          addSkill(s, 'journalism', 4);
        },
        nextSceneId: 'ch1_patrol_start',
      },
      {
        id: 'ch1_head_out_direct',
        label: (s) =>
          isUnmasked(s)
            ? 'Pull on your coat and head straight for East Rail without a mask—the Ironjacks only understand people who show up uninvited.'
            : 'Pull on your mask and head straight for East Rail—the Ironjacks only understand people who show up uninvited.',
        hint: { kind: 'stat', label: 'Aggressive +6, Fighting +4' },
        effect: (s) => {
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          addSkill(s, 'fighting', 4);
        },
        nextSceneId: 'ch1_patrol_start',
      },
    ],
  },

  ch1_patrol_start: {
    id: 'ch1_patrol_start',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Cold Rain Over East Rail',
    heading: 'East Rail After Midnight',
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        `Cold rain beads across your ${s.civilian.costumeSummary.toLowerCase()} as you move along the rusted steel elevated tracks cutting through East Rail. Sodium streetlights buzz over shuttered storefronts and wet brick alleys.`,
        getFieldSilhouetteParagraph(s),
      ];
      if (origin) {
        lines.push(origin.ch1RainTell);
      }
      lines.push(
        'Two blocks ahead, shouting echoes from the delivery lane behind Alvarez’s Bodega—followed by the sharp crack of a crate splintering against concrete.',
      );
      return lines;
    },
    choices: [
      {
        id: 'patrol_aerial_or_speed',
        label: 'Close the distance from above or in a blur of superhuman speed to survey the whole alley first.',
        visible: (s) =>
          s.powers.hasFlight ||
          s.powers.hasWebSling ||
          s.powers.hasWallClimb ||
          s.powers.hasTeleport ||
          s.powers.speedMultiplier >= 2,
        hint: { kind: 'power', label: 'Mobility Advantage · Cautious +5' },
        effect: (s) => {
          s.personality.cautious = fairAdd(s.personality.cautious, 5);
          s.flags['ch1_had_recon_edge'] = true;
          s.narrativeFeed.push(
            `You ${s.powers.propulsionVerb} into position above the delivery lane unseen.`,
          );
        },
        nextSceneId: 'ch1_bodega_dilemma',
      },
      {
        id: 'patrol_senses_or_stealth',
        label: 'Use heightened senses, invisibility, or psychic awareness to read the threat before stepping into the light.',
        visible: (s) =>
          Boolean(s.powers.sixthSenseName) ||
          s.powers.hasNightVision ||
          s.powers.hasPrecognition ||
          s.powers.hasTelepathy ||
          Boolean(s.powers.invisibilityName),
        hint: { kind: 'power', label: 'Perception Advantage · Cautious +5' },
        effect: (s) => {
          s.personality.cautious = fairAdd(s.personality.cautious, 5);
          s.flags['ch1_had_recon_edge'] = true;
          s.narrativeFeed.push(
            'Before you even turn the corner, you count two nervous gunmen, one terrified grocer, and a much heavier footstep approaching from the rail embankment.',
          );
        },
        nextSceneId: 'ch1_bodega_dilemma',
      },
      {
        id: 'patrol_street_approach',
        label: 'Step straight into the mouth of the alley so they have to look at you instead of the shopkeeper.',
        hint: { kind: 'stat', label: 'Direct Entry · Aggressive +4' },
        effect: (s) => {
          s.personality.aggressive = fairAdd(s.personality.aggressive, 4);
        },
        nextSceneId: 'ch1_bodega_dilemma',
      },
    ],
  },

  ch1_bodega_dilemma: {
    id: 'ch1_bodega_dilemma',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Cold Rain Over East Rail',
    heading: 'Alvarez’s Bodega',
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        'Behind the dumpsters, elderly grocer Mateo Alvarez clutches his ribs beside spilled produce crates. Two Ironjacks collectors stand over him: Frankie Delgado, a scarred veteran waving a tire iron, and a kid barely out of high school holding a trembling .38 revolver.',
        '"Toby, grab the register envelope!" Frankie barks. The kid—Toby—barely meets Mr. Alvarez’s eyes. "Mr. Alvarez, I’m sorry—my mom’s dialysis bill hit collections, they said one week of runs and I’m square—"',
        `Before Frankie can swing again, both of them spot ${s.civilian.alias} stepping out of the rain. ${getBodegaAppearanceAndHeritageLine(s)}`,
      ];
      if (origin) {
        lines.push(origin.bodegaAuraLine);
      }
      const bodegaUtilityBeat = getUtilityPowerBeat(s, 'ch1_bodega');
      if (bodegaUtilityBeat) {
        lines.push(bodegaUtilityBeat);
      }
      lines.push(
        getBodegaVoiceLine(s),
        'Eyewitnesses are watching from the bodega doorway—how do you handle them?',
      );
      return lines;
    },
    choices: [
      {
        id: 'bodega_empathic_defuse',
        label: 'Use Telepathy or Emotion Manipulation to calm Toby’s panic and rattle Frankie’s nerve before a single blow lands.',
        visible: (s) => s.powers.hasEmotionManipulation || s.powers.hasTelepathy,
        hint: { kind: 'power', label: 'Mental Non-Combat · Witnessed · Hero +8, Kind +12' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 8,
            visibility: 'witnessed_public',
            sceneId: 'ch1_bodega_dilemma',
          });
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 12);
          s.personality.kind = fairAdd(s.personality.kind, 12);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 10);
          s.flags['ch1_spared_toby'] = true;
          recordHiddenMemory(s, {
            id: 'ch1_toby_empathic_calm',
            subject: 'toby',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['street'],
            summary: 'de-escalated the bodega holdup without a single blow',
            sceneId: 'ch1_bodega_dilemma',
            rippleEcho:
              'In a narrow East Rail kitchenette, a nineteen-year-old kid keeps an unloaded receipt folded in his jacket pocket, still wondering how a stranger in the rain knew how terrified he was.',
          });
          s.narrativeFeed.push(
            'You steady Toby’s racing pulse and cut straight through Frankie’s bluster. Both drop their weapons in stunned silence while Mr. Alvarez exhales in relief.',
          );
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      {
        id: 'bodega_mind_override',
        label: 'Seize both Ironjacks’ minds with Mind Control and order them to drop their weapons and walk away without looking back.',
        visible: (s) => s.powers.hasMindControl,
        hint: { kind: 'power', label: 'Mind Control · Secret Vigilante +5 · Clean Disarm' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 5,
            visibility: 'secret',
            sceneId: 'ch1_bodega_dilemma',
          });
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.flags['ch1_spared_toby'] = true;
          recordHiddenMemory(s, {
            id: 'ch1_toby_mind_wiped',
            subject: 'alvarez',
            category: 'mental_intrusion',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'psychic',
            rumorChannels: ['street'],
            summary: 'seized both bodega collectors’ minds in plain sight',
            sceneId: 'ch1_bodega_dilemma',
            rippleEcho:
              'Behind Alvarez’s locked shutter, the old grocer checks the alley twice before turning off the sign—grateful for the rescue, yet unable to shake the hollow look in those two boys’ eyes as they walked away.',
          });
          s.narrativeFeed.push(
            'Both men go glassy-eyed, set the tire iron and revolver gently on the wet concrete, and march silently down the alley. Mr. Alvarez watches you with gratitude—and a faint shiver.',
          );
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      {
        id: 'bodega_utility_precision',
        label: (s) =>
          s.powers.hasPhotoMemory
            ? 'Call out the St. Jude Dialysis slip in Toby’s pocket and Frankie’s Precinct 4 sheet verbatim—freezing both men while you take the uncocked .38 cleanly.'
            : s.powers.hasInnateBiology
              ? 'Read Frankie’s bad left knee and Toby’s racing pulse—drop Frankie with one surgical nerve counter and steady Toby long enough to take the gun.'
              : 'Use your heightened precision senses to step inside Frankie’s swing on the oil slick and strip Toby’s uncocked .38 without hurting the kid.',
        visible: (s) =>
          s.powers.hasPhotoMemory ||
          s.powers.hasInnateBiology ||
          s.powers.hasPrecognition ||
          s.powers.hasMaterialsMastery ||
          s.powers.hasInnateEngineering ||
          hasSuperEyesight(s),
        hint: { kind: 'power', label: 'Cognitive / Sensory Disarm · Hero +8, Public Trust +10, Journalism +4' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 8,
            visibility: 'witnessed_public',
            sceneId: 'ch1_bodega_dilemma',
          });
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 10);
          s.personality.kind = fairAdd(s.personality.kind, 10);
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          addSkill(s, 'journalism', 4);
          s.flags['ch1_spared_toby'] = true;
          recordHiddenMemory(s, {
            id: 'ch1_toby_spared_clean',
            subject: 'toby',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: ['street'],
            summary: 'disarmed Toby cleanly with surgical precision and sent him home to his mother',
            sceneId: 'ch1_bodega_dilemma',
            rippleEcho:
              'Behind Alvarez’s counter, two witnesses still argue over how you called out Toby’s clinic slip and dropped Frankie before a single shot ever went off.',
          });
          s.narrativeFeed.push(
            'Frankie hits the wet concrete in one clean sweep before he finishes turning. Toby stares at you in pale disbelief—handing over the .38 without a fight and sprinting home into the rain.',
          );
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      {
        id: 'bodega_protect_restraint',
        label: 'Intervene cleanly—knock Frankie out cold, take Toby’s gun without breaking his arm, and tell the kid to get out while he still has a life.',
        hint: { kind: 'path', label: 'Witnessed by Citizens · Hero +8, Public Trust +10, Kind +10' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 8,
            visibility: 'witnessed_public',
            sceneId: 'ch1_bodega_dilemma',
          });
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 10);
          s.personality.kind = fairAdd(s.personality.kind, 10);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 10);
          s.flags['ch1_spared_toby'] = true;
          recordHiddenMemory(s, {
            id: 'ch1_toby_spared_clean',
            subject: 'toby',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['street'],
            summary: 'disarmed Toby cleanly and told him to get his life back',
            sceneId: 'ch1_bodega_dilemma',
            rippleEcho:
              'Somewhere off 11th Street, a nineteen-year-old boy who expected to wake up in county lockup instead sits beside his mother’s clinic bed—remembering the masked stranger who told him to run.',
          });
          s.narrativeFeed.push(
            'Toby drops the revolver and sprints into the night with tears in his eyes while Mr. Alvarez scrambles behind shelter.',
          );
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      {
        id: 'bodega_brutal_warning',
        label: 'Make an example of them—snap Frankie’s wrist, slam Toby against the brick, and make sure neither ever steps foot on East Rail again.',
        hint: { kind: 'path', label: 'Witnessed by Citizens · Vigilante +8, Harsh +8' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 8,
            visibility: 'witnessed_public',
            sceneId: 'ch1_bodega_dilemma',
          });
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 6);
          s.personality.kind = fairAdd(s.personality.kind, -8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -8);
          recordHiddenMemory(s, {
            id: 'ch1_toby_brutalized',
            subject: 'toby',
            category: 'cruelty',
            visibility: 'witnessed',
            sentiment: 'negative',
            method: 'violence',
            rumorChannels: ['street', 'underworld'],
            summary: 'made a brutal example of Frankie and Toby behind Alvarez’s Bodega',
            sceneId: 'ch1_bodega_dilemma',
            rippleEcho:
              'At Fairfield General’s triage desk, two bruised runners give fake names and refuse to speak above a whisper—spreading a cold rumor down East Rail that the new mask doesn’t care who begs.',
          });
          s.narrativeFeed.push(
            'Both collectors crawl backward through the puddles—terrified of you, even as Mr. Alvarez stares in uneasy silence.',
          );
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      {
        id: 'bodega_claim_cut',
        label: 'Drop Frankie, pocket the register envelope ($250), and tell Mr. Alvarez and Toby that East Rail pays protection to you now.',
        hint: { kind: 'path', label: 'Witnessed by Citizens · Villain +8, +$250, Public Trust -10' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 8,
            visibility: 'witnessed_public',
            sceneId: 'ch1_bodega_dilemma',
          });
          s.money += 250;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 12);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, -10);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -12);
          s.personality.openness = fairAdd(s.personality.openness, -8);
          s.flags['ch1_extorted_bodega'] = true;
          recordHiddenMemory(s, {
            id: 'ch1_alvarez_extorted',
            subject: 'alvarez',
            category: 'extortion',
            visibility: 'witnessed',
            sentiment: 'negative',
            method: 'intimidation',
            rumorChannels: ['street', 'underworld', 'precinct'],
            summary: 'claimed Alvarez’s register envelope and demanded East Rail protection money',
            sceneId: 'ch1_bodega_dilemma',
            rippleEcho:
              'Mateo Alvarez quietly installs a second deadbolt on his delivery door, telling neighbors only that East Rail didn’t lose a gang last night—it traded one.',
          });
          s.narrativeFeed.push(
            'You pocket the $250 envelope. Mr. Alvarez shrinks back against the shutter, realizing the Ironjacks are not the only predator in East Rail.',
          );
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      {
        id: 'bodega_origin_dialogue',
        label: (s) => getOriginReactivity(s)?.bodegaExclusive.choiceLabel ?? '',
        hint: (s) => {
          const origin = getOriginReactivity(s);
          return origin
            ? { kind: 'origin', label: origin.bodegaExclusive.hintLabel }
            : undefined;
        },
        visible: (s) => Boolean(getOriginReactivity(s)) && !s.flags['ch1_bodega_origin_beat'],
        effect: (s) => {
          const origin = getOriginReactivity(s);
          if (!origin) return;
          s.flags['ch1_bodega_origin_beat'] = true;
          s.narrativeFeed.push(origin.bodegaExclusive.reaction);
        },
        nextSceneId: 'ch1_bodega_dilemma',
      },
      {
        id: 'bodega_profile_dialogue',
        label: (s) => getBodegaProfileChoice(s).choiceLabel,
        hint: (s) => ({ kind: 'background', label: getBodegaProfileChoice(s).hintLabel }),
        visible: (s) => !s.flags['ch1_bodega_profile_beat'],
        effect: (s) => {
          s.flags['ch1_bodega_profile_beat'] = true;
          s.narrativeFeed.push(getBodegaProfileChoice(s).reaction);
        },
        nextSceneId: 'ch1_bodega_dilemma',
      },
      ...buildBodegaPersonalityChoices(),
    ],
  },

  ch1_sledge_standoff: {
    id: 'ch1_sledge_standoff',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Cold Rain Over East Rail',
    heading: 'Rusk "Sledge" Kovac',
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const introTerm =
        getIdentityDescriptor(s).charAt(0).toUpperCase() + getIdentityDescriptor(s).slice(1);
      const lines = [
        'A heavy chain-link gate screeches open at the far end of the delivery lane. Stepping out from under the rusted rail overpass is a broad-shouldered man in a rain-darkened dock coat, a stuffed canvas cash duffel slung over one shoulder.',
        'Rusk "Sledge" Kovac flexes his knuckles; pale mineral striations—faint gray veins left by his Magliblirium awakening years ago—harden across his forearms like rebar under skin. He sets the duffel gently atop a steel drum.',
        `"${introTerm} in East Rail," Sledge rumbles, spitting into the puddle. "Don't know who you think you are, ${s.civilian.alias}, and I don't care if the UHA sent you or if you're trying to muscle in. Either walk off my block right now, or see how well your ribs hold up."`,
        getSledgeAppearanceAndHeritageLine(s),
      ];
      if (origin) {
        lines.push(origin.sledgePrejudice);
      }
      const sledgeUtilityBeat = getUtilityPowerBeat(s, 'ch1_sledge');
      if (sledgeUtilityBeat) {
        lines.push(sledgeUtilityBeat);
      }
      lines.push(getSledgeVoiceLine(s));
      return lines;
    },
    choices: [
      {
        id: 'sledge_engage_combat',
        label: 'Stand your ground and fight Sledge Kovac right here in the rain!',
        hint: { kind: 'path', label: 'Turn-Based Combat vs. Rusk "Sledge" Kovac' },
        nextSceneId: 'ch1_sledge_combat',
      },
      {
        id: 'sledge_mental_or_bluff',
        label: 'Use telepathy, mind control, or sheer cold nerve to convince Sledge that Fairfield PD tactical units are already boxing the block.',
        visible: (s) =>
          s.powers.hasTelepathy ||
          s.powers.hasMindControl ||
          s.attributes.psyche >= 35 ||
          s.personality.charismatic >= 60,
        hint: { kind: 'power', label: 'Unwitnessed Parley · Vigilante +5 (Secret)' },
        effect: (s) => {
          s.flags['sledge_parleyed'] = true;
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 5,
            visibility: 'secret',
            sceneId: 'ch1_sledge_standoff',
          });
          s.personality.charismatic = fairAdd(s.personality.charismatic, 8);
          s.narrativeFeed.push(
            'You read Sledge’s hesitation—he already has two outstanding warrants—and rattle his certainty before a single punch lands.',
          );
        },
        nextSceneId: 'ch1_sledge_parley',
      },
      {
        id: 'sledge_underworld_deal',
        label: 'Offer Sledge a quiet back-alley deal: leave the duffel, tell the Ironjacks these blocks answer to you, and nobody leaves in an ambulance.',
        hint: { kind: 'path', label: 'Unwitnessed Deal · Villain +6 (Secret), Infamy +10' },
        effect: (s) => {
          s.flags['sledge_parleyed'] = true;
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 6,
            visibility: 'secret',
            sceneId: 'ch1_sledge_standoff',
          });
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, 6);
          recordHiddenMemory(s, {
            id: 'ch1_sledge_secret_deal',
            subject: 'sledge',
            category: 'deception',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'bribery',
            rumorChannels: [],
            summary: 'cut a quiet back-alley territorial deal with Sledge Kovac',
            sceneId: 'ch1_sledge_standoff',
            rippleEcho:
              'Beneath the South Docks trestles, Sledge Kovac nurses a glass of cheap rye and quietly passes word to his lieutenants that the new mask in East Rail is willing to talk business.',
          });
          s.narrativeFeed.push(
            'Sledge weighs your posture against the distant whine of sirens and decides pride isn’t worth another five years in state prison. Nobody else hears the bargain.',
          );
        },
        nextSceneId: 'ch1_sledge_parley',
      },
      {
        id: 'sledge_utility_edge',
        label: (s) =>
          s.powers.hasPhotoMemory
            ? 'Read the faded freight-locker stencil right off Sledge’s duffel and quote his Track 4 collection route back at him.'
            : s.powers.hasMaterialsMastery
              ? 'Point straight at the hairline stress seam across Sledge’s hardened right wrist: "Your mineral plate cracks when you swing wide."'
              : s.powers.hasInnateBiology
                ? 'Call out the tight hitch in Sledge’s breathing under his hardened skin: "Twenty seconds at full plate and your lungs burn out."'
                : 'Call out Sledge’s telegraphed right-hook footwork before he even shifts weight.',
        visible: (s) =>
          !s.flags['ch1_sledge_utility_used'] &&
          (s.powers.hasPhotoMemory ||
            s.powers.hasMaterialsMastery ||
            s.powers.hasInnateBiology ||
            s.powers.hasPrecognition ||
            Boolean(s.powers.sixthSenseName) ||
            s.powers.hasInnateEngineering ||
            hasSuperEyesight(s)),
        hint: { kind: 'power', label: 'Tactical Read · Journalism +5 · Rattles Sledge Before Clash' },
        effect: (s) => {
          s.flags['ch1_sledge_utility_used'] = true;
          s.flags['sledge_utility_read'] = true;
          addSkill(s, 'journalism', 5);
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
          s.narrativeFeed.push(
            'Sledge’s heavy shoulders stiffen for one telling second, his eyes narrowing over the steel drum. "Who the hell briefed you?" he growls—suddenly far less eager to rush you blindly.',
          );
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      {
        id: 'sledge_origin_clapback',
        label: (s) => getOriginReactivity(s)?.sledgeExclusive.choiceLabel ?? '',
        hint: (s) => {
          const origin = getOriginReactivity(s);
          return origin
            ? { kind: 'origin', label: origin.sledgeExclusive.hintLabel }
            : undefined;
        },
        visible: (s) => Boolean(getOriginReactivity(s)) && !s.flags['ch1_sledge_origin_clapback'],
        effect: (s) => {
          const origin = getOriginReactivity(s);
          if (!origin) return;
          s.flags['ch1_sledge_origin_clapback'] = true;
          s.narrativeFeed.push(origin.sledgeExclusive.reaction);
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      {
        id: 'sledge_profile_clapback',
        label: (s) => getSledgeProfileChoice(s).choiceLabel,
        hint: (s) => ({ kind: 'background', label: getSledgeProfileChoice(s).hintLabel }),
        visible: (s) => !s.flags['ch1_sledge_profile_clapback'],
        effect: (s) => {
          s.flags['ch1_sledge_profile_clapback'] = true;
          s.narrativeFeed.push(getSledgeProfileChoice(s).reaction);
        },
        nextSceneId: 'ch1_sledge_standoff',
      },
      ...buildSledgePersonalityChoices(),
    ],
  },

  ch1_sledge_combat: {
    id: 'ch1_sledge_combat',
    mode: 'combat',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: East Rail Clash',
    heading: 'Alley Showdown — vs. Rusk "Sledge" Kovac',
    paragraphs: () => [
      'Sledge drops his shoulder and charges across the rain-slicked concrete—his hardened fists carrying the weight of a wrecking bar!',
    ],
    combat: {
      enemyId: 'sledge_kovac',
      canSurrenderOrParley: true,
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
      parleySceneId: 'ch1_sledge_parley',
    },
  },

  ch1_sledge_victory: {
    id: 'ch1_sledge_victory',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Cold Rain Over East Rail',
    heading: 'Broken Iron',
    onEnter: (s) => {
      s.flags['sledge_defeated'] = true;
      addSkill(s, 'fighting', 6);
      if (s.flags['sledge_escape_route_known'] && !s.flags['sledge_culvert_claimed']) {
        s.flags['sledge_culvert_claimed'] = true;
        s.flags['ironjacks_ledger_found'] = true;
        s.money += 300;
        addSkill(s, 'journalism', 5);
      }
    },
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        'Sledge hits the wet asphalt hard enough to crack the curb, his hardened skin flickering back to bruised, ordinary flesh as his breath leaves him in a ragged wheeze.',
        `For a heartbeat, the only sound in East Rail is the hiss of rain and distant sirens climbing up from 9th Street. You did it, ${s.civilian.alias}—your first real fight against another powered opponent, and you are the one still standing.`,
      ];
      if (origin) {
        lines.push(origin.sledgeAftermathTrace);
      }
      if (s.flags['sledge_escape_route_known']) {
        lines.push(
          'Remembering the bolt-hole you plucked straight from Sledge’s mind mid-fight, you duck beneath the Track 4 storm culvert before sirens arrive—recovering his hidden backup drop ($300) and a water-stained Ironjacks collection ledger!',
        );
      }
      lines.push(
        'Atop the steel drum sits Sledge’s soaked canvas duffel—zipped half-open, overflowing with banded bills extorted from half the blocks in East Rail. Blue lights sweep the alley mouth a block away. Sledge glares up at you from the puddles, beaten and waiting for what you do next.',
      );
      return lines;
    },
    choices: buildPostDefeatChoices({
      enemyId: 'sledge_kovac',
      enemyName: 'Rusk "Sledge" Kovac',
      enemyPronouns: 'he',
      sceneId: 'ch1_sledge_victory',
      nextSceneId: 'ch1_gray_aftermath',
      memorySubject: 'sledge',
      streetVisibility: 'witnessed_public',
      killVisibility: 'public',
      threatenRewardRp: 12,
      ripples: {
        spare:
          'Word moves quietly through East Rail’s repair shops: Sledge Kovac walked away from his first real beating with both legs working, because the new mask chose not to break him.',
        arrest:
          'In Precinct 4’s holding block, Sledge Kovac stares at the cinderblock ceiling under reinforced cuffs—and Fairfield PD’s intake sheet carries your alias in neat ink.',
        threaten:
          'Two blocks from the rail yard, an Ironjacks runner checks every shadow twice; Sledge came back bruised and swearing the new mask knows where half their dead-drops sit.',
        kill:
          'Crime-scene tape still snaps in the lake wind outside Alvarez’s alley. By morning, every gang in Fairfield—and the UHA regional desk—knows the newcomer on East Rail does not leave enemies breathing.',
        power_bonus:
          'Even hours after the rain stops, Sledge Kovac cannot cleanly explain what happened in the last ten seconds of that alley fight—only that he never wants to cross your path again.',
      },
      onResolve: (s, disposition) => {
        if (disposition === 'threaten' || disposition === 'power_bonus') {
          if (!s.flags['ironjacks_ledger_found']) {
            s.flags['ironjacks_ledger_found'] = true;
            addSkill(s, 'journalism', 4);
          }
        }
      },
    }),
  },

  ch1_sledge_parley: {
    id: 'ch1_sledge_parley',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Cold Rain Over East Rail',
    heading: 'Stand-Down in the Rain',
    onEnter: (s) => {
      s.flags['sledge_parleyed'] = true;
      s.personality.charismatic = fairAdd(s.personality.charismatic, 6);
    },
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        'Distant sirens wail two avenues over. Sledge’s jaw works tightly as he looks between you, the shadowed fire escapes, and the cash duffel sitting on the steel drum.',
        '"You got guts, rookie," Sledge mutters, backing smoothly toward the rail embankment. "Keep the bag if you want the heat that comes with it. East Rail’s got a long memory." Before the first squad car turns the corner, he melts into the dark beneath the overpass.',
      ];
      if (origin) {
        lines.push(origin.sledgeAftermathTrace);
      }
      lines.push(
        'The rain-soaked duffel of Ironjacks collection money—roughly $1,500 in banded bills—sits waiting in the silence.',
      );
      return lines;
    },
    choices: [
      {
        id: 'parley_to_aftermath',
        label: 'Decide what to do before the approaching police cruiser reaches the lane.',
        nextSceneId: 'ch1_gray_aftermath',
      },
    ],
  },

  ch1_sledge_defeat: {
    id: 'ch1_sledge_defeat',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Cold Rain Over East Rail',
    heading: 'Cost of a Rookie Mistake',
    onEnter: (s) => {
      s.hp = Math.max(8, Math.round(s.maxHp * 0.25));
      if (s.flags['sledge_escape_route_known'] && !s.flags['ironjacks_ledger_found']) {
        s.flags['ironjacks_ledger_found'] = true;
        addSkill(s, 'journalism', 5);
      }
    },
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        'A brutal shoulder check from Sledge sends you skidding across gravel into a stack of wet pallets. Your ears ring as he steps in to finish it—only to freeze when police sirens erupt from the corner of 9th Street.',
      ];
      if (s.flags['sledge_escape_route_known']) {
        lines.push(
          'Even bruised, you already read his exit route in his mind—you hurl debris across the Track 4 storm culvert, forcing Sledge to drop his burner phone and Ironjacks ledger as he scrambles over the fence instead!',
        );
      } else {
        lines.push(
          '"Lucky break, rookie," Sledge growls, vaulting the chain-link fence into the rail yard dark. In his haste, he leaves the torn canvas duffel of Ironjacks extortion cash spilled across the mud beside you.',
        );
      }
      if (origin) {
        lines.push(origin.sledgeAftermathTrace);
      }
      return lines;
    },
    choices: [
      {
        id: 'defeat_to_aftermath',
        label: 'Push yourself upright as headlights slice through the rain.',
        nextSceneId: 'ch1_gray_aftermath',
      },
    ],
  },

  ch1_gray_aftermath: {
    id: 'ch1_gray_aftermath',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Cold Rain Over East Rail',
    heading: 'The Price of a Choice',
    onEnter: (s) => {
      s.flags['ch1_completed_patrol'] = true;
    },
    paragraphs: (s) => {
      const disp = s.flags['disposition_sledge_kovac'];
      const lines = [
        'An unmarked sedan skids to a halt across the alley mouth. Detective Nora Halloway—Fairfield PD Major Crimes, rain streaming off a worn wool coat—steps out with one hand resting near her holster, scanning the wreckage.',
      ];
      if (disp === 'killed') {
        lines.push(
          `Her beam lands on Rusk Kovac’s motionless body in the pooling rain. Halloway’s jaw goes rigid and her thumb clicks the retention strap off her sidearm. "You didn’t just put him down, ${s.civilian.alias}—you ended him," she says, voice tight and flat over the rain. "No registration laws doesn't mean open executions in East Rail. Talk—now."`,
        );
      } else if (disp === 'arrested') {
        lines.push(
          `Her flashlight sweeps across Sledge—bound cleanly under the sodium lamp, breathing steady—then lifts to the spilled cash duffel and Mr. Alvarez peering from his doorway. "Zip-tied and breathing," Halloway murmurs, some of the tension leaving her shoulders. "I can work with that, ${s.civilian.alias}. Now tell me what we’re doing with the bag."`,
        );
      } else if (disp === 'spared' || disp === 'threatened') {
        lines.push(
          `Her flashlight traces the scraped asphalt where Sledge dragged himself off into the rail yard dark, then settles on the spilled cash duffel and Mr. Alvarez peering from his doorway. "Left the Ironjacks’ heavy alive enough to crawl away," Halloway calls out, eyes sharp. "No registration laws doesn't mean no laws at all, ${s.civilian.alias}. Tell me what I'm looking at."`,
        );
      } else {
        lines.push(
          `"Hold right there!" Halloway calls out, her eyes flicking from you to the spilled Ironjacks cash duffel—at least $1,500 in dirty bills—and back to Mr. Alvarez peering from his doorway. "No registration laws doesn't mean no laws at all, ${s.civilian.alias}. Tell me what I'm looking at."`,
        );
      }
      const origin = getOriginReactivity(s);
      lines.push(getHallowayAftermathProfileLine(s));
      if (origin) {
        lines.push(origin.hallowayAftermathBias);
      }
      const aftermathUtilityBeat = getUtilityPowerBeat(s, 'ch1_aftermath');
      if (aftermathUtilityBeat) {
        lines.push(aftermathUtilityBeat);
      }
      if (s.powers.hasTelepathy || s.powers.hasEmotionManipulation) {
        lines.push(
          isUnmasked(s)
            ? 'Beneath Halloway’s steady voice, your mental senses catch bone-deep exhaustion—and quiet relief. She is terrified Chicago spillover crews are going to swallow East Rail whole, and part of her desperately hopes you aren’t just another powered predator.'
            : 'Beneath Halloway’s steady voice, your mental senses catch bone-deep exhaustion—and quiet relief. She is terrified Chicago spillover crews are going to swallow East Rail whole, and part of her desperately hopes you aren’t just another predator in a mask.',
        );
      }
      const deceased = getDeceasedFamilyMembers(s);
      if (deceased.some((d) => d.lossCategory === 'police')) {
        lines.push(
          'Your eyes catch the brass Fairfield PD shield pinned to Halloway’s coat and the grip of her service pistol. You remember another badge, another night, and an internal review that cleared the shooter in three weeks.',
        );
      }
      if (deceased.some((d) => d.lossCategory === 'collateral_frozenstar_meltdown')) {
        lines.push(
          'Even in the rain, the thought of Halloway forwarding your file to the United Heroes Alliance turns your stomach cold—the same Alliance that stood behind Frozenstar after the smoke cleared from Meltdown’s blast.',
        );
      }
      lines.push(
        getAftermathVoiceLine(s),
        'There are no spotless answers in Fairfield City. If the cash goes into precinct evidence, Mr. Alvarez and six other shops will wait a year in bureaucracy while rent comes due Monday. If you take it, Detective Halloway—and the UHA desk she files powered reports with—will remember.',
      );
      return lines;
    },
    choices: [
      {
        id: 'aftermath_hand_to_pd',
        label: 'Hand the entire duffel to Detective Halloway, give a calm statement, and step back before backup arrives.',
        hint: { kind: 'path', label: 'Public + PD/UHA · Hero +8, Halloway +18, Public Trust +12' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 8,
            visibility: 'public',
            sceneId: 'ch1_gray_aftermath',
          });
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 18);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 12);
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, 6);
          s.personality.kind = fairAdd(s.personality.kind, 6);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 10);
          s.personality.openness = fairAdd(s.personality.openness, 6);
          recordHiddenMemory(s, {
            id: 'ch1_halloway_trusted_duffel',
            subject: 'halloway',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['precinct'],
            summary: 'turned in Sledge’s cash duffel cleanly to Detective Halloway',
            sceneId: 'ch1_gray_aftermath',
            rippleEcho:
              'On the fourth floor of Precinct 4, Detective Halloway locks the evidence bag away and slides a single sticky note onto your slim file: "Kept hands clean. Watch closely."',
          });
          s.narrativeFeed.push(
            'Detective Halloway takes the duffel and gives you a tight, grudging nod. "If you keep showing up like this, maybe Fairfield actually has a chance."',
          );
        },
        nextSceneId: 'ch1_morning_after',
      },
      {
        id: 'aftermath_street_justice',
        label: 'Toss two-thirds of the bills through Mr. Alvarez’s door for the neighborhood, pocket $450 for supplies, and vanish up the fire escape.',
        hint: { kind: 'path', label: 'PD/UHA sees Vigilante +8 · Street hears Hero +4 · +$450' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 8,
            visibility: 'witnessed_uha',
            sceneId: 'ch1_gray_aftermath',
          });
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_public',
            sceneId: 'ch1_gray_aftermath_street',
          });
          s.money += 450;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 6);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 4);
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -6);
          s.personality.openness = fairAdd(s.personality.openness, -6);
          recordHiddenMemory(s, {
            id: 'ch1_halloway_street_split',
            subject: 'halloway',
            category: 'deception',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'vigilantism',
            rumorChannels: ['precinct', 'street'],
            summary: 'tossed Sledge’s cash back into East Rail shopkeepers’ hands and vanished',
            sceneId: 'ch1_gray_aftermath',
            rippleEcho:
              'Detective Halloway counts the empty alley floor twice before filing an inconclusive report—knowing full well that money vanished into East Rail pockets before her cruiser stopped rolling.',
          });
          s.narrativeFeed.push(
            'Halloway shouts after you as you clear the roofline—writing you up as an unlicensed vigilante, even as East Rail shopkeepers quietly praise your name.',
          );
        },
        nextSceneId: 'ch1_morning_after',
      },
      {
        id: 'aftermath_keep_all_cash',
        label: 'Snatch the full $1,500 duffel and melt into the East Rail shadows before Halloway can stop you.',
        hint: { kind: 'path', label: 'PD/UHA Dossier: Villain +8 · +$1,500, Halloway -12' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 8,
            visibility: 'witnessed_uha',
            sceneId: 'ch1_gray_aftermath',
          });
          s.money += 1500;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 14);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, -12);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, -8);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -12);
          s.personality.openness = fairAdd(s.personality.openness, -8);
          recordHiddenMemory(s, {
            id: 'ch1_halloway_cash_stolen',
            subject: 'halloway',
            category: 'betrayal',
            visibility: 'witnessed',
            sentiment: 'negative',
            method: 'violence',
            rumorChannels: ['precinct', 'underworld'],
            summary: 'snatched the entire $1,500 Ironjacks duffel right in front of Halloway',
            sceneId: 'ch1_gray_aftermath',
            rippleEcho:
              'Detective Halloway pins a grainy dashcam still of your silhouette to the Major Crimes board and circles it once in red ink.',
          });
          s.narrativeFeed.push(
            'You vanish into the storm with $1,500 in untraceable cash—leaving Halloway to open a hostile felony dossier under your alias.',
          );
        },
        nextSceneId: 'ch1_morning_after',
      },
      {
        id: 'aftermath_mind_control_coverup',
        label: 'Use Mind Control to fog Detective Halloway’s short-term memory—slipping away with $800 while she logs only an unidentifiable blur.',
        visible: (s) => s.powers.hasMindControl,
        hint: { kind: 'power', label: 'Mind Control · Secret Villain +6 · +$800 (Hides from UHA Dossier)' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 6,
            visibility: 'secret',
            sceneId: 'ch1_gray_aftermath',
          });
          s.money += 800;
          s.personality.kind = fairAdd(s.personality.kind, -10);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -10);
          s.personality.openness = fairAdd(s.personality.openness, -12);
          recordHiddenMemory(s, {
            id: 'ch1_halloway_mind_fogged',
            subject: 'halloway',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'psychic',
            rumorChannels: [],
            summary: 'fogged Detective Halloway’s short-term recollection to slip away with $800',
            sceneId: 'ch1_gray_aftermath',
            rippleEcho:
              'At Precinct 4, Detective Halloway stares at a three-second blank gap in her own East Rail notes, unable to shake the cold feeling that something in that alley didn’t add up.',
          });
          s.narrativeFeed.push(
            'Halloway blinks twice in the rain, her eyes unfocusing for three silent seconds as you pocket $800 and vanish cleanly off her official report—though crossing that line sits cold in your stomach.',
          );
        },
        nextSceneId: 'ch1_morning_after',
      },
      {
        id: 'aftermath_origin_pushback',
        label: (s) => getOriginReactivity(s)?.hallowayAftermathExclusive.choiceLabel ?? '',
        hint: (s) => {
          const origin = getOriginReactivity(s);
          return origin
            ? { kind: 'origin', label: origin.hallowayAftermathExclusive.hintLabel }
            : undefined;
        },
        visible: (s) =>
          Boolean(getOriginReactivity(s)) && !s.flags['ch1_halloway_origin_pushback'],
        effect: (s) => {
          const origin = getOriginReactivity(s);
          if (!origin) return;
          s.flags['ch1_halloway_origin_pushback'] = true;
          s.narrativeFeed.push(origin.hallowayAftermathExclusive.reaction);
        },
        nextSceneId: 'ch1_gray_aftermath',
      },
      {
        id: 'aftermath_profile_pushback',
        label: (s) => getHallowayProfileChoice(s, 'aftermath').choiceLabel,
        hint: (s) => ({
          kind: 'background',
          label: getHallowayProfileChoice(s, 'aftermath').hintLabel,
        }),
        visible: (s) => !s.flags['ch1_halloway_profile_pushback'],
        effect: (s) => {
          s.flags['ch1_halloway_profile_pushback'] = true;
          s.narrativeFeed.push(getHallowayProfileChoice(s, 'aftermath').reaction);
        },
        nextSceneId: 'ch1_gray_aftermath',
      },
      ...buildAftermathPersonalityChoices(),
    ],
  },

  ch1_morning_after: {
    id: 'ch1_morning_after',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: Morning Over Fairfield',
    heading: 'Word Travels Fast',
    onEnter: (s) => {
      s.hubSlotsRemaining = 4;
      s.hubCycle = 1;
      s.flags['hub_evenings_spent'] = 0;
    },
    paragraphs: (s) => [
      `By sunrise, local radio is already talking about ${isUnmasked(s) ? 'an unmasked newcomer' : 'a masked newcomer'} named ${s.civilian.alias} breaking an Ironjacks shakedown in East Rail. Callers argue over whether Fairfield just gained a protector, a loose cannon, or a new shark moving into East Rail’s waters.`,
      getRadioVisualDescription(s),
      'On the bottom news ticker, two quieter stories scroll past: a United Heroes Alliance liaison stopping in Chicago for a Midwest briefing, and an anniversary column noting seven years since Knightmare vanished without a trace.',
      'Your alarm goes off anyway. Hero, vigilante, or villain—Lakeshore Development & Infrastructure (LDI) still expects you at your desk on Level 14 by nine.',
    ],
    choices: [
      {
        id: 'ch1_to_ldi_office',
        label: 'Pull on your work clothes, hide last night’s bruises, and head into LDI Tower.',
        hint: { kind: 'stat', label: 'Double Life · LDI Office Morning Shift' },
        nextSceneId: 'ch1_ldi_lobby',
      },
    ],
  },

  ch1_ldi_lobby: {
    id: 'ch1_ldi_lobby',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: The Day Job',
    heading: 'Friday, 8:42 a.m. — LDI Tower Lobby',
    paragraphs: (s) => {
      const aliasTag = isUnmasked(s) ? `that bare-faced ${s.civilian.alias}` : `that masked ${s.civilian.alias}`;
      const lines = [
        'Glass turnstiles gleam under Meridian’s gray morning light. Above the security desk, WFFC Channel 6 replays shaky cell-phone footage from East Rail—the muted chyron spelling your alias in bright white block letters while commuters hurry past with wet umbrellas.',
        `Lobby guard Vincent Monroe slides a steaming cardboard cup across the counter the second you badge in. "Rough night, ${s.civilian.firstName}? You look like you went three rounds with a radiator." He jerks his chin toward the muted TV. "Saw ${aliasTag} on the news over breakfast. My kid thinks it’s the coolest thing since Metanite—asked if I can get an autograph between trombone practice and Monday’s Calloway site walkthrough."`,
        'Vincent lowers his voice, tapping the visitor log. "Heads up before you hit fourteen: Jessica Penrose has been pacing since seven-thirty over the ATLAS Energy / Calloway Microgrid packet, and Mattias Cole was already sniffing around your cubicle before security even unlocked the floor."',
      ];
      if (s.hp < s.maxHp * 0.9) {
        lines.push(
          'Your ribs twinge beneath your shirt when you reach for the coffee cup—nothing Vincent notices unless you let it show.',
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'ch1_office_lobby_warm',
        label:
          'Laugh it off with Vincent, ask how his kid’s trombone practice is going, and thank him for the heads-up.',
        hint: { kind: 'relationship', label: 'Kind +6 · Open +4 · Cover Intact' },
        effect: (s) => {
          s.personality.kind = fairAdd(s.personality.kind, 6);
          s.personality.openness = fairAdd(s.personality.openness, 4);
          s.flags['ch1_vincent_warm'] = true;
          recordHiddenMemory(s, {
            id: 'ch1_vincent_coffee',
            subject: 'vincent',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'shared morning coffee with Vincent Monroe and asked about his kid’s trombone practice',
            sceneId: 'ch1_ldi_lobby',
          });
          s.narrativeFeed.push(
            'Vincent grins wide—"Says he’s mastering the slide by Monday, which means my living room is doomed"—and holds the elevator door open for you.',
          );
        },
        nextSceneId: 'ch1_ldi_floor14',
      },
      {
        id: 'ch1_office_lobby_covert_power',
        label: (s) =>
          s.powers.hasTelepathy || s.powers.hasPrecognition
            ? 'Quietly skim the lobby’s surface chatter with your mental senses before stepping into the elevator.'
            : 'Let your heightened physiology smooth out last night’s bruises and fatigue before stepping onto Level 14.',
        visible: (s) =>
          s.powers.hasTelepathy ||
          s.powers.hasPrecognition ||
          s.powers.regenTier >= 1 ||
          s.powers.hasInnateBiology,
        hint: { kind: 'power', label: 'Covert Office Edge · Cautious +5 · Prepared for Floor 14' },
        effect: (s) => {
          s.personality.cautious = fairAdd(s.personality.cautious, 5);
          s.flags['ch1_office_power_prep'] = true;
          s.narrativeFeed.push(
            s.powers.hasTelepathy || s.powers.hasPrecognition
              ? 'Before the elevator chimes on fourteen, you already feel the tight knot of corporate panic upstairs—Mattias is rehearsing a smug little ambush over a missing binder tab.'
              : 'You steady your breathing behind the closed elevator doors, letting superhuman recovery erase the last tremor from your knuckles before the steel parts.',
          );
        },
        nextSceneId: 'ch1_ldi_floor14',
      },
      {
        id: 'ch1_office_lobby_guarded',
        label: '"Just late hours, Vincent. Don’t believe half of what Channel 6 puts on a chyron." Head straight upstairs.',
        hint: { kind: 'stat', label: 'Calculating +6 · Guarded +6' },
        effect: (s) => {
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.personality.openness = fairAdd(s.personality.openness, -6);
          s.narrativeFeed.push(
            'Vincent shrugs with an easy smile—"Fair enough, kid. Survive Penrose"—as the elevator carries you smoothly up to fourteen.',
          );
        },
        nextSceneId: 'ch1_ldi_floor14',
      },
    ],
  },

  ch1_ldi_floor14: {
    id: 'ch1_ldi_floor14',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: The Day Job',
    heading: 'Friday, 9:15 a.m. — Level 14 Bullpen',
    paragraphs: (s) => {
      const lines = [
        'Fluorescent panels hum across Level 14. The moment you reach your desk, manager Jessica Penrose drops a thick gray binder labeled CALLOWAY BUILDING / ATLAS MICROGRID PHASE ONE onto your blotter—her expression sharp enough to score glass.',
        '"The shoring appendix for Monday’s walkthrough is missing from the shared packet," Penrose says crisply. Beside the glass conference wall, Mattias Cole leans against a filing cabinet in a tailored navy blazer, holding a fresh espresso and wearing a rehearsed look of sympathetic concern.',
        '"Honestly, Jessica, don’t come down too hard," Mattias chimes in loud enough for six cubicles to hear. "We all know Friday mornings are tough when someone’s burning the candle at both ends. I already pulled a backup summary for Uncle Harlan if we need to take this off their plate."',
        'Two desks over, Britney Moreau doesn’t even look up from her dual monitors—yet she quietly slides a single folded print-queue receipt across the aisle toward your elbow, a red timestamp circled twice in ink. Down the corridor, Catherine Silvestri from HR pauses outside the breakroom glass, watching with quiet, worried eyes.',
      ];
      if (s.flags['ch1_office_power_prep']) {
        lines.push(
          'Your earlier preparation pays off immediately: you spot the faint smudge of toner on Mattias’s cuff—the exact shade from the Floor 14 secure printer where the missing appendix vanished twenty minutes ago.',
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'ch1_office_skill_counter',
        label:
          'Use Britney’s print-queue timestamp and your professional eye to expose the missing Calloway Revision Three appendix right in front of Penrose.',
        visible: (s) =>
          s.skills.engineering >= 20 ||
          s.skills.law >= 20 ||
          s.skills.journalism >= 20 ||
          Boolean(s.flags['ch1_office_power_prep']),
        hint: { kind: 'skill', label: 'Skill Counterplay · Work +20% · Revision Three Clue · Mattias Rattled' },
        effect: (s) => {
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + 20);
          s.flags['ch1_ldi_spotted_revision'] = true;
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          addSkill(s, 'engineering', 3);
          recordHiddenMemory(s, {
            id: 'ch1_office_exposed_revision',
            subject: 'mattias',
            category: 'defiance',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: [],
            summary: 'caught Mattias’s missing Calloway print-queue trail and flagged Revision Three in front of Penrose',
            sceneId: 'ch1_ldi_floor14',
          });
          s.narrativeFeed.push(
            'You read the timestamp aloud and pull the "missing" Revision Three shoring sheet straight from the secure tray behind Mattias’s elbow. Mattias’s easy smirk dies instantly; Penrose’s jaw tightens at a strangely hurried signature on page four, and Britney offers you a microscopic nod of respect. (+20% Work Progress)',
          );
        },
        nextSceneId: 'ch1_checkpoint',
      },
      {
        id: 'ch1_office_power_mental',
        label: (s) =>
          s.powers.hasMindControl
            ? 'Slip a razor-thin Mind Control nudge into Mattias’s mouth so he blurts out where he hid the Revision Three sheet himself.'
            : 'Read Mattias’s smug surface thoughts with Telepathy to pinpoint the hidden Revision Three sheet—and drop a quiet line that turns his face pale.',
        visible: (s) => s.powers.hasTelepathy || s.powers.hasMindControl,
        hint: { kind: 'power', label: 'Covert Psychic Use · Secret Vigilante/Villain +4 · Work +25% · Revision Clue' },
        effect: (s) => {
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + 25);
          s.flags['ch1_ldi_spotted_revision'] = true;
          recordAlignmentAction(s, {
            axis: s.alignment.trueAlignment === 'villain' ? 'villain' : 'vigilante',
            amount: 4,
            visibility: 'secret',
            sceneId: 'ch1_ldi_floor14',
          });
          recordHiddenMemory(s, {
            id: 'ch1_office_psychic_mattias',
            subject: 'mattias',
            category: 'mental_intrusion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'psychic',
            rumorChannels: [],
            summary: 'used covert psychic power on Level 14 to expose Mattias Cole’s sabotage of the Calloway binder',
            sceneId: 'ch1_ldi_floor14',
          });
          s.narrativeFeed.push(
            s.powers.hasMindControl
              ? 'Mattias blinks once—then calmly reaches behind the copier tray and hands Penrose the missing Revision Three sheet himself before stumbling over his own apology. Nobody sees the push, though Catherine lingers an extra second in the hallway. (+25% Work Progress)'
              : 'You lift the exact drawer and page number straight out of Mattias’s head and name it calmly before he can finish his sentence. His coffee cup freezes halfway to his lip while Penrose retrieves the missing Revision Three shoring sheet. (+25% Work Progress)',
          );
        },
        nextSceneId: 'ch1_checkpoint',
      },
      {
        id: 'ch1_office_power_speed_memory',
        label:
          'Wait until Penrose turns for three seconds, then use your superhuman speed or photographic mind to rebuild the entire appendix cleanly on your screen.',
        visible: (s) =>
          s.powers.speedMultiplier >= 2 ||
          s.powers.hasPhotoMemory ||
          s.powers.hasEnhancedLearning ||
          s.powers.hasInnateEngineering,
        hint: { kind: 'power', label: 'Covert Super-Work · Work +25% · Revision Three Clue · Zero Trace' },
        effect: (s) => {
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + 25);
          s.flags['ch1_ldi_spotted_revision'] = true;
          s.narrativeFeed.push(
            'In the space of two heartbeats, every load-bearing table and shoring note is rebuilt and uploaded—including a glaring, unverified cut on Level 7 that makes Britney’s eyebrows shoot up. Penrose stares at the fresh timestamp in stunned silence while Mattias loses his opening. (+25% Work Progress)',
          );
        },
        nextSceneId: 'ch1_checkpoint',
      },
      {
        id: 'ch1_office_power_emotion',
        label:
          'Bleed the sharpest edge out of Penrose’s panic with Emotion Manipulation so she listens calmly while you and Britney reconcile the binder.',
        visible: (s) => s.powers.hasEmotionManipulation,
        hint: { kind: 'power', label: 'Covert Empathic Calm · Hero +3 (Secret) · Work +15%' },
        effect: (s) => {
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + 15);
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 3,
            visibility: 'secret',
            sceneId: 'ch1_ldi_floor14',
          });
          s.narrativeFeed.push(
            'Penrose’s rigid shoulders drop half an inch. She waves off Mattias’s interruption, accepts Britney’s backup sheet, and gives you until Monday’s walkthrough to square the remaining tabs. (+15% Work Progress)',
          );
        },
        nextSceneId: 'ch1_checkpoint',
      },
      {
        id: 'ch1_office_cover_humble',
        label:
          'Swallow your pride, keep your civilian cover boring, and quietly promise Penrose the binder will be spotless by Monday.',
        hint: { kind: 'stat', label: 'Humble +6 · Cautious +6 · Work +10% · Cover Safe' },
        effect: (s) => {
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, -6);
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.narrativeFeed.push(
            'Penrose curtly tells you not to miss Monday’s walkthrough. After she leaves, Catherine catches you by the copier with a sympathetic smile and reminds you softly that your HR file can’t afford another slip. (+10% Work Progress)',
          );
        },
        nextSceneId: 'ch1_checkpoint',
      },
      {
        id: 'ch1_office_clapback_mattias',
        label:
          'Stare straight through Mattias in front of the bullpen: "Funny how files only vanish from my desk right after you walk past it."',
        hint: { kind: 'stat', label: 'Bold +8 · Aggressive +6 · Britney Respect · HR Tension' },
        effect: (s) => {
          s.flags['ch1_mattias_office_clash'] = true;
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + 5);
          s.personality.arrogant = fairAdd(s.personality.arrogant, 8);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.narrativeFeed.push(
            'The whole bullpen goes dead silent. Mattias’s jaw locks for half a second before he forces a thin laugh; Penrose snaps at both of you to get back to work, while Britney hides a sharp smile behind her coffee mug.',
          );
        },
        nextSceneId: 'ch1_checkpoint',
      },
    ],
  },

  ch1_checkpoint: {
    id: 'ch1_checkpoint',
    mode: 'checkpoint',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Chapter 1 Checkpoint',
    isCheckpoint: true,
    heading: 'Act I · Chapter 1 Checkpoint',
    onEnter: (s) => {
      evaluateChapterCheckpoint(s, {
        id: 'act1_ch1',
        actNumber: 1,
        chapterNumber: 1,
        title: 'Chapter 1: Cold Rain Over East Rail',
      });
    },
    paragraphs: () => [
      'Between East Rail’s fallout, the pressure on Level 14, and the next storm gathering downtown, Fairfield City settles into a four-evening Interlude. Use your 4 Action Slots to tend your civilian life, visit family, hang out with friends or your crush, train, fight underground, or quietly build your own network—knowing that what you do in the dark and what witnesses see may not always match.',
    ],
    choices: [
      {
        id: 'ch1_checkpoint_enter_hub',
        label: 'Enter Act I Interlude: Fairfield City Hub (4 Action Slots).',
        nextSceneId: 'hub_main',
      },
    ],
  },

  ch1_end_summary: {
    id: 'ch1_end_summary',
    mode: 'ending',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Act I · Chapter 1 Complete',
    isCheckpoint: true,
    heading: (s) =>
      s.alignment.trueAlignment === 'hero'
        ? 'Chapter 1 Complete: A Fragile Light in Fairfield'
        : s.alignment.trueAlignment === 'villain'
          ? 'Chapter 1 Complete: Shadows Over South Docks'
          : 'Chapter 1 Complete: Walking the Gray Line',
    onEnter: (s) => {
      evaluateChapterCheckpoint(s, {
        id: 'act1_ch1',
        actNumber: 1,
        chapterNumber: 1,
        title: 'Chapter 1: Cold Rain Over East Rail',
      });
      if (getLivingFamilyMembers(s).length > 0 && !s.flags['visited_family_hub']) {
        recordHiddenMemory(s, {
          id: 'ch1_neglected_living_family',
          subject: `family_${getLivingFamilyMembers(s)[0].id}`,
          category: 'family_neglect',
          visibility: 'witnessed',
          sentiment: 'uneasy',
          sceneId: 'ch1_end_summary',
          rippleEcho:
            'Across Fairfield, an unanswered dinner invitation sits beside a cooling mug—the first quiet distance your double life has started to carve.',
        });
      }
      s.flags['ch1_summary_reached'] = true;
    },
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const deceased = getDeceasedFamilyMembers(s);
      const al = s.alignment;
      const tension = getIdentityTensionProfile(al);
      const ripples = selectUnseenRipples(s, 1, 1, 3);

      const alignmentSummary =
        al.trueAlignment === 'hero'
          ? `Deep down, ${s.civilian.alias} still holds onto the conviction to protect Fairfield’s ordinary residents—even when every decision carries a real cost.`
          : al.trueAlignment === 'villain'
            ? `From East Rail to South Docks, ${s.civilian.alias} has embraced power without illusions, carving out leverage wherever Fairfield shows weakness.`
            : `${s.civilian.alias} walks the razor line between mercy and broken laws—answering to no precinct badge and no UHA charter.`;

      const perceptionSummary = `Three-Layer Status — True Self: ${formatAlignmentName(al.trueAlignment)} · Fairfield Public & Media: ${formatAlignmentName(al.publicPerception)} · UHA & Fairfield PD Dossier: ${formatAlignmentName(al.uhaPerception)}. (${tension.title}: ${tension.summary})`;

      const familySummary =
        living.length > 0
          ? `Family anchors remaining: ${living.map((m) => `${m.fullName} (${m.role}, Bond ${m.relationship}%)`).join(' · ')}.${
              deceased.length > 0
                ? ` Remembered in quiet moments: ${deceased.map((d) => d.firstName).join(', ')}.`
                : ''
            }`
          : `All four members of the ${s.civilian.surname} family—Joshua, Amanda, Brian, and Rosemary—live on only in your memory, sharpening every choice you make alone.`;

      const opsSummary = s.syndicate.active
        ? `Operations: ${s.syndicate.operationType} (${s.syndicate.mode === 'syndicate' ? 'Fairfield Criminal Crew' : 'Fairfield Civic Watch'}, ${s.syndicate.memberCount} ${s.syndicate.memberType}).`
        : 'Operations: Operating solo across Fairfield City.';

      const summaryParagraphs = [
        alignmentSummary,
        getEndSummaryVoiceLine(s),
        perceptionSummary,
        getRadioVisualDescription(s),
        familySummary,
        `Civilian Life: ${s.civilian.firstName} ${s.civilian.surname} (${s.civilian.occupationLabel}) · Work Project ${s.civilian.workProgress}% · Rent ${s.civilian.rentPaid ? 'Paid' : 'Unpaid'} · Cash $${s.money.toLocaleString()}.`,
        opsSummary,
      ];

      const fallout = buildInterludeFalloutSummary(s);
      if (fallout) {
        summaryParagraphs.push(fallout);
      }

      if (ripples.length > 0) {
        summaryParagraphs.push(`Unseen Ripples — ${ripples.join(' ')}`);
      }

      summaryParagraphs.push(
        'Next in Act I: Fragments of Fairfield — Chapter 2 (The Collapsing Building): A downtown Fairfield high-rise begins to fail during rush hour, forcing impossible rescues where every second carries a human cost—followed directly by Chapter 3 (Midtown Desperation).',
      );

      return summaryParagraphs;
    },
    choices: [
      {
        id: 'ch1_to_ch2',
        label: 'Continue into Act I · Chapter 2: The Collapsing Building.',
        nextSceneId: 'ch2_start',
      },
      {
        id: 'ch1_freeplay_hub',
        label: 'Continue exploring Fairfield City Interlude Hub (+3 Bonus Action Slots).',
        effect: (s) => {
          s.hubSlotsRemaining += 3;
          s.flags['hub_freeplay_active'] = true;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'ch1_restart_title',
        label: 'Return to Title Screen (keep achievements unlocked).',
        nextSceneId: 'title_screen',
      },
    ],
  },
};
