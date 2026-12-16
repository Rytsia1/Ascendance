import type { SceneNode } from '../../../../types/scene';
import { recordHiddenMemory } from '../../../../engine/memory';
import { recordAlignmentAction } from '../../../../engine/stats';
import {
  boolFlag,
  getLdiDivision,
  numFlag,
  strFlag,
} from '../chapter2/rescueEngine';
import {
  CH3_ACT,
  CH3_NUM,
  CH3_TITLE,
  ORIGIN_OPEN_MOMENT,
  addCh3Attention,
  addCh3Heat,
  getCh3MaskLabel,
  setCh3AttentionAtLeast,
} from './midtownEngine';

export const CHAPTER3_ANNEX_AND_CLIMAX_SCENES: Record<string, SceneNode> = {
  // ── 17 · ch3_gale (LOCKED) ─────────────────────────────────────────────────
  ch3_gale: {
    id: 'ch3_gale',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:50 a.m.',
    onEnter: (s) => {
      s.flags['ch3_brighella_silent'] = true;
    },
    paragraphs: (s) => {
      const lines = [
        "Alder puts the receiver back in its cradle with both hands, the way you'd put down something that might go off. Nobody has said anything that can be quoted. For a moment the room starts to believe it might get out of this.",
        'Then the corridor starts talking again, and you can hear it, because the lobby is quiet enough to carry a sentence.',
        '"Alley," says Ines. She\'s repeating what\'s in her ear. "He says alley. He says—"',
        'She stops.',
        "The footsteps in the corridor stop with her. A cart's wheel goes on turning for a second on its own.",
        '"Brighella," Ines says. Not to the room. "Brighella?"',
        'You hear her tap the earpiece with a fingernail, twice, like a person tapping a glass she thought was empty.',
        '"Say again," says the big man.',
        '"He\'s gone." She isn\'t shouting. It\'s worse than shouting. "Mid-word. He was giving me the door code and he just—" Her voice does something and comes back. "He doesn\'t stop. He has never once stopped."',
        'The radio at her belt crackles. The old driver, thinner than he was: "Rafe. I\'ve lost him too. Mine went dead right after he said it. I\'ve got—" A pause. "Rafe, somebody\'s in the alley. A girl, on a bike, she\'s—"',
        "The rest is a roar. It comes out of the little speaker so loud you hear it from the lobby. It isn't static. It's air.",
        '"Is he—" Jory says, from somewhere down there. "Is somebody—"',
        '"Jory," says the big man, very quietly. "Don\'t."',
        'Your ears pop.',
        "The paper on the teller counters lifts, all at once, as if something had read it and turned the page. A plastic lid spins on its own on Alder's greeter counter and stops against the sign about cake. The ceiling tile that has hung by one corner lets go and, instead of falling, drifts, slowly, toward the back of the building.",
        'The whole room is leaving. Not through the brass door. Toward the corridor, the way a bath drains. The old woman stops humming. The student puts both hands over her ears. Somewhere at the far end of the building something hits steel from the outside, flat and enormous, like a truck door slammed in a tunnel, and you feel it in your teeth.',
        "Alder, on his knees, looks at you. It's the look of a man who has understood that this part wasn't on the schedule either.",
      ];

      if (numFlag(s, 'ch3_heat') >= 4) {
        lines.push(
          'Alder reaches across the carpet and closes two fingers firmly on your sleeve, shaking his head once. The corridor mouth is watched from the doorway, and out front the bullhorn has begun a new sentence it is not going to finish.',
        );
      } else {
        lines.push(
          'Nobody is guarding the lobby. The big man is at the far end of the corridor, and the one with the pistol went with him, and nobody has looked back. Out front the bullhorn has begun a new sentence and is not going to finish it.',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_gale_stay',
        label:
          "Stay down. Keep the room still. Whatever is happening back there isn't yours.",
        effect: (s) => {
          s.flags['ch3_fight_lane'] = 'wait';
          s.flags['ch3_at_annex'] = false;
          if (s.alignment.startingMotivation === 'protect_fairfield') {
            recordHiddenMemory(s, {
              id: 'ch3_gale_stayed',
              subject: 'fairweather',
              category: 'neglect',
              visibility: 'secret',
              sentiment: 'uneasy',
              method: 'stealth',
              rumorChannels: [],
              summary: 'kept your cheek to the bank carpet while the wind tore through the back corridor',
              sceneId: 'ch3_gale',
              actNumber: CH3_ACT,
              chapterNumber: CH3_NUM,
            });
          }
          s.narrativeFeed.push(
            "You keep your cheek on the carpet and your hand flat on the envelope. It's the right thing to do and the wrong thing to feel, and you do both for as long as it takes the building to stop sounding like a drum. Alder reaches across the carpet and puts two fingers on your sleeve. He doesn't say anything.",
          );
        },
        nextSceneId: 'ch3_finish',
      },
      {
        id: 'ch3_gale_corridor',
        label: 'Get up on your knees and go toward it, along the wall.',
        visible: (s) => numFlag(s, 'ch3_heat') < 4,
        effect: (s) => {
          s.flags['ch3_at_annex'] = true;
          s.flags['ch3_left_floor'] = true;
          s.narrativeFeed.push(
            "You go. On your knees, along the wall, under the line of the teller counters. Nobody stops you. The man in the good coat watches you the way you'd watch someone walking into the sea. Alder follows you all the way to the corridor mouth with his eyes, and then looks at the carpet.",
          );
        },
        nextSceneId: 'ch3_fight',
      },
      {
        id: 'ch3_gale_front',
        label: "Shout toward the brass door: 'There's something in the back! Come in!'",
        effect: (s) => {
          s.flags['ch3_fight_lane'] = 'wait';
          s.flags['ch3_at_annex'] = false;
          s.flags['ch3_alley_open'] = true;
          s.narrativeFeed.push(
            '"There\'s something in the back!" It carries. The bullhorn doesn\'t stop. It finishes its sentence, a sentence about patience, and then says, "Please remain where you are," in the same level voice as before. Nobody comes. In the corridor, nobody turns.',
          );
        },
        nextSceneId: 'ch3_finish',
      },
    ],
  },

  // ── 18 · ch3_fight (LOCKED) ────────────────────────────────────────────────
  ch3_fight: {
    id: 'ch3_fight',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:51 a.m.',
    paragraphs: (s) => {
      const lines = [
        "You make it down the corridor on your knees, along the wall, past the break room, where there's a chair wedged under a door handle and a sound behind it that might be a woman praying. The Annex gate stands open. The seal Ines cut off lies on the floor in two pieces. Beyond the bars, the room isn't a room anymore. It's weather.",
        'Every folder on every shelf is in the air. They go past in a long, slow river, white paper and black oilcloth, sealed, numbered, all the same way, toward the gray door, which stands open on a rectangle of daylight with one person in it.',
        "She's in her thirties, in a gray windbreaker with reflective piping at the cuffs and a courier's bag swung round to her front. Ski goggles pushed up on her forehead. One hand on the door frame. The other out in front of her, palm flat, as if she were holding up a wall.",
        '"Put it down," she says. She\'s used to being heard down alleys. "Whatever it is. I\'ve got a pickup at eleven-fifty. I\'m always eleven-fifty."',
        "What she's holding up is standing in the middle of row three.",
        "Minutes ago it was a gray case and a laptop bag and a roll of canvas, carried by a woman who looked like a contractor late for a bid. It's been taken apart and put together again. Seven feet of gunmetal plate, wrapped at the joints in the orange tape linemen use, the serial plates ground to bright patches. There are no seams you can find. The case went into it the way a hand goes into a glove. You know who's inside because of the breathing, thin and metallic, and because the breathing is hers.",
        'Rafe is down behind a shelf with his arms over his head. Jory is on the floor with his back to the wall and his hands empty. His pistol lies a few feet from him, where the first gust put it, turning slowly on the concrete. Nobody is looking at it.',
        "The suit lifts an arm. It isn't a gesture. It's a sound, a transformer in a thunderstorm, and a bar of blue the width of a door goes across the room and hits the shelf beside the woman's head. The steel runs orange. She goes sideways, and the wind goes with her, one enormous slap, and the suit is carried back three steps into a rack, and the rack folds.",
        "They do it again. They do it again. There's no skill in it that you could follow. There are two people who each have one thing and are spending all of it. It lasts what your ears call a minute and the clock over the gate calls twenty seconds.",
        'Then it stops, the way a storm in a closet stops, all at once, because there is nothing left to push.',
        "The woman in the doorway is on her knees with one hand over her nose and blood between the fingers. The other hand is still held out flat, at nothing. There's no wind in it.",
        "The suit is kneeling in the aisle. Steam comes off it along the spine in sheets, and the cracks across the brow of the helm tick as they cool. Inside, Ines is coughing, thin and wet, and the helm won't come off her.",
        'Rafe comes out from behind the shelf. He doesn\'t go to the woman. He goes to Ines and gets down on both knees and puts his hands on the cracked plate as if it were a face. "Ines," he says. "Breathe. Ines. Breathe."',
        "Nobody has noticed you. Between the two of them, at the end of the aisle, there is a floor with a gun on it, and a room full of other people's secrets coming down like snow. You have one breath, and it's yours.",
      ];

      if (s.powerOrigin) {
        lines.push(ORIGIN_OPEN_MOMENT[s.powerOrigin]);
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_fight_wait',
        label: "Back out. Go back the way you came. This isn't yours.",
        effect: (s) => {
          s.flags['ch3_fight_lane'] = 'wait';
          s.flags['ch3_hero_state'] = 'wounded';
          s.flags['ch3_ines_state'] = 'escaped';
          s.flags['ch3_gus_state'] = 'escaped';
          s.flags['ch3_case41'] = 'crew';
          if (s.alignment.startingMotivation === 'protect_fairfield') {
            recordHiddenMemory(s, {
              id: 'ch3_fight_waited',
              subject: 'fairweather',
              category: 'neglect',
              visibility: 'secret',
              sentiment: 'uneasy',
              method: 'stealth',
              rumorChannels: [],
              summary: 'backed out of the Annex gate and left the wind courier kneeling across from the gunmetal suit',
              sceneId: 'ch3_fight',
              actNumber: CH3_ACT,
              chapterNumber: CH3_NUM,
            });
          }
          s.narrativeFeed.push(
            'You go back the way you came. It takes eleven seconds. Behind you a voice that isn\'t Ines\'s says "No—" and the transformer sound answers it, once, from much closer than it ought to be. You don\'t turn around. Later you will know that the sound was a person.',
          );
        },
        nextSceneId: 'ch3_finish',
      },
      {
        id: 'ch3_fight_help',
        label: 'Go to the woman in the doorway. Get her up and get her out.',
        effect: (s) => {
          s.flags['ch3_fight_lane'] = 'help';
          s.flags['ch3_hero_state'] = 'conscious';
          s.flags['ch3_hero_saw_player'] = true;
          s.flags['ch3_gus_state'] = 'escaped';
          s.flags['ch3_public_read'] = 'helper';
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 6,
            visibility: 'witnessed_public',
            sceneId: 'ch3_fight',
          });
          recordHiddenMemory(s, {
            id: 'ch3_hero_helped',
            subject: 'fairweather',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'vigilantism',
            rumorChannels: ['street'],
            summary: 'crossed the Annex aisle, shut down Ines’s overheated suit, and pulled Fairweather clear',
            sceneId: 'ch3_fight',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'From an ER curtain at Mercy, Fairweather tells a nurse that a stranger in the wrong room knew exactly where to hit the vents.',
          });
          s.narrativeFeed.push(
            'You cross the aisle on your knees. The woman\'s hand closes on your sleeve before you reach her. She doesn\'t ask who you are. "Her back," she says, through the blood. "The vents. They\'re what\'s hot." Then, because it\'s all she has left: "Please."',
            "You do it with what you have. The sound the suit makes isn't a death. It's a refrigerator being unplugged in an empty house. It goes quiet all at once, and the steam stops, and the thing in the aisle sits down on its own weight. Rafe doesn't fight you. He lets go of the helm and looks at his hands.",
          );
        },
        nextSceneId: 'ch3_finish',
      },
      {
        id: 'ch3_fight_spare',
        label: 'End it. Put them both down and leave them breathing.',
        effect: (s) => {
          s.flags['ch3_fight_lane'] = 'spare';
          s.flags['ch3_hero_state'] = 'unconscious';
          s.flags['ch3_ines_state'] = 'arrested';
          s.flags['ch3_gus_state'] = 'escaped';
          if (!boolFlag(s, 'ch3_masked')) {
            s.flags['ch3_rafe_knows_face'] = true;
          }
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 5,
            visibility: 'secret',
            sceneId: 'ch3_fight',
          });
          recordHiddenMemory(s, {
            id: 'ch3_hero_spared',
            subject: 'fairweather',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'neutral',
            method: 'vigilantism',
            rumorChannels: [],
            summary: 'dropped both Fairweather and Ines in the Annex and left them breathing',
            sceneId: 'ch3_fight',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'In the back of a transport van, Rafe sits with his wrists cuffed and keeps one face locked behind his eyes without speaking a word to Precinct One.',
          });
          s.narrativeFeed.push(
            "You go in low, between the two of them. It takes less than you'd think. Both go down the way anyone goes down who has already been spent, with something like relief. The woman slides along the frame and lies still with her eyes shut. The suit lowers itself the last foot, and the steam lets out one long breath, and the crack in the helm stops ticking. You find the pulse in the one neck you can reach. It's there.",
          );
        },
        nextSceneId: 'ch3_finish',
      },
      {
        id: 'ch3_fight_kill',
        label: "Pick up what's on the floor.",
        effect: (s) => {
          s.flags['ch3_fight_lane'] = 'kill';
          s.flags['ch3_hero_state'] = 'dead';
          s.flags['ch3_ines_state'] = 'dead';
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 8,
            visibility: 'secret',
            sceneId: 'ch3_fight',
          });
          recordHiddenMemory(s, {
            id: 'ch3_hero_killed',
            subject: 'fairweather',
            category: 'cruelty',
            visibility: 'secret',
            sentiment: 'negative',
            method: 'violence',
            rumorChannels: [],
            summary: 'ended Fairweather in the quiet back room of Great Lakes Trust',
            sceneId: 'ch3_fight',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'A courier bicycle leans untouched against the wet brick at the mouth of the Third Street alley long after the tape comes down.',
          });
          recordHiddenMemory(s, {
            id: 'ch3_crew_killed',
            subject: 'crew',
            category: 'cruelty',
            visibility: 'secret',
            sentiment: 'negative',
            method: 'violence',
            rumorChannels: [],
            summary: 'ended Ines, Rafe, and Jory in the Annex behind the vault',
            sceneId: 'ch3_fight',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'You pick up what\'s on the floor. It\'s warm from the air in here, and heavier than it looks. You\'ll think about that later. You don\'t hurry. Jory sees you first. He says "Hey—" and nothing after it.',
            "What happens next has an order. You won't remember the order, only that there was one. There are four sounds. The fifth is the wind, finishing, taking the last of itself out of the room, and the folders beginning to come down.",
          );
        },
        nextSceneId: 'ch3_finish',
      },
    ],
  },

  // ── 19 · ch3_finish (LOCKED) ───────────────────────────────────────────────
  ch3_finish: {
    id: 'ch3_finish',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:55 a.m.',
    paragraphs: (s) => {
      const lane = strFlag(s, 'ch3_fight_lane', 'wait');

      if (lane === 'help') {
        return [
          'Jory is already gone. He went past you while your hands were busy: a gray hoodie, a sob, a rectangle of daylight. Out in the alley an engine gunned and a tire said something brief to wet brick, and the sedan went up toward Fourth with two people in it. Neither looked back.',
          `The woman in the gray windbreaker has her back against the frame. She's breathing through her mouth. She counts you with her eyes: a stranger in the wrong room, on the right side. She doesn't ask your name.${boolFlag(s, 'ch3_masked') ? ` She looks at ${getCh3MaskLabel(s)} for a long moment and doesn't ask about that either.` : ''}`,
          '"Ines," says Rafe. It isn\'t to you. He\'s working at the latch of the helm with his fingers, and it won\'t give. "It fused. It\'s her air. It\'s—" He looks up. His mask is rolled to his forehead. He is a tired man in a work jacket, kneeling on a floor of paper. "Please."',
        ];
      }

      if (lane === 'spare') {
        return [
          "They're alive. You can see it in the three places you're looking: the woman's chest, the suit's vents, the long breath Rafe lets out.",
          'Jory is already gone. He went past you, a hoodie and a sob and a rectangle of daylight, and out in the alley an engine gunned and a sedan went up toward Fourth with two people in it. Neither looked back.',
          "The helm of the suit has let go on its own, the way a safe fails open. Ines is inside it, gray, breathing, her eyes shut. Rafe is kneeling beside her with his mask rolled up on his forehead. He looks at you. He isn't afraid, and that's worse.",
          '"You didn\'t have to," he says.',
        ];
      }

      if (lane === 'kill') {
        return [
          "It's quiet. It's a different quiet from the lobby's, one nobody is holding. Folders go on coming down for a while, one at a time, sealed, oilcloth, the last of a snow. A shelf settles. In the doorway the alley's hot noon lies on a floor that has no one standing on it.",
          "There were five of you in this room. You're the one still standing.",
          'Behind the break room door, a woman\'s voice says, "Hello?" And then, a little louder: "Hello? Is it—is it over?" It is the voice of someone who has heard all of it through a wall and doesn\'t know what she heard.',
        ];
      }

      // wait lane
      return [
        boolFlag(s, 'ch3_at_annex')
          ? "You are back on the carpet beside Alder before you've finished deciding to be."
          : "You haven't moved from the carpet.",
        'The building does what it does, in pieces, through the walls. A shelf gives way. The transformer sound, once, from very far. Something heavy meeting steel, and a long gap, and then a smaller sound that you hope was a folder.',
        'Then a cart\'s wheel, and a man\'s voice at the far end of the corridor, not loud, talking to himself: "Leave her. Leave her. She\'s breathing. Move."',
        "Behind the break room door someone starts to cry, because she has heard the word breathing and doesn't know whom it was about.",
      ];
    },
    choices: [
      // Wait lane continue
      {
        id: 'ch3_finish_wait_continue',
        label: 'Continue.',
        visible: (s) => strFlag(s, 'ch3_fight_lane', 'wait') === 'wait',
        effect: (s) => {
          s.flags['ch3_hero_state'] = 'wounded';
          s.flags['ch3_ines_state'] = 'escaped';
          s.flags['ch3_gus_state'] = 'escaped';
          s.flags['ch3_case41'] = 'crew';
        },
        nextSceneId: 'ch3_exit',
      },
      // Help lane choices
      {
        id: 'ch3_help_helm',
        label: 'Open the helm. Use what you have.',
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'help',
        effect: (s) => {
          s.flags['ch3_ines_state'] = 'arrested';
          s.flags['ch3_case41'] = 'p1';
          recordHiddenMemory(s, {
            id: 'ch3_ines_helm',
            subject: 'ines',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'vigilantism',
            rumorChannels: [],
            summary: 'pried open Ines’s fused suit helm in the Annex so she could breathe',
            sceneId: 'ch3_finish',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "It takes a minute and a half and something you shouldn't have been able to do. The helm comes away with a sound like a lid off a jar. Ines's face is gray and wet and furious and alive. She coughs herself nearly inside out. Rafe holds her head and doesn't say thank you. He looks at you the way he'd look at a bill.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      {
        id: 'ch3_help_case',
        label: 'Take the oilcloth case from her bag first. Then the helm.',
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'help',
        effect: (s) => {
          s.flags['ch3_ines_state'] = 'arrested';
          s.flags['ch3_case41'] = 'player';
          addCh3Attention(s, 3);
          recordHiddenMemory(s, {
            id: 'ch3_ines_helm',
            subject: 'ines',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'neutral',
            method: 'vigilantism',
            rumorChannels: [],
            summary: 'opened Ines’s fused helm after taking case 41 from her laptop bag',
            sceneId: 'ch3_finish',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          recordHiddenMemory(s, {
            id: 'ch3_case41_taken',
            subject: 'serrano_custody',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'took shelf 41’s oilcloth case out of Ines’s bag before Precinct One entered',
            sceneId: 'ch3_finish',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Case 41 is missing from the Annex inventory, and nobody in Precinct One writes down who walked out carrying it.',
          });
          s.narrativeFeed.push(
            "The bag is under the plates, where she put it. The oilcloth case is lighter than it should be for what it has cost. You put it in your own bag, under the binder, without looking at Rafe, and then you do the helm, because you said you would. He watches both. He doesn't stop either.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      {
        id: 'ch3_help_go',
        label: "Go. You've done what you came to do.",
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'help',
        effect: (s) => {
          s.flags['ch3_ines_state'] = 'critical';
          s.flags['ch3_case41'] = 'p1';
          recordHiddenMemory(s, {
            id: 'ch3_ines_left',
            subject: 'ines',
            category: 'neglect',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'walked out while Rafe fought to pry open Ines’s fused helm',
            sceneId: 'ch3_finish',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You go. Behind you Rafe is working at a latch with both hands, saying her name in a level voice. You don't hear how it ends.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      // Spare lane choices
      {
        id: 'ch3_spare_go',
        label: "Go back to the floor. That's all you did.",
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'spare',
        effect: (s) => {
          s.flags['ch3_case41'] = 'p1';
          s.narrativeFeed.push('You go. Behind you Rafe says nothing, and goes on saying it.');
        },
        nextSceneId: 'ch3_p1_enters',
      },
      {
        id: 'ch3_spare_case',
        label: "Take the oilcloth case from Ines's bag. Rafe is watching.",
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'spare',
        effect: (s) => {
          s.flags['ch3_case41'] = 'player';
          addCh3Attention(s, 3);
          recordHiddenMemory(s, {
            id: 'ch3_case41_taken',
            subject: 'serrano_custody',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'took shelf 41’s oilcloth case out of Ines’s bag while Rafe watched from the floor',
            sceneId: 'ch3_finish',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
            rippleEcho:
              'Rafe watched you tuck case 41 under your binder and muttered only that whoever owns it will find you before he does.',
          });
          s.narrativeFeed.push(
            'He watches you do it. He doesn\'t move to stop you. He moves the hand that was on her helm to her shoulder, as if to say he has only the one hand to spare. The case goes under your binder. "Whoever you are," he says, to the floor, "they\'ll find you before I do."',
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      {
        id: 'ch3_spare_run',
        label: 'Tell him to run. Now, while he can.',
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'spare',
        effect: (s) => {
          s.flags['ch3_case41'] = 'p1';
          recordHiddenMemory(s, {
            id: 'ch3_rafe_stays',
            subject: 'rafe',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'neutral',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'offered Rafe the alley door and watched him refuse to leave Ines behind',
            sceneId: 'ch3_finish',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"Go," you say. "There\'s a door." He looks at the door, and at you, and at the woman whose head is in his hands. "No," he says, almost politely. "I don\'t leave her." It\'s the first thing you\'ve heard him say that wasn\'t part of a plan.',
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      // Kill lane continue
      {
        id: 'ch3_finish_kill_continue',
        label: 'Continue.',
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'kill',
        nextSceneId: 'ch3_staging',
      },
    ],
  },

  // ── 20 · ch3_staging (LOCKED · KILL LANE) ──────────────────────────────────
  ch3_staging: {
    id: 'ch3_staging',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:56 a.m.',
    paragraphs: () => [
      "The room has stopped being the thing it was. It's a scene now, which is something a stranger reads. In a few minutes people will come down this corridor with flashlights and professional faces, and they will read it start to finish, left to right, the way anyone reads a page. Whatever it says will be what happened.",
      "You know what's in it. Nobody else does. That is the whole of your advantage, and it has a clock on it.",
      "On the floor by Ines's belt a radio says a name in a very small voice. Rafe. Rafe. Rafe, talk to me. It stops. It starts again.",
      'Four minutes. Perhaps five.',
    ],
    choices: [
      {
        id: 'ch3_stg_duel',
        label:
          "Make it a fight between two. The wind woman and the suit, each other's end. The crew caught in it.",
        effect: (s) => {
          const div = getLdiDivision(s);
          const bonus = div === 'ldi_security' || div === 'ldi_risk' ? 1 : 0;
          s.flags['ch3_staging'] = Math.min(3, 2 + bonus);
          s.flags['ch3_staging_choice'] = 'duel';
          recordHiddenMemory(s, {
            id: 'ch3_staging',
            subject: 'p1',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'forensics',
            rumorChannels: [],
            summary: 'staged the Annex back room to read like a mutual duel between the courier and the suit',
            sceneId: 'ch3_staging',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "It takes four minutes and the discipline of someone doing arithmetic. The suit goes where the blast would have put it. The pistol goes into the hand that would have held it, with fewer rounds in it than it started with; you counted as you went, without meaning to. You wedge a shelf. You move a boot. You open the gray door a little wider, so that the wind could have gone out of it. You don't look at anyone's face. When you stand at the gate and read the room from the aisle, it reads: a woman on a bicycle came in through the wrong door, and the people in the room did what frightened people do, and it all went one way. It's a good story. It isn't a perfect one. There isn't a perfect one.",
          );
        },
        nextSceneId: 'ch3_gus',
      },
      {
        id: 'ch3_stg_panic',
        label: 'Make it a panic. The kid fired. Everything after follows from that.',
        effect: (s) => {
          const div = getLdiDivision(s);
          const bonus = div === 'ldi_security' || div === 'ldi_risk' ? 1 : 0;
          s.flags['ch3_staging'] = Math.min(3, 1 + bonus);
          s.flags['ch3_staging_choice'] = 'panic';
          addCh3Heat(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_staging',
            subject: 'p1',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'forensics',
            rumorChannels: [],
            summary: 'staged the Annex to read like Jory panicked and set off a shootout',
            sceneId: 'ch3_staging',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "It's simpler, and it takes two minutes. A pistol and a young man who had been told it was empty. A woman in the doorway. A suit that did what it was built to do when somebody fired at it. It costs less, and it holds less. A person who reads it twice will start to ask who was standing where.",
          );
        },
        nextSceneId: 'ch3_gus',
      },
      {
        id: 'ch3_stg_leave',
        label: "Arrange nothing. Take what you're taking and go.",
        effect: (s) => {
          const div = getLdiDivision(s);
          const bonus = div === 'ldi_security' || div === 'ldi_risk' ? 1 : 0;
          s.flags['ch3_staging'] = bonus;
          s.flags['ch3_staging_choice'] = 'leave';
          addCh3Heat(s, 2);
          s.narrativeFeed.push(
            "You leave the room as it is. It has no author. It has four people, a suit, a floor of paper and a gray door, and whoever reads it will supply the rest from whatever they already believe. You think that's probably Precinct One's job. You wonder, briefly, whether it's yours.",
          );
        },
        nextSceneId: 'ch3_gus',
      },
    ],
  },

  // ── 21 · ch3_gus (LOCKED · KILL LANE) ──────────────────────────────────────
  ch3_gus: {
    id: 'ch3_gus',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:58 a.m., the alley',
    paragraphs: () => [
      "You go out the way the wind came in, because it's the only way to look at the one loose thing.",
      'The alley is wet brick and hot garbage, and for the first time you can see what the wind did out here. A dumpster has walked six feet on its own and sits crooked across the mouth toward Third. The tan sedan has lost its back door. It lies a few yards off on the pavement, folded like a leaf.',
      "The old man is sitting on the ground beside the front wheel with both hands over his ears. He is sixty, and he has the look of someone who has waited at a lot of curbs and never once been told what was in the trunk. The radio on the dashboard is saying a name. He's not answering it.",
      "He looks up at you and then past you, at the gray door, standing open on a room that has gone quiet. He's heard the quiet. He knows what that quiet is.",
      '"Rafe?" he says. It isn\'t a question the way he says it.',
    ],
    choices: [
      {
        id: 'ch3_gus_let',
        label: 'Step aside. Let him get in the car.',
        effect: (s) => {
          s.flags['ch3_gus_state'] = 'escaped';
          s.flags['ch3_gus_saw_player'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_gus_let',
            subject: 'gus',
            category: 'mercy',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'stealth',
            rumorChannels: [],
            summary: 'stepped aside in the Third Street alley and let the driver Gus leave alive',
            sceneId: 'ch3_gus',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "He gets up in two stages. He looks at your face, and then at the sedan with no back door, and then, with great dignity, he gets in and drives it up the alley with a long wounded scrape of metal. He doesn't hurry. At the corner he turns left, onto Fourth. He doesn't look back.",
          );
        },
        nextSceneId: 'ch3_spoils',
      },
      {
        id: 'ch3_gus_talk',
        label: "Crouch beside him. 'They're gone. Go home. You were never here.'",
        effect: (s) => {
          s.flags['ch3_gus_state'] = 'escaped';
          s.flags['ch3_gus_saw_player'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_gus_told',
            subject: 'gus',
            category: 'mercy',
            visibility: 'secret',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'told the old driver Gus to go home and let him drive away from the alley',
            sceneId: 'ch3_gus',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            '"You were never here," you say. He looks at you for a long time. "Son," he says, "I\'ve never been anywhere." It\'s the most honest sentence you\'ve heard all day. He gets to his feet and into the car and drives away with his hands at ten and two.',
          );
        },
        nextSceneId: 'ch3_spoils',
      },
      {
        id: 'ch3_gus_end',
        label: 'Finish it. He saw you come out of that door.',
        effect: (s) => {
          s.flags['ch3_gus_state'] = 'dead';
          addCh3Heat(s, 1);
          if (strFlag(s, 'ch3_staging_choice') !== 'duel') {
            s.flags['ch3_staging'] = Math.max(0, numFlag(s, 'ch3_staging') - 1);
          }
          recordHiddenMemory(s, {
            id: 'ch3_gus_ended',
            subject: 'gus',
            category: 'cruelty',
            visibility: 'secret',
            sentiment: 'negative',
            method: 'violence',
            rumorChannels: [],
            summary: 'ended the old driver Gus in the alley and placed him beneath the folded car door',
            sceneId: 'ch3_gus',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "He doesn't run. It's what you'll keep: that he didn't. He looks at the door, and then at you, and then at the sky over the alley, a narrow strip of an ordinary day. It takes very little. You put him where the wind would have put him, under the folded door, against the crooked dumpster, with the sedan's front wheel against his shoulder. It will look like what the alley did.",
          );
        },
        nextSceneId: 'ch3_spoils',
      },
    ],
  },

  // ── 22 · ch3_spoils (LOCKED · KILL LANE) ───────────────────────────────────
  ch3_spoils: {
    id: 'ch3_spoils',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:59 a.m.',
    paragraphs: () => [
      "You come back in the way you left. The cart is where Rafe left it, in the vault corridor outside the Annex gate, neat as bricks. Ines's bag lies under what's left of the suit. In the bag, under the tools, is an oilcloth case with a shelf number on its face.",
      'You have maybe three minutes before the room starts to belong to other people.',
      "You're going to leave with something or you're going to leave with nothing, and either one is a decision.",
    ],
    choices: [
      {
        id: 'ch3_spoils_all',
        label: 'The case, and as much of the cart as the bag will hold.',
        effect: (s) => {
          s.flags['ch3_take'] = 3;
          s.flags['ch3_case41'] = 'player';
          addCh3Attention(s, 3);
          addCh3Heat(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_case41_taken',
            subject: 'serrano_custody',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'took shelf 41’s oilcloth case out of Ines’s bag',
            sceneId: 'ch3_spoils',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          recordHiddenMemory(s, {
            id: 'ch3_spoils_taken',
            subject: 'bank',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'packed banded Great Lakes Trust armored-delivery stacks into your bag',
            sceneId: 'ch3_spoils',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You work fast and without elegance. Banded stacks go into the bag until the bag won't close, and then go in again. The case goes on top, wrapped in your jacket. It's more than every number on this week's emails, added together. It's a weight you feel in your ribs, in your arms, in your knees.",
          );
        },
        nextSceneId: 'ch3_stash',
      },
      {
        id: 'ch3_spoils_cash',
        label: "The cash. Leave the case in Ines's bag. It isn't yours.",
        effect: (s) => {
          s.flags['ch3_take'] = 3;
          s.flags['ch3_case41'] = 'p1';
          addCh3Heat(s, 1);
          recordHiddenMemory(s, {
            id: 'ch3_spoils_taken',
            subject: 'bank',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'packed banded Great Lakes Trust cash stacks into your bag and left case 41 behind',
            sceneId: 'ch3_spoils',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You take the cash and leave the case where it is. Somebody will want it back, and you've decided you'd rather they find it than look for it. The stacks are neat as bricks and exactly as heavy.",
          );
        },
        nextSceneId: 'ch3_stash',
      },
      {
        id: 'ch3_spoils_case',
        label: "The case. Leave the cash. It isn't what this was for.",
        effect: (s) => {
          s.flags['ch3_take'] = 0;
          s.flags['ch3_case41'] = 'player';
          addCh3Attention(s, 3);
          recordHiddenMemory(s, {
            id: 'ch3_case41_taken',
            subject: 'serrano_custody',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'took only shelf 41’s oilcloth case and left the armored cash cart untouched',
            sceneId: 'ch3_spoils',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "The case is lighter than the cart and it costs a great deal more. You don't open it. It sits against your ribs like something that is still warm.",
          );
        },
        nextSceneId: 'ch3_stash',
      },
      {
        id: 'ch3_spoils_none',
        label: 'Nothing. Go back to the floor with empty hands.',
        effect: (s) => {
          s.flags['ch3_take'] = 0;
          s.flags['ch3_case41'] = 'p1';
          s.flags['ch3_stash'] = 'none';
          s.narrativeFeed.push(
            "You leave all of it. In four minutes the people who come will find a cart of cash and an oilcloth case in a laptop bag and the dead and a story, and they'll take the story. That's a decision too.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
    ],
  },

  // ── 23 · ch3_stash (LOCKED · KILL LANE) ────────────────────────────────────
  ch3_stash: {
    id: 'ch3_stash',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '12:00 p.m.',
    paragraphs: (s) => {
      const safetyNote =
        getLdiDivision(s) === 'ldi_safety'
          ? " You read the evacuation map this morning. It's the sub-basement hatch. Someone has been told not to open it, and has complied."
          : '';
      return [
        'A bag is the one thing everybody in the building is going to look at today. You have to put it somewhere before somebody asks you to put it down.',
        `On the corridor floor at the foot of the Annex gate there's a steel hatch you walked past and didn't register: a flush ring, a yellow sticky note slapped across the handle, the kind of note one maintenance man leaves for another.${safetyNote}`,
        "Out through the gray door there's a dumpster, and nobody at the far end of the alley.",
        "Or there's the bag, and your shoulder, and your face, and the lieutenant.",
      ];
    },
    choices: [
      {
        id: 'ch3_stash_carry',
        label: 'Carry it. In the bag, under the binder, the way a person carries lunch.',
        effect: (s) => {
          s.flags['ch3_stash'] = 'carry';
          s.narrativeFeed.push(
            "You zip it. It's the heaviest thing you've ever carried that looked like nothing.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      {
        id: 'ch3_stash_hatch',
        label: 'The hatch. Down, shut it, put the note back.',
        visible: (s) => boolFlag(s, 'ch3_in_bank'),
        effect: (s) => {
          s.flags['ch3_stash'] = 'hatch';
          s.flags['ch3_hatch_cache'] = true;
          s.narrativeFeed.push(
            "It's a six-foot drop into a dry concrete space that smells of old paper and rust. The bag goes down on its side. The hatch closes with a sound you'll hear again when you try to sleep. You press the yellow note back flat.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      {
        id: 'ch3_stash_alley',
        label: 'Out the gray door. Behind the dumpster. Come back for it.',
        effect: (s) => {
          s.flags['ch3_stash'] = 'alley';
          s.flags['ch3_alley_cache'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_alley_cache',
            subject: 'bank',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'stashed the bag behind the Third Street alley dumpster under a broken pallet',
            sceneId: 'ch3_stash',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You prop the gray door with a folder and put the bag in the angle behind the dumpster, under a broken pallet, and you do not give yourself time to count how many ways that's a mistake.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
    ],
  },

  // ── 24 · ch3_exit (LOCKED · WAIT LANE) ─────────────────────────────────────
  ch3_exit: {
    id: 'ch3_exit',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:56 a.m.',
    onEnter: (s) => {
      s.flags['ch3_alley_open'] = true;
    },
    paragraphs: (s) => {
      const lines = [
        "You don't see them go. You hear it, down the corridor: a cart's wheels on concrete, a latch, a heavy door, and a sound like daylight being let in. Nobody needs the code now. Whatever opened that gray door did it from the other side.",
        '"Thank you, ma\'am," says the big man, to the break room door, in a low and very tired voice. Behind it, someone begins to cry because she has been thanked.',
        'Out front, on Third, the bullhorn is still counting.',
        'Nobody has come around the back.',
      ];

      if (numFlag(s, 'ch3_heat') >= 4) {
        lines.push(
          'Outside the brass door, officers have stacked behind their cruisers; nobody inside can get near the front glass without drawing a rifle barrel.',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'ch3_exit_tell',
        label: "Go to the front. Tell the lieutenant: 'They went out the back. The alley.'",
        visible: (s) => numFlag(s, 'ch3_heat') < 4,
        effect: (s) => {
          s.flags['ch3_told_p1_alley'] = true;
          s.flags['ch3_alley_open'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_alley_told',
            subject: 'p1',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'persuasion',
            rumorChannels: ['precinct'],
            summary: 'shouted through the brass door that the crew went out the back alley while Precinct One did not move',
            sceneId: 'ch3_exit',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'You cross the lobby with your hands open and shout it at the brass door. It carries. A pause. The bullhorn says, "Thank you. Stay where you are." That\'s all. Nobody moves toward the alley. You will think about that for a long time.',
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      {
        id: 'ch3_exit_follow',
        label: 'Go down the corridor and through the Annex, to the gray door.',
        effect: (s) => {
          s.flags['ch3_followed_alley'] = true;
          s.flags['ch3_saw_hero'] = true;
          s.flags['ch3_left_floor'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_hero_passed',
            subject: 'fairweather',
            category: 'neglect',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'stealth',
            rumorChannels: [],
            summary: 'walked past the injured woman in the gray windbreaker by the Annex doorway to look into the alley',
            sceneId: 'ch3_exit',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You go along the wall. The Annex is a riverbed after a flood: folders in drifts, a rack folded flat, orange tape scorched on the concrete. By the gray door someone is lying against the frame. A gray windbreaker, reflective piping at the cuff, a hand open on the floor. Alive, you think. You don't check. You tell yourself there isn't time.",
          );
        },
        nextSceneId: 'ch3_alley',
      },
      {
        id: 'ch3_exit_stay',
        label: "Stay with Hana's chair and the others. Keep everyone calm until they come in.",
        effect: (s) => {
          recordHiddenMemory(s, {
            id: 'ch3_floor_calm',
            subject: 'hana',
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'stayed on the bank floor keeping the hostages steady until Precinct One opened the doors',
            sceneId: 'ch3_exit',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You sit down on the carpet beside Hana's empty chair. You don't say much. You don't have to. Alder is humming again.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
    ],
  },

  // ── 25 · ch3_alley (LOCKED · WAIT LANE) ────────────────────────────────────
  ch3_alley: {
    id: 'ch3_alley',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:57 a.m., the alley',
    paragraphs: () => [
      "The sedan is at the end of the alley with its engine running and one back door off its hinges. The old man behind the wheel doesn't turn his head.",
      "The big man has the mask rolled up to his forehead. He is carrying nothing now. He looks, in daylight, like what he is: a tired man who has done this for a long time and is not pleased to find that it is still hard. Ines is in the back seat with the laptop bag on her knees and one arm held away from her body, and a smell of hot metal coming off her that has nothing to do with the day. The suit is back in the bag. The young man gets in the front, because he's the youngest, and the oldest is driving.",
      'The man in the gray suit is gone.',
      "Rafe sees you in the doorway with your hands where he can see them. He doesn't raise his voice.",
      '"Go back inside, kid."',
      '"Who\'s in your ear?" you say.',
      "You didn't plan it. It's the thing that's been under all the others. He looks at you for as long as the sedan's engine takes to turn over.",
      '"Nobody you want to know," he says. Then, after a moment, in a different voice: "Not any more, anyway." It\'s an honest answer. He pulls the mask down. He gets in.',
      "The sedan goes up the alley at the speed of a thing that isn't in a hurry. At the corner it turns left, onto Fourth, and is a tan blur and then nothing. Behind you the gray door stands open on a room full of paper and a woman lying against the frame, and nobody has taken the trouble to close it.",
    ],
    choices: [
      {
        id: 'ch3_alley_plate',
        label: "Read the plate. Say it to yourself until it's a song.",
        effect: (s) => {
          s.flags['ch3_plate_partial'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_alley_plate',
            subject: 'crew',
            category: 'coverup',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'forensics',
            rumorChannels: [],
            summary: 'memorized four of the six characters on the tan sedan’s license plate in the Third Street alley',
            sceneId: 'ch3_alley',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            "You get four of the six characters. It's enough to be dangerous. You say them again and again, under your breath, like something said in a hospital waiting room.",
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
      {
        id: 'ch3_alley_back',
        label: "Go back inside. Don't carry any of it.",
        effect: (s) => {
          s.narrativeFeed.push(
            'The door is still open. You walk through it and pull it to behind you, and the sound it makes is a small, final one.',
          );
        },
        nextSceneId: 'ch3_p1_enters',
      },
    ],
  },

  // ── 26 · ch3_p1_enters (LOCKED · UNLOCKS AFTER THIS NODE) ──────────────────
  ch3_p1_enters: {
    id: 'ch3_p1_enters',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '12:04 p.m.',
    onEnter: (s) => {
      const lane = strFlag(s, 'ch3_fight_lane', 'wait');
      s.flags['ch3_public_read'] = lane === 'help' ? 'helper' : 'unseen';

      const carrying = strFlag(s, 'ch3_stash') === 'carry';
      const searched =
        carrying &&
        (numFlag(s, 'ch3_heat') >= 3 ||
          boolFlag(s, 'ch3_masked') ||
          boolFlag(s, 'ch3_left_floor'));
      if (searched && !boolFlag(s, 'ch3_bag_seized')) {
        s.flags['ch3_bag_seized'] = true;
        s.flags['ch3_stash'] = 'seized';
        s.flags['ch3_case41'] = 'p1';
        setCh3AttentionAtLeast(s, 4);
      }
    },
    paragraphs: (s) => {
      const heat = numFlag(s, 'ch3_heat');
      const harm = numFlag(s, 'ch3_harm');
      const lane = strFlag(s, 'ch3_fight_lane', 'wait');
      const staging = numFlag(s, 'ch3_staging');
      const masked = boolFlag(s, 'ch3_masked');
      const costume = getCh3MaskLabel(s);

      const lines = [
        'Precinct One comes in the way a weather front comes in.',
        "The brass door opens. Two officers, then six, then more than you can count, in a spread that has clearly been drilled. A lieutenant, fifty, with a kindly, immovable face, walks in last. He doesn't hurry. He stands in the middle of the lobby with his hands on his belt and looks at the carpet, the ceiling tile, the gray door at the end of the corridor, which is open, and the eighteen people on the floor who are, every one of them, fine.",
        '"Anybody hurt?" he says. It\'s a courteous question, with an answer he already has.',
      ];

      if (heat >= 4) {
        lines.push(
          `They don't come in slowly. They come in with their shoulders. A man in a good coat is put against the wall by an officer who has mistaken him for something else. There's a short, ugly sound. A woman cries out.${harm < 2 ? " It isn't much. It isn't nothing." : ''}`,
        );
      }

      if (lane === 'wait') {
        lines.push(
          'Two paramedics go down the corridor at a trot with a stretcher and come back slower. Under the blanket there\'s a gray windbreaker, reflective piping at the cuff, a hand hanging off the edge. "She\'s alive," a paramedic says, to no one. "Collarbone. Head." The lieutenant says "Good," and makes it sound like a detail.',
        );
      } else if (lane === 'help' || lane === 'spare') {
        lines.push(
          `They bring them out one at a time. A woman in a gray windbreaker on a stretcher, blood dried to her chin, eyes shut. A second stretcher with a woman in a dented gray shell that's been cut open down the front. A big man in a work jacket walks between two officers in handcuffs, a black mask in his hand. He doesn't look at the floor. He looks once at you, and away.${masked ? ` He looks at ${costume}, and away.` : " It's enough."}`,
        );
      } else if (lane === 'kill') {
        const gusDead = strFlag(s, 'ch3_gus_state') === 'dead';
        const readLine =
          staging >= 2
            ? ' The officer adds, in the voice of someone reading a note: "Looks like they killed each other."'
            : staging === 1
              ? ' The officer adds, in the voice of someone reading a note: "Looks like the kid started it."'
              : " Nobody says what it looks like. That's its own kind of answer.";
        lines.push(
          `An officer comes out of the corridor and doesn't say anything to the lieutenant. He says it to the floor. "Four," he says. "In the back."${gusDead ? ' "And one in the alley."' : ''} The room makes a sound, a low, whole-room sound. The old woman with the cart says "Oh, no," and puts her bread down.${readLine} The lieutenant nods, as if in some sense it had been a delivery. "Rack three," he says, almost to himself. "Forty-one."`,
        );
      }

      if (masked) {
        lines.push(
          `An officer's gun finds you before his eyes do. ${costume.charAt(0).toUpperCase() + costume.slice(1)} is a thing the room has no word for. "Hands," he says, and then, "Take it off."`,
        );
      } else {
        lines.push(
          'Nobody looks at you. You are one of a crowd of people with their hands on their heads, being counted.',
        );
      }

      if (boolFlag(s, 'ch3_bag_seized')) {
        lines.push(
          'An officer asks you to open the bag. The lieutenant, who has been looking at the ceiling, looks at the bag. He doesn\'t say anything. He lifts one hand, and a man in a gray suit who was not in the room a minute ago comes through the brass door and takes it from the officer without opening it. He doesn\'t look at you. "Thank you, sir," the lieutenant says. It takes eleven seconds. You are not arrested. You are not even written down. You sit down on the carpet with your hands empty, and you are cold in a way that isn\'t the air.',
        );
      }

      lines.push(
        "You can see the lieutenant's face from here. It has the calm of a man who is not surprised by the room he's in.",
        "A paramedic is working on Alder's knee. Hana is sitting on a window ledge with a blanket on her shoulders; they let her out of the break room first. The old woman with the cart has been given a chair, and is eating something out of a paper bag, because it's lunchtime.",
        'No one has gone round to the alley. You can see the gray door from here. It has a smear of something on the handle.',
      );

      return lines;
    },
    choices: [
      {
        id: 'ch3_p1_comply',
        label: 'Do what they say. Keep your hands up. Answer when asked.',
        effect: (s) => {
          s.narrativeFeed.push(
            "They count you. They take your ID. They sit you on a chair. It's all very polite, and at no point does anyone look at the gray door.",
          );
        },
        nextSceneId: 'ch3_statement',
      },
      {
        id: 'ch3_p1_ask',
        label: "Ask the lieutenant, plainly: 'Why isn't anyone watching the back door?'",
        effect: (s) => {
          s.flags['ch3_p1_questioned'] = true;
          recordHiddenMemory(s, {
            id: 'ch3_p1_alley_question',
            subject: 'p1',
            category: 'deception',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'persuasion',
            rumorChannels: ['precinct'],
            summary: 'asked the Precinct One lieutenant in front of the lobby why nobody was watching the alley door',
            sceneId: 'ch3_p1_enters',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'The lieutenant turns his head. For a moment his face does a thing it was not designed to do. Then he smiles. "Sir," he says, "we have the building." It\'s the kind of answer you could play back for hours. He does not say thank you. He does not say we\'ll look into it.',
          );
        },
        nextSceneId: 'ch3_statement',
      },
      {
        id: 'ch3_p1_mask',
        label: (s) => `Take ${getCh3MaskLabel(s)} off. Slowly. Say who you are.`,
        visible: (s) => boolFlag(s, 'ch3_masked'),
        effect: (s) => {
          s.flags['ch3_unmasked_at_p1'] = true;
          s.flags['ch2_exposure'] = Math.min(3, numFlag(s, 'ch2_exposure') + 1);
          recordHiddenMemory(s, {
            id: 'ch3_exposure_costume',
            subject: 'p1',
            category: 'deception',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            method: 'persuasion',
            rumorChannels: ['precinct'],
            summary: 'unmasked slowly in front of Precinct One officers inside Great Lakes Trust',
            sceneId: 'ch3_p1_enters',
            actNumber: CH3_ACT,
            chapterNumber: CH3_NUM,
          });
          s.narrativeFeed.push(
            'You lift it away and stand with your face bare to a room of guns. Someone says "Jesus." Someone else says "That\'s—" and stops. The lieutenant doesn\'t. He looks at you for a very long moment. "Thank you," he says. "That\'s helpful." It isn\'t. It\'s very much the opposite.',
          );
        },
        nextSceneId: 'ch3_statement',
      },
    ],
  },
};
