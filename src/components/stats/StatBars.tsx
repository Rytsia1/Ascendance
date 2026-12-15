import React from 'react';
import { motion } from 'motion/react';
import { BAR_SPRING } from '../motion/MotionPrimitives';

export const PercentBar: React.FC<{ label: string; value: number; note?: string }> = ({
  label,
  value,
  note,
}) => {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className="stat-bar-row">
      <div className="stat-bar-header">
        <span>
          <strong>{label}</strong>
          {note ? ` (${note})` : ''}
        </span>
        <span>{value}%</span>
      </div>
      <div className="stat-bar-track">
        <motion.div
          className="stat-bar-fill"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: clamped / 100 }}
          transition={BAR_SPRING}
        />
      </div>
    </div>
  );
};

export const OpposedBar: React.FC<{
  leftLabel: string;
  rightLabel: string;
  leftValue: number;
}> = ({ leftLabel, rightLabel, leftValue }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(leftValue)));
  const rightValue = 100 - clamped;
  return (
    <div className="stat-bar-row">
      <div className="stat-bar-header">
        <span>
          {leftLabel}: {clamped}%
        </span>
        <span>
          {rightValue}% :{rightLabel}
        </span>
      </div>
      <div className="stat-bar-track is-opposed">
        <motion.div
          className="stat-bar-fill"
          initial={{ scaleX: 0.5 }}
          animate={{ scaleX: clamped / 100 }}
          transition={BAR_SPRING}
        />
      </div>
    </div>
  );
};
