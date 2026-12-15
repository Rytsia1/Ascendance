import React from 'react';
import type { GameState } from '../../types/gameState';
import {
  formatFamilyLocation,
  getDeceasedFamilyMembers,
  getLivingFamilyMembers,
} from '../../engine/stats';
import { getPersonalityCompassProfile } from '../../engine/alignment';
import { OpposedBar, PercentBar } from './StatBars';

interface PersonalityAndSocialSectionProps {
  state: GameState;
}

export const PersonalityAndSocialSection: React.FC<PersonalityAndSocialSectionProps> = ({
  state,
}) => {
  const { personality, relationships, factions, dealerName } = state;
  const livingFamily = getLivingFamilyMembers(state);
  const deceasedFamily = getDeceasedFamilyMembers(state);
  const voice = getPersonalityCompassProfile(personality);

  return (
    <>
      <section className="stats-section">
        <h3>Personality &amp; Narrative Voice</h3>
        <p className="topbar-subtitle" style={{ margin: '0 0 0.65rem' }}>
          Independent internal temperament—separate from Fairfield public opinion or UHA dossiers.
          Your dominant traits automatically shape how you speak and unlock tailored dialogue approaches.
        </p>

        <div className="tension-banner severity-aligned" style={{ marginBottom: '0.85rem' }}>
          <strong>Active Temperament: {voice.archetypeTitle}</strong>
          <span>{voice.voiceDescription}</span>
          {voice.activeApproaches.length > 0 && (
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginTop: '0.45rem' }}>
              {voice.activeApproaches.map((app) => (
                <span key={app.id} className="tag-pill">
                  {app.label} ({app.triggerLabel})
                </span>
              ))}
            </div>
          )}
        </div>

        <OpposedBar
          leftLabel="Idealist"
          rightLabel="Pragmatic"
          leftValue={personality.moralAxis}
        />
        <OpposedBar
          leftLabel="Open"
          rightLabel="Guarded"
          leftValue={personality.openness ?? 50}
        />
        <OpposedBar
          leftLabel="Aggressive"
          rightLabel="Peaceful"
          leftValue={personality.aggressive}
        />
        <OpposedBar
          leftLabel="Calculating"
          rightLabel="Impulsive"
          leftValue={personality.cautious}
        />
        <OpposedBar leftLabel="Kind" rightLabel="Harsh" leftValue={personality.kind} />
        <OpposedBar
          leftLabel="Charismatic"
          rightLabel="Awkward"
          leftValue={personality.charismatic}
        />
        <OpposedBar leftLabel="Bold" rightLabel="Humble" leftValue={personality.arrogant} />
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
        <h3>Fairfield Contacts &amp; Faction Standing</h3>
        <p className="topbar-subtitle" style={{ margin: '0 0 0.65rem' }}>
          External reputation &amp; relationships—driven by what witnesses and agencies actually see.
        </p>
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
