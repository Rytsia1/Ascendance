import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import { purchasePower } from '../engine/powerSystem';
import {
  buildPostDefeatChoices,
  evaluateHitQuality,
  getAvailableCombatActions,
  getEffectiveEnemyAgility,
  getEffectiveEnemyArmor,
  getPlayerAccuracyBonus,
  getPlayerDodgeScore,
  resolveCombatTurn,
  startCombatEncounter,
  validateCombatAction,
} from '../engine/combat';

describe('Turn-Based Tactical Combat Engine', () => {
  it('generates dynamic power actions and resolves melee/berserk/weak-point victory vs. Sledge Kovac', () => {
    const state = createInitialGameState();
    state.allForOneUnlocked = true;
    state.heroPointsRemaining = 1000;
    state.startingHeroPoints = 1000;

    purchasePower(state, 'str_40');
    purchasePower(state, 'end_40');
    purchasePower(state, 'combat_reflexes');
    purchasePower(state, 'fire_sword');
    purchasePower(state, 'berserk_rage');
    purchasePower(state, 'discover_weak_point');
    purchasePower(state, 'regen_extreme');

    startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      canSurrenderOrParley: true,
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
      parleySceneId: 'ch1_sledge_parley',
    });

    const actions = getAvailableCombatActions(state);
    const ids = actions.map((a) => a.id);
    expect(ids).toContain('attack_elemental_weapon');
    expect(ids).toContain('activate_berserk');
    expect(ids).toContain('analyze_weak_point');

    let outcome = resolveCombatTurn(state, 'analyze_weak_point');
    expect(outcome.status).toBe('ongoing');
    expect(state.activeCombat?.enemyWeakPointFound).toBe(true);

    outcome = resolveCombatTurn(state, 'activate_berserk');
    expect(outcome.status).toBe('ongoing');
    expect(state.activeCombat?.berserkActive).toBe(true);

    for (let i = 0; i < 6 && outcome.status === 'ongoing'; i++) {
      outcome = resolveCombatTurn(state, 'attack_elemental_weapon');
    }
    expect(outcome.status).toBe('victory');
    if (outcome.status === 'victory') {
      expect(outcome.nextSceneId).toBe('ch1_sledge_victory');
    }
    expect(state.activeCombat).toBeNull();
  });

  it('rejects unknown and ineligible actions without triggering enemy turn or advancing round', () => {
    const state = createInitialGameState();
    state.allForOneUnlocked = true;
    state.heroPointsRemaining = 1000;
    state.startingHeroPoints = 1000;
    purchasePower(state, 'end_30');
    purchasePower(state, 'supernova_blast');
    purchasePower(state, 'berserk_rage');
    purchasePower(state, 'time_rewind');

    startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
    });

    const hpBefore = state.hp;
    const enemyHpBefore = state.activeCombat!.enemyHp;

    // 1. Unknown action string -> rejected cleanly, no enemy attack, round stays 1
    const unknownRes = resolveCombatTurn(state, 'cast_fireball_9000');
    expect(unknownRes.status).toBe('rejected');
    expect(state.hp).toBe(hpBefore);
    expect(state.activeCombat?.enemyHp).toBe(enemyHpBefore);
    expect(state.activeCombat?.round).toBe(1);

    // 2. Unowned power ('attack_ray') -> rejected cleanly
    const unownedRes = resolveCombatTurn(state, 'attack_ray');
    expect(unownedRes.status).toBe('rejected');
    expect(state.activeCombat?.round).toBe(1);

    // 3. Supernova before charging -> rejected cleanly
    const unchargedRes = resolveCombatTurn(state, 'attack_super_ray');
    expect(unchargedRes.status).toBe('rejected');
    if (unchargedRes.status === 'rejected') {
      expect(unchargedRes.reason.toLowerCase()).toContain('charge');
    }
    expect(state.activeCombat?.round).toBe(1);

    // 4. Time Rewind on Round 1 (no previous snapshot yet) -> rejected cleanly
    const earlyRewind = resolveCombatTurn(state, 'use_time_rewind');
    expect(earlyRewind.status).toBe('rejected');
    expect(state.activeCombat?.round).toBe(1);

    // 5. Activate berserk once succeeds, second time is rejected without enemy turn
    expect(resolveCombatTurn(state, 'activate_berserk').status).toBe('ongoing');
    const roundAfterBerserk = state.activeCombat!.round;
    const hpAfterBerserk = state.hp;
    const doubleBerserk = resolveCombatTurn(state, 'activate_berserk');
    expect(doubleBerserk.status).toBe('rejected');
    expect(state.activeCombat?.round).toBe(roundAfterBerserk);
    expect(state.hp).toBe(hpAfterBerserk);

    // 6. Validate returns false when no active combat
    state.activeCombat = null;
    expect(validateCombatAction(state, 'attack_unarmed').ok).toBe(false);
  });

  it('restores EVERY mutable combat status & consumed stim on Time Rewind', () => {
    // Sub-case A: Rewind restores enemyWeakPointFound & playerHp & round
    {
      const state = createInitialGameState();
      state.allForOneUnlocked = true;
      state.heroPointsRemaining = 1000;
      purchasePower(state, 'end_30');
      purchasePower(state, 'discover_weak_point');
      purchasePower(state, 'time_rewind');

      startCombatEncounter(state, {
        enemyId: 'sledge_kovac',
        victorySceneId: 'win',
        defeatSceneId: 'loss',
      });

      const hpBefore = state.hp;
      expect(resolveCombatTurn(state, 'analyze_weak_point').status).toBe('ongoing');
      expect(state.activeCombat?.enemyWeakPointFound).toBe(true);
      expect(state.activeCombat?.round).toBe(2);

      expect(resolveCombatTurn(state, 'use_time_rewind').status).toBe('ongoing');
      expect(state.activeCombat?.enemyWeakPointFound).toBe(false);
      expect(state.activeCombat?.round).toBe(1);
      expect(state.hp).toBe(hpBefore);
      expect(state.activeCombat?.timeRewindUsed).toBe(true);

      // Second Time Rewind in same fight must be rejected
      expect(resolveCombatTurn(state, 'use_time_rewind').status).toBe('rejected');
    }

    // Sub-case B: Rewind restores invisibleActive
    {
      const state = createInitialGameState();
      state.allForOneUnlocked = true;
      state.heroPointsRemaining = 1000;
      purchasePower(state, 'end_30');
      purchasePower(state, 'invisibility');
      purchasePower(state, 'time_rewind');

      startCombatEncounter(state, {
        enemyId: 'sledge_kovac',
        victorySceneId: 'win',
        defeatSceneId: 'loss',
      });

      expect(resolveCombatTurn(state, 'activate_invisibility').status).toBe('ongoing');
      expect(state.activeCombat?.invisibleActive).toBe(true);

      expect(resolveCombatTurn(state, 'attack_unarmed').status).toBe('ongoing');
      expect(state.activeCombat?.invisibleActive).toBe(false);

      expect(resolveCombatTurn(state, 'use_time_rewind').status).toBe('ongoing');
      expect(state.activeCombat?.invisibleActive).toBe(true);
      expect(state.activeCombat?.round).toBe(2);
    }

    // Sub-case C: Rewind restores stun/slow timers and superRayCharged
    {
      const state = createInitialGameState();
      state.allForOneUnlocked = true;
      state.heroPointsRemaining = 1000;
      purchasePower(state, 'end_30');
      purchasePower(state, 'supernova_blast');
      purchasePower(state, 'slow_gravity');
      purchasePower(state, 'time_rewind');

      startCombatEncounter(state, {
        enemyId: 'sledge_kovac',
        victorySceneId: 'win',
        defeatSceneId: 'loss',
      });

      expect(resolveCombatTurn(state, 'use_slow').status).toBe('ongoing');
      expect(state.activeCombat?.enemySlowedRounds).toBe(2);

      expect(resolveCombatTurn(state, 'charge_super_ray').status).toBe('ongoing');
      expect(state.activeCombat?.superRayCharged).toBe(true);
      expect(state.activeCombat?.enemySlowedRounds).toBe(1);

      expect(resolveCombatTurn(state, 'use_time_rewind').status).toBe('ongoing');
      expect(state.activeCombat?.superRayCharged).toBe(false);
      expect(state.activeCombat?.enemySlowedRounds).toBe(2);
      expect(state.activeCombat?.round).toBe(2);
    }

    // Sub-case D: Rewind restores consumed Bio-Repair Nano-Stim in state.inventory
    {
      const state = createInitialGameState();
      state.allForOneUnlocked = true;
      state.heroPointsRemaining = 1000;
      purchasePower(state, 'end_30');
      purchasePower(state, 'time_rewind');
      state.inventory.push('Bio-Repair Nano-Stim');
      state.hp = 60;

      startCombatEncounter(state, {
        enemyId: 'sledge_kovac',
        victorySceneId: 'win',
        defeatSceneId: 'loss',
      });

      expect(resolveCombatTurn(state, 'use_first_aid').status).toBe('ongoing');
      expect(state.inventory).not.toContain('Bio-Repair Nano-Stim');

      expect(resolveCombatTurn(state, 'use_time_rewind').status).toBe('ongoing');
      expect(state.hp).toBe(60);
      expect(state.inventory).toContain('Bio-Repair Nano-Stim');
    }
  });

  it('respects enemy elemental immunities during combat resolution', () => {
    const state = createInitialGameState();
    state.powerOrigin = 'air';
    state.heroPointsRemaining = 500;
    purchasePower(state, 'lightning_bolt');
    purchasePower(state, 'super_eyesight');

    startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      victorySceneId: 'win',
      defeatSceneId: 'loss',
    });
    state.activeCombat!.enemyImmunities = ['electricity'];

    const initialHp = state.activeCombat!.enemyHp;
    resolveCombatTurn(state, 'attack_ray');
    expect(state.activeCombat?.enemyHp).toBe(initialHp);
  });

  it('verifies extracted combat formula helpers (agility, armor, hit quality)', () => {
    const state = createInitialGameState();
    const combat = startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      victorySceneId: 'win',
      defeatSceneId: 'loss',
    });

    expect(getEffectiveEnemyAgility(combat)).toBe(20);
    combat.enemySlowedRounds = 2;
    expect(getEffectiveEnemyAgility(combat)).toBe(10);
    combat.enemyStunnedRounds = 1;
    expect(getEffectiveEnemyAgility(combat)).toBe(5);

    expect(getEffectiveEnemyArmor(combat)).toBe(10);
    combat.enemyWeakPointFound = true;
    expect(getEffectiveEnemyArmor(combat)).toBe(5);

    expect(evaluateHitQuality(24, 20)).toBe('full');
    expect(evaluateHitQuality(14, 20)).toBe('partial');
    expect(evaluateHitQuality(4, 20)).toBe('miss');
  });

  it('supports Telepathy, Emotion, Waking Haze, Materials, Biology, Engineering & Photo Memory in combat', () => {
    const state = createInitialGameState();
    state.allForOneUnlocked = true;
    state.heroPointsRemaining = 1000;
    state.startingHeroPoints = 1000;
    state.attributes.psyche = 30;
    state.attributes.endurance = 35;
    state.maxHp = 140;
    state.hp = 140;

    purchasePower(state, 'telepathy');
    purchasePower(state, 'emotion_manipulation');
    purchasePower(state, 'dream_manipulation');
    purchasePower(state, 'materials_mastery');
    purchasePower(state, 'innate_biology');
    purchasePower(state, 'innate_engineering');
    purchasePower(state, 'photo_memory');
    purchasePower(state, 'night_vision');

    startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      canSurrenderOrParley: true,
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
      parleySceneId: 'ch1_sledge_parley',
    });

    const dodgeBefore = getPlayerDodgeScore(state, state.activeCombat!);
    const accBefore = getPlayerAccuracyBonus(state, state.activeCombat!);

    // 1. Telepathy read halves armor, activates telegraph bonus, and unlocks escape-route intel flag
    expect(resolveCombatTurn(state, 'use_telepathy_read').status).toBe('ongoing');
    expect(state.activeCombat?.telepathyReadActive).toBe(true);
    expect(state.activeCombat?.enemyWeakPointFound).toBe(true);
    expect(state.flags['sledge_escape_route_known']).toBe(true);
    // Round is now 2, so Photo Memory (+10/+10) AND Telepathy (+12/+10) are both active!
    expect(getPlayerDodgeScore(state, state.activeCombat!)).toBe(dodgeBefore + 22);
    expect(getPlayerAccuracyBonus(state, state.activeCombat!)).toBe(accBefore + 20);

    // Duplicate Telepathy read rejected
    expect(resolveCombatTurn(state, 'use_telepathy_read').status).toBe('rejected');

    // 2. Emotion Manipulation, Waking Haze, Gear Jam, Materials Sabotage, Nerve Strike
    expect(resolveCombatTurn(state, 'use_emotion_disrupt').status).toBe('ongoing');
    expect(state.activeCombat?.enemyEmotionDisruptedRounds).toBe(2); // 3 set, 1 ticked

    expect(resolveCombatTurn(state, 'use_waking_haze').status).toBe('ongoing');
    expect(state.activeCombat?.enemyDrowsyRounds).toBe(1); // 2 set, 1 ticked
    expect(state.activeCombat?.wakingHazeUsed).toBe(true);

    expect(resolveCombatTurn(state, 'use_gear_jam').status).toBe('ongoing');
    expect(state.activeCombat?.enemyGearJammedRounds).toBe(2);

    const hpBeforeSabotage = state.activeCombat!.enemyHp;
    expect(resolveCombatTurn(state, 'use_materials_sabotage').status).toBe('ongoing');
    expect(state.activeCombat!.enemyHp).toBeLessThan(hpBeforeSabotage);
    expect(state.activeCombat?.materialsSabotageUsed).toBe(true);

    const hpBeforeNerve = state.activeCombat!.enemyHp;
    const nerveRes = resolveCombatTurn(state, 'use_nerve_strike');
    expect(['ongoing', 'victory']).toContain(nerveRes.status);
    if (nerveRes.status === 'ongoing') {
      expect(state.activeCombat!.enemyHp).toBeLessThan(hpBeforeNerve);
    }
  });

  it('enforces 2-phase Mind Control (guard break at >50% HP, compelled parley at <=50% HP) with secret alignment cost', () => {
    // Phase 1: > 50% HP -> Stun + Exposed, secret Vigilante +3
    const state1 = createInitialGameState();
    state1.allForOneUnlocked = true;
    state1.heroPointsRemaining = 500;
    state1.attributes.psyche = 30;
    purchasePower(state1, 'mind_control');

    startCombatEncounter(state1, {
      enemyId: 'sledge_kovac',
      canSurrenderOrParley: true,
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
      parleySceneId: 'ch1_sledge_parley',
    });

    const phase1 = resolveCombatTurn(state1, 'use_mind_control');
    expect(phase1.status).toBe('ongoing');
    expect(state1.activeCombat?.mindControlUsed).toBe(true);
    expect(state1.activeCombat?.enemyExposed).toBe(true);
    expect(state1.alignment.trueScores.vigilante).toBe(3);
    expect(state1.alignment.publicScores.vigilante).toBe(0); // secret!

    // Phase 2: <= 50% HP -> Compels immediate parley stand-down!
    const state2 = createInitialGameState();
    state2.allForOneUnlocked = true;
    state2.heroPointsRemaining = 500;
    state2.attributes.psyche = 30;
    purchasePower(state2, 'mind_control');

    startCombatEncounter(state2, {
      enemyId: 'sledge_kovac',
      canSurrenderOrParley: true,
      victorySceneId: 'ch1_sledge_victory',
      defeatSceneId: 'ch1_sledge_defeat',
      parleySceneId: 'ch1_sledge_parley',
    });
    state2.activeCombat!.enemyHp = Math.floor(state2.activeCombat!.enemyMaxHp * 0.4);

    const phase2 = resolveCombatTurn(state2, 'use_mind_control');
    expect(phase2.status).toBe('parley');
    if (phase2.status === 'parley') {
      expect(phase2.nextSceneId).toBe('ch1_sledge_parley');
    }
  });

  it('rolls back new mental/utility statuses AND mid-round revealed intel flags on Time Rewind', () => {
    const state = createInitialGameState();
    state.allForOneUnlocked = true;
    state.heroPointsRemaining = 1000;
    state.attributes.psyche = 30;
    state.attributes.endurance = 30;
    state.maxHp = 120;
    state.hp = 120;

    purchasePower(state, 'telepathy');
    purchasePower(state, 'time_rewind');

    startCombatEncounter(state, {
      enemyId: 'sledge_kovac',
      victorySceneId: 'win',
      defeatSceneId: 'loss',
    });

    expect(resolveCombatTurn(state, 'use_telepathy_read').status).toBe('ongoing');
    expect(state.activeCombat?.telepathyReadActive).toBe(true);
    expect(state.flags['sledge_escape_route_known']).toBe(true);

    expect(resolveCombatTurn(state, 'use_time_rewind').status).toBe('ongoing');
    expect(state.activeCombat?.telepathyReadActive).toBe(false);
    expect(state.activeCombat?.enemyWeakPointFound).toBe(false);
    expect(state.flags['sledge_escape_route_known']).toBeUndefined();
  });

  it('keeps bare-handed attack_unarmed available alongside equipped melee weapons, elemental weapons, and claws', () => {
    const state = createInitialGameState();
    state.allForOneUnlocked = true;
    state.heroPointsRemaining = 1000;
    purchasePower(state, 'end_30');
    purchasePower(state, 'fire_sword');
    state.meleeWeapon = {
      id: 'tactical_baton',
      name: 'Reinforced Tactical Baton',
      damageBonus: 12,
      kind: 'melee',
    };

    startCombatEncounter(state, {
      enemyId: 'ironjack_raider',
      victorySceneId: 'hub_patrol_win',
      defeatSceneId: 'hub_patrol_loss',
    });

    const ids = getAvailableCombatActions(state).map((a) => a.id);
    expect(ids).toContain('attack_elemental_weapon');
    expect(ids).toContain('attack_melee_weapon');
    expect(ids).toContain('attack_unarmed');

    expect(validateCombatAction(state, 'attack_unarmed').ok).toBe(true);
    const res = resolveCombatTurn(state, 'attack_unarmed');
    expect(['ongoing', 'victory']).toContain(res.status);
  });

  it('builds standardized Post-Defeat Dispositions (Spare/Arrest/Threaten/Kill + optional Bonus Power, no Rob)', () => {
    const baseState = createInitialGameState();
    const choices = buildPostDefeatChoices({
      enemyId: 'sledge_kovac',
      enemyName: 'Rusk "Sledge" Kovac',
      enemyPronouns: 'he',
      sceneId: 'ch1_sledge_victory',
      nextSceneId: 'ch1_gray_aftermath',
      memorySubject: 'sledge',
    });

    const visibleNoPower = choices.filter((c) => (c.visible ? c.visible(baseState) : true));
    expect(visibleNoPower.map((c) => c.id)).toEqual([
      'post_defeat_sledge_kovac_spare',
      'post_defeat_sledge_kovac_arrest',
      'post_defeat_sledge_kovac_threaten',
      'post_defeat_sledge_kovac_kill',
    ]);
    expect(choices.some((c) => c.id.includes('rob'))).toBe(false);

    // With Mind Control owned -> 1 bonus power choice appears
    const mentalState = createInitialGameState();
    mentalState.powers.hasMindControl = true;
    const visibleWithPower = choices.filter((c) => (c.visible ? c.visible(mentalState) : true));
    expect(visibleWithPower).toHaveLength(5);
    expect(visibleWithPower[4].id).toBe('post_defeat_sledge_kovac_power_bonus');

    // Executing Kill applies lethal-vigilante split (Vigilante +8, Villain +6), permanent flag, and hidden memory
    const killChoice = choices.find((c) => c.id === 'post_defeat_sledge_kovac_kill')!;
    killChoice.effect!(baseState);
    expect(baseState.flags['killed_sledge_kovac']).toBe(true);
    expect(baseState.flags['disposition_sledge_kovac']).toBe('killed');
    expect(baseState.alignment.trueScores.vigilante).toBe(8);
    expect(baseState.alignment.trueScores.villain).toBe(6);
    expect(baseState.memories.some((m) => m.id === 'ch1_sledge_victory_sledge_kovac_killed')).toBe(
      true,
    );
  });
});
