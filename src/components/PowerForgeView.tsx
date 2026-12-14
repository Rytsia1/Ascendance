import React, { useState } from 'react';
import type { GameState, PowerCategory } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import { ORIGIN_BY_ID } from '../data/origins';
import { getPowersForCategory } from '../engine/powerSystem';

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
    <article>
      <div className="chapter-banner">{state.chapterTitle}</div>
      <h1 className="scene-heading">
        {typeof scene.heading === 'function' ? scene.heading(state) : scene.heading}
      </h1>

      {state.narrativeFeed.length > 0 && (
        <div className="notice-stack" role="status" aria-live="polite">
          {state.narrativeFeed.map((msg, idx) => (
            <div key={idx} className="notice-box">
              {msg}
            </div>
          ))}
        </div>
      )}

      <div className="story-prose">
        {scene.paragraphs(state).map((p, i) => (
          <p key={i}>{p}</p>
        ))}
      </div>

      <div className="forge-header-bar">
        <div>
          <div className="forge-points">
            Hero Points Remaining: {state.heroPointsRemaining} / {state.startingHeroPoints}
          </div>
          <div className="topbar-subtitle">
            Origin: {originName}
            {state.allForOneUnlocked ? ' · AllForOne (All 10 Origins Unlocked)' : ''} · Owned:{' '}
            {state.powers.purchasedIds.length} · INT: {state.attributes.intelligence} · Max HP:{' '}
            {state.maxHp}
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn"
            disabled={state.powers.purchasedIds.length === 0}
            onClick={onResetPowers}
          >
            Reset Selections
          </button>
          <button type="button" className="btn btn-primary" onClick={onFinishForge}>
            Finish Selecting Powers
          </button>
        </div>
      </div>

      <div className="tab-strip" role="tablist" aria-label="Power categories">
        {CATEGORY_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeCat === tab.id}
            className={`btn ${activeCat === tab.id ? 'btn-active' : ''}`}
            onClick={() => setActiveCat(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {items.length === 0 ? (
          <p className="topbar-subtitle">
            No powers from your current Origin belong to this category. Try another category tab!
          </p>
        ) : (
          items.map(({ power, owned, eligible, reason }) => (
            <div key={power.id} className={`power-card ${owned ? 'owned' : ''}`}>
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

              <button
                type="button"
                className={`btn ${eligible ? 'btn-primary' : ''}`}
                disabled={!eligible}
                onClick={() => onBuyPower(power.id)}
              >
                {owned ? 'Owned' : `Buy (${power.cost})`}
              </button>
            </div>
          ))
        )}
      </div>

      <div style={{ marginTop: '1.4rem', display: 'flex', justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-primary" onClick={onFinishForge}>
          I am done selecting my powers →
        </button>
      </div>
    </article>
  );
};
