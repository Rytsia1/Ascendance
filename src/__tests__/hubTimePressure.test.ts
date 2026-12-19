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

  it('supports 4-slot Hub 1, 5-slot post-Midtown Hub 2, Crush/Reuben hangouts, Manage Ops laundering, Sal laundering, Fight Club, and once-per-cycle Power Conditioning', async () => {
    const registry = await loadAllScenes();

    // 1. Hub 1 has 4 total evenings; Hub 2 (hubCycle=2) has 5 total evenings and suppresses stale Ch.1 alerts
    let hub2 = createInitialGameState();
    hub2.powerOrigin = 'inventor';
    hub2.hubCycle = 2;
    hub2.hubSlotsRemaining = 5;
    hub2.flags['hub_evenings_spent'] = 0;
    hub2.background = { age: 23, highSchoolCrush: 'alice' };
    hub2.syndicate.active = true;
    hub2.syndicate.mode = 'syndicate';
    hub2.syndicate.operationType = 'South Docks Salvage Ring';
    hub2.syndicate.memberCount = 6;
    hub2.syndicate.memberType = 'enforcers';
    hub2.syndicate.readinessBonus = 10;
    hub2.flags['ch3_cash_hot'] = true;
    hub2.money = 800;

    const snapHub2 = getHubTimeSnapshot(hub2);
    expect(snapHub2.totalEvenings).toBe(5);
    expect(snapHub2.isHub2).toBe(true);
    expect(snapHub2.evelynMissed).toBe(false);
    expect(snapHub2.eastRailEscalated).toBe(false);

    const hub2Prose = registry.hub_main.paragraphs(hub2).join('\n');
    expect(hub2Prose).toContain('Great Lakes Trust');
    expect(hub2Prose).not.toContain('Sledge’s runners');

    // 2. Hangout with Alice (Crush) & Reuben
    hub2 = await transitionToSceneAsync(hub2, 'hub_hangout', false);
    const aliceOpt = getVisibleChoices(registry.hub_hangout, hub2).find(
      (v) => v.choice.id === 'hangout_crush_alice',
    )!;
    expect(aliceOpt).toBeDefined();
    hub2 = await executeChoiceAsync(hub2, aliceOpt.choice, false);
    expect(hub2.flags['hub_hangout_alice']).toBe(true);
    expect(hub2.hubSlotsRemaining).toBe(4);

    // 3. Power Conditioning (+4 Intelligence for Inventor), allowed once per hubCycle
    const intBefore = hub2.attributes.intelligence;
    hub2 = await transitionToSceneAsync(hub2, 'hub_train', false);
    const condOpt = getVisibleChoices(registry.hub_train, hub2).find(
      (v) => v.choice.id === 'train_power_conditioning',
    )!;
    expect(condOpt).toBeDefined();
    hub2 = await executeChoiceAsync(hub2, condOpt.choice, false);
    expect(hub2.attributes.intelligence).toBe(intBefore + 4);
    expect(hub2.hubSlotsRemaining).toBe(3);

    // Second conditioning attempt in same cycle is hidden
    const condAgain = getVisibleChoices(registry.hub_train, hub2).find(
      (v) => v.choice.id === 'train_power_conditioning',
    );
    expect(condAgain).toBeUndefined();

    // 4. Manage Ops: upgrade crew (-$500, +15 readiness) & launder hot bank cash (+$2,800)
    hub2 = await transitionToSceneAsync(hub2, 'hub_manage_ops', false);
    const upgradeOpt = getVisibleChoices(registry.hub_manage_ops, hub2).find(
      (v) => v.choice.id === 'manage_ops_upgrade',
    )!;
    hub2 = await executeChoiceAsync(hub2, upgradeOpt.choice, false);
    expect(hub2.syndicate.readinessBonus).toBe(25);
    expect(hub2.money).toBe(300);

    hub2 = await transitionToSceneAsync(hub2, 'hub_manage_ops', false);
    const launderOpt = getVisibleChoices(registry.hub_manage_ops, hub2).find(
      (v) => v.choice.id === 'manage_ops_launder_hot_cash',
    )!;
    hub2 = await executeChoiceAsync(hub2, launderOpt.choice, false);
    expect(hub2.money).toBe(300 + 2800);
    expect(hub2.flags['ch3_cash_laundered']).toBe(true);
    expect(hub2.flags['ch3_cash_hot']).toBe(false);

    // 5. Fight Club entry launches pit_champion combat
    hub2 = await transitionToSceneAsync(hub2, 'hub_fight_club', false);
    const ringOpt = getVisibleChoices(registry.hub_fight_club, hub2).find(
      (v) => v.choice.id === 'fight_club_enter_ring',
    )!;
    hub2 = await executeChoiceAsync(hub2, ringOpt.choice, false);
    expect(hub2.currentSceneId).toBe('hub_fight_club_combat');
    expect(hub2.activeCombat?.enemyId).toBe('pit_champion');

    // 6. Sal Morretti hot bank cash laundering (+$2,300) when player has no syndicate
    let salState = createInitialGameState();
    salState.hubCycle = 2;
    salState.hubSlotsRemaining = 2;
    salState.flags['ch3_cash_hot'] = true;
    salState.money = 100;
    salState = await transitionToSceneAsync(salState, 'hub_social_sal', false);
    const salWashOpt = getVisibleChoices(registry.hub_social_sal, salState).find(
      (v) => v.choice.id === 'sal_launder_bank_cash',
    )!;
    expect(salWashOpt).toBeDefined();
    salState = await executeChoiceAsync(salState, salWashOpt.choice, false);
    expect(salState.money).toBe(100 + 2300);
    expect(salState.flags['ch3_cash_laundered']).toBe(true);
  });
});
