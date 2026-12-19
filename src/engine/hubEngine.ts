import type { ArmorVestTier, GameState, WorkshopRdState } from '../types/gameState';
import {
  ARMORY_BACK_ROOM_TRUST,
  ARMORY_ITEMS,
  CRAFTING_RECIPES,
  addOwnedWeapon,
  getOwnedMeleeWeapons,
  getOwnedRangedWeapons,
} from '../data/gear';
import { addSkill, fairAdd, recordAlignmentAction } from './stats';

const VEST_ARMOR_VALUES: Record<Exclude<ArmorVestTier, 'none'>, number> = {
  kevlar: 10,
  heavy_kevlar: 15,
  interceptor: 20,
};

const VEST_TRADE_IN_VALUES: Record<Exclude<ArmorVestTier, 'none'>, number> = {
  kevlar: 300,
  heavy_kevlar: 500,
  interceptor: 800,
};

export function getActiveArmoryVestTier(state: GameState): ArmorVestTier {
  if (state.ownedArmorTier && state.ownedArmorTier !== 'none') {
    return state.ownedArmorTier;
  }
  if (state.flags['bought_kevlar']) {
    return 'kevlar';
  }
  return 'none';
}

export function sellOldArmoryVest(state: GameState): { ok: boolean; message: string } {
  const tier = getActiveArmoryVestTier(state);
  if (tier === 'none') {
    return { ok: false, message: 'You have no street Kevlar or military vest to trade in.' };
  }
  const refund = VEST_TRADE_IN_VALUES[tier];
  const armorVal = VEST_ARMOR_VALUES[tier];
  state.money += refund;
  state.powers.armorStrength = Math.max(0, state.powers.armorStrength - armorVal);
  state.ownedArmorTier = 'none';
  state.flags['bought_kevlar'] = false;
  state.inventory = state.inventory.filter(
    (item) =>
      item !== 'Ballistic Kevlar Jacket' &&
      item !== 'Heavy Kevlar Tactical Jacket' &&
      item !== 'Interceptor Military Body Armor',
  );
  return {
    ok: true,
    message: `Traded in your old body armor for $${refund} (-${armorVal} Armor; Armor is now ${state.powers.armorStrength}).`,
  };
}

export function buyArmoryItem(state: GameState, itemId: string): { ok: boolean; message: string } {
  const item = ARMORY_ITEMS.find((i) => i.id === itemId);
  if (!item) return { ok: false, message: 'Unknown item.' };
  if (item.backRoom && state.relationships.armoryDealer < ARMORY_BACK_ROOM_TRUST) {
    return {
      ok: false,
      message: `Back-room military stock requires ${state.dealerName} Trust ${ARMORY_BACK_ROOM_TRUST}+.`,
    };
  }
  if (state.money < item.price) {
    return { ok: false, message: `Not enough money (needs $${item.price}).` };
  }
  if (item.requiresPermit && !state.hasWeaponPermit) {
    return { ok: false, message: 'Requires a firearms permit (or slip the attendant a $200 tip).' };
  }
  if (item.minStrength && state.attributes.strength < item.minStrength) {
    return { ok: false, message: `Requires STR ${item.minStrength}+.` };
  }
  if (item.minMarksmanship && state.skills.marksmanship < item.minMarksmanship) {
    return { ok: false, message: `Requires Marksmanship ${item.minMarksmanship}+.` };
  }
  if (item.minFighting && state.skills.fighting < item.minFighting) {
    return { ok: false, message: `Requires Fighting ${item.minFighting}+.` };
  }

  if (item.category === 'armor') {
    if (item.armorTier === 'helmet') {
      if (state.wearingHelmet) {
        return { ok: false, message: 'You already own a Ballistic Combat Helmet.' };
      }
      if (state.powers.hasArmorSuit) {
        return {
          ok: false,
          message: 'Your Inventor Power Armor Suit already integrates a sealed helmet.',
        };
      }
    } else {
      if (state.powers.hasArmorSuit) {
        return { ok: false, message: 'Cannot wear street Kevlar over a full Inventor Power Armor Suit.' };
      }
      const existingVest = getActiveArmoryVestTier(state);
      if (existingVest !== 'none') {
        return {
          ok: false,
          message:
            existingVest === item.armorTier
              ? `You already own the ${item.name}.`
              : 'Trade in your current Kevlar vest first before upgrading to a new armor tier.',
        };
      }
    }
  }

  if (
    item.weapon?.kind === 'melee' &&
    getOwnedMeleeWeapons(state).some((w) => w.id === item.weapon!.id)
  ) {
    return { ok: false, message: `You already own the ${item.name} in your melee arsenal.` };
  }
  if (
    item.weapon?.kind === 'ranged' &&
    getOwnedRangedWeapons(state).some((w) => w.id === item.weapon!.id)
  ) {
    return { ok: false, message: `You already own the ${item.name} in your ranged arsenal.` };
  }

  state.money -= item.price;
  state.flags['bought_armory_gear'] = true;
  state.relationships.armoryDealer = fairAdd(state.relationships.armoryDealer, 10);

  if (item.weapon) {
    addOwnedWeapon(state, item.weapon);
    const totalCount =
      item.weapon.kind === 'melee'
        ? getOwnedMeleeWeapons(state).length
        : getOwnedRangedWeapons(state).length;
    return {
      ok: true,
      message: `Added ${item.name} to your ${item.weapon.kind} arsenal (${totalCount} owned, -$${item.price}).`,
    };
  }
  if (item.category === 'armor' && item.armorBonus) {
    state.powers.armorStrength += item.armorBonus;
    if (item.armorTier === 'helmet') {
      state.wearingHelmet = true;
    } else {
      state.ownedArmorTier = item.armorTier ?? 'kevlar';
      state.flags['bought_kevlar'] = true;
      if (!state.powers.armorDescription) {
        state.powers.armorDescription = item.name.toLowerCase();
      }
    }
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
    return { ok: false, message: 'This blueprint is not currently available.' };
  }
  if (state.attributes.intelligence < recipe.minInt) {
    return { ok: false, message: `Requires INT ${recipe.minInt}+.` };
  }
  if (state.skills.engineering < recipe.minEngineering) {
    return { ok: false, message: `Requires Engineering ${recipe.minEngineering}+.` };
  }
  if (
    recipe.minIntPlusEng &&
    state.attributes.intelligence + state.skills.engineering < recipe.minIntPlusEng
  ) {
    return {
      ok: false,
      message: `Requires INT + Engineering ${recipe.minIntPlusEng}+.`,
    };
  }
  if (state.resourcePoints < recipe.resourceCost) {
    return { ok: false, message: `Requires ${recipe.resourceCost} Resource Points.` };
  }

  state.resourcePoints -= recipe.resourceCost;
  state.flags['crafted_item'] = true;
  addSkill(state, 'engineering', 5);
  const detail = recipe.apply(state);
  if (recipe.craftedLabel) {
    const craftedLabels = state.powers.craftedPowerLabels ?? [];
    if (!craftedLabels.includes(recipe.craftedLabel)) {
      state.powers.craftedPowerLabels = [...craftedLabels, recipe.craftedLabel];
    }
  }
  return { ok: true, message: detail };
}

export type WorkshopRdTarget = 'armor' | 'ray' | 'targeting';
export type WorkshopRdRisk = 'safe' | 'experimental' | 'ultra';

export function ensureWorkshopRdState(state: GameState): WorkshopRdState {
  if (!state.workshopRd) {
    state.workshopRd = {
      armorLevel: 0,
      rayLevel: 0,
      targetingLevel: 0,
      armorPenalty: 0,
      rayPenalty: 0,
      targetingPenalty: 0,
    };
  }
  return state.workshopRd;
}

export function getWorkshopRdCost(state: GameState, target: WorkshopRdTarget): number {
  const rd = ensureWorkshopRdState(state);
  const level =
    target === 'armor' ? rd.armorLevel : target === 'ray' ? rd.rayLevel : rd.targetingLevel;
  return Math.min(50, 10 + level * 10);
}

export function runWorkshopExperiment(
  state: GameState,
  target: WorkshopRdTarget,
  risk: WorkshopRdRisk,
): { ok: boolean; succeeded: boolean; message: string } {
  const rd = ensureWorkshopRdState(state);
  if (target === 'armor' && state.powers.armorStrength <= 0 && rd.armorPenalty <= 0) {
    return { ok: false, succeeded: false, message: 'Requires existing armor or suit to upgrade.' };
  }
  if (target === 'ray' && !state.powers.rayName) {
    return { ok: false, succeeded: false, message: 'Requires an active ray or mounted emitter to upgrade.' };
  }
  if (target === 'targeting' && !state.powers.targetingComputerName) {
    return { ok: false, succeeded: false, message: 'Requires a Targeting Computer or HUD Visor to upgrade.' };
  }

  const level =
    target === 'armor' ? rd.armorLevel : target === 'ray' ? rd.rayLevel : rd.targetingLevel;
  if (level >= 3) {
    return { ok: false, succeeded: false, message: 'This system is already at maximum R&D tier (3/3).' };
  }

  const cost = getWorkshopRdCost(state, target);
  if (state.resourcePoints < cost) {
    return { ok: false, succeeded: false, message: `Requires ${cost} Resource Points.` };
  }

  state.resourcePoints -= cost;
  state.flags['crafted_item'] = true;
  addSkill(state, 'engineering', 4);

  const techScore = state.attributes.intelligence + state.skills.engineering;
  const threshold =
    risk === 'safe' ? 0 : risk === 'experimental' ? 55 + level * 15 : 85 + level * 20;
  const succeeded = risk === 'safe' || techScore >= threshold;

  if (target === 'armor') {
    if (succeeded) {
      const gain = risk === 'safe' ? 4 : risk === 'experimental' ? 10 : 18;
      state.powers.armorStrength += gain;
      rd.armorLevel += 1;
      return {
        ok: true,
        succeeded: true,
        message: `R&D Success (${risk})! Armor upgraded by +${gain} (now Armor ${state.powers.armorStrength}).`,
      };
    }
    const loss = Math.min(state.powers.armorStrength, risk === 'experimental' ? 8 : 16);
    state.powers.armorStrength = Math.max(0, state.powers.armorStrength - loss);
    rd.armorPenalty += loss;
    return {
      ok: true,
      succeeded: false,
      message: `R&D Overload (${risk})! Stress fractures degraded your Armor by -${loss} (now Armor ${state.powers.armorStrength}) until repaired!`,
    };
  }

  if (target === 'ray') {
    if (succeeded) {
      const gain = risk === 'safe' ? 6 : risk === 'experimental' ? 14 : 24;
      state.powers.rayDamage += gain;
      rd.rayLevel += 1;
      return {
        ok: true,
        succeeded: true,
        message: `R&D Success (${risk})! ${state.powers.rayName} output boosted by +${gain} (now Dmg ${state.powers.rayDamage}).`,
      };
    }
    const loss = Math.min(Math.max(0, state.powers.rayDamage - 5), risk === 'experimental' ? 8 : 16);
    state.powers.rayDamage = Math.max(5, state.powers.rayDamage - loss);
    rd.rayPenalty += loss;
    return {
      ok: true,
      succeeded: false,
      message: `R&D Burnout (${risk})! Focusing coils cracked, reducing ${state.powers.rayName} by -${loss} Dmg (now ${state.powers.rayDamage}) until repaired!`,
    };
  }

  // targeting
  if (succeeded) {
    const gain = risk === 'safe' ? 5 : risk === 'experimental' ? 12 : 20;
    addSkill(state, 'marksmanship', gain, false);
    rd.targetingLevel += 1;
    return {
      ok: true,
      succeeded: true,
      message: `R&D Success (${risk})! Targeting telemetry sharpened (+${gain} Marksmanship; now ${state.skills.marksmanship}).`,
    };
  }
  const loss = Math.min(state.skills.marksmanship, risk === 'experimental' ? 8 : 16);
  state.skills.marksmanship = Math.max(0, state.skills.marksmanship - loss);
  rd.targetingPenalty += loss;
  return {
    ok: true,
    succeeded: false,
    message: `R&D Calibration Crash (${risk})! Sensor drift degraded Marksmanship by -${loss} (now ${state.skills.marksmanship}) until repaired!`,
  };
}

export function repairWorkshopSystem(
  state: GameState,
  target: WorkshopRdTarget,
): { ok: boolean; message: string } {
  const rd = ensureWorkshopRdState(state);
  const repairCost = 10;
  const penalty =
    target === 'armor' ? rd.armorPenalty : target === 'ray' ? rd.rayPenalty : rd.targetingPenalty;
  if (penalty <= 0) {
    return { ok: false, message: 'This system is not damaged.' };
  }
  if (state.resourcePoints < repairCost) {
    return { ok: false, message: `Requires ${repairCost} Resource Points to repair.` };
  }
  state.resourcePoints -= repairCost;

  if (target === 'armor') {
    state.powers.armorStrength += penalty;
    rd.armorPenalty = 0;
    return {
      ok: true,
      message: `Repaired damaged armor plates (+${penalty} Armor restored; now Armor ${state.powers.armorStrength}).`,
    };
  }
  if (target === 'ray') {
    state.powers.rayDamage += penalty;
    rd.rayPenalty = 0;
    return {
      ok: true,
      message: `Replaced scorched emitter coils (+${penalty} Ray Dmg restored; now ${state.powers.rayDamage}).`,
    };
  }
  state.skills.marksmanship = Math.min(100, state.skills.marksmanship + penalty);
  rd.targetingPenalty = 0;
  return {
    ok: true,
    message: `Recalibrated damaged targeting sensors (+${penalty} Marksmanship restored; now ${state.skills.marksmanship}).`,
  };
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
