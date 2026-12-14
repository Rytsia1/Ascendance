import React from 'react';
import { POWER_BY_ID } from '../../data/powers';

interface PowersListSectionProps {
  purchasedIds: string[];
}

export const PowersListSection: React.FC<PowersListSectionProps> = ({ purchasedIds }) => (
  <section className="stats-section">
    <h3>Powers & Traits ({purchasedIds.length})</h3>
    {purchasedIds.length === 0 ? (
      <p className="topbar-subtitle">No powers selected yet.</p>
    ) : (
      <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: 1.65 }}>
        {purchasedIds.map((id) => {
          const p = POWER_BY_ID[id];
          return <li key={id}>{p ? `${p.name} — ${p.summary}` : id}</li>;
        })}
      </ul>
    )}
  </section>
);
