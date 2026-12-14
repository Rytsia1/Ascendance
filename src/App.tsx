import React, { useEffect, useRef, useState } from 'react';
import type { GameState } from './types/gameState';
import type { ChoiceOption } from './types/scene';
import type { UserSettings } from './types/save';
import { SCENE_REGISTRY, getScene } from './data/scenes';
import { cloneGameState, createInitialGameState } from './engine/initialState';
import { executeChoice, transitionToScene } from './engine/storyEngine';
import { purchasePower } from './engine/powerSystem';
import { resolveCombatTurn, type CombatActionId } from './engine/combat';
import {
  clearAutoSave,
  loadAutoSaveResult,
  loadSettings,
  saveAutoSave,
  saveSettings,
} from './engine/saveManager';
import { TopBar, type ActivePanel } from './components/TopBar';
import { StoryView } from './components/StoryView';
import { TextInputStep } from './components/TextInputStep';
import { PowerForgeView } from './components/PowerForgeView';
import { CombatView } from './components/CombatView';
import { StatsView } from './components/StatsView';
import { AchievementsView } from './components/AchievementsView';
import { SavesModal } from './components/SavesModal';
import { SettingsModal } from './components/SettingsModal';

const MAX_UNDO_HISTORY = 25;

function applySettingsToDocument(settings: UserSettings): void {
  const root = document.documentElement;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (settings.theme === 'system') {
    delete root.dataset.theme;
    if (meta) meta.content = 'light dark';
  } else {
    root.dataset.theme = settings.theme;
    if (meta) meta.content = settings.theme === 'dark' ? 'dark' : 'light';
  }
  root.dataset.fontSize = settings.fontSize;
  root.dataset.fontFamily = settings.fontFamily;
}

export const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(() => {
    const loaded = loadAutoSaveResult();
    if (loaded.state && SCENE_REGISTRY[loaded.state.currentSceneId]) {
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
  });

  const [undoStack, setUndoStack] = useState<GameState[]>([]);
  const [activePanel, setActivePanel] = useState<ActivePanel>('story');
  const [savesOpen, setSavesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settings, setSettings] = useState<UserSettings>(() => loadSettings());

  // Snapshot captured right when entering the Power Forge so "Reset Selections" restores cleanly
  const preForgeSnapshotRef = useRef<GameState | null>(null);

  useEffect(() => {
    applySettingsToDocument(settings);
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    if (gameState.currentSceneId === 'prologue_power_forge' && !preForgeSnapshotRef.current) {
      preForgeSnapshotRef.current = cloneGameState(gameState);
    } else if (gameState.currentSceneId !== 'prologue_power_forge') {
      preForgeSnapshotRef.current = null;
    }
  }, [gameState]);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const pushUndo = (snapshot: GameState) => {
    setUndoStack((prev) => [...prev.slice(-(MAX_UNDO_HISTORY - 1)), cloneGameState(snapshot)]);
  };

  const handleSelectChoice = (choice: ChoiceOption) => {
    pushUndo(gameState);
    const next = executeChoice(gameState, choice, SCENE_REGISTRY, true);
    setGameState(next);
    scrollToTop();
  };

  const handleSubmitTextInput = (value: string) => {
    const scene = getScene(gameState.currentSceneId);
    if (!scene.input) return;
    pushUndo(gameState);
    const working = cloneGameState(gameState);
    working.narrativeFeed = [];
    const nextId = scene.input.onSubmit(working, value);
    const next = transitionToScene(working, nextId, SCENE_REGISTRY, true);
    setGameState(next);
    scrollToTop();
  };

  const handleBuyPower = (powerId: string) => {
    const working = cloneGameState(gameState);
    const res = purchasePower(working, powerId);
    working.narrativeFeed = [res.message];
    saveAutoSave(working);
    setGameState(working);
  };

  const handleResetPowers = () => {
    if (!preForgeSnapshotRef.current) return;
    const restored = cloneGameState(preForgeSnapshotRef.current);
    restored.narrativeFeed = ['All Power Forge selections have been reset.'];
    saveAutoSave(restored);
    setGameState(restored);
  };

  const handleFinishForge = () => {
    const scene = getScene(gameState.currentSceneId);
    const nextId = scene.powerForgeNextSceneId ?? 'prologue_alias';
    pushUndo(gameState);
    const working = cloneGameState(gameState);
    working.narrativeFeed = [];
    const next = transitionToScene(working, nextId, SCENE_REGISTRY, true);
    setGameState(next);
    scrollToTop();
  };

  const handleCombatAction = (actionId: CombatActionId) => {
    const working = cloneGameState(gameState);
    working.narrativeFeed = [];
    const outcome = resolveCombatTurn(working, actionId);
    if (outcome.status === 'rejected') {
      const noticed = cloneGameState(gameState);
      noticed.narrativeFeed = [outcome.reason];
      setGameState(noticed);
      return;
    }
    pushUndo(gameState);
    if (outcome.status === 'ongoing') {
      saveAutoSave(working);
      setGameState(working);
      return;
    }
    const target = outcome.nextSceneId ?? 'hub_main';
    const next = transitionToScene(working, target, SCENE_REGISTRY, true);
    setGameState(next);
    scrollToTop();
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    saveAutoSave(previous);
    setGameState(previous);
    scrollToTop();
  };

  const handleRestart = () => {
    const confirmed = window.confirm(
      'Restart from the beginning? Manual save slots and global achievements will remain intact.',
    );
    if (!confirmed) return;
    clearAutoSave();
    setUndoStack([]);
    setActivePanel('story');
    const fresh = createInitialGameState();
    saveAutoSave(fresh);
    setGameState(fresh);
    scrollToTop();
  };

  const handleLoadState = (loaded: GameState, notice: string, warnings: string[] = []) => {
    const copy = cloneGameState(loaded);
    copy.narrativeFeed = [notice, ...warnings];
    saveAutoSave(copy);
    setUndoStack([]);
    setActivePanel('story');
    setGameState(copy);
    scrollToTop();
  };

  const scene = getScene(gameState.currentSceneId);

  return (
    <div className="app-shell">
      <TopBar
        chapterTitle={gameState.chapterTitle}
        alias={gameState.civilian.alias}
        activePanel={activePanel}
        canUndo={undoStack.length > 0}
        onTogglePanel={setActivePanel}
        onUndo={handleUndo}
        onOpenSaves={() => setSavesOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onRestart={handleRestart}
      />

      <main className="reader-main">
        {activePanel === 'stats' ? (
          <StatsView state={gameState} onReturn={() => setActivePanel('story')} />
        ) : activePanel === 'achievements' ? (
          <AchievementsView
            runUnlocked={gameState.unlockedAchievements}
            onReturn={() => setActivePanel('story')}
          />
        ) : scene.mode === 'input' && scene.input ? (
          <TextInputStep
            scene={scene}
            state={gameState}
            onSubmitValue={handleSubmitTextInput}
          />
        ) : scene.mode === 'power_forge' ? (
          <PowerForgeView
            scene={scene}
            state={gameState}
            onBuyPower={handleBuyPower}
            onResetPowers={handleResetPowers}
            onFinishForge={handleFinishForge}
          />
        ) : scene.mode === 'combat' && gameState.activeCombat ? (
          <CombatView
            scene={scene}
            state={gameState}
            showHints={settings.showHints}
            onAction={handleCombatAction}
          />
        ) : (
          <StoryView
            scene={scene}
            state={gameState}
            showHints={settings.showHints}
            onSelectChoice={handleSelectChoice}
            onRestart={handleRestart}
          />
        )}
      </main>

      <footer className="footer-bar">
        Ascendant: Neo-Metropolis · Vertical Slice Pilot (Prologue, Chapters 1–2 & City Hub) ·
        Auto-saved locally in your browser
      </footer>

      <SavesModal
        open={savesOpen}
        state={gameState}
        onClose={() => setSavesOpen(false)}
        onLoadState={handleLoadState}
      />

      <SettingsModal
        open={settingsOpen}
        settings={settings}
        onUpdate={setSettings}
        onClose={() => setSettingsOpen(false)}
      />
    </div>
  );
};
