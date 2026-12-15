import type { SceneNode } from '../../../../types/scene';
import { CHAPTER2_OPENING_AND_RESCUE_SCENES } from './openingAndRescue';
import { CHAPTER2_CORDON_AND_AFTERMATH_SCENES } from './cordonAndAftermath';

export const CHAPTER2_SCENES: Record<string, SceneNode> = {
  ...CHAPTER2_OPENING_AND_RESCUE_SCENES,
  ...CHAPTER2_CORDON_AND_AFTERMATH_SCENES,
};
