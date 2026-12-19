import type { PowerDefinition } from '../../types/powers';
import { addAttribute, addSkill } from '../../engine/stats';

export const OTHER_POWERS: PowerDefinition[] = [
  {
    id: 'bg_bodybuilder_1',
    name: 'Amateur Bodybuilder (STR +5, END +5)',
    category: 'other',
    cost: 10,
    exclusiveGroup: 'bodybuilder_bg',
    summary: 'Years of weight training gave you a sturdy frame.',
    apply: (s) => {
      addAttribute(s, 'strength', 5);
      addAttribute(s, 'endurance', 5);
    },
  },
  {
    id: 'bg_bodybuilder_2',
    name: 'Pro Bodybuilder (STR +10, END +10)',
    category: 'other',
    cost: 20,
    exclusiveGroup: 'bodybuilder_bg',
    summary: 'Peak natural conditioning and impressive physical power.',
    apply: (s) => {
      addAttribute(s, 'strength', 10);
      addAttribute(s, 'endurance', 10);
    },
  },
  {
    id: 'bg_athlete_1',
    name: 'Amateur Athlete (AGI +5)',
    category: 'other',
    cost: 5,
    exclusiveGroup: 'athlete_bg',
    summary: 'Quick footwork from competitive sports.',
    apply: (s) => addAttribute(s, 'agility', 5),
  },
  {
    id: 'bg_athlete_2',
    name: 'Pro Athlete (AGI +10)',
    category: 'other',
    cost: 10,
    exclusiveGroup: 'athlete_bg',
    summary: 'Fluid balance and sprint speed honed on the track.',
    apply: (s) => addAttribute(s, 'agility', 10),
  },
  {
    id: 'bg_stubborn',
    name: 'Iron-Willed & Stubborn (PSY +7, INT -2)',
    category: 'other',
    cost: 5,
    summary: 'You refuse to bend when pushed, even when logic says you should.',
    apply: (s) => {
      addAttribute(s, 'psyche', 7);
      addAttribute(s, 'intelligence', -2);
    },
  },
  {
    id: 'bg_college_1',
    name: 'Honors Graduate (INT +5)',
    category: 'other',
    cost: 5,
    exclusiveGroup: 'college_bg',
    summary: 'Excelled during your undergraduate studies.',
    apply: (s) => addAttribute(s, 'intelligence', 5),
  },
  {
    id: 'bg_college_2',
    name: "Master's Degree (INT +10)",
    category: 'other',
    cost: 10,
    exclusiveGroup: 'college_bg',
    summary: 'Deep graduate-level expertise and analytical discipline.',
    apply: (s) => addAttribute(s, 'intelligence', 10),
  },
  {
    id: 'bg_college_3',
    name: 'Doctorate / PhD (INT +15)',
    category: 'other',
    cost: 15,
    exclusiveGroup: 'college_bg',
    summary: 'Published researcher with formidable intellectual rigor.',
    apply: (s) => addAttribute(s, 'intelligence', 15),
  },
  {
    id: 'bg_martial_1',
    name: 'Martial Arts Hobbyist (Fighting +10)',
    category: 'other',
    cost: 10,
    exclusiveGroup: 'martial_arts_bg',
    summary: 'You trained for years in kickboxing and grappling.',
    apply: (s) => addSkill(s, 'fighting', 10, false),
  },
  {
    id: 'bg_martial_2',
    name: 'Dedicated Martial Artist (Fighting +20)',
    category: 'other',
    cost: 20,
    exclusiveGroup: 'martial_arts_bg',
    summary: 'Sparring and combat forms are second nature to you.',
    apply: (s) => addSkill(s, 'fighting', 20, false),
  },
  {
    id: 'bg_sharp_eyes',
    name: 'Sharp Shooter Training (Marksmanship +10)',
    category: 'other',
    cost: 10,
    summary: 'Steady hands and crisp range discipline.',
    apply: (s) => addSkill(s, 'marksmanship', 10, false),
  },
  {
    id: 'bg_wealth_500',
    name: 'Rainy-Day Stash (+$500)',
    category: 'other',
    cost: 5,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $500 tucked away for rent or street gear.',
    apply: (s) => {
      s.money += 500;
    },
  },
  {
    id: 'bg_wealth_1000',
    name: 'Emergency Savings (+$1,000)',
    category: 'other',
    cost: 10,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $1,000 in liquid funds.',
    apply: (s) => {
      s.money += 1000;
    },
  },
  {
    id: 'bg_wealth_3000',
    name: 'Comfortable Cushion (+$3,000)',
    category: 'other',
    cost: 35,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $3,000 for gear, rent, or workshop parts.',
    apply: (s) => {
      s.money += 3000;
    },
  },
  {
    id: 'bg_wealth_10000',
    name: 'Trust Fund / Windfall (+$10,000)',
    category: 'other',
    cost: 100,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $10,000—enough to fund a workshop or early syndicate.',
    apply: (s) => {
      s.money += 10000;
    },
  },
  {
    id: 'bg_wealth_25000',
    name: 'Private Investor Reserve (+$25,000)',
    category: 'other',
    cost: 250,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $25,000 in liquid Fairfield accounts for elite armor and ops.',
    apply: (s) => {
      s.money += 25000;
    },
  },
  {
    id: 'bg_wealth_60000',
    name: 'Quiet Fortune (+$60,000)',
    category: 'other',
    cost: 600,
    exclusiveGroup: 'wealth_bg',
    summary: 'Start with an extra $60,000—independent wealth worthy of a masked billionaire.',
    apply: (s) => {
      s.money += 60000;
    },
  },
];
