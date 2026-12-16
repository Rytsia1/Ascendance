import type {
  ChoiceMemoryRecord,
  GameState,
  MemoryCategory,
  MemoryMethod,
  MemorySentiment,
  MemorySubject,
  MemoryVisibility,
  RumorChannel,
} from '../types/gameState';

export interface RecordHiddenMemoryInput {
  id: string;
  subject: MemorySubject;
  category: MemoryCategory;
  visibility: MemoryVisibility;
  sentiment: MemorySentiment;
  method?: MemoryMethod;
  rumorChannels?: RumorChannel[];
  summary?: string;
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
  defiance: 7,
  cruelty: 6,
  mercy: 6,
  neglect: 6,
  deception: 5,
  honesty: 5,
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
    method: input.method,
    rumorChannels:
      input.visibility === 'secret'
        ? []
        : input.rumorChannels
          ? Array.from(new Set(input.rumorChannels))
          : undefined,
    summary: input.summary,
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

export function getMemoriesByMethod(
  state: GameState,
  method: MemoryMethod,
): ChoiceMemoryRecord[] {
  return state.memories.filter((m) => m.method === method);
}

export function getDominantMethod(state: GameState): MemoryMethod | null {
  const counts = new Map<MemoryMethod, number>();
  for (const mem of state.memories) {
    if (!mem.method) continue;
    counts.set(mem.method, (counts.get(mem.method) ?? 0) + 1);
  }
  let best: MemoryMethod | null = null;
  let bestCount = 0;
  for (const [method, count] of counts.entries()) {
    if (count > bestCount) {
      best = method;
      bestCount = count;
    }
  }
  return best;
}

function rumorResolvedFlag(npcKey: string, memoryId: string): string {
  return `rumor_resolved_${npcKey}_${memoryId}`;
}

export function hasNpcResolvedRumor(
  state: GameState,
  npcKey: string,
  memoryId: string,
): boolean {
  return Boolean(state.flags[rumorResolvedFlag(npcKey, memoryId)]);
}

export function markRumorResolvedForNpc(
  state: GameState,
  npcKey: string,
  memoryId: string,
): boolean {
  state.flags[rumorResolvedFlag(npcKey, memoryId)] = true;
  return markMemoryCalledBack(state, memoryId);
}

/**
 * Returns non-secret memories (`witnessed` or `rumored`) propagating on any of the
 * requested rumor channels, ordered most-recent first.
 *
 * STRICT SECRET SILENCE: Memories with `visibility === 'secret'` are NEVER returned.
 */
export function getIndirectRumorMemories(
  state: GameState,
  channels: readonly RumorChannel[],
  options: {
    npcKey?: string;
    excludeSubjects?: readonly MemorySubject[];
  } = {},
): ChoiceMemoryRecord[] {
  const channelSet = new Set<RumorChannel>(channels);
  const excludedSubjects = new Set<MemorySubject>(options.excludeSubjects ?? []);

  const matches: ChoiceMemoryRecord[] = [];
  for (let i = state.memories.length - 1; i >= 0; i -= 1) {
    const mem = state.memories[i];
    if (mem.visibility === 'secret') continue;
    if (excludedSubjects.has(mem.subject)) continue;
    if (!mem.rumorChannels || mem.rumorChannels.length === 0) continue;
    if (!mem.rumorChannels.some((ch) => channelSet.has(ch))) continue;
    if (options.npcKey && hasNpcResolvedRumor(state, options.npcKey, mem.id)) continue;
    matches.push(mem);
  }
  return matches;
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
