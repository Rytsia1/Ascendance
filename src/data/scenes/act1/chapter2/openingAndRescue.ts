import type { GameState } from '../../../../types/gameState';
import type { SceneNode } from '../../../../types/scene';
import { recordHiddenMemory } from '../../../../engine/memory';
import { getLivingFamilyMembers, recordAlignmentAction } from '../../../../engine/stats';
import { getUtilityPowerBeat } from '../../utilityPowerReactivity';
import {
  ALL_CREW_IDS,
  CH2_ACT,
  CH2_NUM,
  CH2_TITLE,
  LDI_READ_THE_ROOM,
  LDI_WHAT_YOU_KNOW,
  LDI_ZONE_BONUS,
  ORIGIN_FIRST_USE,
  ORIGIN_GROAN,
  ZONE_A_THRESHOLD,
  addZoneCExtracted,
  applyFireDepartmentBonus,
  applyMetaniteCommit,
  applyZoneWork,
  boolFlag,
  canPersuadeMetanite,
  canUseOriginSignature,
  finalizeRescueOutcomes,
  getCostumePhrase,
  getFamilyAnchorName,
  getLdiDivision,
  getOriginSignatureForZone,
  getPowerUseMode,
  getSpecificPowerShowcase,
  getZoneCExtracted,
  hasNightOpsInHub,
  is412OrOldWard,
  isCrewMemberOut,
  isLivingAt412,
  isPlayerPowered,
  isZoneADone,
  isZoneBSatisfied,
  numFlag,
  recordVowBreakIfApplicable,
  strFlag,
} from './rescueEngine';

function resetChapter2Flags(s: GameState): void {
  const keysToClear = [
    'ch2_mask_brought',
    'ch2_start_loc',
    'ch2_opening',
    'ch2_fled',
    'ch2_power_use',
    'ch2_exposure',
    'ch2_mattias_tone',
    'ch2_round',
    'ch2_a_ap',
    'ch2_b_ap',
    'ch2_c_ap',
    'ch2_c_out',
    'ch2_c_work_passes',
    'ch2_c_vow_done',
    'ch2_pending_c_round',
    'ch2_pending_c_sig',
    'ch2_triage',
    'ch2_vowed',
    'ch2_vow_broken_logged',
    'ch2_fd_bonus_applied',
    'ch2_fd_complied',
    'ch2_fd_defied_flag',
    'ch2_metanite_persuaded',
    'ch2_metanite_committed',
    'ch2_metanite_zone',
    'ch2_a_failed_901',
    'ch2_last_carry',
    'ch2_r1_zone',
    'ch2_r2_zone',
    'ch2_r3_zone',
    'ch2_r1_sig_used',
    'ch2_r2_sig_used',
    'ch2_r3_sig_used',
    'ch2_r1_div_used',
    'ch2_r2_div_used',
    'ch2_r3_div_used',
    'ch2_sig_used_A',
    'ch2_sig_used_B',
    'ch2_sig_used_C',
    'ch2_div_bonus_used_A',
    'ch2_div_bonus_used_B',
    'ch2_div_bonus_used_C',
    'ch2_visited_a',
    'ch2_visited_b',
    'ch2_visited_c',
    'ch2_visited_a_r1',
    'ch2_visited_b_r1',
    'ch2_visited_c_r1',
    'ch2_visited_a_r2',
    'ch2_visited_b_r2',
    'ch2_visited_c_r2',
    'ch2_visited_a_r3',
    'ch2_visited_b_r3',
    'ch2_visited_c_r3',
    'ch2_tally_finalized',
    'ch2_a_done',
    'ch2_vincent_alive',
    'ch2_penrose_alive',
    'ch2_britney_alive',
    'ch2_b_staff_lost',
    'ch2_dale_alive',
    'ch2_hector_alive',
    'ch2_teo_alive',
    'ch2_luis_alive',
    'ch2_andre_alive',
    'ch2_pete_alive',
    'ch2_carried_count',
    'ch2_cm_rp_used',
    'ch2_uha_rp_used',
    'ch2_hall_rp_used',
    'ch2_ldi_rp_used',
    'ch2_pre_brief_intel',
    'ch2_atlas_drive_stolen',
    'ch2_metanite_flexed',
  ];
  for (const key of keysToClear) {
    delete s.flags[key];
  }
  s.flags['ch2_round'] = 0;
  s.flags['ch2_a_ap'] = 0;
  s.flags['ch2_b_ap'] = 0;
  s.flags['ch2_c_ap'] = 0;
  s.flags['ch2_exposure'] = 0;
  s.flags['ch2_power_use'] = 'none';
  s.flags['ch2_c_out'] = '';
}

function recordDefianceIfUnsanctioned(s: GameState, sanctioned: boolean): void {
  if (sanctioned) return;
  const div = getLdiDivision(s);
  const commsSanctioned =
    div === 'ldi_comms' && (s.personality.charismatic >= 56 || s.skills.journalism >= 25);
  if (commsSanctioned) return;
  s.flags['ch2_fd_defied_flag'] = true;
  recordHiddenMemory(s, {
    id: 'ch2_fd_defied',
    subject: 'banks',
    category: 'defiance',
    visibility: 'rumored',
    sentiment: 'uneasy',
    method: 'vigilantism',
    rumorChannels: ['precinct'],
    summary: 'crossed Chief Loretta Banks’s withdrawal tape back into the failing Calloway Building',
    sceneId: 'ch2_r2_decide',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    rippleEcho:
      'At Engine 4’s stationhouse, Chief Banks taps a clipboard against her palm and notes that somebody walked straight past her lieutenant into a moving building.',
  });
}

export const CHAPTER2_OPENING_AND_RESCUE_SCENES: Record<string, SceneNode> = {
  // ── 1 · ch2_start ──────────────────────────────────────────────────────────
  ch2_start: {
    id: 'ch2_start',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    isCheckpoint: true,
    heading: 'Monday, 7:41 a.m.',
    onEnter: (s) => {
      resetChapter2Flags(s);
    },
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const familyName = getFamilyAnchorName(s);
      const costume = getCostumePhrase(s);
      const lines: string[] = [];

      if (is412OrOldWard(s)) {
        lines.push(
          'The radiator knocks out its one tune against the wall. Under the floor, steel scrapes steel: Mrs. Ocampo, hauling up the laundromat shutter, who has never once let you help with it.',
        );
      } else {
        lines.push(
          'Outside, a truck backs up, beeping at nothing. The city has been awake for hours and has not waited for you.',
        );
      }

      lines.push('The weekend is over. You spent it the way you spend everything lately, in pieces.');

      if (living.length > 0) {
        if (boolFlag(s, 'visited_family_hub')) {
          lines.push(
            `Sunday is still in your sleeves: the smell of ${familyName}'s cooking, a plastic tub of leftovers you promised to bring back.`,
          );
        } else {
          lines.push(
            `Three texts from ${familyName} sit under Friday's date. You read them again. You don't answer them again.`,
          );
        }
      }

      if (s.civilian.workProgress >= 50) {
        lines.push(
          'The Calloway binder is on the table with its tabs squared. You did that Saturday night, with a ruler, because it was something that could be finished.',
        );
      } else {
        lines.push(
          'The Calloway binder is where you dropped it Friday. The tabs are still crooked. One of them has a coffee ring on it.',
        );
      }

      lines.push(
        `In the hall closet, ${costume} hangs between your winter coat and a vacuum you never use.`,
      );

      if (hasNightOpsInHub(s)) {
        lines.push(
          "Sunday night is still in the seams, a smell of rain and rail yard that the closet hasn't managed to take out.",
        );
      } else {
        lines.push("It's been four days since you wore it. You know the number without counting.");
      }

      lines.push(
        'Your phone buzzes against the table.',
        "J. PENROSE: Calloway walkthrough 9:30. Level 6. ATLAS Energy's project director will be in the room. Be early. Not on time. Early.",
      );

      const intent = s.alignment.startingMotivation;
      if (intent === 'protect_fairfield') {
        lines.push("You've started listening for sirens the way other people listen for a phone.");
      } else if (intent === 'seize_control') {
        lines.push(
          "Somewhere in Calloway there's a client who writes checks. Lately you've started noticing who writes the checks.",
        );
      } else if (intent === 'own_justice') {
        lines.push(
          "You haven't told anyone what's in the closet. You've arranged your life so nobody has to be told.",
        );
      } else {
        lines.push(
          "You still don't know what the thing in the closet is for. Some mornings that's easier than others.",
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_leave_mask',
        label: 'Close the closet door. Today is a meeting.',
        effect: (s) => {
          s.flags['ch2_mask_brought'] = false;
        },
        nextSceneId: 'ch2_ldi_briefing',
      },
      {
        id: 'ch2_pack_mask',
        label: (s) => `Slide ${getCostumePhrase(s)} to the bottom of your bag, under the binder.`,
        effect: (s) => {
          s.flags['ch2_mask_brought'] = true;
        },
        nextSceneId: 'ch2_ldi_briefing',
      },
    ],
  },

  // ── 1b · ch2_ldi_briefing (NEW OFFICE SCENE) ───────────────────────────────
  ch2_ldi_briefing: {
    id: 'ch2_ldi_briefing',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: 'Monday, 8:05 a.m. — LDI Tower, Level 14',
    paragraphs: (s) => {
      const lines = [
        'Before anyone boards the Green Line for Lakeview, Jessica Penrose calls a fifteen-minute pre-walkthrough huddle on Level 14. The bullpen smells of burnt breakroom coffee and rain-soaked wool coats.',
        'Penrose stacks five thick ATLAS Energy / Calloway Microgrid binders along the glass table. "ATLAS’s project director wants sign-off on Phase One before noon," she says tightly, her eyes dark from zero sleep. "Keep your badges visible, stay on script, and do not volunteer anything outside your division’s lane."',
        'Across the table, Mattias Cole is already zipping his briefcase with practiced swagger—"Relax, Jessica, I’m heading over early to warm up the Level 6 glass room before ATLAS even clears security"—and leaves before anyone can ask about the missing redline stamps.',
      ];
      if (boolFlag(s, 'ch1_ldi_spotted_revision')) {
        lines.push(
          'By the coffee carafe, Britney Moreau leans close enough that only you hear her. "Nice catch Friday on Revision Three," she murmurs, sliding a tabbed copy of the Level 6 executive suite layout into your binder. "Somebody in corporate signed off on cutting the seventh-floor transfer girder two weeks early. Watch your step over there."',
        );
      } else {
        lines.push(
          'By the coffee carafe, Britney Moreau checks her binder tabs twice with a sharp frown. "Keep an eye on the Level 6 conference suite," she says quietly. "ATLAS’s hardware and Pierce’s compliance folders are locked up there before the walkthrough."',
        );
      }
      lines.push(
        'Outside the elevator bank, Catherine Silvestri from HR catches your elbow with a gentle, worried smile. "Just get through Monday cleanly," she whispers. "I’ll keep HR off your back if you give Penrose a clean morning."',
      );
      return lines;
    },
    choices: [
      {
        id: 'ch2_brief_covert_scan',
        label: (s) =>
          s.powers.hasTelepathy
            ? 'Quietly scan Penrose’s surface thoughts as she locks the ATLAS folder—catch what corporate ordered her not to say.'
            : 'Use your technical edge or heightened perception to scan the sealed Revision Three signature page and ATLAS suite codes before leaving.',
        visible: (s) =>
          s.powers.hasTelepathy ||
          s.powers.hasPhotoMemory ||
          s.powers.hasMaterialsMastery ||
          s.powers.hasInnateEngineering ||
          s.skills.engineering >= 25 ||
          s.skills.law >= 25,
        hint: { kind: 'power', label: 'Covert Office Intel · Unlocks ATLAS & Pierce Leverage' },
        effect: (s) => {
          s.flags['ch2_pre_brief_intel'] = true;
          s.narrativeFeed.push(
            s.powers.hasTelepathy
              ? 'Beneath Penrose’s clipped voice flashes cold dread: Harlan Pierce personally ordered Yardline’s shoring cut moved up to satisfy ATLAS’s noon deadline—and the encrypted microgrid drive sits right inside Level 6’s glass suite.'
              : 'Your eyes lock onto two details nobody else caught: a forged sign-off date on Revision Three and the temporary keycard code for the Level 6 ATLAS executive suite.',
          );
        },
        nextSceneId: 'ch2_station',
      },
      {
        id: 'ch2_brief_back_britney',
        label: 'Share a quiet word with Britney and Catherine, square your binder, and head out for Lakeview Station.',
        hint: { kind: 'relationship', label: 'Team Solidarity · Cover Steady' },
        effect: (s) => {
          s.flags['ch2_brief_warm'] = true;
          s.narrativeFeed.push(
            'Britney gives you a crisp nod—"Don’t let Cole steal the mic"—as you ride the elevator down toward the Green Line.',
          );
        },
        nextSceneId: 'ch2_station',
      },
    ],
  },

  // ── 2 · ch2_station ────────────────────────────────────────────────────────
  ch2_station: {
    id: 'ch2_station',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: 'Lakeview Station, 8:31 a.m.',
    paragraphs: (s) => {
      const lines: string[] = [];
      const firstName = s.civilian.firstName || 'you';

      if (isLivingAt412(s)) {
        lines.push(
          "You pass the crack on the stairs on your way down. Two fingers wide now. It was one in September. You pass it the way you pass someone you owe money: eyes forward, a little faster than you'd like.",
        );
      }

      lines.push(
        "The Green Line at Hollis and Ninth is a tin can full of wet coats. You get a pole and an excellent view of a man's neck. At Seventh, a Water Department jacket folds in beside you, and you know the face.",
      );

      const uhaView = strFlag(s, 'prologue_view_uha', 'indifferent');
      if (uhaView === 'trust') {
        lines.push(
          "He gives you the small nod of a man who has decided you're all right, and you give it back.",
        );
      } else if (uhaView === 'resent') {
        lines.push(
          'He finds something fascinating in the ad above your head and stays with it for six stops.',
        );
      } else {
        lines.push('He is asleep on his feet, one hand around the pole, one around a thermos.');
      }

      lines.push(
        "Lakeview is where the Green Line runs out of city. The concourse is tile and fluorescent light, a coffee kiosk with a line out its door, two escalators climbing to a lobby of glass. Over all of it, twelve stories of Calloway Building in a scaffold coat. A banner hangs from the third floor: BUILDING FAIRFIELD'S NEXT CENTURY. On the scaffold fence, a permit board lists its names in a neat column: OWNER'S REPRESENTATIVE: CALLOWAY HOLDINGS LLC. GENERAL CONTRACTOR: LDI. On the pillar by the escalators, someone has taped a laminated sign. PLEASE EXCUSE THE NOISE.",
        "The noise is a pneumatic hammer, somewhere far above. Steady as a pulse. It stops while you're reading the sign. Nobody else looks up.",
        'Vincent Monroe is waiting at the lobby doors in a hi-vis vest two sizes wrong for him, holding a clipboard as if it owes him money.',
        `"${firstName}." He says it the way he says everyone's, like it's good news. He's already holding out a paper cup. "Corporate lent me to the site for the walkthrough. Vest, clipboard, a walkie that only does static. I've been promoted to sir."`,
        '"Penrose is up there?"',
        `"Since seven. She's got the face." He holds up a hand with the fingers pinched, a measure of how little of the face is smiling. "East escalator has a loose tread. I put a cone on it. If you see a cone, be the kind of person who respects cones." He glances at the clock above the doors. "And if anyone schedules a debrief after four, they're my enemy. My kid's got a thing at six. Band. Trombone. I've been told the trombone is a journey."`,
        'You laugh, because he wants you to, and because it works.',
        LDI_WHAT_YOU_KNOW[getLdiDivision(s)],
        'Your phone buzzes again.',
        "B. MOREAU: Cole's been in the glass room since eight. Rehearsing. At the WINDOW. Out loud. Please come up before I learn the pitch by heart.",
        'You have forty minutes of early. The kiosk line is shorter than it was.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch2_to_lobby',
        label: 'Take the escalator up to the lobby.',
        effect: (s) => {
          s.flags['ch2_start_loc'] = 'lobby';
        },
        nextSceneId: 'ch2_groan',
      },
      {
        id: 'ch2_to_kiosk',
        label: "Get a real coffee first. You're early on purpose.",
        effect: (s) => {
          s.flags['ch2_start_loc'] = 'concourse';
        },
        nextSceneId: 'ch2_groan',
      },
    ],
  },

  // ── 3 · ch2_groan ──────────────────────────────────────────────────────────
  ch2_groan: {
    id: 'ch2_groan',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '8:46 a.m.',
    paragraphs: (s) => {
      const lines: string[] = [];

      if (strFlag(s, 'ch2_start_loc') === 'concourse') {
        lines.push(
          "The barista has her back to the line, steaming milk. A man in a gray puffer is explaining to his phone that he's almost there. A woman ahead of you is balancing two coffees and a tote bag with the concentration of a surgeon.",
        );
      } else {
        lines.push(
          'The lobby is all glass and echo. A security desk, a bank of dead elevators with their doors taped open, a long view of the street. Behind you the escalators carry people up out of the concourse at the speed of a Monday.',
        );
      }

      lines.push(
        'The hammer has been quiet for a minute. You notice it the way you notice a clock that has stopped.',
        'Then, under the milk-steam and the voices and the shuffle of two hundred pairs of shoes, a sound.',
        'Low. Long. Not a rumble. A bending.',
        "You've heard it once before. Wednesday night, through the soles of your boots, on Hollis Street.",
      );

      if (s.powerOrigin) {
        lines.push(ORIGIN_GROAN[s.powerOrigin]);
      }

      const groanUtility = getUtilityPowerBeat(s, 'ch2_groan');
      if (groanUtility) {
        lines.push(groanUtility);
      }

      lines.push(
        "Fine gray dust begins to sift from the joint between two ceiling panels, so slowly that you could mistake it for light. At the lobby doors, Vincent has stopped talking to a delivery driver. He is looking up, one hand flat on the door frame, like a man feeling a stove to see if it's on.",
        'The woman with the two coffees looks up at the ceiling because you are.',
        'You have about thirty seconds. Most of the people around you will spend them on Monday.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch2_shout',
        label: "Shout. Loud, flat, no explanation: 'Everybody out. Now.'",
        effect: (s) => {
          s.flags['ch2_opening'] = 'shouted';
        },
        nextSceneId: 'ch2_first_failure',
      },
      {
        id: 'ch2_move',
        label:
          "Don't say a word. Take the woman with the coffees by the elbow and start walking her toward the west stairs.",
        effect: (s) => {
          s.flags['ch2_opening'] = 'moved';
        },
        nextSceneId: 'ch2_first_failure',
      },
    ],
  },

  // ── 4 · ch2_first_failure ──────────────────────────────────────────────────
  ch2_first_failure: {
    id: 'ch2_first_failure',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '8:47 a.m.',
    paragraphs: (s) => {
      const lines = [
        "The sound stops being a sound. It becomes a place you're standing in.",
        'Somewhere above you, the east side of Calloway Building sits down.',
        'You feel it in your teeth first, then in the floor, which jumps. Every light in the concourse goes out and comes back as a strobe, red, red, red, and in the red you can see the ceiling over the east escalator hall split from wall to wall in one clean, patient line. Dust rolls down the escalators like something being poured. A slab the size of a dining table drops through the gap onto the coffee kiosk. The barista is screaming. The sound is very small under everything else.',
      ];

      if (strFlag(s, 'ch2_opening') === 'shouted') {
        lines.push(
          'Because you shouted, a dozen heads turned. A dozen people were already moving when the floor jumped. The rest were not.',
        );
      } else {
        lines.push(
          "Because you moved, you are already holding the woman's elbow when it happens. She has not let go of either coffee. You will think about that later.",
        );
      }

      lines.push(
        'Two hundred people discover at the same moment that they are one crowd. It does what crowds do. It lurches toward the doors it knows.',
        'Vincent has the lobby doors braced open with his whole body and his clipboard, and his voice cuts through the dust in the flat register that security guards learn and never use. "West stairs! Not the escalators! West stairs! Walk! Walk! Walk!"',
        'The man in the gray puffer is on one knee, looking at his phone. It is still showing him a map.',
        'You have about thirty seconds, and nobody is going to tell you what to do with them.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch2_run',
        label: 'Run. Go with the crowd up the west stairs and out.',
        effect: (s) => {
          s.flags['ch2_fled'] = true;
          s.flags['ch2_power_use'] = 'none';
          s.flags['ch2_exposure'] = 0;
        },
        nextSceneId: 'ch2_mattias_stair',
      },
      {
        id: 'ch2_hands',
        label:
          'Grab the woman with the coffees and the man in the puffer and push them toward the stairs. Hands only.',
        effect: (s) => {
          s.flags['ch2_fled'] = false;
          s.flags['ch2_power_use'] = 'none';
          s.flags['ch2_exposure'] = 0;
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 2,
            visibility: 'witnessed_public',
            sceneId: 'ch2_first_failure',
          });
        },
        nextSceneId: 'ch2_mattias_stair',
      },
      {
        id: 'ch2_power_covered',
        label: (s) =>
          boolFlag(s, 'ch2_mask_brought')
            ? 'Pull your mask on and use it.'
            : 'Drag your scarf up over your face and use it.',
        visible: (s) => isPlayerPowered(s),
        effect: (s) => {
          s.flags['ch2_fled'] = false;
          s.flags['ch2_power_use'] = 'covered';
          s.flags['ch2_exposure'] = Math.max(numFlag(s, 'ch2_exposure'), 1);
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_public',
            sceneId: 'ch2_first_failure',
          });
          if (s.powerOrigin) {
            s.narrativeFeed.push(ORIGIN_FIRST_USE[s.powerOrigin]);
          }
        },
        nextSceneId: 'ch2_mattias_stair',
      },
      {
        id: 'ch2_power_bare',
        label: "There's no time for a mask. Use it, face showing.",
        visible: (s) => isPlayerPowered(s),
        effect: (s) => {
          s.flags['ch2_fled'] = false;
          s.flags['ch2_power_use'] = 'bare';
          s.flags['ch2_exposure'] = 3;
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 5,
            visibility: 'public',
            sceneId: 'ch2_first_failure',
          });
          if (s.powerOrigin) {
            s.narrativeFeed.push(ORIGIN_FIRST_USE[s.powerOrigin]);
          }
        },
        nextSceneId: 'ch2_mattias_stair',
      },
    ],
  },

  // ── 5 · ch2_mattias_stair ──────────────────────────────────────────────────
  ch2_mattias_stair: {
    id: 'ch2_mattias_stair',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '8:51 a.m.',
    paragraphs: (s) => {
      const lines: string[] = [];

      if (boolFlag(s, 'ch2_fled')) {
        lines.push(
          'Lakeview Avenue is a hundred people coughing the same cough. The dust has painted all of them the same color, gray from hair to shoes, and you cannot tell the commuters from the lawyers. Sirens are somewhere far off and not getting closer.',
        );
      } else {
        lines.push(
          'The lobby is a cave with the lights going. The west stair door is open, and people are coming down it in a line that never quite becomes a line. Someone has put a cone on the loose tread of the east escalator, and the cone is on its side, and the escalator is not there anymore.',
        );
      }

      lines.push(
        'Then: "Left. Left. Don\'t look at it. Look at the door."',
        "Mattias Cole comes out of the stairwell with five people in front of him, and he is moving them the way you'd move a flock, with his arms out and his body between them and whatever's behind. The good suit is a rumor. His hair is gray with dust. There's a woman over his shoulder whose name you don't know, a project engineer with a lanyard and one shoe.",
        'He sets her down against the wall as though she were a box that might break and says to nobody, "Medic. Somebody."',
        'Then he sees you.',
        '"Oh, good," he says. "You."',
      );

      if (boolFlag(s, 'prologue_shift_clapback') || boolFlag(s, 'shift_mattias_clapback')) {
        lines.push(
          'His eyes go over you once, head to foot, and the edge of his mouth does something that on another day would be a smirk. "Save the speech for HR."',
        );
      }

      lines.push(
        `"You're early," he says. "Penrose will be thrilled. Sixth floor east, she won't leave Moreau. There's a beam across Moreau's leg and the ceiling's still making up its mind. Two more of ours under a desk. Above that, Yardline's crew was cutting on seven. Nobody's heard anything since the floor went."`,
        'He wipes his face with the back of a wrist and makes it worse.',
        `"I tried the beam. It doesn't move for one man. Facade came down on Third, and there are cars under it, and I can hear people in them. I can move a car." He says it flat, like a fact he dislikes. "I can't be in two places. Neither can you. Do the math."`,
        'He doesn\'t wait to see if you do. He puts a hand on the shoulder of the nearest person he\'s rescued, turns them toward the street, says "Out," and goes through the side door onto Third Street, into the dust, and the dust closes behind him.',
        "You don't see him do anything else. You see the place where he was, and the door still swinging.",
        "You have no way to follow him, and he has made it clear you'd have no reason to.",
      );

      return lines;
    },
    choices: [
      {
        id: 'ch2_mattias_defer',
        label: "Nod. 'Go.'",
        effect: (s) => {
          s.flags['ch2_mattias_tone'] = 'defer';
          s.flags['ch2_round'] = 1;
        },
        nextSceneId: 'ch2_r1_decide',
      },
      {
        id: 'ch2_mattias_mock',
        label: "'Look at you. A hero.'",
        effect: (s) => {
          s.flags['ch2_mattias_tone'] = 'mock';
          s.flags['ch2_round'] = 1;
          s.narrativeFeed.push('"Look at you," he says back, without turning. "Standing."');
        },
        nextSceneId: 'ch2_r1_decide',
      },
      {
        id: 'ch2_mattias_ask',
        label: "'Stay. We need hands in here.'",
        effect: (s) => {
          s.flags['ch2_mattias_tone'] = 'ask';
          s.flags['ch2_round'] = 1;
          s.narrativeFeed.push(
            '"I need hands out there," he says, already moving. "Don\'t tell me what I need."',
          );
        },
        nextSceneId: 'ch2_r1_decide',
      },
    ],
  },

  // ── 6 · ch2_r1_decide (LOCKED) ─────────────────────────────────────────────
  ch2_r1_decide: {
    id: 'ch2_r1_decide',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '8:52 a.m.',
    onEnter: (s) => {
      s.flags['ch2_round'] = 1;
    },
    paragraphs: (s) => {
      const lines = [
        'The building has stopped moving for the moment. This is not the same as stopping.',
        "Everything you can do is in one of three places. You can feel the shape of each one the way you feel a bill you haven't opened.",
        "The concourse. The crack over the east escalator hall has stopped talking and started listening. Forty people are still in the hall beneath it, some walking, some not, some holding up their phones. Vincent has the lobby door and a voice. If that ceiling goes, there's nothing between it and them.",
        'Level six. Penrose\'s voice comes down the service stair in pieces, not loud: a manager\'s voice with the manager taken out of it. "Britney. Britney, look at me."',
        "Level seven. Nobody is calling from seven. You've learned in the last five minutes that silent and empty are different things.",
        "You get one minute that counts, then another, then another. You can't hold the numbers in your head, so you hold faces.",
        LDI_READ_THE_ROOM[getLdiDivision(s)],
      ];
      const rescueUtility = getUtilityPowerBeat(s, 'ch2_rescue_read');
      if (rescueUtility) {
        lines.push(rescueUtility);
      }
      return lines;
    },
    choices: [
      {
        id: 'ch2_r1_a',
        label: 'The concourse. Get under the crack and keep it from becoming a ceiling.',
        effect: (s) => {
          applyZoneWork(s, 'A', 1, { useSignature: false });
        },
        nextSceneId: 'ch2_r1_result',
      },
      {
        id: 'ch2_r1_a_sig',
        label: (s) => getOriginSignatureForZone(s, 'A')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'A'),
        effect: (s) => {
          applyZoneWork(s, 'A', 1, { useSignature: true });
        },
        nextSceneId: 'ch2_r1_result',
      },
      {
        id: 'ch2_r1_b',
        label: "Level six. Take the service stair toward Penrose's voice.",
        effect: (s) => {
          applyZoneWork(s, 'B', 1, { useSignature: false });
        },
        nextSceneId: 'ch2_r1_result',
      },
      {
        id: 'ch2_r1_b_sig',
        label: (s) => getOriginSignatureForZone(s, 'B')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'B'),
        effect: (s) => {
          applyZoneWork(s, 'B', 1, { useSignature: true });
        },
        nextSceneId: 'ch2_r1_result',
      },
      {
        id: 'ch2_r1_c',
        label:
          'Level seven. Nobody is calling from seven, and that is not the same as nobody being there.',
        effect: (s) => {
          s.flags['ch2_pending_c_round'] = 1;
          s.flags['ch2_pending_c_sig'] = false;
        },
        nextSceneId: (s) => {
          if (!boolFlag(s, 'ch2_c_vow_done')) return 'ch2_c_vow';
          applyZoneWork(s, 'C', 1, { useSignature: false });
          return 'ch2_r1_result';
        },
      },
      {
        id: 'ch2_r1_c_sig',
        label: (s) => getOriginSignatureForZone(s, 'C')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'C'),
        effect: (s) => {
          s.flags['ch2_pending_c_round'] = 1;
          s.flags['ch2_pending_c_sig'] = true;
        },
        nextSceneId: (s) => {
          if (!boolFlag(s, 'ch2_c_vow_done')) return 'ch2_c_vow';
          applyZoneWork(s, 'C', 1, { useSignature: true });
          return 'ch2_r1_result';
        },
      },
      {
        id: 'ch2_r1_loot_atlas',
        label:
          'Ignore the rescues—slip past the cracked glass on Level 6 into the ATLAS Energy executive suite and loot the encrypted Microgrid drive and corporate cash envelope.',
        visible: (s) => !boolFlag(s, 'ch2_atlas_drive_stolen'),
        hint: { kind: 'path', label: 'Villain / Opportunist · +$750, +12 RP & Harlan Pierce Leverage (Costs Round 1)' },
        effect: (s) => {
          s.flags['ch2_r1_zone'] = 'atlas';
          s.flags['ch2_atlas_drive_stolen'] = true;
          s.money += 750;
          s.resourcePoints += 12;
          recordAlignmentAction(s, {
            axis: s.alignment.startingMotivation === 'own_justice' ? 'vigilante' : 'villain',
            amount: 6,
            visibility: 'secret',
            sceneId: 'ch2_r1_loot_atlas',
          });
          recordHiddenMemory(s, {
            id: 'ch2_atlas_vault_looted',
            subject: 'pierce',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'slipped into the fractured Level 6 ATLAS suite during the collapse and took the encrypted Microgrid drive and executive cash',
            sceneId: 'ch2_r1_decide',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'Inside a buckled Level 6 briefcase, the empty foam cutout for ATLAS Energy’s Phase One drive sits buried under ceiling dust.',
          });
        },
        nextSceneId: 'ch2_r1_result',
      },
      {
        id: 'ch2_r1_stay',
        label: 'Stay out. Pull people off the sidewalk and keep them away from the building.',
        effect: (s) => {
          s.flags['ch2_r1_zone'] = 'stay';
        },
        nextSceneId: 'ch2_r1_result',
      },
    ],
  },

  // ── 7 · ch2_r1_result (LOCKED) ─────────────────────────────────────────────
  ch2_r1_result: {
    id: 'ch2_r1_result',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '8:52–8:54 a.m.',
    paragraphs: (s) => {
      const zone = strFlag(s, 'ch2_r1_zone', 'stay');
      const powerMode = getPowerUseMode(s);
      const div = getLdiDivision(s);
      const sigUsed = boolFlag(s, 'ch2_r1_sig_used');
      const lines: string[] = [];

      if (zone === 'A') {
        lines.push(
          'You go to the crack, not away from it.',
          'Forty-odd people are standing in a hall they have decided is safe because they\'re in it. You put your back to the east escalator hall and say the only sentence that works on a crowd. "Walk. Don\'t run. West stairs. Walk." Then you say it again to the man in the gray puffer, personally, because crowds are made of men in puffers.',
        );
        if (powerMode === 'none') {
          lines.push(
            "The kiosk's steel shutter is lying where the slab left it. You and a transit cop drag it across the worst of the gap, push a luggage cart underneath, and wedge both with a bench. It won't hold a ceiling. It might hold a second.",
          );
        } else {
          lines.push(
            "You do what your power does. The ceiling doesn't stop falling. It falls slower.",
          );
        }
        if (sigUsed) {
          const spec = getOriginSignatureForZone(s, 'A');
          if (spec) {
            lines.push(spec.resultLine, spec.costLine);
          }
        }
        if (boolFlag(s, 'ch2_r1_div_used') && (div === 'ldi_security' || div === 'ldi_comms')) {
          const bonus = LDI_ZONE_BONUS[div];
          if (bonus) lines.push(bonus.line);
        }
        lines.push(
          "Vincent passes people through the lobby doors like a bouncer who loves everyone. Thirty. Thirty-five. The hall thins to a handful, and the crack above it hasn't grown. It's thinking.",
          '"Thought you were early," Vincent says, hauling a woman through by her coat. "Not insane."',
        );
      } else if (zone === 'B') {
        lines.push(
          "The service stair is a throat of poured concrete and dust. At six, the corridor is a lean-to. Behind a wall of frosted glass the conference room is intact, a pale Monday, the screen still holding a slide: ATLAS ENERGY / CALLOWAY MICROGRID / PHASE ONE. Past it, where the office was, there isn't an office. There is a slope.",
          "Jessica Penrose is on her knees in the rubble with both hands pressed to Britney Moreau's thigh, her blazer dark to the wrist. She doesn't look up.",
          '"You\'re early," she says, as if logging it for a file.',
          'A beam the width of a door lies across Britney\'s leg. Britney is conscious and furious about it. "I\'m fine," she says. "Penrose, go. You\'re bleeding on my — it\'s a nice rug."',
          '"Cole tried the beam," Penrose says to you. "He said he\'d send someone. He sent you." Her voice cracks on you and she covers it with a cough.',
        );
        if (powerMode === 'none') {
          lines.push(
            "You take Penrose's scarf and Britney's belt and do the thing you learned from a poster and a weekend: pressure first, then the line, then the lean of the beam. The man under the desk is awake. You get him out. The woman beside him isn't talking yet. The beam you leave. Nothing on this floor can lift it, and you're not going to find out the hard way.",
          );
        } else {
          lines.push(
            "You take the weight of the beam off Britney's leg for as long as you can hold it, and Penrose pulls her clear with a sound you'd rather not have heard. The man under the desk is next. The woman beside him still isn't talking.",
          );
        }
        if (sigUsed) {
          const spec = getOriginSignatureForZone(s, 'B');
          if (spec) {
            lines.push(spec.resultLine, spec.costLine);
          }
        }
        if (boolFlag(s, 'ch2_r1_div_used') && div === 'ldi_safety') {
          const bonus = LDI_ZONE_BONUS.ldi_safety;
          if (bonus) lines.push(bonus.line);
        }
        lines.push('By the time you straighten, the floor is moving the way a boat moves.');
      } else if (zone === 'C') {
        const triage = strFlag(s, 'ch2_triage', 'heavy');
        if (triage === 'heavy') {
          if (powerMode === 'none') {
            lines.push(
              "The girder over Dale takes everything you have. You use the crew's own bottle jack, a length of rebar and Hector's voice for leverage, counting out loud in a language you don't speak, and Dale comes out in one long ugly moment and sits against the wall with his radio in his lap, gray to the lips.",
            );
          } else {
            lines.push(
              "The girder over Dale takes everything you have. You take the girder's weight the way you'd take a heavy door from someone, and Dale slides out from under it with his radio in both hands.",
            );
          }
          lines.push(
            '"Not bad," he says. "Not bad."',
            'The other five are where you left them. Hector watches you with an expression you will remember.',
          );
        } else {
          lines.push(
            'Teo comes out first. He isn\'t hurt, only cut off by a partition, and he is shaking so hard his hard hat rattles. Pete Navarro next. Then you\'re out of minutes. Behind you Dale says, very quietly, "Go on. Take the ones who\'ll walk." He means it. It doesn\'t help.',
          );
        }
        if (sigUsed) {
          const spec = getOriginSignatureForZone(s, 'C');
          if (spec) {
            lines.push(spec.resultLine, spec.costLine);
          }
        }
        if (boolFlag(s, 'ch2_r1_div_used') && div === 'ldi_risk') {
          const bonus = LDI_ZONE_BONUS.ldi_risk;
          if (bonus) lines.push(bonus.line);
        }
      } else if (zone === 'atlas') {
        lines.push(
          'While screams echo down the east stairwell, you duck through the buckled frosted glass of the Level 6 ATLAS Energy briefing room. The ceiling groans overhead, yet the conference table stands untouched—an encrypted solid-state drive still plugged into the demo dock beside an unsealed corporate courier envelope holding $750 in crisp per-diem bills and twelve Resource Points of prototype microgrid capacitors.',
          'You sweep all of it into your bag and snap a clean frame of Harlan Pierce’s Revision Three override memo before the glass wall shatters behind you. Nobody saw you enter, and nobody is looking at the empty briefcase.',
        );
      } else {
        lines.push(
          "You stay on the sidewalk. You pull a man out of a taxi on Third with the door crushed in around him, and then a woman, and then you're holding a stranger's coffee for her while she screams at a phone. It's work. It is actually work. Above you, the building keeps making noises like a throat.",
        );
        if (isPlayerPowered(s)) {
          lines.push(
            'You are the only one on the street who could do something about the sounds. You pull another man out of a car.',
          );
        }
      }

      if (powerMode !== 'none' && (zone === 'A' || zone === 'B' || zone === 'C')) {
        const showcase = getSpecificPowerShowcase(s, 'rescue');
        if (showcase) lines.push(showcase);
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_r1_continue',
        label: 'Continue.',
        nextSceneId: 'ch2_r2_escalation',
      },
    ],
  },

  // ── 8 · ch2_c_vow (LOCKED) ─────────────────────────────────────────────────
  ch2_c_vow: {
    id: 'ch2_c_vow',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: 'Level 7, 8:53 a.m.',
    paragraphs: () => [
      'Seven is where the building stopped lying.',
      'The floor is a ramp. Where the east wall was there is a view of Third Street through a hole with rebar teeth, and cold coming through it. The saw-cut girders lie where they fell, bright steel at the ends, the cuts still clean enough to smell the cutting oil.',
      'Nobody is shouting. You learn why in about four seconds. "Quiet," a man is saying, in the kind of voice that carries because it doesn\'t try to. "Everybody stay quiet. A voice is a load. Don\'t move the dust."',
      "Hector Lund is mid-forties, with a face like a closed door and both legs under a slab of floor from the knee. He's giving orders to people who can't move, because it's the only job left.",
      'There are six of them. Dale Whitcomb is pinned beneath a transfer girder on the far side with his eyes open, a radio on his chest that he holds in both hands like a rosary. Teo Marrero is twenty-two and uninjured, cut off behind a collapsed partition, and he is looking at you with the whole of his face. Three more, Luis Ferreira, Andre Boyd, Pete Navarro, are caught in places that look survivable if nobody breathes wrong.',
      'Dale speaks first. His voice is a clean, level voice, a superintendent\'s. "Revision three," he says. "Somebody tell them it was revision three." Then, to Hector, quietly: "Don\'t let it be the kid."',
      "Hector doesn't answer. He looks at you.",
      '"You\'re not fire department," he says. "You can\'t lift everything. I\'d like you to know I know that." He breathes once through his nose. "Pick."',
      '"You\'re coming back," Teo says. It isn\'t a question. It\'s a boy trying to make it one.',
    ],
    choices: [
      {
        id: 'ch2_vow_heavy_yes',
        label: "'Dale first. Then Hector. I'm coming back for all of you.'",
        effect: (s) => resolveCrewVowChoice(s, 'heavy', true),
        nextSceneId: (s) => getPostVowTarget(s),
      },
      {
        id: 'ch2_novow_heavy',
        label: 'Say nothing. Go to Dale and start lifting.',
        effect: (s) => resolveCrewVowChoice(s, 'heavy', false),
        nextSceneId: (s) => getPostVowTarget(s),
      },
      {
        id: 'ch2_vow_many_yes',
        label: "'Teo, you're with me. Then the rest. I'm coming back for all of you.'",
        effect: (s) => resolveCrewVowChoice(s, 'many', true),
        nextSceneId: (s) => getPostVowTarget(s),
      },
      {
        id: 'ch2_novow_many',
        label: 'Say nothing. Go to Teo and Pete and start moving.',
        effect: (s) => resolveCrewVowChoice(s, 'many', false),
        nextSceneId: (s) => getPostVowTarget(s),
      },
    ],
  },

  // ── 9 · ch2_r2_escalation (LOCKED) ─────────────────────────────────────────
  ch2_r2_escalation: {
    id: 'ch2_r2_escalation',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '8:54 a.m.',
    onEnter: (s) => {
      s.flags['ch2_round'] = 2;
      applyFireDepartmentBonus(s, false);
    },
    paragraphs: (s) => {
      const lines = [
        'The sirens finally arrive. Lakeview Avenue fills with red.',
        "Fairfield Fire & Rescue comes in the way they were taught: fast, loud, all at once. Engine 4, Ladder 2, Rescue 1, a battalion buggy with its door still swinging. A woman in a white helmet climbs out of it with a megaphone in one hand and a radio in the other, looks at Calloway Building for exactly as long as she can afford, and makes a decision you can see she doesn't like.",
        'Chief Loretta Banks is fifty-five, and has the face of someone who has already attended this funeral in her head.',
      ];

      if (boolFlag(s, 'ch2_visited_a_r1')) {
        lines.push(
          'Her people are walking into a concourse that\'s already moving. She gives you one second of arithmetic as she passes. "Whoever did that," she says, to nobody, "thank you."',
        );
      } else {
        lines.push(
          'Her people stop at the lobby doors. Through the glass, the hall is still full, and the crack over the east escalator hall is still deciding. Banks puts the megaphone to her mouth. "Out. All of you. Out."',
        );
      }

      lines.push(
        '"All personnel withdraw," she says, and the megaphone makes it flat and clean. "Calloway is structurally unsound. Nobody enters. Nobody. Civilians to the Lakeview cordon. Firefighters to the perimeter."',
        'She says it twice. She says it like she\'s reading it, because she\'s been told to read it. Then, lower, to the lieutenant beside her, not meant for you: "I\'ve got eleven people and one building that\'s still moving. I\'m not trading eleven for forty."',
        "She isn't wrong. That's what makes it hard.",
        "Above you, the east side lets out a second, smaller breath. A slab the size of a car comes off the sixth floor and lands on Third Street, and the street shakes like a dropped tray. People scream, and the scream is almost a relief, because it means they're still there to do it.",
      );

      if (numFlag(s, 'ch2_exposure') > 0) {
        lines.push(
          'Somewhere behind the cordon, a camera operator swings a lens toward whatever it was you did a minute ago.',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_r2_esc_continue',
        label: 'Continue.',
        nextSceneId: 'ch2_r2_decide',
      },
    ],
  },

  // ── 10 · ch2_r2_decide (LOCKED) ────────────────────────────────────────────
  ch2_r2_decide: {
    id: 'ch2_r2_decide',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '8:55 a.m.',
    paragraphs: (s) => {
      const div = getLdiDivision(s);
      const lines = [
        'Banks has given an order, and the order is reasonable. Behind it there are people. You can hear them if you stop breathing.',
      ];

      if (div === 'ldi_legal') {
        lines.push(
          'You know the permit. Section 4.2 gives LDI\'s authorized representatives emergency access to the site "at their own risk." You are, as of this morning, an authorized representative.',
        );
      } else if (div === 'ldi_comms') {
        lines.push(
          "You know what a cordon is, and who it's for. Banks will give a person with a clipboard and a press badge exactly one warning, and it will sound like two.",
        );
      }

      const r2Utility = getUtilityPowerBeat(s, 'ch2_rescue_read');
      if (r2Utility) {
        lines.push(r2Utility);
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_r2_comply',
        label: 'Obey. Step back to the cordon and give Banks everything you know about this building.',
        effect: (s) => {
          s.flags['ch2_r2_zone'] = 'comply';
          s.flags['ch2_fd_complied'] = true;
          applyFireDepartmentBonus(s, true);
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
        },
        nextSceneId: 'ch2_r2_result',
      },
      {
        id: 'ch2_r2_a',
        label: 'Go back to the concourse.',
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, false);
          applyZoneWork(s, 'A', 2, { useSignature: false });
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
        },
        nextSceneId: 'ch2_r2_result',
      },
      {
        id: 'ch2_r2_a_sig',
        label: (s) => getOriginSignatureForZone(s, 'A')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'A'),
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, false);
          applyZoneWork(s, 'A', 2, { useSignature: true });
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
        },
        nextSceneId: 'ch2_r2_result',
      },
      {
        id: 'ch2_r2_b',
        label: 'Go back up to six. Penrose is still holding on.',
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, false);
          applyZoneWork(s, 'B', 2, { useSignature: false });
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
        },
        nextSceneId: 'ch2_r2_result',
      },
      {
        id: 'ch2_r2_b_sig',
        label: (s) => getOriginSignatureForZone(s, 'B')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'B'),
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, false);
          applyZoneWork(s, 'B', 2, { useSignature: true });
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
        },
        nextSceneId: 'ch2_r2_result',
      },
      {
        id: 'ch2_r2_c',
        label: (s) =>
          boolFlag(s, 'ch2_vowed')
            ? 'Go back to seven. You said you would.'
            : 'Go back to seven.',
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, false);
          s.flags['ch2_pending_c_round'] = 2;
          s.flags['ch2_pending_c_sig'] = false;
        },
        nextSceneId: (s) => {
          if (!boolFlag(s, 'ch2_c_vow_done')) return 'ch2_c_vow';
          applyZoneWork(s, 'C', 2, { useSignature: false });
          return 'ch2_r2_result';
        },
      },
      {
        id: 'ch2_r2_c_sig',
        label: (s) => getOriginSignatureForZone(s, 'C')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'C'),
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, false);
          s.flags['ch2_pending_c_round'] = 2;
          s.flags['ch2_pending_c_sig'] = true;
        },
        nextSceneId: (s) => {
          if (!boolFlag(s, 'ch2_c_vow_done')) return 'ch2_c_vow';
          applyZoneWork(s, 'C', 2, { useSignature: true });
          return 'ch2_r2_result';
        },
      },
      {
        id: 'ch2_r2_legal_a',
        label:
          "Invoke Section 4.2 as LDI's authorized representative and enter the concourse legally.",
        visible: (s) => getLdiDivision(s) === 'ldi_legal',
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, true);
          applyZoneWork(s, 'A', 2, { useSignature: false });
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
        },
        nextSceneId: 'ch2_r2_result',
      },
      {
        id: 'ch2_r2_legal_b',
        label:
          "Invoke Section 4.2 as LDI's authorized representative and take the stair up to level six.",
        visible: (s) => getLdiDivision(s) === 'ldi_legal',
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, true);
          applyZoneWork(s, 'B', 2, { useSignature: false });
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
        },
        nextSceneId: 'ch2_r2_result',
      },
      {
        id: 'ch2_r2_legal_c',
        label:
          "Invoke Section 4.2 as LDI's authorized representative and go straight up to level seven.",
        visible: (s) => getLdiDivision(s) === 'ldi_legal',
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, true);
          s.flags['ch2_pending_c_round'] = 2;
          s.flags['ch2_pending_c_sig'] = false;
        },
        nextSceneId: (s) => {
          if (!boolFlag(s, 'ch2_c_vow_done')) return 'ch2_c_vow';
          applyZoneWork(s, 'C', 2, { useSignature: false });
          return 'ch2_r2_result';
        },
      },
      {
        id: 'ch2_r2_loot_atlas',
        label:
          'Slip past the fire line to Level 6’s ATLAS briefing suite and strip the encrypted Microgrid drive and corporate cash before the wing drops.',
        visible: (s) => !boolFlag(s, 'ch2_atlas_drive_stolen'),
        hint: { kind: 'path', label: 'Villain / Opportunist · +$750, +12 RP & Harlan Pierce Leverage (Costs Round 2)' },
        effect: (s) => {
          recordDefianceIfUnsanctioned(s, false);
          s.flags['ch2_r2_zone'] = 'atlas';
          s.flags['ch2_atlas_drive_stolen'] = true;
          s.money += 750;
          s.resourcePoints += 12;
          recordAlignmentAction(s, {
            axis: s.alignment.startingMotivation === 'own_justice' ? 'vigilante' : 'villain',
            amount: 6,
            visibility: 'secret',
            sceneId: 'ch2_r2_loot_atlas',
          });
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
          recordHiddenMemory(s, {
            id: 'ch2_atlas_vault_looted',
            subject: 'pierce',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'slipped into the fractured Level 6 ATLAS suite during Round 2 and took the encrypted Microgrid drive and executive cash',
            sceneId: 'ch2_r2_decide',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'Inside a buckled Level 6 briefcase, the empty foam cutout for ATLAS Energy’s Phase One drive sits buried under ceiling dust.',
          });
        },
        nextSceneId: 'ch2_r2_result',
      },
      {
        id: 'ch2_r2_stay',
        label: 'Stay out. Keep pulling people off the sidewalk.',
        effect: (s) => {
          s.flags['ch2_r2_zone'] = 'stay';
          recordVowBreakIfApplicable(s, 'ch2_r2_decide');
        },
        nextSceneId: 'ch2_r2_result',
      },
    ],
  },

  // ── 11 · ch2_r2_result (LOCKED) ────────────────────────────────────────────
  ch2_r2_result: {
    id: 'ch2_r2_result',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '8:55–8:58 a.m.',
    paragraphs: (s) => {
      const zone = strFlag(s, 'ch2_r2_zone', 'stay');
      const div = getLdiDivision(s);
      const sigUsed = boolFlag(s, 'ch2_r2_sig_used');
      const lines: string[] = [];

      if (zone === 'comply') {
        lines.push('You step back to the cordon and tell Banks what you know.');
        if (div === 'ldi_systems') {
          lines.push(
            "You give her the sequence, in order, out loud. Seven carries eight. The transfer girder is the thing that's keeping eight off six. If the girder on seven lets go, six goes. She writes it on her glove. She writes it as though she's being handed something.",
          );
        } else {
          lines.push(
            "You give her what you have. It's less than you'd like and more than anyone else standing here.",
          );
        }
        lines.push(
          '"Good," Banks says. Her eyes are on the building. "Now stay."',
          "You stay. You stand where you were told to stand, behind a yellow ribbon that's mostly an idea. If you stop breathing, you can hear a voice from seven. One voice. Then not even that.",
        );
      } else if (zone === 'A') {
        if (boolFlag(s, 'ch2_visited_a_r1') && isZoneADone(s)) {
          lines.push(
            "The concourse is empty. Banks's people have it. You've spent a minute on a finished job. You don't know that until you're standing in it, looking at your own footprints.",
          );
        } else {
          lines.push(
            "You go back into the hall with the firefighters behind you. The crack over the escalators has opened a hand's width since you left. You do the job twice as fast. When the last person is through the lobby doors, the ceiling sighs, and you go out after them.",
          );
        }
        if (sigUsed) {
          const spec = getOriginSignatureForZone(s, 'A');
          if (spec) lines.push(spec.resultLine, spec.costLine);
        }
        if (boolFlag(s, 'ch2_r2_div_used') && (div === 'ldi_security' || div === 'ldi_comms')) {
          const bonus = LDI_ZONE_BONUS[div];
          if (bonus) lines.push(bonus.line);
        }
      } else if (zone === 'B') {
        if (boolFlag(s, 'ch2_visited_b_r1')) {
          lines.push(
            'Penrose has not moved. She has Britney\'s head in her lap, and her blazer is somebody else\'s blood to the elbow. The woman who wasn\'t talking is talking: she\'s asking for her mother. You do the second beam. You do the third thing, the one nobody tells you about, which is to look at Penrose and say, "I\'ve got her. Go."',
            '"No," Penrose says. She doesn\'t raise her voice. "I\'m not going to be a person who left."',
          );
        } else {
          lines.push(
            "Britney has stopped being furious. That's the first thing you notice. She's gray and quiet, and Penrose's hands are the only thing between her and the floor.",
          );
        }
        if (sigUsed) {
          const spec = getOriginSignatureForZone(s, 'B');
          if (spec) lines.push(spec.resultLine, spec.costLine);
        }
        if (boolFlag(s, 'ch2_r2_div_used') && div === 'ldi_safety') {
          const bonus = LDI_ZONE_BONUS.ldi_safety;
          if (bonus) lines.push(bonus.line);
        }
      } else if (zone === 'C') {
        const triage = strFlag(s, 'ch2_triage', 'heavy');
        const passes = numFlag(s, 'ch2_c_work_passes');
        if (triage === 'heavy') {
          if (passes === 1) {
            lines.push(
              "The girder over Dale takes everything you have. You heave until your lungs taste of iron, and Dale slides out from under it with his radio in both hands. \"Not bad,\" he says. \"Not bad.\" Hector watches you with an expression you will remember.",
            );
          } else {
            lines.push(
              "Hector comes out with a sound you'll hear again at three in the morning. He can't walk. He doesn't ask you to carry him. You carry him. He says, into your shoulder, \"My daughter's twelve.\" You say you know. You don't.",
            );
          }
        } else {
          if (passes === 1) {
            lines.push(
              'Teo comes out first, shaking so hard his hard hat rattles. Pete Navarro next. Behind you Dale says, very quietly, "Go on. Take the ones who\'ll walk."',
            );
          } else {
            lines.push(
              'Luis and Andre come out together, supporting each other like men leaving a bar. You get them to the stair. Behind you, Hector says, calmly, "Go back." Not to you. To the dark where the others are.',
            );
          }
        }
        if (sigUsed) {
          const spec = getOriginSignatureForZone(s, 'C');
          if (spec) lines.push(spec.resultLine, spec.costLine);
        }
        if (boolFlag(s, 'ch2_r2_div_used') && div === 'ldi_risk') {
          const bonus = LDI_ZONE_BONUS.ldi_risk;
          if (bonus) lines.push(bonus.line);
        }
      } else if (zone === 'atlas') {
        lines.push(
          'You vault through the buckling Level 6 glass wall ahead of the dust plume and strip the ATLAS Energy conference table clean—pocketing the encrypted Microgrid prototype drive, $750 in executive courier cash, and twelve Resource Points of micro-capacitors just before the east ceiling groans.',
        );
      } else {
        lines.push(
          'You stay outside the tape, hauling a stunned delivery driver clear of a shattered storefront and keeping a cluster of commuters from walking back under the scaffolding. Above you, Calloway groans again.',
        );
      }

      if (getPowerUseMode(s) !== 'none' && (zone === 'A' || zone === 'B' || zone === 'C')) {
        const showcase = getSpecificPowerShowcase(s, 'rescue');
        if (showcase) lines.push(showcase);
      }

      if (boolFlag(s, 'ch2_vowed') && zone !== 'C') {
        lines.push("You said you were coming back. That's all the text says. It's enough.");
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_r2_continue',
        label: 'Continue.',
        nextSceneId: 'ch2_metanite',
      },
    ],
  },

  // ── 12 · ch2_metanite (LOCKED) ─────────────────────────────────────────────
  ch2_metanite: {
    id: 'ch2_metanite',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '8:56 a.m.',
    paragraphs: () => [
      'He arrives the way weather arrives.',
      "First the sound, a hard round thud the air makes when something moves through it faster than it was asked to. Then the helicopters, three of them, in newsroom colors, swinging in over Third Street as if they'd been waiting. Then he is simply there on Lakeview Avenue, and everyone has stopped looking at the building.",
      "The light on him belongs to someone else's day. He is tall in a way that photographs well. When he speaks, his voice is amplified by nothing at all and reaches the cordon anyway.",
      '"Folks! Everybody stay calm. Metanite\'s here."',
      'Banks is already walking toward him. "Metanite, the structure is—"',
      '"I read the structure from the air, Chief." He doesn\'t look at her. He looks at the cameras. "Sixth floor, east wing. That\'s where the people are."',
      '"Six, and seven—"',
      '"Six is where the cameras are," he says, and smiles at one of them. "I\'ll take six."',
      'He lifts. Not toward six. Not yet. He circles the building once for the cameras, a long slow loop with his arms out, and the cameras love it, and the loop takes two minutes you do not have.',
      'Seven is the floor with no windows.',
      'He passes within a few feet of where you are, close enough to feel the displaced air in your chest.',
    ],
    choices: [
      {
        id: 'ch2_metanite_ask',
        label:
          "Say it to his face. 'There's a crew on seven. Nobody can see them from the street.'",
        effect: (s) => {
          const bold = s.personality.arrogant >= 55 || s.personality.cautious <= 45;
          s.narrativeFeed.push(
            bold
              ? 'You say what he wants to hear: that seven is the hard one, and the hard one is the one that gets remembered.'
              : "You say please. You say it like you mean it, and it isn't a thing you're used to saying to a man in a cape.",
          );
          if (canPersuadeMetanite(s)) {
            s.flags['ch2_metanite_persuaded'] = true;
            recordHiddenMemory(s, {
              id: 'ch2_metanite_cooperated',
              subject: 'metanite',
              category: 'loyalty',
              visibility: 'witnessed',
              sentiment: 'positive',
              method: 'persuasion',
              rumorChannels: ['news'],
              summary: 'convinced Metanite to turn away from the sixth-floor cameras and open level seven',
              sceneId: 'ch2_metanite',
              actNumber: CH2_ACT,
              chapterNumber: CH2_NUM,
              rippleEcho:
                'On the noon replay, three news helicopters abruptly bank away from level six toward the blind east wall of level seven—and the anchor wonders aloud who changed Metanite’s mind.',
            });
            s.narrativeFeed.push(
              'He stops mid-air and tastes it. "Seven," he says. "On camera."',
              '"On camera."',
              '"Say my name when they ask who sent you." He is already moving. "And you\'re welcome in advance."',
            );
          } else {
            s.flags['ch2_metanite_persuaded'] = false;
            s.narrativeFeed.push(
              'He laughs, genuinely, a warm broadcast laugh. "Seven? You want me to dig, friend. I don\'t dig." And he goes to six.',
            );
          }
        },
        nextSceneId: 'ch2_r3_decide',
      },
      {
        id: 'ch2_metanite_challenge',
        label: "'You're going where the cameras are. The people who are dying aren't there.'",
        effect: (s) => {
          s.flags['ch2_metanite_persuaded'] = false;
          const onCamera = numFlag(s, 'ch2_exposure') > 0;
          recordHiddenMemory(s, {
            id: 'ch2_metanite_challenged',
            subject: 'metanite',
            category: 'defiance',
            visibility: onCamera ? 'witnessed' : 'rumored',
            sentiment: 'negative',
            method: 'intimidation',
            rumorChannels: onCamera ? ['news', 'street'] : ['street'],
            summary: 'called Metanite out for chasing the sixth-floor cameras instead of level seven',
            sceneId: 'ch2_metanite',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'A hot mic on Lakeview Avenue caught half a sentence aimed straight up at Metanite’s cape, and by evening local social feeds are arguing over who said it.',
          });
          s.narrativeFeed.push(
            onCamera
              ? "He doesn't answer. His smile doesn't move. It just stops being for you."
              : 'He glances down at you, and for half a second there is a person in there who is tired of being looked at. Then it\'s gone. "You can say that to the cameras after," he says, and goes to six.',
          );
        },
        nextSceneId: 'ch2_r3_decide',
      },
      {
        id: 'ch2_metanite_ignore',
        label: "Don't waste the breath. Go back in.",
        effect: (s) => {
          s.flags['ch2_metanite_persuaded'] = false;
          s.narrativeFeed.push(
            "He's already a star in the air above the east wing. You turn and run for the lobby.",
          );
        },
        nextSceneId: 'ch2_r3_decide',
      },
    ],
  },

  // ── 13 · ch2_r3_decide (LOCKED) ────────────────────────────────────────────
  ch2_r3_decide: {
    id: 'ch2_r3_decide',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '9:01 a.m.',
    onEnter: (s) => {
      s.flags['ch2_round'] = 3;
      applyMetaniteCommit(s);
      if (numFlag(s, 'ch2_a_ap') < ZONE_A_THRESHOLD) {
        s.flags['ch2_a_failed_901'] = true;
      }
    },
    paragraphs: (s) => {
      const div = getLdiDivision(s);
      const lines = [
        "Five minutes and a few seconds ago the building sat down. Now it's thinking about lying down.",
        div === 'ldi_systems'
          ? 'You can feel it in your soles, the way you felt Hollis. You know the order it will happen in. Seven goes first. Then six. The concourse last, and it will be quick.'
          : 'You can feel it in your soles, the way you felt Hollis.',
      ];

      if (isZoneADone(s)) {
        lines.push('Through the lobby doors, the escalator hall is empty and dark.');
      } else {
        lines.push(
          "Through the lobby doors you can see the crack over the escalator hall. It is wider. A handful of people inside it aren't moving, because they're filming.",
        );
      }

      lines.push('Above you, the east side of the building makes one long, low sound.');
      return lines;
    },
    choices: [
      {
        id: 'ch2_r3_a',
        label: 'The concourse. One more push.',
        effect: (s) => {
          applyZoneWork(s, 'A', 3, { useSignature: false });
          recordVowBreakIfApplicable(s, 'ch2_r3_decide');
        },
        nextSceneId: 'ch2_r3_carry',
      },
      {
        id: 'ch2_r3_a_sig',
        label: (s) => getOriginSignatureForZone(s, 'A')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'A'),
        effect: (s) => {
          applyZoneWork(s, 'A', 3, { useSignature: true });
          recordVowBreakIfApplicable(s, 'ch2_r3_decide');
        },
        nextSceneId: 'ch2_r3_carry',
      },
      {
        id: 'ch2_r3_b',
        label: 'Level six.',
        effect: (s) => {
          applyZoneWork(s, 'B', 3, { useSignature: false });
          recordVowBreakIfApplicable(s, 'ch2_r3_decide');
        },
        nextSceneId: 'ch2_r3_carry',
      },
      {
        id: 'ch2_r3_b_sig',
        label: (s) => getOriginSignatureForZone(s, 'B')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'B'),
        effect: (s) => {
          applyZoneWork(s, 'B', 3, { useSignature: true });
          recordVowBreakIfApplicable(s, 'ch2_r3_decide');
        },
        nextSceneId: 'ch2_r3_carry',
      },
      {
        id: 'ch2_r3_c',
        label: 'Level seven.',
        effect: (s) => {
          s.flags['ch2_pending_c_round'] = 3;
          s.flags['ch2_pending_c_sig'] = false;
        },
        nextSceneId: (s) => {
          if (!boolFlag(s, 'ch2_c_vow_done')) return 'ch2_c_vow';
          applyZoneWork(s, 'C', 3, { useSignature: false });
          return 'ch2_r3_carry';
        },
      },
      {
        id: 'ch2_r3_c_sig',
        label: (s) => getOriginSignatureForZone(s, 'C')?.choiceLabel ?? '',
        visible: (s) => canUseOriginSignature(s, 'C'),
        effect: (s) => {
          s.flags['ch2_pending_c_round'] = 3;
          s.flags['ch2_pending_c_sig'] = true;
        },
        nextSceneId: (s) => {
          if (!boolFlag(s, 'ch2_c_vow_done')) return 'ch2_c_vow';
          applyZoneWork(s, 'C', 3, { useSignature: true });
          return 'ch2_r3_carry';
        },
      },
      {
        id: 'ch2_r3_leave',
        label: 'Get out. Get yourself out and stay out.',
        effect: (s) => {
          s.flags['ch2_r3_zone'] = 'leave';
          recordVowBreakIfApplicable(s, 'ch2_r3_decide');
        },
        nextSceneId: 'ch2_r3_result',
      },
    ],
  },

  // ── 14 · ch2_r3_carry (LOCKED) ─────────────────────────────────────────────
  ch2_r3_carry: {
    id: 'ch2_r3_carry',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '9:03 a.m.',
    paragraphs: (s) => {
      const zone = strFlag(s, 'ch2_r3_zone', 'A');
      const lines = [
        "The building starts a sentence it isn't going to finish.",
        "You have enough left for one more carry. You always did. That's what they'll say later, the people who weren't here. The hard part is that you know exactly who it won't be.",
      ];

      if (boolFlag(s, 'ch2_r3_sig_used')) {
        const z = zone === 'A' || zone === 'B' || zone === 'C' ? zone : 'A';
        const spec = getOriginSignatureForZone(s, z);
        if (spec) {
          lines.push(spec.resultLine, spec.costLine);
        }
      }

      if (zone === 'C' && getZoneCExtracted(s).length >= ALL_CREW_IDS.length) {
        lines.push('Seven is empty behind you. Every name from Yardline is already on the stair.');
      } else if (zone === 'B' && isZoneBSatisfied(s)) {
        lines.push('Six is clear behind you. Penrose and Britney are already past the landing.');
      } else if (zone === 'A' && isZoneADone(s)) {
        lines.push('The concourse behind you is empty except for dust and a broken cone.');
      }

      return lines;
    },
    choices: [
      // Zone C carries
      {
        id: 'ch2_carry_dale',
        label:
          'Dale has the radio against his chest and his eyes shut. "Take the kid," he says. "I\'ve had a long time to think about it." Carry Dale out.',
        visible: (s) => strFlag(s, 'ch2_r3_zone') === 'C' && !isCrewMemberOut(s, 'dale'),
        effect: (s) => recordLastCarry(s, 'dale', ['dale']),
        nextSceneId: 'ch2_r3_result',
      },
      {
        id: 'ch2_carry_hector',
        label:
          'Hector has stopped giving orders. "Take whoever you can lift," he says. "I won\'t be the reason." Carry Hector out.',
        visible: (s) => strFlag(s, 'ch2_r3_zone') === 'C' && !isCrewMemberOut(s, 'hector'),
        effect: (s) => recordLastCarry(s, 'hector', ['hector']),
        nextSceneId: 'ch2_r3_result',
      },
      {
        id: 'ch2_carry_teo',
        label:
          'Teo says nothing. He has his hands out like a person trying to hold the door shut. Carry Teo out.',
        visible: (s) => strFlag(s, 'ch2_r3_zone') === 'C' && !isCrewMemberOut(s, 'teo'),
        effect: (s) => recordLastCarry(s, 'teo', ['teo']),
        nextSceneId: 'ch2_r3_result',
      },
      {
        id: 'ch2_carry_pair',
        label:
          'Luis and Andre are holding on to each other and to the same pipe. Haul them both clear.',
        visible: (s) =>
          strFlag(s, 'ch2_r3_zone') === 'C' &&
          (!isCrewMemberOut(s, 'luis') || !isCrewMemberOut(s, 'andre')),
        effect: (s) => recordLastCarry(s, 'pair', ['luis', 'andre']),
        nextSceneId: 'ch2_r3_result',
      },
      {
        id: 'ch2_carry_pete',
        label: 'Pete Navarro has stopped talking about his truck. Pull Pete out.',
        visible: (s) => strFlag(s, 'ch2_r3_zone') === 'C' && !isCrewMemberOut(s, 'pete'),
        effect: (s) => recordLastCarry(s, 'pete', ['pete']),
        nextSceneId: 'ch2_r3_result',
      },
      // Zone B carries
      {
        id: 'ch2_carry_britney',
        label:
          "Britney's eyes are open. She is trying to say something about a rug. Lift Britney and get her to the stair.",
        visible: (s) => strFlag(s, 'ch2_r3_zone') === 'B' && !isZoneBSatisfied(s),
        effect: (s) => recordLastCarry(s, 'britney'),
        nextSceneId: 'ch2_r3_result',
      },
      {
        id: 'ch2_carry_penrose',
        label:
          "Penrose has Britney's head in her lap and the look of someone who made up her mind a long time ago. Pull Penrose out.",
        visible: (s) => strFlag(s, 'ch2_r3_zone') === 'B' && !isZoneBSatisfied(s),
        effect: (s) => recordLastCarry(s, 'penrose'),
        nextSceneId: 'ch2_r3_result',
      },
      // Zone A carries
      {
        id: 'ch2_carry_hall',
        label: 'The six people nearest the east hall, still filming. Shove them through the door.',
        visible: (s) => strFlag(s, 'ch2_r3_zone') === 'A' && !isZoneADone(s),
        effect: (s) => recordLastCarry(s, 'hall'),
        nextSceneId: 'ch2_r3_result',
      },
      {
        id: 'ch2_carry_vincent',
        label: 'Vincent has the door, and the door has him. Tear him loose and drag him out.',
        visible: (s) => strFlag(s, 'ch2_r3_zone') === 'A' && !isZoneADone(s),
        effect: (s) => recordLastCarry(s, 'vincent'),
        nextSceneId: 'ch2_r3_result',
      },
      // Fallback walk-out if chosen zone is already completely cleared
      {
        id: 'ch2_carry_walkout',
        label: 'Take the west stair out before the ceiling finishes coming down.',
        visible: (s) => {
          const z = strFlag(s, 'ch2_r3_zone', 'A');
          if (z === 'A') return isZoneADone(s);
          if (z === 'B') return isZoneBSatisfied(s);
          if (z === 'C') return getZoneCExtracted(s).length >= ALL_CREW_IDS.length;
          return true;
        },
        nextSceneId: 'ch2_r3_result',
      },
    ],
  },

  // ── 15 · ch2_r3_result (UNLOCKS UNDO & SAVE/LOAD, OVERWRITES AUTO-SAVE) ────
  ch2_r3_result: {
    id: 'ch2_r3_result',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '9:04 a.m.',
    onEnter: (s) => {
      finalizeRescueOutcomes(s);
    },
    paragraphs: (s) => {
      const powerMode = getPowerUseMode(s);
      const aDone = boolFlag(s, 'ch2_a_done');
      const vincentAlive = boolFlag(s, 'ch2_vincent_alive');
      const penroseAlive = boolFlag(s, 'ch2_penrose_alive');
      const britneyAlive = boolFlag(s, 'ch2_britney_alive');
      const staffLost = boolFlag(s, 'ch2_b_staff_lost');
      const daleAlive = boolFlag(s, 'ch2_dale_alive');
      const hectorAlive = boolFlag(s, 'ch2_hector_alive');
      const teoAlive = boolFlag(s, 'ch2_teo_alive');
      const luisAlive = boolFlag(s, 'ch2_luis_alive');
      const andreAlive = boolFlag(s, 'ch2_andre_alive');
      const peteAlive = boolFlag(s, 'ch2_pete_alive');
      const metaniteOnC = strFlag(s, 'ch2_metanite_zone') === 'C';

      const lines = [
        'Calloway Building finishes its sentence.',
        "It isn't an explosion. You'd know what to do with an explosion. It's a long, quiet, unhurried sound, like a very large animal lying down, and the street fills with gray and stays full.",
        powerMode === 'none'
          ? 'You come out of the building the way people come out of buildings: by being lucky and by not looking back.'
          : 'You come out of the building on the last second of your own strength, carrying what you can carry.',
      ];

      // Concourse
      if (aDone) {
        lines.push(
          'The ceiling comes down on an empty hall. Vincent Monroe is on the sidewalk with his vest torn, counting heads on a clipboard with a pen that doesn\'t work. He\'s doing it anyway. "Thirty-six," he says. "Thirty-seven." He\'s not talking to you.',
        );
      } else if (vincentAlive) {
        lines.push(
          "The ceiling over the east escalator hall comes down and the lobby doors buckle inward right behind your boots. Vincent is on the sidewalk coughing gray, his clipboard snapped in half, staring back at the frame he refused to leave until you dragged him loose. You'll learn the number later: fourteen.",
        );
      } else {
        lines.push(
          "The ceiling over the east escalator hall comes down at 9:01 and the sound the lobby doors make is something you'll carry. Vincent had the doors. He still had the doors when the ceiling went. You'll learn the number later: fourteen, and him. For now you know the noise the frame made.",
        );
      }

      // Level six
      if (penroseAlive && britneyAlive) {
        lines.push(
          "Penrose comes out with Britney in a fireman's carry, the way you carry someone you refuse to put down. Britney is swearing. Penrose is not talking at all.",
        );
      } else if (penroseAlive && !britneyAlive) {
        lines.push(
          "Britney Moreau's hand is warm and then it isn't. Penrose doesn't let go for a long time. She comes out because someone makes her.",
        );
      } else if (!penroseAlive && britneyAlive) {
        lines.push(
          "Britney comes out furious and gray, calling Penrose's name back up a stairwell that isn't there anymore. Penrose would not leave. You'll hear later that she was still holding on when the floor went.",
        );
      } else {
        lines.push(
          "Penrose would not leave. She said so, and meant it. You'll hear later that she was still holding on to Britney when the floor went.",
        );
      }

      if (staffLost) {
        lines.push('One of the two staff you found on six isn\'t among them.');
      }

      // Level seven
      lines.push(
        daleAlive
          ? 'Dale Whitcomb is out, gray and shaking, with his radio.'
          : "Dale is not out. The radio is. It's on the street, in pieces, in the dust.",
        hectorAlive
          ? 'Hector Lund is out and swearing at a paramedic in two languages.'
          : 'Hector is not out. His crew will tell you for the rest of their lives that his last order was quiet.',
        teoAlive
          ? 'Teo Marrero is out, in the arms of a firefighter, shaking so hard his hard hat is still rattling.'
          : 'Teo is not. You hear his name once more, from a man on the street.',
      );

      const othersOut = [
        luisAlive ? 'Luis' : null,
        andreAlive ? 'Andre' : null,
        peteAlive ? 'Pete' : null,
      ].filter(Boolean) as string[];
      const othersLost = [
        !luisAlive ? 'Luis' : null,
        !andreAlive ? 'Andre' : null,
        !peteAlive ? 'Pete' : null,
      ].filter(Boolean) as string[];

      if (othersOut.length === 3) {
        lines.push('Luis, Andre, and Pete are out. Coughing.');
      } else if (othersLost.length === 3) {
        lines.push('Luis, Andre, and Pete are not out. Their names will be on a list by noon.');
      } else {
        lines.push(
          `${othersOut.join(' and ')} — out, coughing. ${othersLost.join(' and ')} — not out. Their names will be on a list by noon.`,
        );
      }

      if (metaniteOnC) {
        lines.push(
          'Seven comes apart like paper. Light pours in through a hole you didn\'t make, onto a crew that has been in the dark for nine minutes. Hector looks up and says, "Well. That\'s one way to open a door." The cameras get all of it.',
        );
      } else {
        lines.push(
          'A figure in the east wing, six floors up, lifts a section of ceiling like a man holding a door. The cameras get all of it.',
        );
      }

      lines.push(
        "The street makes a sound you'll hear for a long time. It isn't screaming. It's the sound of screaming not happening, a few hundred people holding the same breath.",
        'You are alive. You are standing on Lakeview Avenue in a world that is a different color.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch2_r3_result_continue',
        label: 'Continue.',
        nextSceneId: 'ch2_cordon_fd',
      },
    ],
  },
};

function resolveCrewVowChoice(
  s: GameState,
  triage: 'heavy' | 'many',
  vowed: boolean,
): void {
  s.flags['ch2_triage'] = triage;
  s.flags['ch2_vowed'] = vowed;
  s.flags['ch2_c_vow_done'] = true;

  if (vowed) {
    recordHiddenMemory(s, {
      id: 'ch2_vow_crew',
      subject: 'hector',
      category: 'vow',
      visibility: 'witnessed',
      sentiment: 'positive',
      method: 'persuasion',
      rumorChannels: ['street'],
      summary: 'swore to Hector Lund, Dale Whitcomb, and Teo Marrero that you would come back for all of them',
      sceneId: 'ch2_c_vow',
      actNumber: CH2_ACT,
      chapterNumber: CH2_NUM,
      rippleEcho:
        'Teo Marrero tells a nurse twice that somebody came up to seven and promised they were coming back.',
    });
  }

  recordHiddenMemory(s, {
    id: 'ch2_crew_triage',
    subject: 'hector',
    category: 'mercy',
    visibility: 'witnessed',
    sentiment: 'neutral',
    method: getPowerUseMode(s) === 'none' ? 'organization' : 'vigilantism',
    rumorChannels: ['street'],
    summary:
      triage === 'heavy'
        ? 'chose to pull the pinned veterans Dale and Hector out of level seven first'
        : 'chose to pull the young and mobile crew members Teo and Pete out of level seven first',
    sceneId: 'ch2_c_vow',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    rippleEcho:
      triage === 'heavy'
        ? 'Among the Yardline survivors, everyone remembers you went straight for the heaviest girder first.'
        : 'Among the Yardline survivors, everyone remembers you got the youngest ones walking before the floor went.',
  });

  const rawRound = numFlag(s, 'ch2_pending_c_round', 1);
  const round: 1 | 2 | 3 = rawRound === 2 ? 2 : rawRound === 3 ? 3 : 1;
  const useSignature = boolFlag(s, 'ch2_pending_c_sig');
  applyZoneWork(s, 'C', round, { useSignature });
}

function getPostVowTarget(s: GameState): string {
  const round = numFlag(s, 'ch2_pending_c_round', 1);
  if (round === 2) return 'ch2_r2_result';
  if (round === 3) return 'ch2_r3_carry';
  return 'ch2_r1_result';
}

function recordLastCarry(
  s: GameState,
  carryId: string,
  crewToExtract?: ('dale' | 'hector' | 'teo' | 'luis' | 'andre' | 'pete')[],
): void {
  s.flags['ch2_last_carry'] = carryId;
  if (crewToExtract && crewToExtract.length > 0) {
    addZoneCExtracted(s, crewToExtract);
  }
  recordHiddenMemory(s, {
    id: 'ch2_crew_triage',
    subject: carryId === 'vincent' || carryId === 'hall' ? 'vincent' : carryId === 'britney' || carryId === 'penrose' ? 'penrose' : 'hector',
    category: 'mercy',
    visibility: 'witnessed',
    sentiment: 'positive',
    method: getPowerUseMode(s) === 'none' ? 'organization' : 'vigilantism',
    rumorChannels: ['street'],
    summary: `used your final seconds inside Calloway Building to carry out ${carryId}`,
    sceneId: 'ch2_r3_carry',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    rippleEcho:
      'In the final ninety seconds before Calloway sat all the way down, you had room for one last carry—and made the choice nobody else wanted to make.',
  });
}
