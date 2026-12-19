import type { GameState } from '../../../../types/gameState';
import type { SceneNode } from '../../../../types/scene';
import { recordHiddenMemory } from '../../../../engine/memory';
import { addSkill, getLivingFamilyMembers, recordAlignmentAction } from '../../../../engine/stats';
import { getUtilityPowerBeat } from '../../utilityPowerReactivity';
import {
  boolFlag,
  getFamilyAnchorName,
  getLdiDivision,
  isLivingAt412,
  isPlayerPowered,
  numFlag,
  strFlag,
} from '../chapter2/rescueEngine';
import {
  CH3_ACT,
  CH3_NUM,
  CH3_TITLE,
  DIVISION_BANK_READ,
  DIVISION_RELEASE_NOTE,
  ORIGIN_MASKS_ON,
  ORIGIN_RECON,
  ORIGIN_THE_REACH,
  addCh3Attention,
  addCh3Harm,
  addCh3Heat,
  buildCh3LdiDeskRoleplayChoices,
  getCh3MaskLabel,
  getTreatmentTargetSubject,
  resetChapter3Flags,
} from './midtownEngine';

export const CHAPTER3_OPENING_AND_BANK_SCENES: Record<string, SceneNode> = {
  // ── 1 · ch3_start ──────────────────────────────────────────────────────────
  ch3_start: {
    id: 'ch3_start',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    isCheckpoint: true,
    heading: 'Thursday, 6:58 a.m.',
    onEnter: (s) => {
      resetChapter3Flags(s);
    },
    paragraphs: (s) => {
      const hollisAction = strFlag(s, 'ch2_hollis_action', 'organize');
      const sleeping = strFlag(s, 'ch2_sleeping_at', 'motel');

      const lines = [
        'The orange paper said seven o\'clock. The Department of Buildings is a minute early.',
        "The white pickup is double-parked in front of 412 again, and Walter Dunne is standing on the curb with a coil of chain over one shoulder and a padlock the size of a fist. He doesn't look at the people. He looks at his watch, the way a man looks at a pot he has no intention of stirring.",
        isLivingAt412(s)
          ? "You are standing on the sidewalk in yesterday's clothes with one bag. Everything else you own is behind that door."
          : "You didn't live here. You came anyway. It turns out that's a thing you do now.",
        "Mrs. Ocampo has the laundromat shutter half up, as if she's open for business. Nobody is doing laundry. Eli sits on the step with his backpack, in his school coat, on a morning there is no school for him to go to, and watches the chain.",
        'Mr. Okafor stands in the stairwell door with his arms folded. He is going to be the last one out. Everybody knows it, including Dunne.',
      ];

      if (hollisAction === 'shore') {
        lines.push(
          "The north footing held through the night. You know because Okafor told you, at the door, in six words. The crack on the stair hasn't moved. It's going to be locked in the dark anyway, holding up a building nobody can sleep in.",
        );
      } else if (hollisAction === 'pay') {
        lines.push(
          'The motel on Route 9 has eleven rooms and thirteen of the building in them. Mrs. Ocampo has the key to Room 9 in her apron pocket and has not mentioned it once. The number on the card statement is a thing you are not looking at.',
        );
      } else if (hollisAction === 'self') {
        lines.push(
          "You weren't here Tuesday night. Nobody has said so. Eli looked at you when you came up the block, and then he looked at the chain, and that was the whole conversation.",
        );
      } else {
        lines.push(
          "The clinic's lawyer has filed something. She says it will matter in a month. Nobody on this sidewalk has a month. The sign-in sheet with nineteen names is folded in Okafor's shirt pocket, over his heart, where he keeps things that count.",
        );
      }

      if (sleeping === 'family') {
        lines.push(
          'You woke up on a couch with a blanket someone tucked in, and the smell of toast, and you lay there for a full minute before you remembered anything.',
        );
      } else if (sleeping === 'reuben') {
        lines.push(
          "You woke up on Reuben's couch to the sound of Reuben very quietly not being awake.",
        );
      } else if (sleeping === 'ro') {
        lines.push(
          "You woke up with a hand still on yours and a text on your phone that you'll read later.",
        );
      } else {
        lines.push('You woke up in a room that sounded like a truck stop. It was.');
      }

      lines.push(
        'At 6:59, Dunne takes the chain off his shoulder.',
        'At 7:00 exactly, the lock closes. It makes a very small sound. Then he staples a red tag to the door, over the orange one, and you understand that red is what comes after orange.',
        '"Anybody got a list," he says to nobody. "Of what they\'re missing."',
        'Eli puts his hand up. He has a list.',
        'Your phone buzzes against your leg.',
        "C. SILVESTRI (HR): Following up on Wednesday's call. The settlement packet and your personal items are ready: Level 14, 10:00–11:00, with an escort. Badge won't work. Please bring ID. This is not a trap. — C.",
        'You read it twice. This is not a trap is a sentence she must have had to decide to write.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_hollis_stay',
        label: "Stay until Okafor's door is shut. Write down Eli's list.",
        effect: (s) => {
          s.flags['ch3_hollis_stayed_flag'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_hollis_stayed',
            subject: 'okafor',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'organization',
            rumorChannels: ['street'],
            summary: 'stayed on Hollis Street until the chain closed and wrote down Eli’s list',
            sceneId: 'ch3_start',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Mr. Okafor watches the padlock close on 412 Hollis knowing you did not leave before the chain clicked.',
          });
          s.narrativeFeed.push(
            "The list is in pencil, on the back of a math worksheet. Cat carrier. Grandpa's radio. The blue folder with Mom's papers. He has numbered them. At the bottom, in smaller letters: Math homework (doesn't count). You write it down anyway. When you look up, Dunne has turned his back, which is the only permission he's allowed to give.",
          );
        },
        nextSceneId: 'ch3_ldi_desk',
      },
      {
        id: 'ch3_hollis_go',
        label: "Eli's list is Okafor's to carry. Take the Green Line.",
        effect: (s) => {
          s.narrativeFeed.push(
            "Okafor catches your eye over the heads of the others and moves his chin an inch toward the street. Go. It is the kindest instruction you've been given all week, and you take it like a debt.",
          );
        },
        nextSceneId: 'ch3_ldi_desk',
      },
    ],
  },

  // ── 2 · ch3_ldi_desk ───────────────────────────────────────────────────────
  ch3_ldi_desk: {
    id: 'ch3_ldi_desk',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '10:02 a.m., Level 14, LDI',
    paragraphs: (s) => {
      const vincentAlive = s.flags['ch2_vincent_alive'] !== false;
      const penroseAlive = s.flags['ch2_penrose_alive'] !== false;
      const div = getLdiDivision(s);

      const lines = [
        "The turnstile doesn't recognize you. It does it politely, with a short red blink, as if the thing has been told to be kind.",
        'Catherine Silvestri is waiting beside the security desk with a visitor sticker in one hand and a flat cardboard box in the other. She hands you both. She does it quickly, as if the exchange might be seen.',
        '"I\'ll walk you up," she says. "I\'m not allowed to leave you alone. I\'m also not going to watch you pack." She considers this. "I\'ll look at the ceiling."',
        "Level 14 is the Calloway program floor. Or it was. The glass partitions are still up, and the whiteboard still has Monday's walkthrough written on it in a hand you know. Nobody is sitting at most of the desks. A few people are, with the stiff, careful backs of the ones who weren't on the leave list, typing without sound.",
        'Your desk is where you left it. The monitor is dark. Someone has been through the drawers, neatly, and put everything back almost right.',
        vincentAlive
          ? "Vincent Monroe is two desks down, in a clean shirt, with a clipboard he isn't using. He raises two fingers at you without turning around, the way you wave to a person across a hospital room. His kid's band concert is tonight. He told you in the elevator last week. He tells you again now with his eyebrows."
          : "Vincent's chair is empty. Someone has put an orange cone on it. Nobody will say who.",
        penroseAlive
          ? "Penrose's door is closed. She sees you through the glass and stands up, and for a moment you think she'll come out. She lifts one hand instead, and it's a small hand to carry that much. She points at the plant on your windowsill. Take it."
          : "Penrose's door is closed, and the nameplate has not been removed. Somebody has stuck a yellow note beside it. You don't read the note.",
        "You pack the box. It takes four minutes. A stapler, a mug, a phone charger that isn't yours, a bad pen you've been carrying since the interview, a plant, a framed photo with a crack down one corner that you do not remember causing.",
        "Then Catherine puts a manila folder on top of the plant, the way you'd put a lid on something.",
        "Inside is a letter on LDI letterhead, a two-page release, and a cashier's check. The check has a bank's name in the corner. GREAT LAKES TRUST & BANCORP, MIDTOWN MAIN. It's dated tomorrow.",
        '"I asked about that," Catherine says, to the ceiling. "Payroll runs Fridays. That\'s what I was told."',
        'The letter says in recognition of the personal inconvenience experienced by program personnel. The number in the box on the check is a real number. Somebody chose it carefully, so that it would look like a lot in a letter and like very little in a month.',
        "The release is the other half. A second installment, equal to the first, upon execution of the enclosed Acknowledgment. Two pages. The signature line on the second page has Harlan Pierce's name already typed beneath it.",
        DIVISION_RELEASE_NOTE[div],
        "Catherine is looking at the ceiling. She's doing it very well.",
      ];

      return lines;
    },
    choices: [
      {
        id: 'ch3_release_sign',
        label: 'Sign it. Take the second installment.',
        effect: (s) => {
          s.flags['ch3_release'] = 'signed';
          recordHiddenMemory(s, {
            id: 'ch3_ldi_release',
            subject: 'ldi',
            category: 'coverup',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'organization',
            rumorChannels: [],
            summary: 'signed LDI’s two-page Acknowledgment release for the second settlement installment',
            sceneId: 'ch3_ldi_desk',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Your signed release sits inside LDI’s compliance vault—dated before the concrete on Lakeview even finished settling.',
          });
          s.narrativeFeed.push(
            'The pen is a good pen. Catherine doesn\'t turn her head. When you slide the pages back across the desk she takes them with two fingers, as if they were warm. "Thank you," she says. She means something else by it.',
          );
        },
        nextSceneId: 'ch3_mattias_lift',
      },
      {
        id: 'ch3_release_hold',
        label: 'Take the packet unsigned. Decide later.',
        effect: (s) => {
          s.flags['ch3_release'] = 'held';
          s.narrativeFeed.push(
            'You close the folder on the plant. "Take your time," Catherine says, and then, quieter: "Not too much."',
          );
        },
        nextSceneId: 'ch3_mattias_lift',
      },
      {
        id: 'ch3_release_refuse',
        label: 'Give the release back. Keep the check.',
        effect: (s) => {
          s.flags['ch3_release'] = 'refused';
          recordHiddenMemory(s, {
            id: 'ch3_ldi_release',
            subject: 'ldi',
            category: 'vow',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'organization',
            rumorChannels: [],
            summary: 'handed Harlan Pierce’s Acknowledgment release back unsigned and kept only the first check',
            sceneId: 'ch3_ldi_desk',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Catherine Silvestri files your unsigned release in a separate drawer and marks only one line: read.',
          });
          s.narrativeFeed.push(
            'You hold the release out. She looks at it. She takes it. "I\'ll tell them you read it," she says. It\'s the most she can do, and she does it in a voice so level it nearly breaks.',
          );
        },
        nextSceneId: 'ch3_mattias_lift',
      },
      ...buildCh3LdiDeskRoleplayChoices(),
    ],
  },

  // ── 3 · ch3_mattias_lift ───────────────────────────────────────────────────
  // Strict Mattias Rules: butterfly bandage stays, no new tell, no Metanite echo.
  ch3_mattias_lift: {
    id: 'ch3_mattias_lift',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '10:21 a.m., the elevator',
    paragraphs: (s) => {
      const tone = strFlag(s, 'ch2_mattias_tone', 'defer');
      const britneyAlive = s.flags['ch2_britney_alive'] !== false;
      const penroseAlive = s.flags['ch2_penrose_alive'] !== false;

      const lines = [
        'The doors close on you and then open again, because someone is holding the call button.',
        "Mattias Cole steps in with a box of his own under one arm. The butterfly bandage over his eyebrow has gone gray at the edges. He's wearing last Friday's blazer and the face of a man who has run out of things to say, which is a face you've never seen on him until Monday.",
        'The elevator drops one floor before either of you moves.',
      ];

      if (tone === 'mock') {
        lines.push(
          '"Look who\'s still standing," he says. It\'s close to the old joke. It doesn\'t come out as one.',
        );
      } else if (tone === 'ask') {
        lines.push(
          '"I told you not to tell me what I need," he says. A pause. "I needed it. I haven\'t said it to anyone else, so don\'t take it anywhere."',
        );
      } else {
        lines.push(
          '"You listened to me," he says. It doesn\'t sound like a compliment. It sounds like a list. "Don\'t let it go to your head."',
        );
      }

      if (britneyAlive) {
        lines.push(
          '"Moreau\'s out of the ICU," he says, to the numbers over the door. "First thing she asked was whether the binder made it." He doesn\'t look at your box.',
        );
      } else {
        lines.push('He looks at the floor numbers, and nothing else. Eleven. Ten.');
      }

      lines.push(
        'The box under his arm has a mug in it, a lanyard, a stack of unmatched business cards. He has a manila folder on top of it. It\'s the same folder you have.',
        '"They gave me a number," he says. "I did the math in here. It\'s cute."',
        "You say nothing. It's the only honest option.",
        'Eight. Seven.',
        penroseAlive
          ? '"You know what the worst part is," he says. "I\'m relieved." He says it as if it were a diagnosis. "Don\'t tell Penrose. She\'d think it was a symptom."'
          : '"You know what the worst part is," he says. "I\'m relieved." He says it as if it were a diagnosis.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_lift_ask',
        label: 'Ask him if he\'s sleeping. Mean it.',
        effect: (s) => {
          s.flags['ch3_mattias_tone'] = 'respect';
          s.narrativeFeed.push(
            '"No," Mattias says. "Not much. You?" He\'s surprised to have asked. The doors open on the lobby. Neither of you has answered anything.',
          );
        },
        nextSceneId: 'ch3_need_pressure',
      },
      {
        id: 'ch3_lift_quiet',
        label: 'Watch the numbers with him. Say nothing.',
        effect: (s) => {
          s.narrativeFeed.push(
            'The doors open on the lobby. He goes out first and holds the door, in a way that is not quite a courtesy.',
          );
        },
        nextSceneId: 'ch3_need_pressure',
      },
    ],
  },

  // ── 4 · ch3_need_pressure ──────────────────────────────────────────────────
  ch3_need_pressure: {
    id: 'ch3_need_pressure',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '1:10 p.m.',
    paragraphs: (s) => {
      const need = strFlag(s, 'prologue_need', 'home');
      const lines = [
        "The check is in your inside pocket, where you can feel its corner against your ribs. It can't be cashed until tomorrow. You keep checking that it's there anyway.",
      ];

      if (need === 'treatment') {
        lines.push(
          'The pharmacy is a corner chain with a long counter and a line of people holding their papers like tickets. The tech at the window types, frowns, types again.',
          '"It\'s coming back declined," she says, quietly, as if it might be rude to say it louder. "It\'s the prior authorization. The denial\'s still active. They\'d need to overturn it, and that\'s a letter." She slides the bag, empty, back across the counter.',
          `The check will buy one month of the old thing. ${getTreatmentTargetSubject(s)} would need three.`,
        );
      } else if (need === 'job') {
        lines.push(
          "The letter is in the mail slot at the motel, or at Reuben's, or at the door of the building you can't open. It doesn't matter. You know what's in it. You've known since October. One more mark and you're out.",
          'Catherine said not a termination on Wednesday, in two registers. The check buys the right to keep looking. It does not buy a job.',
        );
      } else if (need === 'debt') {
        lines.push(
          "The call comes in at 1:10 on the dot. It's a number you've learned. You let it ring, and it leaves a message, and the message is polite in the way a locked door is polite.",
          "Eleven thousand four hundred, and the interest doesn't take Thursdays off. The check would cover a payment and a half. The person you co-signed for is a name in your contacts that does not ring.",
        );
      } else {
        lines.push(
          "The leasing office is a glass box in a strip mall on Route 9, with a plant in it that is fake in a way you can see from the door. The agent is a young man in a blue vest. He looks at your paperwork the way a doctor looks at something he doesn't want to name.",
          '"First month, last month, and a deposit that\'s a second rent," he says. "Plus a credit check. Plus," and he turns the screen so you can read it, "the fee for the check." He is, in his way, not unkind. "I\'m sorry about 412. They\'re sending people all over the county."',
          'You do the arithmetic without a pen. The check covers the first month and some of the fee. It is a good number. It is not the number.',
        );
      }

      lines.push(
        "In your pocket the phone buzzes again. It is not a bank. It's Reuben: You eat?",
        "You haven't.",
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_need_continue',
        label: 'Continue.',
        nextSceneId: 'ch3_family_ask',
      },
    ],
  },

  // ── 5 · ch3_family_ask ─────────────────────────────────────────────────────
  ch3_family_ask: {
    id: 'ch3_family_ask',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '7:40 p.m.',
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const familyName = getFamilyAnchorName(s);
      const lines = ['The first call is the hard one, so you do it first.'];

      if (living.length > 0) {
        lines.push(
          `${familyName} picks up on the second ring, in the middle of something, with a TV going in the background. There's a long moment when neither of you says the number.${s.family.rosemary.alive ? ' Behind them, in the other room, you can hear Rosemary pretending not to listen.' : ''}`,
          `"How much?" ${familyName} says. It's not a rude question. It's the most loving one available.`,
          "You tell them. It's smaller than the gap and larger than they have.",
          `"Come by," ${familyName} says. "We'll see."`,
          boolFlag(s, 'ch2_brian_recognized') && s.family.brian.alive
            ? "You get there at eight. There's an envelope on the table, thin, held down by the salt. Brian doesn't say a word about Monday. He slides the envelope an inch toward you, as if it were a thing he'd been told to guard."
            : "You get there at eight. There's an envelope on the table, thin, held down by the salt.",
        );
      } else {
        lines.push(
          "There's no one to call who would pick up in the right way. The list of the ones who could is a short list.",
          'Reuben, then. He opens the door in an apron, which is a sentence in itself, and says "I made too much" in a voice that tells you he made exactly as much as you\'d need.',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_ask_family',
        label: "Take the envelope. Tell them what it's for. All of it.",
        visible: (s) => getLivingFamilyMembers(s).length > 0,
        effect: (s) => {
          s.flags['ch3_family_choice'] = 'full';
          s.flags['ch3_cash'] = numFlag(s, 'ch3_cash') + 350;
          s.money += 350;
          recordHiddenMemory(s, {
            id: 'ch3_family_ask',
            subject: 'family',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'told your family the whole truth about the leave, the building, and the shortfall',
            sceneId: 'ch3_family_ask',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'At your family’s kitchen table, nobody brings up the salt shaker or the thin envelope—only whether you ate.',
          });
          s.narrativeFeed.push(
            `You tell them. Not the mask. The money, the leave, the building, the number. ${getFamilyAnchorName(s)} listens to every part of it without writing anything down, and when you're finished says only "Okay." It is the longest okay you've ever heard.`,
          );
        },
        nextSceneId: 'ch3_okafor_night',
      },
      {
        id: 'ch3_ask_family_half',
        label: "Take the envelope. Tell them it's a deposit.",
        visible: (s) => getLivingFamilyMembers(s).length > 0,
        effect: (s) => {
          s.flags['ch3_family_choice'] = 'half';
          s.flags['ch3_cash'] = numFlag(s, 'ch3_cash') + 250;
          s.money += 250;
          recordHiddenMemory(s, {
            id: 'ch3_family_ask',
            subject: 'family',
            category: 'family_bond',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'accepted your family’s envelope while calling it only a deposit',
            sceneId: 'ch3_family_ask',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'They slid an extra bill on top of the first without saying they knew a deposit didn’t account for the look on your face.',
          });
          s.narrativeFeed.push(
            `"A deposit," ${getFamilyAnchorName(s)} says. They look at you a second too long. They put a second bill on top of the first.`,
          );
        },
        nextSceneId: 'ch3_okafor_night',
      },
      {
        id: 'ch3_ask_reuben',
        label: "Ask Reuben. He'll say yes, and he'll mean it, and that's the problem.",
        effect: (s) => {
          s.flags['ch3_family_choice'] = 'reuben';
          s.flags['ch3_cash'] = numFlag(s, 'ch3_cash') + 300;
          s.money += 300;
          s.narrativeFeed.push(
            '"I\'ll float you," Reuben says, and means it, and then adds "Don\'t thank me. I\'m a coward about it," which is the nicest thing anyone has said all day.',
          );
        },
        nextSceneId: 'ch3_okafor_night',
      },
      {
        id: 'ch3_ask_none',
        label: "Don't ask anyone. Eat Reuben's food and say thank you.",
        effect: (s) => {
          s.flags['ch3_family_choice'] = 'none';
          if (getLivingFamilyMembers(s).length > 0) {
            recordHiddenMemory(s, {
              id: 'ch3_family_ask',
              subject: 'family',
              category: 'family_neglect',
              visibility: 'witnessed',
              sentiment: 'uneasy',
              method: 'stealth',
              rumorChannels: [],
              summary: 'walked away without taking your family’s envelope or letting them carry part of the shortfall',
              sceneId: 'ch3_family_ask',
              actNumber: CH3_ACT,
              chapterNumber: CH3_NUM,
              rippleEcho:
                'The thin envelope stays under the salt shaker through the weekend, untouched.',
            });
          }
          s.narrativeFeed.push(
            "Reuben looks at you. He doesn't push. He puts a plate down in front of you instead. He knows the shape of a question you haven't asked.",
          );
        },
        nextSceneId: 'ch3_okafor_night',
      },
    ],
  },

  // ── 6 · ch3_okafor_night ───────────────────────────────────────────────────
  ch3_okafor_night: {
    id: 'ch3_okafor_night',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '10:15 p.m.',
    paragraphs: (s) => {
      const hollisAction = strFlag(s, 'ch2_hollis_action', 'organize');
      const teoAlive = boolFlag(s, 'ch2_teo_alive');
      const peteAlive = boolFlag(s, 'ch2_pete_alive');

      const lines = [
        hollisAction === 'pay'
          ? "Wherever the tenants of 412 have been put tonight, it smells like other people's laundry. The motel on Route 9, with its eleven rooms."
          : "Wherever the tenants of 412 have been put tonight, it smells like other people's laundry. The clinic's back room, with cots it borrowed from a church.",
        "A text arrives while you're still in the doorway.",
      ];

      if (teoAlive) {
        lines.push(
          "TEO MARRERO: Got your number from Okafor. Wanted you to know Yardline got an envelope too. Same shape as yours I guess. Smaller number. Hector says to say no hard feelings. I'm not sure he means it.",
        );
      } else if (peteAlive) {
        lines.push(
          'PETE NAVARRO: Yardline got an envelope too. Same shape, smaller number. Just so you know who else got one.',
        );
      } else {
        lines.push(
          'No one texts. The room has the quiet of a place where everyone has already said what they had to.',
        );
      }

      lines.push(
        "Okafor sits on the edge of a cot with his hands between his knees. He still hasn't taken off his coat. Mrs. Ocampo is at the end of the row, folding a towel she has folded three times. Eli is asleep in his school jacket, with his list on his chest.",
        '"The building people sent a letter," Okafor says. He says it to the floor. "And a phone number. And a form." He turns his hands over. "Nobody sent an envelope."',
        "He doesn't ask about yours. He doesn't have to; somebody told somebody on the stairs on Wednesday. A thing like that moves faster than a draft.",
        'Mrs. Ocampo holds the towel in both hands.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_promise_yes',
        label: "'Saturday. I'll bring something.'",
        effect: (s) => {
          s.flags['ch3_promise'] = 'yes';
          recordHiddenMemory(s, {
            id: 'ch3_okafor_promise',
            subject: 'okafor',
            category: 'vow',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['street'],
            summary: 'promised Mr. Okafor and Mrs. Ocampo you would bring money on Saturday',
            sceneId: 'ch3_okafor_night',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Mr. Okafor keeps the word "Saturday" tucked inside his coat pocket alongside the nineteen tenant signatures.',
          });
          s.narrativeFeed.push(
            "Okafor nods once. Mrs. Ocampo stops folding. Neither of them says you don't have to. It's the nicest silence of the day, and the heaviest.",
          );
        },
        nextSceneId: 'ch3_friday_morning',
      },
      {
        id: 'ch3_promise_ask',
        label: "'What do you need most? Tell me, and I'll tell you what I can do.'",
        effect: (s) => {
          s.flags['ch3_promise'] = 'ask';
          s.narrativeFeed.push(
            '"A deposit on anywhere," Okafor says. "Anywhere that takes forty-one people and a cat." It\'s a joke. It isn\'t. Mrs. Ocampo says, "Eli\'s school bus. They\'re moving the stop," and you write that down too.',
          );
        },
        nextSceneId: 'ch3_friday_morning',
      },
      {
        id: 'ch3_promise_no',
        label: "Say nothing. You haven't cashed it yet.",
        effect: (s) => {
          s.flags['ch3_promise'] = 'none';
          s.narrativeFeed.push(
            '"You haven\'t cashed it yet," Okafor says, very gently, to nobody. It\'s what you were going to say. It sounds smaller coming from him.',
          );
        },
        nextSceneId: 'ch3_friday_morning',
      },
    ],
  },

  // ── 7 · ch3_friday_morning ─────────────────────────────────────────────────
  ch3_friday_morning: {
    id: 'ch3_friday_morning',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: 'Friday, 7:42 a.m.',
    paragraphs: (s) => {
      const costume = getCh3MaskLabel(s);
      return [
        "The check is on the table where you left it, face down, like a card in a game you haven't decided to play.",
        'It says Friday. Today is Friday.',
        "You look at it for a long time. It is only paper. Then you pick it up, and it's lighter than you want it to be.",
        "You're going to a bank. That's the whole day. Great Lakes Trust & Bancorp, Midtown main, Third Street, window two or any window. You've been to banks. You've been to worse places.",
        'The bag by the door is the one you take everywhere now. It has a binder in it that you never took out, and a bottle of water, and, if you want it to, something else.',
        boolFlag(s, 'ch2_mask_brought')
          ? `${costume.charAt(0).toUpperCase() + costume.slice(1)} was in this bag on Monday. It still smells like concrete dust.`
          : `${costume.charAt(0).toUpperCase() + costume.slice(1)} is in a drawer. You could take it. You could leave it where it is.`,
        "You don't expect to need it. You didn't expect to need it on Monday either.",
      ];
    },
    choices: [
      {
        id: 'ch3_kit_costume',
        label: (s) => `Put ${getCh3MaskLabel(s)} in the bottom of the bag. In case.`,
        effect: (s) => {
          s.flags['ch3_kit'] = 'costume';
          s.narrativeFeed.push(
            'It goes in under the binder. The bag is no heavier. It feels heavier.',
          );
        },
        nextSceneId: 'ch3_third_street',
      },
      {
        id: 'ch3_kit_none',
        label: "Leave it. You're going to a bank to cash a check.",
        effect: (s) => {
          s.flags['ch3_kit'] = 'none';
          s.narrativeFeed.push("You zip the bag. It's a relief to carry less.");
        },
        nextSceneId: 'ch3_third_street',
      },
    ],
  },

  // ── 8 · ch3_third_street ───────────────────────────────────────────────────
  ch3_third_street: {
    id: 'ch3_third_street',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '10:48 a.m., Midtown',
    onEnter: (s) => {
      s.flags['ch3_annex_door_seen'] = true;
      s.flags['ch3_courier_sticker'] = true;
    },
    paragraphs: (s) => {
      const lines = [
        "Great Lakes Trust & Bancorp has a limestone front on Third and the confidence of a building that has never been hurried. Six blocks from Union Station, across from a bakery that has not sold anyone a croissant before ten in its life. Four columns, a brass door, a doorman's canopy with no doorman.",
        "You're across the street, at a bus stop, thirty minutes early for a thing with no appointment. You haven't gone in. You tell yourself you're letting the lunch line thin out. The truth is simpler: as long as the check is in your pocket, it's still worth something.",
        "The inside is visible through the long glass. Teller line with six windows. A desk for new accounts. A glass-walled office with a plant and no one in it. A uniformed guard at the door, sixty or so, thick through the middle, humming something at a volume that wouldn't reach a customer. He takes a long drink of coffee, puts it down on the greeter's counter, and straightens a cardboard sign someone has taped to the desk.",
        'You can read it from the bus stop.',
        "LEONARD'S LAST DAY IS NEXT FRIDAY. CAKE IN THE BREAK ROOM.",
        "At window two, a teller in a cardigan, late twenties, is helping an old man with a deposit slip. She's patient. She looks at him like someone who has already rehearsed being kind.",
        'Hana, says the nameplate. Becker.',
      ];

      if (s.powerOrigin) {
        lines.push(ORIGIN_RECON[s.powerOrigin]);
      }

      const reconUtility = getUtilityPowerBeat(s, 'ch3_third_street');
      if (reconUtility) {
        lines.push(reconUtility);
      }

      lines.push(
        DIVISION_BANK_READ[getLdiDivision(s)],
        "You do a loop. You count the cameras, and you stop at nine. Then you do the thing you didn't mean to do. You look at the side of the building.",
        "There's a second door. It's on the alley side, not on Third, set back in the stone behind a short flight of steps. Steel, gray, with a keypad and nothing else. No sign. No bank name. Only a sticker at knee height, half peeled: a courier's, UNION STATION MESSENGER CO. PICKUP DAILY 11:50. A man in a gray suit stands at the bottom of the steps. He is not wearing the bank's badge, and his shoes are better than a guard's. He's looking at the street instead of the door, the way you look when you've been told what to watch for, not what to guard.",
        "A door that belongs to the building and doesn't belong to the bank.",
        "You've seen enough of those to know how to leave them alone. You stand at the bus stop for another minute and do it again anyway.",
        'A tan sedan, ten years old, is idling at the corner of Third and Fourth with its engine running and nobody looking at it. A man sits at the wheel with his hat low. He is sixty, or looks it. He has the patience of someone who has waited at a lot of curbs.',
        "You have time for one more thing. You can't have everything.",
      );

      if (s.syndicate.active && s.syndicate.mode === 'watch_network') {
        lines.push(
          `Your phone buzzes once—an encrypted ping from your ${s.syndicate.operationType} spotters: "Four Precinct One cruisers parked dark two blocks off Third since 11:15. Nobody in dispatch called a staging. Watch the back alley."`,
        );
      } else if (s.syndicate.active && s.syndicate.mode === 'syndicate') {
        lines.push(
          `Across Fourth Street, two of your ${s.syndicate.operationType} lookouts lean casually against a delivery van—one taps his watch twice to signal the back alley is covered if you decide to move anything out of Great Lakes Trust.`,
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_look_guard',
        label: 'Watch the guard. Learn when he moves.',
        effect: (s) => {
          s.flags['ch3_recon'] = 'guard';
          s.narrativeFeed.push(
            "Leonard Alder has a routine. At 11:30, a cup of coffee. At 11:35, he walks the floor to the vault corridor, says something to the nearest teller that makes her smile, and checks the clock. At 11:40 he goes to the front, to open the brass door for the old woman who comes every Friday with her cart. You don't know her name. He does.",
          );
        },
        nextSceneId: 'ch3_lobby',
      },
      {
        id: 'ch3_look_van',
        label: 'Watch the street. Learn what comes and goes.',
        effect: (s) => {
          s.flags['ch3_recon'] = 'van';
          s.narrativeFeed.push(
            "The armored van pulls up at 11:31, a day's cash-in-transit, and goes into the alley at 11:36. From 11:40, for ten minutes, the vault's day gate is open while they swap bags, and the corridor behind the tellers has two uniformed carriers in it who haven't been told about anything. At 11:50 the gate closes. You write the number on your arm with a pen.",
          );
        },
        nextSceneId: 'ch3_lobby',
      },
      {
        id: 'ch3_look_alarm',
        label: 'Watch the walls and the ceiling. Find the alarm.',
        effect: (s) => {
          s.flags['ch3_recon'] = 'alarm';
          s.narrativeFeed.push(
            "There's a silent button under each teller's counter. You count six. There's a panel by the break room, in a closet whose door doesn't close. A leased line runs up the wall, through a ceiling tile, toward the street. It has a green light and an amber light. The amber one is blinking about four seconds too slowly. You watch it for a full minute to be sure.",
          );
        },
        nextSceneId: 'ch3_lobby',
      },
    ],
  },

  // ── 9 · ch3_lobby ──────────────────────────────────────────────────────────
  ch3_lobby: {
    id: 'ch3_lobby',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: '11:24 a.m., Great Lakes Trust & Bancorp',
    onEnter: (s) => {
      if (!boolFlag(s, 'ch3_check_cashed')) {
        s.flags['ch3_check_cashed'] = true;
        s.flags['ch3_cash'] = numFlag(s, 'ch3_cash') + 600;
        s.money += 600;
      }
    },
    paragraphs: (s) => {
      const lines = [
        'The air inside is warm and smells of paper and carpet shampoo. Eighteen customers, which you count the way you count stairs. A woman with a stroller she keeps rocking with one foot. A man in a suit on his phone, loudly, about a closing. Two students arguing quietly about a loan. A very old woman at the end of the line with a wheeled cart.',
        'Six staff. Four tellers. A woman at the new-accounts desk. Alder at the door. And Hana Becker at window two, with her cardigan sleeves pushed up, in the middle of a sentence.',
        'She takes your check and your ID and looks at both for a moment longer than she needs to.',
        '"The manager normally approves a draft this size," she says. She glances at the glass office, at the plant, at the dark. "He called out this morning. I can release it on my own authority." She says it as if she\'s reading a sentence she hasn\'t had to read before. "I\'ll need a minute."',
      ];

      if (strFlag(s, 'ch3_recon') === 'alarm') {
        lines.push(
          "Your eyes go to the silent button under her counter. She doesn't look at it. It would be on her right.",
        );
      }

      lines.push(
        'You wait. The line behind you has the soft restlessness of a crowd that has no reason to be restless.',
        'At 11:34, Hana counts the stacks into your hands. It\'s quick and clean and not the number you wanted. She slips them into an envelope and slides it across. "There you go," she says. "Have a good day."',
        "You have the envelope. It's in both hands. You are still standing at the counter, because you haven't yet turned to go.",
        "At 11:37, three people come through the brass door. They don't come in together.",
        "A man in a work jacket, forty or so, built like a door, carrying nothing. A woman with a laptop bag over one shoulder and the posture of a contractor late for a bid. A young man in a gray hoodie, hands in the front pocket, looking at the floor, which is the most suspicious thing a person can do in a bank, and the one he's chosen.",
        "Nobody looks at them. That is what's wrong with them. They are the most ordinary people in the room.",
        "The woman touches her left ear. Not a scratch. A press, with one finger, the way you'd check a button. She does it again when she thinks no one is looking.",
        'The big man goes to the new-accounts desk and sits with his hands on his knees. The young man stays near the door. The woman walks down the teller line and stops at window four, with her back to you, and does not take out a deposit slip.',
        "It's 11:38. At the brass door, Alder is already smiling at the old woman with the cart.",
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_warn_alder',
        label: "Say it to Alder, low. 'Those three. Something's wrong.'",
        visible: (s) => strFlag(s, 'ch3_recon') === 'guard',
        effect: (s) => {
          s.flags['ch3_in_bank'] = true;
          s.flags['ch3_warn_alder'] = true;
          addCh3Heat(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_warned_alder',
            subject: 'alder',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'warned guard Leonard Alder quietly before the masks went on',
            sceneId: 'ch3_lobby',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Leonard Alder remembers who spoke his name quietly at 11:38 before the brass door locked.',
          });
          s.narrativeFeed.push(
            '"Mr. Alder," you say, as you pass, in the voice of someone asking for the time. He turns. He takes in your face, and then the three, in the careful order of a man who has had a long career of nothing happening. His hand moves toward his hip. It stops. It\'s an old, good instinct, and it\'s going to be the wrong one.',
          );
        },
        nextSceneId: 'ch3_masks_on',
      },
      {
        id: 'ch3_warn_hana',
        label: "Tell Hana, quietly. 'Don't look. Those three.'",
        effect: (s) => {
          s.flags['ch3_in_bank'] = true;
          s.flags['ch3_alarm_pressed'] = true;
          addCh3Heat(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_warned_hana',
            subject: 'hana',
            category: 'loyalty',
            visibility: 'secret',
            sentiment: 'positive',
            method: 'stealth',
            rumorChannels: [],
            summary: 'warned teller Hana Becker quietly so her hand found the silent button',
            sceneId: 'ch3_lobby',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Hana Becker keeps her fingers steady on the counter rail long after Friday, knowing somebody saw them before she did.',
          });
          s.narrativeFeed.push(
            'Hana\'s smile doesn\'t move. Under the counter, her right hand finds the silent button and rests there, as if it were a handrail. "Thank you," she says. "Have a nice day." Her voice is perfectly normal. You\'re not sure she heard you. You\'re sure she did.',
          );
        },
        nextSceneId: 'ch3_masks_on',
      },
      {
        id: 'ch3_warn_none',
        label: 'Say nothing. It might be nothing.',
        effect: (s) => {
          s.flags['ch3_in_bank'] = true;
          s.narrativeFeed.push(
            'You hold the envelope against your chest. It turns out to be a small thing to be holding, with so much about to come down on it.',
          );
        },
        nextSceneId: 'ch3_masks_on',
      },
      {
        id: 'ch3_warn_leave',
        label: "Walk out. Now. Don't be here at 11:40.",
        effect: (s) => {
          s.flags['ch3_in_bank'] = false;
          s.flags['ch3_custody'] = 'left';
          s.narrativeFeed.push(
            "You turn and walk. The brass door is eleven steps away. Alder is holding it for the old woman with the cart and he lifts a finger at you as you pass, a little salute, and you go through it into Third Street, into the warm, unimportant noon. You don't look back. You don't have to. The sound a room makes when it changes comes through glass.",
          );
        },
        nextSceneId: 'ch3_masks_on',
      },
    ],
  },

  // ── 10 · ch3_masks_on (DYNAMIC LOCK: inside only; walk-out = pure observer) ─
  ch3_masks_on: {
    id: 'ch3_masks_on',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: (s) => boolFlag(s, 'ch3_in_bank'),
    lockSaveLoad: (s) => boolFlag(s, 'ch3_in_bank'),
    heading: '11:40 a.m.',
    paragraphs: (s) => {
      if (!boolFlag(s, 'ch3_in_bank')) {
        return [
          "You're on the sidewalk in the thin, noisy noon. The envelope is inside your jacket, against your ribs. It's the first time all week you've held a number you could spend, and you hold it like a stolen thing.",
          "You stand at the bakery's corner for longer than you mean to. You don't decide to. Your feet decide it.",
          "At 11:49, a bicycle comes down Third at a speed a bicycle shouldn't have. A woman in a gray windbreaker, reflective piping at the cuffs, ski goggles pushed up on her forehead, a courier's bag swung round to her front. She doesn't stop. She leans the bike into the mouth of the alley beside the bank like someone who has done it ten thousand times, and she's gone.",
          'You hear her, though. A young woman\'s voice, bright and busy, shouted at nobody, the way you shout at a door you expect to open: "Eleven-fifty! I\'m always eleven-fifty!"',
          'Then a sound from inside the building, through stone, that you feel in your teeth: a gray door, not opening.',
          "Then a different sound, from the alley, that isn't a door. Nobody on the sidewalk reacts. Nobody on the sidewalk can hear anything but their phones.",
          "You're already outside. Whatever is happening inside Great Lakes Trust has already closed its doors behind you.",
        ];
      }

      const lines = [
        "The old woman with the cart gets her bow from Alder at the brass door. The corridor behind the tellers opens with a sound you can hear: a door unlatching, a cart rolling, men's voices, none of them about you.",
        'The big man at the new-accounts desk lifts one finger an inch off his knee.',
        "The masks go on all at once. They're plain black, knit, the kind you'd buy at a hardware store for a cold morning. Under them, three ordinary people become something nobody in the room has a word for yet.",
      ];

      if (s.powerOrigin) {
        lines.push(ORIGIN_MASKS_ON[s.powerOrigin]);
      }

      const masksUtility = getUtilityPowerBeat(s, 'ch3_masks_on');
      if (masksUtility) {
        lines.push(masksUtility);
      }

      lines.push(
        '"This is a robbery," the big man says. He doesn\'t raise his voice. He says it the way a priest says let us pray. "Nobody gets hurt. Everybody down on the floor. Hands where I can see them."',
        "The young man puts a hand on the brass door, flips the lock, and turns the sign. It has two sides and the other side is the one you don't want.",
        '"Jory," the big man says. "Not the door. The room."',
        "Jory. You file it somewhere you'll find it again.",
        'The woman with the laptop bag has gone to a wall panel and put her fingertips on it. She says "Yes" to no one. "Eleven-forty. Yes." Her left hand goes to her ear. She is listening to something no one else in the building can hear.',
        'You are standing at window two with an envelope held in both hands.',
      );

      return lines;
    },
    choices: [
      // Inside choices
      {
        id: 'ch3_react_down',
        label: 'Get down. Hold the envelope against your chest.',
        visible: (s) => boolFlag(s, 'ch3_in_bank'),
        effect: (s) => {
          s.narrativeFeed.push(
            "The carpet is clean. That is the strange thing you notice. It smells of shampoo, and you've got your cheek on it, and the envelope is a hard small square under your hand.",
          );
        },
        nextSceneId: 'ch3_floor',
      },
      {
        id: 'ch3_react_look',
        label: 'Get down slowly. Look at each of them. Keep the details.',
        visible: (s) => boolFlag(s, 'ch3_in_bank'),
        effect: (s) => {
          s.flags['ch3_saw_details'] = true;
          s.narrativeFeed.push(
            "You go down in two stages, the way you'd lower a heavy box, and you look the whole time. The big man's jaw. The woman's gloves, the fingers cut off. The young man's gray hoodie, the way the pocket pulls. You don't stare. You do what a careful person does when a stranger gives an order: you keep the details for later.",
          );
        },
        nextSceneId: 'ch3_floor',
      },
      {
        id: 'ch3_react_mask',
        label: (s) => `Put ${getCh3MaskLabel(s)} on, below the counter, slowly.`,
        visible: (s) => boolFlag(s, 'ch3_in_bank') && strFlag(s, 'ch3_kit') === 'costume',
        effect: (s) => {
          s.flags['ch3_masked'] = true;
          s.flags['ch2_exposure'] = Math.min(3, numFlag(s, 'ch2_exposure') + 1);
          s.narrativeFeed.push(
            `You get ${getCh3MaskLabel(s)} on below the level of the counter, in the dark between a stranger's knees. The room goes down around you. When you rise to a crouch you are somebody else, and nobody looks at you, because everyone is looking at the door.`,
          );
        },
        nextSceneId: 'ch3_floor',
      },
      // Walk-out pure observer choice (A1 decision: no double-back)
      {
        id: 'ch3_walk_on',
        label: "Keep walking. It's not yours.",
        visible: (s) => !boolFlag(s, 'ch3_in_bank'),
        effect: (s) => {
          s.flags['ch3_alley_entry'] = false;
          s.flags['ch3_fight_lane'] = 'none';
          s.flags['ch3_custody'] = 'left';
          s.narrativeFeed.push(
            'You go around the corner and then around another, and you hear it start behind you: a siren on Third, from the direction of Union Station, much too close. A patrol car crests the block. A second behind it with its lights going and no sound. Four of them, in under three minutes, in a pattern someone has already worked out.',
            'A woman at the bus stop says, to no one: "That\'s quick." A man next to her says, "Precinct One doesn\'t run that fast for anybody," and looks at his shoes as if he\'d like to take the sentence back.',
          );
        },
        nextSceneId: 'ch3_after_street',
      },
    ],
  },

  // ── 11 · ch3_floor (LOCKED) ────────────────────────────────────────────────
  ch3_floor: {
    id: 'ch3_floor',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:41 a.m.',
    paragraphs: () => [
      'The room is down. The room is not still.',
      "A floor of eighteen people is eighteen separate decisions, and you can hear them making all of them at once. A man in a suit is whispering into his phone with his body curled around it as if it were a candle. A student has started to cry in a very quiet, businesslike way. The woman with the stroller has gotten down on one knee with the handle in her fist and her eyes on the door.",
      "And a man on the left, thirty, in a good coat, has gotten up. He doesn't say anything. He's looking at the brass door the way a person looks at the last bus.",
      '"Sir," the big man says. His voice is much too calm. "Please sit."',
      "The man doesn't. His breath is short, and his body's already decided. In another half second, he's going to run, and Alder will go after him, and a guard who's been told for years what to do in this moment is going to do it.",
      "You have one beat. It's yours.",
    ],
    choices: [
      {
        id: 'ch3_floor_voice',
        label:
          "Say it low, to him, the way you'd talk to a frightened animal. 'Sit. Nothing is going to happen to you.'",
        effect: (s) => {
          s.narrativeFeed.push(
            'You don\'t say it loudly. That\'s what does it. He stops, and it\'s the stop of a man who realizes someone is speaking to him as a person. "Sit," you say, "please," and he does, at the edge of a chair, with a long, shuddering exhale. Nobody has touched him.',
          );
        },
        nextSceneId: 'ch3_jory',
      },
      {
        id: 'ch3_floor_alder',
        label: (s) =>
          strFlag(s, 'ch3_recon') === 'guard'
            ? "Look at Alder. Ask him to help. 'Mr. Alder, he'll listen to you.'"
            : "Look at the guard. Ask him to help. 'He'll listen to you.'",
        effect: (s) => {
          s.flags['ch3_floor_alder'] = true;
          addCh3Heat(s, -1);
          recordHiddenMemory(s, {
            id: 'ch3_hostage_calm',
            subject: 'alder',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'let Leonard Alder talk the panicked customer down without anybody touching a holster',
            sceneId: 'ch3_floor',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Leonard Alder sits beside a stranger on the bank carpet and never once looks toward his hip.',
          });
          s.narrativeFeed.push(
            `Alder looks at you, and then at the man. He says, "Sir. Sir. It's all right. Sit down with me." He says it in the voice of a man who has said it in a lobby for twenty years. The man sits. Alder sits too, on the carpet, with his knees cracking, and keeps one hand lightly on the man's sleeve. He doesn't look at the holster, and neither does anyone else.${boolFlag(s, 'ch3_warn_alder') ? ' He had already decided you were someone he could listen to.' : ''}`,
          );
        },
        nextSceneId: 'ch3_jory',
      },
      {
        id: 'ch3_floor_block',
        label: 'Get up and put your body between him and the door.',
        effect: (s) => {
          if (boolFlag(s, 'ch3_masked')) {
            s.flags['ch3_mask_slipped'] = true;
          }
          s.narrativeFeed.push(
            'He hits you at a half run, shoulder first, and the breath goes out of you. He bounces off. He\'s not trying to hurt you. He wants the door. You get a hand on his coat. "Sit," you say, and your voice isn\'t what it was. He sits. There\'s a bruise coming, and a story he\'s going to tell at dinner.',
          );
        },
        nextSceneId: 'ch3_jory',
      },
      {
        id: 'ch3_floor_power',
        label: 'Reach for it. Put the fear out of the room.',
        visible: (s) => isPlayerPowered(s),
        effect: (s) => {
          addCh3Heat(s, -2);
          recordHiddenMemory(s, {
            id: 'ch3_hostage_forced',
            subject: 'alder',
            category: s.powerOrigin === 'mental' ? 'mental_intrusion' : 'cruelty',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: s.powerOrigin === 'mental' ? 'psychic' : 'vigilantism',
            rumorChannels: [],
            summary: 'used your power quietly on the lobby floor to force the panicked customer down',
            sceneId: 'ch3_floor',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Leonard Alder stopped humming for thirty seconds on the bank floor and could never explain why the air went so cold.',
          });
          const originReach = s.powerOrigin ? ` ${ORIGIN_THE_REACH[s.powerOrigin]}` : '';
          s.narrativeFeed.push(
            `The fear goes out of the room like a tide going out.${originReach} The man sits, with the blank, grateful, unquestioning face of someone who has been told to feel better by the thing that felt it for him. Nobody notices. You'll know. Alder, at the edge of your eye, has stopped humming.`,
          );
        },
        nextSceneId: 'ch3_jory',
      },
      {
        id: 'ch3_floor_stay',
        label: "Stay down. It isn't yours to stop.",
        effect: (s) => {
          s.flags['ch3_floor_stayed'] = true;
          addCh3Heat(s, 1);
          addCh3Harm(s, 1);
          if (s.alignment.startingMotivation === 'protect_fairfield') {
            recordHiddenMemory(s, {
              id: 'ch3_floor_stay',
              subject: 'bank',
              category: 'neglect',
              visibility: 'witnessed',
              sentiment: 'uneasy',
              method: 'stealth',
              rumorChannels: [],
              summary: 'stayed flat on the bank carpet while the big man put the panicked customer down hard',
              sceneId: 'ch3_floor',
              actNumber: CH3_ACT,
              chapterNumber: CH3_NUM,
            });
          }
          s.narrativeFeed.push(
            'The big man crosses the floor in four strides and takes the man by the coat and puts him down. It isn\'t brutal. It\'s efficient. There\'s a sound like a bag of laundry hitting a floor. The man says "Okay, okay, okay" in a high thin voice, and stays.',
          );
        },
        nextSceneId: 'ch3_jory',
      },
    ],
  },

  // ── 12 · ch3_jory (LOCKED) ─────────────────────────────────────────────────
  ch3_jory: {
    id: 'ch3_jory',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:43 a.m.',
    paragraphs: (s) => {
      const lines = [
        "There's a bad quiet in a bank, and it isn't the same as the calm one.",
        "It's the sound of everyone looking at the same thing.",
        "Jory has taken his hand out of his pocket. The pistol is in it, matte and flat, as casual as a set of keys. It points at Alder. It points at him because Alder is the only one who might do something, and Jory is twenty-seven, and has just realized that this is the part where he gets to be somebody.",
        '"Don\'t," Jory says. "Old man. Don\'t do the thing."',
        '"I\'m not doing anything, son," Alder says. He has both hands open, palms out. He\'s sitting on the carpet with his knees up like a man waiting for a bus. "I\'m just sitting."',
        '"Jory," the big man says. It\'s the first sentence he\'s said all day without the word nobody in it. "Put it down."',
        '"It\'s empty, man," Jory says. He\'s lying. Everyone can hear that he\'s lying. The pistol shakes with the effort of not shaking. "I told you it was empty."',
        "The woman with the laptop bag says nothing. Her hand is on the panel, and she's counting steps to the nearest counter.",
        "The big man takes half a step toward Jory and stops. He has a door's body and not its nerve, and you watch him find that out. Whoever he used to be in a room like this, he isn't now.",
        "You're on the carpet, thirty feet from all of it, with an envelope under your hand.",
      ];

      if (boolFlag(s, 'ch3_warn_alder')) {
        lines.push('You warned Alder. You can feel the shape of that, a half second behind everything else.');
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_jory_talk',
        label: "Talk to him. By name. Low. 'Jory. Look at me. Look at me.'",
        effect: (s) => {
          s.flags['ch3_jory_handled'] = 'talk';
          recordHiddenMemory(s, {
            id: 'ch3_jory_handled',
            subject: 'jory',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'talked Jory down by name until he pocketed the loaded pistol',
            sceneId: 'ch3_jory',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"Jory," you say. "Look at me." He does. His eyes are very wide and very young. "Nobody\'s going to take anything from you," you say. "He\'s a guard. A week from retirement. He\'s sitting on the carpet." Jory lowers it an inch. Then another inch. "I\'m not a bad guy," he whispers. "I know," you say, and you don\'t know anything of the kind. He puts it away. It\'s the first time you\'ve seen his hand open.',
          );
        },
        nextSceneId: 'ch3_cardigan',
      },
      {
        id: 'ch3_jory_take',
        label:
          "Go to Jory. Put your hand over the pistol. Take it, slowly, the way you'd take a child's scissors.",
        effect: (s) => {
          s.flags['ch3_jory_handled'] = 'take';
          s.flags['ch3_has_pistol'] = true;
          if (boolFlag(s, 'ch3_masked')) {
            s.flags['ch3_mask_slipped'] = true;
          }
          recordHiddenMemory(s, {
            id: 'ch3_jory_handled',
            subject: 'jory',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'intimidation',
            rumorChannels: [],
            summary: 'took the loaded pistol gently out of Jory’s shaking hand in front of the lobby',
            sceneId: 'ch3_jory',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'He lets you. It\'s the hardest thing you\'ve done today. His fingers are wet. You can feel the safety under your thumb, and it\'s off, and the thing is loaded, and he looks at you with the astonished hatred of a kid who has been disarmed in front of a room. "You didn\'t have to," he whispers. "You didn\'t." You put it in your waistband. It weighs about what a conscience weighs.',
          );
        },
        nextSceneId: 'ch3_cardigan',
      },
      {
        id: 'ch3_jory_big',
        label: "Look at the big man. 'He's yours. Do something.'",
        effect: (s) => {
          s.flags['ch3_jory_handled'] = 'big';
          recordHiddenMemory(s, {
            id: 'ch3_jory_handled',
            subject: 'jory',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'neutral',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'pushed Rafe to step in and disarm Jory himself',
            sceneId: 'ch3_jory',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"Hey," you say, up at the big man, in the low voice of someone who knows they shouldn\'t. He looks at you as if you\'ve slapped him. For a second you think you\'ve made a terrible mistake. Then he crosses the floor in three strides, puts one big hand around the barrel and the other around Jory\'s wrist, and says, very quietly, "Give it to me, kid." Jory does. The big man stands there holding a loaded gun with the mask over his face, and looks at it like something he\'s carrying to a river.',
          );
        },
        nextSceneId: 'ch3_cardigan',
      },
      {
        id: 'ch3_jory_power_blitz',
        label: (s: GameState) =>
          s.powers.speedMultiplier >= 2
            ? 'Blur off the carpet at superhuman speed, rip the pistol out of Jory’s hand before he can blink, and square off with Rafe!'
            : s.powers.hasFlight || s.powers.hasTeleport
              ? 'Launch straight across the lobby using your mobility power, disarm Jory mid-breath, and drop right in front of Rafe!'
              : s.powers.hasArmorSuit
                ? 'Stand up in full powered armor—letting Jory’s shaking barrel point straight at your chest while you dare Rafe to step in!'
                : s.rangedWeapon
                  ? `Draw your ${s.rangedWeapon.name} in one clean motion to knock Jory’s aim off Alder and force Rafe into the open!`
                  : 'Unleash your powers across the lobby floor, shattering Jory’s nerve and forcing Rafe straight into a fight!',
        visible: (s: GameState) =>
          s.powers.speedMultiplier >= 2 ||
          s.powers.hasFlight ||
          s.powers.hasTeleport ||
          s.powers.hasArmorSuit ||
          s.powers.hasTelekinesis ||
          s.powers.hasMindControl ||
          Boolean(s.powers.rayName) ||
          Boolean(s.meleeWeapon) ||
          Boolean(s.rangedWeapon),
        hint: { kind: 'power', label: 'Spectacular Lobby Intervention · Hero/Vigilante · Combat vs. Rafe (Ambush Edge)' },
        effect: (s: GameState) => {
          s.flags['ch3_lobby_ambush_edge'] = true;
          if (boolFlag(s, 'ch3_masked')) {
            s.flags['ch3_mask_slipped'] = true;
          }
          recordAlignmentAction(s, {
            axis: s.alignment.trueAlignment === 'vigilante' ? 'vigilante' : 'hero',
            amount: 4,
            visibility: 'witnessed_public',
            sceneId: 'ch3_jory',
          });
        },
        nextSceneId: 'ch3_jory_combat',
      },
      {
        id: 'ch3_jory_villain_hijack',
        label: (s: GameState) =>
          `Rise calmly off the carpet, flex your power, and hijack the robbery: "Drop the gun, kid. Great Lakes Trust belongs to ${s.civilian.alias} now."`,
        visible: (s: GameState) =>
          s.alignment.trueAlignment === 'villain' ||
          s.alignment.startingMotivation === 'seize_control' ||
          s.syndicate.mode === 'syndicate',
        hint: { kind: 'path', label: 'Villain Hijack · Villain +6 (Public) · Fight Rafe for Control of the Heist' },
        effect: (s: GameState) => {
          s.flags['ch3_hijack_attempted'] = true;
          addCh3Heat(s, 1);
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 6,
            visibility: 'witnessed_public',
            sceneId: 'ch3_jory_hijack',
          });
        },
        nextSceneId: 'ch3_jory_combat',
      },
      {
        id: 'ch3_jory_fight',
        label:
          "Don't wait for the kid's finger to slip. Rush Jory's gun hand—and take Rafe head-on when he steps in.",
        effect: (s) => {
          if (boolFlag(s, 'ch3_masked')) {
            s.flags['ch3_mask_slipped'] = true;
          }
        },
        nextSceneId: 'ch3_jory_combat',
      },
      {
        id: 'ch3_jory_stay',
        label: 'Say nothing. Keep your face on the carpet.',
        effect: (s) => {
          s.flags['ch3_jory_handled'] = 'stay';
          s.flags['ch3_jory_fired'] = true;
          addCh3Heat(s, 2);
          recordHiddenMemory(s, {
            id: 'ch3_jory_handled',
            subject: 'jory',
            category: 'neglect',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'kept your face on the carpet as Jory panicked and fired into the bank ceiling',
            sceneId: 'ch3_jory',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'You put your cheek back down. Alder\'s mouth is moving, a prayer or a phone number. A teller at window four makes a small high sound. Jory fires.',
            'It goes into the ceiling. A tile comes down, and a long gray tongue of dust, and every person in the room goes flat as paper. For a moment nobody has any idea what has been broken. "I didn\'t—" Jory says. "I didn\'t—"',
            "Nobody's hit. It's a matter of inches and of a ceiling that didn't care. But every wire in the building has heard it, and the silence after is a particular silence.",
          );
        },
        nextSceneId: 'ch3_cardigan',
      },
    ],
  },

  // ── 13 · ch3_cardigan (LOCKED) ─────────────────────────────────────────────
  ch3_cardigan: {
    id: 'ch3_cardigan',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:44 a.m.',
    paragraphs: (s) => {
      const lines = [
        "The woman at the panel straightens. She presses her ear, hard, with two fingers, and turns her head a quarter turn, the way you turn it to hear a voice you've been waiting for.",
        "It's very quiet in the lobby. That's why you can hear it. A thin, small, steady voice, no louder than a radio in another room, coming out of the earpiece she's holding against her skull. You can't make out the words. You make out the rhythm, which is the rhythm of someone who has never once been in a hurry.",
        'Then she lets the earpiece swing loose on its wire, and for a second the voice is in the air of the room.',
        '"—cardigan. Window two. She has the second key. Eleven-forty-four—"',
        "She puts it back. Her face doesn't change.",
        'The big man says, "Ma\'am."',
        'Hana Becker is lying on the carpet at window two with her cheek turned so that she can see you. Her cardigan has ridden up. Her eyes are very large and very still.',
      ];

      if (boolFlag(s, 'ch3_alarm_pressed')) {
        lines.push(
          'His eyes snap to her right hand first. "Hand, ma\'am. Show me." She lifts it empty off the carpet.',
        );
      }

      if (strFlag(s, 'ch3_recon') === 'van') {
        lines.push(
          'The corridor behind the tellers has been open since 11:40, and the vault gate stays open until 11:50. They timed the minute.',
        );
      }

      lines.push(
        '"Ma\'am," he says again, not unkindly. "I need you to stand up. I need you to come with me. There\'s a key." He holds out a hand, empty, as if for a child. "Nobody\'s going to hurt you."',
        '"I can\'t," Hana says. It is the smallest sentence you\'ve ever heard. "It takes two people, and the other one called out. I\'m just—I\'m only the one on the window."',
        '"I know," the big man says. "I\'m sorry."',
        'Alder is on his knees. "Take me," he says. "I\'m the guard. She\'s twenty-eight."',
        '"No, sir," the big man says. "It\'s the cardigan."',
        "She's three feet from you. There's an envelope under your hand, and a woman you gave your name to a few minutes ago, and a corridor on the other side of the vault door that you have been watching all morning without admitting it.",
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_hana_go',
        label: "'I'll go with her.'",
        effect: (s) => {
          s.flags['ch3_escort'] = true;
          s.flags['ch3_hana_choice'] = 'escort';
          recordHiddenMemory(s, {
            id: 'ch3_hana_escort',
            subject: 'hana',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'volunteered off the bank floor to walk into the vault corridor beside Hana Becker',
            sceneId: 'ch3_cardigan',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Hana Becker keeps her cardigan sleeves pushed up at the window ledge, remembering the stranger who stood up off the carpet so she would not walk down the corridor alone.',
          });
          s.narrativeFeed.push(
            '"I\'ll go with her," you say, from the floor, in a voice that has no business being steady. The big man looks at you for a long second. "No," he says. Then, with something that might be exhaustion: "Fine. Both. Walk."',
          );
        },
        nextSceneId: 'ch3_corridor',
      },
      {
        id: 'ch3_hana_voice',
        label: "Tell her, low: 'Do what they say. Nothing in there is worth you.'",
        effect: (s) => {
          s.flags['ch3_escort'] = false;
          s.flags['ch3_hana_choice'] = 'calm';
          recordHiddenMemory(s, {
            id: 'ch3_hana_calm',
            subject: 'hana',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'steadied Hana Becker from the floor before she walked into the vault corridor',
            sceneId: 'ch3_cardigan',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'Hana\'s eyes find yours. "Do what they say," you tell her, almost without breath. "Nothing in there is worth you." She nods very slightly. It\'s the nod of a person who has just been given permission to be afraid. She gets to her feet in two stages.',
          );
        },
        nextSceneId: 'ch3_corridor',
      },
      {
        id: 'ch3_hana_stay',
        label: 'Stay down. Let her go.',
        effect: (s) => {
          s.flags['ch3_escort'] = false;
          s.flags['ch3_hana_choice'] = 'left';
          recordHiddenMemory(s, {
            id: 'ch3_hana_left',
            subject: 'hana',
            category: 'neglect',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'kept your eyes on the carpet while Hana Becker was led alone into the vault corridor',
            sceneId: 'ch3_cardigan',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You keep your face on the carpet. Hana rises on her own, in pieces. She looks back once. You don't meet it, and she'll remember that.",
          );
        },
        nextSceneId: 'ch3_corridor',
      },
    ],
  },

  // ── 14 · ch3_corridor (LOCKED) ─────────────────────────────────────────────
  ch3_corridor: {
    id: 'ch3_corridor',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:46 a.m., the vault corridor',
    paragraphs: (s) => {
      if (!boolFlag(s, 'ch3_escort')) {
        const lines = [
          'You hear it in pieces, through the walls.',
          'A door. A cart rolling. The click of something small and expensive being used on something large. The big man\'s voice, low, on the other side of a hundred pounds of brass, saying "Thank you, ma\'am" to Hana in a tone that means please keep walking.',
          "At the end of the floor, the old woman with the cart has begun to hum a hymn. Alder, on his knees, joins her under his breath. It isn't loud. It's a very small act of defiance, and it works: the students stop crying. The man in the suit puts his phone away.",
        ];
        if (boolFlag(s, 'ch3_floor_alder') || boolFlag(s, 'ch3_warn_alder')) {
          lines.push(
            'Alder looks at you across the carpet. He has aged four years. He nods, very slightly, once, and keeps humming.',
          );
        }
        return lines;
      }

      return [
        "The corridor behind the tellers is long and bright and smells of floor wax and warm metal. Two cash carriers sit against the wall with their hands on their knees and the faces of men who have realized the day's longest job just got short. A rolling cart stands in the middle of the floor, loaded with banded stacks, neat as bricks.",
        "The woman with the laptop bag is already at the vault door. It's brass and green steel and a foot and a half thick, with a wheel that does nothing and a dial that does everything. It's open, because the van is there, and the van is there because the world has a schedule.",
        '"Brighella says seven minutes," she says. She says the name as if it were a place on a map. "I lost two getting in."',
        '"Brighella can count," the big man says. He\'s using a voice you haven\'t heard, one that has been on a lot of jobs. "Hana. The inner gate. Please."',
        "Hana's hand is shaking so badly that she has to try the key three times. The gate opens. Beyond it there's another vault, smaller, and beyond that another gate, a different color of steel.",
        "The cart is full. The cash is, in the language of the trade, the number, and it's a bigger number than you expected.",
        "Beside the cart, against the wall, there is a steel cage the size of a phone booth. Behind the mesh sits a locked drawer with the day's loose cash. Nobody has told anyone to be there. The woman with the laptop bag glances at it and away. You watch her do it.",
        "You are on your knees in a corridor with a teller's hand in yours. You are the only person in the building who is not part of a plan.",
      ];
    },
    choices: [
      // Escort choices
      {
        id: 'ch3_cage_take',
        label: "Take it. The cage. Quick, while nobody's looking.",
        visible: (s) => boolFlag(s, 'ch3_escort'),
        effect: (s) => {
          s.flags['ch3_cage_take'] = true;
          s.flags['ch3_take'] = numFlag(s, 'ch3_take') + 1;
          s.money += 180;
          addCh3Heat(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_cage_take',
            subject: 'bank',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'slipped loose cash from the teller cage drawer while kneeling in the vault corridor',
            sceneId: 'ch3_corridor',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          recordHiddenMemory(s, {
            id: 'ch3_hana_witness',
            subject: 'hana',
            category: 'neglect',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'Hana Becker watched you pocket loose cash from the steel cage and said nothing',
            sceneId: 'ch3_corridor',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "It takes nine seconds. The drawer is thin and the cash is soft with handling. It's not much, and it's more than you meant to want. You feel it against your ribs like a second heartbeat. Hana sees. She doesn't say anything.",
          );
        },
        nextSceneId: 'ch3_annex',
      },
      {
        id: 'ch3_cage_hold',
        label: "Stay with Hana. Hold her hand. Don't look at the cage.",
        visible: (s) => boolFlag(s, 'ch3_escort'),
        effect: (s) => {
          s.narrativeFeed.push(
            'Her hand is cold and very dry. You hold it. She holds back, hard. Neither of you looks at anything but the floor. When she lets go, your palm leaves a wet mark on the steel.',
          );
        },
        nextSceneId: 'ch3_annex',
      },
      {
        id: 'ch3_cage_say',
        label:
          "'Don't. Leave the loose cash. They won't count it if you don't.' Say it to the big man.",
        visible: (s) => boolFlag(s, 'ch3_escort'),
        effect: (s) => {
          addCh3Heat(s, -1);
          s.narrativeFeed.push(
            'The big man doesn\'t turn. "It\'s the number," he says. "That\'s all it ever was." He says it to the vault, not to you. It\'s an answer. It\'s also a line he has said before, and it gives you the odd, cold feeling of having been included in something.',
          );
        },
        nextSceneId: 'ch3_annex',
      },
      // Floor track continue (skips ch3_annex)
      {
        id: 'ch3_corridor_continue',
        label: 'Continue.',
        visible: (s) => !boolFlag(s, 'ch3_escort'),
        effect: (s) => {
          s.flags['ch3_custody'] = 'left';
        },
        nextSceneId: 'ch3_alarm',
      },
    ],
  },

  // ── 15 · ch3_annex (LOCKED) ────────────────────────────────────────────────
  ch3_annex: {
    id: 'ch3_annex',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:47 a.m., behind the vault',
    paragraphs: (s) => {
      const recon = strFlag(s, 'ch3_recon');
      const lines = [
        "Behind the main vault there's a second gate. You'd have missed it if you hadn't spent the morning looking at the side of the building. It's a different color of steel. A seal is stamped in the frame, a small crest in black wax that isn't the bank's. Beyond it, a narrow room, deep, windowless, lined with shelves. Each shelf has a number and no name. At the far end there's a gray door, the same gray as the alley door, with a keypad.",
      ];

      if (recon === 'alarm') {
        lines.push(
          "The slow amber light has been telling you for an hour that somebody opened a door in this building and didn't close it. You understand, now, that they opened it for these three.",
        );
      }

      lines.push(
        "The shelves are full of paper, in sealed folders, in cases, in what look like old ledger books bound in oilcloth. None of it is cash. All of it is carefully, anxiously ordered. It's a room where a lot of people have decided they would rather not be found.",
        'Ines stops at the seal. She looks at it for exactly as long as it takes to hate it.',
        '"Rafe. We said the number," she says.',
        '"We did," the big man says. His voice has gone flat. "Brighella said the number is the cover."',
        'In her ear, a thin voice. She winces at it. "Gate," she says. "Row three. Forty-one." A pause. "Only forty-one."',
        '"That wasn\'t the plan," says the big man.',
        '"It\'s never the plan," says Ines, and works the seal off with a flat blade, and doesn\'t look at either of you again.',
        'She walks down row three. She finds the shelf marked 41. It holds a single oilcloth case, tied with cord, with a number on its face. She puts it in her laptop bag, under the tools, very gently, as if it might wake.',
      );

      if (recon === 'van') {
        lines.push(
          "The vault's day gate closes at 11:50 and it's 11:48. Whoever planned this knew the minute.",
        );
      }

      const annexUtility = getUtilityPowerBeat(s, 'ch3_annex');
      if (annexUtility) {
        lines.push(annexUtility);
      }

      lines.push(
        "Then she goes still. There's something about the shelves, you realize. Every case is the same size. They are all, in some way, waiting.",
        'You are three feet from them. It is a very strange thing to be allowed to look at.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_annex_memorize',
        label:
          'Sweep your eyes once across Row Three and commit the custody shelf codes, oilcloth tags, and open ledger grid to photographic recall—without touching a folder or clicking a phone camera.',
        visible: (s) => s.powers.hasPhotoMemory,
        hint: { kind: 'power', label: 'Photographic Recall · Full Custody Intel · Low Attention (+1), Journalism +4' },
        effect: (s) => {
          s.flags['ch3_custody'] = 'photographed';
          s.flags['ch3_annex_photo'] = true;
          s.flags['ch3_annex_photos'] = true;
          s.flags['ch3_annex_memorized'] = true;
          addCh3Attention(s, 1);
          addSkill(s, 'journalism', 4);
          recordHiddenMemory(s, {
            id: 'ch3_custody_touched',
            subject: 'serrano_custody',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'positive',
            method: 'forensics',
            rumorChannels: [],
            summary: 'locked every numbered custody shelf and ledger column behind Great Lakes Trust into silent photographic recall without touching a single file',
            sceneId: 'ch3_annex',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Not a single shutter click sounded behind the vault—yet every shelf index, wax crest, and exposed ledger column from Row Three sits stored inside your mind in flawless clarity.',
          });
          s.narrativeFeed.push(
            'Your hands stay motionless at your sides. No shutter click, no fingerprint, no crooked folder—just three quiet seconds while your eyes archive every numbered oilcloth tag on Row Three permanently. Ines never even glances back.',
          );
        },
        nextSceneId: 'ch3_alarm',
      },
      {
        id: 'ch3_annex_leave',
        label: 'Look at the floor. You never saw this room.',
        effect: (s) => {
          s.flags['ch3_custody'] = 'left';
          s.flags['ch3_annex_leave'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_custody_left',
            subject: 'serrano_custody',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'stealth',
            rumorChannels: [],
            summary: 'kept your eyes on the gray carpet and touched nothing inside the sealed annex',
            sceneId: 'ch3_annex',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'You study the carpet. It has a pattern of small gray diamonds. Ines closes the gate. The seal goes dark behind the bars. The big man says "Good," to no one, and it sounds like grace.',
          );
        },
        nextSceneId: 'ch3_alarm',
      },
      {
        id: 'ch3_annex_look',
        label: 'Open one folder, on the nearest shelf. Just to see what the room is.',
        effect: (s) => {
          s.flags['ch3_custody'] = 'opened';
          s.flags['ch3_annex_look'] = true;
          addCh3Attention(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_custody_touched',
            subject: 'serrano_custody',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'forensics',
            rumorChannels: [],
            summary: 'opened a sealed ledger folder in the bank annex and left a faint print on the paper',
            sceneId: 'ch3_annex',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You open a folder. You close it again before you have time to read a line. What you read is a grid of numbers and dates and what might be initials. It's enough. You know, now, what the room is for, and you know that the people who keep it would know it too. Your fingers leave a faint print on the paper, as if it had been waiting for one.",
          );
        },
        nextSceneId: 'ch3_alarm',
      },
      {
        id: 'ch3_annex_photo',
        label: 'Photograph the shelves. All of them. Fast, with your phone under your jacket.',
        effect: (s) => {
          s.flags['ch3_custody'] = 'photographed';
          s.flags['ch3_annex_photo'] = true;
          s.flags['ch3_annex_photos'] = true;
          addCh3Attention(s, 2);
          recordHiddenMemory(s, {
            id: 'ch3_custody_touched',
            subject: 'serrano_custody',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'forensics',
            rumorChannels: [],
            summary: 'photographed the numbered custody shelves behind Great Lakes Trust’s main vault',
            sceneId: 'ch3_annex',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'A hundred and ninety quiet frames of numbered oilcloth shelves sit inside your phone’s camera roll.',
          });
          s.narrativeFeed.push(
            'You do it low, with your thumb, without looking at the screen. The shutter sound is the sound of a phone being a phone. Ines doesn\'t turn. "I\'ll pretend I didn\'t hear that," she says, to the wall. "Don\'t make me hear it again." You have, afterwards, a hundred and ninety frames and no idea what\'s in any of them.',
          );
        },
        nextSceneId: 'ch3_alarm',
      },
      {
        id: 'ch3_annex_take',
        label: "Take a case. One that isn't forty-one. You don't know why.",
        effect: (s) => {
          s.flags['ch3_custody'] = 'taken';
          s.flags['ch3_annex_take'] = true;
          addCh3Attention(s, 3);
          recordHiddenMemory(s, {
            id: 'ch3_custody_touched',
            subject: 'serrano_custody',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'slipped a sealed oilcloth custody case off the bank annex shelf and hid it in your bag',
            sceneId: 'ch3_annex',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Somewhere behind a limestone bank on Third Street, one shelf space sits empty beside row three.',
          });
          s.narrativeFeed.push(
            "The case is lighter than you expect. It's an oilcloth thing, tied with cord, with a shelf number on its face. You don't open it. You put it in the bag under the cash. It sits against your ribs like a second heartbeat.",
          );
        },
        nextSceneId: 'ch3_alarm',
      },
    ],
  },

  // ── 16 · ch3_alarm (LOCKED) ────────────────────────────────────────────────
  ch3_alarm: {
    id: 'ch3_alarm',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:49 a.m.',
    onEnter: (s) => {
      s.flags['ch3_p1_fast'] = true;
      if (strFlag(s, 'ch3_recon') === 'van' && !boolFlag(s, 'ch3_van_discount_applied')) {
        s.flags['ch3_van_discount_applied'] = true;
        addCh3Heat(s, -1);
      }
    },
    paragraphs: (s) => {
      const lines = [
        'The panel by the break room does the thing the amber light said it would. The green one goes out.',
      ];

      if (boolFlag(s, 'ch3_escort')) {
        lines.push(
          "They walk you back out to the floor at the same pace they walked you in. Nobody says why. You go down on the carpet beside Hana's empty chair, and for a moment the whole room has the stillness of a held breath.",
        );
      }

      lines.push(
        'Ines hears it before you do. "That\'s it," she says. She is already moving. "It\'s gone to the street."',
      );

      if (strFlag(s, 'ch3_recon') === 'alarm') {
        lines.push(
          '"It\'s slow," she says. "Forty seconds slow. That isn\'t a fault." She looks up at the wall, and her face does something small and careful. "Somebody\'s been in this system a while. They left a door open and didn\'t close it." She doesn\'t say anything else. She doesn\'t know what it means. Neither do you.',
        );
      }

      if (boolFlag(s, 'ch3_alarm_pressed')) {
        lines.push(
          'Her eyes land on the silent button at window two, and then on Hana\'s empty chair. She doesn\'t say anything. She doesn\'t have to. You hear the big man say "Hand, ma\'am," once, and nothing else.',
        );
      }

      lines.push(
        'Under the window, a siren starts. Not a patrol car. A single, controlled, deliberate unit, coming from Union Station, which is much too close.',
        '"Three minutes," says a voice on the radio at Ines\'s belt, Gus, who has stopped being patient. "I\'ve got a Precinct One car on Third and a second behind it. They\'re early. They\'re not supposed to be here for nine."',
        '"They knew," says the big man.',
        '"They were close," says Ines. She doesn\'t say why.',
        'A bullhorn on the street. A man\'s voice, level, practiced, in the middle of its own breath. "This is Precinct One. We have the building. Nobody is going to be hurt today." A pause. "You in there. You\'ve got a phone on the front counter. Pick it up."',
        "The phone on the front counter rings. It's an old phone with a cord, and a ring that fills the room.",
        '"Alder," the big man says, out of the corridor, in a voice that has found its place again. "Pick it up. Say we\'re sitting down. Say nothing else."',
        'Alder gets to his feet. His hand is shaking so hard the receiver rattles against his jaw.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_phone_take',
        label: (s) =>
          strFlag(s, 'ch3_recon') === 'guard'
            ? "Get up. Take the receiver gently out of his hand. 'I've got it, Mr. Alder.'"
            : "Get up. Take the receiver gently out of his hand. 'I've got it.'",
        effect: (s) => {
          s.flags['ch3_negotiator_met'] = true;
          s.narrativeFeed.push(
            '"I\'m listening," you say. The voice on the other end is a lieutenant\'s: unhurried, sympathetic, a voice trained to make a man feel he\'s the one who\'s ahead. He asks what the room wants. You say, "They want to leave." He says, "Okay." He says, "I can work with that." He does not, in four sentences, say anything you could repeat afterward.',
          );
          appendBreakRoomAndPistolBeat(s);
        },
        nextSceneId: 'ch3_gale',
      },
      {
        id: 'ch3_phone_help',
        label: 'Stay down. Whisper to Alder what to say.',
        effect: (s) => {
          recordHiddenMemory(s, {
            id: 'ch3_alder_helped',
            subject: 'alder',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'talked Leonard Alder through the negotiator call from the bank carpet',
            sceneId: 'ch3_alarm',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You whisper it across the carpet, three sentences, the ones you'd want said. Alder says them into the phone as if he were reading a grocery list. The lieutenant answers him with a warmth that has nothing to do with Alder.",
          );
          appendBreakRoomAndPistolBeat(s);
        },
        nextSceneId: 'ch3_gale',
      },
      {
        id: 'ch3_phone_stay',
        label: 'Stay down. Let Alder do it.',
        effect: (s) => {
          addCh3Heat(s, 1);
          s.narrativeFeed.push(
            'Alder says what he was told to say, exactly, in a cracked voice. The lieutenant says "Good man." The line goes quiet. Nobody has said anything that can be quoted.',
          );
          appendBreakRoomAndPistolBeat(s);
        },
        nextSceneId: 'ch3_gale',
      },
    ],
  },
};

function appendBreakRoomAndPistolBeat(s: import('../../../../types/gameState').GameState): void {
  s.narrativeFeed.push(
    'Rafe comes out of the corridor with Hana at his elbow and the two uniformed carriers ahead of him, hands up, their bags left in the vault. He doesn\'t hurry. He walks them down the hall to the break room, opens the door for them like a host, and wedges a chair under the handle from the outside. "Ma\'am," he says to Hana. "It\'s for your protection." It almost is. Then, to the room: "Jory. With me."',
  );
  if (boolFlag(s, 'ch3_has_pistol')) {
    s.flags['ch3_has_pistol'] = false;
    s.narrativeFeed.push(
      'He holds out a hand without turning his head. "The weapon, please." You give it to him. He takes it as if you\'d handed him a cup, and gives it back to Jory without looking. "Don\'t lose it again." Jory pockets it like something that burns, and goes.',
    );
  } else {
    s.narrativeFeed.push(
      "The young man has the pistol back in his hand. You didn't see who gave it to him. He looks at it as if he'd forgotten it was there, and goes.",
    );
  }
}
