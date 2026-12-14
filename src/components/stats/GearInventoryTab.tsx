import React from 'react';
import type { GameState } from '../../types/gameState';

interface GearInventoryTabProps {
  state: GameState;
}

export const GearInventoryTab: React.FC<GearInventoryTabProps> = ({ state }) => (
  <>
    <section className="stats-section">
      <h3>Equipped Weapons & Armor</h3>
      <div className="stat-grid-kv">
        <span className="stat-k">Melee Weapon</span>
        <span className="stat-v">
          {state.meleeWeapon
            ? `${state.meleeWeapon.name} (STR + ${state.meleeWeapon.damageBonus})`
            : 'None (Unarmed)'}
        </span>
        <span className="stat-k">Ranged Weapon</span>
        <span className="stat-v">
          {state.rangedWeapon
            ? `${state.rangedWeapon.name} (AGI + ${state.rangedWeapon.damageBonus})`
            : 'None'}
        </span>
        <span className="stat-k">Armor Mitigation</span>
        <span className="stat-v">
          {state.powers.armorStrength}{' '}
          {state.powers.armorDescription ? `(${state.powers.armorDescription})` : '(Unarmored)'}
        </span>
        <span className="stat-k">Immunities</span>
        <span className="stat-v">
          {state.powers.immunities.length > 0 ? state.powers.immunities.join(', ') : 'None'}
        </span>
      </div>
    </section>

    <section className="stats-section">
      <h3>Inventory</h3>
      <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: 1.65 }}>
        {state.inventory.map((item, idx) => (
          <li key={`${item}-${idx}`}>{item}</li>
        ))}
      </ul>
    </section>
  </>
);
