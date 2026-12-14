import type { SceneNode } from '../../../types/scene';

export const HUB_MAIN_SCENES: Record<string, SceneNode> = {
  hub_main: {
    id: 'hub_main',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Neo-Metropolis Hub',
    isCheckpoint: true,
    heading: (s) =>
      `Neo-Metropolis Between Storms (${s.hubSlotsRemaining} ${s.hubSlotsRemaining === 1 ? 'Action Slot' : 'Action Slots'} Remaining)`,
    paragraphs: (s) => {
      const lines = [
        `Dusk settles over ${s.civilian.apartment}. You have $${s.money.toLocaleString()} on hand, ${s.hp}/${s.maxHp} HP, and ${s.resourcePoints} Workshop Resource Points.`,
      ];

      if (!s.civilian.rentPaid) {
        lines.push(
          `Your landlord’s reminder sits on the counter ($${s.civilian.monthlyRent} rent due), and your ${s.civilian.workProjectName} is currently at ${s.civilian.workProgress}%.`,
        );
      } else {
        lines.push(
          `Your rent is paid in full, and your ${s.civilian.workProjectName} stands at ${s.civilian.workProgress}%.`,
        );
      }

      if (s.hp < s.maxHp * 0.85) {
        lines.push(
          'Your ribs still ache from combat. Visiting St. Jude Clinic—or letting regeneration run its course—might save your life at Pier 9.',
        );
      }

      if (s.hubSlotsRemaining === 0) {
        lines.push(
          'All three downtime evenings have passed. Intelligence on Harbor Pier 9 is hot—the window to strike or infiltrate opens tonight.',
        );
      } else {
        lines.push(
          'How will you spend your time before the Pier 9 operation? (Browsing Ironworks Armory and paying rent are free; major operations, training, social meetings, and crafting consume 1 Action Slot.)',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'hub_go_ch2',
        label: (s) =>
          s.hubSlotsRemaining === 0
            ? 'Launch Chapter 2: Head to Harbor Pier 9!'
            : 'Skip remaining downtime and move directly on Harbor Pier 9 (Chapter 2).',
        hint: { kind: 'path', label: 'Advances Story to Chapter 2' },
        nextSceneId: 'ch2_start',
      },
      {
        id: 'hub_opt_patrol',
        label: 'Patrol the Neon District at night to stop syndicate thugs and earn city goodwill.',
        visible: (s) => s.hubSlotsRemaining > 0 && s.alignmentPath !== 'villain',
        hint: { kind: 'path', label: '1 Slot · Optional Alley Combat · Public Trust & Cash' },
        nextSceneId: 'hub_patrol',
      },
      {
        id: 'hub_opt_heist',
        label: 'Hit an OmniCorp supply depot at midnight to steal cash and Resonance parts.',
        visible: (s) => s.hubSlotsRemaining > 0 && s.alignmentPath === 'villain',
        hint: { kind: 'path', label: '1 Slot · Big Cash + Resource Points' },
        nextSceneId: 'hub_heist',
      },
      {
        id: 'hub_opt_operations',
        label: (s) =>
          s.alignmentPath === 'villain'
            ? 'Found your Criminal Syndicate (choose a racket, recruit enforcers, gain weekly income & Chapter 2 backup).'
            : 'Organize a Civic Watch & Informant Network (gain city intel, community funds & Chapter 2 tactical support).',
        visible: (s) => s.hubSlotsRemaining > 0 && !s.syndicate.active,
        hint: { kind: 'path', label: '1 Slot · Unlocks Faction Operations & Boss Assist' },
        nextSceneId: 'hub_operations',
      },
      {
        id: 'hub_opt_job',
        label: (s) =>
          `Tend to your civilian life (${s.civilian.occupationLabel} — work project ${s.civilian.workProgress}%, pay rent $${s.civilian.monthlyRent}).`,
        hint: { kind: 'cost', label: 'Pay Rent (Free) or Work Shift (1 Slot)' },
        nextSceneId: 'hub_day_job',
      },
      {
        id: 'hub_opt_train',
        label: 'Train your skills (Martial Arts Gym, Firing Range, or Research Library).',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: (s) => ({
          kind: 'skill',
          label: s.powers.hasEnhancedLearning
            ? '1 Slot · 2x Gains (Enhanced Learning!)'
            : '1 Slot · Boost Fighting / Marksmanship / INT Skills',
        }),
        nextSceneId: 'hub_train',
      },
      {
        id: 'hub_opt_armory',
        label: 'Visit Ironworks Armory to buy melee weapons, firearms, Kevlar armor, or Med-Stims.',
        hint: { kind: 'cost', label: 'Free Visit · Weapons & Armor Shop' },
        nextSceneId: 'hub_armory',
      },
      {
        id: 'hub_opt_workshop',
        label: 'Enter your Apartment Workshop to buy/scavenge Resource Points and craft upgrades.',
        visible: (s) =>
          s.attributes.intelligence >= 15 || s.powerOrigin === 'inventor' || s.resourcePoints > 0,
        hint: { kind: 'skill', label: 'Crafting & Inventor Upgrades' },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'hub_opt_social',
        label: 'Meet a key contact (Captain Elena Vance, Marcus Chen, or Nyx) for intel & bonding.',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'relationship', label: '1 Slot · Relationships & Pier 9 Intel' },
        nextSceneId: 'hub_social',
      },
      {
        id: 'hub_opt_clinic',
        label: (s) => `Visit St. Jude Night Clinic to restore your HP (${s.hp}/${s.maxHp}).`,
        visible: (s) => s.hp < s.maxHp,
        hint: { kind: 'cost', label: '$250 Full Heal (Free Slot)' },
        nextSceneId: 'hub_clinic',
      },
    ],
  },
};
