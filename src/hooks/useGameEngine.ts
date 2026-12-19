import { useCallback, useEffect, useRef, useState } from 'react';
import type { CheatSettings, GameState, InventorMode } from '../types/gameState';
import type { ChoiceOption } from '../types/scene';
import { KNOWN_SCENE_IDS, ensureSceneLoaded, getLoadedScene } from '../data/scenes';
import { cloneGameState, createInitialGameState } from '../engine/initialState';
import {
  executeChoiceAsync,
  isSceneSaveLoadLocked,
  isSceneUndoLocked,
  transitionToSceneAsync,
} from '../engine/storyEngine';
import {
  applyAnimalForm,
  applyCheatSettings,
  applyInventorMode,
  purchasePower,
} from '../engine/powerSystem';
import { resolveCombatTurn, type CombatActionId } from '../engine/combat';
import { clearAutoSave, loadAutoSaveResult, saveAutoSave } from '../engine/saveManager';

const MAX_UNDO_HISTORY = 25;

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  if (document.documentElement.dataset.reduceMotion === 'true') return true;
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
}

function scrollToTop(): void {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
}

function hydrateInitialGameState(): GameState {
  const loaded = loadAutoSaveResult();
  if (loaded.state && KNOWN_SCENE_IDS.has(loaded.state.currentSceneId)) {
    const hydrated = cloneGameState(loaded.state);
    if (loaded.warnings.length > 0) {
      hydrated.narrativeFeed = [...loaded.warnings, ...hydrated.narrativeFeed];
    }
    return hydrated;
  }
  const fresh = createInitialGameState();
  if (loaded.quarantined) {
    fresh.narrativeFeed = [
      `Your previous auto-save was corrupted (${loaded.quarantined.error}) and safely backed up. Open "Saves" to export the raw data or dismiss the backup.`,
    ];
  }
  return fresh;
}

export function useGameEngine(onResetUiPanel?: () => void) {
  const [gameState, setGameState] = useState<GameState>(hydrateInitialGameState);
  const [undoStack, setUndoStack] = useState<GameState[]>([]);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Snapshot captured right when entering the Power Forge so "Reset Selections" restores cleanly
  const preForgeSnapshotRef = useRef<GameState | null>(null);

  useEffect(() => {
    if (gameState.currentSceneId === 'prologue_power_forge' && !preForgeSnapshotRef.current) {
      preForgeSnapshotRef.current = cloneGameState(gameState);
    } else if (gameState.currentSceneId !== 'prologue_power_forge') {
      preForgeSnapshotRef.current = null;
    }
  }, [gameState]);

  const pushUndo = useCallback((snapshot: GameState) => {
    setUndoStack((prev) => [...prev.slice(-(MAX_UNDO_HISTORY - 1)), cloneGameState(snapshot)]);
  }, []);

  const commitTransitionHistory = useCallback(
    (snapshot: GameState, nextState: GameState) => {
      const prevScene = getLoadedScene(snapshot.currentSceneId);
      const nextScene = getLoadedScene(nextState.currentSceneId);
      if (isSceneUndoLocked(prevScene, snapshot) || isSceneUndoLocked(nextScene, nextState)) {
        setUndoStack([]);
      } else {
        pushUndo(snapshot);
      }
    },
    [pushUndo],
  );

  const selectChoice = useCallback(
    async (choice: ChoiceOption) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      try {
        const snapshot = cloneGameState(gameState);
        const next = await executeChoiceAsync(gameState, choice, true);
        commitTransitionHistory(snapshot, next);
        setGameState(next);
        scrollToTop();
      } finally {
        setIsTransitioning(false);
      }
    },
    [gameState, isTransitioning, commitTransitionHistory],
  );

  const submitTextInput = useCallback(
    async (value: string) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      try {
        const scene = await ensureSceneLoaded(gameState.currentSceneId);
        if (!scene.input) return;
        const snapshot = cloneGameState(gameState);
        const working = cloneGameState(gameState);
        working.narrativeFeed = [];
        const nextId = scene.input.onSubmit(working, value);
        const next = await transitionToSceneAsync(working, nextId, true);
        commitTransitionHistory(snapshot, next);
        setGameState(next);
        scrollToTop();
      } finally {
        setIsTransitioning(false);
      }
    },
    [gameState, isTransitioning, commitTransitionHistory],
  );

  const submitCharacterCustomization = useCallback(
    async (updater: (working: GameState) => void, nextSceneId: string) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      try {
        const snapshot = cloneGameState(gameState);
        const working = cloneGameState(gameState);
        working.narrativeFeed = [];
        updater(working);
        const next = await transitionToSceneAsync(working, nextSceneId, true);
        commitTransitionHistory(snapshot, next);
        setGameState(next);
        scrollToTop();
      } finally {
        setIsTransitioning(false);
      }
    },
    [gameState, isTransitioning, commitTransitionHistory],
  );

  const applyCheatConfiguration = useCallback(
    async (settings: CheatSettings, nextSceneId: string) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      try {
        const snapshot = cloneGameState(gameState);
        const working = cloneGameState(gameState);
        const active = applyCheatSettings(working, settings);
        working.narrativeFeed = [
          active.length > 0
            ? `Cheat setup updated (${active.length} active): ${active.join(', ')}.`
            : 'All cheats cleared. Starting a fair-play run.',
        ];
        const next = await transitionToSceneAsync(working, nextSceneId, true);
        commitTransitionHistory(snapshot, next);
        setGameState(next);
        scrollToTop();
      } finally {
        setIsTransitioning(false);
      }
    },
    [gameState, isTransitioning, commitTransitionHistory],
  );

  const navigateToScene = useCallback(
    async (nextSceneId: string) => {
      if (isTransitioning) return;
      setIsTransitioning(true);
      try {
        const snapshot = cloneGameState(gameState);
        const working = cloneGameState(gameState);
        working.narrativeFeed = [];
        const next = await transitionToSceneAsync(working, nextSceneId, true);
        commitTransitionHistory(snapshot, next);
        setGameState(next);
        scrollToTop();
      } finally {
        setIsTransitioning(false);
      }
    },
    [gameState, isTransitioning, commitTransitionHistory],
  );

  const setInventorBuildMode = useCallback(
    (mode: InventorMode) => {
      const working = cloneGameState(gameState);
      const msg = applyInventorMode(working, mode, preForgeSnapshotRef.current);
      working.narrativeFeed = [msg];
      saveAutoSave(working);
      setGameState(working);
    },
    [gameState],
  );

  const setAnimalTransformation = useCallback(
    (form: string | null) => {
      const working = cloneGameState(gameState);
      const msg = applyAnimalForm(working, form);
      working.narrativeFeed = [msg];
      saveAutoSave(working);
      setGameState(working);
    },
    [gameState],
  );

  const buyPower = useCallback(
    (powerId: string) => {
      const working = cloneGameState(gameState);
      const res = purchasePower(working, powerId);
      working.narrativeFeed = [res.message];
      saveAutoSave(working);
      setGameState(working);
    },
    [gameState],
  );

  const resetPowers = useCallback(() => {
    if (!preForgeSnapshotRef.current) return;
    const restored = cloneGameState(preForgeSnapshotRef.current);
    restored.narrativeFeed = ['All Power Forge selections have been reset.'];
    saveAutoSave(restored);
    setGameState(restored);
  }, []);

  const finishForge = useCallback(async () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    try {
      const scene = await ensureSceneLoaded(gameState.currentSceneId);
      const snapshot = cloneGameState(gameState);
      const working = cloneGameState(gameState);
      const rawNextId = scene.powerForgeNextSceneId ?? 'prologue_alias';
      const nextId =
        rawNextId === 'prologue_starting_melee' && working.meleeWeapon !== null
          ? 'prologue_starting_ranged'
          : rawNextId;
      working.narrativeFeed = [];
      const next = await transitionToSceneAsync(working, nextId, true);
      pushUndo(snapshot);
      setGameState(next);
      scrollToTop();
    } finally {
      setIsTransitioning(false);
    }
  }, [gameState, isTransitioning, pushUndo]);

  const combatAction = useCallback(
    async (actionId: CombatActionId) => {
      if (isTransitioning) return;
      const working = cloneGameState(gameState);
      working.narrativeFeed = [];
      const outcome = resolveCombatTurn(working, actionId);
      if (outcome.status === 'rejected') {
        const noticed = cloneGameState(gameState);
        noticed.narrativeFeed = [outcome.reason];
        setGameState(noticed);
        return;
      }
      if (outcome.status === 'ongoing') {
        const active = getLoadedScene(gameState.currentSceneId);
        if (isSceneUndoLocked(active, gameState)) {
          setUndoStack([]);
        } else {
          pushUndo(gameState);
        }
        saveAutoSave(working);
        setGameState(working);
        return;
      }

      setIsTransitioning(true);
      try {
        const snapshot = cloneGameState(gameState);
        const target = outcome.nextSceneId ?? 'hub_main';
        const next = await transitionToSceneAsync(working, target, true);
        commitTransitionHistory(snapshot, next);
        setGameState(next);
        scrollToTop();
      } finally {
        setIsTransitioning(false);
      }
    },
    [gameState, isTransitioning, pushUndo, commitTransitionHistory],
  );

  const undo = useCallback(() => {
    const active = getLoadedScene(gameState.currentSceneId);
    if (isSceneUndoLocked(active, gameState) || undoStack.length === 0 || isTransitioning) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    saveAutoSave(previous);
    setGameState(previous);
    scrollToTop();
  }, [gameState.currentSceneId, undoStack, isTransitioning]);

  const restart = useCallback(() => {
    const confirmed = window.confirm(
      'Restart from the beginning? Manual save slots and global achievements will remain intact.',
    );
    if (!confirmed) return;
    clearAutoSave();
    setUndoStack([]);
    onResetUiPanel?.();
    const fresh = createInitialGameState();
    saveAutoSave(fresh);
    setGameState(fresh);
    scrollToTop();
  }, [onResetUiPanel]);

  const loadSavedState = useCallback(
    (loaded: GameState, notice: string, warnings: string[] = []) => {
      const active = getLoadedScene(gameState.currentSceneId);
      if (isSceneSaveLoadLocked(active, gameState)) return;
      const copy = cloneGameState(loaded);
      copy.narrativeFeed = [notice, ...warnings];
      saveAutoSave(copy);
      setUndoStack([]);
      onResetUiPanel?.();
      setGameState(copy);
      scrollToTop();
    },
    [gameState.currentSceneId, onResetUiPanel],
  );

  return {
    gameState,
    canUndo: undoStack.length > 0,
    isTransitioning,
    selectChoice,
    submitTextInput,
    submitCharacterCustomization,
    applyCheatConfiguration,
    navigateToScene,
    buyPower,
    setInventorBuildMode,
    setAnimalTransformation,
    resetPowers,
    finishForge,
    combatAction,
    undo,
    restart,
    loadSavedState,
  };
}
