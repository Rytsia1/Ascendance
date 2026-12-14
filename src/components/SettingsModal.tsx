import React, { useEffect, useId, useRef } from 'react';
import type { FontFamilySetting, FontSizeSetting, ThemeSetting } from '../types/save';
import { useGameSettings, useGameUi } from '../store/GameContext';

export const SettingsModal: React.FC = () => {
  const { settings, updateSettings } = useGameSettings();
  const { settingsOpen: open, setSettingsOpen } = useGameUi();
  const onClose = () => setSettingsOpen(false);

  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open) {
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Safari fallback for <dialog closedby="any"> light-dismiss
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return;
    const onClick = (event: MouseEvent) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    };
    dialog.addEventListener('click', onClick);
    return () => dialog.removeEventListener('click', onClick);
  }, []);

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
        <h2 id={titleId}>Reading & Gameplay Settings</h2>
        <button type="button" className="btn" onClick={onClose}>
          Close
        </button>
      </div>

      <div className="setting-row">
        <span className="setting-label">Color Theme</span>
        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
          {(['system', 'light', 'sepia', 'dark'] as ThemeSetting[]).map((t) => (
            <button
              key={t}
              type="button"
              className={`btn ${settings.theme === t ? 'btn-active' : ''}`}
              onClick={() => setTheme(t)}
              style={{ textTransform: 'capitalize' }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-row">
        <span className="setting-label">Reading Font</span>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          <button
            type="button"
            className={`btn ${settings.fontFamily === 'serif' ? 'btn-active' : ''}`}
            onClick={() => setFontFamily('serif')}
          >
            Classic Serif
          </button>
          <button
            type="button"
            className={`btn ${settings.fontFamily === 'sans' ? 'btn-active' : ''}`}
            onClick={() => setFontFamily('sans')}
          >
            Clean Sans
          </button>
        </div>
      </div>

      <div className="setting-row">
        <span className="setting-label">Text Size</span>
        <div style={{ display: 'flex', gap: '0.35rem' }}>
          {(['small', 'medium', 'large'] as FontSizeSetting[]).map((sz) => (
            <button
              key={sz}
              type="button"
              className={`btn ${settings.fontSize === sz ? 'btn-active' : ''}`}
              onClick={() => setFontSize(sz)}
              style={{ textTransform: 'capitalize' }}
            >
              {sz}
            </button>
          ))}
        </div>
      </div>

      <div className="setting-row" style={{ borderBottom: 'none' }}>
        <label className="setting-label" htmlFor="toggle-hints">
          Show Stat & Power Hints on Choices
        </label>
        <input
          id="toggle-hints"
          type="checkbox"
          checked={settings.showHints}
          onChange={(e) => updateSettings({ ...settings, showHints: e.target.checked })}
        />
      </div>
    </dialog>
  );
};
