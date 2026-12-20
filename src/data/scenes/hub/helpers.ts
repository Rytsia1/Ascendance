import type { GameState } from '../../../types/gameState';
import { applyNightlyRecovery } from '../../../engine/stats';
import { advanceHubEvening } from '../../../engine/hubTime';

/**
 * Advances the strict Day -> Night cycle from Daytime to Nighttime of the same day.
 * Does not decrement hubSlotsRemaining so the evening phase remains available.
 */
export function spendDaytimeSlot(state: GameState, activityKey: string): void {
  if (!state.hubCompletedActivities.includes(activityKey)) {
    state.hubCompletedActivities.push(activityKey);
  }
  state.hubTimeOfDay = 'night';
}

/**
 * Consumes an Evening/Night Action Slot, triggers overnight recovery & city deadlines,
 * rolls unpaid rent into arrears at cycle end, and advances to the next morning ('day').
 */
export function spendHubSlot(state: GameState, activityKey: string): void {
  state.hubSlotsRemaining = Math.max(0, state.hubSlotsRemaining - 1);
  if (!state.hubCompletedActivities.includes(activityKey)) {
    state.hubCompletedActivities.push(activityKey);
  }
  const recovery = applyNightlyRecovery(state);
  if (recovery.note) {
    state.narrativeFeed.push(recovery.note);
  }
  advanceHubEvening(state, activityKey);

  // If the Hub cycle ends with unpaid rent, roll the missed rent into tracked rent arrears
  const arrearsKey = `hub_rent_arrears_billed_cycle_${state.hubCycle}`;
  if (
    state.hubSlotsRemaining === 0 &&
    !state.civilian.rentPaid &&
    !state.flags[arrearsKey] &&
    !state.flags['hub_freeplay_active']
  ) {
    state.flags[arrearsKey] = true;
    state.civilian.rentArrears = (state.civilian.rentArrears ?? 0) + state.civilian.monthlyRent;
    state.narrativeFeed.push(
      `Notice from your landlord: Unpaid rent ($${state.civilian.monthlyRent.toLocaleString()}) rolled into arrears (total owed: $${state.civilian.rentArrears.toLocaleString()}).`,
    );
  }

  // Strict Day -> Night -> Day alternation: next morning opens as Daytime if days remain
  if (state.hubSlotsRemaining > 0) {
    state.hubTimeOfDay = 'day';
  }
}

/**
 * Consumes whichever phase (Daytime or Nighttime) is currently active in the Hub.
 */
export function spendActivePhaseSlot(state: GameState, activityKey: string): void {
  if ((state.hubTimeOfDay ?? 'night') === 'day') {
    spendDaytimeSlot(state, activityKey);
  } else {
    spendHubSlot(state, activityKey);
  }
}
