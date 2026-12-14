import type { OccupationId, Pronouns } from '../../types/gameState';
import type { SceneNode } from '../../types/scene';
import { CHEAT_CODES } from '../cheats';
import {
  DIFFICULTY_CONFIGS,
  applyCheatCode,
  applyDifficulty,
  getTotalCheatWeight,
  isDifficultyAllowed,
} from '../../engine/powerSystem';
import { addAttribute, addSkill } from '../../engine/stats';

const OCCUPATIONS: Record<
  OccupationId,
  {
    label: string;
    salary: number;
    rent: number;
    apartment: string;
    project: string;
    bonusDesc: string;
    applyBonus: (s: Parameters<NonNullable<SceneNode['onEnter']>>[0]) => void;
  }
> = {
  reporter: {
    label: 'Metro Chronicle Reporter',
    salary: 3200,
    rent: 1400,
    apartment: 'Midtown Studio Apartment',
    project: 'Resonance Aftermath Investigative Feature',
    bonusDesc: 'Journalism +20, Law +5',
    applyBonus: (s) => {
      addSkill(s, 'journalism', 20, false);
      addSkill(s, 'law', 5, false);
    },
  },
  engineer: {
    label: 'Apex Systems Junior Engineer',
    salary: 3800,
    rent: 1600,
    apartment: 'Tech District Loft',
    project: 'Grid Stabilizer Circuit Prototype',
    bonusDesc: 'Engineering +20, INT +4',
    applyBonus: (s) => {
      addSkill(s, 'engineering', 20, false);
      addAttribute(s, 'intelligence', 4);
    },
  },
  attorney: {
    label: 'Public Defender Associate',
    salary: 3600,
    rent: 1550,
    apartment: 'Civic Quarter Walk-Up',
    project: 'Metahuman Civil Rights Case Brief',
    bonusDesc: 'Law +20, Journalism +5, PSY +3',
    applyBonus: (s) => {
      addSkill(s, 'law', 20, false);
      addSkill(s, 'journalism', 5, false);
      addAttribute(s, 'psyche', 3);
    },
  },
  paramedic: {
    label: 'Metro EMS Paramedic',
    salary: 3000,
    rent: 1300,
    apartment: 'Harborview Flat',
    project: 'Triage Trauma Protocol Certification',
    bonusDesc: 'First Aid +25, END +3',
    applyBonus: (s) => {
      addSkill(s, 'firstAid', 25, false);
      addAttribute(s, 'endurance', 3);
    },
  },
  clerk: {
    label: 'Night-Shift Logistics Clerk',
    salary: 2600,
    rent: 1100,
    apartment: 'Lower East Basement Studio',
    project: 'Quarterly Freight Manifest Audit',
    bonusDesc: 'Fighting +10, Marksmanship +10, +$300 cash',
    applyBonus: (s) => {
      addSkill(s, 'fighting', 10, false);
      addSkill(s, 'marksmanship', 10, false);
      s.money += 300;
    },
  },
};

export const SETUP_SCENES: Record<string, SceneNode> = {
  title_screen: {
    id: 'title_screen',
    chapterNumber: 0,
    chapterTitle: 'Setup & Prelude',
    heading: 'Ascendant: Neo-Metropolis',
    paragraphs: (s) => [
      'Three months ago, a blinding quantum wave known as the Resonance Pulse swept across Neo-Metropolis Bay. Overnight, ordinary commuters, engineers, and street hustlers woke with impossible powers—and the city’s fragile balance cracked wide open.',
      'This is an interactive superhero and supervillain RPG powered by your stats, powers, personality, and choices. Consult the "Show Stats" button in the top bar at any time to review your attributes, skills, health, money, relationships, and powers.',
      s.cheatsUsed.length > 0
        ? `Active setup: ${s.difficultyLabel} (${s.startingHeroPoints} Hero Points) · Active cheat codes: ${s.cheatsUsed.join(', ')}.`
        : `Current difficulty: ${s.difficultyLabel} (${s.startingHeroPoints} Hero Points to spend in the Power Forge).`,
    ],
    choices: [
      {
        id: 'start_now',
        label: (s) => `Begin your story (${s.difficultyLabel} — ${s.startingHeroPoints} Hero Points).`,
        nextSceneId: 'identity_name',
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

  difficulty_menu: {
    id: 'difficulty_menu',
    chapterNumber: 0,
    chapterTitle: 'Difficulty Settings',
    heading: 'Difficulty Settings',
    paragraphs: (s) => [
      'Your difficulty setting determines how many Hero Points you receive to forge your powers, as well as the toughness of enemies you encounter across Neo-Metropolis.',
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
    heading: 'Resonance Override Console',
    paragraphs: (s) => [
      'Optional cheat codes let you experiment with wild builds, extra Hero Points, or cross-origin powers. Note that using cheat codes restricts Hard/Very Hard/Impossible difficulties.',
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
    chapterTitle: 'Prologue: The Pulse',
    heading: 'Who Were You Before the Sky Lit Up?',
    paragraphs: () => [
      'Before the sirens, before the headlines, before Neo-Metropolis started whispering about metahumans in the rain—you were just another face trying to make rent in a city of twelve million people.',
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
    chapterTitle: 'Prologue: The Pulse',
    heading: 'Family Name',
    paragraphs: (s) => [
      `And your surname, ${s.civilian.firstName}?`,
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
    chapterTitle: 'Prologue: The Pulse',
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
      nextSceneId: 'identity_occupation',
    })),
  },

  identity_occupation: {
    id: 'identity_occupation',
    chapterNumber: 0,
    chapterTitle: 'Prologue: The Pulse',
    heading: 'Your Day Job in Neo-Metropolis',
    paragraphs: () => [
      'Even metahumans have landlords. Your civilian occupation shapes your starting skills, monthly salary, apartment, and the work assignment hanging over your head this week.',
    ],
    choices: (Object.keys(OCCUPATIONS) as OccupationId[]).map((occId) => {
      const occ = OCCUPATIONS[occId];
      return {
        id: `occ_${occId}`,
        label: `${occ.label} — Salary $${occ.salary}/mo, Rent $${occ.rent}/mo.`,
        hint: { kind: 'skill', label: occ.bonusDesc },
        effect: (s) => {
          s.civilian.occupation = occId;
          s.civilian.occupationLabel = occ.label;
          s.civilian.monthlySalary = occ.salary;
          s.civilian.monthlyRent = occ.rent;
          s.civilian.apartment = occ.apartment;
          s.civilian.workProjectName = occ.project;
          occ.applyBonus(s);
        },
        nextSceneId: 'prologue_awakening',
      };
    }),
  },
};
