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
import { createInitialGameState } from '../engine/initialState';
import { executeChoiceAsync, transitionToSceneAsync } from '../engine/storyEngine';
import { ENEMIES } from '../data/enemies';
import { getDeceasedFamilyMembers, getLivingFamilyMembers } from '../engine/stats';

describe('Ascendance Story Graph Integrity, Dynamic Lazy Loading & End-to-End Flow', () => {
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

  it('traverses full 5-Beat Interactive Origin (mixed family combo), Emergent Hero Ch.1, Hub Family Visit & Summary', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();

    // Setup
    state = await executeChoiceAsync(state, registry.title_screen.choices![0], false);
    expect(state.currentSceneId).toBe('identity_name');

    state.civilian.firstName = 'Jordan';
    state.civilian.surname = 'Voss';
    state = await transitionToSceneAsync(state, 'identity_pronouns', false);
    state = await executeChoiceAsync(state, registry.identity_pronouns.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_childhood_sky');

    // Beat 1: Childhood neighborhood (South Docks)
    state = await executeChoiceAsync(state, registry.prologue_childhood_sky.choices![0], false);
    expect(state.childhoodBackground).toBe('south_docks');
    expect(state.currentSceneId).toBe('prologue_family_joshua');

    // Beat 2: Individual family choices (Joshua deceased, Amanda alive, Brian deceased, Rosemary alive)
    state = await executeChoiceAsync(state, registry.prologue_family_joshua.choices![1], false);
    state = await executeChoiceAsync(state, registry.prologue_family_amanda.choices![0], false);
    state = await executeChoiceAsync(state, registry.prologue_family_brian.choices![2], false);
    state = await executeChoiceAsync(state, registry.prologue_family_rosemary.choices![0], false);

    expect(state.currentSceneId).toBe('prologue_civilian_life');
    expect(getLivingFamilyMembers(state).map((m) => m.id)).toEqual(['amanda', 'rosemary']);
    expect(getDeceasedFamilyMembers(state).map((m) => m.id)).toEqual(['joshua', 'brian']);

    // Beat 3: Occupation (Engineer) + Worldview (Trust UHA)
    state = await executeChoiceAsync(state, registry.prologue_civilian_life.choices![1], false);
    expect(state.currentSceneId).toBe('prologue_worldview');
    state = await executeChoiceAsync(state, registry.prologue_worldview.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_magliblirium');
    expect(state.alignmentPath).toBe('undecided'); // Not locked yet (+4 < 10)

    // Beat 4: Magliblirium -> Inventor origin -> Power Forge
    state = await executeChoiceAsync(state, registry.prologue_magliblirium.choices![9], false);
    expect(state.powerOrigin).toBe('inventor');
    expect(state.currentSceneId).toBe('prologue_power_forge');

    // Beat 5: Alias -> Costume -> 3-Month Time Skip
    state.civilian.alias = 'Arcforge';
    state.flags['finished_power_forge'] = true;
    state = await transitionToSceneAsync(state, 'prologue_costume', false);
    state = await executeChoiceAsync(state, registry.prologue_costume.choices![0], false);
    expect(state.currentSceneId).toBe('prologue_timeskip');
    state = await executeChoiceAsync(state, registry.prologue_timeskip.choices![0], false);
    expect(state.currentSceneId).toBe('ch1_start');
    expect(state.flags['completed_prologue']).toBe(true);
    expect(state.alignmentPath).toBe('undecided'); // 4 + 5 = 9, emerges in Chapter 1!

    // Chapter 1: Patrol + Bodega Hero Choice + Gray Aftermath Hero Choice
    state = await executeChoiceAsync(state, registry.ch1_start.choices![0], false);
    state = await transitionToSceneAsync(state, 'ch1_bodega_dilemma', false);
    state = await executeChoiceAsync(state, registry.ch1_bodega_dilemma.choices![0], false);
    expect(state.alignmentPath).toBe('hero'); // 9 + 8 = 17 -> Hero emerged!

    state = await transitionToSceneAsync(state, 'ch1_gray_aftermath', false);
    state = await executeChoiceAsync(state, registry.ch1_gray_aftermath.choices![0], false);
    expect(state.flags['ch1_completed_patrol']).toBe(true);
    expect(state.currentSceneId).toBe('ch1_morning_after');

    state = await executeChoiceAsync(state, registry.ch1_morning_after.choices![0], false);
    expect(state.currentSceneId).toBe('hub_main');
    expect(state.hubSlotsRemaining).toBe(3);

    // Hub Family Visit: Amanda & Rosemary visible; Joshua & Brian hidden
    state = await transitionToSceneAsync(state, 'hub_family', false);
    const familyChoices = registry.hub_family.choices!;
    const joshuaChoice = familyChoices.find((c) => c.id === 'family_visit_joshua')!;
    const amandaChoice = familyChoices.find((c) => c.id === 'family_visit_amanda')!;
    expect(joshuaChoice.visible!(state)).toBe(false);
    expect(amandaChoice.visible!(state)).toBe(true);

    const amandaBefore = state.family.amanda.relationship;
    state = await executeChoiceAsync(state, amandaChoice, false);
    expect(state.family.amanda.relationship).toBeGreaterThan(amandaBefore);
    expect(state.flags['visited_family_hub']).toBe(true);
    expect(state.unlockedAchievements).toContain('family_anchor');

    // Conclude Chapter 1
    state = await transitionToSceneAsync(state, 'ch1_end_summary', false);
    expect(state.flags['ch1_summary_reached']).toBe(true);
    expect(state.unlockedAchievements).toContain('ch1_complete');
  });

  it('supports Emergent Villain path, South Docks Crew, Workshop crafting & All-Deceased Family Memorial', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.powerOrigin = 'darkness';
    state.civilian.alias = 'Nightjar';
    state.attributes.intelligence = 35;
    state.skills.engineering = 35;

    // Mark all 4 family members deceased to verify memorial branch
    state.family.joshua = { alive: false, relationship: 0, lossCause: 'an accident' };
    state.family.amanda = { alive: false, relationship: 0, lossCause: 'an illness' };
    state.family.brian = { alive: false, relationship: 0, lossCause: 'a crash' };
    state.family.rosemary = { alive: false, relationship: 0, lossCause: 'a fire' };

    state = await transitionToSceneAsync(state, 'ch1_bodega_dilemma', false);
    const extort = registry.ch1_bodega_dilemma.choices!.find((c) => c.id === 'bodega_claim_cut')!;
    state = await executeChoiceAsync(state, extort, false);

    state = await transitionToSceneAsync(state, 'ch1_gray_aftermath', false);
    const keepCash = registry.ch1_gray_aftermath.choices!.find(
      (c) => c.id === 'aftermath_keep_all_cash',
    )!;
    state = await executeChoiceAsync(state, keepCash, false);
    expect(state.alignmentPath).toBe('villain'); // 8 + 8 = 16 -> Villain emerged!
    expect(state.money).toBeGreaterThanOrEqual(2100);

    state = await executeChoiceAsync(state, registry.ch1_morning_after.choices![0], false);
    expect(state.currentSceneId).toBe('hub_main');

    // Establish criminal crew in South Docks
    state = await transitionToSceneAsync(state, 'hub_operations', false);
    const salvageRing = registry.hub_operations.choices!.find((c) => c.id === 'op_salvage_ring')!;
    state = await executeChoiceAsync(state, salvageRing, false);
    expect(state.syndicate.active).toBe(true);
    expect(state.syndicate.mode).toBe('syndicate');
    expect(state.hubSlotsRemaining).toBe(2);

    // Heist lockup + craft armor upgrade
    state = await transitionToSceneAsync(state, 'hub_heist', false);
    const heistSmash = registry.hub_heist.choices!.find((c) => c.id === 'heist_smash')!;
    state = await executeChoiceAsync(state, heistSmash, false);
    expect(state.resourcePoints).toBeGreaterThanOrEqual(18);

    state = await transitionToSceneAsync(state, 'hub_workshop', false);
    const craftArmor = registry.hub_workshop.choices!.find(
      (c) => c.id === 'craft_upgrade_armor_plating',
    )!;
    state = await executeChoiceAsync(state, craftArmor, false);
    expect(state.flags['crafted_item']).toBe(true);

    // Visit memorial bench (since all 4 family members are deceased)
    state = await transitionToSceneAsync(state, 'hub_family', false);
    const memorialChoice = registry.hub_family.choices!.find(
      (c) => c.id === 'family_memorial_vigil',
    )!;
    expect(memorialChoice.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, memorialChoice, false);
    expect(state.flags['visited_family_hub']).toBe(true);

    expect(state.unlockedAchievements).toContain('emergent_villain');
    expect(state.unlockedAchievements).toContain('syndicate_founder');
    expect(state.unlockedAchievements).toContain('workshop_artificer');
  });
});
