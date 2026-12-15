import React from 'react';
import { ACHIEVEMENTS } from '../data/achievements';
import { loadGlobalAchievements } from '../engine/saveManager';
import { MotionButton, SceneStage, StaggerItem } from './motion/MotionPrimitives';

interface AchievementsViewProps {
  runUnlocked: string[];
  onReturn: () => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({
  runUnlocked,
  onReturn,
}) => {
  const globalSet = new Set([...loadGlobalAchievements(), ...runUnlocked]);
  const totalEarnedPoints = ACHIEVEMENTS.filter((a) => globalSet.has(a.id)).reduce(
    (sum, a) => sum + a.points,
    0,
  );
  const totalPossiblePoints = ACHIEVEMENTS.reduce((sum, a) => sum + a.points, 0);

  return (
    <SceneStage>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <div>
          <h1 className="scene-heading" style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}>
            Achievements
          </h1>
          <div className="topbar-subtitle">
            Unlocked {globalSet.size} / {ACHIEVEMENTS.length} · Score: {totalEarnedPoints} /{' '}
            {totalPossiblePoints} pts
          </div>
        </div>
        <MotionButton className="btn btn-primary" onClick={onReturn}>
          Return to Story
        </MotionButton>
      </div>

      {ACHIEVEMENTS.map((ach, idx) => {
        const unlocked = globalSet.has(ach.id);
        return (
          <StaggerItem key={ach.id} index={idx}>
            <div className={`power-card ${unlocked ? 'owned' : ''}`}>
              <div>
                <div className="power-card-name">
                  <span>{unlocked ? ach.title : ach.hidden ? 'Hidden Achievement' : ach.title}</span>
                  <span className="tag-pill">{ach.points} pts</span>
                  {unlocked && <span className="tag-pill">Unlocked</span>}
                </div>
                <div className="power-card-desc">
                  {unlocked || !ach.hidden
                    ? ach.description
                    : 'Keep playing across different paths and difficulties to discover this milestone.'}
                </div>
              </div>
            </div>
          </StaggerItem>
        );
      })}
    </SceneStage>
  );
};
