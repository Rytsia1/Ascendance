import React from 'react';
import type { AlignmentPath, Factions, Personality, Relationships } from '../../types/gameState';
import { OpposedBar, PercentBar } from './StatBars';

interface PersonalityAndSocialSectionProps {
  alignmentPath: AlignmentPath;
  personality: Personality;
  relationships: Relationships;
  factions: Factions;
  dealerName: string;
}

export const PersonalityAndSocialSection: React.FC<PersonalityAndSocialSectionProps> = ({
  alignmentPath,
  personality,
  relationships,
  factions,
  dealerName,
}) => (
  <>
    <section className="stats-section">
      <h3>Personality</h3>
      <OpposedBar leftLabel="Arrogant" rightLabel="Humble" leftValue={personality.arrogant} />
      <OpposedBar leftLabel="Aggressive" rightLabel="Peaceful" leftValue={personality.aggressive} />
      <OpposedBar
        leftLabel="Charismatic"
        rightLabel="Awkward"
        leftValue={personality.charismatic}
      />
      <OpposedBar leftLabel="Kind" rightLabel="Harsh" leftValue={personality.kind} />
      <OpposedBar leftLabel="Cautious" rightLabel="Impulsive" leftValue={personality.cautious} />
      <OpposedBar
        leftLabel={alignmentPath === 'villain' ? 'Pragmatic' : 'Paladin'}
        rightLabel={alignmentPath === 'villain' ? 'Ruthless Villain' : 'Vigilante'}
        leftValue={personality.moralAxis}
      />
    </section>

    <section className="stats-section">
      <h3>Relationships & City Factions</h3>
      <PercentBar
        label="Captain Elena Vance (Metro Special Crimes)"
        value={relationships.elenaVance}
      />
      <PercentBar label="Marcus Chen (Civilian Friend)" value={relationships.marcusChen} />
      <PercentBar label="Nyx (Underworld Fixer)" value={relationships.nyx} />
      <PercentBar label={`${dealerName} (Ironworks Armory)`} value={relationships.armoryDealer} />
      <PercentBar label="Public Trust" value={factions.publicTrust} />
      <PercentBar label="Vanguard Bureau Standing" value={factions.vanguardStanding} />
      <PercentBar label="Underworld Infamy" value={factions.underworldInfamy} />
    </section>
  </>
);
