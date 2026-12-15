import React from 'react';
import type { GameState } from '../types/gameState';
import type { ChoiceOption, SceneNode } from '../types/scene';
import { formatActChapterKicker } from '../data/bookManifest';
import { getVisibleChoices, resolveChoiceHint } from '../engine/storyEngine';
import {
  ChoiceButton,
  MotionButton,
  NoticeStack,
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
  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;
  const paragraphs = scene.paragraphs(state);
  const visibleChoices = getVisibleChoices(scene, state);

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

      <NoticeStack messages={state.narrativeFeed} />

      <div className="story-prose">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {visibleChoices.length > 0 && (
        <div className="choice-list" role="group" aria-label="Story choices">
          {visibleChoices.map(({ choice, label, selectable, disabledReason }, idx) => {
            const isPrologueScene = (scene.chapterNumber ?? state.chapterNumber) === 0;
            const effectiveShowHints = isPrologueScene || showHints;
            const hint = effectiveShowHints ? resolveChoiceHint(choice, state) : undefined;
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
