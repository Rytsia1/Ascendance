import type { GameState } from '../../types/gameState';
import type { SceneNode } from '../../types/scene';
import { ARMORY_ITEMS, CRAFTING_RECIPES } from '../gear';
import { buyArmoryItem, craftRecipe, establishSyndicateOrWatch } from '../../engine/hubEngine';
import { addSkill, applyDailyRegen, fairAdd, healHp } from '../../engine/stats';

function spendHubSlot(state: GameState, activityKey: string): void {
  state.hubSlotsRemaining = Math.max(0, state.hubSlotsRemaining - 1);
  if (!state.hubCompletedActivities.includes(activityKey)) {
    state.hubCompletedActivities.push(activityKey);
  }
  const regened = applyDailyRegen(state);
  if (regened > 0) {
    state.narrativeFeed.push(`Passive regeneration mended +${regened} HP.`);
  }
}

export const HUB_SCENES: Record<string, SceneNode> = {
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
        visible: (s) => s.attributes.intelligence >= 15 || s.powerOrigin === 'inventor' || s.resourcePoints > 0,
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

  // --- NIGHT PATROL (HERO / VIGILANTE) ---
  hub_patrol: {
    id: 'hub_patrol',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Night Patrol',
    heading: 'Neon District Patrol',
    paragraphs: (s) => [
      `You ${s.powers.propulsionVerb} along the sodium-lit avenues of the Neon District. Half an hour in, police scanners—and muffled shouting in an alley behind a pawn shop—catch your attention.`,
      'A hulking Obsidian Syndicate bruiser known as Chrome-Jaw is shaking down an elderly shopkeeper at gunpoint while two lookouts linger near the street corner.',
    ],
    choices: [
      {
        id: 'patrol_fight',
        label: 'Drop straight into the alley and take Chrome-Jaw down in combat!',
        hint: { kind: 'path', label: 'Combat · +$450 Reward, Public Trust +15, Fighting +5' },
        effect: (s) => {
          spendHubSlot(s, 'patrol');
        },
        nextSceneId: 'hub_patrol_combat',
      },
      {
        id: 'patrol_power_stealth',
        label: 'Use your powers (Invisibility / Telepathy / Mind Control / Stun) to neutralize him without a prolonged brawl.',
        visible: (s) =>
          Boolean(s.powers.invisibilityName) ||
          s.powers.hasTelepathy ||
          s.powers.hasMindControl ||
          Boolean(s.powers.stunName),
        hint: { kind: 'power', label: 'Clean Takedown · +$350, Public Trust +12' },
        effect: (s) => {
          spendHubSlot(s, 'patrol');
          s.money += 350;
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 12);
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 8);
          s.narrativeFeed.push(
            'You neutralize Chrome-Jaw effortlessly before he can fire a shot! Grateful merchants pass along $350 and tip you off about OmniCorp trucks rolling into Harbor Pier 9.',
          );
          s.flags['pier9_intel'] = true;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'patrol_back',
        label: 'Reconsider and return to the Hub menu.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_patrol_combat: {
    id: 'hub_patrol_combat',
    mode: 'combat',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Alley Clash',
    heading: 'Alley Clash — vs. Chrome-Jaw Enforcer',
    paragraphs: () => ['Chrome-Jaw spins around as you drop into the alley light!'],
    combat: {
      enemyId: 'street_raider',
      canSurrenderOrParley: false,
      victorySceneId: 'hub_patrol_win',
      defeatSceneId: 'hub_patrol_loss',
    },
  },

  hub_patrol_win: {
    id: 'hub_patrol_win',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Night Patrol',
    heading: 'Streets Safer Tonight',
    onEnter: (s) => {
      s.money += 450;
      addSkill(s, 'fighting', 5);
      s.factions.publicTrust = fairAdd(s.factions.publicTrust, 15);
      s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 10);
      s.flags['pier9_intel'] = true;
    },
    paragraphs: () => [
      'Chrome-Jaw crashes into a stack of crates and stays down. The lookouts scatter into the rain.',
      'The grateful shopkeeper presses a $450 thank-you envelope into your palm, and on Chrome-Jaw’s burner phone you find a shipment timestamp linking Obsidian gear smugglers to Harbor Pier 9!',
    ],
    choices: [{ id: 'patrol_win_return', label: 'Return to the City Hub.', nextSceneId: 'hub_main' }],
  },

  hub_patrol_loss: {
    id: 'hub_patrol_loss',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Night Patrol',
    heading: 'Tactical Retreat',
    onEnter: (s) => {
      s.hp = Math.max(6, Math.round(s.maxHp * 0.25));
    },
    paragraphs: () => [
      'Chrome-Jaw catches you with a vicious counter and ducks into a waiting getaway van as sirens wail nearby. The shopkeeper is unharmed, though you limp back to your apartment badly bruised.',
    ],
    choices: [{ id: 'patrol_loss_return', label: 'Return to the City Hub.', nextSceneId: 'hub_main' }],
  },

  // --- VILLAIN HEIST ---
  hub_heist: {
    id: 'hub_heist',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Midnight Heist',
    heading: 'OmniCorp Supply Depot Heist',
    paragraphs: () => [
      'An unmanned OmniCorp logistics annex on 4th Street houses payroll lockboxes and experimental Resonance hardware behind laser-grid shutters and armed private guards.',
    ],
    choices: [
      {
        id: 'heist_stealth_or_power',
        label: 'Bypass security using your powers or technical skill (Teleport, Invisibility, Mind Control, Flight, or Engineering 30+).',
        visible: (s) =>
          s.powers.hasTeleport ||
          Boolean(s.powers.invisibilityName) ||
          s.powers.hasMindControl ||
          s.powers.hasFlight ||
          s.skills.engineering >= 30,
        hint: { kind: 'power', label: 'Clean Heist · +$1,800 & +15 Resource Points' },
        effect: (s) => {
          spendHubSlot(s, 'heist');
          s.money += 1800;
          s.resourcePoints += 15;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 15);
          s.flags['pier9_intel'] = true;
          s.narrativeFeed.push(
            'Flawless heist! You ghost past every sensor, walking out with $1,800, 15 Resource Points, and Pier 9 security access codes.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'heist_smash',
        label: 'Smash straight through the reinforced loading door and intimidate the night guard!',
        hint: { kind: 'stat', label: 'STR / Aggressive · +$1,200 & +10 Resource Points' },
        effect: (s) => {
          spendHubSlot(s, 'heist');
          s.money += 1200;
          s.resourcePoints += 10;
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 18);
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, -12);
          s.narrativeFeed.push(
            'You rip the shutter off its tracks, send the terrified guard running, and haul away $1,200 plus 10 Resource Points!',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'heist_back',
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- SYNDICATE (VILLAIN) OR CIVIC WATCH (HERO/VIGILANTE) ---
  hub_operations: {
    id: 'hub_operations',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Operations Desk',
    heading: (s) =>
      s.alignmentPath === 'villain' ? 'Found Your Criminal Syndicate' : 'Organize a Civic Watch Network',
    paragraphs: (s) =>
      s.alignmentPath === 'villain'
        ? [
            'Lone wolves get hunted down by Vanguard squads. With Nyx’s introductions, you can claim your first territory in Neo-Metropolis—recruiting six loyal street enforcers, establishing a weekly income stream, and securing tactical backup for the Pier 9 raid.',
            'What criminal enterprise will anchor your rising empire?',
          ]
        : [
            'You cannot be everywhere in Neo-Metropolis at once. By uniting trusted local tipsters, bike couriers, and tech-savvy volunteers under an encrypted mesh channel, you can build a Civic Watch Network that funds gear and feeds you live tactical intel at Pier 9.',
            'How will you structure your network?',
          ],
    choices: [
      {
        id: 'op_gambling',
        label: 'Underground High-Stakes Gambling Network (run backroom tables with discreet protection).',
        visible: (s) => s.alignmentPath === 'villain',
        hint: { kind: 'path', label: '1 Slot · +$1,200 Income + 6 Enforcers + Pier 9 Assist' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.narrativeFeed.push(establishSyndicateOrWatch(s, 'syndicate', 'Underground Gambling Network'));
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_tech_smuggling',
        label: 'Black-Market Resonance Tech Smuggling (fence stolen corporate prototypes).',
        visible: (s) => s.alignmentPath === 'villain',
        hint: { kind: 'path', label: '1 Slot · +$1,200 Income + 6 Enforcers + 8 Resource Pts' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.resourcePoints += 8;
          s.narrativeFeed.push(establishSyndicateOrWatch(s, 'syndicate', 'Black-Market Tech Smuggling Ring'));
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_protection',
        label: 'District Protection Racket (displace rival gangs through sheer fear).',
        visible: (s) => s.alignmentPath === 'villain',
        hint: { kind: 'path', label: '1 Slot · +$1,200 Income + Aggressive +12 + Pier 9 Assist' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.narrativeFeed.push(establishSyndicateOrWatch(s, 'syndicate', 'Neon District Protection Racket'));
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_watch_mesh',
        label: 'Neighborhood Rapid-Alert Mesh (encrypted tip line for citizens and EMTs).',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'path', label: '1 Slot · +$400 Support + Public Trust +20 + Pier 9 Assist' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.narrativeFeed.push(establishSyndicateOrWatch(s, 'watch_network', 'Neighborhood Rapid-Alert Watch'));
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_watch_intel',
        label: 'Whistleblower & Hacker Collective (track OmniCorp convoys and black-site manifests).',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'path', label: '1 Slot · +$400 Support + Pier 9 Intel + Boss Assist' },
        effect: (s) => {
          spendHubSlot(s, 'operations');
          s.flags['pier9_intel'] = true;
          s.narrativeFeed.push(establishSyndicateOrWatch(s, 'watch_network', 'Whistleblower & Recon Collective'));
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'op_back',
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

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
          s.narrativeFeed.push(`Paid $${s.civilian.monthlyRent} rent on your ${s.civilian.apartment}.`);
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
          s.narrativeFeed.push(`Intense sparring paid off: Fighting +${gained} (now ${s.skills.fighting}).`);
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
          s.narrativeFeed.push(`Sharp range drills paid off: Marksmanship +${gained} (now ${s.skills.marksmanship}).`);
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

  // --- IRONWORKS ARMORY SHOP ---
  hub_armory: {
    id: 'hub_armory',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Ironworks Armory',
    heading: 'Ironworks Pawn & Armory',
    paragraphs: (s) => [
      `Neon tubes hum above walls lined with carbon blades, ballistic jackets, and locked firearm cabinets. Behind the counter stands ${s.dealerName}, a sharp-eyed attendant in a patched leather vest. "You’ve got $${s.money.toLocaleString()} burning a hole in your pocket? Let’s see what fits your style."`,
      `Current gear — Melee: ${s.meleeWeapon?.name ?? 'None'} | Ranged: ${s.rangedWeapon?.name ?? 'None'} | Armor: ${s.powers.armorStrength} | Firearms Permit: ${s.hasWeaponPermit ? 'Cleared' : 'Required for Guns'}.`,
    ],
    choices: [
      {
        id: 'armory_bribe',
        label: 'Slip $200 into the "permit processing" tip jar to unlock firearms without paperwork.',
        visible: (s) => !s.hasWeaponPermit,
        selectable: (s) => s.money >= 200,
        disabledReason: 'Needs $200.',
        hint: { kind: 'cost', label: '$200 · Unlocks Firearms' },
        effect: (s) => {
          s.money -= 200;
          s.hasWeaponPermit = true;
          s.relationships.armoryDealer = fairAdd(s.relationships.armoryDealer, 15);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -8);
          s.narrativeFeed.push(`${s.dealerName} winks and unlocks the firearm cabinet.`);
        },
        nextSceneId: 'hub_armory',
      },
      ...ARMORY_ITEMS.map((item) => ({
        id: `buy_${item.id}`,
        label: `Buy ${item.name} ($${item.price}) — ${item.description}`,
        selectable: (s: GameState) =>
          s.money >= item.price &&
          (!item.requiresPermit || s.hasWeaponPermit) &&
          !(item.category === 'armor' && (s.powers.hasArmorSuit || Boolean(s.flags['bought_kevlar']))),
        disabledReason: (s: GameState) => {
          if (item.requiresPermit && !s.hasWeaponPermit) return 'Requires Firearms Permit / $200 tip.';
          if (item.category === 'armor' && s.powers.hasArmorSuit) return 'Incompatible with Inventor Armor Suit.';
          if (item.category === 'armor' && s.flags['bought_kevlar']) return 'Already owned.';
          return `Needs $${item.price}.`;
        },
        effect: (s: GameState) => {
          const res = buyArmoryItem(s, item.id);
          s.narrativeFeed.push(res.message);
        },
        nextSceneId: 'hub_armory',
      })),
      {
        id: 'armory_back',
        label: 'Leave Ironworks Armory and return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- APARTMENT WORKSHOP & CRAFTING ---
  hub_workshop: {
    id: 'hub_workshop',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Workshop & Crafting',
    heading: 'Apartment Workshop & Prototype Bench',
    paragraphs: (s) => [
      `Soldering irons, oscilloscopes, and salvaged Resonance coils crowd your workbench. You have ${s.resourcePoints} Resource Points, $${s.money.toLocaleString()}, INT ${s.attributes.intelligence}, and Engineering ${s.skills.engineering}.`,
      'You can purchase Resource Points ($100 per point), scavenge parts across Neo-Metropolis (1 Action Slot), or fabricate upgrades directly.',
    ],
    choices: [
      {
        id: 'ws_buy_10',
        label: 'Order 10 Resource Points of high-grade components ($1,000).',
        selectable: (s) => s.money >= 1000,
        disabledReason: 'Needs $1,000.',
        hint: { kind: 'cost', label: 'Free Action · +10 Resource Points' },
        effect: (s) => {
          s.money -= 1000;
          s.resourcePoints += 10;
          s.narrativeFeed.push('Courier dropped off 10 Resource Points of workshop components (-$1,000).');
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'ws_buy_5',
        label: 'Order 5 Resource Points of electronic parts ($500).',
        selectable: (s) => s.money >= 500,
        disabledReason: 'Needs $500.',
        hint: { kind: 'cost', label: 'Free Action · +5 Resource Points' },
        effect: (s) => {
          s.money -= 500;
          s.resourcePoints += 5;
          s.narrativeFeed.push('Bought 5 Resource Points of workshop parts (-$500).');
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'ws_scavenge',
        label: 'Spend an evening scavenging industrial yards for Resonance salvage (+15 Resource Points).',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'skill', label: '1 Slot · Free +15 Resource Points & Engineering +5' },
        effect: (s) => {
          spendHubSlot(s, 'scavenge');
          const bonus = s.attributes.intelligence >= 30 || s.skills.engineering >= 30 ? 20 : 15;
          s.resourcePoints += bonus;
          addSkill(s, 'engineering', 5);
          s.narrativeFeed.push(`Scavenged +${bonus} Resource Points from abandoned harbor depots!`);
        },
        nextSceneId: 'hub_workshop',
      },
      ...CRAFTING_RECIPES.map((recipe) => ({
        id: `craft_${recipe.id}`,
        label: `Craft ${recipe.name} (${recipe.resourceCost} RP) — ${recipe.description}`,
        visible: (s: GameState) => recipe.isAvailable(s),
        selectable: (s: GameState) =>
          s.resourcePoints >= recipe.resourceCost &&
          s.attributes.intelligence >= recipe.minInt &&
          s.skills.engineering >= recipe.minEngineering,
        disabledReason: (s: GameState) => {
          if (s.attributes.intelligence < recipe.minInt) return `Requires INT ${recipe.minInt}+.`;
          if (s.skills.engineering < recipe.minEngineering) return `Requires Engineering ${recipe.minEngineering}+.`;
          return `Requires ${recipe.resourceCost} Resource Points.`;
        },
        effect: (s: GameState) => {
          const res = craftRecipe(s, recipe.id);
          s.narrativeFeed.push(res.message);
        },
        nextSceneId: 'hub_workshop',
      })),
      {
        id: 'ws_back',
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

  // --- SOCIAL & RELATIONSHIPS ---
  hub_social: {
    id: 'hub_social',
    chapterNumber: 1,
    chapterTitle: 'Downtime: Contacts & Bonds',
    heading: 'Meet a Contact in Neo-Metropolis',
    paragraphs: () => [
      'Allies can save your life when corporate assassins or Vanguard teams close in. Who will you meet tonight?',
    ],
    choices: [
      {
        id: 'social_elena',
        label: 'Meet Captain Elena Vance on a rain-washed precinct rooftop to trade Pier 9 intel.',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'relationship', label: '1 Slot · Elena +18 & Pier 9 Blueprint Intel' },
        effect: (s) => {
          spendHubSlot(s, 'social_elena');
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 18);
          s.flags['pier9_intel'] = true;
          s.flags['elena_backup'] = true;
          s.narrativeFeed.push(
            'Elena shares classified harbor patrol schedules and promises her squad will jam OmniCorp reinforcements when you strike Pier 9!',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_marcus',
        label: 'Grab late-night ramen with Marcus Chen and keep your humanity anchored.',
        hint: { kind: 'relationship', label: '1 Slot · Marcus +20, Kind +10, +15 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'social_marcus');
          s.relationships.marcusChen = fairAdd(s.relationships.marcusChen, 20);
          s.personality.kind = fairAdd(s.personality.kind, 10);
          const healed = healHp(s, 15);
          s.narrativeFeed.push(
            `An hour of laughter with Marcus steadies your nerves (+${healed} HP). Before parting, he slips you a rumor from his cousin at the docks about strange humming shipping containers on Pier 9.`,
          );
          s.flags['pier9_intel'] = true;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_nyx',
        label: 'Rendezvous with underworld fixer Nyx at the Velvet Static lounge.',
        hint: { kind: 'relationship', label: '1 Slot · Nyx +20, Pier 9 Keycard & +$300 tip' },
        effect: (s) => {
          spendHubSlot(s, 'social_nyx');
          s.relationships.nyx = fairAdd(s.relationships.nyx, 20);
          s.flags['pier9_intel'] = true;
          s.flags['nyx_keycard'] = true;
          s.inventory.push('Cloned Pier 9 Keycard');
          s.narrativeFeed.push(
            'Nyx slides a cloned OmniCorp keycard across the table. "Don’t die on Pier 9, rookie—you’re way too interesting to lose."',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_back',
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
