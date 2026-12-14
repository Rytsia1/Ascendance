import React from 'react';
import type { GameState } from '../../types/gameState';
import { ORIGIN_BY_ID } from '../../data/origins';
import { PercentBar } from './StatBars';

interface IdentityAndOpsSectionProps {
  state: GameState;
}

const CHILDHOOD_LABELS: Record<GameState['childhoodBackground'], string> = {
  undecided: 'Fairfield City',
  south_docks: 'South Docks, Fairfield City',
  east_rail: 'East Rail, Fairfield City',
  oakridge: 'Oakridge, Fairfield City',
};

export const IdentityAndOpsSection: React.FC<IdentityAndOpsSectionProps> = ({ state }) => {
  const hpPct = Math.round((state.hp / state.maxHp) * 100);
  const originName = state.powerOrigin ? ORIGIN_BY_ID[state.powerOrigin]?.name : 'Unawakened';

  return (
    <>
      <section className="stats-section">
        <h3>Identity & Status</h3>
        <div className="stat-grid-kv">
          <span className="stat-k">Civilian Name</span>
          <span className="stat-v">
            {state.civilian.firstName} {state.civilian.surname}
          </span>
          <span className="stat-k">Hometown Roots</span>
          <span className="stat-v">{CHILDHOOD_LABELS[state.childhoodBackground]}</span>
          <span className="stat-k">Classification</span>
          <span className="stat-v">
            {state.powerTierLabel} ({originName})
          </span>
          <span className="stat-k">Emergent Path</span>
          <span className="stat-v" style={{ textTransform: 'capitalize' }}>
            {state.alignmentPath} (Hero {state.alignmentScores.hero} · Vigilante{' '}
            {state.alignmentScores.vigilante} · Villain {state.alignmentScores.villain})
          </span>
          <span className="stat-k">Occupation</span>
          <span className="stat-v">
            {state.civilian.occupationLabel} (${state.civilian.monthlySalary}/mo)
          </span>
          <span className="stat-k">Apartment</span>
          <span className="stat-v">
            {state.civilian.apartment} (Rent ${state.civilian.monthlyRent} —{' '}
            {state.civilian.rentPaid ? 'Paid' : 'Due'})
          </span>
          <span className="stat-k">Work Project</span>
          <span className="stat-v">
            {state.civilian.workProjectName} ({state.civilian.workProgress}%)
          </span>
          <span className="stat-k">Costume</span>
          <span className="stat-v">{state.civilian.costumeSummary}</span>
          <span className="stat-k">Funds & Parts</span>
          <span className="stat-v">
            ${state.money.toLocaleString()} · {state.resourcePoints} Workshop Resource Points
          </span>
          <span className="stat-k">Health & Armor</span>
          <span className="stat-v">
            {state.hp} / {state.maxHp} HP (END × 4) · Armor: {state.powers.armorStrength}
            {state.powers.armorDescription ? ` (${state.powers.armorDescription})` : ''}
          </span>
        </div>
        <div style={{ marginTop: '0.75rem' }}>
          <PercentBar label="Current Health" value={hpPct} />
        </div>
      </section>

      {state.syndicate.active && (
        <section className="stats-section">
          <h3>
            {state.syndicate.mode === 'syndicate' ? 'Criminal Syndicate' : 'Civic Watch Network'}
          </h3>
          <div className="stat-grid-kv">
            <span className="stat-k">Operation</span>
            <span className="stat-v">{state.syndicate.operationType}</span>
            <span className="stat-k">Personnel</span>
            <span className="stat-v">
              {state.syndicate.memberCount} {state.syndicate.memberType}
            </span>
            <span className="stat-k">Weekly Income</span>
            <span className="stat-v">${state.syndicate.weeklyIncome.toLocaleString()}</span>
            <span className="stat-k">Equipment</span>
            <span className="stat-v">{state.syndicate.gearLevel}</span>
          </div>
        </section>
      )}
    </>
  );
};
