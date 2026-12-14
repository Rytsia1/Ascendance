import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import { purchasePower } from '../engine/powerSystem';
import {
  evaluateHitQuality,
  getAvailableCombatActions,
  getEffectiveEnemyAgility,
  getEffectiveEnemyArmor,
  resolveCombatTurn,
  startCombatEncounter,
  validateCombatAction,
} from '../engine/combat';

describe('Turn-Based Tactical Combat Engine', () => {
  it('generates dynamic power actions and resolves melee/berserk/weak-point victory', () => {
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
      enemyId: 'volt_jack',
      canSurrenderOrParley: true,
      victorySceneId: 'ch1_volt_jack_victory',
      defeatSceneId: 'ch1_volt_jack_defeat',
      parleySceneId: 'ch1_volt_jack_parley',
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
      expect(outcome.nextSceneId).toBe('ch1_volt_jack_victory');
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
      enemyId: 'aegis_null',
      victorySceneId: 'ch2_boss_victory',
      defeatSceneId: 'ch2_boss_defeat',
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
        enemyId: 'aegis_null',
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

    // Sub-case B: Rewind restores invisibleActive (both false -> true -> false AND true -> false -> true)
    {
      const state = createInitialGameState();
      state.allForOneUnlocked = true;
      state.heroPointsRemaining = 1000;
      purchasePower(state, 'end_30');
      purchasePower(state, 'invisibility');
      purchasePower(state, 'time_rewind');

      startCombatEncounter(state, {
        enemyId: 'aegis_null',
        victorySceneId: 'win',
        defeatSceneId: 'loss',
      });

      // Round 1: activate invisibility (invisibleActive becomes true)
      expect(resolveCombatTurn(state, 'activate_invisibility').status).toBe('ongoing');
      expect(state.activeCombat?.invisibleActive).toBe(true);

      // Round 2: attack breaks invisibility (invisibleActive becomes false)
      expect(resolveCombatTurn(state, 'attack_unarmed').status).toBe('ongoing');
      expect(state.activeCombat?.invisibleActive).toBe(false);

      // Rewind restores invisibleActive back to true!
      expect(resolveCombatTurn(state, 'use_time_rewind').status).toBe('ongoing');
      expect(state.activeCombat?.invisibleActive).toBe(true);
      expect(state.activeCombat?.round).toBe(2);
    }

    // Sub-case C: Rewind restores berserkActive, stun/slow timers, and superRayCharged
    {
      const state = createInitialGameState();
      state.allForOneUnlocked = true;
      state.heroPointsRemaining = 1000;
      purchasePower(state, 'end_30');
      purchasePower(state, 'supernova_blast');
      purchasePower(state, 'slow_gravity');
      purchasePower(state, 'time_rewind');

      startCombatEncounter(state, {
        enemyId: 'aegis_null',
        victorySceneId: 'win',
        defeatSceneId: 'loss',
      });

      expect(resolveCombatTurn(state, 'use_slow').status).toBe('ongoing');
      expect(state.activeCombat?.enemySlowedRounds).toBe(2); // 3 set, 1 ticked end-of-round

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
      state.hp = 60; // damaged so First Aid is eligible

      startCombatEncounter(state, {
        enemyId: 'aegis_null',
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

  it('respects enemy elemental immunities (e.g. Volt-Jack immune to electricity)', () => {
    const state = createInitialGameState();
    state.powerOrigin = 'air';
    state.heroPointsRemaining = 500;
    purchasePower(state, 'lightning_bolt');
    purchasePower(state, 'super_eyesight');

    startCombatEncounter(state, {
      enemyId: 'volt_jack',
      victorySceneId: 'win',
      defeatSceneId: 'loss',
    });

    const initialHp = state.activeCombat!.enemyHp;
    resolveCombatTurn(state, 'attack_ray');
    expect(state.activeCombat?.enemyHp).toBe(initialHp);
  });

  it('verifies extracted combat formula helpers (agility, armor, hit quality)', () => {
    const state = createInitialGameState();
    const combat = startCombatEncounter(state, {
      enemyId: 'aegis_null',
      victorySceneId: 'win',
      defeatSceneId: 'loss',
    });

    expect(getEffectiveEnemyAgility(combat)).toBe(28);
    combat.enemySlowedRounds = 2;
    expect(getEffectiveEnemyAgility(combat)).toBe(14);
    combat.enemyStunnedRounds = 1;
    expect(getEffectiveEnemyAgility(combat)).toBe(7);

    expect(getEffectiveEnemyArmor(combat)).toBe(18);
    combat.enemyWeakPointFound = true;
    expect(getEffectiveEnemyArmor(combat)).toBe(9);

    expect(evaluateHitQuality(30, 28)).toBe('full');
    expect(evaluateHitQuality(20, 28)).toBe('partial');
    expect(evaluateHitQuality(10, 28)).toBe('miss');
  });
});
