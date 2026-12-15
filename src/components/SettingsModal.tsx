import React, { useId, useRef } from 'react';
import type { FontFamilySetting, FontSizeSetting, ThemeSetting } from '../types/save';
import { useGameSettings, useGameUi } from '../store/GameContext';
import { useDialogMotion } from '../utils/dialogTransition';
import { MotionButton, SlidingTabButton } from './motion/MotionPrimitives';

export const SettingsModal: React.FC = () => {
  const { settings, updateSettings } = useGameSettings();
  const { settingsOpen: open, setSettingsOpen } = useGameUi();
  const onClose = () => setSettingsOpen(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useDialogMotion(dialogRef, open);

  const setTheme = (theme: ThemeSetting) => updateSettings({ ...settings, theme });
  const setFontSize = (fontSize: FontSizeSetting) => updateSettings({ ...settings, fontSize });
  const setFontFamily = (fontFamily: FontFamilySetting) =>
    updateSettings({ ...settings, fontFamily });

  return (
    <dialog
      ref={dialogRef}
      className="app-dialog"
      aria-labelledby={titleId}
      onClose={onClose}
      {...({ closedby: 'any' } as Record<string, string>)}
    >
      <div className="dialog-header">
        <h2 id={titleId}>Reading &amp; Gameplay Settings</h2>
        <MotionButton className="btn" onClick={onClose}>
          Close
        </MotionButton>
      </div>

      <div className="setting-row">
        <span className="setting-label">Color Theme</span>
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {(['system', 'light', 'sepia', 'dark'] as ThemeSetting[]).map((t) => (
            <SlidingTabButton
              key={t}
              active={settings.theme === t}
              layoutId="settings-theme-pill"
              onClick={() => setTheme(t)}
              style={{ textTransform: 'capitalize' }}
            >
              {t}
            </SlidingTabButton>
          ))}
        </div>
      </div>

      <div className="setting-row">
        <span className="setting-label">Reading Font</span>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <SlidingTabButton
            active={settings.fontFamily === 'serif'}
            layoutId="settings-font-pill"
            onClick={() => setFontFamily('serif')}
          >
            Classic Serif
          </SlidingTabButton>
          <SlidingTabButton
            active={settings.fontFamily === 'sans'}
            layoutId="settings-font-pill"
            onClick={() => setFontFamily('sans')}
          >
            Clean Sans
          </SlidingTabButton>
        </div>
      </div>

      <div className="setting-row">
        <span className="setting-label">Text Size</span>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {(['small', 'medium', 'large'] as FontSizeSetting[]).map((sz) => (
            <SlidingTabButton
              key={sz}
              active={settings.fontSize === sz}
              layoutId="settings-size-pill"
              onClick={() => setFontSize(sz)}
              style={{ textTransform: 'capitalize' }}
            >
              {sz}
            </SlidingTabButton>
          ))}
        </div>
      </div>

      <div className="setting-row">
        <label className="setting-label" htmlFor="toggle-hints">
          Show Stat &amp; Power Hints in Story Chapters (Prologue &amp; Combat always shown)
        </label>
        <input
          id="toggle-hints"
          type="checkbox"
          checked={settings.showHints}
          onChange={(e) => updateSettings({ ...settings, showHints: e.target.checked })}
        />
      </div>

      <div className="setting-row" style={{ borderBottom: 'none' }}>
        <label className="setting-label" htmlFor="toggle-reduce-motion">
          Reduce Animations
        </label>
        <input
          id="toggle-reduce-motion"
          type="checkbox"
          checked={settings.reduceMotion}
          onChange={(e) => updateSettings({ ...settings, reduceMotion: e.target.checked })}
        />
      </div>
    </dialog>
  );
};
