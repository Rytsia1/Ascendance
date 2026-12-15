import React from 'react';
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
import { getVisibleChoices, resolveChoiceHint } from '../engine/storyEngine';
import {
  ChoiceButton,
  EDITORIAL_EASE,
  NoticeStack,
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
  const report = state.alignment.lastCheckpointReport;
  const tension = getIdentityTensionProfile(state.alignment);
  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;
  const paragraphs = scene.paragraphs(state);
  const visibleChoices = getVisibleChoices(scene, state);
  const kicker = formatActChapterKicker(state.actNumber, state.chapterNumber);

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

      <NoticeStack messages={state.narrativeFeed} />

      <div className="story-prose">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {visibleChoices.length > 0 && (
        <div className="choice-list" role="group" aria-label="Checkpoint choices">
          {visibleChoices.map(({ choice, label, selectable, disabledReason }, idx) => {
            const hint = showHints ? resolveChoiceHint(choice, state) : undefined;
            return (
              <ChoiceButton
                key={choice.id}
                index={idx}
                disabled={!selectable}
                onClick={() => onSelectChoice(choice)}
              >
                <span className="choice-bullet" aria-hidden="true" />
                <span className="choice-body">
                  <span>{label}</span>
                  {hint && <span className="choice-hint">[{hint.label}]</span>}
                  {!selectable && disabledReason && (
                    <span className="choice-disabled-reason">{disabledReason}</span>
                  )}
                </span>
              </ChoiceButton>
            );
          })}
        </div>
      )}
    </SceneStage>
  );
};
