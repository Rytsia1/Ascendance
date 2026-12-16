import type { GameState } from '../types/gameState';
import type { ChoiceOption, SceneNode } from '../types/scene';
import { ensureSceneLoaded } from '../data/scenes';
import { cloneGameState } from './initialState';
import { startCombatEncounter } from './combat';
import { evaluateAchievements } from './achievements';
import { saveAutoSave, saveChapterCheckpoint } from './saveManager';

export function isSceneUndoLocked(scene: SceneNode | null | undefined, state: GameState): boolean {
  if (!scene?.lockUndo) return false;
  return typeof scene.lockUndo === 'function' ? scene.lockUndo(state) : scene.lockUndo;
}

export function isSceneSaveLoadLocked(
  scene: SceneNode | null | undefined,
  state: GameState,
): boolean {
  if (!scene?.lockSaveLoad) return false;
  return typeof scene.lockSaveLoad === 'function' ? scene.lockSaveLoad(state) : scene.lockSaveLoad;
}

export function resolveChoiceLabel(choice: ChoiceOption, state: GameState): string {
  return typeof choice.label === 'function' ? choice.label(state) : choice.label;
}

export function resolveChoiceHint(choice: ChoiceOption, state: GameState) {
  if (!choice.hint) return undefined;
  return typeof choice.hint === 'function' ? choice.hint(state) : choice.hint;
}

export function getVisibleChoices(scene: SceneNode, state: GameState): Array<{
  choice: ChoiceOption;
  label: string;
  selectable: boolean;
  disabledReason?: string;
}> {
  if (!scene.choices) return [];
  return scene.choices
    .filter((c) => (c.visible ? c.visible(state) : true))
    .map((choice) => {
      const selectable = choice.selectable ? choice.selectable(state) : true;
      const disabledReason =
        !selectable && choice.disabledReason
          ? typeof choice.disabledReason === 'function'
            ? choice.disabledReason(state)
            : choice.disabledReason
          : undefined;
      return {
        choice,
        label: resolveChoiceLabel(choice, state),
        selectable,
        disabledReason,
      };
    });
}

export function transitionToScene(
  prevState: GameState,
  nextSceneId: string,
  registry: Record<string, SceneNode>,
  persist = true,
): GameState {
  const nextScene = registry[nextSceneId];
  if (!nextScene) {
    throw new Error(`Scene "${nextSceneId}" not found in registry.`);
  }

  const state = cloneGameState(prevState);
  state.currentSceneId = nextSceneId;

  if (typeof nextScene.actNumber === 'number') {
    state.actNumber = nextScene.actNumber;
  }
  if (typeof nextScene.chapterNumber === 'number') {
    state.chapterNumber = nextScene.chapterNumber;
  }
  if (nextScene.chapterTitle) {
    state.chapterTitle = nextScene.chapterTitle;
  }

  if (nextScene.onEnter) {
    nextScene.onEnter(state);
  }

  if (nextScene.mode === 'combat' && nextScene.combat) {
    if (nextScene.combat.onStart) {
      nextScene.combat.onStart(state);
    }
    startCombatEncounter(state, nextScene.combat);
  } else {
    state.activeCombat = null;
  }

  const newAchs = evaluateAchievements(state);
  if (newAchs.length > 0) {
    state.narrativeFeed = [
      ...state.narrativeFeed,
      ...newAchs.map((title) => `Achievement Unlocked: ${title}`),
    ];
  }

  if (persist) {
    saveAutoSave(state);
    if (nextScene.isCheckpoint) {
      saveChapterCheckpoint(state);
    }
  }

  return state;
}

export function executeChoice(
  prevState: GameState,
  choice: ChoiceOption,
  registry: Record<string, SceneNode>,
  persist = true,
): GameState {
  const working = cloneGameState(prevState);
  working.narrativeFeed = [];

  if (choice.effect) {
    choice.effect(working);
  }

  const targetId =
    typeof choice.nextSceneId === 'function'
      ? choice.nextSceneId(working)
      : choice.nextSceneId ?? working.currentSceneId;

  return transitionToScene(working, targetId, registry, persist);
}

export async function transitionToSceneAsync(
  prevState: GameState,
  nextSceneId: string,
  persist = true,
): Promise<GameState> {
  const nextScene = await ensureSceneLoaded(nextSceneId);
  return transitionToScene(prevState, nextSceneId, { [nextSceneId]: nextScene }, persist);
}

export async function executeChoiceAsync(
  prevState: GameState,
  choice: ChoiceOption,
  persist = true,
): Promise<GameState> {
  const working = cloneGameState(prevState);
  working.narrativeFeed = [];

  if (choice.effect) {
    choice.effect(working);
  }

  const targetId =
    typeof choice.nextSceneId === 'function'
      ? choice.nextSceneId(working)
      : choice.nextSceneId ?? working.currentSceneId;

  return transitionToSceneAsync(working, targetId, persist);
}
