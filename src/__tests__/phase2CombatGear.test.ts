import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import {
  buyArmoryItem,
  craftRecipe,
  repairWorkshopSystem,
  runWorkshopExperiment,
  sellOldArmoryVest,
} from '../engine/hubEngine';
import {
  getAvailableCombatActions,
  resolveCombatTurn,
  startCombatEncounter,
} from '../engine/combat';
import { getOwnedMeleeWeapons, getOwnedRangedWeapons } from '../data/gear';

describe('Phase 2: Multi-Weapon Arsenal, Back-Room Armory, Workshop R&D & 14 Combat Maneuvers', () => {
  it('supports Multi-Weapon Owned Arsenal, Back-Room trust/stat gating, Helmet stacking, and Kevlar trade-in', () => {
    const state = createInitialGameState();
    state.money = 30000;
    state.hasWeaponPermit = true;
    state.attributes.strength = 25;
    state.skills.fighting = 20;
    state.skills.marksmanship = 25;

    // Back-room items blocked below trust 60
    state.relationships.armoryDealer = 50;
    expect(buyArmoryItem(state, 'desert_eagle').ok).toBe(false);

    // Buying front-counter weapons builds trust and adds to Owned Arsenal (keeping both!)
    expect(buyArmoryItem(state, 'blackjack').ok).toBe(true);
    expect(buyArmoryItem(state, 'monofilament_sword').ok).toBe(true);
    expect(buyArmoryItem(state, 'monofilament_sword').ok).toBe(false); // duplicate blocked
    expect(getOwnedMeleeWeapons(state).map((w) => w.id)).toEqual([
      'blackjack',
      'monofilament_sword',
    ]);

    expect(buyArmoryItem(state, 'compound_bow').ok).toBe(true);
    expect(buyArmoryItem(state, 'compact_pistol').ok).toBe(true);
    expect(getOwnedRangedWeapons(state).map((w) => w.id)).toEqual([
      'compound_bow',
      'compact_pistol',
    ]);

    // Back-room now unlocked (>= 60 trust)
    expect(state.relationships.armoryDealer).toBeGreaterThanOrEqual(60);
    expect(buyArmoryItem(state, 'barrett_50').ok).toBe(true);
    expect(buyArmoryItem(state, 'browning_m2').ok).toBe(true);
    expect(getOwnedRangedWeapons(state)).toHaveLength(4);

    // Combat Helmet (+5) stacks cleanly with Ballistic Kevlar (+10); trade-in refunds $300 to upgrade to Interceptor (+20)
    expect(buyArmoryItem(state, 'kevlar_jacket').ok).toBe(true);
    expect(buyArmoryItem(state, 'combat_helmet').ok).toBe(true);
    expect(state.powers.armorStrength).toBe(15);
    expect(state.wearingHelmet).toBe(true);
    expect(buyArmoryItem(state, 'interceptor_armor').ok).toBe(false); // must trade in first

    const moneyBeforeTrade = state.money;
    const trade = sellOldArmoryVest(state);
    expect(trade.ok).toBe(true);
    expect(state.money).toBe(moneyBeforeTrade + 300);
    expect(state.powers.armorStrength).toBe(5); // helmet remains!

    expect(buyArmoryItem(state, 'interceptor_armor').ok).toBe(true);
    expect(state.powers.armorStrength).toBe(25); // 5 helmet + 20 interceptor

    // All owned weapons appear in flat ChoiceScript CombatView list!
    startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
    });
    const actionIds = getAvailableCombatActions(state).map((a) => a.id);
    expect(actionIds).toContain('attack_melee_weapon:blackjack');
    expect(actionIds).toContain('attack_melee_weapon:monofilament_sword');
    expect(actionIds).toContain('attack_ranged_weapon:compound_bow');
    expect(actionIds).toContain('attack_ranged_weapon:barrett_50');
    expect(actionIds).toContain('attack_ranged_weapon:browning_m2');
  });

  it('crafts mobility systems, 5 specialty arrows, hi-tech weapons, and handles Experimental R&D degradation + repair', () => {
    const state = createInitialGameState();
    state.attributes.intelligence = 55;
    state.skills.engineering = 45;
    state.resourcePoints = 400;
    state.money = 5000;

    // Craft Flight & Wall-Climb
    expect(craftRecipe(state, 'craft_wall_crawl_system').ok).toBe(true);
    expect(state.powers.hasWallClimb).toBe(true);
    expect(craftRecipe(state, 'craft_flight_system').ok).toBe(true);
    expect(state.powers.hasFlight).toBe(true);

    // Craft Costume Weave & HF Saber & Arm Gauss Rifle
    expect(craftRecipe(state, 'craft_costume_weave_20').ok).toBe(true);
    expect(state.powers.armorStrength).toBe(20);
    expect(craftRecipe(state, 'craft_hf_saber').ok).toBe(true);
    expect(getOwnedMeleeWeapons(state).some((w) => w.id === 'hf_saber')).toBe(true);
    expect(craftRecipe(state, 'craft_arm_gauss').ok).toBe(true);
    expect(state.powers.rayDamage).toBe(30);

    // Own a bow -> craft all 5 specialty arrows
    expect(buyArmoryItem(state, 'compound_bow').ok).toBe(true);
    expect(craftRecipe(state, 'craft_arrows_perforating').ok).toBe(true);
    expect(craftRecipe(state, 'craft_arrows_incendiary').ok).toBe(true);
    expect(craftRecipe(state, 'craft_arrows_cryo').ok).toBe(true);
    expect(craftRecipe(state, 'craft_arrows_exploding').ok).toBe(true);
    expect(craftRecipe(state, 'craft_arrows_stun').ok).toBe(true);
    expect(state.craftedArrowTypes).toHaveLength(5);

    // Experimental R&D: Safe succeeds cleanly, while Ultra-Experimental with low INT+Eng degrades armor until repaired!
    const safeRes = runWorkshopExperiment(state, 'armor', 'safe');
    expect(safeRes.ok).toBe(true);
    expect(safeRes.succeeded).toBe(true);
    expect(state.powers.armorStrength).toBe(24);

    // Drop INT+Eng low so Ultra-Experimental fails and degrades Armor by -16
    state.attributes.intelligence = 20;
    state.skills.engineering = 20;
    const failRes = runWorkshopExperiment(state, 'armor', 'ultra');
    expect(failRes.ok).toBe(true);
    expect(failRes.succeeded).toBe(false);
    expect(state.powers.armorStrength).toBe(8);
    expect(state.workshopRd?.armorPenalty).toBe(16);

    // Repair restores all 16 degraded Armor points cleanly!
    const repairRes = repairWorkshopSystem(state, 'armor');
    expect(repairRes.ok).toBe(true);
    expect(state.powers.armorStrength).toBe(24);
    expect(state.workshopRd?.armorPenalty).toBe(0);
  });

  it('executes advanced maneuvers with 2–3 round cooldowns, extra free turns, and full Time Rewind rollback', () => {
    const state = createInitialGameState();
    state.attributes.strength = 68;
    state.attributes.agility = 35;
    state.attributes.endurance = 40;
    state.maxHp = 160;
    state.hp = 160;
    state.attributes.psyche = 50;
    state.skills.fighting = 60;
    state.skills.marksmanship = 45;
    state.powers.armorStrength = 20;
    state.powers.hasFlight = true;
    state.powers.hasWallClimb = true;
    state.powers.hasTeleport = true;
    state.powers.hasTelepathy = true;
    state.powers.hasEmotionManipulation = true;
    state.powers.hasTelekinesis = true;
    state.powers.hasTimeRewind = true;
    state.powers.speedMultiplier = 4;
    state.rangedWeapon = {
      id: 'compound_bow',
      name: 'tactical compound bow',
      damageBonus: 12,
      kind: 'ranged',
      rangedClass: 'bow',
      ammoLabel: 'arrow',
    };
    state.craftedArrowTypes = ['perforating', 'stun'];

    startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
    });
    // Inflate Sledge HP so we can test multiple maneuvers in one duel
    state.activeCombat!.enemyHp = 800;
    state.activeCombat!.enemyMaxHp = 800;
    const origStr = state.activeCombat!.enemyStrength;

    // Round 1: Teleport Ambush grants extra free turn (player takes 0 HP damage) + sets 3r CD
    const hpBeforeTp = state.hp;
    expect(resolveCombatTurn(state, 'maneuver_teleport_ambush').status).toBe('ongoing');
    expect(state.hp).toBe(hpBeforeTp);
    expect(state.activeCombat!.maneuverCooldowns?.['maneuver_teleport_ambush']).toBe(3);

    // Round 2: Thunderclap (STR > 60, Round >= 2) halves enemy stats + extra free turn + 3r CD
    expect(resolveCombatTurn(state, 'maneuver_thunderclap').status).toBe('ongoing');
    expect(state.activeCombat!.enemyStrength).toBe(Math.max(4, Math.floor(origStr * 0.5)));
    expect(state.activeCombat!.maneuverCooldowns?.['maneuver_thunderclap']).toBe(3);

    // Time Rewind completely rolls back Thunderclap's stat halving AND cooldown!
    expect(resolveCombatTurn(state, 'use_time_rewind').status).toBe('ongoing');
    expect(state.activeCombat!.enemyStrength).toBe(origStr);
    expect(state.activeCombat!.maneuverCooldowns?.['maneuver_thunderclap']).toBeUndefined();

    // Test Specialty Arrow (Perforating & Stun), Emotion Enrage, Brain Overload, Grapple, and TK Finisher
    expect(resolveCombatTurn(state, 'attack_bow_arrow:perforating').status).toBe('ongoing');
    expect(resolveCombatTurn(state, 'maneuver_emotion_enrage').status).toBe('ongoing');
    expect(state.activeCombat!.enemyEnragedRounds).toBeGreaterThan(0);

    const hpBeforeOverload = state.hp;
    expect(resolveCombatTurn(state, 'maneuver_telepathy_overload').status).toBe('ongoing');
    expect(state.hp).toBe(hpBeforeOverload); // free turn!
    expect(state.activeCombat!.maneuverCooldowns?.['maneuver_telepathy_overload']).toBe(3);

    expect(resolveCombatTurn(state, 'maneuver_grapple').status).toBe('ongoing');
    expect(resolveCombatTurn(state, 'maneuver_speed_ranged').status).toBe('ongoing');

    // Weaken enemy below PSY/3 threshold -> Telekinetic Instant Finisher ends fight immediately
    state.activeCombat!.enemyHp = 4;
    state.activeCombat!.enemyArmor = 2;
    const tkFinish = resolveCombatTurn(state, 'maneuver_tk_finisher');
    expect(tkFinish.status).toBe('victory');
  });

  it('applies moderate realistic Vampiric Drain (50% vs sealed Arc-Suit & light counter-strike on touch miss)', () => {
    const state = createInitialGameState();
    state.attributes.endurance = 30;
    state.maxHp = 120;
    state.hp = 60;
    state.skills.fighting = 40;
    state.skills.marksmanship = 40;
    state.powers.vampiricTouchName = 'vital drain touch';
    state.powers.vampiricTouchDamage = 40;

    // Against sealed mechanical Ines Arc-Suit -> 50% siphon dampening logged
    startCombatEncounter(state, {
      enemyId: 'ines_arc_suit',
      victorySceneId: 'ch3_annex_ines_down',
      defeatSceneId: 'ch3_annex_defeat',
    });
    expect(state.activeCombat!.isSealedOrMechanical).toBe(true);
    expect(resolveCombatTurn(state, 'attack_vampiric_touch').status).toBe('ongoing');
    expect(
      state.activeCombat!.combatLog.some((line) => line.includes('sealed plating dampens the siphon by 50%')),
    ).toBe(true);

    // Missed point-blank Vampiric Touch triggers a light counter-strike
    const missState = createInitialGameState();
    missState.attributes.endurance = 30;
    missState.maxHp = 120;
    missState.hp = 100;
    missState.skills.fighting = 1; // guaranteed miss vs Sledge
    missState.powers.vampiricTouchName = 'vital drain touch';
    missState.powers.vampiricTouchDamage = 40;
    startCombatEncounter(missState, {
      enemyId: 'sledge_kovac',
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
    });
    expect(resolveCombatTurn(missState, 'attack_vampiric_touch').status).toBe('ongoing');
    expect(
      missState.activeCombat!.combatLog.some((line) =>
        line.includes('punishes the missed grab with a sharp counter-strike'),
      ),
    ).toBe(true);
  });
});
