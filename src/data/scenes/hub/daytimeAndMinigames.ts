import type { GameState, Skills } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import { addAttribute, addSkill, applyDailyRegen, fairAdd, healHp } from '../../../engine/stats';
import { adjustNpcBond, getNpcBond } from '../../../engine/socialEngine';
import { spendActivePhaseSlot, spendDaytimeSlot, spendHubSlot } from './helpers';

const STUDY_SKILLS: Array<{ key: keyof Skills; label: string; topic: string }> = [
  { key: 'fighting', label: 'Fighting', topic: 'boxing tape breakdowns & tactical grapple manuals' },
  { key: 'marksmanship', label: 'Marksmanship', topic: 'ballistics tables, windage charts & sight discipline' },
  { key: 'engineering', label: 'Engineering', topic: 'micro-actuator schematics & power-grid diagnostics' },
  { key: 'firstAid', label: 'First Aid', topic: 'field trauma protocols & emergency pharmacology' },
  { key: 'journalism', label: 'Journalism', topic: 'public registries, shell-company filings & FOIA archives' },
  { key: 'law', label: 'Law', topic: 'Illinois municipal statutes, civil liability & evidentiary rules' },
];

export const HUB_DAYTIME_AND_MINIGAMES_SCENES: Record<string, SceneNode> = {
  // --- DAYTIME DAY-OFF ACTIVITIES (NO MUSEUM OR SNOWBOARDING IN PHASE 3) ---
  hub_daytime_off: {
    id: 'hub_daytime_off',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Daytime Conditioning & Rest',
    heading: 'Daytime Hours in Fairfield',
    paragraphs: (s) => [
      `Crisp lakefront daylight stretches ahead before dusk falls. Funds: $${s.money.toLocaleString()} · HP: ${s.hp}/${s.maxHp} · STR: ${s.attributes.strength} · END: ${s.attributes.endurance} · PSY: ${s.attributes.psyche}.`,
      'Choose how to spend the afternoon (advances cleanly to Nighttime without costing your evening slot):',
    ],
    choices: [
      {
        id: 'day_endurance_jog',
        label: 'Run a brutal ten-mile endurance circuit along the frozen Lake Michigan seawall (Free · END +3).',
        hint: { kind: 'stat', label: 'END' },
        effect: (s) => {
          spendDaytimeSlot(s, 'day_endurance_jog');
          addAttribute(s, 'endurance', 3);
          s.narrativeFeed.push(
            `Cold lake wind burns your lungs until your second wind kicks in cleanly—Endurance +3 (now ${s.attributes.endurance}, Max HP ${s.maxHp}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'day_deep_rest',
        label: 'Pull the curtains shut, sleep deeply, and let your body knit itself back together (Free · +45% HP & extra Regen tick).',
        effect: (s) => {
          spendDaytimeSlot(s, 'day_deep_rest');
          const restHeal = healHp(s, Math.ceil(s.maxHp * 0.45));
          const extraRegen = applyDailyRegen(s);
          const total = restHeal + extraRegen;
          s.narrativeFeed.push(
            total > 0
              ? `Hours of uninterrupted sleep pull the ache clean out of your ribs (+${total} HP; now ${s.hp}/${s.maxHp}).`
              : 'You catch up on rare daylight sleep and wake clear-headed for the night ahead.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'day_meditation_class',
        label: 'Attend a quiet breathwork and mental-focus meditation class in Oakridge ($50 · PSY +3).',
        selectable: (s) => s.money >= 50,
        disabledReason: 'Needs $50.',
        hint: { kind: 'stat', label: 'PSY' },
        effect: (s) => {
          s.money -= 50;
          spendDaytimeSlot(s, 'day_meditation');
          addAttribute(s, 'psyche', 3);
          s.narrativeFeed.push(
            `Two hours of disciplined silence steady every nerve behind your eyes—Psyche +3 (now ${s.attributes.psyche}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'day_yoga_master',
        label: 'Join a one-time masterclass with a visiting Olympic yoga & balance instructor ($200 · PSY +4, AGI +3).',
        visible: (s) => !s.flags['hub_yoga_master_done'],
        selectable: (s) => s.money >= 200,
        disabledReason: 'Needs $200.',
        hint: { kind: 'stat', label: 'PSY, AGI' },
        effect: (s) => {
          s.money -= 200;
          s.flags['hub_yoga_master_done'] = true;
          spendDaytimeSlot(s, 'day_yoga_master');
          addAttribute(s, 'psyche', 4);
          addAttribute(s, 'agility', 3);
          s.narrativeFeed.push(
            `The visiting master pushes your posture and breath past every limit you knew—Psyche +4 (now ${s.attributes.psyche}) and Agility +3 (now ${s.attributes.agility})!`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'day_holy_book_service',
        label: 'Spend a quiet afternoon in reflection and community service with your Holy Book (Free · PSY +4, Kind +4).',
        visible: (s) => Boolean(s.flags['owns_holy_book']),
        hint: { kind: 'stat', label: 'PSY' },
        effect: (s) => {
          spendDaytimeSlot(s, 'day_holy_book');
          addAttribute(s, 'psyche', 4);
          s.personality.kind = fairAdd(s.personality.kind, 4);
          s.narrativeFeed.push(
            `Quiet scripture and a peaceful hour away from Fairfield’s sirens anchor your resolve—Psyche +4 (now ${s.attributes.psyche}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        // HUB 2+ ONLY: Hidden in Hub 1, visible disabled in Hub 2 if STR <= 60!
        id: 'day_train_carriage_lift',
        label: 'Slip into the abandoned East Rail siding and deadlift derailed freight carriages (Requires STR > 60 · STR +5).',
        visible: (s) => s.hubCycle >= 2 || s.actNumber >= 2,
        selectable: (s) => s.attributes.strength > 60,
        disabledReason: (s) => `Requires STR > 60 (current: ${s.attributes.strength}).`,
        hint: { kind: 'stat', label: 'STR' },
        effect: (s) => {
          spendDaytimeSlot(s, 'day_train_lift');
          addAttribute(s, 'strength', 5);
          s.narrativeFeed.push(
            `Steel groans as you hoist a forty-ton rail bogie clear off the ties—a yard foreman drops his clipboard in stunned silence before you vault the fence (STR +5, now ${s.attributes.strength})!`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'day_off_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- COACH BELTRAND'S SOUTHSIDE GYM (M3) ---
  hub_gym_beltrand: {
    id: 'hub_gym_beltrand',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Southside Gym',
    heading: 'Beltrand’s Southside Boxing & Kickboxing Gym',
    onEnter: (s) => {
      s.flags['met_beltrand'] = true;
    },
    paragraphs: (s) => [
      `Heavy bags thump rhythmically inside a brick warehouse smelling of liniment and canvas. Coach Beltrand Vasseur—a broad-shouldered Belgian ex-kickboxer with a dry grin—wraps tape around his knuckles and nods you toward the ring. (Funds: $${s.money.toLocaleString()} · Fighting: ${s.skills.fighting} · Beltrand Bond: ${getNpcBond(s, 'beltrand')}%)`,
      'Choose a group class or book a private 1-on-1 sparring session with Beltrand:',
    ],
    choices: [
      {
        id: 'beltrand_group_class',
        label: 'Join the Group Kickboxing & Clinch Class ($30 · Fighting +16).',
        selectable: (s) => s.money >= 30,
        disabledReason: 'Needs $30.',
        hint: { kind: 'skill', label: 'Fighting' },
        effect: (s) => {
          s.money -= 30;
          spendActivePhaseSlot(s, 'gym_beltrand_group');
          const gained = addSkill(s, 'fighting', 16);
          adjustNpcBond(s, 'beltrand', 5);
          s.narrativeFeed.push(
            `Beltrand barks crisp combinations across six sweaty rounds until your footwork snaps automatically—Fighting +${gained} (now ${s.skills.fighting}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'beltrand_private_lesson',
        label: 'Book a Private 1-on-1 Session with Coach Beltrand ($150 · Fighting +28 + after-class Cajun dinner/ale).',
        selectable: (s) => s.money >= 150,
        disabledReason: 'Needs $150.',
        hint: { kind: 'skill', label: 'Fighting' },
        effect: (s) => {
          s.money -= 150;
          spendActivePhaseSlot(s, 'gym_beltrand_private');
          const gained = addSkill(s, 'fighting', 28);
          const bond = adjustNpcBond(s, 'beltrand', 12);
          const visitCount = Number(s.flags['beltrand_private_visits'] ?? 0) + 1;
          s.flags['beltrand_private_visits'] = visitCount;
          const afterVignette =
            visitCount === 1
              ? 'Afterwards he invites you down the block for blackened Cajun catfish, studying your balance with impressed respect.'
              : 'Over Belgian ale and oysters at the corner tavern afterward, Beltrand lowers his voice—"You pull your punches on my pads, mon ami. Whatever you’re training for out there, keep your chin tucked."';
          s.narrativeFeed.push(
            `Beltrand drills your counters and grappling leverage relentlessly for two hours (Fighting +${gained}, now ${s.skills.fighting} · Beltrand Bond ${bond}%). ${afterVignette}`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'beltrand_back',
        label: 'Return to Training.',
        nextSceneId: 'hub_train',
      },
    ],
  },

  // --- LAKEFRONT DARTS BAR (M4) ---
  hub_darts_bar: {
    id: 'hub_darts_bar',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Lakefront Darts Bar',
    heading: 'The Anchor & Feather Darts Bar',
    paragraphs: (s) => [
      `Amber neon glows above three scarred bristle boards at the back of the tavern. Regulars nurse cheap whiskey while chalking side-bets onto the slate. (Funds: $${s.money.toLocaleString()} · Marksmanship: ${s.skills.marksmanship})`,
      'Practice your release or step up to the oche for a cash wager:',
    ],
    choices: [
      {
        id: 'darts_practice',
        label: 'Order a drink and practice grouping bullseyes on the open board ($20 · Marksmanship +12).',
        selectable: (s) => s.money >= 20,
        disabledReason: 'Needs $20.',
        hint: { kind: 'skill', label: 'Marksmanship' },
        effect: (s) => {
          s.money -= 20;
          spendHubSlot(s, 'darts_practice');
          const gained = addSkill(s, 'marksmanship', 12);
          s.narrativeFeed.push(
            `Rhythm settles into your wrist until all three flights kiss the inner wire—Marksmanship +${gained} (now ${s.skills.marksmanship}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'darts_challenge_mark',
        label: 'Play Mark for a $50 cash wager (Requires Marksmanship 40+ · Win $50 + Marksmanship +8).',
        selectable: (s) => s.skills.marksmanship >= 40,
        disabledReason: (s) => `Requires Marksmanship 40+ (current: ${s.skills.marksmanship}).`,
        hint: { kind: 'skill', label: 'Marksmanship' },
        effect: (s) => {
          spendHubSlot(s, 'darts_mark');
          s.money += 50;
          const gained = addSkill(s, 'marksmanship', 8);
          s.narrativeFeed.push(
            `You close out double-twenty with surgical calm; Mark whistles, slaps a crisp $50 onto the bar, and buys the next round (Marksmanship +${gained}, now ${s.skills.marksmanship}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'darts_challenge_shark',
        label: 'Challenge the denim-jacketed bar shark for $100 (Requires Marksmanship 60+ · Win $100 + Marksmanship +10).',
        selectable: (s) => s.skills.marksmanship >= 60,
        disabledReason: (s) => `Requires Marksmanship 60+ (current: ${s.skills.marksmanship}).`,
        hint: { kind: 'skill', label: 'Marksmanship' },
        effect: (s) => {
          spendHubSlot(s, 'darts_shark');
          s.money += 100;
          const gained = addSkill(s, 'marksmanship', 10);
          s.personality.charismatic = fairAdd(s.personality.charismatic, 4);
          s.narrativeFeed.push(
            `Three straight triple-twenties hush the entire back room. The denim shark grins, tips her glass, and slides $100 across the felt (Marksmanship +${gained}, now ${s.skills.marksmanship})!`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'darts_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- GRANULAR 6-SKILL SELF-STUDY + CUMULATIVE INT BONUS ---
  hub_self_study: {
    id: 'hub_self_study',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Central Archive & Self-Study',
    heading: 'Focused Self-Study (6 Skills + INT Milestones)',
    paragraphs: (s) => {
      const sessions = s.studySessionsCount ?? 0;
      const milestonesEarned = Math.min(3, Math.floor(sessions / 2));
      return [
        `Tall oak tables sit quiet under green banker’s lamps at Fairfield Central Archive. Study Sessions Completed: ${sessions} (Cumulative INT Milestones: ${milestonesEarned}/3 — every 2nd focused study session grants +4 INT!).`,
        'Which individual discipline will you study intensively?',
      ];
    },
    choices: [
      ...STUDY_SKILLS.map((sk) => ({
        id: `study_skill_${sk.key}`,
        label: (s: GameState) =>
          `Study ${sk.label} intensively (${sk.topic} · ${sk.label} +14; currently ${s.skills[sk.key]}).`,
        hint: { kind: 'skill' as const, label: sk.label },
        effect: (s: GameState) => {
          spendActivePhaseSlot(s, `study_${sk.key}`);
          const gained = addSkill(s, sk.key, 14);
          const nextCount = (s.studySessionsCount ?? 0) + 1;
          s.studySessionsCount = nextCount;
          let intNote = '';
          if (nextCount % 2 === 0 && nextCount <= 6) {
            addAttribute(s, 'intelligence', 4);
            s.flags['earned_study_int_milestone'] = true;
            intNote = ` Breakthrough: disciplined study sharpened your mind permanently (INT +4, now ${s.attributes.intelligence})!`;
          }
          s.narrativeFeed.push(
            `Deep study through ${sk.topic} raised ${sk.label} +${gained} (now ${s.skills[sk.key]}).${intNote}`,
          );
        },
        nextSceneId: 'hub_main',
      })),
      {
        id: 'study_back',
        label: 'Return to Training.',
        nextSceneId: 'hub_train',
      },
    ],
  },
};
