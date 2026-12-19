import React from 'react';
import { AnimatePresence, MotionConfig, motion } from 'motion/react';
import { GameProvider, useGame, useGameSettings, useGameUi } from './store/GameContext';
import { TopBar } from './components/TopBar';
import { StoryView } from './components/StoryView';
import { ChapterCheckpointView } from './components/ChapterCheckpointView';
import { BookIndexView } from './components/BookIndexView';
import { TextInputStep } from './components/TextInputStep';
import { CheatChecklistView } from './components/CheatChecklistView';
import { CharacterCreatorView } from './components/CharacterCreatorView';
import { CostumeBuilderView } from './components/CostumeBuilderView';
import { PowerForgeView } from './components/PowerForgeView';
import { CombatView } from './components/CombatView';
import { StatsView } from './components/StatsView';
import { AchievementsView } from './components/AchievementsView';
import { SavesModal } from './components/SavesModal';
import { SettingsModal } from './components/SettingsModal';
import {
  EDITORIAL_EASE,
  MotionButton,
  PANEL_EXIT_TRANSITION,
  SCENE_ENTER_TRANSITION,
} from './components/motion/MotionPrimitives';

const StoryStage: React.FC = () => {
  const {
    gameState,
    activeScene,
    isSceneLoading,
    sceneLoadError,
    retrySceneLoad,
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
    restart,
  } = useGame();
  const { settings } = useGameSettings();

  if (sceneLoadError) {
    return (
      <motion.div
        key="scene-error"
        className="notice-box"
        role="alert"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0, transition: SCENE_ENTER_TRANSITION }}
      >
        <p style={{ margin: '0 0 0.65rem' }}>Could not load chapter content: {sceneLoadError}</p>
        <MotionButton className="btn btn-primary" onClick={retrySceneLoad}>
          Retry Loading Chapter
        </MotionButton>
      </motion.div>
    );
  }
  if (isSceneLoading || !activeScene) {
    return (
      <motion.p
        key="scene-loading"
        className="topbar-subtitle"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.2, ease: EDITORIAL_EASE } }}
      >
        Loading chapter...
      </motion.p>
    );
  }
  if (activeScene.mode === 'input' && activeScene.input) {
    return (
      <TextInputStep
        key={activeScene.id}
        scene={activeScene}
        state={gameState}
        onSubmitValue={(val) => void submitTextInput(val)}
      />
    );
  }
  if (activeScene.mode === 'cheat_checklist') {
    return (
      <CheatChecklistView
        key={activeScene.id}
        scene={activeScene}
        state={gameState}
        onApplyCheats={(settings, nextId) => void applyCheatConfiguration(settings, nextId)}
        onCancel={(nextId) => void navigateToScene(nextId)}
      />
    );
  }
  if (activeScene.mode === 'character_creator' && activeScene.characterCreator) {
    return (
      <CharacterCreatorView
        key={activeScene.id}
        scene={activeScene}
        state={gameState}
        onSubmitCustomization={(updater, nextId) =>
          void submitCharacterCustomization(updater, nextId)
        }
      />
    );
  }
  if (activeScene.mode === 'costume_builder') {
    return (
      <CostumeBuilderView
        key={activeScene.id}
        scene={activeScene}
        state={gameState}
        onConfirmCostume={(updater, nextId) =>
          void submitCharacterCustomization(updater, nextId)
        }
      />
    );
  }
  if (activeScene.mode === 'power_forge') {
    return (
      <PowerForgeView
        key={activeScene.id}
        scene={activeScene}
        state={gameState}
        onBuyPower={buyPower}
        onSetInventorMode={setInventorBuildMode}
        onSetAnimalForm={setAnimalTransformation}
        onResetPowers={resetPowers}
        onFinishForge={() => void finishForge()}
      />
    );
  }
  if (activeScene.mode === 'combat' && gameState.activeCombat) {
    return (
      <CombatView
        key={`${activeScene.id}:${gameState.activeCombat.enemyId}`}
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
        key={activeScene.id}
        scene={activeScene}
        state={gameState}
        showHints={settings.showHints}
        onSelectChoice={(choice) => void selectChoice(choice)}
      />
    );
  }
  return (
    <StoryView
      key={`${activeScene.id}:${gameState.hubCycle}:${gameState.hubSlotsRemaining}`}
      scene={activeScene}
      state={gameState}
      showHints={settings.showHints}
      onSelectChoice={(choice) => void selectChoice(choice)}
      onRestart={restart}
    />
  );
};

const MainStage: React.FC = () => {
  const { gameState } = useGame();
  const { activePanel, setActivePanel } = useGameUi();

  return (
    <AnimatePresence mode="wait" initial={false}>
      {activePanel === 'stats' && (
        <StatsView
          key="panel-stats"
          state={gameState}
          onReturn={() => setActivePanel('story')}
        />
      )}
      {activePanel === 'book' && (
        <BookIndexView
          key="panel-book"
          state={gameState}
          onReturn={() => setActivePanel('story')}
        />
      )}
      {activePanel === 'achievements' && (
        <AchievementsView
          key="panel-achievements"
          runUnlocked={gameState.unlockedAchievements}
          onReturn={() => setActivePanel('story')}
        />
      )}
      {activePanel === 'story' && (
        <motion.div
          key="panel-story"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.18, ease: EDITORIAL_EASE } }}
          exit={{ opacity: 0, y: -4, transition: PANEL_EXIT_TRANSITION }}
        >
          <StoryStage />
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const AppShell: React.FC = () => {
  const { settings } = useGameSettings();

  return (
    <MotionConfig reducedMotion={settings.reduceMotion ? 'always' : 'user'}>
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
    </MotionConfig>
  );
};

export const App: React.FC = () => (
  <GameProvider>
    <AppShell />
  </GameProvider>
);
