import type {
  GameState,
  HighSchoolCrushId,
  OccupationId,
  PowerOriginId,
} from '../../../../types/gameState';
import type { ChoiceOption } from '../../../../types/scene';
import { hasSuperEyesight } from '../../utilityPowerReactivity';
import { recordHiddenMemory } from '../../../../engine/memory';
import { getPersonalityVoiceProfile } from '../../../../engine/personalityVoice';
import { formatEthnicity } from '../../../characterCustomization';
import { getOriginReactivity, isUnmasked } from '../../characterReactivity';

export const CH2_ACT = 1;
export const CH2_NUM = 2;
export const CH2_TITLE = 'Chapter 2: The Collapsing Building';

export const ZONE_A_THRESHOLD = 1.5;
export const ZONE_B_THRESHOLD = 2.0;
export const ZONE_C_THRESHOLD = 3.0;

export type LdiDivisionId =
  | 'ldi_systems'
  | 'ldi_legal'
  | 'ldi_comms'
  | 'ldi_safety'
  | 'ldi_security'
  | 'ldi_risk';

export type RescueZoneId = 'A' | 'B' | 'C';
export type CrewMemberId = 'dale' | 'hector' | 'teo' | 'luis' | 'andre' | 'pete';

export const ALL_CREW_IDS: readonly CrewMemberId[] = [
  'dale',
  'hector',
  'teo',
  'luis',
  'andre',
  'pete',
] as const;

// ── FLAG HELPERS ─────────────────────────────────────────────────────────────

export function numFlag(state: GameState, key: string, fallback = 0): number {
  const val = state.flags[key];
  return typeof val === 'number' && Number.isFinite(val) ? val : fallback;
}

export function strFlag(state: GameState, key: string, fallback = ''): string {
  const val = state.flags[key];
  return typeof val === 'string' ? val : fallback;
}

export function boolFlag(state: GameState, key: string): boolean {
  return Boolean(state.flags[key]);
}

// ── STATE & TOKEN HELPERS ────────────────────────────────────────────────────

export function getLdiDivision(state: GameState): LdiDivisionId {
  const occ: OccupationId = state.civilian.occupation;
  switch (occ) {
    case 'ldi_systems':
    case 'engineer':
    case 'transit_tech':
      return 'ldi_systems';
    case 'ldi_legal':
    case 'attorney':
    case 'paralegal':
      return 'ldi_legal';
    case 'ldi_comms':
    case 'reporter':
    case 'stringer':
      return 'ldi_comms';
    case 'ldi_safety':
    case 'paramedic':
    case 'care_aide':
      return 'ldi_safety';
    case 'ldi_security':
    case 'door_security':
      return 'ldi_security';
    case 'ldi_risk':
    case 'range_officer':
    case 'clerk':
    default:
      return 'ldi_risk';
  }
}

export function getSpecificPowerShowcase(
  s: GameState,
  context: 'rescue' | 'metanite',
): string | null {
  const p = s.powers;
  if (context === 'rescue') {
    if (p.hasFlight) {
      return 'You kick clear of the crumbling floor into open air, banking cleanly past a shearing curtain of plaster and hauling survivors across the gap before gravity can catch them.';
    }
    if (p.speedMultiplier >= 2) {
      return `At x${p.speedMultiplier} speed, falling glass hangs like sleet—you flash back and forth three times in a single heartbeat, steering stunned people clear of dropping ceiling panels before the dust even lands.`;
    }
    if (p.hasArmorSuit) {
      return `Servos whine inside your ${p.armorDescription || 'powered exo-armor suit'} as you plant both boots and catch a falling steel stud across your shoulders—sparks showering off composite plating while survivors scramble beneath your guard.`;
    }
    if (s.attributes.strength >= 35) {
      return 'Muscles coiled past human limits, you wrench a half-ton slab aside with a dry crack of concrete—clearing an exit lane nobody without superhuman strength could budge an inch.';
    }
    if (p.hasTelekinesis) {
      return 'You throw one palm upward and catch three plummeting acoustic beams in an invisible telekinetic cradle, holding the ceiling suspended while everyone underneath bolts through.';
    }
    if (p.hasTeleport) {
      return 'With a sharp snap of displaced air, you blink straight across the blocked rubble line, grabbing a stranded survivor by the coat and folding back out to the stairwell in one breath.';
    }
    if (p.purchasedIds.includes('super_jump')) {
      return 'Muscles coiling like steel springs, you launch in a single primal super-leap clean over the shattered escalator gap, catching a stumbling commuter mid-fall and landing hard on solid tile.';
    }
    if (p.rayName || p.superRayName) {
      const beam = p.rayName ?? p.superRayName;
      return `You focus a razor-tight burst of your ${beam} straight through a jammed steel fire-door hinge, blowing the frame clean open so the corridor can breathe.`;
    }
    if (p.hasPhotoMemory) {
      return 'Pulling the exact Calloway Building floorplan straight out of photographic recall, you thread through choking plaster dust down a forgotten service bypass nobody else knows exists.';
    }
    if (p.hasMaterialsMastery || p.hasInnateEngineering) {
      return 'Reading the load stress in the groaning steel by instinct, you brace the exact secondary stud carrying the ceiling bay—buying sixty critical seconds to pull trapped survivors clear.';
    }
    if (p.hasInnateBiology) {
      return 'Your biological sense guides your hands straight to collapsed airways and hidden shock injuries, stabilizing two stunned survivors in seconds before hauling them toward daylight.';
    }
    if (p.hasPrecognition || p.sixthSenseName) {
      return 'Guided half a heartbeat ahead of every falling ceiling tile, you weave through the crumbling corridor without taking a single blind hit and lead the stunned crowd straight to open air.';
    }
    if (p.hasNightVision || hasSuperEyesight(s)) {
      return 'Cutting cleanly through the blind gray wall of drywall dust, your eyes spot an unblocked stairwell door and guide panicked commuters straight out of the blackout.';
    }
    return null;
  }

  if (p.hasFlight) {
    return 'Hover six feet off Lakeview Avenue in full view of WFFC Channel 6’s lenses—letting Fairfield see another flyer who actually went inside.';
  }
  if (p.hasArmorSuit) {
    return 'Step past the yellow tape in dust-scarred powered armor, servos humming loud enough to pull every camera lens straight off Metanite.';
  }
  if (p.speedMultiplier >= 2) {
    return 'Blur past Metanite’s shoulder in a shockwave of displaced dust to pull a stumbling medic clear, snatching the cameras’ focus in half a second.';
  }
  if (p.rayName || p.superRayName) {
    return `Let a controlled flare of your ${p.rayName ?? p.superRayName} crackle across your knuckles just inside camera frame—reminding Metanite he isn’t the only powerhouse in Fairfield.`;
  }
  if (p.hasTelekinesis || p.hasTeleport) {
    return `Use your ${p.hasTeleport ? 'teleportation' : 'telekinesis'} to clear a fallen barricade right in front of WFFC Channel 6, turning Metanite’s press speech into background noise.`;
  }
  if (p.hasPhotoMemory) {
    return 'Step right into WFFC Channel 6’s boom-mic range and recite the exact 8:46 a.m. girder-cut sequence and evacuation timestamps verbatim—turning the whole press line away from the podium.';
  }
  if (p.hasMaterialsMastery || p.hasInnateEngineering) {
    return 'Point straight past the cameras at the sheared seventh-floor transfer girder and explain in ten devastating seconds why a steel beam doesn’t fail like that on its own.';
  }
  return null;
}

export function getCostumePhrase(state: GameState): string {
  if (isUnmasked(state)) {
    return 'the coat you wore on East Rail';
  }
  const raw = (state.civilian.costumeSummary || '').trim();
  if (!raw) return 'your gear';
  const lower = raw.charAt(0).toLowerCase() + raw.slice(1);
  if (/^(your |the |a |an )/i.test(lower)) {
    return lower;
  }
  return `your ${lower}`;
}

export function getFamilyAnchorName(state: GameState): string {
  if (state.family.amanda.alive) return 'Amanda';
  if (state.family.joshua.alive) return 'Joshua';
  if (state.family.brian.alive) return 'Brian';
  if (state.family.rosemary.alive) return 'Rosemary';
  return 'your family';
}

const CRUSH_DISPLAY_NAMES: Record<Exclude<HighSchoolCrushId, 'none'>, string> = {
  alice: 'Alice',
  claire: 'Claire',
  maya: 'Maya',
  damian: 'Damian',
  thomas: 'Thomas',
  julian: 'Julian',
};

export function getRoDisplayName(state: GameState): string | null {
  const crush = state.background?.highSchoolCrush;
  if (!crush || crush === 'none') return null;
  return CRUSH_DISPLAY_NAMES[crush] ?? null;
}

export function is412OrOldWard(state: GameState): boolean {
  const ht = state.civilian.homeType;
  if (ht === 'walkup_412' || ht === 'rowhouse_hollis') return true;
  const apt = state.civilian.apartment.toLowerCase();
  return apt.includes('hollis') || apt.includes('old ward');
}

export function isLivingAt412(state: GameState): boolean {
  if (state.civilian.homeType === 'walkup_412') return true;
  return state.civilian.apartment.includes('412');
}

export function hasNightOpsInHub(state: GameState): boolean {
  return state.hubCompletedActivities.some(
    (act) =>
      act.startsWith('patrol_') ||
      act.startsWith('heist_') ||
      act.startsWith('investigate_') ||
      act.startsWith('dream_walk_') ||
      act === 'operations',
  );
}

export function isBrianAvailableAtCordon(state: GameState): boolean {
  return state.family.brian.alive && state.family.brian.location !== 'out_of_city';
}

export function isPlayerPowered(state: GameState): boolean {
  return state.powerOrigin !== null || state.powers.purchasedIds.length > 0;
}

export function getPowerUseMode(state: GameState): 'none' | 'covered' | 'bare' {
  const raw = strFlag(state, 'ch2_power_use', 'none');
  if (raw === 'covered' || raw === 'bare') return raw;
  return 'none';
}

export function getBaseActionAp(state: GameState): number {
  return getPowerUseMode(state) === 'none' ? 0.75 : 1.0;
}

// ── APPENDIX A: 10 POWER ORIGINS ─────────────────────────────────────────────

export const ORIGIN_GROAN: Record<PowerOriginId, string> = {
  earth:
    "It comes up through the floor into your shins first, a shear running through the bedrock like a zipper opening. Concrete doesn't groan. This is the concrete admitting something.",
  fire:
    'A hot dry taste at the back of your throat, the one you get from a cutting torch. Somewhere above, steel that was cut too early is carrying more than it was ever meant to, and you can feel the heat of it complaining.',
  water:
    'The condensation on the kiosk window shivers in a pattern that has nothing to do with the train. Every drop in the walls is moving at once, finding the new cracks.',
  air:
    "The air pressure in the concourse changes by one small step, like a door opening in a far room. Dust takes the long way around a pillar and doesn't come back.",
  darkness:
    'The shadows under the escalators lean. Not much. The way a crowd leans before it knows why.',
  light:
    'Every fluorescent tube in the concourse flickers in the same instant, as if the building has blinked.',
  animal:
    'The pigeons nesting in the girders overhead go still, then go up all at once. You were already looking at them before the first one moved.',
  time:
    'A half second stutters in your head like a skipped frame. A ceiling tile hangs in the air and then has always been falling.',
  mental:
    'Two hundred minds in the concourse: coffee, late, rent, a text. Under all of it, one thin cold wire of dread belonging to a man at the lobby doors who is looking up.',
  inventor:
    "An engineer's dread, immediate and total: a load path breaking. You can almost draw the failure on the back of the binder.",
};

export const ORIGIN_FIRST_USE: Record<PowerOriginId, string> = {
  earth:
    "The floor under the woman's feet lifts an inch into a flat ridge and slides her toward the stairs like a tray.",
  fire:
    'You burn a clear lane through the dust and the strobe, a hot white line people follow without knowing why.',
  water:
    'The dead fire sprinklers open at your word, and the dust goes to mud in the air.',
  air:
    'A flat wall of moving air takes the dust and the people with it, hard, toward the west stairs.',
  darkness:
    "You fold the strobe's red into nothing, and the hall goes a clean steady black people can walk through.",
  light:
    'You make the hall bright and white, every pane, every face, and the doors become the only dark.',
  animal:
    "You take the man's collar and the woman's coffees and the slab all in one motion, a body doing something no body should.",
  time:
    "The slab falls and falls and then it hasn't. You have about twenty seconds to be somewhere else.",
  mental: 'You push one word into two hundred heads: west. They go.',
  inventor:
    'You throw a flare from your bag, and it spits a shield of light across the gap. Invention, not magic.',
};

export interface OriginSignatureSpec {
  choiceLabel: string;
  resultLine: string;
  costLine: string;
  exposureMin?: number;
  flagToSet?: string;
}

export const ORIGIN_SIG_A: Partial<Record<PowerOriginId, OriginSignatureSpec>> = {
  water: {
    choiceLabel:
      'The concourse. Call the spilled suppression water up into a sheet and wash the dust out of the air.',
    resultLine:
      'You call the spilled suppression water up off the floor into one slow sheet and lay it over the dust, and the air in the hall turns breathable. Every drain in the concourse sings along behind you.',
    costLine:
      "Your hands shake for an hour after, and somebody's camera has the water going the wrong way.",
    exposureMin: 1,
  },
  light: {
    choiceLabel:
      'The concourse. Force every dead fixture in the hall back on in one steady white flare.',
    resultLine:
      'You turn the dead lights back on, every fixture in the hall, one steady white that is yours. People find the doors.',
    costLine:
      'The brightness is a flare. Every phone in the room has your face, even through the dust.',
    exposureMin: 3,
  },
  mental: {
    choiceLabel:
      'The concourse. Reach into the crowd and pull the panic straight out of forty heads.',
    resultLine:
      'You reach for the crowd and take the panic out of it like a hand under a tablecloth. Forty people walk who were about to run.',
    costLine:
      "It all goes through you. In an hour you'll shake and not know why.",
    flagToSet: 'ch2_sig_mental_strain',
  },
  time: {
    choiceLabel:
      'The concourse. Pull twenty seconds backward before the slab finishes dropping.',
    resultLine:
      "Twenty seconds go backward. A slab hangs and then doesn't fall. Only you remember it did.",
    costLine: 'You remember two versions, and one of them has Vincent in it.',
    flagToSet: 'ch2_sig_time_echo',
  },
};

export const ORIGIN_SIG_B: Partial<Record<PowerOriginId, OriginSignatureSpec>> = {
  earth: {
    choiceLabel:
      'Level six. Coax a stone column up out of the poured floor to shoulder the beam off Britney.',
    resultLine:
      "You coax a column of the poured floor up under the beam, a stone shoulder where there wasn't one.",
    costLine:
      "You're emptied, and the concourse below cracks where you took the ground from.",
    flagToSet: 'ch2_sig_earth_drained',
  },
  water: {
    choiceLabel:
      'Level six. Pull the dust from Britney’s lungs and draw the pressure off the cut.',
    resultLine:
      "You draw the blood-slick moisture out of the air and the dust out of Britney's lungs and the pressure out of the cut.",
    costLine: 'You hold her to the world with something that is also yours.',
    flagToSet: 'ch2_sig_water_bond',
  },
  animal: {
    choiceLabel:
      'Level six. Track the buried staff by scent and heave the beam with everything in your muscles.',
    resultLine:
      "You smell the buried woman before anyone hears her, and you lift the beam with a strength that isn't polite.",
    costLine:
      "Your forearms are open, and the animal in you didn't want to stop.",
    flagToSet: 'ch2_sig_animal_torn',
  },
  inventor: {
    choiceLabel:
      'Level six. Rig your bag’s jack, conduit, and clamps into a spreader under the beam.',
    resultLine:
      "A jack, a length of conduit and two clamps from your bag become a spreader that holds the beam off Britney's leg.",
    costLine: 'The kit is spent. Rebuilding it means money.',
    flagToSet: 'ch2_inventor_kit_spent',
  },
  time: {
    choiceLabel:
      'Level six. Rewind twenty seconds of the beam’s fall before it pins Britney.',
    resultLine:
      "You rewind twenty seconds of the beam's fall. It doesn't come down on her leg.",
    costLine: 'You remember her both ways.',
    flagToSet: 'ch2_sig_time_echo',
  },
};

export const ORIGIN_SIG_C: Partial<Record<PowerOriginId, OriginSignatureSpec>> = {
  earth: {
    choiceLabel:
      'Level seven. Grow a stone pillar straight under the saw-cut transfer girder.',
    resultLine:
      'You grow a pillar under the cut girder and let it carry what the saw cut.',
    costLine:
      "You're emptied, and the floor below you shudders where you took it.",
    flagToSet: 'ch2_sig_earth_drained',
  },
  fire: {
    choiceLabel:
      'Level seven. Slice the pinned steel cleanly with a seam of white heat.',
    resultLine:
      "You cut the pinned steel with a seam of white heat, as clean as the saw's.",
    costLine:
      'The smoke shows from Third. Everyone on the street knows something on seven is burning.',
    exposureMin: 1,
  },
  air: {
    choiceLabel:
      'Level seven. Take the open breach in the east wall and ferry crew down the outside on wind.',
    resultLine:
      'You go out the hole in the east wall and along the outside, a man’s collar in each hand.',
    costLine: 'Every camera on Third has you in the air.',
    exposureMin: 2,
  },
  darkness: {
    choiceLabel:
      'Level seven. Slip through the thickest dust-shadow behind the girders where no lens reaches.',
    resultLine:
      'You walk through the shadow behind the girders, where the dust is thickest, and come out with Teo. No camera sees.',
    costLine: 'You carry less, and nobody will ever know you were here.',
    flagToSet: 'ch2_sig_darkness_unseen',
  },
  animal: {
    choiceLabel:
      'Level seven. Track Pete and Luis through eight inches of rubble by breath alone and dig.',
    resultLine:
      "You hear Pete's breathing under a collapsed duct and Luis's through eight inches of ceiling. You dig with hands that have stopped being yours.",
    costLine: 'Your knuckles tear.',
    flagToSet: 'ch2_sig_animal_torn',
  },
  mental: {
    choiceLabel:
      'Level seven. Reach into the dark for five panicked minds and quiet them before the dust shifts.',
    resultLine:
      "You reach into the dark and find five minds, and one is Teo's, a bright white scream. You tell it to be quiet. It is.",
    costLine: 'You carry five panics home, and one of them stays.',
    flagToSet: 'ch2_sig_mental_strain',
  },
  inventor: {
    choiceLabel:
      'Level seven. Brace the transfer girder with shoring screws and the folded jack from your bag.',
    resultLine:
      "Shoring screws and a folded jack from your bag become a stand that takes the girder's weight for ninety seconds.",
    costLine: 'The kit is spent.',
    flagToSet: 'ch2_inventor_kit_spent',
  },
  time: {
    choiceLabel:
      'Level seven. Pull twenty seconds backward before the partition lands on Teo.',
    resultLine: "Twenty seconds backward. The partition doesn't land on Teo.",
    costLine: 'You remember both.',
    flagToSet: 'ch2_sig_time_echo',
  },
};

export const ORIGIN_SHORING_HOLLIS: Record<PowerOriginId, string> = {
  earth:
    "You lay both palms on the north footing and ask the ground to remember it's a floor. It does, for a price.",
  fire:
    'You heat-dry the swollen joists at the north wall until the wood stops complaining, in a basement that smells like a bakery.',
  water:
    'You draw the damp out of the footing, the plaster, the cold stone. The basement dries by a degree.',
  air:
    'You pressurize the dead air in the stairwell until it holds the plaster up. The crack stops listening.',
  darkness:
    'You leave the basement light off and work by feel, where nobody can see a thing.',
  light:
    'You make the basement bright enough to see the crack as it is, and then make it hold.',
  animal:
    "You lean your shoulder into the north footing the way you'd lean on a stuck truck. It isn't a metaphor.",
  time:
    "You hold the crack at last Tuesday. You hold it there. You're tired in a way sleep won't fix.",
  mental:
    "You sit with the building the way you'd sit with a person, listening for what it's afraid of. Then you tell it, kindly, to hold.",
  inventor:
    "You build a jack stand out of Okafor's lumber and your pocket tools. It isn't elegant, and it holds.",
};

// ── APPENDIX B: 6 LDI DIVISIONS ──────────────────────────────────────────────

export const LDI_WHAT_YOU_KNOW: Record<LdiDivisionId, string> = {
  ldi_systems:
    'Three weeks ago you flagged a mismatch between the temporary shoring drawings and the load schedule for level seven. The comment sits in a review queue with your initials on it. Nobody has closed it. Nobody has answered it.',
  ldi_legal:
    "In November a permit amendment crossed your desk: temporary shoring, revision three, signed by two people you'd never met. You stamped it for filing because the signatures were in order. The signatures were always in order.",
  ldi_comms:
    "Last week Harlan Pierce's office asked you to draft a line for the project newsletter: No structural concerns have been identified at any stage of the Calloway program. You wrote it. You didn't ask who had checked.",
  ldi_safety:
    'You have refused to sign the toolbox-talk sheet for Calloway twice. The sheet says temporary shoring verified. Nobody could tell you by whom.',
  ldi_security:
    "The fire-watch log for Calloway has had the same initials on every line since the first of the month. The ink doesn't change. You noticed, and said nothing, because it wasn't your log.",
  ldi_risk:
    "Calloway carried an elevated structural risk score until three weeks ago. Then it was revised down to moderate, with a one-line note you couldn't trace.",
};

export const LDI_READ_THE_ROOM: Record<LdiDivisionId, string> = {
  ldi_systems:
    'You do the load path in your head the way other people do their taxes. Seven is carrying eight. If the girder on seven lets go, six goes with it.',
  ldi_legal:
    "You know what a cordon will mean in about two minutes, and what it won't.",
  ldi_comms:
    'You know what a crowd does when someone it trusts is calm. Somebody is going to have to be calm.',
  ldi_safety:
    "You know the order. Airway, bleeding, can walk. You know it so well you've stopped hearing it.",
  ldi_security:
    'You know where the doors are, all of them. You walked the fire-watch route in your head last night.',
  ldi_risk:
    "You know the service stair runs to seven. You've seen the drawing, and nobody else in the concourse has.",
};

export const LDI_ZONE_BONUS: Partial<
  Record<LdiDivisionId, { zone: RescueZoneId; line: string }>
> = {
  ldi_security: {
    zone: 'A',
    line: "You've walked this evacuation in your head so many times it comes out as a script: three lines, four names, one door.",
  },
  ldi_comms: {
    zone: 'A',
    line: 'You find the person with the loudest phone and put them to work holding the crowd.',
  },
  ldi_safety: {
    zone: 'B',
    line: 'You triage out loud, the way you were trained, without hearing yourself do it: airway, bleeding, can walk. Penrose stops fighting you somewhere in the middle of it.',
  },
  ldi_risk: {
    zone: 'C',
    line: 'You take the stair to seven two steps at a time.',
  },
};

export const LDI_NO_PRIOR_KNOWLEDGE: Record<LdiDivisionId, string> = {
  ldi_systems:
    'Your initials are on a comment in a review queue. The sheet says you never saw it.',
  ldi_legal:
    'You stamped revision three for filing. The sheet says you never saw it.',
  ldi_comms:
    'You wrote No structural concerns have been identified at any stage of the Calloway program. The sheet says you had no reason to doubt it.',
  ldi_safety:
    'You refused to sign the toolbox talk twice. The sheet says you had no concerns.',
  ldi_security:
    'You noticed the fire-watch log. The sheet says you saw nothing.',
  ldi_risk:
    'You watched the score drop. The sheet says you never saw a score.',
};

// ── RESCUE AP & EXTRACTION ENGINE ────────────────────────────────────────────

export function getOriginSignatureForZone(
  state: GameState,
  zone: RescueZoneId,
): OriginSignatureSpec | null {
  if (!state.powerOrigin) return null;
  if (zone === 'A') return ORIGIN_SIG_A[state.powerOrigin] ?? null;
  if (zone === 'B') return ORIGIN_SIG_B[state.powerOrigin] ?? null;
  return ORIGIN_SIG_C[state.powerOrigin] ?? null;
}

export function canUseOriginSignature(state: GameState, zone: RescueZoneId): boolean {
  if (getPowerUseMode(state) === 'none') return false;
  if (!getOriginSignatureForZone(state, zone)) return false;
  return !boolFlag(state, `ch2_sig_used_${zone}`);
}

export function getZoneCExtracted(state: GameState): CrewMemberId[] {
  const raw = strFlag(state, 'ch2_c_out', '');
  if (!raw) return [];
  return raw
    .split(',')
    .map((x) => x.trim())
    .filter((x): x is CrewMemberId =>
      (ALL_CREW_IDS as readonly string[]).includes(x),
    );
}

export function addZoneCExtracted(state: GameState, ids: CrewMemberId[]): void {
  const set = new Set<CrewMemberId>(getZoneCExtracted(state));
  for (const id of ids) {
    set.add(id);
  }
  state.flags['ch2_c_out'] = Array.from(set).join(',');
}

export function isCrewMemberOut(state: GameState, id: CrewMemberId): boolean {
  return getZoneCExtracted(state).includes(id);
}

export function isZoneADone(state: GameState): boolean {
  return numFlag(state, 'ch2_a_ap') >= ZONE_A_THRESHOLD;
}

export function isZoneBSatisfied(state: GameState): boolean {
  return numFlag(state, 'ch2_b_ap') >= ZONE_B_THRESHOLD;
}

export function isZoneCSatisfied(state: GameState): boolean {
  return (
    numFlag(state, 'ch2_c_ap') >= ZONE_C_THRESHOLD ||
    getZoneCExtracted(state).length >= ALL_CREW_IDS.length
  );
}

export function recordVowBreakIfApplicable(state: GameState, sceneId: string): void {
  if (!boolFlag(state, 'ch2_vowed')) return;
  if (isZoneCSatisfied(state)) return;
  if (boolFlag(state, 'ch2_vow_broken_logged')) return;
  state.flags['ch2_vow_broken_logged'] = true;
  recordHiddenMemory(state, {
    id: 'ch2_vow_broken',
    subject: 'hector',
    category: 'betrayal',
    visibility: 'witnessed',
    sentiment: 'negative',
    method: 'vigilantism',
    rumorChannels: ['street'],
    summary: 'promised the Yardline crew on level seven you were coming back, then spent a round elsewhere',
    sceneId,
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    rippleEcho:
      'In the trauma ward at Mercy, someone from Yardline’s crew repeats one sentence to the ceiling: they said they were coming back.',
  });
}

export function applyZoneWork(
  state: GameState,
  zone: RescueZoneId,
  round: 1 | 2 | 3,
  options: { useSignature?: boolean } = {},
): void {
  const baseAp = getBaseActionAp(state);
  let gained = baseAp;
  const apKey = zone === 'A' ? 'ch2_a_ap' : zone === 'B' ? 'ch2_b_ap' : 'ch2_c_ap';

  state.flags[`ch2_r${round}_zone`] = zone;
  state.flags[`ch2_visited_${zone.toLowerCase()}_r${round}`] = true;
  state.flags[`ch2_visited_${zone.toLowerCase()}`] = true;
  state.flags[`ch2_r${round}_sig_used`] = false;
  state.flags[`ch2_r${round}_div_used`] = false;

  // Origin Signature bonus (+0.5 AP, max once per zone, requires active power use)
  if (options.useSignature && canUseOriginSignature(state, zone)) {
    const spec = getOriginSignatureForZone(state, zone);
    if (spec) {
      gained += 0.5;
      state.flags[`ch2_sig_used_${zone}`] = true;
      state.flags[`ch2_r${round}_sig_used`] = true;
      if (spec.exposureMin) {
        state.flags['ch2_exposure'] = Math.max(
          numFlag(state, 'ch2_exposure'),
          spec.exposureMin,
        );
      }
      if (spec.flagToSet) {
        state.flags[spec.flagToSet] = true;
      }
    }
  }

  // LDI Division bonus (+0.5 AP, max once per zone)
  const div = getLdiDivision(state);
  const divBonus = LDI_ZONE_BONUS[div];
  if (divBonus && divBonus.zone === zone && !boolFlag(state, `ch2_div_bonus_used_${zone}`)) {
    gained += 0.5;
    state.flags[`ch2_div_bonus_used_${zone}`] = true;
    state.flags[`ch2_r${round}_div_used`] = true;
  }

  state.flags[apKey] = Number((numFlag(state, apKey) + gained).toFixed(2));

  // Track Zone C extraction progress by triage rule
  if (zone === 'C') {
    const workCount = numFlag(state, 'ch2_c_work_passes') + 1;
    state.flags['ch2_c_work_passes'] = workCount;
    const triage = strFlag(state, 'ch2_triage', 'heavy');
    const cAp = numFlag(state, 'ch2_c_ap');

    if (triage === 'heavy') {
      if (workCount === 1) {
        addZoneCExtracted(state, ['dale']);
      } else if (workCount === 2) {
        addZoneCExtracted(state, ['hector']);
      }
    } else {
      if (workCount === 1) {
        addZoneCExtracted(state, ['teo', 'pete']);
      } else if (workCount === 2) {
        addZoneCExtracted(state, ['luis', 'andre']);
      }
    }

    if (cAp >= ZONE_C_THRESHOLD) {
      addZoneCExtracted(state, [...ALL_CREW_IDS]);
    }
  }
}

export function applyFireDepartmentBonus(state: GameState, forceFromComply = false): void {
  if (boolFlag(state, 'ch2_fd_bonus_applied')) return;
  if (forceFromComply || numFlag(state, 'ch2_a_ap') >= 0.5) {
    state.flags['ch2_a_ap'] = Number((numFlag(state, 'ch2_a_ap') + 0.5).toFixed(2));
    state.flags['ch2_fd_bonus_applied'] = true;
  }
}

export function canPersuadeMetanite(state: GameState): boolean {
  return (
    state.personality.charismatic >= 56 ||
    state.skills.journalism >= 25 ||
    state.skills.law >= 25 ||
    getLdiDivision(state) === 'ldi_comms'
  );
}

export function applyMetaniteCommit(state: GameState): void {
  if (boolFlag(state, 'ch2_metanite_committed')) return;
  state.flags['ch2_metanite_committed'] = true;

  if (boolFlag(state, 'ch2_metanite_persuaded')) {
    state.flags['ch2_metanite_zone'] = 'C';
    state.flags['ch2_c_ap'] = Number((numFlag(state, 'ch2_c_ap') + 1.0).toFixed(2));
    const cAp = numFlag(state, 'ch2_c_ap');
    if (cAp >= ZONE_C_THRESHOLD) {
      addZoneCExtracted(state, [...ALL_CREW_IDS]);
    } else {
      // Metanite tears open the east roof of Level 7 and pulls out up to 2 remaining workers
      const current = new Set(getZoneCExtracted(state));
      const priority: CrewMemberId[] = ['hector', 'teo', 'dale', 'luis', 'andre', 'pete'];
      let pulled = 0;
      for (const id of priority) {
        if (!current.has(id) && pulled < 2) {
          current.add(id);
          pulled += 1;
        }
      }
      state.flags['ch2_c_out'] = Array.from(current).join(',');
    }
  } else {
    state.flags['ch2_metanite_zone'] = 'B';
    state.flags['ch2_b_ap'] = Number((numFlag(state, 'ch2_b_ap') + 1.0).toFixed(2));
  }
}

export function finalizeRescueOutcomes(state: GameState): void {
  if (boolFlag(state, 'ch2_tally_finalized')) return;
  state.flags['ch2_tally_finalized'] = true;

  // Ensure Metanite commit applied even if player jumped/tested directly
  applyMetaniteCommit(state);

  const aAp = numFlag(state, 'ch2_a_ap');
  const bAp = numFlag(state, 'ch2_b_ap');
  const cAp = numFlag(state, 'ch2_c_ap');
  const lastCarry = strFlag(state, 'ch2_last_carry', '');

  // Zone A outcomes
  const aDone = aAp >= ZONE_A_THRESHOLD;
  const vincentAlive = aDone || lastCarry === 'vincent';
  state.flags['ch2_a_done'] = aDone;
  state.flags['ch2_vincent_alive'] = vincentAlive;

  // Zone B outcomes
  let penroseAlive = false;
  let britneyAlive = false;
  let bStaffLost = false;

  if (bAp >= ZONE_B_THRESHOLD) {
    penroseAlive = true;
    britneyAlive = true;
    bStaffLost = false;
  } else if (bAp >= 1.0) {
    bStaffLost = true;
    if (lastCarry === 'britney') {
      britneyAlive = true;
      penroseAlive = true;
    } else if (lastCarry === 'penrose') {
      penroseAlive = true;
      britneyAlive = false;
    } else if (bAp >= 1.5) {
      penroseAlive = true;
      britneyAlive = true;
    } else {
      penroseAlive = true;
      britneyAlive = false;
    }
  } else {
    bStaffLost = true;
    if (lastCarry === 'britney') {
      britneyAlive = true;
      penroseAlive = false;
    } else if (lastCarry === 'penrose') {
      penroseAlive = true;
      britneyAlive = false;
    }
  }

  state.flags['ch2_penrose_alive'] = penroseAlive;
  state.flags['ch2_britney_alive'] = britneyAlive;
  state.flags['ch2_b_staff_lost'] = bStaffLost;

  // Zone C outcomes
  if (cAp >= ZONE_C_THRESHOLD) {
    addZoneCExtracted(state, [...ALL_CREW_IDS]);
  }
  const cOut = new Set(getZoneCExtracted(state));
  const daleAlive = cOut.has('dale');
  const hectorAlive = cOut.has('hector');
  const teoAlive = cOut.has('teo');
  const luisAlive = cOut.has('luis');
  const andreAlive = cOut.has('andre');
  const peteAlive = cOut.has('pete');

  state.flags['ch2_dale_alive'] = daleAlive;
  state.flags['ch2_hector_alive'] = hectorAlive;
  state.flags['ch2_teo_alive'] = teoAlive;
  state.flags['ch2_luis_alive'] = luisAlive;
  state.flags['ch2_andre_alive'] = andreAlive;
  state.flags['ch2_pete_alive'] = peteAlive;

  // Count how many people the player personally helped bring out
  let carriedCount = 0;
  if (boolFlag(state, 'ch2_visited_a')) {
    carriedCount += aDone ? 12 : 4;
  }
  if (boolFlag(state, 'ch2_visited_b')) {
    carriedCount += (britneyAlive ? 1 : 0) + (penroseAlive ? 1 : 0) + (bStaffLost ? 1 : 2);
  }
  if (boolFlag(state, 'ch2_visited_c')) {
    carriedCount += cOut.size;
  }
  if (lastCarry === 'vincent') carriedCount += 1;
  if (lastCarry === 'hall') carriedCount += 6;
  if (
    !boolFlag(state, 'ch2_visited_a') &&
    !boolFlag(state, 'ch2_visited_b') &&
    !boolFlag(state, 'ch2_visited_c') &&
    !boolFlag(state, 'ch2_fled')
  ) {
    // Pulled people off the street / lobby hands-only
    if (strFlag(state, 'ch2_r1_zone') === 'stay' || strFlag(state, 'ch2_r2_zone') === 'stay') {
      carriedCount += 2;
    }
  }
  state.flags['ch2_carried_count'] = carriedCount;

  // Silent hidden memories written on final collapse
  const method =
    getPowerUseMode(state) === 'none' ? 'organization' : 'vigilantism';

  recordHiddenMemory(state, {
    id: 'ch2_vincent_door',
    subject: 'vincent',
    category: vincentAlive ? 'loyalty' : 'mercy',
    visibility: 'witnessed',
    sentiment: vincentAlive ? 'positive' : 'uneasy',
    method,
    rumorChannels: ['street'],
    summary: vincentAlive
      ? 'held the Lakeview concourse long enough for Vincent Monroe and the commuters to clear the doors'
      : 'could not finish the Lakeview concourse before 9:01, leaving Vincent Monroe holding the doors when the ceiling fell',
    sceneId: 'ch2_r3_result',
    actNumber: CH2_ACT,
    chapterNumber: CH2_NUM,
    rippleEcho: vincentAlive
      ? 'At a six o’clock middle-school concert, Vincent Monroe sits in the back row with a torn hi-vis vest folded in his trunk, listening to a trombone play off-key.'
      : 'A laminated clipboard and a broken plastic cone sit in the property room at Lakeview Station, unclaimed.',
  });

  if (boolFlag(state, 'ch2_visited_c') || lastCarry === 'dale') {
    recordHiddenMemory(state, {
      id: 'ch2_dale_fate',
      subject: 'dale',
      category: 'mercy',
      visibility: 'witnessed',
      sentiment: daleAlive ? 'positive' : 'negative',
      method,
      rumorChannels: ['street', 'precinct'],
      summary: daleAlive
        ? 'pulled Yardline superintendent Dale Whitcomb out of level seven with his radio intact'
        : 'lost Dale Whitcomb beneath the saw-cut transfer girder on level seven',
      sceneId: 'ch2_r3_result',
      actNumber: CH2_ACT,
      chapterNumber: CH2_NUM,
      rippleEcho: daleAlive
        ? 'From a hospital bed on the north side, Dale Whitcomb keeps a cracked two-way radio inside his nightstand drawer and refuses to answer calls from LDI.'
        : 'A cracked Yardline radio lies bagged in Detective Halloway’s locker—the last thing Dale Whitcomb held on to when level seven let go.',
    });
  }

  if (isPlayerPowered(state) && getPowerUseMode(state) === 'none') {
    recordHiddenMemory(state, {
      id: 'ch2_held_back',
      subject: 'fairfield_streets',
      category: 'coverup',
      visibility: 'secret',
      sentiment: 'uneasy',
      method: 'stealth',
      rumorChannels: [],
      summary: 'kept your powers completely hidden while Calloway Building fell',
      sceneId: 'ch2_r3_result',
      actNumber: CH2_ACT,
      chapterNumber: CH2_NUM,
      rippleEcho:
        'Nobody on Lakeview Avenue knows what you kept folded inside your own bones while the dust settled—nobody except you.',
    });
  }
}

// ── EXCLUSIVE CORDON ROLEPLAY BEATS (ZERO MECHANICAL DRIFT) ──────────────────
// Pure roleplay only: never modifies stats, money, alignment, relationships, or
// chapter consequence flags; strictly obeys all 6 Mattias Rules.

export function buildCordonMetaniteRoleplayChoices(): ChoiceOption[] {
  return [
    {
      id: 'ch2_cm_rp_origin',
      label: (s) => {
        const origin = getOriginReactivity(s);
        if (!origin) return '';
        switch (s.powerOrigin) {
          case 'light':
            return 'Let a quiet hairline of white light catch your knuckles out of camera angle—enough to see how much of his glow is optics and how much is real.';
          case 'fire':
            return 'Taste the ozone hanging off the concrete slab he chose for the press line and murmur: "Nice staging. Didn’t even singe the collar."';
          case 'earth':
            return 'Tap your heel once against the broken curb until the grit shifts under a tripod leg: "Standing on rubble makes a better shot than digging in it."';
          case 'darkness':
            return 'Keep squarely inside the shadow of the news van where the floodlights flatten out—watching how fast his eyes track every red camera tally.';
          case 'mental':
            return 'Brush the noisy surface of the press line for half a second—measuring how rehearsed his gratitude sounds compared to the people still coughing behind him.';
          default:
            return `Keep your ${origin.shortLabel.toLowerCase()} quiet under your coat and watch the way every lens pivots the second he lifts his chin.`;
        }
      },
      hint: (s) => {
        const origin = getOriginReactivity(s);
        return origin ? { kind: 'origin', label: `${origin.shortLabel} · Roleplay` } : undefined;
      },
      visible: (s) => Boolean(getOriginReactivity(s)) && !boolFlag(s, 'ch2_cm_rp_used'),
      effect: (s) => {
        s.flags['ch2_cm_rp_used'] = true;
        const reactions: Partial<Record<PowerOriginId, string>> = {
          light:
            'Even through the dust, you can read the stagecraft: he stood precisely where the morning sun breaks around the overpass so the lenses catch his silhouette clean. Not a single speck lands where it ruins the frame.',
          fire:
            'A nearby medic hears the mutter and lets out a dry, dusty laugh under her mask. Up on the slab, Metanite’s cadence never misses a beat—"Fairfield sticks together, folks."',
          earth:
            'The cameraman steadies his tripod with a curse, glancing down at the shifting concrete. Metanite doesn’t look down once; he’s already turning his best angle toward WFFC Channel 6.',
          darkness:
            'From the unlit edge of the van, the performance looks paper-thin: every pause timed for the chyron, every "folks" pitched straight at the boom mics.',
          mental:
            'Behind the warm broadcast cadence sits a practiced, brittle hunger for the red tally light—no curiosity about who stayed behind the tape, only whether the live feed held.',
        };
        s.narrativeFeed.push(
          reactions[s.powerOrigin!] ??
            'Up on the broken concrete, Metanite tilts his chin toward the boom mics and thanks Fairfield’s "first responders, folks"—never once looking back toward the stairwell you actually walked out of.',
        );
      },
      nextSceneId: 'ch2_cordon_metanite',
    },
    {
      id: 'ch2_cm_rp_voice',
      label: (s) => {
        const { primaryStyle } = getPersonalityVoiceProfile(s.personality);
        if (primaryStyle === 'aggressive') {
          return 'Mutters loud enough for the nearest boom mic to catch the edge: "Twelve families. Funny how the count always starts after the choppers arrive."';
        }
        if (primaryStyle === 'calculating') {
          return 'Count the three news choppers, the six tripod rigs, and the exact minute he picked to land—filing away who benefits from a clean headline.';
        }
        if (primaryStyle === 'idealist') {
          return 'Look past the cameras to Chief Banks’s firefighters rinsing dust out of their eyes, and quietly hand your extra water bottle to the lieutenant beside you.';
        }
        return 'Pull the blanket tighter over your shoulders and let the cameras chase the cape—staying unreadable at the edge of the yellow tape.';
      },
      hint: (s) => {
        const { archetypeTitle } = getPersonalityVoiceProfile(s.personality);
        return { kind: 'personality', label: `${archetypeTitle} · Roleplay` };
      },
      visible: (s) => !boolFlag(s, 'ch2_cm_rp_used'),
      effect: (s) => {
        s.flags['ch2_cm_rp_used'] = true;
        const { primaryStyle } = getPersonalityVoiceProfile(s.personality);
        if (primaryStyle === 'aggressive') {
          s.narrativeFeed.push(
            'A sound tech flicks his eyes toward you, then hurriedly pulls the boom back toward Metanite’s podium before the broadcast producer hears the static.',
          );
        } else if (primaryStyle === 'calculating') {
          s.narrativeFeed.push(
            'By the time the noon broadcast airs, nobody will remember who arrived at 8:56 and who stood in the stairwell at 8:51. You make sure you don’t forget the math.',
          );
        } else if (primaryStyle === 'idealist') {
          s.narrativeFeed.push(
            'The lieutenant takes the bottle with soot-black fingers and nods once. "Somebody’s got to look at the people actually breathing dust," she rasps.',
          );
        } else {
          s.narrativeFeed.push(
            'Two reporters sweep right past you in search of a louder quote. Standing still in the gray haze turns out to be the cleanest disguise on Lakeview Avenue.',
          );
        }
      },
      nextSceneId: 'ch2_cordon_metanite',
    },
  ];
}

export function buildCordonUhaRoleplayChoices(): ChoiceOption[] {
  return [
    {
      id: 'ch2_uha_rp_origin',
      label: (s) => {
        const origin = getOriginReactivity(s);
        if (!origin) return '';
        if (isUnmasked(s)) {
          return `Meet the analyst’s gaze bare-faced—no mask, no registration collar—and ask flatly: "Is level nine where your suitcase is supposed to go, or is that just where the paperwork lives?"`;
        }
        return `Draw on your ${origin.shortLabel.toLowerCase()} instincts to track the gray van’s roofline sensors and the silver case Rieder hauled past the fire line.`;
      },
      hint: (s) => {
        const origin = getOriginReactivity(s);
        return origin ? { kind: 'origin', label: `${origin.shortLabel} · Roleplay` } : undefined;
      },
      visible: (s) => Boolean(getOriginReactivity(s)) && !boolFlag(s, 'ch2_uha_rp_used'),
      effect: (s) => {
        s.flags['ch2_uha_rp_used'] = true;
        if (isUnmasked(s)) {
          s.narrativeFeed.push(
            'The young analyst’s polite expression doesn’t break, though her thumb pauses half a beat over her tablet. "Structural containment is standard protocol, citizen. We appreciate your concern."',
          );
          return;
        }
        const byOrigin: Partial<Record<PowerOriginId, string>> = {
          inventor:
            'That suitcase isn’t a medical kit or a seismic scanner—its latch shielding and heat vents match a containment rig built for live mineral or power-source recovery.',
          mental:
            'The analyst’s surface thought is rehearsed policy; underneath it sits one tight instruction from Chicago: secure the ninth-floor lease suite before local press gets a lens up there.',
          earth:
            'Even from the curb, you can feel the heavy shielded case thud onto the stair landing—denser than steel, built to isolate something the Alliance doesn’t want Fairfield seeing.',
          light:
            'The drone hovering off level nine isn’t sweeping thermal signatures for survivors; its narrow-band optics are sweeping the interior walls of the ninth floor exclusively.',
          time:
            'You catch the small discrepancy in their timing: forty minutes out of Chicago by chopper, yet their gray van already had Fairfield municipal placards clipped to the visor.',
        };
        s.narrativeFeed.push(
          byOrigin[s.powerOrigin!] ??
            'Watching Rieder’s team cross the tape, the pattern is unmistakable: they brought containment gear for level nine and not a single stretcher for level seven.',
        );
      },
      nextSceneId: 'ch2_cordon_uha',
    },
    {
      id: 'ch2_uha_rp_voice',
      label: (s) => {
        const { primaryStyle } = getPersonalityVoiceProfile(s.personality);
        if (primaryStyle === 'aggressive') {
          return 'Step up to the tape and say it loud enough for the analyst to hear: "Forty minutes late, and your boss walks straight past seven ambulances to check the ninth floor."';
        }
        if (primaryStyle === 'calculating') {
          return 'Ask the analyst in a level, corporate cadence: "Under which Illinois charter does Rapid Response assume site custody before Fire & Rescue clears primary search?"';
        }
        if (primaryStyle === 'idealist') {
          return '"There are still names unaccounted for on seven," you tell the analyst quietly. "Whatever’s on nine can wait ten minutes."';
        }
        return 'Fold your arms and keep your voice flat: "Voluntary talks with Chicago never stay voluntary once the tablet saves."';
      },
      hint: (s) => {
        const { archetypeTitle } = getPersonalityVoiceProfile(s.personality);
        return { kind: 'personality', label: `${archetypeTitle} · Roleplay` };
      },
      visible: (s) => !boolFlag(s, 'ch2_uha_rp_used'),
      effect: (s) => {
        s.flags['ch2_uha_rp_used'] = true;
        const { primaryStyle } = getPersonalityVoiceProfile(s.personality);
        if (primaryStyle === 'aggressive') {
          s.narrativeFeed.push(
            'Two firefighters nearby stop coiling hose to listen. The analyst lowers her tablet half an inch. "Rapid Response coordinates parallel assessments," she says evenly—and doesn’t look at the stairwell.',
          );
        } else if (primaryStyle === 'calculating') {
          s.narrativeFeed.push(
            'Her polite smile tightens by a millimeter. "Interstate Critical Infrastructure Addendum, Section 9," she recites cleanly—telling you everything about who drafted the morning’s orders.',
          );
        } else if (primaryStyle === 'idealist') {
          s.narrativeFeed.push(
            'For half a heartbeat she looks like a person instead of a badge. "I don’t set the floor order," she says quietly. "I just take the statements."',
          );
        } else {
          s.narrativeFeed.push(
            'The analyst nods once with practiced neutrality. "Understood. The offer stands if you reconsider."',
          );
        }
      },
      nextSceneId: 'ch2_cordon_uha',
    },
  ];
}

export function buildCordonHallowayRoleplayChoices(): ChoiceOption[] {
  return [
    {
      id: 'ch2_hall_rp_origin',
      label: (s) => {
        const origin = getOriginReactivity(s);
        if (!origin) return '';
        return `Hold the bad paper cup between dust-stained hands and give Halloway an honest ${origin.shortLabel.toLowerCase()} read on how the concrete actually failed.`;
      },
      hint: (s) => {
        const origin = getOriginReactivity(s);
        return origin ? { kind: 'origin', label: `${origin.shortLabel} · Roleplay` } : undefined;
      },
      visible: (s) => Boolean(getOriginReactivity(s)) && !boolFlag(s, 'ch2_hall_rp_used'),
      effect: (s) => {
        s.flags['ch2_hall_rp_used'] = true;
        const byOrigin: Partial<Record<PowerOriginId, string>> = {
          earth:
            '"Concrete doesn’t shear like that from age," you tell her quietly. "The bedrock didn’t move. Somebody took the weight off one beam and dared the rest of the floor to hold." Halloway’s pen stops moving long enough to meet your eyes.',
          fire:
            '"Fresh cutting oil and hot steel on seven," you say over the cup. "They weren’t patching a joint. They were slicing through a load girder before nine in the morning." Halloway gives a grim, slow nod.',
          inventor:
            '"Clean saw kerf on a transfer girder," you say flatly. "Nobody cuts that without a signed sheet saying the temporary shoring can carry eight." Halloway taps her notebook. "Exactly what I wanted to hear."',
          mental:
            '"The crew on seven weren’t panicking like people caught in a fluke," you murmur. "They already knew which piece of paper killed them." Halloway’s jaw tightens.',
        };
        s.narrativeFeed.push(
          byOrigin[s.powerOrigin!] ??
            'Halloway listens without interrupting, her eyes moving back to the sheared gray hill of Calloway Building. "Good," she says quietly. "Because the city’s already trying to call this weather."',
        );
      },
      nextSceneId: 'ch2_cordon_halloway',
    },
    {
      id: 'ch2_hall_rp_voice',
      label: (s) => {
        const { primaryStyle } = getPersonalityVoiceProfile(s.personality);
        if (primaryStyle === 'aggressive') {
          return '"Nineteen years on the job, Detective—then stop sipping bad coffee at the tape and subpoena whoever signed off on level seven before LDI shreds it."';
        }
        if (primaryStyle === 'calculating') {
          return '"Watch who UHA just sent to level nine, Detective. If Major Crimes wants the paper trail, you’ve got about six hours before Chicago classifies the site."';
        }
        if (primaryStyle === 'idealist') {
          return '"Those guys on seven were just doing a Monday shift, Detective. Don’t let the permit board bury their names."';
        }
        return 'Take a slow sip of the terrible coffee and keep your expression closed: "You already know the building didn’t jump by itself, Detective. The question is who lets you prove it."';
      },
      hint: (s) => {
        const { archetypeTitle } = getPersonalityVoiceProfile(s.personality);
        return { kind: 'personality', label: `${archetypeTitle} · Roleplay` };
      },
      visible: (s) => !boolFlag(s, 'ch2_hall_rp_used'),
      effect: (s) => {
        s.flags['ch2_hall_rp_used'] = true;
        const { primaryStyle } = getPersonalityVoiceProfile(s.personality);
        if (primaryStyle === 'aggressive') {
          s.narrativeFeed.push(
            'Halloway’s eyes flash—more tired than angry. "Subpoenas take a judge, and half the judges in Fairfield golf with Calloway’s board. Give me facts I can pin to a wall."',
          );
        } else if (primaryStyle === 'calculating') {
          s.narrativeFeed.push(
            'Halloway glances briefly toward the gray Alliance van, her expression hardening. "Noticed that too. Which is why I’m asking you now instead of at Precinct 4."',
          );
        } else if (primaryStyle === 'idealist') {
          s.narrativeFeed.push(
            'Something softens at the corners of Halloway’s eyes for half a second. "I don’t bury names," she says quietly. "Not while I’ve got a desk."',
          );
        } else {
          s.narrativeFeed.push(
            'Halloway huffs a dry breath over her paper cup. "Fair question. Let’s see how much room they leave me."',
          );
        }
      },
      nextSceneId: 'ch2_cordon_halloway',
    },
  ];
}

export function buildCordonLdiRoleplayChoices(): ChoiceOption[] {
  return [
    {
      id: 'ch2_ldi_rp_profile',
      label: (s) => {
        const eth = formatEthnicity(s.civilian.ethnicity, s.civilian.ethnicityCustom);
        const mark = s.civilian.appearance.distinguishingMark;
        if (mark && mark !== 'None') {
          return `Let Pierce look squarely at your dust-caked ${s.civilian.appearance.everydayClothes.toLowerCase()} and ${mark.toLowerCase()} across his spotless folding table: "Funny how clean your suit stayed, Harlan."`;
        }
        if (eth !== 'Unspecified') {
          return `Look around the spotless hotel lobby banners—and the dust still caked into your sleeves—before asking quietly: "Does 'LDI's priority is its people' include the Yardline crew on seven, or just the people who sign?"`;
        }
        return 'Look down at the dust gray on your cuffs beside Pierce’s spotless sleeve: "Funny how fast the banners got here before the ambulances even cleared Lakeview."';
      },
      hint: { kind: 'background', label: 'Civilian Presence · Roleplay' },
      visible: (s) => !boolFlag(s, 'ch2_ldi_rp_used'),
      effect: (s) => {
        s.flags['ch2_ldi_rp_used'] = true;
        s.narrativeFeed.push(
          'Pierce’s warm smile never flickers, though his hand settles half an inch closer to the stack of unsigned sheets. "Every contractor family is in our thoughts," he says smoothly. "Right now, let’s make sure our own staff aren’t exposed to unnecessary liability."',
        );
      },
      nextSceneId: 'ch2_cordon_ldi',
    },
    {
      id: 'ch2_ldi_rp_voice',
      label: (s) => {
        const { primaryStyle } = getPersonalityVoiceProfile(s.personality);
        if (primaryStyle === 'aggressive') {
          return 'Tap the letterhead hard enough to rattle the coffee urn: "Freezing payroll two hours after a collapse to coerce a sign-off isn’t a formality, Harlan. It’s a shakedown."';
        }
        if (primaryStyle === 'calculating') {
          return '"Interesting phrasing in sentence two," you note coolly. "Indemnifies LDI’s officers while tying payroll release to an attestation signed under shock. Legal drafted this before nine-thirty, didn’t they?"';
        }
        if (primaryStyle === 'idealist') {
          return '"People are still pulling drywall out of their hair across the street, Harlan. Put the waivers away until we know who made it out."';
        }
        return 'Hold Pierce’s gaze in flat silence for three full seconds without touching the pen—making him fill the quiet himself.';
      },
      hint: (s) => {
        const { archetypeTitle } = getPersonalityVoiceProfile(s.personality);
        return { kind: 'personality', label: `${archetypeTitle} · Roleplay` };
      },
      visible: (s) => !boolFlag(s, 'ch2_ldi_rp_used'),
      effect: (s) => {
        s.flags['ch2_ldi_rp_used'] = true;
        const { primaryStyle } = getPersonalityVoiceProfile(s.personality);
        if (primaryStyle === 'aggressive') {
          s.narrativeFeed.push(
            'Two junior analysts behind you freeze mid-signature. Pierce’s voice drops half a register into boardroom velvet. "Everyone here is shaken. Take a breath before you say something you don’t mean."',
          );
        } else if (primaryStyle === 'calculating') {
          s.narrativeFeed.push(
            'For one crisp second, Pierce’s eyes measure you like a real risk instead of a line item. "Standard crisis template," he replies without blinking. "Nothing more."',
          );
        } else if (primaryStyle === 'idealist') {
          s.narrativeFeed.push(
            'Across the lobby, Penrose’s fingers tighten around her untouched cup. Pierce inclines his head sympathetically. "I hear you. Truly. That’s why we want payroll unfrozen as quickly as possible."',
          );
        } else {
          s.narrativeFeed.push(
            'Pierce clears his throat once and straightens the pen beside the sheet. "Take all the time you need," he says softly—meaning five minutes.',
          );
        }
      },
      nextSceneId: 'ch2_cordon_ldi',
    },
  ];
}
