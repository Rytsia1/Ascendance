import React from 'react';
import type { Attributes } from '../../types/gameState';
import { getAttributeTier } from '../../engine/stats';

interface AttributeGuideTabProps {
  attributes?: Attributes;
}

interface BenchmarkRow {
  range: string;
  tier: string;
  detail: string;
  min: number;
  max: number;
}

const ATTRIBUTE_BENCHMARKS: Array<{
  key: keyof Attributes;
  title: string;
  overview: string;
  rows: BenchmarkRow[];
}> = [
  {
    key: 'strength',
    title: 'Strength (STR)',
    overview: 'Governs unarmed and melee weapon damage, breaching obstacles, and heavy lifting.',
    rows: [
      { range: '1–5', tier: 'Feeble', detail: 'Frail; struggles to lift more than 25 lbs.', min: 0, max: 5 },
      { range: '6–9', tier: 'Average', detail: 'Everyday civilian; lifts ~80–120 lbs.', min: 6, max: 9 },
      { range: '10–20', tier: 'Strong', detail: 'Heavy lifter / street brawler; lifts 200–400 lbs.', min: 10, max: 20 },
      { range: '21–30', tier: 'Olympic Athlete', detail: 'Peak human powerlifter; lifts up to 800 lbs.', min: 21, max: 30 },
      { range: '31–50', tier: 'Superhuman', detail: 'Flips sedans and bends steel rebar (1–5 tons).', min: 31, max: 50 },
      { range: '51–70', tier: 'Monstrous', detail: 'Hefts delivery trucks and rail cars (10–25 tons).', min: 51, max: 70 },
      { range: '71–90', tier: 'Titan', detail: 'Tosses armored transports and shatters concrete pillars (50+ tons).', min: 71, max: 90 },
      { range: '91–100', tier: 'Unbelievable', detail: 'Class-100 juggernaut capable of leveling city blocks.', min: 91, max: 100 },
    ],
  },
  {
    key: 'agility',
    title: 'Agility (AGI)',
    overview: 'Governs dodge probability, acrobatics, Speed Flurry damage, and firearm/bow damage.',
    rows: [
      { range: '1–5', tier: 'Impaired', detail: 'Sluggish balance; easy target in any brawl.', min: 0, max: 5 },
      { range: '6–9', tier: 'Average', detail: 'Normal coordination and street reflexes.', min: 6, max: 9 },
      { range: '10–20', tier: 'Good', detail: 'Nimble athlete; ducks wild swings reliably.', min: 10, max: 20 },
      { range: '21–30', tier: 'Olympic Athlete', detail: 'World-class gymnast; slips past multiple attackers.', min: 21, max: 30 },
      { range: '31–50', tier: 'Superhuman', detail: 'Ducks aimed handgun fire and vaults across rooftops.', min: 31, max: 50 },
      { range: '51–70', tier: 'Incredible', detail: 'Blurs between automatic bursts and intercepts blades mid-air.', min: 51, max: 70 },
      { range: '71–90', tier: 'Unearthly', detail: 'Near-untouchable kinetic blur in close quarters.', min: 71, max: 90 },
      { range: '91–100', tier: 'Unbelievable', detail: 'Moves faster than standard human vision can track.', min: 91, max: 100 },
    ],
  },
  {
    key: 'endurance',
    title: 'Endurance (END)',
    overview: 'Sets Maximum Health (END × 4), overnight sleep healing (+1 to +10 HP), and trauma survival.',
    rows: [
      { range: '1–5', tier: 'Weak', detail: '4–20 HP; a single heavy punch can drop you.', min: 0, max: 5 },
      { range: '6–9', tier: 'Average', detail: '24–36 HP; ordinary human threshold.', min: 6, max: 9 },
      { range: '10–20', tier: 'Good', detail: '40–80 HP; walks off street brawls and broken ribs.', min: 10, max: 20 },
      { range: '21–30', tier: 'Olympic Athlete', detail: '84–120 HP; marathon stamina, survives pistol hits.', min: 21, max: 30 },
      { range: '31–50', tier: 'Remarkable', detail: '124–200 HP; endures rifle bursts and collapsed walls.', min: 31, max: 50 },
      { range: '51–70', tier: 'Monstrous', detail: '204–280 HP; stands up after direct explosions.', min: 51, max: 70 },
      { range: '71–90', tier: 'Unearthly', detail: '284–360 HP; shrugs off sustained anti-armor fire.', min: 71, max: 90 },
      { range: '91–100', tier: 'Unbelievable', detail: '364–400 HP; practically unkillable juggernaut vitality.', min: 91, max: 100 },
    ],
  },
  {
    key: 'intelligence',
    title: 'Intelligence (INT)',
    overview: 'Unlocks Inventor exo-armor/gadgets (INT 10–70), Workshop blueprints, faster work shifts, and investigative leaps.',
    rows: [
      { range: '1–5', tier: 'Impaired', detail: 'IQ < 85; struggles with complex technical work.', min: 0, max: 5 },
      { range: '6–9', tier: 'Average', detail: 'IQ 90–110; everyday adult reasoning.', min: 6, max: 9 },
      { range: '10–20', tier: 'Clever', detail: 'IQ 115–135; sharp analyst and quick problem solver.', min: 10, max: 20 },
      { range: '21–30', tier: 'Smart', detail: 'IQ 140–160; Mensa-tier engineer or investigator.', min: 21, max: 30 },
      { range: '31–50', tier: 'Genius', detail: 'IQ 165–200; builds bleeding-edge exo-tech in a garage.', min: 31, max: 50 },
      { range: '51–70', tier: 'Amazing', detail: 'IQ 205–250; designs plasma accelerators and predictive AI.', min: 51, max: 70 },
      { range: '71–90', tier: 'Unearthly', detail: 'IQ 255–300; generational polymath operating beyond peer review.', min: 71, max: 90 },
      { range: '91–100', tier: 'Unbelievable', detail: 'IQ 301+; super-intellect modeling entire cities in real time.', min: 91, max: 100 },
    ],
  },
  {
    key: 'psyche',
    title: 'Psyche (PSY)',
    overview: 'Powers telekinesis, mental/energy ray precision, psychic defense, intimidation, and dream-walking resilience.',
    rows: [
      { range: '1–5', tier: 'Weak', detail: 'Easily rattled by fear, interrogation, or psychic intrusion.', min: 0, max: 5 },
      { range: '6–9', tier: 'Average', detail: 'Ordinary civilian composure under pressure.', min: 6, max: 9 },
      { range: '10–20', tier: 'Strong', detail: 'Steady nerves; resists casual persuasion and panic.', min: 10, max: 20 },
      { range: '21–30', tier: 'Stubborn', detail: 'Iron focus; hard to intimidate or read telepathically.', min: 21, max: 30 },
      { range: '31–50', tier: 'Remarkable', detail: 'Formidable psionic willpower; bends crowds and metal.', min: 31, max: 50 },
      { range: '51–70', tier: 'Indomitable', detail: 'Fortress mind; overwhelms trained mentalists.', min: 51, max: 70 },
      { range: '71–90', tier: 'Unearthly', detail: 'Commands rooms by presence alone; apex telekinetic force.', min: 71, max: 90 },
      { range: '91–100', tier: 'Unbelievable', detail: 'Transcendent consciousness immune to mortal coercion.', min: 91, max: 100 },
    ],
  },
];

export const AttributeGuideTab: React.FC<AttributeGuideTabProps> = ({ attributes }) => (
  <div className="story-prose">
    <section className="stats-section">
      <h3>8-Tier Attribute Benchmark Guide</h3>
      <p className="topbar-subtitle" style={{ marginBottom: '0.75rem' }}>
        Every Core Attribute runs from 1 to 100 across eight concrete tiers. Your current tier for
        each attribute is highlighted below.
      </p>
    </section>

    {ATTRIBUTE_BENCHMARKS.map((block) => {
      const currentVal = attributes ? attributes[block.key] : undefined;
      const currentTier =
        currentVal !== undefined ? getAttributeTier(block.key, currentVal) : undefined;

      return (
        <section key={block.key} className="stats-section">
          <h3>
            {block.title}
            {currentVal !== undefined && (
              <span className="topbar-subtitle" style={{ marginLeft: '0.5rem' }}>
                — Current: {currentVal} ({currentTier})
              </span>
            )}
          </h3>
          <p className="topbar-subtitle" style={{ marginBottom: '0.55rem' }}>
            {block.overview}
          </p>
          <div className="stat-grid-kv">
            {block.rows.map((row) => {
              const isCurrent =
                currentVal !== undefined && currentVal >= row.min && currentVal <= row.max;
              return (
                <React.Fragment key={row.range}>
                  <span
                    className="stat-k"
                    style={isCurrent ? { fontWeight: 700, color: 'var(--accent)' } : undefined}
                  >
                    {row.range} · {row.tier}
                    {isCurrent ? ' ★' : ''}
                  </span>
                  <span
                    className="stat-v"
                    style={isCurrent ? { fontWeight: 600 } : undefined}
                  >
                    {row.detail}
                  </span>
                </React.Fragment>
              );
            })}
          </div>
        </section>
      );
    })}
  </div>
);
