import type { GameState } from '../types/gameState';
import { ACHIEVEMENTS } from '../data/achievements';
import { loadGlobalAchievements, saveGlobalAchievements } from './saveManager';

/**
 * Achievements only activate once the player enters Chapter 1 (chapterNumber >= 1),
 * keeping Setup, Character Creation, and Prologue completely free of achievement popups.
 */
export function areAchievementsActive(state: GameState): boolean {
  return state.chapterNumber >= 1;
}

export function evaluateAchievements(state: GameState): string[] {
  if (!areAchievementsActive(state)) {
    return [];
  }

  const newlyUnlocked: string[] = [];
  const globalUnlocked = new Set(loadGlobalAchievements());

  for (const ach of ACHIEVEMENTS) {
    if (!state.unlockedAchievements.includes(ach.id) && ach.check(state)) {
      state.unlockedAchievements.push(ach.id);
      if (!globalUnlocked.has(ach.id)) {
        globalUnlocked.add(ach.id);
        newlyUnlocked.push(ach.title);
      }
    }
  }

  if (newlyUnlocked.length > 0) {
    saveGlobalAchievements(Array.from(globalUnlocked));
  }
  return newlyUnlocked;
}
