import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import { areAchievementsActive, evaluateAchievements } from '../engine/achievements';
import { extractCompactChoiceTag } from '../engine/compactHints';
import { DEFAULT_SETTINGS } from '../engine/save';
import { transitionToSceneAsync } from '../engine/storyEngine';
import type { ChoiceOption } from '../types/scene';

describe('Chapter 1+ Achievement Gate & Default-ON Compact Inline Hints', () => {
  it('keeps achievements dormant during Setup and Prologue (chapterNumber < 1) and activates them in Chapter 1', async () => {
    let state = createInitialGameState();
    state.chapterNumber = 0;
    state.flags['finished_power_forge'] = true;
    state.flags['completed_costume_builder'] = true;
    state.attributes.strength = 95;

    // During Setup & Prologue, achievements do NOT evaluate or unlock
    expect(areAchievementsActive(state)).toBe(false);
    const prologueAchs = evaluateAchievements(state);
    expect(prologueAchs).toEqual([]);
    expect(state.unlockedAchievements).toEqual([]);

    // Transitioning to Chapter 1 (ch1_start) activates achievements cleanly
    state = await transitionToSceneAsync(state, 'ch1_start', false);
    expect(state.chapterNumber).toBe(1);
    expect(areAchievementsActive(state)).toBe(true);
    expect(state.unlockedAchievements).toContain('awakened');
    expect(state.unlockedAchievements).toContain('tailored_silhouette');
    expect(state.unlockedAchievements).toContain('mastery_str_70');
    expect(state.unlockedAchievements).toContain('mastery_str_90');
  });

  it('defaults showHints to true and extracts compact Stat/Skill/Power tags while hiding Personality/Alignment hints', () => {
    expect(DEFAULT_SETTINGS.showHints).toBe(true);

    const state = createInitialGameState();

    const strChoice: ChoiceOption = {
      id: 'c_str',
      label: 'Pry open the steel bulkhead.',
      hint: { kind: 'stat', label: 'STR +6 · Toughness check' },
    };
    expect(extractCompactChoiceTag(strChoice, state, 'Pry open the steel bulkhead.')).toBe('(STR)');

    const engChoice: ChoiceOption = {
      id: 'c_eng',
      label: 'Bypass the relay panel.',
      hint: { kind: 'skill', label: 'Engineering +10 · Fast unlock' },
    };
    expect(extractCompactChoiceTag(engChoice, state, 'Bypass the relay panel.')).toBe(
      '(Engineering)',
    );

    const comboChoice: ChoiceOption = {
      id: 'c_combo',
      label: 'Hold the steel door steady.',
      hint: { kind: 'stat', label: 'STR +4, Fighting +6, Aggressive +4' },
    };
    expect(extractCompactChoiceTag(comboChoice, state, 'Hold the steel door steady.')).toBe(
      '(STR, Fighting)',
    );

    const powerChoice: ChoiceOption = {
      id: 'c_power',
      label: 'Use Telepathy to scan the lobby.',
      hint: { kind: 'power', label: 'Covert Psychic Use · Secret Vigilante +4' },
    };
    expect(extractCompactChoiceTag(powerChoice, state, 'Use Telepathy to scan the lobby.')).toBe(
      '(Telepathy)',
    );

    // Personality-only hints return null
    const personalityOnly: ChoiceOption = {
      id: 'c_pers',
      label: 'Keep your expression unreadable.',
      hint: { kind: 'stat', label: 'Cautious +6 · Guarded +4' },
    };
    expect(extractCompactChoiceTag(personalityOnly, state, 'Keep your expression unreadable.')).toBeNull();

    // Path / Alignment / Cost / Relationship hints return null
    const pathChoice: ChoiceOption = {
      id: 'c_path',
      label: 'Head out to Cutler Yards.',
      hint: { kind: 'path', label: 'First Field Test · Optional Combat or Power Showcase' },
    };
    expect(extractCompactChoiceTag(pathChoice, state, 'Head out to Cutler Yards.')).toBeNull();

    const relChoice: ChoiceOption = {
      id: 'c_rel',
      label: 'Grab dinner with Reuben.',
      hint: { kind: 'relationship', label: 'Kind +6 · Open +4' },
    };
    expect(extractCompactChoiceTag(relChoice, state, 'Grab dinner with Reuben.')).toBeNull();
  });
});
