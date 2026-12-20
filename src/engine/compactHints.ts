import type { GameState } from '../types/gameState';
import type { ChoiceOption } from '../types/scene';
import { resolveChoiceHint } from './storyEngine';

interface TagMatcher {
  tag: string;
  pattern: RegExp;
}

const STAT_MATCHERS: readonly TagMatcher[] = [
  { tag: 'STR', pattern: /\b(STR|Strength)\b/i },
  { tag: 'AGI', pattern: /\b(AGI|Agility)\b/i },
  { tag: 'END', pattern: /\b(END|Endurance)\b/i },
  { tag: 'INT', pattern: /\b(INT|Intelligence)\b/i },
  { tag: 'PSY', pattern: /\b(PSY|Psyche)\b/i },
];

const SKILL_MATCHERS: readonly TagMatcher[] = [
  { tag: 'Fighting', pattern: /\bFighting\b/i },
  { tag: 'Marksmanship', pattern: /\b(Marksmanship|Mksm)\b/i },
  { tag: 'Engineering', pattern: /\bEngineering\b/i },
  { tag: 'First Aid', pattern: /\bFirst Aid\b/i },
  { tag: 'Journalism', pattern: /\bJournalism\b/i },
  { tag: 'Law', pattern: /\bLaw\b/i },
];

const POWER_MATCHERS: readonly TagMatcher[] = [
  { tag: 'Telepathy', pattern: /\bTelepath(?:y|ic)\b/i },
  { tag: 'Mind Control', pattern: /\bMind Control\b/i },
  { tag: 'Emotion Manipulation', pattern: /\bEmotion(?:al)? Manipulation|Empathic\b/i },
  { tag: 'Telekinesis', pattern: /\bTelekinesis|Telekinetic\b/i },
  { tag: 'Dream Manipulation', pattern: /\bDream(?:\s+Manipulation|\s+Walk(?:ing)?)\b/i },
  { tag: 'Photographic Memory', pattern: /\bPhotographic(?:\s+Memory|\s+Recall)?|Verbatim\b/i },
  { tag: 'Super Speed', pattern: /\bSuper[- ]?Speed|Speedster|Blur\b/i },
  { tag: 'Flight', pattern: /\bFlight|Fly(?:ing)?\b/i },
  { tag: 'Teleportation', pattern: /\bTeleport(?:ation)?\b/i },
  { tag: 'Invisibility', pattern: /\bInvisib(?:ility|le)|Shadow Cloak\b/i },
  { tag: 'Wall-Climb', pattern: /\bWall[- ]?Climb(?:ing)?\b/i },
  { tag: 'Web-Sling', pattern: /\bWeb[- ]?Sling(?:ing)?\b/i },
  { tag: 'Sixth Sense', pattern: /\bSixth Sense\b/i },
  { tag: 'Precognition', pattern: /\bPrecognition\b/i },
  { tag: 'Night Vision', pattern: /\bNight Vision|See in the Dark\b/i },
  { tag: 'Materials Mastery', pattern: /\bMaterials Mastery\b/i },
  { tag: 'Innate Biology', pattern: /\bInnate Biology\b/i },
  { tag: 'Innate Engineering', pattern: /\bInnate Engineering\b/i },
  { tag: 'Enhanced Learning', pattern: /\bEnhanced Learning\b/i },
  { tag: 'Superhuman Eyesight', pattern: /\b(?:Superhuman\s+)?Eyesight\b/i },
  { tag: 'Time Rewind', pattern: /\bTime Rewind\b/i },
  { tag: 'Claws', pattern: /\bClaws\b/i },
];

/**
 * Extracts a minimalist, spoiler-free parenthetical hint such as "(STR)", "(Engineering)",
 * or "(Telepathy)" from a choice's stat/skill/power hint metadata.
 *
 * Explicitly excludes Personality (Kind/Cautious/Bold/Aggressive), Alignment/Path (Hero/Villain),
 * Relationships, Costs, and numeric deltas so story choices stay clean and organic.
 */
export function extractCompactChoiceTag(
  choice: ChoiceOption,
  state: GameState,
  resolvedLabel = '',
): string | null {
  const hint = resolveChoiceHint(choice, state);
  if (!hint) return null;
  if (hint.kind !== 'stat' && hint.kind !== 'skill' && hint.kind !== 'power') {
    return null;
  }

  const tokens: string[] = [];
  const addUnique = (tag: string) => {
    if (!tokens.includes(tag) && tokens.length < 3) {
      tokens.push(tag);
    }
  };

  if (hint.kind === 'power') {
    // Check both hint.label and the choice text to name the exact power cleanly
    const powerSource = `${hint.label} ${resolvedLabel}`;
    for (const m of POWER_MATCHERS) {
      if (m.pattern.test(powerSource)) {
        addUnique(m.tag);
      }
    }
    for (const m of STAT_MATCHERS) {
      if (m.pattern.test(hint.label)) {
        addUnique(m.tag);
      }
    }
    for (const m of SKILL_MATCHERS) {
      if (m.pattern.test(hint.label)) {
        addUnique(m.tag);
      }
    }
    if (tokens.length === 0) {
      addUnique('Power');
    }
  } else {
    // kind === 'stat' or 'skill': extract ONLY core Attributes & Skills (ignore Personality/Alignment!)
    for (const m of STAT_MATCHERS) {
      if (m.pattern.test(hint.label)) {
        addUnique(m.tag);
      }
    }
    for (const m of SKILL_MATCHERS) {
      if (m.pattern.test(hint.label)) {
        addUnique(m.tag);
      }
    }
    // If a skill choice uses generic wording like "Skill Counterplay", check label for skill names
    if (tokens.length === 0 && hint.kind === 'skill') {
      for (const m of SKILL_MATCHERS) {
        if (m.pattern.test(resolvedLabel)) {
          addUnique(m.tag);
        }
      }
    }
  }

  if (tokens.length === 0) {
    return null;
  }

  const formatted = `(${tokens.join(', ')})`;
  // Avoid duplicating an identical parenthetical already written inside the choice label
  if (resolvedLabel.toLowerCase().includes(formatted.toLowerCase())) {
    return null;
  }
  return formatted;
}
