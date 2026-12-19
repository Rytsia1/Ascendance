import type { GameState, Pronouns } from './gameState';

export interface ChoiceHint {
  kind:
    | 'power'
    | 'stat'
    | 'skill'
    | 'path'
    | 'cost'
    | 'relationship'
    | 'origin'
    | 'background'
    | 'personality';
  label: string;
}

export interface ChoiceOption {
  id: string;
  label: string | ((state: GameState) => string);
  hint?: ChoiceHint | ((state: GameState) => ChoiceHint | undefined);
  visible?: (state: GameState) => boolean;
  selectable?: (state: GameState) => boolean;
  disabledReason?: string | ((state: GameState) => string);
  nextSceneId?: string | ((state: GameState) => string);
  effect?: (state: GameState) => void;
}

export interface TextInputConfig {
  id: string;
  prompt: string;
  placeholder: string;
  defaultValue?: string | ((state: GameState) => string);
  submitLabel: string;
  maxLength?: number;
  allowEmpty?: boolean;
  onSubmit: (state: GameState, value: string) => string; // returns nextSceneId
}

export interface EnemyTelepathyIntel {
  flag: string;
  revealLog: string;
}

export interface EnemyDefinition {
  id: string;
  name: string;
  title: string;
  pronouns: Pronouns;
  maxHp: number;
  armor: number;
  armorDescription: string;
  strength: number;
  agility: number;
  fighting: number;
  psyche: number;
  rangedDamage: number;
  damageType: 'physical' | 'electricity' | 'plasma' | 'acid' | 'fire';
  immunities: string[];
  isDarkEncounter?: boolean;
  isSealedOrMechanical?: boolean;
  telepathyIntel?: EnemyTelepathyIntel;
  openingLine: string;
  attackDescriptions: string[];
  rangedDescriptions: string[];
}

export interface CombatSceneConfig {
  enemyId: string;
  initialHpFraction?: number | ((state: GameState) => number | undefined);
  canSurrenderOrParley?: boolean;
  victorySceneId: string;
  defeatSceneId: string;
  parleySceneId?: string;
  onStart?: (state: GameState) => void;
}

export type SceneMode =
  | 'story'
  | 'input'
  | 'cheat_checklist'
  | 'character_creator'
  | 'costume_builder'
  | 'power_forge'
  | 'combat'
  | 'checkpoint'
  | 'ending';

export interface CharacterCreatorConfig {
  kind: 'ethnicity' | 'appearance';
  nextSceneId: string;
}

export interface SceneNode {
  id: string;
  mode?: SceneMode;
  actNumber?: number;
  chapterNumber?: number;
  chapterTitle?: string;
  isCheckpoint?: boolean;
  lockUndo?: boolean | ((state: GameState) => boolean);
  lockSaveLoad?: boolean | ((state: GameState) => boolean);
  heading?: string | ((state: GameState) => string);
  paragraphs: (state: GameState) => string[];
  choices?: ChoiceOption[];
  input?: TextInputConfig;
  cheatChecklistNextSceneId?: string;
  characterCreator?: CharacterCreatorConfig;
  powerForgeNextSceneId?: string;
  costumeBuilderNextSceneId?: string;
  combat?: CombatSceneConfig;
  onEnter?: (state: GameState) => void;
}
