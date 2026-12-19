import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import type { GameState } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import {
  EDITORIAL_EASE,
  MotionButton,
  SceneStage,
} from './motion/MotionPrimitives';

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
    <SceneStage>
      {heading && <h1 className="scene-heading">{heading}</h1>}

      <div className="story-prose">
        {state.narrativeFeed.map((msg, idx) => (
          <p key={`feed-${idx}`}>{msg}</p>
        ))}
        {paragraphs.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}
      </div>

      <motion.form
        className="input-panel"
        onSubmit={handleSubmit}
        initial={{ opacity: 0, y: 8 }}
        animate={{
          opacity: 1,
          y: 0,
          transition: { duration: 0.24, delay: 0.06, ease: EDITORIAL_EASE },
        }}
      >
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
          <MotionButton
            type="submit"
            className="btn btn-primary"
            disabled={!inputCfg.allowEmpty && !value.trim()}
          >
            {inputCfg.submitLabel}
          </MotionButton>
        </div>
      </motion.form>
    </SceneStage>
  );
};
