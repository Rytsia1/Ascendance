import type {
  ActionVisibility,
  AlignmentPath,
  AlignmentScores,
  AlignmentState,
  ChapterCheckpointReport,
  CoreAlignment,
  GameState,
  PerceivedAlignment,
  Personality,
  StartingMotivationId,
} from '../types/gameState';
import {
  getPersonalityVoiceProfile,
  type PersonalityVoiceProfile,
} from './personalityVoice';

export { getPersonalityVoiceProfile, type PersonalityVoiceProfile };

export const CORE_ALIGNMENTS: readonly CoreAlignment[] = ['hero', 'vigilante', 'villain'] as const;

export const INITIAL_MOTIVATION_SEED = 15;
export const TRUE_SHIFT_SCORE_LEAD = 10;
export const TRUE_SHIFT_MIN_SCENES = 3;
export const PERCEPTION_UNLOCK_SCORE = 8;
export const PERCEPTION_SHIFT_LEAD = 8;
export const PERCEPTION_SHIFT_MIN_SCENES = 2;

export const MOTIVATION_META: Record<
  StartingMotivationId,
  { label: string; shortLabel: string; path: CoreAlignment | null }
> = {
  protect_fairfield: {
    label: 'Somebody has to be there when things fall',
    shortLabel: 'Protect the Innocent',
    path: 'hero',
  },
  own_justice: {
    label: 'Answer to yourself where broken systems look away',
    shortLabel: 'Trust No One — Own Justice',
    path: 'vigilante',
  },
  seize_control: {
    label: 'Take back what this city never gave you',
    shortLabel: 'Take Your Turn',
    path: 'villain',
  },
  undecided_path: {
    label: 'Find out by acting and seeing what you can live with',
    shortLabel: 'Undecided — Let Actions Decide',
    path: null,
  },
};

export interface IdentityTensionProfile {
  id: string;
  title: string;
  summary: string;
  severity: 'aligned' | 'strained' | 'fractured';
}

export interface InertiaDriftStatus {
  leadingPath: CoreAlignment | null;
  scoreLead: number;
  distinctScenes: number;
  readyToShift: boolean;
}

export interface RecordAlignmentActionOptions {
  axis: CoreAlignment;
  amount: number;
  visibility?: ActionVisibility;
  sceneId?: string;
}

export interface ChapterCheckpointMeta {
  id: string;
  actNumber: number;
  chapterNumber: number;
  title: string;
}

export function createEmptySceneBuckets(): Record<CoreAlignment, string[]> {
  return { hero: [], vigilante: [], villain: [] };
}

export function createInitialAlignmentState(): AlignmentState {
  return {
    startingMotivation: null,
    startingPath: null,
    trueAlignment: 'undecided',
    trueScores: { hero: 0, vigilante: 0, villain: 0 },
    driftScenes: createEmptySceneBuckets(),
    publicPerception: 'unknown',
    publicScores: { hero: 0, vigilante: 0, villain: 0 },
    publicWitnessedScenes: createEmptySceneBuckets(),
    uhaPerception: 'unknown',
    uhaScores: { hero: 0, vigilante: 0, villain: 0 },
    uhaWitnessedScenes: createEmptySceneBuckets(),
    history: [],
    lastCheckpointReport: null,
  };
}

export function formatAlignmentName(value: AlignmentPath | PerceivedAlignment): string {
  if (value === 'hero') return 'Hero';
  if (value === 'vigilante') return 'Vigilante';
  if (value === 'villain') return 'Villain';
  if (value === 'unknown') return 'Unknown';
  return 'Uncommitted';
}

/**
 * External perception gate for official Fairfield PD / UHA contacts:
 * Access depends on what UHA/PD actually believes about you (dossier perception),
 * NOT on an internal moral label—so double-life & pragmatic playstyles remain open.
 */
export function canAccessOfficialContact(alignment: AlignmentState): boolean {
  return alignment.uhaPerception !== 'villain';
}

/**
 * Derives a non-moral internal personality compass independent of public/faction labels.
 */
export function getPersonalityCompassProfile(personality: Personality): PersonalityVoiceProfile {
  return getPersonalityVoiceProfile(personality);
}

export function syncAlignmentMirrors(state: GameState): void {
  state.alignmentPath = state.alignment.trueAlignment;
  state.alignmentScores = { ...state.alignment.trueScores };
}

/**
 * Commits the player's opening path via Motivation at the end of the Prologue.
 * Seeds a meaningful anchor (+15) so the opening choice carries genuine inertia.
 */
export function commitInitialMotivation(
  state: GameState,
  motivationId: StartingMotivationId,
  path: CoreAlignment | null = MOTIVATION_META[motivationId].path,
): void {
  state.alignment.startingMotivation = motivationId;
  state.alignment.startingPath = path;
  if (path === null) {
    state.alignment.trueAlignment = 'undecided';
    state.alignment.driftScenes = createEmptySceneBuckets();
    syncAlignmentMirrors(state);
    return;
  }
  state.alignment.trueAlignment = path;
  state.alignment.trueScores[path] = Math.max(
    0,
    Math.round(state.alignment.trueScores[path] + INITIAL_MOTIVATION_SEED),
  );
  state.alignment.driftScenes = createEmptySceneBuckets();
  syncAlignmentMirrors(state);
}

function pushUniqueScene(bucket: string[], sceneId: string): void {
  if (sceneId && !bucket.includes(sceneId)) {
    bucket.push(sceneId);
  }
}

/**
 * Records a moral/path-weighted choice across the 3 alignment layers without
 * breaking true-alignment inertia mid-chapter.
 */
export function recordAlignmentAction(
  state: GameState,
  options: RecordAlignmentActionOptions,
): void {
  const { axis, amount, visibility = 'public', sceneId } = options;
  const delta = Math.max(0, Math.round(amount));
  if (delta <= 0) return;

  const effectiveSceneId = sceneId || state.currentSceneId || 'unknown_scene';
  const al = state.alignment;

  al.trueScores[axis] = Math.max(0, Math.round(al.trueScores[axis] + delta));

  if (al.trueAlignment !== 'undecided' && axis !== al.trueAlignment) {
    pushUniqueScene(al.driftScenes[axis], effectiveSceneId);
  }

  if (visibility === 'witnessed_public' || visibility === 'public') {
    al.publicScores[axis] = Math.max(0, Math.round(al.publicScores[axis] + delta));
    pushUniqueScene(al.publicWitnessedScenes[axis], effectiveSceneId);
  }

  if (visibility === 'witnessed_uha' || visibility === 'public') {
    al.uhaScores[axis] = Math.max(0, Math.round(al.uhaScores[axis] + delta));
    pushUniqueScene(al.uhaWitnessedScenes[axis], effectiveSceneId);
  }

  syncAlignmentMirrors(state);
}

/**
 * Computes live inertia drift pressure toward the strongest competing path.
 */
export function getInertiaDriftStatus(alignment: AlignmentState): InertiaDriftStatus {
  const current = alignment.trueAlignment;
  if (current === 'undecided') {
    return { leadingPath: null, scoreLead: 0, distinctScenes: 0, readyToShift: false };
  }

  const currentScore = alignment.trueScores[current];
  let bestCandidate: CoreAlignment | null = null;
  let bestLead = -Infinity;
  let bestScenes = 0;

  for (const candidate of CORE_ALIGNMENTS) {
    if (candidate === current) continue;
    const lead = alignment.trueScores[candidate] - currentScore;
    const scenes = alignment.driftScenes[candidate].length;
    if (scenes === 0 && lead <= 0) continue;

    if (
      bestCandidate === null ||
      lead > bestLead ||
      (lead === bestLead && scenes > bestScenes)
    ) {
      bestCandidate = candidate;
      bestLead = lead;
      bestScenes = scenes;
    }
  }

  if (!bestCandidate) {
    return { leadingPath: null, scoreLead: 0, distinctScenes: 0, readyToShift: false };
  }

  const normalizedLead = Math.max(0, bestLead);
  const readyToShift =
    bestLead >= TRUE_SHIFT_SCORE_LEAD && bestScenes >= TRUE_SHIFT_MIN_SCENES;

  return {
    leadingPath: bestCandidate,
    scoreLead: normalizedLead,
    distinctScenes: bestScenes,
    readyToShift,
  };
}

function pickTopScorePath(scores: AlignmentScores): CoreAlignment | null {
  const highest = Math.max(scores.hero, scores.vigilante, scores.villain);
  if (highest <= 0) return null;
  if (scores.villain > scores.hero && scores.villain > scores.vigilante) return 'villain';
  if (scores.hero > scores.vigilante && scores.hero > scores.villain) return 'hero';
  if (scores.vigilante >= scores.hero && scores.vigilante >= scores.villain) return 'vigilante';
  return 'vigilante';
}

function evaluatePerceptionLayer(
  current: PerceivedAlignment,
  scores: AlignmentScores,
  witnessedScenes: Record<CoreAlignment, string[]>,
): { next: PerceivedAlignment; shifted: boolean } {
  if (current === 'unknown') {
    const top = pickTopScorePath(scores);
    if (top && scores[top] >= PERCEPTION_UNLOCK_SCORE) {
      return { next: top, shifted: true };
    }
    return { next: 'unknown', shifted: false };
  }

  const currentScore = scores[current];
  let bestCandidate: CoreAlignment | null = null;
  let bestLead = -Infinity;
  let bestScenes = 0;

  for (const candidate of CORE_ALIGNMENTS) {
    if (candidate === current) continue;
    const lead = scores[candidate] - currentScore;
    const scenes = witnessedScenes[candidate].length;
    if (
      bestCandidate === null ||
      lead > bestLead ||
      (lead === bestLead && scenes > bestScenes)
    ) {
      bestCandidate = candidate;
      bestLead = lead;
      bestScenes = scenes;
    }
  }

  if (
    bestCandidate &&
    bestLead >= PERCEPTION_SHIFT_LEAD &&
    bestScenes >= PERCEPTION_SHIFT_MIN_SCENES
  ) {
    return { next: bestCandidate, shifted: true };
  }

  return { next: current, shifted: false };
}

/**
 * Computes dramatic narrative tension arising from mismatches between
 * True Self, Fairfield Public Perception, and UHA / Fairfield PD Dossier.
 */
export function getIdentityTensionProfile(alignment: AlignmentState): IdentityTensionProfile {
  const { trueAlignment, publicPerception, uhaPerception } = alignment;

  if (publicPerception === 'unknown' && uhaPerception === 'unknown') {
    return {
      id: 'uncharted_mask',
      title: 'Uncharted Mask',
      summary:
        'Neither Fairfield’s streets nor the UHA have pinned a clean label on you yet. Every witnessed act from here forward will write your first reputation.',
      severity: 'aligned',
    };
  }

  if (trueAlignment === 'villain' && publicPerception === 'hero' && uhaPerception === 'hero') {
    return {
      id: 'wolf_in_sheeps_clothing',
      title: 'Wolf in Sheep’s Clothing',
      summary:
        'Both Fairfield citizens and the UHA read you as a rising hero, completely unaware of the self-serving games you run behind closed doors.',
      severity: 'fractured',
    };
  }

  if (trueAlignment === 'villain' && publicPerception === 'hero' && uhaPerception !== 'hero') {
    return {
      id: 'public_darling_uha_suspect',
      title: 'Public Darling, UHA Suspect',
      summary:
        'Ordinary Fairfielders still cheer your name, while Detective Halloway and UHA analysts quietly build a darker case file behind the scenes.',
      severity: 'fractured',
    };
  }

  if (trueAlignment === 'hero' && (publicPerception === 'villain' || uhaPerception === 'villain')) {
    return {
      id: 'misunderstood_outlaw',
      title: 'Misunderstood Outlaw',
      summary:
        'Your personal compass still leans toward protecting people, yet harsh fallout and messy optics have branded you a menace in the city’s eyes.',
      severity: 'fractured',
    };
  }

  if (publicPerception !== 'unknown' && uhaPerception !== 'unknown' && publicPerception !== uhaPerception) {
    return {
      id: 'split_narrative',
      title: 'Split Narrative',
      summary: `Fairfield’s streets see you as a ${formatAlignmentName(publicPerception)}, while Fairfield PD and the UHA classify you as a ${formatAlignmentName(uhaPerception)}.`,
      severity: 'strained',
    };
  }

  if (
    trueAlignment !== 'undecided' &&
    ((publicPerception !== 'unknown' && publicPerception !== trueAlignment) ||
      (uhaPerception !== 'unknown' && uhaPerception !== trueAlignment))
  ) {
    return {
      id: 'double_life_strain',
      title: 'Double-Life Strain',
      summary: `Your inner compass (${formatAlignmentName(trueAlignment)}) is pulling apart from the reputation Fairfield and the UHA have pinned on you.`,
      severity: 'strained',
    };
  }

  return {
    id: 'true_to_the_mask',
    title: 'True to the Mask',
    summary:
      'Your inner compass, Fairfield street reputation, and official dossiers currently point in the same direction—for now.',
    severity: 'aligned',
  };
}

/**
 * Evaluates True Alignment inertia + Fairfield Public Perception + UHA/PD Perception
 * strictly at a Chapter Checkpoint boundary.
 */
export function evaluateChapterCheckpoint(
  state: GameState,
  meta: ChapterCheckpointMeta,
): ChapterCheckpointReport {
  const al = state.alignment;
  const previousTrue = al.trueAlignment;
  let shifted = false;

  if (al.trueAlignment === 'undecided') {
    const fallback = pickTopScorePath(al.trueScores);
    if (fallback && al.trueScores[fallback] >= TRUE_SHIFT_SCORE_LEAD) {
      al.trueAlignment = fallback;
      shifted = true;
      al.history.push({
        actNumber: meta.actNumber,
        chapterNumber: meta.chapterNumber,
        chapterTitle: meta.title,
        from: previousTrue,
        to: fallback,
        reason: `Your choices across ${meta.title} crystallized your path as a ${formatAlignmentName(fallback)}.`,
      });
    }
  } else {
    const drift = getInertiaDriftStatus(al);
    if (drift.readyToShift && drift.leadingPath) {
      const nextTrue = drift.leadingPath;
      al.trueAlignment = nextTrue;
      shifted = true;
      al.history.push({
        actNumber: meta.actNumber,
        chapterNumber: meta.chapterNumber,
        chapterTitle: meta.title,
        from: previousTrue,
        to: nextTrue,
        reason: `Sustained choices across ${drift.distinctScenes} scenes pulled you from ${formatAlignmentName(previousTrue)} into ${formatAlignmentName(nextTrue)}.`,
      });
      al.driftScenes = createEmptySceneBuckets();
    }
  }

  // Evaluate Public Perception independently
  const pubEval = evaluatePerceptionLayer(
    al.publicPerception,
    al.publicScores,
    al.publicWitnessedScenes,
  );
  al.publicPerception = pubEval.next;
  if (pubEval.shifted) {
    al.publicWitnessedScenes = createEmptySceneBuckets();
  }

  // Evaluate UHA / Fairfield PD Perception independently
  const uhaEval = evaluatePerceptionLayer(
    al.uhaPerception,
    al.uhaScores,
    al.uhaWitnessedScenes,
  );
  al.uhaPerception = uhaEval.next;
  if (uhaEval.shifted) {
    al.uhaWitnessedScenes = createEmptySceneBuckets();
  }

  syncAlignmentMirrors(state);

  if (!state.completedChapters.includes(meta.id)) {
    state.completedChapters.push(meta.id);
  }

  const remainingDrift = getInertiaDriftStatus(al);
  const tension = getIdentityTensionProfile(al);

  const report: ChapterCheckpointReport = {
    actNumber: meta.actNumber,
    chapterNumber: meta.chapterNumber,
    chapterTitle: meta.title,
    previousTrue,
    newTrue: al.trueAlignment,
    shifted,
    leadingDriftPath: remainingDrift.leadingPath,
    leadingDriftLead: remainingDrift.scoreLead,
    leadingDriftScenes: remainingDrift.distinctScenes,
    publicPerception: al.publicPerception,
    uhaPerception: al.uhaPerception,
    tensionTitle: tension.title,
    tensionSummary: tension.summary,
  };

  al.lastCheckpointReport = report;
  return report;
}
