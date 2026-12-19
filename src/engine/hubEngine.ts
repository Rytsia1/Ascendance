import type { GameState } from '../types/gameState';
import { ARMORY_ITEMS, CRAFTING_RECIPES } from '../data/gear';
import { addSkill, fairAdd, recordAlignmentAction } from './stats';

export function buyArmoryItem(state: GameState, itemId: string): { ok: boolean; message: string } {
  const item = ARMORY_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, message: 'Unknown item.' };
  if (state.money < item.price) {
    return { ok: false, message: `Not enough money (needs $${item.price}).` };
  }
  if (item.requiresPermit && !state.hasWeaponPermit) {
    return { ok: false, message: 'Requires a firearms permit (or slip the attendant a $200 tip).' };
  }
  if (item.category === 'armor' && state.powers.hasArmorSuit) {
    return { ok: false, message: 'Cannot wear street Kevlar over a full Inventor Power Armor Suit.' };
  }
  if (item.category === 'armor' && state.flags['bought_kevlar']) {
    return { ok: false, message: 'You already own the Ballistic Kevlar Jacket.' };
  }
  if (item.weapon?.kind === 'melee' && state.meleeWeapon?.id === item.weapon.id) {
    return { ok: false, message: `You already have the ${item.name} equipped.` };
  }
  if (item.weapon?.kind === 'ranged' && state.rangedWeapon?.id === item.weapon.id) {
    return { ok: false, message: `You already have the ${item.name} equipped.` };
  }

  state.money -= item.price;
  state.flags['bought_armory_gear'] = true;
  state.relationships.armoryDealer = fairAdd(state.relationships.armoryDealer, 10);

  if (item.weapon) {
    if (item.weapon.kind === 'melee') {
      const prevName = state.meleeWeapon?.name;
      state.meleeWeapon = { ...item.weapon };
      return {
        ok: true,
        message: prevName
          ? `Equipped ${item.name} (replaced ${prevName}, -$${item.price}).`
          : `Equipped ${item.name} (-$${item.price}).`,
      };
    } else {
      const prevName = state.rangedWeapon?.name;
      state.rangedWeapon = { ...item.weapon };
      return {
        ok: true,
        message: prevName
          ? `Equipped ${item.name} (replaced ${prevName}, -$${item.price}).`
          : `Equipped ${item.name} (-$${item.price}).`,
      };
    }
  }
  if (item.category === 'armor' && item.armorBonus) {
    state.powers.armorStrength += item.armorBonus;
    if (!state.powers.armorDescription) {
      state.powers.armorDescription = 'ballistic Kevlar jacket';
    }
    state.flags['bought_kevlar'] = true;
    state.inventory.push(item.name);
    return {
      ok: true,
      message: `Purchased ${item.name} (+${item.armorBonus} Armor, -$${item.price}).`,
    };
  }

  state.inventory.push(item.name);
  return { ok: true, message: `Added ${item.name} to your inventory (-$${item.price}).` };
}

export function craftRecipe(state: GameState, recipeId: string): { ok: boolean; message: string } {
  const recipe = CRAFTING_RECIPES.find((r) => r.id === recipeId);
  if (!recipe) return { ok: false, message: 'Unknown blueprint.' };
  if (!recipe.isAvailable(state)) {
    return { ok: false, message: 'You have already built this upgrade.' };
  }
  if (state.attributes.intelligence < recipe.minInt) {
    return { ok: false, message: `Requires INT ${recipe.minInt}+.` };
  }
  if (state.skills.engineering < recipe.minEngineering) {
    return { ok: false, message: `Requires Engineering ${recipe.minEngineering}+.` };
  }
  if (state.resourcePoints < recipe.resourceCost) {
    return { ok: false, message: `Requires ${recipe.resourceCost} Resource Points.` };
  }

  state.resourcePoints -= recipe.resourceCost;
  state.flags['crafted_item'] = true;
  addSkill(state, 'engineering', 5);
  const detail = recipe.apply(state);
  const craftedLabels = state.powers.craftedPowerLabels ?? [];
  const labelMap: Record<string, string> = {
    craft_ray_amplifier: 'Workshop Focusing Capacitor / Prototype Arc Blaster',
    craft_flash_disruptor: 'Workshop Arc-Flash Stun Disruptor (Stun)',
    upgrade_armor_plating: 'Workshop Composite Armor Reinforcement (+8 Armor)',
    craft_targeting_visor: 'Workshop Ballistic HUD Visor (+15 Marksmanship)',
  };
  const label = labelMap[recipe.id];
  if (label && !craftedLabels.includes(label)) {
    state.powers.craftedPowerLabels = [...craftedLabels, label];
  }
  return { ok: true, message: detail };
}

export function establishSyndicateOrWatch(
  state: GameState,
  mode: 'syndicate' | 'watch_network',
  operationType: string,
): string {
  state.syndicate.active = true;
  state.syndicate.mode = mode;
  state.syndicate.operationType = operationType;

  if (mode === 'syndicate') {
    state.syndicate.memberType = 'South Docks Enforcers';
    state.syndicate.memberCount = 6;
    state.syndicate.weeklyIncome = 1200;
    state.syndicate.gearLevel = 'Street Firearms';
    state.syndicate.readinessBonus = 15;
    state.money += 1200;
    state.factions.underworldInfamy = fairAdd(state.factions.underworldInfamy, 25);
    state.factions.uhaStanding = fairAdd(state.factions.uhaStanding, -15);
    recordAlignmentAction(state, {
      axis: 'villain',
      amount: 15,
      visibility: 'secret',
      sceneId: 'hub_operations_syndicate',
    });
    return `Your ${operationType} is live! Six enforcers now answer to ${state.civilian.alias} in the shadows, delivering an immediate $1,200 cut without exposing your public cover.`;
  }

  state.syndicate.memberType = 'Neighborhood Spotters & Informants';
  state.syndicate.memberCount = 8;
  state.syndicate.weeklyIncome = 400;
  state.syndicate.gearLevel = 'Encrypted Radios & Scanners';
  state.syndicate.readinessBonus = 15;
  state.money += 400;
  state.factions.publicTrust = fairAdd(state.factions.publicTrust, 20);
  recordAlignmentAction(state, {
    axis: 'hero',
    amount: 10,
    visibility: 'public',
    sceneId: 'hub_operations_watch',
  });
  recordAlignmentAction(state, {
    axis: 'vigilante',
    amount: 5,
    visibility: 'witnessed_public',
    sceneId: 'hub_operations_watch_street',
  });
  return `Your ${operationType} is online! Eight locals across East Rail and South Docks now relay street intel to ${state.civilian.alias}, backed by $400 in community support.`;
}
