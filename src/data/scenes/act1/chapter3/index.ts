import type { SceneNode } from '../../../../types/scene';
import { CHAPTER3_OPENING_AND_BANK_SCENES } from './openingAndBank';
import { CHAPTER3_ANNEX_AND_CLIMAX_SCENES } from './annexAndClimax';
import { CHAPTER3_AFTERMATH_AND_ENDING_SCENES } from './aftermathAndEnding';
import { CHAPTER3_COMBAT_SCENES } from './combatEncounters';

export const CHAPTER3_SCENES: Record<string, SceneNode> = {
  ...CHAPTER3_OPENING_AND_BANK_SCENES,
  ...CHAPTER3_ANNEX_AND_CLIMAX_SCENES,
  ...CHAPTER3_AFTERMATH_AND_ENDING_SCENES,
  ...CHAPTER3_COMBAT_SCENES,
};
