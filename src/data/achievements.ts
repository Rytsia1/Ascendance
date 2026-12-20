import type { AchievementDefinition } from '../types/save';
import type { Attributes, DifficultyId, GameState, Skills } from '../types/gameState';

const HARD_PLUS_DIFFS: DifficultyId[] = ['hard', 'very_hard', 'impossible'];
const VERY_HARD_PLUS_DIFFS: DifficultyId[] = ['very_hard', 'impossible'];
const NORMAL_PLUS_DIFFS: DifficultyId[] = ['normal', 'hard', 'very_hard', 'impossible'];

function beatBossAtOrAbove(
  state: GameState,
  enemyId: string,
  allowedDiffs: DifficultyId[],
  fallbackFlag?: string,
): boolean {
  const recorded = state.bossVictories?.[enemyId] ?? [];
  if (recorded.some((d) => allowedDiffs.includes(d))) return true;
  if (fallbackFlag && state.flags[fallbackFlag] && allowedDiffs.includes(state.difficulty)) {
    return true;
  }
  return false;
}

const ATTRIBUTE_MASTERY_SPECS: Array<{
  key: keyof Attributes;
  idPrefix: string;
  tier70Title: string;
  tier90Title: string;
  label: string;
}> = [
  { key: 'strength', idPrefix: 'str', tier70Title: 'Titan of Strength', tier90Title: 'Unbelievable Might', label: 'Strength' },
  { key: 'agility', idPrefix: 'agi', tier70Title: 'Blur of Motion', tier90Title: 'Untouchable Reflex', label: 'Agility' },
  { key: 'endurance', idPrefix: 'end', tier70Title: 'Unbreakable Frame', tier90Title: 'Immortal Stamina', label: 'Endurance' },
  { key: 'intelligence', idPrefix: 'int', tier70Title: 'Generational Mind', tier90Title: 'Transcendent Intellect', label: 'Intelligence' },
  { key: 'psyche', idPrefix: 'psy', tier70Title: 'Fortress Mind', tier90Title: 'Sovereign Will', label: 'Psyche' },
];

const SKILL_MASTERY_SPECS: Array<{
  key: keyof Skills;
  idPrefix: string;
  tier70Title: string;
  tier90Title: string;
  label: string;
}> = [
  { key: 'fighting', idPrefix: 'fighting', tier70Title: 'Master Combatant', tier90Title: 'Grandmaster of War', label: 'Fighting' },
  { key: 'marksmanship', idPrefix: 'marksmanship', tier70Title: 'Fairfield Deadeye', tier90Title: 'Never Misses', label: 'Marksmanship' },
  { key: 'engineering', idPrefix: 'engineering', tier70Title: 'Chief Architect', tier90Title: 'Miracle Artificer', label: 'Engineering' },
  { key: 'firstAid', idPrefix: 'firstaid', tier70Title: 'Miracle Medic', tier90Title: 'Hands of Life', label: 'First Aid' },
  { key: 'journalism', idPrefix: 'journalism', tier70Title: 'Front-Page Voice', tier90Title: 'Pulitzer Contender', label: 'Journalism' },
  { key: 'law', idPrefix: 'law', tier70Title: 'Razor Counsel', tier90Title: 'Supreme Jurist', label: 'Law' },
];

const STAT_AND_SKILL_MASTERY_ACHIEVEMENTS: AchievementDefinition[] = [
  ...ATTRIBUTE_MASTERY_SPECS.flatMap((spec): AchievementDefinition[] => [
    {
      id: `mastery_${spec.idPrefix}_70`,
      title: spec.tier70Title,
      description: `Reach 70 or higher in ${spec.label}.`,
      points: 10,
      check: (s) => s.attributes[spec.key] >= 70,
    },
    {
      id: `mastery_${spec.idPrefix}_90`,
      title: spec.tier90Title,
      description: `Reach 90 or higher in ${spec.label}.`,
      points: 20,
      check: (s) => s.attributes[spec.key] >= 90,
    },
  ]),
  ...SKILL_MASTERY_SPECS.flatMap((spec): AchievementDefinition[] => [
    {
      id: `mastery_${spec.idPrefix}_70`,
      title: spec.tier70Title,
      description: `Reach 70 or higher in ${spec.label}.`,
      points: 10,
      check: (s) => s.skills[spec.key] >= 70,
    },
    {
      id: `mastery_${spec.idPrefix}_90`,
      title: spec.tier90Title,
      description: `Reach 90 or higher in ${spec.label}.`,
      points: 20,
      check: (s) => s.skills[spec.key] >= 90,
    },
  ]),
];

const BOSS_DIFFICULTY_SPECS: Array<{
  enemyId: string;
  slug: string;
  bossName: string;
  fallbackFlag?: string;
}> = [
  { enemyId: 'sledge_kovac', slug: 'sledge', bossName: 'Rusk "Sledge" Kovac', fallbackFlag: 'sledge_defeated' },
  { enemyId: 'pit_champion', slug: 'ironjaw', bossName: 'Darius "Ironjaw" Bell' },
  { enemyId: 'ines_arc_suit', slug: 'ines', bossName: 'Ines’s Gunmetal Arc-Suit', fallbackFlag: 'ch3_ines_beaten' },
  { enemyId: 'fairweather_courier', slug: 'fairweather', bossName: 'Fairweather' },
  { enemyId: 'serrano_sweeper', slug: 'cleaner', bossName: 'The Gray-Suit Cleaner' },
];

const BOSS_TIERED_ACHIEVEMENTS: AchievementDefinition[] = BOSS_DIFFICULTY_SPECS.flatMap(
  (boss): AchievementDefinition[] => [
    {
      id: `boss_${boss.slug}_normal`,
      title: `${boss.bossName} — Tested`,
      description: `Defeat ${boss.bossName} on Normal difficulty or higher.`,
      points: 5,
      check: (s) => beatBossAtOrAbove(s, boss.enemyId, NORMAL_PLUS_DIFFS, boss.fallbackFlag),
    },
    {
      id: `boss_${boss.slug}_hard`,
      title: `${boss.bossName} — Outmatched`,
      description: `Defeat ${boss.bossName} on Hard difficulty or higher.`,
      points: 10,
      check: (s) => beatBossAtOrAbove(s, boss.enemyId, HARD_PLUS_DIFFS, boss.fallbackFlag),
    },
    {
      id: `boss_${boss.slug}_very_hard`,
      title: `${boss.bossName} — Broken`,
      description: `Defeat ${boss.bossName} on Very Hard or Impossible difficulty.`,
      points: 15,
      check: (s) => beatBossAtOrAbove(s, boss.enemyId, VERY_HARD_PLUS_DIFFS, boss.fallbackFlag),
    },
    {
      id: `boss_${boss.slug}_impossible`,
      title: `${boss.bossName} — Impossible Legend`,
      description: `Defeat ${boss.bossName} on Impossible difficulty.`,
      points: 25,
      check: (s) => beatBossAtOrAbove(s, boss.enemyId, ['impossible'], boss.fallbackFlag),
    },
  ],
);

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'awakened',
    title: 'Philosopher Stone',
    description: 'Discover a shard of Magliblirium and complete the Power Forge.',
    points: 5,
    check: (s) => Boolean(s.flags['finished_power_forge']),
  },
  {
    id: 'sledge_victor',
    title: 'Cold Rain, Broken Iron',
    description: 'Defeat Rusk "Sledge" Kovac in the East Rail yard.',
    points: 10,
    check: (s) => Boolean(s.flags['sledge_defeated']),
  },
  {
    id: 'sledge_hard_victor',
    title: 'Hard-Knocks Survivor',
    description: 'Defeat Rusk "Sledge" Kovac on Hard, Very Hard, or Impossible difficulty.',
    points: 20,
    hidden: true,
    check: (s) => beatBossAtOrAbove(s, 'sledge_kovac', HARD_PLUS_DIFFS, 'sledge_defeated'),
  },
  {
    id: 'smooth_operator',
    title: 'Words Before Blood',
    description: 'Resolve the East Rail standoff through parley, intimidation, or psychic control.',
    points: 10,
    check: (s) => Boolean(s.flags['sledge_parleyed']),
  },
  {
    id: 'emergent_hero',
    title: 'First Light Over Fairfield',
    description: 'Reach Hero alignment through the weight of your choices.',
    points: 10,
    check: (s) => s.alignmentPath === 'hero',
  },
  {
    id: 'emergent_vigilante',
    title: 'Gray Rain',
    description: 'Walk the Vigilante line between mercy and broken laws.',
    points: 10,
    check: (s) => s.alignmentPath === 'vigilante',
  },
  {
    id: 'emergent_villain',
    title: 'The Price of Power',
    description: 'Cross over into Villain standing through ruthless choices.',
    points: 10,
    check: (s) => s.alignmentPath === 'villain',
  },
  {
    id: 'family_anchor',
    title: 'What Remains',
    description: 'Spend time with your surviving family—or honor their memory—in Fairfield City.',
    points: 10,
    check: (s) => Boolean(s.flags['visited_family_hub']),
  },
  {
    id: 'armed_and_ready',
    title: 'Ironworks Patron',
    description: 'Acquire a weapon or armor from Ironworks Surplus & Armory.',
    points: 5,
    check: (s) => Boolean(s.flags['bought_armory_gear']),
  },
  {
    id: 'workshop_artificer',
    title: 'Garage Artificer',
    description: 'Craft a custom prototype or upgrade in your Apartment Workshop.',
    points: 10,
    check: (s) => Boolean(s.flags['crafted_item']),
  },
  {
    id: 'syndicate_founder',
    title: 'South Docks Boss',
    description: 'Establish your own criminal crew in Fairfield City.',
    points: 15,
    check: (s) => s.syndicate.active && s.syndicate.mode === 'syndicate',
  },
  {
    id: 'watch_founder',
    title: 'Neighborhood Watch',
    description: 'Organize a local Civic Watch & Informant Network in Fairfield City.',
    points: 15,
    check: (s) => s.syndicate.active && s.syndicate.mode === 'watch_network',
  },
  {
    id: 'day_job_star',
    title: 'Double Life',
    description: 'Complete 100% of your civilian work assignment and pay your rent.',
    points: 10,
    check: (s) => s.civilian.workProgress >= 100 && s.civilian.rentPaid,
  },
  {
    id: 'ch1_complete',
    title: 'Three Months In',
    description: 'Complete Chapter 1 and reach your Fairfield City summary.',
    points: 15,
    check: (s) => Boolean(s.flags['ch1_summary_reached']),
  },
  {
    id: 'ch2_complete',
    title: 'What the Dust Remembered',
    description: 'Survive the Calloway Building collapse and complete Act I · Chapter 2.',
    points: 15,
    check: (s) => Boolean(s.flags['ch2_summary_reached']),
  },
  {
    id: 'ch2_concourse_saved',
    title: 'Hold the Doors',
    description: 'Clear the Lakeview concourse before 9:01 and bring Vincent Monroe out alive.',
    points: 10,
    check: (s) => Boolean(s.flags['ch2_a_done']) && Boolean(s.flags['ch2_vincent_alive']),
  },
  {
    id: 'ch2_metanite_turned',
    title: 'Off the Cameras',
    description: 'Persuade Metanite to turn away from the sixth-floor cameras and open level seven.',
    points: 10,
    check: (s) => Boolean(s.flags['ch2_metanite_persuaded']),
  },
  {
    id: 'ch2_hollis_stand',
    title: 'Still Standing on Hollis',
    description: 'Stay for 412 Hollis by shoring up the footing, paying for rooms, or organizing the tenants.',
    points: 10,
    check: (s) =>
      Boolean(s.flags['ch2_hollis_shored']) ||
      Boolean(s.flags['ch2_hollis_paid']) ||
      Boolean(s.flags['ch2_hollis_clinic']),
  },
  {
    id: 'ch3_complete',
    title: 'Midtown Desperation',
    description: 'Survive Friday at Great Lakes Trust & Bancorp and complete Act I · Chapter 3.',
    points: 15,
    check: (s) => Boolean(s.flags['ch3_summary_reached']),
  },
  {
    id: 'ch3_fairweather_saved',
    title: 'Eleven-Fifty',
    description: 'Step into the Annex and help Fairweather disable the suit—or put both sides down alive.',
    points: 10,
    check: (s) =>
      s.flags['ch3_fight_lane'] === 'help' || s.flags['ch3_fight_lane'] === 'spare',
  },
  {
    id: 'ch3_halloway_file',
    title: "Off Precinct One's Copy",
    description: 'Give Detective Halloway the gray door or the getaway sedan’s plate.',
    points: 10,
    check: (s) => Boolean(s.flags['ch3_hal_tell']) || Boolean(s.flags['ch3_plate_given']),
  },
  {
    id: 'ch3_clean_exit',
    title: 'Before Eleven-Forty',
    description: 'Walk out of Great Lakes Trust at 11:38 with your cashed envelope intact.',
    points: 10,
    check: (s) => Boolean(s.flags['ch3_summary_reached']) && s.flags['ch3_in_bank'] === false,
  },
  {
    id: 'ch3_arc_breaker',
    title: 'Cold Vents',
    description: 'Shut down Ines’s overheated Gunmetal Arc-Suit in combat inside the Great Lakes Trust Annex.',
    points: 10,
    check: (s) => Boolean(s.flags['ch3_ines_beaten']),
  },
  {
    id: 'ch3_annex_champion',
    title: 'Last One Standing in Row Three',
    description: 'Win both phases of the Annex clash against Ines and Fairweather.',
    points: 15,
    check: (s) => Boolean(s.flags['ch3_annex_both_beaten']),
  },
  {
    id: 'path_shifted',
    title: 'The Price of Becoming',
    description: 'Shift your True Alignment at a Chapter Checkpoint through sustained choices.',
    points: 15,
    check: (s) => s.alignment.history.length > 0,
  },
  {
    id: 'fractured_mask',
    title: 'Fractured Mask',
    description: 'Hold a True Alignment that conflicts with Fairfield’s public view or the UHA dossier.',
    points: 10,
    check: (s) =>
      s.alignment.trueAlignment !== 'undecided' &&
      ((s.alignment.publicPerception !== 'unknown' &&
        s.alignment.publicPerception !== s.alignment.trueAlignment) ||
        (s.alignment.uhaPerception !== 'unknown' &&
          s.alignment.uhaPerception !== s.alignment.trueAlignment)),
  },
  {
    id: 'mind_reader',
    title: 'Read Between the Blows',
    description: 'Use Telepathy mid-combat to expose an enemy’s armor weakness and escape route.',
    points: 10,
    check: (s) =>
      Boolean(s.flags['sledge_escape_route_known']) ||
      Boolean(s.flags['ironjack_drop_known']) ||
      Boolean(s.flags['rafe_knee_known']) ||
      Boolean(s.flags['ines_vents_known']) ||
      Boolean(s.flags['fairweather_breath_known']),
  },
  {
    id: 'dream_walker',
    title: 'Architect of Sleep',
    description: 'Infiltrate a sleeping mind during a Fairfield City nighttime investigation.',
    points: 10,
    check: (s) => Boolean(s.flags['dream_walked']),
  },
  {
    id: 'titan_stat',
    title: 'Beyond Mortal Limits',
    description: 'Reach 60 or higher in any core Attribute.',
    points: 10,
    check: (s) => Object.values(s.attributes).some((v) => v >= 60),
  },
  {
    id: 'master_skill',
    title: 'Citywide Specialist',
    description: 'Reach 60 or higher in any Skill.',
    points: 10,
    check: (s) => Object.values(s.skills).some((v) => v >= 60),
  },
  {
    id: 'all_for_one_fun',
    title: 'Unbound Shard',
    description: 'Enable the All For One cheat toggle and mix powers from multiple origins.',
    points: 5,
    hidden: true,
    check: (s) => s.allForOneUnlocked && s.powers.purchasedIds.length >= 4,
  },
  {
    id: 'tailored_silhouette',
    title: 'Tailored Silhouette',
    description: 'Design your field costume in the Modular Costume Builder.',
    points: 5,
    check: (s) => Boolean(s.flags['completed_costume_builder']),
  },
  {
    id: 'fairfield_baito',
    title: 'Moonlighting in Fairfield',
    description: 'Work a late-night part-time shift to keep rent and bills afloat.',
    points: 5,
    check: (s) => Boolean(s.flags['worked_baito_shift']),
  },
  {
    id: 'find_love',
    title: 'Hearts in the Rain',
    description: 'Commit to an official romantic relationship with someone you trust.',
    points: 15,
    check: (s) => Boolean(s.romance?.inRelationship),
  },
  {
    id: 'nightmare_architect',
    title: 'Architect of Nightmares',
    description: 'Weaken a rival or boss before battle by haunting their sleep in the Dream World.',
    points: 10,
    check: (s) => Boolean(s.flags['dream_debuffed_boss']) || (s.dreamDebuffedBosses?.length ?? 0) > 0,
  },
  {
    id: 'casino_high_roller',
    title: 'House Edge Broken',
    description: 'Cash out of Fairfield Casino at least $500 ahead in a single night.',
    points: 10,
    check: (s) => Boolean(s.flags['casino_big_win']),
  },
  {
    id: 'iron_scholar',
    title: 'Iron Scholar',
    description: 'Earn a permanent Intelligence breakthrough through focused Self-Study.',
    points: 10,
    check: (s) => Boolean(s.flags['earned_study_int_milestone']),
  },
  ...STAT_AND_SKILL_MASTERY_ACHIEVEMENTS,
  ...BOSS_TIERED_ACHIEVEMENTS,
];
