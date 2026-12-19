import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { GameState, InventorMode, PowerCategory } from '../types/gameState';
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

const ANIMAL_FORM_PRESETS: Array<{ id: string | null; label: string }> = [
  { id: null, label: 'Human Only' },
  { id: 'human-wolf', label: 'Human-Wolf' },
  { id: 'human-cat', label: 'Human-Cat' },
  { id: 'human-snake', label: 'Human-Snake' },
  { id: 'human-bird', label: 'Human-Bird' },
  { id: 'human-shark', label: 'Human-Shark' },
  { id: 'human-ferret', label: 'Human-Ferret' },
];

interface PowerForgeViewProps {
  scene: SceneNode;
  state: GameState;
  onBuyPower: (powerId: string) => void;
  onSetInventorMode?: (mode: InventorMode) => void;
  onSetAnimalForm?: (form: string | null) => void;
  onResetPowers: () => void;
  onFinishForge: () => void;
}

export const PowerForgeView: React.FC<PowerForgeViewProps> = ({
  scene,
  state,
  onBuyPower,
  onSetInventorMode,
  onSetAnimalForm,
  onResetPowers,
  onFinishForge,
}) => {
  const [activeCat, setActiveCat] = useState<PowerCategory>(
    state.powerOrigin === 'inventor' ? 'attributes' : 'movement',
  );
  const [customAnimalInput, setCustomAnimalInput] = useState<string>('');

  const originName = state.powerOrigin ? ORIGIN_BY_ID[state.powerOrigin]?.name : 'Unassigned';
  const items = getPowersForCategory(state, activeCat);
  const inventorMode: InventorMode = state.powers.inventorMode ?? 'powered_suit';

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

      {state.powerOrigin === 'inventor' && onSetInventorMode && (
        <div className="stats-section" style={{ marginBottom: '0.9rem' }}>
          <h3 style={{ marginBottom: '0.4rem' }}>Inventor Build Architecture</h3>
          <p className="topbar-subtitle" style={{ marginBottom: '0.6rem' }}>
            Choose whether to fight inside a wearable Powered Exo-Armor Suit (includes free Portable
            Exo-Frame Mk.I · Armor 10 &amp; unlocks Targeting HUDs) or weave compact Gadgets &amp;
            Force-Field emitters into a lighter street costume.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <MotionButton
              className={`btn ${inventorMode === 'powered_suit' ? 'btn-primary' : ''}`}
              onClick={() => onSetInventorMode('powered_suit')}
            >
              Powered Armor Suit {inventorMode === 'powered_suit' ? '(Active)' : ''}
            </MotionButton>
            <MotionButton
              className={`btn ${inventorMode === 'costume_gadgets' ? 'btn-primary' : ''}`}
              onClick={() => onSetInventorMode('costume_gadgets')}
            >
              Costume-Integrated Gadgets {inventorMode === 'costume_gadgets' ? '(Active)' : ''}
            </MotionButton>
          </div>
        </div>
      )}

      {state.powerOrigin === 'animal' && onSetAnimalForm && (
        <div className="stats-section" style={{ marginBottom: '0.9rem' }}>
          <h3 style={{ marginBottom: '0.4rem' }}>
            Primal Transformation Form:{' '}
            <span style={{ fontWeight: 500 }}>{state.powers.animalForm ?? 'Human Only'}</span>
          </h3>
          <p className="topbar-subtitle" style={{ marginBottom: '0.6rem' }}>
            Decide whether your Magliblirium awakening lets you shift into a humanoid animal form in
            action, or keep a fully human silhouette.
          </p>
          <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.55rem' }}>
            {ANIMAL_FORM_PRESETS.map((preset) => {
              const active = (state.powers.animalForm ?? null) === preset.id;
              return (
                <MotionButton
                  key={preset.label}
                  className={`btn ${active ? 'btn-primary' : ''}`}
                  onClick={() => onSetAnimalForm(preset.id)}
                >
                  {preset.label}
                </MotionButton>
              );
            })}
          </div>
          <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="text-input"
              style={{ flex: '1 1 200px', padding: '0.4rem 0.65rem' }}
              placeholder="Or type a custom form (e.g. human-panther, human-owl)..."
              maxLength={40}
              value={customAnimalInput}
              onChange={(e) => setCustomAnimalInput(e.target.value)}
            />
            <MotionButton
              className="btn"
              disabled={customAnimalInput.trim().length === 0}
              onClick={() => {
                onSetAnimalForm(customAnimalInput.trim());
                setCustomAnimalInput('');
              }}
            >
              Set Custom Form
            </MotionButton>
          </div>
        </div>
      )}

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
