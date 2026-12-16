import type { AchievementDefinition } from '../types/save';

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
    description:
      'Defeat Rusk "Sledge" Kovac on Hard, Very Hard, or Impossible difficulty without cheats.',
    points: 20,
    hidden: true,
    check: (s) =>
      Boolean(s.flags['sledge_defeated']) &&
      ['hard', 'very_hard', 'impossible'].includes(s.difficulty) &&
      s.cheatsUsed.length === 0,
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
];
