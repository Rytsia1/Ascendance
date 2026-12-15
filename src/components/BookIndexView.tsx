import React from 'react';
import type { GameState } from '../types/gameState';
import { BOOK_ACTS } from '../data/bookManifest';
import { formatAlignmentName, MOTIVATION_META } from '../engine/alignment';
import { MotionButton, SceneStage, StaggerItem } from './motion/MotionPrimitives';

interface BookIndexViewProps {
  state: GameState;
  onReturn: () => void;
}

export const BookIndexView: React.FC<BookIndexViewProps> = ({ state, onReturn }) => {
  const completedSet = new Set(state.completedChapters);
  const motivation = state.alignment.startingMotivation
    ? MOTIVATION_META[state.alignment.startingMotivation].shortLabel
    : 'Not yet chosen';

  return (
    <SceneStage>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '0.5rem',
          flexWrap: 'wrap',
          marginBottom: '0.85rem',
        }}
      >
        <div>
          <div className="act-kicker">BOOK CHRONICLE · 4 ACTS</div>
          <h1
            className="scene-heading"
            style={{ margin: 0, borderBottom: 'none', paddingBottom: 0 }}
          >
            Ascendance — Table of Contents
          </h1>
        </div>
        <MotionButton className="btn btn-primary" onClick={onReturn}>
          Return to Story
        </MotionButton>
      </div>

      <section className="stats-section">
        <h3>Your Path Chronicle</h3>
        <div className="stat-grid-kv" style={{ marginBottom: '0.65rem' }}>
          <span className="stat-k">Starting Motivation</span>
          <span className="stat-v">
            {motivation}
            {state.alignment.startingPath
              ? ` (${formatAlignmentName(state.alignment.startingPath)})`
              : ''}
          </span>
          <span className="stat-k">Current True Self</span>
          <span className="stat-v">{formatAlignmentName(state.alignment.trueAlignment)}</span>
          <span className="stat-k">Public / UHA View</span>
          <span className="stat-v">
            Citizens: {formatAlignmentName(state.alignment.publicPerception)} · UHA/PD:{' '}
            {formatAlignmentName(state.alignment.uhaPerception)}
          </span>
        </div>

        {state.alignment.history.length > 0 ? (
          <ul className="chronicle-list">
            {state.alignment.history.map((entry, idx) => (
              <li key={idx} className="chronicle-item">
                <strong>
                  Act {entry.actNumber} · Ch. {entry.chapterNumber}:{' '}
                  {formatAlignmentName(entry.from)} → {formatAlignmentName(entry.to)}
                </strong>
                <span>{entry.reason}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="topbar-subtitle" style={{ margin: '0.25rem 0 0' }}>
            No alignment shifts recorded yet. Your True Status only shifts at Chapter Checkpoints
            after sustained choices pull you past inertia.
          </p>
        )}
      </section>

      {BOOK_ACTS.map((act, idx) => (
        <StaggerItem key={act.actNumber} index={idx}>
          <section className="book-act-card">
            <div className="book-act-header">
              <div>
                <div className="act-kicker">
                  ACT {act.romanNumeral} · {act.chapterRangeLabel}
                </div>
                <h2 className="book-act-title">{act.title}</h2>
                <p className="book-act-tagline">{act.tagline}</p>
              </div>
              {state.actNumber === act.actNumber && (
                <span className="tag-pill">Current Act</span>
              )}
            </div>

            <div className="book-chapter-list">
              {act.chapters.map((ch) => {
                const isCompleted = completedSet.has(ch.id);
                const isCurrent =
                  state.actNumber === ch.actNumber && state.chapterNumber === ch.chapterNumber;

                return (
                  <div
                    key={ch.id}
                    className={`book-chapter-row ${ch.status === 'planned' ? 'is-planned' : ''} ${
                      isCurrent ? 'is-current' : ''
                    }`}
                  >
                    <div className="book-chapter-main">
                      <div className="book-chapter-title">
                        {ch.title}
                        {ch.hasHubInterludeAfter && (
                          <span className="book-interlude-pill">+ Interlude Hub</span>
                        )}
                      </div>
                      <div className="book-chapter-sub">{ch.subtitle}</div>
                    </div>
                    <div className="book-chapter-status">
                      {isCompleted ? (
                        <span className="tag-pill">Completed</span>
                      ) : isCurrent ? (
                        <span className="tag-pill">Reading</span>
                      ) : ch.status === 'playable' ? (
                        <span className="tag-pill">Playable</span>
                      ) : (
                        <span className="book-planned-tag">Upcoming</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </StaggerItem>
      ))}
    </SceneStage>
  );
};
