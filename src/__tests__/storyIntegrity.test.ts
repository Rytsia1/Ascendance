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

describe('Story Graph Integrity, Dynamic Lazy Loading & End-to-End Flow', () => {
  it('loads only the requested chapter chunk on demand before loading others', async () => {
    resetSceneLoaderCache();
    expect(getLoadedChunkIds()).toEqual([]);

    const title = await ensureSceneLoaded('title_screen', { prefetchAdjacent: false });
    expect(title.id).toBe('title_screen');
    expect(getLoadedChunkIds()).toEqual(['setup']);
    expect(getLoadedScene('ch2_start')).toBeUndefined();

    const ch2 = await ensureSceneLoaded('ch2_start', { prefetchAdjacent: false });
    expect(ch2.id).toBe('ch2_start');
    expect(getLoadedChunkIds()).toContain('chapter2');
    expect(getLoadedChunkIds()).not.toContain('hub');
    expect(getLoadedScene('ch2_start')?.id).toBe('ch2_start');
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

  it('can traverse async from Title Screen through Prologue, Chapter 1, Hub, and Chapter 2 Epilogue', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();

    state = await executeChoiceAsync(state, registry.title_screen.choices![0], false);
    expect(state.currentSceneId).toBe('identity_name');

    state.civilian.firstName = 'Jordan';
    state.civilian.surname = 'Voss';
    state = await transitionToSceneAsync(state, 'identity_pronouns', false);
    state = await executeChoiceAsync(state, registry.identity_pronouns.choices![0], false);
    state = await executeChoiceAsync(state, registry.identity_occupation.choices![1], false);
    expect(state.currentSceneId).toBe('prologue_awakening');

    state = await executeChoiceAsync(state, registry.prologue_awakening.choices![9], false);
    expect(state.powerOrigin).toBe('inventor');
    expect(state.currentSceneId).toBe('prologue_power_forge');

    state.civilian.alias = 'Arcforge';
    state.flags['finished_power_forge'] = true;
    state = await transitionToSceneAsync(state, 'prologue_costume', false);
    state = await executeChoiceAsync(state, registry.prologue_costume.choices![0], false);
    state = await executeChoiceAsync(state, registry.prologue_mindset.choices![0], false);
    expect(state.currentSceneId).toBe('ch1_start');

    state = await transitionToSceneAsync(state, 'ch1_core_choice', false);
    state = await executeChoiceAsync(state, registry.ch1_core_choice.choices![0], false);
    expect(state.alignmentPath).toBe('hero');

    state = await executeChoiceAsync(state, registry.ch1_aftermath.choices![0], false);
    expect(state.currentSceneId).toBe('hub_main');
    expect(state.hubSlotsRemaining).toBe(3);

    state = await transitionToSceneAsync(state, 'ch2_climax_choice', false);
    state = await executeChoiceAsync(state, registry.ch2_climax_choice.choices![0], false);
    expect(state.currentSceneId).toBe('ch2_epilogue');
    expect(state.flags['pilot_completed']).toBe(true);
    expect(state.unlockedAchievements).toContain('pilot_complete');
  });

  it('runs a full Villain + Syndicate + Workshop + Heist + Warden Kestrel boss playthrough async', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.powerOrigin = 'darkness';
    state.civilian.alias = 'Umbra Lord';
    state.attributes.strength = 45;
    state.attributes.endurance = 40;
    state.attributes.intelligence = 35;
    state.skills.fighting = 55;
    state.skills.engineering = 35;
    state.maxHp = 160;
    state.hp = 160;
    state.powers.elementalWeaponName = 'dark scythe';
    state.powers.armorStrength = 20;

    state = await transitionToSceneAsync(state, 'ch1_core_choice', false);
    const villainChoice = registry.ch1_core_choice.choices!.find(
      (c) => c.id === 'choose_path_villain',
    )!;
    state = await executeChoiceAsync(state, villainChoice, false);
    expect(state.alignmentPath).toBe('villain');
    expect(state.money).toBeGreaterThanOrEqual(2800);

    state = await executeChoiceAsync(state, registry.ch1_aftermath.choices![0], false);
    expect(state.currentSceneId).toBe('hub_main');

    state = await transitionToSceneAsync(state, 'hub_operations', false);
    const techRingChoice = registry.hub_operations.choices!.find(
      (c) => c.id === 'op_tech_smuggling',
    )!;
    state = await executeChoiceAsync(state, techRingChoice, false);
    expect(state.syndicate.active).toBe(true);
    expect(state.syndicate.mode).toBe('syndicate');
    expect(state.hubSlotsRemaining).toBe(2);

    state = await transitionToSceneAsync(state, 'hub_heist', false);
    const heistChoice = registry.hub_heist.choices!.find((c) => c.id === 'heist_smash')!;
    state = await executeChoiceAsync(state, heistChoice, false);
    expect(state.hubSlotsRemaining).toBe(1);
    expect(state.resourcePoints).toBeGreaterThanOrEqual(18);

    state = await transitionToSceneAsync(state, 'hub_workshop', false);
    const craftArmor = registry.hub_workshop.choices!.find(
      (c) => c.id === 'craft_upgrade_armor_plating',
    )!;
    state = await executeChoiceAsync(state, craftArmor, false);
    expect(state.powers.armorStrength).toBe(28);
    expect(state.flags['crafted_item']).toBe(true);

    state = await transitionToSceneAsync(state, 'ch2_lab_confrontation', false);
    const engageBoss = registry.ch2_lab_confrontation.choices!.find(
      (c) => c.id === 'ch2_engage_boss',
    )!;
    state = await executeChoiceAsync(state, engageBoss, false);
    expect(state.currentSceneId).toBe('ch2_boss_combat_kestrel');
    expect(state.activeCombat?.enemyId).toBe('warden_kestrel');

    state = await transitionToSceneAsync(state, 'ch2_climax_choice', false);
    const claimCat = registry.ch2_climax_choice.choices!.find(
      (c) => c.id === 'climax_villain_claim',
    )!;
    state = await executeChoiceAsync(state, claimCat, false);
    expect(state.currentSceneId).toBe('ch2_epilogue');
    expect(state.syndicate.memberCount).toBe(12);
    expect(state.unlockedAchievements).toContain('syndicate_founder');
    expect(state.unlockedAchievements).toContain('workshop_artificer');
  });
});
