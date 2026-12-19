import type { SceneNode } from '../../../../types/scene';
import {
  hasMemory,
  recordHiddenMemory,
  selectUnseenRipples,
} from '../../../../engine/memory';
import {
  addSkill,
  evaluateChapterCheckpoint,
  fairAdd,
  getDeceasedFamilyMembers,
  getLivingFamilyMembers,
  recordAlignmentAction,
} from '../../../../engine/stats';
import {
  getUtilityPowerBeat,
  hasSuperEyesight,
} from '../../utilityPowerReactivity';
import {
  CH2_ACT,
  CH2_NUM,
  CH2_TITLE,
  LDI_NO_PRIOR_KNOWLEDGE,
  ORIGIN_SHORING_HOLLIS,
  boolFlag,
  buildCordonHallowayRoleplayChoices,
  buildCordonLdiRoleplayChoices,
  buildCordonMetaniteRoleplayChoices,
  buildCordonUhaRoleplayChoices,
  getFamilyAnchorName,
  getLdiDivision,
  getPowerUseMode,
  getRoDisplayName,
  getSpecificPowerShowcase,
  isBrianAvailableAtCordon,
  isLivingAt412,
  numFlag,
  strFlag,
} from './rescueEngine';

export const CHAPTER2_CORDON_AND_AFTERMATH_SCENES: Record<string, SceneNode> = {
  // ── 16 · ch2_cordon_fd ─────────────────────────────────────────────────────
  ch2_cordon_fd: {
    id: 'ch2_cordon_fd',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '9:10 a.m., Lakeview Avenue',
    onEnter: (s) => {
      if (isBrianAvailableAtCordon(s)) {
        const exp = numFlag(s, 'ch2_exposure');
        const mode = getPowerUseMode(s);
        if (exp >= 3 || mode === 'covered') {
          s.flags['ch2_brian_recognized'] = true;
        }
        recordHiddenMemory(s, {
          id: 'ch2_brian_cordon',
          subject: 'family_brian',
          category: 'family_bond',
          visibility: 'witnessed',
          sentiment: 'positive',
          method: 'organization',
          rumorChannels: [],
          summary: 'Brian found you at the Lakeview cordon with a penlight and kept his questions quiet',
          sceneId: 'ch2_cordon_fd',
          actNumber: CH2_ACT,
          chapterNumber: CH2_NUM,
          rippleEcho:
            'In the back of Rig 14, Brian cleans dust off his penlight and does not write your name on the patient log.',
        });
      }
    },
    paragraphs: (s) => {
      const lines = [
        "Someone has put a blanket over your shoulders. You don't remember who.",
        "The cordon is a line of yellow tape across a street that stopped being a street. Behind it Calloway Building is a gray hill with a few floors still sticking out of it like the ribs of something. The dust is settling in layers, finest last, and it makes everything look like it's been through an old photograph.",
        'Fire & Rescue is counting. You can see it in how they stand.',
      ];

      if (isBrianAvailableAtCordon(s)) {
        const exp = numFlag(s, 'ch2_exposure');
        const mode = getPowerUseMode(s);
        const shallow = !boolFlag(s, 'ch2_visited_b') && !boolFlag(s, 'ch2_visited_c');

        lines.push('"Hey. Hey. Look at me."');
        if (exp >= 3) {
          lines.push(
            'Brian is on your arm with a penlight, the way he\'s been on your arm since long before he was a paramedic. He checks one pupil, then the other. His eyes stay on your face a second longer than the job requires. He doesn\'t say what he\'s thinking. "Sit down," he says. "You\'re bleeding." You didn\'t know.',
          );
        } else if (mode === 'covered') {
          lines.push(
            "Brian is on your arm with a penlight, the way he's been on your arm since long before he was a paramedic. He checks one pupil, then the other. He looks at the scarf you have in your hand, then at you, and doesn't ask.",
          );
        } else if (shallow) {
          lines.push(
            'Brian is on your arm with a penlight, the way he\'s been on your arm since long before he was a paramedic. He just checks you and says "Breathe," twice, in a voice that has been practicing for this day for years.',
          );
        } else {
          lines.push(
            'Brian is on your arm with a penlight, the way he\'s been on your arm since long before he was a paramedic. He checks one pupil, then the other, and holds your wrist a second longer than the pulse takes. "Breathe," he says, twice.',
          );
        }
      } else {
        lines.push(
          'A medic you\'ve never met takes your wrist. Dani Kwan, her badge says. She counts to fifteen against her watch and looks at your hands. "You went in," she says. It isn\'t a question.',
        );
      }

      lines.push(
        'Chief Loretta Banks comes down the line with a glove covered in numbers. She stops in front of you.',
      );

      if (boolFlag(s, 'ch2_fd_complied')) {
        lines.push(
          '"You\'re the one who gave me the sequence," she says. "It was right." That is all the thanks she has, and she means every word.',
        );
      } else if (boolFlag(s, 'ch2_fd_defied_flag')) {
        lines.push(
          '"You went past a lieutenant and a tape," she says. "I\'ll have you cited." She looks at your face. "After I count."',
        );
      }

      lines.push(
        '"All eleven of mine are out," Banks says. "Forty-one civilians out. Seven I\'m still looking for." She says it as though she has already forgiven herself for being wrong. "Tell me about the building."',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch2_fd_tell_all',
        label: 'Tell her everything. The shoring revision, the cut on seven, the date it was signed.',
        effect: (s) => {
          s.flags['ch2_told_banks'] = 'all';
          s.flags['ch2_revision_on_record'] = true;
          s.narrativeFeed.push(
            'She writes it on her glove. When you reach "revision three" she stops, looks up, and says, very quietly, "Say that again." You say it again.',
          );
        },
        nextSceneId: 'ch2_cordon_metanite',
      },
      {
        id: 'ch2_fd_tell_saw',
        label: 'Tell her what you saw. Nothing about LDI.',
        effect: (s) => {
          s.flags['ch2_told_banks'] = 'saw';
          s.narrativeFeed.push(
            '"Okay," Banks says. She writes it on her glove. She\'ll know what she didn\'t ask, and so will you.',
          );
        },
        nextSceneId: 'ch2_cordon_metanite',
      },
      {
        id: 'ch2_fd_silent',
        label: (s) =>
          isBrianAvailableAtCordon(s)
            ? 'Say nothing. Let Brian do the talking.'
            : 'Say nothing. Let the medic wave her on.',
        effect: (s) => {
          s.flags['ch2_told_banks'] = 'silent';
        },
        nextSceneId: 'ch2_cordon_metanite',
      },
    ],
  },

  // ── 17 · ch2_cordon_metanite ───────────────────────────────────────────────
  ch2_cordon_metanite: {
    id: 'ch2_cordon_metanite',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '9:15 a.m.',
    paragraphs: (s) => {
      const lines = [
        'The cameras have a place they like, and Metanite is standing in it.',
        "He's at the end of the cordon, on a slab of broken concrete someone has cleared for him, with dust on his shoulders, and the dust looks good on him. A reporter holds a mic up to him from a polite distance. Six more lenses behind her. He's got the voice in order.",
        '"We lost people today," he says. "I want to be honest about that. I couldn\'t save everybody. Nobody could." He lets it sit. He is very good. "But there are twelve families in Fairfield tonight who aren\'t going to get a phone call, because some of us decided not to stand behind a line."',
        "The word decided doesn't sit right. Banks's eyes, forty feet away, move.",
      ];

      if (numFlag(s, 'ch2_exposure') > 0) {
        lines.push(
          '"And to those who ran toward the fire," he adds, as if he has just remembered you exist, "whoever you are, I saw you. Thank you."',
        );
      }

      lines.push("You can feel the lenses decide whether you're worth it.");

      if (boolFlag(s, 'ch2_metanite_persuaded')) {
        lines.push(
          '"And a special thanks," he adds, with a half-turn, "to the individual who pointed me where I was needed."',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_cm_stay',
        label: 'Stay out of frame.',
        nextSceneId: 'ch2_cordon_press',
      },
      {
        id: 'ch2_cm_step',
        label: 'Step into the light. Let the cameras find you.',
        effect: (s) => {
          s.flags['ch2_exposure'] = Math.max(numFlag(s, 'ch2_exposure'), 2);
        },
        nextSceneId: 'ch2_cordon_press',
      },
      {
        id: 'ch2_cm_correct',
        label:
          "Say it loud enough for the lenses. 'Not all of them. Somebody tell them about seven.'",
        effect: (s) => {
          if (!hasMemory(s, 'ch2_metanite_challenged')) {
            recordHiddenMemory(s, {
              id: 'ch2_metanite_challenged',
              subject: 'metanite',
              category: 'defiance',
              visibility: 'witnessed',
              sentiment: 'negative',
              method: 'persuasion',
              rumorChannels: ['news', 'street'],
              summary: 'spoke over Metanite’s press speech on live camera so Fairfield would hear about level seven',
              sceneId: 'ch2_cordon_metanite',
              actNumber: CH2_ACT,
              chapterNumber: CH2_NUM,
              rippleEcho:
                'Every evening clip of Metanite’s Lakeview speech cuts off half a second early—right before a voice off-camera insists somebody tell Fairfield about level seven.',
            });
          }
          s.narrativeFeed.push(
            'He does not stop smiling. A reporter swings her mic toward you with the speed of someone who has just been handed a different story. Metanite\'s eyes pass over you once, the way a hand passes over a light switch. "Folks, we\'re all emotional," he says, to all of them and none. At 9:20 he lifts off, trailing three helicopters and a long note of applause that has nowhere to go.',
          );
        },
        nextSceneId: 'ch2_cordon_press',
      },
      {
        id: 'ch2_cm_power_flex',
        label: (s) => getSpecificPowerShowcase(s, 'metanite') ?? '',
        visible: (s) => getSpecificPowerShowcase(s, 'metanite') !== null,
        hint: (s) => ({
          kind: 'power',
          label:
            s.alignment.trueAlignment === 'villain'
              ? 'Spectacular Showcase · Villain +4, Infamy +10 · Upstage Metanite Live'
              : 'Spectacular Showcase · Hero/Vigilante +4, Public Trust +10 · Upstage Metanite Live',
        }),
        effect: (s) => {
          s.flags['ch2_metanite_flexed'] = true;
          s.flags['ch2_exposure'] = Math.max(numFlag(s, 'ch2_exposure'), 2);
          const isVillain = s.alignment.trueAlignment === 'villain';
          recordAlignmentAction(s, {
            axis: isVillain ? 'villain' : s.alignment.trueAlignment === 'vigilante' ? 'vigilante' : 'hero',
            amount: 4,
            visibility: 'public',
            sceneId: 'ch2_cordon_metanite',
          });
          if (isVillain) {
            s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
          } else {
            s.factions.publicTrust = fairAdd(s.factions.publicTrust, 10);
          }
          s.narrativeFeed.push(
            `Every single WFFC Channel 6 lens whips straight off Metanite and locks onto ${s.civilian.alias}. Metanite’s practiced smile freezes half a second too long as the crowd gasps—and for the first time all morning, Fairfield sees who actually owns this street.`,
          );
        },
        nextSceneId: 'ch2_cordon_press',
      },
      ...buildCordonMetaniteRoleplayChoices(),
    ],
  },

  // ── 18 · ch2_cordon_press ──────────────────────────────────────────────────
  ch2_cordon_press: {
    id: 'ch2_cordon_press',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '9:25 a.m.',
    paragraphs: (s) => {
      const lines = [
        'The reporter finds you in under two minutes.',
        "Her name is Priya Anand, according to the mic flag: WFFC CHANNEL 6. She's thirty and in a good coat that is now the same color as everything else. She has a cameraman at her shoulder and the particular, hungry courtesy of a person with eleven minutes until the hour.",
        '"Excuse me. I\'m told you went in."',
        '"Everyone says that," you say.',
        '"Everyone\'s right." She has a notebook as well as a mic, which tells you something about her. "A man from the crew on seven, Hector Lund\'s crew, is saying someone came for them. He doesn\'t have a name. He says he doesn\'t care." She angles the mic down, a courtesy. "What do I call you?"',
        "The camera has a small red light. It isn't looking at you yet. It could.",
      ];

      if (numFlag(s, 'ch2_exposure') >= 3) {
        lines.push(
          'You already know what the camera knows. It has your face from nine different angles, in the lobby, on the sidewalk, in the dust.',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_press_alias',
        label: (s) => `'${s.civilian.alias}.'`,
        effect: (s) => {
          s.flags['ch2_exposure'] = 2;
          s.flags['ch2_press_choice'] = 'alias';
          recordAlignmentAction(s, {
            axis: s.alignment.trueAlignment === 'villain' ? 'vigilante' : 'hero',
            amount: 2,
            visibility: 'witnessed_public',
            sceneId: 'ch2_cordon_press',
          });
          s.narrativeFeed.push(
            `"${s.civilian.alias}," Priya repeats, writing it down. "Spelled how?" You spell it. She writes it twice.`,
          );
        },
        nextSceneId: 'ch2_cordon_mattias',
      },
      {
        id: 'ch2_press_none',
        label: "'No name. Write that you were helped.'",
        effect: (s) => {
          s.flags['ch2_exposure'] = Math.max(1, numFlag(s, 'ch2_exposure'));
          s.flags['ch2_press_choice'] = 'none';
          s.narrativeFeed.push(
            'She looks at you for a moment, and then she crosses something out. "Okay," she says. "Somebody helped." It reads like a headline. It is.',
          );
        },
        nextSceneId: 'ch2_cordon_mattias',
      },
      {
        id: 'ch2_press_face',
        label: 'Give your own name. Look into the lens.',
        effect: (s) => {
          s.flags['ch2_exposure'] = 3;
          s.flags['ch2_press_choice'] = 'face';
          recordHiddenMemory(s, {
            id: 'ch2_press_face_broadcast',
            subject: 'fairfield_streets',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['news'],
            summary: `gave your real name (${s.civilian.firstName} ${s.civilian.surname}) directly into Priya Anand’s WFFC Channel 6 camera`,
            sceneId: 'ch2_cordon_press',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'On the evening broadcast, Priya Anand holds on eight uninterrupted seconds of your dust-gray face before cutting back to the studio.',
          });
          s.narrativeFeed.push(
            'Her mic hand doesn\'t move. The cameraman\'s does. "Thank you," Priya says, and means something you can\'t read.',
          );
        },
        nextSceneId: 'ch2_cordon_mattias',
      },
    ],
  },

  // ── 19 · ch2_cordon_mattias ────────────────────────────────────────────────
  // STRICT MATTIAS RULES: Never share frame/tics/cadence with Metanite;
  // butterfly bandage stays; Honda cover story only from Mattias & Penrose.
  ch2_cordon_mattias: {
    id: 'ch2_cordon_mattias',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '9:35 a.m., the ambulances',
    paragraphs: (s) => {
      const penroseAlive = boolFlag(s, 'ch2_penrose_alive');
      const britneyAlive = boolFlag(s, 'ch2_britney_alive');
      const tone = strFlag(s, 'ch2_mattias_tone', 'defer');

      const lines = [
        "Mattias Cole is sitting on the bumper of an ambulance with a silver blanket around his shoulders, a paper cup of water he isn't drinking, and a butterfly bandage over one eyebrow that a paramedic has applied while being told, in a flat voice, that this isn't necessary.",
        "You almost don't recognize him with his face still. It's the first time you've seen him without something to say.",
      ];

      if (penroseAlive) {
        lines.push(
          "Penrose is standing three feet from him. She isn't touching him. She's close enough to.",
          '"He got us out of the stair," she says to you, without looking at him. "All of us who could walk. Then he went around to Third to dig." She says it as though reading it off a card she isn\'t sure she believes. "I didn\'t know he could."',
        );
      }

      lines.push(
        '"Facade came down on a row of cars," Mattias says to the cup. "A Honda was folded. I was under it for a while." A short breath. "Somebody dug me out. Metanite, apparently."',
      );

      if (penroseAlive) {
        lines.push('Penrose says nothing.');
      }

      lines.push(
        '"Showed off the whole time," Mattias adds. "I\'d shake his hand." He says it as someone says I\'d pay my taxes.',
      );

      if (tone === 'defer') {
        lines.push('He looks up. "You listened," he says. "Don\'t let it go to your head."');
      } else if (tone === 'mock') {
        lines.push(
          '"Look who\'s standing," he says, and it\'s almost the same joke, and it doesn\'t land the way it did at 8:51.',
        );
      } else {
        lines.push(
          '"I told you not to tell me what I need," he says. A pause. "I needed it, though."',
        );
      }

      if (britneyAlive) {
        lines.push(
          '"Moreau?" he says, too quickly.',
          '"She\'s alive."',
          'He nods once. He looks at the cup for a long time.',
        );
      } else {
        lines.push(
          '"Moreau?" he says.',
          "You don't have to say it. He looks at the cup. His jaw does something you'll remember, a small hard motion, like a man swallowing a coin. He doesn't say anything else.",
        );
      }

      if (penroseAlive) {
        lines.push(
          '"You were early," Penrose says to you. It is the sentence she\'s said to you every morning for a year, and this time it is not a complaint. She walks away before you can answer.',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_mattias_sit',
        label: 'Sit down on the bumper next to him. Say nothing.',
        effect: (s) => {
          s.flags['ch2_mattias_tone'] = 'respect';
        },
        nextSceneId: 'ch2_cordon_uha',
      },
      {
        id: 'ch2_mattias_leave',
        label: 'Leave him alone.',
        nextSceneId: 'ch2_cordon_uha',
      },
    ],
  },

  // ── 20 · ch2_cordon_uha ────────────────────────────────────────────────────
  ch2_cordon_uha: {
    id: 'ch2_cordon_uha',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '9:40 a.m.',
    paragraphs: (s) => {
      const deceased = getDeceasedFamilyMembers(s);
      const hasCollateralLoss = deceased.some(
        (d) => d.lossCategory === 'collateral_frozenstar_meltdown',
      );
      const lines = [
        'Forty minutes out of Chicago, give or take. Fairfield has always known the number. They are finally here.',
        "Two black SUVs, a long gray van with no markings, and a drone the size of a dinner plate that hangs at the building's edge looking at it. The people who get out wear gray, not uniform, with the Alliance's quiet badge at the collar and the hands of people who are never in a hurry.",
        'The man in front is about forty, with a neat jaw and a manner like a pleasant lawyer. His name tag reads RIEDER, UHA RAPID RESPONSE. He has a clipboard of his own.',
        "He doesn't go to the survivors. He doesn't go to the ambulances. He doesn't go to the fire chief, who has just spent three hours of her life in this street. He crosses the cordon with two colleagues and a case the size of a suitcase and walks straight toward the building's ninth floor.",
        '"Thank you for your patience," he says to the nearest firefighter, with real courtesy. "We\'ll take it from here."',
        'The firefighter says, "Forty minutes ago."',
        'Rieder stops for the length of one breath. "I know," he says. Then he goes in.',
      ];

      if (hasCollateralLoss) {
        lines.push(
          "You know exactly what a late Alliance sounds like. It's the sound of a door that opens after the thing has already happened. Your jaw sets before you know it.",
        );
      }

      if (numFlag(s, 'ch2_exposure') > 0) {
        lines.push(
          'An analyst peels off from the group, a young woman with a tablet and a polite, unreadable face. "We\'d like to speak with the individuals who assisted," she says, a little louder than she needs to. "Voluntarily. We\'re not asking anyone to register. We\'re asking to talk."',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_uha_talk',
        label: 'Give her your alias and one fact.',
        effect: (s) => {
          const uhaAxis = s.alignment.trueAlignment === 'hero' ? 'hero' : 'vigilante';
          recordAlignmentAction(s, {
            axis: uhaAxis,
            amount: 4,
            visibility: 'witnessed_uha',
            sceneId: 'ch2_cordon_uha',
          });
          s.alignment.uhaPerception = uhaAxis;
          s.flags['ch2_uha_choice'] = 'talk';
        },
        nextSceneId: 'ch2_cordon_halloway',
      },
      {
        id: 'ch2_uha_decline',
        label: "Decline. You've said what you'll say.",
        effect: (s) => {
          s.flags['ch2_uha_choice'] = 'decline';
        },
        nextSceneId: 'ch2_cordon_halloway',
      },
      {
        id: 'ch2_uha_watch',
        label: 'Watch them go to the ninth floor and say nothing.',
        effect: (s) => {
          s.flags['ch2_uha_choice'] = 'watch';
          s.flags['ch2_saw_uha_priorities'] = true;
        },
        nextSceneId: 'ch2_cordon_halloway',
      },
      ...buildCordonUhaRoleplayChoices(),
    ],
  },

  // ── 21 · ch2_cordon_halloway ───────────────────────────────────────────────
  ch2_cordon_halloway: {
    id: 'ch2_cordon_halloway',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '10:15 a.m.',
    paragraphs: (s) => {
      const daleAlive = boolFlag(s, 'ch2_dale_alive');
      const lines = [
        'Detective Nora Halloway has the look of a woman who has been awake since a different morning.',
        "She stands at the cordon in the same worn wool coat, a paper cup in each hand, and holds one out to you without a word. It's black coffee, and it's very bad, and it's the best thing you've had all day.",
      ];

      if (hasMemory(s, 'ch1_halloway_trusted_duffel')) {
        lines.push(
          '"Duffel\'s still in evidence," she says. "I haven\'t forgotten how that went. I\'m still not sure I understood it." She sips. "You and I are going to have a better conversation than most people in this street."',
        );
      } else if (hasMemory(s, 'ch1_halloway_street_split')) {
        lines.push(
          '"I\'m still working out what you are," she says. "I do know what you did on East Rail. And I know what you did here." It\'s neither an accusation nor a compliment.',
        );
      } else if (hasMemory(s, 'ch1_halloway_cash_stolen')) {
        lines.push(
          '"Somebody took what was in that duffel," she says flatly, "and I haven\'t stopped thinking about it. We\'ll talk about that later." She looks at the wreck. "Today, I have a different problem."',
        );
      } else if (hasMemory(s, 'ch1_halloway_mind_fogged')) {
        lines.push(
          '"I lost an hour of a Thursday," she says. She says it lightly, like a woman describing weather. "I don\'t like losing hours. I\'m still working out what to do about that." She looks at you. "Not today."',
        );
      }

      lines.push(
        'She looks at the building for a long time.',
        '"A transfer girder was cut at eight-thirty on a Monday," Halloway says. "Somebody had to decide to do that. Somebody had to sign a piece of paper that said it was fine." She drinks her coffee. "I\'ve been a cop for nineteen years. I\'ve never seen a building fall down by itself."',
      );

      if (daleAlive) {
        lines.push(
          '"The site superintendent is in the second ambulance," she adds. "He\'s been asking for whoever pulled him out of seven." She gives you a flat look. "He doesn\'t want to talk to me."',
        );
      } else {
        lines.push(
          '"The one person who could have told me what that paper said is under that," she says. "I\'ll have to find out the long way."',
        );
      }

      const hallowayUtility = getUtilityPowerBeat(s, 'ch2_cordon_halloway');
      if (hallowayUtility) {
        lines.push(hallowayUtility);
      }

      lines.push('"Anything you\'d like to tell me?"');
      return lines;
    },
    choices: [
      {
        id: 'ch2_hall_utility_brief',
        label: (s) =>
          s.powers.hasPhotoMemory
            ? 'Recite Revision Three’s exact date stamp, bay coordinates, and morning radio timestamps verbatim—give Halloway a case she can’t ignore.'
            : s.powers.hasMaterialsMastery || s.powers.hasInnateEngineering
              ? 'Break down the exact torch-cut shear bevel on Level 7’s transfer girder so Halloway has rock-solid structural forensics.'
              : 'Give Halloway every sharp forensic detail you caught inside the collapse—exact timing, injuries, and the cut girder on seven.',
        visible: (s) =>
          s.powers.hasPhotoMemory ||
          s.powers.hasMaterialsMastery ||
          s.powers.hasInnateEngineering ||
          s.powers.hasInnateBiology ||
          hasSuperEyesight(s),
        hint: { kind: 'power', label: 'Photographic / Forensic Brief · Halloway +12, Journalism +5' },
        effect: (s) => {
          s.flags['ch2_halloway_choice'] = 'trust';
          s.flags['ch2_revision_on_record'] = true;
          s.flags['ch2_halloway_utility_impressed'] = true;
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 12);
          addSkill(s, 'journalism', 5);
          if (boolFlag(s, 'ch2_dale_alive')) {
            recordHiddenMemory(s, {
              id: 'ch2_dale_fate',
              subject: 'dale',
              category: 'mercy',
              visibility: 'witnessed',
              sentiment: 'positive',
              method: 'forensics',
              rumorChannels: ['precinct', 'street'],
              summary: 'gave Detective Halloway an astonishing verbatim forensic timeline while Dale Whitcomb lived to corroborate it',
              sceneId: 'ch2_cordon_halloway',
              actNumber: CH2_ACT,
              chapterNumber: CH2_NUM,
              rippleEcho:
                'Detective Halloway pauses over her Precinct 4 casebook, marveling at the verbatim timestamps and girder bay coordinates you dictated without a single note.',
            });
          }
          s.narrativeFeed.push(
            'Halloway’s pencil stops halfway down the page. She looks up at you over her paper cup with startled, razor-sharp respect. "You’re rattling off permit serials and flange tolerances without a single sheet of paper in front of you," she murmurs. "Stay alive, kid—I need you on my side of this file."',
          );
          appendDaleGurneyBeatIfAlive(s);
        },
        nextSceneId: 'ch2_cordon_ldi',
      },
      {
        id: 'ch2_hall_trust',
        label: 'Tell her. Revision three, the cut, the radio, the whole thing.',
        effect: (s) => {
          s.flags['ch2_halloway_choice'] = 'trust';
          s.flags['ch2_revision_on_record'] = true;
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 8);
          if (boolFlag(s, 'ch2_dale_alive')) {
            recordHiddenMemory(s, {
              id: 'ch2_dale_fate',
              subject: 'dale',
              category: 'mercy',
              visibility: 'witnessed',
              sentiment: 'positive',
              method: 'forensics',
              rumorChannels: ['precinct', 'street'],
              summary: 'gave Detective Halloway the full revision-three timeline while Dale Whitcomb lived to corroborate it',
              sceneId: 'ch2_cordon_halloway',
              actNumber: CH2_ACT,
              chapterNumber: CH2_NUM,
              rippleEcho:
                'Detective Halloway underlines "Revision Three" twice in her Precinct 4 casebook and tags the second ambulance’s intake sheet.',
            });
          }
          appendDaleGurneyBeatIfAlive(s);
        },
        nextSceneId: 'ch2_cordon_ldi',
      },
      {
        id: 'ch2_hall_half',
        label: 'Tell her it looked like an accident.',
        effect: (s) => {
          s.flags['ch2_halloway_choice'] = 'half';
          if (!hasMemory(s, 'ch2_ldi_statement')) {
            recordHiddenMemory(s, {
              id: 'ch2_ldi_statement',
              subject: 'halloway',
              category: 'coverup',
              visibility: 'secret',
              sentiment: 'uneasy',
              method: 'persuasion',
              rumorChannels: [],
              summary: 'told Detective Halloway the Calloway collapse looked like an accident',
              sceneId: 'ch2_cordon_halloway',
              actNumber: CH2_ACT,
              chapterNumber: CH2_NUM,
              rippleEcho:
                'Halloway closes her notebook with a quiet click—unsure why someone who walked out of level seven would call a clean saw-cut an accident.',
            });
          }
          appendDaleGurneyBeatIfAlive(s);
        },
        nextSceneId: 'ch2_cordon_ldi',
      },
      {
        id: 'ch2_hall_none',
        label: 'Tell her nothing.',
        effect: (s) => {
          s.flags['ch2_halloway_choice'] = 'none';
          appendDaleGurneyBeatIfAlive(s);
        },
        nextSceneId: 'ch2_cordon_ldi',
      },
      ...buildCordonHallowayRoleplayChoices(),
    ],
  },

  // ── 22 · ch2_cordon_ldi ────────────────────────────────────────────────────
  ch2_cordon_ldi: {
    id: 'ch2_cordon_ldi',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: '11:00 a.m., the lobby of the Lakeview Plaza Hotel',
    paragraphs: (s) => {
      const div = getLdiDivision(s);
      const lines = [
        'LDI has taken over a hotel lobby across the street.',
        "It happened fast. There's a long folding table, two LDI banners on stands, a coffee urn nobody wants, and a small crowd of people in dust-colored business clothes holding paper cups and looking at their phones. They're staff. They are the people who would have been in the walkthrough.",
      ];

      if (boolFlag(s, 'ch2_penrose_alive')) {
        lines.push(
          "Penrose is there, in a cardigan someone has lent her, with her hands wrapped around a cup she doesn't drink from.",
        );
      }

      lines.push(
        'Harlan Pierce stands behind the table. Fifty-eight, in a suit that has stayed clean in a way that feels like a position. He has the soft, certain voice of someone who has been in the room where things are decided. He shakes every hand and holds each one a half second long.',
        '"We\'re so sorry," he says. "We\'re going to take care of everyone here." He means it in the way a company means things. "I want you to know that LDI\'s priority is its people."',
        'The sheet he slides across the table is a single page on LDI letterhead. STATEMENT OF NO PRIOR KNOWLEDGE. It is two sentences long. The second sentence says that you had no knowledge of any structural concern at the Calloway site before this morning.',
        '"Payroll\'s frozen for the review," Pierce adds, gently, as if it were weather. "That\'s standard. The sign-off is the first step to unfreeze it. It\'s a formality." He lets the word sit. "It protects you."',
        LDI_NO_PRIOR_KNOWLEDGE[div],
      );

      const ldiUtility = getUtilityPowerBeat(s, 'ch2_cordon_ldi');
      if (ldiUtility) {
        lines.push(ldiUtility);
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_ldi_memorize_waiver',
        label:
          'Commit the entire waiver and Pierce’s upside-down cover memo to photographic recall without touching your phone—then quote his own fine print back at him and refuse to sign.',
        visible: (s) => s.powers.hasPhotoMemory,
        hint: { kind: 'power', label: 'Photographic Recall · Zero Camera Risk · Journalism +4 · Pierce Rattled' },
        effect: (s) => {
          s.flags['ch2_ldi_choice'] = 'leak';
          s.flags['ch2_ldi_leaked_sourced'] = true;
          s.flags['ch2_ldi_refused'] = true;
          s.flags['ch2_pierce_memorized'] = true;
          addSkill(s, 'journalism', 4);
          recordHiddenMemory(s, {
            id: 'ch2_ldi_statement',
            subject: 'pierce',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: [],
            summary: 'committed Harlan Pierce’s entire Statement of No Prior Knowledge and upside-down cover memo to photographic recall without ever touching a camera',
            sceneId: 'ch2_cordon_ldi',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'Harlan Pierce closes his leather briefcase half an inch faster after hearing you quote paragraph two of his own upside-down cover memo word for word.',
          });
          s.narrativeFeed.push(
            'You never pull out your phone. You simply look straight at Pierce and recite the exact routing date and disclaimer line from his upside-down cover memo verbatim before sliding the unsigned sheet back. For one crystal-clear second, Pierce’s polished smile goes stone-cold.',
          );
        },
        nextSceneId: 'ch2_hollis_tag',
      },
      {
        id: 'ch2_ldi_sign',
        label: "Sign. It's one line, and everyone else already did.",
        effect: (s) => {
          const div = getLdiDivision(s);
          s.flags['ch2_ldi_choice'] = 'sign';
          if (div === 'ldi_comms') {
            s.flags['ch2_wrote_statement'] = true;
          } else if (div !== 'ldi_security') {
            s.flags['ch2_knew_risk'] = true;
          }
          recordHiddenMemory(s, {
            id: 'ch2_ldi_statement',
            subject: 'pierce',
            category: div === 'ldi_comms' ? 'coverup' : 'deception',
            visibility: div === 'ldi_comms' ? 'witnessed' : 'secret',
            sentiment: 'uneasy',
            method: 'organization',
            rumorChannels: div === 'ldi_comms' ? ['news'] : [],
            summary: 'signed Harlan Pierce’s Statement of No Prior Knowledge to unfreeze LDI payroll',
            sceneId: 'ch2_cordon_ldi',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'Your signature sits inside a crisp manila folder in Harlan Pierce’s briefcase—two sentences declaring you saw nothing before Calloway fell.',
          });
          s.narrativeFeed.push(
            'Your pen makes a small ordinary sound. Pierce says "Thank you," and writes something on his own copy.',
          );
        },
        nextSceneId: 'ch2_hollis_tag',
      },
      {
        id: 'ch2_ldi_refuse',
        label: "Push the sheet back across the table. 'I'm not signing that.'",
        effect: (s) => {
          s.flags['ch2_ldi_choice'] = 'refuse';
          s.flags['ch2_ldi_refused'] = true;
          s.narrativeFeed.push(
            'A beat. "Of course," Pierce says warmly. He doesn\'t pick the sheet up. "That\'s your right." Behind him, a young woman with an LDI lanyard writes something down.',
          );
        },
        nextSceneId: 'ch2_hollis_tag',
      },
      {
        id: 'ch2_ldi_leak',
        label: "Photograph the sheet and Pierce's cover note. Then sign nothing.",
        effect: (s) => {
          s.flags['ch2_ldi_choice'] = 'leak';
          s.flags['ch2_ldi_leaked_sourced'] = true;
          s.flags['ch2_ldi_refused'] = true;
          recordHiddenMemory(s, {
            id: 'ch2_ldi_statement',
            subject: 'pierce',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: [],
            summary: 'quietly photographed Harlan Pierce’s Statement of No Prior Knowledge and cover note without signing',
            sceneId: 'ch2_cordon_ldi',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'Sitting inside your phone’s camera roll is a clean, uncropped photo of LDI letterhead dated two hours after the collapse.',
          });
          s.narrativeFeed.push(
            "You take the picture with your thumb. Nobody sees. You've put a very small hole in a very large boat.",
          );
        },
        nextSceneId: 'ch2_hollis_tag',
      },
      {
        id: 'ch2_ldi_leverage',
        label:
          "Take the sheet. Don't sign. Tell Pierce you'll think about it, and let him wonder what you know.",
        visible: (s) =>
          boolFlag(s, 'ch2_dale_alive') &&
          (s.alignment.startingMotivation === 'seize_control' ||
            s.alignment.startingMotivation === 'own_justice'),
        effect: (s) => {
          s.flags['ch2_ldi_choice'] = 'leverage';
          s.flags['ch2_ldi_refused'] = true;
          recordAlignmentAction(s, {
            axis: s.alignment.startingMotivation === 'seize_control' ? 'villain' : 'vigilante',
            amount: 4,
            visibility: 'secret',
            sceneId: 'ch2_cordon_ldi',
          });
          recordHiddenMemory(s, {
            id: 'ch2_ldi_statement',
            subject: 'pierce',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'intimidation',
            rumorChannels: [],
            summary: 'walked out with Harlan Pierce’s unsigned waiver and his direct card, letting him weigh what you know',
            sceneId: 'ch2_cordon_ldi',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'Harlan Pierce’s heavy cream-stock business card sits in your coat pocket—and for the first time, LDI’s executive floor has your name circled in pencil.',
          });
          s.narrativeFeed.push(
            '"I\'ll think about it," you say. Pierce\'s smile doesn\'t change, and that\'s the first time you understand he can hear the weight of what you aren\'t saying. "Of course," he says. He gives you his card. It\'s heavier than a card should be.',
          );
        },
        nextSceneId: 'ch2_hollis_tag',
      },
      {
        id: 'ch2_ldi_extort_atlas',
        label:
          'Lean across the table, name Revision Three and the missing ATLAS Microgrid drive softly, and demand $900 immediate "relocation pay" to keep your mouth shut.',
        visible: (s) => boolFlag(s, 'ch2_atlas_drive_stolen') || boolFlag(s, 'ch2_pre_brief_intel'),
        hint: { kind: 'path', label: 'Villain / Vigilante Extortion · +$900 Cash · Secret Villain +6 · Pierce Rattled' },
        effect: (s) => {
          s.flags['ch2_ldi_choice'] = 'extort';
          s.flags['ch2_ldi_refused'] = true;
          s.money += 900;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
          recordAlignmentAction(s, {
            axis: s.alignment.trueAlignment === 'vigilante' ? 'vigilante' : 'villain',
            amount: 6,
            visibility: 'secret',
            sceneId: 'ch2_cordon_ldi',
          });
          recordHiddenMemory(s, {
            id: 'ch2_ldi_statement',
            subject: 'pierce',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'negative',
            method: 'intimidation',
            rumorChannels: [],
            summary: 'cornered Harlan Pierce in the hotel lobby using ATLAS Microgrid & Revision Three leverage for $900 immediate hush cash',
            sceneId: 'ch2_cordon_ldi',
            actNumber: CH2_ACT,
            chapterNumber: CH2_NUM,
            rippleEcho:
              'Harlan Pierce’s clean hands tremble once behind his briefcase clasp—the first time an LDI employee has ever priced his silence to his face.',
          });
          s.narrativeFeed.push(
            'Harlan Pierce’s polished smile vanishes for one icy heartbeat. Without raising his voice, he nods to his aide, who discreetly slides a plain corporate cash voucher for $900 across the linen tablecloth. "We will continue this conversation privately," Pierce murmurs. (+$900)',
          );
        },
        nextSceneId: 'ch2_hollis_tag',
      },
      ...buildCordonLdiRoleplayChoices(),
    ],
  },

  // ── 23 · ch2_hollis_tag ────────────────────────────────────────────────────
  ch2_hollis_tag: {
    id: 'ch2_hollis_tag',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: 'Tuesday, 7:50 a.m., Hollis Street',
    paragraphs: (s) => {
      const secrecy = strFlag(s, 'prologue_secrecy', 'silence');
      const lines = [
        "Monday doesn't end. It stops.",
        "There's a night in the middle of it that you'll remember as a sequence of lights: an ambulance bay, a hotel lobby, the Green Line at eleven with nobody in it. Then the radiator knocks, or doesn't, or a truck backs up outside. You wake and the world has a new date.",
        'On Hollis Street, snow has gone gray on the curbs. A white pickup with FAIRFIELD DEPARTMENT OF BUILDINGS stenciled on the door sits double-parked in front of 412, and a man in a hard hat is stapling a sheet of orange paper to the front door with the tired precision of someone who has stapled a lot of them since eight yesterday.',
        "The sheet says UNSAFE. DO NOT OCCUPY AFTER 7:00 A.M. THURSDAY. By order of the Department of Buildings. Beneath it, a smaller line: Owner's representative: Calloway Holdings LLC.",
        'The inspector\'s badge says WALTER DUNNE. He doesn\'t look up. "Anybody with a lease, bring it Thursday morning to the Department. They\'ll sort the hotel vouchers. Anybody without one, bring a neighbor who has one." He shifts the stapler. "I\'m sorry. It\'s the crack. It\'s been the crack since September, and nobody did a thing until a building on Lakeview fell down."',
        isLivingAt412(s)
          ? '"You\'re in 3A?" he says, reading a list. "Forty-seven hours."'
          : "You're here because you couldn't not be.",
        'Mrs. Ocampo stands on the laundromat steps with her arms wrapped around a bag of quarters. The shutter is half-down. She looks very small, and very straight. She is praying under her breath in Tagalog, the way she does when she\'s doing sums.',
        "Eli sits two steps below her, backpack in his lap. He's ten and he's already read the sheet twice. He doesn't look up when you come.",
        "Mr. Okafor is in the stairwell door, as if he's been there since six. He reads the sheet, then the owner's line, then looks at you.",
        '"Calloway Holdings," he says. "That\'s the same name on the sign at Lakeview." He lets that stand for as long as it needs to. "Funny thing, a name."',
      ];

      if (secrecy === 'lie') {
        lines.push("He doesn't ask. He looks at your hands as if they might say something.");
      } else if (secrecy === 'half_truth') {
        lines.push(
          'He studies you like a man balancing a ledger and not liking either column. "Old building," he says finally, to the air. "Things happen."',
        );
      } else {
        lines.push("He nods once. Whatever he decided on that stair in October, he's still holding to it.");
      }

      return lines;
    },
    choices: [
      {
        id: 'ch2_hollis_tag_continue',
        label: 'Continue.',
        nextSceneId: 'ch2_hollis_choice',
      },
    ],
  },

  // ── 24 · ch2_hollis_choice ─────────────────────────────────────────────────
  ch2_hollis_choice: {
    id: 'ch2_hollis_choice',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: 'Tuesday, 8:20 a.m.',
    paragraphs: (s) => {
      const cautiousLine =
        s.personality.cautious >= 56
          ? "You have two days. You can't do all of it. You've been trying to do all of it since yesterday."
          : "You have two days. You can't do all of it.";
      return [
        'There are twenty-two units in 412 Hollis and forty-seven hours to empty them.',
        "You can see them all, in the way you can see a family album when somebody drops it: a man in a bathrobe holding a canary cage, two sisters arguing in low voices over whose fault it is, a woman with a laundry basket she can't think what to put in. Someone has propped open the front door with a milk crate. A man you've never seen is carrying a mattress down the stairs very carefully, like it's asleep.",
        "Mrs. Ocampo has not come down from the steps. She's counting quarters.",
        "Reuben arrives in a borrowed van with two coffees and a face that says he didn't sleep either. He sets one on the step beside you. He doesn't say anything. He's your best friend; he knows the shape of a question you haven't asked.",
        cautiousLine,
      ];
    },
    choices: [
      {
        id: 'ch2_hollis_shore',
        label: 'Shore it up. Tonight, with your hands, before anyone else has to decide anything.',
        effect: (s) => {
          s.flags['ch2_hollis_action'] = 'shore';
        },
        nextSceneId: 'ch2_hollis_night',
      },
      {
        id: 'ch2_hollis_pay',
        label: (s) =>
          s.money >= 600 && s.civilian.rentPaid
            ? 'Pay. Rooms, a truck, a week of food.'
            : "Pay. You don't have the money. You're going to say yes anyway.",
        effect: (s) => {
          s.flags['ch2_hollis_action'] = 'pay';
          s.flags['ch2_hollis_pay_broke'] = !(s.money >= 600 && s.civilian.rentPaid);
        },
        nextSceneId: 'ch2_hollis_night',
      },
      {
        id: 'ch2_hollis_organize',
        label:
          "Organize. The Tenants' Law Clinic opens at ten. Get everyone there, with their leases and their phones.",
        effect: (s) => {
          s.flags['ch2_hollis_action'] = 'organize';
        },
        nextSceneId: 'ch2_hollis_night',
      },
      {
        id: 'ch2_hollis_syndicate',
        label: (s) =>
          `Call in your ${s.syndicate.operationType}: lean on Calloway Holdings’ lock crew, move your neighbors’ essentials cleanly, and collect $400 in South Docks protection leverage.`,
        visible: (s) => s.syndicate.active && s.syndicate.mode === 'syndicate',
        hint: { kind: 'path', label: 'Syndicate Payoff · Villain +5, +$400, Infamy +10' },
        effect: (s) => {
          s.flags['ch2_hollis_action'] = 'syndicate';
          s.money += 400;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 5,
            visibility: 'witnessed_public',
            sceneId: 'ch2_hollis_choice',
          });
        },
        nextSceneId: 'ch2_hollis_night',
      },
      {
        id: 'ch2_hollis_watch',
        label: (s) =>
          `Mobilize your ${s.syndicate.operationType}: bring vans, spotters, and volunteer movers to evacuate all 22 units safely at zero personal cost.`,
        visible: (s) => s.syndicate.active && s.syndicate.mode === 'watch_network',
        hint: { kind: 'path', label: 'Civic Watch Payoff · Hero +6, Public Trust +12 · Free Evacuation' },
        effect: (s) => {
          s.flags['ch2_hollis_action'] = 'watch';
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 12);
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 6,
            visibility: 'witnessed_public',
            sceneId: 'ch2_hollis_choice',
          });
        },
        nextSceneId: 'ch2_hollis_night',
      },
      {
        id: 'ch2_hollis_self',
        label: "Pack your bag and go. You can't save a building and a job.",
        effect: (s) => {
          s.flags['ch2_hollis_action'] = 'self';
        },
        nextSceneId: 'ch2_hollis_night',
      },
    ],
  },

  // ── 25 · ch2_hollis_night ──────────────────────────────────────────────────
  ch2_hollis_night: {
    id: 'ch2_hollis_night',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    chapterTitle: CH2_TITLE,
    heading: 'Tuesday, 11:20 p.m.',
    onEnter: (s) => {
      const action = strFlag(s, 'ch2_hollis_action', 'organize');
      if (action === 'shore') {
      s.flags['ch2_hollis_shored'] = true;
recordAlignmentAction(s, {
  axis: 'hero',
  amount: 4,
  visibility: 'secret',
  sceneId: 'ch2_hollis_night',
});
recordHiddenMemory(s, {
  id: 'ch2_hollis_shored',
  subject: 'okafor',
  category: 'loyalty',
  visibility: 'witnessed',
  sentiment: 'positive',
  method: 'vigilantism',
  rumorChannels: ['street'],
  summary: 'spent four midnight hours shoring up 412 Hollis’s north footing beside Mr. Okafor',
  sceneId: 'ch2_hollis_night',
  actNumber: CH2_ACT,
  chapterNumber: CH2_NUM,
  rippleEcho:
    'Mr. Okafor keeps the basement padlock key on his own ring now, and the stair crack on 412 Hollis has stopped growing by a finger’s width.',
});
      } else if (action === 'pay') {
  if (!boolFlag(s, 'ch2_hollis_paid')) {
    s.flags['ch2_hollis_paid'] = true;
    s.money = Math.max(0, s.money - 600);
    recordAlignmentAction(s, {
      axis: 'hero',
      amount: 4,
      visibility: 'witnessed_public',
      sceneId: 'ch2_hollis_night',
    });
  }
} else if (action === 'organize') {
  s.flags['ch2_hollis_clinic'] = true;
  recordAlignmentAction(s, {
    axis: 'hero',
    amount: 3,
    visibility: 'witnessed_public',
    sceneId: 'ch2_hollis_night',
  });
} else if (action === 'syndicate') {
  s.flags['ch2_hollis_syndicate_handled'] = true;
} else if (action === 'watch') {
  s.flags['ch2_hollis_watch_handled'] = true;
} else {
  s.flags['ch2_hollis_left_flag'] = true;
  recordAlignmentAction(s, {
    axis: 'villain',
    amount: 3,
    visibility: 'secret',
    sceneId: 'ch2_hollis_night',
  });
  recordHiddenMemory(s, {
    id: 'ch2_hollis_left',
    subject: 'ocampo',
    category: 'family_neglect',
    visibility: 'witnessed',
    sentiment: 'uneasy',
    method: 'stealth',
    rumorChannels: ['street'],
    summary: 'packed your bag in twelve minutes and walked past Mr. Okafor and Eli on the laundromat step',
    sceneId: 'ch2_hollis_night',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    rippleEcho:
      'On Hollis Street, Mrs. Ocampo pulls the laundromat shutter down by herself and never asks whether you found another room.',
  });
}
    },
paragraphs: (s) => {
  const action = strFlag(s, 'ch2_hollis_action', 'organize');
  if (action === 'shore') {
    const originLine = s.powerOrigin
      ? ORIGIN_SHORING_HOLLIS[s.powerOrigin]
      : "You wedge Okafor's timber beams against the north footing until your shoulders burn and the brick stops answering back.";
    return [
      'The basement of 412 Hollis smells like wet brick and old coin.',
      'You come down the stairs at midnight with no mask and no excuse. The flashlight Mr. Okafor left on the bottom step is still on. He is standing by the north footing with a short wooden mallet in one hand and a face that has seen this before. "Pillar eleven\'s carrying what pillar twelve gave up," he says, and doesn\'t look at you.',
      "He doesn't ask. That's the thing you'll keep.",
      '"Whatever you do," he says, "do it at the north. The south\'s fine. The south\'s always been fine."',
      originLine,
      "It takes four hours. Near the end the plaster stops listening. The crack on the stair you've watched since September closes by a finger, not from healing, but from agreement. You come out gray and shaking onto a street that's already blue.",
      'Okafor locks the basement door behind you. He has never locked it before.',
    ];
  }
  if (action === 'pay') {
    const lines = [
      "You put it on a card you shouldn't.",
      "The calls go in order: a motel on Route 9 with eleven rooms, a moving company that wants cash and gets cards, a church on Eighth with a basement and a big kitchen. By ten the first van is outside. By eleven there's a list of names on a legal pad, twenty-two lines. Reuben is on the phone with his cousin about the canary.",
      "Mrs. Ocampo refuses the first offer. She refuses the second. She takes the key to the last room on the motel list the way you take an insult you've decided to survive.",
      '"I\'ll pay you back," she says in the dark of the doorway, which is the one lie she has ever told you.',
    ];
    if (boolFlag(s, 'ch2_hollis_pay_broke')) {
      lines.push("The number on the card statement is a thing you'll look at on Friday.");
    }
    return lines;
  }
  if (action === 'organize') {
    return [
      "The Old Ward Tenants' Law Clinic is a storefront with a yellow awning and three folding tables, and at ten it opens like a lung. Nineteen tenants come. They bring leases, phones, a shoebox of receipts, and a toddler who is not allowed to touch anything.",
      'The clinic\'s lawyer is a woman in a cardigan with a stack of forms. "Who owns the building?" she asks.',
      '"Calloway Holdings."',
      '"Who owns Calloway Holdings?" She writes it down. She writes it again. "I\'ll need to know who owns the owners."',
      "You sit at the end of a folding table at midnight with a pen and a list. By one in the morning there's a sign-in sheet with nineteen names on it and a blurry photo of the orange notice with the owner's line circled in red. Reuben brings coffee at two. Okafor comes at three, reads the sheet, and signs his own name at the bottom without being asked.",
      "It is the first time the building has had a signature on it that wasn't a landlord's.",
    ];
  }
  if (action === 'syndicate') {
    return [
      'By dusk, six broad-shouldered South Docks regulars from your crew roll up in two unmarked panel vans. Walter Dunne’s lock crew suddenly remembers an urgent errand across town, your neighbors’ furniture moves out without a single broken plate, and by midnight word spreads down Hollis Street that this block now answers to you (+$400).',
      'Mr. Okafor watches your crew lock the vans from the laundromat step, his arms folded—grateful that Mrs. Ocampo did not sleep in the cold, and quiet about the price of who stepped in.',
    ];
  }
  if (action === 'watch') {
    return [
      'Within two hours, your Fairfield Civic Watch floods Hollis Street with borrowed vans, hot thermoses, and organized checklists. Every resident from Mrs. Ocampo to the sisters on floor two lands safely in community rooms before midnight—without costing you a dime.',
      'Okafor hands you a paper cup of coffee on the empty curb as the last van pulls away. "Neighbors taking care of neighbors," he says softly. "Somebody finally listened."',
    ];
  }
  return [
    "You pack in twelve minutes. It's a short list.",
    "On the stairs, you pass Mr. Okafor carrying a lamp. He stops. He doesn't say anything. You pass the crack in the plaster. You don't put your hand on it.",
    "At the bottom, Eli is sitting on the laundromat step with his backpack in his lap, though it is eleven at night and a school holiday and nobody has told him to go to bed. He watches you go. He doesn't wave. He's ten, and he knows exactly what leaving looks like.",
  ];
},
  choices: [
    {
      id: 'ch2_hollis_night_continue',
      label: 'Continue.',
      nextSceneId: 'ch2_hollis_eli',
    },
  ],
  },

// ── 26 · ch2_hollis_eli ────────────────────────────────────────────────────
ch2_hollis_eli: {
  id: 'ch2_hollis_eli',
    actNumber: CH2_ACT,
      chapterNumber: CH2_NUM,
        chapterTitle: CH2_TITLE,
          heading: 'Wednesday, 6:55 a.m.',
            paragraphs: (s) => {
              const exp = numFlag(s, 'ch2_exposure');
              const lines = [
                'Eli is on the laundromat step again.',
                "He has his grandmother's phone, the one he's not supposed to have, held in both hands as if it were hot. He doesn't greet you. He turns the screen so you can see it. It's the WFFC Channel 6 clip, paused, a blurry shot of someone in a ruined lobby carrying someone else.",
                '"Is that you?" he says.',
              ];

              if (exp >= 3) {
                lines.push("The face on the screen is yours. It isn't clear. It's clear enough.");
              } else if (exp === 2) {
                lines.push(
                  `The caption says ${s.civilian.alias}. He's already said it three times in his head.`,
                );
              } else if (exp === 1) {
                lines.push(
                  'Whoever\'s on the screen has a scarf up. He points at the boots. "You have the same boots."',
                );
              } else {
                lines.push(
                  '"Grandma says you were at Lakeview," he says. "She says you were going to a meeting. And you came back all gray."',
                );
              }

              lines.push(
                '"Grandma says don\'t say it out loud," Eli adds. "So I\'m saying it quiet."',
              );
              return lines;
            },
              choices: [
                {
                  id: 'ch2_eli_lie',
                  label: "'It's not me, Eli. I just look like a lot of people.'",
                  effect: (s) => {
                    s.flags['ch2_eli_choice'] = 'lie';
                    recordHiddenMemory(s, {
                      id: 'ch2_eli_secret',
                      subject: 'eli',
                      category: 'deception',
                      visibility: 'witnessed',
                      sentiment: 'uneasy',
                      method: 'stealth',
                      rumorChannels: [],
                      summary: 'told ten-year-old Eli that the figure in the WFFC Channel 6 clip wasn’t you',
                      sceneId: 'ch2_hollis_eli',
                      actNumber: CH2_ACT,
                      chapterNumber: CH2_NUM,
                      rippleEcho:
                        'Eli folds his grandmother’s phone into his coat pocket and stops looking up when you pass the laundromat step.',
                    });
                    s.narrativeFeed.push(
                      'He looks at you for a long time. "Okay," he says. The way a ten-year-old says okay to a lie is the way you\'ll remember.',
                    );
                  },
                  nextSceneId: 'ch2_hollis_home',
                },
                {
                  id: 'ch2_eli_half',
                  label: "'I was there. I helped. That's all I can tell you.'",
                  effect: (s) => {
                    s.flags['ch2_eli_choice'] = 'half';
                    recordHiddenMemory(s, {
                      id: 'ch2_eli_secret',
                      subject: 'eli',
                      category: 'family_bond',
                      visibility: 'witnessed',
                      sentiment: 'positive',
                      method: 'persuasion',
                      rumorChannels: [],
                      summary: 'admitted quietly to Eli that you were at Lakeview and helped',
                      sceneId: 'ch2_hollis_eli',
                      actNumber: CH2_ACT,
                      chapterNumber: CH2_NUM,
                      rippleEcho:
                        'Eli sits a little straighter on the laundromat step, keeping the quiet answer you trusted him with.',
                    });
                    s.narrativeFeed.push(
                      'He nods. "Was it scary?" he asks, and he doesn\'t mean the building.',
                    );
                  },
                  nextSceneId: 'ch2_hollis_home',
                },
                {
                  id: 'ch2_eli_truth',
                  label: "'Yes. And you can't tell anyone, not even Reuben.'",
                  effect: (s) => {
                    s.flags['ch2_eli_choice'] = 'truth';
                    recordHiddenMemory(s, {
                      id: 'ch2_eli_secret',
                      subject: 'eli',
                      category: 'family_bond',
                      visibility: 'witnessed',
                      sentiment: 'positive',
                      method: 'persuasion',
                      rumorChannels: [],
                      summary: 'told Eli the whole truth about the clip and trusted a ten-year-old with your secret',
                      sceneId: 'ch2_hollis_eli',
                      actNumber: CH2_ACT,
                      chapterNumber: CH2_NUM,
                      rippleEcho:
                        'Eli guards your secret with the fierce, solemn gravity of a ten-year-old who already knows how to keep roofs and hallways to himself.',
                    });
                    s.narrativeFeed.push(
                      'Eli takes a breath and lets it out. "I\'m really good at secrets," he says. "I haven\'t told Grandma about the roof." He thinks. "Okay. Thanks."',
                    );
                  },
                  nextSceneId: 'ch2_hollis_home',
                },
              ],
  },

// ── 27 · ch2_hollis_home ───────────────────────────────────────────────────
ch2_hollis_home: {
  id: 'ch2_hollis_home',
    actNumber: CH2_ACT,
      chapterNumber: CH2_NUM,
        chapterTitle: CH2_TITLE,
          heading: 'Wednesday, 3:10 p.m.',
            paragraphs: (s) => {
              const living = getLivingFamilyMembers(s);
              const familyName = getFamilyAnchorName(s);
              const roName = getRoDisplayName(s);
              const lines = ['Where you sleep tonight is not a question about beds.'];

              if (living.length > 0) {
                lines.push(
                  `The table at ${familyName}'s is set for one more than usual, and nobody mentions it.`,
                );
                if (s.family.rosemary.alive) {
                  lines.push(
                    "Rosemary, sixteen and trying to look like she isn't paying attention, has her chemistry homework open next to her plate. In its margin, in pencil, there's a figure in a scarf. Beneath it, in careful block letters: SAVIOR OF MERIDIAN?? — with two question marks, because she is, after all, sixteen. She turns the page over when she sees you looking. She doesn't turn it fast enough.",
                  );
                }
                if (s.family.brian.alive && boolFlag(s, 'ch2_brian_recognized')) {
                  lines.push(
                    'Brian passes the potatoes. His eyes say everything that his mouth won\'t. "I\'m not telling Mom," he says, to the potatoes.',
                  );
                }
              } else {
                lines.push("The apartment is empty in a way you've learned to ignore.");
              }

              lines.push(
                "Reuben has a couch. It's a very bad couch and it has a dent exactly the shape of a person who's been sleeping on it since June.",
              );

              if (roName) {
                lines.push(
                  `There's a message from ${roName}. It's three words long and has no punctuation. It says Are you okay.`,
                );
              }

              lines.push("There's a motel on Route 9 where nobody knows your name.");
              return lines;
            },
              choices: [
                {
                  id: 'ch2_home_family',
                  label: (s) => `Go to ${getFamilyAnchorName(s)}'s. Let them feed you.`,
                  visible: (s) => getLivingFamilyMembers(s).length > 0,
                  effect: (s) => {
                    s.flags['ch2_sleeping_at'] = 'family';
                    if (s.family.brian.alive && boolFlag(s, 'ch2_brian_recognized')) {
                      recordHiddenMemory(s, {
                        id: 'ch2_brian_cordon',
                        subject: 'family_brian',
                        category: 'family_bond',
                        visibility: 'witnessed',
                        sentiment: 'positive',
                        method: 'organization',
                        rumorChannels: [],
                        summary: 'stayed at the family table while Brian kept your Lakeview secret from Mom',
                        sceneId: 'ch2_hollis_home',
                        actNumber: CH2_ACT,
                        chapterNumber: CH2_NUM,
                        rippleEcho:
                          'Over potatoes at the kitchen table, Brian meets your eye once and locks your secret away behind his own shift fatigue.',
                      });
                    }
                  },
                  nextSceneId: 'ch2_ldi_hr_summons',
                },
                {
                  id: 'ch2_home_reuben',
                  label: "Reuben's couch.",
                  effect: (s) => {
                    s.flags['ch2_sleeping_at'] = 'reuben';
                  },
                  nextSceneId: 'ch2_ldi_hr_summons',
                },
                {
                  id: 'ch2_home_ro',
                  label: (s) => `Go to ${getRoDisplayName(s) ?? 'them'}.`,
                  visible: (s) => getRoDisplayName(s) !== null,
                  effect: (s) => {
                    s.flags['ch2_sleeping_at'] = 'ro';
                  },
                  nextSceneId: 'ch2_ldi_hr_summons',
                },
                {
                  id: 'ch2_home_motel',
                  label: 'The motel on Route 9. Alone.',
                  effect: (s) => {
                    s.flags['ch2_sleeping_at'] = 'motel';
                  },
                  nextSceneId: 'ch2_ldi_hr_summons',
                },
              ],
  },

// ── 27b · ch2_ldi_hr_summons (NEW OFFICE CONFRONTATION SCENE) ──────────────
ch2_ldi_hr_summons: {
  id: 'ch2_ldi_hr_summons',
    actNumber: CH2_ACT,
      chapterNumber: CH2_NUM,
        chapterTitle: CH2_TITLE,
          heading: 'Wednesday, 4:10 p.m. — LDI Tower, HR Conference Room',
            paragraphs: (s) => {
              const penroseAlive = boolFlag(s, 'ch2_penrose_alive');
              return [
                'Before your LDI badge goes dead, HR summons you up to Level 14 one last time. The floor is eerie—half the cubicles dark, Calloway site binders already swept into white archival banker boxes.',
                'Inside the glass-walled HR conference room sits Catherine Silvestri with red-rimmed eyes beside Harlan Pierce’s outside corporate counsel—a crisp man named Darren Halstead with a legal pad and a watch worth six months of Hollis Street rent.',
                penroseAlive
                  ? 'Through the frosted partition outside, Jessica Penrose stands motionless by the printer, her arm still wrapped from Monday, watching the conference room without blinking.'
                  : 'Through the frosted partition outside, Penrose’s office door stands dark and shut—nobody has touched the nameplate.',
                '"This is a routine compliance intake prior to administrative leave," Halstead says smoothly, tapping a sealed summary folder. "LDI appreciates your service on Monday. We only need confirmation that no project data or revision exhibits left company premises."',
              ];
            },
              choices: [
                {
                  id: 'ch2_hr_covert_power',
                  label: (s) =>
                    s.powers.hasTelepathy
                      ? 'Read Halstead’s mind across the conference table to see exactly what Pierce is terrified of.'
                      : s.powers.hasEmotionManipulation
                        ? 'Soften the tension in the room with Emotion Manipulation so Catherine can quietly protect your HR record.'
                        : 'Use your photographic memory or engineering eye to memorize the unredacted Calloway compliance log sitting upside-down on Halstead’s pad.',
                  visible: (s) =>
                    s.powers.hasTelepathy ||
                    s.powers.hasEmotionManipulation ||
                    s.powers.hasPhotoMemory ||
                    s.powers.hasInnateEngineering,
                  hint: { kind: 'power', label: 'Covert Office Power · Secret Intel & HR Cushion' },
                  effect: (s) => {
                    s.flags['ch2_hr_secret_intel'] = true;
                    s.civilian.workProgress = Math.min(100, s.civilian.workProgress + 10);
                    s.narrativeFeed.push(
                      s.powers.hasTelepathy
                        ? 'Behind Halstead’s polished smile flashes pure panic: Pierce’s settlement checks are being funneled through Great Lakes Trust & Bancorp on Third Street specifically to stay off LDI’s main audit trail.'
                        : s.powers.hasEmotionManipulation
                          ? 'Halstead’s interrogation loses its bite within seconds; Catherine exhales quietly and slides a clean "no fault noted" rider into your personnel folder.'
                          : 'Even upside-down, you capture every routing number and Revision Three timestamp off Halstead’s pad—noticing Great Lakes Trust & Bancorp stamped across the bottom margin.',
                    );
                  },
                  nextSceneId: 'ch2_ldi_leave',
                },
                {
                  id: 'ch2_hr_counter_leverage',
                  label:
                    'Look Halstead straight in the eye, mention Revision Three and the Level 6 ATLAS briefing room, and demand an immediate $400 severance advance before you leave the building.',
                  visible: (s) =>
                    boolFlag(s, 'ch2_atlas_drive_stolen') ||
                    boolFlag(s, 'ch2_pre_brief_intel') ||
                    boolFlag(s, 'ch1_ldi_spotted_revision'),
                  hint: { kind: 'path', label: 'Villain / Vigilante Leverage · +$400 Advance · Secret Vigilante/Villain +4' },
                  effect: (s) => {
                    s.money += 400;
                    recordAlignmentAction(s, {
                      axis: s.alignment.trueAlignment === 'villain' ? 'villain' : 'vigilante',
                      amount: 4,
                      visibility: 'secret',
                      sceneId: 'ch2_ldi_hr_summons',
                    });
                    s.narrativeFeed.push(
                      'Halstead’s pen stops dead on the legal pad. After three icy seconds, he authorizes a $400 emergency expense voucher on the spot—and Catherine stares at you with quiet, startled awe as you walk out. (+$400)',
                    );
                  },
                  nextSceneId: 'ch2_ldi_leave',
                },
                {
                  id: 'ch2_hr_dignified_exit',
                  label:
                    'Keep your face calm, shield Britney and Penrose from Halstead’s loaded questions, and walk out with your cover intact.',
                  hint: { kind: 'stat', label: 'Hero +3 · Loyalty & Clean Cover' },
                  effect: (s) => {
                    recordAlignmentAction(s, {
                      axis: 'hero',
                      amount: 3,
                      visibility: 'witnessed_public',
                      sceneId: 'ch2_ldi_hr_summons',
                    });
                    s.narrativeFeed.push(
                      'You give Halstead nothing he can twist against your coworkers. As you step out past the frosted glass, Catherine mouths a silent thank you.',
                    );
                  },
                  nextSceneId: 'ch2_ldi_leave',
                },
              ],
  },

// ── 28 · ch2_ldi_leave ─────────────────────────────────────────────────────
ch2_ldi_leave: {
  id: 'ch2_ldi_leave',
    actNumber: CH2_ACT,
      chapterNumber: CH2_NUM,
        chapterTitle: CH2_TITLE,
          heading: 'Wednesday, 4:40 p.m.',
            onEnter: (s) => {
              s.flags['ch2_on_leave'] = true;
              s.civilian.workStatus = 'on_leave';
            },
              paragraphs: (s) => {
                const need = strFlag(s, 'prologue_need', 'home');
                const lines = [
                  "Your phone rings while you're still carrying your bag.",
                  'CATHERINE SILVESTRI (HR)',
                  '"Hi. It\'s Catherine." She sounds like someone reading from a card and hating how it sounds. "I\'m calling because I\'m required to call before the email goes. I want you to hear it from a person."',
                  '"Okay."',
                  '"This is not a termination." She says it twice, in two registers. "It\'s an administrative leave without pay, pending the review of the Calloway incident. It\'s effective immediately. Your badge will be deactivated. Your benefits continue thirty days. This applies to every employee assigned to the project." She breathes. "I\'m also required to remind you that the written warning in your file stays active."',
                  'You remember the second warning, the one she handed you gently in October. One more mark and you\'re out.',
                  s.civilian.workProgress >= 50
                    ? '"For what it\'s worth," Catherine says, lower, "your numbers are the only reason I\'m allowed to say not a termination."'
                    : '"I can\'t tell you what it\'ll look like in sixty days," she says. "I wish I could."',
                ];

                if (need === 'treatment') {
                  lines.push('You do the sum on the pills, the refills, the thirty days.');
                } else if (need === 'job') {
                  lines.push("You do the sum on how long it takes to be someone else's problem.");
                } else if (need === 'debt') {
                  lines.push("The number sits in your chest and doesn't move.");
                } else {
                  lines.push('The rent is due Friday.');
                }

                lines.push(
                  '"Is there anything you want me to note in the file?" Catherine says.',
                  "There isn't. There's a lot. None of it is something that goes in a file.",
                );
                return lines;
              },
                choices: [
                  {
                    id: 'ch2_leave_ok',
                    label: "'No. Thank you, Catherine.'",
                    nextSceneId: 'ch2_checkpoint',
                  },
                  {
                    id: 'ch2_leave_ask',
                    label: "'Who signed the revision?'",
                    effect: (s) => {
                      s.flags['ch2_asked_revision'] = true;
                      s.narrativeFeed.push(
                        'A long silence. "I don\'t have access to that," she says. And then, very fast, very quiet: "I wouldn\'t ask that on this line." The call ends.',
                      );
                    },
                    nextSceneId: 'ch2_checkpoint',
                  },
                ],
  },

// ── 29 · ch2_checkpoint ────────────────────────────────────────────────────
ch2_checkpoint: {
  id: 'ch2_checkpoint',
    mode: 'checkpoint',
      actNumber: CH2_ACT,
        chapterNumber: CH2_NUM,
          chapterTitle: CH2_TITLE,
            isCheckpoint: true,
              heading: 'Wednesday, 11:58 p.m.',
                onEnter: (s) => {
                  evaluateChapterCheckpoint(s, {
                    id: 'act1_ch2',
                    actNumber: CH2_ACT,
                    chapterNumber: CH2_NUM,
                    title: CH2_TITLE,
                  });
                },
                  paragraphs: (s) => {
                    const sleeping = strFlag(s, 'ch2_sleeping_at', 'motel');
                    const locLine =
                      sleeping === 'family'
                        ? 'You fall asleep on the couch with the television on mute.'
                        : sleeping === 'reuben'
                          ? 'You lie on a bad couch and hear Reuben pretending to be asleep.'
                          : sleeping === 'ro'
                            ? 'A hand finds yours in the dark and stays.'
                            : 'A truck goes by on Route 9 and the window shakes like it knows something.';

                    return [
                      locLine,
                      'The clip is still playing. Metanite, on a slab of broken concrete, saying twelve families. The corner of the screen has a number, and the number has changed three times since dinner.',
                      "You don't know how many of them you could have carried.",
                      "The room is quiet. Somewhere in the walls of someone else's house, a pipe knocks twice and stops.",
                    ];
                  },
                    choices: [
                      {
                        id: 'ch2_checkpoint_continue',
                        label: 'Continue.',
                        nextSceneId: 'ch2_end_summary',
                      },
                    ],
  },

// ── 30 · ch2_end_summary ───────────────────────────────────────────────────
ch2_end_summary: {
  id: 'ch2_end_summary',
    mode: 'ending',
      actNumber: CH2_ACT,
        chapterNumber: CH2_NUM,
          chapterTitle: 'Act I · Chapter 2 Complete',
            isCheckpoint: true,
              heading: (s) =>
                s.alignment.trueAlignment === 'hero'
                  ? 'Chapter 2 Complete: What the Dust Remembered'
                  : s.alignment.trueAlignment === 'villain'
                    ? 'Chapter 2 Complete: What the Dust Was Worth'
                    : 'Chapter 2 Complete: Nobody Asked You to Count',
                onEnter: (s) => {
                  evaluateChapterCheckpoint(s, {
                    id: 'act1_ch2',
                    actNumber: CH2_ACT,
                    chapterNumber: CH2_NUM,
                    title: CH2_TITLE,
                  });
                  s.flags['ch2_summary_reached'] = true;
                },
                  paragraphs: (s) => {
                    const exp = numFlag(s, 'ch2_exposure');
                    const uha = s.alignment.uhaPerception;
                    const carriedCount = numFlag(s, 'ch2_carried_count');
                    const ripples = selectUnseenRipples(s, 1, 2, 3);

                    const fairfieldSaw =
                      exp === 0
                        ? "What Fairfield saw — Fairfield saw a building fall and a hero save it. It didn't see you."
                        : exp === 1
                          ? 'What Fairfield saw — Fairfield saw a shape in a scarf, or a mask, and wrote a word for it: helper.'
                          : exp === 2
                            ? `What Fairfield saw — Fairfield saw ${s.civilian.alias}. The name was on a news ticker by noon.`
                            : 'What Fairfield saw — Fairfield saw your face. It saw it for about eight seconds, which was enough.';

                    const allianceSaw =
                      uha === 'hero'
                        ? "What the Alliance saw — The Alliance wrote down your alias in a column marked assisting. It's a kind word on a form that doesn't use kind words."
                        : uha === 'vigilante'
                          ? "What the Alliance saw — The Alliance wrote down your alias in a column marked unaffiliated. It's a different word on a different form."
                          : "What the Alliance saw — The United Heroes Alliance came late and went straight to the ninth floor. It doesn't know your name.";

                    const carriedLine =
                      carriedCount > 0
                        ? `You were at Calloway when it fell. You carried ${carriedCount} ${carriedCount === 1 ? 'person' : 'people'} out of it.`
                        : 'You were at Calloway when it fell. You walked out on your own feet.';

                    const whatYouKnow = `What you know — ${carriedLine} You said what you said to the fire chief, to the detective, to Priya Anand's camera, to a man in a clean suit. Hollis Street has a sheet of orange paper on its front door, and the owner is a name on a sign in the same shape on Lakeview.`;

                    const lines = [fairfieldSaw, allianceSaw, whatYouKnow];

                    if (boolFlag(s, 'ch2_on_leave')) {
                      lines.push("Payroll is frozen. Your badge doesn't work. The rent is due Friday.");
                    }

                    if (ripples.length > 0) {
                      lines.push(`Unseen Ripples — ${ripples.join(' ')}`);
                    }

                    lines.push(
                      'Next in Act I: Chapter 3, Midtown Desperation. The money is going to have to come from somewhere.',
                    );

                    return lines;
                  },
                    choices: [
                      {
                        id: 'ch2_to_ch3',
                        label: 'Continue into Act I · Chapter 3: Midtown Desperation.',
                        nextSceneId: 'ch3_start',
                      },
                      {
                        id: 'ch2_freeplay',
                        label: 'Return to the city.',
                        effect: (s) => {
                          s.hubSlotsRemaining += 3;
                          s.flags['hub_freeplay_active'] = true;
                        },
                        nextSceneId: 'hub_main',
                      },
                      {
                        id: 'ch2_to_title',
                        label: 'Return to the title screen.',
                        nextSceneId: 'title_screen',
                      },
                    ],
  },
};

function appendDaleGurneyBeatIfAlive(s: import('../../../../types/gameState').GameState): void {
  if (!boolFlag(s, 'ch2_dale_alive')) return;
  s.flags['ch2_dale_offer'] = true;
  s.narrativeFeed.push(
    'On your way across Lakeview, you pass the second ambulance. Dale Whitcomb is sitting up on the gurney with his radio in his lap. He doesn\'t look at you. "If you want to burn them," he says to the radio, "you\'ll need me alive. I\'m not saying I\'ll talk." He doesn\'t say anything else.',
  );
}
