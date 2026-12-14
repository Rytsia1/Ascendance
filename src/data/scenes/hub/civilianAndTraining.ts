import type { SceneNode } from '../../../types/scene';
import { addSkill, fairAdd, healHp } from '../../../engine/stats';
import { spendHubSlot } from './helpers';

export const HUB_CIVILIAN_TRAINING_SCENES: Record<string, SceneNode> = {
  // --- DAY JOB & RENT ---
  hub_day_job: {
    id: 'hub_day_job',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Civilian Life',
    heading: 'Civilian Identity & Finances',
    paragraphs: (s) => [
      `Occupation: ${s.civilian.occupationLabel} ($${s.civilian.monthlySalary}/mo salary) · Apartment: ${s.civilian.apartment}.`,
      `Current assignment: ${s.civilian.workProjectName} (${s.civilian.workProgress}% complete). Monthly Rent ($${s.civilian.monthlyRent}): ${s.civilian.rentPaid ? 'PAID' : 'DUE'}.`,
    ],
    choices: [
      {
        id: 'job_work_shift',
        label: (s) =>
          s.cheatAutoFinishWork
            ? 'Pull a superhuman all-nighter to finish your work project immediately (100% + $1,200 bonus!).'
            : 'Put in a focused evening shift on your work assignment (+45% progress + $950 paycheck advance).',
        visible: (s) => s.hubSlotsRemaining > 0 && s.civilian.workProgress < 100,
        hint: { kind: 'cost', label: '1 Slot · +$950 & Work Progress' },
        effect: (s) => {
          spendHubSlot(s, 'day_job');
          const gain = s.cheatAutoFinishWork ? 100 : s.attributes.intelligence >= 25 ? 80 : 45;
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + gain);
          const pay = s.civilian.workProgress >= 100 ? 1200 : 950;
          s.money += pay;
          s.relationships.marcusChen = fairAdd(s.relationships.marcusChen, 8);
          s.narrativeFeed.push(
            `Work assignment reached ${s.civilian.workProgress}%! You receive $${pay} and keep your civilian cover spotless.`,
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
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- TRAINING ---
  hub_train: {
    id: 'hub_train',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Training',
    heading: 'Hone Your Edge',
    paragraphs: (s) => [
      'Superpowers alone won’t keep you upright against trained operatives. Where will you drill tonight?',
      s.powers.hasEnhancedLearning
        ? 'Your Enhanced Learning power doubles all skill gains from training!'
        : 'Tip: Training costs 1 Action Slot and permanently improves your skills.',
    ],
    choices: [
      {
        id: 'train_fighting',
        label: 'Spar at Beltrand’s Underground Martial Arts Gym ($100 — Fighting +12).',
        selectable: (s) => s.money >= 100,
        disabledReason: 'Needs $100 gym fee.',
        hint: { kind: 'skill', label: '1 Slot · Fighting +12 (x2 w/ Enhanced Learning)' },
        effect: (s) => {
          s.money -= 100;
          spendHubSlot(s, 'train_fighting');
          const gained = addSkill(s, 'fighting', 12);
          s.narrativeFeed.push(
            `Intense sparring paid off: Fighting +${gained} (now ${s.skills.fighting}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'train_marksmanship',
        label: 'Drill accuracy at the Midtown Tactical Range & Darts Bar ($75 — Marksmanship +12).',
        selectable: (s) => s.money >= 75,
        disabledReason: 'Needs $75 range fee.',
        hint: { kind: 'skill', label: '1 Slot · Marksmanship +12 (x2 w/ Enhanced Learning)' },
        effect: (s) => {
          s.money -= 75;
          spendHubSlot(s, 'train_marksmanship');
          const gained = addSkill(s, 'marksmanship', 12);
          s.narrativeFeed.push(
            `Sharp range drills paid off: Marksmanship +${gained} (now ${s.skills.marksmanship}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'train_tech_medical',
        label: 'Study late at the Metro Polytechnic Archive (Free — Engineering +8, First Aid +8, Journalism +8).',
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
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- CLINIC ---
  hub_clinic: {
    id: 'hub_clinic',
    chapterNumber: 1,
    chapterTitle: 'Downtime: St. Jude Clinic',
    heading: 'St. Jude Night Clinic',
    paragraphs: (s) => [
      `An underground-friendly trauma nurse inspects your bruises without asking how you got them. Current health: ${s.hp}/${s.maxHp} HP.`,
    ],
    choices: [
      {
        id: 'clinic_heal',
        label: 'Pay $250 for full trauma patching and stabilizers (Restores 100% HP).',
        selectable: (s) => s.money >= 250,
        disabledReason: 'Needs $250.',
        effect: (s) => {
          s.money -= 250;
          const healed = healHp(s, s.maxHp);
          s.narrativeFeed.push(`Full medical recovery (+${healed} HP; now ${s.hp}/${s.maxHp}).`);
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
