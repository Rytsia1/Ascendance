import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import {
  getMemoriesForSubject,
  getSubjectSentimentScore,
  hasMemory,
  hasSubjectMemoryCategory,
  markMemoryCalledBack,
  recordHiddenMemory,
  selectUnseenRipples,
} from '../engine/memory';

describe('Hidden Choice Memory Engine (Strict Silence & Unseen Ripples)', () => {
  it('records memories completely silently without touching narrativeFeed', () => {
    const state = createInitialGameState();
    state.actNumber = 1;
    state.chapterNumber = 1;
    state.currentSceneId = 'ch1_bodega_dilemma';

    recordHiddenMemory(state, {
      id: 'ch1_toby_spared_clean',
      subject: 'toby',
      category: 'mercy',
      visibility: 'witnessed',
      sentiment: 'positive',
      rippleEcho: 'A boy off 11th Street still remembers who told him to run.',
    });

    expect(state.narrativeFeed).toEqual([]);
    expect(hasMemory(state, 'ch1_toby_spared_clean')).toBe(true);
    expect(getMemoriesForSubject(state, 'toby')).toHaveLength(1);
    expect(hasSubjectMemoryCategory(state, 'toby', 'mercy')).toBe(true);
    expect(getSubjectSentimentScore(state, 'toby')).toBe(1);
  });

  it('deduplicates re-recorded memory IDs and preserves calledBack state', () => {
    const state = createInitialGameState();
    recordHiddenMemory(state, {
      id: 'ch1_halloway_mind_fogged',
      subject: 'halloway',
      category: 'coverup',
      visibility: 'secret',
      sentiment: 'uneasy',
    });

    expect(markMemoryCalledBack(state, 'ch1_halloway_mind_fogged')).toBe(true);
    expect(markMemoryCalledBack(state, 'nonexistent_memory')).toBe(false);

    // Re-recording same ID updates metadata cleanly without duplicating or wiping calledBack
    recordHiddenMemory(state, {
      id: 'ch1_halloway_mind_fogged',
      subject: 'halloway',
      category: 'coverup',
      visibility: 'secret',
      sentiment: 'negative',
    });

    expect(state.memories).toHaveLength(1);
    expect(state.memories[0].calledBack).toBe(true);
    expect(getSubjectSentimentScore(state, 'halloway')).toBe(-1);
  });

  it('prioritizes high-impact Unseen Ripples across distinct subjects and caps output', () => {
    const state = createInitialGameState();
    state.actNumber = 1;
    state.chapterNumber = 1;

    recordHiddenMemory(state, {
      id: 'm1',
      subject: 'fairfield_streets',
      category: 'vow',
      visibility: 'secret',
      sentiment: 'neutral',
      rippleEcho: 'Low priority vow echo.',
    });
    recordHiddenMemory(state, {
      id: 'm2',
      subject: 'halloway',
      category: 'coverup',
      visibility: 'secret',
      sentiment: 'uneasy',
      rippleEcho: 'Halloway stares at a three-second gap in her report.',
    });
    recordHiddenMemory(state, {
      id: 'm3',
      subject: 'ironjacks',
      category: 'mental_intrusion',
      visibility: 'secret',
      sentiment: 'negative',
      rippleEcho: 'A courier cannot explain why he left the padlock open.',
    });
    recordHiddenMemory(state, {
      id: 'm4',
      subject: 'alvarez',
      category: 'extortion',
      visibility: 'witnessed',
      sentiment: 'negative',
      rippleEcho: 'Alvarez bolts a second lock on his delivery door.',
    });

    const ripples = selectUnseenRipples(state, 1, 1, 3);
    expect(ripples).toHaveLength(3);
    expect(ripples[0]).toContain('padlock');
    expect(ripples[1]).toContain('three-second gap');
    expect(ripples[2]).toContain('second lock');
  });
});
