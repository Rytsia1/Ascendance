import React from 'react';
import type { GameState } from '../types/gameState';
import type { ChoiceOption, SceneNode } from '../types/scene';
import { formatActChapterKicker } from '../data/bookManifest';
import { getVisibleChoices, resolveChoiceHint } from '../engine/storyEngine';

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
    <article>
      {state.currentSceneId !== 'title_screen' && (
        <div className="chapter-banner">
          <span className="act-kicker-inline">
            {formatActChapterKicker(state.actNumber, state.chapterNumber)}
          </span>
          {state.chapterTitle ? ` — ${state.chapterTitle}` : ''}
        </div>
      )}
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

      <div className="story-prose">
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      {visibleChoices.length > 0 && (
        <div className="choice-list" role="group" aria-label="Story choices">
          {visibleChoices.map(({ choice, label, selectable, disabledReason }) => {
            const hint = showHints ? resolveChoiceHint(choice, state) : undefined;
            return (
              <button
                key={choice.id}
                type="button"
                className="choice-btn"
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
              </button>
            );
          })}
        </div>
      )}

      {scene.mode === 'ending' && onRestart && (
        <div style={{ marginTop: '1.5rem', display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-primary" onClick={onRestart}>
            Start a New Playthrough
          </button>
        </div>
      )}
    </article>
  );
};
