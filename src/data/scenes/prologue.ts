import type { SceneNode } from '../../types/scene';
import { POWER_ORIGINS } from '../origins';
import { fairAdd } from '../../engine/stats';

export const PROLOGUE_SCENES: Record<string, SceneNode> = {
  prologue_awakening: {
    id: 'prologue_awakening',
    chapterNumber: 0,
    chapterTitle: 'Prologue: The Pulse',
    heading: 'The Night of the Resonance Pulse',
    paragraphs: (s) => [
      `It happened on a rain-slicked Tuesday night as you were walking home from your shift as a ${s.civilian.occupationLabel}. Above Neo-Metropolis Bay, an OmniCorp orbital relay split the storm clouds with a column of violet light.`,
      'There was no thunder—only a deep harmonic hum that rattled your teeth and stopped every wristwatch on the avenue. Cars skidded to a halt. Power transformers detonated in cascading blue sparks. Then the wave hit you squarely in the chest.',
      'Instead of collapsing like everyone else on the sidewalk, something inside you answered the Pulse. In that blinding split second, you...',
    ],
    choices: POWER_ORIGINS.map((origin) => ({
      id: `origin_${origin.id}`,
      label: `${origin.name} — ${origin.tagline}`,
      hint: { kind: 'power', label: `${origin.name} Power Pool` },
      effect: (s) => {
        s.powerOrigin = origin.id;
        s.narrativeFeed.push(origin.awakeningFlavor);
      },
      nextSceneId: 'prologue_power_forge',
    })),
  },

  prologue_power_forge: {
    id: 'prologue_power_forge',
    mode: 'power_forge',
    chapterNumber: 0,
    chapterTitle: 'Prologue: The Power Forge',
    heading: 'Awaken Your Powers',
    paragraphs: (s) => [
      `Spend your Hero Points across Movement, Attributes, Defensive, Offensive, Miscellaneous, and Background Abilities to shape ${s.civilian.firstName}’s metahuman kit.`,
      s.powerOrigin === 'inventor'
        ? 'Inventor Tip: High Intelligence (INT 20–60) unlocks stronger exo-armor suits, targeting computers, and arm-mounted weaponry. Invest in INT first!'
        : s.allForOneUnlocked
          ? 'AllForOne Active: Powers from all 10 Power Origins are unlocked for your build.'
          : 'You can mix attributes, mobility, defenses, attacks, and utility powers—or reset your selections at any time before finalizing.',
    ],
    powerForgeNextSceneId: 'prologue_alias',
  },

  prologue_alias: {
    id: 'prologue_alias',
    mode: 'input',
    chapterNumber: 0,
    chapterTitle: 'Prologue: The Pulse',
    heading: 'Choose Your Codename',
    paragraphs: (s) => [
      'Over the next twelve weeks, you test your new abilities behind locked doors and across empty rooftops at 3:00 a.m. The media has started calling people like you "Ascendants."',
      'Whether Neo-Metropolis learns to cheer your name or whisper it in terror, you will need an alias to separate your new life from your civilian paycheck.',
      `What name will ${s.civilian.firstName} ${s.civilian.surname} answer to in the neon dark?`,
    ],
    input: {
      id: 'alias_input',
      prompt: 'Superhero / Vigilante / Supervillain Alias',
      placeholder: 'e.g. Nightspark, Iron Eclipse, Red Verdict',
      defaultValue: (s) => (s.civilian.alias === 'Unmasked' ? '' : s.civilian.alias),
      submitLabel: 'Claim This Name',
      maxLength: 32,
      onSubmit: (state, value) => {
        state.civilian.alias = value.trim() || 'Apex';
        state.flags['finished_power_forge'] = true;
        return 'prologue_costume';
      },
    },
  },

  prologue_costume: {
    id: 'prologue_costume',
    chapterNumber: 0,
    chapterTitle: 'Prologue: The Pulse',
    heading: 'Mask and Silhouette',
    paragraphs: (s) => [
      `${s.civilian.alias}. You say the name aloud in your dim ${s.civilian.apartment}, testing how it sounds over the hum of traffic outside. Now you need something to wear when cameras—or gun barrels—turn your way.`,
    ],
    choices: [
      {
        id: 'costume_iconic',
        label: 'A bold armored bodysuit with a high collar and unmistakable emblem across the chest.',
        hint: { kind: 'stat', label: 'Charismatic +10, Arrogant +10' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Bold armored bodysuit with an iconic chest emblem and matte mask';
          s.personality.charismatic = fairAdd(s.personality.charismatic, 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, 10);
        },
        nextSceneId: 'prologue_mindset',
      },
      {
        id: 'costume_stealth',
        label: 'A charcoal tactical trenchcoat, silent-sole boots, and a featureless shadow visor.',
        hint: { kind: 'stat', label: 'Cautious +10, Humble +10' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Charcoal tactical trenchcoat, silent boots, and shadow visor';
          s.personality.cautious = fairAdd(s.personality.cautious, 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, -10);
        },
        nextSceneId: 'prologue_mindset',
      },
      {
        id: 'costume_intimidating',
        label: 'Jagged obsidian plating and a glowing helmet meant to freeze criminals—or cops—in their tracks.',
        hint: { kind: 'stat', label: 'Aggressive +12, Harsh +10' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Jagged obsidian armor plating with a luminous visor helm';
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.personality.kind = fairAdd(s.personality.kind, -10);
        },
        nextSceneId: 'prologue_mindset',
      },
      {
        id: 'costume_street',
        label: 'Practical reinforced streetwear—hoodie, fingerless gloves, and a respirator mask that blends into crowds.',
        hint: { kind: 'stat', label: 'Humble +12, Cautious +8' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Reinforced dark streetwear, armored gloves, and half-face respirator';
          s.personality.arrogant = fairAdd(s.personality.arrogant, -12);
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
        },
        nextSceneId: 'prologue_mindset',
      },
    ],
  },

  prologue_mindset: {
    id: 'prologue_mindset',
    chapterNumber: 0,
    chapterTitle: 'Prologue: The Pulse',
    heading: 'What Will You Do With This Power?',
    paragraphs: (s) => [
      `Looking at your reflection in the cracked bathroom mirror—${s.civilian.costumeSummary.toLowerCase()}—one quiet question refuses to leave you alone. Neo-Metropolis is burning with new metahuman crime, corporate cover-ups, and terrified neighborhoods.`,
      'Before your first real night out, what drives you?',
    ],
    choices: [
      {
        id: 'mindset_hero',
        label: 'People need someone they can trust. I will use these powers to protect the innocent and stand in the light.',
        hint: { kind: 'path', label: 'Paladin +15, Kind +12' },
        effect: (s) => {
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 15);
          s.personality.kind = fairAdd(s.personality.kind, 12);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 8);
        },
        nextSceneId: 'ch1_start',
      },
      {
        id: 'mindset_vigilante',
        label: 'The Vanguard Bureau and OmniCorp are half the problem. I answer to my own conscience—no badges, no masters.',
        hint: { kind: 'path', label: 'Vigilante +15, Cautious +10' },
        effect: (s) => {
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -15);
          s.personality.cautious = fairAdd(s.personality.cautious, 10);
        },
        nextSceneId: 'ch1_start',
      },
      {
        id: 'mindset_villain',
        label: 'Power belongs to whoever has the spine to seize it. I am done scraping for rent while corporations own the skyline.',
        hint: { kind: 'path', label: 'Aggressive +15, Underworld Infamy +12' },
        effect: (s) => {
          s.personality.aggressive = fairAdd(s.personality.aggressive, 15);
          s.personality.kind = fairAdd(s.personality.kind, -12);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -18);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 12);
        },
        nextSceneId: 'ch1_start',
      },
    ],
  },
};
