import type { GameState } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import {
  ARMORY_BACK_ROOM_TRUST,
  ARMORY_ITEMS,
  CRAFTING_RECIPES,
  getOwnedMeleeWeapons,
  getOwnedRangedWeapons,
} from '../../gear';
import {
  buyArmoryItem,
  craftRecipe,
  ensureWorkshopRdState,
  getActiveArmoryVestTier,
  getWorkshopRdCost,
  repairWorkshopSystem,
  runWorkshopExperiment,
  sellOldArmoryVest,
  type WorkshopRdRisk,
  type WorkshopRdTarget,
} from '../../../engine/hubEngine';
import { addSkill, fairAdd, healHp, recordAlignmentAction } from '../../../engine/stats';
import { markRumorResolvedForNpc, recordHiddenMemory } from '../../../engine/memory';
import { getNpcRumorBeat } from '../rumorNetwork';
import { spendHubSlot } from './helpers';

const RD_TARGETS: Array<{ id: WorkshopRdTarget; label: string }> = [
  { id: 'armor', label: 'Armor / Suit Plating' },
  { id: 'ray', label: 'Ray / Mounted Emitter' },
  { id: 'targeting', label: 'Targeting Computer / HUD' },
];

const RD_RISKS: Array<{ id: WorkshopRdRisk; label: string; desc: string }> = [
  { id: 'safe', label: 'Play It Safe', desc: 'guaranteed modest upgrade, zero burnout risk' },
  {
    id: 'experimental',
    label: 'Experimental',
    desc: 'high boost on INT+Eng success; degrades system by -8 until repaired on failure',
  },
  {
    id: 'ultra',
    label: 'Ultra-Experimental',
    desc: 'massive boost on elite INT+Eng success; degrades system by -16 until repaired on failure',
  },
];

export const HUB_COMMERCE_SCENES: Record<string, SceneNode> = {
  // --- IRONWORKS SURPLUS & ARMORY ---
  hub_armory: {
    id: 'hub_armory',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Ironworks Armory',
    heading: 'Ironworks Surplus & Armory',
    paragraphs: (s) => {
      const rumor = getNpcRumorBeat(s, 'sloane');
      const backRoomOpen = s.relationships.armoryDealer >= ARMORY_BACK_ROOM_TRUST;
      const ownedMelee = getOwnedMeleeWeapons(s);
      const ownedRanged = getOwnedRangedWeapons(s);
      const vestTier = getActiveArmoryVestTier(s);
      const lines = [
        `Fluorescent tubes buzz above racks of carbon blades, compound bows, crossbows, Kevlar vests, and locked firearm cases on the edge of South Docks. Behind the counter stands ${s.dealerName}, wiping oil from a slide. "Got $${s.money.toLocaleString()} to spend tonight? Bows and blades walk out the door cash-only; guns need paperwork."`,
      ];
      if (rumor) {
        lines.push(rumor.npcComment);
      }
      lines.push(
        backRoomOpen
          ? `${s.dealerName} jerks a thumb toward the steel mesh door behind the counter. "Back-room military stock is open for you tonight—high-caliber rifles, SMGs, combat helmets, and heavy ceramic armor."`
          : `Locked Steel Cage (${s.dealerName} Trust ${s.relationships.armoryDealer}/${ARMORY_BACK_ROOM_TRUST}): Build trust with ${s.dealerName} through purchases or favors to unlock Back-Room Military-Grade Stock.`,
      );
      const meleeSummary =
        ownedMelee.length > 0 ? ownedMelee.map((w) => w.name).join(', ') : 'None';
      const rangedSummary =
        ownedRanged.length > 0 ? ownedRanged.map((w) => w.name).join(', ') : 'None';
      lines.push(
        `Your Owned Arsenal — Melee (${ownedMelee.length}): ${meleeSummary} | Ranged (${ownedRanged.length}): ${rangedSummary} | Armor: ${s.powers.armorStrength}${s.wearingHelmet ? ' (Helmet Equipped)' : ''}${vestTier !== 'none' ? ` · Vest: ${vestTier.replace('_', ' ')}` : ''} | Firearms Permit: ${s.hasWeaponPermit ? 'Cleared' : 'Required for Firearms Only'}.`,
      );
      return lines;
    },
    choices: [
      {
        id: 'armory_bribe',
        label: 'Slip $200 into the back-room "paperwork fee" jar to unlock firearms no-questions-asked.',
        visible: (s) => !s.hasWeaponPermit,
        selectable: (s) => s.money >= 200,
        disabledReason: 'Needs $200.',
        effect: (s) => {
          s.money -= 200;
          s.hasWeaponPermit = true;
          s.relationships.armoryDealer = fairAdd(s.relationships.armoryDealer, 15);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -8);
          recordHiddenMemory(s, {
            id: 'hub_armory_bribed_permit',
            subject: 'sloane',
            category: 'deception',
            visibility: 'rumored',
            sentiment: 'neutral',
            method: 'bribery',
            rumorChannels: ['underworld'],
            summary: 'paid off the Ironworks Armory paperwork jar for no-questions-asked firearms',
            sceneId: 'hub_armory',
          });
          s.narrativeFeed.push(`${s.dealerName} pockets the cash and unlocks the firearm cabinet.`);
        },
        nextSceneId: 'hub_armory',
      },
      {
        id: 'armory_sell_kevlar',
        label: (s) => {
          const tier = getActiveArmoryVestTier(s);
          const refund = tier === 'interceptor' ? 800 : tier === 'heavy_kevlar' ? 500 : 300;
          return `Trade in your current body armor vest for $${refund} (frees your vest slot to upgrade).`;
        },
        visible: (s) => getActiveArmoryVestTier(s) !== 'none',
        effect: (s) => {
          const res = sellOldArmoryVest(s);
          s.narrativeFeed.push(res.message);
        },
        nextSceneId: 'hub_armory',
      },
      ...ARMORY_ITEMS.map((item) => ({
        id: `buy_${item.id}`,
        label: `${item.backRoom ? '[Back-Room] ' : ''}Buy ${item.name} ($${item.price.toLocaleString()}) — ${item.description}`,
        visible: (s: GameState) =>
          !item.backRoom || s.relationships.armoryDealer >= ARMORY_BACK_ROOM_TRUST,
        selectable: (s: GameState) => {
          if (s.money < item.price) return false;
          if (item.requiresPermit && !s.hasWeaponPermit) return false;
          if (item.minStrength && s.attributes.strength < item.minStrength) return false;
          if (item.minMarksmanship && s.skills.marksmanship < item.minMarksmanship) return false;
          if (item.minFighting && s.skills.fighting < item.minFighting) return false;
          if (
            item.weapon?.kind === 'melee' &&
            getOwnedMeleeWeapons(s).some((w) => w.id === item.weapon!.id)
          ) {
            return false;
          }
          if (
            item.weapon?.kind === 'ranged' &&
            getOwnedRangedWeapons(s).some((w) => w.id === item.weapon!.id)
          ) {
            return false;
          }
          if (item.category === 'armor') {
            if (s.powers.hasArmorSuit) return false;
            if (item.armorTier === 'helmet' && s.wearingHelmet) return false;
            if (item.armorTier !== 'helmet' && getActiveArmoryVestTier(s) !== 'none') return false;
          }
          return true;
        },
        disabledReason: (s: GameState) => {
          if (
            (item.weapon?.kind === 'melee' &&
              getOwnedMeleeWeapons(s).some((w) => w.id === item.weapon!.id)) ||
            (item.weapon?.kind === 'ranged' &&
              getOwnedRangedWeapons(s).some((w) => w.id === item.weapon!.id))
          ) {
            return 'Already owned in your arsenal.';
          }
          if (item.requiresPermit && !s.hasWeaponPermit) {
            return 'Requires Firearms Permit / $200 fee.';
          }
          if (item.minStrength && s.attributes.strength < item.minStrength) {
            return `Requires STR ${item.minStrength}+.`;
          }
          if (item.minMarksmanship && s.skills.marksmanship < item.minMarksmanship) {
            return `Requires Marksmanship ${item.minMarksmanship}+.`;
          }
          if (item.minFighting && s.skills.fighting < item.minFighting) {
            return `Requires Fighting ${item.minFighting}+.`;
          }
          if (item.category === 'armor') {
            if (s.powers.hasArmorSuit) return 'Incompatible with Inventor Armor Suit.';
            if (item.armorTier === 'helmet' && s.wearingHelmet) return 'Already owned.';
            if (item.armorTier !== 'helmet' && getActiveArmoryVestTier(s) !== 'none') {
              return 'Trade in your current vest first.';
            }
          }
          return `Needs $${item.price.toLocaleString()}.`;
        },
        effect: (s: GameState) => {
          const res = buyArmoryItem(s, item.id);
          s.narrativeFeed.push(res.message);
        },
        nextSceneId: 'hub_armory',
      })),
      {
        id: 'armory_rumor_reply',
        label: (s) => getNpcRumorBeat(s, 'sloane')?.replyChoiceLabel ?? '',
        visible: (s) => Boolean(getNpcRumorBeat(s, 'sloane')),
        effect: (s) => {
          const beat = getNpcRumorBeat(s, 'sloane');
          if (!beat) return;
          markRumorResolvedForNpc(s, 'sloane', beat.memoryId);
          s.narrativeFeed.push(beat.replyReaction);
        },
        nextSceneId: 'hub_armory',
      },
      {
        id: 'armory_back',
        label: 'Leave Ironworks Armory and return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- APARTMENT WORKSHOP & CRAFTING ---
  hub_workshop: {
    id: 'hub_workshop',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Apartment Workshop',
    heading: 'Apartment Workshop & Prototype Bench',
    paragraphs: (s) => {
      const rd = ensureWorkshopRdState(s);
      const damaged: string[] = [];
      if (rd.armorPenalty > 0) damaged.push(`Armor (-${rd.armorPenalty})`);
      if (rd.rayPenalty > 0) damaged.push(`Ray Emitter (-${rd.rayPenalty} Dmg)`);
      if (rd.targetingPenalty > 0) damaged.push(`Targeting (-${rd.targetingPenalty} Mksm)`);
      const lines = [
        `Soldering irons, oscilloscopes, and precision alloys crowd your workbench. You have ${s.resourcePoints} Resource Points, $${s.money.toLocaleString()}, INT ${s.attributes.intelligence}, and Engineering ${s.skills.engineering} (INT+Eng: ${s.attributes.intelligence + s.skills.engineering}).`,
        'Order Resource Points in bulk, scavenge Fairfield rail yards, raid corporate component stock (1 Slot), run Experimental R&D upgrades, or fabricate gear directly.',
      ];
      if (damaged.length > 0) {
        lines.push(
          `Warning — Damaged Systems from R&D Overload: ${damaged.join(', ')}. Visit the Experimental R&D Bench to repair them (10 RP each).`,
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'ws_open_rd',
        label: 'Open the Experimental R&D Bench (Safe / Experimental / Ultra-Experimental gear upgrades & repairs).',
        nextSceneId: 'hub_workshop_rd',
      },
      {
        id: 'ws_buy_5',
        label: 'Order 5 Resource Points of electronic parts ($500).',
        selectable: (s) => s.money >= 500,
        disabledReason: 'Needs $500.',
        effect: (s) => {
          s.money -= 500;
          s.resourcePoints += 5;
          s.narrativeFeed.push('Bought 5 Resource Points of workshop parts (-$500).');
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'ws_buy_10',
        label: 'Order 10 Resource Points of high-grade components ($1,000).',
        selectable: (s) => s.money >= 1000,
        disabledReason: 'Needs $1,000.',
        effect: (s) => {
          s.money -= 1000;
          s.resourcePoints += 10;
          s.narrativeFeed.push('Courier dropped off 10 Resource Points of workshop components (-$1,000).');
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'ws_buy_20',
        label: 'Order 20 Resource Points of industrial alloys & optics ($2,000).',
        selectable: (s) => s.money >= 2000,
        disabledReason: 'Needs $2,000.',
        effect: (s) => {
          s.money -= 2000;
          s.resourcePoints += 20;
          s.narrativeFeed.push('Bulk shipment received: +20 Resource Points (-$2,000).');
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'ws_buy_40',
        label: 'Order 40 Resource Points of aerospace-grade micro-actuators ($4,000).',
        selectable: (s) => s.money >= 4000,
        disabledReason: 'Needs $4,000.',
        effect: (s) => {
          s.money -= 4000;
          s.resourcePoints += 40;
          s.narrativeFeed.push('Full freight pallet delivered: +40 Resource Points (-$4,000).');
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'ws_scavenge',
        label: 'Spend an evening scavenging decommissioned Fairfield rail yards for salvage (+15–20 RP).',
        visible: (s) => s.hubSlotsRemaining > 0,
        effect: (s) => {
          spendHubSlot(s, 'scavenge');
          const count = Number(s.flags['ws_scavenge_count'] ?? 0) + 1;
          s.flags['ws_scavenge_count'] = count;
          const bonus = s.attributes.intelligence >= 30 || s.skills.engineering >= 30 ? 20 : 15;
          s.resourcePoints += bonus;
          addSkill(s, 'engineering', 5);
          s.narrativeFeed.push(
            `Scavenged +${bonus} Resource Points from decommissioned East Rail depots!`,
          );
        },
        nextSceneId: (s) =>
          Number(s.flags['ws_scavenge_count'] ?? 0) === 2 && !s.flags['ws_beggar_met']
            ? 'hub_workshop_beggar'
            : 'hub_workshop',
      },
      {
        id: 'ws_component_heist',
        label: 'Raid Fairfield electronics shops or guarded depots for free high-grade parts (+30 or +70 RP · 1 Slot).',
        visible: (s) => s.hubSlotsRemaining > 0,
        nextSceneId: 'hub_workshop_heist',
      },
      ...CRAFTING_RECIPES.map((recipe) => ({
        id: `craft_${recipe.id}`,
        label: `Craft ${recipe.name} (${recipe.resourceCost} RP) — ${recipe.description}`,
        visible: (s: GameState) => recipe.isAvailable(s),
        selectable: (s: GameState) =>
          s.resourcePoints >= recipe.resourceCost &&
          s.attributes.intelligence >= recipe.minInt &&
          s.skills.engineering >= recipe.minEngineering &&
          (!recipe.minIntPlusEng ||
            s.attributes.intelligence + s.skills.engineering >= recipe.minIntPlusEng),
        disabledReason: (s: GameState) => {
          if (s.attributes.intelligence < recipe.minInt) return `Requires INT ${recipe.minInt}+.`;
          if (s.skills.engineering < recipe.minEngineering) {
            return `Requires Engineering ${recipe.minEngineering}+.`;
          }
          if (
            recipe.minIntPlusEng &&
            s.attributes.intelligence + s.skills.engineering < recipe.minIntPlusEng
          ) {
            return `Requires INT + Engineering ${recipe.minIntPlusEng}+.`;
          }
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
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- JUNKYARD SCAVENGE BEGGAR ENCOUNTER (M13) ---
  hub_workshop_beggar: {
    id: 'hub_workshop_beggar',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Cutler Scrapyard',
    heading: 'A Tip by the Rusted Gate',
    onEnter: (s) => {
      s.flags['ws_beggar_met'] = true;
    },
    paragraphs: () => [
      'As you hoist your canvas bag of copper relays over the fence at Cutler Scrapyard, an old rail-yard drifter bundled in three coats steps out from behind an oil drum. He eyes your salvage bag with a toothy grin.',
      '"You’re picking scraps off the front pile, kid," he rasps. "Meridian dumped two crates of intact military telemetry boards behind Shed 9 last Tuesday. Ten bucks for a warm meal and I’ll walk you right to the padlock."',
    ],
    choices: [
      {
        id: 'beggar_pay',
        label: 'Hand him a $10 bill and thank him for the lead (+10 bonus RP, Kind +4).',
        selectable: (s) => s.money >= 10,
        disabledReason: 'Needs $10.',
        effect: (s) => {
          s.money -= 10;
          s.resourcePoints += 10;
          s.personality.kind = fairAdd(s.personality.kind, 4);
          s.narrativeFeed.push(
            'He pockets the ten with genuine gratitude and leads you straight to the intact telemetry crates behind Shed 9 (+10 bonus Resource Points!).',
          );
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'beggar_intimidate',
        label: 'Crowd him against the oil drum and make him tell you where Shed 9’s stash is for free (+10 bonus RP).',
        effect: (s) => {
          s.resourcePoints += 10;
          s.personality.kind = fairAdd(s.personality.kind, -6);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 5);
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 3,
            visibility: 'secret',
            sceneId: 'hub_workshop_beggar',
          });
          s.narrativeFeed.push(
            'He raises both hands fast and points toward Shed 9’s broken chain-link corner—you haul away +10 bonus Resource Points without paying a cent.',
          );
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'beggar_decline',
        label: 'Shake your head and head back to your workshop with what you already gathered.',
        nextSceneId: 'hub_workshop',
      },
    ],
  },

  // --- COMPONENT HEISTS (M13) ---
  hub_workshop_heist: {
    id: 'hub_workshop_heist',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Midnight Salvage Raid',
    heading: 'Acquire High-Grade Components After Dark',
    paragraphs: () => [
      'Buying aerospace-grade hardware legally drains bank accounts fast. Across East Rail and the industrial strip, two commercial targets sit dark after midnight: a locked specialty electronics shop, and an Ironjacks-guarded logistics warehouse.',
      'Either raid consumes 1 Hub Action Slot and carries real moral weight.',
    ],
    choices: [
      {
        id: 'ws_heist_shop',
        label:
          'Break into the darkened specialty electronics shop on 8th Street (+30 RP — requires STR 20+, Claws, Ray, Telekinesis, Teleport, or Engineering 25+).',
        selectable: (s) =>
          s.attributes.strength >= 20 ||
          s.powers.hasClaws ||
          Boolean(s.powers.rayName) ||
          s.powers.hasTelekinesis ||
          s.powers.hasTeleport ||
          s.skills.engineering >= 25,
        disabledReason: 'Needs STR 20+, Claws, Ray, Telekinesis, Teleport, or Engineering 25+ to breach.',
        effect: (s) => {
          spendHubSlot(s, 'workshop_heist_shop');
          s.resourcePoints += 30;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 6);
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 5,
            visibility: 'secret',
            sceneId: 'hub_workshop_heist',
          });
          s.narrativeFeed.push(
            'You bypass the back security door in seconds and sweep the micro-controller racks clean before any patrol car turns the corner (+30 Resource Points!).',
          );
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'ws_heist_warehouse_stealth',
        label:
          'Ghost straight past the warehouse guards using Invisibility, Teleportation, or Flight (+70 RP without fighting).',
        visible: (s) =>
          Boolean(s.powers.invisibilityName) || s.powers.hasTeleport || s.powers.hasFlight,
        effect: (s) => {
          spendHubSlot(s, 'workshop_heist_warehouse');
          s.resourcePoints += 70;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 4,
            visibility: 'secret',
            sceneId: 'hub_workshop_heist',
          });
          s.narrativeFeed.push(
            'Slipping past the loading-bay patrols unseen, you clean out two sealed crates of military-grade optics and alloys (+70 Resource Points!).',
          );
        },
        nextSceneId: 'hub_workshop',
      },
      {
        id: 'ws_heist_warehouse_fight',
        label:
          'Storm the Ironjacks-guarded logistics warehouse head-on (Combat encounter -> +70 RP on victory!).',
        effect: (s) => {
          spendHubSlot(s, 'workshop_heist_warehouse');
        },
        nextSceneId: 'hub_workshop_heist_combat',
      },
      {
        id: 'ws_heist_back',
        label: 'Cancel the raid and return to your Apartment Workshop.',
        nextSceneId: 'hub_workshop',
      },
    ],
  },

  hub_workshop_heist_combat: {
    id: 'hub_workshop_heist_combat',
    mode: 'combat',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Warehouse Component Raid',
    heading: 'Loading Bay Ambush — vs. Ironjacks Armed Guard',
    paragraphs: () => [
      'A heavy bay door slams down behind you as an armed Ironjacks warehouse bruiser steps out from between the pallets, leveling a shock-baton and sidearm!',
    ],
    combat: {
      enemyId: 'ironjack_raider',
      canSurrenderOrParley: false,
      victorySceneId: 'hub_workshop_heist_win',
      defeatSceneId: 'hub_workshop_heist_loss',
    },
  },

  hub_workshop_heist_win: {
    id: 'hub_workshop_heist_win',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Warehouse Component Raid',
    heading: 'Crates Secured',
    onEnter: (s) => {
      s.resourcePoints += 70;
      s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
      recordAlignmentAction(s, {
        axis: 'villain',
        amount: 6,
        visibility: 'witnessed_public',
        sceneId: 'hub_workshop_heist_win',
      });
    },
    paragraphs: () => [
      'The warehouse guard hits the concrete and stays down. Before sirens can answer the distant alarm, you pry open two stenciled Meridian supply crates and pack every high-density capacitor and actuator you can carry (+70 Resource Points!).',
    ],
    choices: [
      {
        id: 'ws_heist_win_return',
        label: 'Haul the crates back to your Apartment Workshop.',
        nextSceneId: 'hub_workshop',
      },
    ],
  },

  hub_workshop_heist_loss: {
    id: 'hub_workshop_heist_loss',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Warehouse Component Raid',
    heading: 'Forced Retreat',
    onEnter: (s) => {
      healHp(s, Math.ceil(s.maxHp * 0.35));
    },
    paragraphs: () => [
      'Backup headlights sweep across the loading-bay glass as you scramble back through the storm grate empty-handed, nursing bruised ribs in the cold rain.',
    ],
    choices: [
      {
        id: 'ws_heist_loss_return',
        label: 'Limp back to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- EXPERIMENTAL R&D BENCH (M13 RISK/REWARD UPGRADES & REPAIRS) ---
  hub_workshop_rd: {
    id: 'hub_workshop_rd',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Experimental R&D Bench',
    heading: 'Experimental R&D & Calibration Bench',
    paragraphs: (s) => {
      const rd = ensureWorkshopRdState(s);
      const techScore = s.attributes.intelligence + s.skills.engineering;
      return [
        `Available Resource Points: ${s.resourcePoints} · Tech Score (INT + Engineering): ${techScore}.`,
        `System Tiers — Armor: Tier ${rd.armorLevel}/3 (Armor ${s.powers.armorStrength}${rd.armorPenalty > 0 ? `, DAMAGED -${rd.armorPenalty}` : ''}) | Ray Emitter: Tier ${rd.rayLevel}/3 (${s.powers.rayName ? `Dmg ${s.powers.rayDamage}` : 'None'}${rd.rayPenalty > 0 ? `, DAMAGED -${rd.rayPenalty}` : ''}) | Targeting HUD: Tier ${rd.targetingLevel}/3 (${s.powers.targetingComputerName ?? 'None'}${rd.targetingPenalty > 0 ? `, DAMAGED -${rd.targetingPenalty}` : ''}).`,
        'Push your gear past factory tolerances with Safe, Experimental, or Ultra-Experimental engineering passes. Failed high-risk tests permanently degrade the system until you run a 10 RP repair job.',
      ];
    },
    choices: [
      // Repairs for any damaged systems
      ...RD_TARGETS.map((t) => ({
        id: `rd_repair_${t.id}`,
        label: (s: GameState) => {
          const rd = ensureWorkshopRdState(s);
          const pen =
            t.id === 'armor'
              ? rd.armorPenalty
              : t.id === 'ray'
                ? rd.rayPenalty
                : rd.targetingPenalty;
          return `Repair Damaged ${t.label} (10 RP — restores +${pen} degraded stat).`;
        },
        visible: (s: GameState) => {
          const rd = ensureWorkshopRdState(s);
          const pen =
            t.id === 'armor'
              ? rd.armorPenalty
              : t.id === 'ray'
                ? rd.rayPenalty
                : rd.targetingPenalty;
          return pen > 0;
        },
        selectable: (s: GameState) => s.resourcePoints >= 10,
        disabledReason: 'Needs 10 Resource Points.',
        effect: (s: GameState) => {
          const res = repairWorkshopSystem(s, t.id);
          s.narrativeFeed.push(res.message);
        },
        nextSceneId: 'hub_workshop_rd',
      })),
      // R&D Experiment matrix (target x risk)
      ...RD_TARGETS.flatMap((t) =>
        RD_RISKS.map((r) => ({
          id: `rd_${t.id}_${r.id}`,
          label: (s: GameState) =>
            `${t.label} — ${r.label} (${getWorkshopRdCost(s, t.id)} RP · ${r.desc}).`,
          visible: (s: GameState) => {
            const rd = ensureWorkshopRdState(s);
            if (t.id === 'armor') return (s.powers.armorStrength > 0 || rd.armorPenalty > 0) && rd.armorLevel < 3;
            if (t.id === 'ray') return Boolean(s.powers.rayName) && rd.rayLevel < 3;
            return Boolean(s.powers.targetingComputerName) && rd.targetingLevel < 3;
          },
          selectable: (s: GameState) => s.resourcePoints >= getWorkshopRdCost(s, t.id),
          disabledReason: (s: GameState) => `Needs ${getWorkshopRdCost(s, t.id)} Resource Points.`,
          effect: (s: GameState) => {
            const res = runWorkshopExperiment(s, t.id, r.id);
            s.narrativeFeed.push(res.message);
          },
          nextSceneId: 'hub_workshop_rd',
        })),
      ),
      {
        id: 'rd_back',
        label: 'Return to the Apartment Workshop.',
        nextSceneId: 'hub_workshop',
      },
    ],
  },
};
