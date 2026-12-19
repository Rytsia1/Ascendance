import type { GameState } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import {
  ARMORY_ITEMS,
  CRAFTING_RECIPES,
  getRangedWeaponClassLabel,
} from '../../gear';
import { buyArmoryItem, craftRecipe } from '../../../engine/hubEngine';
import { addSkill, fairAdd } from '../../../engine/stats';
import { markRumorResolvedForNpc, recordHiddenMemory } from '../../../engine/memory';
import { getNpcRumorBeat } from '../rumorNetwork';
import { spendHubSlot } from './helpers';

export const HUB_COMMERCE_SCENES: Record<string, SceneNode> = {
  // --- IRONWORKS SURPLUS & ARMORY ---
  hub_armory: {
    id: 'hub_armory',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Ironworks Armory',
    heading: 'Ironworks Surplus & Armory',
    paragraphs: (s) => {
      const rumor = getNpcRumorBeat(s, 'sloane');
      const lines = [
        `Fluorescent tubes buzz above racks of carbon blades, compound bows, crossbows, Kevlar vests, and locked firearm cases on the edge of South Docks. Behind the counter stands ${s.dealerName}, wiping oil from a slide. "Got $${s.money.toLocaleString()} to spend tonight? Bows and blades walk out the door cash-only; guns need paperwork."`,
      ];
      if (rumor) {
        lines.push(rumor.npcComment);
      }
      const rangedSummary = s.rangedWeapon
        ? `${s.rangedWeapon.name} (${getRangedWeaponClassLabel(s.rangedWeapon)})`
        : 'None';
      lines.push(
        `Current gear (Max 1 Melee & 1 General Ranged) — Melee: ${s.meleeWeapon?.name ?? 'None'} | Ranged: ${rangedSummary} | Armor: ${s.powers.armorStrength} | Firearms Permit: ${s.hasWeaponPermit ? 'Cleared' : 'Required for Firearms Only'}.`,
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
        hint: { kind: 'cost', label: '$200 · Unlocks Firearms' },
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
      ...ARMORY_ITEMS.map((item) => ({
        id: `buy_${item.id}`,
        label: `Buy ${item.name} ($${item.price}) — ${item.description}`,
        hint: (s: GameState) => {
          if (item.weapon?.kind === 'melee' && s.meleeWeapon && s.meleeWeapon.id !== item.weapon.id) {
            return { kind: 'cost' as const, label: `$${item.price} · Replaces ${s.meleeWeapon.name}` };
          }
          if (
            item.weapon?.kind === 'ranged' &&
            s.rangedWeapon &&
            s.rangedWeapon.id !== item.weapon.id
          ) {
            return {
              kind: 'cost' as const,
              label: `$${item.price} · Replaces ${s.rangedWeapon.name}${
                item.weapon.rangedClass === 'bow' ? ' · Permit-Free' : ''
              }`,
            };
          }
          if (item.weapon?.kind === 'ranged' && item.weapon.rangedClass === 'bow') {
            return { kind: 'cost' as const, label: `$${item.price} · Permit-Free Bow/Crossbow` };
          }
          return undefined;
        },
        selectable: (s: GameState) =>
          s.money >= item.price &&
          (!item.requiresPermit || s.hasWeaponPermit) &&
          !(item.weapon?.kind === 'melee' && s.meleeWeapon?.id === item.weapon.id) &&
          !(item.weapon?.kind === 'ranged' && s.rangedWeapon?.id === item.weapon.id) &&
          !(
            item.category === 'armor' &&
            (s.powers.hasArmorSuit || Boolean(s.flags['bought_kevlar']))
          ),
        disabledReason: (s: GameState) => {
          if (
            (item.weapon?.kind === 'melee' && s.meleeWeapon?.id === item.weapon.id) ||
            (item.weapon?.kind === 'ranged' && s.rangedWeapon?.id === item.weapon.id)
          ) {
            return 'Already equipped.';
          }
          if (item.requiresPermit && !s.hasWeaponPermit) {
            return 'Requires Firearms Permit / $200 fee.';
          }
          if (item.category === 'armor' && s.powers.hasArmorSuit) {
            return 'Incompatible with Inventor Armor Suit.';
          }
          if (item.category === 'armor' && s.flags['bought_kevlar']) {
            return 'Already owned.';
          }
          return `Needs $${item.price}.`;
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
        hint: (s) => {
          const beat = getNpcRumorBeat(s, 'sloane');
          return beat ? { kind: 'background', label: beat.replyHintLabel } : undefined;
        },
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
    paragraphs: (s) => [
      `Soldering irons, oscilloscopes, and precision alloys crowd your workbench. You have ${s.resourcePoints} Resource Points, $${s.money.toLocaleString()}, INT ${s.attributes.intelligence}, and Engineering ${s.skills.engineering}.`,
      'Purchase Resource Points ($100 per point), scavenge parts from Fairfield rail yards (1 Action Slot), or fabricate upgrades directly.',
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
          s.narrativeFeed.push(
            'Courier dropped off 10 Resource Points of workshop components (-$1,000).',
          );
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
        label: 'Spend an evening scavenging decommissioned Fairfield rail yards for salvage (+15 Resource Points).',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'skill', label: '1 Slot · Free +15 Resource Points & Engineering +5' },
        effect: (s) => {
          spendHubSlot(s, 'scavenge');
          const bonus = s.attributes.intelligence >= 30 || s.skills.engineering >= 30 ? 20 : 15;
          s.resourcePoints += bonus;
          addSkill(s, 'engineering', 5);
          s.narrativeFeed.push(
            `Scavenged +${bonus} Resource Points from decommissioned East Rail depots!`,
          );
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
          if (s.skills.engineering < recipe.minEngineering) {
            return `Requires Engineering ${recipe.minEngineering}+.`;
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
};
