import React from 'react';
import type { GameState } from '../../types/gameState';
import {
  SPECIALTY_ARROW_SPECS,
  getEffectiveRangedWeaponBonus,
  getOwnedMeleeWeapons,
  getOwnedRangedWeapons,
  getRangedWeaponClassLabel,
  hasCraftedBowArrows,
} from '../../data/gear';

interface GearInventoryTabProps {
  state: GameState;
}

export const GearInventoryTab: React.FC<GearInventoryTabProps> = ({ state }) => {
  const ownedMelee = getOwnedMeleeWeapons(state);
  const ownedRanged = getOwnedRangedWeapons(state);
  const arrows = state.craftedArrowTypes ?? [];
  const rd = state.workshopRd;

  return (
    <>
      <section className="stats-section">
        <h3>Owned Weapons Arsenal &amp; Armor</h3>
        <div className="stat-grid-kv">
          <span className="stat-k">Melee Arsenal ({ownedMelee.length})</span>
          <span className="stat-v">
            {ownedMelee.length > 0
              ? ownedMelee
                  .map(
                    (w) =>
                      `${w.name} (STR + ${w.damageBonus}${
                        state.powers.channelMelee ? ' + 20 Channeled' : ''
                      })`,
                  )
                  .join(' · ')
              : 'None (Unarmed)'}
          </span>
          <span className="stat-k">Ranged Arsenal ({ownedRanged.length})</span>
          <span className="stat-v">
            {ownedRanged.length > 0
              ? ownedRanged
                  .map((w) => {
                    const bonus = getEffectiveRangedWeaponBonus(state, w);
                    const craftedTips = hasCraftedBowArrows(state, w);
                    return `${w.name} [${getRangedWeaponClassLabel(w)}] (AGI + ${bonus}${
                      craftedTips ? ', Shock Tips' : ''
                    }${state.powers.channelRanged ? ', Channeled' : ''})`;
                  })
                  .join(' · ')
              : 'None'}
          </span>
          {arrows.length > 0 && (
            <>
              <span className="stat-k">Specialty Arrows ({arrows.length})</span>
              <span className="stat-v">
                {arrows.map((id) => SPECIALTY_ARROW_SPECS[id]?.shortLabel ?? id).join(' · ')}
              </span>
            </>
          )}
          {state.powers.rayName && (
            <>
              <span className="stat-k">
                {state.powerOrigin === 'inventor' ? 'Mounted System' : 'Ranged Ray Power'}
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
            {state.wearingHelmet ? ' · Combat Helmet (+5)' : ''}
          </span>
          {rd && (rd.armorPenalty > 0 || rd.rayPenalty > 0 || rd.targetingPenalty > 0) && (
            <>
              <span className="stat-k">R&amp;D Damage Warning</span>
              <span className="stat-v">
                {[
                  rd.armorPenalty > 0 ? `Armor -${rd.armorPenalty}` : null,
                  rd.rayPenalty > 0 ? `Ray -${rd.rayPenalty} Dmg` : null,
                  rd.targetingPenalty > 0 ? `Targeting -${rd.targetingPenalty} Mksm` : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}{' '}
                (Repairable in Workshop R&amp;D)
              </span>
            </>
          )}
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
