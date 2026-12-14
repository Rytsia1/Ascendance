import type { PowerDefinition } from '../../types/powers';
import { MOVEMENT_POWERS } from './movement';
import { ATTRIBUTE_POWERS } from './attributes';
import { DEFENSIVE_POWERS } from './defensive';
import { OFFENSIVE_MELEE_POWERS } from './offensiveMelee';
import { OFFENSIVE_RANGED_POWERS } from './offensiveRanged';
import { MISCELLANEOUS_POWERS } from './miscellaneous';
import { OTHER_POWERS } from './other';

export {
  MOVEMENT_POWERS,
  ATTRIBUTE_POWERS,
  DEFENSIVE_POWERS,
  OFFENSIVE_MELEE_POWERS,
  OFFENSIVE_RANGED_POWERS,
  MISCELLANEOUS_POWERS,
  OTHER_POWERS,
};

export const POWER_CATALOG: PowerDefinition[] = [
  ...MOVEMENT_POWERS,
  ...ATTRIBUTE_POWERS,
  ...DEFENSIVE_POWERS,
  ...OFFENSIVE_MELEE_POWERS,
  ...OFFENSIVE_RANGED_POWERS,
  ...MISCELLANEOUS_POWERS,
  ...OTHER_POWERS,
];

export const POWER_BY_ID: Record<string, PowerDefinition> = Object.fromEntries(
  POWER_CATALOG.map((p) => [p.id, p]),
);
