import type {
  CasinoState,
  CoreNpcId,
  GameState,
  RomanceState,
} from '../types/gameState';
import { fairAdd } from './stats';

export type PreferredVenueStyle = 'serious' | 'playful' | 'active';
export type CuisineId = 'thai' | 'mexican' | 'sushi' | 'steakhouse' | 'italian' | 'diner';

export interface DeepChatStage {
  title: string;
  minHubCycle: number;
  minBond: number;
  promptLabel: string;
  narrative: (state: GameState, npcName: string) => string;
  bondDelta: number;
  personalityKey: 'charismatic' | 'kind' | 'cautious' | 'openness';
}

export interface CoreNpcDefinition {
  id: CoreNpcId;
  getName: (state: GameState) => string;
  role: string;
  preferredStyle: PreferredVenueStyle;
  favoriteCuisine: CuisineId;
  favoriteCuisineLabel: string;
  minDateBond: number;
  signatureBeat: (state: GameState, npcName: string) => string;
  identityRevealReaction: (state: GameState, npcName: string) => string;
  deepChats: [DeepChatStage, DeepChatStage, DeepChatStage];
}

function getCrushDisplayName(state: GameState): string {
  const cid = state.background?.highSchoolCrush;
  if (cid && cid !== 'none') {
    return cid.charAt(0).toUpperCase() + cid.slice(1);
  }
  return 'Maya';
}

export const CORE_NPC_IDS: readonly CoreNpcId[] = [
  'crush',
  'reuben',
  'britney',
  'halloway',
  'sloane',
  'evelyn',
  'beltrand',
] as const;

export const CORE_NPCS: Record<CoreNpcId, CoreNpcDefinition> = {
  crush: {
    id: 'crush',
    getName: getCrushDisplayName,
    role: 'High School Flame',
    preferredStyle: 'playful',
    favoriteCuisine: 'thai',
    favoriteCuisineLabel: 'Thai street noodles',
    minDateBond: 50,
    signatureBeat: (_s, name) =>
      `${name} pulls you up an exterior metal fire-escape onto a quiet Old Ward overlook where the whole Fairfield skyline shimmers over Lake Michigan, laughing as the winter wind catches both your coats.`,
    identityRevealReaction: (s, name) =>
      `${name} stares at your face in the lamplight for three quiet heartbeats, then lets out a breathless laugh and squeezes your hand. "Of course it’s you—${s.civilian.alias}. Nobody else in Fairfield moves with that stubborn streak. Your secret stays with me."`,
    deepChats: [
      {
        title: 'Stage 1: The Years After High School',
        minHubCycle: 1,
        minBond: 0,
        promptLabel: 'Catch up honestly on everything that changed since graduation.',
        narrative: (_s, name) =>
          `${name} traces the rim of a warm mug and opens up about the years between graduation and now—the false starts, the late-night shifts, and how strangely grounding it feels to have you back in their orbit.`,
        bondDelta: 10,
        personalityKey: 'openness',
      },
      {
        title: 'Stage 2: What Fairfield Is Becoming',
        minHubCycle: 2,
        minBond: 60,
        promptLabel: 'Talk candidly about the powered chaos shaking Fairfield City.',
        narrative: (_s, name) =>
          `${name} glances down at the street below and lowers their voice. "After Calloway and Midtown, everyone’s pretending normal life still exists. You’re the only person I can talk to without feeling like I’m going crazy."`,
        bondDelta: 12,
        personalityKey: 'kind',
      },
      {
        title: 'Stage 3: Unspoken Promises',
        minHubCycle: 2,
        minBond: 72,
        promptLabel: 'Speak from the heart about what comes next when the smoke clears.',
        narrative: (_s, name) =>
          `${name} meets your eyes without looking away. "Whatever storm is building over this city, don’t vanish into it without telling me where you’re going. Deal?"`,
        bondDelta: 14,
        personalityKey: 'openness',
      },
    ],
  },

  reuben: {
    id: 'reuben',
    getName: () => 'Reuben Ortiz',
    role: 'Best Friend & Old Ward Mechanic',
    preferredStyle: 'playful',
    favoriteCuisine: 'mexican',
    favoriteCuisineLabel: 'late-night street tacos',
    minDateBond: 50,
    signatureBeat: () =>
      'Reuben cranks an old cassette deck in his garage bay and challenges you to tune a sputtering carburetor blindfolded—dissolving into laughter the second you beat his shop record.',
    identityRevealReaction: (s) =>
      `Reuben drops his 10mm socket wrench straight onto the oil rag, blinks twice, and breaks into a wide, stunned grin. "${s.civilian.alias}?! Man, I knew those scraped knuckles weren’t from moving boxes! My garage is your safe house—no questions, ever."`,
    deepChats: [
      {
        title: 'Stage 1: Why He Turned Down Denver',
        minHubCycle: 1,
        minBond: 0,
        promptLabel: 'Ask Reuben why he really stayed in Fairfield instead of taking the Denver shop offer.',
        narrative: () =>
          'Reuben wipes grease off his forearms and shrugs with rare seriousness. "My sister’s still in Oakridge, and you looked like you were carrying half a skyscraper on your shoulders since September. Didn’t feel right leaving my people behind."',
        bondDelta: 10,
        personalityKey: 'kind',
      },
      {
        title: 'Stage 2: Garage Night-Watch',
        minHubCycle: 2,
        minBond: 65,
        promptLabel: 'Swap stories about how East Rail and South Docks have changed since Calloway.',
        narrative: () =>
          'Reuben locks the bay shutters and pours two sodas over cracked ice. He lays out every plate number and unmarked van he has spotted rolling past his garage after midnight—giving you street-level eyes nobody at Precinct One has.',
        bondDelta: 12,
        personalityKey: 'cautious',
      },
      {
        title: 'Stage 3: Ride or Die',
        minHubCycle: 2,
        minBond: 75,
        promptLabel: 'Tell Reuben what his loyalty has meant through this whole double life.',
        narrative: () =>
          'Reuben bumps his fist lightly against your shoulder, his easy humor softening into quiet resolve. "You’ve had my back since we were kids scraping frost off windshields. Whatever you turn into out there, I’m still in your corner."',
        bondDelta: 14,
        personalityKey: 'openness',
      },
    ],
  },

  britney: {
    id: 'britney',
    getName: () => 'Britney Moreau',
    role: 'LDI Colleague & Desk Ally',
    preferredStyle: 'serious',
    favoriteCuisine: 'italian',
    favoriteCuisineLabel: 'brick-oven pasta',
    minDateBond: 50,
    signatureBeat: () =>
      'Britney slides two stolen LDI binder tabs across the booth and breaks down every petty corporate feud on Floor 14 with deadpan comic timing that has you both crying laughing.',
    identityRevealReaction: (s) =>
      `Britney sets her wine glass down with surgical precision, staring at you for five full seconds before whispering, "You’re ${s.civilian.alias}. That explains why Mattias couldn’t rattle you for half a second. Don’t worry—HR will never hear a syllable from me."`,
    deepChats: [
      {
        title: 'Stage 1: Surviving Floor 14',
        minHubCycle: 1,
        minBond: 0,
        promptLabel: 'Talk with Britney about Jessica Penrose, Mattias Cole, and life at LDI.',
        narrative: () =>
          'Britney leans back with a wry smile and admits she only stays at LDI to finish paying off her student loans—and because watching Mattias trip over his own ego is free entertainment.',
        bondDelta: 10,
        personalityKey: 'charismatic',
      },
      {
        title: 'Stage 2: After Calloway',
        minHubCycle: 2,
        minBond: 60,
        promptLabel: 'Compare notes on the Calloway Building review and LDI’s internal cover-up.',
        narrative: () =>
          'Britney lowers her voice and shows you two timestamped memos she saved off the shared drive before IT locked it down—proving management knew about structural red flags weeks before the collapse.',
        bondDelta: 12,
        personalityKey: 'cautious',
      },
      {
        title: 'Stage 3: Beyond the Cubicle',
        minHubCycle: 2,
        minBond: 72,
        promptLabel: 'Ask Britney what she actually wants once she leaves LDI behind.',
        narrative: () =>
          'For once Britney drops every layer of office armor, smiling warmly as she talks about opening her own independent consultancy—and quietly admitting she likes having you around far more than she expected.',
        bondDelta: 14,
        personalityKey: 'openness',
      },
    ],
  },

  halloway: {
    id: 'halloway',
    getName: () => 'Detective Nora Halloway',
    role: 'Fairfield PD Major Crimes',
    preferredStyle: 'serious',
    favoriteCuisine: 'steakhouse',
    favoriteCuisineLabel: 'char-grilled steak & black coffee',
    minDateBond: 55,
    signatureBeat: () =>
      'Halfway down the rain-slick sidewalk, a purse-snatcher bolts past your shoulder—without a word exchanged, you and Nora cut off both alley exits in perfect sync and recover the bag before the patrol car even turns the block.',
    identityRevealReaction: (s) =>
      `Nora freezes beneath the sodium streetlight, her detective instincts cycling through three months of case files in a single breath. Finally she exhales slowly. "${s.civilian.alias}. I had a hunch after Midtown. Keep giving me reasons not to regret knowing your real name."`,
    deepChats: [
      {
        title: 'Stage 1: The Badge & the Rain',
        minHubCycle: 2,
        minBond: 45,
        promptLabel: 'Ask Nora how she ended up working Major Crimes in Fairfield City.',
        narrative: () =>
          'Nora rests her forearms on the diner counter, talking quietly about her first precinct beat on South Docks and why she refuses to let powered syndicates turn Fairfield’s working wards into hunting grounds.',
        bondDelta: 10,
        personalityKey: 'cautious',
      },
      {
        title: 'Stage 2: Precinct One Politics',
        minHubCycle: 2,
        minBond: 62,
        promptLabel: 'Ask about the pressure coming down from City Hall and the UHA dossier.',
        narrative: () =>
          'Nora rubs the bridge of her nose and admits the brass wants neat arrests for the cameras while real operators walk through gray doors. "You’re the first powered wildcard who actually listens when I talk."',
        bondDelta: 12,
        personalityKey: 'openness',
      },
      {
        title: 'Stage 3: Off the Clock',
        minHubCycle: 2,
        minBond: 74,
        promptLabel: 'Spend an hour talking about anything except police work.',
        narrative: () =>
          'Without her badge on the table, Nora’s guarded edge melts into dry humor and unexpected warmth—she laughs at your terrible coffee joke and lingers by the door a beat longer than duty requires.',
        bondDelta: 14,
        personalityKey: 'kind',
      },
    ],
  },

  sloane: {
    id: 'sloane',
    getName: (s) => `${s.dealerName} Mercer`,
    role: 'Ironworks Armory Proprietor & Guitarist',
    preferredStyle: 'active',
    favoriteCuisine: 'diner',
    favoriteCuisineLabel: 'midnight greasy-spoon burgers',
    minDateBond: 55,
    signatureBeat: (s) =>
      `${s.dealerName} drags you through the side door of The Cavern—a cramped South Docks basement rock club—where ${s.dealerPronouns === 'he' ? 'he' : 'she'} rips a ferocious electric guitar encore before tossing you the spare backstage wristband.`,
    identityRevealReaction: (s) =>
      `${s.dealerName} bursts out laughing and taps the side of ${s.dealerPronouns === 'he' ? 'his' : 'her'} temple. "You think I didn’t clock ${s.civilian.alias}’s build the second you tested my bow draw? Relax—half my best customers wear masks. Your name never leaves the back room."`,
    deepChats: [
      {
        title: 'Stage 1: Steel & Amplifiers',
        minHubCycle: 2,
        minBond: 50,
        promptLabel: 'Ask how a basement rock guitarist ended up running Ironworks Armory.',
        narrative: (s) =>
          `${s.dealerName} tunes a battered guitar behind the counter and grins. "Inherited the surplus shop from my uncle, kept the band alive on weekends, and learned real quick which customers actually keep this neighborhood breathing."`,
        bondDelta: 10,
        personalityKey: 'charismatic',
      },
      {
        title: 'Stage 2: Underworld Supply Lines',
        minHubCycle: 2,
        minBond: 64,
        promptLabel: 'Talk about the military-grade hardware flooding into Fairfield’s alleys.',
        narrative: (s) =>
          `${s.dealerName} grows serious, tapping a spent casing on the bench. "Somebody from out of state is arming crews like the Ironjacks with tech that shouldn’t be on civilian streets. Glad you’re the one walking out with my best iron."`,
        bondDelta: 12,
        personalityKey: 'cautious',
      },
      {
        title: 'Stage 3: Encore After Midnight',
        minHubCycle: 2,
        minBond: 75,
        promptLabel: 'Stay after closing to listen to a new song written on the shop floor.',
        narrative: (s) =>
          `${s.dealerName} plays an acoustic riff in the quiet hum of the empty shop—no bravado, no armor—and smiles warmly when you stay until the last chord fades.`,
        bondDelta: 14,
        personalityKey: 'openness',
      },
    ],
  },

  evelyn: {
    id: 'evelyn',
    getName: () => 'Agent Evelyn Park',
    role: 'UHA Midwest Desk Liaison',
    preferredStyle: 'serious',
    favoriteCuisine: 'sushi',
    favoriteCuisineLabel: 'quiet late-night omakase sushi',
    minDateBond: 55,
    signatureBeat: () =>
      'Between courses, Evelyn spots an amateur surveillance tail across the street—and turns the walk back into a playful, razor-sharp counter-surveillance game that leaves the watcher completely lost.',
    identityRevealReaction: (s) =>
      `Evelyn’s composed poker face softens into a genuine, rare smile. "For the record, my encrypted file on ${s.civilian.alias} stays blank on your civilian name. Thank you for trusting me with what the Alliance never gets to see."`,
    deepChats: [
      {
        title: 'Stage 1: Inside the Alliance',
        minHubCycle: 2,
        minBond: 50,
        promptLabel: 'Ask Evelyn what working the UHA Midwest Desk actually costs her.',
        narrative: () =>
          'Evelyn folds her coat neatly beside her and speaks with disarming candor about living out of a carry-on between Chicago and Fairfield—watching metahuman incidents escalate faster than policy ever catches up.',
        bondDelta: 10,
        personalityKey: 'cautious',
      },
      {
        title: 'Stage 2: What Happened in Chicago',
        minHubCycle: 2,
        minBond: 64,
        promptLabel: 'Ask about the Frozenstar/Meltdown fallout and how the UHA really views Fairfield.',
        narrative: () =>
          'Evelyn glances around the quiet corner table before admitting the Alliance treats Fairfield as a live stress test—and that she’s quietly bending protocol to make sure locals aren’t treated as collateral.',
        bondDelta: 12,
        personalityKey: 'openness',
      },
      {
        title: 'Stage 3: No Protocols',
        minHubCycle: 2,
        minBond: 75,
        promptLabel: 'Ask Evelyn to leave the encrypted phone in her coat for one whole evening.',
        narrative: () =>
          'Evelyn actually powers her UHA handset off and slips it across the table with a quiet laugh—for the first time since you met her, she’s just Evelyn, and she clearly enjoys every minute of it.',
        bondDelta: 14,
        personalityKey: 'kind',
      },
    ],
  },

  beltrand: {
    id: 'beltrand',
    getName: () => 'Coach Beltrand Vasseur',
    role: 'Belgian Ex-Kickboxer · Southside Gym',
    preferredStyle: 'active',
    favoriteCuisine: 'steakhouse',
    favoriteCuisineLabel: 'Cajun blackened platter & Belgian ale',
    minDateBond: 55,
    signatureBeat: () =>
      'Beltrand takes you to his favorite smoky jazz-and-Cajun corner bar after closing the gym, trading European ring stories over cold Belgian ale and casually testing your grip with a knowing chuckle.',
    identityRevealReaction: (s) =>
      `Beltrand lets out a booming Belgian laugh and clinks his glass against yours. "Mon ami, the first night you pivoted on my canvas without losing an inch of balance, I knew you weren’t ordinary—${s.civilian.alias}! Come train anytime, and your secret dies with me."`,
    deepChats: [
      {
        title: 'Stage 1: From Brussels to Southside',
        minHubCycle: 2,
        minBond: 50,
        promptLabel: 'Ask Beltrand how a European kickboxing contender ended up running a Fairfield gym.',
        narrative: () =>
          'Beltrand tapes his knuckles slowly and smiles. "One torn knee in Antwerp, one stubborn love for teaching fighters who actually have heart—and Fairfield’s Southside has more heart than any gilded arena."',
        bondDelta: 10,
        personalityKey: 'charismatic',
      },
      {
        title: 'Stage 2: Reading Real Power',
        minHubCycle: 2,
        minBond: 64,
        promptLabel: 'Talk about fighting people who don’t play by ring rules anymore.',
        narrative: () =>
          'Beltrand leans forward across the bar table, eyes sharp. "Raw power makes fighters lazy. Keep your footwork honest, respect leverage, and you’ll outlast monsters twice your strength."',
        bondDelta: 12,
        personalityKey: 'cautious',
      },
      {
        title: 'Stage 3: Cornerman for Life',
        minHubCycle: 2,
        minBond: 75,
        promptLabel: 'Share a quiet toast to keeping Southside standing.',
        narrative: () =>
          'Beltrand raises his amber glass with warm, unmistakable pride. "In the ring or out in the rain, you’re one of the rare ones I’d walk to the bell with."',
        bondDelta: 14,
        personalityKey: 'kind',
      },
    ],
  },
};

export function ensureRomanceState(state: GameState): RomanceState {
  if (!state.romance) {
    state.romance = {
      inRelationship: false,
      partnerId: null,
      partnerName: null,
      datesCompleted: {},
      revealedIdentityTo: [],
      activeDate: null,
    };
  }
  return state.romance;
}

export function ensureCasinoState(state: GameState): CasinoState {
  if (!state.casino) {
    state.casino = {
      inSession: false,
      cheatSuspicion: 0,
      banned: false,
      netWinnings: 0,
      handsPlayed: 0,
    };
  }
  return state.casino;
}

export function getNpcBond(state: GameState, npcId: CoreNpcId): number {
  if (npcId === 'halloway') return state.relationships.detectiveHalloway;
  if (npcId === 'sloane') return state.relationships.armoryDealer;
  if (npcId === 'evelyn') return state.relationships.uhaContact;
  const fallback: Record<CoreNpcId, number> = {
    crush: 55,
    reuben: 65,
    halloway: 50,
    sloane: 50,
    evelyn: 50,
    britney: 55,
    beltrand: 45,
  };
  return state.socialBonds?.[npcId] ?? fallback[npcId];
}

export function adjustNpcBond(state: GameState, npcId: CoreNpcId, delta: number): number {
  if (!state.socialBonds) {
    state.socialBonds = {};
  }
  const current = getNpcBond(state, npcId);
  const next = fairAdd(current, delta);
  state.socialBonds[npcId] = next;
  if (npcId === 'halloway') state.relationships.detectiveHalloway = next;
  if (npcId === 'sloane') state.relationships.armoryDealer = next;
  if (npcId === 'evelyn') state.relationships.uhaContact = next;
  return next;
}

/**
 * Story & Chapter Gating Matrix (Anti-Spoiler):
 * Characters locked by chapter/story progression return false (completely hidden).
 */
export function isNpcUnlockedForSocial(state: GameState, npcId: CoreNpcId): boolean {
  if (npcId === 'crush' || npcId === 'reuben' || npcId === 'britney') {
    return state.chapterNumber >= 1;
  }
  if (state.hubCycle < 2 && state.actNumber < 2) {
    return false;
  }
  if (npcId === 'halloway') {
    return true;
  }
  if (npcId === 'sloane') {
    return Boolean(state.flags['bought_armory_gear']);
  }
  if (npcId === 'evelyn') {
    return state.hubCompletedActivities.includes('social_uha');
  }
  if (npcId === 'beltrand') {
    return Boolean(state.flags['met_beltrand']);
  }
  return false;
}

export function getNpcDateEligibility(
  state: GameState,
  npcId: CoreNpcId,
): { eligible: boolean; reason?: string } {
  const def = CORE_NPCS[npcId];
  const bond = getNpcBond(state, npcId);
  if (npcId === 'halloway' && bond < 45) {
    return { eligible: false, reason: 'Detective Halloway is too distrustful right now (Bond < 45).' };
  }
  if (bond < def.minDateBond) {
    return { eligible: false, reason: `Requires Bond ${def.minDateBond}+ (current: ${bond}%).` };
  }
  return { eligible: true };
}

/**
 * Official Committed Romance (`inRelationship`) is prepared in the engine now,
 * but strictly locked (hidden) during Act I — unlocking in Act II (`actNumber >= 2`).
 */
export function canCommitOfficialRomance(state: GameState, npcId: CoreNpcId): boolean {
  if (state.actNumber < 2) return false;
  const romance = ensureRomanceState(state);
  if (romance.inRelationship) return false;
  return getNpcBond(state, npcId) >= 65;
}

export function commitOfficialRomance(state: GameState, npcId: CoreNpcId): string {
  const romance = ensureRomanceState(state);
  const name = CORE_NPCS[npcId].getName(state);
  romance.inRelationship = true;
  romance.partnerId = npcId;
  romance.partnerName = name;
  adjustNpcBond(state, npcId, 12);
  return `You and ${name} make it official—amid Fairfield’s rain and chaos, you’re no longer facing the nights alone.`;
}

export function revealSecretIdentityTo(state: GameState, npcId: CoreNpcId): string {
  const romance = ensureRomanceState(state);
  const def = CORE_NPCS[npcId];
  const name = def.getName(state);
  if (!romance.revealedIdentityTo.includes(npcId)) {
    romance.revealedIdentityTo.push(npcId);
  }
  adjustNpcBond(state, npcId, 14);
  return def.identityRevealReaction(state, name);
}

/**
 * Endurance & Regeneration-based alcohol tolerance for after-party bar scenes.
 */
export function resolveDateAlcoholTolerance(
  state: GameState,
  drinksTaken: number,
): { steady: boolean; note: string } {
  if (state.powers.regenTier >= 2) {
    return {
      steady: true,
      note: 'Your superhuman regeneration metabolizes the alcohol cleanly—keeping you warm, sharp, and completely steady.',
    };
  }
  const threshold = Math.max(1, Math.floor(state.attributes.endurance / 12) + 1);
  if (drinksTaken <= threshold) {
    return {
      steady: true,
      note: 'You hold your drinks effortlessly, keeping the conversation smooth and unhurried.',
    };
  }
  return {
    steady: false,
    note: 'The room tilts harder than expected—you laugh it off, switch to cold water, and let the night air clear your head.',
  };
}

/**
 * Anti-spoiler visibility gate for Fairfield Casino & Backroom Dice Den:
 * Hidden in Hub 1 unless the player met Sal Morretti or reached Underworld Infamy >= 25;
 * always unlocked from Hub 2 onward.
 */
export function isCasinoUnlocked(state: GameState): boolean {
  return (
    state.hubCycle >= 2 ||
    state.actNumber >= 2 ||
    state.hubCompletedActivities.includes('social_sal') ||
    state.factions.underworldInfamy >= 25
  );
}

export interface DreamTargetSpec {
  id: string;
  kind: 'courier' | 'ally' | 'boss';
  enemyId?: string;
  npcId?: CoreNpcId;
  name: (state: GameState) => string;
  psyche: number;
  summary: string;
}

export const DREAM_TARGETS: readonly DreamTargetSpec[] = [
  {
    id: 'ironjacks_courier',
    kind: 'courier',
    name: () => 'Sleeping Ironjacks Courier',
    psyche: 14,
    summary: 'East Rail street runner carrying active drop-house schedules',
  },
  {
    id: 'boss_pit_champion',
    kind: 'boss',
    enemyId: 'pit_champion',
    name: () => 'Darius "Ironjaw" Bell',
    psyche: 16,
    summary: 'South Docks Fight Club Champion (Nightmare applies -15% HP/AGI/PSY in combat)',
  },
  {
    id: 'boss_ines_arc_suit',
    kind: 'boss',
    enemyId: 'ines_arc_suit',
    name: () => 'Ines (Gunmetal Arc-Suit Pilot)',
    psyche: 24,
    summary: 'Midtown Annex arc-suit operator (Nightmare applies -15% HP/AGI/PSY in combat)',
  },
  {
    id: 'boss_fairweather',
    kind: 'boss',
    enemyId: 'fairweather_courier',
    name: () => 'Fairweather',
    psyche: 24,
    summary: 'Midtown wind courier (Nightmare applies -15% HP/AGI/PSY in combat)',
  },
  {
    id: 'boss_serrano_sweeper',
    kind: 'boss',
    enemyId: 'serrano_sweeper',
    name: () => 'The Gray-Suit Cleaner',
    psyche: 28,
    summary: 'Serrano retrieval operative (Nightmare applies -15% HP/AGI/PSY in combat)',
  },
  ...CORE_NPC_IDS.map((npcId): DreamTargetSpec => ({
    id: `ally_${npcId}`,
    kind: 'ally',
    npcId,
    name: (s) => CORE_NPCS[npcId].getName(s),
    psyche: npcId === 'evelyn' || npcId === 'halloway' ? 24 : 16,
    summary: `${CORE_NPCS[npcId].role} (Nice Dream, Romantic Dream, or Nightmare)`,
  })),
];

/**
 * Strictly hides unmet NPCs and future bosses from Dream World (zero spoilers!).
 */
export function isDreamTargetMet(state: GameState, targetId: string): boolean {
  const spec = DREAM_TARGETS.find((t) => t.id === targetId);
  if (!spec) return false;
  if (spec.kind === 'courier') return true;
  if (spec.kind === 'ally' && spec.npcId) {
    if (spec.npcId === 'halloway') return true; // met in Chapter 1
    if (spec.npcId === 'sloane') return Boolean(state.flags['bought_armory_gear']);
    if (spec.npcId === 'evelyn') return state.hubCompletedActivities.includes('social_uha');
    if (spec.npcId === 'beltrand') return Boolean(state.flags['met_beltrand']);
    return true; // crush, reuben, britney met in Prologue/Ch.1
  }
  if (spec.id === 'boss_pit_champion') {
    return (
      Boolean(state.flags['visited_fight_club']) ||
      state.hubCompletedActivities.includes('fight_club') ||
      state.hubCompletedActivities.includes('fight_club_recon')
    );
  }
  if (spec.id === 'boss_ines_arc_suit') {
    return state.hubCycle >= 2 || Boolean(state.flags['ch3_in_bank']);
  }
  if (spec.id === 'boss_fairweather') {
    return state.hubCycle >= 2 || Boolean(state.flags['ch3_in_bank']);
  }
  if (spec.id === 'boss_serrano_sweeper') {
    return state.hubCycle >= 2 || Boolean(state.flags['ch3_summary_reached']);
  }
  return false;
}
