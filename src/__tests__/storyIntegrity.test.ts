import { describe, expect, it } from 'vitest';
import {
  CHAPTER_CHUNKS,
  KNOWN_SCENE_IDS,
  ensureSceneLoaded,
  getLoadedChunkIds,
  getLoadedScene,
  loadAllScenes,
  resetSceneLoaderCache,
  resolveChunkForScene,
} from '../data/scenes';
import { ALL_BOOK_CHAPTERS, BOOK_ACTS } from '../data/bookManifest';
import { createInitialGameState } from '../engine/initialState';
import { executeChoiceAsync, transitionToSceneAsync } from '../engine/storyEngine';
import { ENEMIES } from '../data/enemies';
import {
  getDeceasedFamilyMembers,
  getHouseholdFamilyMembers,
  getLivingFamilyMembers,
} from '../engine/stats';
import { commitInitialMotivation } from '../engine/alignment';
import { buyArmoryItem, craftRecipe } from '../engine/hubEngine';
import { PROLOGUE_SCENES } from '../data/scenes/act1/prologue';
import { applyCostumeDesign } from '../data/costumeBuilder';
import { formatEthnicity } from '../data/characterCustomization';
import type { PowerOriginId } from '../types/gameState';

describe('Ascendance 4-Act Book Integrity, Dynamic Lazy Loading & End-to-End Flow', () => {
  it('validates 4-Act Book Manifest (Prologue + Chapters 1–36) and playable chunk resolution', async () => {
    expect(BOOK_ACTS).toHaveLength(4);
    expect(ALL_BOOK_CHAPTERS).toHaveLength(37); // Prologue + 36 Chapters
    expect(BOOK_ACTS[0].chapters).toHaveLength(10); // Act I: Prologue + Chapters 1–9

    for (const ch of ALL_BOOK_CHAPTERS) {
      if (ch.status === 'playable') {
        expect(ch.entrySceneId).toBeDefined();
        expect(KNOWN_SCENE_IDS.has(ch.entrySceneId!)).toBe(true);
      }
    }
  });

  it('loads only the requested chapter chunk on demand before loading others', async () => {
    resetSceneLoaderCache();
    expect(getLoadedChunkIds()).toEqual([]);

    const title = await ensureSceneLoaded('title_screen', { prefetchAdjacent: false });
    expect(title.id).toBe('title_screen');
    expect(getLoadedChunkIds()).toEqual(['setup']);
    expect(getLoadedScene('hub_main')).toBeUndefined();

    const hub = await ensureSceneLoaded('hub_main', { prefetchAdjacent: false });
    expect(hub.id).toBe('hub_main');
    expect(getLoadedChunkIds()).toContain('hub');
    expect(getLoadedChunkIds()).not.toContain('chapter1');
    expect(getLoadedScene('hub_main')?.id).toBe('hub_main');
  });

  it('ensures KNOWN_SCENE_IDS matches all loaded scenes 1:1 and every link resolves cleanly', async () => {
    const registry = await loadAllScenes();
    const sampleState = createInitialGameState();

    const loadedIds = Object.keys(registry).sort();
    const manifestIds = Array.from(KNOWN_SCENE_IDS).sort();
    expect(manifestIds).toEqual(loadedIds);

    for (const [id, scene] of Object.entries(registry)) {
      expect(scene.id).toBe(id);
      expect(resolveChunkForScene(id)).not.toBeNull();
      expect(scene.paragraphs(sampleState).length).toBeGreaterThan(0);

      if (scene.choices) {
        for (const choice of scene.choices) {
          if (typeof choice.nextSceneId === 'string') {
            expect(
              registry[choice.nextSceneId],
              `Broken choice target "${choice.nextSceneId}" in scene "${id}"`,
            ).toBeDefined();
          }
        }
      }

      if (scene.powerForgeNextSceneId) {
        expect(registry[scene.powerForgeNextSceneId]).toBeDefined();
      }

      if (scene.combat) {
        expect(ENEMIES[scene.combat.enemyId]).toBeDefined();
        expect(registry[scene.combat.victorySceneId]).toBeDefined();
        expect(registry[scene.combat.defeatSceneId]).toBeDefined();
        if (scene.combat.parleySceneId) {
          expect(registry[scene.combat.parleySceneId]).toBeDefined();
        }
      }
    }
  });

  it('provides mechanical hints on Prologue build choices, marks Crushes with (F)/(M), never leaks hidden memories, and renders all 10 first-night accidents', async () => {
    const registry = await loadAllScenes();
    const sampleState = createInitialGameState();

    // Mechanical Prologue scenes must expose clear hints by default
    const mechanicalPrologueScenes = [
      'prologue_childhood_strength',
      'prologue_childhood_secondary',
      'prologue_childhood_weakness',
      'prologue_family_joshua_cause',
      'prologue_family_amanda_cause',
      'prologue_family_brian_cause',
      'prologue_family_rosemary_cause',
      'prologue_hs_achievement',
      'prologue_post_hs',
      'prologue_occupation',
      'prologue_commute',
      'prologue_magliblirium',
      'prologue_starting_melee',
      'prologue_starting_ranged',
      'prologue_fire_escape',
      'prologue_home',
    ];
    for (const sceneId of mechanicalPrologueScenes) {
      const scene = PROLOGUE_SCENES[sceneId];
      expect(scene.choices?.length).toBeGreaterThan(0);
      for (const choice of scene.choices!) {
        const resolved =
          typeof choice.hint === 'function' ? choice.hint(sampleState) : choice.hint;
        expect(
          resolved?.label,
          `Mechanical Prologue choice "${choice.id}" in "${sceneId}" must have a hint`,
        ).toBeTruthy();
      }
    }

    // Zero hints across the entire game may ever leak hidden memory terminology
    for (const [sceneId, scene] of Object.entries(registry)) {
      for (const choice of scene.choices ?? []) {
        const resolved =
          typeof choice.hint === 'function' ? choice.hint(sampleState) : choice.hint;
        if (resolved?.label) {
          expect(
            resolved.label.toLowerCase(),
            `Hint in "${sceneId}/${choice.id}" leaked memory terms`,
          ).not.toMatch(/remember|memory/);
        }
      }
    }

    // All 6 High School crushes must include explicit (F) or (M) gender tags
    const crushLabels = PROLOGUE_SCENES.prologue_hs_crush.choices!
      .filter((c) => c.id !== 'hs_crush_none')
      .map((c) => (typeof c.label === 'function' ? c.label(sampleState) : c.label));
    expect(crushLabels).toHaveLength(6);
    expect(crushLabels.filter((l) => l.includes('(F)')).length).toBe(3);
    expect(crushLabels.filter((l) => l.includes('(M)')).length).toBe(3);

    const origins: PowerOriginId[] = [
      'earth',
      'fire',
      'water',
      'air',
      'darkness',
      'light',
      'animal',
      'time',
      'mental',
      'inventor',
    ];
    for (const origin of origins) {
      const s = createInitialGameState();
      s.powerOrigin = origin;
      const lines = PROLOGUE_SCENES.prologue_first_night.paragraphs(s);
      expect(lines.length).toBeGreaterThanOrEqual(4);
    }
  });

  it('traverses full 7-section chronological Prologue (Age 11->24, Childhood +/-, Crushes, Post-HS, 7-Tier Money Housing), Ch.1 & Hub', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    const baseStr = state.attributes.strength;
    const baseInt = state.attributes.intelligence;
    const basePsy = state.attributes.psyche;

    // Setup: Title -> Editorial Disclaimer -> Section 1 Age 11 Breaking Day Sky -> Identity
    state = await executeChoiceAsync(state, registry.title_screen.choices![0], false);
    expect(state.currentSceneId).toBe('story_disclaimer');
    state = await executeChoiceAsync(state, registry.story_disclaimer.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_childhood_sky');
    state = await executeChoiceAsync(state, registry.prologue_childhood_sky.choices![0], false);
    expect(state.currentSceneId).toBe('identity_name');

    state.civilian.firstName = 'Jordan';
    state.civilian.surname = 'Voss';
    state = await transitionToSceneAsync(state, 'identity_gender', false);
    state = await executeChoiceAsync(state, registry.identity_gender.choices![0], false);
    expect(state.civilian.gender).toBe('Male');
    expect(state.currentSceneId).toBe('identity_pronouns');
    state = await executeChoiceAsync(state, registry.identity_pronouns.choices![0], false);
    expect(state.currentSceneId).toBe('identity_ethnicity');
    expect(registry.identity_ethnicity.characterCreator?.kind).toBe('ethnicity');

    state.civilian.ethnicity = ['Southeast Asian', 'White / European'];
    expect(formatEthnicity(state.civilian.ethnicity)).toBe(
      'Mixed (Southeast Asian & White / European)',
    );
    state = await transitionToSceneAsync(
      state,
      registry.identity_ethnicity.characterCreator!.nextSceneId,
      false,
    );
    expect(state.currentSceneId).toBe('prologue_childhood_strength');

    // Childhood Primary (+10 STR), Secondary (+4 INT, STR hidden), Weakness (-2 PSY, STR & INT hidden)
    state = await executeChoiceAsync(state, registry.prologue_childhood_strength.choices![0], false);
    expect(state.attributes.strength).toBe(baseStr + 10);
    expect(state.background?.childhoodPrimary).toBe('strength');
    expect(state.currentSceneId).toBe('prologue_childhood_secondary');

    const secChoices = registry.prologue_childhood_secondary.choices!;
    expect(secChoices.find((c) => c.id === 'child_secondary_strength')!.visible!(state)).toBe(false);
    const secInt = secChoices.find((c) => c.id === 'child_secondary_intelligence')!;
    expect(secInt.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, secInt, false);
    expect(state.attributes.intelligence).toBe(baseInt + 4);
    expect(state.currentSceneId).toBe('prologue_childhood_weakness');

    const weakChoices = registry.prologue_childhood_weakness.choices!;
    expect(weakChoices.find((c) => c.id === 'child_weakness_strength')!.visible!(state)).toBe(false);
    expect(weakChoices.find((c) => c.id === 'child_weakness_intelligence')!.visible!(state)).toBe(false);
    const weakPsy = weakChoices.find((c) => c.id === 'child_weakness_psyche')!;
    state = await executeChoiceAsync(state, weakPsy, false);
    expect(state.attributes.psyche).toBe(basePsy - 2);
    expect(state.currentSceneId).toBe('prologue_family_joshua');

    // Mixed family (2-step): Joshua deceased (Police), Amanda alive, Brian deceased (Frozenstar vs. Meltdown), Rosemary alive
    state = await executeChoiceAsync(state, registry.prologue_family_joshua.choices![1], false);
    expect(state.currentSceneId).toBe('prologue_family_joshua_cause');
    expect(registry.prologue_family_joshua_cause.choices).toHaveLength(5);
    const joshuaPolice = registry.prologue_family_joshua_cause.choices!.find(
      (c) => c.id === 'joshua_deceased_police',
    )!;
    state = await executeChoiceAsync(state, joshuaPolice, false);
    expect(state.family.joshua.lossCategory).toBe('police');

    state = await executeChoiceAsync(state, registry.prologue_family_amanda.choices![0], false);
    state = await executeChoiceAsync(state, registry.prologue_family_brian.choices![1], false);
    expect(state.currentSceneId).toBe('prologue_family_brian_cause');
    expect(registry.prologue_family_brian_cause.choices).toHaveLength(5);
    const brianCollateral = registry.prologue_family_brian_cause.choices!.find(
      (c) => c.id === 'brian_deceased_meridian',
    )!;
    state = await executeChoiceAsync(state, brianCollateral, false);
    expect(state.family.brian.lossCategory).toBe('collateral_frozenstar_meltdown');

    state = await executeChoiceAsync(state, registry.prologue_family_rosemary.choices![0], false);

    expect(state.currentSceneId).toBe('prologue_living_arrangement');
    expect(getLivingFamilyMembers(state).map((m) => m.id)).toEqual(['amanda', 'rosemary']);
    expect(getDeceasedFamilyMembers(state).map((m) => m.id)).toEqual(['joshua', 'brian']);

    // Mixed household: Rosemary lives here on Hollis St, Amanda moved to New York!
    const mixedRoseChoice = registry.prologue_living_arrangement.choices!.find(
      (c) => c.id === 'living_mixed_rosemary_here',
    )!;
    expect(mixedRoseChoice.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, mixedRoseChoice, false);
    expect(getHouseholdFamilyMembers(state).map((m) => m.id)).toEqual(['rosemary']);
    expect(state.family.amanda.location).toBe('out_of_city');
    expect(state.family.amanda.cityName).toBe('New York');
    expect(state.currentSceneId).toBe('prologue_hs_crush');

    // High School Crush: 3 female (Alice, Claire, Maya) + 3 male (Damian, Thomas, Julian) + Nobody
    const crushIds = registry.prologue_hs_crush.choices!.map((c) => c.id);
    expect(crushIds).toEqual([
      'hs_crush_alice',
      'hs_crush_claire',
      'hs_crush_maya',
      'hs_crush_damian',
      'hs_crush_thomas',
      'hs_crush_julian',
      'hs_crush_none',
    ]);
    const claireChoice = registry.prologue_hs_crush.choices!.find((c) => c.id === 'hs_crush_claire')!;
    state = await executeChoiceAsync(state, claireChoice, false);
    expect(state.background?.highSchoolCrush).toBe('claire');
    expect(state.memories.some((m) => m.id === 'prologue_hs_crush_claire')).toBe(true);
    expect(state.currentSceneId).toBe('prologue_hs_achievement');

    // High School Achievement (Robotics) -> Post-HS Path (Military: +$2,500)
    state = await executeChoiceAsync(state, registry.prologue_hs_achievement.choices![1], false);
    expect(state.background?.highSchoolAchievement).toBe('academic_robotics');
    expect(state.currentSceneId).toBe('prologue_post_hs');

    const moneyBeforePostHs = state.money;
    const militaryChoice = registry.prologue_post_hs.choices!.find((c) => c.id === 'post_hs_military')!;
    state = await executeChoiceAsync(state, militaryChoice, false);
    expect(state.background?.postHsPath).toBe('military');
    expect(state.background?.age).toBe(24);
    expect(state.money).toBe(moneyBeforePostHs + 2500);
    expect(state.currentSceneId).toBe('prologue_morning');

    // Section 2: Age 24 Morning -> Mirror & Everyday Wardrobe -> 6 Occupations -> Need
    state = await executeChoiceAsync(state, registry.prologue_morning.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_appearance');
    expect(registry.prologue_appearance.characterCreator?.kind).toBe('appearance');
    state.civilian.appearance = {
      height: 'Tall',
      bodyBuild: 'Athletic',
      face: 'Sharp & angular',
      hairStyle: 'Wavy & medium-length',
      hairColor: 'Black',
      eyeColor: 'Hazel',
      distinguishingMark: 'Faint eyebrow scar',
      everydayClothes: 'Dark hoodie, utility jacket & sneakers',
    };
    state.civilian.civilianLook = state.civilian.appearance.everydayClothes;
    state = await transitionToSceneAsync(
      state,
      registry.prologue_appearance.characterCreator!.nextSceneId,
      false,
    );
    expect(state.currentSceneId).toBe('prologue_occupation');
    state = await executeChoiceAsync(state, registry.prologue_occupation.choices![0], false);
    expect(state.civilian.occupation).toBe('ldi_systems');
    expect(state.currentSceneId).toBe('prologue_need');

    // Need -> Commute (verify chosen everyday outfit is woven into prose!) -> Phone Buzz -> Shift -> Stone -> Power Forge
    state = await executeChoiceAsync(state, registry.prologue_need.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_commute');
    expect(
      registry.prologue_commute
        .paragraphs(state)
        .some((p) => p.includes('dark hoodie, utility jacket & sneakers')),
    ).toBe(true);
    state = await executeChoiceAsync(state, registry.prologue_commute.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_commute_text');

    const crushTextChoice = registry.prologue_commute_text.choices!.find(
      (c) => c.id === 'bond_hs_crush',
    )!;
    expect(crushTextChoice.visible!(state)).toBe(true);
    const crushTextLabel =
      typeof crushTextChoice.label === 'function'
        ? crushTextChoice.label(state)
        : crushTextChoice.label;
    expect(crushTextLabel).toContain('Claire');

    state = await executeChoiceAsync(state, crushTextChoice, false);
    expect(state.currentSceneId).toBe('prologue_shift');
    expect(
      registry.prologue_shift
        .paragraphs(state)
        .some((p) => p.includes('Frozenstar') && p.includes('Meltdown')),
    ).toBe(true);
    state = await executeChoiceAsync(state, registry.prologue_shift.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_stone_find');
    state = await executeChoiceAsync(state, registry.prologue_stone_find.choices![1], false);
    expect(state.currentSceneId).toBe('prologue_stone_instinct');
    state = await executeChoiceAsync(state, registry.prologue_stone_instinct.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_magliblirium');

    state = await executeChoiceAsync(state, registry.prologue_magliblirium.choices![9], false);
    expect(state.powerOrigin).toBe('inventor');
    expect(state.currentSceneId).toBe('prologue_power_forge');

    // Starting Loadout right after Power Forge: pick 1 melee weapon and 1 general ranged weapon (bow or firearm)
    state = await transitionToSceneAsync(state, registry.prologue_power_forge.powerForgeNextSceneId!, false);
    expect(state.currentSceneId).toBe('prologue_starting_melee');
    const knifeChoice = registry.prologue_starting_melee.choices!.find(
      (c) => c.id === 'loadout_starting_knife',
    )!;
    state = await executeChoiceAsync(state, knifeChoice, false);
    expect(state.meleeWeapon?.id).toBe('starting_knife');
    expect(state.currentSceneId).toBe('prologue_starting_ranged');

    const bowChoice = registry.prologue_starting_ranged.choices!.find(
      (c) => c.id === 'loadout_starting_bow',
    )!;
    state = await executeChoiceAsync(state, bowChoice, false);
    expect(state.rangedWeapon?.id).toBe('starting_bow');
    expect(state.rangedWeapon?.rangedClass).toBe('bow');
    expect(state.currentSceneId).toBe('prologue_first_night');

    // Section 6: First Night (Rosemary is down the hall!) -> Fire Escape Motivation (Hero)
    expect(
      registry.prologue_first_night.paragraphs(state).some((p) => p.includes('Rosemary')),
    ).toBe(true);
    state = await executeChoiceAsync(state, registry.prologue_first_night.choices![1], false);
    expect(state.currentSceneId).toBe('prologue_fire_escape');
    state = await executeChoiceAsync(state, registry.prologue_fire_escape.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_timeskip');
    expect(state.alignment.startingMotivation).toBe('protect_fairfield');
    expect(state.alignment.trueAlignment).toBe('hero');

    // Section 7: Three Months Later (+$900 cushion) -> Night Practice Test -> 7-Tier Money-Gated Housing
    state = await executeChoiceAsync(state, registry.prologue_timeskip.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_night_test');
    const nightPracticeHero = registry.prologue_night_test.choices!.find(
      (c) => c.id === 'night_test_slip_away',
    )!;
    state = await executeChoiceAsync(state, nightPracticeHero, false);
    expect(state.currentSceneId).toBe('prologue_home');

    const homeChoices = registry.prologue_home.choices!;
    expect(homeChoices).toHaveLength(7);

    // Verify Basement Studio never soft-locks even at $0, and Meridian Penthouse ($6,000) is gated by money
    const brokeProbe = { ...state, money: 0 };
    const basementOpt = homeChoices.find((c) => c.id === 'home_basement_studio')!;
    const penthouseOpt = homeChoices.find((c) => c.id === 'home_meridian_penthouse')!;
    expect(basementOpt.selectable!(brokeProbe)).toBe(true);
    expect(penthouseOpt.selectable!(state)).toBe(false);
    expect(penthouseOpt.selectable!({ ...state, money: 6500 })).toBe(true);

    // Choose Cutler Yards Riverfront Loft ($2,200) using Military + 3-month savings
    const loftOpt = homeChoices.find((c) => c.id === 'home_cutler_loft')!;
    expect(loftOpt.selectable!(state)).toBe(true);
    const moneyBeforeLease = state.money;
    state = await executeChoiceAsync(state, loftOpt, false);
    expect(state.civilian.homeType).toBe('cutler_loft');
    expect(state.civilian.monthlyRent).toBe(2200);
    expect(state.money).toBe(moneyBeforeLease - 2200);
    expect(state.currentSceneId).toBe('prologue_keepsake');

    // Keepsake Box -> Alias -> Modular Costume Builder -> Hollis Street Coda -> Ch.1
    const watchKeepsake = registry.prologue_keepsake.choices!.find(
      (c) => c.id === 'keepsake_grandparent_watch',
    )!;
    state = await executeChoiceAsync(state, watchKeepsake, false);
    expect(state.civilian.keepsake).toBe('grandparent_watch');
    expect(state.inventory).toContain('Mechanical Heirloom Watch');
    expect(state.currentSceneId).toBe('prologue_alias');

    state.civilian.alias = 'Arcforge';
    state = await transitionToSceneAsync(state, 'prologue_costume', false);
    expect(registry.prologue_costume.mode).toBe('costume_builder');
    applyCostumeDesign(
      state,
      {
        primaryColor: 'Leather Brown',
        secondaryColor: 'Black',
        top: 'Reinforced leather jacket',
        bottom: 'Loose reinforced cargo trousers',
        footwear: 'Worn leather boots',
        accessories: ['No Mask (Bare Face)', 'Short Tactical Gloves'],
        hasGloves: true,
        hasMask: false,
        hasCape: false,
        hasScarf: false,
      },
      undefined,
      'unmasked',
    );
    expect(state.civilian.unmaskedIdentity).toBe(true);
    expect(state.civilian.costume?.hasGloves).toBe(true);
    state = await transitionToSceneAsync(state, 'prologue_coda', false);
    expect(state.currentSceneId).toBe('prologue_coda');
    expect(state.completedChapters).toContain('act1_prologue');

    state = await executeChoiceAsync(state, registry.prologue_coda.choices![0], false);
    expect(state.currentSceneId).toBe('ch1_start');
    expect(state.alignment.publicPerception).toBe('unknown');
    expect(state.alignment.uhaPerception).toBe('unknown');

    // Chapter 1 Hero choices -> Checkpoint Verdict -> Hub
    state = await executeChoiceAsync(state, registry.ch1_start.choices![0], false);
    state = await transitionToSceneAsync(state, 'ch1_bodega_dilemma', false);
    state = await executeChoiceAsync(state, registry.ch1_bodega_dilemma.choices![0], false);
    state = await transitionToSceneAsync(state, 'ch1_gray_aftermath', false);
    const aftermathLines = registry.ch1_gray_aftermath.paragraphs(state);
    expect(aftermathLines.some((p) => p.includes('Fairfield PD shield'))).toBe(true);
    expect(aftermathLines.some((p) => p.includes('Frozenstar') && p.includes('Meltdown'))).toBe(
      true,
    );
    state = await executeChoiceAsync(state, registry.ch1_gray_aftermath.choices![0], false);
    expect(state.currentSceneId).toBe('ch1_morning_after');

    // Friday morning LDI Tower double-life office scenes -> Checkpoint Verdict -> Hub (4 Action Slots)
    state = await executeChoiceAsync(state, registry.ch1_morning_after.choices![0], false);
    expect(state.currentSceneId).toBe('ch1_ldi_lobby');
    const lobbyWarm = registry.ch1_ldi_lobby.choices!.find(
      (c) => c.id === 'ch1_office_lobby_warm',
    )!;
    state = await executeChoiceAsync(state, lobbyWarm, false);
    expect(state.currentSceneId).toBe('ch1_ldi_floor14');
    const floorCover = registry.ch1_ldi_floor14.choices!.find(
      (c) => c.id === 'ch1_office_cover_humble',
    )!;
    state = await executeChoiceAsync(state, floorCover, false);
    expect(state.currentSceneId).toBe('ch1_checkpoint');
    expect(state.alignment.lastCheckpointReport?.newTrue).toBe('hero');
    expect(state.alignment.publicPerception).toBe('hero');
    expect(state.alignment.uhaPerception).toBe('hero');
    expect(state.completedChapters).toContain('act1_ch1');

    state = await executeChoiceAsync(state, registry.ch1_checkpoint.choices![0], false);
    expect(state.currentSceneId).toBe('hub_main');
    expect(state.hubSlotsRemaining).toBe(4);

    // Hub Family Visit: Amanda is in New York -> label shows long-distance call!
    state = await transitionToSceneAsync(state, 'hub_family', false);
    const familyChoices = registry.hub_family.choices!;
    expect(familyChoices.find((c) => c.id === 'family_visit_joshua')!.visible!(state)).toBe(false);
    const amandaChoice = familyChoices.find((c) => c.id === 'family_visit_amanda')!;
    const amandaLabel =
      typeof amandaChoice.label === 'function' ? amandaChoice.label(state) : amandaChoice.label;
    expect(amandaLabel).toContain('New York');
    state = await executeChoiceAsync(state, amandaChoice, false);
    expect(state.flags['visited_family_hub']).toBe(true);

    // Conclude Chapter 1
    state = await transitionToSceneAsync(state, 'ch1_end_summary', false);
    expect(state.flags['ch1_summary_reached']).toBe(true);
    expect(state.unlockedAchievements).toContain('ch1_complete');
  });

  it('demonstrates a Hero falling into Villain via Inertia & Double-Life Divergence across Ch.1 + Interlude Hub', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.powerOrigin = 'darkness';
    state.civilian.alias = 'Nightjar';
    state.attributes.intelligence = 35;
    state.skills.engineering = 35;

    // Start as a committed Hero (+15 seed)
    commitInitialMotivation(state, 'protect_fairfield', 'hero');

    // All 4 family deceased -> verifies memorial branch
    state.family.joshua = { alive: false, relationship: 0, lossCause: 'an accident' };
    state.family.amanda = { alive: false, relationship: 0, lossCause: 'an illness' };
    state.family.brian = { alive: false, relationship: 0, lossCause: 'a crash' };
    state.family.rosemary = { alive: false, relationship: 0, lossCause: 'a fire' };

    // Scene 1: Publicly save Mr. Alvarez so Fairfield Citizens see a Hero!
    state = await transitionToSceneAsync(state, 'ch1_bodega_dilemma', false);
    state = await executeChoiceAsync(state, registry.ch1_bodega_dilemma.choices![0], false);

    // Scene 2: Secretly cut an underworld deal with Sledge (villain +6, secret)
    state = await transitionToSceneAsync(state, 'ch1_sledge_standoff', false);
    const deal = registry.ch1_sledge_standoff.choices!.find(
      (c) => c.id === 'sledge_underworld_deal',
    )!;
    state = await executeChoiceAsync(state, deal, false);

    // Scene 3: Steal the $1,500 duffel in front of Halloway (villain +8, witnessed_uha!)
    state = await transitionToSceneAsync(state, 'ch1_gray_aftermath', false);
    const keepCash = registry.ch1_gray_aftermath.choices!.find(
      (c) => c.id === 'aftermath_keep_all_cash',
    )!;
    state = await executeChoiceAsync(state, keepCash, false);

    // Checkpoint 1 (after LDI lobby + floor 14): Only 2 villain scenes so far (lead < 10 too) -> True Alignment HOLDS Hero,
    // while Citizens see Hero AND UHA/PD already brands Villain!
    state = await executeChoiceAsync(state, registry.ch1_morning_after.choices![0], false);
    expect(state.currentSceneId).toBe('ch1_ldi_lobby');
    const lobbyGuarded = registry.ch1_ldi_lobby.choices!.find(
      (c) => c.id === 'ch1_office_lobby_guarded',
    )!;
    state = await executeChoiceAsync(state, lobbyGuarded, false);
    expect(state.currentSceneId).toBe('ch1_ldi_floor14');
    const floorHumble = registry.ch1_ldi_floor14.choices!.find(
      (c) => c.id === 'ch1_office_cover_humble',
    )!;
    state = await executeChoiceAsync(state, floorHumble, false);
    expect(state.currentSceneId).toBe('ch1_checkpoint');
    expect(state.alignment.trueAlignment).toBe('hero');
    expect(state.alignment.publicPerception).toBe('hero');
    expect(state.alignment.uhaPerception).toBe('villain');
    expect(state.unlockedAchievements).toContain('fractured_mask');

    state = await executeChoiceAsync(state, registry.ch1_checkpoint.choices![0], false);

    // Hub Scene 3 (Secret Villain +15): Found South Docks Criminal Syndicate
    state = await transitionToSceneAsync(state, 'hub_operations', false);
    const salvageRing = registry.hub_operations.choices!.find((c) => c.id === 'op_salvage_ring')!;
    state = await executeChoiceAsync(state, salvageRing, false);

    // Hub Scene 4 (Witnessed UHA Villain +8): Smash smuggler lockup
    state = await transitionToSceneAsync(state, 'hub_heist', false);
    const heistSmash = registry.hub_heist.choices!.find((c) => c.id === 'heist_smash')!;
    state = await executeChoiceAsync(state, heistSmash, false);

    // Craft upgrade + visit memorial bench
    state = await transitionToSceneAsync(state, 'hub_workshop', false);
    const craftArmor = registry.hub_workshop.choices!.find(
      (c) => c.id === 'craft_upgrade_armor_plating',
    )!;
    state = await executeChoiceAsync(state, craftArmor, false);

    state = await transitionToSceneAsync(state, 'hub_family', false);
    const memorialChoice = registry.hub_family.choices!.find(
      (c) => c.id === 'family_memorial_vigil',
    )!;
    state = await executeChoiceAsync(state, memorialChoice, false);

    // Final Chapter 1 Checkpoint at ch1_end_summary: Hero (23) vs Villain (37, 4 scenes) -> SHIFTS to Villain!
    state = await transitionToSceneAsync(state, 'ch1_end_summary', false);
    expect(state.alignment.trueAlignment).toBe('villain');
    expect(state.alignmentPath).toBe('villain');
    expect(state.alignment.publicPerception).toBe('hero'); // Citizens still think Hero!
    expect(state.alignment.uhaPerception).toBe('villain'); // UHA knows Villain!
    expect(state.alignment.history).toHaveLength(1);
    expect(state.alignment.history[0].from).toBe('hero');
    expect(state.alignment.history[0].to).toBe('villain');
    expect(state.unlockedAchievements).toContain('path_shifted');
    expect(state.unlockedAchievements).toContain('syndicate_founder');
    expect(state.unlockedAchievements).toContain('workshop_artificer');
  });

  it('connects mid-duel Telepathy intel to Sledge victory payoff and Hub Dream-Walking investigation', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.powerOrigin = 'mental';
    state.powers.hasTelepathy = true;
    state.powers.hasDreamManipulation = true;
    state.flags['sledge_escape_route_known'] = true;
    commitInitialMotivation(state, 'protect_fairfield', 'hero');

    const moneyBefore = state.money;
    state = await transitionToSceneAsync(state, 'ch1_sledge_victory', false);
    expect(state.flags['ironjacks_ledger_found']).toBe(true);
    expect(state.money).toBe(moneyBefore + 300);
    expect(state.unlockedAchievements).toContain('mind_reader');

    // Enter Hub Investigation -> Nighttime Dream-Walk -> Plant Suggestion (secret villain +5)
    state.hubSlotsRemaining = 3;
    state = await transitionToSceneAsync(state, 'hub_investigate', false);
    const dreamOpt = registry.hub_investigate.choices!.find((c) => c.id === 'inv_dream_walk')!;
    expect(dreamOpt.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, dreamOpt, false);
    expect(state.currentSceneId).toBe('hub_dream_walk');

    const moneyBeforeDream = state.money;
    const suggestOpt = registry.hub_dream_walk.choices!.find(
      (c) => c.id === 'dream_plant_suggestion',
    )!;
    state = await executeChoiceAsync(state, suggestOpt, false);
    expect(state.currentSceneId).toBe('hub_main');
    expect(state.flags['dream_walked']).toBe(true);
    expect(state.money).toBe(moneyBeforeDream + 1050); // $900 + $150 ledger bonus!
    expect(state.alignment.trueScores.villain).toBe(5);
    expect(state.alignment.publicScores.villain).toBe(0); // zero physical/public trace!
    expect(state.alignment.uhaScores.villain).toBe(0);
    expect(state.unlockedAchievements).toContain('dream_walker');
  });

  it('records hidden memories silently, pays off organic Halloway callback in Hub, and renders Unseen Ripples at Chapter 1 end', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.powerOrigin = 'mental';
    state.powers.hasMindControl = true;
    commitInitialMotivation(state, 'protect_fairfield', 'hero');

    // Mind Control cover-up on Detective Halloway in ch1_gray_aftermath
    state = await transitionToSceneAsync(state, 'ch1_gray_aftermath', false);
    const coverup = registry.ch1_gray_aftermath.choices!.find(
      (c) => c.id === 'aftermath_mind_control_coverup',
    )!;
    state = await executeChoiceAsync(state, coverup, false);

    // Memory recorded silently — zero "will remember" alerts in narrativeFeed!
    expect(state.memories.some((m) => m.id === 'ch1_halloway_mind_fogged')).toBe(true);
    expect(
      state.narrativeFeed.some((msg) => msg.toLowerCase().includes('will remember')),
    ).toBe(false);

    // Organic callback when meeting Halloway in Hub -> enters interactive Halloway dialogue scene
    state.hubSlotsRemaining = 3;
    state = await transitionToSceneAsync(state, 'hub_social', false);
    const meetHalloway = registry.hub_social.choices!.find((c) => c.id === 'social_halloway')!;
    state = await executeChoiceAsync(state, meetHalloway, false);
    expect(state.currentSceneId).toBe('hub_social_halloway');
    expect(state.narrativeFeed.some((msg) => msg.includes('three dead seconds'))).toBe(true);
    expect(state.memories.find((m) => m.id === 'ch1_halloway_mind_fogged')?.calledBack).toBe(true);
    const hallowayReply = registry.hub_social_halloway.choices!.find(
      (c) => c.id === 'halloway_reply_origin',
    )!;
    state = await executeChoiceAsync(state, hallowayReply, false);
    expect(state.currentSceneId).toBe('hub_main');

    // Verify Evelyn Park (Evening 2 before Chicago train) and Sal (Final Evening) interactive hub contact scenes
    state = await transitionToSceneAsync(state, 'hub_social', false);
    const meetUha = registry.hub_social.choices!.find((c) => c.id === 'social_uha_liaison')!;
    state = await executeChoiceAsync(state, meetUha, false);
    expect(state.currentSceneId).toBe('hub_social_uha');
    state = await executeChoiceAsync(state, registry.hub_social_uha.choices![0], false);
    expect(state.currentSceneId).toBe('hub_main');

    state = await transitionToSceneAsync(state, 'hub_social', false);
    const meetSal = registry.hub_social.choices!.find((c) => c.id === 'social_sal_broker')!;
    state = await executeChoiceAsync(state, meetSal, false);
    expect(state.currentSceneId).toBe('hub_social_sal');
    state = await executeChoiceAsync(state, registry.hub_social_sal.choices![0], false);
    expect(state.currentSceneId).toBe('hub_main');

    // Never visited living family -> ch1_end_summary silently records family neglect & renders Unseen Ripples
    state = await transitionToSceneAsync(state, 'ch1_end_summary', false);
    expect(state.memories.some((m) => m.id === 'ch1_neglected_living_family')).toBe(true);
    const endParagraphs = registry.ch1_end_summary.paragraphs(state);
    expect(endParagraphs.some((p) => p.startsWith('Unseen Ripples —'))).toBe(true);
  });

  it('wires Post-Defeat Dispositions into Sledge Kovac victory & Hub Patrol and adapts Detective Nora Halloway aftermath', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.civilian.alias = 'Red Verdict';
    commitInitialMotivation(state, 'own_justice', 'vigilante');

    // Defeat Sledge -> Kill him -> Nora Halloway reacts immediately to the body in ch1_gray_aftermath
    state = await transitionToSceneAsync(state, 'ch1_sledge_victory', false);
    const killSledge = registry.ch1_sledge_victory.choices!.find(
      (c) => c.id === 'post_defeat_sledge_kovac_kill',
    )!;
    state = await executeChoiceAsync(state, killSledge, false);
    expect(state.currentSceneId).toBe('ch1_gray_aftermath');
    expect(state.flags['killed_sledge_kovac']).toBe(true);
    expect(
      registry.ch1_gray_aftermath
        .paragraphs(state)
        .some((p) => p.includes('you ended him')),
    ).toBe(true);

    // Hub Patrol Victory exposes Spare / Arrest / Threaten / Kill (no Rob)
    state = await transitionToSceneAsync(state, 'hub_patrol_win', false);
    const patrolChoices = registry.hub_patrol_win.choices!;
    expect(patrolChoices.map((c) => c.id)).toContain('post_defeat_ironjack_raider_spare');
    expect(patrolChoices.map((c) => c.id)).toContain('post_defeat_ironjack_raider_arrest');
    expect(patrolChoices.map((c) => c.id)).toContain('post_defeat_ironjack_raider_threaten');
    expect(patrolChoices.map((c) => c.id)).toContain('post_defeat_ironjack_raider_kill');
  });

  it('enforces Armory multi-weapon arsenal, permit-free bows, duplicate-buy blocking, and bow-only Workshop arrow crafting', () => {
    const state = createInitialGameState();
    state.money = 2000;
    state.resourcePoints = 20;
    state.attributes.intelligence = 20;
    state.skills.engineering = 20;

    // Permit-free bow works without firearm permit; handgun still requires permit
    expect(buyArmoryItem(state, 'compact_pistol').ok).toBe(false);
    const buyBow = buyArmoryItem(state, 'compound_bow');
    expect(buyBow.ok).toBe(true);
    expect(state.rangedWeapon?.id).toBe('compound_bow');
    expect(state.rangedWeapon?.rangedClass).toBe('bow');

    // Cannot repurchase an already-owned weapon
    expect(buyArmoryItem(state, 'compound_bow').ok).toBe(false);

    // Bow-only Workshop recipe is available and succeeds
    const craftArrows = craftRecipe(state, 'craft_tactical_arrows');
    expect(craftArrows.ok).toBe(true);
    expect(state.flags['crafted_tactical_arrows']).toBe(true);

    // Buying a second ranged weapon expands the owned ranged arsenal without losing the bow
    const buyCrossbow = buyArmoryItem(state, 'combat_crossbow');
    expect(buyCrossbow.ok).toBe(true);
    expect(buyCrossbow.message).toContain('2 owned');
    expect(state.rangedWeapon?.id).toBe('combat_crossbow');
    expect(state.ownedRangedWeapons?.map((w) => w.id)).toEqual(['compound_bow', 'combat_crossbow']);

    // Melee multi-weapon arsenal & duplicate blocking
    expect(buyArmoryItem(state, 'blackjack').ok).toBe(true);
    expect(buyArmoryItem(state, 'blackjack').ok).toBe(false);
    const addKatana = buyArmoryItem(state, 'monofilament_sword');
    expect(addKatana.ok).toBe(true);
    expect(addKatana.message).toContain('2 owned');
    expect(state.meleeWeapon?.id).toBe('monofilament_sword');
    expect(state.ownedMeleeWeapons?.map((w) => w.id)).toEqual(['blackjack', 'monofilament_sword']);
  });

  it('surfaces Photographic Memory & cognitive/sensory utility reactivity in Prologue and Chapter 1', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.powerOrigin = 'mental';
    state.powers.hasPhotoMemory = true;
    state.powers.purchasedIds = ['photo_memory'];

    // Prologue First Night awakening beat
    expect(registry.prologue_first_night.paragraphs(state).join('\n')).toContain('high-resolution stills');

    // Prologue Night Test tactical utility outplay
    state = await transitionToSceneAsync(state, 'prologue_night_test', false);
    expect(registry.prologue_night_test.paragraphs(state).join('\n')).toContain('photographic recall');
    const outplay = registry.prologue_night_test.choices!.find(
      (c) => c.id === 'night_test_utility_outplay',
    )!;
    expect(outplay.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, outplay, false);
    expect(state.flags['prologue_utility_read']).toBe(true);
    expect(state.currentSceneId).toBe('prologue_home');

    // Chapter 1 Bodega precision disarm & Sledge tactical read
    state = await transitionToSceneAsync(state, 'ch1_bodega_dilemma', false);
    expect(registry.ch1_bodega_dilemma.paragraphs(state).join('\n')).toContain('St. Jude Dialysis');
    const bodegaPrecise = registry.ch1_bodega_dilemma.choices!.find(
      (c) => c.id === 'bodega_utility_precision',
    )!;
    state = await executeChoiceAsync(state, bodegaPrecise, false);
    expect(state.flags['ch1_spared_toby']).toBe(true);
    expect(state.currentSceneId).toBe('ch1_sledge_standoff');

    const sledgeEdge = registry.ch1_sledge_standoff.choices!.find(
      (c) => c.id === 'sledge_utility_edge',
    )!;
    expect(sledgeEdge.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, sledgeEdge, false);
    expect(state.flags['sledge_utility_read']).toBe(true);
    expect(state.currentSceneId).toBe('ch1_sledge_combat');
    expect(state.activeCombat!.enemyHp).toBeLessThan(state.activeCombat!.enemyMaxHp);
  });

  it('guarantees zero selectable self-looping choices across all Act I story chapters (Prologue, Ch.1, Ch.2, Ch.3)', async () => {
    const registry = await loadAllScenes();
    const storyIds = [
      ...CHAPTER_CHUNKS.prologue.sceneIds,
      ...CHAPTER_CHUNKS.chapter1.sceneIds,
      ...CHAPTER_CHUNKS.chapter2.sceneIds,
      ...CHAPTER_CHUNKS.chapter3.sceneIds,
    ];
    const probe = createInitialGameState();
    probe.powerOrigin = 'mental';
    probe.powers.hasPhotoMemory = true;
    probe.powers.purchasedIds = ['photo_memory'];

    for (const sceneId of storyIds) {
      const scene = registry[sceneId];
      for (const choice of scene.choices ?? []) {
        const selectable = choice.selectable ? choice.selectable(probe) : true;
        if (!selectable) continue; // disabled placeholders (e.g. Act II Coming Soon) are not selectable
        const nextId =
          typeof choice.nextSceneId === 'function' ? choice.nextSceneId(probe) : choice.nextSceneId;
        expect(nextId, `Self-loop choice "${choice.id}" in "${sceneId}"`).not.toBe(sceneId);
      }
    }
  });
});
