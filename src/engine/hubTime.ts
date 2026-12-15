import type { GameState } from '../types/gameState';
import { canAccessOfficialContact } from './alignment';
import { recordHiddenMemory } from './memory';
import { fairAdd, getLivingFamilyMembers } from './stats';

export type InvestigationLeadState = 'mapped' | 'burned' | 'cooling' | 'hot';

export interface HubTimeSnapshot {
  eveningsSpent: number;
  eveningNumber: 1 | 2 | 3 | 4;
  eveningTitle: string;
  leadState: InvestigationLeadState;
  leadCashPenalty: number;
  evelynMissed: boolean;
  evelynLastNight: boolean;
  familyDinnerMissed: boolean;
  familyDinnerUrgent: boolean;
  ldiDeadlineUrgent: boolean;
  eastRailEscalated: boolean;
  isFreePlay: boolean;
}

const LOUD_STREET_OP_KEYS = new Set([
  'heist_smash',
  'heist_vigilante_burn',
  'patrol_vigilante',
]);

function hasDonePatrol(state: GameState): boolean {
  return state.hubCompletedActivities.some((k) => k === 'patrol' || k.startsWith('patrol_'));
}

export function getHubEveningsSpent(state: GameState): number {
  const raw = state.flags['hub_evenings_spent'];
  return typeof raw === 'number' && Number.isFinite(raw) ? Math.max(0, Math.floor(raw)) : 0;
}

export function getHubTimeSnapshot(state: GameState): HubTimeSnapshot {
  const eveningsSpent = getHubEveningsSpent(state);
  const isFreePlay = Boolean(state.flags['hub_freeplay_active']);
  const eveningNumber: 1 | 2 | 3 | 4 =
    eveningsSpent === 0 ? 1 : eveningsSpent === 1 ? 2 : eveningsSpent === 2 ? 3 : 4;

  let eveningTitle: string;
  if (isFreePlay) {
    eveningTitle = 'Post-Chapter Free-Play';
  } else if (state.hubSlotsRemaining <= 0) {
    eveningTitle = 'Downtime Concluded';
  } else if (eveningNumber === 1) {
    eveningTitle = 'Evening 1 of 3 — Friday Night';
  } else if (eveningNumber === 2) {
    eveningTitle = 'Evening 2 of 3 — Saturday Night';
  } else {
    eveningTitle = 'Final Evening (3 of 3) — Sunday Night';
  }

  let leadState: InvestigationLeadState;
  if (state.flags['ironjacks_supply_mapped']) {
    leadState = 'mapped';
  } else if (state.flags['hub_lead_burned']) {
    leadState = 'burned';
  } else if (eveningsSpent >= 1) {
    leadState = 'cooling';
  } else {
    leadState = 'hot';
  }

  const leadCashPenalty =
    leadState === 'burned' ? 150 : leadState === 'cooling' ? 100 : 0;

  const evelynMet = state.hubCompletedActivities.includes('social_uha');
  const evelynMissed = Boolean(state.flags['hub_missed_evelyn_window']) && !evelynMet;
  const evelynLastNight =
    eveningNumber === 2 &&
    !evelynMet &&
    !evelynMissed &&
    canAccessOfficialContact(state.alignment);

  const hasLivingFamily = getLivingFamilyMembers(state).length > 0;
  const visitedFamily = Boolean(state.flags['visited_family_hub']);
  const familyDinnerMissed = Boolean(state.flags['hub_missed_family_dinner']);
  const familyDinnerUrgent = eveningNumber === 2 && hasLivingFamily && !visitedFamily;

  const ldiDeadlineUrgent =
    Boolean(state.flags['hub_ldi_warning_sent']) && state.civilian.workProgress < 60;

  const eastRailEscalated =
    Boolean(state.flags['hub_street_pressure_rose']) &&
    !hasDonePatrol(state) &&
    state.syndicate.mode !== 'watch_network';

  return {
    eveningsSpent,
    eveningNumber,
    eveningTitle,
    leadState,
    leadCashPenalty,
    evelynMissed,
    evelynLastNight,
    familyDinnerMissed,
    familyDinnerUrgent,
    ldiDeadlineUrgent,
    eastRailEscalated,
    isFreePlay,
  };
}

/**
 * Marks the Ironjacks investigation trail as burned/alerted after a loud street op
 * (e.g., smashing their lockup, burning a weapon cache, or lethal/brutal patrol fallout).
 */
export function markStreetOpAlertedIronjacks(state: GameState): void {
  if (state.flags['ironjacks_supply_mapped'] || state.flags['hub_lead_burned']) return;
  state.flags['hub_lead_burned'] = true;
  state.narrativeFeed.push(
    'Word of your loud East Rail clash reaches the rail yards fast—the Ironjacks pull their diner clerks off the street and scramble their drop schedules.',
  );
}

/**
 * Advances Fairfield City's Hub evening clock by 1 evening whenever a slotted Hub activity
 * completes, triggering realistic cross-category opportunity costs and missed windows.
 */
export function advanceHubEvening(state: GameState, activityKey: string): void {
  const nextSpent = getHubEveningsSpent(state) + 1;
  state.flags['hub_evenings_spent'] = nextSpent;

  if (LOUD_STREET_OP_KEYS.has(activityKey)) {
    markStreetOpAlertedIronjacks(state);
  } else if (
    nextSpent === 1 &&
    !state.flags['ironjacks_supply_mapped'] &&
    !state.flags['hub_lead_burned'] &&
    !activityKey.startsWith('investigate_') &&
    !activityKey.startsWith('dream_walk_')
  ) {
    state.narrativeFeed.push(
      'Another night slips over Fairfield—by tomorrow, the Ironjacks’ post-Sledge trail won’t stay warm for long.',
    );
  }

  // Main 3-evening Interlude transition into Final Evening (after 2 evenings spent)
  if (nextSpent === 2 && !state.flags['hub_freeplay_active']) {
    // 1. Agent Evelyn Park departs back to Chicago if not met during Evening 1–2
    if (
      !state.hubCompletedActivities.includes('social_uha') &&
      canAccessOfficialContact(state.alignment) &&
      !state.flags['hub_missed_evelyn_window']
    ) {
      state.flags['hub_missed_evelyn_window'] = true;
      recordHiddenMemory(state, {
        id: 'hub_missed_evelyn_departure',
        subject: 'uha',
        category: 'deception',
        visibility: 'secret',
        sentiment: 'neutral',
        sceneId: 'hub_main',
        rippleEcho:
          'At Union Station, Agent Evelyn Park boards the late southbound train back to Chicago with an unanswered Fairfield frequency card tucked back into her coat.',
      });
      state.narrativeFeed.push(
        'Encrypted ping from Agent Evelyn Park: "Heading back to Chicago on the late train. We’ll try again next crisis—hold Fairfield together until then."',
      );
    }

    // 2. Living family Sunday dinner window missed if player prioritized streets/training
    const living = getLivingFamilyMembers(state);
    if (
      living.length > 0 &&
      !state.flags['visited_family_hub'] &&
      !state.flags['hub_missed_family_dinner']
    ) {
      state.flags['hub_missed_family_dinner'] = true;
      for (const member of living) {
        state.family[member.id].relationship = fairAdd(state.family[member.id].relationship, -4);
      }
      recordHiddenMemory(state, {
        id: 'hub_missed_family_dinner',
        subject: `family_${living[0].id}`,
        category: 'family_neglect',
        visibility: 'witnessed',
        sentiment: 'uneasy',
        sceneId: 'hub_main',
        rippleEcho:
          'A foil-wrapped plate sits untouched on the kitchen counter—a quiet reminder of the family evening you traded away for Fairfield’s streets.',
      });
      state.narrativeFeed.push(
        `Missed call from ${living[0].firstName}: "We kept dinner warm until nine, then figured work ran late again. Come by tomorrow if you can—just let us know you’re breathing."`,
      );
    }

    // 3. LDI Monday morning deadline warning if civilian work was neglected
    if (state.civilian.workProgress < 60 && !state.flags['hub_ldi_warning_sent']) {
      state.flags['hub_ldi_warning_sent'] = true;
      state.narrativeFeed.push(
        'Late email from Catherine Silvestri (HR): "Jessica Penrose flagged your project status for Monday morning. Please try to log progress before the weekend closes."',
      );
    }

    // 4. East Rail street pressure rises if Ironjacks went unchallenged for 2 nights
    if (
      !hasDonePatrol(state) &&
      state.syndicate.mode !== 'watch_network' &&
      !state.flags['hub_street_pressure_rose']
    ) {
      state.flags['hub_street_pressure_rose'] = true;
      state.narrativeFeed.push(
        'Fairfield PD scanner: Ironjacks runners are creeping back onto 11th Street—testing whether East Rail’s newcomer was a one-night rumor.',
      );
    }
  }
}

/**
 * Concise emotional/tactical summary of Interlude trade-offs for ch1_end_summary.
 */
export function buildInterludeFalloutSummary(state: GameState): string | null {
  const notes: string[] = [];

  if (state.flags['hub_missed_family_dinner']) {
    if (state.flags['made_amends_family_dinner']) {
      notes.push(
        'You missed the family’s Saturday dinner while chasing Fairfield’s nights, though showing up on Sunday helped mend the quiet ache.',
      );
    } else if (!state.flags['visited_family_hub']) {
      notes.push(
        'The family dinner you never made still sits unspoken between you and home.',
      );
    }
  }

  if (state.flags['hub_missed_evelyn_window']) {
    notes.push(
      'Agent Evelyn Park returned to Chicago before you could meet—leaving the UHA Midwest desk an unanswered thread.',
    );
  }

  if (state.flags['hub_lead_burned']) {
    notes.push(
      state.flags['ironjacks_supply_mapped']
        ? 'Your loud street ops spooked the Ironjacks into burning their diner routes, though you still salvaged their supply trail.'
        : 'Your loud street ops spooked the Ironjacks into scattering their diner clerks before you could map their routes.',
    );
  } else if (!state.flags['ironjacks_supply_mapped'] && getHubEveningsSpent(state) >= 2) {
    notes.push(
      'While your nights went elsewhere, the Ironjacks’ post-Sledge trail went cold across East Rail.',
    );
  }

  if (state.flags['hub_ldi_warning_sent'] && state.civilian.workProgress < 60) {
    notes.push(
      'At LDI, Jessica Penrose’s Monday review looms over your unfinished assignment.',
    );
  }

  if (notes.length === 0) return null;
  return `Interlude Trade-Offs — ${notes.join(' ')}`;
}
