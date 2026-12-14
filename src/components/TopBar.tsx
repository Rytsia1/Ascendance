import React from 'react';

export type ActivePanel = 'story' | 'stats' | 'achievements';

interface TopBarProps {
  chapterTitle: string;
  alias: string;
  activePanel: ActivePanel;
  canUndo: boolean;
  onTogglePanel: (panel: ActivePanel) => void;
  onUndo: () => void;
  onOpenSaves: () => void;
  onOpenSettings: () => void;
  onRestart: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  chapterTitle,
  alias,
  activePanel,
  canUndo,
  onTogglePanel,
  onUndo,
  onOpenSaves,
  onOpenSettings,
  onRestart,
}) => {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-brand">
          <span className="topbar-title">Ascendant: Neo-Metropolis</span>
          <span className="topbar-subtitle">
            {chapterTitle}
            {alias !== 'Unmasked' ? ` · ${alias}` : ''}
          </span>
        </div>

        <nav className="topbar-actions" aria-label="Game controls">
          <button
            type="button"
            className={`btn ${activePanel === 'stats' ? 'btn-active' : ''}`}
            onClick={() => onTogglePanel(activePanel === 'stats' ? 'story' : 'stats')}
          >
            {activePanel === 'stats' ? 'Return to Game' : 'Show Stats'}
          </button>
          <button
            type="button"
            className={`btn ${activePanel === 'achievements' ? 'btn-active' : ''}`}
            onClick={() => onTogglePanel(activePanel === 'achievements' ? 'story' : 'achievements')}
          >
            Achievements
          </button>
          <button type="button" className="btn" onClick={onOpenSaves}>
            Saves
          </button>
          <button
            type="button"
            className="btn"
            disabled={!canUndo || activePanel !== 'story'}
            onClick={onUndo}
            title="Undo last choice"
          >
            Undo
          </button>
          <button type="button" className="btn" onClick={onOpenSettings}>
            Settings
          </button>
          <button type="button" className="btn btn-danger" onClick={onRestart}>
            Restart
          </button>
        </nav>
      </div>
    </header>
  );
};
