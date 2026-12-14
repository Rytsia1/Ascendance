import type { SceneNode } from '../../types/scene';
import { SETUP_SCENES } from './setup';
import { PROLOGUE_SCENES } from './prologue';
import { CHAPTER1_SCENES } from './chapter1';
import { HUB_SCENES } from './hub';
import { CHAPTER2_SCENES } from './chapter2';

export const SCENE_REGISTRY: Record<string, SceneNode> = {
  ...SETUP_SCENES,
  ...PROLOGUE_SCENES,
  ...CHAPTER1_SCENES,
  ...HUB_SCENES,
  ...CHAPTER2_SCENES,
};

export function getScene(sceneId: string): SceneNode {
  const scene = SCENE_REGISTRY[sceneId];
  if (!scene) {
    throw new Error(`Missing scene node: ${sceneId}`);
  }
  return scene;
}
