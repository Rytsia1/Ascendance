import React from 'react';
import { useGame, useGameUi, type ActivePanel } from '../store/GameContext';

export type { ActivePanel };

export const TopBar: React.FC = () => {
  const { gameState, canUndo, undo, restart } = useGame();
  const { activePanel, setActivePanel, setSavesOpen, setSettingsOpen } = useGameUi();
  const alias = gameState.civilian.alias;

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-brand">
          <span className="topbar-title">Ascendant: Neo-Metropolis</span>
          <span className="topbar-subtitle">
            {gameState.chapterTitle}
            {alias !== 'Unmasked' ? ` · ${alias}` : ''}
          </span>
        </div>

        <nav className="topbar-actions" aria-label="Game controls">
          <button
            type="button"
            className={`btn ${activePanel === 'stats' ? 'btn-active' : ''}`}
            onClick={() => setActivePanel(activePanel === 'stats' ? 'story' : 'stats')}
          >
            {activePanel === 'stats' ? 'Return to Game' : 'Show Stats'}
          </button>
          <button
            type="button"
            className={`btn ${activePanel === 'achievements' ? 'btn-active' : ''}`}
            onClick={() =>
              setActivePanel(activePanel === 'achievements' ? 'story' : 'achievements')
            }
          >
            Achievements
          </button>
          <button type="button" className="btn" onClick={() => setSavesOpen(true)}>
            Saves
          </button>
          <button
            type="button"
            className="btn"
            disabled={!canUndo || activePanel !== 'story'}
            onClick={undo}
            title="Undo last choice"
          >
            Undo
          </button>
          <button type="button" className="btn" onClick={() => setSettingsOpen(true)}>
            Settings
          </button>
          <button type="button" className="btn btn-danger" onClick={restart}>
            Restart
          </button>
        </nav>
      </div>
    </header>
  );
};
