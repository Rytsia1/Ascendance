import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import { exportSaveToJson, importSaveFromJson } from '../engine/saveManager';
import { buyArmoryItem, craftRecipe, establishSyndicateOrWatch } from '../engine/hubEngine';

describe('Save Serialization & Hub Subsystems', () => {
  it('round-trips full GameState cleanly via JSON export/import', () => {
    const state = createInitialGameState();
    state.civilian.alias = 'Nightspark';
    state.money = 4500;
    state.resourcePoints = 30;
    state.attributes.intelligence = 35;
    state.skills.engineering = 30;
    state.hasWeaponPermit = true;

    expect(buyArmoryItem(state, 'heavy_handgun').ok).toBe(true);
    expect(craftRecipe(state, 'upgrade_armor_plating').ok).toBe(true);
    establishSyndicateOrWatch(state, 'syndicate', 'Black-Market Tech Ring');

    const exported = exportSaveToJson(state);
    const imported = importSaveFromJson(exported);
    expect(imported.ok).toBe(true);
    if (imported.ok) {
      expect(imported.state.civilian.alias).toBe('Nightspark');
      expect(imported.state.rangedWeapon?.id).toBe('heavy_handgun');
      expect(imported.state.powers.armorStrength).toBe(8);
      expect(imported.state.syndicate.active).toBe(true);
      expect(imported.state.syndicate.memberCount).toBe(6);
    }
  });

  it('rejects malformed or invalid save JSON safely', () => {
    expect(importSaveFromJson('not json').ok).toBe(false);
    expect(importSaveFromJson('{"hello":"world"}').ok).toBe(false);
  });
});
