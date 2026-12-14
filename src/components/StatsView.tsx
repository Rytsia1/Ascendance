import React, { useState } from 'react';
import type { GameState } from '../types/gameState';
import { ORIGIN_BY_ID } from '../data/origins';
import { POWER_BY_ID } from '../data/powers';
import { getAttributeTier } from '../engine/stats';

interface StatsViewProps {
  state: GameState;
  onReturn: () => void;
}

type StatsTab = 'main' | 'gear' | 'guide';

const PercentBar: React.FC<{ label: string; value: number; note?: string }> = ({
  label,
  value,
  note,
}) => (
  <div className="stat-bar-row">
    <div className="stat-bar-header">
      <span>
        <strong>{label}</strong>
        {note ? ` (${note})` : ''}
      </span>
      <span>{value}%</span>
    </div>
    <div className="stat-bar-track">
      <div className="stat-bar-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  </div>
);

const OpposedBar: React.FC<{ leftLabel: string; rightLabel: string; leftValue: number }> = ({
  leftLabel,
  rightLabel,
  leftValue,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(leftValue)));
  const rightValue = 100 - clamped;
  return (
    <div className="stat-bar-row">
      <div className="stat-bar-header">
        <span>
          {leftLabel}: {clamped}%
        </span>
        <span>
          {rightValue}% :{rightLabel}
        </span>
      </div>
      <div className="stat-bar-track">
        <div className="stat-bar-fill" style={{ width: `${clamped}%` }} />
        <div className="stat-bar-fill-right" style={{ width: `${rightValue}%` }} />
      </div>
    </div>
  );
};

export const StatsView: React.FC<StatsViewProps> = ({ state, onReturn }) => {
  const [tab, setTab] = useState<StatsTab>('main');
  const hpPct = Math.round((state.hp / state.maxHp) * 100);
  const originName = state.powerOrigin ? ORIGIN_BY_ID[state.powerOrigin]?.name : 'Unawakened';

  return (
    <article>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '0.85rem' }}>
        <h1 className="scene-heading" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
          {state.civilian.alias} — Character Stats
        </h1>
        <button type="button" className="btn btn-primary" onClick={onReturn}>
          Return to Story
        </button>
      </div>

      <div className="tab-strip" role="tablist">
        <button
          type="button"
          className={`btn ${tab === 'main' ? 'btn-active' : ''}`}
          onClick={() => setTab('main')}
        >
          Main Stats & Powers
        </button>
        <button
          type="button"
          className={`btn ${tab === 'gear' ? 'btn-active' : ''}`}
          onClick={() => setTab('gear')}
        >
          Weapons & Inventory
        </button>
        <button
          type="button"
          className={`btn ${tab === 'guide' ? 'btn-active' : ''}`}
          onClick={() => setTab('guide')}
        >
          Attribute Guide
        </button>
      </div>

      {tab === 'main' && (
        <>
          <section className="stats-section">
            <h3>Identity & Status</h3>
            <div className="stat-grid-kv">
              <span className="stat-k">Civilian Name</span>
              <span className="stat-v">
                {state.civilian.firstName} {state.civilian.surname}
              </span>
              <span className="stat-k">Classification</span>
              <span className="stat-v">
                {state.powerTierLabel} ({originName})
              </span>
              <span className="stat-k">Path</span>
              <span className="stat-v" style={{ textTransform: 'capitalize' }}>
                {state.alignmentPath}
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

          <section className="stats-section">
            <h3>Core Attributes</h3>
            <PercentBar
              label="STRENGTH"
              value={state.attributes.strength}
              note={getAttributeTier('strength', state.attributes.strength)}
            />
            <PercentBar
              label="AGILITY"
              value={state.attributes.agility}
              note={getAttributeTier('agility', state.attributes.agility)}
            />
            <PercentBar
              label="ENDURANCE"
              value={state.attributes.endurance}
              note={getAttributeTier('endurance', state.attributes.endurance)}
            />
            <PercentBar
              label="INTELLIGENCE"
              value={state.attributes.intelligence}
              note={getAttributeTier('intelligence', state.attributes.intelligence)}
            />
            <PercentBar
              label="PSYCHE"
              value={state.attributes.psyche}
              note={getAttributeTier('psyche', state.attributes.psyche)}
            />
          </section>

          <section className="stats-section">
            <h3>Skills & Abilities</h3>
            <PercentBar label="Fighting" value={state.skills.fighting} />
            <PercentBar label="Marksmanship" value={state.skills.marksmanship} />
            <PercentBar label="First Aid" value={state.skills.firstAid} />
            <PercentBar label="Journalism" value={state.skills.journalism} />
            <PercentBar label="Law" value={state.skills.law} />
            <PercentBar label="Engineering" value={state.skills.engineering} />
          </section>

          <section className="stats-section">
            <h3>Personality</h3>
            <OpposedBar leftLabel="Arrogant" rightLabel="Humble" leftValue={state.personality.arrogant} />
            <OpposedBar leftLabel="Aggressive" rightLabel="Peaceful" leftValue={state.personality.aggressive} />
            <OpposedBar leftLabel="Charismatic" rightLabel="Awkward" leftValue={state.personality.charismatic} />
            <OpposedBar leftLabel="Kind" rightLabel="Harsh" leftValue={state.personality.kind} />
            <OpposedBar leftLabel="Cautious" rightLabel="Impulsive" leftValue={state.personality.cautious} />
            <OpposedBar
              leftLabel={state.alignmentPath === 'villain' ? 'Pragmatic' : 'Paladin'}
              rightLabel={state.alignmentPath === 'villain' ? 'Ruthless Villain' : 'Vigilante'}
              leftValue={state.personality.moralAxis}
            />
          </section>

          <section className="stats-section">
            <h3>Relationships & City Factions</h3>
            <PercentBar label="Captain Elena Vance (Metro Special Crimes)" value={state.relationships.elenaVance} />
            <PercentBar label="Marcus Chen (Civilian Friend)" value={state.relationships.marcusChen} />
            <PercentBar label="Nyx (Underworld Fixer)" value={state.relationships.nyx} />
            <PercentBar label={`${state.dealerName} (Ironworks Armory)`} value={state.relationships.armoryDealer} />
            <PercentBar label="Public Trust" value={state.factions.publicTrust} />
            <PercentBar label="Vanguard Bureau Standing" value={state.factions.vanguardStanding} />
            <PercentBar label="Underworld Infamy" value={state.factions.underworldInfamy} />
          </section>

          <section className="stats-section">
            <h3>Powers & Traits ({state.powers.purchasedIds.length})</h3>
            {state.powers.purchasedIds.length === 0 ? (
              <p className="topbar-subtitle">No powers selected yet.</p>
            ) : (
              <ul style={{ margin: 0, paddingLeft: '1.2rem', lineHeight: 1.65 }}>
                {state.powers.purchasedIds.map((id) => {
                  const p = POWER_BY_ID[id];
                  return <li key={id}>{p ? `${p.name} — ${p.summary}` : id}</li>;
                })}
              </ul>
            )}
          </section>
        </>
      )}

      {tab === 'gear' && (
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
      )}

      {tab === 'guide' && (
        <section className="stats-section story-prose">
          <h3>Understanding Core Attributes</h3>
          <p>
            <strong>STRENGTH:</strong> Governs bare-handed and melee weapon damage. 6–9 is average human;
            21–30 is Olympic Athlete; 31–50 lifts multi-ton vehicles; 71+ reaches Titan class.
          </p>
          <p>
            <strong>AGILITY:</strong> Governs evasion in combat, acrobatics, and firearm damage. High
            agility lets you weave through gunfire and avoid enemy blows completely.
          </p>
          <p>
            <strong>ENDURANCE:</strong> Determines your Maximum Health (<code>ENDURANCE × 4</code>) and
            stamina under sustained punishment.
          </p>
          <p>
            <strong>INTELLIGENCE:</strong> Unlocks Inventor powers (INT 20–60), Apartment Workshop
            crafting blueprints, faster day-job completion, and investigative breakthroughs.
          </p>
          <p>
            <strong>PSYCHE:</strong> Strengthens telekinetic damage, mental resistance, and high-stakes
            intimidation or parley checks.
          </p>
        </section>
      )}
    </article>
  );
};
