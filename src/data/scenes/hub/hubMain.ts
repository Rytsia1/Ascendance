import type { SceneNode } from '../../../types/scene';
import { getLivingFamilyMembers } from '../../../engine/stats';
import { getHubTimeSnapshot } from '../../../engine/hubTime';
import { canAccessOfficialContact } from '../../../engine/alignment';
import { ensureCasinoState, isCasinoUnlocked } from '../../../engine/socialEngine';

export const HUB_MAIN_SCENES: Record<string, SceneNode> = {
  hub_main: {
    id: 'hub_main',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Act I Interlude: Fairfield City Hub',
    isCheckpoint: true,
    heading: (s) => {
      const clock = getHubTimeSnapshot(s);
      return `Fairfield City — ${clock.phaseTitle} (${s.hubSlotsRemaining} ${s.hubSlotsRemaining === 1 ? 'Night' : 'Nights'} Remaining)`;
    },
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const clock = getHubTimeSnapshot(s);
      const isHub2 = clock.isHub2;
      const isDay = clock.timeOfDay === 'day' && s.hubSlotsRemaining > 0;
      const lines = [
        isDay
          ? isHub2
            ? `Cold winter daylight filters over ${s.civilian.apartment} after the Midtown fallout. Daytime is yours for rest, conditioning, study, part-time shifts, or seeing people you trust before nightfall settles over Fairfield. Funds: $${s.money.toLocaleString()} · HP: ${s.hp}/${s.maxHp} · Parts: ${s.resourcePoints} RP.`
            : `Pale winter daylight spills across ${s.civilian.apartment}. Before dusk pulls you back onto East Rail’s streets, you have the afternoon to train, study, work a shift, rest, or spend unmasked time with people who matter. Funds: $${s.money.toLocaleString()} · HP: ${s.hp}/${s.maxHp} · Parts: ${s.resourcePoints} RP.`
          : isHub2
            ? `Night settles over Fairfield City amid the aftershocks of Calloway Building and Great Lakes Trust. You have $${s.money.toLocaleString()} on hand, ${s.hp}/${s.maxHp} HP, and ${s.resourcePoints} Workshop Resource Points.`
            : `Dusk settles over ${s.civilian.apartment} in Fairfield City. You have $${s.money.toLocaleString()} on hand, ${s.hp}/${s.maxHp} HP, and ${s.resourcePoints} Workshop Resource Points.`,
      ];

      if (isHub2) {
        lines.push(
          'Your LDI badge remains deactivated pending the Calloway review, and 412 Hollis sits red-tagged—leaving your days and nights yours to build leverage, sharpen powers, tend relationships, or prepare for what hits Fairfield next.',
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
          `Your landlord’s reminder sits on the counter ($${s.civilian.monthlyRent} rent due${(s.civilian.rentArrears ?? 0) > 0 ? ` · Arrears: $${(s.civilian.rentArrears ?? 0).toLocaleString()}` : ''}), and your ${s.civilian.workProjectName} is currently at ${s.civilian.workProgress}%.`,
        );
      } else {
        lines.push(
          `Your rent is paid in full, and your ${s.civilian.workProjectName} stands at ${s.civilian.workProgress}%.`,
        );
      }

      if (living.length > 0 && !isHub2) {
        if (clock.familyDinnerMissed && !s.flags['visited_family_hub']) {
          lines.push(
            `An unread text from ${living[0].firstName} sits at the top of your screen—you already missed Saturday’s family dinner while running Fairfield’s streets. Showing up won’t turn the clock back, though it might soften the distance.`,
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
          'Your ribs still ache from the streets. Stopping by Mercy Corner Clinic—or resting through the afternoon—will keep you sharp.',
        );
      }

      if (s.hubSlotsRemaining === 0) {
        lines.push(
          isHub2
            ? 'Your post-Midtown days and nights have passed. Whenever you are ready, return to the Chapter 3 summary or keep refining gear at Ironworks Armory and your Workshop.'
            : 'Your downtime cycle has concluded. Whenever you are ready, wrap up Chapter 1 to review your emergent path and prepare for what hits Fairfield next.',
        );
      } else if (isDay) {
        lines.push(
          'Daytime Cycle: Pick one Daytime activity to advance cleanly into Nighttime—or stop by Ironworks Armory, your Workshop, or Mercy Corner Clinic for free.',
        );
      } else {
        lines.push(
          'Nighttime Cycle: Every evening you spend in one corner of Fairfield advances the city clock into tomorrow morning. (Armory, Clinic, Workshop purchases, and paying rent remain free.)',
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

      // --- DAYTIME-SPECIFIC CHOICES ---
      {
        id: 'hub_opt_daytime_off',
        label:
          'Day-Off Conditioning & Rest (Endurance Jog, Deep Rest, Meditation, Yoga, or Super-Strength Drills).',
        visible: (s) => s.hubSlotsRemaining > 0 && (s.hubTimeOfDay ?? 'night') === 'day',
        hint: { kind: 'stat', label: 'END, PSY, STR' },
        nextSceneId: 'hub_daytime_off',
      },
      {
        id: 'hub_opt_wait_night',
        label: 'Rest quietly until dusk and move straight into Fairfield’s Nighttime operations.',
        visible: (s) => s.hubSlotsRemaining > 0 && (s.hubTimeOfDay ?? 'night') === 'day',
        effect: (s) => {
          s.hubTimeOfDay = 'night';
          s.narrativeFeed.push(
            'Shadows lengthen across the lakefront as Fairfield’s streetlights flicker awake.',
          );
        },
        nextSceneId: 'hub_main',
      },

      // --- SHARED DAY & NIGHT SOCIAL / DATES / DEEP CHATS ---
      {
        id: 'hub_opt_dates',
        label: 'Spend time with friends, go on a casual date, or hold a Deep Conversation.',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'relationship', label: 'Friends, Casual Dates & Deep Chats' },
        nextSceneId: 'hub_dates_menu',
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
        hint: { kind: 'relationship', label: 'Family Bonds & Rest' },
        nextSceneId: 'hub_family',
      },

      // --- NIGHTTIME-ONLY STREET / UNDERWORLD / DREAM / CASINO CHOICES ---
      {
        id: 'hub_opt_dream_world',
        label:
          'Enter the Dream World — slip into the sleeping minds of people or rivals you’ve met in Fairfield.',
        visible: (s) =>
          s.hubSlotsRemaining > 0 &&
          (s.hubTimeOfDay ?? 'night') === 'night' &&
          s.powers.hasDreamManipulation,
        hint: { kind: 'power', label: 'Dream Manipulation' },
        nextSceneId: 'hub_dream_world',
      },
      {
        id: 'hub_opt_casino',
        label: (s) => {
          const casino = ensureCasinoState(s);
          return casino.banned
            ? 'Fairfield Casino & Backroom Dice Den (Permanently Banned by Security).'
            : 'Visit Fairfield Casino & Backroom Dice Den (Roulette, Dice & optional power-cheating).';
        },
        visible: (s) =>
          s.hubSlotsRemaining > 0 &&
          (s.hubTimeOfDay ?? 'night') === 'night' &&
          isCasinoUnlocked(s),
        selectable: (s) => !ensureCasinoState(s).banned,
        disabledReason: 'Security flagged your face on CCTV — you are permanently banned.',
        nextSceneId: 'hub_casino',
      },
      {
        id: 'hub_opt_manage_ops',
        label: (s) =>
          s.syndicate.mode === 'syndicate'
            ? `Manage your ${s.syndicate.operationType} (collect cut, upgrade crew${s.flags['ch3_cash_hot'] && !s.flags['ch3_cash_laundered'] ? ', or launder hot bank cash' : ''}).`
            : `Coordinate your ${s.syndicate.operationType} (gather merchant support & upgrade relay network).`,
        visible: (s) =>
          s.hubSlotsRemaining > 0 &&
          (s.hubTimeOfDay ?? 'night') === 'night' &&
          s.syndicate.active,
        nextSceneId: 'hub_manage_ops',
      },
      {
        id: 'hub_opt_fight_club',
        label:
          'Hit the South Docks Boiler-Room Fight Club (optional underground combat for $650 purse & Fighting +10).',
        visible: (s) => s.hubSlotsRemaining > 0 && (s.hubTimeOfDay ?? 'night') === 'night',
        hint: { kind: 'skill', label: 'Fighting' },
        nextSceneId: 'hub_fight_club',
      },
      {
        id: 'hub_opt_darts_bar',
        label: 'Drop by Lakefront Darts Bar (practice aim or play cash darts challenges).',
        visible: (s) => s.hubSlotsRemaining > 0 && (s.hubTimeOfDay ?? 'night') === 'night',
        hint: { kind: 'skill', label: 'Marksmanship' },
        nextSceneId: 'hub_darts_bar',
      },
      {
        id: 'hub_opt_investigate',
        label: (s) =>
          s.powers.hasDreamManipulation
            ? 'Investigate East Rail leads (Dream-Walk, Telepathy, Mind Control, Forensics).'
            : 'Investigate East Rail leads (Telepathy, Mind Control, Emotion, Forensic & Technical Sweep).',
        visible: (s) => s.hubSlotsRemaining > 0 && (s.hubTimeOfDay ?? 'night') === 'night',
        hint: { kind: 'power', label: 'Investigation' },
        nextSceneId: 'hub_investigate',
      },
      {
        id: 'hub_opt_patrol',
        label: 'Patrol East Rail & South Docks after dark to curb Ironjacks street crews.',
        visible: (s) => s.hubSlotsRemaining > 0 && (s.hubTimeOfDay ?? 'night') === 'night',
        nextSceneId: 'hub_patrol',
      },
      {
        id: 'hub_opt_heist',
        label: 'Hit an Ironjacks smuggler lockup near the rail yards for dirty cash and salvage.',
        visible: (s) => s.hubSlotsRemaining > 0 && (s.hubTimeOfDay ?? 'night') === 'night',
        nextSceneId: 'hub_heist',
      },
      {
        id: 'hub_opt_operations',
        label: (s) =>
          s.alignmentPath === 'villain'
            ? 'Claim South Docks turf and build your own Criminal Crew (weekly cash & muscle).'
            : 'Organize a Fairfield Civic Watch & Tip Network (community intel & support).',
        visible: (s) =>
          s.hubSlotsRemaining > 0 &&
          (s.hubTimeOfDay ?? 'night') === 'night' &&
          !s.syndicate.active,
        nextSceneId: 'hub_operations',
      },
      {
        id: 'hub_opt_social',
        label:
          'Meet a Fairfield City contact (Detective Halloway, Sal at South Docks, or Agent Evelyn Park).',
        visible: (s) => s.hubSlotsRemaining > 0 && (s.hubTimeOfDay ?? 'night') === 'night',
        nextSceneId: 'hub_social',
      },

      // --- SHARED DAY & NIGHT TRAINING / JOB / FREE STOPS ---
      {
        id: 'hub_opt_job',
        label: (s) =>
          `Tend to your civilian life (${s.civilian.occupationLabel} — work project ${s.civilian.workProgress}%, rent $${s.civilian.monthlyRent}, or part-time shifts).`,
        nextSceneId: 'hub_day_job',
      },
      {
        id: 'hub_opt_train',
        label: 'Train & Study (Beltrand’s Gym, Tactical Range, 6-Skill Self-Study, or Power Drills).',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'skill', label: 'Fighting, Marksmanship, Engineering, First Aid, Journalism, Law' },
        nextSceneId: 'hub_train',
      },
      {
        id: 'hub_opt_armory',
        label: 'Visit Ironworks Surplus & Armory for melee gear, firearms, Kevlar, or Med-Kits.',
        nextSceneId: 'hub_armory',
      },
      {
        id: 'hub_opt_workshop',
        label: 'Use your Apartment Workshop to buy/scavenge Resource Points, run R&D, and craft upgrades.',
        visible: (s) =>
          s.attributes.intelligence >= 15 || s.powerOrigin === 'inventor' || s.resourcePoints > 0,
        hint: { kind: 'skill', label: 'Engineering' },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'hub_opt_clinic',
        label: (s) =>
          `Visit Mercy Corner Clinic (Nadia Reyes) to restore your HP (${s.hp}/${s.maxHp}).`,
        visible: (s) => s.hp < s.maxHp,
        nextSceneId: 'hub_clinic',
      },
    ],
  },
};
