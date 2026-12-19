import React, { useState } from 'react';
import type { CharacterAppearance, GameState } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import { formatActChapterKicker } from '../data/bookManifest';
import {
  BODY_BUILD_OPTIONS,
  DISTINGUISHING_MARK_OPTIONS,
  ETHNICITY_OPTIONS,
  EVERYDAY_CLOTHES_OPTIONS,
  EYE_COLOR_OPTIONS,
  FACE_OPTIONS,
  FACIAL_HAIR_OPTIONS,
  HAIR_COLOR_OPTIONS,
  HAIR_STYLE_OPTIONS,
  HEADWEAR_OPTIONS,
  HEIGHT_OPTIONS,
  formatAppearanceSummary,
  formatEthnicity,
  pickRandomAppearance,
} from '../data/characterCustomization';
import { MotionButton, SceneStage } from './motion/MotionPrimitives';

interface CharacterCreatorViewProps {
  scene: SceneNode;
  state: GameState;
  onSubmitCustomization: (updater: (working: GameState) => void, nextSceneId: string) => void;
}

interface PillGroupProps {
  label: string;
  options: readonly string[];
  selected: string;
  onSelect: (value: string) => void;
}

const PillGroup: React.FC<PillGroupProps> = ({ label, options, selected, onSelect }) => (
  <div className="creator-field">
    <span className="creator-field-label">{label}</span>
    <div className="creator-pill-grid" role="radiogroup" aria-label={label}>
      {options.map((opt) => {
        const active = selected === opt;
        return (
          <button
            key={opt}
            type="button"
            role="radio"
            aria-checked={active}
            className={`creator-pill${active ? ' is-selected' : ''}`}
            onClick={() => onSelect(opt)}
          >
            {opt}
          </button>
        );
      })}
    </div>
  </div>
);

export const CharacterCreatorView: React.FC<CharacterCreatorViewProps> = ({
  scene,
  state,
  onSubmitCustomization,
}) => {
  const cfg = scene.characterCreator!;
  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;
  const paragraphs = scene.paragraphs(state);

  // Ethnicity state
  const [selectedEthnicities, setSelectedEthnicities] = useState<string[]>(
    state.civilian.ethnicity ?? [],
  );
  const [customEthnicity, setCustomEthnicity] = useState<string>(
    state.civilian.ethnicityCustom ?? '',
  );

  // Appearance + Everyday Clothes state
  const [appearance, setAppearance] = useState<CharacterAppearance>({
    ...state.civilian.appearance,
  });
  const [customMark, setCustomMark] = useState<string>('');
  const [customClothes, setCustomClothes] = useState<string>('');

  const toggleEthnicity = (item: string) => {
    setSelectedEthnicities((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const effectiveAppearance: CharacterAppearance = {
    ...appearance,
    distinguishingMark: customMark.trim() || appearance.distinguishingMark,
    everydayClothes: customClothes.trim() || appearance.everydayClothes,
  };

  const handleConfirmEthnicity = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitCustomization((working) => {
      working.civilian.ethnicity = selectedEthnicities;
      working.civilian.ethnicityCustom = customEthnicity.trim() || undefined;
    }, cfg.nextSceneId);
  };

  const handleConfirmAppearance = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitCustomization((working) => {
      working.civilian.appearance = { ...effectiveAppearance };
      working.civilian.civilianLook = effectiveAppearance.everydayClothes;
      if (
        effectiveAppearance.headwear &&
        effectiveAppearance.headwear !== 'None' &&
        !working.inventory.includes(effectiveAppearance.headwear)
      ) {
        working.inventory.push(effectiveAppearance.headwear);
      }
    }, cfg.nextSceneId);
  };

  const isShaved =
    appearance.hairStyle.toLowerCase().includes('bald') ||
    appearance.hairStyle.toLowerCase().includes('shaved');

  return (
    <SceneStage>
      <div className="chapter-banner">
        <span className="act-kicker-inline">
          {formatActChapterKicker(state.actNumber, state.chapterNumber)}
        </span>
        {state.chapterTitle ? ` — ${state.chapterTitle}` : ''}
      </div>
      {heading && <h1 className="scene-heading">{heading}</h1>}

      <div className="story-prose">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {cfg.kind === 'ethnicity' ? (
        <form className="creator-panel" onSubmit={handleConfirmEthnicity}>
          <div className="creator-field">
            <span className="creator-field-label">
              Heritage / Ethnicity (Select one, or multiple for Mixed heritage)
            </span>
            <div className="creator-pill-grid" role="group" aria-label="Ethnicity options">
              {ETHNICITY_OPTIONS.map((opt) => {
                const active = selectedEthnicities.includes(opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    className={`creator-pill${active ? ' is-selected' : ''}`}
                    onClick={() => toggleEthnicity(opt)}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="creator-field">
            <label className="creator-field-label" htmlFor="custom-ethnicity-input">
              Or describe your heritage in your own words (optional)
            </label>
            <input
              id="custom-ethnicity-input"
              className="text-input"
              type="text"
              maxLength={80}
              placeholder="e.g. Mixed Filipino & Irish, Afro-Caribbean, Korean-American..."
              value={customEthnicity}
              onChange={(e) => setCustomEthnicity(e.target.value)}
            />
          </div>

          <div className="creator-preview">
            <strong>Selected:</strong> {formatEthnicity(selectedEthnicities, customEthnicity)}
          </div>

          <div className="creator-actions">
            <MotionButton type="submit" className="btn btn-primary">
              Confirm Heritage
            </MotionButton>
            {(selectedEthnicities.length > 0 || customEthnicity) && (
              <MotionButton
                type="button"
                className="btn"
                onClick={() => {
                  setSelectedEthnicities([]);
                  setCustomEthnicity('');
                }}
              >
                Clear Selection
              </MotionButton>
            )}
          </div>
        </form>
      ) : (
        <form className="creator-panel" onSubmit={handleConfirmAppearance}>
          <div className="creator-toolbar">
            <span className="topbar-subtitle">Purely roleplay — no stat penalties or locks.</span>
            <MotionButton
              type="button"
              className="btn"
              onClick={() => {
                setAppearance(pickRandomAppearance());
                setCustomMark('');
                setCustomClothes('');
              }}
            >
              Randomize Look
            </MotionButton>
          </div>

          <PillGroup
            label="Height"
            options={HEIGHT_OPTIONS}
            selected={appearance.height}
            onSelect={(v) => setAppearance((p) => ({ ...p, height: v }))}
          />

          <PillGroup
            label="Body Build"
            options={BODY_BUILD_OPTIONS}
            selected={appearance.bodyBuild}
            onSelect={(v) => setAppearance((p) => ({ ...p, bodyBuild: v }))}
          />

          <PillGroup
            label="Face & Expression"
            options={FACE_OPTIONS}
            selected={appearance.face}
            onSelect={(v) => setAppearance((p) => ({ ...p, face: v }))}
          />

          <PillGroup
            label="Hair Style"
            options={HAIR_STYLE_OPTIONS}
            selected={appearance.hairStyle}
            onSelect={(v) => setAppearance((p) => ({ ...p, hairStyle: v }))}
          />

          {!isShaved && (
            <PillGroup
              label="Hair Color"
              options={HAIR_COLOR_OPTIONS}
              selected={appearance.hairColor}
              onSelect={(v) => setAppearance((p) => ({ ...p, hairColor: v }))}
            />
          )}

          <PillGroup
            label="Eye Color"
            options={EYE_COLOR_OPTIONS}
            selected={appearance.eyeColor}
            onSelect={(v) => setAppearance((p) => ({ ...p, eyeColor: v }))}
          />

          <PillGroup
            label="Facial Hair (Optional)"
            options={FACIAL_HAIR_OPTIONS}
            selected={appearance.facialHair ?? 'Clean-shaven / none'}
            onSelect={(v) => setAppearance((p) => ({ ...p, facialHair: v }))}
          />

          <PillGroup
            label="Civilian Headwear / Eyewear (Adds to Inventory)"
            options={HEADWEAR_OPTIONS}
            selected={appearance.headwear ?? 'None'}
            onSelect={(v) => setAppearance((p) => ({ ...p, headwear: v }))}
          />

          <PillGroup
            label="Distinguishing Detail"
            options={DISTINGUISHING_MARK_OPTIONS}
            selected={customMark.trim() ? '' : appearance.distinguishingMark}
            onSelect={(v) => {
              setCustomMark('');
              setAppearance((p) => ({ ...p, distinguishingMark: v }));
            }}
          />

          <div className="creator-field">
            <label className="creator-field-label" htmlFor="custom-mark-input">
              Custom distinguishing mark (optional)
            </label>
            <input
              id="custom-mark-input"
              className="text-input"
              type="text"
              maxLength={70}
              placeholder="e.g. silver hoop earring, burn scar along left wrist..."
              value={customMark}
              onChange={(e) => setCustomMark(e.target.value)}
            />
          </div>

          <PillGroup
            label="Everyday Civilian Clothes"
            options={EVERYDAY_CLOTHES_OPTIONS}
            selected={customClothes.trim() ? '' : appearance.everydayClothes}
            onSelect={(v) => {
              setCustomClothes('');
              setAppearance((p) => ({ ...p, everydayClothes: v }));
            }}
          />

          <div className="creator-field">
            <label className="creator-field-label" htmlFor="custom-clothes-input">
              Or describe your everyday outfit yourself (optional)
            </label>
            <input
              id="custom-clothes-input"
              className="text-input"
              type="text"
              maxLength={90}
              placeholder="e.g. Oversized olive bomber jacket, black turtleneck, dark denim..."
              value={customClothes}
              onChange={(e) => setCustomClothes(e.target.value)}
            />
          </div>

          <div className="creator-preview">
            <div>
              <strong>Mirror Preview:</strong> {formatAppearanceSummary(effectiveAppearance)}
            </div>
            <div style={{ marginTop: '0.35rem' }}>
              <strong>Everyday Outfit:</strong> {effectiveAppearance.everydayClothes}
            </div>
          </div>

          <div className="creator-actions">
            <MotionButton type="submit" className="btn btn-primary">
              Confirm Appearance &amp; Continue
            </MotionButton>
          </div>
        </form>
      )}
    </SceneStage>
  );
};
