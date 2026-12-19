import type { GameState, InventorMode, PowerCategory, PowerOriginId } from './gameState';

export interface PowerOriginDefinition {
  id: PowerOriginId;
  name: string;
  tagline: string;
  awakeningFlavor: string;
  allowedPowers: string[];
}

export type PowerExclusiveGroup =
  | 'flight_slot'
  | 'speed_slot'
  | 'str_boost'
  | 'agi_boost'
  | 'end_boost'
  | 'int_boost'
  | 'psy_boost'
  | 'armor_slot'
  | 'regen_slot'
  | 'ray_slot'
  | 'super_ray_slot'
  | 'stun_slot'
  | 'slow_slot'
  | 'elemental_weapon_slot'
  | 'inventor_melee_slot'
  | 'vampiric_touch_slot'
  | 'vampiric_ray_slot'
  | 'berserk_slot'
  | 'sixth_sense_slot'
  | 'invisibility_slot'
  | 'targeting_slot'
  | 'bodybuilder_bg'
  | 'athlete_bg'
  | 'college_bg'
  | 'martial_arts_bg'
  | 'wealth_bg';

export interface PowerDefinition {
  id: string;
  name: string;
  category: PowerCategory;
  cost: number;
  isDlcVariant?: boolean;
  exclusiveGroup?: PowerExclusiveGroup;
  minIntelligence?: number;
  requiresArmorSuit?: boolean;
  inventorOnly?: boolean;
  inventorModeRequired?: InventorMode;
  nonInventorOnly?: boolean;
  summary: string;
  mechanicNote?: string;
  apply: (state: GameState) => void;
}

export interface CheatCodeDefinition {
  code: string;
  aliases?: string[];
  description: string;
  cheatWeight: number; // How many cheat slots it counts as for difficulty caps
  apply: (state: GameState) => string;
}
