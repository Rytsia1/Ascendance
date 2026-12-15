import React from 'react';
import type { GameState } from '../../types/gameState';
import {
  formatFamilyLocation,
  getDeceasedFamilyMembers,
  getLivingFamilyMembers,
} from '../../engine/stats';
import { OpposedBar, PercentBar } from './StatBars';

interface PersonalityAndSocialSectionProps {
  state: GameState;
}

export const PersonalityAndSocialSection: React.FC<PersonalityAndSocialSectionProps> = ({
  state,
}) => {
  const { alignmentPath, personality, relationships, factions, dealerName } = state;
  const livingFamily = getLivingFamilyMembers(state);
  const deceasedFamily = getDeceasedFamilyMembers(state);

  return (
    <>
      <section className="stats-section">
        <h3>Personality</h3>
        <OpposedBar leftLabel="Arrogant" rightLabel="Humble" leftValue={personality.arrogant} />
        <OpposedBar
          leftLabel="Aggressive"
          rightLabel="Peaceful"
          leftValue={personality.aggressive}
        />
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
        <h3>Family ({state.civilian.surname})</h3>
        {livingFamily.length > 0 ? (
          livingFamily.map((member) => (
            <PercentBar
              key={member.id}
              label={`${member.fullName} (${member.role} · ${formatFamilyLocation(member)})`}
              value={member.relationship}
            />
          ))
        ) : (
          <p className="topbar-subtitle" style={{ margin: '0.25rem 0 0.5rem' }}>
            No surviving immediate family remain in Fairfield City.
          </p>
        )}
        {deceasedFamily.length > 0 && (
          <p className="topbar-subtitle" style={{ marginTop: '0.5rem' }}>
            In Memoriam:{' '}
            {deceasedFamily
              .map(
                (m) =>
                  `${m.firstName} (${m.role}${m.lossCause ? ` — lost to ${m.lossCause}` : ''})`,
              )
              .join(' · ')}
          </p>
        )}
      </section>

      <section className="stats-section">
        <h3>Fairfield Contacts & Standing</h3>
        <PercentBar
          label="Detective Nora Halloway (Fairfield PD)"
          value={relationships.detectiveHalloway}
        />
        <PercentBar
          label={`${dealerName} (Ironworks Surplus & Armory)`}
          value={relationships.armoryDealer}
        />
        <PercentBar label="Sal (South Docks Broker)" value={relationships.docksBroker} />
        <PercentBar
          label="Agent Evelyn Park (UHA Midwest Desk)"
          value={relationships.uhaContact}
        />
        <PercentBar label="Fairfield Public Trust" value={factions.publicTrust} />
        <PercentBar label="United Heroes Alliance (UHA) Standing" value={factions.uhaStanding} />
        <PercentBar label="Fairfield Underworld Infamy" value={factions.underworldInfamy} />
      </section>
    </>
  );
};
