import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import {
  commitInitialMotivation,
  evaluateChapterCheckpoint,
  getIdentityTensionProfile,
  getInertiaDriftStatus,
  INITIAL_MOTIVATION_SEED,
  recordAlignmentAction,
} from '../engine/alignment';
import type { CoreAlignment, StartingMotivationId } from '../types/gameState';

const MOTIVATION_BY_PATH: Record<CoreAlignment, StartingMotivationId> = {
  hero: 'protect_fairfield',
  vigilante: 'own_justice',
  villain: 'seize_control',
};

describe('3-Layer Dynamic Alignment & Inertia Engine', () => {
  it('commits starting path via Initial Motivation with weighty +15 anchor', () => {
    const state = createInitialGameState();
    commitInitialMotivation(state, 'protect_fairfield', 'hero');

    expect(state.alignment.startingMotivation).toBe('protect_fairfield');
    expect(state.alignment.startingPath).toBe('hero');
    expect(state.alignment.trueAlignment).toBe('hero');
    expect(state.alignmentPath).toBe('hero');
    expect(state.alignment.trueScores.hero).toBe(INITIAL_MOTIVATION_SEED);
    expect(state.alignment.publicPerception).toBe('unknown');
    expect(state.alignment.uhaPerception).toBe('unknown');
  });

  it('enforces inertia: never flips mid-chapter and refuses to flip without BOTH >=10 lead AND >=3 scenes', () => {
    const state = createInitialGameState();
    commitInitialMotivation(state, 'protect_fairfield', 'hero'); // hero = 15

    // Case 1: Huge score spike (+40 villain) across ONLY 2 scenes -> must HOLD at checkpoint
    recordAlignmentAction(state, {
      axis: 'villain',
      amount: 20,
      visibility: 'secret',
      sceneId: 'scene_a',
    });
    recordAlignmentAction(state, {
      axis: 'villain',
      amount: 20,
      visibility: 'secret',
      sceneId: 'scene_b',
    });
    // Mid-chapter must still be hero
    expect(state.alignment.trueAlignment).toBe('hero');

    const report1 = evaluateChapterCheckpoint(state, {
      id: 'act1_ch1',
      actNumber: 1,
      chapterNumber: 1,
      title: 'Chapter 1',
    });
    expect(report1.shifted).toBe(false);
    expect(state.alignment.trueAlignment).toBe('hero');
    expect(report1.leadingDriftPath).toBe('villain');
    expect(report1.leadingDriftScenes).toBe(2);

    // Case 2: 3 distinct scenes with small score (lead < 10) -> must HOLD at checkpoint
    const state2 = createInitialGameState();
    commitInitialMotivation(state2, 'protect_fairfield', 'hero'); // hero = 15
    recordAlignmentAction(state2, { axis: 'vigilante', amount: 8, visibility: 'secret', sceneId: 's1' });
    recordAlignmentAction(state2, { axis: 'vigilante', amount: 8, visibility: 'secret', sceneId: 's2' });
    recordAlignmentAction(state2, { axis: 'vigilante', amount: 8, visibility: 'secret', sceneId: 's3' });
    // vigilante = 24, hero = 15 -> lead = +9 (< 10) despite 3 scenes!
    expect(getInertiaDriftStatus(state2.alignment).readyToShift).toBe(false);

    const report2 = evaluateChapterCheckpoint(state2, {
      id: 'act1_ch1',
      actNumber: 1,
      chapterNumber: 1,
      title: 'Chapter 1',
    });
    expect(report2.shifted).toBe(false);
    expect(state2.alignment.trueAlignment).toBe('hero');
  });

  it('supports all 6 dynamic transitions (Hero <-> Vigilante <-> Villain) at Chapter Checkpoints', () => {
    const transitions: Array<[CoreAlignment, CoreAlignment]> = [
      ['hero', 'villain'],
      ['hero', 'vigilante'],
      ['villain', 'vigilante'],
      ['villain', 'hero'],
      ['vigilante', 'hero'],
      ['vigilante', 'villain'],
    ];

    for (const [from, to] of transitions) {
      const state = createInitialGameState();
      commitInitialMotivation(state, MOTIVATION_BY_PATH[from], from);

      // Accumulate +27 across 3 distinct scenes (lead = 27 - 15 = +12 >= 10, scenes = 3)
      recordAlignmentAction(state, { axis: to, amount: 9, visibility: 'secret', sceneId: 's1' });
      recordAlignmentAction(state, { axis: to, amount: 9, visibility: 'secret', sceneId: 's2' });
      recordAlignmentAction(state, { axis: to, amount: 9, visibility: 'secret', sceneId: 's3' });

      // Still locked to starting path before checkpoint
      expect(state.alignment.trueAlignment).toBe(from);

      const report = evaluateChapterCheckpoint(state, {
        id: 'act1_ch1',
        actNumber: 1,
        chapterNumber: 1,
        title: 'Chapter 1',
      });

      expect(report.shifted).toBe(true);
      expect(report.previousTrue).toBe(from);
      expect(report.newTrue).toBe(to);
      expect(state.alignment.trueAlignment).toBe(to);
      expect(state.alignmentPath).toBe(to);
      expect(state.alignment.history).toHaveLength(1);
      expect(state.alignment.driftScenes[to]).toEqual([]); // reset after shift
    }
  });

  it('separates True Alignment, Fairfield Public Perception, and UHA/PD Dossier cleanly', () => {
    const state = createInitialGameState();
    commitInitialMotivation(state, 'seize_control', 'villain'); // True = Villain (15)

    // Publicly perform heroic rescues witnessed by citizens -> Public = Hero
    recordAlignmentAction(state, {
      axis: 'hero',
      amount: 10,
      visibility: 'witnessed_public',
      sceneId: 'street_rescue_1',
    });

    // Secretly do villainous deals -> True villain grows, Public & UHA untouched
    recordAlignmentAction(state, {
      axis: 'villain',
      amount: 12,
      visibility: 'secret',
      sceneId: 'secret_syndicate',
    });

    // Leave forensic villain trail seen ONLY by Detective Halloway / UHA -> UHA = Villain
    recordAlignmentAction(state, {
      axis: 'villain',
      amount: 10,
      visibility: 'witnessed_uha',
      sceneId: 'forensic_aftermath',
    });

    const report = evaluateChapterCheckpoint(state, {
      id: 'act1_ch1',
      actNumber: 1,
      chapterNumber: 1,
      title: 'Chapter 1',
    });

    expect(report.newTrue).toBe('villain');
    expect(report.publicPerception).toBe('hero');
    expect(report.uhaPerception).toBe('villain');

    const tension = getIdentityTensionProfile(state.alignment);
    expect(tension.id).toBe('public_darling_uha_suspect');
    expect(tension.severity).toBe('fractured');
  });

  it('detects Wolf in Sheep’s Clothing when True is Villain but BOTH Public and UHA think Hero', () => {
    const state = createInitialGameState();
    commitInitialMotivation(state, 'seize_control', 'villain'); // True = Villain (15)

    // Broadcast a single public heroic stunt (10 pts) so both Public & UHA classify as Hero,
    // while secret crimes keep True firmly Villain!
    recordAlignmentAction(state, {
      axis: 'hero',
      amount: 10,
      visibility: 'public',
      sceneId: 'public_stunt',
    });
    recordAlignmentAction(state, {
      axis: 'villain',
      amount: 15,
      visibility: 'secret',
      sceneId: 'hidden_heist',
    });

    evaluateChapterCheckpoint(state, {
      id: 'act1_ch1',
      actNumber: 1,
      chapterNumber: 1,
      title: 'Chapter 1',
    });

    expect(state.alignment.trueAlignment).toBe('villain');
    expect(state.alignment.publicPerception).toBe('hero');
    expect(state.alignment.uhaPerception).toBe('hero');
    expect(getIdentityTensionProfile(state.alignment).id).toBe('wolf_in_sheeps_clothing');
  });

  it('supports undecided_path opening motivation without artificial +15 lock-in', () => {
    const state = createInitialGameState();
    commitInitialMotivation(state, 'undecided_path', null);

    expect(state.alignment.startingMotivation).toBe('undecided_path');
    expect(state.alignment.startingPath).toBeNull();
    expect(state.alignment.trueAlignment).toBe('undecided');
    expect(state.alignment.trueScores).toEqual({ hero: 0, vigilante: 0, villain: 0 });
  });
});
