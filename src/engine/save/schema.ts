import { z } from 'zod';
import type { GameState } from '../../types/gameState';

const finiteNumber = z.number().finite();

export const DifficultySchema = z.enum([
  'ridiculously_easy',
  'very_easy',
  'easy',
  'normal',
  'hard',
  'very_hard',
  'impossible',
]);

export const CoreAlignmentSchema = z.enum(['hero', 'vigilante', 'villain']);
export const AlignmentPathSchema = z.enum(['undecided', 'hero', 'vigilante', 'villain']);
export const PerceivedAlignmentSchema = z.enum(['unknown', 'hero', 'vigilante', 'villain']);
export const StartingMotivationSchema = z.enum([
  'protect_fairfield',
  'own_justice',
  'seize_control',
  'undecided_path',
]);

export const AlignmentScoresSchema = z.object({
  hero: finiteNumber,
  vigilante: finiteNumber,
  villain: finiteNumber,
});

export const AlignmentSceneBucketsSchema = z.object({
  hero: z.array(z.string()),
  vigilante: z.array(z.string()),
  villain: z.array(z.string()),
});

export const AlignmentHistoryEntrySchema = z.object({
  actNumber: z.number().int().min(1),
  chapterNumber: z.number().int().min(0),
  chapterTitle: z.string(),
  from: AlignmentPathSchema,
  to: CoreAlignmentSchema,
  reason: z.string(),
});

export const ChapterCheckpointReportSchema = z.object({
  actNumber: z.number().int().min(1),
  chapterNumber: z.number().int().min(0),
  chapterTitle: z.string(),
  previousTrue: AlignmentPathSchema,
  newTrue: AlignmentPathSchema,
  shifted: z.boolean(),
  leadingDriftPath: CoreAlignmentSchema.nullable(),
  leadingDriftLead: finiteNumber,
  leadingDriftScenes: z.number().int().min(0),
  publicPerception: PerceivedAlignmentSchema,
  uhaPerception: PerceivedAlignmentSchema,
  tensionTitle: z.string(),
  tensionSummary: z.string(),
});

export const AlignmentStateSchema = z.object({
  startingMotivation: StartingMotivationSchema.nullable(),
  startingPath: CoreAlignmentSchema.nullable(),
  trueAlignment: AlignmentPathSchema,
  trueScores: AlignmentScoresSchema,
  driftScenes: AlignmentSceneBucketsSchema,
  publicPerception: PerceivedAlignmentSchema,
  publicScores: AlignmentScoresSchema,
  publicWitnessedScenes: AlignmentSceneBucketsSchema,
  uhaPerception: PerceivedAlignmentSchema,
  uhaScores: AlignmentScoresSchema,
  uhaWitnessedScenes: AlignmentSceneBucketsSchema,
  history: z.array(AlignmentHistoryEntrySchema),
  lastCheckpointReport: ChapterCheckpointReportSchema.nullable(),
});

export const ChildhoodBackgroundSchema = z.enum([
  'undecided',
  'south_docks',
  'east_rail',
  'oakridge',
]);

export const FamilyLocationSchema = z.enum(['with_player', 'fairfield', 'out_of_city']);

export const FamilyLossCategorySchema = z.enum([
  'accident',
  'illness',
  'police',
  'criminal',
  'collateral_frozenstar_meltdown',
]);

export const FamilyMemberSchema = z.object({
  alive: z.boolean(),
  relationship: finiteNumber,
  lossCause: z.string().optional(),
  lossCategory: FamilyLossCategorySchema.optional(),
  location: FamilyLocationSchema.optional(),
  cityName: z.string().optional(),
});

export const FamilySchema = z.object({
  joshua: FamilyMemberSchema,
  amanda: FamilyMemberSchema,
  brian: FamilyMemberSchema,
  rosemary: FamilyMemberSchema,
});

export const HomeTypeSchema = z.enum([
  'basement_studio',
  'shared_flat',
  'walkup_412',
  'rowhouse_hollis',
  'cutler_loft',
  'meridian_highrise',
  'meridian_penthouse',
]);

export const AttributeKeySchema = z.enum([
  'strength',
  'agility',
  'endurance',
  'intelligence',
  'psyche',
]);

export const HighSchoolCrushSchema = z.enum([
  'alice',
  'claire',
  'maya',
  'damian',
  'thomas',
  'julian',
  'none',
]);

export const HighSchoolAchievementSchema = z.enum([
  'varsity_athletics',
  'academic_robotics',
  'school_paper',
  'theater_social',
  'street_shifts',
  'clinic_volunteer',
]);

export const PostHsPathSchema = z.enum([
  'college',
  'trades_work',
  'military',
  'street_hustle',
  'family_caretaker',
]);

export const LifeBackgroundSchema = z.object({
  age: z.number().int().min(16).max(99).default(24),
  childhoodPrimary: AttributeKeySchema.optional(),
  childhoodSecondary: AttributeKeySchema.optional(),
  childhoodWeakness: AttributeKeySchema.optional(),
  highSchoolCrush: HighSchoolCrushSchema.optional(),
  highSchoolAchievement: HighSchoolAchievementSchema.optional(),
  postHsPath: PostHsPathSchema.optional(),
});

export const PronounsSchema = z.enum(['he', 'she', 'they']);
export const OccupationSchema = z.enum([
  'ldi_systems',
  'ldi_legal',
  'ldi_comms',
  'ldi_safety',
  'ldi_security',
  'ldi_risk',
  'transit_tech',
  'paralegal',
  'stringer',
  'care_aide',
  'door_security',
  'range_officer',
  'reporter',
  'engineer',
  'attorney',
  'paramedic',
  'clerk',
]);

export const AttributesSchema = z.object({
  strength: finiteNumber,
  agility: finiteNumber,
  endurance: finiteNumber,
  intelligence: finiteNumber,
  psyche: finiteNumber,
});

export const SkillsSchema = z.object({
  fighting: finiteNumber,
  marksmanship: finiteNumber,
  firstAid: finiteNumber,
  journalism: finiteNumber,
  law: finiteNumber,
  engineering: finiteNumber,
});

export const PersonalitySchema = z.object({
  arrogant: finiteNumber,
  aggressive: finiteNumber,
  charismatic: finiteNumber,
  kind: finiteNumber,
  cautious: finiteNumber,
  moralAxis: finiteNumber,
  openness: finiteNumber.default(50),
});

export const HubTimeOfDaySchema = z.enum(['day', 'night']);

export const CoreNpcIdSchema = z.enum([
  'crush',
  'reuben',
  'halloway',
  'sloane',
  'evelyn',
  'britney',
  'beltrand',
]);

export const ActiveDateSessionSchema = z.object({
  npcId: CoreNpcIdSchema,
  romantic: z.boolean(),
  venueScore: finiteNumber,
  cuisineLabel: z.string().optional(),
  drinksTaken: z.number().int().min(0).default(0),
});

export const RomanceStateSchema = z.object({
  inRelationship: z.boolean().default(false),
  partnerId: CoreNpcIdSchema.nullable().default(null),
  partnerName: z.string().nullable().default(null),
  datesCompleted: z.record(z.string(), z.number().int().min(0)).default({}),
  revealedIdentityTo: z.array(z.string()).default([]),
  activeDate: ActiveDateSessionSchema.nullable().optional(),
});

export const CasinoStateSchema = z.object({
  inSession: z.boolean().default(false),
  cheatSuspicion: finiteNumber.default(0),
  banned: z.boolean().default(false),
  netWinnings: finiteNumber.default(0),
  handsPlayed: z.number().int().min(0).default(0),
});

export const RelationshipsSchema = z.object({
  detectiveHalloway: finiteNumber,
  armoryDealer: finiteNumber,
  docksBroker: finiteNumber,
  uhaContact: finiteNumber,
});

export const FactionsSchema = z.object({
  publicTrust: finiteNumber,
  uhaStanding: finiteNumber,
  underworldInfamy: finiteNumber,
});

export const SpecialtyArrowTypeSchema = z.enum([
  'stun',
  'perforating',
  'incendiary',
  'cryo',
  'exploding',
]);

export const ArmorVestTierSchema = z.enum(['none', 'kevlar', 'heavy_kevlar', 'interceptor']);

export const WorkshopRdSchema = z.object({
  armorLevel: z.number().int().min(0).default(0),
  rayLevel: z.number().int().min(0).default(0),
  targetingLevel: z.number().int().min(0).default(0),
  armorPenalty: z.number().min(0).default(0),
  rayPenalty: z.number().min(0).default(0),
  targetingPenalty: z.number().min(0).default(0),
});

export const WeaponEquipSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  damageBonus: finiteNumber,
  kind: z.enum(['melee', 'ranged']),
  rangedClass: z.enum(['firearm', 'bow']).optional(),
  ammoLabel: z.string().optional(),
});

export const InventorModeSchema = z.enum(['powered_suit', 'costume_gadgets']);

export const KeepsakeIdSchema = z.enum([
  'none',
  'snowboard',
  'heirloom_blade',
  'old_revolver',
  'recurve_bow',
  'story_notebook',
  'family_album',
  'grandparent_watch',
  'holy_book',
  'pocket_constitution',
]);

export const CostumeDesignSchema = z.object({
  primaryColor: z.string(),
  secondaryColor: z.string(),
  top: z.string(),
  bottom: z.string(),
  footwear: z.string(),
  accessories: z.array(z.string()).default([]),
  hasGloves: z.boolean().default(false),
  hasMask: z.boolean().default(false),
  hasCape: z.boolean().default(false),
  hasScarf: z.boolean().default(false),
  isCustom: z.boolean().optional(),
});

export const PowerLoadoutSchema = z.object({
  purchasedIds: z.array(z.string()),
  inventorMode: InventorModeSchema.optional(),
  animalForm: z.string().nullable().optional(),
  targetingComputerTier: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]).optional(),
  targetingComputerName: z.string().nullable().optional(),
  sixthSenseKind: z.enum(['water', 'physical', 'mental', 'psychologist']).nullable().optional(),
  channelRangedSilenced: z.boolean().optional(),
  craftedPowerLabels: z.array(z.string()).default([]),
  propulsionVerb: z.string(),
  hasFlight: z.boolean(),
  hasWebSling: z.boolean(),
  hasWallClimb: z.boolean(),
  hasTeleport: z.boolean(),
  hasSwim: z.boolean(),
  speedMultiplier: finiteNumber,
  armorStrength: finiteNumber,
  armorDescription: z.string(),
  hasArmorSuit: z.boolean(),
  regenTier: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3), z.literal(4)]),
  immunities: z.array(z.string()),
  elementalWeaponName: z.string().nullable(),
  hasClaws: z.boolean(),
  channelMelee: z.boolean(),
  channelRanged: z.boolean(),
  rayName: z.string().nullable(),
  rayType: z.string().nullable(),
  rayDamage: finiteNumber,
  superRayName: z.string().nullable(),
  superRayDamage: finiteNumber,
  superRayRequiresCharge: z.boolean(),
  superRayRecoil: z.boolean(),
  stunName: z.string().nullable(),
  slowName: z.string().nullable(),
  vampiricTouchName: z.string().nullable(),
  vampiricTouchDamage: finiteNumber,
  vampiricRayName: z.string().nullable(),
  vampiricRayDamage: finiteNumber,
  berserkName: z.string().nullable(),
  sixthSenseName: z.string().nullable(),
  hasWeakPoint: z.boolean(),
  invisibilityName: z.string().nullable(),
  hasTimeRewind: z.boolean(),
  hasDreamManipulation: z.boolean(),
  hasTelepathy: z.boolean(),
  hasMindControl: z.boolean(),
  hasEmotionManipulation: z.boolean(),
  hasTelekinesis: z.boolean(),
  hasPrecognition: z.boolean(),
  hasEnhancedLearning: z.boolean(),
  hasNightVision: z.boolean(),
  hasMaterialsMastery: z.boolean().default(false),
  hasInnateBiology: z.boolean().default(false),
  hasInnateEngineering: z.boolean().default(false),
  hasPhotoMemory: z.boolean().default(false),
});

export const SyndicateSchema = z.object({
  active: z.boolean(),
  mode: z.enum(['none', 'syndicate', 'watch_network']),
  operationType: z.string(),
  weeklyIncome: finiteNumber,
  memberType: z.string(),
  memberCount: finiteNumber,
  gearLevel: z.string(),
  readinessBonus: finiteNumber,
});

export const CharacterAppearanceSchema = z.object({
  height: z.string().default('Average height'),
  bodyBuild: z.string().default('Lean & wiry'),
  face: z.string().default('Weathered & tired'),
  hairStyle: z.string().default('Short & messy'),
  hairColor: z.string().default('Dark brown'),
  eyeColor: z.string().default('Dark brown'),
  distinguishingMark: z.string().default('None'),
  everydayClothes: z.string().default('Faded flannel, jeans & scuffed work boots'),
  facialHair: z.string().optional(),
  headwear: z.string().optional(),
});

const DEFAULT_APPEARANCE = {
  height: 'Average height',
  bodyBuild: 'Lean & wiry',
  face: 'Weathered & tired',
  hairStyle: 'Short & messy',
  hairColor: 'Dark brown',
  eyeColor: 'Dark brown',
  distinguishingMark: 'None',
  everydayClothes: 'Faded flannel, jeans & scuffed work boots',
};

export const CivilianSchema = z.object({
  firstName: z.string().min(1),
  surname: z.string().min(1),
  alias: z.string().min(1),
  gender: z.string().default('Unspecified'),
  pronouns: PronounsSchema,
  ethnicity: z.array(z.string()).default([]),
  ethnicityCustom: z.string().optional(),
  appearance: CharacterAppearanceSchema.default(DEFAULT_APPEARANCE),
  occupation: OccupationSchema,
  occupationLabel: z.string(),
  homeType: HomeTypeSchema.optional(),
  apartment: z.string(),
  monthlySalary: finiteNumber,
  monthlyRent: finiteNumber,
  rentPaid: z.boolean(),
  rentArrears: finiteNumber.default(0),
  baitoJob: z.string().nullable().optional(),
  clinicVisits: z.number().int().min(0).default(0),
  workProjectName: z.string(),
  workProgress: finiteNumber,
  costume: CostumeDesignSchema.optional(),
  costumeSummary: z.string(),
  civilianLook: z.string(),
  keepsake: KeepsakeIdSchema.optional(),
  keepsakeLabel: z.string().optional(),
  unmaskedIdentity: z.boolean().optional(),
  workStatus: z.enum(['active', 'on_leave']).optional(),
});

export const ActiveCombatSnapshotSchema = z.object({
  playerHp: finiteNumber,
  playerInventory: z.array(z.string()).optional(),
  enemyHp: finiteNumber,
  enemyStrength: finiteNumber.optional(),
  enemyAgility: finiteNumber.optional(),
  enemyFighting: finiteNumber.optional(),
  enemyPsyche: finiteNumber.optional(),
  round: z.number().int().min(1),
  enemyWeakPointFound: z.boolean().default(false),
  enemyStunnedRounds: z.number().int().min(0),
  stunCooldownRounds: z.number().int().min(0).default(0),
  enemySlowedRounds: z.number().int().min(0),
  enemyEmotionDisruptedRounds: z.number().int().min(0).default(0),
  enemyEnragedRounds: z.number().int().min(0).optional(),
  enemyDrowsyRounds: z.number().int().min(0).default(0),
  enemyGearJammedRounds: z.number().int().min(0).default(0),
  enemyExposed: z.boolean().default(false),
  telepathyReadActive: z.boolean().default(false),
  mindControlUsed: z.boolean().default(false),
  wakingHazeUsed: z.boolean().default(false),
  materialsSabotageUsed: z.boolean().default(false),
  revealedIntelFlag: z.string().optional(),
  berserkActive: z.boolean(),
  invisibleActive: z.boolean().default(false),
  invisibilityCooldownRounds: z.number().int().min(0).default(0),
  superRayCharged: z.boolean(),
  maneuverCooldowns: z.record(z.string(), z.number().int().min(0)).optional(),
});

export const ActiveCombatSchema = z.object({
  enemyId: z.string().min(1),
  enemyName: z.string().min(1),
  enemyTitle: z.string(),
  enemyPronouns: PronounsSchema,
  enemyHp: finiteNumber,
  enemyMaxHp: finiteNumber.positive(),
  enemyArmor: finiteNumber,
  enemyArmorDescription: z.string(),
  enemyStrength: finiteNumber,
  enemyAgility: finiteNumber,
  enemyFighting: finiteNumber,
  enemyPsyche: finiteNumber.default(18),
  enemyRangedDamage: finiteNumber,
  enemyDamageType: z.enum(['physical', 'electricity', 'plasma', 'acid', 'fire']),
  enemyImmunities: z.array(z.string()),
  isDarkEncounter: z.boolean().default(false),
  isSealedOrMechanical: z.boolean().optional(),
  enemyWeakPointFound: z.boolean(),
  enemyStunnedRounds: z.number().int().min(0),
  stunCooldownRounds: z.number().int().min(0).default(0),
  enemySlowedRounds: z.number().int().min(0),
  enemyEmotionDisruptedRounds: z.number().int().min(0).default(0),
  enemyEnragedRounds: z.number().int().min(0).optional(),
  enemyDrowsyRounds: z.number().int().min(0).default(0),
  enemyGearJammedRounds: z.number().int().min(0).default(0),
  enemyExposed: z.boolean().default(false),
  telepathyReadActive: z.boolean().default(false),
  mindControlUsed: z.boolean().default(false),
  wakingHazeUsed: z.boolean().default(false),
  materialsSabotageUsed: z.boolean().default(false),
  revealedIntelFlag: z.string().optional(),
  round: z.number().int().min(1),
  berserkActive: z.boolean(),
  invisibleActive: z.boolean(),
  invisibilityCooldownRounds: z.number().int().min(0).default(0),
  superRayCharged: z.boolean(),
  timeRewindUsed: z.boolean(),
  maneuverCooldowns: z.record(z.string(), z.number().int().min(0)).optional(),
  playerAllOutDodgePenalty: z.boolean().optional(),
  canSurrenderOrParley: z.boolean(),
  combatLog: z.array(z.string()),
  victorySceneId: z.string().min(1),
  defeatSceneId: z.string().min(1),
  parleySceneId: z.string().optional(),
  previousRoundSnapshot: ActiveCombatSnapshotSchema.optional(),
});

export const MemorySubjectSchema = z.enum([
  'toby',
  'alvarez',
  'sledge',
  'halloway',
  'sal',
  'sloane',
  'uha',
  'okafor',
  'ocampo',
  'reuben',
  'eli',
  'crush_alice',
  'crush_claire',
  'crush_maya',
  'crush_damian',
  'crush_thomas',
  'crush_julian',
  'family',
  'family_joshua',
  'family_amanda',
  'family_brian',
  'family_rosemary',
  'fairfield_streets',
  'ironjacks',
  'vincent',
  'penrose',
  'moreau',
  'mattias',
  'banks',
  'metanite',
  'dale',
  'hector',
  'pierce',
  'ldi',
  'alder',
  'hana',
  'jory',
  'rafe',
  'ines',
  'gus',
  'crew',
  'fairweather',
  'p1',
  'serrano_custody',
  'bank',
]);

export const MemoryCategorySchema = z.enum([
  'mercy',
  'cruelty',
  'deception',
  'mental_intrusion',
  'loyalty',
  'betrayal',
  'family_bond',
  'family_neglect',
  'extortion',
  'coverup',
  'vow',
  'defiance',
  'neglect',
  'honesty',
]);

export const MemoryMethodSchema = z.enum([
  'violence',
  'stealth',
  'bribery',
  'persuasion',
  'intimidation',
  'psychic',
  'forensics',
  'vigilantism',
  'organization',
]);

export const RumorChannelSchema = z.enum(['street', 'news', 'underworld', 'precinct']);

export const ChoiceMemoryRecordSchema = z.object({
  id: z.string().min(1),
  actNumber: z.number().int().min(1),
  chapterNumber: z.number().int().min(0),
  sceneId: z.string().min(1),
  subject: MemorySubjectSchema,
  category: MemoryCategorySchema,
  visibility: z.enum(['witnessed', 'rumored', 'secret']),
  sentiment: z.enum(['positive', 'negative', 'uneasy', 'neutral']),
  method: MemoryMethodSchema.optional(),
  rumorChannels: z.array(RumorChannelSchema).optional(),
  summary: z.string().optional(),
  rippleEcho: z.string().optional(),
  calledBack: z.boolean().default(false),
});

export const CheatSettingsSchema = z.object({
  allForOne: z.boolean().default(false),
  autoFinishWork: z.boolean().default(false),
  bonusHeroPoints: finiteNumber.default(0),
  bonusMoney: finiteNumber.default(0),
  attributes: AttributesSchema,
  skills: SkillsSchema,
  relationshipBoost: finiteNumber.default(0),
});

export const GameStateSchema = z.object({
  version: z.number().int().min(1),
  currentSceneId: z.string().min(1),
  actNumber: z.number().int().min(1).max(4),
  chapterNumber: z.number().int().min(0),
  chapterTitle: z.string(),
  completedChapters: z.array(z.string()).default([]),
  difficulty: DifficultySchema,
  difficultyLabel: z.string(),
  powerTierLabel: z.string(),
  startingHeroPoints: finiteNumber,
  heroPointsRemaining: finiteNumber,
  cheatsUsed: z.array(z.string()).default([]),
  cheatSettings: CheatSettingsSchema.optional(),
  allForOneUnlocked: z.boolean().default(false),
  cheatAutoFinishWork: z.boolean().default(false),
  childhoodBackground: ChildhoodBackgroundSchema,
  background: LifeBackgroundSchema.default({ age: 24 }),
  family: FamilySchema,
  powerOrigin: z.string().nullable(),
  alignmentPath: AlignmentPathSchema,
  alignmentScores: AlignmentScoresSchema,
  alignment: AlignmentStateSchema,
  civilian: CivilianSchema,
  attributes: AttributesSchema,
  skills: SkillsSchema,
  hp: finiteNumber,
  maxHp: finiteNumber.positive(),
  money: finiteNumber,
  resourcePoints: finiteNumber,
  personality: PersonalitySchema,
  relationships: RelationshipsSchema,
  factions: FactionsSchema,
  powers: PowerLoadoutSchema,
  meleeWeapon: WeaponEquipSchema.nullable(),
  rangedWeapon: WeaponEquipSchema.nullable(),
  ownedMeleeWeapons: z.array(WeaponEquipSchema).default([]),
  ownedRangedWeapons: z.array(WeaponEquipSchema).default([]),
  craftedArrowTypes: z.array(SpecialtyArrowTypeSchema).default([]),
  wearingHelmet: z.boolean().default(false),
  ownedArmorTier: ArmorVestTierSchema.default('none'),
  workshopRd: WorkshopRdSchema.optional(),
  inventory: z.array(z.string()),
  hasWeaponPermit: z.boolean(),
  dealerName: z.string(),
  dealerPronouns: PronounsSchema,
  syndicate: SyndicateSchema,
  hubSlotsRemaining: z.number().int(),
  hubCycle: z.number().int().min(1),
  hubTimeOfDay: HubTimeOfDaySchema.optional(),
  hubCompletedActivities: z.array(z.string()).default([]),
  socialBonds: z.record(z.string(), finiteNumber).optional(),
  deepChatsCompleted: z.record(z.string(), z.number().int().min(0)).default({}),
  romance: RomanceStateSchema.optional(),
  dreamDebuffedBosses: z.array(z.string()).default([]),
  activeDreamTarget: z.string().nullable().optional(),
  casino: CasinoStateSchema.optional(),
  studySessionsCount: z.number().int().min(0).default(0),
  flags: z.record(z.string(), z.union([z.boolean(), z.number(), z.string()])).default({}),
  memories: z.array(ChoiceMemoryRecordSchema).default([]),
  unlockedAchievements: z.array(z.string()).default([]),
  bossVictories: z.record(z.string(), z.array(DifficultySchema)).default({}),
  activeCombat: ActiveCombatSchema.nullable(),
  narrativeFeed: z.array(z.string()).default([]),
});

export type ValidatedGameStatePayload = z.infer<typeof GameStateSchema>;

export const SaveSlotMetadataSchema = z.object({
  slotId: z.string().min(1),
  label: z.string(),
  savedAt: z.string(),
  chapterTitle: z.string(),
  alias: z.string(),
  alignmentPath: z.string(),
  state: z.unknown(),
});

export const ExportedSaveEnvelopeSchema = z.object({
  format: z.enum(['ascendance-save', 'ascendant-neo-metropolis-save']),
  version: z.number().int().min(1),
  exportedAt: z.string().optional(),
  state: z.unknown(),
});

export const UserSettingsSchema = z.object({
  theme: z.enum(['system', 'light', 'sepia', 'dark']),
  fontSize: z.enum(['small', 'medium', 'large']),
  fontFamily: z.enum(['serif', 'sans']),
  showHints: z.boolean(),
  reduceMotion: z.boolean().default(false),
});

export function formatZodIssues(error: z.ZodError, maxIssues = 8): string[] {
  return error.issues.slice(0, maxIssues).map((issue) => {
    const path = issue.path.length > 0 ? issue.path.map(String).join('.') : '(root)';
    return `${path}: ${issue.message}`;
  });
}

export function asTypedGameState(parsed: ValidatedGameStatePayload): GameState {
  return parsed as unknown as GameState;
}
