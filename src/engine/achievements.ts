import type { GameState } from '../types/gameState';
import { ACHIEVEMENTS } from '../data/achievements';
import { loadGlobalAchievements, saveGlobalAchievements } from './saveManager';

export function evaluateAchievements(state: GameState): string[] {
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
