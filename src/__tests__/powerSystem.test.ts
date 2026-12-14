import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import {
  applyCheatCode,
  applyDifficulty,
  getPowerEligibility,
  getPowersForCategory,
  isDifficultyAllowed,
  purchasePower,
} from '../engine/powerSystem';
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

  it('supports AllForOne and booster cheat codes with difficulty cap enforcement', () => {
    const state = createInitialGameState();
    state.powerOrigin = 'earth';

    expect(isDifficultyAllowed(state, 'impossible')).toBe(true);

    const afo = applyCheatCode(state, 'AllForOne');
    expect(afo.ok).toBe(true);
    expect(state.allForOneUnlocked).toBe(true);

    // Hard+ difficulties now locked because cheat weight is 1
    expect(isDifficultyAllowed(state, 'normal')).toBe(false);
    expect(isDifficultyAllowed(state, 'easy')).toBe(true);

    const boost = applyCheatCode(state, 'megabooster');
    expect(boost.ok).toBe(true);
    expect(state.heroPointsRemaining).toBe(500);

    // Cross-origin power (e.g. fire_sword on earth origin) is now purchasable
    const offensive = getPowersForCategory(state, 'offensive');
    expect(offensive.some((x) => x.power.id === 'fire_sword')).toBe(true);
    expect(purchasePower(state, 'fire_sword').ok).toBe(true);

    expect(applyDifficulty(state, 'very_easy')).toBe(true);
    expect(state.difficulty).toBe('very_easy');
  });
});
