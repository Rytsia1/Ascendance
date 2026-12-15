import type { SceneNode } from '../../../types/scene';
import { getLivingFamilyMembers } from '../../../engine/stats';

export const HUB_MAIN_SCENES: Record<string, SceneNode> = {
  hub_main: {
    id: 'hub_main',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Act I Interlude: Fairfield City Hub',
    isCheckpoint: true,
    heading: (s) =>
      `Fairfield City — Between Nights (${s.hubSlotsRemaining} ${s.hubSlotsRemaining === 1 ? 'Action Slot' : 'Action Slots'} Remaining)`,
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const lines = [
        `Dusk settles over ${s.civilian.apartment} in Fairfield City. You have $${s.money.toLocaleString()} on hand, ${s.hp}/${s.maxHp} HP, and ${s.resourcePoints} Workshop Resource Points.`,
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

      if (living.length > 0) {
        lines.push(
          `Checking in with ${living.map((m) => m.firstName).join(', ')} keeps you grounded when the mask starts feeling too heavy.`,
        );
      }

      if (s.hp < s.maxHp * 0.85) {
        lines.push(
          'Your ribs still ache from East Rail. Stopping by Mercy Corner Clinic—or letting regeneration work—will keep you sharp.',
        );
      }

      if (s.hubSlotsRemaining === 0) {
        lines.push(
          'Your downtime evenings have passed. Whenever you are ready, wrap up Chapter 1 to review your emergent path and prepare for what hits Fairfield next.',
        );
      } else {
        lines.push(
          'How will you spend your evening in Fairfield City? (Visiting Ironworks Armory, Mercy Corner Clinic, and paying rent are free; major outings, training, family visits, and crafting take 1 Action Slot.)',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'hub_conclude_ch1',
        label: (s) =>
          s.hubSlotsRemaining === 0
            ? 'Conclude Chapter 1: View your Fairfield City Summary.'
            : 'Wrap up downtime early and view your Chapter 1 Summary.',
        hint: { kind: 'path', label: 'Completes Chapter 1 (Free-Play Hub remains open)' },
        nextSceneId: 'ch1_end_summary',
      },
      {
        id: 'hub_opt_family',
        label: (s) => {
          const living = getLivingFamilyMembers(s);
          return living.length > 0
            ? `Spend time with your family (${living.map((m) => m.firstName).join(', ')}).`
            : 'Visit the quiet lakeside memorial bench to remember Joshua, Amanda, Brian, and Rosemary.';
        },
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'relationship', label: '1 Slot · Family Bonds & Rest' },
        nextSceneId: 'hub_family',
      },
      {
        id: 'hub_opt_investigate',
        label: (s) =>
          s.powers.hasDreamManipulation
            ? 'Investigate East Rail leads & infiltrate sleeping minds (Dream-Walk, Telepathy, Forensics).'
            : 'Investigate East Rail leads (Telepathy, Mind Control, Emotion, Forensic & Technical Sweep).',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'power', label: '1 Slot · Non-Combat Powers, Intel, Cash & Resource Points' },
        nextSceneId: 'hub_investigate',
      },
      {
        id: 'hub_opt_patrol',
        label: 'Patrol East Rail & South Docks after dark to curb Ironjacks street crews.',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'path', label: '1 Slot · Optional Combat · Hero/Vigilante & Cash' },
        nextSceneId: 'hub_patrol',
      },
      {
        id: 'hub_opt_heist',
        label: 'Hit an Ironjacks smuggler lockup near the rail yards for dirty cash and salvage.',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'path', label: '1 Slot · Villain/Vigilante · Big Cash + Resource Points' },
        nextSceneId: 'hub_heist',
      },
      {
        id: 'hub_opt_operations',
        label: (s) =>
          s.alignmentPath === 'villain'
            ? 'Claim South Docks turf and build your own Criminal Crew (weekly cash & muscle).'
            : 'Organize a Fairfield Civic Watch & Tip Network (community intel & support).',
        visible: (s) => s.hubSlotsRemaining > 0 && !s.syndicate.active,
        hint: { kind: 'path', label: '1 Slot · Unlocks City Operations' },
        nextSceneId: 'hub_operations',
      },
      {
        id: 'hub_opt_job',
        label: (s) =>
          `Tend to your civilian life (${s.civilian.occupationLabel} — work project ${s.civilian.workProgress}%, rent $${s.civilian.monthlyRent}).`,
        hint: { kind: 'cost', label: 'Pay Rent (Free) or Work Shift (1 Slot)' },
        nextSceneId: 'hub_day_job',
      },
      {
        id: 'hub_opt_train',
        label: 'Train your skills (Fairfield Boxing Club, Lakefront Range, or Public Archive).',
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
        label: 'Visit Ironworks Surplus & Armory for melee gear, firearms, Kevlar, or Med-Kits.',
        hint: { kind: 'cost', label: 'Free Visit · Weapons & Armor Shop' },
        nextSceneId: 'hub_armory',
      },
      {
        id: 'hub_opt_workshop',
        label: 'Use your Apartment Workshop to buy/scavenge Resource Points and craft upgrades.',
        visible: (s) =>
          s.attributes.intelligence >= 15 || s.powerOrigin === 'inventor' || s.resourcePoints > 0,
        hint: { kind: 'skill', label: 'Crafting & Inventor Upgrades' },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'hub_opt_social',
        label:
          'Meet a Fairfield City contact (Detective Halloway, Sal at South Docks, or Agent Evelyn Park).',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'relationship', label: '1 Slot · Faction & Street Contacts' },
        nextSceneId: 'hub_social',
      },
      {
        id: 'hub_opt_clinic',
        label: (s) =>
          `Visit Mercy Corner Clinic (Nadia Reyes) to restore your HP (${s.hp}/${s.maxHp}).`,
        visible: (s) => s.hp < s.maxHp,
        hint: { kind: 'cost', label: '$250 Full Heal (Free Slot)' },
        nextSceneId: 'hub_clinic',
      },
    ],
  },
};
