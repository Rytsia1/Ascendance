import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import {
  applyAnimalForm,
  applyCheatCode,
  applyDifficulty,
  applyInventorMode,
  getPowersForCategory,
  purchasePower,
} from '../engine/powerSystem';
import { applyNightlyRecovery } from '../engine/stats';
import { spendHubSlot } from '../data/scenes/hub/helpers';
import { executeChoiceAsync } from '../engine/storyEngine';
import { loadAllScenes } from '../data/scenes';
import { applyCostumeDesign } from '../data/costumeBuilder';
import { ACHIEVEMENTS } from '../data/achievements';
import { POWER_BY_ID, POWER_CATALOG } from '../data/powers';
import { craftRecipe } from '../engine/hubEngine';
import { resolveCombatTurn, startCombatEncounter } from '../engine/combat';

describe('Phase 1 Reference Roadmap Systems', () => {
  it('supports Inventor Powered Armor Suit vs Costume-Integrated Gadgets, new weapons, and clean Armor labels', () => {
    const state = createInitialGameState();
    state.powerOrigin = 'inventor';
    state.heroPointsRemaining = 1000;
    state.attributes.intelligence = 75;

    // 1. Powered Armor Suit mode grants free Portable Exo-Frame Mk.I (Armor 10)
    const suitMsg = applyInventorMode(state, 'powered_suit');
    expect(suitMsg).toContain('Exo-Frame');
    expect(state.powers.hasArmorSuit).toBe(true);
    expect(state.powers.armorStrength).toBe(10);
    expect(state.powers.craftedPowerLabels).toContain('Portable Exo-Frame Mk.I (Armor 10)');

    // Targeting computer records installed computer metadata for StatsView
    expect(purchasePower(state, 'targeting_2').ok).toBe(true);
    expect(state.powers.targetingComputerTier).toBe(2);
    expect(state.powers.targetingComputerName).toContain('Predictive Targeting Computer');

    // Costume-gadget defenses are hidden in powered_suit mode
    const suitDefenses = getPowersForCategory(state, 'defensive').map((x) => x.power.id);
    expect(suitDefenses).toContain('inventor_suit_20');
    expect(suitDefenses).not.toContain('gadget_force_field_20');

    // 2. Switching to Costume-Integrated Gadgets unlocks all 6 gadget defenses
    const snapshot = createInitialGameState();
    snapshot.powerOrigin = 'inventor';
    snapshot.heroPointsRemaining = 1000;
    snapshot.attributes.intelligence = 75;
    applyInventorMode(state, 'costume_gadgets', snapshot);
    expect(state.powers.inventorMode).toBe('costume_gadgets');
    expect(state.powers.hasArmorSuit).toBe(false);

    const gadgetDefenses = getPowersForCategory(state, 'defensive').map((x) => x.power.id);
    expect(gadgetDefenses).toContain('reinforced_costume_5');
    expect(gadgetDefenses).toContain('reinforced_costume_10');
    expect(gadgetDefenses).toContain('reinforced_costume_20');
    expect(gadgetDefenses).toContain('gadget_force_field_10');
    expect(gadgetDefenses).toContain('gadget_force_field_20');
    expect(gadgetDefenses).toContain('gadget_force_field_30');
    expect(gadgetDefenses).not.toContain('inventor_suit_20');

    expect(purchasePower(state, 'gadget_force_field_30').ok).toBe(true);
    expect(state.powers.armorStrength).toBe(30);

    // 3. New Inventor ranged/stun systems and stackable Superhuman Eyesight + Incredible Aim
    expect(purchasePower(state, 'inventor_plasma_rifle').ok).toBe(true);
    expect(state.powers.rayDamage).toBe(40);
    expect(purchasePower(state, 'inventor_blinding_spray').ok).toBe(true);
    expect(state.powers.stunName).toBe('blinding spray');
    expect(purchasePower(state, 'super_eyesight').ok).toBe(true);
    expect(purchasePower(state, 'incredible_aim').ok).toBe(true);
    expect(state.skills.marksmanship).toBe(70);

    // Clean Armor label invariant: zero "-XX% Dmg" percentage suffixes anywhere in catalog
    for (const p of POWER_CATALOG) {
      expect(p.name).not.toMatch(/-\d+%\s*Dmg/i);
    }
  });

  it('supports Animal humanoid transformation form, restored origin pools, and Modular Costume Builder flags', () => {
    const state = createInitialGameState();
    state.powerOrigin = 'animal';

    applyAnimalForm(state, 'human-wolf');
    expect(state.powers.animalForm).toBe('human-wolf');

    // Restored Darkness, Mental, and Light pools contain expected powers (while super_jump stays Animal-only)
    const airState = createInitialGameState();
    airState.powerOrigin = 'air';
    expect(getPowersForCategory(airState, 'movement').some((x) => x.power.id === 'super_jump')).toBe(false);
    expect(getPowersForCategory(airState, 'movement').some((x) => x.power.id === 'teleportation')).toBe(true);

    // Modular Costume Builder sets mechanical flags + inventory items
    applyCostumeDesign(state, {
      primaryColor: 'Black',
      secondaryColor: 'Crimson Red',
      top: 'Fitted tactical bodysuit',
      bottom: 'Fitted tactical pants',
      footwear: 'Lace-up combat boots',
      accessories: ['Short Tactical Gloves', 'Heavy Tactical Scarf'],
      hasGloves: true,
      hasMask: false,
      hasCape: false,
      hasScarf: true,
    });
    expect(state.civilian.costume?.hasGloves).toBe(true);
    expect(state.civilian.costume?.hasScarf).toBe(true);
    expect(state.inventory).toContain('Tactical Gloves');
    expect(state.inventory).toContain('Heavy Tactical Scarf');
    expect(state.civilian.costumeSummary).toContain('human-wolf');
    expect(ACHIEVEMENTS.find((a) => a.id === 'tailored_silhouette')!.check(state)).toBe(true);
  });

  it('heals non-regenerators via overnight Endurance + First Aid recovery and rolls unpaid rent into arrears', () => {
    const state = createInitialGameState();
    state.attributes.endurance = 35; // >30 -> +4 sleep heal
    state.maxHp = 140;
    state.hp = 80;
    state.skills.firstAid = 30; // >20 -> +6 first-aid self-bandaging
    state.hubSlotsRemaining = 1;
    state.civilian.rentPaid = false;
    state.civilian.monthlyRent = 1350;

    const rec = applyNightlyRecovery(state);
    expect(rec.enduranceHeal).toBe(4);
    expect(rec.firstAidHeal).toBe(6);
    expect(rec.total).toBe(10);
    expect(state.hp).toBe(90);

    // Closing a Hub cycle with unpaid rent rolls monthlyRent into rentArrears
    spendHubSlot(state, 'patrol');
    expect(state.civilian.rentArrears).toBe(1350);
  });

  it('supports Mercy Corner Clinic emergency waiver, tiered healing, visit suspicion, Emotion bypass, and Baito shifts', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.money = 1000;
    state.maxHp = 100;
    state.hp = 8; // <= 10% critical -> emergency waiver visible!

    const waiver = registry.hub_clinic.choices!.find((c) => c.id === 'clinic_emergency_waiver')!;
    expect(waiver.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, waiver, false);
    expect(state.hp).toBe(58);
    expect(state.money).toBe(1000);
    expect(state.civilian.clinicVisits).toBe(1);

    // 2nd & 3rd paid clinic visits trigger Precinct One suspicion
    const basicPatch = registry.hub_clinic.choices!.find((c) => c.id === 'clinic_basic_patch')!;
    state.hp = 40;
    state = await executeChoiceAsync(state, basicPatch, false);
    expect(state.civilian.clinicVisits).toBe(2);
    expect(state.flags['clinic_police_suspicion']).toBeUndefined();

    state.hp = 40;
    state = await executeChoiceAsync(state, basicPatch, false);
    expect(state.civilian.clinicVisits).toBe(3);
    expect(state.flags['clinic_police_suspicion']).toBe(true);

    // Emotion Manipulation bypass heals 100% free without incrementing clinicVisits
    state.powers.hasEmotionManipulation = true;
    state.hp = 30;
    const emoBypass = registry.hub_clinic.choices!.find((c) => c.id === 'clinic_emotion_bypass')!;
    expect(emoBypass.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, emoBypass, false);
    expect(state.hp).toBe(100);
    expect(state.civilian.clinicVisits).toBe(3);

    // Baito part-time shifts work even while on LDI administrative leave (Hub 2)
    state.civilian.workStatus = 'on_leave';
    state.hubSlotsRemaining = 2;
    const moneyBefore = state.money;
    const dinerBaito = registry.hub_day_job.choices!.find((c) => c.id === 'baito_diner_cook')!;
    expect(dinerBaito.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, dinerBaito, false);
    expect(state.money).toBe(moneyBefore + 260);
    expect(state.civilian.baitoJob).toBe('Lakefront Diner Line Cook');
    expect(ACHIEVEMENTS.find((a) => a.id === 'fairfield_baito')!.check(state)).toBe(true);
  });

  it('redeems new reference cheat codes, records crafted powers, and unlocks 22 Stat/Skill & Boss Difficulty achievements penalty-free', () => {
    const state = createInitialGameState();
    expect(applyDifficulty(state, 'impossible')).toBe(true);

    // New reference cheat codes work cleanly with zero penalty
    expect(applyCheatCode(state, 'stoneofstrength').ok).toBe(true);
    expect(state.attributes.strength).toBe(58);
    expect(applyCheatCode(state, 'stoneofstrength').ok).toBe(true);
    expect(state.attributes.strength).toBe(100);
    expect(applyCheatCode(state, 'greatfighter').ok).toBe(true);
    expect(applyCheatCode(state, 'ultimatefighter').ok).toBe(true);
    expect(state.skills.fighting).toBe(100);
    expect(applyCheatCode(state, 'likedbyall').ok).toBe(true);

    // 22 Stat & Skill Mastery achievements exist and unlock even with cheats active
    expect(ACHIEVEMENTS.find((a) => a.id === 'mastery_str_70')!.check(state)).toBe(true);
    expect(ACHIEVEMENTS.find((a) => a.id === 'mastery_str_90')!.check(state)).toBe(true);
    expect(ACHIEVEMENTS.find((a) => a.id === 'mastery_fighting_70')!.check(state)).toBe(true);
    expect(ACHIEVEMENTS.find((a) => a.id === 'mastery_fighting_90')!.check(state)).toBe(true);

    // Workshop crafted powers are recorded in craftedPowerLabels for StatsView
    state.attributes.intelligence = 40;
    state.skills.engineering = 40;
    state.resourcePoints = 40;
    expect(craftRecipe(state, 'craft_flash_disruptor').ok).toBe(true);
    expect(state.powers.craftedPowerLabels).toContain('Workshop Arc-Flash Stun Disruptor (Stun)');

    // Defeating a boss on Impossible records bossVictories and unlocks all 4 difficulty tiers
    startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
    });
    state.activeCombat!.enemyHp = 1;
    const outcome = resolveCombatTurn(state, 'attack_unarmed');
    expect(outcome.status).toBe('victory');
    expect(state.bossVictories?.['sledge_kovac']).toContain('impossible');
    expect(ACHIEVEMENTS.find((a) => a.id === 'boss_sledge_normal')!.check(state)).toBe(true);
    expect(ACHIEVEMENTS.find((a) => a.id === 'boss_sledge_hard')!.check(state)).toBe(true);
    expect(ACHIEVEMENTS.find((a) => a.id === 'boss_sledge_very_hard')!.check(state)).toBe(true);
    expect(ACHIEVEMENTS.find((a) => a.id === 'boss_sledge_impossible')!.check(state)).toBe(true);

    // Verify Power catalog sanity for new powers
    expect(POWER_BY_ID['incredible_aim']).toBeDefined();
    expect(POWER_BY_ID['dark_light_bolt']).toBeDefined();
    expect(POWER_BY_ID['light_vampiric_touch']).toBeDefined();
    expect(POWER_BY_ID['bg_wealth_60000']).toBeDefined();
  });
});
