import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import { buildInterludeFalloutSummary, getHubTimeSnapshot } from '../engine/hubTime';
import { loadAllScenes } from '../data/scenes';
import { executeChoiceAsync, getVisibleChoices, transitionToSceneAsync } from '../engine/storyEngine';

describe('Hub Strict 3-Evening Time Pressure & Cross-Category Opportunity Costs', () => {
  it('causes missed Evelyn Park departure, missed family dinner, LDI warning, and East Rail escalation when player trains for two evenings', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.hubSlotsRemaining = 3;
    state.flags['hub_evenings_spent'] = 0;

    // Evening 1: Fresh start
    const snap1 = getHubTimeSnapshot(state);
    expect(snap1.eveningNumber).toBe(1);
    expect(snap1.leadState).toBe('hot');
    expect(snap1.evelynMissed).toBe(false);
    expect(snap1.familyDinnerMissed).toBe(false);

    // Evening 1 -> Train at library
    const studyChoice = registry.hub_train.choices!.find((c) => c.id === 'train_tech_medical')!;
    state = await executeChoiceAsync(state, studyChoice, false);

    // Evening 2: Trail is now cooling, Evelyn is on her last night, family dinner is urgent
    const snap2 = getHubTimeSnapshot(state);
    expect(snap2.eveningNumber).toBe(2);
    expect(snap2.leadState).toBe('cooling');
    expect(snap2.evelynLastNight).toBe(true);
    expect(snap2.familyDinnerUrgent).toBe(true);
    expect(snap2.evelynMissed).toBe(false);
    expect(snap2.familyDinnerMissed).toBe(false);

    // Evening 2 -> Train again instead of seeing family or Evelyn Park
    state = await executeChoiceAsync(state, studyChoice, false);

    // Final Evening (Evening 3): Missed Evelyn, Missed Family Dinner, LDI Warning, East Rail Escalation!
    const snap3 = getHubTimeSnapshot(state);
    expect(snap3.eveningNumber).toBe(3);
    expect(snap3.evelynMissed).toBe(true);
    expect(snap3.familyDinnerMissed).toBe(true);
    expect(snap3.ldiDeadlineUrgent).toBe(true);
    expect(snap3.eastRailEscalated).toBe(true);
    expect(state.memories.some((m) => m.id === 'hub_missed_evelyn_departure')).toBe(true);
    expect(state.memories.some((m) => m.id === 'hub_missed_family_dinner')).toBe(true);

    // Agent Evelyn Park is visibly closed/unselectable in hub_social
    const uhaChoiceView = getVisibleChoices(registry.hub_social, state).find(
      (v) => v.choice.id === 'social_uha_liaison',
    );
    expect(uhaChoiceView).toBeDefined();
    expect(uhaChoiceView!.selectable).toBe(false);
    expect(uhaChoiceView!.disabledReason).toContain('Chicago');

    // hub_family reflects the missed dinner, and visiting on Final Evening triggers making amends
    const familyProse = registry.hub_family.paragraphs(state).join('\n');
    expect(familyProse).toContain('missed Saturday’s family dinner');

    const visitAmanda = registry.hub_family.choices!.find((c) => c.id === 'family_visit_amanda')!;
    state = await executeChoiceAsync(state, visitAmanda, false);
    expect(state.flags['made_amends_family_dinner']).toBe(true);
    expect(state.narrativeFeed.some((msg) => msg.includes('foil-wrapped plate'))).toBe(true);
  });

  it('cools the Ironjacks investigation lead on Evening 2 (-$100 payout) compared to a Hot Evening 1 lead', async () => {
    const registry = await loadAllScenes();

    // Hot Lead (Evening 1): $250
    let hotState = createInitialGameState();
    hotState.hubSlotsRemaining = 3;
    hotState.flags['hub_evenings_spent'] = 0;
    const hotMoneyBefore = hotState.money;
    const legwork = registry.hub_investigate.choices!.find((c) => c.id === 'inv_street_legwork')!;
    hotState = await executeChoiceAsync(hotState, legwork, false);
    expect(hotState.money).toBe(hotMoneyBefore + 250);

    // Cooling Lead (Evening 2 after training): $150 (-$100 penalty)
    let coolState = createInitialGameState();
    coolState.hubSlotsRemaining = 3;
    coolState.flags['hub_evenings_spent'] = 0;
    const studyChoice = registry.hub_train.choices!.find((c) => c.id === 'train_tech_medical')!;
    coolState = await executeChoiceAsync(coolState, studyChoice, false);
    expect(getHubTimeSnapshot(coolState).leadState).toBe('cooling');
    expect(registry.hub_investigate.paragraphs(coolState).join('\n')).toContain('Trail Cooling');

    const coolMoneyBefore = coolState.money;
    coolState = await executeChoiceAsync(coolState, legwork, false);
    expect(coolState.money).toBe(coolMoneyBefore + 150);
  });

  it('burns the investigation trail after a loud streetOps raid (locking clerk bribery) while quiet ops do not burn it', async () => {
    const registry = await loadAllScenes();

    // Loud street op (heist_smash) burns the trail immediately
    let loudState = createInitialGameState();
    loudState.hubSlotsRemaining = 3;
    loudState.money = 500;
    const smash = registry.hub_heist.choices!.find((c) => c.id === 'heist_smash')!;
    loudState = await executeChoiceAsync(loudState, smash, false);

    expect(getHubTimeSnapshot(loudState).leadState).toBe('burned');
    expect(registry.hub_investigate.paragraphs(loudState).join('\n')).toContain('Trail Burned');

    const bribeView = getVisibleChoices(registry.hub_investigate, loudState).find(
      (v) => v.choice.id === 'inv_bribe_informant',
    )!;
    expect(bribeView.selectable).toBe(false);
    expect(bribeView.disabledReason).toContain('Lead Burned');

    // Persuasion still works on burned trail, with -$150 thinned cache penalty ($300 -> $150)
    const moneyBeforePersuade = loudState.money;
    const persuade = registry.hub_investigate.choices!.find(
      (c) => c.id === 'inv_persuade_witness',
    )!;
    loudState = await executeChoiceAsync(loudState, persuade, false);
    expect(loudState.money).toBe(moneyBeforePersuade + 150);

    // Quiet street op (heist_bribe_watchmen) cools the trail cleanly WITHOUT burning clerk bribery
    let quietState = createInitialGameState();
    quietState.hubSlotsRemaining = 3;
    quietState.money = 500;
    const bribeHeist = registry.hub_heist.choices!.find((c) => c.id === 'heist_bribe_watchmen')!;
    quietState = await executeChoiceAsync(quietState, bribeHeist, false);

    expect(getHubTimeSnapshot(quietState).leadState).toBe('cooling');
    const quietBribeView = getVisibleChoices(registry.hub_investigate, quietState).find(
      (v) => v.choice.id === 'inv_bribe_informant',
    )!;
    expect(quietBribeView.selectable).toBe(true);
  });

  it('preserves missed Interlude events permanently into ch1_end_summary and Post-Chapter Free-Play Hub', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.hubSlotsRemaining = 3;
    state.flags['hub_evenings_spent'] = 0;

    // Spend 2 nights training -> misses Evelyn Park and family dinner
    const studyChoice = registry.hub_train.choices!.find((c) => c.id === 'train_tech_medical')!;
    state = await executeChoiceAsync(state, studyChoice, false);
    state = await executeChoiceAsync(state, studyChoice, false);

    // Reach Chapter 1 summary -> Interlude Trade-Offs paragraph summarizes missed windows
    state = await transitionToSceneAsync(state, 'ch1_end_summary', false);
    const fallout = buildInterludeFalloutSummary(state);
    expect(fallout).toContain('Evelyn Park returned to Chicago');
    expect(fallout).toContain('family dinner');
    expect(
      registry.ch1_end_summary.paragraphs(state).some((p) => p.startsWith('Interlude Trade-Offs —')),
    ).toBe(true);

    // Enter Free-Play Hub -> missed Evelyn window remains permanently closed!
    const freeplayChoice = registry.ch1_end_summary.choices!.find(
      (c) => c.id === 'ch1_freeplay_hub',
    )!;
    state = await executeChoiceAsync(state, freeplayChoice, false);
    expect(state.flags['hub_freeplay_active']).toBe(true);
    expect(getHubTimeSnapshot(state).isFreePlay).toBe(true);
    expect(getHubTimeSnapshot(state).evelynMissed).toBe(true);

    const uhaAfterFreeplay = getVisibleChoices(registry.hub_social, state).find(
      (v) => v.choice.id === 'social_uha_liaison',
    )!;
    expect(uhaAfterFreeplay.selectable).toBe(false);
  });
});
