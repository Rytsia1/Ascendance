import React from 'react';
import type { PowerLoadout, PowerOriginId } from '../../types/gameState';
import { POWER_BY_ID } from '../../data/powers';

interface PowersListSectionProps {
  purchasedIds: string[];
  powers?: PowerLoadout;
  powerOrigin?: PowerOriginId | null;
}

export const PowersListSection: React.FC<PowersListSectionProps> = ({
  purchasedIds,
  powers,
  powerOrigin,
}) => {
  const crafted = powers?.craftedPowerLabels ?? [];
  const totalCount = purchasedIds.length + crafted.length;

  return (
    <section className="stats-section">
      <h3>Powers, Upgrades &amp; Traits ({totalCount})</h3>
      {powerOrigin === 'inventor' && powers?.inventorMode && (
        <p className="topbar-subtitle" style={{ marginBottom: '0.45rem' }}>
          Inventor Architecture:{' '}
          <strong>
            {powers.inventorMode === 'powered_suit'
              ? 'Powered Armor Suit'
              : 'Costume-Integrated Gadgets'}
          </strong>
        </p>
      )}
      {powerOrigin === 'animal' && powers?.animalForm && (
        <p className="topbar-subtitle" style={{ marginBottom: '0.45rem' }}>
          Primal Transformation Form: <strong>{powers.animalForm}</strong>
        </p>
      )}
      {totalCount === 0 ? (
        <p className="topbar-subtitle">No powers selected yet.</p>
      ) : (
        <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: 1.65 }}>
          {purchasedIds.map((id) => {
            const p = POWER_BY_ID[id];
            return <li key={id}>{p ? `${p.name} — ${p.summary}` : id}</li>;
          })}
          {crafted.map((label, idx) => (
            <li key={`crafted-${idx}`}>
              <strong>[Built / Field Upgrade]</strong> {label}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
