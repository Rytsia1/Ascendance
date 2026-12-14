import React, { useEffect, useState } from 'react';
import type { GameState } from '../types/gameState';
import type { SceneNode } from '../types/scene';

interface TextInputStepProps {
  scene: SceneNode;
  state: GameState;
  onSubmitValue: (value: string) => void;
}

export const TextInputStep: React.FC<TextInputStepProps> = ({
  scene,
  state,
  onSubmitValue,
}) => {
  const inputCfg = scene.input!;
  const resolvedDefault =
    typeof inputCfg.defaultValue === 'function'
      ? inputCfg.defaultValue(state)
      : inputCfg.defaultValue ?? '';

  const [value, setValue] = useState(resolvedDefault);

  useEffect(() => {
    setValue(resolvedDefault);
  }, [scene.id, resolvedDefault]);

  const heading =
    typeof scene.heading === 'function' ? scene.heading(state) : scene.heading;
  const paragraphs = scene.paragraphs(state);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCfg.allowEmpty && !value.trim()) return;
    onSubmitValue(value);
  };

  return (
    <article>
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

      <form className="input-panel" onSubmit={handleSubmit}>
        <label className="input-label" htmlFor={inputCfg.id}>
          {inputCfg.prompt}
        </label>
        <input
          id={inputCfg.id}
          type="text"
          className="text-input"
          value={value}
          maxLength={inputCfg.maxLength ?? 48}
          placeholder={inputCfg.placeholder}
          onChange={(e) => setValue(e.target.value)}
          autoFocus
        />
        <div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!inputCfg.allowEmpty && !value.trim()}
          >
            {inputCfg.submitLabel}
          </button>
        </div>
      </form>
    </article>
  );
};
