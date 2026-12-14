import type { DifficultyId, GameState, PowerCategory } from '../types/gameState';
import type { PowerDefinition } from '../types/powers';
import { CHEAT_CODES } from '../data/cheats';
import { ORIGIN_BY_ID } from '../data/origins';
import { POWER_BY_ID, POWER_CATALOG } from '../data/powers';

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  heroPoints: number;
  powerTierLabel: string;
  maxCheatWeightAllowed: number;
  note: string;
}

export const DIFFICULTY_CONFIGS: DifficultyConfig[] = [
  {
    id: 'ridiculously_easy',
    label: 'Ridiculously Easy',
    heroPoints: 1000,
    powerTierLabel: 'Omega-Class Apex',
    maxCheatWeightAllowed: 99,
    note: 'Virtually limitless Hero Points (1000). Build an unstoppable apex metahuman.',
  },
  {
    id: 'very_easy',
    label: 'Very Easy',
    heroPoints: 500,
    powerTierLabel: 'Alpha-Class Metahuman',
    maxCheatWeightAllowed: 2,
    note: 'Generous Hero Points (500) to dominate most threats.',
  },
  {
    id: 'easy',
    label: 'Easy',
    heroPoints: 400,
    powerTierLabel: 'Alpha-Class Metahuman',
    maxCheatWeightAllowed: 1,
    note: 'Extra Hero Points (400) for a forgiving heroic rise.',
  },
  {
    id: 'normal',
    label: 'Normal',
    heroPoints: 300,
    powerTierLabel: 'Beta-Class Metahuman',
    maxCheatWeightAllowed: 0,
    note: 'Recommended default (300 Hero Points). Balanced challenge and progression.',
  },
  {
    id: 'hard',
    label: 'Hard',
    heroPoints: 200,
    powerTierLabel: 'Gamma-Class Street Meta',
    maxCheatWeightAllowed: 0,
    note: 'Tight Hero Points (200). Smart tactics, gear, and hub prep matter.',
  },
  {
    id: 'very_hard',
    label: 'Very Hard',
    heroPoints: 100,
    powerTierLabel: 'Delta-Class Underdog',
    maxCheatWeightAllowed: 0,
    note: 'Scarce Hero Points (100). Every decision and dodge counts.',
  },
  {
    id: 'impossible',
    label: 'Impossible',
    heroPoints: 50,
    powerTierLabel: 'Baseline Street Survivor',
    maxCheatWeightAllowed: 0,
    note: 'Only 50 Hero Points. Survive Fairfield City through grit, wits, and steel.',
  },
];

export function getTotalCheatWeight(state: GameState): number {
  let weight = 0;
  for (const code of state.cheatsUsed) {
    const def = CHEAT_CODES.find((c) => c.code === code);
    weight += def ? def.cheatWeight : 1;
  }
  return weight;
}

export function isDifficultyAllowed(state: GameState, diffId: DifficultyId): boolean {
  const cfg = DIFFICULTY_CONFIGS.find((d) => d.id === diffId);
  if (!cfg) return false;
  return getTotalCheatWeight(state) <= cfg.maxCheatWeightAllowed;
}

export function applyDifficulty(state: GameState, diffId: DifficultyId): boolean {
  const cfg = DIFFICULTY_CONFIGS.find((d) => d.id === diffId);
  if (!cfg || !isDifficultyAllowed(state, diffId)) return false;

  // Preserve any bonus hero points already granted by cheat codes before setting base difficulty
  const bonusFromCheats = Math.max(0, state.startingHeroPoints - 300);
  state.difficulty = cfg.id;
  state.difficultyLabel = cfg.label;
  state.powerTierLabel = cfg.powerTierLabel;
  state.startingHeroPoints = cfg.heroPoints + bonusFromCheats;
  state.heroPointsRemaining = state.startingHeroPoints;
  return true;
}

export function applyCheatCode(state: GameState, rawInput: string): { ok: boolean; message: string } {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, message: 'Enter a cheat code to apply.' };
  }
  const normalized = trimmed.toLowerCase();
  const cheat = CHEAT_CODES.find(
    (c) =>
      c.code.toLowerCase() === normalized ||
      (c.aliases && c.aliases.some((a) => a.toLowerCase() === normalized)),
  );
  if (!cheat) {
    return { ok: false, message: `Code "${trimmed}" was not recognized.` };
  }
  if (state.cheatsUsed.includes(cheat.code)) {
    return { ok: false, message: `Code "${cheat.code}" has already been activated.` };
  }
  state.cheatsUsed.push(cheat.code);
  const effectMsg = cheat.apply(state);
  // Enforce difficulty cap immediately if needed
  if (!isDifficultyAllowed(state, state.difficulty)) {
    const fallback = DIFFICULTY_CONFIGS.find((d) => isDifficultyAllowed(state, d.id));
    if (fallback) {
      state.difficulty = fallback.id;
      state.difficultyLabel = fallback.label;
      state.powerTierLabel = fallback.powerTierLabel;
    }
  }
  return { ok: true, message: effectMsg };
}

export function isPowerAllowedByOrigin(state: GameState, power: PowerDefinition): boolean {
  if (state.allForOneUnlocked) {
    return true;
  }
  if (!state.powerOrigin) return power.category === 'other';
  const originDef = ORIGIN_BY_ID[state.powerOrigin];
  if (!originDef) return false;
  return originDef.allowedPowers.includes(power.id);
}

export function getPowerEligibility(
  state: GameState,
  power: PowerDefinition,
): { eligible: boolean; reason?: string } {
  if (state.powers.purchasedIds.includes(power.id)) {
    return { eligible: false, reason: 'Already owned' };
  }
  if (!isPowerAllowedByOrigin(state, power)) {
    return { eligible: false, reason: 'Outside your Power Origin' };
  }
  if (power.inventorOnly && state.powerOrigin !== 'inventor' && !state.allForOneUnlocked) {
    return { eligible: false, reason: 'Inventor origin only' };
  }
  if (power.nonInventorOnly && state.powerOrigin === 'inventor' && !state.allForOneUnlocked) {
    return { eligible: false, reason: 'Biological/elemental origins only' };
  }
  if (power.minIntelligence && state.attributes.intelligence < power.minIntelligence) {
    return { eligible: false, reason: `Requires INT ${power.minIntelligence}+` };
  }
  if (power.requiresArmorSuit && !state.powers.hasArmorSuit) {
    return { eligible: false, reason: 'Requires an Inventor Exo-Armor Suit first' };
  }
  if (power.exclusiveGroup) {
    const conflict = state.powers.purchasedIds
      .map((id) => POWER_BY_ID[id])
      .find((owned) => owned && owned.exclusiveGroup === power.exclusiveGroup);
    if (conflict) {
      return { eligible: false, reason: `Exclusive with ${conflict.name}` };
    }
  }
  if (state.heroPointsRemaining < power.cost) {
    return { eligible: false, reason: `Needs ${power.cost} Hero Points` };
  }
  return { eligible: true };
}

export function getPowersForCategory(
  state: GameState,
  category: PowerCategory,
): Array<{ power: PowerDefinition; eligible: boolean; owned: boolean; reason?: string }> {
  return POWER_CATALOG.filter(
    (p) => p.category === category && isPowerAllowedByOrigin(state, p),
  ).map((power) => {
    const owned = state.powers.purchasedIds.includes(power.id);
    const check = getPowerEligibility(state, power);
    return {
      power,
      owned,
      eligible: check.eligible,
      reason: owned ? 'Owned' : check.reason,
    };
  });
}

export function purchasePower(
  state: GameState,
  powerId: string,
): { ok: boolean; message: string } {
  const power = POWER_BY_ID[powerId];
  if (!power) return { ok: false, message: 'Unknown power.' };
  const check = getPowerEligibility(state, power);
  if (!check.eligible) {
    return { ok: false, message: check.reason ?? 'Cannot purchase this power.' };
  }
  state.heroPointsRemaining -= power.cost;
  state.powers.purchasedIds.push(power.id);
  power.apply(state);
  return { ok: true, message: `Acquired ${power.name} (-${power.cost} pts).` };
}
