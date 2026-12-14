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

export type CombatActionId = (typeof COMBAT_ACTION_IDS)[number];

const COMBAT_ACTION_ID_SET = new Set<string>(COMBAT_ACTION_IDS);

export function isCombatActionId(id: string): id is CombatActionId {
  return COMBAT_ACTION_ID_SET.has(id);
}

export interface CombatActionOption {
  id: CombatActionId;
  label: string;
  hint?: string;
  disabled?: boolean;
  disabledReason?: string;
}

export type CombatActionValidationResult =
  | { ok: true; actionId: CombatActionId }
  | { ok: false; reason: string };

export type CombatTurnOutcome =
  | { status: 'ongoing' }
  | { status: 'victory'; nextSceneId?: string }
  | { status: 'defeat'; nextSceneId?: string }
  | { status: 'parley'; nextSceneId?: string }
  | { status: 'rejected'; reason: string };

export type HitQuality = 'full' | 'partial' | 'miss';

export interface PlayerActionResult {
  skipEnemyAttackForInvis: boolean;
  playerBrokeInvis: boolean;
  parleySceneId?: string;
}
