import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { GameState, PowerCategory } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import { ORIGIN_BY_ID } from '../data/origins';
import { getPowersForCategory } from '../engine/powerSystem';
import {
  EDITORIAL_EASE,
  MotionButton,
  NoticeStack,
  PANEL_EXIT_TRANSITION,
  SceneStage,
  SlidingTabButton,
  StaggerItem,
  TACTILE_SPRING,
} from './motion/MotionPrimitives';

const CATEGORY_TABS: Array<{ id: PowerCategory; label: string }> = [
  { id: 'movement', label: 'Movement' },
  { id: 'attributes', label: 'Attributes' },
  { id: 'defensive', label: 'Defensive' },
  { id: 'offensive', label: 'Offensive' },
  { id: 'miscellaneous', label: 'Miscellaneous' },
  { id: 'other', label: 'Background & Wealth' },
];

interface PowerForgeViewProps {
  scene: SceneNode;
  state: GameState;
  onBuyPower: (powerId: string) => void;
  onResetPowers: () => void;
  onFinishForge: () => void;
}

export const PowerForgeView: React.FC<PowerForgeViewProps> = ({
  scene,
  state,
  onBuyPower,
  onResetPowers,
  onFinishForge,
}) => {
  const [activeCat, setActiveCat] = useState<PowerCategory>(
    state.powerOrigin === 'inventor' ? 'attributes' : 'movement',
  );

  const originName = state.powerOrigin ? ORIGIN_BY_ID[state.powerOrigin]?.name : 'Unassigned';
  const items = getPowersForCategory(state, activeCat);

  return (
    <SceneStage>
      <div className="chapter-banner">{state.chapterTitle}</div>
      <h1 className="scene-heading">
        {typeof scene.heading === 'function' ? scene.heading(state) : scene.heading}
      </h1>

      <NoticeStack messages={state.narrativeFeed} />

      <div className="story-prose">
        {scene.paragraphs(state).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <div className="forge-header-bar">
        <div>
          <motion.div
            key={state.heroPointsRemaining}
            className="forge-points"
            initial={{ opacity: 0.65, y: -3 }}
            animate={{ opacity: 1, y: 0, transition: TACTILE_SPRING }}
          >
            Hero Points Remaining: {state.heroPointsRemaining} / {state.startingHeroPoints}
          </motion.div>
          <div className="topbar-subtitle">
            Origin: {originName}
            {state.allForOneUnlocked ? ' · AllForOne (All 10 Origins Unlocked)' : ''} · Owned:{' '}
            {state.powers.purchasedIds.length} · INT: {state.attributes.intelligence} · Max HP:{' '}
            {state.maxHp}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          <MotionButton
            className="btn"
            disabled={state.powers.purchasedIds.length === 0}
            onClick={onResetPowers}
          >
            Reset Selections
          </MotionButton>
          <MotionButton className="btn btn-primary" onClick={onFinishForge}>
            Finish Selecting Powers
          </MotionButton>
        </div>
      </div>

      <div className="tab-strip" role="tablist" aria-label="Power categories">
        {CATEGORY_TABS.map((tab) => (
          <SlidingTabButton
            key={tab.id}
            role="tab"
            aria-selected={activeCat === tab.id}
            active={activeCat === tab.id}
            layoutId="forge-category-pill"
            onClick={() => setActiveCat(tab.id)}
          >
            {tab.label}
          </SlidingTabButton>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeCat}
          role="tabpanel"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0, transition: { duration: 0.2, ease: EDITORIAL_EASE } }}
          exit={{ opacity: 0, y: -4, transition: PANEL_EXIT_TRANSITION }}
        >
          {items.length === 0 ? (
            <p className="topbar-subtitle">
              No powers from your current Origin belong to this category. Try another category tab!
            </p>
          ) : (
            items.map(({ power, owned, eligible, reason }, idx) => (
              <StaggerItem key={power.id} index={idx}>
                <div className={`power-card ${owned ? 'owned' : ''}`}>
                  <div>
                    <div className="power-card-name">
                      <span>{power.name}</span>
                      <span className="tag-pill">{power.cost} pts</span>
                      {power.isDlcVariant && <span className="tag-pill">Expanded</span>}
                      {owned && <span className="tag-pill">Owned</span>}
                    </div>
                    <div className="power-card-desc">{power.summary}</div>
                    {power.mechanicNote && (
                      <div className="choice-hint" style={{ marginTop: '0.25rem' }}>
                        Note: {power.mechanicNote}
                      </div>
                    )}
                    {!owned && !eligible && reason && (
                      <div className="choice-disabled-reason" style={{ marginTop: '0.2rem' }}>
                        {reason}
                      </div>
                    )}
                  </div>

                  <MotionButton
                    className={`btn ${eligible ? 'btn-primary' : ''}`}
                    disabled={!eligible}
                    onClick={() => onBuyPower(power.id)}
                  >
                    {owned ? 'Owned' : `Buy (${power.cost})`}
                  </MotionButton>
                </div>
              </StaggerItem>
            ))
          )}
        </motion.div>
      </AnimatePresence>

      <div style={{ marginTop: '1.4rem', display: 'flex', justifyContent: 'flex-end' }}>
        <MotionButton className="btn btn-primary" onClick={onFinishForge}>
          I am done selecting my powers →
        </MotionButton>
      </div>
    </SceneStage>
  );
};
