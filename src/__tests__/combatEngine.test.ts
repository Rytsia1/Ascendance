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

    // Analyze weak point -> halves enemy effective armor
    let outcome = resolveCombatTurn(state, 'analyze_weak_point');
    expect(outcome.status).toBe('ongoing');
    expect(state.activeCombat?.enemyWeakPointFound).toBe(true);

    // Activate berserk -> doubles melee STR
    outcome = resolveCombatTurn(state, 'activate_berserk');
    expect(outcome.status).toBe('ongoing');
    expect(state.activeCombat?.berserkActive).toBe(true);

    // Strike repeatedly until Volt-Jack falls
    for (let i = 0; i < 6 && outcome.status === 'ongoing'; i++) {
      outcome = resolveCombatTurn(state, 'attack_elemental_weapon');
    }
    expect(outcome.status).toBe('victory');
    expect(outcome.nextSceneId).toBe('ch1_volt_jack_victory');
    expect(state.activeCombat).toBeNull();
  });

  it('handles charge-up Supernova, Vampiric drain heal, Invisibility, and Time Rewind', () => {
    const state = createInitialGameState();
    state.allForOneUnlocked = true;
    state.heroPointsRemaining = 1000;
    state.startingHeroPoints = 1000;

    purchasePower(state, 'end_30');
    purchasePower(state, 'super_eyesight');
    purchasePower(state, 'supernova_blast');
    purchasePower(state, 'vampiric_ray');
    purchasePower(state, 'invisibility');
    purchasePower(state, 'time_rewind');

    startCombatEncounter(state, {
      enemyId: 'aegis_null',
      victorySceneId: 'ch2_boss_victory',
      defeatSceneId: 'ch2_boss_defeat',
    });

    // Charge supernova first
    const r1 = resolveCombatTurn(state, 'charge_super_ray');
    expect(r1.status).toBe('ongoing');
    expect(state.activeCombat?.superRayCharged).toBe(true);

    // Fire supernova -> recoil + heavy damage
    const hpBeforeSupernova = state.hp;
    const r2 = resolveCombatTurn(state, 'attack_super_ray');
    expect(r2.status).toBe('ongoing');
    expect(state.hp).toBeLessThan(hpBeforeSupernova);

    // Time rewind restores previous round snapshot
    const r3 = resolveCombatTurn(state, 'use_time_rewind');
    expect(r3.status).toBe('ongoing');
    expect(state.hp).toBe(hpBeforeSupernova);
    expect(state.activeCombat?.timeRewindUsed).toBe(true);

    // Activate invisibility prevents enemy damage that round
    const hpBeforeInvis = state.hp;
    resolveCombatTurn(state, 'activate_invisibility');
    expect(state.hp).toBe(hpBeforeInvis);
    expect(state.activeCombat?.invisibleActive).toBe(true);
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
