import { describe, expect, it } from 'vitest';
import { createDefaultCheatSettings, createInitialGameState } from '../engine/initialState';
import {
  applyCheatCode,
  applyCheatSettings,
  applyDifficulty,
  getPowerEligibility,
  getPowersForCategory,
  isDifficultyAllowed,
  purchasePower,
} from '../engine/powerSystem';
import { ACHIEVEMENTS } from '../data/achievements';
import { CHEAT_LIMITS } from '../data/cheats';
import { POWER_ORIGINS } from '../data/origins';
import { POWER_BY_ID, POWER_CATALOG } from '../data/powers';

describe('Power System, Origins & Cheat Codes', () => {
  it('ensures modular power catalog has unique IDs and matches POWER_BY_ID', () => {
    const ids = POWER_CATALOG.map((p) => p.id);
    expect(new Set(ids).size).toBe(POWER_CATALOG.length);
    expect(Object.keys(POWER_BY_ID).length).toBe(POWER_CATALOG.length);
  });

  it('validates every origin allowlist references valid power IDs', () => {
    expect(POWER_ORIGINS.length).toBe(10);
    for (const origin of POWER_ORIGINS) {
      expect(origin.allowedPowers.length).toBeGreaterThan(10);
      for (const powerId of origin.allowedPowers) {
        expect(POWER_BY_ID[powerId], `Missing power ${powerId} in ${origin.id}`).toBeDefined();
      }
    }
  });

  it('deducts Hero Points, enforces exclusive groups, and updates stats/HP', () => {
    const state = createInitialGameState();
    state.powerOrigin = 'fire';

    const buyEnd = purchasePower(state, 'end_20');
    expect(buyEnd.ok).toBe(true);
    expect(state.heroPointsRemaining).toBe(270);
    expect(state.attributes.endurance).toBe(28);
    expect(state.maxHp).toBe(112);

    // Exclusive group blocks buying another END tier
    const secondEnd = purchasePower(state, 'end_10');
    expect(secondEnd.ok).toBe(false);

    // DLC power (fire_sword + supernova_blast) available for Fire origin
    const buySword = purchasePower(state, 'fire_sword');
    expect(buySword.ok).toBe(true);
    expect(state.powers.elementalWeaponName).toBe('fire sword');
  });

  it('enforces Inventor INT gating and Exo-Armor requirement for Targeting HUD', () => {
    const state = createInitialGameState();
    state.powerOrigin = 'inventor';

    // Starting INT is 8 -> cannot buy targeting or exo-armor yet
    expect(getPowerEligibility(state, POWER_BY_ID['inventor_suit_10']).eligible).toBe(false);

    // Buy INT +20 (cost 30) -> INT becomes 28
    expect(purchasePower(state, 'int_20').ok).toBe(true);
    expect(state.attributes.intelligence).toBe(28);

    // Still cannot buy targeting HUD before suit
    expect(getPowerEligibility(state, POWER_BY_ID['targeting_1']).eligible).toBe(false);

    // Buy Exo-Weave suit -> unlocks targeting HUD
    expect(purchasePower(state, 'inventor_suit_10').ok).toBe(true);
    expect(state.powers.hasArmorSuit).toBe(true);
    expect(purchasePower(state, 'targeting_1').ok).toBe(true);
    expect(state.skills.marksmanship).toBe(30);
  });

  it('supports hybrid toggles & numeric stepper cheats with caps, clean recalculation, and unrestricted difficulty pairing', () => {
    const state = createInitialGameState();
    state.powerOrigin = 'earth';

    // Apply multiple cheats including over-cap values -> cleanly clamped to 5,000 HP and $1,000,000 money
    const summary = applyCheatSettings(state, {
      ...createDefaultCheatSettings(),
      allForOne: true,
      autoFinishWork: true,
      bonusHeroPoints: 99999,
      bonusMoney: 5_000_000,
      attributes: {
        strength: 25,
        agility: 0,
        endurance: 100, // clamped to 92 (base 8 -> 100)
        intelligence: 0,
        psyche: 0,
      },
      skills: {
        fighting: 120, // clamped to 90 (base 10 -> 100)
        marksmanship: 0,
        engineering: 0,
        firstAid: 0,
        journalism: 0,
        law: 0,
      },
      relationshipBoost: 150, // clamped to 100
    });

    expect(state.allForOneUnlocked).toBe(true);
    expect(state.cheatAutoFinishWork).toBe(true);
    expect(state.civilian.workProgress).toBe(100);
    expect(state.cheatSettings?.bonusHeroPoints).toBe(CHEAT_LIMITS.heroPointsMax);
    expect(state.startingHeroPoints).toBe(300 + 5000);
    expect(state.cheatSettings?.bonusMoney).toBe(CHEAT_LIMITS.moneyMax);
    expect(state.money).toBe(750 + 1_000_000);
    expect(state.attributes.strength).toBe(33);
    expect(state.attributes.endurance).toBe(100);
    expect(state.maxHp).toBe(400);
    expect(state.skills.fighting).toBe(100);
    expect(summary.length).toBeGreaterThanOrEqual(7);

    // Cheats do NOT lock Hard / Very Hard / Impossible difficulties!
    expect(isDifficultyAllowed(state, 'hard')).toBe(true);
    expect(isDifficultyAllowed(state, 'very_hard')).toBe(true);
    expect(isDifficultyAllowed(state, 'impossible')).toBe(true);

    // Switching difficulties cleanly preserves bonus Hero Points without double-counting
    expect(applyDifficulty(state, 'impossible')).toBe(true);
    expect(state.startingHeroPoints).toBe(50 + 5000);
    expect(applyDifficulty(state, 'easy')).toBe(true);
    expect(state.startingHeroPoints).toBe(400 + 5000);
    expect(applyDifficulty(state, 'very_easy')).toBe(true);
    expect(state.startingHeroPoints).toBe(500 + 5000);

    // Cross-origin power (e.g. fire_sword on earth origin) is purchasable with All For One
    const offensive = getPowersForCategory(state, 'offensive');
    expect(offensive.some((x) => x.power.id === 'fire_sword')).toBe(true);
    expect(purchasePower(state, 'fire_sword').ok).toBe(true);

    // Resetting cheats back to default cleanly restores baseline starting stats & Hero Points
    const cleared = applyCheatSettings(state, createDefaultCheatSettings());
    expect(cleared).toEqual([]);
    expect(state.cheatsUsed).toEqual([]);
    expect(state.allForOneUnlocked).toBe(false);
    expect(state.startingHeroPoints).toBe(500);
    expect(state.money).toBe(750);
    expect(state.attributes.strength).toBe(8);
    expect(state.attributes.endurance).toBe(8);
    expect(state.maxHp).toBe(32);
    expect(state.skills.fighting).toBe(10);
  });

  it('keeps legacy applyCheatCode working and gates Hard-Knocks Survivor to cheat-free runs', () => {
    const state = createInitialGameState();
    expect(applyDifficulty(state, 'hard')).toBe(true);
    state.flags['sledge_defeated'] = true;

    const hardAch = ACHIEVEMENTS.find((a) => a.id === 'sledge_hard_victor')!;
    expect(hardAch.check(state)).toBe(true);

    // Activating a cheat keeps Hard difficulty unlocked, but makes Hard-Knocks Survivor ineligible
    const boost = applyCheatCode(state, 'megabooster');
    expect(boost.ok).toBe(true);
    expect(state.difficulty).toBe('hard');
    expect(state.startingHeroPoints).toBe(400);
    expect(hardAch.check(state)).toBe(false);
  });

  it('enforces single-slot exclusivity for Inventor melee weapons, natural/elemental melee powers, and Inventor mounted ranged systems', () => {
    // 1. Inventor melee weapons share inventor_melee_slot (max 1)
    const inv = createInitialGameState();
    inv.powerOrigin = 'inventor';
    inv.heroPointsRemaining = 1000;
    inv.attributes.intelligence = 65;

    expect(purchasePower(inv, 'inventor_saber').ok).toBe(true);
    expect(inv.meleeWeapon?.id).toBe('hf_saber');
    expect(purchasePower(inv, 'inventor_hammer').ok).toBe(false);
    expect(purchasePower(inv, 'inventor_energy_sword').ok).toBe(false);

    // 2. Inventor mounted ranged systems (Machine Gun, Gauss, Missile, Laser, Plasma) share ray_slot (max 1)
    expect(purchasePower(inv, 'inventor_missile').ok).toBe(true);
    expect(inv.powers.rayName).toBe('miniature missile system');
    expect(inv.powers.rayType).toBe('explosive');
    expect(inv.powers.rayDamage).toBe(50);

    expect(purchasePower(inv, 'inventor_gauss').ok).toBe(false);
    expect(purchasePower(inv, 'inventor_machine_gun').ok).toBe(false);
    expect(purchasePower(inv, 'inventor_laser').ok).toBe(false);
    expect(purchasePower(inv, 'inventor_plasma').ok).toBe(false);

    // 3. Natural/elemental melee (claws + elemental blades) share elemental_weapon_slot (max 1)
    const earth = createInitialGameState();
    earth.powerOrigin = 'earth';
    earth.heroPointsRemaining = 500;
    expect(purchasePower(earth, 'claws').ok).toBe(true);
    expect(purchasePower(earth, 'earth_hammer').ok).toBe(false);
    expect(purchasePower(earth, 'metal_fists').ok).toBe(false);
  });

  it('keeps super_jump as a pure Animal & Primal Movement power (Primal Super-Leaps) with zero cross-tab attribute duplication', () => {
    const superJump = POWER_BY_ID['super_jump'];
    expect(superJump).toBeDefined();
    expect(superJump.name).toBe('Primal Super-Leaps');
    expect(superJump.cost).toBe(30);
    expect(superJump.exclusiveGroup).toBeUndefined();

    // Available to Animal & Primal in Movement and does NOT conflict with agi_60 in Attributes
    const animal = createInitialGameState();
    animal.powerOrigin = 'animal';
    animal.heroPointsRemaining = 500;
    expect(getPowersForCategory(animal, 'movement').some((x) => x.power.id === 'super_jump')).toBe(
      true,
    );
    expect(purchasePower(animal, 'super_jump').ok).toBe(true);
    expect(purchasePower(animal, 'agi_60').ok).toBe(true);
    expect(animal.attributes.agility).toBe(68);

    // Not exposed to non-Animal origins (e.g. fire) without AllForOne
    const fire = createInitialGameState();
    fire.powerOrigin = 'fire';
    expect(getPowersForCategory(fire, 'movement').some((x) => x.power.id === 'super_jump')).toBe(
      false,
    );

    // Catalog invariant: no non-attributes power may share a core attribute exclusiveGroup
    const coreAttrGroups = new Set([
      'str_boost',
      'agi_boost',
      'end_boost',
      'int_boost',
      'psy_boost',
    ]);
    const crossTabStatDuplicates = POWER_CATALOG.filter(
      (p) => p.category !== 'attributes' && p.exclusiveGroup && coreAttrGroups.has(p.exclusiveGroup),
    );
    expect(crossTabStatDuplicates).toEqual([]);
  });
});
