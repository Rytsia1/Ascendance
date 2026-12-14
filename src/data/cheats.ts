import type { FamilyMemberId } from '../types/gameState';
import type { CheatCodeDefinition } from '../types/powers';
import { addAttribute, addSkill, fairAdd } from '../engine/stats';

function boostAllRelationships(state: Parameters<CheatCodeDefinition['apply']>[0], delta: number): void {
  state.relationships.detectiveHalloway = fairAdd(state.relationships.detectiveHalloway, delta);
  state.relationships.armoryDealer = fairAdd(state.relationships.armoryDealer, delta);
  state.relationships.docksBroker = fairAdd(state.relationships.docksBroker, delta);
  state.relationships.uhaContact = fairAdd(state.relationships.uhaContact, delta);
  for (const id of ['joshua', 'amanda', 'brian', 'rosemary'] as FamilyMemberId[]) {
    if (state.family[id].alive) {
      state.family[id].relationship = fairAdd(state.family[id].relationship, delta);
    }
  }
}

export const CHEAT_CODES: CheatCodeDefinition[] = [
  {
    code: 'AllForOne',
    aliases: ['allforone'],
    description: 'Unlocks powers from all 10 Power Origins simultaneously in the Power Forge.',
    cheatWeight: 1,
    apply: (s) => {
      s.allForOneUnlocked = true;
      return 'AllForOne activated! You now have access to powers across all 10 Origins in the Power Forge.';
    },
  },
  {
    code: 'powerbooster',
    description: 'Grants +100 extra Hero Points.',
    cheatWeight: 1,
    apply: (s) => {
      s.startingHeroPoints += 100;
      s.heroPointsRemaining += 100;
      return `Granted +100 Hero Points (available: ${s.heroPointsRemaining}).`;
    },
  },
  {
    code: 'megabooster',
    description: 'Grants +200 extra Hero Points.',
    cheatWeight: 1,
    apply: (s) => {
      s.startingHeroPoints += 200;
      s.heroPointsRemaining += 200;
      return `Granted +200 Hero Points (available: ${s.heroPointsRemaining}).`;
    },
  },
  {
    code: 'touchedbymidas',
    description: 'Start with an extra $30,000.',
    cheatWeight: 1,
    apply: (s) => {
      s.money += 30000;
      return 'Fortunate windfall! Added $30,000 to your starting funds.';
    },
  },
  {
    code: 'alldone',
    description: 'Allows instant completion of your day-job work project.',
    cheatWeight: 1,
    apply: (s) => {
      s.cheatAutoFinishWork = true;
      s.civilian.workProgress = 100;
      return 'All-nighter overdrive enabled: your work assignment is already at 100%.';
    },
  },
  {
    code: 'strengthofgoliath',
    description: 'Grants +20 Starting STR.',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'strength', 20);
      return `Magliblirium Surge: STR +20 (now ${s.attributes.strength}).`;
    },
  },
  {
    code: 'agilityofaspider',
    description: 'Grants +20 Starting AGI.',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'agility', 20);
      return `Magliblirium Surge: AGI +20 (now ${s.attributes.agility}).`;
    },
  },
  {
    code: 'enduranceofabear',
    description: 'Grants +20 Starting END (+80 Max HP).',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'endurance', 20);
      return `Magliblirium Surge: END +20 (Max HP is now ${s.maxHp}).`;
    },
  },
  {
    code: 'intelligenceofnewton',
    description: 'Grants +20 Starting INT.',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'intelligence', 20);
      return `Magliblirium Surge: INT +20 (now ${s.attributes.intelligence}).`;
    },
  },
  {
    code: 'psycheofstubborness',
    aliases: ['psycheofstubbornness'],
    description: 'Grants +20 Starting PSY.',
    cheatWeight: 2,
    apply: (s) => {
      addAttribute(s, 'psyche', 20);
      return `Magliblirium Surge: PSY +20 (now ${s.attributes.psyche}).`;
    },
  },
  {
    code: 'ultimatefighter',
    description: 'Grants +50 Fighting.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'fighting', 50, false);
      return `Combat Mastery: Fighting is now ${s.skills.fighting}.`;
    },
  },
  {
    code: 'bullseye',
    description: 'Grants +50 Marksmanship.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'marksmanship', 50, false);
      return `Deadeye Mastery: Marksmanship is now ${s.skills.marksmanship}.`;
    },
  },
  {
    code: 'greatengineer',
    description: 'Grants +50 Engineering.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'engineering', 50, false);
      return `Master Artificer: Engineering is now ${s.skills.engineering}.`;
    },
  },
  {
    code: 'giftoflife',
    description: 'Grants +50 First Aid.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'firstAid', 50, false);
      return `Field Surgeon: First Aid is now ${s.skills.firstAid}.`;
    },
  },
  {
    code: 'pulishertitle',
    aliases: ['pulitzertitle'],
    description: 'Grants +50 Journalism.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'journalism', 50, false);
      return `Investigative Legend: Journalism is now ${s.skills.journalism}.`;
    },
  },
  {
    code: 'superlawyer',
    description: 'Grants +50 Law.',
    cheatWeight: 1,
    apply: (s) => {
      addSkill(s, 'law', 50, false);
      return `Courtroom Ace: Law is now ${s.skills.law}.`;
    },
  },
  {
    code: 'friendswithall',
    description: 'Boosts all starting family & Fairfield City relationships (+25%).',
    cheatWeight: 1,
    apply: (s) => {
      boostAllRelationships(s, 25);
      return 'Warm Presence: your family and contacts across Fairfield City start closer to you.';
    },
  },
  {
    code: 'lovedbyall',
    description: 'Greatly boosts all starting family & Fairfield City relationships (+45%).',
    cheatWeight: 1,
    apply: (s) => {
      boostAllRelationships(s, 45);
      return 'Deep Trust: your family and contacts across Fairfield City start strongly loyal to you.';
    },
  },
];
