import type { GameState } from '../../../types/gameState';
import { applyDailyRegen } from '../../../engine/stats';
import { advanceHubEvening } from '../../../engine/hubTime';

export function spendHubSlot(state: GameState, activityKey: string): void {
  state.hubSlotsRemaining = Math.max(0, state.hubSlotsRemaining - 1);
  if (!state.hubCompletedActivities.includes(activityKey)) {
    state.hubCompletedActivities.push(activityKey);
  }
  const regened = applyDailyRegen(state);
  if (regened > 0) {
    state.narrativeFeed.push(`Passive regeneration mended +${regened} HP.`);
  }
  advanceHubEvening(state, activityKey);
}
