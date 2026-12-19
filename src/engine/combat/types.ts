import type { SpecialtyArrowType } from '../../types/gameState';

export const COMBAT_ACTION_IDS = [
  'attack_elemental_weapon',
  'attack_claws',
  'attack_melee_weapon',
  'attack_unarmed',
  'attack_speed_flurry',
  'attack_ranged_weapon',
  'attack_ray',
  'charge_super_ray',
  'attack_super_ray',
  'attack_tk_throw',
  'attack_vampiric_touch',
  'attack_vampiric_ray',
  'maneuver_thunderclap',
  'maneuver_light_slap',
  'maneuver_kick',
  'maneuver_headbutt',
  'maneuver_wall_drop_smash',
  'maneuver_flight_dive',
  'maneuver_teleport_ambush',
  'maneuver_grapple',
  'maneuver_all_out_melee',
  'maneuver_speed_ranged',
  'maneuver_env_throw',
  'maneuver_tk_finisher',
  'maneuver_emotion_enrage',
  'maneuver_telepathy_overload',
  'use_stun',
  'use_slow',
  'use_telepathy_read',
  'use_emotion_disrupt',
  'use_mind_control',
  'use_waking_haze',
  'use_materials_sabotage',
  'use_nerve_strike',
  'use_gear_jam',
  'activate_berserk',
  'activate_invisibility',
  'analyze_weak_point',
  'use_time_rewind',
  'use_first_aid',
  'attempt_parley',
] as const;

export type StaticCombatActionId = (typeof COMBAT_ACTION_IDS)[number];

export type DynamicMeleeActionId = `attack_melee_weapon:${string}`;
export type DynamicRangedActionId = `attack_ranged_weapon:${string}`;
export type SpecialtyArrowActionId = `attack_bow_arrow:${SpecialtyArrowType}`;

export type CombatActionId =
  | StaticCombatActionId
  | DynamicMeleeActionId
  | DynamicRangedActionId
  | SpecialtyArrowActionId;

const COMBAT_ACTION_ID_SET: ReadonlySet<string> = new Set(COMBAT_ACTION_IDS);
const VALID_ARROW_TYPES: ReadonlySet<string> = new Set([
  'stun',
  'perforating',
  'incendiary',
  'cryo',
  'exploding',
]);

export function isCombatActionId(value: string): value is CombatActionId {
  if (COMBAT_ACTION_ID_SET.has(value)) return true;
  if (value.startsWith('attack_melee_weapon:') && value.length > 'attack_melee_weapon:'.length) {
    return true;
  }
  if (value.startsWith('attack_ranged_weapon:') && value.length > 'attack_ranged_weapon:'.length) {
    return true;
  }
  if (value.startsWith('attack_bow_arrow:')) {
    const arrowKind = value.slice('attack_bow_arrow:'.length);
    return VALID_ARROW_TYPES.has(arrowKind);
  }
  return false;
}

export interface CombatActionOption {
  id: CombatActionId;
  label: string;
  hint: string;
  disabled?: boolean;
  disabledReason?: string;
}

export type CombatActionValidationResult =
  | { ok: true; actionId: CombatActionId }
  | { ok: false; reason: string };

export type CombatTurnOutcome =
  | { status: 'ongoing' }
  | { status: 'victory'; nextSceneId: string }
  | { status: 'defeat'; nextSceneId: string }
  | { status: 'parley'; nextSceneId: string }
  | { status: 'rejected'; reason: string };

export type HitQuality = 'full' | 'partial' | 'miss';

export interface PlayerActionResult {
  skipEnemyAttackForInvis: boolean;
  skipEnemyTurn?: boolean;
  playerBrokeInvis: boolean;
  parleySceneId?: string;
}
