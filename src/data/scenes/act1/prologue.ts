import type { OccupationId } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import { POWER_ORIGINS } from '../../origins';
import {
  addAttribute,
  addSkill,
  commitInitialMotivation,
  fairAdd,
  getDeceasedFamilyMembers,
  getLivingFamilyMembers,
  recordAlignmentAction,
} from '../../../engine/stats';
import { recordHiddenMemory } from '../../../engine/memory';

const OCCUPATIONS: Record<
  OccupationId,
  {
    label: string;
    salary: number;
    rent: number;
    apartment: string;
    project: string;
    bonusDesc: string;
    applyBonus: (s: Parameters<NonNullable<SceneNode['onEnter']>>[0]) => void;
  }
> = {
  reporter: {
    label: 'Fairfield Tribune Reporter',
    salary: 3200,
    rent: 1400,
    apartment: 'Midtown Walk-Up Studio',
    project: 'East Rail Extortion Desk Feature',
    bonusDesc: 'Journalism +20, Law +5',
    applyBonus: (s) => {
      addSkill(s, 'journalism', 20, false);
      addSkill(s, 'law', 5, false);
    },
  },
  engineer: {
    label: 'Midwest Rail & Grid Engineer',
    salary: 3800,
    rent: 1600,
    apartment: 'Riverfront Loft',
    project: 'Substation Relay Upgrade',
    bonusDesc: 'Engineering +20, INT +4',
    applyBonus: (s) => {
      addSkill(s, 'engineering', 20, false);
      addAttribute(s, 'intelligence', 4);
    },
  },
  attorney: {
    label: 'Legal Aid Attorney',
    salary: 3600,
    rent: 1550,
    apartment: 'Civic Square Flat',
    project: 'East Rail Tenant Defense Brief',
    bonusDesc: 'Law +20, Journalism +5, PSY +3',
    applyBonus: (s) => {
      addSkill(s, 'law', 20, false);
      addSkill(s, 'journalism', 5, false);
      addAttribute(s, 'psyche', 3);
    },
  },
  paramedic: {
    label: 'Fairfield General EMT',
    salary: 3000,
    rent: 1300,
    apartment: 'Westside One-Bedroom',
    project: 'Trauma Response Recertification',
    bonusDesc: 'First Aid +25, END +3',
    applyBonus: (s) => {
      addSkill(s, 'firstAid', 25, false);
      addAttribute(s, 'endurance', 3);
    },
  },
  clerk: {
    label: 'Night-Shift Freight Clerk',
    salary: 2600,
    rent: 1100,
    apartment: 'East Rail Basement Studio',
    project: 'Dockside Cargo Manifest Audit',
    bonusDesc: 'Fighting +10, Marksmanship +10, +$300 cash',
    applyBonus: (s) => {
      addSkill(s, 'fighting', 10, false);
      addSkill(s, 'marksmanship', 10, false);
      s.money += 300;
    },
  },
};

function formatNameList(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

export const PROLOGUE_SCENES: Record<string, SceneNode> = {
  // ── BEAT 1: CHILDHOOD MEMORY (13 YEARS AGO) ────────────────────────────────
  prologue_childhood_sky: {
    id: 'prologue_childhood_sky',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Thirteen Years Ago: The Night the Sky Cracked',
    paragraphs: (s) => [
      `You were still a kid when the world almost ended, ${s.civilian.firstName}. Nobody on the evening broadcasts knew it at the time, because the United Nations kept the interception classified until the rock was already breaking apart above the upper atmosphere.`,
      'They did not use nuclear warheads. Instead, a covert orbital strike drove hundreds of unmanned kinetic impactors into the exact same fracture point, one after another, until the extinction-sized asteroid shattered in high orbit. Humanity cheered—until the fragments started falling across every continent.',
      'Embedded inside those stones was something no lab on Earth had ever cataloged: Magliblirium. Within months, ordinary people who found untouched shards began manifesting impossible abilities. You remember staring up at the amber streaks over Fairfield City—just outside Chicago—from the streets where you grew up.',
    ],
    choices: [
      {
        id: 'childhood_south_docks',
        label: 'South Docks — watching the streaks reflect off Lake Michigan between freight cranes and salt-bitten shipyards.',
        hint: { kind: 'stat', label: 'END +2, Fighting +6, Cautious +6' },
        effect: (s) => {
          s.childhoodBackground = 'south_docks';
          addAttribute(s, 'endurance', 2);
          addSkill(s, 'fighting', 6, false);
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
        },
        nextSceneId: 'prologue_family_joshua',
      },
      {
        id: 'childhood_east_rail',
        label: 'East Rail — leaning out a third-floor brick window while freight trains rattled the elevated steel tracks below.',
        hint: { kind: 'stat', label: 'AGI +2, Marksmanship +6, Aggressive +4' },
        effect: (s) => {
          s.childhoodBackground = 'east_rail';
          addAttribute(s, 'agility', 2);
          addSkill(s, 'marksmanship', 6, false);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 4);
        },
        nextSceneId: 'prologue_family_joshua',
      },
      {
        id: 'childhood_oakridge',
        label: 'Oakridge — standing on a quiet tree-lined lawn on Fairfield’s west ridge while neighbors whispered on their porches.',
        hint: { kind: 'stat', label: 'INT +2, Journalism +6, Charismatic +6' },
        effect: (s) => {
          s.childhoodBackground = 'oakridge';
          addAttribute(s, 'intelligence', 2);
          addSkill(s, 'journalism', 6, false);
          s.personality.charismatic = fairAdd(s.personality.charismatic, 6);
        },
        nextSceneId: 'prologue_family_joshua',
      },
    ],
  },

  // ── BEAT 2: FAMILY STATUS (JOSHUA, AMANDA, BRIAN, ROSEMARY) ────────────────
  prologue_family_joshua: {
    id: 'prologue_family_joshua',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Those Who Remained: Joshua',
    paragraphs: (s) => [
      `Thirteen years is long enough for a city to change—and long enough for a family to weather storms that have nothing to do with asteroids. Your father, Joshua ${s.civilian.surname}, was the quiet anchor of your childhood, with grease-stained cuffs and a voice that could calm a room without raising itself.`,
      `When you look back on the years between that night and today, what became of Joshua ${s.civilian.surname}?`,
    ],
    choices: [
      {
        id: 'joshua_alive',
        label: 'Joshua is still here—gray at the temples now, stubborn as ever, still living in Fairfield City and checking in on you.',
        effect: (s) => {
          s.family.joshua = { alive: true, relationship: 64 };
        },
        nextSceneId: 'prologue_family_amanda',
      },
      {
        id: 'joshua_deceased_work',
        label: 'Joshua is gone. An industrial crane failure at the Fairfield yards took him before you ever reached adulthood.',
        effect: (s) => {
          s.family.joshua = {
            alive: false,
            relationship: 0,
            lossCause: 'an industrial accident at the Fairfield yards',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
        },
        nextSceneId: 'prologue_family_amanda',
      },
      {
        id: 'joshua_deceased_illness',
        label: 'Joshua is gone. A slow, unforgiving illness hollowed him out over two brutal Midwest winters.',
        effect: (s) => {
          s.family.joshua = {
            alive: false,
            relationship: 0,
            lossCause: 'a long illness',
          };
          s.personality.kind = fairAdd(s.personality.kind, 4);
        },
        nextSceneId: 'prologue_family_amanda',
      },
    ],
  },

  prologue_family_amanda: {
    id: 'prologue_family_amanda',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Those Who Remained: Amanda',
    paragraphs: (s) => [
      `Your mother, Amanda ${s.civilian.surname}, had the sharpest memory in the house—the kind of woman who noticed a lie in your posture before you even finished opening the front door.`,
      `Where is Amanda ${s.civilian.surname} now?`,
    ],
    choices: [
      {
        id: 'amanda_alive',
        label: 'Amanda is still here—sharp-eyed, warm, and still insisting you eat properly whenever you stop by.',
        effect: (s) => {
          s.family.amanda = { alive: true, relationship: 68 };
        },
        nextSceneId: 'prologue_family_brian',
      },
      {
        id: 'amanda_deceased_illness',
        label: 'Amanda is gone. A sudden medical crisis took her one autumn evening while the hospital waiting room blurred around you.',
        effect: (s) => {
          s.family.amanda = {
            alive: false,
            relationship: 0,
            lossCause: 'a sudden medical crisis',
          };
          s.personality.kind = fairAdd(s.personality.kind, 4);
        },
        nextSceneId: 'prologue_family_brian',
      },
      {
        id: 'amanda_deceased_crossfire',
        label: 'Amanda is gone. She was caught in the wrong intersection during an early powered street clash years ago.',
        effect: (s) => {
          s.family.amanda = {
            alive: false,
            relationship: 0,
            lossCause: 'crossfire during an early powered street clash',
          };
          recordHiddenMemory(s, {
            id: 'prologue_lost_amanda_crossfire',
            subject: 'family_amanda',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_amanda',
          });
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
        },
        nextSceneId: 'prologue_family_brian',
      },
    ],
  },

  prologue_family_brian: {
    id: 'prologue_family_brian',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Those Who Remained: Brian',
    paragraphs: (s) => [
      `Your older brother, Brian ${s.civilian.surname}, was the first to dare you onto rusted rooftops and the first to step in front of you when older kids got mean.`,
      `What happened to Brian ${s.civilian.surname}?`,
    ],
    choices: [
      {
        id: 'brian_alive',
        label: 'Brian is still here—working long shifts across Fairfield, trading dry jokes with you, and quietly watching your back.',
        effect: (s) => {
          s.family.brian = { alive: true, relationship: 62 };
        },
        nextSceneId: 'prologue_family_rosemary',
      },
      {
        id: 'brian_deceased_accident',
        label: 'Brian is gone. Black ice on the highway south toward Chicago ended his life in a single blinding second.',
        effect: (s) => {
          s.family.brian = {
            alive: false,
            relationship: 0,
            lossCause: 'a winter highway crash outside Chicago',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
        },
        nextSceneId: 'prologue_family_rosemary',
      },
      {
        id: 'brian_deceased_street',
        label: 'Brian is gone. He stepped into an East Rail altercation to keep debt collectors off your doorstep and never walked back out.',
        effect: (s) => {
          s.family.brian = {
            alive: false,
            relationship: 0,
            lossCause: 'an East Rail street altercation',
          };
          recordHiddenMemory(s, {
            id: 'prologue_lost_brian_street',
            subject: 'family_brian',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_brian',
          });
          s.personality.aggressive = fairAdd(s.personality.aggressive, 5);
        },
        nextSceneId: 'prologue_family_rosemary',
      },
    ],
  },

  prologue_family_rosemary: {
    id: 'prologue_family_rosemary',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Those Who Remained: Rosemary',
    paragraphs: (s) => [
      `And finally, your younger sister, Rosemary ${s.civilian.surname}—the one who used to doodle impossible skylines in notebook margins and ask whether people with powers ever got lonely.`,
      `What became of Rosemary ${s.civilian.surname}?`,
    ],
    choices: [
      {
        id: 'rosemary_alive',
        label: 'Rosemary is still here—restless, sharp-witted, and determined to carve out a life bigger than Fairfield’s shadows.',
        effect: (s) => {
          s.family.rosemary = { alive: true, relationship: 68 };
        },
        nextSceneId: 'prologue_civilian_life',
      },
      {
        id: 'rosemary_deceased_illness',
        label: 'Rosemary is gone. A congenital heart condition stole her far too young, leaving half-finished sketchbooks in her closet.',
        effect: (s) => {
          s.family.rosemary = {
            alive: false,
            relationship: 0,
            lossCause: 'a congenital heart condition',
          };
          s.personality.kind = fairAdd(s.personality.kind, 5);
        },
        nextSceneId: 'prologue_civilian_life',
      },
      {
        id: 'rosemary_deceased_fire',
        label: 'Rosemary is gone. An electrical fire tore through a South Docks youth workshop before fire crews could breach the doors.',
        effect: (s) => {
          s.family.rosemary = {
            alive: false,
            relationship: 0,
            lossCause: 'a South Docks workshop fire',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 4);
        },
        nextSceneId: 'prologue_civilian_life',
      },
    ],
  },

  // ── BEAT 3: CIVILIAN LIFE & WORLDVIEW ──────────────────────────────────────
  prologue_civilian_life: {
    id: 'prologue_civilian_life',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Making a Living in Fairfield City',
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const deceased = getDeceasedFamilyMembers(s);
      const familyLine =
        living.length === 4
          ? `Having Joshua, Amanda, Brian, and Rosemary all still within a twenty-minute drive gives your life in Fairfield City a warm anchor—and four people you refuse to let get hurt.`
          : living.length > 0
            ? `Between the quiet ache of missing ${formatNameList(deceased.map((d) => d.firstName))} and staying close to ${formatNameList(living.map((m) => m.firstName))}, you learned early that survival in Fairfield City is measured paycheck by paycheck.`
            : `With Joshua, Amanda, Brian, and Rosemary all gone, the silence inside your apartment can feel louder than the el-trains outside. You survived by throwing yourself into work and never asking Fairfield for mercy.`;

      return [
        familyLine,
        'Before everything changed, what day job kept the lights on and shaped the skills you carry?',
      ];
    },
    choices: (Object.keys(OCCUPATIONS) as OccupationId[]).map((occId) => {
      const occ = OCCUPATIONS[occId];
      return {
        id: `occ_${occId}`,
        label: `${occ.label} — Salary $${occ.salary}/mo, Rent $${occ.rent}/mo.`,
        hint: { kind: 'skill', label: occ.bonusDesc },
        effect: (s) => {
          s.civilian.occupation = occId;
          s.civilian.occupationLabel = occ.label;
          s.civilian.monthlySalary = occ.salary;
          s.civilian.monthlyRent = occ.rent;
          s.civilian.apartment = occ.apartment;
          s.civilian.workProjectName = occ.project;
          occ.applyBonus(s);
        },
        nextSceneId: 'prologue_worldview',
      };
    }),
  },

  prologue_worldview: {
    id: 'prologue_worldview',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Thirteen Years of Powers, Seven Years of Silence',
    paragraphs: (s) => [
      `On the television mounted above the break-room sink at your job as a ${s.civilian.occupationLabel}, footage plays of the United Heroes Alliance—the UHA—clearing debris after a crisis overseas. Backed by the UN and free to operate on American soil without federal registration lists, the UHA is the closest thing this century has to living legends.`,
      'Yet whenever the anchors run an anniversary piece, another name always surfaces in lowered voices: Knightmare. Seven years ago, the strongest villain the world had ever seen vanished overnight. No body, no final broadcast, no verified explanation of what Knightmare could truly do—only an uneasy stillness that never quite feels permanent.',
      'Watching the broadcast before clocking out, where do your private thoughts quietly sit?',
    ],
    choices: [
      {
        id: 'worldview_trust_uha',
        label: '“The UHA holds the line when regular systems fail. If anyone carries that much power, they owe the world accountability.”',
        hint: { kind: 'path', label: 'Private Heroic leaning, UHA Standing +8, Public Trust +6' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 3,
            visibility: 'secret',
            sceneId: 'prologue_worldview',
          });
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, 8);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 6);
          s.personality.kind = fairAdd(s.personality.kind, 8);
        },
        nextSceneId: 'prologue_magliblirium',
      },
      {
        id: 'worldview_skeptic',
        label: '“The UHA chases global headlines while Fairfield’s back alleys bleed. And seven years of silence from Knightmare feels like a held breath.”',
        hint: { kind: 'path', label: 'Private Vigilante leaning, Cautious +10' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 3,
            visibility: 'secret',
            sceneId: 'prologue_worldview',
          });
          s.personality.cautious = fairAdd(s.personality.cautious, 10);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -6);
        },
        nextSceneId: 'prologue_magliblirium',
      },
      {
        id: 'worldview_ambition',
        label: '“Heroes write speeches; power writes reality. If Knightmare walked away from the top of the food chain, someone else will eventually climb up.”',
        hint: { kind: 'path', label: 'Private Villainous leaning, Underworld Infamy +6, Aggressive +10' },
        effect: (s) => {
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 3,
            visibility: 'secret',
            sceneId: 'prologue_worldview',
          });
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 6);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 10);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -10);
        },
        nextSceneId: 'prologue_magliblirium',
      },
    ],
  },

  // ── BEAT 4: DISCOVERING MAGLIBLIRIUM ("PHILOSOPHER STONE") ─────────────────
  prologue_magliblirium: {
    id: 'prologue_magliblirium',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'The Philosopher Stone',
    paragraphs: (s) => {
      const spot =
        s.childhoodBackground === 'south_docks'
          ? 'a collapsed limestone seawall along South Docks exposed by low lake water'
          : s.childhoodBackground === 'east_rail'
            ? 'a cracked brick culvert beneath the disused East Rail switchyard'
            : 'a storm-washed drainage bank behind an old Oakridge retaining wall';
      return [
        `Everyone assumes that thirteen years after the asteroid broke apart, every scrap of Magliblirium on Earth has already been dug up, hoarded, or spent. On a damp Thursday evening, cutting past ${spot}, you discover they are wrong.`,
        'Wedged inside split concrete is an uncut shard no larger than your thumb—dark glass veined with a faint, steady luminescence. A Philosopher Stone, untouched since the night the sky burned.',
        'You reach down before thinking twice. The instant your bare skin touches it, there is no pain, no sickness, no voice whispering a bargain—only a clean, resonant clarity as the crystal dissolves completely into you. In that quiet, impossible moment, your mind and body awaken as...',
      ];
    },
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

  // ── BEAT 5: POWER FORGE, ALIAS, COSTUME & 3-MONTH TIME SKIP (INITIAL MOTIVATION)
  prologue_power_forge: {
    id: 'prologue_power_forge',
    mode: 'power_forge',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Power Forge',
    heading: 'Shape Your Awakening',
    paragraphs: (s) => [
      `Spend your Hero Points across Movement, Attributes, Defensive, Offensive, Miscellaneous, and Background Abilities to define ${s.civilian.firstName}’s Magliblirium-awakened kit.`,
      s.powerOrigin === 'inventor'
        ? 'Inventor Tip: High Intelligence (INT 20–60) unlocks stronger exo-armor suits, targeting computers, and arm-mounted weaponry. Invest in INT first!'
        : s.allForOneUnlocked
          ? 'AllForOne Active: Powers from all 10 Power Origins are unlocked for your build.'
          : 'Mix attributes, mobility, defenses, attacks, and utility abilities freely—you can reset your selections at any time before confirming.',
    ],
    powerForgeNextSceneId: 'prologue_alias',
  },

  prologue_alias: {
    id: 'prologue_alias',
    mode: 'input',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'A Name for the Dark',
    paragraphs: (s) => [
      'You tell no one. Not your coworkers, not the police, and not the people who share your surname. In a city like Fairfield, a face without a mask is a target with an address.',
      `Before you ever step out onto the rooftops, what name will ${s.civilian.firstName} ${s.civilian.surname} answer to?`,
    ],
    input: {
      id: 'alias_input',
      prompt: 'Your Masked Alias',
      placeholder: 'e.g. Ashfall, Nightjar, Red Verdict',
      defaultValue: (s) => (s.civilian.alias === 'Unmasked' ? '' : s.civilian.alias),
      submitLabel: 'Claim This Alias',
      maxLength: 32,
      onSubmit: (state, value) => {
        state.civilian.alias = value.trim() || 'Ashfall';
        state.flags['finished_power_forge'] = true;
        return 'prologue_costume';
      },
    },
  },

  prologue_costume: {
    id: 'prologue_costume',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Fragments',
    heading: 'Mask and Silhouette',
    paragraphs: (s) => [
      `${s.civilian.alias}. You test the name under your breath in your ${s.civilian.apartment}. Next comes the gear you will wear when security cameras—or gun barrels—swing your way.`,
    ],
    choices: [
      {
        id: 'costume_iconic',
        label: 'A structured armored bodysuit with a clean emblem—meant to be recognized from a block away.',
        hint: { kind: 'stat', label: 'Charismatic +10, Arrogant +8' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Structured armored bodysuit with a clean chest emblem and matte mask';
          s.personality.charismatic = fairAdd(s.personality.charismatic, 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, 8);
        },
        nextSceneId: 'prologue_timeskip',
      },
      {
        id: 'costume_stealth',
        label: 'A weatherproof charcoal coat, soft-sole tactical boots, and a featureless shadow visor.',
        hint: { kind: 'stat', label: 'Cautious +10, Humble +10' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Weatherproof charcoal coat, silent boots, and shadow visor';
          s.personality.cautious = fairAdd(s.personality.cautious, 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, -10);
        },
        nextSceneId: 'prologue_timeskip',
      },
      {
        id: 'costume_intimidating',
        label: 'Angular dark plating and a stark visor helm built to end a fight before the first shot is fired.',
        hint: { kind: 'stat', label: 'Aggressive +12, Harsh +10' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Angular dark armor plating with a stark visor helm';
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.personality.kind = fairAdd(s.personality.kind, -10);
        },
        nextSceneId: 'prologue_timeskip',
      },
      {
        id: 'costume_street',
        label: 'Reinforced everyday streetwear—heavy jacket, padded gloves, and a low-profile respirator mask.',
        hint: { kind: 'stat', label: 'Humble +12, Cautious +8' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Reinforced dark streetwear, padded gloves, and half-face respirator';
          s.personality.arrogant = fairAdd(s.personality.arrogant, -12);
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
        },
        nextSceneId: 'prologue_timeskip',
      },
    ],
  },

  prologue_timeskip: {
    id: 'prologue_timeskip',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Three Months Later',
    heading: 'Three Months in the Quiet',
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const coverLine =
        living.length > 0
          ? `By day you keep your shift as a ${s.civilian.occupationLabel} and smile through dinners with ${formatNameList(living.map((m) => m.firstName))}, hiding bruised knuckles under long sleeves.`
          : `By day you keep your shift as a ${s.civilian.occupationLabel} and come home to an empty apartment where nobody asks why your knuckles are bruised.`;
      return [
        'Three months slip past. Twelve weeks of testing your reach in deserted rail yards at 3:00 a.m., measuring how hard you can hit concrete before it cracks, and learning not to panic when adrenaline spikes.',
        coverLine,
        'You are still a rookie—and Fairfield City does not know your mask exists yet. Before you step out into the rain for the first time, what true motivation anchors your start? (Your choices over coming chapters can eventually pull you onto another path, but convictions do not break overnight.)',
      ];
    },
    choices: [
      {
        id: 'timeskip_protect',
        label: '“Ordinary people in Fairfield have nobody standing between them and the dark. I will protect them—and hold myself to a line I won’t cross.”',
        hint: { kind: 'path', label: 'Starting Path: Hero · First Aid +5, Public Trust +5' },
        effect: (s) => {
          commitInitialMotivation(s, 'protect_fairfield', 'hero');
          recordHiddenMemory(s, {
            id: 'prologue_vow_hero',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_timeskip',
          });
          addSkill(s, 'firstAid', 5);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 5);
          s.personality.kind = fairAdd(s.personality.kind, 6);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 8);
          s.flags['completed_prologue'] = true;
          if (!s.completedChapters.includes('act1_prologue')) {
            s.completedChapters.push('act1_prologue');
          }
        },
        nextSceneId: 'ch1_start',
      },
      {
        id: 'timeskip_hunt',
        label: '“The police are stretched thin and the UHA only shows up for headlines. I will answer to my own conscience—no badges, no permission.”',
        hint: { kind: 'path', label: 'Starting Path: Vigilante · Fighting +5, Cautious +8' },
        effect: (s) => {
          commitInitialMotivation(s, 'own_justice', 'vigilante');
          recordHiddenMemory(s, {
            id: 'prologue_vow_vigilante',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'neutral',
            sceneId: 'prologue_timeskip',
          });
          addSkill(s, 'fighting', 5);
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -8);
          s.flags['completed_prologue'] = true;
          if (!s.completedChapters.includes('act1_prologue')) {
            s.completedChapters.push('act1_prologue');
          }
        },
        nextSceneId: 'ch1_start',
      },
      {
        id: 'timeskip_leverage',
        label: '“This city never gave me anything for playing by its rules. Now I have real power—and I am going to take control of my own fate, whatever it costs.”',
        hint: { kind: 'path', label: 'Starting Path: Villain · Marksmanship +5, Underworld Infamy +6' },
        effect: (s) => {
          commitInitialMotivation(s, 'seize_control', 'villain');
          recordHiddenMemory(s, {
            id: 'prologue_vow_villain',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_timeskip',
          });
          addSkill(s, 'marksmanship', 5);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 6);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -10);
          s.flags['completed_prologue'] = true;
          if (!s.completedChapters.includes('act1_prologue')) {
            s.completedChapters.push('act1_prologue');
          }
        },
        nextSceneId: 'ch1_start',
      },
    ],
  },
};
