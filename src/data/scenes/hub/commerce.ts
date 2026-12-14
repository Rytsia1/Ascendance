import type { GameState } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import { ARMORY_ITEMS, CRAFTING_RECIPES } from '../../gear';
import { buyArmoryItem, craftRecipe } from '../../../engine/hubEngine';
import { addSkill, fairAdd } from '../../../engine/stats';
import { spendHubSlot } from './helpers';

export const HUB_COMMERCE_SCENES: Record<string, SceneNode> = {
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
          !(
            item.category === 'armor' &&
            (s.powers.hasArmorSuit || Boolean(s.flags['bought_kevlar']))
          ),
        disabledReason: (s: GameState) => {
          if (item.requiresPermit && !s.hasWeaponPermit) {
            return 'Requires Firearms Permit / $200 tip.';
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
        label: 'Return to the City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
