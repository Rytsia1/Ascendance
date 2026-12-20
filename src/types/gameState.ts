export type PowerOriginId =
  | 'earth'
  | 'fire'
  | 'water'
  | 'air'
  | 'darkness'
  | 'light'
  | 'animal'
  | 'time'
  | 'mental'
  | 'inventor';

export type PowerCategory =
  | 'movement'
  | 'attributes'
  | 'defensive'
  | 'offensive'
  | 'miscellaneous'
  | 'other';

export type DifficultyId =
  | 'ridiculously_easy'
  | 'very_easy'
  | 'easy'
  | 'normal'
  | 'hard'
  | 'very_hard'
  | 'impossible';

export type CoreAlignment = 'hero' | 'vigilante' | 'villain';
export type AlignmentPath = 'undecided' | CoreAlignment;
export type PerceivedAlignment = 'unknown' | CoreAlignment;

export type ActionVisibility =
  | 'secret'
  | 'witnessed_public'
  | 'witnessed_uha'
  | 'public';

export type StartingMotivationId =
  | 'protect_fairfield'
  | 'own_justice'
  | 'seize_control'
  | 'undecided_path';

export interface AlignmentScores {
  hero: number;
  vigilante: number;
  villain: number;
}

export interface AlignmentHistoryEntry {
  actNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  from: AlignmentPath;
  to: CoreAlignment;
  reason: string;
}

export interface ChapterCheckpointReport {
  actNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  previousTrue: AlignmentPath;
  newTrue: AlignmentPath;
  shifted: boolean;
  leadingDriftPath: CoreAlignment | null;
  leadingDriftLead: number;
  leadingDriftScenes: number;
  publicPerception: PerceivedAlignment;
  uhaPerception: PerceivedAlignment;
  tensionTitle: string;
  tensionSummary: string;
}

export interface AlignmentState {
  startingMotivation: StartingMotivationId | null;
  startingPath: CoreAlignment | null;
  trueAlignment: AlignmentPath;
  trueScores: AlignmentScores;
  driftScenes: Record<CoreAlignment, string[]>;
  publicPerception: PerceivedAlignment;
  publicScores: AlignmentScores;
  publicWitnessedScenes: Record<CoreAlignment, string[]>;
  uhaPerception: PerceivedAlignment;
  uhaScores: AlignmentScores;
  uhaWitnessedScenes: Record<CoreAlignment, string[]>;
  history: AlignmentHistoryEntry[];
  lastCheckpointReport: ChapterCheckpointReport | null;
}

export type ChildhoodBackground = 'undecided' | 'south_docks' | 'east_rail' | 'oakridge';

export type FamilyMemberId = 'joshua' | 'amanda' | 'brian' | 'rosemary';
export type FamilyLocation = 'with_player' | 'fairfield' | 'out_of_city';
export type FamilyLossCategory =
  | 'accident'
  | 'illness'
  | 'police'
  | 'criminal'
  | 'collateral_frozenstar_meltdown';

export interface FamilyMemberState {
  alive: boolean;
  relationship: number;
  lossCause?: string;
  lossCategory?: FamilyLossCategory;
  location?: FamilyLocation;
  cityName?: string;
}

export interface FamilyState {
  joshua: FamilyMemberState;   // Father
  amanda: FamilyMemberState;   // Mother
  brian: FamilyMemberState;    // Older Brother
  rosemary: FamilyMemberState; // Younger Sister
}

export type Pronouns = 'he' | 'she' | 'they';

export type HomeType =
  | 'basement_studio'
  | 'shared_flat'
  | 'walkup_412'
  | 'rowhouse_hollis'
  | 'cutler_loft'
  | 'meridian_highrise'
  | 'meridian_penthouse';

export type HighSchoolCrushId =
  | 'alice'
  | 'claire'
  | 'maya'
  | 'damian'
  | 'thomas'
  | 'julian'
  | 'none';

export type HighSchoolAchievementId =
  | 'varsity_athletics'
  | 'academic_robotics'
  | 'school_paper'
  | 'theater_social'
  | 'street_shifts'
  | 'clinic_volunteer';

export type PostHsPathId =
  | 'college'
  | 'trades_work'
  | 'military'
  | 'street_hustle'
  | 'family_caretaker';

export interface LifeBackgroundState {
  age: number;
  childhoodPrimary?: keyof Attributes;
  childhoodSecondary?: keyof Attributes;
  childhoodWeakness?: keyof Attributes;
  highSchoolCrush?: HighSchoolCrushId;
  highSchoolAchievement?: HighSchoolAchievementId;
  postHsPath?: PostHsPathId;
}

export type OccupationId =
  | 'ldi_systems'
  | 'ldi_legal'
  | 'ldi_comms'
  | 'ldi_safety'
  | 'ldi_security'
  | 'ldi_risk'
  // Legacy v1–v5 save compatibility
  | 'transit_tech'
  | 'paralegal'
  | 'stringer'
  | 'care_aide'
  | 'door_security'
  | 'range_officer'
  | 'reporter'
  | 'engineer'
  | 'attorney'
  | 'paramedic'
  | 'clerk';

export interface Attributes {
  strength: number;
  agility: number;
  endurance: number;
  intelligence: number;
  psyche: number;
}

export interface Skills {
  fighting: number;
  marksmanship: number;
  firstAid: number;
  journalism: number;
  law: number;
  engineering: number;
}

export interface Personality {
  arrogant: number;     // Bold/Arrogant (100) vs Humble (0)
  aggressive: number;   // Aggressive (100) vs Peaceful (0)
  charismatic: number;  // Charismatic (100) vs Awkward (0)
  kind: number;         // Kind (100) vs Harsh (0)
  cautious: number;     // Calculating/Cautious (100) vs Impulsive (0)
  moralAxis: number;    // Idealist (100) vs Pragmatic (0)
  openness: number;     // Open (100) vs Guarded (0)
}

export type HubTimeOfDay = 'day' | 'night';

export type CoreNpcId =
  | 'crush'
  | 'reuben'
  | 'halloway'
  | 'sloane'
  | 'evelyn'
  | 'britney'
  | 'beltrand';

export interface ActiveDateSession {
  npcId: CoreNpcId;
  romantic: boolean;
  venueScore: number;
  cuisineLabel?: string;
  drinksTaken: number;
}

export interface RomanceState {
  inRelationship: boolean;
  partnerId: CoreNpcId | null;
  partnerName: string | null;
  datesCompleted: Record<string, number>;
  revealedIdentityTo: string[];
  activeDate?: ActiveDateSession | null;
}

export interface CasinoState {
  inSession: boolean;
  cheatSuspicion: number;
  banned: boolean;
  netWinnings: number;
  handsPlayed: number;
}

export interface Relationships {
  detectiveHalloway: number; // Detective Nora Halloway — Fairfield PD Major Crimes
  armoryDealer: number;      // Sloane Mercer — Ironworks Surplus & Armory
  docksBroker: number;       // Salvatore "Sal" Morretti — South Docks underworld broker
  uhaContact: number;        // Agent Evelyn Park — United Heroes Alliance Midwest Desk
}

export interface Factions {
  publicTrust: number;
  uhaStanding: number;
  underworldInfamy: number;
}

export type RangedWeaponClass = 'firearm' | 'bow';

export type SpecialtyArrowType = 'stun' | 'perforating' | 'incendiary' | 'cryo' | 'exploding';

export type ArmorVestTier = 'none' | 'kevlar' | 'heavy_kevlar' | 'interceptor';

export interface WorkshopRdState {
  armorLevel: number;
  rayLevel: number;
  targetingLevel: number;
  armorPenalty: number;
  rayPenalty: number;
  targetingPenalty: number;
}

export interface WeaponEquip {
  id: string;
  name: string;
  damageBonus: number;
  kind: 'melee' | 'ranged';
  rangedClass?: RangedWeaponClass;
  ammoLabel?: string;
}

export type InventorMode = 'powered_suit' | 'costume_gadgets';

export type KeepsakeId =
  | 'none'
  | 'snowboard'
  | 'heirloom_blade'
  | 'old_revolver'
  | 'recurve_bow'
  | 'story_notebook'
  | 'family_album'
  | 'grandparent_watch'
  | 'holy_book'
  | 'pocket_constitution';

export interface CostumeDesign {
  primaryColor: string;
  secondaryColor: string;
  top: string;
  bottom: string;
  footwear: string;
  accessories: string[];
  hasGloves: boolean;
  hasMask: boolean;
  hasCape: boolean;
  hasScarf: boolean;
  isCustom?: boolean;
}

export interface PowerLoadout {
  purchasedIds: string[];
  inventorMode?: InventorMode;
  animalForm?: string | null;
  targetingComputerTier?: 0 | 1 | 2 | 3;
  targetingComputerName?: string | null;
  sixthSenseKind?: 'water' | 'physical' | 'mental' | 'psychologist' | null;
  channelRangedSilenced?: boolean;
  craftedPowerLabels?: string[];
  // Movement
  propulsionVerb: string;
  hasFlight: boolean;
  hasWebSling: boolean;
  hasWallClimb: boolean;
  hasTeleport: boolean;
  hasSwim: boolean;
  speedMultiplier: number; // 1, 2, 4, 8
  // Defensive
  armorStrength: number;
  armorDescription: string;
  hasArmorSuit: boolean; // Inventor full suit
  regenTier: 0 | 1 | 2 | 3 | 4;
  immunities: string[]; // 'fire' | 'acid' | 'electricity' | 'ultrasound' | 'water'
  // Offensive
  elementalWeaponName: string | null;
  hasClaws: boolean;
  channelMelee: boolean;
  channelRanged: boolean;
  rayName: string | null;
  rayType: string | null;
  rayDamage: number;
  superRayName: string | null;
  superRayDamage: number;
  superRayRequiresCharge: boolean;
  superRayRecoil: boolean;
  stunName: string | null;
  slowName: string | null;
  vampiricTouchName: string | null;
  vampiricTouchDamage: number;
  vampiricRayName: string | null;
  vampiricRayDamage: number;
  berserkName: string | null;
  // Miscellaneous
  sixthSenseName: string | null;
  hasWeakPoint: boolean;
  invisibilityName: string | null;
  hasTimeRewind: boolean;
  hasDreamManipulation: boolean;
  hasTelepathy: boolean;
  hasMindControl: boolean;
  hasEmotionManipulation: boolean;
  hasTelekinesis: boolean;
  hasPrecognition: boolean;
  hasEnhancedLearning: boolean;
  hasNightVision: boolean;
  hasMaterialsMastery: boolean;
  hasInnateBiology: boolean;
  hasInnateEngineering: boolean;
  hasPhotoMemory: boolean;
}

export interface SyndicateState {
  active: boolean;
  mode: 'none' | 'syndicate' | 'watch_network';
  operationType: string;
  weeklyIncome: number;
  memberType: string;
  memberCount: number;
  gearLevel: string;
  readinessBonus: number;
}

export interface CharacterAppearance {
  height: string;
  bodyBuild: string;
  face: string;
  hairStyle: string;
  hairColor: string;
  eyeColor: string;
  distinguishingMark: string;
  everydayClothes: string;
  facialHair?: string;
  headwear?: string;
}

export interface CivilianState {
  firstName: string;
  surname: string;
  alias: string;
  gender: string;
  pronouns: Pronouns;
  ethnicity: string[];
  ethnicityCustom?: string;
  appearance: CharacterAppearance;
  occupation: OccupationId;
  occupationLabel: string;
  homeType?: HomeType;
  apartment: string;
  monthlySalary: number;
  monthlyRent: number;
  rentPaid: boolean;
  rentArrears: number;
  baitoJob?: string | null;
  clinicVisits: number;
  workProjectName: string;
  workProgress: number; // 0..100
  costume?: CostumeDesign;
  costumeSummary: string;
  civilianLook: string;
  keepsake?: KeepsakeId;
  keepsakeLabel?: string;
  unmaskedIdentity?: boolean;
  workStatus?: 'active' | 'on_leave';
}

export interface CombatRoundSnapshot {
  playerHp: number;
  playerInventory?: string[];
  enemyHp: number;
  enemyStrength?: number;
  enemyAgility?: number;
  enemyFighting?: number;
  enemyPsyche?: number;
  round: number;
  enemyWeakPointFound: boolean;
  enemyStunnedRounds: number;
  stunCooldownRounds: number;
  enemySlowedRounds: number;
  enemyEmotionDisruptedRounds: number;
  enemyEnragedRounds?: number;
  enemyDrowsyRounds: number;
  enemyGearJammedRounds: number;
  enemyExposed: boolean;
  telepathyReadActive: boolean;
  mindControlUsed: boolean;
  wakingHazeUsed: boolean;
  materialsSabotageUsed: boolean;
  revealedIntelFlag?: string;
  berserkActive: boolean;
  invisibleActive: boolean;
  invisibilityCooldownRounds: number;
  superRayCharged: boolean;
  maneuverCooldowns?: Record<string, number>;
}

export interface ActiveCombatState {
  enemyId: string;
  enemyName: string;
  enemyTitle: string;
  enemyPronouns: Pronouns;
  enemyHp: number;
  enemyMaxHp: number;
  enemyArmor: number;
  enemyArmorDescription: string;
  enemyStrength: number;
  enemyAgility: number;
  enemyFighting: number;
  enemyPsyche: number;
  enemyRangedDamage: number;
  enemyDamageType: 'physical' | 'electricity' | 'plasma' | 'acid' | 'fire';
  enemyImmunities: string[];
  isDarkEncounter: boolean;
  isSealedOrMechanical?: boolean;
  enemyWeakPointFound: boolean;
  enemyStunnedRounds: number;
  stunCooldownRounds: number;
  enemySlowedRounds: number;
  enemyEmotionDisruptedRounds: number;
  enemyEnragedRounds?: number;
  enemyDrowsyRounds: number;
  enemyGearJammedRounds: number;
  enemyExposed: boolean;
  telepathyReadActive: boolean;
  mindControlUsed: boolean;
  wakingHazeUsed: boolean;
  materialsSabotageUsed: boolean;
  revealedIntelFlag?: string;
  round: number;
  berserkActive: boolean;
  invisibleActive: boolean;
  invisibilityCooldownRounds: number;
  superRayCharged: boolean;
  timeRewindUsed: boolean;
  maneuverCooldowns?: Record<string, number>;
  playerAllOutDodgePenalty?: boolean;
  canSurrenderOrParley: boolean;
  combatLog: string[];
  victorySceneId: string;
  defeatSceneId: string;
  parleySceneId?: string;
  previousRoundSnapshot?: CombatRoundSnapshot;
}

export type MemorySubject =
  | 'toby'
  | 'alvarez'
  | 'sledge'
  | 'halloway'
  | 'sal'
  | 'sloane'
  | 'uha'
  | 'okafor'
  | 'ocampo'
  | 'reuben'
  | 'eli'
  | 'crush_alice'
  | 'crush_claire'
  | 'crush_maya'
  | 'crush_damian'
  | 'crush_thomas'
  | 'crush_julian'
  | 'family'
  | 'family_joshua'
  | 'family_amanda'
  | 'family_brian'
  | 'family_rosemary'
  | 'fairfield_streets'
  | 'ironjacks'
  | 'vincent'
  | 'penrose'
  | 'moreau'
  | 'mattias'
  | 'banks'
  | 'metanite'
  | 'dale'
  | 'hector'
  | 'pierce'
  | 'ldi'
  | 'alder'
  | 'hana'
  | 'jory'
  | 'rafe'
  | 'ines'
  | 'gus'
  | 'crew'
  | 'fairweather'
  | 'p1'
  | 'serrano_custody'
  | 'bank';

export type MemoryCategory =
  | 'mercy'
  | 'cruelty'
  | 'deception'
  | 'mental_intrusion'
  | 'loyalty'
  | 'betrayal'
  | 'family_bond'
  | 'family_neglect'
  | 'extortion'
  | 'coverup'
  | 'vow'
  | 'defiance'
  | 'neglect'
  | 'honesty';

export type MemoryMethod =
  | 'violence'
  | 'stealth'
  | 'bribery'
  | 'persuasion'
  | 'intimidation'
  | 'psychic'
  | 'forensics'
  | 'vigilantism'
  | 'organization';

export type RumorChannel = 'street' | 'news' | 'underworld' | 'precinct';

export type MemoryVisibility = 'witnessed' | 'rumored' | 'secret';
export type MemorySentiment = 'positive' | 'negative' | 'uneasy' | 'neutral';

export interface ChoiceMemoryRecord {
  id: string;
  actNumber: number;
  chapterNumber: number;
  sceneId: string;
  subject: MemorySubject;
  category: MemoryCategory;
  visibility: MemoryVisibility;
  sentiment: MemorySentiment;
  method?: MemoryMethod;
  rumorChannels?: RumorChannel[];
  summary?: string;
  rippleEcho?: string;
  calledBack: boolean;
}

export interface CheatSettings {
  allForOne: boolean;
  autoFinishWork: boolean;
  bonusHeroPoints: number;
  bonusMoney: number;
  attributes: Attributes;
  skills: Skills;
  relationshipBoost: number;
}

export interface GameState {
  version: number;
  currentSceneId: string;
  actNumber: number;
  chapterNumber: number;
  chapterTitle: string;
  completedChapters: string[];
  difficulty: DifficultyId;
  difficultyLabel: string;
  powerTierLabel: string;
  startingHeroPoints: number;
  heroPointsRemaining: number;
  cheatsUsed: string[];
  cheatSettings?: CheatSettings;
  allForOneUnlocked: boolean;
  cheatAutoFinishWork: boolean;
  childhoodBackground: ChildhoodBackground;
  background?: LifeBackgroundState;
  family: FamilyState;
  powerOrigin: PowerOriginId | null;
  alignmentPath: AlignmentPath;
  alignmentScores: AlignmentScores;
  alignment: AlignmentState;
  civilian: CivilianState;
  attributes: Attributes;
  skills: Skills;
  hp: number;
  maxHp: number;
  money: number;
  resourcePoints: number;
  personality: Personality;
  relationships: Relationships;
  factions: Factions;
  powers: PowerLoadout;
  meleeWeapon: WeaponEquip | null;
  rangedWeapon: WeaponEquip | null;
  ownedMeleeWeapons?: WeaponEquip[];
  ownedRangedWeapons?: WeaponEquip[];
  craftedArrowTypes?: SpecialtyArrowType[];
  wearingHelmet?: boolean;
  ownedArmorTier?: ArmorVestTier;
  workshopRd?: WorkshopRdState;
  inventory: string[];
  hasWeaponPermit: boolean;
  dealerName: string;
  dealerPronouns: Pronouns;
  syndicate: SyndicateState;
  hubSlotsRemaining: number;
  hubCycle: number;
  hubTimeOfDay?: HubTimeOfDay;
  hubCompletedActivities: string[];
  socialBonds?: Partial<Record<CoreNpcId, number>>;
  deepChatsCompleted?: Record<string, number>;
  romance?: RomanceState;
  dreamDebuffedBosses?: string[];
  activeDreamTarget?: string | null;
  casino?: CasinoState;
  studySessionsCount?: number;
  flags: Record<string, boolean | number | string>;
  memories: ChoiceMemoryRecord[];
  unlockedAchievements: string[];
  bossVictories?: Record<string, DifficultyId[]>;
  activeCombat: ActiveCombatState | null;
  narrativeFeed: string[];
}
