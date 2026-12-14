import type {
  ChoiceMemoryRecord,
  GameState,
  MemoryCategory,
  MemorySentiment,
  MemorySubject,
  MemoryVisibility,
} from '../types/gameState';

export interface RecordHiddenMemoryInput {
  id: string;
  subject: MemorySubject;
  category: MemoryCategory;
  visibility: MemoryVisibility;
  sentiment: MemorySentiment;
  sceneId?: string;
  actNumber?: number;
  chapterNumber?: number;
  rippleEcho?: string;
}

const CATEGORY_RIPPLE_PRIORITY: Record<MemoryCategory, number> = {
  mental_intrusion: 10,
  coverup: 9,
  extortion: 8,
  betrayal: 8,
  family_neglect: 7,
  cruelty: 6,
  mercy: 6,
  deception: 5,
  family_bond: 4,
  loyalty: 4,
  vow: 2,
};

/**
 * Silently records a choice memory under the hood.
 * STRICT SILENCE CONTRACT: Never writes to narrativeFeed, never triggers UI toasts,
 * and never exposes itself in StatsView or BookIndex during active play.
 */
export function recordHiddenMemory(
  state: GameState,
  input: RecordHiddenMemoryInput,
): ChoiceMemoryRecord {
  const record: ChoiceMemoryRecord = {
    id: input.id,
    actNumber: input.actNumber ?? state.actNumber,
    chapterNumber: input.chapterNumber ?? state.chapterNumber,
    sceneId: input.sceneId ?? state.currentSceneId,
    subject: input.subject,
    category: input.category,
    visibility: input.visibility,
    sentiment: input.sentiment,
    rippleEcho: input.rippleEcho,
    calledBack: false,
  };

  const existingIdx = state.memories.findIndex((m) => m.id === record.id);
  if (existingIdx >= 0) {
    const prev = state.memories[existingIdx];
    state.memories[existingIdx] = {
      ...record,
      calledBack: prev.calledBack,
    };
    return state.memories[existingIdx];
  }

  state.memories.push(record);
  return record;
}

export function hasMemory(state: GameState, id: string): boolean {
  return state.memories.some((m) => m.id === id);
}

export function getMemoriesForSubject(
  state: GameState,
  subject: MemorySubject,
): ChoiceMemoryRecord[] {
  return state.memories.filter((m) => m.subject === subject);
}

export function hasSubjectMemoryCategory(
  state: GameState,
  subject: MemorySubject,
  category: MemoryCategory,
): boolean {
  return state.memories.some((m) => m.subject === subject && m.category === category);
}

export function markMemoryCalledBack(state: GameState, id: string): boolean {
  const entry = state.memories.find((m) => m.id === id);
  if (!entry) return false;
  entry.calledBack = true;
  return true;
}

/**
 * Aggregates cumulative impression weight for a specific NPC or group across acts.
 */
export function getSubjectSentimentScore(state: GameState, subject: MemorySubject): number {
  let score = 0;
  for (const mem of state.memories) {
    if (mem.subject !== subject) continue;
    if (mem.sentiment === 'positive') score += 1;
    else if (mem.sentiment === 'negative') score -= 1;
    else if (mem.sentiment === 'uneasy') score -= 0.5;
  }
  return score;
}

/**
 * Selects up to `maxCount` poetic, non-mechanical "Unseen Ripples" prose lines
 * for Chapter/Act ending screens—never exposing raw memory IDs or categories.
 */
export function selectUnseenRipples(
  state: GameState,
  actNumber: number,
  chapterNumber: number,
  maxCount = 3,
): string[] {
  const candidates = state.memories
    .filter(
      (m) =>
        m.actNumber === actNumber &&
        m.chapterNumber === chapterNumber &&
        Boolean(m.rippleEcho && m.rippleEcho.trim().length > 0),
    )
    .sort((a, b) => CATEGORY_RIPPLE_PRIORITY[b.category] - CATEGORY_RIPPLE_PRIORITY[a.category]);

  const seenSubjects = new Set<MemorySubject>();
  const picked: string[] = [];

  for (const mem of candidates) {
    if (picked.length >= maxCount) break;
    // Prefer breadth across different people/ripples before repeating a subject
    if (seenSubjects.has(mem.subject)) continue;
    seenSubjects.add(mem.subject);
    picked.push(mem.rippleEcho!);
  }

  // Fill remaining slots if fewer distinct subjects than maxCount
  if (picked.length < maxCount) {
    for (const mem of candidates) {
      if (picked.length >= maxCount) break;
      if (!picked.includes(mem.rippleEcho!)) {
        picked.push(mem.rippleEcho!);
      }
    }
  }

  return picked;
}
