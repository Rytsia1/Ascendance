import React from 'react';
import type { GameState } from '../../types/gameState';
import {
  getEffectiveRangedWeaponBonus,
  getRangedWeaponClassLabel,
  hasCraftedBowArrows,
} from '../../data/gear';
import { getArmorReductionPercent } from '../../engine/combat';

interface GearInventoryTabProps {
  state: GameState;
}

export const GearInventoryTab: React.FC<GearInventoryTabProps> = ({ state }) => {
  const effectiveRangedBonus = getEffectiveRangedWeaponBonus(state);
  const craftedArrowsActive = hasCraftedBowArrows(state);

  return (
    <>
      <section className="stats-section">
        <h3>Equipped Weapons & Armor</h3>
        <div className="stat-grid-kv">
          <span className="stat-k">Melee Weapon (Max 1)</span>
          <span className="stat-v">
            {state.meleeWeapon
              ? `${state.meleeWeapon.name} (STR + ${state.meleeWeapon.damageBonus}${
                  state.powers.channelMelee ? ' + 20 Channeled' : ''
                })`
              : 'None (Unarmed)'}
          </span>
          <span className="stat-k">Ranged Weapon (Max 1)</span>
          <span className="stat-v">
            {state.rangedWeapon
              ? `${state.rangedWeapon.name} [${getRangedWeaponClassLabel(state.rangedWeapon)}] (AGI + ${effectiveRangedBonus}${
                  craftedArrowsActive ? ', Shock/Explosive Tips' : ''
                }${state.powers.channelRanged ? ', Channeled' : ''})`
              : 'None'}
          </span>
          {state.powers.rayName && (
            <>
              <span className="stat-k">
                {state.powerOrigin === 'inventor' ? 'Mounted System (Max 1)' : 'Ranged Ray Power'}
              </span>
              <span className="stat-v">
                {state.powers.rayName} (Dmg {state.powers.rayDamage})
              </span>
            </>
          )}
          <span className="stat-k">Armor Mitigation</span>
          <span className="stat-v">
            {state.powers.armorStrength} (-{getArmorReductionPercent(state.powers.armorStrength)}%
            Dmg){' '}
            {state.powers.armorDescription ? `· ${state.powers.armorDescription}` : '· Unarmored'}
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
};
