import type { CostumeDesign, GameState, KeepsakeId } from '../types/gameState';
import { addSkill, fairAdd } from '../engine/stats';
import { recordHiddenMemory } from '../engine/memory';

export const COSTUME_COLORS: readonly string[] = [
  'Black',
  'White',
  'Charcoal Gray',
  'Crimson Red',
  'Cobalt Blue',
  'Emerald Green',
  'Amber Gold',
  'Silver',
  'Deep Purple',
  'Burnt Orange',
  'Ochre Yellow',
  'Leather Brown',
  'Neon Pink',
] as const;

export const COSTUME_TOPS: readonly string[] = [
  'Fitted tactical bodysuit',
  'Reinforced leather jacket',
  'Layered street hoodie & vest',
  'Military-grade tactical harness',
  'Sleek athletic compression top',
  'Powered exo-armor chassis',
] as const;

export const COSTUME_BOTTOMS: readonly string[] = [
  'Fitted tactical pants',
  'Armored leather trousers',
  'Loose reinforced cargo trousers',
  'Military fatigues',
  'Tactical skirt & shin greaves',
] as const;

export const COSTUME_FOOTWEAR: readonly string[] = [
  'Lace-up combat boots',
  'Heavy motorcycle boots',
  'Quiet tactical runners',
  'Worn leather boots',
  'Steel-toe work boots',
  'Reinforced heeled boots',
] as const;

export interface CostumeAccessoryOption {
  id: string;
  label: string;
  effectNote: string;
  flag: 'gloves' | 'mask' | 'cape' | 'scarf' | 'unmasked';
}

export const COSTUME_ACCESSORIES: readonly CostumeAccessoryOption[] = [
  {
    id: 'short_gloves',
    label: 'Short Tactical Gloves',
    effectNote: 'Protects bare hands from hazardous contact & leaves zero prints',
    flag: 'gloves',
  },
  {
    id: 'long_gauntlets',
    label: 'Elbow-Length Gauntlets',
    effectNote: 'Armored forearm & hand protection',
    flag: 'gloves',
  },
  {
    id: 'full_mask',
    label: 'Full Face Mask',
    effectNote: 'Conceals secret identity completely',
    flag: 'mask',
  },
  {
    id: 'domino_mask',
    label: 'Domino Mask',
    effectNote: 'Classic eye mask preserving voice & expression',
    flag: 'mask',
  },
  {
    id: 'hood_and_mask',
    label: 'Hood & Lower-Face Mask',
    effectNote: 'Blends into Fairfield rain and CCTV shadow',
    flag: 'mask',
  },
  {
    id: 'visor_helm',
    label: 'Featureless Visor Helm',
    effectNote: 'Intimidating mirrored face shield',
    flag: 'mask',
  },
  {
    id: 'long_cape',
    label: 'Long Flowing Cape',
    effectNote: 'Iconic silhouette on rooftops & cameras',
    flag: 'cape',
  },
  {
    id: 'short_cape',
    label: 'Short Shoulder Cape',
    effectNote: 'Dramatic flare without tangling in melee',
    flag: 'cape',
  },
  {
    id: 'tactical_scarf',
    label: 'Heavy Tactical Scarf',
    effectNote: 'Conceals lower face & adds scarf to inventory',
    flag: 'scarf',
  },
  {
    id: 'no_mask',
    label: 'No Mask (Bare Face)',
    effectNote: 'Unmasked Identity — bold & immediately recognizable',
    flag: 'unmasked',
  },
] as const;

export interface CostumePreset {
  id: string;
  label: string;
  design: CostumeDesign;
  personalityShift?: (state: GameState) => void;
}

export const COSTUME_PRESETS: readonly CostumePreset[] = [
  {
    id: 'recognizable',
    label: 'Iconic Heroic Suit',
    design: {
      primaryColor: 'Cobalt Blue',
      secondaryColor: 'Amber Gold',
      top: 'Fitted tactical bodysuit',
      bottom: 'Fitted tactical pants',
      footwear: 'Lace-up combat boots',
      accessories: ['Domino Mask', 'Short Tactical Gloves'],
      hasGloves: true,
      hasMask: true,
      hasCape: false,
      hasScarf: false,
    },
    personalityShift: (s) => {
      s.personality.charismatic = fairAdd(s.personality.charismatic, 8);
      s.personality.arrogant = fairAdd(s.personality.arrogant, 6);
      s.personality.openness = fairAdd(s.personality.openness, 6);
    },
  },
  {
    id: 'anonymous',
    label: 'Anonymous Street Layers',
    design: {
      primaryColor: 'Charcoal Gray',
      secondaryColor: 'Black',
      top: 'Layered street hoodie & vest',
      bottom: 'Loose reinforced cargo trousers',
      footwear: 'Quiet tactical runners',
      accessories: ['Hood & Lower-Face Mask', 'Heavy Tactical Scarf'],
      hasGloves: false,
      hasMask: true,
      hasCape: false,
      hasScarf: true,
    },
    personalityShift: (s) => {
      s.personality.cautious = fairAdd(s.personality.cautious, 8);
      s.personality.arrogant = fairAdd(s.personality.arrogant, -8);
      s.personality.openness = fairAdd(s.personality.openness, -8);
    },
  },
  {
    id: 'intimidating',
    label: 'Armored Intimidator',
    design: {
      primaryColor: 'Black',
      secondaryColor: 'Crimson Red',
      top: 'Military-grade tactical harness',
      bottom: 'Armored leather trousers',
      footwear: 'Heavy motorcycle boots',
      accessories: ['Featureless Visor Helm', 'Elbow-Length Gauntlets'],
      hasGloves: true,
      hasMask: true,
      hasCape: false,
      hasScarf: false,
    },
    personalityShift: (s) => {
      s.personality.aggressive = fairAdd(s.personality.aggressive, 10);
      s.personality.kind = fairAdd(s.personality.kind, -8);
      s.personality.openness = fairAdd(s.personality.openness, -6);
    },
  },
  {
    id: 'unmasked',
    label: 'No Mask — Bare Face',
    design: {
      primaryColor: 'Leather Brown',
      secondaryColor: 'Black',
      top: 'Reinforced leather jacket',
      bottom: 'Loose reinforced cargo trousers',
      footwear: 'Worn leather boots',
      accessories: ['No Mask (Bare Face)', 'Short Tactical Gloves'],
      hasGloves: true,
      hasMask: false,
      hasCape: false,
      hasScarf: false,
    },
    personalityShift: (s) => {
      s.personality.arrogant = fairAdd(s.personality.arrogant, 10);
      s.personality.cautious = fairAdd(s.personality.cautious, -10);
      s.personality.openness = fairAdd(s.personality.openness, 10);
    },
  },
] as const;

export function deriveCostumeFlags(
  accessories: string[],
  hasArmorSuit: boolean,
): Pick<CostumeDesign, 'hasGloves' | 'hasMask' | 'hasCape' | 'hasScarf'> & {
  unmasked: boolean;
} {
  const matched = COSTUME_ACCESSORIES.filter((a) => accessories.includes(a.label));
  const hasGloves = hasArmorSuit || matched.some((a) => a.flag === 'gloves');
  const unmasked = matched.some((a) => a.flag === 'unmasked');
  const hasMask = !unmasked && matched.some((a) => a.flag === 'mask');
  const hasCape = matched.some((a) => a.flag === 'cape');
  const hasScarf = matched.some((a) => a.flag === 'scarf');
  return { hasGloves, hasMask, hasCape, hasScarf, unmasked };
}

export function formatCostumeSummary(
  design: CostumeDesign,
  customNote?: string,
  animalForm?: string | null,
): string {
  const note = customNote?.trim();
  if (design.isCustom && note) {
    return note;
  }
  const colorStr =
    design.primaryColor === design.secondaryColor
      ? design.primaryColor.toLowerCase()
      : `${design.primaryColor.toLowerCase()} and ${design.secondaryColor.toLowerCase()}`;
  const accList = design.accessories.filter((a) => a !== 'No Mask (Bare Face)');
  const accPart = accList.length > 0 ? `, paired with ${accList.join(' and ').toLowerCase()}` : '';
  const maskPart = design.accessories.includes('No Mask (Bare Face)') ? ' (unmasked)' : '';
  const formPart = animalForm ? ` over your ${animalForm} form` : '';
  const base = `${colorStr} ${design.top.toLowerCase()}, ${design.bottom.toLowerCase()}, and ${design.footwear.toLowerCase()}${accPart}${maskPart}${formPart}`;
  const capitalized = base.charAt(0).toUpperCase() + base.slice(1);
  return note ? `${capitalized} — ${note}` : capitalized;
}

export function applyCostumeDesign(
  state: GameState,
  design: CostumeDesign,
  customNote?: string,
  presetId?: string,
): void {
  const flags = deriveCostumeFlags(design.accessories, state.powers.hasArmorSuit);
  const finalized: CostumeDesign = {
    ...design,
    hasGloves: flags.hasGloves,
    hasMask: flags.hasMask,
    hasCape: flags.hasCape,
    hasScarf: flags.hasScarf,
  };
  state.civilian.costume = finalized;
  state.civilian.unmaskedIdentity = flags.unmasked;
  state.civilian.costumeSummary = formatCostumeSummary(
    finalized,
    customNote,
    state.powers.animalForm,
  );
  state.flags['completed_costume_builder'] = true;

  if (finalized.hasScarf && !state.inventory.includes('Heavy Tactical Scarf')) {
    state.inventory.push('Heavy Tactical Scarf');
  }
  if (finalized.hasGloves && !state.inventory.includes('Tactical Gloves')) {
    state.inventory.push('Tactical Gloves');
  }

  if (presetId) {
    const preset = COSTUME_PRESETS.find((p) => p.id === presetId);
    preset?.personalityShift?.(state);
  }
  if (flags.unmasked) {
    recordHiddenMemory(state, {
      id: 'prologue_costume_no_mask',
      subject: 'fairfield_streets',
      category: 'vow',
      visibility: 'witnessed',
      sentiment: 'uneasy',
      sceneId: 'prologue_costume',
    });
  }
}

export interface KeepsakeOption {
  id: KeepsakeId;
  label: string;
  itemLabel: string;
  storyNote: string;
  apply: (state: GameState) => void;
}

export const KEEPSAKE_OPTIONS: readonly KeepsakeOption[] = [
  {
    id: 'snowboard',
    label: 'A scuffed all-mountain snowboard leaning behind your closet door—remnant of winter weekends up north.',
    itemLabel: 'All-Mountain Snowboard',
    storyNote: 'Kept your winter snowboard in the closet (unlocks future Lakefront/Hillside day-off outings).',
    apply: (s) => {
      s.inventory.push('All-Mountain Snowboard');
      s.personality.openness = fairAdd(s.personality.openness, 4);
    },
  },
  {
    id: 'heirloom_blade',
    label: 'A steel-hilted heirloom utility knife wrapped in oiled cloth, passed down from an older relative.',
    itemLabel: 'Heirloom Utility Blade',
    storyNote: 'Kept the heirloom blade close (+3 Fighting).',
    apply: (s) => {
      s.inventory.push('Heirloom Utility Blade');
      addSkill(s, 'fighting', 3, false);
    },
  },
  {
    id: 'grandparent_watch',
    label: 'Your grandparent’s mechanical wristwatch—the crystal is scratched, yet it never loses a second.',
    itemLabel: 'Mechanical Heirloom Watch',
    storyNote: 'Kept your grandparent’s watch (Calculating +5).',
    apply: (s) => {
      s.inventory.push('Mechanical Heirloom Watch');
      s.personality.cautious = fairAdd(s.personality.cautious, 5);
    },
  },
  {
    id: 'story_notebook',
    label: 'A dog-eared spiral notebook packed with clippings, sketches, and half-finished stories about Fairfield.',
    itemLabel: 'Fairfield Clippings Notebook',
    storyNote: 'Kept your old notebook (+4 Journalism).',
    apply: (s) => {
      s.inventory.push('Fairfield Clippings Notebook');
      addSkill(s, 'journalism', 4, false);
    },
  },
  {
    id: 'family_album',
    label: 'A thick family photo album held together with a rubber band—every birthday, lake picnic, and winter coat.',
    itemLabel: 'Family Photo Album',
    storyNote: 'Kept the family photo album on the top shelf (Kind +6).',
    apply: (s) => {
      s.inventory.push('Family Photo Album');
      s.personality.kind = fairAdd(s.personality.kind, 6);
    },
  },
  {
    id: 'holy_book',
    label: 'A well-worn book of scripture and quiet meditations, its margins penciled with years of reflection.',
    itemLabel: 'Well-Worn Holy Book',
    storyNote: 'Kept your sacred text beside your bed (Psyche +2, unlocks spiritual focus options).',
    apply: (s) => {
      s.inventory.push('Well-Worn Holy Book');
      s.attributes.psyche = Math.min(100, s.attributes.psyche + 2);
      s.flags['owns_holy_book'] = true;
    },
  },
  {
    id: 'pocket_constitution',
    label: 'A creased pocket copy of the Constitution and city charter—annotated from your civics and law notes.',
    itemLabel: 'Annotated Pocket Charter',
    storyNote: 'Kept your annotated pocket charter (+4 Law).',
    apply: (s) => {
      s.inventory.push('Annotated Pocket Charter');
      addSkill(s, 'law', 4, false);
    },
  },
  {
    id: 'recurve_bow',
    label: 'An unstrung target recurve bow from high-school archery club, stowed neatly in its canvas case.',
    itemLabel: 'Canvas-Cased Target Bow',
    storyNote: 'Kept your target recurve bow (+4 Marksmanship).',
    apply: (s) => {
      s.inventory.push('Canvas-Cased Target Bow');
      addSkill(s, 'marksmanship', 4, false);
    },
  },
] as const;
