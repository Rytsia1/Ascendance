import type {
  ActionVisibility,
  AlignmentPath,
  AlignmentScores,
  Attributes,
  CoreAlignment,
  FamilyLocation,
  FamilyLossCategory,
  FamilyMemberId,
  GameState,
  Pronouns,
  Skills,
} from '../types/gameState';
import {
  commitInitialMotivation,
  evaluateChapterCheckpoint,
  getIdentityTensionProfile,
  getInertiaDriftStatus,
  recordAlignmentAction,
} from './alignment';

export {
  commitInitialMotivation,
  evaluateChapterCheckpoint,
  getIdentityTensionProfile,
  getInertiaDriftStatus,
  recordAlignmentAction,
};

export interface FamilyMemberMeta {
  id: FamilyMemberId;
  firstName: string;
  role: string;
  pronouns: Pronouns;
}

export const FAMILY_META: readonly FamilyMemberMeta[] = [
  { id: 'joshua', firstName: 'Joshua', role: 'Father', pronouns: 'he' },
  { id: 'amanda', firstName: 'Amanda', role: 'Mother', pronouns: 'she' },
  { id: 'brian', firstName: 'Brian', role: 'Older Brother', pronouns: 'he' },
  { id: 'rosemary', firstName: 'Rosemary', role: 'Younger Sister', pronouns: 'she' },
] as const;

export interface LivingFamilyMemberView extends FamilyMemberMeta {
  fullName: string;
  relationship: number;
  location: FamilyLocation;
  cityName?: string;
}

export function getLivingFamilyMembers(state: GameState): LivingFamilyMemberView[] {
  return FAMILY_META.filter((m) => state.family[m.id].alive).map((m) => ({
    ...m,
    fullName: `${m.firstName} ${state.civilian.surname}`,
    relationship: state.family[m.id].relationship,
    location: state.family[m.id].location ?? 'fairfield',
    cityName: state.family[m.id].cityName,
  }));
}

export function getHouseholdFamilyMembers(state: GameState): LivingFamilyMemberView[] {
  return getLivingFamilyMembers(state).filter((m) => m.location === 'with_player');
}

export function formatFamilyLocation(member: {
  location: FamilyLocation;
  cityName?: string;
}): string {
  if (member.location === 'with_player') return 'Lives with you';
  if (member.location === 'out_of_city') return member.cityName || 'New York';
  return 'Fairfield';
}

export function getDeceasedFamilyMembers(state: GameState): Array<
  FamilyMemberMeta & {
    fullName: string;
    lossCause?: string;
    lossCategory?: FamilyLossCategory;
  }
> {
  return FAMILY_META.filter((m) => !state.family[m.id].alive).map((m) => ({
    ...m,
    fullName: `${m.firstName} ${state.civilian.surname}`,
    lossCause: state.family[m.id].lossCause,
    lossCategory: state.family[m.id].lossCategory,
  }));
}

/**
 * Derives alignmentPath dynamically from accumulated Hero / Vigilante / Villain scores.
 * Never locked by a single binary choice; evolves organically across chapters.
 */
export function deriveAlignmentPath(scores: AlignmentScores): AlignmentPath {
  const { hero, vigilante, villain } = scores;
  const highest = Math.max(hero, vigilante, villain);
  if (highest < 10) {
    return 'undecided';
  }
  if (villain > hero && villain > vigilante) {
    return 'villain';
  }
  if (hero > vigilante && hero > villain) {
    return 'hero';
  }
  if (vigilante >= hero && vigilante >= villain) {
    return 'vigilante';
  }
  // Tie between hero and villain defaults to gray vigilante middle ground
  return 'vigilante';
}

export function addAlignmentScore(
  state: GameState,
  axis: CoreAlignment,
  amount: number,
  visibility: ActionVisibility = 'public',
  sceneId?: string,
): AlignmentPath {
  recordAlignmentAction(state, { axis, amount, visibility, sceneId });
  return state.alignment.trueAlignment;
}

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

export function addSkill(
  state: GameState,
  key: keyof Skills,
  delta: number,
  applyLearning = true,
): number {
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

export interface NightlyRecoveryResult {
  total: number;
  regen: number;
  enduranceHeal: number;
  firstAidHeal: number;
  note: string | null;
}

/**
 * Automatic overnight recovery whenever a Hub slot advances:
 * 1) Superhuman regeneration (if owned)
 * 2) Baseline Endurance sleep healing (+1 to +10 HP)
 * 3) Nightly First Aid self-bandaging (+2 / +6 / +10 HP when First Aid > 10)
 */
export function applyNightlyRecovery(state: GameState): NightlyRecoveryResult {
  if (state.hp >= state.maxHp) {
    return { total: 0, regen: 0, enduranceHeal: 0, firstAidHeal: 0, note: null };
  }

  const regen = applyDailyRegen(state);

  let enduranceHeal = 0;
  if (state.hp < state.maxHp) {
    const end = state.attributes.endurance;
    const rawEnd =
      end > 90 ? 10 : end > 70 ? 8 : end > 50 ? 6 : end > 30 ? 4 : end > 20 ? 3 : end > 10 ? 2 : 1;
    enduranceHeal = healHp(state, rawEnd);
  }

  let firstAidHeal = 0;
  if (state.hp < state.maxHp && state.skills.firstAid > 10) {
    const fa = state.skills.firstAid;
    const rawFa = fa > 50 ? 10 : fa > 20 ? 6 : 2;
    firstAidHeal = healHp(state, rawFa);
  }

  const total = regen + enduranceHeal + firstAidHeal;
  if (total <= 0) {
    return { total: 0, regen: 0, enduranceHeal: 0, firstAidHeal: 0, note: null };
  }

  const parts: string[] = [];
  if (regen > 0) parts.push(`+${regen} regeneration`);
  if (enduranceHeal > 0) parts.push(`+${enduranceHeal} overnight rest`);
  if (firstAidHeal > 0) parts.push(`+${firstAidHeal} self-bandaging`);

  return {
    total,
    regen,
    enduranceHeal,
    firstAidHeal,
    note: `Overnight recovery mended +${total} HP (${parts.join(', ')}; now ${state.hp}/${state.maxHp}).`,
  };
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
