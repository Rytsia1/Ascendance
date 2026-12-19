import type { SceneNode } from '../../../../types/scene';
import { buildPostDefeatChoices } from '../../../../engine/combat';
import { recordHiddenMemory } from '../../../../engine/memory';
import { addSkill, fairAdd, recordAlignmentAction } from '../../../../engine/stats';
import { boolFlag, strFlag } from '../chapter2/rescueEngine';
import {
  CH3_ACT,
  CH3_NUM,
  CH3_TITLE,
  addCh3Harm,
  addCh3Heat,
} from './midtownEngine';

function applyFailForwardHp(state: import('../../../../types/gameState').GameState): void {
  state.hp = Math.max(8, Math.round(state.maxHp * 0.25));
}

export const CHAPTER3_COMBAT_SCENES: Record<string, SceneNode> = {
  // ── LOBBY BRAWL (ch3_jory -> Rafe) ─────────────────────────────────────────
  ch3_jory_combat: {
    id: 'ch3_jory_combat',
    mode: 'combat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:43 a.m. — Lobby Clash vs. Rafe',
    paragraphs: (s) => [
      boolFlag(s, 'ch3_hijack_attempted')
        ? `The entire lobby freezes as ${s.civilian.alias} steps off the carpet to hijack the job in plain sight. Jory stumbles backward—and Rafe drops into a heavy fighting stance to defend his crew!`
        : boolFlag(s, 'ch3_lobby_ambush_edge')
          ? 'You explode across the lobby floor faster than Jory can pull the trigger, knocking his aim wide—and Rafe charges straight into your path to stop you from ending the robbery right here!'
          : 'You come off the carpet fast, lunging for Jory’s shaking wrist before the pistol can settle on Alder—and Rafe steps cleanly into the lane between you, big as a doorframe and already moving.',
    ],
    combat: {
      enemyId: 'rafe_enforcer',
      initialHpFraction: (s) => (boolFlag(s, 'ch3_lobby_ambush_edge') ? 0.8 : undefined),
      canSurrenderOrParley: true,
      victorySceneId: 'ch3_jory_combat_win',
      defeatSceneId: 'ch3_jory_combat_defeat',
      parleySceneId: 'ch3_jory_combat_parley',
    },
  },

  ch3_jory_combat_win: {
    id: 'ch3_jory_combat_win',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:43 a.m., the bank floor',
    onEnter: (s) => {
      s.flags['ch3_jory_handled'] = 'fight_win';
      s.flags['ch3_has_pistol'] = true;
      s.flags['ch3_rafe_beaten_lobby'] = true;
      addCh3Heat(s, 1);
      addSkill(s, 'fighting', 4);
      recordHiddenMemory(s, {
        id: 'ch3_jory_handled',
        subject: 'rafe',
        category: 'defiance',
        visibility: 'witnessed',
        sentiment: 'negative',
        method: 'violence',
        rumorChannels: ['street'],
        summary: 'dropped Rafe on the Great Lakes Trust carpet and kicked Jory’s loaded pistol loose',
        sceneId: 'ch3_jory_combat_win',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
        rippleEcho:
          'Leonard Alder remembers the sound of a forty-year-old heavy hitting the new-accounts desk hard enough to rattle the pens.',
      });
    },
    paragraphs: (s) => {
      const lines = [
        'Rafe hits the edge of the new-accounts desk hard enough to crack the laminate, sliding down onto one knee with a sharp wheeze. Behind him, Jory stumbles back over a velvet stanchion—the matte pistol skittering across the carpet straight to your boot.',
        'You scoop it up and tuck it into your waistband. The safety is off. The magazine is full.',
      ];
      if (boolFlag(s, 'rafe_knee_known')) {
        lines.push(
          'He favors his bad left knee as he pushes upright, glaring at you through the knit mask with cold, reluctant recalculation.',
        );
      }
      lines.push(
        'Before you can close the last six feet to Jory, a high, thin whine climbs out of the woman’s gray laptop bag at the wall panel—the sound of a capacitor waking up. "Stop," she says, flat and steady, one gloved hand resting inside the open zipper. "One more step and I drop the panel on everyone on this carpet."',
        'Eighteen customers lie flat between you and her. Alder shakes his head once from the floor—not now. You hold your ground as Rafe hauls himself back upright, breathing hard, and turns his eyes toward window two.',
      );
      return lines;
    },
    choices: [
      {
        id: 'ch3_jory_hijack_annex',
        label:
          'Press your dominance—step past the stunned crew and push straight down the vault corridor toward the Annex!',
        visible: (s) => boolFlag(s, 'ch3_hijack_attempted'),
        hint: { kind: 'path', label: 'Villain Hijack · Seize the Annex & Vault Directly' },
        effect: (s) => {
          s.flags['ch3_at_annex'] = true;
          s.flags['ch3_left_floor'] = true;
          s.flags['ch3_hijack_control'] = true;
        },
        nextSceneId: 'ch3_fight',
      },
      {
        id: 'ch3_jory_win_continue',
        label: 'Hold the floor and watch where she looks next.',
        nextSceneId: 'ch3_cardigan',
      },
    ],
  },

  ch3_jory_combat_defeat: {
    id: 'ch3_jory_combat_defeat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:43 a.m., the bank floor',
    onEnter: (s) => {
      applyFailForwardHp(s);
      s.flags['ch3_jory_handled'] = 'fight_loss';
      s.flags['ch3_jory_fired'] = true;
      addCh3Heat(s, 2);
      addCh3Harm(s, 1);
      recordHiddenMemory(s, {
        id: 'ch3_jory_handled',
        subject: 'rafe',
        category: 'defiance',
        visibility: 'witnessed',
        sentiment: 'uneasy',
        method: 'violence',
        rumorChannels: [],
        summary: 'rushed Rafe on the bank floor, got slammed back onto the carpet, and set off a ceiling shot from Jory',
        sceneId: 'ch3_jory_combat_defeat',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
      });
    },
    paragraphs: () => [
      'Rafe catches your shoulder in close quarters and drives you straight back across the carpet into the teller barrier. Your ribs ring like a struck rail, breath gone all at once.',
      'In the scramble behind him, Jory flinches and fires.',
      'The round punches straight into the acoustic tile overhead. Gray dust rains down over the lobby as every customer flattens into the carpet. "I didn’t—I didn’t—" Jory chokes out before Rafe crosses three strides and wrenches the pistol out of his fingers.',
      'Nobody is hit. You taste copper and stay on one knee as the room settles into a tight, ringing silence—and every wire in the building has already heard the shot.',
    ],
    choices: [
      {
        id: 'ch3_jory_defeat_continue',
        label: 'Catch your breath on the carpet.',
        nextSceneId: 'ch3_cardigan',
      },
    ],
  },

  ch3_jory_combat_parley: {
    id: 'ch3_jory_combat_parley',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:43 a.m., the bank floor',
    onEnter: (s) => {
      s.flags['ch3_jory_handled'] = 'big';
      addCh3Heat(s, 1);
      recordHiddenMemory(s, {
        id: 'ch3_jory_handled',
        subject: 'rafe',
        category: 'mercy',
        visibility: 'witnessed',
        sentiment: 'neutral',
        method: 'persuasion',
        rumorChannels: [],
        summary: 'broke off the lobby clash with Rafe before a stray round could hit a customer',
        sceneId: 'ch3_jory_combat_parley',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
      });
    },
    paragraphs: () => [
      'You catch Jory’s barrel swinging wide across the woman with the stroller and check your own strike half a beat short, raising both open palms. "Your kid’s finger is on the trigger," you tell Rafe flatly. "Handle him before somebody dies on this rug."',
      'Rafe doesn’t press the advantage. He reads the line of fire, exhales once through the knit mask, and turns on Jory in two heavy strides. "Give it to me, kid," he says quietly—taking the loaded pistol cleanly out of Jory’s wet hands.',
      'The lobby lets out one collective breath as you step back onto the carpet.',
    ],
    choices: [
      {
        id: 'ch3_jory_parley_continue',
        label: 'Hold still and watch the woman at the wall panel.',
        nextSceneId: 'ch3_cardigan',
      },
    ],
  },

  // ── ANNEX CLIMAX · PHASE 1 (vs. Ines in Overheating Gunmetal Arc-Suit) ─────
  ch3_annex_ines_combat: {
    id: 'ch3_annex_ines_combat',
    mode: 'combat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:52 a.m. — Annex Clash vs. Ines (Arc-Suit)',
    paragraphs: (s) => {
      const lane = strFlag(s, 'ch3_fight_lane', 'help');
      if (lane === 'help') {
        return [
          'You cross the aisle toward the woman in the doorway. Her bloodied hand catches your sleeve—"Her back," Fairweather rasps. "The vents. They’re what’s hot. Please." Behind you, the seven-foot gunmetal suit surges upright with a transformer roar and swings a crackling gauntlet straight for your head!',
        ];
      }
      if (lane === 'kill') {
        return [
          'You snatch the matte pistol off the concrete. Jory sees you first—"Hey—"—and Ines’s gunmetal suit lurches between you and the doorway, dorsal vents screaming steam as blue arc-lightning whips down Row Three!',
        ];
      }
      return [
        'You step into the narrow aisle between both spent fighters. Ines’s cracked helm snaps toward you, static flaring across the lineman-taped plates as she lunges to clear the Annex before Precinct One breaches!',
      ];
    },
    combat: {
      enemyId: 'ines_arc_suit',
      initialHpFraction: 0.6,
      canSurrenderOrParley: false,
      victorySceneId: 'ch3_annex_ines_victory',
      defeatSceneId: 'ch3_annex_combat_defeat',
    },
  },

  ch3_annex_ines_victory: {
    id: 'ch3_annex_ines_victory',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:53 a.m., Row Three',
    onEnter: (s) => {
      s.flags['ch3_ines_beaten'] = true;
      addSkill(s, 'fighting', 5);
      const lane = strFlag(s, 'ch3_fight_lane', 'help');
      if (lane === 'help') {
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
          sceneId: 'ch3_annex_ines_victory',
          actNumber: CH3_ACT,
          chapterNumber: CH3_NUM,
          rippleEcho:
            'From an ER curtain at Mercy, Fairweather tells a nurse that a stranger in the wrong room knew exactly where to hit the vents.',
        });
      }
    },
    paragraphs: (s) => {
      const lane = strFlag(s, 'ch3_fight_lane', 'help');
      const intelLine = boolFlag(s, 'ines_vents_known')
        ? 'Your final strike lands dead-center on the dorsal thermal manifold you read straight out of her panic.'
        : 'Your final strike buckles the glowing dorsal vents right between the tape-wrapped shoulder plates.';

      if (lane === 'help') {
        return [
          intelLine,
          'The sound the suit makes isn’t a death. It’s a refrigerator being unplugged in an empty house. Blue static collapses all at once, the steam dies in one long sigh, and seven feet of gunmetal plate sits down in Row Three on its own weight.',
          'Rafe doesn’t fight you. He drops beside the cracked helm and looks at his hands. Behind you in the gray doorway, Fairweather lets out a shaky breath and lowers her palm.',
        ];
      }

      if (lane === 'kill') {
        return [
          intelLine,
          'The gunmetal suit pitches sideways into a steel rack and goes dead—no whine, no ticking, no movement inside the cracked brow. Rafe doesn’t get off his knees. Jory doesn’t make the doorway.',
          'Across the snow of falling folders, Fairweather forces herself upright against the gray door frame, blood on her chin, realizing in one terrible second what you have in your hand. Compressed air snaps tight around her palm for one last desperate stand.',
        ];
      }

      // spare lane
      return [
        intelLine,
        'The gunmetal suit lowers itself the last foot with a long hiss of dying steam, the lock on its brow failing open as Ines slumps unconscious inside. Rafe freezes over her shoulders, empty-handed.',
        'At the gray doorway, Fairweather doesn’t know whose side you’re on—only that another stranger just dropped a powered suit in six seconds and is still walking toward her. She plants her boot and throws her palm out flat, pulling the last thin gust in the Annex tight around her knuckles.',
      ];
    },
    choices: [
      {
        id: 'ch3_annex_ines_to_finish',
        label: 'Check the doorway and the woman inside the suit.',
        visible: (s) => {
          const lane = strFlag(s, 'ch3_fight_lane', 'help');
          return lane !== 'spare' && lane !== 'kill';
        },
        nextSceneId: 'ch3_finish',
      },
      {
        id: 'ch3_annex_to_fairweather_spare',
        label: 'Close the distance on Fairweather—put her down clean without breaking her.',
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'spare',
        nextSceneId: 'ch3_annex_fairweather_combat',
      },
      {
        id: 'ch3_annex_to_fairweather_kill',
        label: 'Finish the room. Don’t leave Fairweather standing in the doorway.',
        visible: (s) => strFlag(s, 'ch3_fight_lane') === 'kill',
        nextSceneId: 'ch3_annex_fairweather_kill_combat',
      },
    ],
  },

  // ── ANNEX CLIMAX · PHASE 2 (SPARE LANE vs. Fairweather, Parley ON) ─────────
  ch3_annex_fairweather_combat: {
    id: 'ch3_annex_fairweather_combat',
    mode: 'combat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:54 a.m. — Annex Clash vs. Fairweather',
    paragraphs: () => [
      'Oilcloth folders whip off the concrete in a tight cyclone as Fairweather plants herself in the gray doorway, bruised and out of breath but refusing to yield a single step.',
    ],
    combat: {
      enemyId: 'fairweather_courier',
      initialHpFraction: 0.6,
      canSurrenderOrParley: true,
      victorySceneId: 'ch3_annex_fairweather_victory',
      defeatSceneId: 'ch3_annex_fairweather_defeat',
      parleySceneId: 'ch3_annex_fairweather_parley',
    },
  },

  ch3_annex_fairweather_victory: {
    id: 'ch3_annex_fairweather_victory',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:54 a.m., Row Three',
    onEnter: (s) => {
      s.flags['ch3_fight_lane'] = 'spare';
      s.flags['ch3_hero_state'] = 'unconscious';
      s.flags['ch3_ines_state'] = 'arrested';
      s.flags['ch3_gus_state'] = 'escaped';
      s.flags['ch3_annex_both_beaten'] = true;
      addSkill(s, 'fighting', 6);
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
        summary: 'dropped both Ines and Fairweather in the Annex and left them breathing',
        sceneId: 'ch3_annex_fairweather_victory',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
        rippleEcho:
          'In the back of a transport van, Rafe sits with his wrists cuffed and keeps one face locked behind his eyes without speaking a word to Precinct One.',
      });
    },
    paragraphs: (s) => {
      const lines = [
        'You slip inside Fairweather’s last ragged gust and put her down cleanly against the steel frame before her bruised ribs can take any worse. She slides onto the concrete with something like relief, eyes shutting as the wind dies out of the room.',
      ];
      if (boolFlag(s, 'fairweather_breath_known')) {
        lines.push(
          'You timed the opening right off the catch in her breath—taking the fight out of her without breaking anything that won’t heal.',
        );
      }
      lines.push(
        'Two fingers against her throat find a steady pulse. Behind you, the cracked gunmetal suit stops ticking. Both of them are down, and both are breathing.',
      );
      return lines;
    },
    choices: [
      {
        id: 'ch3_annex_spare_continue',
        label: 'Stand in the sudden quiet of Row Three.',
        nextSceneId: 'ch3_finish',
      },
    ],
  },

  ch3_annex_fairweather_parley: {
    id: 'ch3_annex_fairweather_parley',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:54 a.m., Row Three',
    onEnter: (s) => {
      // Truce mid-fight pivots cleanly to the Help lane
      s.flags['ch3_fight_lane'] = 'help';
      s.flags['ch3_hero_state'] = 'conscious';
      s.flags['ch3_hero_saw_player'] = true;
      s.flags['ch3_gus_state'] = 'escaped';
      s.flags['ch3_public_read'] = 'helper';
      recordAlignmentAction(s, {
        axis: 'hero',
        amount: 5,
        visibility: 'witnessed_public',
        sceneId: 'ch3_fight',
      });
      recordHiddenMemory(s, {
        id: 'ch3_hero_helped',
        subject: 'fairweather',
        category: 'loyalty',
        visibility: 'witnessed',
        sentiment: 'positive',
        method: 'persuasion',
        rumorChannels: ['street'],
        summary: 'shut down Ines’s suit and called a truce with Fairweather in the Annex doorway',
        sceneId: 'ch3_annex_fairweather_parley',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
        rippleEcho:
          'From an ER curtain at Mercy, Fairweather tells a nurse that a stranger put the suit down and chose not to swing when she was out of air.',
      });
    },
    paragraphs: () => [
      'You lower your guard, step half a pace back from the doorway, and point once at the dead gunmetal suit behind you. "She’s down," you tell Fairweather over the settling paper. "I’m not here for you."',
      'Fairweather holds her palm up for one long, shaking heartbeat—reading your stance, reading the cold vents on Ines’s back—before letting the wind drop out of her fingers. She slides down against the doorframe, breathing hard through her mouth.',
      '"Okay," she rasps, wiping blood from her chin. "Okay. Thanks."',
    ],
    choices: [
      {
        id: 'ch3_annex_parley_continue',
        label: 'Turn back toward Rafe and the fused suit.',
        nextSceneId: 'ch3_finish',
      },
    ],
  },

  ch3_annex_fairweather_defeat: {
    id: 'ch3_annex_fairweather_defeat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:54 a.m., Row Three',
    onEnter: (s) => {
      applyFailForwardHp(s);
      // Ines was already defeated in Phase 1; Fairweather pushes you out of the aisle
      s.flags['ch3_fight_lane'] = 'help';
      s.flags['ch3_hero_state'] = 'conscious';
      s.flags['ch3_ines_state'] = 'arrested';
      s.flags['ch3_gus_state'] = 'escaped';
      s.flags['ch3_public_read'] = 'unseen';
      addCh3Heat(s, 1);
    },
    paragraphs: () => [
      'Fairweather spends the very last of her lungs in one flat, brutal wall of compressed air. It catches you square in the chest and hurls you backward through the Annex gate into the vault corridor, knocking the breath clean out of you.',
      'By the time you push upright off the waxed floor, she is slumped against the doorway coughing blood, unable to follow—and Ines’s gunmetal suit is still dead in Row Three where you left it.',
    ],
    choices: [
      {
        id: 'ch3_annex_fw_defeat_continue',
        label: 'Steady yourself against the gate as sirens close on Third.',
        nextSceneId: 'ch3_finish',
      },
    ],
  },

  // ── ANNEX CLIMAX · PHASE 2 (KILL LANE vs. Fairweather, Parley OFF) ─────────
  ch3_annex_fairweather_kill_combat: {
    id: 'ch3_annex_fairweather_kill_combat',
    mode: 'combat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:54 a.m. — Annex Showdown vs. Fairweather',
    paragraphs: () => [
      'Fairweather sees the dead stillness in Row Three and doesn’t ask for terms. She plants both boots in the drifting oilcloth folders and throws every ounce of wind left in her body at your throat.',
    ],
    combat: {
      enemyId: 'fairweather_courier',
      initialHpFraction: 0.6,
      canSurrenderOrParley: false,
      victorySceneId: 'ch3_annex_kill_victory',
      defeatSceneId: 'ch3_annex_combat_defeat',
    },
  },

  ch3_annex_kill_victory: {
    id: 'ch3_annex_kill_victory',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:54 a.m., Row Three',
    onEnter: (s) => {
      s.flags['ch3_fight_lane'] = 'kill';
      s.flags['ch3_hero_state'] = 'dead';
      s.flags['ch3_ines_state'] = 'dead';
      s.flags['ch3_annex_both_beaten'] = true;
      addSkill(s, 'fighting', 6);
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
        sceneId: 'ch3_annex_kill_victory',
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
        sceneId: 'ch3_annex_kill_victory',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
      });
    },
    paragraphs: () => [
      'You break straight through her last thin wall of air and finish it. What happens next has an order you won’t remember, only that there was one.',
      'There are four sounds. The fifth is the wind, finishing, taking the last of itself out of the room, and the folders beginning to come down.',
    ],
    choices: [
      {
        id: 'ch3_annex_kill_continue',
        label: 'Look at the quiet room.',
        nextSceneId: 'ch3_finish',
      },
    ],
  },

  // ── ANNEX FAIL-FORWARD DEFEAT (Phase 1 loss OR Kill Phase 2 loss) ──────────
  ch3_annex_combat_defeat: {
    id: 'ch3_annex_combat_defeat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:54 a.m., the vault corridor',
    onEnter: (s) => {
      applyFailForwardHp(s);
      s.flags['ch3_fight_lane'] = 'wait';
      s.flags['ch3_hero_state'] = 'wounded';
      s.flags['ch3_ines_state'] = 'escaped';
      s.flags['ch3_gus_state'] = 'escaped';
      s.flags['ch3_case41'] = 'crew';
      s.flags['ch3_annex_defeated'] = true;
      addCh3Heat(s, 2);
      recordHiddenMemory(s, {
        id: 'ch3_annex_beaten',
        subject: 'ines',
        category: 'defiance',
        visibility: 'secret',
        sentiment: 'uneasy',
        method: 'violence',
        rumorChannels: [],
        summary: 'got thrown out of the Annex gate mid-clash while Rafe dragged Ines and Case 41 into the alley',
        sceneId: 'ch3_annex_combat_defeat',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
      });
    },
    paragraphs: () => [
      'A blinding arc-discharge and a backlash of compressed air catch you at the same instant, slamming you backward through the Annex bars onto the waxed corridor floor. Your vision flashes white and your ribs feel stove in.',
      'Through the ringing in your ears you hear a steel shelf fold, a cart’s wheels grinding toward daylight, and Rafe’s hoarse voice dragging Ines toward the gray door: "Leave her. She’s breathing. Move."',
      'By the time you manage to crawl back toward the lobby carpet, the back room is already emptying into the alley.',
    ],
    choices: [
      {
        id: 'ch3_annex_defeat_continue',
        label: 'Drag yourself back to the lobby carpet.',
        nextSceneId: 'ch3_finish',
      },
    ],
  },

  // ── ALLEY INTERCEPTION (Wait lane · ch3_alley -> Rafe) ─────────────────────
  ch3_alley_combat: {
    id: 'ch3_alley_combat',
    mode: 'combat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:57 a.m. — Alley Interception vs. Rafe',
    paragraphs: () => [
      'You step out of the gray doorway and cut straight across the mouth of the alley before Rafe can pull the passenger door shut. He doesn’t look surprised—just tired, pulling the black knit mask back down as he squares up on the wet brick.',
    ],
    combat: {
      enemyId: 'rafe_enforcer',
      initialHpFraction: 0.8,
      canSurrenderOrParley: true,
      victorySceneId: 'ch3_alley_combat_win',
      defeatSceneId: 'ch3_alley_combat_defeat',
      parleySceneId: 'ch3_alley_combat_parley',
    },
  },

  ch3_alley_combat_win: {
    id: 'ch3_alley_combat_win',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:58 a.m., the alley',
    onEnter: (s) => {
      s.flags['ch3_rafe_captured_alley'] = true;
      s.flags['ch3_plate_partial'] = true;
      s.flags['ch3_public_read'] = 'helper';
      addSkill(s, 'fighting', 4);
      recordAlignmentAction(s, {
        axis: 'hero',
        amount: 4,
        visibility: 'witnessed_public',
        sceneId: 'ch3_alley_combat_win',
      });
      recordHiddenMemory(s, {
        id: 'ch3_alley_plate',
        subject: 'rafe',
        category: 'defiance',
        visibility: 'witnessed',
        sentiment: 'positive',
        method: 'violence',
        rumorChannels: ['precinct', 'street'],
        summary: 'dropped Rafe on the wet brick in the Third Street alley and read four characters of the sedan’s plate as it fled without him',
        sceneId: 'ch3_alley_combat_win',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
        rippleEcho:
          'Rafe sits cuffed against the crooked alley dumpster staring at Fourth Street—the one man from the crew who stayed on the wet brick so the others could make the turn.',
      });
    },
    paragraphs: () => [
      'Rafe goes down hard against the crooked dumpster, breath punching out of him in a gray cloud. Behind the wheel, Jory screams something you can’t make out; the old driver throws the tan sedan into gear and peels up the alley with its missing door scraping sparks off the brick, leaving Rafe behind.',
      'You catch four of the six characters on the rear plate as it turns left onto Fourth. Rafe doesn’t try to get up. He peels off the knit mask and looks past you toward the sound of Precinct One’s boots.',
      '"Should’ve stayed inside, kid," he wheezes, not without respect.',
    ],
    choices: [
      {
        id: 'ch3_alley_win_continue',
        label: 'Step back inside the gray door before Precinct One sweeps the alley.',
        nextSceneId: 'ch3_p1_enters',
      },
    ],
  },

  ch3_alley_combat_defeat: {
    id: 'ch3_alley_combat_defeat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:58 a.m., the alley',
    onEnter: (s) => {
      applyFailForwardHp(s);
      s.flags['ch3_plate_partial'] = true;
      addCh3Heat(s, 1);
      recordHiddenMemory(s, {
        id: 'ch3_alley_plate',
        subject: 'crew',
        category: 'coverup',
        visibility: 'secret',
        sentiment: 'uneasy',
        method: 'violence',
        rumorChannels: [],
        summary: 'got put down by Rafe in the alley but memorized four characters of the sedan’s plate as it pulled onto Fourth',
        sceneId: 'ch3_alley_combat_defeat',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
      });
    },
    paragraphs: () => [
      'Rafe drives a heavy forearm into your ribs and puts you hard against the wet brick beside the dumpster. He doesn’t follow up—just steps back into the open passenger side and pulls the handle shut.',
      'From one knee, coughing in the exhaust, you still read four of the six characters on the rear plate as the tan sedan turns left onto Fourth and disappears.',
    ],
    choices: [
      {
        id: 'ch3_alley_defeat_continue',
        label: 'Push upright and slip back inside before Precinct One opens the front doors.',
        nextSceneId: 'ch3_p1_enters',
      },
    ],
  },

  ch3_alley_combat_parley: {
    id: 'ch3_alley_combat_parley',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    lockUndo: true,
    lockSaveLoad: true,
    heading: '11:58 a.m., the alley',
    onEnter: (s) => {
      s.flags['ch3_plate_partial'] = true;
      recordHiddenMemory(s, {
        id: 'ch3_alley_plate',
        subject: 'crew',
        category: 'mercy',
        visibility: 'secret',
        sentiment: 'neutral',
        method: 'persuasion',
        rumorChannels: [],
        summary: 'broke off the alley clash with Rafe and read four characters of the fleeing sedan’s plate',
        sceneId: 'ch3_alley_combat_parley',
        actNumber: CH3_ACT,
        chapterNumber: CH3_NUM,
      });
    },
    paragraphs: () => [
      'Both of you hear the sirens sharpen at the Third Street corner at the same instant. You step back half a pace with your hands open; Rafe nods once—tired, professional—backs into the passenger seat, and lets the sedan roll up toward Fourth.',
      'As it turns left, you read four of the six characters on the rear plate and lock them into your head.',
    ],
    choices: [
      {
        id: 'ch3_alley_parley_continue',
        label: 'Walk back through the gray door and pull it shut behind you.',
        nextSceneId: 'ch3_p1_enters',
      },
    ],
  },

  // ── CLIMACTIC SATURDAY SHOWDOWN (ch3_gray_suit -> Gray-Suit Cleaner) ───────
  ch3_sweeper_ambush: {
    id: 'ch3_sweeper_ambush',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: 'Saturday, 10:25 a.m. — Curbside Confrontation',
    paragraphs: (s) => {
      const lines = [
        'You step straight across the damp sidewalk toward the idling gray sedan. The driver’s door swings open before you reach the curb, and a tall man in a tailored charcoal overcoat steps out with effortless, lethal calm—Vance Mercer, the gray suit’s street cleaner.',
        `"I left a polite card, ${s.civilian.alias !== 'Unmasked' ? s.civilian.alias : s.civilian.firstName}," Vance says, slipping a carbon baton cleanly from his sleeve while his other hand rests near a suppressed sidearm. "Everything from Great Lakes Trust belongs in one ledger. Hand over what you walked out with—or learn why nobody argues with my employer twice."`,
      ];
      if (s.syndicate.active) {
        lines.push(
          s.syndicate.mode === 'syndicate'
            ? `Two blocks down, your ${s.syndicate.operationType} lookout honks once—boxing the sedan’s escape lane so Vance has to fight you on your terms.`
            : `Your phone flashes a silent ping from your ${s.syndicate.operationType} spotters: they have the block’s cameras and ambulance routes ready if this turns loud.`,
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'ch3_sweeper_engage',
        label:
          'Refuse to blink—unleash your powers and weapons and take Vance Mercer down right here on the street!',
        hint: { kind: 'path', label: 'Climactic Combat vs. Gray-Suit Cleaner (+$900 & +15 RP)' },
        nextSceneId: 'ch3_sweeper_combat',
      },
      {
        id: 'ch3_sweeper_step_back',
        label: 'Hold your ground without throwing the first punch—pocket the cream-stock warning and walk back inside.',
        hint: { kind: 'stat', label: 'Calculating · Avoid Combat · Proceed to Checkpoint' },
        effect: (s) => {
          s.narrativeFeed.push(
            'Vance watches you for three cold seconds, gives a single sharp nod, and slides back into the gray sedan. The message has been delivered both ways.',
          );
        },
        nextSceneId: 'ch3_checkpoint',
      },
    ],
  },

  ch3_sweeper_combat: {
    id: 'ch3_sweeper_combat',
    mode: 'combat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: 'Saturday Showdown — vs. Vance Mercer (Gray-Suit Cleaner)',
    paragraphs: () => [
      'Vance Mercer snaps his carbon baton to full length and pivots into a razor-sharp tactical stance beside the gray sedan!',
    ],
    combat: {
      enemyId: 'serrano_sweeper',
      canSurrenderOrParley: true,
      victorySceneId: 'ch3_sweeper_win',
      defeatSceneId: 'ch3_sweeper_defeat',
      parleySceneId: 'ch3_sweeper_parley',
    },
  },

  ch3_sweeper_win: {
    id: 'ch3_sweeper_win',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: 'The Second Ledger, Broken',
    onEnter: (s) => {
      s.flags['ch3_sweeper_defeated'] = true;
      s.money += 900;
      s.resourcePoints += 15;
      addSkill(s, 'fighting', 6);
      s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
    },
    paragraphs: (s) => {
      const lines = [
        'Vance Mercer slams hard against the gray sedan’s fender, his carbon baton clattering into the storm drain as his tailored ceramic weave cracks across the ribs. For the first time since Friday, the people behind the second set of books are the ones breathing hard on the asphalt.',
        'Inside his coat pocket sits a crisp $900 courier operating roll and 15 Resource Points of encrypted tactical hardware—and a laminated Union Station relay tag.',
      ];
      if (boolFlag(s, 'serrano_courier_codes_known')) {
        lines.push(
          'Even better, the Sunday 4 p.m. freight-annex relay codes you pulled straight from Vance’s mind give you a devastating lead on his employer’s whole Midtown network.',
        );
      }
      lines.push('Vance glares up from the curb, beaten and waiting for what you do next.');
      return lines;
    },
    choices: buildPostDefeatChoices({
      enemyId: 'serrano_sweeper',
      enemyName: 'Vance Mercer',
      enemyPronouns: 'he',
      sceneId: 'ch3_sweeper_win',
      nextSceneId: 'ch3_checkpoint',
      memorySubject: 'serrano_custody',
      streetVisibility: 'witnessed_public',
      killVisibility: 'public',
      threatenRewardRp: 12,
      ripples: {
        spare:
          'Inside a quiet downtown office, the man in the gray suit reads a handwritten note from a battered cleaner—learning that Fairfield’s newcomer broke his best man and still let him walk.',
        arrest:
          'Detective Halloway personally signs Vance Mercer’s Precinct Four intake sheet, circling the Union Station relay tag in heavy red ink.',
        threaten:
          'Before limping back to the sedan, Vance Mercer quietly deletes your address from his street sheet and warns his employer that this block bites back.',
        kill:
          'A gray sedan sits abandoned at the curb with its engine cooling—and by dusk, every syndicate in Fairfield knows somebody just declared open war on the owners of the second ledger.',
        power_bonus:
          'Vance Mercer drives away from the block with shaking hands, unable to explain to his employer how completely you dismantled him.',
      },
    }),
  },

  ch3_sweeper_parley: {
    id: 'ch3_sweeper_parley',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: 'Cold Truce on the Curb',
    onEnter: (s) => {
      s.flags['ch3_sweeper_parleyed'] = true;
      s.money += 300;
    },
    paragraphs: () => [
      'Both of you freeze a breath apart as distant sirens hum down Meridian. Vance Mercer reads your eyes, lowers his suppressed pistol half an inch, and sets a $300 professional courtesy envelope on the sedan’s hood.',
      '"Tell your employer Sunday at four stays on my terms," you say cleanly. Vance gives one clipped nod and pulls smoothly away from the curb.',
    ],
    choices: [
      {
        id: 'ch3_sweeper_parley_continue',
        label: 'Pocket the warning and head inside before evening falls.',
        nextSceneId: 'ch3_checkpoint',
      },
    ],
  },

  ch3_sweeper_defeat: {
    id: 'ch3_sweeper_defeat',
    actNumber: CH3_ACT,
    chapterNumber: CH3_NUM,
    chapterTitle: CH3_TITLE,
    heading: 'Blood on Cream Stock',
    onEnter: (s) => {
      applyFailForwardHp(s);
    },
    paragraphs: () => [
      'A clinical baton strike across your ribs drops you onto one knee beside the curb. Vance Mercer doesn’t finish it—he drops the cream-stock appointment card squarely onto the pavement beside your hand, steps back into the gray sedan, and glides silently around the corner.',
      'Your ribs ache all afternoon, and one thing is unmistakably clear: the people behind the gray door are not street thugs.',
    ],
    choices: [
      {
        id: 'ch3_sweeper_defeat_continue',
        label: 'Push yourself upright, pocket the card, and get through Saturday night.',
        nextSceneId: 'ch3_checkpoint',
      },
    ],
  },
};
