import React from 'react';
import { GameProvider, useGame, useGameSettings, useGameUi } from './store/GameContext';
import { TopBar } from './components/TopBar';
import { StoryView } from './components/StoryView';
import { ChapterCheckpointView } from './components/ChapterCheckpointView';
import { BookIndexView } from './components/BookIndexView';
import { TextInputStep } from './components/TextInputStep';
import { PowerForgeView } from './components/PowerForgeView';
import { CombatView } from './components/CombatView';
import { StatsView } from './components/StatsView';
import { AchievementsView } from './components/AchievementsView';
import { SavesModal } from './components/SavesModal';
import { SettingsModal } from './components/SettingsModal';

const MainStage: React.FC = () => {
  const {
    gameState,
    activeScene,
    isSceneLoading,
    sceneLoadError,
    retrySceneLoad,
    selectChoice,
    submitTextInput,
    buyPower,
    resetPowers,
    finishForge,
    combatAction,
    restart,
  } = useGame();
  const { settings } = useGameSettings();
  const { activePanel, setActivePanel } = useGameUi();

  if (activePanel === 'stats') {
    return <StatsView state={gameState} onReturn={() => setActivePanel('story')} />;
  }
  if (activePanel === 'book') {
    return <BookIndexView state={gameState} onReturn={() => setActivePanel('story')} />;
  }
  if (activePanel === 'achievements') {
    return (
      <AchievementsView
        runUnlocked={gameState.unlockedAchievements}
        onReturn={() => setActivePanel('story')}
      />
    );
  }
  if (sceneLoadError) {
    return (
      <div className="notice-box" role="alert">
        <p style={{ margin: '0 0 0.65rem' }}>Could not load chapter content: {sceneLoadError}</p>
        <button type="button" className="btn btn-primary" onClick={retrySceneLoad}>
          Retry Loading Chapter
        </button>
      </div>
    );
  }
  if (isSceneLoading || !activeScene) {
    return <p className="topbar-subtitle">Loading chapter...</p>;
  }
  if (activeScene.mode === 'input' && activeScene.input) {
    return (
      <TextInputStep
        scene={activeScene}
        state={gameState}
        onSubmitValue={(val) => void submitTextInput(val)}
      />
    );
  }
  if (activeScene.mode === 'power_forge') {
    return (
      <PowerForgeView
        scene={activeScene}
        state={gameState}
        onBuyPower={buyPower}
        onResetPowers={resetPowers}
        onFinishForge={() => void finishForge()}
      />
    );
  }
  if (activeScene.mode === 'combat' && gameState.activeCombat) {
    return (
      <CombatView
        scene={activeScene}
        state={gameState}
        showHints={settings.showHints}
        onAction={(id) => void combatAction(id)}
      />
    );
  }
  if (activeScene.mode === 'checkpoint') {
    return (
      <ChapterCheckpointView
        scene={activeScene}
        state={gameState}
        showHints={settings.showHints}
        onSelectChoice={(choice) => void selectChoice(choice)}
      />
    );
  }
  return (
    <StoryView
      scene={activeScene}
      state={gameState}
      showHints={settings.showHints}
      onSelectChoice={(choice) => void selectChoice(choice)}
      onRestart={restart}
    />
  );
};

export const App: React.FC = () => (
  <GameProvider>
    <div className="app-shell">
      <TopBar />
      <main className="reader-main">
        <MainStage />
      </main>
      <footer className="footer-bar">
        Ascendance · 4-Act Interactive Novel (Act I: Prologue, Chapter 1 &amp; Interlude Hub) ·
        Auto-saved locally in your browser
      </footer>
      <SavesModal />
      <SettingsModal />
    </div>
  </GameProvider>
);

