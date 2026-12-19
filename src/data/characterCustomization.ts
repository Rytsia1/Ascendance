import type { CharacterAppearance, Pronouns } from '../types/gameState';

export const ETHNICITY_OPTIONS: readonly string[] = [
  'Black / African-American',
  'East Asian',
  'Hispanic / Latino',
  'Indigenous / Native American',
  'Middle Eastern / North African',
  'Pacific Islander',
  'South Asian',
  'Southeast Asian',
  'White / European',
] as const;

export const HEIGHT_OPTIONS: readonly string[] = [
  'Short',
  'Average height',
  'Tall',
  'Towering',
] as const;

export const BODY_BUILD_OPTIONS: readonly string[] = [
  'Slender',
  'Lean & wiry',
  'Athletic',
  'Broad-shouldered',
  'Muscular',
  'Stocky',
  'Soft & sturdy',
] as const;

export const FACE_OPTIONS: readonly string[] = [
  'Sharp & angular',
  'Soft & approachable',
  'Weathered & tired',
  'Warm & expressive',
  'Stoic & guarded',
  'Freckled & youthful',
] as const;

export const HAIR_STYLE_OPTIONS: readonly string[] = [
  'Close-cropped',
  'Short & messy',
  'Wavy & medium-length',
  'Curly / coiled',
  'Braided / locs',
  'Long & tied back',
  'Shaved / bald',
] as const;

export const HAIR_COLOR_OPTIONS: readonly string[] = [
  'Black',
  'Dark brown',
  'Light brown',
  'Blonde',
  'Auburn / red',
  'Silver-gray',
  'Dyed dark streak',
] as const;

export const EYE_COLOR_OPTIONS: readonly string[] = [
  'Dark brown',
  'Hazel',
  'Amber',
  'Green',
  'Blue',
  'Steel gray',
] as const;

export const DISTINGUISHING_MARK_OPTIONS: readonly string[] = [
  'None',
  'Faint eyebrow scar',
  'Crooked nose from an old fight',
  'Smudged ink tattoo on forearm',
  'Wire-rimmed glasses',
  'Dimples',
  'Scars across the knuckles',
] as const;

export const EVERYDAY_CLOTHES_OPTIONS: readonly string[] = [
  'Faded flannel, jeans & scuffed work boots',
  'Dark hoodie, utility jacket & sneakers',
  'Thrifted wool coat over a knit sweater',
  'Pressed button-down, slacks & worn loafers',
  'Leather jacket, graphic tee & heavy boots',
  'Practical clinic pullover, cargo pants & trainers',
] as const;

export const FACIAL_HAIR_OPTIONS: readonly string[] = [
  'Clean-shaven / none',
  'Light stubble',
  'Neat goatee',
  'Moustache',
  'Trimmed beard',
  'Full beard',
] as const;

export const HEADWEAR_OPTIONS: readonly string[] = [
  'None',
  'Knit beanie',
  'Worn baseball cap',
  'Sunglasses',
  'Classic flat cap',
  'Wide-brim hat',
] as const;

export function formatEthnicity(list: string[], custom?: string): string {
  const cleanedCustom = custom?.trim();
  if (cleanedCustom) {
    return cleanedCustom;
  }
  const unique = Array.from(new Set(list.filter(Boolean)));
  if (unique.length === 0) return 'Unspecified';
  if (unique.length === 1) return unique[0];
  if (unique.length === 2) return `Mixed (${unique[0]} & ${unique[1]})`;
  return `Mixed (${unique.slice(0, -1).join(', ')} & ${unique[unique.length - 1]})`;
}

export function formatPronounsLabel(pronouns: Pronouns): string {
  if (pronouns === 'he') return 'he/him';
  if (pronouns === 'she') return 'she/her';
  return 'they/them';
}

export function formatAppearanceSummary(a: CharacterAppearance): string {
  const hairPart =
    a.hairStyle.toLowerCase().includes('bald') || a.hairStyle.toLowerCase().includes('shaved')
      ? a.hairStyle.toLowerCase()
      : `${a.hairStyle.toLowerCase()} ${a.hairColor.toLowerCase()} hair`;
  const markPart =
    a.distinguishingMark && a.distinguishingMark !== 'None'
      ? `, with ${a.distinguishingMark.toLowerCase()}`
      : '';
  const facialPart =
    a.facialHair && a.facialHair !== 'Clean-shaven / none'
      ? `, ${a.facialHair.toLowerCase()}`
      : '';
  const headPart =
    a.headwear && a.headwear !== 'None'
      ? `, often wearing a ${a.headwear.toLowerCase()}`
      : '';
  return `${a.height}, ${a.bodyBuild.toLowerCase()} build, ${a.face.toLowerCase()} face, ${hairPart}, and ${a.eyeColor.toLowerCase()} eyes${facialPart}${markPart}${headPart}.`;
}

export function pickRandomAppearance(): CharacterAppearance {
  const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
  return {
    height: pick(HEIGHT_OPTIONS),
    bodyBuild: pick(BODY_BUILD_OPTIONS),
    face: pick(FACE_OPTIONS),
    hairStyle: pick(HAIR_STYLE_OPTIONS),
    hairColor: pick(HAIR_COLOR_OPTIONS),
    eyeColor: pick(EYE_COLOR_OPTIONS),
    distinguishingMark: pick(DISTINGUISHING_MARK_OPTIONS),
    everydayClothes: pick(EVERYDAY_CLOTHES_OPTIONS),
    facialHair: pick(FACIAL_HAIR_OPTIONS),
    headwear: pick(HEADWEAR_OPTIONS),
  };
}
