import React from 'react';
import type { Attributes, Skills } from '../../types/gameState';
import { getAttributeTier } from '../../engine/stats';
import { PercentBar } from './StatBars';

interface AttributesAndSkillsSectionProps {
  attributes: Attributes;
  skills: Skills;
}

export const AttributesAndSkillsSection: React.FC<AttributesAndSkillsSectionProps> = ({
  attributes,
  skills,
}) => (
  <>
    <section className="stats-section">
      <h3>Core Attributes</h3>
      <PercentBar
        label="STRENGTH"
        value={attributes.strength}
        note={getAttributeTier('strength', attributes.strength)}
      />
      <PercentBar
        label="AGILITY"
        value={attributes.agility}
        note={getAttributeTier('agility', attributes.agility)}
      />
      <PercentBar
        label="ENDURANCE"
        value={attributes.endurance}
        note={getAttributeTier('endurance', attributes.endurance)}
      />
      <PercentBar
        label="INTELLIGENCE"
        value={attributes.intelligence}
        note={getAttributeTier('intelligence', attributes.intelligence)}
      />
      <PercentBar
        label="PSYCHE"
        value={attributes.psyche}
        note={getAttributeTier('psyche', attributes.psyche)}
      />
    </section>

    <section className="stats-section">
      <h3>Skills & Abilities</h3>
      <PercentBar label="Fighting" value={skills.fighting} />
      <PercentBar label="Marksmanship" value={skills.marksmanship} />
      <PercentBar label="First Aid" value={skills.firstAid} />
      <PercentBar label="Journalism" value={skills.journalism} />
      <PercentBar label="Law" value={skills.law} />
      <PercentBar label="Engineering" value={skills.engineering} />
    </section>
  </>
);
