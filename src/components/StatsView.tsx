import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { GameState } from '../types/gameState';
import { IdentityAndOpsSection } from './stats/IdentityAndOpsSection';
import { AttributesAndSkillsSection } from './stats/AttributesAndSkillsSection';
import { PersonalityAndSocialSection } from './stats/PersonalityAndSocialSection';
import { PowersListSection } from './stats/PowersListSection';
import { GearInventoryTab } from './stats/GearInventoryTab';
import { AttributeGuideTab } from './stats/AttributeGuideTab';
import {
  EDITORIAL_EASE,
  MotionButton,
  PANEL_EXIT_TRANSITION,
  SceneStage,
  SlidingTabButton,
} from './motion/MotionPrimitives';

interface StatsViewProps {
  state: GameState;
  onReturn: () => void;
}

type StatsTab = 'main' | 'gear' | 'guide';

export const StatsView: React.FC<StatsViewProps> = ({ state, onReturn }) => {
  const [tab, setTab] = useState<StatsTab>('main');

  return (
    <SceneStage>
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
        <MotionButton className="btn btn-primary" onClick={onReturn}>
          Return to Story
        </MotionButton>
      </div>

      <div className="tab-strip" role="tablist">
        <SlidingTabButton
          role="tab"
          aria-selected={tab === 'main'}
          active={tab === 'main'}
          layoutId="stats-tab-pill"
          onClick={() => setTab('main')}
        >
          Main Stats &amp; Powers
        </SlidingTabButton>
        <SlidingTabButton
          role="tab"
          aria-selected={tab === 'gear'}
          active={tab === 'gear'}
          layoutId="stats-tab-pill"
          onClick={() => setTab('gear')}
        >
          Weapons &amp; Inventory
        </SlidingTabButton>
        <SlidingTabButton
          role="tab"
          aria-selected={tab === 'guide'}
          active={tab === 'guide'}
          layoutId="stats-tab-pill"
          onClick={() => setTab('guide')}
        >
          Attribute Guide
        </SlidingTabButton>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={tab}
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.22, ease: EDITORIAL_EASE } }}
          exit={{ opacity: 0, y: -4, transition: PANEL_EXIT_TRANSITION }}
        >
          {tab === 'main' && (
            <>
              <IdentityAndOpsSection state={state} />
              <AttributesAndSkillsSection attributes={state.attributes} skills={state.skills} />
              <PersonalityAndSocialSection state={state} />
              <PowersListSection
                purchasedIds={state.powers.purchasedIds}
                powers={state.powers}
                powerOrigin={state.powerOrigin}
              />
            </>
          )}

          {tab === 'gear' && <GearInventoryTab state={state} />}

          {tab === 'guide' && <AttributeGuideTab attributes={state.attributes} />}
        </motion.div>
      </AnimatePresence>
    </SceneStage>
  );
};
