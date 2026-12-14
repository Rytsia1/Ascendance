import type { Pronouns } from '../../types/gameState';
import type { SceneNode } from '../../types/scene';
import { CHEAT_CODES } from '../cheats';
import {
  DIFFICULTY_CONFIGS,
  applyCheatCode,
  applyDifficulty,
  getTotalCheatWeight,
  isDifficultyAllowed,
} from '../../engine/powerSystem';

export const SETUP_SCENES: Record<string, SceneNode> = {
  title_screen: {
    id: 'title_screen',
    chapterNumber: 0,
    chapterTitle: 'Ascendance',
    heading: 'Ascendance',
    paragraphs: (s) => [
      'Thirteen years ago, humanity stopped an extinction-bound asteroid in high orbit—and its shattered fragments scattered a strange crystalline mineral across the globe. Scientists named it Magliblirium. On the street, everyone calls it the Philosopher Stone.',
      'Today, the United Heroes Alliance operates openly across continents, while seven quiet years have passed since Knightmare—the strongest villain the world has ever known—vanished without a trace. In Fairfield City, just outside Chicago, most people still just try to survive the week and make rent.',
      'This is a dark, choice-driven superhero and supervillain RPG. Every choice carries a price, and your path—Hero, Vigilante, or Villain—emerges from what you actually do. Open "Show Stats" in the top bar anytime to inspect your attributes, skills, powers, family, and relationships.',
      s.cheatsUsed.length > 0
        ? `Active setup: ${s.difficultyLabel} (${s.startingHeroPoints} Hero Points) · Active cheat codes: ${s.cheatsUsed.join(', ')}.`
        : `Current difficulty: ${s.difficultyLabel} (${s.startingHeroPoints} Hero Points to spend in the Power Forge).`,
    ],
    choices: [
      {
        id: 'start_now',
        label: (s) => `Begin your story (${s.difficultyLabel} — ${s.startingHeroPoints} Hero Points).`,
        nextSceneId: 'story_disclaimer',
      },
      {
        id: 'choose_difficulty',
        label: 'Change difficulty settings (50 to 1,000 Hero Points).',
        nextSceneId: 'difficulty_menu',
      },
      {
        id: 'open_cheats',
        label: 'Enter a cheat code...',
        nextSceneId: 'cheat_console',
      },
    ],
  },

  story_disclaimer: {
    id: 'story_disclaimer',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Reader’s Note',
    heading: 'Before You Begin: Fairfield Remembers',
    paragraphs: () => [
      'Ascendance is written like a long novel where every choice carries a quiet price. Who you spare, who you intimidate, whose mind you enter, what you withhold from Detective Halloway, and whether you make time for your family are all remembered beneath the surface.',
      'There will be no pop-up alerts telling you "someone will remember that," and no hidden memory ledger inside your Stats or Book screens. Even if Stat Hints are enabled in Settings, the story will never warn you which moments leave lasting scars or quiet debts.',
      'People in Fairfield City remember what they saw, what they felt, and what did not quite add up—sometimes in a passing remark later tonight, and sometimes chapters or acts down the road.',
    ],
    choices: [
      {
        id: 'disclaimer_accept',
        label: 'I understand — Begin Ascendance.',
        nextSceneId: 'identity_name',
      },
      {
        id: 'disclaimer_back',
        label: 'Return to Title Screen.',
        nextSceneId: 'title_screen',
      },
    ],
  },

  difficulty_menu: {
    id: 'difficulty_menu',
    chapterNumber: 0,
    chapterTitle: 'Difficulty Settings',
    heading: 'Difficulty Settings',
    paragraphs: (s) => [
      'Your difficulty setting determines how many Hero Points you receive in the Power Forge and how dangerous opponents are on the streets of Fairfield City.',
      getTotalCheatWeight(s) > 0
        ? `Because you have activated cheat codes (weight ${getTotalCheatWeight(s)}), higher difficulty tiers are locked for this run.`
        : 'Normal (300 Hero Points) is recommended for a balanced first playthrough.',
    ],
    choices: [
      ...DIFFICULTY_CONFIGS.map((cfg) => ({
        id: `diff_${cfg.id}`,
        label: `${cfg.label} (${cfg.heroPoints} Hero Points) — ${cfg.note}`,
        selectable: (s: Parameters<NonNullable<SceneNode['onEnter']>>[0]) =>
          isDifficultyAllowed(s, cfg.id),
        disabledReason: 'Locked while cheat codes are active.',
        effect: (s: Parameters<NonNullable<SceneNode['onEnter']>>[0]) => {
          applyDifficulty(s, cfg.id);
          s.narrativeFeed.push(`Difficulty set to ${cfg.label} (${s.startingHeroPoints} Hero Points).`);
        },
        nextSceneId: 'title_screen',
      })),
      {
        id: 'diff_back',
        label: 'Return to title screen.',
        nextSceneId: 'title_screen',
      },
    ],
  },

  cheat_console: {
    id: 'cheat_console',
    mode: 'input',
    chapterNumber: 0,
    chapterTitle: 'Cheat Codes',
    heading: 'Override Console',
    paragraphs: (s) => [
      'Optional cheat codes let you experiment with wild builds, extra Hero Points, or cross-origin powers. Note that using cheat codes restricts Hard, Very Hard, and Impossible difficulties.',
      `Popular codes: ${CHEAT_CODES.slice(0, 6)
        .map((c) => c.code)
        .join(', ')}, strengthofgoliath, intelligenceofnewton, ultimatefighter, bullseye, friendswithall.`,
      s.cheatsUsed.length > 0
        ? `Already activated: ${s.cheatsUsed.join(', ')}.`
        : 'Leave blank and submit to return without entering a code.',
    ],
    input: {
      id: 'cheat_code_input',
      prompt: 'Enter a cheat code (or leave blank to go back):',
      placeholder: 'e.g. AllForOne, powerbooster, touchedbymidas',
      submitLabel: 'Apply Code / Return',
      allowEmpty: true,
      onSubmit: (state, value) => {
        if (!value.trim()) {
          return 'title_screen';
        }
        const res = applyCheatCode(state, value);
        state.narrativeFeed.push(res.message);
        return 'cheat_console';
      },
    },
  },

  identity_name: {
    id: 'identity_name',
    mode: 'input',
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Who Were You Before the Stone?',
    paragraphs: () => [
      'In a world that has lived with powered people for thirteen years, you were nobody special—just another resident of Fairfield City clocking shifts, paying bills, and keeping your head down.',
      'First, what is your civilian first name?',
    ],
    input: {
      id: 'first_name_input',
      prompt: 'Civilian First Name',
      placeholder: 'Alex',
      defaultValue: (s) => s.civilian.firstName,
      submitLabel: 'Confirm First Name',
      maxLength: 28,
      onSubmit: (state, value) => {
        state.civilian.firstName = value.trim() || 'Alex';
        return 'identity_surname';
      },
    },
  },

  identity_surname: {
    id: 'identity_surname',
    mode: 'input',
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Your Family Name',
    paragraphs: (s) => [
      `And your surname, ${s.civilian.firstName}? Your family—Joshua, Amanda, Brian, and Rosemary—will share this name with you.`,
    ],
    input: {
      id: 'surname_input',
      prompt: 'Civilian Surname',
      placeholder: 'Mercer',
      defaultValue: (s) => s.civilian.surname,
      submitLabel: 'Confirm Surname',
      maxLength: 28,
      onSubmit: (state, value) => {
        state.civilian.surname = value.trim() || 'Mercer';
        return 'identity_pronouns';
      },
    },
  },

  identity_pronouns: {
    id: 'identity_pronouns',
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'How Do People Refer to You?',
    paragraphs: (s) => [
      `${s.civilian.firstName} ${s.civilian.surname}. Choose the pronouns the city and narration will use for you.`,
    ],
    choices: (['he', 'she', 'they'] as Pronouns[]).map((p) => ({
      id: `pronoun_${p}`,
      label:
        p === 'he'
          ? 'He / Him / His'
          : p === 'she'
            ? 'She / Her / Hers'
            : 'They / Them / Theirs',
      effect: (s) => {
        s.civilian.pronouns = p;
      },
      nextSceneId: 'prologue_childhood_sky',
    })),
  },
};
