import { useCallback, useEffect, useState } from 'react';
import type { UserSettings } from '../types/save';
import { loadSettings, saveSettings } from '../engine/saveManager';

export function applySettingsToDocument(settings: UserSettings): void {
  if (typeof document === 'undefined') return;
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
  root.dataset.reduceMotion = settings.reduceMotion ? 'true' : 'false';
}

export function useSettings() {
  const [settings, setSettingsState] = useState<UserSettings>(() => loadSettings());

  useEffect(() => {
    applySettingsToDocument(settings);
    saveSettings(settings);
  }, [settings]);

  const updateSettings = useCallback((next: UserSettings) => {
    setSettingsState(next);
  }, []);

  return {
    settings,
    updateSettings,
  };
}
