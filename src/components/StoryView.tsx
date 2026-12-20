import React, { useEffect, useState } from 'react';
import type { GameState } from '../types/gameState';
import type { ChoiceOption, SceneNode } from '../types/scene';
import { formatActChapterKicker } from '../data/bookManifest';
import { extractCompactChoiceTag } from '../engine/compactHints';
import { getVisibleChoices } from '../engine/storyEngine';
import {
  ChoiceButton,
  MotionButton,
  SceneStage,
} from './motion/MotionPrimitives';

interface StoryViewProps {
  scene: SceneNode;
  state: GameState;
  showHints: boolean;
  onSelectChoice: (choice: ChoiceOption) => void;
  onRestart?: () => void;
}

export const StoryView: React.FC<StoryViewProps> = ({
  scene,
  state,
  showHints,
  onSelectChoice,
  onRestart,
}) => {
  const [selectedChoiceId, setSelectedChoiceId] = useState<string | null>(null);

  useEffect(() => {
    setSelectedChoiceId(null);
  }, [scene.id, state.currentSceneId]);

  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;
  const paragraphs = scene.paragraphs(state);
  const visibleChoices = getVisibleChoices(scene, state);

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
      {state.currentSceneId !== 'title_screen' && (
        <div className="chapter-banner">
          <span className="act-kicker-inline">
            {formatActChapterKicker(state.actNumber, state.chapterNumber)}
          </span>
          {state.chapterTitle ? ` — ${state.chapterTitle}` : ''}
        </div>
      )}
      {heading && <h1 className="scene-heading">{heading}</h1>}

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
            <div className="choice-list" role="radiogroup" aria-label="Story choices">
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

      {scene.mode === 'ending' && onRestart && (
        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <MotionButton className="btn btn-primary" onClick={onRestart}>
            Start a New Playthrough
          </MotionButton>
        </div>
      )}
    </SceneStage>
  );
};
