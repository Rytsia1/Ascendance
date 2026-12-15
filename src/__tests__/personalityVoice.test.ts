import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import {
  canAccessOfficialContact,
  commitInitialMotivation,
  getPersonalityCompassProfile,
} from '../engine/alignment';
import { getPersonalityVoiceProfile } from '../engine/personalityVoice';
import { loadAllScenes } from '../data/scenes';
import { executeChoiceAsync, getVisibleChoices } from '../engine/storyEngine';
import { GameStateSchema } from '../engine/save/schema';
import type { GameState } from '../types/gameState';

function snapshotMechanics(state: GameState) {
  return {
    attributes: { ...state.attributes },
    skills: { ...state.skills },
    personality: { ...state.personality },
    relationships: { ...state.relationships },
    factions: { ...state.factions },
    money: state.money,
    resourcePoints: state.resourcePoints,
    trueScores: { ...state.alignment.trueScores },
    publicScores: { ...state.alignment.publicScores },
    uhaScores: { ...state.alignment.uhaScores },
  };
}

describe('Non-Moral Personality Axes, Automatic Narrative Voice & Decoupled Contact Access', () => {
  it('derives distinct temperament archetypes and unlocked dialogue approaches from the 7 independent personality axes', () => {
    const neutral = createInitialGameState();
    const neutralProfile = getPersonalityVoiceProfile(neutral.personality);
    expect(neutralProfile.primaryStyle).toBe('balanced');
    expect(neutralProfile.activeApproaches).toHaveLength(0);
    expect(neutralProfile.canIntimidate).toBe(false);
    expect(neutralProfile.canManipulate).toBe(false);
    expect(neutralProfile.canPersuade).toBe(false);
    expect(neutralProfile.canDeflect).toBe(false);

    const aggressive = createInitialGameState();
    aggressive.personality.aggressive = 64;
    aggressive.personality.moralAxis = 40;
    const aggProfile = getPersonalityCompassProfile(aggressive.personality);
    expect(aggProfile.primaryStyle).toBe('aggressive');
    expect(aggProfile.canIntimidate).toBe(true);
    expect(aggProfile.activeApproaches.some((a) => a.id === 'intimidation')).toBe(true);

    const calculating = createInitialGameState();
    calculating.personality.cautious = 64;
    calculating.personality.moralAxis = 40;
    calculating.personality.openness = 40;
    const calcProfile = getPersonalityVoiceProfile(calculating.personality);
    expect(calcProfile.primaryStyle).toBe('calculating');
    expect(calcProfile.archetypeTitle).toBe('Guarded Pragmatist');
    expect(calcProfile.canManipulate).toBe(true);
    expect(calcProfile.canDeflect).toBe(true);

    const idealist = createInitialGameState();
    idealist.personality.moralAxis = 64;
    idealist.personality.kind = 60;
    idealist.personality.openness = 62;
    const idealProfile = getPersonalityVoiceProfile(idealist.personality);
    expect(idealProfile.primaryStyle).toBe('idealist');
    expect(idealProfile.archetypeTitle).toBe('Open Idealist');
    expect(idealProfile.canPersuade).toBe(true);
  });

  it('automatically adapts protagonist speech and NPC voice reactions across Prologue, Chapter 1, and Hub Social', async () => {
    const registry = await loadAllScenes();

    const makeProfiledState = (
      overrides: Partial<GameState['personality']>,
    ): GameState => {
      const s = createInitialGameState();
      s.powerOrigin = 'air';
      s.civilian.alias = 'Tempest';
      s.personality = { ...s.personality, ...overrides };
      return s;
    };

    const aggressiveState = makeProfiledState({ aggressive: 66 });
    const calculatingState = makeProfiledState({ cautious: 66, moralAxis: 38 });
    const idealistState = makeProfiledState({ moralAxis: 66, kind: 64, openness: 62 });
    const guardedState = makeProfiledState({ openness: 34 });

    const voiceScenes = [
      'prologue_commute_text',
      'prologue_fire_escape',
      'prologue_coda',
      'ch1_start',
      'ch1_bodega_dilemma',
      'ch1_sledge_standoff',
      'ch1_gray_aftermath',
      'ch1_end_summary',
      'hub_social_halloway',
      'hub_social_sal',
      'hub_social_uha',
    ];

    for (const sceneId of voiceScenes) {
      const outputs = new Set([
        registry[sceneId].paragraphs(aggressiveState).join('\n'),
        registry[sceneId].paragraphs(calculatingState).join('\n'),
        registry[sceneId].paragraphs(idealistState).join('\n'),
        registry[sceneId].paragraphs(guardedState).join('\n'),
      ]);
      expect(outputs.size, `${sceneId} did not adapt narrative voice across all 4 styles`).toBe(4);
    }
  });

  it('unlocks personality-specific roleplay approaches only when thresholds are met and guarantees zero mechanical drift', async () => {
    const registry = await loadAllScenes();

    // Neutral personality should not unlock personality-gated choices
    const neutral = createInitialGameState();
    for (const sceneId of [
      'ch1_bodega_dilemma',
      'ch1_sledge_standoff',
      'ch1_gray_aftermath',
      'hub_social_halloway',
      'hub_social_sal',
      'hub_social_uha',
    ]) {
      const visibleIds = getVisibleChoices(registry[sceneId], neutral).map((v) => v.choice.id);
      expect(visibleIds.some((id) => id.includes('_voice_'))).toBe(false);
    }

    // High-trait character unlocks all 4 approach families and causes zero mechanical drift
    const expressive = createInitialGameState();
    expressive.powerOrigin = 'fire';
    expressive.personality = {
      arrogant: 55,
      aggressive: 64,
      charismatic: 60,
      kind: 60,
      cautious: 64,
      moralAxis: 62,
      openness: 38,
    };

    const checks: Array<{ sceneId: string; choiceId: string; nextSceneId: string }> = [
      { sceneId: 'ch1_bodega_dilemma', choiceId: 'bodega_voice_intimidate', nextSceneId: 'ch1_bodega_dilemma' },
      { sceneId: 'ch1_bodega_dilemma', choiceId: 'bodega_voice_manipulate', nextSceneId: 'ch1_bodega_dilemma' },
      { sceneId: 'ch1_bodega_dilemma', choiceId: 'bodega_voice_persuade', nextSceneId: 'ch1_bodega_dilemma' },
      { sceneId: 'ch1_sledge_standoff', choiceId: 'sledge_voice_intimidate', nextSceneId: 'ch1_sledge_standoff' },
      { sceneId: 'ch1_sledge_standoff', choiceId: 'sledge_voice_manipulate', nextSceneId: 'ch1_sledge_standoff' },
      { sceneId: 'ch1_sledge_standoff', choiceId: 'sledge_voice_deflect', nextSceneId: 'ch1_sledge_standoff' },
      { sceneId: 'ch1_gray_aftermath', choiceId: 'aftermath_voice_manipulate', nextSceneId: 'ch1_gray_aftermath' },
      { sceneId: 'ch1_gray_aftermath', choiceId: 'aftermath_voice_persuade', nextSceneId: 'ch1_gray_aftermath' },
      { sceneId: 'ch1_gray_aftermath', choiceId: 'aftermath_voice_deflect', nextSceneId: 'ch1_gray_aftermath' },
      { sceneId: 'ch1_gray_aftermath', choiceId: 'aftermath_voice_intimidate', nextSceneId: 'ch1_gray_aftermath' },
      { sceneId: 'hub_social_halloway', choiceId: 'halloway_voice_manipulate', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_halloway', choiceId: 'halloway_voice_intimidate', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_halloway', choiceId: 'halloway_voice_persuade', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_halloway', choiceId: 'halloway_voice_deflect', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_sal', choiceId: 'sal_voice_manipulate', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_sal', choiceId: 'sal_voice_intimidate', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_sal', choiceId: 'sal_voice_deflect', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_uha', choiceId: 'uha_voice_manipulate', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_uha', choiceId: 'uha_voice_persuade', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_uha', choiceId: 'uha_voice_deflect', nextSceneId: 'hub_main' },
      { sceneId: 'hub_social_uha', choiceId: 'uha_voice_intimidate', nextSceneId: 'hub_main' },
    ];

    for (const check of checks) {
      const probe = structuredClone(expressive);
      const before = snapshotMechanics(probe);
      const scene = registry[check.sceneId];
      const visible = getVisibleChoices(scene, probe);
      const match = visible.find((v) => v.choice.id === check.choiceId);
      expect(match, `${check.sceneId}/${check.choiceId} should be visible`).toBeDefined();

      const after = await executeChoiceAsync(probe, match!.choice, false);
      expect(after.currentSceneId).toBe(check.nextSceneId);
      expect(after.narrativeFeed.length).toBeGreaterThan(0);
      expect(snapshotMechanics(after)).toEqual(before);

      if (check.nextSceneId === check.sceneId) {
        const visibleAfter = getVisibleChoices(scene, after);
        expect(visibleAfter.some((v) => v.choice.id === check.choiceId)).toBe(false);
      }
    }
  });

  it('gates official Hub contacts by external UHA/PD perception instead of internal alignmentPath', async () => {
    const registry = await loadAllScenes();
    const doubleLife = createInitialGameState();
    commitInitialMotivation(doubleLife, 'seize_control', 'villain'); // internal trueAlignment === 'villain'
    doubleLife.alignment.uhaPerception = 'hero'; // UHA still perceives a Hero!

    expect(doubleLife.alignmentPath).toBe('villain');
    expect(canAccessOfficialContact(doubleLife.alignment)).toBe(true);

    const visibleForDoubleLife = getVisibleChoices(registry.hub_social, doubleLife).map(
      (v) => v.choice.id,
    );
    expect(visibleForDoubleLife).toContain('social_halloway');
    expect(visibleForDoubleLife).toContain('social_uha_liaison');

    // Once UHA dossier officially brands Villain, official contacts close cleanly
    doubleLife.alignment.uhaPerception = 'villain';
    expect(canAccessOfficialContact(doubleLife.alignment)).toBe(false);

    const visibleAfterExposed = getVisibleChoices(registry.hub_social, doubleLife).map(
      (v) => v.choice.id,
    );
    expect(visibleAfterExposed).not.toContain('social_halloway');
    expect(visibleAfterExposed).not.toContain('social_uha_liaison');
    expect(visibleAfterExposed).toContain('social_sal_broker');
  });

  it('hydrates openness to 50 automatically for legacy saves missing the new personality axis', () => {
    const legacy = structuredClone(createInitialGameState()) as unknown as Record<string, unknown>;
    const legacyPersonality = { ...(legacy.personality as Record<string, unknown>) };
    delete legacyPersonality.openness;
    legacy.personality = legacyPersonality;

    const parsed = GameStateSchema.safeParse(legacy);
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.personality.openness).toBe(50);
    }
  });
});
