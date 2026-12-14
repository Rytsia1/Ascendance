import type { AchievementDefinition } from '../types/save';

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'awakened',
    title: 'Resonance Awakened',
    description: 'Choose your Power Origin and complete the Power Forge.',
    points: 5,
    check: (s) => Boolean(s.flags['finished_power_forge']),
  },
  {
    id: 'meridian_victor',
    title: 'Shock Absorber',
    description: 'Defeat Volt-Jack at Meridian Plaza.',
    points: 10,
    check: (s) => Boolean(s.flags['volt_jack_defeated']),
  },
  {
    id: 'meridian_hard_victor',
    title: 'High Voltage Legend',
    description: 'Defeat Volt-Jack on Hard, Very Hard, or Impossible difficulty.',
    points: 20,
    hidden: true,
    check: (s) =>
      Boolean(s.flags['volt_jack_defeated']) &&
      ['hard', 'very_hard', 'impossible'].includes(s.difficulty),
  },
  {
    id: 'smooth_operator',
    title: 'Silver Tongue',
    description: 'Resolve the Meridian Plaza standoff through parley or intimidation.',
    points: 10,
    check: (s) => Boolean(s.flags['volt_jack_parleyed']),
  },
  {
    id: 'path_hero',
    title: 'Beacon of Neo-Metropolis',
    description: 'Commit to the Hero path.',
    points: 10,
    check: (s) => s.alignmentPath === 'hero',
  },
  {
    id: 'path_vigilante',
    title: 'Shadow of Justice',
    description: 'Commit to the Vigilante path.',
    points: 10,
    check: (s) => s.alignmentPath === 'vigilante',
  },
  {
    id: 'path_villain',
    title: 'Crown of Ruin',
    description: 'Commit to the Supervillain path.',
    points: 10,
    check: (s) => s.alignmentPath === 'villain',
  },
  {
    id: 'armed_and_ready',
    title: 'Ironworks Patron',
    description: 'Acquire a weapon or armor from Ironworks Armory.',
    points: 5,
    check: (s) => Boolean(s.flags['bought_armory_gear']),
  },
  {
    id: 'workshop_artificer',
    title: 'Garage Genius',
    description: 'Craft a custom prototype or upgrade in your Workshop.',
    points: 10,
    check: (s) => Boolean(s.flags['crafted_item']),
  },
  {
    id: 'syndicate_founder',
    title: 'Underworld Boss',
    description: 'Establish your own Criminal Syndicate in Neo-Metropolis.',
    points: 15,
    check: (s) => s.syndicate.active && s.syndicate.mode === 'syndicate',
  },
  {
    id: 'watch_founder',
    title: 'City Watch Commander',
    description: 'Organize a Civic Watch & Informant Network.',
    points: 15,
    check: (s) => s.syndicate.active && s.syndicate.mode === 'watch_network',
  },
  {
    id: 'day_job_star',
    title: 'Double Life Master',
    description: 'Complete 100% of your civilian work assignment and pay your rent.',
    points: 10,
    check: (s) => s.civilian.workProgress >= 100 && s.civilian.rentPaid,
  },
  {
    id: 'pier9_victor',
    title: 'Fracture Point',
    description: 'Prevail in the Harbor Pier 9 showdown.',
    points: 15,
    check: (s) => Boolean(s.flags['pier9_boss_defeated']),
  },
  {
    id: 'pier9_apex',
    title: 'Apex Ascendant',
    description: 'Win the Harbor Pier 9 showdown on Hard difficulty or higher without cheats.',
    points: 25,
    hidden: true,
    check: (s) =>
      Boolean(s.flags['pier9_boss_defeated']) &&
      s.cheatsUsed.length === 0 &&
      ['hard', 'very_hard', 'impossible'].includes(s.difficulty),
  },
  {
    id: 'pilot_complete',
    title: 'End of the Beginning',
    description: 'Complete the Vertical Slice Pilot (Prologue through Chapter 2).',
    points: 15,
    check: (s) => Boolean(s.flags['pilot_completed']),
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
    title: 'Unbound Anomaly',
    description: 'Activate the AllForOne cheat code and mix powers from multiple origins.',
    points: 5,
    hidden: true,
    check: (s) => s.allForOneUnlocked && s.powers.purchasedIds.length >= 4,
  },
];
