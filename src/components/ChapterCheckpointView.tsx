import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { GameState } from '../types/gameState';
import type { ChoiceOption, SceneNode } from '../types/scene';
import { formatActChapterKicker } from '../data/bookManifest';
import {
  formatAlignmentName,
  getIdentityTensionProfile,
  TRUE_SHIFT_MIN_SCENES,
  TRUE_SHIFT_SCORE_LEAD,
} from '../engine/alignment';
import { extractCompactChoiceTag } from '../engine/compactHints';
import { getVisibleChoices } from '../engine/storyEngine';
import {
  ChoiceButton,
  EDITORIAL_EASE,
  MotionButton,
  SceneStage,
} from './motion/MotionPrimitives';

interface ChapterCheckpointViewProps {
  scene: SceneNode;
  state: GameState;
  showHints: boolean;
  onSelectChoice: (choice: ChoiceOption) => void;
}

export const ChapterCheckpointView: React.FC<ChapterCheckpointViewProps> = ({
  scene,
  state,
  showHints,
  onSelectChoice,
}) => {
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedChoiceId(null);
  }, [scene.id, state.currentSceneId]);

  const report = state.alignment.lastCheckpointReport;
  const tension = getIdentityTensionProfile(state.alignment);
  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;
  const paragraphs = scene.paragraphs(state);
  const visibleChoices = getVisibleChoices(scene, state);
  const kicker = formatActChapterKicker(state.actNumber, state.chapterNumber);

  const achievementNotes = state.narrativeFeed.filter((msg) =>
    msg.startsWith('Achievement Unlocked:'),
  );
  const proseFeed = state.narrativeFeed.filter(
    (msg) => !msg.startsWith('Achievement Unlocked:'),
  );

  const isSingleChoice = visibleChoices.length === 1;
  const singleChoice = isSingleChoice ? visibleChoices[0] : null;
  const isGenericContinue =
    singleChoice !== null &&
    /^continue\.?$/i.test(singleChoice.label.trim());

  const activeChoiceEntry = isSingleChoice
    ? singleChoice && singleChoice.selectable
      ? singleChoice
      : null
    : visibleChoices.find(
        (v) => v.choice.id === selectedChoiceId && v.selectable,
      ) ?? null;

  const handleConfirmNext = () => {
    if (!activeChoiceEntry) return;
    setSelectedChoiceId(null);
    onSelectChoice(activeChoiceEntry.choice);
  };

  return (
    <SceneStage>
      <div className="act-kicker">{kicker} · CHECKPOINT VERDICT</div>
      {heading && <h1 className="scene-heading">{heading}</h1>}

      {report && (
        <motion.section
          className="checkpoint-card"
          aria-label="Chapter Alignment Checkpoint"
          initial={{ opacity: 0, y: 10 }}
          animate={{
            opacity: 1,
            y: 0,
            transition: { duration: 0.26, delay: 0.05, ease: EDITORIAL_EASE },
          }}
        >
          <div className="checkpoint-verdict-row">
            <div>
              <div className="checkpoint-label">True Alignment</div>
              <div className="checkpoint-primary">
                {report.shifted ? (
                  <>
                    <span>{formatAlignmentName(report.previousTrue)}</span>
                    <span className="checkpoint-arrow" aria-hidden="true">
                      →
                    </span>
                    <span className="checkpoint-shifted-badge">
                      {formatAlignmentName(report.newTrue)} (Shifted!)
                    </span>
                  </>
                ) : (
                  <>
                    <span>{formatAlignmentName(report.newTrue)}</span>
                    <span className="tag-pill" style={{ marginLeft: '0.45rem' }}>
                      Held Steady
                    </span>
                  </>
                )}
              </div>
              {!report.shifted && report.leadingDriftPath && (
                <div className="checkpoint-drift-note">
                  Internal pull toward{' '}
                  <strong>{formatAlignmentName(report.leadingDriftPath)}</strong>: lead +
                  {report.leadingDriftLead}/{TRUE_SHIFT_SCORE_LEAD} pts ·{' '}
                  {report.leadingDriftScenes}/{TRUE_SHIFT_MIN_SCENES} sustained scenes
                </div>
              )}
            </div>
          </div>

          <div className="perception-grid">
            <motion.div
              className="perception-tile"
              initial={{ opacity: 0, y: 6 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.22, delay: 0.11, ease: EDITORIAL_EASE },
              }}
            >
              <div className="checkpoint-label">Fairfield Citizens &amp; Media</div>
              <div className="perception-value">
                {formatAlignmentName(report.publicPerception)}
              </div>
              <div className="perception-sub">
                Shaped by street witnesses &amp; local press
              </div>
            </motion.div>
            <motion.div
              className="perception-tile"
              initial={{ opacity: 0, y: 6 }}
              animate={{
                opacity: 1,
                y: 0,
                transition: { duration: 0.22, delay: 0.16, ease: EDITORIAL_EASE },
              }}
            >
              <div className="checkpoint-label">UHA &amp; Fairfield PD Dossier</div>
              <div className="perception-value">
                {formatAlignmentName(report.uhaPerception)}
              </div>
              <div className="perception-sub">
                Shaped by Detective Halloway, forensics &amp; UHA intel
              </div>
            </motion.div>
          </div>

          <motion.div
            className={`tension-banner severity-${tension.severity}`}
            initial={{ opacity: 0, y: 6 }}
            animate={{
              opacity: 1,
              y: 0,
              transition: { duration: 0.22, delay: 0.2, ease: EDITORIAL_EASE },
            }}
          >
            <strong>{report.tensionTitle}</strong>
            <span>{report.tensionSummary}</span>
          </motion.div>
        </motion.section>
      )}

      <div className="story-prose">
        {proseFeed.map((msg, idx) => (
          <p key={`feed-${idx}`}>{msg}</p>
        ))}
        {achievementNotes.map((msg, idx) => (
          <p key={`ach-${idx}`} className="story-achievement-line">
            {msg}
          </p>
        ))}
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {visibleChoices.length > 0 && (
        <>
          {(!isSingleChoice || !isGenericContinue) && (
            <div className="choice-list" role="radiogroup" aria-label="Checkpoint choices">
              {visibleChoices.map(({ choice, label, selectable, disabledReason }, idx) => {
                const isSelected = isSingleChoice
                  ? selectable
                  : selectedChoiceId === choice.id;
                return (
                  <ChoiceButton
                    key={choice.id}
                    index={idx}
                    role="radio"
                    aria-checked={isSelected}
                    className={`choice-btn${isSelected ? ' selected' : ''}`}
                    disabled={!selectable}
                    onClick={() => {
                      if (!selectable) return;
                      setSelectedChoiceId(choice.id);
                    }}
                  >
                    <span className="choice-bullet" aria-hidden="true" />
                    <span className="choice-body">
                      <span>
                        {label}
                        {showHints &&
                          (() => {
                            const tag = extractCompactChoiceTag(choice, state, label);
                            return tag ? (
                              <span className="choice-inline-hint"> {tag}</span>
                            ) : null;
                          })()}
                      </span>
                      {!selectable && disabledReason && (
                        <span className="choice-disabled-reason">{disabledReason}</span>
                      )}
                    </span>
                  </ChoiceButton>
                );
              })}
            </div>
          )}

          <div className="choice-confirm-bar">
            <MotionButton
              className="btn btn-primary btn-next"
              disabled={!activeChoiceEntry}
              onClick={handleConfirmNext}
            >
              Next
            </MotionButton>
          </div>
        </>
      )}
    </SceneStage>
  );
};
