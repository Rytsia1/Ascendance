import type {
  Attributes,
  GameState,
  HighSchoolAchievementId,
  HighSchoolCrushId,
  HomeType,
  MemorySubject,
  OccupationId,
  PostHsPathId,
  PowerOriginId,
} from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import {
  addAttribute,
  addSkill,
  commitInitialMotivation,
  fairAdd,
  getDeceasedFamilyMembers,
  getHouseholdFamilyMembers,
  getLivingFamilyMembers,
  recordAlignmentAction,
} from '../../../engine/stats';
import { STARTING_MELEE_WEAPONS, STARTING_RANGED_WEAPONS } from '../../gear';
import { recordHiddenMemory } from '../../../engine/memory';
import {
  getUtilityPowerBeat,
  hasAnyCognitiveSensoryPower,
} from '../utilityPowerReactivity';
import {
  getCodaVoiceLine,
  getCommuteVoiceLine,
  getFireEscapeVoiceLine,
} from '../../../engine/personalityVoice';
import {
  getCommuteExclusiveChoice,
  getCommuteOcampoNote,
  getCommuteProfilingParagraph,
  getCostumeReflectionParagraph,
  getNeedClothesParagraph,
  getOriginReactivity,
  getShiftExclusiveChoice,
  getShiftMattiasPrejudice,
  getTimeskipAppearanceLine,
} from '../characterReactivity';

type PrologueOccupationId =
  | 'ldi_systems'
  | 'ldi_legal'
  | 'ldi_comms'
  | 'ldi_safety'
  | 'ldi_security'
  | 'ldi_risk';

const PROLOGUE_OCCUPATIONS: Record<
  PrologueOccupationId,
  {
    label: string;
    choiceText: string;
    hintLabel: string;
    salary: number;
    project: string;
    applyBonus: (s: GameState) => void;
    shiftVignette: string;
  }
> = {
  ldi_systems: {
    label: 'LDI — Systems & Engineering Analyst',
    choiceText:
      'Systems & Engineering Analyst at Lakeshore Development & Infrastructure (LDI). Fourteenth-floor cubicles in Meridian—auditing aging city utility grids, telemetry logs, and infrastructure specs. You already have a reputation for falling behind quota.',
    hintLabel: 'Engineering +22 · INT +3 · $3,400/mo',
    salary: 3400,
    project: 'Meridian Grid Telemetry Audit',
    applyBonus: (s) => {
      addSkill(s, 'engineering', 22, false);
      addAttribute(s, 'intelligence', 3);
    },
    shiftVignette:
      'Vincent Monroe waves you through the LDI lobby turnstiles with an easy morning grin—"Surviving the parade traffic?"—before the elevator drops you onto fourteen. By ten, manager Jessica Penrose is already tapping your cubicle divider over a missing grid audit sheet that somehow vanished from the shared folder overnight. Across the aisle, Britney Moreau quietly hands you a clean backup template without breaking focus, while Mattias Cole—twenty-four, spotless suit, the owner’s nephew—leans past your monitor with a smug smirk: "Still chasing yesterday’s numbers? Careful, Jessica’s already got HR on speed dial." Near the breakroom, Catherine Silvestri from HR catches your eye with a warm, apologetic smile and reminds you softly to submit your log before five.',
  },
  ldi_legal: {
    label: 'LDI — Legal & Compliance Associate',
    choiceText:
      'Legal & Compliance Associate at Lakeshore Development & Infrastructure (LDI). Reviewing municipal permits, property acquisitions, and lease transfer clauses across Meridian and Old Ward—under strict deadlines you barely keep up with.',
    hintLabel: 'Law +22 · PSY +3 · $3,200/mo',
    salary: 3200,
    project: 'Old Ward Parcel Compliance Dossier',
    applyBonus: (s) => {
      addSkill(s, 'law', 22, false);
      addAttribute(s, 'psyche', 3);
    },
    shiftVignette:
      'Lobby guard Vincent Monroe holds the elevator door with a friendly nod, the only warm face before you hit the fluorescent hum of Legal & Compliance. Manager Jessica Penrose expects the Old Ward parcel binder on her desk by noon—except two zoning exhibits you filed yesterday are mysteriously mislabeled. Britney Moreau keeps her voice brisk and professional as she helps cross-check the docket numbers, while Mattias Cole strolls past holding a fresh espresso, loud enough for the bullpen to hear: "Don’t stress it—everyone knows we buffer extra time when your name’s on a file." In the corridor, Catherine Silvestri from HR checks in kindly, asking if you’re managing the workload while gently noting Jessica requested a performance follow-up.',
  },
  ldi_comms: {
    label: 'LDI — Communications & PR Specialist',
    choiceText:
      'Communications & PR Specialist at Lakeshore Development & Infrastructure (LDI). Drafting press releases, civic impact briefs, and public-relations damage control whenever LDI’s urban projects stall outside Meridian.',
    hintLabel: 'Journalism +22 · Law +5 · $3,000/mo',
    salary: 3000,
    project: 'Breaking Day Civic Impact Brief',
    applyBonus: (s) => {
      addSkill(s, 'journalism', 22, false);
      addSkill(s, 'law', 5, false);
    },
    shiftVignette:
      'Vincent Monroe jokes about the parade horns as he badges you into LDI Tower. Upstairs, Jessica Penrose wants three hundred polished words on LDI’s Breaking Day community pledge before lunch—and isn’t amused when the draft you uploaded is missing its final revisions. Britney Moreau professionally slides over the updated civic figures without commentary, while Mattias Cole grins over his shoulder after pitching the exact tagline you left in the shared notes: "Fast floor, rookie—maybe take notes next time." Outside the conference room, Catherine Silvestri from HR offers a sympathetic smile and a quiet reminder to keep your quarterly review checklist up to date.',
  },
  ldi_safety: {
    label: 'LDI — Health & Safety Coordinator',
    choiceText:
      'Health & Safety Coordinator at Lakeshore Development & Infrastructure (LDI). Auditing building emergency protocols, trauma kits, and contractor incident reports across LDI’s offices and reconstruction sites.',
    hintLabel: 'First Aid +24 · END +3 · $3,100/mo',
    salary: 3100,
    project: 'LDI Tower Emergency Triage Protocol',
    applyBonus: (s) => {
      addSkill(s, 'firstAid', 24, false);
      addAttribute(s, 'endurance', 3);
    },
    shiftVignette:
      'Vincent Monroe greets you warmly at the front desk and points out a contractor nursing a split knuckle in the first-aid room. You patch the man cleanly, only to get pulled aside by manager Jessica Penrose for turning in your floor evacuation audit ten minutes past her cutoff—after Mattias Cole "helpfully" delayed forwarding the east-wing sign-off sheet while flashing his golden-boy smile to the executives. Britney Moreau briskly prints a spare compliance copy so you don’t miss the afternoon filing, and Catherine Silvestri from HR pauses by your cubicle with friendly concern, encouraging you to catch your breath before the next check-in.',
  },
  ldi_security: {
    label: 'LDI — Corporate Security Desk',
    choiceText:
      'Corporate Security Desk at Lakeshore Development & Infrastructure (LDI). Managing HQ floor access, incident response, and executive-event crowd control inside LDI Tower—where one late report puts you straight on Jessica Penrose’s radar.',
    hintLabel: 'Fighting +22 · STR +3 · $3,100/mo',
    salary: 3100,
    project: 'Meridian HQ Access & Floor Incident Log',
    applyBonus: (s) => {
      addSkill(s, 'fighting', 22, false);
      addAttribute(s, 'strength', 3);
    },
    shiftVignette:
      'Down in LDI Tower’s glass lobby, Vincent Monroe greets every arriving employee by name and slides you a hot coffee as you take the access desk. Upstairs, manager Jessica Penrose runs a tight briefing on tonight’s Breaking Day executive reception—three VIP lines marked only by initials—and sharply criticizes a gap in last week’s visitor log that Mattias Cole conveniently flagged for leadership with a mocking half-smile. Britney Moreau keeps the shift roster crisp and professional, cutting off Mattias’s jab with a calm schedule update, while Catherine Silvestri from HR stops by with a friendly word of encouragement about keeping your attendance spotless this month.',
  },
  ldi_risk: {
    label: 'LDI — Risk & Asset Protection Coordinator',
    choiceText:
      'Risk & Asset Protection Coordinator at Lakeshore Development & Infrastructure (LDI). Overseeing camera coverage, perimeter audits, and armed-escort protocols for LDI’s high-value sites along Meridian and Cutler Yards.',
    hintLabel: 'Marksmanship +22 · AGI +3 · $3,200/mo',
    salary: 3200,
    project: 'Cutler Yards Site Perimeter Assessment',
    applyBonus: (s) => {
      addSkill(s, 'marksmanship', 22, false);
      addAttribute(s, 'agility', 3);
    },
    shiftVignette:
      'Vincent Monroe flashes a cheerful salute as you pass the lobby desk on your way up to Risk & Asset Protection. By eleven, manager Jessica Penrose is dissecting your Cutler Yards perimeter assessment line by line—specifically a missing camera blind-spot annex Mattias Cole quietly stripped from the packet before printing, grinning like he’s doing the company a favor while reminding everyone whose uncle signs the checks. Britney Moreau hands you the clean archive schematics with cool professionalism, and Catherine Silvestri from HR checks in kindly by the copier, gently urging you not to let one rough quarter define your record.',
  },
};

const HOME_TIER_ORDER: readonly HomeType[] = [
  'basement_studio',
  'shared_flat',
  'walkup_412',
  'rowhouse_hollis',
  'cutler_loft',
  'meridian_highrise',
  'meridian_penthouse',
];

const HOME_OPTIONS: Record<
  HomeType,
  { label: string; apartment: string; rent: number; prose: string }
> = {
  basement_studio: {
    label:
      'A basement studio under 412 Hollis Street, Old Ward ($850/month). Half-windows level with the sidewalk, damp brick along the back wall, and pipes overhead that rattle whenever anyone on the third floor runs the tap. Cheap, quiet, and mostly dark even at noon.',
    apartment: '412 Hollis Street, Unit B (Basement Studio)',
    rent: 850,
    prose: 'your basement studio under 412 Hollis',
  },
  shared_flat: {
    label:
      'A shared walk-up flat at 412 Hollis Street, Old Ward ($1,050/month). Two small bedrooms off a narrow hall, a fridge covered in stray magnets, and walls thin enough that nobody in the unit ever keeps a secret for long.',
    apartment: '412 Hollis Street, Unit 3A (Shared Flat)',
    rent: 1050,
    prose: 'your shared flat at 412 Hollis',
  },
  walkup_412: {
    label:
      'Your third-floor walk-up at 412 Hollis Street, Old Ward ($1,350/month). Over Ocampo’s Wash & Fold. Sloping floors, banging radiator, and the crack in the stairwell plaster—still yours if you can cover the new owners’ rate.',
    apartment: '412 Hollis Street, Old Ward (3rd-Floor Walk-Up)',
    rent: 1350,
    prose: 'your third-floor walk-up over Ocampo’s',
  },
  rowhouse_hollis: {
    label:
      'A narrow brick rowhouse on Hollis Street, Old Ward ($1,550/month). Two doors down from Ocampo’s. Two cramped stories, steep stairs, a porch step that gives an inch in the rain, and a back door nobody watches.',
    apartment: '418 Hollis Street, Old Ward (Brick Rowhouse)',
    rent: 1550,
    prose: 'your narrow brick rowhouse on Hollis Street',
  },
  cutler_loft: {
    label:
      'A renovated riverfront loft in Cutler Yards ($2,200/month). Exposed steel beams above the old brick warehouses, wide industrial windows facing the freight bridges, and enough open floor space to train without breaking the drywall.',
    apartment: 'Cutler Yards Riverfront Loft',
    rent: 2200,
    prose: 'your riverfront loft in Cutler Yards',
  },
  meridian_highrise: {
    label:
      'A one-bedroom glass high-rise apartment in downtown Meridian ($3,500/month). Keycard elevator, soundproofed windows twenty floors above Grand Street, and a clear view of the UHA regional tower across the plaza.',
    apartment: 'Meridian Tower, Floor 20 (High-Rise)',
    rent: 3500,
    prose: 'your glass high-rise apartment in Meridian',
  },
  meridian_penthouse: {
    label:
      'A penthouse overlooking Lake Michigan in Meridian ($6,000/month). Private roof access, wrap-around glass above the clouds, and the kind of silence only serious money buys in Fairfield City.',
    apartment: 'Meridian Lakeshore Penthouse',
    rent: 6000,
    prose: 'your penthouse overlooking Lake Michigan',
  },
};

const CHILDHOOD_PRIMARY_OPTIONS: Array<{
  attr: keyof Attributes;
  label: string;
  hintLabel: string;
}> = [
  {
    attr: 'strength',
    label:
      'You were unusually strong for your age. First one called to haul crates, move furniture, or shove a stuck freight door.',
    hintLabel: 'STR +10',
  },
  {
    attr: 'agility',
    label:
      'You were quick on your feet. Fast around corners, hard to tag, impossible to pin down in an alley.',
    hintLabel: 'AGI +10',
  },
  {
    attr: 'endurance',
    label:
      'You could take a hit and keep going. Cold mornings, long walks, bruised ribs—you just didn’t stay down.',
    hintLabel: 'END +10 (+40 HP)',
  },
  {
    attr: 'intelligence',
    label:
      'You were sharp. You figured out broken radios, homework, and adults’ lies before anyone else finished talking.',
    hintLabel: 'INT +10',
  },
  {
    attr: 'psyche',
    label:
      'You were stubborn and hard to rattle. When older kids tried to push you around, you stared right back until they blinked.',
    hintLabel: 'PSY +10',
  },
];

const CHILDHOOD_SECONDARY_OPTIONS: Array<{
  attr: keyof Attributes;
  label: string;
  hintLabel: string;
}> = [
  {
    attr: 'strength',
    label: 'You had real physical strength behind your frame.',
    hintLabel: 'STR +4',
  },
  {
    attr: 'agility',
    label: 'You moved with natural balance and quick reflexes.',
    hintLabel: 'AGI +4',
  },
  {
    attr: 'endurance',
    label: 'You had quiet stamina that outlasted everyone else.',
    hintLabel: 'END +4 (+16 HP)',
  },
  {
    attr: 'intelligence',
    label: 'You picked up books and patterns faster than anyone expected.',
    hintLabel: 'INT +4',
  },
  {
    attr: 'psyche',
    label: 'You had a calm nerve and an easy way of holding a room.',
    hintLabel: 'PSY +4',
  },
];

const CHILDHOOD_WEAKNESS_OPTIONS: Array<{
  attr: keyof Attributes;
  label: string;
  hintLabel: string;
}> = [
  {
    attr: 'strength',
    label: 'A little slight and underpowered. Heavy lifting and straight-up brawls never came easy.',
    hintLabel: 'STR -2',
  },
  {
    attr: 'agility',
    label: 'A bit clumsy. Loose floorboards, icy steps, and tight footwork had a way of catching you out.',
    hintLabel: 'AGI -2',
  },
  {
    attr: 'endurance',
    label: 'Short-winded and easy to wear down. Hard blows lingered longer than you ever admitted.',
    hintLabel: 'END -2 (-8 HP)',
  },
  {
    attr: 'intelligence',
    label: 'Scattered with books and theory. Long lectures and dense paperwork always made your eyes glaze over.',
    hintLabel: 'INT -2',
  },
  {
    attr: 'psyche',
    label: 'Soft-hearted and easy to shake. Loud rooms and cold stares got under your skin faster than they should.',
    hintLabel: 'PSY -2',
  },
];

const HIGH_SCHOOL_CRUSHES: Array<{
  id: Exclude<HighSchoolCrushId, 'none'>;
  name: string;
  gender: 'F' | 'M';
  subject: MemorySubject;
  choiceLabel: string;
  commuteText: string;
  timeskipFollowUp: string;
}> = [
  {
    id: 'alice',
    name: 'Alice',
    gender: 'F',
    subject: 'crush_alice',
    choiceLabel:
      'Alice (F). Always two chapters ahead of the teacher, ink smudges on her thumb, sharp enough to dismantle an argument in three quiet sentences.',
    commuteText:
      'Alice (F), from Fairfield Central. You haven’t texted since spring. "Breaking Day traffic has Meridian gridlocked outside my office. Saw someone who looked like you near the Green Line—still surviving Old Ward? Coffee sometime if either of us ever stops working overtime."',
    timeskipFollowUp:
      'Alice sent one more measured, polite text in November between late Meridian office audits asking if you were still alive on Hollis Street. You typed half an answer on a cold rooftop and never hit send.',
  },
  {
    id: 'claire',
    name: 'Claire',
    gender: 'F',
    subject: 'crush_claire',
    choiceLabel:
      'Claire (F). Track captain with tape wrapped around her ankles, fierce on the starting blocks, laughing like she never ran out of air.',
    commuteText:
      'Claire (F), from high school track. "Ran six miles along the lakefront before my first physio clients and the parade barriers went up. Thought of the old Fairfield Central bleachers. Tell me you’re not sitting inside all day."',
    timeskipFollowUp:
      'Claire tagged you in an old photo of the Fairfield Central track crew in late November after a long week coaching and taping ankles. You stared at how ordinary you looked in it for ten minutes.',
  },
  {
    id: 'maya',
    name: 'Maya',
    gender: 'F',
    subject: 'crush_maya',
    choiceLabel:
      'Maya (F). Paint under her fingernails, headphones hanging around her neck, warm and a little reckless—the only one in the Old Ward who treated rules like rough drafts.',
    commuteText:
      'Maya (F), from the Old Ward. "painted a mural on 7th after my cafe shift last night before the parade crews could wash the wall. u still on hollis? come look before the city buffs it."',
    timeskipFollowUp:
      'The city buffed Maya’s mural on 7th in October; between freelance sketches and cafe shifts, by December there was already a sharper one painted right over the primer.',
  },
  {
    id: 'damian',
    name: 'Damian',
    gender: 'M',
    subject: 'crush_damian',
    choiceLabel:
      'Damian (M). Varsity jacket worn thin at the elbows, competitive down to the bone, the guy everyone looked to when a game went sideways.',
    commuteText:
      'Damian (M), from Fairfield Central. "Meridian is a zoo for Breaking Day. Closing up the gym early and driving past Old Ward later—if you’re off shift, first round at 6th is on me. Don’t flake."',
    timeskipFollowUp:
      'Damian asked twice in November if you were training somewhere behind his back because you looked leaner across the shoulders. You blamed the stairs at 412 Hollis.',
  },
  {
    id: 'thomas',
    name: 'Thomas',
    gender: 'M',
    subject: 'crush_thomas',
    choiceLabel:
      'Thomas (M). Quiet in the back row with dog-eared notebooks, razor-sharp when he actually spoke, seeing angles nobody else caught.',
    commuteText:
      'Thomas (M), from high school. "Every Breaking Day broadcast quotes the same three talking points without checking the city archives. Thought of you—nobody else ever bothered reading the footnotes. How’s Hollis Street holding up?"',
    timeskipFollowUp:
      'Thomas emailed you a link to a buried zoning notice he pulled from the municipal archive about Hollis Street landlords in November, with a single dry line: "Thought you’d want to see who owns your block."',
  },
  {
    id: 'julian',
    name: 'Julian',
    gender: 'M',
    subject: 'crush_julian',
    choiceLabel:
      'Julian (M). Easy smile, dry humor, always knowing a shortcut through every locked door in school—the kind of charm that got him out of trouble twice a week.',
    commuteText:
      'Julian (M), from Fairfield Central. "Tell me you’re skipping the parade. Before my night shift starts, I know a quiet rooftop in Cutler Yards with a clean view of Meridian’s fireworks and zero crowds. Say the word."',
    timeskipFollowUp:
      'Julian’s name popped up on your phone once in December after a late shift—"Heard folks at the bar saying Old Ward’s getting loud at night. Stay smart"—and then a quick joke to change the subject.',
  },
];

const HIGH_SCHOOL_CRUSH_BY_ID = Object.fromEntries(
  HIGH_SCHOOL_CRUSHES.map((c) => [c.id, c]),
) as Record<Exclude<HighSchoolCrushId, 'none'>, (typeof HIGH_SCHOOL_CRUSHES)[number]>;

function ensureBackground(state: GameState) {
  if (!state.background) {
    state.background = { age: 24 };
  }
  return state.background;
}

const ORIGIN_CHOICES: Array<{ id: PowerOriginId; originLabel: string; label: string }> = [
  {
    id: 'earth',
    originLabel: 'Earth Origin',
    label:
      'Your bones go heavy. Not tired: heavy, dense, anchored, as if the floor has stopped holding you up and started holding on to you. Through your feet you can feel the whole building settle on its old brick, and the ground under the building, and the deep slow ache of the ground under that.',
  },
  {
    id: 'fire',
    originLabel: 'Fire Origin',
    label:
      'A heat rises under your skin like a fever that doesn’t make you sick. The radiator’s hiss suddenly sounds weak and far away. Your breath comes out hot enough that you can see it shimmer.',
  },
  {
    id: 'water',
    originLabel: 'Water Origin',
    label:
      'You hear the water. It’s in the pipes in the walls, in the glass by your bed, in the faucet that never quite stops dripping, and in your own veins. All of it is waiting, as if it’s been waiting your whole life for you to say something.',
  },
  {
    id: 'air',
    originLabel: 'Air Origin',
    label:
      'Every hair on your arms stands up. The air in the room turns grainy, and you can feel its weight and its direction. Somewhere over the lake a storm you can’t see is moving, and you know exactly where it is.',
  },
  {
    id: 'darkness',
    originLabel: 'Darkness Origin',
    label:
      'The shadows lean toward you. The lamp is still on. But the dark under the bed, behind the door, and in the corners has all turned to face you, the way a dog turns its head when it hears its name.',
  },
  {
    id: 'light',
    originLabel: 'Light Origin',
    label:
      'You see the light itself. Not the things it touches, but the light: bending around the window frame, pooling under the lamp, scattering off the dust. It has a texture. It looks like something you could pick up.',
  },
  {
    id: 'animal',
    originLabel: 'Animal Origin',
    label:
      'The world comes in through your nose. Wet plaster, rust, Mrs. Ocampo’s detergent rising through the floor, a dog three buildings away, and your own blood. Your heart is beating very fast, and some old part of you is not afraid at all. It’s hungry.',
  },
  {
    id: 'time',
    originLabel: 'Time Origin',
    label:
      'The clock on the wall stutters. The second hand ticks, hangs, ticks. A drop of water falls from the kitchen faucet, and you see it land before it lands. For one long moment you are standing a little ahead of everything else.',
  },
  {
    id: 'mental',
    originLabel: 'Mental Origin',
    label:
      'The walls get thin. Through them, the building comes in like six radios on six stations: a baby dreaming in 2A, the couple next door arguing about money without raising their voices, Mrs. Ocampo downstairs praying under her breath in Tagalog. None of it is said out loud.',
  },
  {
    id: 'inventor',
    originLabel: 'Inventor Origin',
    label:
      'Everything suddenly makes sense. The radiator, the lock on your door, the cheap clock on the wall: you can see how each one works, and why it fails, and three better ways to build it. Your head is full of drawings. Your hands want tools.',
  },
];

const FIRST_NIGHT_ACCIDENTS: Record<PowerOriginId, string> = {
  earth:
    'The floorboard under your chair splits down its whole length with a crack like a gunshot, and one leg of the chair punches through to the joist.',
  fire:
    'The kitchen curtain goes up in a sheet of yellow. You beat it out with a dish towel, burning your fingers, which makes no sense, because a minute ago you were the one on fire. The smoke alarm screams until you rip it off the ceiling.',
  water:
    'Every pipe in the kitchen wall shrieks at once. The one under the sink bursts, and then the water spraying out of it freezes in midair into a white, jagged fan.',
  air:
    'The kitchen window blows outward. You hear the glass hit Hollis Street three floors down, a long bright shatter, and then a car alarm and somebody swearing.',
  darkness:
    'Every bulb in the apartment pops at once. You fumble for your phone’s flashlight, and its beam goes a foot and then stops, as if the dark were a wall. It stays that way for most of a minute.',
  light:
    'There is a flash that leaves you blind and gasping on the floor. When your sight comes back, a black line is scorched across the wall above the stove, straight as a ruler, right through the calendar.',
  animal:
    'You don’t break anything except yourself. Your hand goes through the cabinet door before you know you’ve moved. There’s blood, a lot of it. Then, while you watch, the skin pulls itself shut, and the smell of the blood is the only thing left.',
  time:
    'The glass you knock off the table hangs in the air at knee height. You stare at it. Then everything catches up at once: the glass hits the floor and shatters, and the clock on the wall jumps forward four minutes and stops for good.',
  mental:
    'You push, just a little. Every person in the building wakes up at the same time. You hear all of them startle, all their hearts racing, all of them thinking what was that in a dozen different voices. The bathroom mirror cracks corner to corner from the pressure of your own headache.',
  inventor:
    'You take the microwave apart to see if you can, and then put it back together better. It’s much better. It also pulls so much power that the fuse box in the hall gives up, and the whole floor goes dark.',
};

function formatNameList(names: string[]): string {
  if (names.length === 0) return '';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} and ${names[1]}`;
  return `${names.slice(0, -1).join(', ')}, and ${names[names.length - 1]}`;
}

function getTreatmentTargetLabel(state: GameState): string {
  if (state.family.joshua.alive) return 'your father, Joshua';
  if (state.family.amanda.alive) return 'your mother, Amanda';
  if (state.family.brian.alive) return 'your brother, Brian';
  if (state.family.rosemary.alive) return 'your sister, Rosemary';
  return '';
}

function setAllLivingLocations(
  state: GameState,
  location: 'with_player' | 'fairfield' | 'out_of_city',
  cityName?: string,
): void {
  for (const m of getLivingFamilyMembers(state)) {
    state.family[m.id].location = location;
    state.family[m.id].cityName = cityName;
  }
}

export const PROLOGUE_SCENES: Record<string, SceneNode> = {
  // ── SECTION 1: GROWING UP IN FAIRFIELD (AGE 11 → 24) ───────────────────────
  prologue_childhood_sky: {
    id: 'prologue_childhood_sky',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: '1. Growing Up in Fairfield',
    paragraphs: () => [
      'You are eleven years old the night the sky cracks open.',
      'Nobody in the Old Ward knows what is happening at first—only that every car on Hollis Street stops dead in the crosswalk and people step out onto the asphalt staring northeast over Lake Michigan. Hundreds of thin amber scratches drag slowly across the black water, silent from this far down.',
      'Later everyone learns the short version: a rock the size of a small mountain was supposed to end the world, and people you will never meet threw unmanned machines at the exact same spot on it until it split in high orbit—no warheads, just metal and speed and math. Nobody asks where the pieces landed until ordinary people begin picking up strange veined stones—scientists name the mineral Magliblirium, though on the street everyone calls it the Philosopher Stone—and walking away able to lift a bus. No side effects. No fine print. Then came the heroes, the United Heroes Alliance, and the other kind.',
      'You are eleven, standing in the damp September air with your sleeves pulled over your knuckles, watching the streaks fade over the lake.',
    ],
    choices: [
      {
        id: 'childhood_sky_continue',
        label: 'Hold on to that night, and remember who you were.',
        nextSceneId: 'identity_name',
      },
    ],
  },

  prologue_childhood_strength: {
    id: 'prologue_childhood_strength',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Before the City Changed',
    paragraphs: (s) => [
      `Even before anyone in Fairfield knew what a powered person looked like, kids on your block noticed one thing about ${s.civilian.firstName} ${s.civilian.surname} before anything else.`,
      'Growing up, what were you best known for?',
    ],
    choices: CHILDHOOD_PRIMARY_OPTIONS.map((opt) => ({
      id: `child_primary_${opt.attr}`,
      label: opt.label,
      hint: { kind: 'stat', label: opt.hintLabel },
      effect: (s) => {
        addAttribute(s, opt.attr, 10);
        ensureBackground(s).childhoodPrimary = opt.attr;
      },
      nextSceneId: 'prologue_childhood_secondary',
    })),
  },

  prologue_childhood_secondary: {
    id: 'prologue_childhood_secondary',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'A Quieter Habit',
    paragraphs: () => [
      'Aside from that, the teachers and neighbors also noticed a quieter second habit.',
      'What else stood out about you as a kid?',
    ],
    choices: CHILDHOOD_SECONDARY_OPTIONS.map((opt) => ({
      id: `child_secondary_${opt.attr}`,
      label: opt.label,
      hint: { kind: 'stat', label: opt.hintLabel },
      visible: (s) => s.background?.childhoodPrimary !== opt.attr,
      effect: (s) => {
        addAttribute(s, opt.attr, 4);
        ensureBackground(s).childhoodSecondary = opt.attr;
      },
      nextSceneId: 'prologue_childhood_weakness',
    })),
  },

  prologue_childhood_weakness: {
    id: 'prologue_childhood_weakness',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Every Kid Has a Blind Spot',
    paragraphs: () => [
      'Nobody grows up without a blind spot—something you had to work around while everybody else made it look easy.',
      'What was your clearest weakness?',
    ],
    choices: CHILDHOOD_WEAKNESS_OPTIONS.map((opt) => ({
      id: `child_weakness_${opt.attr}`,
      label: opt.label,
      hint: { kind: 'stat', label: opt.hintLabel },
      visible: (s) =>
        s.background?.childhoodPrimary !== opt.attr &&
        s.background?.childhoodSecondary !== opt.attr,
      effect: (s) => {
        addAttribute(s, opt.attr, -2);
        ensureBackground(s).childhoodWeakness = opt.attr;
      },
      nextSceneId: 'prologue_family_joshua',
    })),
  },

  prologue_family_joshua: {
    id: 'prologue_family_joshua',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'The Photograph by the Mirror: Joshua',
    paragraphs: (s) => [
      `Tucked into the corner of the mirror next to your badge is an old four-by-six photograph, soft at the edges from moving apartments: the ${s.civilian.surname} family, taken on a lakefront bench years before everything got complicated.`,
      `Thirteen years is long enough for people to scatter, or not make it. First, your father, Joshua ${s.civilian.surname}.`,
    ],
    choices: [
      {
        id: 'joshua_alive',
        label:
          'He’s still here. Fifty-four, gray at the temples with calloused hands—deeply responsible and vocally protective, never hesitating to speak up the second he thinks one of his kids is walking into danger.',
        effect: (s) => {
          s.family.joshua = { alive: true, relationship: 64, location: 'fairfield' };
        },
        nextSceneId: 'prologue_family_amanda',
      },
      {
        id: 'joshua_deceased',
        label: 'He’s gone. There’s an empty chair where he used to sit.',
        nextSceneId: 'prologue_family_joshua_cause',
      },
    ],
  },

  prologue_family_joshua_cause: {
    id: 'prologue_family_joshua_cause',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'How You Lost Joshua',
    paragraphs: (s) => [`How did Fairfield take your father, Joshua ${s.civilian.surname}?`],
    choices: [
      {
        id: 'joshua_deceased_yards',
        label:
          'A workplace accident. A crane cable snapped at the Cutler Yards loading docks before you were old enough to know what to do with a suit and tie.',
        hint: { kind: 'stat', label: 'Cautious +4' },
        effect: (s) => {
          s.family.joshua = {
            alive: false,
            relationship: 0,
            lossCause: 'a crane cable snapping at the Cutler Yards loading docks',
            lossCategory: 'accident',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
        },
        nextSceneId: 'prologue_family_amanda',
      },
      {
        id: 'joshua_deceased_illness',
        label:
          'Illness. Two brutal Midwest winters and a slow illness that never let up took him piece by piece.',
        hint: { kind: 'stat', label: 'Kind +4' },
        effect: (s) => {
          s.family.joshua = {
            alive: false,
            relationship: 0,
            lossCause: 'a slow illness over two Midwest winters',
            lossCategory: 'illness',
          };
          s.personality.kind = fairAdd(s.personality.kind, 4);
        },
        nextSceneId: 'prologue_family_amanda',
      },
      {
        id: 'joshua_deceased_police',
        label:
          'Killed by police. A wrong-address Fairfield PD raid on Hollis Street ended in two gunshots before he even finished raising his hands. Internal affairs cleared the officer in three weeks.',
        hint: { kind: 'stat', label: 'Cautious +6 · Aggressive +4 · Halloway -6 · Public -4' },
        effect: (s) => {
          s.family.joshua = {
            alive: false,
            relationship: 0,
            lossCause: 'a botched Fairfield PD raid on Hollis Street',
            lossCategory: 'police',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 4);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, -6);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, -4);
          recordHiddenMemory(s, {
            id: 'prologue_lost_joshua_police',
            subject: 'family_joshua',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_joshua_cause',
          });
        },
        nextSceneId: 'prologue_family_amanda',
      },
      {
        id: 'joshua_deceased_criminal',
        label:
          'Killed by a criminal. An armed mugger cornered him behind the rail-yard bus stop after a late shift, took forty dollars from his wallet, and left him bleeding on the gravel.',
        hint: { kind: 'stat', label: 'Aggressive +6 · Pragmatic +4' },
        effect: (s) => {
          s.family.joshua = {
            alive: false,
            relationship: 0,
            lossCause: 'an armed mugger behind the rail-yard bus stop',
            lossCategory: 'criminal',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -4);
          recordHiddenMemory(s, {
            id: 'prologue_lost_joshua_criminal',
            subject: 'family_joshua',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_joshua_cause',
          });
        },
        nextSceneId: 'prologue_family_amanda',
      },
      {
        id: 'joshua_deceased_collateral',
        label:
          'Collateral damage. Five years ago UHA hero Frozenstar and the supervillain Meltdown tore through Meridian in a clash of flash-ice and molten slag. A shattered bridge pillar came down on his truck. The official file called him collateral.',
        hint: { kind: 'stat', label: 'Aggressive +6 · Cautious +4 · UHA -6' },
        effect: (s) => {
          s.family.joshua = {
            alive: false,
            relationship: 0,
            lossCause: 'collateral damage during Frozenstar vs. Meltdown in Meridian',
            lossCategory: 'collateral_frozenstar_meltdown',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, -6);
          recordHiddenMemory(s, {
            id: 'prologue_lost_joshua_frozenstar_meltdown',
            subject: 'family_joshua',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_joshua_cause',
          });
        },
        nextSceneId: 'prologue_family_amanda',
      },
    ],
  },

  prologue_family_amanda: {
    id: 'prologue_family_amanda',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'The Photograph by the Mirror: Amanda',
    paragraphs: (s) => [`Your mother, Amanda ${s.civilian.surname}.`],
    choices: [
      {
        id: 'amanda_alive',
        label:
          'She’s still here. Fifty-one, warm-hearted and endlessly supportive—always the gentle peacemaker softening Joshua’s lectures, defending her children’s choices while quietly watching for every sign you’re worn down.',
        effect: (s) => {
          s.family.amanda = { alive: true, relationship: 68, location: 'fairfield' };
        },
        nextSceneId: 'prologue_family_brian',
      },
      {
        id: 'amanda_deceased',
        label: 'She’s gone. Only her handwriting in the margins of old recipes is left.',
        nextSceneId: 'prologue_family_amanda_cause',
      },
    ],
  },

  prologue_family_amanda_cause: {
    id: 'prologue_family_amanda_cause',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'How You Lost Amanda',
    paragraphs: (s) => [`How did you lose your mother, Amanda ${s.civilian.surname}?`],
    choices: [
      {
        id: 'amanda_deceased_crisis',
        label:
          'Illness. A sudden medical crisis one October evening, and a hospital corridor that still smells like bleach whenever you remember it.',
        hint: { kind: 'stat', label: 'Kind +4' },
        effect: (s) => {
          s.family.amanda = {
            alive: false,
            relationship: 0,
            lossCause: 'a sudden medical crisis',
            lossCategory: 'illness',
          };
          s.personality.kind = fairAdd(s.personality.kind, 4);
        },
        nextSceneId: 'prologue_family_brian',
      },
      {
        id: 'amanda_deceased_accident',
        label:
          'An accident. A delivery truck lost its brakes on the icy grade down Lake Avenue and jumped the curb outside the bus shelter.',
        hint: { kind: 'stat', label: 'Cautious +4' },
        effect: (s) => {
          s.family.amanda = {
            alive: false,
            relationship: 0,
            lossCause: 'a winter traffic accident on Lake Avenue',
            lossCategory: 'accident',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
        },
        nextSceneId: 'prologue_family_brian',
      },
      {
        id: 'amanda_deceased_police',
        label:
          'Killed by police. Officers chasing a suspect down Ninth Street opened fire into a crowded corner store without checking the doorway. The precinct issued a two-line statement and moved on.',
        hint: { kind: 'stat', label: 'Cautious +6 · Aggressive +4 · Halloway -6 · Public -4' },
        effect: (s) => {
          s.family.amanda = {
            alive: false,
            relationship: 0,
            lossCause: 'Fairfield PD crossfire during a botched street chase',
            lossCategory: 'police',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 4);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, -6);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, -4);
          recordHiddenMemory(s, {
            id: 'prologue_lost_amanda_police',
            subject: 'family_amanda',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_amanda_cause',
          });
        },
        nextSceneId: 'prologue_family_brian',
      },
      {
        id: 'amanda_deceased_criminal',
        label:
          'Killed by a criminal. A masked gunman panicked during a late-night bodega holdup on Hollis Street and shot the first person who moved.',
        hint: { kind: 'stat', label: 'Aggressive +6 · Pragmatic +4' },
        effect: (s) => {
          s.family.amanda = {
            alive: false,
            relationship: 0,
            lossCause: 'a late-night bodega robbery on Hollis Street',
            lossCategory: 'criminal',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -4);
          recordHiddenMemory(s, {
            id: 'prologue_lost_amanda_criminal',
            subject: 'family_amanda',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_amanda_cause',
          });
        },
        nextSceneId: 'prologue_family_brian',
      },
      {
        id: 'amanda_deceased_crossfire',
        label:
          'Collateral damage. She was caught in the wrong intersection when UHA hero Frozenstar and the supervillain Meltdown collided downtown—glass shattered, steam exploded across the asphalt, and neither of them even slowed down to look back.',
        hint: { kind: 'stat', label: 'Aggressive +6 · Cautious +4 · UHA -6' },
        effect: (s) => {
          s.family.amanda = {
            alive: false,
            relationship: 0,
            lossCause: 'collateral damage during Frozenstar vs. Meltdown',
            lossCategory: 'collateral_frozenstar_meltdown',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, -6);
          recordHiddenMemory(s, {
            id: 'prologue_lost_amanda_frozenstar_meltdown',
            subject: 'family_amanda',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_amanda_cause',
          });
        },
        nextSceneId: 'prologue_family_brian',
      },
    ],
  },

  prologue_family_brian: {
    id: 'prologue_family_brian',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'The Photograph by the Mirror: Brian',
    paragraphs: (s) => [`Your older brother, Brian ${s.civilian.surname}.`],
    choices: [
      {
        id: 'brian_alive',
        label:
          'He’s still here. Twenty-eight, working as an EMT and community responder—pleasant, deeply considerate, and almost always wearing a gentle smile even while quietly hiding his own exhaustion.',
        effect: (s) => {
          s.family.brian = { alive: true, relationship: 64, location: 'fairfield' };
        },
        nextSceneId: 'prologue_family_rosemary',
      },
      {
        id: 'brian_deceased',
        label: 'He’s gone. His old jacket still hangs at the back of the closet.',
        nextSceneId: 'prologue_family_brian_cause',
      },
    ],
  },

  prologue_family_brian_cause: {
    id: 'prologue_family_brian_cause',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'How You Lost Brian',
    paragraphs: (s) => [`How did you lose your older brother, Brian ${s.civilian.surname}?`],
    choices: [
      {
        id: 'brian_deceased_highway',
        label:
          'An accident. Black ice on the highway south toward Chicago took him in one blind winter second.',
        hint: { kind: 'stat', label: 'Cautious +4' },
        effect: (s) => {
          s.family.brian = {
            alive: false,
            relationship: 0,
            lossCause: 'black ice on the highway south toward Chicago',
            lossCategory: 'accident',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
        },
        nextSceneId: 'prologue_family_rosemary',
      },
      {
        id: 'brian_deceased_illness',
        label:
          'Illness. Back-to-back EMT double shifts and an undiagnosed heart arrhythmia caught up with him on a Tuesday morning before an ambulance could clear the rail crossing.',
        hint: { kind: 'stat', label: 'Kind +4' },
        effect: (s) => {
          s.family.brian = {
            alive: false,
            relationship: 0,
            lossCause: 'an undiagnosed cardiac condition',
            lossCategory: 'illness',
          };
          s.personality.kind = fairAdd(s.personality.kind, 4);
        },
        nextSceneId: 'prologue_family_rosemary',
      },
      {
        id: 'brian_deceased_police',
        label:
          'Killed by police. Mistaken identity during a late-night traffic stop near Cutler Yards. He reached for his work ID and an officer didn’t wait to see what was in his hand.',
        hint: { kind: 'stat', label: 'Cautious +6 · Aggressive +4 · Halloway -6 · Public -4' },
        effect: (s) => {
          s.family.brian = {
            alive: false,
            relationship: 0,
            lossCause: 'a fatal Fairfield PD traffic stop near Cutler Yards',
            lossCategory: 'police',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 4);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, -6);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, -4);
          recordHiddenMemory(s, {
            id: 'prologue_lost_brian_police',
            subject: 'family_brian',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_brian_cause',
          });
        },
        nextSceneId: 'prologue_family_rosemary',
      },
      {
        id: 'brian_deceased_criminal',
        label:
          'Killed by a criminal. He tried to talk an armed extortion crew down outside his neighborhood clinic—stepping calmly between them and an elderly patient before a shot rang out.',
        hint: { kind: 'stat', label: 'Aggressive +6 · Pragmatic +4' },
        effect: (s) => {
          s.family.brian = {
            alive: false,
            relationship: 0,
            lossCause: 'an armed extortion crew outside his workplace',
            lossCategory: 'criminal',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -4);
          recordHiddenMemory(s, {
            id: 'prologue_lost_brian_criminal',
            subject: 'family_brian',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_brian_cause',
          });
        },
        nextSceneId: 'prologue_family_rosemary',
      },
      {
        id: 'brian_deceased_meridian',
        label:
          'Collateral damage. He was on his lunch break in Meridian when UHA hero Frozenstar and the supervillain Meltdown leveled half a storefront outside his building. The report called him collateral. Frozenstar gave a press conference two days later.',
        hint: { kind: 'stat', label: 'Aggressive +6 · Cautious +4 · UHA -6' },
        effect: (s) => {
          s.family.brian = {
            alive: false,
            relationship: 0,
            lossCause: 'collateral damage during Frozenstar vs. Meltdown in Meridian',
            lossCategory: 'collateral_frozenstar_meltdown',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, -6);
          recordHiddenMemory(s, {
            id: 'prologue_lost_brian_frozenstar_meltdown',
            subject: 'family_brian',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_brian_cause',
          });
        },
        nextSceneId: 'prologue_family_rosemary',
      },
    ],
  },

  prologue_family_rosemary: {
    id: 'prologue_family_rosemary',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'The Photograph by the Mirror: Rosemary',
    paragraphs: (s) => [`Your younger sister, Rosemary ${s.civilian.surname}.`],
    choices: [
      {
        id: 'rosemary_alive',
        label:
          'She’s still here. Sixteen, a quiet and dutiful student at Fairfield Central High—meek, respectful, and eager to avoid conflict, though she secretly fills her notebooks with sketches of Fairfield’s powered heroes.',
        effect: (s) => {
          s.family.rosemary = { alive: true, relationship: 68, location: 'fairfield' };
        },
        nextSceneId: 'prologue_living_arrangement',
      },
      {
        id: 'rosemary_deceased',
        label: 'She’s gone. Half-finished sketchbooks still sit stacked in a closet.',
        nextSceneId: 'prologue_family_rosemary_cause',
      },
    ],
  },

  prologue_family_rosemary_cause: {
    id: 'prologue_family_rosemary_cause',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'How You Lost Rosemary',
    paragraphs: (s) => [`How did you lose your younger sister, Rosemary ${s.civilian.surname}?`],
    choices: [
      {
        id: 'rosemary_deceased_heart',
        label:
          'Illness. A congenital heart condition took her far too young, leaving half-finished sketchbooks stacked in a closet.',
        hint: { kind: 'stat', label: 'Kind +5' },
        effect: (s) => {
          s.family.rosemary = {
            alive: false,
            relationship: 0,
            lossCause: 'a congenital heart condition',
            lossCategory: 'illness',
          };
          s.personality.kind = fairAdd(s.personality.kind, 5);
        },
        nextSceneId: (s) =>
          getLivingFamilyMembers(s).length > 0 ? 'prologue_living_arrangement' : 'prologue_hs_crush',
      },
      {
        id: 'rosemary_deceased_fire',
        label:
          'An accident. An electrical fire tore through a Cutler Yards community workshop before the engines could get through the rail crossing.',
        hint: { kind: 'stat', label: 'Aggressive +4' },
        effect: (s) => {
          s.family.rosemary = {
            alive: false,
            relationship: 0,
            lossCause: 'an electrical fire in a Cutler Yards workshop',
            lossCategory: 'accident',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 4);
        },
        nextSceneId: (s) =>
          getLivingFamilyMembers(s).length > 0 ? 'prologue_living_arrangement' : 'prologue_hs_crush',
      },
      {
        id: 'rosemary_deceased_police',
        label:
          'Killed by police. A stray Fairfield PD round tore through a storefront window on Hollis during a botched chase. Nobody wore a badge to her funeral.',
        hint: { kind: 'stat', label: 'Cautious +6 · Aggressive +4 · Halloway -6 · Public -4' },
        effect: (s) => {
          s.family.rosemary = {
            alive: false,
            relationship: 0,
            lossCause: 'a stray Fairfield PD round during a botched chase',
            lossCategory: 'police',
          };
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 4);
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, -6);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, -4);
          recordHiddenMemory(s, {
            id: 'prologue_lost_rosemary_police',
            subject: 'family_rosemary',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_rosemary_cause',
          });
        },
        nextSceneId: (s) =>
          getLivingFamilyMembers(s).length > 0 ? 'prologue_living_arrangement' : 'prologue_hs_crush',
      },
      {
        id: 'rosemary_deceased_criminal',
        label:
          'Killed by a criminal. A stick-up man hit the corner bakery in Cutler Yards while she stopped in for bread after school and pulled the trigger over sixty dollars in the register.',
        hint: { kind: 'stat', label: 'Aggressive +6 · Pragmatic +4' },
        effect: (s) => {
          s.family.rosemary = {
            alive: false,
            relationship: 0,
            lossCause: 'a violent bakery robbery in Cutler Yards',
            lossCategory: 'criminal',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -4);
          recordHiddenMemory(s, {
            id: 'prologue_lost_rosemary_criminal',
            subject: 'family_rosemary',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_rosemary_cause',
          });
        },
        nextSceneId: (s) =>
          getLivingFamilyMembers(s).length > 0 ? 'prologue_living_arrangement' : 'prologue_hs_crush',
      },
      {
        id: 'rosemary_deceased_collateral',
        label:
          'Collateral damage. She was walking home from school past the Cutler Yards overpass when UHA hero Frozenstar and the supervillain Meltdown blew the concrete deck apart in a storm of jagged ice and white-hot fire. Both walked away; she didn’t.',
        hint: { kind: 'stat', label: 'Aggressive +6 · Cautious +4 · UHA -6' },
        effect: (s) => {
          s.family.rosemary = {
            alive: false,
            relationship: 0,
            lossCause: 'collateral damage during Frozenstar vs. Meltdown near Cutler Yards',
            lossCategory: 'collateral_frozenstar_meltdown',
          };
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, -6);
          recordHiddenMemory(s, {
            id: 'prologue_lost_rosemary_frozenstar_meltdown',
            subject: 'family_rosemary',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_family_rosemary_cause',
          });
        },
        nextSceneId: (s) =>
          getLivingFamilyMembers(s).length > 0 ? 'prologue_living_arrangement' : 'prologue_hs_crush',
      },
    ],
  },

  prologue_living_arrangement: {
    id: 'prologue_living_arrangement',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Who Else Has a Key',
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      return [
        `Thirteen years after the sky broke, ${formatNameList(living.map((m) => m.firstName))} are the ones still answering when your name comes up.`,
        'By the time you reach twenty-four, who else has a key to your place—and where are the rest of them?',
      ];
    },
    choices: [
      {
        id: 'living_with_player',
        label:
          'They live right here with you. Same roof, same radiator banging through the pipes, same thin walls on Hollis Street.',
        effect: (s) => {
          setAllLivingLocations(s, 'with_player');
          s.flags['living_arrangement'] = 'with_player';
          recordHiddenMemory(s, {
            id: 'prologue_living_same_roof',
            subject: 'family',
            category: 'family_bond',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_living_arrangement',
          });
        },
        nextSceneId: 'prologue_hs_crush',
      },
      {
        id: 'living_fairfield_separate',
        label:
          'You live alone here; they live across town in Fairfield. Twenty minutes away in Cutler Yards or the edge of Old Ward—close enough for Sunday dinner, far enough to keep your doors shut when you need to.',
        effect: (s) => {
          setAllLivingLocations(s, 'fairfield');
          s.flags['living_arrangement'] = 'fairfield_separate';
        },
        nextSceneId: 'prologue_hs_crush',
      },
      {
        id: 'living_out_of_city_ny',
        label:
          'You live alone in Fairfield; they live out of state, in New York. Different skyline, different time zone, long-distance phone calls on Sunday nights. Nobody on Hollis Street knows your surname well enough to ask questions.',
        effect: (s) => {
          setAllLivingLocations(s, 'out_of_city', 'New York');
          s.flags['living_arrangement'] = 'out_of_city_ny';
          recordHiddenMemory(s, {
            id: 'prologue_family_in_new_york',
            subject: 'family',
            category: 'family_bond',
            visibility: 'secret',
            sentiment: 'neutral',
            sceneId: 'prologue_living_arrangement',
          });
        },
        nextSceneId: 'prologue_hs_crush',
      },
      {
        id: 'living_mixed_rosemary_here',
        label:
          'Rosemary stays here under your roof while she finishes high school at Fairfield Central; the rest of the family moved out to New York. She keeps the kitchen spotless without being asked, and you call New York together on weekends.',
        visible: (s) => s.family.rosemary.alive && getLivingFamilyMembers(s).length >= 2,
        effect: (s) => {
          setAllLivingLocations(s, 'out_of_city', 'New York');
          s.family.rosemary.location = 'with_player';
          s.family.rosemary.cityName = undefined;
          s.flags['living_arrangement'] = 'mixed_rosemary_here';
        },
        nextSceneId: 'prologue_hs_crush',
      },
      {
        id: 'living_mixed_parents_here',
        label: (s) =>
          s.family.rosemary.alive
            ? 'Your parent(s) and Rosemary share the place on Hollis Street with you; Brian moved out to New York for an EMT posting. Somebody had to stay and keep the place upright.'
            : 'Your parent(s) share the place on Hollis Street with you; Brian moved out to New York for an EMT posting. Somebody had to stay and keep the place upright.',
        visible: (s) =>
          (s.family.joshua.alive || s.family.amanda.alive) && s.family.brian.alive,
        effect: (s) => {
          setAllLivingLocations(s, 'out_of_city', 'New York');
          if (s.family.joshua.alive) {
            s.family.joshua.location = 'with_player';
            s.family.joshua.cityName = undefined;
          }
          if (s.family.amanda.alive) {
            s.family.amanda.location = 'with_player';
            s.family.amanda.cityName = undefined;
          }
          if (s.family.rosemary.alive) {
            s.family.rosemary.location = 'with_player';
            s.family.rosemary.cityName = undefined;
          }
          s.flags['living_arrangement'] = 'mixed_parents_here';
        },
        nextSceneId: 'prologue_hs_crush',
      },
    ],
  },

  prologue_hs_crush: {
    id: 'prologue_hs_crush',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Fairfield Central High',
    paragraphs: () => [
      'High school came and went in four fast winters at Fairfield Central—brick corridors smelling of wet wool, cracked lockers, and fluorescent buzz. There was one person in those hallways you always noticed before you meant to.',
      'In high school, who did you have a thing for?',
    ],
    choices: [
      ...HIGH_SCHOOL_CRUSHES.map((crush) => ({
        id: `hs_crush_${crush.id}`,
        label: crush.choiceLabel,
        effect: (s: GameState) => {
          ensureBackground(s).highSchoolCrush = crush.id;
          s.flags['prologue_hs_crush'] = crush.id;
          recordHiddenMemory(s, {
            id: `prologue_hs_crush_${crush.id}`,
            subject: crush.subject,
            category: 'loyalty',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_hs_crush',
          });
        },
        nextSceneId: 'prologue_hs_achievement',
      })),
      {
        id: 'hs_crush_none',
        label:
          'Nobody. You kept your head down, got through the bells, and saved your energy for surviving the week.',
        effect: (s) => {
          ensureBackground(s).highSchoolCrush = 'none';
          s.flags['prologue_hs_crush'] = 'none';
        },
        nextSceneId: 'prologue_hs_achievement',
      },
    ],
  },

  prologue_hs_achievement: {
    id: 'prologue_hs_achievement',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Four Fast Winters',
    paragraphs: () => [
      'Between the opening bell and the late bus home, everyone at Fairfield Central ended up belonging somewhere—or working somewhere.',
      'What were you actually doing—or known for—during those four years?',
    ],
    choices: [
      {
        id: 'hs_ach_varsity_athletics',
        label:
          'Varsity track and the boxing gym. Early mornings, sore calves, and learning how to keep your hands up when someone swings first.',
        hint: { kind: 'skill', label: 'Fighting +10 · AGI +2' },
        effect: (s) => {
          ensureBackground(s).highSchoolAchievement = 'varsity_athletics' as HighSchoolAchievementId;
          addSkill(s, 'fighting', 10, false);
          addAttribute(s, 'agility', 2);
        },
        nextSceneId: 'prologue_post_hs',
      },
      {
        id: 'hs_ach_academic_robotics',
        label:
          'Honors lab and the robotics club. Staying past five o’clock soldering salvaged boards nobody else could make work.',
        hint: { kind: 'skill', label: 'Engineering +12 · INT +2' },
        effect: (s) => {
          ensureBackground(s).highSchoolAchievement = 'academic_robotics' as HighSchoolAchievementId;
          addSkill(s, 'engineering', 12, false);
          addAttribute(s, 'intelligence', 2);
        },
        nextSceneId: 'prologue_post_hs',
      },
      {
        id: 'hs_ach_school_paper',
        label:
          'The school newspaper and debate table. Asking teachers and council members questions they didn’t want on the record.',
        hint: { kind: 'skill', label: 'Journalism +10 · Law +8' },
        effect: (s) => {
          ensureBackground(s).highSchoolAchievement = 'school_paper' as HighSchoolAchievementId;
          addSkill(s, 'journalism', 10, false);
          addSkill(s, 'law', 8, false);
        },
        nextSceneId: 'prologue_post_hs',
      },
      {
        id: 'hs_ach_theater_social',
        label:
          'Theater crew and the social center of the lunchroom. Reading a room in two seconds flat and knowing how to talk people down.',
        hint: { kind: 'stat', label: 'Charismatic +10 · PSY +3' },
        effect: (s) => {
          ensureBackground(s).highSchoolAchievement = 'theater_social' as HighSchoolAchievementId;
          s.personality.charismatic = fairAdd(s.personality.charismatic, 10);
          addAttribute(s, 'psyche', 3);
        },
        nextSceneId: 'prologue_post_hs',
      },
      {
        id: 'hs_ach_street_shifts',
        label:
          'After-school shifts and alley scraps. Working off the books to help with bills and learning early how to hold your ground.',
        hint: { kind: 'skill', label: 'Fighting +10 · Marksmanship +6 · +$400' },
        effect: (s) => {
          ensureBackground(s).highSchoolAchievement = 'street_shifts' as HighSchoolAchievementId;
          addSkill(s, 'fighting', 10, false);
          addSkill(s, 'marksmanship', 6, false);
          s.money += 400;
        },
        nextSceneId: 'prologue_post_hs',
      },
      {
        id: 'hs_ach_clinic_volunteer',
        label:
          'Volunteering at the neighborhood clinic. Taping sprains, sorting supplies, and learning how to stay calm around blood.',
        hint: { kind: 'skill', label: 'First Aid +14 · Kind +6' },
        effect: (s) => {
          ensureBackground(s).highSchoolAchievement = 'clinic_volunteer' as HighSchoolAchievementId;
          addSkill(s, 'firstAid', 14, false);
          s.personality.kind = fairAdd(s.personality.kind, 6);
        },
        nextSceneId: 'prologue_post_hs',
      },
    ],
  },

  prologue_post_hs: {
    id: 'prologue_post_hs',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Eighteen to Twenty-Four',
    paragraphs: () => [
      'Then graduation ended, the bleachers emptied, and six years passed between eighteen and twenty-four.',
      'What defined those six years after high school?',
    ],
    choices: [
      {
        id: 'post_hs_college',
        label:
          'College. Four years of cramped dorms, night shifts, and student loans—walking out with a degree and a head sharpened by late-night exams.',
        hint: { kind: 'stat', label: 'INT +4 · Journalism +8 · Law +8 · +$600' },
        effect: (s) => {
          const bg = ensureBackground(s);
          bg.postHsPath = 'college' as PostHsPathId;
          bg.age = 24;
          s.childhoodBackground = 'oakridge';
          addAttribute(s, 'intelligence', 4);
          addSkill(s, 'journalism', 8, false);
          addSkill(s, 'law', 8, false);
          s.money += 600;
        },
        nextSceneId: 'prologue_morning',
      },
      {
        id: 'post_hs_trades_work',
        label:
          'Straight into work and the trades. Skipping the lecture halls, pulling overtime across Fairfield’s rail yards and shops, and putting real money away.',
        hint: { kind: 'skill', label: 'Engineering +12 · END +3 · +$2,000' },
        effect: (s) => {
          const bg = ensureBackground(s);
          bg.postHsPath = 'trades_work' as PostHsPathId;
          bg.age = 24;
          s.childhoodBackground = 'east_rail';
          addSkill(s, 'engineering', 12, false);
          addAttribute(s, 'endurance', 3);
          s.money += 2000;
        },
        nextSceneId: 'prologue_morning',
      },
      {
        id: 'post_hs_military',
        label:
          'You joined the military. Four years of early reveille, range drills, and learning to stay steady when everything goes loud—discharged and back in Fairfield by twenty-four.',
        hint: { kind: 'skill', label: 'Fighting +15 · Marksmanship +15 · END +4 · +$2,500' },
        effect: (s) => {
          const bg = ensureBackground(s);
          bg.postHsPath = 'military' as PostHsPathId;
          bg.age = 24;
          s.childhoodBackground = 'east_rail';
          addSkill(s, 'fighting', 15, false);
          addSkill(s, 'marksmanship', 15, false);
          addAttribute(s, 'endurance', 4);
          s.money += 2500;
        },
        nextSceneId: 'prologue_morning',
      },
      {
        id: 'post_hs_street_hustle',
        label:
          'Hustling and drifting. Odd jobs, backroom card tables, and two restless years bouncing between Chicago and Milwaukee before drifting back to Fairfield with cash folded in your boot.',
        hint: { kind: 'stat', label: 'Fighting +12 · AGI +4 · Infamy +8 · +$3,200' },
        effect: (s) => {
          const bg = ensureBackground(s);
          bg.postHsPath = 'street_hustle' as PostHsPathId;
          bg.age = 24;
          s.childhoodBackground = 'south_docks';
          addSkill(s, 'fighting', 12, false);
          addAttribute(s, 'agility', 4);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
          s.money += 3200;
        },
        nextSceneId: 'prologue_morning',
      },
      {
        id: 'post_hs_family_caretaker',
        label:
          'Staying close to home. Taking local shifts, covering family bills, and becoming the person everyone called whenever something broke or someone got sick.',
        hint: { kind: 'skill', label: 'First Aid +15 · PSY +4 · Living Family +12 · +$1,100' },
        effect: (s) => {
          const bg = ensureBackground(s);
          bg.postHsPath = 'family_caretaker' as PostHsPathId;
          bg.age = 24;
          s.childhoodBackground = 'south_docks';
          addSkill(s, 'firstAid', 15, false);
          addAttribute(s, 'psyche', 4);
          for (const m of getLivingFamilyMembers(s)) {
            s.family[m.id].relationship = fairAdd(s.family[m.id].relationship, 12);
          }
          s.money += 1100;
        },
        nextSceneId: 'prologue_morning',
      },
    ],
  },

  // ── SECTION 2: MORNING (AGE 24 — 412 HOLLIS STREET) ────────────────────────
  prologue_morning: {
    id: 'prologue_morning',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: '2. Morning',
    paragraphs: () => [
      'Now you are twenty-four years old, and it is late September again.',
      'The radiator wakes you before the alarm does. It bangs three times, hard, like someone with a grievance, and then settles into the long wet hiss it keeps up every morning from September to May.',
      'Your apartment is a third-floor walk-up at 412 Hollis Street, in the Old Ward, over Ocampo’s Wash & Fold. Two rooms, plus a kitchen that is really a hallway with a stove in it. The cornerstone says 1911. The floors slope toward the street, so a coin dropped by the bed ends up under the window.',
      'Hollis Street is already loud outside. A delivery truck idles at the curb. Somebody two blocks over is leaning on a horn. And under all of it, thin and tinny from somebody’s radio, a news voice is saying the two words it will say all day: Breaking Day. Thirteen years since the night you stood outside at eleven years old watching the sky burn over Lake Michigan.',
      'You swing your legs out of bed. The floor is cold. On the dresser, propped against the mirror beside the creased family photograph, your work badge shows your twenty-four-year-old face looking about as rested as you feel.',
    ],
    choices: [
      {
        id: 'morning_pick_badge',
        label: 'Look in the dresser mirror and get dressed.',
        nextSceneId: 'prologue_appearance',
      },
    ],
  },

  prologue_appearance: {
    id: 'prologue_appearance',
    mode: 'character_creator',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'The Mirror at 412 Hollis',
    paragraphs: (s) => [
      `The glass above the dresser is slightly warped along the left edge, making ${s.civilian.firstName} ${s.civilian.surname} at twenty-four look even more awake than you feel.`,
      'Who is looking back at you this morning—and what do you pull on for another day in Fairfield City?',
    ],
    characterCreator: {
      kind: 'appearance',
      nextSceneId: 'prologue_occupation',
    },
  },

  prologue_occupation: {
    id: 'prologue_occupation',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Where the Badge Gets You In',
    paragraphs: () => [
      'The plastic Lakeshore Development & Infrastructure (LDI) lanyard badge on the dresser gets you past the glass turnstiles in downtown Meridian—though lately half your floor already talks about your performance slipping below expectations.',
      'Which division at LDI do you work in?',
    ],
    choices: (Object.keys(PROLOGUE_OCCUPATIONS) as PrologueOccupationId[]).map((occId) => {
      const occ = PROLOGUE_OCCUPATIONS[occId];
      return {
        id: `occ_${occId}`,
        label: occ.choiceText,
        hint: { kind: 'skill', label: occ.hintLabel },
        effect: (s) => {
          s.civilian.occupation = occId as OccupationId;
          s.civilian.occupationLabel = occ.label;
          s.civilian.monthlySalary = occ.salary;
          s.civilian.workProjectName = occ.project;
          occ.applyBonus(s);
        },
        nextSceneId: 'prologue_need',
      };
    }),
  },

  prologue_need: {
    id: 'prologue_need',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'On the Kitchen Counter',
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const intro =
        living.length === 0
          ? 'There is only one key on the nail by the door. The place stays exactly the way you leave it, down to the angle of the chair.'
          : getHouseholdFamilyMembers(s).length > 0
            ? `Someone else’s mug is drying upside down in the sink. You move quietly so you don’t wake ${formatNameList(getHouseholdFamilyMembers(s).map((m) => m.firstName))}.`
            : 'The place is quiet this early. Only the radiator makes noise.';
      return [
        intro,
        getNeedClothesParagraph(s),
        'What is it?',
      ];
    },
    choices: [
      {
        id: 'need_home',
        label:
          'A letter from the building’s new owners. A management company out of Meridian bought this block of Hollis in August. Starting in December, your rent goes up by almost half. There is a number to call with questions. You’ve called it four times.',
        effect: (s) => {
          s.flags['prologue_need'] = 'home';
          recordHiddenMemory(s, {
            id: 'prologue_need_home',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_need',
          });
        },
        nextSceneId: 'prologue_commute',
      },
      {
        id: 'need_treatment',
        label: (s) => {
          const target = getTreatmentTargetLabel(s);
          return target
            ? `A denial letter from insurance. The new medication works—for the first time in two years ${target} has been themselves again—and the insurer just decided it isn’t necessary. Three thousand dollars a month starting next month, or back to the pills that didn’t work.`
            : 'A denial letter from insurance. The clinic specialists finally found a regimen that keeps your old injury from locking up, and the insurer just decided it isn’t necessary. Three thousand dollars a month starting next month.';
        },
        effect: (s) => {
          s.flags['prologue_need'] = 'treatment';
          recordHiddenMemory(s, {
            id: 'prologue_need_treatment',
            subject: 'family',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_need',
          });
        },
        nextSceneId: 'prologue_commute',
      },
      {
        id: 'need_job',
        label:
          'Your second written warning from LDI, signed by manager Jessica Penrose and handed over gently by Catherine Silvestri in HR. One more mark for underperforming and you’re out, paycheck and health insurance gone. The first warning was fair; the second smelled like Mattias Cole’s fingerprints. That doesn’t change anything.',
        effect: (s) => {
          s.flags['prologue_need'] = 'job';
          recordHiddenMemory(s, {
            id: 'prologue_need_job',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_need',
          });
        },
        nextSceneId: 'prologue_commute',
      },
      {
        id: 'need_debt',
        label:
          'A notice from a collection agency. It’s for a loan you co-signed for someone who has stopped answering your calls. Eleven thousand four hundred dollars, and the interest keeps growing while you sleep. They’ve started calling you at work.',
        effect: (s) => {
          s.flags['prologue_need'] = 'debt';
          recordHiddenMemory(s, {
            id: 'prologue_need_debt',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_need',
          });
        },
        nextSceneId: 'prologue_commute',
      },
    ],
  },

  // ── SECTION 3: COMMUTE ─────────────────────────────────────────────────────
  prologue_commute: {
    id: 'prologue_commute',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: '3. Commute',
    paragraphs: (s) => {
      const outfit = s.civilian.appearance?.everydayClothes || s.civilian.civilianLook;
      return [
        `You read the letter again, as if the numbers might have softened overnight. They haven’t. Dressed in your ${outfit.toLowerCase()}, you fold the notice once and tuck it into your pocket—a stupid place to keep a thing like that, and you do it anyway.`,
        'Heading out past 412 Hollis, you notice the crack in the plaster again. When you moved in it stopped at the light switch on the third-floor landing. Now it runs past the second-floor landing and keeps going, thin as a hair, toward the street door. You tell yourself to mention it to someone, the way you told yourself last month.',
        `Downstairs, Mrs. Ocampo is hauling up the shutter on the laundromat. She is seventy-something and has never once let you help her with it. "Breaking Day," she says, the way she might say rain. "You going downtown for the parade?" "Working." "Good. Meridian’s going to be crazy. All those capes." She looks at you over her glasses. "You look tired, ${s.civilian.firstName}." "I’m always tired." "That’s what I’m saying." ${getCommuteOcampoNote(s)}`,
        'The Green Line platform at Hollis and Ninth is crowded for a weekday, half commuters and half people already dressed for the parade. A teenager has a UHA flag tied around his neck like a cape. His mother keeps telling him to take it off before he gets it caught in the doors.',
        getCommuteProfilingParagraph(s),
        'The train lurches out over the rooftops of the Old Ward: tar roofs, water tanks, a church steeple with a satellite dish bolted to it. Then the river, brown and slow. Then Meridian rising up on the far side, all glass. On the screens above the doors, a banner crawls: 13 YEARS. STILL STANDING. A brief highlight flashes across the feed—Metanite, Fairfield City’s silver-armored rising star and widely called its strongest hero, tossing an arrogant half-salute to cheering cameras downtown before the anchor moves on to the older name.',
        'Seven years ago this month, the figure the world calls Knightmare was seen for the last time—a blurred silhouette on a broken overpass at night, powers never publicly verified. Seven years without a sighting. A retired UHA analyst says the file has never formally closed. A professor says Knightmare is dead. A third guest says nobody that powerful just stops.',
        '"Seven years," says the man pressed against your shoulder in a faded Fairfield Water Department jacket. "Thirteen years they’ve had, those people. All the money in the world, the UN behind them, walking free on American soil without even a registry. They can’t find one man. But they’ll throw themselves a parade." He seems to want an answer.',
      ];
    },
    choices: [
      {
        id: 'view_uha_trust',
        label: '“They’ve kept a lot of people alive in thirteen years.”',
        hint: { kind: 'path', label: 'Hero +3 · UHA +6 · Public +4 · Kind +6 · Open +6' },
        effect: (s) => {
          s.flags['prologue_view_uha'] = 'trust';
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 3,
            visibility: 'secret',
            sceneId: 'prologue_commute',
          });
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, 6);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 4);
          s.personality.kind = fairAdd(s.personality.kind, 6);
          s.personality.openness = fairAdd(s.personality.openness, 6);
        },
        nextSceneId: 'prologue_commute_text',
      },
      {
        id: 'view_uha_resent',
        label: '“They don’t come down to the Old Ward anyway. What do I care what they find?”',
        hint: { kind: 'path', label: 'Vigilante +3 · Calculating +8 · Pragmatic +6' },
        effect: (s) => {
          s.flags['prologue_view_uha'] = 'resent';
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 3,
            visibility: 'secret',
            sceneId: 'prologue_commute',
          });
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -6);
        },
        nextSceneId: 'prologue_commute_text',
      },
      {
        id: 'view_uha_indifferent',
        label: 'Nothing. You give him the kind of half-smile that ends conversations.',
        hint: { kind: 'stat', label: 'Calculating +4 · Guarded +8' },
        effect: (s) => {
          s.flags['prologue_view_uha'] = 'indifferent';
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
          s.personality.openness = fairAdd(s.personality.openness, -8);
        },
        nextSceneId: 'prologue_commute_text',
      },
      {
        id: 'commute_pushback_profile',
        label: (s) => getCommuteExclusiveChoice(s).choiceLabel,
        hint: (s) => ({ kind: 'background', label: getCommuteExclusiveChoice(s).hintLabel }),
        visible: (s) => !s.flags['prologue_commute_pushback'],
        effect: (s) => {
          s.flags['prologue_commute_pushback'] = true;
          s.narrativeFeed.push(getCommuteExclusiveChoice(s).reaction);
        },
        nextSceneId: 'prologue_commute',
      },
    ],
  },

  prologue_commute_text: {
    id: 'prologue_commute_text',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Green Line, Crossing the River',
    paragraphs: (s) => {
      const view = s.flags['prologue_view_uha'];
      const reaction =
        view === 'trust'
          ? 'He grunts. "Sure. People in Meridian, anyway." But he looks back at the screen with something less sour on his face, and when the train jerks, he catches your elbow before you can lose your balance.'
          : view === 'resent'
            ? '"Ha. There it is." He points a finger at you like you’ve won something. "Nobody in a cape ever fixed a water main. I’ve been under this city thirty years. Never once seen one of them down there."'
            : 'He takes the hint. He goes back to glaring at the screen, and you go back to watching the river slide by below.';
      return [reaction, getCommuteVoiceLine(s), 'Your phone buzzes in your pocket. Who is it from?'];
    },
    choices: [
      {
        id: 'bond_rosemary',
        label: (s) =>
          s.family.rosemary.location === 'out_of_city'
            ? 'Rosemary, your sixteen-year-old sister. Polite and careful even over text. "Good morning! I saw the Breaking Day parade on the news from New York. I hope the crowds aren’t making your commute too hard. Also, I finished a new sketch I wanted to show you sometime when Dad isn’t nearby, if you aren’t busy."'
            : 'Rosemary, your sixteen-year-old sister. Polite and careful even over text. "Good morning! Please don’t worry if you’re tired after work today, I just finished a new sketch I wanted to show you quietly when Dad isn’t hovering. Please stay safe around the parade crowds."',
        visible: (s) => s.family.rosemary.alive,
        hint: { kind: 'relationship', label: 'Rosemary +6' },
        effect: (s) => {
          s.flags['prologue_bond'] = 'family_rosemary';
          s.family.rosemary.relationship = fairAdd(s.family.rosemary.relationship, 6);
          recordHiddenMemory(s, {
            id: 'prologue_bond_rosemary',
            subject: 'family_rosemary',
            category: 'family_bond',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_commute_text',
          });
        },
        nextSceneId: 'prologue_shift',
      },
      {
        id: 'bond_brian',
        label: (s) =>
          s.family.brian.location === 'out_of_city'
            ? 'Brian, your older brother. "Breaking Day traffic is wild even out here in Brooklyn. Just checking in—please eat something real before your shift and don’t overwork yourself tonight. Call me Sunday if you’re up for it."'
            : 'Brian, your older brother. "Just got off an early EMT shift before the parade barriers went up. Dinner at the corner diner is on me tonight—and if you’re worn out, no pressure at all, I can just drop warm food by 412 Hollis."',
        visible: (s) => s.family.brian.alive,
        hint: { kind: 'relationship', label: 'Brian +6' },
        effect: (s) => {
          s.flags['prologue_bond'] = 'family_brian';
          s.family.brian.relationship = fairAdd(s.family.brian.relationship, 6);
          recordHiddenMemory(s, {
            id: 'prologue_bond_brian',
            subject: 'family_brian',
            category: 'family_bond',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_commute_text',
          });
        },
        nextSceneId: 'prologue_shift',
      },
      {
        id: 'bond_parent',
        label: (s) => {
          const isAmanda = s.family.amanda.alive;
          const parentName = isAmanda ? 'Amanda' : 'Joshua';
          const outOfCity =
            (isAmanda && s.family.amanda.location === 'out_of_city') ||
            (!isAmanda && s.family.joshua.location === 'out_of_city');
          if (isAmanda) {
            return outOfCity
              ? `${parentName}. "Good morning sweetheart. Saw Fairfield on the morning news from New York. Eat something warm before your shift—I’m proud of how hard you’re working, just don’t forget to rest."`
              : `${parentName}. "Good morning sweetheart. I already told your father to let you breathe today, just please eat something warm and text me when you’re home from the parade crowds."`;
          }
          return outOfCity
            ? `${parentName}. "Saw the Breaking Day crowds in Fairfield on the news from New York. Stay out of Meridian after dark if you can help it, and text me the minute you get back inside your door."`
            : `${parentName}. "Parade crowds always bring out trouble near the transit lines. Keep your head on a swivel today, don’t take shortcuts through East Rail, and call me if anything looks off."`;
        },
        visible: (s) => s.family.amanda.alive || s.family.joshua.alive,
        hint: (s) => ({
          kind: 'relationship',
          label: `${s.family.amanda.alive ? 'Amanda' : 'Joshua'} +6`,
        }),
        effect: (s) => {
          s.flags['prologue_bond'] = 'family_parent';
          if (s.family.amanda.alive) {
            s.family.amanda.relationship = fairAdd(s.family.amanda.relationship, 6);
          } else if (s.family.joshua.alive) {
            s.family.joshua.relationship = fairAdd(s.family.joshua.relationship, 6);
          }
          recordHiddenMemory(s, {
            id: 'prologue_bond_parent',
            subject: s.family.amanda.alive ? 'family_amanda' : 'family_joshua',
            category: 'family_bond',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_commute_text',
          });
        },
        nextSceneId: 'prologue_shift',
      },
      {
        id: 'bond_reuben',
        label:
          'Reuben, your best friend since you were twelve. "Breaking Day. Tavern on 6th. You owe me from last time and I’m not accepting tired as payment. Also I got a job offer in Denver and I need someone to tell me not to take it."',
        effect: (s) => {
          s.flags['prologue_bond'] = 'friend_reuben';
          recordHiddenMemory(s, {
            id: 'prologue_bond_reuben',
            subject: 'reuben',
            category: 'loyalty',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_commute_text',
          });
        },
        nextSceneId: 'prologue_shift',
      },
      {
        id: 'bond_eli',
        label:
          'Eli, ten years old, Mrs. Ocampo’s grandson, texting from his grandmother’s phone. "this is eli. grandma says i cant go on the roof for fireworks unless a grownup comes. ur a grownup right. please"',
        hint: { kind: 'stat', label: 'Kind +4' },
        effect: (s) => {
          s.flags['prologue_bond'] = 'neighbor_eli';
          s.personality.kind = fairAdd(s.personality.kind, 4);
          recordHiddenMemory(s, {
            id: 'prologue_bond_eli',
            subject: 'eli',
            category: 'loyalty',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_commute_text',
          });
        },
        nextSceneId: 'prologue_shift',
      },
      {
        id: 'bond_hs_crush',
        label: (s) => {
          const cid = s.background?.highSchoolCrush;
          if (!cid || cid === 'none') return 'An old number from Fairfield Central.';
          return HIGH_SCHOOL_CRUSH_BY_ID[cid].commuteText;
        },
        visible: (s) =>
          Boolean(s.background?.highSchoolCrush && s.background.highSchoolCrush !== 'none'),
        effect: (s) => {
          const cid = s.background?.highSchoolCrush;
          s.flags['prologue_bond'] = 'hs_crush';
          if (cid && cid !== 'none') {
            recordHiddenMemory(s, {
              id: `prologue_bond_crush_${cid}`,
              subject: HIGH_SCHOOL_CRUSH_BY_ID[cid].subject,
              category: 'loyalty',
              visibility: 'secret',
              sentiment: 'positive',
              sceneId: 'prologue_commute_text',
            });
          }
        },
        nextSceneId: 'prologue_shift',
      },
    ],
  },

  // ── SECTION 4: THE SHIFT ───────────────────────────────────────────────────
  prologue_shift: {
    id: 'prologue_shift',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: '4. The Shift',
    paragraphs: (s) => {
      const occ =
        PROLOGUE_OCCUPATIONS[s.civilian.occupation as PrologueOccupationId] ??
        PROLOGUE_OCCUPATIONS.ldi_systems;
      const deceased = getDeceasedFamilyMembers(s);
      const lines = [
        'It isn’t anything. It’s the kind of message you get a dozen times a month, and you’ll answer it at lunch. But you already know something about yourself that you’ve never had to test. If your phone rang one day and it was about them, you wouldn’t stop to think. You would just go.',
        'The train dives underground at the edge of Meridian, and the screen goes dark.',
        occ.shiftVignette,
        getShiftMattiasPrejudice(s),
        'At noon, it happens the way it does every Breaking Day. Every screen in Fairfield goes white, then black, and a single line of text comes up: IN MEMORY OF THOSE WE HAVE LOST SINCE.',
        'One minute of silence, for everyone hurt in the years after the sky fell: in the fights, the accidents, the bad first weeks when people found what they had and had no idea what to do with it. Most of the city keeps the minute without thinking about it. You think about it, because you always do.',
      ];
      if (deceased.length > 0) {
        lines.push(
          `Your mind goes first to the empty chairs in your own house—${formatNameList(deceased.map((d) => d.firstName))}—and the quiet arithmetic of who isn’t coming back.`,
        );
        if (deceased.some((d) => d.lossCategory === 'collateral_frozenstar_meltdown')) {
          lines.push(
            'You remember the news footage from that afternoon: Frozenstar’s jagged ice walls cracking against Meltdown’s white-hot blast wave, and the polite UHA spokesperson calling your loss "regrettable collateral." Sixty seconds of black screens downtown does not balance that ledger.',
          );
        }
      }
      lines.push('Thirteen years is long enough for something else to be taken from anyone. What else sits heavy when the screens go black?');
      return lines;
    },
    choices: [
      {
        id: 'loss_family_store',
        label:
          'Your family’s hardware store. Your grandfather opened it on the corner of Hollis and Sixth, and your family kept it open for forty-one years. Then a development firm wanted the corner. There were inspections, then fines, then a fire nobody could explain. Now there’s a coffee shop.',
        effect: (s) => {
          s.flags['prologue_loss'] = 'family_store';
          recordHiddenMemory(s, {
            id: 'prologue_loss_family_store',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_shift',
          });
        },
        nextSceneId: 'prologue_stone_find',
      },
      {
        id: 'loss_future_track',
        label:
          'The life you were supposed to have. At nineteen you ran the eight hundred meters, and you were good enough that people with money had started paying attention. Then a car ran the light on Lake Avenue and the driver didn’t stop. Your knee never came back, and neither did the rest of it. They never found the car.',
        effect: (s) => {
          s.flags['prologue_loss'] = 'future';
          recordHiddenMemory(s, {
            id: 'prologue_loss_future',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_shift',
          });
        },
        nextSceneId: 'prologue_stone_find',
      },
      {
        id: 'loss_quiet_weight',
        label:
          'Nothing else needs naming. Whatever Fairfield took from you already has a name, and sixty seconds of black screens downtown won’t give a single minute of it back.',
        effect: (s) => {
          s.flags['prologue_loss'] = 'quiet_weight';
        },
        nextSceneId: 'prologue_stone_find',
      },
      {
        id: 'shift_mattias_clapback',
        label: (s) => getShiftExclusiveChoice(s).choiceLabel,
        hint: (s) => ({ kind: 'background', label: getShiftExclusiveChoice(s).hintLabel }),
        visible: (s) => !s.flags['prologue_shift_clapback'],
        effect: (s) => {
          s.flags['prologue_shift_clapback'] = true;
          s.narrativeFeed.push(getShiftExclusiveChoice(s).reaction);
        },
        nextSceneId: 'prologue_shift',
      },
    ],
  },

  // ── SECTION 5: THE STONE ───────────────────────────────────────────────────
  prologue_stone_find: {
    id: 'prologue_stone_find',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: '5. The Stone',
    paragraphs: () => [
      'The screens come back. Somebody’s phone pings. Across the room a man laughs at something, catches himself, and then laughs again more quietly. The city starts moving again. You get back to work. That’s what there is to do.',
      'By the time you get back to Hollis Street it’s past seven and the sky over Meridian has gone orange. You can hear the parade from here: the bass of a marching band, coming across the river half a second late.',
      'You don’t go. You meant to, maybe. But your feet hurt, the letter is still in your jacket, and the evening goes a different way.',
      'How does the evening go?',
    ],
    choices: [
      {
        id: 'found_buried',
        label:
          'The hole in the street. The city has had Hollis torn up for a week, chasing a leak in a water main laid before anyone alive was born. On the heap of wet dirt beside it, every rock shines under the streetlight—except one. It’s like a gap in the picture. You pick it up through the cuff of your sleeve and carry it inside.',
        effect: (s) => {
          s.flags['prologue_found'] = 'buried';
        },
        nextSceneId: 'prologue_stone_instinct',
      },
      {
        id: 'found_carried',
        label:
          'The coat. You stop at the thrift store on the corner for a winter coat, heavy wool, eight dollars. At home, hanging it up, you feel a weight sewn into the lining with small careful stitches. You cut them open with a kitchen knife. Somebody wanted to carry this everywhere and never lose it.',
        effect: (s) => {
          s.flags['prologue_found'] = 'carried';
          recordHiddenMemory(s, {
            id: 'prologue_stone_previous_owner',
            subject: 'fairfield_streets',
            category: 'deception',
            visibility: 'secret',
            sentiment: 'uneasy',
            sceneId: 'prologue_stone_find',
          });
        },
        nextSceneId: 'prologue_stone_instinct',
      },
      {
        id: 'found_slipped',
        label:
          'The floor. The radiator finally splits a seam, and rusty water spreads across your bedroom floor. You pry up the warped board under it to let the water drain. Wedged against the old brick between the joists, there’s a stone. It has been under your bed. You can’t stop wondering for how long.',
        effect: (s) => {
          s.flags['prologue_found'] = 'slipped';
        },
        nextSceneId: 'prologue_stone_instinct',
      },
    ],
  },

  prologue_stone_instinct: {
    id: 'prologue_stone_instinct',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Magliblirium',
    paragraphs: () => [
      'Now it sits on your kitchen table under the light.',
      'It’s the size of a walnut, irregular, gray going on black, with a seam through the middle the color of old honey. It isn’t glowing. It isn’t humming. If you’d seen it on a beach you would have stepped over it.',
      'You know what it is anyway. Magliblirium. A Philosopher Stone. Everyone in Fairfield has heard the stories. Thirteen years, people say. If there were any left, they’d have been found by now.',
      'What is your first thought?',
    ],
    choices: [
      {
        id: 'instinct_report',
        label:
          'Somebody should know about this. The UHA tip line is printed on the back of every bus in the city. You take out your phone. But you want to be sure before you call, so you reach for the stone first.',
        hint: { kind: 'stat', label: 'Idealist +4' },
        effect: (s) => {
          s.flags['prologue_first_instinct'] = 'report';
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 4);
        },
        nextSceneId: 'prologue_magliblirium',
      },
      {
        id: 'instinct_sell',
        label:
          'These sell. You’ve heard what people pay, and you’ve heard where. You think about the letter in your jacket, and you reach for the stone to feel how heavy it is.',
        hint: { kind: 'stat', label: 'Pragmatic +4' },
        effect: (s) => {
          s.flags['prologue_first_instinct'] = 'sell';
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -4);
        },
        nextSceneId: 'prologue_magliblirium',
      },
      {
        id: 'instinct_none',
        label: 'You don’t think anything at all. You just reach for it.',
        effect: (s) => {
          s.flags['prologue_first_instinct'] = 'none';
        },
        nextSceneId: 'prologue_magliblirium',
      },
    ],
  },

  prologue_magliblirium: {
    id: 'prologue_magliblirium',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'What It Finds',
    paragraphs: () => [
      'It’s warm. Not hot. It’s warm the way a mug stays warm after the coffee is gone.',
      'Then the warmth isn’t in the stone anymore. It’s in your palm, and then your wrist, and it moves up the inside of your arm slowly, like it’s feeling its way along a dark hallway. You can’t let go. You find, with a calm that will frighten you later, that you don’t want to.',
      'It’s looking for something in you. It finds it.',
    ],
    choices: ORIGIN_CHOICES.map((o) => ({
      id: `origin_${o.id}`,
      label: o.label,
      hint: { kind: 'power', label: o.originLabel },
      effect: (s) => {
        s.powerOrigin = o.id;
      },
      nextSceneId: 'prologue_power_forge',
    })),
  },

  prologue_power_forge: {
    id: 'prologue_power_forge',
    mode: 'power_forge',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Power Forge',
    heading: 'The Stone Sinks In',
    paragraphs: (s) => [
      'When you look down, the stone is going. It doesn’t break. It sinks into your skin the way water sinks into dry ground. The honey-colored seam goes first, then the gray. For a second there’s a fine dust caught in the lines of your palm, and then there’s nothing at all. Your hand looks exactly like your hand.',
      `Spend your Hero Points across Movement, Attributes, Defensive, Offensive, Miscellaneous, and Background Abilities to shape ${s.civilian.firstName}’s awakened kit.`,
      s.powerOrigin === 'inventor'
        ? 'Inventor Tip: High Intelligence (INT 20–60) unlocks stronger exo-armor suits, targeting computers, and arm-mounted weaponry. Invest in INT first.'
        : s.allForOneUnlocked
          ? 'AllForOne Active: Powers from all 10 Power Origins are unlocked for your build.'
          : 'You can reset your selections at any time before confirming.',
    ],
    powerForgeNextSceneId: 'prologue_starting_melee',
  },

  prologue_starting_melee: {
    id: 'prologue_starting_melee',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Starting Loadout',
    heading: 'Close-Quarters Gear (Melee)',
    paragraphs: (s) => {
      if (s.meleeWeapon) {
        return [
          `Your close-quarters weapon slot is already filled by the ${s.meleeWeapon.name} (STR + ${s.meleeWeapon.damageBonus}) you built in the Power Forge.`,
          'You can only carry one melee weapon at a time. Continue on to decide whether you also carry a handheld ranged weapon.',
        ];
      }
      const lines = [
        'Powers are only half of staying alive in Fairfield City. Before the night gets away from you, you take stock of what you keep within reach if a confrontation turns physical.',
        'You can only carry one melee weapon at a time (you can always swap or upgrade later at Ironworks Armory).',
      ];
      if (s.powers.channelMelee) {
        lines.push(
          'Energy-Channeled Melee Active: Choosing a melee weapon now lets you immediately infuse it for +20 bonus melee damage in combat.',
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'starting_melee_keep_inventor',
        label: (s) =>
          `Keep your ${s.meleeWeapon?.name ?? 'crafted melee weapon'} and move on to ranged gear.`,
        visible: (s) => Boolean(s.meleeWeapon),
        hint: (s) => ({
          kind: 'power',
          label: `Melee Slot Filled · STR + ${s.meleeWeapon?.damageBonus ?? 0}`,
        }),
        nextSceneId: 'prologue_starting_ranged',
      },
      ...STARTING_MELEE_WEAPONS.map((opt) => ({
        id: `loadout_${opt.id}`,
        label: opt.label,
        visible: (s: GameState) => !s.meleeWeapon,
        hint: (s: GameState) => ({
          kind: 'stat' as const,
          label: s.powers.channelMelee
            ? `${opt.hintLabel} (+20 Channeled)`
            : opt.hintLabel,
        }),
        effect: (s: GameState) => {
          s.meleeWeapon = { ...opt.weapon };
          s.narrativeFeed.push(opt.narrativePickup);
        },
        nextSceneId: 'prologue_starting_ranged',
      })),
      {
        id: 'starting_melee_none',
        label: 'No melee weapon — I rely on my fists, agility, or awakened powers.',
        visible: (s) => !s.meleeWeapon,
        hint: { kind: 'stat', label: 'Unarmed · Melee Slot Open' },
        nextSceneId: 'prologue_starting_ranged',
      },
    ],
  },

  prologue_starting_ranged: {
    id: 'prologue_starting_ranged',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Starting Loadout',
    heading: 'Ranged Gear (Firearm or Bow)',
    paragraphs: (s) => {
      const lines = [
        'Next, you weigh whether to keep a handheld ranged weapon on hand—either a firearm or a bow/crossbow. You can only carry one general ranged weapon at a time (you can swap or upgrade later at Ironworks Armory).',
      ];
      if (s.powerOrigin === 'inventor' && s.powers.rayName) {
        lines.push(
          `Your ${s.powers.rayName} occupies your Inventor mounted-weapon slot. Separately, you may still carry one handheld firearm or bow/crossbow—or travel light without one.`,
        );
      }
      if (s.powers.channelRanged) {
        lines.push(
          'Energy-Channeled Projectiles Active: Choosing either a firearm or a bow/crossbow lets you immediately infuse every shot for +20 bonus ranged damage in combat.',
        );
      }
      return lines;
    },
    choices: [
      ...STARTING_RANGED_WEAPONS.map((opt) => ({
        id: `loadout_${opt.id}`,
        label: opt.label,
        hint: (s: GameState) => ({
          kind: 'stat' as const,
          label: s.powers.channelRanged
            ? `${opt.hintLabel} (+20 Channeled)`
            : opt.hintLabel,
        }),
        effect: (s: GameState) => {
          s.rangedWeapon = { ...opt.weapon };
          s.narrativeFeed.push(opt.narrativePickup);
        },
        nextSceneId: 'prologue_first_night',
      })),
      {
        id: 'starting_ranged_none',
        label: 'No handheld ranged weapon — I will rely on close range or my powers.',
        hint: { kind: 'stat', label: 'No Ranged Weapon · Slot Open' },
        nextSceneId: 'prologue_first_night',
      },
    ],
  },

  // ── SECTION 6: THE NIGHT ───────────────────────────────────────────────────
  prologue_first_night: {
    id: 'prologue_first_night',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: '6. The Night',
    onEnter: (s) => {
      s.flags['finished_power_forge'] = true;
    },
    paragraphs: (s) => {
      const origin = s.powerOrigin ?? 'earth';
      const household = getHouseholdFamilyMembers(s);
      const witnessBeat =
        household.length > 0
          ? `Footsteps hurry down the narrow hall. ${household[0].firstName} stops outside the kitchen doorway, rubbing sleep from their eyes, staring into the dim room. "Hey—${s.civilian.firstName}? Are you okay? What just happened out here?"`
          : 'Someone pounds on your door. Mr. Okafor from 3B, by the voice. "Hey! You okay in there? What was that?"';
      const utilityBeat = getUtilityPowerBeat(s, 'prologue_first_night');
      const lines = [
        'For a long time you just sit at the kitchen table and look at your hand.',
        'Then, because you are a person and not a saint, you try it on purpose. It isn’t like flexing a muscle. It’s more like remembering a word that has been on the tip of your tongue for years. You reach for the feeling you had when you touched the stone, and it’s right there, closer than you expected and much bigger.',
        FIRST_NIGHT_ACCIDENTS[origin],
      ];
      if (utilityBeat) {
        lines.push(utilityBeat);
      }
      lines.push(witnessBeat);
      return lines;
    },
    choices: [
      {
        id: 'secrecy_lie',
        label:
          'You lie easily, and you’re good at it: “Sorry! Dropped a whole shelf. I’m fine. Go back to bed.”',
        hint: { kind: 'stat', label: 'Guarded +6' },
        effect: (s) => {
          const household = getHouseholdFamilyMembers(s);
          s.flags['prologue_secrecy'] = 'lie';
          s.personality.openness = fairAdd(s.personality.openness, -6);
          recordHiddenMemory(s, {
            id: 'prologue_secrecy_lie',
            subject: household.length > 0 ? `family_${household[0].id}` : 'okafor',
            category: 'deception',
            visibility: 'witnessed',
            sentiment: 'neutral',
            sceneId: 'prologue_first_night',
          });
        },
        nextSceneId: 'prologue_fire_escape',
      },
      {
        id: 'secrecy_half_truth',
        label:
          'You face them and tell the truth, or the part of it you can say: “I don’t know what happened.” They look past you at the damage, and then at you, for a little too long.',
        hint: { kind: 'stat', label: 'Open +10' },
        effect: (s) => {
          const household = getHouseholdFamilyMembers(s);
          s.flags['prologue_secrecy'] = 'half_truth';
          s.personality.openness = fairAdd(s.personality.openness, 10);
          recordHiddenMemory(s, {
            id: 'prologue_secrecy_half_truth',
            subject: household.length > 0 ? `family_${household[0].id}` : 'okafor',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            sceneId: 'prologue_first_night',
          });
        },
        nextSceneId: 'prologue_fire_escape',
      },
      {
        id: 'secrecy_silence',
        label:
          'You say nothing. You stand very still in the dark until the footsteps finally give up and walk away.',
        hint: { kind: 'stat', label: 'Calculating +6 · Guarded +12' },
        effect: (s) => {
          const household = getHouseholdFamilyMembers(s);
          s.flags['prologue_secrecy'] = 'silence';
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.personality.openness = fairAdd(s.personality.openness, -12);
          recordHiddenMemory(s, {
            id: 'prologue_secrecy_silence',
            subject: household.length > 0 ? `family_${household[0].id}` : 'okafor',
            category: 'deception',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            sceneId: 'prologue_first_night',
          });
        },
        nextSceneId: 'prologue_fire_escape',
      },
    ],
  },

  prologue_fire_escape: {
    id: 'prologue_fire_escape',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Before',
    heading: 'Cold Iron Over Hollis Street',
    paragraphs: (s) => {
      const sec = s.flags['prologue_secrecy'];
      const household = getHouseholdFamilyMembers(s);
      const secReply =
        sec === 'lie'
          ? '"Shelf," comes the answer after a beat. "Okay. Okay." A pause. "Big shelf." Then the footsteps retreat.'
          : sec === 'half_truth'
            ? household.length > 0
              ? `"Old building," ${household[0].firstName} says finally. "Things happen." They don’t believe it, and they know you know they don’t. They linger in the doorway a second longer before closing their bedroom door softly—watching your hands the whole time.`
              : '"Old building," Mr. Okafor says finally. "Things happen." He doesn’t believe it, and he knows you know he doesn’t. He nods once and goes back to 3B, and you hear him lock his door. He has never locked it before.'
            : `One more knock, softer. "${s.civilian.firstName}?" Then the footsteps go away, and the hall is quiet again. You realize you’ve been holding your breath.`;
      const origin = getOriginReactivity(s);
      const lines = [
        secReply,
        'When it’s quiet, you look at what you did. The repair will cost money. You don’t have the money. The letter in your jacket pocket has not gone anywhere, and it doesn’t care what happened in your kitchen tonight.',
        'You climb out onto the fire escape—or step onto the back porch—because it’s the only place that isn’t broken.',
      ];
      if (origin) {
        lines.push(origin.fireEscapeAftershock);
      }
      lines.push(
        'Over Meridian, the fireworks have started. They burst gold and white over the lake, and a second later the sound reaches you, soft as somebody knocking at a far-off door. Somebody’s radio plays the parade coverage. An announcer is reading out the names of the alliance’s founders, one by one, while the crowd downtown cheers each name.',
        getFireEscapeVoiceLine(s),
        'Thirteen years ago, the sky fell, and the world decided what the pieces were for. Tonight a piece fell into your hand, and nobody is going to decide for you. You sit on the cold iron with your knees pulled up and turn one question over and over: What is this for?',
      );
      return lines;
    },
    choices: [
      {
        id: 'intent_protect',
        label:
          'Somebody has to be there when things fall. Not in Meridian, with cameras and banners, but here, where nobody comes. If you can stand between people and the worst of it, then that’s where you’re going to stand.',
        hint: { kind: 'path', label: 'Hero Compass · First Aid +5 · Kind +8 · Idealist +8' },
        effect: (s) => {
          commitInitialMotivation(s, 'protect_fairfield', 'hero');
          addSkill(s, 'firstAid', 5);
          s.personality.kind = fairAdd(s.personality.kind, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 8);
          recordHiddenMemory(s, {
            id: 'prologue_vow_hero',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'positive',
            sceneId: 'prologue_fire_escape',
          });
        },
        nextSceneId: 'prologue_timeskip',
      },
      {
        id: 'intent_take',
        label:
          'This city has been taking from you your whole life. The rent, the bills, the people, the years. Now you have something nobody can take back, and it’s your turn.',
        hint: { kind: 'path', label: 'Villain Compass · Marksmanship +5 · Aggressive +8 · Pragmatic +10' },
        effect: (s) => {
          commitInitialMotivation(s, 'seize_control', 'villain');
          addSkill(s, 'marksmanship', 5);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -10);
          recordHiddenMemory(s, {
            id: 'prologue_vow_villain',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'negative',
            sceneId: 'prologue_fire_escape',
          });
        },
        nextSceneId: 'prologue_timeskip',
      },
      {
        id: 'intent_trust_no_one',
        label:
          'You don’t trust any of them. Not the UHA, not the police, not the people who decide what counts as justice and who gets it. From now on, you decide what’s right, and you answer to yourself.',
        hint: { kind: 'path', label: 'Vigilante Compass · Fighting +5 · Calculating +8 · Pragmatic +8' },
        effect: (s) => {
          commitInitialMotivation(s, 'own_justice', 'vigilante');
          addSkill(s, 'fighting', 5);
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -8);
          recordHiddenMemory(s, {
            id: 'prologue_vow_vigilante',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'neutral',
            sceneId: 'prologue_fire_escape',
          });
        },
        nextSceneId: 'prologue_timeskip',
      },
      {
        id: 'intent_undecided',
        label:
          'You don’t know yet. You don’t know what this is for, or what you are now. Maybe that’s the most honest answer anyone could give, and maybe you’ll find out by doing things and seeing what you can live with.',
        hint: { kind: 'path', label: 'Uncommitted Path (No Starting Lock)' },
        effect: (s) => {
          commitInitialMotivation(s, 'undecided_path', null);
          recordHiddenMemory(s, {
            id: 'prologue_vow_undecided',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'secret',
            sentiment: 'neutral',
            sceneId: 'prologue_fire_escape',
          });
        },
        nextSceneId: 'prologue_timeskip',
      },
    ],
  },

  // ── SECTION 7: THREE MONTHS LATER & HOUSING ────────────────────────────────
  prologue_timeskip: {
    id: 'prologue_timeskip',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Three Months Later',
    heading: '7. Three Months Later',
    onEnter: (s) => {
      if (!s.flags['prologue_3mo_saved']) {
        s.flags['prologue_3mo_saved'] = true;
        s.money += 900;
      }
    },
    paragraphs: (s) => {
      const household = getHouseholdFamilyMembers(s);
      const origin = getOriginReactivity(s);
      const lines = [
        'The last firework faded over the lake back in September. Winter comes to Fairfield the way it always does: all at once, sideways, off the lake.',
        'You spend the three months learning in secret. Mostly at night, in places nobody goes: the dead rail spurs out past Cutler Yards, an empty grain elevator on the river, the roof of a parking structure Meridian forgot to finish. You learn how far you can push before it pushes back. You learn what it costs you in sleep, in food, and in how much attention you have left for everyone else. You get better. Not as fast as you want, but faster than you probably should.',
      ];
      if (origin) {
        lines.push(origin.timeskipPractice);
      }
      lines.push(getTimeskipAppearanceLine(s), 'Nobody knows. Or almost nobody.');

      if (s.flags['prologue_secrecy'] === 'half_truth') {
        lines.push(
          household.length > 0
            ? `${household[0].firstName} watches you across the kitchen sometimes and doesn’t say anything. Once, in November, they leave a roll of duct tape and a fresh box of bandages beside your boots with no note.`
            : 'Mr. Okafor watches you on the stairs sometimes and doesn’t say anything. Once, in November, he leaves a roll of duct tape and a box of bandages outside your door with no note.',
        );
      }

      const need = s.flags['prologue_need'];
      const needFollowUp =
        need === 'home'
          ? 'The new owners sent a second letter. December came, and the rent went up, just like they said it would.'
          : need === 'treatment'
            ? 'The old pills started again in November. Everyone calls it a minor adjustment. You hear the difference in the voice every time.'
            : need === 'job'
              ? 'You’re still employed at LDI, technically. Jessica Penrose hasn’t eased up on your evaluations, Mattias Cole still smirks every time you clock in late, and Catherine Silvestri in HR quietly warned you there won’t be a fourth chance.'
              : 'The collection agency found your cell number, then your mailing address, and in December a man in a parked car outside Hollis Street wrote something down when you came home. You tell yourself it was nothing.';
      lines.push(`The rest of your life didn’t wait for you to figure this out. ${needFollowUp}`);

      const bond = s.flags['prologue_bond'];
      const cid = s.background?.highSchoolCrush;
      const bondFollowUp =
        bond === 'family_rosemary'
          ? 'Rosemary still shuts her sketchbook a little too quickly whenever anyone walks past her desk. You caught a glimpse of a careful pencil study of a caped silhouette before she politely changed the subject to her homework.'
          : bond === 'family_brian'
            ? 'Brian keeps checking in on you with that same gentle smile, insisting his long EMT shifts are nothing while quietly hiding the dark circles under his own eyes.'
            : bond === 'family_parent'
              ? s.family.joshua.alive && s.family.amanda.alive
                ? 'Joshua has already lectured you twice about staying off the streets after dark, while Amanda quietly defends your schedule and slips warm leftovers into your fridge whenever the tension rises.'
                : s.family.amanda.alive
                  ? 'Amanda hasn’t pushed you about your scraped knuckles—she just keeps slipping warm leftovers into your fridge and reminding you she’s always in your corner.'
                  : 'Joshua has already lectured you twice about staying out late in winter, his voice sharp only because he can’t stand the thought of losing anyone else.'
              : bond === 'friend_reuben'
                ? 'Reuben didn’t take the Denver job. He laughed it off over cheap fries and swore it was his own decision, though you caught the way he checked on you twice that week—like he knew you weren’t quite yourself and couldn’t stand leaving you alone.'
                : bond === 'hs_crush' && cid && cid !== 'none'
                  ? HIGH_SCHOOL_CRUSH_BY_ID[cid].timeskipFollowUp
                  : 'Eli has decided you’re his friend now. He waits on the laundromat steps for you after school, even in the cold, until Mrs. Ocampo drags him back in.';
      lines.push(bondFollowUp);

      lines.push(
        'Between your savings from the past six years, three months of paychecks, and whatever else you managed to pull together, December arrives—and with the lease turning over, you decide where you are actually going to live now.',
      );
      return lines;
    },
    choices: [
      {
        id: 'timeskip_night_test',
        label: 'Head out to the dead Cutler Yards rail spurs for one more midnight test of your kit.',
        hint: { kind: 'path', label: 'First Field Test · Optional Combat or Power Showcase' },
        nextSceneId: 'prologue_night_test',
      },
    ],
  },

  prologue_night_test: {
    id: 'prologue_night_test',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: First Field Test',
    heading: 'Midnight at Cutler Yards',
    paragraphs: (s) => {
      const kitBits: string[] = [];
      if (s.meleeWeapon) kitBits.push(`your ${s.meleeWeapon.name}`);
      if (s.rangedWeapon) kitBits.push(`your ${s.rangedWeapon.name}`);
      if (s.powers.rayName) kitBits.push(`your ${s.powers.rayName}`);
      const kitLine =
        kitBits.length > 0
          ? `You have ${kitBits.join(' and ')} ready beneath your winter jacket—the first time you have carried your real kit outside your apartment.`
          : 'Your hands hum faintly with awakened power beneath the cold lake wind—the first time you have pushed yourself outside your apartment walls.';
      const utilityBeat = getUtilityPowerBeat(s, 'prologue_night_test');
      const lines = [
        'Snow dust blows sideways across the rusted freight spurs behind Cutler Yards. Halfway down Track 6, shouting breaks the quiet: a teenaged rail apprentice pinned against a dead boxcar while an Ironjacks lookout—Vince "Sparks" Halvorsen—swings a heavy pipe wrench at his feet over a bag of salvaged copper wire.',
        '"Drop the satchel, kid, or I break your wrist and charge your boss twice!" Vince snaps, kicking a cinderblock into the gravel.',
        kitLine,
      ];
      if (utilityBeat) {
        lines.push(utilityBeat);
      }
      lines.push(
        'Nobody is filming. No sirens are coming. For the first time since September, you get to feel what your powers and gear actually do in the dark.',
      );
      return lines;
    },
    choices: [
      {
        id: 'night_test_fight',
        label:
          'Step into the flickering rail lamp and take Vince Halvorsen head-on—test your powers and weapons in a real fight!',
        hint: { kind: 'path', label: 'Turn-Based Combat vs. Ironjacks Lookout · Full Build Test' },
        nextSceneId: 'prologue_night_test_combat',
      },
      {
        id: 'night_test_power_hero',
        label: (s) =>
          s.powers.hasFlight
            ? 'Drop straight out of the dark sky between Vince and the kid, shockwave kicking up gravel, and tell him to run.'
            : s.powers.speedMultiplier >= 2
              ? 'Blur past Vince at superhuman speed, pluck the wrench clean out of his hand, and shove him back into the snow.'
              : s.powers.hasArmorSuit
                ? 'Step out of the shadows in full powered armor—letting Vince’s wrench spark harmlessly off your plating while you tell the kid to go.'
                : 'Flash your awakened power into the rail yard dark, disarming Vince cleanly so the apprentice can sprint to safety.',
        visible: (s) =>
          s.powers.hasFlight ||
          s.powers.speedMultiplier >= 2 ||
          s.powers.hasArmorSuit ||
          Boolean(s.powers.rayName) ||
          Boolean(s.powers.invisibilityName) ||
          s.powers.hasTelepathy ||
          s.powers.hasMindControl ||
          Boolean(s.powers.stunName),
        hint: { kind: 'power', label: 'Spectacular Hero Showcase · Hero +4, Public Trust +6, +$150' },
        effect: (s) => {
          s.flags['prologue_field_test'] = 'power_hero';
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_public',
            sceneId: 'prologue_night_test',
          });
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 6);
          s.money += 150;
          s.narrativeFeed.push(
            'Vince scrambles backward over the ties in pale terror and flees down the spur. The shaken apprentice presses $150 from his union overtime envelope into your hand before sprinting toward Hollis Street.',
          );
        },
        nextSceneId: 'prologue_home',
      },
      {
        id: 'night_test_utility_outplay',
        label: (s) =>
          s.powers.hasPhotoMemory
            ? 'Step into view and calmly recite Vince’s Ironjacks locker code, the copper spool gauge, and his nearest exit spur—rattling him out of the yard without throwing a reckless blow.'
            : s.powers.hasMaterialsMastery || s.powers.hasInnateEngineering
              ? 'Exploit the hairline fatigue crack in Vince’s wrench and the rusted boxcar latch to disarm him cleanly in one surgical move.'
              : s.powers.hasInnateBiology
                ? 'Exploit Vince’s telegraphed right shoulder and shallow breathing to drop his wrench hand cleanly with a surgical pressure counter.'
                : 'Use your sharpened senses to outread Vince’s footing in the pitch dark, disarm him cleanly, and send the apprentice safely toward Hollis Street.',
        visible: (s) => hasAnyCognitiveSensoryPower(s),
        hint: { kind: 'power', label: 'Cognitive / Sensory Outplay · Hero +4, Journalism +4, +$150' },
        effect: (s) => {
          s.flags['prologue_field_test'] = 'utility_outplay';
          s.flags['prologue_utility_read'] = true;
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_public',
            sceneId: 'prologue_night_test',
          });
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 6);
          addSkill(s, 'journalism', 4);
          s.money += 150;
          s.narrativeFeed.push(
            'Vince freezes dead on the gravel—completely unnerved by how effortlessly you read him in the dark—drops the wrench, and retreats down Track 6. The relieved apprentice presses $150 from his overtime envelope into your hand before bolting home.',
          );
        },
        nextSceneId: 'prologue_home',
      },
      {
        id: 'night_test_villain_shakedown',
        label:
          'Make Vince drop both the wrench and the copper satchel—then keep the Ironjacks’ $250 scrap payout and 8 Resource Points for yourself.',
        hint: { kind: 'path', label: 'Villain / Vigilante Shakedown · Villain +4, +$250 & +8 RP' },
        effect: (s) => {
          s.flags['prologue_field_test'] = 'shakedown';
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 4,
            visibility: 'secret',
            sceneId: 'prologue_night_test',
          });
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 6);
          s.money += 250;
          s.resourcePoints += 8;
          s.personality.aggressive = fairAdd(s.personality.aggressive, 6);
          s.narrativeFeed.push(
            'The apprentice bolts the second Vince hits the dirt. You pry $250 in folded scrap bills and 8 Resource Points of high-grade copper actuators straight out of Vince’s satchel before vanishing down the spur.',
          );
        },
        nextSceneId: 'prologue_home',
      },
      {
        id: 'night_test_slip_away',
        label: 'Stay in the shadows and watch how the Ironjacks operate—don’t show your hand tonight.',
        hint: { kind: 'stat', label: 'Calculating +6 · Guarded +6 · Journalism +4' },
        effect: (s) => {
          s.flags['prologue_field_test'] = 'watched';
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.personality.openness = fairAdd(s.personality.openness, -6);
          addSkill(s, 'journalism', 4);
          s.narrativeFeed.push(
            'You stay invisible behind the grain chute, clocking the Ironjacks’ lookout patterns before the kid breaks free and runs.',
          );
        },
        nextSceneId: 'prologue_home',
      },
    ],
  },

  prologue_night_test_combat: {
    id: 'prologue_night_test_combat',
    mode: 'combat',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: First Field Test',
    heading: 'Cutler Yards Clash — vs. Vince "Sparks" Halvorsen',
    paragraphs: () => [
      'Vince curses and swings his heavy pipe wrench in a wide arc under the buzzing rail lamp—giving you your first real chance to test your awakened build and gear!',
    ],
    combat: {
      enemyId: 'rail_lookout',
      canSurrenderOrParley: false,
      victorySceneId: 'prologue_night_test_win',
      defeatSceneId: 'prologue_night_test_loss',
    },
  },

  prologue_night_test_win: {
    id: 'prologue_night_test_win',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: First Field Test',
    heading: 'First Blood, Clean Landing',
    onEnter: (s) => {
      s.flags['prologue_field_test'] = 'combat_win';
      s.hp = s.maxHp; // Full recovery over the remaining December weeks before Ch.1
      addSkill(s, 'fighting', 4);
      s.resourcePoints += 6;
      if (s.flags['rail_lookout_drop_known']) {
        s.money += 150;
      }
    },
    paragraphs: (s) => [
      'Vince Halvorsen crashes into the snow-dusted gravel and stays down, his pipe wrench rattling under the boxcar wheel. Your pulse hammers—not from fear, but from the electric clarity of knowing your body, powers, and weapons answered every single command.',
      s.flags['rail_lookout_drop_known']
        ? 'The apprentice bolts safely toward the street while you crack Boxcar 7—the stash you pulled straight from Vince’s mind—recovering $150 and 6 Resource Points of wire hardware.'
        : 'The apprentice scrambles to his feet, muttering a stunned thank-you before sprinting out of the yards, leaving you with 6 Resource Points of salvaged Ironjacks hardware and a grin you cannot quite hide.',
      'By the time December arrives and your lease comes up for renewal, you know one thing for certain: you are ready to step into Fairfield City.',
    ],
    choices: [
      {
        id: 'night_test_win_home',
        label: 'Head home and decide where you are living in Fairfield City.',
        hint: { kind: 'stat', label: 'Fighting +4 · +6 Resource Points · Ready for Lease' },
        nextSceneId: 'prologue_home',
      },
    ],
  },

  prologue_night_test_loss: {
    id: 'prologue_night_test_loss',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: First Field Test',
    heading: 'Hard Lesson in the Snow',
    onEnter: (s) => {
      s.flags['prologue_field_test'] = 'combat_loss';
      s.hp = s.maxHp; // Recovers over the remaining weeks of December
      addSkill(s, 'fighting', 3);
    },
    paragraphs: () => [
      'Vince clips your ribs with the pipe wrench just as distant freight horns echo down the spur. The apprentice uses the distraction to sprint safely clear, and Vince bolts the opposite way before yard security can spot the commotion.',
      'You catch your breath against the cold steel boxcar, tasting winter air and iron. Power alone is not enough—timing and edge matter. Over the next two weeks, you drill harder than ever.',
    ],
    choices: [
      {
        id: 'night_test_loss_home',
        label: 'Patch up, sharpen your focus, and decide where you are living in Fairfield City.',
        hint: { kind: 'stat', label: 'Fighting +3 · Full Recovery Before December' },
        nextSceneId: 'prologue_home',
      },
    ],
  },

  prologue_home: {
    id: 'prologue_home',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Three Months Later',
    heading: 'A Place of Your Own',
    paragraphs: (s) => [
      `You check your balance on your phone—$${s.money.toLocaleString()} in available funds—and lay the December lease listings across the table.`,
      'Where do you live in Fairfield City?',
    ],
    choices: HOME_TIER_ORDER.map((homeType) => {
      const opt = HOME_OPTIONS[homeType];
      const isFallback = homeType === 'basement_studio';
      return {
        id: `home_${homeType}`,
        label: opt.label,
        hint: {
          kind: 'cost',
          label: isFallback
            ? `-$${opt.rent.toLocaleString()} · Rent $${opt.rent.toLocaleString()}/mo (Always Available)`
            : `-$${opt.rent.toLocaleString()} · Rent $${opt.rent.toLocaleString()}/mo`,
        },
        selectable: isFallback ? () => true : (s: GameState) => s.money >= opt.rent,
        disabledReason: isFallback
          ? undefined
          : `Requires $${opt.rent.toLocaleString()} in available funds.`,
        effect: (s: GameState) => {
          s.civilian.homeType = homeType;
          s.civilian.apartment = opt.apartment;
          s.civilian.monthlyRent = opt.rent;
          s.money = Math.max(0, s.money - opt.rent);
          s.flags['prologue_home_type'] = homeType;
        },
        nextSceneId: 'prologue_alias',
      };
    }),
  },

  prologue_alias: {
    id: 'prologue_alias',
    mode: 'input',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Three Months Later',
    heading: 'What Will They Call You?',
    paragraphs: (s) => [
      'Somewhere in those three months you also understood something you’d been circling since September. Sooner or later, someone is going to see you. When that happens, they’ll need something to call you, and if you don’t choose it, the news will.',
      `If ${s.civilian.firstName} ${s.civilian.surname} doesn’t pick a name, the evening anchors will pick a worse one.`,
    ],
    input: {
      id: 'alias_input',
      prompt: 'Your Alias',
      placeholder: 'e.g. Ashfall, Nightjar, Red Verdict',
      defaultValue: (s) => (s.civilian.alias === 'Unmasked' ? '' : s.civilian.alias),
      submitLabel: 'Confirm Alias',
      maxLength: 32,
      onSubmit: (state, value) => {
        state.civilian.alias = value.trim() || 'Ashfall';
        return 'prologue_costume';
      },
    },
  },

  prologue_costume: {
    id: 'prologue_costume',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Three Months Later',
    heading: 'What You Wear Out There',
    paragraphs: (s) => [
      `${s.civilian.alias}. And when you go out, what do you wear?`,
      getCostumeReflectionParagraph(s),
    ],
    choices: [
      {
        id: 'costume_recognizable',
        label:
          'Something people will remember. A fitted suit in colors you chose yourself, with a mark on the chest that you drew forty times before you got it right. If you’re going to be seen, you want to be seen clearly.',
        hint: { kind: 'stat', label: 'Charismatic +10 · Bold +8 · Open +6' },
        effect: (s) => {
          s.civilian.costumeSummary =
            'Fitted suit in chosen colors with a hand-drawn chest mark and clean mask';
          s.civilian.unmaskedIdentity = false;
          s.personality.charismatic = fairAdd(s.personality.charismatic, 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, 8);
          s.personality.openness = fairAdd(s.personality.openness, 6);
        },
        nextSceneId: 'prologue_coda',
      },
      {
        id: 'costume_anonymous',
        label:
          'Something people will forget. Thrift-store layers, a dark hood, and a scarf pulled up to the eyes. If anyone describes you afterward, they’ll be describing half the Old Ward.',
        hint: { kind: 'stat', label: 'Calculating +10 · Humble +10 · Guarded +10' },
        effect: (s) => {
          s.civilian.costumeSummary =
            'Thrift-store dark layers, pulled hood, and scarf over the lower face';
          s.civilian.unmaskedIdentity = false;
          s.personality.cautious = fairAdd(s.personality.cautious, 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, -10);
          s.personality.openness = fairAdd(s.personality.openness, -10);
        },
        nextSceneId: 'prologue_coda',
      },
      {
        id: 'costume_intimidating',
        label:
          'Something that ends arguments. Dark, armored, with a face that isn’t a face. You want anyone who sees you coming to have already decided not to try.',
        hint: { kind: 'stat', label: 'Aggressive +12 · Harsh +10 · Guarded +8' },
        effect: (s) => {
          s.civilian.costumeSummary = 'Dark armored plating with a featureless visor helm';
          s.civilian.unmaskedIdentity = false;
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.personality.kind = fairAdd(s.personality.kind, -10);
          s.personality.openness = fairAdd(s.personality.openness, -8);
        },
        nextSceneId: 'prologue_coda',
      },
      {
        id: 'costume_no_mask',
        label:
          'Nothing. No mask. Just your own coat and your own face. If someone wants to know who you are, let them try to do something about it.',
        hint: { kind: 'stat', label: 'Unmasked Identity · Bold +10 · Impulsive +12 · Open +12' },
        effect: (s) => {
          s.civilian.costumeSummary = 'No mask—your own winter coat and your own bare face';
          s.civilian.unmaskedIdentity = true;
          s.personality.arrogant = fairAdd(s.personality.arrogant, 10);
          s.personality.cautious = fairAdd(s.personality.cautious, -12);
          s.personality.openness = fairAdd(s.personality.openness, 12);
          recordHiddenMemory(s, {
            id: 'prologue_costume_no_mask',
            subject: 'fairfield_streets',
            category: 'vow',
            visibility: 'witnessed',
            sentiment: 'uneasy',
            sceneId: 'prologue_costume',
          });
        },
        nextSceneId: 'prologue_coda',
      },
      {
        id: 'costume_custom',
        label:
          'Something of your own design. You put together your own suit, colors, mask, or coat from scratch.',
        hint: { kind: 'stat', label: 'Custom Costume · Write Your Own Description' },
        nextSceneId: 'prologue_costume_custom',
      },
    ],
  },

  prologue_costume_custom: {
    id: 'prologue_costume_custom',
    mode: 'input',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'Prologue: Three Months Later',
    heading: 'Your Custom Costume',
    paragraphs: (s) => [
      `Describe what ${s.civilian.alias} wears on the streets of Fairfield City—colors, mask or visor, coat, emblem, or materials.`,
    ],
    input: {
      id: 'costume_custom_input',
      prompt: 'Custom Costume Description',
      placeholder: 'e.g. Matte charcoal trench coat, crimson domino mask, reinforced combat gloves...',
      defaultValue: (s) => s.civilian.costumeSummary,
      submitLabel: 'Confirm Custom Costume',
      maxLength: 140,
      onSubmit: (state, value) => {
        state.civilian.costumeSummary =
          value.trim() || 'Custom street-built suit and mask';
        state.civilian.unmaskedIdentity = false;
        return 'prologue_coda';
      },
    },
  },

  prologue_coda: {
    id: 'prologue_coda',
    actNumber: 1,
    chapterNumber: 0,
    chapterTitle: 'End of Prologue',
    heading: 'Thursday Night, Late December',
    onEnter: (s) => {
      s.flags['completed_prologue'] = true;
      if (!s.completedChapters.includes('act1_prologue')) {
        s.completedChapters.push('act1_prologue');
      }
    },
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        'It’s a Thursday night in late December, a little before midnight. The snow on Hollis Street has gone gray under the streetlights. On your way down the stairs, you pass the long hairline crack in the brick—wider than it was in September, murmuring faintly in the winter freeze like a slow debt waiting to come due.',
        'Outside, freezing lake rain sweeps down from the elevated tracks of East Rail. Then your pocket police scanner—and the shouting two blocks east—cut straight through the hum of the city.',
        'Crates splintering behind a corner storefront. The Ironjacks are leaning on East Rail again, and word on the street is their Magliblirium-toughened heavy, Rusk "Sledge" Kovac, is walking the block tonight.',
      ];
      if (origin) {
        lines.push(origin.codaCollapseSense);
      }
      lines.push(
        getCodaVoiceLine(s),
        `Three months of hiding in empty rail yards are over. Tonight, Fairfield City meets ${s.civilian.alias}.`,
      );
      return lines;
    },
    choices: [
      {
        id: 'coda_to_ch1',
        label: 'Continue into Act I · Chapter 1 (Playable East Rail Chapter).',
        nextSceneId: 'ch1_start',
      },
    ],
  },
};
