import { describe, expect, it } from 'vitest';
import { loadAllScenes } from '../data/scenes';
import { POWER_ORIGINS } from '../data/origins';
import {
  BODY_BUILD_OPTIONS,
  DISTINGUISHING_MARK_OPTIONS,
  ETHNICITY_OPTIONS,
  EVERYDAY_CLOTHES_OPTIONS,
  EYE_COLOR_OPTIONS,
  FACE_OPTIONS,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  HEIGHT_OPTIONS,
} from '../data/characterCustomization';
import { createInitialGameState } from '../engine/initialState';
import { executeChoiceAsync, getVisibleChoices, resolveChoiceHint } from '../engine/storyEngine';
import type { GameState } from '../types/gameState';

function snapshotStats(state: GameState) {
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

describe('Origin & Character Customization Reactivity across Prologue, Chapter 1 & Hub Social', () => {
  it('produces unique, non-empty reactivity for all 10 Power Origins across prologue, chapter1, and hub/social', async () => {
    const registry = await loadAllScenes();
    const originIds = POWER_ORIGINS.map((o) => o.id);
    expect(originIds).toHaveLength(10);

    const seenFireEscape = new Set<string>();
    const seenTimeskip = new Set<string>();
    const seenCoda = new Set<string>();
    const seenSledge = new Set<string>();
    const seenHallowayHub = new Set<string>();
    const seenSalHub = new Set<string>();
    const seenUhaHub = new Set<string>();

    for (const originId of originIds) {
      const s = createInitialGameState();
      s.powerOrigin = originId;
      s.civilian.alias = 'Vanguard';

      const fireEscapeText = registry.prologue_fire_escape.paragraphs(s).join('\n');
      const timeskipText = registry.prologue_timeskip.paragraphs(s).join('\n');
      const codaText = registry.prologue_coda.paragraphs(s).join('\n');
      const patrolText = registry.ch1_patrol_start.paragraphs(s).join('\n');
      const bodegaText = registry.ch1_bodega_dilemma.paragraphs(s).join('\n');
      const sledgeText = registry.ch1_sledge_standoff.paragraphs(s).join('\n');
      const aftermathText = registry.ch1_gray_aftermath.paragraphs(s).join('\n');
      const morningText = registry.ch1_morning_after.paragraphs(s).join('\n');
      const familyText = registry.hub_family.paragraphs(s).join('\n');
      const hallowayHubText = registry.hub_social_halloway.paragraphs(s).join('\n');
      const salHubText = registry.hub_social_sal.paragraphs(s).join('\n');
      const uhaHubText = registry.hub_social_uha.paragraphs(s).join('\n');

      for (const txt of [
        fireEscapeText,
        timeskipText,
        codaText,
        patrolText,
        bodegaText,
        sledgeText,
        aftermathText,
        morningText,
        familyText,
        hallowayHubText,
        salHubText,
        uhaHubText,
      ]) {
        expect(txt).not.toContain('undefined');
        expect(txt.length).toBeGreaterThan(80);
      }

      seenFireEscape.add(fireEscapeText);
      seenTimeskip.add(timeskipText);
      seenCoda.add(codaText);
      seenSledge.add(sledgeText);
      seenHallowayHub.add(hallowayHubText);
      seenSalHub.add(salHubText);
      seenUhaHub.add(uhaHubText);

      // Origin exclusive choices must be visible and tagged with Roleplay hint
      const originChoicePairs: Array<[string, string]> = [
        ['ch1_bodega_dilemma', 'bodega_origin_dialogue'],
        ['ch1_sledge_standoff', 'sledge_origin_clapback'],
        ['ch1_gray_aftermath', 'aftermath_origin_pushback'],
        ['hub_social_halloway', 'halloway_reply_origin'],
        ['hub_social_sal', 'sal_reply_origin'],
        ['hub_social_uha', 'uha_reply_origin'],
      ];
      for (const [sceneId, choiceId] of originChoicePairs) {
        const visible = getVisibleChoices(registry[sceneId], s);
        const found = visible.find((v) => v.choice.id === choiceId);
        expect(found, `${sceneId}/${choiceId} missing for origin ${originId}`).toBeDefined();
        expect(found!.label.length).toBeGreaterThan(15);
        const hint = resolveChoiceHint(found!.choice, s);
        expect(hint?.label).toContain('Roleplay');
      }
    }

    expect(seenFireEscape.size).toBe(10);
    expect(seenTimeskip.size).toBe(10);
    expect(seenCoda.size).toBe(10);
    expect(seenSledge.size).toBe(10);
    expect(seenHallowayHub.size).toBe(10);
    expect(seenSalHub.size).toBe(10);
    expect(seenUhaHub.size).toBe(10);
  });

  it('renders all characterCustomization presets, mixed/custom/unspecified ethnicities, bald hair, and custom marks/clothes cleanly', async () => {
    const registry = await loadAllScenes();

    // Test every ethnicity preset + mixed + custom + unspecified
    const ethnicityCases: Array<{ list: string[]; custom?: string }> = [
      ...ETHNICITY_OPTIONS.map((e) => ({ list: [e] })),
      { list: ['Black / African-American', 'Southeast Asian'] },
      { list: [], custom: 'Afro-Caribbean' },
      { list: [] },
    ];

    for (const eth of ethnicityCases) {
      const s = createInitialGameState();
      s.powerOrigin = 'fire';
      s.civilian.ethnicity = eth.list;
      s.civilian.ethnicityCustom = eth.custom;
      s.civilian.unmaskedIdentity = true;

      for (const sceneId of [
        'prologue_need',
        'prologue_commute',
        'prologue_shift',
        'ch1_bodega_dilemma',
        'ch1_sledge_standoff',
        'ch1_gray_aftermath',
        'hub_family',
        'hub_social_halloway',
        'hub_social_sal',
        'hub_social_uha',
      ]) {
        const prose = registry[sceneId].paragraphs(s).join('\n');
        expect(prose).not.toContain('undefined');
        expect(prose).not.toContain('Unspecified');
      }
    }

    // Test bald hair, custom mark, and custom clothes (verifying prologue_need no longer hardcodes jeans)
    const customState = createInitialGameState();
    customState.civilian.appearance = {
      height: HEIGHT_OPTIONS[3], // Towering
      bodyBuild: BODY_BUILD_OPTIONS[4], // Muscular
      face: FACE_OPTIONS[0], // Sharp & angular
      hairStyle: HAIR_STYLE_OPTIONS[6], // Shaved / bald
      hairColor: HAIR_COLOR_OPTIONS[5], // Silver-gray
      eyeColor: EYE_COLOR_OPTIONS[5], // Steel gray
      distinguishingMark: 'Silver burn scar across left cheek',
      everydayClothes: 'Pressed charcoal turtleneck & heavy wool overcoat',
    };
    customState.civilian.civilianLook = customState.civilian.appearance.everydayClothes;

    const needText = registry.prologue_need.paragraphs(customState).join('\n');
    expect(needText).not.toContain('yesterday’s jeans');
    expect(needText.toLowerCase()).toContain('pressed charcoal turtleneck & heavy wool overcoat');
    expect(needText.toLowerCase()).toContain('silver burn scar across left cheek');

    const shiftText = registry.prologue_shift.paragraphs(customState).join('\n');
    expect(shiftText.toLowerCase()).toContain('silver burn scar across left cheek');

    const costumeText = registry.prologue_costume.paragraphs(customState).join('\n');
    expect(costumeText).toContain('shaved head');
    expect(costumeText).not.toContain('silver-gray hair');

    // Sweep remaining preset options for clean rendering
    for (let i = 0; i < Math.max(DISTINGUISHING_MARK_OPTIONS.length, EVERYDAY_CLOTHES_OPTIONS.length); i++) {
      const s = createInitialGameState();
      s.civilian.appearance = {
        height: HEIGHT_OPTIONS[i % HEIGHT_OPTIONS.length],
        bodyBuild: BODY_BUILD_OPTIONS[i % BODY_BUILD_OPTIONS.length],
        face: FACE_OPTIONS[i % FACE_OPTIONS.length],
        hairStyle: HAIR_STYLE_OPTIONS[i % HAIR_STYLE_OPTIONS.length],
        hairColor: HAIR_COLOR_OPTIONS[i % HAIR_COLOR_OPTIONS.length],
        eyeColor: EYE_COLOR_OPTIONS[i % EYE_COLOR_OPTIONS.length],
        distinguishingMark: DISTINGUISHING_MARK_OPTIONS[i % DISTINGUISHING_MARK_OPTIONS.length],
        everydayClothes: EVERYDAY_CLOTHES_OPTIONS[i % EVERYDAY_CLOTHES_OPTIONS.length],
      };
      const commuteText = registry.prologue_commute.paragraphs(s).join('\n');
      expect(commuteText).not.toContain('undefined');
      expect(commuteText.toLowerCase()).not.toContain('none');
    }
  });

  it('enforces mask-aware visibility in Chapter 1 and Hub Contacts', async () => {
    const registry = await loadAllScenes();
    const base = createInitialGameState();
    base.powerOrigin = 'darkness';
    base.civilian.alias = 'Umbra';
    base.civilian.ethnicity = [];
    base.civilian.ethnicityCustom = 'CustomHeritageToken';
    base.civilian.appearance = {
      height: 'Towering',
      bodyBuild: 'Muscular',
      face: 'Sharp & angular',
      hairStyle: 'Braided / locs',
      hairColor: 'Black',
      eyeColor: 'Amber',
      distinguishingMark: 'UniqueWristBrandToken',
      everydayClothes: 'UniqueFlannelToken',
    };

    const maskedState: GameState = structuredClone(base);
    maskedState.civilian.unmaskedIdentity = false;

    const unmaskedState: GameState = structuredClone(base);
    unmaskedState.civilian.unmaskedIdentity = true;

    const fieldScenes = [
      'ch1_patrol_start',
      'ch1_bodega_dilemma',
      'ch1_sledge_standoff',
      'ch1_gray_aftermath',
      'hub_social_halloway',
      'hub_social_sal',
      'hub_social_uha',
    ];

    for (const sceneId of fieldScenes) {
      const maskedProse = registry[sceneId].paragraphs(maskedState).join('\n');
      const unmaskedProse = registry[sceneId].paragraphs(unmaskedState).join('\n');

      // Masked: NEVER leaks hidden face mark, custom heritage, or civilian clothes
      expect(maskedProse, `Masked ${sceneId} leaked distinguishing mark`).not.toContain(
        'UniqueWristBrandToken',
      );
      expect(maskedProse, `Masked ${sceneId} leaked custom heritage`).not.toContain(
        'CustomHeritageToken',
      );
      expect(maskedProse, `Masked ${sceneId} leaked everyday clothes`).not.toContain(
        'UniqueFlannelToken',
      );

      // Unmasked: explicitly exposes bare face/mark and avoids stale "New mask" text
      expect(unmaskedProse.toLowerCase(), `Unmasked ${sceneId} missed mark`).toContain(
        'uniquewristbrandtoken',
      );
      expect(unmaskedProse).not.toContain('New mask in East Rail');
    }

    // Unmasked ch1_start choice must not tell player to pull on a mask
    const unmaskedStartChoices = getVisibleChoices(registry.ch1_start, unmaskedState);
    expect(unmaskedStartChoices.some((c) => c.label.includes('Pull on your mask'))).toBe(false);
  });

  it('guarantees zero stat, relationship, faction, money, or alignment drift on every exclusive roleplay dialogue choice', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.powerOrigin = 'mental';
    state.civilian.alias = 'Synapse';
    state.civilian.ethnicity = ['Black / African-American'];
    state.civilian.unmaskedIdentity = true;
    state.civilian.appearance.distinguishingMark = 'Faint eyebrow scar';

    const pureRoleplayChecks: Array<{
      sceneId: string;
      choiceId: string;
      expectedNextSceneId: string;
    }> = [
      {
        sceneId: 'prologue_commute',
        choiceId: 'commute_pushback_profile',
        expectedNextSceneId: 'prologue_commute',
      },
      {
        sceneId: 'prologue_shift',
        choiceId: 'shift_mattias_clapback',
        expectedNextSceneId: 'prologue_shift',
      },
      {
        sceneId: 'ch1_bodega_dilemma',
        choiceId: 'bodega_origin_dialogue',
        expectedNextSceneId: 'ch1_bodega_dilemma',
      },
      {
        sceneId: 'ch1_bodega_dilemma',
        choiceId: 'bodega_profile_dialogue',
        expectedNextSceneId: 'ch1_bodega_dilemma',
      },
      {
        sceneId: 'ch1_sledge_standoff',
        choiceId: 'sledge_origin_clapback',
        expectedNextSceneId: 'ch1_sledge_standoff',
      },
      {
        sceneId: 'ch1_sledge_standoff',
        choiceId: 'sledge_profile_clapback',
        expectedNextSceneId: 'ch1_sledge_standoff',
      },
      {
        sceneId: 'ch1_gray_aftermath',
        choiceId: 'aftermath_origin_pushback',
        expectedNextSceneId: 'ch1_gray_aftermath',
      },
      {
        sceneId: 'ch1_gray_aftermath',
        choiceId: 'aftermath_profile_pushback',
        expectedNextSceneId: 'ch1_gray_aftermath',
      },
      {
        sceneId: 'hub_social_halloway',
        choiceId: 'halloway_reply_origin',
        expectedNextSceneId: 'hub_main',
      },
      {
        sceneId: 'hub_social_halloway',
        choiceId: 'halloway_reply_profile',
        expectedNextSceneId: 'hub_main',
      },
      {
        sceneId: 'hub_social_sal',
        choiceId: 'sal_reply_origin',
        expectedNextSceneId: 'hub_main',
      },
      {
        sceneId: 'hub_social_sal',
        choiceId: 'sal_reply_profile',
        expectedNextSceneId: 'hub_main',
      },
      {
        sceneId: 'hub_social_uha',
        choiceId: 'uha_reply_origin',
        expectedNextSceneId: 'hub_main',
      },
      {
        sceneId: 'hub_social_uha',
        choiceId: 'uha_reply_profile',
        expectedNextSceneId: 'hub_main',
      },
    ];

    for (const check of pureRoleplayChecks) {
      const probe = structuredClone(state);
      const before = snapshotStats(probe);
      const scene = registry[check.sceneId];
      const choice = scene.choices!.find((c) => c.id === check.choiceId)!;
      expect(choice, `Choice ${check.choiceId} missing in ${check.sceneId}`).toBeDefined();

      const afterState = await executeChoiceAsync(probe, choice, false);
      expect(afterState.currentSceneId).toBe(check.expectedNextSceneId);
      expect(afterState.narrativeFeed.length).toBeGreaterThan(0);
      expect(snapshotStats(afterState)).toEqual(before);

      // One-time self-looping choices must hide themselves after use
      if (check.expectedNextSceneId === check.sceneId) {
        const visibleAfter = getVisibleChoices(scene, afterState);
        expect(visibleAfter.some((v) => v.choice.id === check.choiceId)).toBe(false);
      }
    }
  });
});
