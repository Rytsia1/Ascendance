import { describe, expect, it } from 'vitest';
import {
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
import { PROLOGUE_SCENES } from '../data/scenes/act1/prologue';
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

  it('enforces zero stat/path hints on all Prologue choices and renders all 10 first-night accidents', () => {
    for (const [id, scene] of Object.entries(PROLOGUE_SCENES)) {
      if (scene.choices) {
        for (const choice of scene.choices) {
          expect(
            choice.hint,
            `Prologue scene "${id}" choice "${choice.id}" must not expose stat/path hints`,
          ).toBeUndefined();
        }
      }
    }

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

  it('traverses full 6-section Prologue: Before (Home Type, Mixed NY/Household Family, 6 Jobs, First Night), Ch.1 & Hub', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();

    // Setup: Title -> Editorial Disclaimer -> Section 1 Morning -> Home Type -> Identity -> 6 Jobs
    state = await executeChoiceAsync(state, registry.title_screen.choices![0], false);
    expect(state.currentSceneId).toBe('story_disclaimer');
    state = await executeChoiceAsync(state, registry.story_disclaimer.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_morning');
    state = await executeChoiceAsync(state, registry.prologue_morning.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_home');

    // Pick Narrow Brick Rowhouse on Hollis St
    state = await executeChoiceAsync(state, registry.prologue_home.choices![1], false);
    expect(state.civilian.homeType).toBe('rowhouse_hollis');
    expect(state.currentSceneId).toBe('identity_name');

    state.civilian.firstName = 'Jordan';
    state.civilian.surname = 'Voss';
    state = await transitionToSceneAsync(state, 'identity_pronouns', false);
    state = await executeChoiceAsync(state, registry.identity_pronouns.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_occupation');

    // Pick Fairfield Transit Authority, Maintenance (transit_tech)
    state = await executeChoiceAsync(state, registry.prologue_occupation.choices![0], false);
    expect(state.civilian.occupation).toBe('transit_tech');
    expect(state.currentSceneId).toBe('prologue_family_joshua');

    // Mixed family: Joshua deceased, Amanda alive, Brian deceased, Rosemary alive
    state = await executeChoiceAsync(state, registry.prologue_family_joshua.choices![1], false);
    state = await executeChoiceAsync(state, registry.prologue_family_amanda.choices![0], false);
    state = await executeChoiceAsync(state, registry.prologue_family_brian.choices![1], false);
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
    expect(state.currentSceneId).toBe('prologue_need');

    // Need -> Commute -> Phone Buzz (Rosemary) -> Shift -> Stone Find -> Instinct -> Magliblirium
    state = await executeChoiceAsync(state, registry.prologue_need.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_commute');
    state = await executeChoiceAsync(state, registry.prologue_commute.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_commute_text');
    state = await executeChoiceAsync(state, registry.prologue_commute_text.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_shift');
    state = await executeChoiceAsync(state, registry.prologue_shift.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_stone_find');
    state = await executeChoiceAsync(state, registry.prologue_stone_find.choices![1], false);
    expect(state.currentSceneId).toBe('prologue_stone_instinct');
    state = await executeChoiceAsync(state, registry.prologue_stone_instinct.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_magliblirium');

    state = await executeChoiceAsync(state, registry.prologue_magliblirium.choices![9], false);
    expect(state.powerOrigin).toBe('inventor');
    expect(state.currentSceneId).toBe('prologue_power_forge');

    // Section 5: First Night (Rosemary is down the hall!) -> Fire Escape Motivation (Hero)
    state = await transitionToSceneAsync(state, 'prologue_first_night', false);
    expect(
      registry.prologue_first_night.paragraphs(state).some((p) => p.includes('Rosemary')),
    ).toBe(true);
    state = await executeChoiceAsync(state, registry.prologue_first_night.choices![1], false);
    expect(state.currentSceneId).toBe('prologue_fire_escape');
    state = await executeChoiceAsync(state, registry.prologue_fire_escape.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_timeskip');
    expect(state.alignment.startingMotivation).toBe('protect_fairfield');
    expect(state.alignment.trueAlignment).toBe('hero');

    // Section 6: Three Months Later -> Alias -> Costume (no_mask!) -> Hollis Street Coda -> Ch.1
    state = await executeChoiceAsync(state, registry.prologue_timeskip.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_alias');
    state.civilian.alias = 'Arcforge';
    state = await transitionToSceneAsync(state, 'prologue_costume', false);
    const noMaskChoice = registry.prologue_costume.choices!.find(
      (c) => c.id === 'costume_no_mask',
    )!;
    state = await executeChoiceAsync(state, noMaskChoice, false);
    expect(state.civilian.unmaskedIdentity).toBe(true);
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
    state = await executeChoiceAsync(state, registry.ch1_gray_aftermath.choices![0], false);
    expect(state.currentSceneId).toBe('ch1_morning_after');

    state = await executeChoiceAsync(state, registry.ch1_morning_after.choices![0], false);
    expect(state.currentSceneId).toBe('ch1_checkpoint');
    expect(state.alignment.lastCheckpointReport?.newTrue).toBe('hero');
    expect(state.alignment.publicPerception).toBe('hero');
    expect(state.alignment.uhaPerception).toBe('hero');
    expect(state.completedChapters).toContain('act1_ch1');

    state = await executeChoiceAsync(state, registry.ch1_checkpoint.choices![0], false);
    expect(state.currentSceneId).toBe('hub_main');
    expect(state.hubSlotsRemaining).toBe(3);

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

    // Checkpoint 1: Only 2 villain scenes so far (lead < 10 too) -> True Alignment HOLDS Hero,
    // while Citizens see Hero AND UHA/PD already brands Villain!
    state = await executeChoiceAsync(state, registry.ch1_morning_after.choices![0], false);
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

    // Organic callback when meeting Halloway in Hub
    state.hubSlotsRemaining = 3;
    state = await transitionToSceneAsync(state, 'hub_social', false);
    const meetHalloway = registry.hub_social.choices!.find((c) => c.id === 'social_halloway')!;
    state = await executeChoiceAsync(state, meetHalloway, false);
    expect(state.narrativeFeed.some((msg) => msg.includes('three dead seconds'))).toBe(true);
    expect(state.memories.find((m) => m.id === 'ch1_halloway_mind_fogged')?.calledBack).toBe(true);

    // Never visited living family -> ch1_end_summary silently records family neglect & renders Unseen Ripples
    state = await transitionToSceneAsync(state, 'ch1_end_summary', false);
    expect(state.memories.some((m) => m.id === 'ch1_neglected_living_family')).toBe(true);
    const endParagraphs = registry.ch1_end_summary.paragraphs(state);
    expect(endParagraphs.some((p) => p.startsWith('Unseen Ripples —'))).toBe(true);
  });
});
