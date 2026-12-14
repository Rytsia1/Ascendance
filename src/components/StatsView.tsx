import React, { useState } from 'react';
import type { GameState } from '../types/gameState';
import { IdentityAndOpsSection } from './stats/IdentityAndOpsSection';
import { AttributesAndSkillsSection } from './stats/AttributesAndSkillsSection';
import { PersonalityAndSocialSection } from './stats/PersonalityAndSocialSection';
import { PowersListSection } from './stats/PowersListSection';
import { GearInventoryTab } from './stats/GearInventoryTab';
import { AttributeGuideTab } from './stats/AttributeGuideTab';

interface StatsViewProps {
  state: GameState;
  onReturn: () => void;
}

type StatsTab = 'main' | 'gear' | 'guide';

export const StatsView: React.FC<StatsViewProps> = ({ state, onReturn }) => {
  const [tab, setTab] = useState<StatsTab>('main');

  return (
    <article>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
        }}
      >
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
          <IdentityAndOpsSection state={state} />
          <AttributesAndSkillsSection attributes={state.attributes} skills={state.skills} />
          <PersonalityAndSocialSection
            alignmentPath={state.alignmentPath}
            personality={state.personality}
            relationships={state.relationships}
            factions={state.factions}
            dealerName={state.dealerName}
          />
          <PowersListSection purchasedIds={state.powers.purchasedIds} />
        </>
      )}

      {tab === 'gear' && <GearInventoryTab state={state} />}

      {tab === 'guide' && <AttributeGuideTab />}
    </article>
  );
};
