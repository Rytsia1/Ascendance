import { describe, expect, it } from 'vitest';
import { SCENE_REGISTRY } from '../data/scenes';
import { createInitialGameState } from '../engine/initialState';
import { executeChoice, transitionToScene } from '../engine/storyEngine';
import { ENEMIES } from '../data/enemies';

describe('Story Graph Integrity & End-to-End Flow', () => {
  it('ensures every static nextSceneId, combat target, and enemyId resolves cleanly', () => {
    const sampleState = createInitialGameState();

    for (const [id, scene] of Object.entries(SCENE_REGISTRY)) {
      expect(scene.id).toBe(id);
      expect(scene.paragraphs(sampleState).length).toBeGreaterThan(0);

      if (scene.choices) {
        for (const choice of scene.choices) {
          if (typeof choice.nextSceneId === 'string') {
            expect(
              SCENE_REGISTRY[choice.nextSceneId],
              `Broken choice target "${choice.nextSceneId}" in scene "${id}"`,
            ).toBeDefined();
          }
        }
      }

      if (scene.powerForgeNextSceneId) {
        expect(SCENE_REGISTRY[scene.powerForgeNextSceneId]).toBeDefined();
      }

      if (scene.combat) {
        expect(ENEMIES[scene.combat.enemyId]).toBeDefined();
        expect(SCENE_REGISTRY[scene.combat.victorySceneId]).toBeDefined();
        expect(SCENE_REGISTRY[scene.combat.defeatSceneId]).toBeDefined();
        if (scene.combat.parleySceneId) {
          expect(SCENE_REGISTRY[scene.combat.parleySceneId]).toBeDefined();
        }
      }
    }
  });

  it('can traverse from Title Screen through Prologue, Chapter 1, Hub, and Chapter 2 Epilogue', () => {
    let state = createInitialGameState();

    // Title -> Identity
    state = executeChoice(state, SCENE_REGISTRY.title_screen.choices![0], SCENE_REGISTRY, false);
    expect(state.currentSceneId).toBe('identity_name');

    // Submit names
    state.civilian.firstName = 'Jordan';
    state.civilian.surname = 'Voss';
    state = transitionToScene(state, 'identity_pronouns', SCENE_REGISTRY, false);
    state = executeChoice(state, SCENE_REGISTRY.identity_pronouns.choices![0], SCENE_REGISTRY, false);
    state = executeChoice(state, SCENE_REGISTRY.identity_occupation.choices![1], SCENE_REGISTRY, false);
    expect(state.currentSceneId).toBe('prologue_awakening');

    // Pick Inventor Origin -> Power Forge -> Alias -> Costume -> Mindset -> Chapter 1
    state = executeChoice(state, SCENE_REGISTRY.prologue_awakening.choices![9], SCENE_REGISTRY, false);
    expect(state.powerOrigin).toBe('inventor');
    expect(state.currentSceneId).toBe('prologue_power_forge');

    state.civilian.alias = 'Arcforge';
    state.flags['finished_power_forge'] = true;
    state = transitionToScene(state, 'prologue_costume', SCENE_REGISTRY, false);
    state = executeChoice(state, SCENE_REGISTRY.prologue_costume.choices![0], SCENE_REGISTRY, false);
    state = executeChoice(state, SCENE_REGISTRY.prologue_mindset.choices![0], SCENE_REGISTRY, false);
    expect(state.currentSceneId).toBe('ch1_start');

    // Advance Chapter 1 -> Moral Fork (Hero) -> Hub -> Chapter 2 -> Epilogue
    state = transitionToScene(state, 'ch1_core_choice', SCENE_REGISTRY, false);
    state = executeChoice(state, SCENE_REGISTRY.ch1_core_choice.choices![0], SCENE_REGISTRY, false);
    expect(state.alignmentPath).toBe('hero');

    state = executeChoice(state, SCENE_REGISTRY.ch1_aftermath.choices![0], SCENE_REGISTRY, false);
    expect(state.currentSceneId).toBe('hub_main');
    expect(state.hubSlotsRemaining).toBe(3);

    // Jump to Chapter 2 -> Climax -> Epilogue
    state = transitionToScene(state, 'ch2_climax_choice', SCENE_REGISTRY, false);
    state = executeChoice(state, SCENE_REGISTRY.ch2_climax_choice.choices![0], SCENE_REGISTRY, false);
    expect(state.currentSceneId).toBe('ch2_epilogue');
    expect(state.flags['pilot_completed']).toBe(true);
    expect(state.unlockedAchievements).toContain('pilot_complete');
  });

  it('runs a full Villain + Syndicate + Workshop + Heist + Warden Kestrel boss playthrough', () => {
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

    // Choose Villain Path at Chapter 1 Moral Fork
    state = transitionToScene(state, 'ch1_core_choice', SCENE_REGISTRY, false);
    const villainChoice = SCENE_REGISTRY.ch1_core_choice.choices!.find(
      (c) => c.id === 'choose_path_villain',
    )!;
    state = executeChoice(state, villainChoice, SCENE_REGISTRY, false);
    expect(state.alignmentPath).toBe('villain');
    expect(state.money).toBeGreaterThanOrEqual(2800);

    // Enter Hub (3 slots)
    state = executeChoice(state, SCENE_REGISTRY.ch1_aftermath.choices![0], SCENE_REGISTRY, false);
    expect(state.currentSceneId).toBe('hub_main');

    // Slot 1: Found Criminal Syndicate
    state = transitionToScene(state, 'hub_operations', SCENE_REGISTRY, false);
    const techRingChoice = SCENE_REGISTRY.hub_operations.choices!.find(
      (c) => c.id === 'op_tech_smuggling',
    )!;
    state = executeChoice(state, techRingChoice, SCENE_REGISTRY, false);
    expect(state.syndicate.active).toBe(true);
    expect(state.syndicate.mode).toBe('syndicate');
    expect(state.hubSlotsRemaining).toBe(2);

    // Slot 2: Midnight Heist
    state = transitionToScene(state, 'hub_heist', SCENE_REGISTRY, false);
    const heistChoice = SCENE_REGISTRY.hub_heist.choices!.find((c) => c.id === 'heist_smash')!;
    state = executeChoice(state, heistChoice, SCENE_REGISTRY, false);
    expect(state.hubSlotsRemaining).toBe(1);
    expect(state.resourcePoints).toBeGreaterThanOrEqual(18);

    // Free Workshop Craft (Armor Plating)
    state = transitionToScene(state, 'hub_workshop', SCENE_REGISTRY, false);
    const craftArmor = SCENE_REGISTRY.hub_workshop.choices!.find(
      (c) => c.id === 'craft_upgrade_armor_plating',
    )!;
    state = executeChoice(state, craftArmor, SCENE_REGISTRY, false);
    expect(state.powers.armorStrength).toBe(28);
    expect(state.flags['crafted_item']).toBe(true);

    // Enter Chapter 2 -> Lab -> Warden Kestrel Boss Combat
    state = transitionToScene(state, 'ch2_lab_confrontation', SCENE_REGISTRY, false);
    const engageBoss = SCENE_REGISTRY.ch2_lab_confrontation.choices!.find(
      (c) => c.id === 'ch2_engage_boss',
    )!;
    state = executeChoice(state, engageBoss, SCENE_REGISTRY, false);
    expect(state.currentSceneId).toBe('ch2_boss_combat_kestrel');
    expect(state.activeCombat?.enemyId).toBe('warden_kestrel');

    // Verify climax & epilogue
    state = transitionToScene(state, 'ch2_climax_choice', SCENE_REGISTRY, false);
    const claimCat = SCENE_REGISTRY.ch2_climax_choice.choices!.find(
      (c) => c.id === 'climax_villain_claim',
    )!;
    state = executeChoice(state, claimCat, SCENE_REGISTRY, false);
    expect(state.currentSceneId).toBe('ch2_epilogue');
    expect(state.syndicate.memberCount).toBe(12);
    expect(state.unlockedAchievements).toContain('syndicate_founder');
    expect(state.unlockedAchievements).toContain('workshop_artificer');
  });
});
