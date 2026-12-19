import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import type { CheatSettings, GameState, InventorMode } from '../types/gameState';
import type { ChoiceOption, SceneNode } from '../types/scene';
import type { UserSettings } from '../types/save';
import type { CombatActionId } from '../engine/combat';
import { isSceneSaveLoadLocked, isSceneUndoLocked } from '../engine/storyEngine';
import { useActiveScene } from '../hooks/useActiveScene';
import { useGameEngine } from '../hooks/useGameEngine';
import { useSettings } from '../hooks/useSettings';

export type ActivePanel = 'story' | 'stats' | 'book' | 'achievements';

export interface GameContextValue {
  gameState: GameState;
  activeScene: SceneNode | null;
  isSceneLoading: boolean;
  sceneLoadError: string | null;
  retrySceneLoad: () => void;
  canUndo: boolean;
  isUndoLocked: boolean;
  isSaveLoadLocked: boolean;
  isTransitioning: boolean;
  selectChoice: (choice: ChoiceOption) => Promise<void>;
  submitTextInput: (value: string) => Promise<void>;
  submitCharacterCustomization: (
    updater: (working: GameState) => void,
    nextSceneId: string,
  ) => Promise<void>;
  applyCheatConfiguration: (settings: CheatSettings, nextSceneId: string) => Promise<void>;
  navigateToScene: (nextSceneId: string) => Promise<void>;
  buyPower: (powerId: string) => void;
  setInventorBuildMode: (mode: InventorMode) => void;
  setAnimalTransformation: (form: string | null) => void;
  resetPowers: () => void;
  finishForge: () => Promise<void>;
  combatAction: (actionId: CombatActionId) => Promise<void>;
  undo: () => void;
  restart: () => void;
  loadSavedState: (loaded: GameState, notice: string, warnings?: string[]) => void;
}

export interface GameSettingsContextValue {
  settings: UserSettings;
  updateSettings: (next: UserSettings) => void;
}

export interface GameUiContextValue {
  activePanel: ActivePanel;
  setActivePanel: (panel: ActivePanel) => void;
  savesOpen: boolean;
  setSavesOpen: (open: boolean) => void;
  settingsOpen: boolean;
  setSettingsOpen: (open: boolean) => void;
}

const GameContext = createContext<GameContextValue | null>(null);
const GameSettingsContext = createContext<GameSettingsContextValue | null>(null);
const GameUiContext = createContext<GameUiContextValue | null>(null);

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activePanel, setActivePanel] = useState<ActivePanel>('story');
  const [savesOpen, setSavesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  const resetPanelToStory = useCallback(() => setActivePanel('story'), []);

  const engine = useGameEngine(resetPanelToStory);
  const { settings, updateSettings } = useSettings();
  const activeSceneState = useActiveScene(engine.gameState.currentSceneId);

  const isUndoLocked = isSceneUndoLocked(activeSceneState.scene, engine.gameState);
  const isSaveLoadLocked = isSceneSaveLoadLocked(activeSceneState.scene, engine.gameState);

  const gameValue = useMemo<GameContextValue>(
    () => ({
      gameState: engine.gameState,
      activeScene: activeSceneState.scene,
      isSceneLoading: activeSceneState.isLoading,
      sceneLoadError: activeSceneState.error,
      retrySceneLoad: activeSceneState.retry,
      canUndo: engine.canUndo && !isUndoLocked,
      isUndoLocked,
      isSaveLoadLocked,
      isTransitioning: engine.isTransitioning,
      selectChoice: engine.selectChoice,
      submitTextInput: engine.submitTextInput,
      submitCharacterCustomization: engine.submitCharacterCustomization,
      applyCheatConfiguration: engine.applyCheatConfiguration,
      navigateToScene: engine.navigateToScene,
      buyPower: engine.buyPower,
      setInventorBuildMode: engine.setInventorBuildMode,
      setAnimalTransformation: engine.setAnimalTransformation,
      resetPowers: engine.resetPowers,
      finishForge: engine.finishForge,
      combatAction: engine.combatAction,
      undo: engine.undo,
      restart: engine.restart,
      loadSavedState: engine.loadSavedState,
    }),
    [engine, activeSceneState, isUndoLocked, isSaveLoadLocked],
  );

  const settingsValue = useMemo<GameSettingsContextValue>(
    () => ({ settings, updateSettings }),
    [settings, updateSettings],
  );

  const uiValue = useMemo<GameUiContextValue>(
    () => ({
      activePanel,
      setActivePanel,
      savesOpen,
      setSavesOpen,
      settingsOpen,
      setSettingsOpen,
    }),
    [activePanel, savesOpen, settingsOpen],
  );

  return (
    <GameSettingsContext.Provider value={settingsValue}>
      <GameUiContext.Provider value={uiValue}>
        <GameContext.Provider value={gameValue}>{children}</GameContext.Provider>
      </GameUiContext.Provider>
    </GameSettingsContext.Provider>
  );
};

export function useGame(): GameContextValue {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside <GameProvider>.');
  return ctx;
}

export function useGameSettings(): GameSettingsContextValue {
  const ctx = useContext(GameSettingsContext);
  if (!ctx) throw new Error('useGameSettings must be used inside <GameProvider>.');
  return ctx;
}

export function useGameUi(): GameUiContextValue {
  const ctx = useContext(GameUiContext);
  if (!ctx) throw new Error('useGameUi must be used inside <GameProvider>.');
  return ctx;
}
