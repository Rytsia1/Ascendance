import React from 'react';

export const PercentBar: React.FC<{ label: string; value: number; note?: string }> = ({
  label,
  value,
  note,
}) => (
  <div className="stat-bar-row">
    <div className="stat-bar-header">
      <span>
        <strong>{label}</strong>
        {note ? ` (${note})` : ''}
      </span>
      <span>{value}%</span>
    </div>
    <div className="stat-bar-track">
      <div className="stat-bar-fill" style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  </div>
);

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
      <div className="stat-bar-track">
        <div className="stat-bar-fill" style={{ width: `${clamped}%` }} />
        <div className="stat-bar-fill-right" style={{ width: `${rightValue}%` }} />
      </div>
    </div>
  );
};
