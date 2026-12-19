import React, { useState } from 'react';
import type { CostumeDesign, GameState } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import { formatActChapterKicker } from '../data/bookManifest';
import {
  COSTUME_ACCESSORIES,
  COSTUME_BOTTOMS,
  COSTUME_COLORS,
  COSTUME_FOOTWEAR,
  COSTUME_PRESETS,
  COSTUME_TOPS,
  applyCostumeDesign,
  deriveCostumeFlags,
  formatCostumeSummary,
} from '../data/costumeBuilder';
import { MotionButton, SceneStage } from './motion/MotionPrimitives';

interface CostumeBuilderViewProps {
  scene: SceneNode;
  state: GameState;
  onConfirmCostume: (updater: (working: GameState) => void, nextSceneId: string) => void;
}

export const CostumeBuilderView: React.FC<CostumeBuilderViewProps> = ({
  scene,
  state,
  onConfirmCostume,
}) => {
  const nextSceneId = scene.costumeBuilderNextSceneId ?? 'prologue_coda';
  const heading = typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;
  const paragraphs = scene.paragraphs(state);

  const initialTop = state.powers.hasArmorSuit
    ? 'Powered exo-armor chassis'
    : state.civilian.costume?.top ?? 'Fitted tactical bodysuit';

  const [primaryColor, setPrimaryColor] = useState<string>(
    state.civilian.costume?.primaryColor ?? 'Charcoal Gray',
  );
  const [secondaryColor, setSecondaryColor] = useState<string>(
    state.civilian.costume?.secondaryColor ?? 'Crimson Red',
  );
  const [top, setTop] = useState<string>(initialTop);
  const [bottom, setBottom] = useState<string>(
    state.civilian.costume?.bottom ?? 'Fitted tactical pants',
  );
  const [footwear, setFootwear] = useState<string>(
    state.civilian.costume?.footwear ?? 'Lace-up combat boots',
  );
  const [accessories, setAccessories] = useState<string[]>(
    state.civilian.costume?.accessories ?? ['Domino Mask', 'Short Tactical Gloves'],
  );
  const [customNote, setCustomNote] = useState<string>('');
  const [activePresetId, setActivePresetId] = useState<string | undefined>(undefined);

  const applyPreset = (presetId: string) => {
    const preset = COSTUME_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setActivePresetId(preset.id);
    setPrimaryColor(preset.design.primaryColor);
    setSecondaryColor(preset.design.secondaryColor);
    setTop(state.powers.hasArmorSuit ? 'Powered exo-armor chassis' : preset.design.top);
    setBottom(preset.design.bottom);
    setFootwear(preset.design.footwear);
    setAccessories([...preset.design.accessories]);
  };

  const toggleAccessory = (label: string) => {
    setActivePresetId(undefined);
    setAccessories((prev) => {
      if (prev.includes(label)) {
        return prev.filter((x) => x !== label);
      }
      if (label === 'No Mask (Bare Face)') {
        const withoutMasks = prev.filter(
          (item) =>
            !COSTUME_ACCESSORIES.some((a) => a.label === item && a.flag === 'mask'),
        );
        return [...withoutMasks.slice(0, 1), label];
      }
      const isMask = COSTUME_ACCESSORIES.some((a) => a.label === label && a.flag === 'mask');
      const cleaned = isMask ? prev.filter((x) => x !== 'No Mask (Bare Face)') : prev;
      if (cleaned.length >= 2) {
        return [cleaned[1], label];
      }
      return [...cleaned, label];
    });
  };

  const derived = deriveCostumeFlags(accessories, state.powers.hasArmorSuit);
  const previewDesign: CostumeDesign = {
    primaryColor,
    secondaryColor,
    top,
    bottom,
    footwear,
    accessories,
    hasGloves: derived.hasGloves,
    hasMask: derived.hasMask,
    hasCape: derived.hasCape,
    hasScarf: derived.hasScarf,
  };
  const previewText = formatCostumeSummary(previewDesign, customNote, state.powers.animalForm);

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmCostume((working) => {
      applyCostumeDesign(working, previewDesign, customNote, activePresetId);
    }, nextSceneId);
  };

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
        {state.powers.animalForm && (
          <p>
            <strong>Primal Form Active:</strong> Your gear adapts cleanly around your{' '}
            {state.powers.animalForm} silhouette whenever you shift.
          </p>
        )}
        {state.powers.hasArmorSuit && (
          <p>
            <strong>Inventor Exo-Armor Active:</strong> Your Powered Exo-Armor automatically
            includes sealed armored gauntlets (<code>Hands Protected</code>).
          </p>
        )}
      </div>

      <form className="creator-panel" onSubmit={handleConfirm}>
        <div className="creator-field">
          <span className="creator-field-label">Quick Archetype Presets (Optional)</span>
          <div className="creator-pill-grid">
            {COSTUME_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className={`creator-pill${activePresetId === preset.id ? ' is-selected' : ''}`}
                onClick={() => applyPreset(preset.id)}
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="creator-field">
          <span className="creator-field-label">Primary Color</span>
          <div className="creator-pill-grid" role="radiogroup" aria-label="Primary Color">
            {COSTUME_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={primaryColor === c}
                className={`creator-pill${primaryColor === c ? ' is-selected' : ''}`}
                onClick={() => {
                  setActivePresetId(undefined);
                  setPrimaryColor(c);
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="creator-field">
          <span className="creator-field-label">Secondary Accent Color</span>
          <div className="creator-pill-grid" role="radiogroup" aria-label="Secondary Color">
            {COSTUME_COLORS.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={secondaryColor === c}
                className={`creator-pill${secondaryColor === c ? ' is-selected' : ''}`}
                onClick={() => {
                  setActivePresetId(undefined);
                  setSecondaryColor(c);
                }}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <div className="creator-field">
          <span className="creator-field-label">Top / Upper Suit</span>
          <div className="creator-pill-grid" role="radiogroup" aria-label="Top">
            {COSTUME_TOPS.map((opt) => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={top === opt}
                className={`creator-pill${top === opt ? ' is-selected' : ''}`}
                onClick={() => {
                  setActivePresetId(undefined);
                  setTop(opt);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="creator-field">
          <span className="creator-field-label">Bottom / Trousers</span>
          <div className="creator-pill-grid" role="radiogroup" aria-label="Bottom">
            {COSTUME_BOTTOMS.map((opt) => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={bottom === opt}
                className={`creator-pill${bottom === opt ? ' is-selected' : ''}`}
                onClick={() => {
                  setActivePresetId(undefined);
                  setBottom(opt);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="creator-field">
          <span className="creator-field-label">Footwear</span>
          <div className="creator-pill-grid" role="radiogroup" aria-label="Footwear">
            {COSTUME_FOOTWEAR.map((opt) => (
              <button
                key={opt}
                type="button"
                role="radio"
                aria-checked={footwear === opt}
                className={`creator-pill${footwear === opt ? ' is-selected' : ''}`}
                onClick={() => {
                  setActivePresetId(undefined);
                  setFootwear(opt);
                }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="creator-field">
          <span className="creator-field-label">
            Accessories (Select up to 2 — Gloves, Mask, Cape, or Scarf)
          </span>
          <div className="creator-pill-grid" role="group" aria-label="Costume Accessories">
            {COSTUME_ACCESSORIES.map((acc) => {
              const selected = accessories.includes(acc.label);
              return (
                <button
                  key={acc.id}
                  type="button"
                  aria-pressed={selected}
                  className={`creator-pill${selected ? ' is-selected' : ''}`}
                  title={acc.effectNote}
                  onClick={() => toggleAccessory(acc.label)}
                >
                  {acc.label}
                </button>
              );
            })}
          </div>
          <div className="topbar-subtitle" style={{ marginTop: '0.35rem' }}>
            Active traits:{' '}
            {[
              derived.hasGloves ? 'Protected Hands (Gloves)' : null,
              derived.hasMask ? 'Secret Identity Masked' : null,
              derived.unmasked ? 'Unmasked Public Face' : null,
              derived.hasCape ? 'Caped Silhouette' : null,
              derived.hasScarf ? 'Tactical Scarf in Inventory' : null,
            ]
              .filter(Boolean)
              .join(' · ') || 'Minimalist gear'}
          </div>
        </div>

        <div className="creator-field">
          <label className="creator-field-label" htmlFor="costume-custom-detail">
            Signature Emblem or Custom Detail (optional)
          </label>
          <input
            id="costume-custom-detail"
            type="text"
            className="text-input"
            maxLength={100}
            placeholder="e.g. A silver compass stitched over the chest, scorched cuffs..."
            value={customNote}
            onChange={(e) => setCustomNote(e.target.value)}
          />
        </div>

        <div className="creator-preview">
          <strong>{state.civilian.alias}’s Field Look:</strong> {previewText}
        </div>

        <div className="choice-confirm-bar">
          <MotionButton type="submit" className="btn-next">
            Next
          </MotionButton>
        </div>
      </form>
    </SceneStage>
  );
};
