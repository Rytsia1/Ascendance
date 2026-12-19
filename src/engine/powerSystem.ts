import type {
  Attributes,
  CheatSettings,
  DifficultyId,
  FamilyMemberId,
  GameState,
  InventorMode,
  PowerCategory,
  Skills,
} from '../types/gameState';
import type { PowerDefinition } from '../types/powers';
import {
  CHEAT_CODES,
  boostAllRelationships,
  sanitizeCheatSettings,
  summarizeCheatSettings,
} from '../data/cheats';
import { ORIGIN_BY_ID } from '../data/origins';
import { POWER_BY_ID, POWER_CATALOG } from '../data/powers';
import { DIFFICULTY_COMBAT_PROFILES } from './combat/formulas';
import { createDefaultCheatSettings, createInitialGameState } from './initialState';
import { addAttribute, addSkill } from './stats';

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  heroPoints: number;
  enemyMultiplier: number;
  powerTierLabel: string;
  maxCheatWeightAllowed: number;
  note: string;
}

export const DIFFICULTY_CONFIGS: DifficultyConfig[] = [
  {
    id: 'ridiculously_easy',
    label: 'Ridiculously Easy',
    heroPoints: 1000,
    enemyMultiplier: DIFFICULTY_COMBAT_PROFILES.ridiculously_easy.statMultiplier,
    powerTierLabel: 'Omega-Class Apex',
    maxCheatWeightAllowed: 99,
    note: '1,000 Hero Points · Enemies 0.80x stats. Build an unstoppable apex metahuman.',
  },
  {
    id: 'very_easy',
    label: 'Very Easy',
    heroPoints: 500,
    enemyMultiplier: DIFFICULTY_COMBAT_PROFILES.very_easy.statMultiplier,
    powerTierLabel: 'Alpha-Class Metahuman',
    maxCheatWeightAllowed: 99,
    note: '500 Hero Points · Enemies 0.85x stats. Generous budget to dominate most threats.',
  },
  {
    id: 'easy',
    label: 'Easy',
    heroPoints: 400,
    enemyMultiplier: DIFFICULTY_COMBAT_PROFILES.easy.statMultiplier,
    powerTierLabel: 'Alpha-Class Metahuman',
    maxCheatWeightAllowed: 99,
    note: '400 Hero Points · Enemies 0.92x stats. Forgiving heroic rise.',
  },
  {
    id: 'normal',
    label: 'Normal',
    heroPoints: 300,
    enemyMultiplier: DIFFICULTY_COMBAT_PROFILES.normal.statMultiplier,
    powerTierLabel: 'Beta-Class Metahuman',
    maxCheatWeightAllowed: 99,
    note: 'Recommended default (300 Hero Points · Enemies 1.0x stats). Balanced challenge.',
  },
  {
    id: 'hard',
    label: 'Hard',
    heroPoints: 200,
    enemyMultiplier: DIFFICULTY_COMBAT_PROFILES.hard.statMultiplier,
    powerTierLabel: 'Gamma-Class Street Meta',
    maxCheatWeightAllowed: 99,
    note: '200 Hero Points · Enemies 1.25x HP/Offense (1.15x Def), adaptive AI & heavy strikes every 3rd round.',
  },
  {
    id: 'very_hard',
    label: 'Very Hard',
    heroPoints: 100,
    enemyMultiplier: DIFFICULTY_COMBAT_PROFILES.very_hard.statMultiplier,
    powerTierLabel: 'Delta-Class Underdog',
    maxCheatWeightAllowed: 99,
    note: '100 Hero Points · Enemies 1.50x HP/Offense (1.25x Def), adaptive AI, heavy strikes & -1r debuffs.',
  },
  {
    id: 'impossible',
    label: 'Impossible',
    heroPoints: 50,
    enemyMultiplier: DIFFICULTY_COMBAT_PROFILES.impossible.statMultiplier,
    powerTierLabel: 'Baseline Street Survivor',
    maxCheatWeightAllowed: 99,
    note: '50 Hero Points · Enemies 1.70x HP/Offense (1.35x Def), ruthless AI, +25% heavy strikes & high resistance.',
  },
];

export function getDifficultyConfig(diffId: DifficultyId): DifficultyConfig {
  return DIFFICULTY_CONFIGS.find((d) => d.id === diffId) ?? DIFFICULTY_CONFIGS[3];
}

export function getTotalCheatWeight(state: GameState): number {
  if (state.cheatSettings) {
    return summarizeCheatSettings(state.cheatSettings).length;
  }
  return state.cheatsUsed.length;
}

export function isDifficultyAllowed(_state: GameState, diffId: DifficultyId): boolean {
  return DIFFICULTY_CONFIGS.some((d) => d.id === diffId);
}

/**
 * Rebuilds all Title-Screen starting fields cleanly from baseline + active difficulty + cheatSettings.
 * Prevents stat/Hero-Point duplication when toggling cheats or switching difficulty tiers.
 */
export function recalculateTitleScreenSetup(state: GameState): string[] {
  const baseline = createInitialGameState();
  const diffCfg = getDifficultyConfig(state.difficulty);
  const settings = sanitizeCheatSettings(state.cheatSettings ?? createDefaultCheatSettings());

  state.difficulty = diffCfg.id;
  state.difficultyLabel = diffCfg.label;
  state.powerTierLabel = diffCfg.powerTierLabel;
  state.cheatSettings = settings;

  // Reset cheat-modifiable starting fields to clean baseline
  state.allForOneUnlocked = settings.allForOne;
  state.cheatAutoFinishWork = settings.autoFinishWork;
  state.civilian.workProgress = settings.autoFinishWork ? 100 : baseline.civilian.workProgress;
  state.money = baseline.money + settings.bonusMoney;

  state.startingHeroPoints = diffCfg.heroPoints + settings.bonusHeroPoints;
  state.heroPointsRemaining = state.startingHeroPoints;

  state.attributes = { ...baseline.attributes };
  state.maxHp = baseline.maxHp;
  state.hp = baseline.hp;
  for (const key of Object.keys(settings.attributes) as Array<keyof Attributes>) {
    const bonus = settings.attributes[key];
    if (bonus > 0) {
      addAttribute(state, key, bonus);
    }
  }

  state.skills = { ...baseline.skills };
  for (const key of Object.keys(settings.skills) as Array<keyof Skills>) {
    const bonus = settings.skills[key];
    if (bonus > 0) {
      addSkill(state, key, bonus, false);
    }
  }

  state.relationships = { ...baseline.relationships };
  for (const memberId of ['joshua', 'amanda', 'brian', 'rosemary'] as FamilyMemberId[]) {
    state.family[memberId].relationship = baseline.family[memberId].relationship;
  }
  if (settings.relationshipBoost > 0) {
    boostAllRelationships(state, settings.relationshipBoost);
  }

  const summary = summarizeCheatSettings(settings);
  state.cheatsUsed = summary;
  return summary;
}

export function applyCheatSettings(state: GameState, next: Partial<CheatSettings>): string[] {
  state.cheatSettings = sanitizeCheatSettings(next);
  return recalculateTitleScreenSetup(state);
}

export function applyDifficulty(state: GameState, diffId: DifficultyId): boolean {
  const cfg = DIFFICULTY_CONFIGS.find((d) => d.id === diffId);
  if (!cfg || !isDifficultyAllowed(state, diffId)) return false;

  state.difficulty = cfg.id;
  state.difficultyLabel = cfg.label;
  state.powerTierLabel = cfg.powerTierLabel;
  recalculateTitleScreenSetup(state);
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

  const settings = sanitizeCheatSettings(state.cheatSettings ?? createDefaultCheatSettings());
  switch (cheat.code) {
    case 'AllForOne':
      if (settings.allForOne) {
        return { ok: false, message: `Code "${cheat.code}" has already been activated.` };
      }
      settings.allForOne = true;
      break;
    case 'alldone':
      if (settings.autoFinishWork) {
        return { ok: false, message: `Code "${cheat.code}" has already been activated.` };
      }
      settings.autoFinishWork = true;
      break;
    case 'powerbooster':
      settings.bonusHeroPoints += 100;
      break;
    case 'megabooster':
      settings.bonusHeroPoints += 200;
      break;
    case 'touchedbymidas':
      settings.bonusMoney += 30000;
      break;
    case 'strengthofgoliath':
      settings.attributes.strength += 20;
      break;
    case 'stoneofstrength':
      settings.attributes.strength += 50;
      break;
    case 'agilityofaspider':
      settings.attributes.agility += 20;
      break;
    case 'stoneofagility':
      settings.attributes.agility += 10;
      break;
    case 'enduranceofabear':
      settings.attributes.endurance += 20;
      break;
    case 'stoneofendurance':
      settings.attributes.endurance += 10;
      break;
    case 'intelligenceofnewton':
      settings.attributes.intelligence += 20;
      break;
    case 'stoneofintelligence':
      settings.attributes.intelligence += 10;
      break;
    case 'psycheofstubborness':
      settings.attributes.psyche += 20;
      break;
    case 'stoneofpsyche':
      settings.attributes.psyche += 10;
      break;
    case 'ultimatefighter':
      settings.skills.fighting += 50;
      break;
    case 'greatfighter':
      settings.skills.fighting += 40;
      break;
    case 'bullseye':
      settings.skills.marksmanship += 50;
      break;
    case 'thehawk':
      settings.skills.marksmanship += 40;
      break;
    case 'greatengineer':
      settings.skills.engineering += 50;
      break;
    case 'brunel':
      settings.skills.engineering += 40;
      break;
    case 'giftoflife':
      settings.skills.firstAid += 50;
      break;
    case 'giftofaid':
      settings.skills.firstAid += 40;
      break;
    case 'pulishertitle':
      settings.skills.journalism += 50;
      break;
    case 'greatjournalist':
      settings.skills.journalism += 40;
      break;
    case 'superlawyer':
      settings.skills.law += 50;
      break;
    case 'lawyer':
      settings.skills.law += 40;
      break;
    case 'friendswithall':
      settings.relationshipBoost += 25;
      break;
    case 'likedbyall':
      settings.relationshipBoost += 30;
      break;
    case 'lovedbyall':
      settings.relationshipBoost += 45;
      break;
    default:
      break;
  }

  applyCheatSettings(state, settings);
  return { ok: true, message: `Applied ${cheat.code}: ${cheat.description}` };
}

export function isPowerAllowedByOrigin(state: GameState, power: PowerDefinition): boolean {
  if (state.allForOneUnlocked) {
    return true;
  }
  if (!state.powerOrigin) return power.category === 'other';
  const originDef = ORIGIN_BY_ID[state.powerOrigin];
  if (!originDef) return false;
  if (!originDef.allowedPowers.includes(power.id)) return false;
  if (state.powerOrigin === 'inventor' && power.inventorModeRequired) {
    const activeMode: InventorMode = state.powers.inventorMode ?? 'powered_suit';
    if (activeMode !== power.inventorModeRequired) return false;
  }
  return true;
}

export function applyInventorMode(
  state: GameState,
  mode: InventorMode,
  preForgeSnapshot?: GameState | null,
): string {
  const prevMode = state.powers.inventorMode ?? 'powered_suit';
  const hasIncompatiblePurchases = state.powers.purchasedIds.some((id) => {
    const p = POWER_BY_ID[id];
    if (!p) return false;
    if (
      mode === 'costume_gadgets' &&
      (p.inventorModeRequired === 'powered_suit' || p.requiresArmorSuit)
    ) {
      return true;
    }
    if (mode === 'powered_suit' && p.inventorModeRequired === 'costume_gadgets') {
      return true;
    }
    return false;
  });

  if (hasIncompatiblePurchases && preForgeSnapshot) {
    const restored = structuredClone(preForgeSnapshot);
    Object.assign(state, restored);
  }

  state.powers.inventorMode = mode;
  if (mode === 'powered_suit') {
    state.powers.hasArmorSuit = true;
    if (state.powers.armorStrength < 10) {
      state.powers.armorStrength = 10;
      state.powers.armorDescription = 'portable exo-frame Mk.I';
    }
    const labels = state.powers.craftedPowerLabels ?? [];
    if (!labels.includes('Portable Exo-Frame Mk.I (Armor 10)')) {
      state.powers.craftedPowerLabels = [...labels, 'Portable Exo-Frame Mk.I (Armor 10)'];
    }
    return prevMode === mode
      ? 'Powered Armor Suit active: Portable Exo-Frame Mk.I (Armor 10) ready.'
      : 'Switched to Powered Armor Suit: free Portable Exo-Frame Mk.I (Armor 10) online and suit/targeting upgrades unlocked.';
  }

  state.powers.hasArmorSuit = false;
  if (state.powers.armorDescription === 'portable exo-frame Mk.I') {
    state.powers.armorStrength = 0;
    state.powers.armorDescription = '';
  }
  state.powers.craftedPowerLabels = (state.powers.craftedPowerLabels ?? []).filter(
    (l) => l !== 'Portable Exo-Frame Mk.I (Armor 10)',
  );
  return prevMode === mode
    ? 'Costume-Integrated Gadgets active: reinforced costume weave & force-field emitters unlocked.'
    : 'Switched to Costume-Integrated Gadgets: reinforced costume weave & force-field emitters unlocked.';
}

export function applyAnimalForm(state: GameState, form: string | null): string {
  const cleaned = form ? form.trim() : '';
  state.powers.animalForm = cleaned || null;
  return cleaned
    ? `Animal transformation form set to ${cleaned}.`
    : 'Animal appearance set to Human Only (primal powers remain active without shifting shape).';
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
