import type { SceneNode } from '../../../types/scene';
import { addAttribute, addSkill, fairAdd, healHp } from '../../../engine/stats';
import { getHubTimeSnapshot } from '../../../engine/hubTime';
import { getOriginConditioningFocus } from './activities';
import { spendHubSlot } from './helpers';

export const HUB_CIVILIAN_TRAINING_SCENES: Record<string, SceneNode> = {
  // --- DAY JOB & RENT ---
  hub_day_job: {
    id: 'hub_day_job',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Civilian Life',
    heading: 'Civilian Identity & Finances',
    paragraphs: (s) => {
      const clock = getHubTimeSnapshot(s);
      const lines = [
        `Employer: Lakeshore Development & Infrastructure (LDI) · Role: ${s.civilian.occupationLabel} ($${s.civilian.monthlySalary}/mo salary) · Home: ${s.civilian.apartment}.`,
        `Current assignment: ${s.civilian.workProjectName} (${s.civilian.workProgress}% complete). Keeping your numbers above Jessica Penrose’s strict cutoff—and giving Mattias Cole no fresh ammunition with HR—keeps your civilian cover intact. Monthly Rent ($${s.civilian.monthlyRent}): ${s.civilian.rentPaid ? 'PAID' : 'DUE'}.`,
      ];
      if (s.civilian.workStatus === 'on_leave') {
        lines.push(
          'HR Status: Administrative leave without pay pending the Calloway Building review. Your LDI badge is deactivated and payroll is frozen.',
        );
      } else if (clock.ldiDeadlineUrgent) {
        lines.push(
          'Urgent HR Note: Catherine Silvestri flagged your file after two evenings away from your desk—Jessica Penrose expects visible progress by Monday morning.',
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'job_work_shift',
        label: (s) =>
          s.cheatAutoFinishWork
            ? 'Pull a focused all-nighter to finish your work assignment immediately (100% + $1,200 bonus!).'
            : 'Put in an extra evening shift on your work assignment (+45% progress + $950 paycheck advance).',
        visible: (s) => s.hubSlotsRemaining > 0 && s.civilian.workProgress < 100,
        selectable: (s) => s.civilian.workStatus !== 'on_leave',
        disabledReason: 'Administrative leave — LDI badge deactivated pending the Calloway review.',
        hint: { kind: 'cost', label: '1 Slot · +$950 & Work Progress' },
        effect: (s) => {
          spendHubSlot(s, 'day_job');
          const gain = s.cheatAutoFinishWork ? 100 : s.attributes.intelligence >= 25 ? 80 : 45;
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + gain);
          const pay = s.civilian.workProgress >= 100 ? 1200 : 950;
          s.money += pay;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 3);
          s.narrativeFeed.push(
            `Work assignment reached ${s.civilian.workProgress}%! You collect $${pay} and keep your civilian cover airtight.`,
          );
        },
        nextSceneId: 'hub_day_job',
      },
      {
        id: 'job_pay_rent',
        label: (s) => `Pay your monthly apartment rent ($${s.civilian.monthlyRent}).`,
        visible: (s) => !s.civilian.rentPaid,
        selectable: (s) => s.money >= s.civilian.monthlyRent,
        disabledReason: (s) => `Needs $${s.civilian.monthlyRent} (you have $${s.money}).`,
        hint: { kind: 'cost', label: 'Free Action · Clears Rent Obligation' },
        effect: (s) => {
          s.money -= s.civilian.monthlyRent;
          s.civilian.rentPaid = true;
          s.narrativeFeed.push(
            `Paid $${s.civilian.monthlyRent} rent on your ${s.civilian.apartment}.`,
          );
        },
        nextSceneId: 'hub_day_job',
      },
      {
        id: 'job_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- TRAINING ---
  hub_train: {
    id: 'hub_train',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Training',
    heading: 'Hone Your Edge',
    paragraphs: (s) => [
      'A Magliblirium awakening gives you raw power—not discipline. Where will you drill tonight in Fairfield City?',
      s.powers.hasEnhancedLearning
        ? 'Your Enhanced Learning ability doubles all skill gains from training—though every night spent drilling is a night Fairfield’s people and trails move on without you.'
        : 'Tip: Training costs 1 Action Slot and permanently improves your skills—while advancing the evening across Fairfield City.',
    ],
    choices: [
      {
        id: 'train_power_conditioning',
        label: (s) => {
          const focus = getOriginConditioningFocus(s.powerOrigin);
          return `Push your awakened powers in private midnight drills (${focus.label} — once per Downtime cycle).`;
        },
        visible: (s) => !s.flags[`hub_conditioned_cycle_${s.hubCycle}`],
        hint: (s) => ({
          kind: 'power',
          label: `1 Slot · Free · ${getOriginConditioningFocus(s.powerOrigin).label}`,
        }),
        effect: (s) => {
          spendHubSlot(s, 'train_power_conditioning');
          const focus = getOriginConditioningFocus(s.powerOrigin);
          s.flags[`hub_conditioned_cycle_${s.hubCycle}`] = true;
          addAttribute(s, focus.attr, 4);
          s.narrativeFeed.push(`${focus.vignette} (${focus.label}!)`);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'train_fighting',
        label: 'Spar at Fairfield Southside Boxing & MMA Club ($100 — Fighting +12).',
        selectable: (s) => s.money >= 100,
        disabledReason: 'Needs $100 gym fee.',
        hint: { kind: 'skill', label: '1 Slot · Fighting +12 (x2 w/ Enhanced Learning)' },
        effect: (s) => {
          s.money -= 100;
          spendHubSlot(s, 'train_fighting');
          const gained = addSkill(s, 'fighting', 12);
          s.narrativeFeed.push(
            `Sweat stings under the canvas lights as an ex-Golden Gloves coach drills your footwork and counter-timing through six brutal rounds: Fighting +${gained} (now ${s.skills.fighting}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'train_marksmanship',
        label: 'Drill accuracy at Lakefront Indoor Tactical Range ($75 — Marksmanship +12).',
        selectable: (s) => s.money >= 75,
        disabledReason: 'Needs $75 range fee.',
        hint: { kind: 'skill', label: '1 Slot · Marksmanship +12 (x2 w/ Enhanced Learning)' },
        effect: (s) => {
          s.money -= 75;
          spendHubSlot(s, 'train_marksmanship');
          const gained = addSkill(s, 'marksmanship', 12);
          s.narrativeFeed.push(
            `Breath steady, sight picture locked across moving lane targets until every grouping tightens to a silver dollar: Marksmanship +${gained} (now ${s.skills.marksmanship}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'train_tech_medical',
        label: 'Study late at Fairfield Central Public Library & Archive (Free — Engineering +8, First Aid +8, Journalism +8).',
        hint: { kind: 'skill', label: '1 Slot · Free Multi-Skill Study' },
        effect: (s) => {
          spendHubSlot(s, 'train_study');
          const e = addSkill(s, 'engineering', 8);
          const f = addSkill(s, 'firstAid', 8);
          const j = addSkill(s, 'journalism', 8);
          s.narrativeFeed.push(
            `Late-night study boosted Engineering +${e}, First Aid +${f}, and Journalism +${j}!`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'train_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- CLINIC ---
  hub_clinic: {
    id: 'hub_clinic',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Mercy Corner Clinic',
    heading: 'Mercy Corner Night Clinic',
    paragraphs: (s) => [
      `Nadia Reyes—a former senior ER nurse who walked away from hospital bureaucracy—runs this quiet off-the-books night clinic near South Docks. She stitches bruises and sets ribs without filing police reports, under one blunt rule: leave your fights at the curb. Current health: ${s.hp}/${s.maxHp} HP.`,
    ],
    choices: [
      {
        id: 'clinic_heal',
        label: 'Pay $250 for full trauma patching and IV treatment from Nadia (Restores 100% HP).',
        selectable: (s) => s.money >= 250,
        disabledReason: 'Needs $250.',
        effect: (s) => {
          s.money -= 250;
          const healed = healHp(s, s.maxHp);
          s.narrativeFeed.push(
            `Nadia stitches and patches you up without asking a single name (+${healed} HP; now ${s.hp}/${s.maxHp}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'clinic_self_aid',
        label: 'Treat your own injuries using First Aid (Requires First Aid 25+).',
        visible: (s) => s.skills.firstAid >= 25,
        effect: (s) => {
          const healed = healHp(s, Math.round(s.maxHp * 0.6));
          s.narrativeFeed.push(`Self-triage restored +${healed} HP for free.`);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'clinic_back',
        label: 'Leave without treatment.',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
