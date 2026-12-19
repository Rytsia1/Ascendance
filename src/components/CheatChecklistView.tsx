import React, { useMemo, useState } from 'react';
import type { CheatSettings, GameState } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import {
  CHEAT_ATTRIBUTE_STEPPERS,
  CHEAT_LIMITS,
  CHEAT_SKILL_STEPPERS,
  CHEAT_TOGGLE_OPTIONS,
  sanitizeCheatSettings,
  summarizeCheatSettings,
} from '../data/cheats';
import { cloneGameState, createDefaultCheatSettings } from '../engine/initialState';
import { applyCheatCode, applyCheatSettings, getDifficultyConfig } from '../engine/powerSystem';
import { MotionButton, SceneStage } from './motion/MotionPrimitives';

interface CheatChecklistViewProps {
  scene: SceneNode;
  state: GameState;
  onApplyCheats: (settings: CheatSettings, nextSceneId: string) => void;
  onCancel: (nextSceneId: string) => void;
}

interface NumericStepperRowProps {
  id: string;
  label: string;
  sublabel: string;
  value: number;
  max: number;
  smallStep: number;
  bigStep: number;
  formatStep?: (step: number) => string;
  onChange: (next: number) => void;
}

function clampVal(v: number, max: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(max, Math.round(v)));
}

function defaultStepFormatter(step: number): string {
  if (step >= 1000 && step % 1000 === 0) {
    return `${step / 1000}k`;
  }
  return String(step);
}

const NumericStepperRow: React.FC<NumericStepperRowProps> = ({
  id,
  label,
  sublabel,
  value,
  max,
  smallStep,
  bigStep,
  formatStep = defaultStepFormatter,
  onChange,
}) => {
  const isActive = value > 0;
  const adjust = (delta: number) => onChange(clampVal(value + delta, max));

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.trim();
    if (raw === '') {
      onChange(0);
      return;
    }
    const parsed = Number(raw);
    if (!Number.isNaN(parsed)) {
      onChange(clampVal(parsed, max));
    }
  };

  return (
    <div className={`cheat-stepper-row${isActive ? ' is-active' : ''}`}>
      <div className="cheat-stepper-info">
        <label className="cheat-stepper-label" htmlFor={id}>
          {label}
        </label>
        <span className="cheat-stepper-sub">{sublabel}</span>
      </div>

      <div className="cheat-stepper-controls" role="group" aria-label={`${label} controls`}>
        <button
          type="button"
          className="cheat-step-btn"
          disabled={value <= 0}
          onClick={() => adjust(-bigStep)}
          aria-label={`Decrease ${label} by ${bigStep}`}
        >
          -{formatStep(bigStep)}
        </button>
        <button
          type="button"
          className="cheat-step-btn"
          disabled={value <= 0}
          onClick={() => adjust(-smallStep)}
          aria-label={`Decrease ${label} by ${smallStep}`}
        >
          -{formatStep(smallStep)}
        </button>
        <input
          id={id}
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          step={1}
          value={value}
          onChange={handleInputChange}
          className="cheat-stepper-input"
          aria-label={`${label} bonus amount`}
        />
        <button
          type="button"
          className="cheat-step-btn"
          disabled={value >= max}
          onClick={() => adjust(smallStep)}
          aria-label={`Increase ${label} by ${smallStep}`}
        >
          +{formatStep(smallStep)}
        </button>
        <button
          type="button"
          className="cheat-step-btn"
          disabled={value >= max}
          onClick={() => adjust(bigStep)}
          aria-label={`Increase ${label} by ${bigStep}`}
        >
          +{formatStep(bigStep)}
        </button>
        <button
          type="button"
          className="cheat-step-btn cheat-step-edge"
          disabled={value <= 0}
          onClick={() => onChange(0)}
          aria-label={`Reset ${label} bonus to 0`}
        >
          0
        </button>
        <button
          type="button"
          className="cheat-step-btn cheat-step-edge"
          disabled={value >= max}
          onClick={() => onChange(max)}
          aria-label={`Set ${label} bonus to max (${max})`}
        >
          Max
        </button>
      </div>
    </div>
  );
};

export const CheatChecklistView: React.FC<CheatChecklistViewProps> = ({
  scene,
  state,
  onApplyCheats,
  onCancel,
}) => {
  const nextSceneId = scene.cheatChecklistNextSceneId ?? 'title_screen';
  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;
  const paragraphs = scene.paragraphs(state);
  const diffCfg = getDifficultyConfig(state.difficulty);

  const [draft, setDraft] = useState<CheatSettings>(() =>
    sanitizeCheatSettings(state.cheatSettings ?? createDefaultCheatSettings()),
  );
  const [codeInput, setCodeInput] = useState<string>('');
  const [codeFeedback, setCodeFeedback] = useState<string | null>(null);

  const activeSummary = useMemo(() => summarizeCheatSettings(draft), [draft]);

  const previewState = useMemo(() => {
    const working = cloneGameState(state);
    applyCheatSettings(working, draft);
    return working;
  }, [state, draft]);

  const handleApplySecretCode = () => {
    const working = cloneGameState(state);
    applyCheatSettings(working, draft);
    const res = applyCheatCode(working, codeInput);
    setCodeFeedback(res.message);
    if (res.ok && working.cheatSettings) {
      setDraft(sanitizeCheatSettings(working.cheatSettings));
      setCodeInput('');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyCheats(sanitizeCheatSettings(draft), nextSceneId);
  };

  return (
    <SceneStage>
      <div className="chapter-banner">{state.chapterTitle}</div>
      {heading && <h1 className="scene-heading">{heading}</h1>}

      <div className="story-prose">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      <form className="cheat-panel" onSubmit={handleSubmit}>
        <div className="cheat-toolbar">
          <div className="cheat-toolbar-meta">
            <span className="tag-pill">
              {activeSummary.length > 0
                ? `${activeSummary.length} ${activeSummary.length === 1 ? 'modifier' : 'modifiers'} active`
                : 'No cheats active (fair-play run)'}
            </span>
            <span className="topbar-subtitle">
              Difficulty: {state.difficultyLabel} ({diffCfg.heroPoints.toLocaleString()} base HP)
            </span>
          </div>
          <MotionButton
            type="button"
            className="btn"
            disabled={activeSummary.length === 0}
            onClick={() => setDraft(createDefaultCheatSettings())}
          >
            Reset All
          </MotionButton>
        </div>

        {/* 0. Secret Cheat Code Console */}
        <section className="cheat-section" aria-labelledby="cheat-sec-console">
          <h2 id="cheat-sec-console" className="cheat-section-title">
            <span className="cheat-md-hash" aria-hidden="true">
              ##
            </span>{' '}
            Secret Cheat Code Console
          </h2>
          <p className="topbar-subtitle" style={{ marginBottom: '0.5rem' }}>
            Enter classic secret codes (e.g. <code>AllForOne</code>, <code>megabooster</code>,{' '}
            <code>stoneofstrength</code>, <code>touchedbymidas</code>, <code>likedbyall</code>) or
            adjust any slider below.
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <input
              type="text"
              className="text-input"
              style={{ flex: '1 1 220px' }}
              placeholder="Type a secret cheat code..."
              value={codeInput}
              onChange={(e) => setCodeInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleApplySecretCode();
                }
              }}
            />
            <MotionButton
              type="button"
              className="btn"
              disabled={codeInput.trim().length === 0}
              onClick={handleApplySecretCode}
            >
              Redeem Code
            </MotionButton>
          </div>
          {codeFeedback && (
            <p className="topbar-subtitle" style={{ marginTop: '0.4rem' }}>
              {codeFeedback}
            </p>
          )}
        </section>

        {/* 1. Markdown-style Boolean Toggles */}
        <section className="cheat-section" aria-labelledby="cheat-sec-toggles">
          <h2 id="cheat-sec-toggles" className="cheat-section-title">
            <span className="cheat-md-hash" aria-hidden="true">
              ##
            </span>{' '}
            Gameplay Toggles
          </h2>
          <div className="cheat-md-list">
            {CHEAT_TOGGLE_OPTIONS.map((opt) => {
              const checked = draft[opt.id];
              return (
                <label
                  key={opt.id}
                  className={`cheat-md-item${checked ? ' is-checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    className="cheat-sr-checkbox"
                    checked={checked}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, [opt.id]: e.target.checked }))
                    }
                  />
                  <span className="cheat-md-token" aria-hidden="true">
                    {checked ? '- [x]' : '- [ ]'}
                  </span>
                  <span className="cheat-md-text">
                    <span className="cheat-md-label">{opt.label}</span>
                    <span className="cheat-md-desc">{opt.description}</span>
                  </span>
                </label>
              );
            })}
          </div>
        </section>

        {/* 2. Hero Points & Funds Steppers */}
        <section className="cheat-section" aria-labelledby="cheat-sec-resources">
          <h2 id="cheat-sec-resources" className="cheat-section-title">
            <span className="cheat-md-hash" aria-hidden="true">
              ##
            </span>{' '}
            Hero Points &amp; Starting Funds
          </h2>
          <div className="cheat-stepper-list">
            <NumericStepperRow
              id="cheat-bonus-hero-points"
              label="Bonus Hero Points"
              sublabel={`+${draft.bonusHeroPoints.toLocaleString()} bonus (Max +${CHEAT_LIMITS.heroPointsMax.toLocaleString()}) · Total: ${previewState.startingHeroPoints.toLocaleString()} HP`}
              value={draft.bonusHeroPoints}
              max={CHEAT_LIMITS.heroPointsMax}
              smallStep={100}
              bigStep={500}
              onChange={(val) => setDraft((prev) => ({ ...prev, bonusHeroPoints: val }))}
            />
            <NumericStepperRow
              id="cheat-bonus-money"
              label="Bonus Starting Money"
              sublabel={`+$${draft.bonusMoney.toLocaleString()} bonus (Max +$${CHEAT_LIMITS.moneyMax.toLocaleString()}) · Total: $${previewState.money.toLocaleString()}`}
              value={draft.bonusMoney}
              max={CHEAT_LIMITS.moneyMax}
              smallStep={10000}
              bigStep={100000}
              onChange={(val) => setDraft((prev) => ({ ...prev, bonusMoney: val }))}
            />
          </div>
        </section>

        {/* 3. Starting Attributes Steppers */}
        <section className="cheat-section" aria-labelledby="cheat-sec-attributes">
          <h2 id="cheat-sec-attributes" className="cheat-section-title">
            <span className="cheat-md-hash" aria-hidden="true">
              ##
            </span>{' '}
            Starting Attributes (Base 8 · Max 100)
          </h2>
          <div className="cheat-stepper-list">
            {CHEAT_ATTRIBUTE_STEPPERS.map((attr) => {
              const bonus = draft.attributes[attr.key];
              const finalVal = previewState.attributes[attr.key];
              const extraNote =
                attr.key === 'endurance'
                  ? ` · Max HP: ${previewState.maxHp}`
                  : attr.note
                    ? ` · ${attr.note}`
                    : '';
              return (
                <NumericStepperRow
                  key={attr.key}
                  id={`cheat-attr-${attr.key}`}
                  label={attr.label}
                  sublabel={`+${bonus} bonus (8 → ${finalVal})${extraNote}`}
                  value={bonus}
                  max={CHEAT_LIMITS.attributeBonusMax}
                  smallStep={5}
                  bigStep={10}
                  onChange={(val) =>
                    setDraft((prev) => ({
                      ...prev,
                      attributes: { ...prev.attributes, [attr.key]: val },
                    }))
                  }
                />
              );
            })}
          </div>
        </section>

        {/* 4. Starting Skills Steppers */}
        <section className="cheat-section" aria-labelledby="cheat-sec-skills">
          <h2 id="cheat-sec-skills" className="cheat-section-title">
            <span className="cheat-md-hash" aria-hidden="true">
              ##
            </span>{' '}
            Starting Skills (Base 10 · Max 100)
          </h2>
          <div className="cheat-stepper-list">
            {CHEAT_SKILL_STEPPERS.map((skill) => {
              const bonus = draft.skills[skill.key];
              const finalVal = previewState.skills[skill.key];
              return (
                <NumericStepperRow
                  key={skill.key}
                  id={`cheat-skill-${skill.key}`}
                  label={skill.label}
                  sublabel={`+${bonus} bonus (10 → ${finalVal})`}
                  value={bonus}
                  max={CHEAT_LIMITS.skillBonusMax}
                  smallStep={5}
                  bigStep={10}
                  onChange={(val) =>
                    setDraft((prev) => ({
                      ...prev,
                      skills: { ...prev.skills, [skill.key]: val },
                    }))
                  }
                />
              );
            })}
          </div>
        </section>

        {/* 5. Relationships Stepper */}
        <section className="cheat-section" aria-labelledby="cheat-sec-relationships">
          <h2 id="cheat-sec-relationships" className="cheat-section-title">
            <span className="cheat-md-hash" aria-hidden="true">
              ##
            </span>{' '}
            Starting Relationships
          </h2>
          <div className="cheat-stepper-list">
            <NumericStepperRow
              id="cheat-relationship-boost"
              label="Family & City Contacts Boost"
              sublabel={`+${draft.relationshipBoost}% starting closeness across living family & Fairfield contacts (Max +${CHEAT_LIMITS.relationshipBoostMax}%)`}
              value={draft.relationshipBoost}
              max={CHEAT_LIMITS.relationshipBoostMax}
              smallStep={5}
              bigStep={10}
              onChange={(val) => setDraft((prev) => ({ ...prev, relationshipBoost: val }))}
            />
          </div>
        </section>

        {/* Live Preview Summary */}
        <div className="cheat-preview" aria-live="polite">
          <div>
            <strong>Starting Preview:</strong>{' '}
            {previewState.startingHeroPoints.toLocaleString()} Hero Points · $
            {previewState.money.toLocaleString()} · {previewState.maxHp} Max HP
            {previewState.allForOneUnlocked ? ' · All 10 Origins Unlocked' : ''}
            {previewState.cheatAutoFinishWork ? ' · Work Project 100%' : ''}
          </div>
          {activeSummary.length > 0 ? (
            <div className="cheat-preview-note">
              Active cheats: {activeSummary.join(' · ')}. Cheats are 100% penalty-free — every
              difficulty tier and achievement remains unlocked.
            </div>
          ) : (
            <div className="cheat-preview-note">
              No cheats active. You can enable any cheat freely at any time with zero difficulty or
              achievement penalties.
            </div>
          )}
        </div>

        <div className="creator-actions">
          <MotionButton type="submit" className="btn btn-primary">
            Apply Cheats &amp; Return
          </MotionButton>
          <MotionButton
            type="button"
            className="btn"
            onClick={() => onCancel(nextSceneId)}
          >
            Cancel
          </MotionButton>
        </div>
      </form>
    </SceneStage>
  );
};
