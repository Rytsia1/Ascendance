import type { SceneNode } from '../../../../types/scene';
import {
  recordHiddenMemory,
  selectUnseenRipples,
} from '../../../../engine/memory';
import {
  addSkill,
  evaluateChapterCheckpoint,
  fairAdd,
} from '../../../../engine/stats';
import { getUtilityPowerBeat } from '../../utilityPowerReactivity';
import {
  boolFlag,
  numFlag,
  strFlag,
} from '../chapter2/rescueEngine';
import {
  CH3_ACT,
  CH3_NUM,
  CH3_TITLE,
  addCh3Attention,
  addCh3Heat,
  buildCh3HallowayRoleplayChoices,
  buildCh3SalRoleplayChoices,
  buildCh3StatementRoleplayChoices,
  getTreatmentMonthlyLine,
} from './midtownEngine';

export const CHAPTER3_AFTERMATH_AND_ENDING_SCENES: Record<string, SceneNode> = {
  // ── 27 · ch3_statement (UNLOCKS UNDO & SAVE-LOAD, OVERWRITES AUTO-SAVE) ────
  ch3_statement: {
    id: 'ch3_statement',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '12:40 p.m., the conference room, second floor',
    paragraphs: (s) => {
      const lane = strFlag(s, 'ch3_fight_lane', 'wait');
      const lines = [
        'They put you in a room with a long table and a plant that was clearly bought for the room by someone who hoped. A sergeant from Precinct One sits across from you with a tablet and a paper cup. She\'s polite and unhurried. She has a good pen she isn\'t using.',
        '"Walk me through it," she says. "From the door."',
        'You do. She nods in the right places. She types when you stop.',
      ];

      if (boolFlag(s, 'ch3_unmasked_at_p1')) {
        lines.push(
          'She asks for your ID a second time, gently, without looking up from the tablet, and copies the address line twice.',
        );
      }

      if (boolFlag(s, 'ch3_saw_details')) {
        lines.push(
          'You can give her more than she asked for. The jaw, the gloves with the fingers cut off, the hoodie pocket pulling the way a pocket does when it holds something heavy. The sergeant stops typing for a second. "That\'s a lot of detail," she says. It isn\'t a compliment. It isn\'t a complaint either.',
        );
      }

      if (boolFlag(s, 'ch3_left_floor')) {
        lines.push(
          '"Mr. Alder says you went toward the back," she says. "During." She doesn\'t make it a question.',
        );
      }

      if (boolFlag(s, 'ch3_plate_partial')) {
        lines.push('You have four characters of a plate in your head and no way to forget them.');
      }

      if (boolFlag(s, 'ch3_p1_questioned')) {
        lines.push("She doesn't mention the alley. She doesn't mention that you asked.");
      }

      if (lane === 'help') {
        lines.push(
          '"The woman in the windbreaker says somebody got her out of that back room," the sergeant says. "Fairweather. She says it was a stranger." She turns the cup a quarter turn. "Was that you?"',
        );
      } else if (lane === 'kill') {
        lines.push(
          'The sergeant never asks about the back room. She says only: "You were in the lobby the whole time?" It is the one question you were braced for, and she asks it as if it were nothing.',
        );
      }

      lines.push(
        "There's a thing you could say, and it's the thing that's been sitting under the rest.",
        'One of them had a voice in their ear.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_stmt_all',
        label: 'Tell her everything. The earpiece, the name, the alley, the plate.',
        effect: (s) => {
          s.flags['ch3_stmt_choice'] = 'all';
          s.flags['ch3_p1_has_ear'] = true;
          s.flags['ch3_p1_has_plate'] = true;
          s.flags['ch3_p1_has_name'] = true;
          if (strFlag(s, 'ch3_fight_lane') === 'help') {
            s.flags['ch3_public_read'] = 'helper';
          }
          recordHiddenMemory(s, {
            id: 'ch3_stmt_full',
            subject: 'p1',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'persuasion',
            rumorChannels: ['precinct'],
            summary: 'gave the Precinct One sergeant everything: the earpiece, the name Brighella, the alley, and the plate',
            sceneId: 'ch3_statement',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'She types it. All of it, in the same neutral rhythm. "Brighella," she says, trying it. "Spell that." She doesn\'t look up. When you give her the plate, her pen finally moves. "Thank you," she says. "That\'s very helpful." The sentence has nothing in it.',
          );
        },
        nextSceneId: 'ch3_halloway_street',
      },
      {
        id: 'ch3_stmt_asked',
        label: 'Answer what she asks. Nothing more.',
        effect: (s) => {
          s.flags['ch3_stmt_choice'] = 'asked';
          s.flags['ch3_p1_has_name'] = true;
          if (strFlag(s, 'ch3_fight_lane') === 'help') {
            s.flags['ch3_public_read'] = 'helper';
          }
          s.narrativeFeed.push(
            'You say what you\'re asked. It\'s a short statement, and it sounds like one. "That\'s all?" she says. "That\'s all."',
          );
        },
        nextSceneId: 'ch3_halloway_street',
      },
      {
        id: 'ch3_stmt_ear',
        label: 'Tell her about the earpiece and the name. Keep the plate.',
        effect: (s) => {
          s.flags['ch3_stmt_choice'] = 'ear';
          s.flags['ch3_p1_has_ear'] = true;
          s.flags['ch3_p1_has_name'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_stmt_partial',
            subject: 'p1',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'stealth',
            rumorChannels: [],
            summary: 'gave Precinct One the earpiece and Brighella’s name while keeping the license plate to yourself',
            sceneId: 'ch3_statement',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"Earpiece," she says. "Okay." She writes it down. She doesn\'t ask who they were talking to. It\'s the question you\'d have asked.',
          );
        },
        nextSceneId: 'ch3_halloway_street',
      },
      {
        id: 'ch3_stmt_none',
        label: "'I was on the floor. I didn't see anything.'",
        effect: (s) => {
          s.flags['ch3_stmt_choice'] = 'none';
          s.flags['ch3_p1_has_name'] = true;
          if (strFlag(s, 'ch3_fight_lane') === 'help') {
            s.flags['ch3_public_read'] = 'unseen';
          }
          if (boolFlag(s, 'ch3_left_floor')) {
            addCh3Heat(s, 1);
          }
          recordHiddenMemory(s, {
            id: 'ch3_stmt_none',
            subject: 'p1',
            category: 'deception',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: ['precinct'],
            summary: 'told the Precinct One sergeant you stayed on the floor and saw nothing',
            sceneId: 'ch3_statement',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'She waits a long moment. "Okay," she says. She lets the silence sit. When you don\'t fill it, she thanks you. It\'s a very polite way to be disbelieved.',
          );
        },
        nextSceneId: 'ch3_halloway_street',
      },
      ...buildCh3StatementRoleplayChoices(),
    ],
  },

  // ── 28 · ch3_after_street (WALK-OUT OBSERVER PATH) ─────────────────────────
  ch3_after_street: {
    id: 'ch3_after_street',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '12:10 p.m., Third Street',
    paragraphs: () => [
      'You went around the corner and then around another one, because an honest person would have kept going and a frightened one stops. You stop.',
      'The bakery across from the bank has been told to close, and a young man in an apron stands in its doorway with his arms folded and the expression of someone who has never seen a street do this.',
      "A patrolman is working his way along the block with a notepad. He's the kind of cop whose cap fits and whose eyes don't. He stops in front of you.",
      '"You come out of the bank?"',
    ],
    choices: [
      {
        id: 'ch3_street_name',
        label: "'Yes. I got out before it started.' Give him your name.",
        effect: (s) => {
          s.flags['ch3_p1_has_name'] = true;
          s.narrativeFeed.push(
            'He writes it down. He doesn\'t ask what you saw. He gives you a card with a number and says "In case you remember something." You will, and he knows you won\'t.',
          );
        },
        nextSceneId: 'ch3_halloway_street',
      },
      {
        id: 'ch3_street_walk',
        label: "'No. I was passing.' Keep walking.",
        effect: (s) => {
          s.flags['ch3_p1_has_name'] = false;
          s.narrativeFeed.push(
            "He looks at you a moment longer than a man looks at a passerby. Then he lets you go, which is what you wanted, and it costs you something you can't name.",
          );
        },
        nextSceneId: 'ch3_halloway_street',
      },
    ],
  },

  // ── 29 · ch3_halloway_street ───────────────────────────────────────────────
  // Per A2 decision: Halloway speaks strictly from police incident files/reports
  // about Fairweather (no unconfirmed 4-year personal-acquaintance claim).
  ch3_halloway_street: {
    id: 'ch3_halloway_street',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '3:25 p.m., Fourth Street',
    paragraphs: (s) => {
      const inBank = boolFlag(s, 'ch3_in_bank');
      const lane = strFlag(s, 'ch3_fight_lane', 'none');
      const hasEar = boolFlag(s, 'ch3_p1_has_ear');
      const stmt = strFlag(s, 'ch3_stmt_choice', '');

      const lines = [
        'The coffee cart has a striped umbrella and a sign that says LIFE IS SHORT, ASK FOR EXTRA SHOT. A woman in a tan trench coat stands at it with a paper cup. She is fifty or so, plain-faced, with an old-fashioned notebook in her other hand, and she is not looking at the cordon half a block away, which is the first thing you notice about her.',
        inBank
          ? '"You\'re the one from window two," she says. She doesn\'t turn. "I\'ve read three statements and a patrol note. You\'re the only one who didn\'t change your story."'
          : '"You\'re the one who walked out," she says. She doesn\'t turn. "Eleven thirty-eight. The guard remembers a finger lifted at the door. Nobody leaves a bank two minutes before it\'s robbed, and nobody who does is usually lucky."',
        'You say nothing. She sips.',
        boolFlag(s, 'ch1_completed_patrol') ||
        Boolean(s.flags['ch2_halloway_choice']) ||
        s.hubCompletedActivities.includes('social_halloway')
          ? '"We keep running into each other in the wrong neighborhoods," Halloway says dryly, tapping her Precinct Four shield against her notebook. "First East Rail, then Lakeview, now Third Street. I’m not Precinct One, and I’m not supposed to be here. Do you want a coffee?"'
          : '"Halloway. Major Crimes, Precinct Four." She holds out a hand, not for shaking. It\'s a very small gesture, a thing she does to let you know she\'s seen you looking. "I\'m not Precinct One. I\'m not supposed to be here. Do you want a coffee?"',
        'She buys you one without waiting for an answer.',
        '"I\'ll tell you what bothers me," she says. She says it to the bakery, not to you.',
      ];

      if (lane === 'kill') {
        lines.push(
          '"Four dead in a back room. Nobody in the lobby has a bruise worth a form." She turns the cup in her hand. "They tell me they killed each other. A courier with wind powers whose police incident logs don\'t have a single violent write-up in them. I\'ve read her file twice, and I don\'t believe she dies in a closet in a duel with a kid." She lets that sit. "It\'s very tidy."',
        );
      } else if (lane === 'help' || lane === 'spare') {
        lines.push(
          '"Eighteen customers, six staff, and not one bruise worth a form. Two of the crew in custody. A woman in a gray windbreaker who says someone stepped in, and can\'t say who." She turns the cup. "A professional crew, a masked stranger, and the worst injury is a ceiling tile." She lets that sit. "It\'s very clean."',
        );
      } else {
        lines.push(
          '"Eighteen customers, six staff, and not one bruise worth a form. A professional crew, one of them in a powered suit, if Fairweather is to be believed." She turns the cup. "And they left Fairweather breathing. They had every reason not to." She lets that sit. "Somebody gave the order to leave her. It\'s very clean."',
        );
      }

      lines.push(
        '"And at two o\'clock, Precinct One issues a statement. Believed connected to the Akagawa family. I\'ve been working organized crime in this city for nineteen years. The Akagawa don\'t take banks on Friday at lunch. They don\'t use a kid with a pistol. They don\'t leave a cart of cash in a hallway." She looks at you, finally. "Somebody said the name very fast."',
      );

      if (hasEar) {
        lines.push(
          '"You told the sergeant about an earpiece," she says. "It isn\'t in my copy." She lets that sit too. "I\'d like it in mine."',
        );
      }

      if (stmt === 'all' || stmt === 'ear') {
        lines.push(
          "You tell her. All you have. She writes it down, in pencil, in an old notebook, and you watch her do it and understand she isn't going to lose this one.",
        );
      } else if (!hasEar) {
        lines.push(
          '"You didn\'t see anything," she says. "That\'s fine. Plenty of people didn\'t." She says it in a voice that doesn\'t believe it.',
        );
      }

      if (boolFlag(s, 'ch3_alley_open')) {
        lines.push(
          '"And the alley door," Halloway says. "Nobody was on it. In three minutes, with the whole of Precinct One on Third. Somebody didn\'t want it covered, or somebody forgot, and I\'m not paid to believe in forgetting."',
        );
      }

      const hallowayUtility = getUtilityPowerBeat(s, 'ch3_halloway');
      if (hallowayUtility) {
        lines.push(hallowayUtility);
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_hal_verbatim_dossier',
        label: (s) =>
          s.powers.hasPhotoMemory
            ? 'Give Halloway a verbatim minute-by-minute timeline—exact timestamps, the gray-suit observer at the steps, keypad cadence, and every detail from the bank.'
            : s.powers.hasInnateEngineering || s.powers.hasMaterialsMastery
              ? 'Break down the bridged side-alarm relay, the custom alloy back gate, and the gray-suit observer at the steps for Halloway’s notebook.'
              : 'Give Halloway your sharp forensic read—the crew’s calm pulse discipline, the injury profile, and the gray-suit observer at the steps.',
        visible: (s) =>
          s.powers.hasPhotoMemory ||
          s.powers.hasInnateEngineering ||
          s.powers.hasMaterialsMastery ||
          s.powers.hasInnateBiology,
        hint: { kind: 'power', label: 'Verbatim / Forensic Dossier · Halloway +12, Journalism +5' },
        effect: (s) => {
          s.flags['ch3_hal_trust'] = true;
          s.flags['ch3_hal_tell'] = true;
          s.flags['ch3_gray_man_told'] = true;
          s.flags['ch3_hal_verbatim_given'] = true;
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 12);
          addSkill(s, 'journalism', 5);
          addCh3Attention(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_hal_trust',
            subject: 'halloway',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: ['precinct'],
            summary: 'gave Detective Halloway an astonishing verbatim forensic timeline of the Third Street heist and the gray-suit observer',
            sceneId: 'ch3_halloway_street',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Detective Halloway fills two full notebook pages from your verbatim recall, staring at you once over the rim of her coffee cup before tucking the book deep inside her coat.',
          });
          recordHiddenMemory(s, {
            id: 'ch3_gray_man_told',
            subject: 'serrano_custody',
            category: 'deception',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'forensics',
            rumorChannels: [],
            summary: 'gave Major Crimes a precise description and timeline of the man watching the Third Street custody steps',
            sceneId: 'ch3_halloway_street',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'Halloway’s pencil flies across two full pages until she actually stops and looks straight at your face. "Timestamps down to the second, alarm relay jumpers, and the shoes on the guy at the steps," she says softly. "Either you’re the best witness I’ve met in nineteen years or you’ve got a trick you aren’t telling me. Don’t tell anyone you gave me this."',
            'She drops the cup in the bin. She walks away toward the cordon with her hands in her pockets, and a patrolman moves out of her way the way you move for weather.',
          );
        },
        nextSceneId: 'ch3_money_evening',
      },
      {
        id: 'ch3_hal_tell',
        label: 'Tell her about the gray door. The man at the bottom of the steps.',
        effect: (s) => {
          s.flags['ch3_hal_trust'] = true;
          s.flags['ch3_hal_tell'] = true;
          s.flags['ch3_gray_man_told'] = true;
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 8);
          addCh3Attention(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_hal_trust',
            subject: 'halloway',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: ['precinct'],
            summary: 'told Detective Halloway about the private alley door and the unnamed man in the gray suit',
            sceneId: 'ch3_halloway_street',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Inside Detective Halloway’s pencil notebook, two hard lines sit under the words "gray suit, better shoes than a guard."',
          });
          recordHiddenMemory(s, {
            id: 'ch3_gray_man_told',
            subject: 'serrano_custody',
            category: 'deception',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'forensics',
            rumorChannels: [],
            summary: 'gave Major Crimes a description of the man watching the Third Street custody steps',
            sceneId: 'ch3_halloway_street',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'She stops writing. "A man in a gray suit," she says. "Not the bank\'s. Shoes better than a guard\'s." She underlines it twice. "Thank you. Don\'t tell anyone you told me."',
            'She drops the cup in the bin. She walks away toward the cordon with her hands in her pockets, and a patrolman moves out of her way the way you move for weather.',
          );
        },
        nextSceneId: 'ch3_money_evening',
      },
      {
        id: 'ch3_hal_plate',
        label: (s) =>
          boolFlag(s, 'ch3_plate_full')
            ? 'Give her all six characters of the getaway plate, the fleet frame, and the inspection sticker.'
            : 'Give her the four characters of the plate.',
        visible: (s) => boolFlag(s, 'ch3_plate_partial'),
        effect: (s) => {
          const fullPlate = boolFlag(s, 'ch3_plate_full');
          s.flags['ch3_hal_trust'] = true;
          s.flags['ch3_hal_plate'] = true;
          s.flags['ch3_plate_given'] = true;
          s.relationships.detectiveHalloway = fairAdd(
            s.relationships.detectiveHalloway,
            fullPlate ? 12 : 8,
          );
          recordHiddenMemory(s, {
            id: 'ch3_hal_trust',
            subject: 'halloway',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: ['precinct'],
            summary: fullPlate
              ? 'gave Detective Halloway all six characters and the fleet frame of the getaway sedan’s plate'
              : 'gave Detective Halloway the four characters of the getaway sedan’s plate',
            sceneId: 'ch3_halloway_street',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho: fullPlate
              ? 'A complete six-character plate and South Side fleet tag sit underlined twice inside Halloway’s personal Precinct Four notebook.'
              : 'Four partial plate characters sit inside Halloway’s personal Precinct Four notebook—nowhere near Precinct One’s official copy.',
          });
          s.narrativeFeed.push(
            fullPlate
              ? 'Halloway freezes mid-sip when you rattle off all six characters plus the fleet dealer frame without blinking. "All six—through exhaust glare at fifty yards?" She underlines it hard enough to dent the next page. "That’s more than an entire Precinct One canvas gave me. Stay off their radar."'
              : 'She takes the four characters and the color and the corner it turned. She doesn\'t thank you. She writes. "That\'s more than three patrolmen gave me," she says. "Don\'t go looking for it."',
            'She drops the cup in the bin. She walks away toward the cordon with her hands in her pockets, and a patrolman moves out of her way the way you move for weather.',
          );
        },
        nextSceneId: 'ch3_money_evening',
      },
      {
        id: 'ch3_hal_quiet',
        label: "'I told the sergeant what I know.'",
        effect: (s) => {
          s.narrativeFeed.push(
            '"Fair," she says. She hands you a card, a plain one, with a number written on the back in pencil. "In case you remember something."',
            'She drops the cup in the bin. She walks away toward the cordon with her hands in her pockets, and a patrolman moves out of her way the way you move for weather.',
          );
        },
        nextSceneId: 'ch3_money_evening',
      },
      {
        id: 'ch3_hal_ask',
        label: "Ask her why she's telling you this.",
        effect: (s) => {
          s.flags['ch3_hal_trust'] = true;
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 4);
          recordHiddenMemory(s, {
            id: 'ch3_hal_trust',
            subject: 'halloway',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'neutral',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'asked Detective Halloway why Major Crimes sought you out on Fourth Street',
            sceneId: 'ch3_halloway_street',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"Because I\'d rather you hear it from me," she says. She finishes the coffee. "The first person who tells you what happened is usually the one who wants you to believe it."',
            'She drops the cup in the bin. She walks away toward the cordon with her hands in her pockets, and a patrolman moves out of her way the way you move for weather.',
          );
        },
        nextSceneId: 'ch3_money_evening',
      },
      ...buildCh3HallowayRoleplayChoices(),
    ],
  },

  // ── 30 · ch3_money_evening ─────────────────────────────────────────────────
  ch3_money_evening: {
    id: 'ch3_money_evening',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '5:40 p.m., the kitchen table',
    onEnter: (s) => {
      if (strFlag(s, 'ch3_stash') === 'alley') {
        const recoverable =
          numFlag(s, 'ch3_heat') <= 2 && numFlag(s, 'ch3_serrano_attention') <= 2;
        s.flags['ch3_alley_recovered'] = recoverable;
      }
    },
    paragraphs: (s) => {
      const need = strFlag(s, 'prologue_need', 'home');
      const stash = strFlag(s, 'ch3_stash', 'none');
      const take = numFlag(s, 'ch3_take');

      const lines = [
        "The envelope is on the table. You count it twice, the way you do when you don't want to.",
        "It's the number on the check, exactly. Hana's count was clean. It looks small on the table, and smaller now that you know what it cost to be standing at window two.",
      ];

      if (need === 'treatment') {
        lines.push(getTreatmentMonthlyLine(s));
      } else if (need === 'job') {
        lines.push(
          "One more mark and you're out. The envelope buys six weeks of looking. It's six weeks of not being able to afford to look.",
        );
      } else if (need === 'debt') {
        lines.push(
          "Eleven thousand four hundred, and a person on the other end who won't pick up. The envelope is a payment and a half.",
        );
      } else {
        lines.push(
          'The rent increase is a rectangle in your head. The envelope covers the first month and a sliver of the second. It does not cover the deposit, and the deposit is the thing that has to come first.',
        );
      }

      if (boolFlag(s, 'ch3_cage_take')) {
        lines.push(
          "Under the envelope, in a separate fold, there's the other money. You don't touch it. You look at it the way you'd look at a dog you've been told is friendly.",
        );
      }

      if (strFlag(s, 'ch3_promise') === 'yes') {
        lines.push('And Saturday, Okafor.');
      }

      if (stash === 'carry' && take >= 3) {
        lines.push(
          "On the chair beside the table, with its zip closed, the bag. You haven't opened it since the street.",
        );
      } else if (stash === 'hatch' || stash === 'alley') {
        lines.push(
          "The other money isn't in this room. You think about that more than you'd like.",
        );
      }

      lines.push('You could spend the whole evening here.');
      return lines;
    },
    choices: [
      {
        id: 'ch3_money_need',
        label: "Need first. Everything to the thing that's going to break.",
        effect: (s) => {
          s.flags['ch3_money_plan'] = 'need';
          s.narrativeFeed.push(
            'You put the envelope in the drawer, the one with the paperwork. It feels like locking a door on someone.',
          );
        },
        nextSceneId: 'ch3_sal_pay',
      },
      {
        id: 'ch3_money_hollis',
        label: 'Hollis first. A deposit for the motel, forty-one people.',
        effect: (s) => {
          s.flags['ch3_money_plan'] = 'hollis';
          recordHiddenMemory(s, {
            id: 'ch3_hollis_gift',
            subject: 'okafor',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'organization',
            rumorChannels: ['street'],
            summary: 'set aside your cashed LDI envelope first for the displaced tenants of 412 Hollis',
            sceneId: 'ch3_money_evening',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You count out the half you can stand to lose. It's still a number you can't look at.",
          );
        },
        nextSceneId: 'ch3_sal_pay',
      },
      {
        id: 'ch3_money_split',
        label: 'Split it. Half and half. Neither wins.',
        effect: (s) => {
          s.flags['ch3_money_plan'] = 'split';
          s.narrativeFeed.push(
            'You fold it in two and put each half in a different pocket. Neither pocket is comfortable.',
          );
        },
        nextSceneId: 'ch3_sal_pay',
      },
      {
        id: 'ch3_money_hold',
        label: "Hold it. Don't spend a cent until you know what Friday was.",
        effect: (s) => {
          s.flags['ch3_money_plan'] = 'hold';
          if (strFlag(s, 'ch3_promise') === 'yes') {
            recordHiddenMemory(s, {
              id: 'ch3_money_hold',
              subject: 'okafor',
              category: 'neglect',
              visibility: 'secret',
              sentiment: 'uneasy',
              method: 'stealth',
              rumorChannels: [],
              summary: 'held the whole envelope back in your jacket even after promising Okafor Saturday',
              sceneId: 'ch3_money_evening',
              actNumber: CH3_ACT,
              chapterNumber: CH3_NUM,
            });
          }
          s.narrativeFeed.push(
            "You put it back in the envelope. You put the envelope in your jacket. You don't put the jacket anywhere.",
          );
        },
        nextSceneId: 'ch3_sal_pay',
      },
      {
        id: 'ch3_money_syndicate_cut',
        label: (s) =>
          `Take the $1,200 clean front cut your ${s.syndicate.operationType} already washed from the bag—and hold the rest for Hub 2.`,
        visible: (s) => strFlag(s, 'ch3_stash') === 'syndicate' && numFlag(s, 'ch3_take') >= 3,
        hint: { kind: 'path', label: 'Syndicate Cut · +$1,200 Spendable Now · Remaining Hot Cash Ready for Hub 2' },
        effect: (s) => {
          s.flags['ch3_money_plan'] = 'hold';
          s.flags['ch3_cash_hot'] = true;
          s.money += 1200;
          s.narrativeFeed.push(
            'Your South Docks lieutenant slides a clean, un-stamped envelope of $1,200 across the table before sunset—keeping the remaining Great Lakes Trust stacks hidden safely off-ledger until you wash them in Hub 2. (+$1,200)',
          );
        },
        nextSceneId: 'ch3_sal_pay',
      },
      {
        id: 'ch3_money_bag',
        label: 'Open the bag.',
        visible: (s) => strFlag(s, 'ch3_stash') === 'carry' && numFlag(s, 'ch3_take') >= 3,
        effect: (s) => {
          s.flags['ch3_money_plan'] = 'hold';
          s.flags['ch3_cash_hot'] = true;
          // Hot cash is intentionally kept separate from spendable s.money until washed in Hub 2.
          recordHiddenMemory(s, {
            id: 'ch3_spoils_opened',
            subject: 'bank',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'unzipped the bag at your kitchen table to find branch-stamped Great Lakes Trust straps',
            sceneId: 'ch3_money_evening',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Blue ink stamps reading GREAT LAKES TRUST — MIDTOWN — 11/06 sit zipped inside a bag you cannot spend at any counter in Fairfield.',
          });
          s.narrativeFeed.push(
            "Banded stacks in bank paper, the straps stamped in blue: GREAT LAKES TRUST — MIDTOWN — 11/06. More than every number in this week's emails. You put one in your hand and it's heavier than it should be. Then you understand why. You can't spend a stamp. Any shop that takes a banded stack with a branch stamp on it is a shop that's going to remember you.",
          );
        },
        nextSceneId: 'ch3_sal_pay',
      },
    ],
  },

  // ── 31 · ch3_sal_pay ───────────────────────────────────────────────────────
  ch3_sal_pay: {
    id: 'ch3_sal_pay',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '7:20 p.m., Half-Anchor Lounge',
    paragraphs: (s) => {
      const lines = [
        'Sal keeps a bar the way some men keep a secret: with a lot of furniture around it. The Half-Anchor has one window, three taps, a jukebox with a broken arm, and a back room that has never once been the topic of conversation.',
        "He's behind the bar with a rag on his shoulder when you come in. He doesn't say hello. He nods at a stool.",
        '"Third Street," he says. "Quiet job."',
        '"I was in it," you say.',
        '"I know." He doesn\'t ask how. He puts a glass down in front of you and doesn\'t fill it. "People who were in it don\'t come here the same night. They go home and wash their hands for an hour." He wipes the bar. "You came here."',
        "The jukebox hums to itself. On the television over the register, the sound is down, and a reporter is standing in front of the bank's limestone front, reading from a card.",
      ];

      if (boolFlag(s, 'ch3_annex_photo')) {
        lines.push(
          '"I took pictures," you say. Sal\'s rag stops. "Of what?" "Of a room behind the vault." He goes very still, the stillness of a man hearing a thing he\'s spent twenty years not hearing. "Don\'t show me," he says. It is not a request.',
        );
      } else if (boolFlag(s, 'ch3_annex_take')) {
        lines.push(
          '"I took something," you say. Sal doesn\'t look at your bag. He looks at the ceiling for a while.',
        );
      } else if (boolFlag(s, 'ch3_annex_look') || boolFlag(s, 'ch3_annex_leave')) {
        lines.push(
          'You tell him about the gray door and the man on the steps. He nods at each part of it as if it were a stop on a route.',
        );
      }

      lines.push(
        '"The bank on Third," Sal says. "I\'ll tell you what everyone knows and nobody says. It has a second set of books. Not the bank\'s." He lets that stand. "Whoever owns the second set doesn\'t like it when somebody counts."',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_sal_ask',
        label: 'Ask him who owns it.',
        effect: (s) => {
          s.flags['ch3_sal_knows_second_set'] = true;
          s.narrativeFeed.push(
            '"No," Sal says. Not unkindly. "That\'s a question that gets bought a lot of dinner." He pours the glass, finally. "Ask me what you can do with the answer you\'ve got."',
          );
        },
        nextSceneId: 'ch3_news_night',
      },
      {
        id: 'ch3_sal_sell',
        label: "Ask what he'd pay. Or who would.",
        visible: (s) => boolFlag(s, 'ch3_annex_photo') || boolFlag(s, 'ch3_annex_take'),
        effect: (s) => {
          addCh3Attention(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_custody_touched',
            subject: 'serrano_custody',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'bribery',
            rumorChannels: [],
            summary: 'asked Sal Morretti who would pay for what you pulled out of the bank’s back room',
            sceneId: 'ch3_sal_pay',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'Sal\'s face closes like a door. "I fence what falls off trucks," he says. "I don\'t touch what falls off that." He picks up the rag. "There are two kinds of people who\'d pay. You don\'t want to meet either."',
          );
        },
        nextSceneId: 'ch3_news_night',
      },
      {
        id: 'ch3_sal_burn',
        label: 'Ask how to make it go away.',
        visible: (s) => boolFlag(s, 'ch3_annex_photo') || boolFlag(s, 'ch3_annex_take'),
        effect: (s) => {
          s.flags['ch3_burn_plan'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_custody_touched',
            subject: 'serrano_custody',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'stealth',
            rumorChannels: [],
            summary: 'asked Sal how to burn away what came out of the Third Street annex',
            sceneId: 'ch3_sal_pay',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'He thinks about it for a long time. "You want a stove, not a drain," he says. "Don\'t put it in the river. Don\'t put it in the trash. Fire\'s the only thing nobody wants to argue with." It\'s the kindest advice he\'ll give, and he gives it as if it cost him.',
          );
        },
        nextSceneId: 'ch3_news_night',
      },
      {
        id: 'ch3_sal_wash',
        label: 'Ask him how a stamped strap becomes money.',
        visible: (s) => boolFlag(s, 'ch3_cash_hot'),
        effect: (s) => {
          s.flags['ch3_cash_wash'] = true;
          addCh3Attention(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_cash_wash',
            subject: 'sal',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'bribery',
            rumorChannels: [],
            summary: 'sounded out Sal Morretti on laundering branch-stamped Great Lakes Trust stacks',
            sceneId: 'ch3_sal_pay',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'Sal puts both hands flat on the bar. "A third," he says. "And a name. Mine, not yours. And I don\'t ask where." He picks the rag up again. "You\'ll want to wait a week, and you\'ll want to be somebody else when you do."',
          );
        },
        nextSceneId: 'ch3_news_night',
      },
      {
        id: 'ch3_sal_drink',
        label: "Don't ask anything. Drink.",
        effect: (s) => {
          s.flags['ch3_sal_favor'] = true;
          s.narrativeFeed.push("He fills the glass. It's the good bottle. He doesn't say why.");
        },
        nextSceneId: 'ch3_news_night',
      },
      ...buildCh3SalRoleplayChoices(),
    ],
  },

  // ── 32 · ch3_news_night ────────────────────────────────────────────────────
  ch3_news_night: {
    id: 'ch3_news_night',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '7:45 p.m.',
    onEnter: (s) => {
      s.flags['ch3_news_seen'] = true;
      if (strFlag(s, 'ch3_fight_lane') === 'kill') {
        s.flags['ch3_hero_identity_known'] = true;
      }
    },
    paragraphs: (s) => {
      const lane = strFlag(s, 'ch3_fight_lane', 'none');
      const inesCritical = strFlag(s, 'ch3_ines_state') === 'critical';
      const case41 = strFlag(s, 'ch3_case41', 'p1');
      const gusDead = strFlag(s, 'ch3_gus_state') === 'dead';
      const stash = strFlag(s, 'ch3_stash', 'none');
      const take = numFlag(s, 'ch3_take');

      const lines = [
        'Sal turns the sound up with the rag.',
        'The screen is WFFC Channel 6, and the anchor has a bank behind her and a map on her left.',
      ];

      if (lane === 'kill') {
        lines.push(
          'The caption bar says MIDTOWN BANK: FOUR DEAD.',
          `"…where earlier today a crew of four, three entering and one driving, carried out what police are describing as a highly organized robbery. Four people were found dead in a rear room of the bank, among them the local hero known as Fairweather, whom police have identified as Corinne Stewart, thirty-one, a messenger with Union Station Messenger Company. ${gusDead ? 'A fifth body, a man in his sixties, was found in the alley beside a wrecked vehicle.' : 'The driver is believed to be at large.'}${stash !== 'none' && take >= 3 ? ' The bank has not said whether the day\'s cash is fully accounted for.' : ''} Police say the dead appear to have killed one another."`,
        );
      } else if (lane === 'help' || lane === 'spare') {
        lines.push(
          'The caption bar says MIDTOWN BANK ROBBERY: TWO IN CUSTODY.',
          `"…where earlier today a crew of four carried out what police are describing as a highly organized robbery. Police have two suspects in custody, one of them in ${inesCritical ? 'critical' : 'stable'} condition. Two others are at large. The local hero known as Fairweather was found in a rear room with a broken nose and is in stable condition. A cart of cash was recovered in a corridor. ${case41 === 'player' ? 'Police say the bank is still reconciling its records.' : 'Police say nothing was taken from the bank\'s vault.'}"`,
        );
      } else {
        lines.push(
          'The caption bar says MIDTOWN BANK ROBBERY: LOCAL HERO HURT.',
          '"…at Great Lakes Trust & Bancorp on Third Street, where earlier today a crew of four, three entering and one driving, carried out what police are describing as a highly organized robbery. A cart of cash from the day\'s armored delivery was taken, along with, police say, the contents of one safe-deposit box. Among the injured: the local hero known as Fairweather, who was found in a rear room of the bank with a broken collarbone and a concussion. She is in stable condition."',
        );
      }

      lines.push(
        'A Precinct One spokesperson comes on, a man in a crisp shirt with a flag pin and the face of someone being paid to be reassuring. "We believe this operation is connected to the Akagawa organization," he says, "which has been under scrutiny by this department for some time. We have moved quickly, and we will continue to move quickly."',
        'Behind you, Sal says to the bottle, quietly: "Quickly."',
        'The next shot is a lawyer on the bank\'s steps, in a good coat, with an umbrella he doesn\'t need. "Great Lakes Trust is cooperating fully," he says. "The bank\'s board is relieved that no customer was harmed. Customer deposits are insured and unaffected." He does not say who the board is. He does not say what was in the box.',
        lane === 'kill'
          ? 'A ticker runs under the anchor. FAIRFIELD UHA: STATEMENT OF CONDOLENCE. NO DEPLOYMENT TO MIDTOWN.'
          : 'A ticker runs under the anchor. FAIRFIELD UHA ENGAGED, MULTIPLE SITES. NO DEPLOYMENT TO MIDTOWN.',
      );

      if (boolFlag(s, 'ch3_hal_tell') || boolFlag(s, 'ch3_hal_plate')) {
        lines.push("You don't see Halloway anywhere in the shot. You look anyway.");
      }

      lines.push(
        "On the shelf behind the bar, a radio is tuned to 98.5 AM, and a man's voice says, in the fast, low, nighttime rhythm of Street Wire:",
        lane === 'kill'
          ? '"…and I want you to sit with this, folks. One woman on a bicycle, four years, never asked a city for a thing. And the shiny one with the press agent? Where was he?" A pause you could drive a bus through. "That\'s not luck. That\'s service."'
          : '"…hearing from three sources the crew was in and out in sixteen minutes, never fired a shot at a person, and that Precinct One was on scene before the alarm company called. You know what that is. Folks, that\'s not luck." The host laughs. "That\'s service."',
        'Sal turns the television off.',
        '"That\'s all of it," he says. "That\'s the whole show."',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_news_listen',
        label: 'Stay and hear the rest of the radio.',
        effect: (s) => {
          s.narrativeFeed.push(
            "The radio goes on for another four minutes about taxes. It's a very strange relief.",
          );
        },
        nextSceneId: 'ch3_saturday_hollis',
      },
      {
        id: 'ch3_news_leave',
        label: "Go home. You've heard enough.",
        effect: (s) => {
          s.narrativeFeed.push(
            "You put money on the bar for a drink you didn't finish. Sal doesn't take it, and doesn't leave it.",
          );
        },
        nextSceneId: 'ch3_saturday_hollis',
      },
    ],
  },

  // ── 33 · ch3_saturday_hollis ───────────────────────────────────────────────
  ch3_saturday_hollis: {
    id: 'ch3_saturday_hollis',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: 'Saturday, 7:10 a.m., Route 9',
    paragraphs: (s) => {
      const hollisAction = strFlag(s, 'ch2_hollis_action', 'organize');
      const promise = strFlag(s, 'ch3_promise', 'none');

      const lines = [
        'The motel\'s neon VACANCY has been on for three days, and for the first time the sign is telling the truth about nobody.',
        hollisAction === 'pay'
          ? "Room 9 has a dozen people in it and a hot plate. Mrs. Ocampo has made the best rice you've had all week, and says so by not saying anything about it."
          : "The clinic's back room has the cots in a neat row and a coffee urn, and the smell of a place that has been decided to be a home.",
        'Okafor is at the door with a cup of something. He has not slept. He sees your face before he sees the envelope, and he says "How was it?" the way you\'d ask about a trip.',
        "You don't have to say. The news is on in the room behind him, with the sound off.",
      ];

      if (strFlag(s, 'ch3_fight_lane') === 'kill') {
        lines.push(
          'A photograph fills the screen: a woman in a gray windbreaker, thirty-one, smiling at somebody out of frame. Eli, from the floor, says: "That\'s the wind lady." Nobody tells him to be quiet.',
        );
      }

      if (boolFlag(s, 'ch3_cash_hot')) {
        lines.push(
          "You could put the other money in Okafor's hand and it would feel like the right thing and be the worst thing you could do. A branch stamp on a strap in a clinic back room is a search warrant.",
        );
      }

      if (promise === 'yes') {
        lines.push(
          '"Saturday," he says. "You said Saturday." He isn\'t reminding you. He\'s repeating a sentence so he doesn\'t forget he was given it.',
        );
      } else if (promise === 'ask') {
        lines.push('"A deposit," he says. "Anywhere that takes forty-one people." He lets it stand.');
      } else {
        lines.push(
          "He doesn't say anything about the money. He doesn't have to; you can see him not saying it.",
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_hollis_give',
        label: "Put an envelope in his hand. Don't make it a speech.",
        visible: (s) => strFlag(s, 'ch3_money_plan') !== 'need',
        effect: (s) => {
          s.money = Math.max(0, s.money - 300);
          recordHiddenMemory(s, {
            id: 'ch3_hollis_gift',
            subject: 'okafor',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'organization',
            rumorChannels: ['street'],
            summary: 'put your envelope into Mr. Okafor’s hand on Saturday morning without making a speech',
            sceneId: 'ch3_saturday_hollis',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Mr. Okafor folds your envelope beside the clinic sign-in sheet without counting it.',
          });
          s.narrativeFeed.push(
            'He takes it. He doesn\'t count it. "Forty-one people," he says, "and a cat," and the joke arrives eleven hours late and lands anyway.',
          );
        },
        nextSceneId: 'ch3_rent_morning',
      },
      {
        id: 'ch3_hollis_small',
        label: 'Give less than you said. Tell him the truth about why.',
        effect: (s) => {
          s.money = Math.max(0, s.money - 150);
          recordHiddenMemory(s, {
            id: 'ch3_hollis_small',
            subject: 'okafor',
            category: 'honesty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['street'],
            summary: 'gave Mr. Okafor what you could spare and told him honestly why it was less than hoped',
            sceneId: 'ch3_saturday_hollis',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"That\'s what it is," Okafor says. He folds it into his shirt pocket with the sign-in sheet. "That\'s what everyone\'s got."',
          );
        },
        nextSceneId: 'ch3_rent_morning',
      },
      {
        id: 'ch3_hollis_no',
        label: "Say you can't. Say it to his face.",
        effect: (s) => {
          if (strFlag(s, 'ch3_promise') === 'yes') {
            recordHiddenMemory(s, {
              id: 'ch3_hollis_no',
              subject: 'okafor',
              category: 'neglect',
              visibility: 'witnessed',
              sentiment: 'uneasy',
              method: 'persuasion',
              rumorChannels: ['street'],
              summary: 'told Mr. Okafor to his face on Saturday that you could not keep the promise',
              sceneId: 'ch3_saturday_hollis',
              actNumber: CH3_ACT,
              chapterNumber: CH3_NUM,
            });
          }
          s.narrativeFeed.push(
            "He nods. He's a good nodder. It takes a long time, and you stand through all of it.",
          );
        },
        nextSceneId: 'ch3_rent_morning',
      },
      {
        id: 'ch3_hollis_help',
        label: "Offer time instead. Calls, forms, the clinic's lawyer.",
        effect: (s) => {
          recordHiddenMemory(s, {
            id: 'ch3_neighbors_help',
            subject: 'okafor',
            category: 'mercy',
            visibility: 'secret',
            sentiment: 'positive',
            method: 'organization',
            rumorChannels: [],
            summary: 'offered calls, forms, and clinic legwork to Mr. Okafor when the cash was not enough',
            sceneId: 'ch3_saturday_hollis',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"I\'ll take that," Okafor says. "I can\'t take a deposit with a form."',
          );
        },
        nextSceneId: 'ch3_rent_morning',
      },
    ],
  },

  // ── 34 · ch3_rent_morning ──────────────────────────────────────────────────
  ch3_rent_morning: {
    id: 'ch3_rent_morning',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '8:05 a.m.',
    paragraphs: (s) => {
      const need = strFlag(s, 'prologue_need', 'home');
      const lines: string[] = [];

      if (need === 'treatment') {
        lines.push(
          "The portal has refreshed. Denied. The second line says appeal window: 14 days. You've been given exactly enough time to be angry.",
        );
      } else if (need === 'job') {
        lines.push(
          "The text from the manager's office says Can you come by Monday? It doesn't say why. It doesn't need to.",
        );
      } else if (need === 'debt') {
        lines.push(
          'A new number this time, not the old one. The voice is a different voice, and it says your name correctly.',
        );
      } else {
        lines.push(
          'The email from Meridian is the same email. It arrived while you slept. Subject line: Notice of Revised Lease Terms. Nothing has changed except the date it will take effect, which has moved toward you.',
        );
      }

      if (boolFlag(s, 'ch3_cash_hot') && strFlag(s, 'ch3_stash') === 'carry') {
        lines.push(
          'The bag has been in the room all night. It is the most obvious thing in it, and the room has nowhere else to put it.',
        );
      }

      lines.push(
        "The envelope, or what's left of it, is in the drawer, or in a pocket, or in someone else's shirt. The sum of everything you've done this week is a small number, and a very particular one, and it has the shape of a thing you can't spend twice.",
      );
      return lines;
    },
    choices: [
      {
        id: 'ch3_need_pay',
        label: 'Pay what you can against it. Make a dent.',
        effect: (s) => {
          s.flags['ch3_need_relief_step'] = 1;
          s.money = Math.max(0, s.money - 250);
          s.narrativeFeed.push(
            "You make the payment. It's a dent. It's the kind of dent you can see from the other side of the room. You feel, briefly, like someone who is doing something.",
          );
        },
        nextSceneId: 'ch3_gray_suit',
      },
      {
        id: 'ch3_need_neighbors',
        label: "Go to Mrs. Ocampo. Ask what she'd do.",
        effect: (s) => {
          s.flags['ch3_need_relief_step'] = 0.5;
          recordHiddenMemory(s, {
            id: 'ch3_neighbors_help',
            subject: 'ocampo',
            category: 'mercy',
            visibility: 'secret',
            sentiment: 'positive',
            method: 'organization',
            rumorChannels: [],
            summary: 'sat with Mrs. Ocampo and Eli to stretch one thin envelope across two urgent bills',
            sceneId: 'ch3_rent_morning',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"Come eat," Mrs. Ocampo says, and then, with the unerring tact of a woman who has had practice: "And bring that." She means the envelope. She means the forms. She means the part of you that hasn\'t asked. Between her and Eli and the radio, you find a way to make the same number do two things.',
          );
        },
        nextSceneId: 'ch3_gray_suit',
      },
      {
        id: 'ch3_need_quiet',
        label: 'Do nothing today. Sit in it.',
        effect: (s) => {
          s.flags['ch3_need_relief_step'] = 0;
          s.narrativeFeed.push(
            "You sit. The room goes through its small noises. It's the sort of quiet that is also an answer.",
          );
        },
        nextSceneId: 'ch3_gray_suit',
      },
    ],
  },

  // ── 35 · ch3_gray_suit ─────────────────────────────────────────────────────
  ch3_gray_suit: {
    id: 'ch3_gray_suit',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '10:20 a.m.',
    onEnter: (s) => {
      if (numFlag(s, 'ch3_serrano_attention') >= 4) {
        s.flags['ch3_card_received'] = true;
      }
    },
    paragraphs: (s) => {
      const attention = numFlag(s, 'ch3_serrano_attention');
      const lines: string[] = [];

      if (attention <= 1) {
        lines.push(
          "Nothing arrives. The street is a street. The sun does what it does on Saturdays. It's the sort of nothing you learn to distrust a little, and you do, for about an hour.",
        );
      } else if (attention <= 3) {
        lines.push(
          "The car is a gray sedan, parked on the other side of Reuben's street with its engine off. It has been there since breakfast. A man sits behind the wheel in a gray suit, and he is doing what he did at the bottom of the steps: looking at the street instead of the house.",
          "He doesn't approach. When you look straight at him he lifts two fingers off the wheel, and it isn't a wave. It's a note on a file.",
        );
      } else {
        lines.push(
          "There's a card under the door. Cream stock, no name, a time and an address printed in a plain face. Sunday. Four p.m. Nothing else. It isn't a threat. It's an invitation, which is worse.",
        );
      }

      lines.push(
        "You don't know what he knows. You know he's the sort of man who arrived at a bank before the police and left before the cameras. You know, in a very small and animal way, that you have been seen.",
      );

      if (boolFlag(s, 'ch3_gus_saw_player') || boolFlag(s, 'ch3_rafe_knows_face')) {
        lines.push(
          "Somewhere there is a man who saw your face in a gray doorway. You feel it on the back of your neck, like weather that hasn't decided.",
        );
      }

      if (boolFlag(s, 'ch3_gray_man_told')) {
        lines.push(
          "You think about Halloway's pencil, and the notebook, and the two lines she drew under gray suit. You think about who else might have read it.",
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_gray_suit_confront',
        label:
          'Don’t let the man in the gray suit leave quiet warnings on your doorstep—step into the street and confront his enforcer right now!',
        visible: (s) =>
          numFlag(s, 'ch3_serrano_attention') >= 2 ||
          strFlag(s, 'ch3_case41') === 'player' ||
          boolFlag(s, 'ch3_cash_hot') ||
          boolFlag(s, 'ch3_hijack_attempted'),
        hint: { kind: 'path', label: 'Climactic Showdown · Optional Combat vs. Gray-Suit Cleaner (+$900 & +15 RP)' },
        nextSceneId: 'ch3_sweeper_ambush',
      },
      {
        id: 'ch3_gray_suit_continue',
        label: 'Continue.',
        nextSceneId: 'ch3_checkpoint',
      },
    ],
  },

  // ── 36 · ch3_checkpoint ────────────────────────────────────────────────────
  ch3_checkpoint: {
    id: 'ch3_checkpoint',
    mode: 'checkpoint',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    isCheckpoint: true,
    heading: 'Saturday, 11:52 p.m.',
    onEnter: (s) => {
      evaluateChapterCheckpoint(s, {
        id: 'act1_ch3',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
        title: CH3_TITLE,
      });
    },
    paragraphs: (s) => {
      const lines = [
        'The room is quiet in the particular way it gets when the week is over and nothing has told it so.',
        'You go through your pockets, out of habit. The check stub. The visitor sticker from LDI, curling. A folded sheet of an old math worksheet that Eli handed you without a word. A card, if Halloway gave you one. A card, if somebody else did.',
        'On the nightstand, your phone has three things on it, and none of them need answering:',
        'REUBEN: You alive?',
        "C. SILVESTRI (HR): If you signed, thank you. If you didn't, I understand. — C.",
        'OKAFOR (via Mrs. Ocampo): Eli says to say the cat is fine.',
      ];

      if (boolFlag(s, 'ch2_teo_alive')) {
        lines.push("A fourth: TEO MARRERO: Ed says nothing's changed at the shed. Drink water.");
      }

      if (strFlag(s, 'ch3_fight_lane') === 'kill') {
        lines.push(
          "Under the others, in the place where you keep what you can't say, there's a sound: a room, stopping.",
        );
      }

      lines.push(
        "You lie down. You don't sleep.",
        'At 11:52 you think, very clearly: A week ago I had a job and a roof.',
        "You have a number. You have a name you don't say aloud. You have a morning that is going to arrive whether you want it or not, and the first thing it's going to ask is what you did on Friday.",
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_checkpoint_continue',
        label: 'Continue.',
        nextSceneId: 'ch3_end_summary',
      },
    ],
  },

  // ── 37 · ch3_end_summary ───────────────────────────────────────────────────
  ch3_end_summary: {
    id: 'ch3_end_summary',
    mode: 'ending',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: 'Act I · Chapter 3 Complete',
    isCheckpoint: true,
    heading: (s) =>
      s.alignment.trueAlignment === 'hero'
        ? 'Chapter 3 Complete: What You Did on Friday Was Stay'
        : s.alignment.trueAlignment === 'villain'
          ? 'Chapter 3 Complete: What You Did on Friday Was Take'
          : 'Chapter 3 Complete: What You Did on Friday Was Survive It',
    onEnter: (s) => {
      evaluateChapterCheckpoint(s, {
        id: 'act1_ch3',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
        title: CH3_TITLE,
      });
      s.flags['ch3_summary_reached'] = true;
    },
    paragraphs: (s) => {
      const lane = strFlag(s, 'ch3_fight_lane', 'none');
      const inBank = boolFlag(s, 'ch3_in_bank');
      const take = numFlag(s, 'ch3_take');
      const ripples = selectUnseenRipples(s, 1, 3, 3);

      const fairfieldOutcome =
        lane === 'kill'
          ? 'A local hero known as Fairweather, Corinne Stewart, died in a back room of the bank with three of the crew. Police are calling it a firefight and say the dead killed one another.'
          : lane === 'help' || lane === 'spare'
            ? `A local hero known as Fairweather tried to stop it and was hurt. Two of the crew are in custody and two are not.${lane === 'help' ? ' A bystander helped her. Nobody has a name for the bystander.' : ''}`
            : 'A local hero known as Fairweather tried to stop it and was hurt. The crew got away with a cart of cash and the contents of one safe-deposit box.';

      const fairfieldKnows = `What Fairfield knows — A crew of four robbed Great Lakes Trust & Bancorp on Third. Precinct One was on scene in three minutes and is calling it an Akagawa operation. ${fairfieldOutcome} Eighteen customers and six staff are accounted for. You were one of them, or you were outside.`;

      const allianceKnows = `What the Alliance knows — Nothing about you in particular. The Alliance was engaged at multiple sites and sent no one to Midtown.${lane === 'kill' ? ' It has issued a statement of condolence and opened a file.' : ''}`;

      const youKnowParts: string[] = [];
      if (inBank) {
        youKnowParts.push(
          "A voice named Brighella was talking in a woman's ear. Nobody said who he is. Halfway through the job, he stopped. The crew didn't know why, and neither do you.",
        );
      }
      youKnowParts.push(
        `The bank has a second door that doesn't belong to the bank.${boolFlag(s, 'ch3_news_seen') ? ' And, according to Sal, a second set of books.' : ''}`,
        'Precinct One arrived much too fast and left the alley uncovered.',
      );
      if (boolFlag(s, 'ch3_hal_trust')) {
        youKnowParts.push(
          "A major-crimes detective doesn't believe the Akagawa story, and has written down what you told her.",
        );
      }
      if (lane !== 'none' && boolFlag(s, 'ch3_at_annex')) {
        youKnowParts.push(
          'A woman in a gray windbreaker made the air in a room into a hand. A woman in a suit of gunmetal made lightning in a closet. You were there for the end of it.',
        );
      }
      if (lane === 'kill') {
        youKnowParts.push('You know what the room looked like when you left it. Nobody else does.');
      }
      youKnowParts.push(
        `The compensation was real money and it wasn't enough.${take >= 3 ? " The rest wasn't compensation, and it isn't yours to feel good about." : ''}`,
      );

      const lines = [
        fairfieldKnows,
        allianceKnows,
        `What you know — ${youKnowParts.join(' ')}`,
      ];

      if (ripples.length > 0) {
        lines.push(`Unseen Ripples — ${ripples.join(' ')}`);
      }

      lines.push(
        'Next in Act I: Chapter 4, Quiet Dossiers. Precinct 4 compares forensic notes while Fairfield’s evening news names your mask.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_to_ch4',
        label: 'Continue to Chapter 4.',
        selectable: () => false,
        disabledReason: 'Chapter 4: Quiet Dossiers is not yet playable.',
        nextSceneId: 'ch3_end_summary',
      },
      {
        id: 'ch3_freeplay',
        label: 'Return to Fairfield City — Enter Hub 2: After Midtown (5 Action Slots).',
        hint: { kind: 'path', label: '5 Action Slots · Launder Cash, Manage Network, Fight Club & Hangouts' },
        effect: (s) => {
          s.hubCycle = Math.max(2, s.hubCycle + 1);
          s.hubSlotsRemaining = 5;
          s.flags['hub_evenings_spent'] = 0;
          s.flags['hub_freeplay_active'] = false;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'ch3_to_title',
        label: 'Return to the title screen.',
        nextSceneId: 'title_screen',
      },
    ],
  },
};
