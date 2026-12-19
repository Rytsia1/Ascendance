import type { SceneNode } from '../../../types/scene';
import { getLivingFamilyMembers } from '../../../engine/stats';
import { getHubTimeSnapshot } from '../../../engine/hubTime';
import { canAccessOfficialContact } from '../../../engine/alignment';

export const HUB_MAIN_SCENES: Record<string, SceneNode> = {
  hub_main: {
    id: 'hub_main',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Act I Interlude: Fairfield City Hub',
    isCheckpoint: true,
    heading: (s) => {
      const clock = getHubTimeSnapshot(s);
      return `Fairfield City — ${clock.eveningTitle} (${s.hubSlotsRemaining} ${s.hubSlotsRemaining === 1 ? 'Action Slot' : 'Action Slots'} Remaining)`;
    },
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const clock = getHubTimeSnapshot(s);
      const isHub2 = clock.isHub2;
      const lines = [
        isHub2
          ? `Midtown’s sirens have faded, but Fairfield City is humming with aftershocks from Calloway Building and Great Lakes Trust. You have $${s.money.toLocaleString()} on hand, ${s.hp}/${s.maxHp} HP, and ${s.resourcePoints} Workshop Resource Points.`
          : `Dusk settles over ${s.civilian.apartment} in Fairfield City. You have $${s.money.toLocaleString()} on hand, ${s.hp}/${s.maxHp} HP, and ${s.resourcePoints} Workshop Resource Points.`,
      ];

      if (isHub2) {
        lines.push(
          'Your LDI badge remains deactivated pending the Calloway review, and 412 Hollis sits red-tagged—leaving your nights completely yours to build leverage, sharpen powers, tend relationships, or prepare for what hits Fairfield next.',
        );
        if (s.flags['ch3_cash_hot'] && !s.flags['ch3_cash_laundered']) {
          lines.push(
            'Hot Bank Cash: Banded Great Lakes Trust bills sit waiting in your stash. Launder them through your South Docks Syndicate (Manage Operations) or Sal Morretti (Contacts) to turn them into spendable cash.',
          );
        }
        if (s.flags['ch3_case41'] === 'player') {
          lines.push(
            'Case 41: The sealed oilcloth case from the bank’s private Annex stays hidden among your gear—quiet proof that somebody powerful is already looking for you.',
          );
        }
      } else if (!s.civilian.rentPaid) {
        lines.push(
          `Your landlord’s reminder sits on the counter ($${s.civilian.monthlyRent} rent due), and your ${s.civilian.workProjectName} is currently at ${s.civilian.workProgress}%.`,
        );
      } else {
        lines.push(
          `Your rent is paid in full, and your ${s.civilian.workProjectName} stands at ${s.civilian.workProgress}%.`,
        );
      }

      if (living.length > 0 && !isHub2) {
        if (clock.familyDinnerMissed && !s.flags['visited_family_hub']) {
          lines.push(
            `An unread text from ${living[0].firstName} sits at the top of your screen—you already missed Saturday’s family dinner while running Fairfield’s streets. Showing up tonight won’t turn the clock back, though it might soften the distance.`,
          );
        } else if (clock.familyDinnerUrgent) {
          lines.push(
            `${living[0].firstName} texted earlier about keeping a plate warm tonight—if you skip family again, the weekend dinner will slip away.`,
          );
        } else {
          lines.push(
            `Checking in with ${living.map((m) => m.firstName).join(', ')} keeps you grounded when the double life starts feeling too heavy.`,
          );
        }
      }

      // Live city clock & cross-category time pressure (Hub 1)
      const clockNotes: string[] = [];
      if (!isHub2) {
        if (clock.leadState === 'hot') {
          clockNotes.push(
            'East Rail chatter is still fresh after Sledge’s clash—your Ironjacks investigation lead is hot tonight, though waiting will let them shift their couriers.',
          );
        } else if (clock.leadState === 'cooling') {
          clockNotes.push(
            'A night has already slipped past: Ironjacks runners are rotating drop spots, and the investigation trail is starting to cool.',
          );
        } else if (clock.leadState === 'burned') {
          clockNotes.push(
            'Your loud East Rail street op spooked the Ironjacks—their diner clerks have skipped town, burning easy bribery leads and tightening their perimeter.',
          );
        }

        if (clock.evelynMissed) {
          clockNotes.push(
            'Agent Evelyn Park already boarded the late southbound train back to Chicago; her UHA window has closed.',
          );
        } else if (clock.evelynLastNight) {
          clockNotes.push(
            'Tonight is Agent Evelyn Park’s last evening in Fairfield before her Chicago train leaves.',
          );
        } else if (
          clock.eveningNumber === 1 &&
          canAccessOfficialContact(s.alignment) &&
          !s.hubCompletedActivities.includes('social_uha')
        ) {
          clockNotes.push(
            'Agent Evelyn Park (UHA) is only passing through Fairfield for the first two evenings before heading back to Chicago.',
          );
        }

        if (clock.ldiDeadlineUrgent) {
          clockNotes.push(
            'Catherine Silvestri’s HR warning sits flagged in your inbox—Jessica Penrose expects progress on your LDI project before Monday.',
          );
        }

        if (clock.eastRailEscalated) {
          clockNotes.push(
            'With East Rail unpatrolled for two nights, police scanner chatter reports Ironjacks runners growing bolder around 11th Street.',
          );
        }
      }

      if (clockNotes.length > 0 && s.hubSlotsRemaining > 0) {
        lines.push(clockNotes.join(' '));
      }

      if (s.hp < s.maxHp * 0.85) {
        lines.push(
          'Your ribs still ache from the streets. Stopping by Mercy Corner Clinic—or letting regeneration work—will keep you sharp.',
        );
      }

      if (s.hubSlotsRemaining === 0) {
        lines.push(
          isHub2
            ? 'Your post-Midtown evenings have passed. Whenever you are ready, return to the Chapter 3 summary or keep refining gear at Ironworks Armory and your Workshop.'
            : 'Your downtime evenings have passed. Whenever you are ready, wrap up Chapter 1 to review your emergent path and prepare for what hits Fairfield next.',
        );
      } else {
        lines.push(
          'Every evening you spend in one corner of Fairfield costs you time in another—choose what matters most tonight. (Buying gear at Ironworks Armory, visiting Mercy Corner Clinic, and paying rent are free; outings, hangouts, fight club, training, shifts, family visits, and scavenging each advance the evening by 1 Action Slot.)',
        );
      }

      return lines;
    },
    choices: [
      {
        id: 'hub_conclude_ch1',
        label: (s) =>
          s.hubCycle >= 2
            ? 'Return to the Chapter 3 Summary & Act I Checkpoint.'
            : s.hubSlotsRemaining === 0
              ? 'Conclude Chapter 1: View your Fairfield City Summary.'
              : 'Wrap up downtime early and view your Chapter 1 Summary.',
        hint: (s) => ({
          kind: 'path',
          label:
            s.hubCycle >= 2
              ? 'Returns to Chapter 3 Summary'
              : 'Completes Chapter 1 (Free-Play Hub remains open)',
        }),
        nextSceneId: (s) => (s.hubCycle >= 2 ? 'ch3_end_summary' : 'ch1_end_summary'),
      },
      {
        id: 'hub_opt_hangout',
        label: (s) => {
          const cid = s.background?.highSchoolCrush;
          const hasCrush = cid && cid !== 'none';
          const crushLabel = hasCrush ? cid.charAt(0).toUpperCase() + cid.slice(1) : null;
          return crushLabel
            ? `Spend unmasked time with ${crushLabel} or your best friend Reuben.`
            : 'Hang out unmasked with your best friend Reuben over takeout and garage talk.';
        },
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'relationship', label: '1 Slot · Friends & Romance · +20 HP Rest' },
        nextSceneId: 'hub_hangout',
      },
      {
        id: 'hub_opt_manage_ops',
        label: (s) =>
          s.syndicate.mode === 'syndicate'
            ? `Manage your ${s.syndicate.operationType} (collect cut, upgrade crew${s.flags['ch3_cash_hot'] && !s.flags['ch3_cash_laundered'] ? ', or launder hot bank cash' : ''}).`
            : `Coordinate your ${s.syndicate.operationType} (gather merchant support & upgrade relay network).`,
        visible: (s) => s.hubSlotsRemaining > 0 && s.syndicate.active,
        hint: (s) => ({
          kind: 'path',
          label:
            s.syndicate.mode === 'syndicate' && s.flags['ch3_cash_hot'] && !s.flags['ch3_cash_laundered']
              ? '1 Slot · Syndicate Ops & +$2,800 Cash Laundering'
              : '1 Slot · Network Revenue & Permanent Upgrades',
        }),
        nextSceneId: 'hub_manage_ops',
      },
      {
        id: 'hub_opt_fight_club',
        label:
          'Hit the South Docks Boiler-Room Fight Club (optional underground combat for $650 purse & Fighting +10).',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'path', label: '1 Slot · Underground Combat or Recon · $650 Purse' },
        nextSceneId: 'hub_fight_club',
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
        hint: (s) => {
          const clock = getHubTimeSnapshot(s);
          if (clock.familyDinnerMissed && !s.flags['visited_family_hub']) {
            return { kind: 'relationship', label: '1 Slot · Missed Dinner — Make Amends' };
          }
          if (clock.familyDinnerUrgent) {
            return { kind: 'relationship', label: '1 Slot · Dinner Tonight Before Window Slips' };
          }
          return { kind: 'relationship', label: '1 Slot · Family Bonds & Rest' };
        },
        nextSceneId: 'hub_family',
      },
      {
        id: 'hub_opt_investigate',
        label: (s) =>
          s.powers.hasDreamManipulation
            ? 'Investigate East Rail leads & infiltrate sleeping minds (Dream-Walk, Telepathy, Forensics).'
            : 'Investigate East Rail leads (Telepathy, Mind Control, Emotion, Forensic & Technical Sweep).',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: (s) => {
          const clock = getHubTimeSnapshot(s);
          const tag =
            clock.leadState === 'hot'
              ? 'Hot Lead'
              : clock.leadState === 'cooling'
                ? 'Cooling Lead'
                : clock.leadState === 'burned'
                  ? 'Burned Trail'
                  : 'Supply Mapped';
          return { kind: 'power', label: `1 Slot · ${tag} · Intel, Cash & Resource Points` };
        },
        nextSceneId: 'hub_investigate',
      },
      {
        id: 'hub_opt_patrol',
        label: 'Patrol East Rail & South Docks after dark to curb Ironjacks street crews.',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: (s) => {
          const clock = getHubTimeSnapshot(s);
          return {
            kind: 'path',
            label: clock.eastRailEscalated
              ? '1 Slot · East Rail Escalating · Optional Combat'
              : '1 Slot · Optional Combat · Hero/Vigilante & Cash',
          };
        },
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
        hint: (s) => {
          const clock = getHubTimeSnapshot(s);
          return {
            kind: 'cost',
            label: clock.ldiDeadlineUrgent
              ? 'HR Deadline Urgent · Pay Rent (Free) or Work Shift (1 Slot)'
              : 'Pay Rent (Free) or Work Shift (1 Slot)',
          };
        },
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
        hint: (s) => {
          const clock = getHubTimeSnapshot(s);
          if (clock.evelynMissed) {
            return { kind: 'relationship', label: '1 Slot · Evelyn Departed · Halloway & Sal Open' };
          }
          if (clock.evelynLastNight) {
            return { kind: 'relationship', label: '1 Slot · Last Night for Evelyn Park · Contacts' };
          }
          return { kind: 'relationship', label: '1 Slot · Evelyn (Evening 1–2) · Halloway & Sal' };
        },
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
