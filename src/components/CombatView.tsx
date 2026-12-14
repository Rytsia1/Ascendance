import React from 'react';
import type { GameState } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import { getAvailableCombatActions, type CombatActionId } from '../engine/combat';

interface CombatViewProps {
  scene: SceneNode;
  state: GameState;
  showHints: boolean;
  onAction: (actionId: CombatActionId) => void;
}

export const CombatView: React.FC<CombatViewProps> = ({
  scene,
  state,
  showHints,
  onAction,
}) => {
  const combat = state.activeCombat;
  if (!combat) return null;

  const actions = getAvailableCombatActions(state);
  const playerPct = Math.max(0, Math.min(100, Math.round((state.hp / state.maxHp) * 100)));
  const enemyPct = Math.max(0, Math.min(100, Math.round((combat.enemyHp / combat.enemyMaxHp) * 100)));
  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;

  return (
    <article>
      <div className="chapter-banner">
        {state.chapterTitle} · Combat Round {combat.round}
      </div>
      {heading && <h1 className="scene-heading">{heading}</h1>}

      {state.narrativeFeed.length > 0 && (
        <div className="notice-stack" role="status" aria-live="polite">
          {state.narrativeFeed.map((msg, idx) => (
            <div key={idx} className="notice-box">
              {msg}
            </div>
          ))}
        </div>
      )}

      <div className="combat-status-box" aria-label="Combat status">
        <div>
          <div className="combat-card-title">{state.civilian.alias} (You)</div>
          <div className="combat-card-meta">
            HP: {state.hp}/{state.maxHp} · Armor: {state.powers.armorStrength}
          </div>
          <div className="hp-bar-track" aria-label={`Your health ${playerPct}%`}>
            <div className="hp-bar-fill" style={{ width: `${playerPct}%` }} />
          </div>
          <div className="combat-tags">
            {combat.berserkActive && <span className="tag-pill">Berserk (2x STR)</span>}
            {combat.invisibleActive && <span className="tag-pill">Unseen (+Ambush)</span>}
            {combat.superRayCharged && <span className="tag-pill">Super Ray Charged!</span>}
            {combat.telepathyReadActive && (
              <span className="tag-pill">Mind Read (+Dodge/Acc)</span>
            )}
            {state.powers.hasPhotoMemory && combat.round >= 2 && (
              <span className="tag-pill">Pattern Locked (+10)</span>
            )}
            {state.powers.hasNightVision && combat.isDarkEncounter && (
              <span className="tag-pill">Night Vision</span>
            )}
            {state.powers.regenTier >= 2 && <span className="tag-pill">Regenerating</span>}
          </div>
        </div>

        <div>
          <div className="combat-card-title">{combat.enemyName}</div>
          <div className="combat-card-meta">
            HP: {combat.enemyHp}/{combat.enemyMaxHp} · Armor:{' '}
            {combat.enemyWeakPointFound
              ? `${Math.floor(combat.enemyArmor / 2)} (Weak Point!)`
              : combat.enemyArmor}{' '}
            · PSY: {combat.enemyPsyche}
          </div>
          <div className="hp-bar-track" aria-label={`${combat.enemyName} health ${enemyPct}%`}>
            <div className="hp-bar-fill enemy" style={{ width: `${enemyPct}%` }} />
          </div>
          <div className="combat-tags">
            <span className="tag-pill">{combat.enemyTitle}</span>
            {combat.enemyStunnedRounds > 0 && (
              <span className="tag-pill">Stunned ({combat.enemyStunnedRounds}r)</span>
            )}
            {combat.enemySlowedRounds > 0 && (
              <span className="tag-pill">Slowed ({combat.enemySlowedRounds}r)</span>
            )}
            {combat.enemyEmotionDisruptedRounds > 0 && (
              <span className="tag-pill">
                Emotion Rattled ({combat.enemyEmotionDisruptedRounds}r)
              </span>
            )}
            {combat.enemyDrowsyRounds > 0 && (
              <span className="tag-pill">Waking Haze ({combat.enemyDrowsyRounds}r)</span>
            )}
            {combat.enemyGearJammedRounds > 0 && (
              <span className="tag-pill">Gear Jammed ({combat.enemyGearJammedRounds}r)</span>
            )}
            {combat.enemyExposed && <span className="tag-pill">Guard Exposed (+25% Dmg)</span>}
          </div>
        </div>
      </div>

      <div className="story-prose" aria-live="polite">
        {combat.combatLog.map((line, idx) => (
          <p key={idx}>{line}</p>
        ))}
      </div>

      <div className="choice-list" role="group" aria-label="Combat actions">
        {actions.map((act) => (
          <button
            key={act.id}
            type="button"
            className="choice-btn"
            disabled={act.disabled}
            onClick={() => onAction(act.id)}
          >
            <span className="choice-bullet" aria-hidden="true" />
            <span className="choice-body">
              <span>{act.label}</span>
              {showHints && act.hint && <span className="choice-hint">[{act.hint}]</span>}
            </span>
          </button>
        ))}
      </div>
    </article>
  );
};
