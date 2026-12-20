import type { SceneNode } from '../../../types/scene';
import { addAttribute, addSkill, fairAdd, healHp } from '../../../engine/stats';
import { getHubTimeSnapshot } from '../../../engine/hubTime';
import { getOriginConditioningFocus } from './activities';
import { spendActivePhaseSlot, spendHubSlot } from './helpers';

export const HUB_CIVILIAN_TRAINING_SCENES: Record<string, SceneNode> = {
  // --- DAY JOB & RENT ---
  hub_day_job: {
    id: 'hub_day_job',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Civilian Life',
    heading: 'Civilian Identity & Finances',
    paragraphs: (s) => {
      const clock = getHubTimeSnapshot(s);
      const arrears = s.civilian.rentArrears ?? 0;
      const lines = [
        `Employer: Lakeshore Development & Infrastructure (LDI) · Role: ${s.civilian.occupationLabel} ($${s.civilian.monthlySalary}/mo salary) · Home: ${s.civilian.apartment}.`,
        `Current assignment: ${s.civilian.workProjectName} (${s.civilian.workProgress}% complete). Keeping your numbers above Jessica Penrose’s strict cutoff—and giving Mattias Cole no fresh ammunition with HR—keeps your civilian cover intact. Monthly Rent ($${s.civilian.monthlyRent}): ${s.civilian.rentPaid ? 'PAID' : 'DUE'}${arrears > 0 ? ` · Rent Arrears: $${arrears.toLocaleString()}` : ''}.`,
      ];
      if (s.civilian.baitoJob) {
        lines.push(`Part-Time Side Job: ${s.civilian.baitoJob}.`);
      }
      if (s.civilian.workStatus === 'on_leave') {
        lines.push(
          'HR Status: Administrative leave without pay pending the Calloway Building review. Your LDI badge is deactivated and payroll is frozen—picking up a Fairfield part-time shift ("baito") can still keep rent and groceries covered.',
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
          spendActivePhaseSlot(s, 'day_job');
          const gain = s.cheatAutoFinishWork ? 100 : s.attributes.intelligence >= 25 ? 80 : 45;
          s.civilian.workProgress = Math.min(100, s.civilian.workProgress + gain);
          const pay = s.civilian.workProgress >= 100 ? 1200 : 950;
          s.money += pay;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 3);
          s.narrativeFeed.push(
            `Work assignment reached ${s.civilian.workProgress}%! You collect $${pay} and keep your civilian cover airtight.`,
          );
        },
        nextSceneId: 'hub_main',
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
        nextSceneId: 'hub_main',
      },
      {
        id: 'job_pay_arrears',
        label: (s) =>
          `Clear your overdue rent arrears ($${(s.civilian.rentArrears ?? 0).toLocaleString()}).`,
        visible: (s) => (s.civilian.rentArrears ?? 0) > 0,
        selectable: (s) => s.money >= (s.civilian.rentArrears ?? 0),
        disabledReason: (s) =>
          `Needs $${(s.civilian.rentArrears ?? 0).toLocaleString()} (you have $${s.money.toLocaleString()}).`,
        effect: (s) => {
          const owed = s.civilian.rentArrears ?? 0;
          s.money -= owed;
          s.civilian.rentArrears = 0;
          s.narrativeFeed.push(
            `Cleared $${owed.toLocaleString()} in overdue rent arrears—your landlord tears up the late notice.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'baito_diner_cook',
        label:
          'Part-Time Shift: Night line cook at Lakefront Diner (+$260 & free hot meal restoring +8 HP).',
        visible: (s) => s.hubSlotsRemaining > 0,
        effect: (s) => {
          spendActivePhaseSlot(s, 'baito_shift');
          s.money += 260;
          s.civilian.baitoJob = 'Lakefront Diner Line Cook';
          s.flags['worked_baito_shift'] = true;
          const healed = healHp(s, 8);
          s.narrativeFeed.push(
            `You sling hash and grill melts through the late rush at Lakefront Diner, pocketing $260 and a hot plate on the house${healed > 0 ? ` (+${healed} HP)` : ''}.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'baito_barista',
        label: 'Part-Time Shift: Late-night barista at Old Ward Coffee Roasters (+$240 & Charismatic +3).',
        visible: (s) => s.hubSlotsRemaining > 0,
        effect: (s) => {
          spendActivePhaseSlot(s, 'baito_shift');
          s.money += 240;
          s.civilian.baitoJob = 'Old Ward Night Barista';
          s.flags['worked_baito_shift'] = true;
          s.personality.charismatic = fairAdd(s.personality.charismatic, 3);
          s.narrativeFeed.push(
            'You pull espresso shots for night-shift nurses and tired journalists, earning $240 and easy conversation across the counter.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'baito_freight_loader',
        label: 'Part-Time Shift: Overnight freight loader at East Rail Depot (+$310, heavy lifting).',
        visible: (s) => s.hubSlotsRemaining > 0,
        effect: (s) => {
          spendActivePhaseSlot(s, 'baito_shift');
          s.money += 310;
          s.civilian.baitoJob = 'East Rail Freight Loader';
          s.flags['worked_baito_shift'] = true;
          s.narrativeFeed.push(
            'You haul palletized crates under halogen bay lamps until your shoulders burn—honest cash in hand ($310) with zero questions asked.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'baito_bartender',
        label:
          'Part-Time Shift: Cover the taps at Midtown Taproom (+$280 plus tips scaled by Charisma).',
        visible: (s) => s.hubSlotsRemaining > 0,
        effect: (s) => {
          spendActivePhaseSlot(s, 'baito_shift');
          const tips = Math.round((s.personality.charismatic / 100) * 120);
          const totalPay = 280 + tips;
          s.money += totalPay;
          s.civilian.baitoJob = 'Midtown Taproom Bartender';
          s.flags['worked_baito_shift'] = true;
          s.narrativeFeed.push(
            `You keep glasses full and bar fights quiet until last call, walking out with $280 in wages plus $${tips} in cash tips ($${totalPay} total).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'baito_express_clerk',
        label: 'Part-Time Shift: Graveyard clerk at Hollis Corner Express (+$210 & First Aid +3).',
        visible: (s) => s.hubSlotsRemaining > 0,
        effect: (s) => {
          spendActivePhaseSlot(s, 'baito_shift');
          s.money += 210;
          s.civilian.baitoJob = 'Hollis Express Night Clerk';
          s.flags['worked_baito_shift'] = true;
          const fa = addSkill(s, 'firstAid', 3);
          s.narrativeFeed.push(
            `Between stocking shelves and patching up a neighborhood bike courier’s scraped elbow behind the register, you earn $210 (First Aid +${fa}).`,
          );
        },
        nextSceneId: 'hub_main',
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
        id: 'train_beltrand_gym',
        label: 'Visit Coach Beltrand’s Southside Gym (Group $30 / Private $150 + Fighting mastery).',
        hint: { kind: 'skill', label: 'Fighting' },
        nextSceneId: 'hub_gym_beltrand',
      },
      {
        id: 'train_self_study_menu',
        label: 'Focused 6-Skill Self-Study at Central Archive (Pick any skill +14; +4 INT every 2 sessions).',
        hint: { kind: 'skill', label: 'INT, Engineering, Law, First Aid, Journalism' },
        nextSceneId: 'hub_self_study',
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
    paragraphs: (s) => {
      const visits = s.civilian.clinicVisits ?? 0;
      const critical = s.hp / Math.max(1, s.maxHp) <= 0.1;
      const lines = [
        `Nadia Reyes—a former senior ER nurse who walked away from hospital bureaucracy—runs this quiet off-the-books night clinic near South Docks. She stitches bruises and sets ribs under one blunt rule: leave your fights at the curb. Current health: ${s.hp}/${s.maxHp} HP (Previous clinic visits: ${visits}).`,
      ];
      if (critical) {
        lines.push(
          'Nadia takes one look at your pale face and blood-soaked coat and waves away the clipboard: "Sit down right now—no charge for stopping someone from bleeding out on my floor."',
        );
      } else if (visits >= 2) {
        lines.push(
          'Nadia’s gaze lingers on the fresh bruising over old stitch lines. Her jaw tightens. "This is getting out of hand—blunt trauma like this doesn’t come from factory shifts. Keep showing up like this and I’m legally required to notify Precinct One."',
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'clinic_emergency_waiver',
        label: 'Accept Nadia’s free emergency stabilization (Critical HP ≤ 10% — Restores 50% HP free).',
        visible: (s) => s.hp / Math.max(1, s.maxHp) <= 0.1,
        effect: (s) => {
          s.civilian.clinicVisits = (s.civilian.clinicVisits ?? 0) + 1;
          const healed = healHp(s, Math.ceil(s.maxHp * 0.5));
          s.narrativeFeed.push(
            `Nadia works fast with pressure dressings and saline without charging a dime (+${healed} HP; now ${s.hp}/${s.maxHp}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'clinic_basic_patch',
        label: 'Pay $150 for basic stitches, splints, and antiseptic dressing (Restores 50% HP).',
        selectable: (s) => s.money >= 150,
        disabledReason: 'Needs $150.',
        effect: (s) => {
          s.money -= 150;
          s.civilian.clinicVisits = (s.civilian.clinicVisits ?? 0) + 1;
          const healed = healHp(s, Math.ceil(s.maxHp * 0.5));
          if (s.civilian.clinicVisits >= 3) {
            s.flags['clinic_police_suspicion'] = true;
            s.narrativeFeed.push(
              `Nadia patches you up (+${healed} HP; now ${s.hp}/${s.maxHp}), then quietly notes your recurring trauma patterns in her intake log—warning she may have to alert Fairfield PD next time.`,
            );
          } else {
            s.narrativeFeed.push(
              `Nadia cleans and stitches the worst of it quickly (+${healed} HP; now ${s.hp}/${s.maxHp}).`,
            );
          }
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'clinic_heal',
        label: 'Pay $350 for full trauma patching and IV recovery from Nadia (Restores 100% HP).',
        selectable: (s) => s.money >= 350,
        disabledReason: 'Needs $350.',
        effect: (s) => {
          s.money -= 350;
          s.civilian.clinicVisits = (s.civilian.clinicVisits ?? 0) + 1;
          const healed = healHp(s, s.maxHp);
          if (s.civilian.clinicVisits >= 3) {
            s.flags['clinic_police_suspicion'] = true;
            s.narrativeFeed.push(
              `Nadia completes full IV and trauma care (+${healed} HP; now ${s.hp}/${s.maxHp}), but tells you flatly that repeated superhuman-grade injuries leave her no choice but to flag Precinct One if you return again.`,
            );
          } else {
            s.narrativeFeed.push(
              `Nadia stitches and patches you up without asking a single name (+${healed} HP; now ${s.hp}/${s.maxHp}).`,
            );
          }
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'clinic_emotion_bypass',
        label:
          'Use Emotion Manipulation to calm Nadia’s suspicion and persuade her to treat you off the books for free (Restores 100% HP).',
        visible: (s) => s.powers.hasEmotionManipulation,
        effect: (s) => {
          const healed = healHp(s, s.maxHp);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -4);
          s.personality.kind = fairAdd(s.personality.kind, -3);
          s.narrativeFeed.push(
            `A soft wave of calm washes over Nadia’s fatigue; she sets down her clipboard, patches every injury without charge (+${healed} HP), and never logs your visit.`,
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
