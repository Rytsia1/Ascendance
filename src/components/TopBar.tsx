import React from 'react';
import { motion } from 'motion/react';
import { formatActChapterKicker } from '../data/bookManifest';
import { useGame, useGameUi, type ActivePanel } from '../store/GameContext';
import {
  EDITORIAL_EASE,
  MotionButton,
  SlidingTabButton,
} from './motion/MotionPrimitives';

export type { ActivePanel };

export const TopBar: React.FC = () => {
  const { gameState, canUndo, isUndoLocked, undo, restart } = useGame();
  const { activePanel, setActivePanel, setSavesOpen, setSettingsOpen } = useGameUi();
  const alias = gameState.civilian.alias;
  const subtitle = `${formatActChapterKicker(gameState.actNumber, gameState.chapterNumber)}${
    alias !== 'Unmasked' ? ` · ${alias}` : ''
  }`;

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-brand">
          <span className="topbar-title">Ascendance</span>
          <motion.span
            key={subtitle}
            className="topbar-subtitle"
            initial={{ opacity: 0.45 }}
            animate={{ opacity: 1, transition: { duration: 0.22, ease: EDITORIAL_EASE } }}
          >
            {subtitle}
          </motion.span>
        </div>

        <nav className="topbar-actions" aria-label="Game controls">
          <SlidingTabButton
            active={activePanel === 'stats'}
            layoutId="topbar-panel-pill"
            onClick={() => setActivePanel(activePanel === 'stats' ? 'story' : 'stats')}
          >
            {activePanel === 'stats' ? 'Return to Game' : 'Show Stats'}
          </SlidingTabButton>
          <SlidingTabButton
            active={activePanel === 'book'}
            layoutId="topbar-panel-pill"
            onClick={() => setActivePanel(activePanel === 'book' ? 'story' : 'book')}
          >
            {activePanel === 'book' ? 'Return to Game' : 'Book'}
          </SlidingTabButton>
          <SlidingTabButton
            active={activePanel === 'achievements'}
            layoutId="topbar-panel-pill"
            onClick={() =>
              setActivePanel(activePanel === 'achievements' ? 'story' : 'achievements')
            }
          >
            Achievements
          </SlidingTabButton>
          <MotionButton className="btn" onClick={() => setSavesOpen(true)}>
            Saves
          </MotionButton>
          <MotionButton
            className="btn"
            disabled={!canUndo || isUndoLocked || activePanel !== 'story'}
            onClick={undo}
            title={isUndoLocked ? 'Undo locked during active rescue sequence' : 'Undo last choice'}
          >
            {isUndoLocked ? 'Undo Locked' : 'Undo'}
          </MotionButton>
          <MotionButton className="btn" onClick={() => setSettingsOpen(true)}>
            Settings
          </MotionButton>
          <MotionButton className="btn btn-danger" onClick={restart}>
            Restart
          </MotionButton>
        </nav>
      </div>
    </header>
  );
};
