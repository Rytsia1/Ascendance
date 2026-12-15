import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import {
  getDominantMethod,
  getIndirectRumorMemories,
  getMemoriesByMethod,
  recordHiddenMemory,
} from '../engine/memory';
import { getNpcRumorBeat, type RumorNpcKey } from '../data/scenes/rumorNetwork';
import { loadAllScenes } from '../data/scenes';
import { executeChoiceAsync, getVisibleChoices } from '../engine/storyEngine';
import { GameStateSchema } from '../engine/save/schema';
import type { GameState } from '../types/gameState';

function snapshotMechanics(state: GameState) {
  return {
    money: state.money,
    resourcePoints: state.resourcePoints,
    attributes: { ...state.attributes },
    skills: { ...state.skills },
    personality: { ...state.personality },
    relationships: { ...state.relationships },
    factions: { ...state.factions },
    trueScores: { ...state.alignment.trueScores },
    publicScores: { ...state.alignment.publicScores },
    uhaScores: { ...state.alignment.uhaScores },
  };
}

describe('Method-Aware Memory Engine & Indirect NPC Rumor Network', () => {
  it('stores structured resolution methods and computes dominant method without touching narrativeFeed', () => {
    const state = createInitialGameState();

    recordHiddenMemory(state, {
      id: 'test_bribe_1',
      subject: 'ironjacks',
      category: 'deception',
      visibility: 'rumored',
      sentiment: 'uneasy',
      method: 'bribery',
      rumorChannels: ['underworld'],
      summary: 'paid off lockup watchmen',
    });
    recordHiddenMemory(state, {
      id: 'test_bribe_2',
      subject: 'ironjacks',
      category: 'deception',
      visibility: 'rumored',
      sentiment: 'uneasy',
      method: 'bribery',
      rumorChannels: ['underworld', 'street'],
      summary: 'bought clerk manifest',
    });
    recordHiddenMemory(state, {
      id: 'test_violence_1',
      subject: 'ironjacks',
      category: 'cruelty',
      visibility: 'witnessed',
      sentiment: 'negative',
      method: 'violence',
      rumorChannels: ['precinct', 'news'],
      summary: 'smashed warehouse door',
    });

    expect(state.narrativeFeed).toEqual([]);
    expect(getMemoriesByMethod(state, 'bribery')).toHaveLength(2);
    expect(getMemoriesByMethod(state, 'violence')).toHaveLength(1);
    expect(getDominantMethod(state)).toBe('bribery');
  });

  it('enforces strict silence for secret methods (stealth heist, telepathy, mind control, dream-walk)', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.hubSlotsRemaining = 6;
    state.powers.hasTeleport = true;
    state.powers.hasTelepathy = true;
    state.powers.hasMindControl = true;
    state.powers.hasDreamManipulation = true;

    // Execute every secret Hub op
    const heistGhost = registry.hub_heist.choices!.find((c) => c.id === 'heist_stealth_or_power')!;
    state = await executeChoiceAsync(state, heistGhost, false);

    const invTelepathy = registry.hub_investigate.choices!.find(
      (c) => c.id === 'inv_telepathy_stakeout',
    )!;
    state = await executeChoiceAsync(state, invTelepathy, false);

    const invMind = registry.hub_investigate.choices!.find(
      (c) => c.id === 'inv_mind_control_interrogate',
    )!;
    state = await executeChoiceAsync(state, invMind, false);

    const dreamSuggest = registry.hub_dream_walk.choices!.find(
      (c) => c.id === 'dream_plant_suggestion',
    )!;
    state = await executeChoiceAsync(state, dreamSuggest, false);

    // Methods ARE recorded internally in memory.ts
    expect(getMemoriesByMethod(state, 'stealth').some((m) => m.id === 'hub_heist_ghosted')).toBe(
      true,
    );
    expect(getMemoriesByMethod(state, 'psychic').length).toBeGreaterThanOrEqual(3);

    // STRICT SILENCE: Zero indirect rumors leak to ANY NPC across any channel
    expect(
      getIndirectRumorMemories(state, ['street', 'news', 'underworld', 'precinct']),
    ).toEqual([]);

    const allNpcs: RumorNpcKey[] = ['sloane', 'sal', 'halloway', 'uha', 'brian', 'rosemary'];
    for (const npc of allNpcs) {
      expect(getNpcRumorBeat(state, npc), `Secret actions leaked to ${npc}`).toBeNull();
    }

    // Armory must not show armory_rumor_reply for secret ops
    expect(
      getVisibleChoices(registry.hub_armory, state).some((v) => v.choice.id === 'armory_rumor_reply'),
    ).toBe(false);
  });

  it('routes streetOps violence to Sloane, Sal, Halloway & Evelyn Park and allows per-NPC roleplay replies with zero drift', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.hubSlotsRemaining = 3;

    // Smash the Ironjacks lockup violently
    const smash = registry.hub_heist.choices!.find((c) => c.id === 'heist_smash')!;
    state = await executeChoiceAsync(state, smash, false);
    expect(getMemoriesByMethod(state, 'violence').some((m) => m.id === 'hub_heist_smashed')).toBe(
      true,
    );

    // Sloane Mercer (commerce.ts) hears via underworld/street and comments in hub_armory!
    const armoryText = registry.hub_armory.paragraphs(state).join('\n');
    expect(armoryText).toContain('steel lockup door');
    const armoryReply = getVisibleChoices(registry.hub_armory, state).find(
      (v) => v.choice.id === 'armory_rumor_reply',
    );
    expect(armoryReply).toBeDefined();

    const beforeSloaneReply = snapshotMechanics(state);
    state = await executeChoiceAsync(state, armoryReply!.choice, false);
    expect(state.currentSceneId).toBe('hub_armory');
    expect(snapshotMechanics(state)).toEqual(beforeSloaneReply);
    // Resolved for Sloane -> hides for Sloane, but STILL active for Halloway & Sal!
    expect(getNpcRumorBeat(state, 'sloane')).toBeNull();
    expect(getNpcRumorBeat(state, 'halloway')?.memoryId).toBe('hub_heist_smashed');
    expect(getNpcRumorBeat(state, 'sal')?.memoryId).toBe('hub_heist_smashed');
    expect(getNpcRumorBeat(state, 'uha')?.memoryId).toBe('hub_heist_smashed');

    // Halloway comments via Precinct 4 wire and accepts pure-roleplay rumor reply
    const hallowayText = registry.hub_social_halloway.paragraphs(state).join('\n');
    expect(hallowayText).toContain('roll-up door');
    const hallowayReply = getVisibleChoices(registry.hub_social_halloway, state).find(
      (v) => v.choice.id === 'halloway_rumor_reply',
    )!;
    const beforeHallowayReply = snapshotMechanics(state);
    state = await executeChoiceAsync(state, hallowayReply.choice, false);
    expect(state.currentSceneId).toBe('hub_main');
    expect(snapshotMechanics(state)).toEqual(beforeHallowayReply);
    expect(getNpcRumorBeat(state, 'halloway')).toBeNull();
  });

  it('keeps bribery rumors inside underworld/street networks (Sal & Sloane) without leaking to Precinct 4 or UHA', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.hubSlotsRemaining = 3;
    state.money = 1000;

    // Bribe Ironjacks lockup watchmen
    const bribeHeist = registry.hub_heist.choices!.find((c) => c.id === 'heist_bribe_watchmen')!;
    state = await executeChoiceAsync(state, bribeHeist, false);
    expect(getMemoriesByMethod(state, 'bribery').some((m) => m.id === 'hub_heist_bribed')).toBe(
      true,
    );

    // Sal & Sloane hear via South Docks underworld gossip
    expect(getNpcRumorBeat(state, 'sal')?.memoryId).toBe('hub_heist_bribed');
    expect(getNpcRumorBeat(state, 'sloane')?.memoryId).toBe('hub_heist_bribed');
    // Halloway (precinct/news) & Evelyn Park (news/precinct) do NOT hear underworld-only bribery!
    expect(getNpcRumorBeat(state, 'halloway')).toBeNull();
    expect(getNpcRumorBeat(state, 'uha')).toBeNull();

    // Armory bribery in commerce.ts is heard by Sal, never gossiped by Sloane about herself
    let bribeState = createInitialGameState();
    bribeState.money = 500;
    const armoryBribe = registry.hub_armory.choices!.find((c) => c.id === 'armory_bribe')!;
    bribeState = await executeChoiceAsync(bribeState, armoryBribe, false);
    expect(getNpcRumorBeat(bribeState, 'sal')?.memoryId).toBe('hub_armory_bribed_permit');
    expect(getNpcRumorBeat(bribeState, 'sloane')).toBeNull();
  });

  it('routes persuasion in investigation.ts to Halloway, Sloane, Brian & Rosemary and preserves legacy save compatibility', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.hubSlotsRemaining = 3;

    const persuade = registry.hub_investigate.choices!.find(
      (c) => c.id === 'inv_persuade_witness',
    )!;
    state = await executeChoiceAsync(state, persuade, false);
    expect(
      getMemoriesByMethod(state, 'persuasion').some((m) => m.id === 'hub_inv_persuaded_clerk'),
    ).toBe(true);

    expect(getNpcRumorBeat(state, 'halloway')?.memoryId).toBe('hub_inv_persuaded_clerk');
    expect(getNpcRumorBeat(state, 'sloane')?.memoryId).toBe('hub_inv_persuaded_clerk');
    expect(getNpcRumorBeat(state, 'brian')?.memoryId).toBe('hub_inv_persuaded_clerk');
    expect(getNpcRumorBeat(state, 'rosemary')?.memoryId).toBe('hub_inv_persuaded_clerk');

    // Visiting Brian in hub_family weaves the persuasion rumor directly into his narrativeFeed
    const visitBrian = registry.hub_family.choices!.find((c) => c.id === 'family_visit_brian')!;
    state = await executeChoiceAsync(state, visitBrian, false);
    expect(state.narrativeFeed.some((line) => line.includes('9th Street'))).toBe(true);
    expect(getNpcRumorBeat(state, 'brian')).toBeNull();

    // Legacy save with ChoiceMemoryRecord lacking method/rumorChannels/summary still parses cleanly
    const legacy = createInitialGameState();
    legacy.memories.push({
      id: 'legacy_mem',
      actNumber: 1,
      chapterNumber: 1,
      sceneId: 'ch1_bodega_dilemma',
      subject: 'toby',
      category: 'mercy',
      visibility: 'witnessed',
      sentiment: 'positive',
      calledBack: false,
    });
    expect(GameStateSchema.safeParse(legacy).success).toBe(true);
  });
});
