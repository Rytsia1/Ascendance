import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import type { GameState } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import {
  getAvailableCombatActions,
  getDifficultyCombatProfile,
  getEffectiveEnemyArmor,
  type CombatActionId,
} from '../engine/combat';
import {
  BAR_SPRING,
  ChoiceButton,
  EDITORIAL_EASE,
  MotionButton,
  SceneStage,
  TACTILE_SPRING,
} from './motion/MotionPrimitives';

interface CombatViewProps {
  scene: SceneNode;
  state: GameState;
  showHints: boolean;
  onAction: (actionId: CombatActionId) => void;
}

const StatusPill: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <motion.span
    layout
    className="tag-pill"
    initial={{ opacity: 0, scale: 0.88 }}
    animate={{ opacity: 1, scale: 1, transition: TACTILE_SPRING }}
    exit={{ opacity: 0, scale: 0.88, transition: { duration: 0.14, ease: EDITORIAL_EASE } }}
  >
    {children}
  </motion.span>
);

export const CombatView: React.FC<CombatViewProps> = ({
  scene,
  state,
  showHints: _showHints,
  onAction,
}) => {
  const [selectedActionId, setSelectedActionId] = useState<CombatActionId | null>(null);
  const combat = state.activeCombat;

  useEffect(() => {
    setSelectedActionId(null);
  }, [scene.id, combat?.round, combat?.enemyId]);

  if (!combat) return null;

  const actions = getAvailableCombatActions(state);
  const diffProfile = getDifficultyCombatProfile(state.difficulty);
  const scaleLabel = `${diffProfile.statMultiplier.toFixed(2).replace(/\.00$/, '.0')}x`;
  const playerPct = Math.max(0, Math.min(100, Math.round((state.hp / state.maxHp) * 100)));
  const enemyPct = Math.max(0, Math.min(100, Math.round((combat.enemyHp / combat.enemyMaxHp) * 100)));
  const effEnemyArmor = getEffectiveEnemyArmor(combat);
  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;

  const activeAction =
    actions.find((a) => a.id === selectedActionId && !a.disabled) ?? null;

  const handleConfirmNext = () => {
    if (!activeAction) return;
    const chosen = activeAction.id;
    setSelectedActionId(null);
    onAction(chosen);
  };

  return (
    <SceneStage>
      <div className="chapter-banner">
        {state.chapterTitle} · Combat Round {combat.round} · {state.difficultyLabel} ({scaleLabel}{' '}
        Enemy)
      </div>
      {heading && <h1 className="scene-heading">{heading}</h1>}

      <div className="combat-status-box" aria-label="Combat status">
        <div>
          <div className="combat-card-title">{state.civilian.alias} (You)</div>
          <div className="combat-card-meta">
            HP: {state.hp}/{state.maxHp} · Armor: {state.powers.armorStrength}
          </div>
          <div className="hp-bar-track" aria-label={`Your health ${playerPct}%`}>
            <motion.div
              className="hp-bar-fill"
              initial={false}
              animate={{ scaleX: playerPct / 100 }}
              transition={BAR_SPRING}
            />
          </div>
          <div className="combat-tags">
            <AnimatePresence mode="popLayout" initial={false}>
              {combat.berserkActive && <StatusPill key="berserk">Berserk (2x STR)</StatusPill>}
              {combat.invisibleActive && <StatusPill key="invisible">Unseen (+Ambush)</StatusPill>}
              {!combat.invisibleActive && (combat.invisibilityCooldownRounds ?? 0) > 0 && (
                <StatusPill key="invis-cd">
                  Stealth CD ({combat.invisibilityCooldownRounds}r)
                </StatusPill>
              )}
              {combat.superRayCharged && (
                <StatusPill key="superray">Super Ray Charged!</StatusPill>
              )}
              {combat.telepathyReadActive && (
                <StatusPill key="telepathy">Mind Read (+Dodge/Acc)</StatusPill>
              )}
              {state.powers.hasPhotoMemory && combat.round >= 2 && (
                <StatusPill key="photomem">Pattern Locked (+10)</StatusPill>
              )}
              {state.powers.hasNightVision && combat.isDarkEncounter && (
                <StatusPill key="nightvis">Night Vision</StatusPill>
              )}
              {state.powers.regenTier >= 2 && <StatusPill key="regen">Regenerating</StatusPill>}
            </AnimatePresence>
          </div>
        </div>

        <div>
          <div className="combat-card-title">{combat.enemyName}</div>
          <div className="combat-card-meta">
            HP: {combat.enemyHp}/{combat.enemyMaxHp} · Armor:{' '}
            {combat.enemyWeakPointFound
              ? `${effEnemyArmor} (Weak Point!)`
              : effEnemyArmor}{' '}
            · STR: {combat.enemyStrength} · AGI: {combat.enemyAgility} · PSY: {combat.enemyPsyche}
          </div>
          <div className="hp-bar-track" aria-label={`${combat.enemyName} health ${enemyPct}%`}>
            <motion.div
              className="hp-bar-fill enemy"
              initial={false}
              animate={{ scaleX: enemyPct / 100 }}
              transition={BAR_SPRING}
            />
          </div>
          <div className="combat-tags">
            <AnimatePresence mode="popLayout" initial={false}>
              <StatusPill key="enemy-title">{combat.enemyTitle}</StatusPill>
              {diffProfile.statMultiplier !== 1 && (
                <StatusPill key="enemy-scale">
                  {state.difficultyLabel} ({scaleLabel})
                </StatusPill>
              )}
              {combat.enemyStunnedRounds > 0 && (
                <StatusPill key="stunned">Stunned ({combat.enemyStunnedRounds}r)</StatusPill>
              )}
              {combat.enemyStunnedRounds === 0 && (combat.stunCooldownRounds ?? 0) > 0 && (
                <StatusPill key="stun-cd">Stun Braced ({combat.stunCooldownRounds}r)</StatusPill>
              )}
              {combat.enemySlowedRounds > 0 && (
                <StatusPill key="slowed">Slowed ({combat.enemySlowedRounds}r)</StatusPill>
              )}
              {combat.enemyEmotionDisruptedRounds > 0 && (
                <StatusPill key="emotion">
                  Emotion Rattled ({combat.enemyEmotionDisruptedRounds}r)
                </StatusPill>
              )}
              {(combat.enemyEnragedRounds ?? 0) > 0 && (
                <StatusPill key="enraged">
                  Enraged ({combat.enemyEnragedRounds}r · +35% Dmg / -25% Def)
                </StatusPill>
              )}
              {combat.enemyDrowsyRounds > 0 && (
                <StatusPill key="drowsy">Waking Haze ({combat.enemyDrowsyRounds}r)</StatusPill>
              )}
              {combat.enemyGearJammedRounds > 0 && (
                <StatusPill key="jammed">
                  Gear Jammed ({combat.enemyGearJammedRounds}r)
                </StatusPill>
              )}
              {combat.enemyExposed && (
                <StatusPill key="exposed">Guard Exposed (+25% Dmg)</StatusPill>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <div className="story-prose" aria-live="polite">
        {state.narrativeFeed.map((line, idx) => (
          <p key={`feed-${idx}`}>{line}</p>
        ))}
        {combat.combatLog.map((line, idx) => (
          <motion.p
            key={`${combat.round}-${idx}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: 0.2,
                delay: Math.min(idx * 0.035, 0.16),
                ease: EDITORIAL_EASE,
              },
            }}
          >
            {line}
          </motion.p>
        ))}
      </div>

      <div className="choice-list" role="radiogroup" aria-label="Combat actions">
        {actions.map((act, idx) => {
          const isSelected = !act.disabled && selectedActionId === act.id;
          return (
            <ChoiceButton
              key={act.id}
              index={idx}
              role="radio"
              aria-checked={isSelected}
              className={`choice-btn${isSelected ? ' selected' : ''}`}
              disabled={act.disabled}
              onClick={() => {
                if (act.disabled) return;
                setSelectedActionId(act.id);
              }}
            >
              <span className="choice-bullet" aria-hidden="true" />
              <span className="choice-body">
                <span>{act.label}</span>
                {act.hint && <span className="choice-hint">[{act.hint}]</span>}
              </span>
            </ChoiceButton>
          );
        })}
      </div>

      <div className="choice-confirm-bar">
        <MotionButton
          className="btn btn-primary btn-next"
          disabled={!activeAction}
          onClick={handleConfirmNext}
        >
          Next
        </MotionButton>
      </div>
    </SceneStage>
  );
};
