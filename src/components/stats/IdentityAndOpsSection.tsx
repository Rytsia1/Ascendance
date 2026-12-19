import React from 'react';
import type {
  GameState,
  HighSchoolAchievementId,
  HighSchoolCrushId,
  PostHsPathId,
} from '../../types/gameState';
import { ORIGIN_BY_ID } from '../../data/origins';
import {
  formatAppearanceSummary,
  formatEthnicity,
  formatPronounsLabel,
} from '../../data/characterCustomization';
import {
  formatAlignmentName,
  getIdentityTensionProfile,
  getInertiaDriftStatus,
  getPersonalityCompassProfile,
  MOTIVATION_META,
  TRUE_SHIFT_MIN_SCENES,
  TRUE_SHIFT_SCORE_LEAD,
} from '../../engine/alignment';
import { PercentBar } from './StatBars';

interface IdentityAndOpsSectionProps {
  state: GameState;
}

const CHILDHOOD_LABELS: Record<GameState['childhoodBackground'], string> = {
  undecided: 'Fairfield City',
  south_docks: 'South Docks, Fairfield City',
  east_rail: 'East Rail, Fairfield City',
  oakridge: 'Oakridge, Fairfield City',
};

const HS_CRUSH_LABELS: Record<HighSchoolCrushId, string> = {
  alice: 'Alice (F)',
  claire: 'Claire (F)',
  maya: 'Maya (F)',
  damian: 'Damian (M)',
  thomas: 'Thomas (M)',
  julian: 'Julian (M)',
  none: 'Nobody',
};

const HS_ACHIEVEMENT_LABELS: Record<HighSchoolAchievementId, string> = {
  varsity_athletics: 'Varsity Track & Boxing Gym',
  academic_robotics: 'Honors Lab & Robotics Club',
  school_paper: 'School Newspaper & Debate',
  theater_social: 'Theater Crew & Social Circle',
  street_shifts: 'After-School Shifts & Alley Scraps',
  clinic_volunteer: 'Neighborhood Clinic Volunteer',
};

const POST_HS_LABELS: Record<PostHsPathId, string> = {
  college: 'College & Night Shifts',
  trades_work: 'Trades & Rail Yards',
  military: 'Military Service',
  street_hustle: 'Street Hustle & Drifting',
  family_caretaker: 'Family Caretaker',
};

export const IdentityAndOpsSection: React.FC<IdentityAndOpsSectionProps> = ({ state }) => {
  const hpPct = Math.round((state.hp / state.maxHp) * 100);
  const originName = state.powerOrigin ? ORIGIN_BY_ID[state.powerOrigin]?.name : 'Unawakened';
  const al = state.alignment;
  const drift = getInertiaDriftStatus(al);
  const tension = getIdentityTensionProfile(al);
  const voice = getPersonalityCompassProfile(state.personality);
  const motMeta = al.startingMotivation ? MOTIVATION_META[al.startingMotivation] : null;
  const motivationLabel = motMeta
    ? motMeta.path
      ? `${motMeta.shortLabel} (${formatAlignmentName(motMeta.path)})`
      : motMeta.shortLabel
    : 'Not yet chosen';

  const bg = state.background;
  const hsParts: string[] = [];
  if (bg?.highSchoolAchievement) {
    hsParts.push(HS_ACHIEVEMENT_LABELS[bg.highSchoolAchievement]);
  }
  if (bg?.highSchoolCrush && bg.highSchoolCrush !== 'none') {
    hsParts.push(`Remembered: ${HS_CRUSH_LABELS[bg.highSchoolCrush]}`);
  } else if (bg?.highSchoolCrush === 'none' && hsParts.length === 0) {
    hsParts.push('Kept to yourself');
  }

  const heritageLabel = formatEthnicity(
    state.civilian.ethnicity ?? [],
    state.civilian.ethnicityCustom,
  );
  const genderDisplay =
    state.civilian.gender && state.civilian.gender !== 'Unspecified'
      ? `${state.civilian.gender} (${formatPronounsLabel(state.civilian.pronouns)})`
      : formatPronounsLabel(state.civilian.pronouns);

  return (
    <>
      <section className="stats-section">
        <h3>Identity &amp; Status</h3>
        <div className="stat-grid-kv">
          <span className="stat-k">Civilian Name</span>
          <span className="stat-v">
            {state.civilian.firstName} {state.civilian.surname} (Age {bg?.age ?? 24})
          </span>
          <span className="stat-k">Gender &amp; Pronouns</span>
          <span className="stat-v">{genderDisplay}</span>
          {heritageLabel !== 'Unspecified' && (
            <>
              <span className="stat-k">Heritage</span>
              <span className="stat-v">{heritageLabel}</span>
            </>
          )}
          <span className="stat-k">Appearance</span>
          <span className="stat-v">{formatAppearanceSummary(state.civilian.appearance)}</span>
          <span className="stat-k">Everyday Clothes</span>
          <span className="stat-v">
            {state.civilian.appearance?.everydayClothes || state.civilian.civilianLook}
          </span>
          <span className="stat-k">Hometown Roots</span>
          <span className="stat-v">{CHILDHOOD_LABELS[state.childhoodBackground]}</span>
          {hsParts.length > 0 && (
            <>
              <span className="stat-k">High School</span>
              <span className="stat-v">{hsParts.join(' · ')}</span>
            </>
          )}
          {bg?.postHsPath && (
            <>
              <span className="stat-k">Ages 18–24</span>
              <span className="stat-v">{POST_HS_LABELS[bg.postHsPath]}</span>
            </>
          )}
          <span className="stat-k">Classification</span>
          <span className="stat-v">
            {state.powerTierLabel} ({originName}
            {state.powerOrigin === 'inventor' && state.powers.inventorMode
              ? ` · ${state.powers.inventorMode === 'powered_suit' ? 'Powered Suit' : 'Costume Gadgets'}`
              : ''}
            {state.powerOrigin === 'animal' && state.powers.animalForm
              ? ` · ${state.powers.animalForm}`
              : ''}
            )
          </span>
          <span className="stat-k">Occupation</span>
          <span className="stat-v">
            {state.civilian.occupationLabel} (${state.civilian.monthlySalary}/mo)
            {state.civilian.workStatus === 'on_leave' ? ' · On Leave' : ''}
          </span>
          {state.civilian.baitoJob && (
            <>
              <span className="stat-k">Part-Time Side Job</span>
              <span className="stat-v">{state.civilian.baitoJob}</span>
            </>
          )}
          <span className="stat-k">Apartment</span>
          <span className="stat-v">
            {state.civilian.apartment} (Rent ${state.civilian.monthlyRent} —{' '}
            {state.civilian.rentPaid ? 'Paid' : 'Due'}
            {(state.civilian.rentArrears ?? 0) > 0
              ? ` · Arrears: $${(state.civilian.rentArrears ?? 0).toLocaleString()}`
              : ''}
            )
          </span>
          {state.civilian.keepsakeLabel && state.civilian.keepsake !== 'none' && (
            <>
              <span className="stat-k">Personal Keepsake</span>
              <span className="stat-v">{state.civilian.keepsakeLabel}</span>
            </>
          )}
          {(state.civilian.clinicVisits ?? 0) > 0 && (
            <>
              <span className="stat-k">Night Clinic Record</span>
              <span className="stat-v">
                {state.civilian.clinicVisits}{' '}
                {state.civilian.clinicVisits === 1 ? 'visit' : 'visits'}
                {state.flags['clinic_police_suspicion'] ? ' (Precinct One scrutiny)' : ''}
              </span>
            </>
          )}
          <span className="stat-k">Work Project</span>
          <span className="stat-v">
            {state.civilian.workProjectName} ({state.civilian.workProgress}%)
          </span>
          <span className="stat-k">Costume</span>
          <span className="stat-v">
            {state.civilian.costumeSummary}
            {state.civilian.unmaskedIdentity ? ' (Identity Exposed — Unmasked)' : ''}
          </span>
          <span className="stat-k">Funds &amp; Parts</span>
          <span className="stat-v">
            ${state.money.toLocaleString()} · {state.resourcePoints} Workshop Resource Points
          </span>
          <span className="stat-k">Health &amp; Armor</span>
          <span className="stat-v">
            {state.hp} / {state.maxHp} HP (END × 4) · Armor: {state.powers.armorStrength}
            {state.powers.armorDescription ? ` (${state.powers.armorDescription})` : ''}
          </span>
        </div>
        <div style={{ marginTop: '0.75rem' }}>
          <PercentBar label="Current Health" value={hpPct} />
        </div>
      </section>

      <section className="stats-section">
        <h3>Compass &amp; Double-Life Perception</h3>
        <div className="stat-grid-kv" style={{ marginBottom: '0.65rem' }}>
          <span className="stat-k">Temperament</span>
          <span className="stat-v">
            <strong>{voice.archetypeTitle}</strong>
          </span>
          <span className="stat-k">Opening Motivation</span>
          <span className="stat-v">{motivationLabel}</span>
          <span className="stat-k">Inner Compass</span>
          <span className="stat-v">
            <strong>{formatAlignmentName(al.trueAlignment)}</strong>
            <span style={{ color: 'var(--text-secondary)', marginLeft: '0.45rem' }}>
              (Hero {al.trueScores.hero} · Vigilante {al.trueScores.vigilante} · Villain{' '}
              {al.trueScores.villain})
            </span>
          </span>
          <span className="stat-k">Inertia Drift</span>
          <span className="stat-v">
            {drift.leadingPath ? (
              <>
                Pulling toward <strong>{formatAlignmentName(drift.leadingPath)}</strong> (lead +
                {drift.scoreLead}/{TRUE_SHIFT_SCORE_LEAD} pts · {drift.distinctScenes}/
                {TRUE_SHIFT_MIN_SCENES} scenes
                {drift.readyToShift ? ' — will shift at next Chapter Checkpoint' : ''})
              </>
            ) : (
              'Steady — no active competing drift'
            )}
          </span>
          <span className="stat-k">Fairfield Citizens</span>
          <span className="stat-v">
            <strong>{formatAlignmentName(al.publicPerception)}</strong> (local street &amp; press
            view)
          </span>
          <span className="stat-k">UHA &amp; Fairfield PD</span>
          <span className="stat-v">
            <strong>{formatAlignmentName(al.uhaPerception)}</strong> (official dossier)
          </span>
        </div>

        <div className={`tension-banner severity-${tension.severity}`}>
          <strong>{tension.title}</strong>
          <span>{tension.summary}</span>
        </div>
      </section>

      {state.syndicate.active && (
        <section className="stats-section">
          <h3>
            {state.syndicate.mode === 'syndicate' ? 'Criminal Syndicate' : 'Civic Watch Network'}
          </h3>
          <div className="stat-grid-kv">
            <span className="stat-k">Operation</span>
            <span className="stat-v">{state.syndicate.operationType}</span>
            <span className="stat-k">Personnel</span>
            <span className="stat-v">
              {state.syndicate.memberCount} {state.syndicate.memberType}
            </span>
            <span className="stat-k">Weekly Income</span>
            <span className="stat-v">${state.syndicate.weeklyIncome.toLocaleString()}</span>
            <span className="stat-k">Equipment</span>
            <span className="stat-v">{state.syndicate.gearLevel}</span>
          </div>
        </section>
      )}
    </>
  );
};
