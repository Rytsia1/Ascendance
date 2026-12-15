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
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Ascendance',
    heading: 'Ascendance',
    paragraphs: (s) => [
      'Thirteen years ago tonight, humanity cracked an extinction-bound asteroid in high orbit—and its shattered fragments scattered Magliblirium, the Philosopher Stone, across the world. In Fairfield City, life moved on.',
      'This is an interactive superhero and supervillain novel. Open "Show Stats" or "Book" in the top bar at any time to review your character, double-life perception, family, and four-act progress.',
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
    chapterTitle: 'Before You Begin',
    heading: 'Before You Begin',
    paragraphs: () => [
      'This story remembers.',
      'The choices you make will be kept, and some of them will come back. Not always soon, and not always where you expect them. Nothing is marked as the right answer in advance, and there is no warning before the ones that matter.',
      'Choose as if it counts.',
    ],
    choices: [
      {
        id: 'disclaimer_accept',
        label: 'Begin Prologue: Before.',
        nextSceneId: 'prologue_childhood_sky',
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
    actNumber: 1,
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
    actNumber: 1,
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
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Your Name',
    paragraphs: () => [
      'You are eleven, standing in the damp September air with your sleeves pulled over your knuckles, watching the last amber streak go dark over Lake Michigan.',
      'What is your first name?',
    ],
    input: {
      id: 'first_name_input',
      prompt: 'First Name',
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
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Family Name',
    paragraphs: (s) => [
      `And the surname beside ${s.civilian.firstName}? Your family—Joshua, Amanda, Brian, and Rosemary—share this name.`,
    ],
    input: {
      id: 'surname_input',
      prompt: 'Last Name',
      placeholder: 'Carter',
      defaultValue: (s) => s.civilian.surname,
      submitLabel: 'Confirm Last Name',
      maxLength: 28,
      onSubmit: (state, value) => {
        state.civilian.surname = value.trim() || 'Carter';
        return 'identity_gender';
      },
    },
  },

  identity_gender: {
    id: 'identity_gender',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Who You Are',
    paragraphs: (s) => [
      `${s.civilian.firstName} ${s.civilian.surname}. How do you define your gender?`,
    ],
    choices: [
      {
        id: 'gender_male',
        label: 'Male.',
        effect: (s) => {
          s.civilian.gender = 'Male';
          s.civilian.pronouns = 'he';
        },
        nextSceneId: 'identity_pronouns',
      },
      {
        id: 'gender_female',
        label: 'Female.',
        effect: (s) => {
          s.civilian.gender = 'Female';
          s.civilian.pronouns = 'she';
        },
        nextSceneId: 'identity_pronouns',
      },
      {
        id: 'gender_nonbinary',
        label: 'Non-Binary.',
        effect: (s) => {
          s.civilian.gender = 'Non-Binary';
          s.civilian.pronouns = 'they';
        },
        nextSceneId: 'identity_pronouns',
      },
      {
        id: 'gender_custom',
        label: 'Something else—I want to define my own gender.',
        nextSceneId: 'identity_gender_custom',
      },
    ],
  },

  identity_gender_custom: {
    id: 'identity_gender_custom',
    mode: 'input',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Define Your Gender',
    paragraphs: () => ['How would you define your gender in your own words?'],
    input: {
      id: 'gender_custom_input',
      prompt: 'Gender',
      placeholder: 'e.g. Genderfluid, Agender, Demiboy...',
      defaultValue: (s) => (s.civilian.gender === 'Unspecified' ? '' : s.civilian.gender),
      submitLabel: 'Confirm Gender',
      maxLength: 36,
      onSubmit: (state, value) => {
        state.civilian.gender = value.trim() || 'Non-Binary';
        return 'identity_pronouns';
      },
    },
  },

  identity_pronouns: {
    id: 'identity_pronouns',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'When People Talk About You',
    paragraphs: (s) => [
      `${s.civilian.firstName} ${s.civilian.surname}. When people talk about you, what do they call you?`,
    ],
    choices: (['he', 'she', 'they'] as Pronouns[]).map((p) => ({
      id: `pronoun_${p}`,
      label: p === 'he' ? 'He / him.' : p === 'she' ? 'She / her.' : 'They / them.',
      effect: (s) => {
        s.civilian.pronouns = p;
      },
      nextSceneId: 'identity_ethnicity',
    })),
  },

  identity_ethnicity: {
    id: 'identity_ethnicity',
    mode: 'character_creator',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Where Your Family Comes From',
    paragraphs: (s) => [
      `Fairfield City is a patchwork of a dozen neighborhoods and twice as many accents. Select one heritage for the ${s.civilian.surname} family, choose multiple if you are mixed, or write it in your own words.`,
    ],
    characterCreator: {
      kind: 'ethnicity',
      nextSceneId: 'prologue_childhood_strength',
    },
  },
};
