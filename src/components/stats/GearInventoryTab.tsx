import React from 'react';
import type { GameState } from '../../types/gameState';
import {
  getEffectiveRangedWeaponBonus,
  getRangedWeaponClassLabel,
  hasCraftedBowArrows,
} from '../../data/gear';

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
          {state.powers.targetingComputerName && (
            <>
              <span className="stat-k">Targeting Computer</span>
              <span className="stat-v">{state.powers.targetingComputerName}</span>
            </>
          )}
          <span className="stat-k">Armor</span>
          <span className="stat-v">
            {state.powers.armorStrength}{' '}
            {state.powers.armorDescription ? `· ${state.powers.armorDescription}` : '· Unarmored'}
          </span>
          <span className="stat-k">Immunities</span>
          <span className="stat-v">
            {state.powers.immunities.length > 0 ? state.powers.immunities.join(', ') : 'None'}
          </span>
          <span className="stat-k">Field Costume</span>
          <span className="stat-v">
            {state.civilian.costumeSummary}
            {state.civilian.costume
              ? ` [${
                  [
                    state.civilian.costume.hasGloves ? 'Gloves' : null,
                    state.civilian.costume.hasMask ? 'Masked' : null,
                    state.civilian.unmaskedIdentity ? 'Unmasked' : null,
                    state.civilian.costume.hasCape ? 'Cape' : null,
                    state.civilian.costume.hasScarf ? 'Scarf' : null,
                  ]
                    .filter(Boolean)
                    .join(' · ') || 'Standard'
                }]`
              : ''}
          </span>
          {state.civilian.keepsakeLabel && state.civilian.keepsake !== 'none' && (
            <>
              <span className="stat-k">Personal Keepsake</span>
              <span className="stat-v">{state.civilian.keepsakeLabel}</span>
            </>
          )}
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
