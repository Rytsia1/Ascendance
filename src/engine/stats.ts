import type { Attributes, GameState, Pronouns, Skills } from '../types/gameState';

export function clamp(value: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(value)));
}

/**
 * ChoiceScript-style fairmath (%+ / %-):
 * Positive delta moves asymptotically toward 100; negative delta moves toward 0.
 */
export function fairAdd(current: number, delta: number): number {
  if (delta >= 0) {
    return clamp(current + (100 - current) * (delta / 100), 1, 99);
  }
  return clamp(current + current * (delta / 100), 1, 99);
}

export function addAttribute(state: GameState, key: keyof Attributes, delta: number): void {
  state.attributes[key] = clamp(state.attributes[key] + delta, 1, 100);
  if (key === 'endurance') {
    syncMaxHp(state, delta > 0);
  }
}

export function addSkill(state: GameState, key: keyof Skills, delta: number, applyLearning = true): number {
  const effectiveDelta =
    applyLearning && delta > 0 && state.powers.hasEnhancedLearning ? delta * 2 : delta;
  const before = state.skills[key];
  state.skills[key] = clamp(before + effectiveDelta, 0, 100);
  return state.skills[key] - before;
}

export function syncMaxHp(state: GameState, healGain = false): void {
  const previousMax = state.maxHp;
  const nextMax = Math.max(4, state.attributes.endurance * 4);
  state.maxHp = nextMax;
  if (healGain && nextMax > previousMax) {
    state.hp = Math.min(nextMax, state.hp + (nextMax - previousMax));
  } else {
    state.hp = Math.min(nextMax, state.hp);
  }
}

export function healHp(state: GameState, amount: number): number {
  const before = state.hp;
  state.hp = Math.min(state.maxHp, state.hp + Math.max(0, Math.round(amount)));
  return state.hp - before;
}

export function damageHp(state: GameState, amount: number): number {
  const before = state.hp;
  state.hp = Math.max(0, state.hp - Math.max(0, Math.round(amount)));
  return before - state.hp;
}

export function applyDailyRegen(state: GameState): number {
  const tier = state.powers.regenTier;
  if (tier === 0 || state.hp >= state.maxHp) return 0;
  const fractions = [0, 0.25, 0.6, 1, 1];
  const healed = healHp(state, Math.ceil(state.maxHp * fractions[tier]));
  return healed;
}

export function getAttributeTier(attr: keyof Attributes, value: number): string {
  const tables: Record<keyof Attributes, Array<[number, string]>> = {
    strength: [
      [5, 'Feeble'],
      [9, 'Average'],
      [20, 'Strong'],
      [30, 'Olympic Athlete'],
      [50, 'Superhuman'],
      [70, 'Monstrous'],
      [90, 'Titan'],
      [100, 'Unbelievable'],
    ],
    agility: [
      [5, 'Impaired'],
      [9, 'Average'],
      [20, 'Good'],
      [30, 'Olympic Athlete'],
      [50, 'Superhuman'],
      [70, 'Incredible'],
      [90, 'Unearthly'],
      [100, 'Unbelievable'],
    ],
    endurance: [
      [5, 'Weak'],
      [9, 'Average'],
      [20, 'Good'],
      [30, 'Olympic Athlete'],
      [50, 'Remarkable'],
      [70, 'Monstrous'],
      [90, 'Unearthly'],
      [100, 'Unbelievable'],
    ],
    intelligence: [
      [5, 'Impaired'],
      [9, 'Average'],
      [20, 'Clever'],
      [30, 'Smart'],
      [50, 'Genius'],
      [70, 'Amazing'],
      [90, 'Unearthly'],
      [100, 'Unbelievable'],
    ],
    psyche: [
      [5, 'Weak'],
      [9, 'Average'],
      [20, 'Strong'],
      [30, 'Stubborn'],
      [50, 'Remarkable'],
      [70, 'Indomitable'],
      [90, 'Unearthly'],
      [100, 'Unbelievable'],
    ],
  };

  for (const [maxVal, label] of tables[attr]) {
    if (value <= maxVal) return label;
  }
  return 'Unbelievable';
}

export interface PronounForms {
  subj: string;
  obj: string;
  poss: string;
  subjCap: string;
  possCap: string;
  isAre: string;
  hasHave: string;
}

export function getPronouns(p: Pronouns): PronounForms {
  if (p === 'he') {
    return {
      subj: 'he',
      obj: 'him',
      poss: 'his',
      subjCap: 'He',
      possCap: 'His',
      isAre: 'is',
      hasHave: 'has',
    };
  }
  if (p === 'she') {
    return {
      subj: 'she',
      obj: 'her',
      poss: 'her',
      subjCap: 'She',
      possCap: 'Her',
      isAre: 'is',
      hasHave: 'has',
    };
  }
  return {
    subj: 'they',
    obj: 'them',
    poss: 'their',
    subjCap: 'They',
    possCap: 'Their',
    isAre: 'are',
    hasHave: 'have',
  };
}
