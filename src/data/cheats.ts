import type { Attributes, CheatSettings, FamilyMemberId, Skills } from '../types/gameState';
import type { CheatCodeDefinition } from '../types/powers';
import { addAttribute, addSkill, fairAdd } from '../engine/stats';

export const CHEAT_LIMITS = {
  heroPointsMax: 5000,
  moneyMax: 1_000_000,
  attributeBonusMax: 92, // Base 8 + 92 = 100 max attribute
  skillBonusMax: 90, // Base 10 + 90 = 100 max skill
  relationshipBoostMax: 100,
} as const;

export interface CheatToggleOption {
  id: 'allForOne' | 'autoFinishWork';
  label: string;
  description: string;
}

export const CHEAT_TOGGLE_OPTIONS: readonly CheatToggleOption[] = [
  {
    id: 'allForOne',
    label: 'All For One (Unlock All 10 Power Origins)',
    description: 'Access powers from every Origin simultaneously in the Power Forge.',
  },
  {
    id: 'autoFinishWork',
    label: 'Auto-Finish Day Job (100% Work Project)',
    description: 'Start with your civilian work assignment already completed at 100%.',
  },
] as const;

export interface AttributeStepperMeta {
  key: keyof Attributes;
  label: string;
  shortLabel: string;
  note?: string;
}

export const CHEAT_ATTRIBUTE_STEPPERS: readonly AttributeStepperMeta[] = [
  { key: 'strength', label: 'Strength (STR)', shortLabel: 'STR' },
  { key: 'agility', label: 'Agility (AGI)', shortLabel: 'AGI' },
  { key: 'endurance', label: 'Endurance (END)', shortLabel: 'END', note: '+4 Max HP per point' },
  { key: 'intelligence', label: 'Intelligence (INT)', shortLabel: 'INT' },
  { key: 'psyche', label: 'Psyche (PSY)', shortLabel: 'PSY' },
] as const;

export interface SkillStepperMeta {
  key: keyof Skills;
  label: string;
}

export const CHEAT_SKILL_STEPPERS: readonly SkillStepperMeta[] = [
  { key: 'fighting', label: 'Fighting' },
  { key: 'marksmanship', label: 'Marksmanship' },
  { key: 'engineering', label: 'Engineering' },
  { key: 'firstAid', label: 'First Aid' },
  { key: 'journalism', label: 'Journalism' },
  { key: 'law', label: 'Law' },
] as const;

function clampCheatInt(value: unknown, max: number): number {
  const num = typeof value === 'number' && Number.isFinite(value) ? Math.round(value) : 0;
  return Math.max(0, Math.min(max, num));
}

export function sanitizeCheatSettings(raw?: Partial<CheatSettings>): CheatSettings {
  return {
    allForOne: Boolean(raw?.allForOne),
    autoFinishWork: Boolean(raw?.autoFinishWork),
    bonusHeroPoints: clampCheatInt(raw?.bonusHeroPoints, CHEAT_LIMITS.heroPointsMax),
    bonusMoney: clampCheatInt(raw?.bonusMoney, CHEAT_LIMITS.moneyMax),
    attributes: {
      strength: clampCheatInt(raw?.attributes?.strength, CHEAT_LIMITS.attributeBonusMax),
      agility: clampCheatInt(raw?.attributes?.agility, CHEAT_LIMITS.attributeBonusMax),
      endurance: clampCheatInt(raw?.attributes?.endurance, CHEAT_LIMITS.attributeBonusMax),
      intelligence: clampCheatInt(raw?.attributes?.intelligence, CHEAT_LIMITS.attributeBonusMax),
      psyche: clampCheatInt(raw?.attributes?.psyche, CHEAT_LIMITS.attributeBonusMax),
    },
    skills: {
      fighting: clampCheatInt(raw?.skills?.fighting, CHEAT_LIMITS.skillBonusMax),
      marksmanship: clampCheatInt(raw?.skills?.marksmanship, CHEAT_LIMITS.skillBonusMax),
      engineering: clampCheatInt(raw?.skills?.engineering, CHEAT_LIMITS.skillBonusMax),
      firstAid: clampCheatInt(raw?.skills?.firstAid, CHEAT_LIMITS.skillBonusMax),
      journalism: clampCheatInt(raw?.skills?.journalism, CHEAT_LIMITS.skillBonusMax),
      law: clampCheatInt(raw?.skills?.law, CHEAT_LIMITS.skillBonusMax),
    },
    relationshipBoost: clampCheatInt(raw?.relationshipBoost, CHEAT_LIMITS.relationshipBoostMax),
  };
}

export function summarizeCheatSettings(raw: CheatSettings): string[] {
  const s = sanitizeCheatSettings(raw);
  const items: string[] = [];

  if (s.allForOne) items.push('AllForOne');
  if (s.autoFinishWork) items.push('Auto-Finish Work');
  if (s.bonusHeroPoints > 0) items.push(`+${s.bonusHeroPoints.toLocaleString()} Hero Points`);
  if (s.bonusMoney > 0) items.push(`+$${s.bonusMoney.toLocaleString()}`);

  for (const attr of CHEAT_ATTRIBUTE_STEPPERS) {
    const val = s.attributes[attr.key];
    if (val > 0) items.push(`+${val} ${attr.shortLabel}`);
  }
  for (const skill of CHEAT_SKILL_STEPPERS) {
    const val = s.skills[skill.key];
    if (val > 0) items.push(`+${val} ${skill.label}`);
  }
  if (s.relationshipBoost > 0) {
    items.push(`+${s.relationshipBoost}% Relationships`);
  }

  return items;
}

export function hasActiveCheats(raw?: Partial<CheatSettings>): boolean {
  return summarizeCheatSettings(sanitizeCheatSettings(raw)).length > 0;
}

export function boostAllRelationships(
  state: Parameters<CheatCodeDefinition['apply']>[0],
  delta: number,
): void {
  state.relationships.detectiveHalloway = fairAdd(state.relationships.detectiveHalloway, delta);
  state.relationships.armoryDealer = fairAdd(state.relationships.armoryDealer, delta);
  state.relationships.docksBroker = fairAdd(state.relationships.docksBroker, delta);
  state.relationships.uhaContact = fairAdd(state.relationships.uhaContact, delta);
  for (const id of ['joshua', 'amanda', 'brian', 'rosemary'] as FamilyMemberId[]) {
    if (state.family[id].alive) {
      state.family[id].relationship = fairAdd(state.family[id].relationship, delta);
    }
  }
}

export const CHEAT_CODES: CheatCodeDefinition[] = [
  {
    code: 'AllForOne',
    aliases: ['allforone'],
    description: 'Unlocks powers from all 10 Power Origins simultaneously in the Power Forge.',
    cheatWeight: 1,
    apply: (s) => {
      s.allForOneUnlocked = true;
      return 'AllForOne activated! You now have access to powers across all 10 Origins in the Power Forge.';
    },
  },
  {
    code: 'powerbooster',
    description: 'Grants +100 extra Hero Points.',
    cheatWeight: 1,
    apply: (s) => {
      s.startingHeroPoints += 100;
      s.heroPointsRemaining += 100;
      return `Granted +100 Hero Points (available: ${s.heroPointsRemaining}).`;
    },
  },
  {
    code: 'megabooster',
    description: 'Grants +200 extra Hero Points.',
    cheatWeight: 1,
    apply: (s) => {
      s.startingHeroPoints += 200;
      s.heroPointsRemaining += 200;
      return `Granted +200 Hero Points (available: ${s.heroPointsRemaining}).`;
    },
  },
  {
    code: 'touchedbymidas',
    description: 'Start with an extra $30,000.',
    cheatWeight: 1,
    apply: (s) => {
      s.money += 30000;
      return 'Fortunate windfall! Added $30,000 to your starting funds.';
    },
  },
  {
    code: 'alldone',
    description: 'Allows instant completion of your day-job work project.',
    cheatWeight: 1,
    apply: (s) => {
      s.cheatAutoFinishWork = true;
      s.civilian.workProgress = 100;
      return 'All-nighter overdrive enabled: your work assignment is already at 100%.';
    },
  },
  {
    code: 'strengthofgoliath',
    description: 'Grants +20 Starting STR.',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'strength', 20);
      return `Magliblirium Surge: STR +20 (now ${s.attributes.strength}).`;
    },
  },
  {
    code: 'stoneofstrength',
    description: 'Grants +50 Starting STR.',
    cheatWeight: 3,
    apply: (s) => {
      addAttribute(s, 'strength', 50);
      return `Titan Shard: STR +50 (now ${s.attributes.strength}).`;
    },
  },
  {
    code: 'agilityofaspider',
    description: 'Grants +20 Starting AGI.',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'agility', 20);
      return `Magliblirium Surge: AGI +20 (now ${s.attributes.agility}).`;
    },
  },
  {
    code: 'stoneofagility',
    aliases: ['stoneofsgility'],
    description: 'Grants +10 Starting AGI.',
    cheatWeight: 1,
    apply: (s) => {
      addAttribute(s, 'agility', 10);
      return `Shard of Reflexes: AGI +10 (now ${s.attributes.agility}).`;
    },
  },
  {
    code: 'enduranceofabear',
    description: 'Grants +20 Starting END (+80 Max HP).',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'endurance', 20);
      return `Magliblirium Surge: END +20 (Max HP is now ${s.maxHp}).`;
    },
  },
  {
    code: 'stoneofendurance',
    description: 'Grants +10 Starting END (+40 Max HP).',
    cheatWeight: 1,
    apply: (s) => {
      addAttribute(s, 'endurance', 10);
      return `Shard of Resilience: END +10 (Max HP is now ${s.maxHp}).`;
    },
  },
  {
    code: 'intelligenceofnewton',
    description: 'Grants +20 Starting INT.',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'intelligence', 20);
      return `Magliblirium Surge: INT +20 (now ${s.attributes.intelligence}).`;
    },
  },
  {
    code: 'stoneofintelligence',
    description: 'Grants +10 Starting INT.',
    cheatWeight: 1,
    apply: (s) => {
      addAttribute(s, 'intelligence', 10);
      return `Shard of Clarity: INT +10 (now ${s.attributes.intelligence}).`;
    },
  },
  {
    code: 'psycheofstubborness',
    aliases: ['psycheofstubbornness'],
    description: 'Grants +20 Starting PSY.',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'psyche', 20);
      return `Magliblirium Surge: PSY +20 (now ${s.attributes.psyche}).`;
    },
  },
  {
    code: 'stoneofpsyche',
    description: 'Grants +10 Starting PSY.',
    cheatWeight: 1,
    apply: (s) => {
      addAttribute(s, 'psyche', 10);
      return `Shard of Will: PSY +10 (now ${s.attributes.psyche}).`;
    },
  },
  {
    code: 'ultimatefighter',
    description: 'Grants +50 Fighting.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'fighting', 50, false);
      return `Combat Mastery: Fighting is now ${s.skills.fighting}.`;
    },
  },
  {
    code: 'greatfighter',
    description: 'Grants +40 Fighting.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'fighting', 40, false);
      return `Ring Veteran: Fighting is now ${s.skills.fighting}.`;
    },
  },
  {
    code: 'bullseye',
    description: 'Grants +50 Marksmanship.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'marksmanship', 50, false);
      return `Deadeye Mastery: Marksmanship is now ${s.skills.marksmanship}.`;
    },
  },
  {
    code: 'thehawk',
    description: 'Grants +40 Marksmanship.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'marksmanship', 40, false);
      return `Sharpshooter: Marksmanship is now ${s.skills.marksmanship}.`;
    },
  },
  {
    code: 'greatengineer',
    description: 'Grants +50 Engineering.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'engineering', 50, false);
      return `Master Artificer: Engineering is now ${s.skills.engineering}.`;
    },
  },
  {
    code: 'brunel',
    description: 'Grants +40 Engineering.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'engineering', 40, false);
      return `Chief Designer: Engineering is now ${s.skills.engineering}.`;
    },
  },
  {
    code: 'giftoflife',
    description: 'Grants +50 First Aid.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'firstAid', 50, false);
      return `Field Surgeon: First Aid is now ${s.skills.firstAid}.`;
    },
  },
  {
    code: 'giftofaid',
    description: 'Grants +40 First Aid.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'firstAid', 40, false);
      return `Trauma Medic: First Aid is now ${s.skills.firstAid}.`;
    },
  },
  {
    code: 'pulishertitle',
    aliases: ['pulitzertitle'],
    description: 'Grants +50 Journalism.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'journalism', 50, false);
      return `Investigative Legend: Journalism is now ${s.skills.journalism}.`;
    },
  },
  {
    code: 'greatjournalist',
    description: 'Grants +40 Journalism.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'journalism', 40, false);
      return `Front-Page Reporter: Journalism is now ${s.skills.journalism}.`;
    },
  },
  {
    code: 'superlawyer',
    description: 'Grants +50 Law.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'law', 50, false);
      return `Courtroom Ace: Law is now ${s.skills.law}.`;
    },
  },
  {
    code: 'lawyer',
    description: 'Grants +40 Law.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'law', 40, false);
      return `Trial Counsel: Law is now ${s.skills.law}.`;
    },
  },
  {
    code: 'friendswithall',
    description: 'Boosts all starting family & Fairfield City relationships (+25%).',
    cheatWeight: 1,
    apply: (s) => {
      boostAllRelationships(s, 25);
      return 'Warm Presence: your family and contacts across Fairfield City start closer to you.';
    },
  },
  {
    code: 'likedbyall',
    description: 'Boosts all starting family & Fairfield City relationships (+30%).',
    cheatWeight: 1,
    apply: (s) => {
      boostAllRelationships(s, 30);
      return 'Popular Figure: your family and Fairfield contacts start notably warmer toward you.';
    },
  },
  {
    code: 'lovedbyall',
    description: 'Greatly boosts all starting family & Fairfield City relationships (+45%).',
    cheatWeight: 1,
    apply: (s) => {
      boostAllRelationships(s, 45);
      return 'Deep Trust: your family and contacts across Fairfield City start strongly loyal to you.';
    },
  },
];
