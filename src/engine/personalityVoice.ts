import type { GameState, Personality } from '../types/gameState';
import type { ChoiceOption } from '../types/scene';

export type PersonalityVoiceStyle =
  | 'aggressive'
  | 'calculating'
  | 'idealist'
  | 'guarded'
  | 'charismatic'
  | 'balanced';

export type PersonalityApproachId =
  | 'intimidation'
  | 'manipulation'
  | 'persuasion'
  | 'deflection';

export interface ActivePersonalityApproach {
  id: PersonalityApproachId;
  label: string;
  triggerLabel: string;
}

export interface PersonalityVoiceProfile {
  primaryStyle: PersonalityVoiceStyle;
  archetypeTitle: string;
  voiceDescription: string;
  activeApproaches: ActivePersonalityApproach[];
  canIntimidate: boolean;
  canManipulate: boolean;
  canPersuade: boolean;
  canDeflect: boolean;
}

export function getPersonalityVoiceProfile(personality: Personality): PersonalityVoiceProfile {
  const openness = personality.openness ?? 50;
  const { arrogant, aggressive, charismatic, kind, cautious, moralAxis } = personality;

  const canIntimidate = aggressive >= 56 || kind <= 44;
  const canManipulate =
    cautious >= 56 || moralAxis <= 42 || (moralAxis <= 46 && charismatic >= 54);
  const canPersuade = moralAxis >= 56 || (kind >= 56 && openness >= 50);
  const canDeflect = openness <= 44;

  const activeApproaches: ActivePersonalityApproach[] = [];
  if (canIntimidate) {
    activeApproaches.push({
      id: 'intimidation',
      label: 'Intimidation',
      triggerLabel: aggressive >= 56 ? 'Aggressive' : 'Harsh',
    });
  }
  if (canManipulate) {
    activeApproaches.push({
      id: 'manipulation',
      label: 'Negotiation & Leverage',
      triggerLabel: cautious >= 56 ? 'Calculating' : 'Pragmatic',
    });
  }
  if (canPersuade) {
    activeApproaches.push({
      id: 'persuasion',
      label: 'Empathetic Persuasion',
      triggerLabel: moralAxis >= 56 ? 'Idealist' : 'Kind & Open',
    });
  }
  if (canDeflect) {
    activeApproaches.push({
      id: 'deflection',
      label: 'Guarded Deflection',
      triggerLabel: 'Guarded',
    });
  }

  // Determine strongest deviation from neutral (50) for primary speech style
  const candidates: Array<{ style: PersonalityVoiceStyle; score: number }> = [
    { style: 'aggressive', score: Math.max(aggressive - 50, 50 - kind) },
    { style: 'calculating', score: Math.max(cautious - 50, 50 - moralAxis) },
    { style: 'idealist', score: Math.max(moralAxis - 50, kind - 50) },
    { style: 'guarded', score: 50 - openness },
    { style: 'charismatic', score: Math.max(charismatic - 50, arrogant - 50) },
  ];
  candidates.sort((a, b) => b.score - a.score);
  const primaryStyle: PersonalityVoiceStyle =
    candidates[0].score >= 6 ? candidates[0].style : 'balanced';

  const stancePrefix =
    openness <= 44 ? 'Guarded' : openness >= 56 ? 'Open' : aggressive >= 56 ? 'Fierce' : 'Measured';
  const coreNoun =
    moralAxis >= 56
      ? 'Idealist'
      : moralAxis <= 44
        ? 'Pragmatist'
        : cautious >= 56
          ? 'Strategist'
          : charismatic >= 56
            ? 'Diplomat'
            : aggressive >= 56
              ? 'Enforcer'
              : 'Realist';

  const archetypeTitle = `${stancePrefix} ${coreNoun}`;

  const voiceDescriptions: Record<PersonalityVoiceStyle, string> = {
    aggressive:
      'Blunt, sharp-edged, and confrontational—you cut straight through small talk and make people feel the weight of your temper.',
    calculating:
      'Cool, analytical, and transactional—you weigh leverage before you speak and rarely give away an inch for free.',
    idealist:
      'Earnest, principled, and human-first—you speak directly to people’s conscience even when Fairfield tries to grind it down.',
    guarded:
      'Tight-lipped, watchful, and hard to read—you answer questions with silence or counter-questions, keeping your real hand hidden.',
    charismatic:
      'Quick-witted, self-assured, and disarming—you control a room’s temperature before anyone notices you took the lead.',
    balanced:
      'Grounded, adaptable, and unhurried—you shift smoothly between candor, caution, and edge depending on who is across from you.',
  };

  return {
    primaryStyle,
    archetypeTitle,
    voiceDescription: voiceDescriptions[primaryStyle],
    activeApproaches,
    canIntimidate,
    canManipulate,
    canPersuade,
    canDeflect,
  };
}

// ── AUTOMATIC NARRATIVE VOICE HELPERS ────────────────────────────────────────

export function getCommuteVoiceLine(state: GameState): string {
  const { primaryStyle } = getPersonalityVoiceProfile(state.personality);
  switch (primaryStyle) {
    case 'aggressive':
      return 'You keep your jaw tight and your voice flat—tired of downtown slogans and even more tired of strangers assuming you’ll nod along.';
    case 'calculating':
      return 'You catch yourself measuring the exits, the camera angle above the train door, and exactly how much resentment is simmering in a single crowded car.';
    case 'idealist':
      return 'Even exhausted, you find yourself hoping the kid wearing the UHA flag cape never learns how fast Fairfield breaks people’s illusions.';
    case 'guarded':
      return 'You keep your expression deliberately unreadable, giving the man beside you nothing personal to latch onto.';
    case 'charismatic':
      return 'You read the whole car’s mood in two seconds flat, letting an easy, practiced cadence carry the moment without showing your own fatigue.';
    default:
      return 'You let the rumble of the rails carry the silence, keeping your own thoughts steady as Meridian’s glass rises ahead.';
  }
}

export function getFireEscapeVoiceLine(state: GameState): string {
  const { primaryStyle } = getPersonalityVoiceProfile(state.personality);
  switch (primaryStyle) {
    case 'aggressive':
      return '"Done waiting for somebody else to blink," you mutter into the cold air, your fists clenched hard enough to whiten your knuckles.';
    case 'calculating':
      return 'You trace the grid of Meridian’s skyline like a chessboard—counting leverage, blind spots, and what a single hidden variable is actually worth.';
    case 'idealist':
      return '"If nobody downtown is looking out for Hollis Street," you say softly to the empty night, "maybe that’s why this landed here."';
    case 'guarded':
      return 'You don’t say a word aloud—even alone on the fire escape, some habits are too deep to break. Nobody gets to know what you’re carrying until you choose.';
    case 'charismatic':
      return 'A slow, crooked breath escapes you as the fireworks echo across the water—"Alright, Fairfield. Let’s see what happens when I stop standing in the back row."';
    default:
      return 'You breathe in the cold lake air slowly, weighing the stone’s silence against every bill and promise still waiting downstairs.';
  }
}

export function getCodaVoiceLine(state: GameState): string {
  const { primaryStyle } = getPersonalityVoiceProfile(state.personality);
  switch (primaryStyle) {
    case 'aggressive':
      return '"Not tonight," you growl under your breath, already lunging forward before the first brick even hits the snow.';
    case 'calculating':
      return 'Your mind snaps cold and clear—three load-bearing bays, one fire escape, sixty seconds before the roof shears—and your feet are already moving.';
    case 'idealist':
      return '"Hold on—I’m coming!" escapes your lips automatically as you sprint straight toward the groaning doorway.';
    case 'guarded':
      return 'No shout, no hesitation—you pull your collar up, lock your jaw, and move into the dust before anyone on Hollis Street sees your face.';
    case 'charismatic':
      return '"Seriously? Couldn’t wait till morning?" you mutter darkly, breaking into a dead sprint toward the buckling front steps.';
    default:
      return 'Your pulse steadies instead of spiking—three months of secret nights suddenly narrowing to a single instant on Hollis Street.';
  }
}

export function getCh1StartVoiceLine(state: GameState): string {
  const { primaryStyle } = getPersonalityVoiceProfile(state.personality);
  switch (primaryStyle) {
    case 'aggressive':
      return 'You roll your shoulders once—"If the Ironjacks want a loud night in East Rail, they’re about to get one."';
    case 'calculating':
      return 'You check the clock, the transit timetable, and the precinct shift-change window—if you move clean, Sledge won’t even realize the board shifted until it’s over.';
    case 'idealist':
      return 'You glance once more at the quiet street outside—"Nobody on this block should have to pay gangsters just to unlock their own front door."';
    case 'guarded':
      return 'You check the hallway twice before stepping out, leaving no note, no trail, and no loose words behind.';
    case 'charismatic':
      return 'You catch your reflection in the darkened window with a dry half-smile—"Time to introduce East Rail to new management."';
    default:
      return 'You steady your breathing, lock the deadbolt behind you, and step out into the lakefront rain.';
  }
}

export function getBodegaVoiceLine(state: GameState): string {
  const { primaryStyle } = getPersonalityVoiceProfile(state.personality);
  switch (primaryStyle) {
    case 'aggressive':
      return '"Drop the iron and step away from the old man," you snap, your voice cutting harder than the alley rain. "Before I break both of you on these crates."';
    case 'calculating':
      return '"Two collectors, one witness doorway, and a kid shaking too hard to aim straight," you say evenly, measuring the angles. "Bad math, Frankie. Walk away while you still can."';
    case 'idealist':
      return '"Leave Mr. Alvarez alone," you call out clearly, stepping squarely between the grocer and the tire iron. "And Toby—put the gun down. You don’t have to ruin your life tonight."';
    case 'guarded':
      return 'You step silently into the alley glare and say just two flat words—"Let him go." Nothing wasted, nothing given away.';
    case 'charismatic':
      return '"Late hour for grocery shopping, boys," you drawl smoothly from the alley mouth, drawing every eye away from Mr. Alvarez in half a second. "How about you drop the hardware and talk to me instead?"';
    default:
      return '"Back off Mr. Alvarez," you say steadily, planting your boots in the wet lane. "Tonight’s collection is over."';
  }
}

export function getSledgeVoiceLine(state: GameState): string {
  const { primaryStyle } = getPersonalityVoiceProfile(state.personality);
  switch (primaryStyle) {
    case 'aggressive':
      return '"Save the speech, Kovac," you spit back, stepping straight into his reach. "Come try breaking my ribs yourself."';
    case 'calculating':
      return '"You set the duffel down before talking," you observe coolly. "Means you’re already calculating whether fighting me is worth losing your exit."';
    case 'idealist':
      return '"This block isn’t yours, Sledge," you answer firmly, standing your ground in the downpour. "You’ve bled these shopkeepers dry long enough."';
    case 'guarded':
      return 'You don’t take his bait—just meet his glare in cold, unblinking silence until Sledge’s jaw tightens in irritation.';
    case 'charismatic':
      return '"Relax, big guy—all that growling in the rain is going to ruin your voice," you reply with an easy smirk. "You sure you want to bleed for a duffel of dirty cash?"';
    default:
      return '"I’m not walking off this block, Sledge," you tell him evenly. "Your move."';
  }
}

export function getAftermathVoiceLine(state: GameState): string {
  const { primaryStyle } = getPersonalityVoiceProfile(state.personality);
  switch (primaryStyle) {
    case 'aggressive':
      return 'You square your shoulders against her flashlight beam, voice rough—"You’re looking at an extortion crew that won’t be bothering East Rail tomorrow, Detective. You’re welcome."';
    case 'calculating':
      return 'You keep your hands visible and your tone clipped—"Assess the scene before reaching for your belt, Detective. One grocer intact, one Ironjacks collection broken, zero civilians hurt."';
    case 'idealist':
      return '"Mr. Alvarez is shaken up, not bleeding," you tell her earnestly, gesturing toward the doorway. "Check on him first—we can argue about jurisdiction second."';
    case 'guarded':
      return 'You angle half a step out of the direct beam, giving her a quiet, unreadable look—"Looks like the Ironjacks lost their haul, Detective. That’s all there is to see."';
    case 'charismatic':
      return '"Evening, Detective," you say with calm, dry composure despite the rain. "Saved your precinct some paperwork tonight—though I’m guessing you’re still going to lecture me."';
    default:
      return '"The Ironjacks tried shaking down Mr. Alvarez," you reply steadily over the rain. "I stopped them."';
  }
}

export function getContactVoiceNote(
  state: GameState,
  contact: 'halloway' | 'sal' | 'uha',
): string {
  const { primaryStyle, archetypeTitle } = getPersonalityVoiceProfile(state.personality);

  if (contact === 'halloway') {
    if (primaryStyle === 'guarded') {
      return `Halloway watches your tight-lipped posture with a wry sigh. "Like pulling teeth getting a straight sentence out of you—very ${archetypeTitle.toLowerCase()}. Still, at least you don’t run your mouth to reporters."`;
    }
    if (primaryStyle === 'aggressive') {
      return 'Halloway eyes the clipped, confrontational edge in your voice. "You talk like somebody itching for the next fight—just point that temper at the crews earning it, not my beat cops."';
    }
    if (primaryStyle === 'calculating') {
      return 'Halloway studies the way you weigh every word before answering. "You think like a strategist, not a street brawler. Makes you useful—and makes me keep one eye open."';
    }
    if (primaryStyle === 'idealist') {
      return 'Some of the precinct cynicism eases out of Halloway’s shoulders as she hears the earnest conviction in your voice. "Rare to meet anyone in Fairfield who still talks like people matter."';
    }
    if (primaryStyle === 'charismatic') {
      return 'Halloway lets out a short, reluctant laugh at your easy delivery. "Smooth talk works on Meridian reporters—don’t expect it to work on Major Crimes."';
    }
    return 'Halloway reads your steady, grounded tone with a quiet nod—neither posturing nor hiding.';
  }

  if (contact === 'sal') {
    if (primaryStyle === 'calculating') {
      return 'Sal grins with genuine respect as he hears the cool, transactional precision in your voice. "Now that’s a voice built for South Docks—you count the angles before you touch the glass."';
    }
    if (primaryStyle === 'aggressive') {
      return 'Sal raises an eyebrow at your blunt, predatory tone. "All teeth tonight, huh? Good for shaking down rivals—just remember diplomacy pays better than hospital bills."';
    }
    if (primaryStyle === 'idealist') {
      return 'Sal chuckles dryly at the earnest streak in your speech. "Still talking like Fairfield’s got a soul, kid? Careful—principles get expensive down by the piers."';
    }
    if (primaryStyle === 'guarded') {
      return 'Sal tilts his head, unable to read past your cool, closed-off cadence. "Close to the vest. I respect a player who never shows their cards at the table."';
    }
    if (primaryStyle === 'charismatic') {
      return 'Sal taps his glass appreciatively at your smooth banter. "You’ve got charm—half the brokers on the lakefront would pay good money to talk a room down the way you do."';
    }
    return 'Sal leans back, gauging your measured tone across the vinyl booth.';
  }

  // uha (Agent Evelyn Park)
  if (primaryStyle === 'guarded') {
    return 'Agent Park notes your clipped, guarded answers with a faint knowing smile. "You treat every sentence like classified intel. Given Fairfield’s history, I can hardly blame you."';
  }
  if (primaryStyle === 'calculating') {
    return 'Agent Park’s eyes sharpen as she follows your crisp, analytical phrasing. "You think in systems and leverage—Chicago’s strategists would either recruit you or lose sleep over you."';
  }
  if (primaryStyle === 'idealist') {
    return 'Agent Park listens quietly to the conviction in your voice, her clinical reserve softening a fraction. "Hold onto that clarity. Most people in this line of work trade it away by year two."';
  }
  if (primaryStyle === 'aggressive') {
    return 'Agent Park holds your sharp, combative gaze without blinking. "You carry a lot of heat in how you speak. Channel it carefully—Fairfield doesn’t need another escalation."';
  }
  if (primaryStyle === 'charismatic') {
    return 'Agent Park watches your effortless composure with cool appreciation. "Natural presence. If you ever stepped in front of Meridian cameras, you’d own the news cycle in an hour."';
  }
  return 'Agent Park listens to your calm, even delivery with quiet professional respect.';
}

export function getEndSummaryVoiceLine(state: GameState): string {
  const profile = getPersonalityVoiceProfile(state.personality);
  const approachesText =
    profile.activeApproaches.length > 0
      ? ` Active conversation edges: ${profile.activeApproaches.map((a) => a.label).join(', ')}.`
      : '';
  return `Temperament & Voice: ${profile.archetypeTitle} — ${profile.voiceDescription}${approachesText}`;
}

// ── PERSONALITY-UNLOCKED PROBLEM-SOLVING / DIALOGUE APPROACHES ───────────────
// Strictly pure roleplay (zero stat, money, relationship, or alignment drift).

export function buildBodegaPersonalityChoices(): ChoiceOption[] {
  return [
    {
      id: 'bodega_voice_intimidate',
      label:
        'Step straight into Frankie’s personal space with cold, predatory menace: "Swing that tire iron and I’ll feed it to you before Toby even pulls the hammer back."',
      hint: { kind: 'personality', label: 'Aggressive / Harsh · Intimidation · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canIntimidate &&
        !s.flags['ch1_bodega_personality_beat'],
      effect: (s) => {
        s.flags['ch1_bodega_personality_beat'] = true;
        s.narrativeFeed.push(
          'Your sheer edge freezes the whole alley. Toby’s barrel dips two inches toward the asphalt, and Frankie’s voice cracks half a pitch as he snarls back—"You think you’re the only psycho in East Rail?!"',
        );
      },
      nextSceneId: 'ch1_bodega_dilemma',
    },
    {
      id: 'bodega_voice_manipulate',
      label:
        'Dissect their position out loud with cool precision: "Frankie gets the cash, Toby takes the felony assault charge when sirens hit—funny how Sledge never splits bail money with rookies."',
      hint: { kind: 'personality', label: 'Calculating / Pragmatic · Manipulation · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canManipulate &&
        !s.flags['ch1_bodega_personality_beat'],
      effect: (s) => {
        s.flags['ch1_bodega_personality_beat'] = true;
        s.narrativeFeed.push(
          'Your words drive a clean wedge right between them. Toby glances sharply at Frankie—"Wait, you said Sledge had us covered—" while Frankie curses you for running your mouth.',
        );
      },
      nextSceneId: 'ch1_bodega_dilemma',
    },
    {
      id: 'bodega_voice_persuade',
      label:
        'Look past Frankie straight to Toby with steady empathy: "Your mother needs you beside her bed, Toby—not behind glass at county lockup for forty bucks of Sledge’s blood money."',
      hint: { kind: 'personality', label: 'Idealist / Empathetic · Persuasion · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canPersuade &&
        !s.flags['ch1_bodega_personality_beat'],
      effect: (s) => {
        s.flags['ch1_bodega_personality_beat'] = true;
        s.narrativeFeed.push(
          'Toby’s breath hitches and his finger slides visibly off the trigger guard. Even Mr. Alvarez watches you with quiet, sudden gratitude as Frankie barks at the kid not to listen.',
        );
      },
      nextSceneId: 'ch1_bodega_dilemma',
    },
  ];
}

export function buildSledgePersonalityChoices(): ChoiceOption[] {
  return [
    {
      id: 'sledge_voice_intimidate',
      label:
        'Step forward through the rain with unflinching aggression: "Pick up your bag or leave your teeth in the gutter, Kovac. I’m not asking twice."',
      hint: { kind: 'personality', label: 'Aggressive / Harsh · Intimidation · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canIntimidate &&
        !s.flags['ch1_sledge_personality_beat'],
      effect: (s) => {
        s.flags['ch1_sledge_personality_beat'] = true;
        s.narrativeFeed.push(
          'Sledge’s smirk dies instantly—for half a second, the veteran enforcer looks genuinely unsettled by how eager you are to tear into him.',
        );
      },
      nextSceneId: 'ch1_sledge_standoff',
    },
    {
      id: 'sledge_voice_manipulate',
      label:
        'Lay out the cold math for Sledge: "Two outstanding warrants, a witness bodega, and sirens six blocks out. Win or lose this brawl, you lose the night—talk terms instead."',
      hint: { kind: 'personality', label: 'Calculating / Pragmatic · Negotiation · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canManipulate &&
        !s.flags['ch1_sledge_personality_beat'],
      effect: (s) => {
        s.flags['ch1_sledge_personality_beat'] = true;
        s.narrativeFeed.push(
          'Sledge’s eyes flick involuntarily toward the alley mouth where rain reflects distant blue flashes. "Smart mouth," he grunts, suddenly weighing risk instead of pride.',
        );
      },
      nextSceneId: 'ch1_sledge_standoff',
    },
    {
      id: 'sledge_voice_deflect',
      label:
        'Give Sledge nothing—just an icy, unreadable stare while your stance shifts quietly toward the cash duffel: "You talk a lot for a man standing in the open."',
      hint: { kind: 'personality', label: 'Guarded · Deflection · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canDeflect &&
        !s.flags['ch1_sledge_personality_beat'],
      effect: (s) => {
        s.flags['ch1_sledge_personality_beat'] = true;
        s.narrativeFeed.push(
          'Your refusal to telegraph anger or fear clearly rattles Sledge’s rhythm—he shifts his grip twice, trying and failing to read what you’re about to do next.',
        );
      },
      nextSceneId: 'ch1_sledge_standoff',
    },
  ];
}

export function buildAftermathPersonalityChoices(): ChoiceOption[] {
  return [
    {
      id: 'aftermath_voice_manipulate',
      label:
        'Frame the politics cleanly for Halloway: "File me as a hostile and Major Crimes loses the only person actually pushing Ironjacks off East Rail. Think about what your captain really wants on Monday."',
      hint: { kind: 'personality', label: 'Calculating / Pragmatic · Negotiation · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canManipulate &&
        !s.flags['ch1_aftermath_personality_beat'],
      effect: (s) => {
        s.flags['ch1_aftermath_personality_beat'] = true;
        s.narrativeFeed.push(
          'Halloway’s eyes narrow—annoyed mostly because your read of Precinct 4 politics is dead-on. "Don’t lecture me on my captain’s headaches. Just make your call on the bag."',
        );
      },
      nextSceneId: 'ch1_gray_aftermath',
    },
    {
      id: 'aftermath_voice_persuade',
      label:
        'Speak to Halloway as a fellow Fairfielder: "Six shopkeepers on this block won’t survive another week of Ironjacks shakedowns. We both want the same thing—people waking up safe tomorrow."',
      hint: { kind: 'personality', label: 'Idealist / Empathetic · Persuasion · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canPersuade &&
        !s.flags['ch1_aftermath_personality_beat'],
      effect: (s) => {
        s.flags['ch1_aftermath_personality_beat'] = true;
        s.narrativeFeed.push(
          'Halloway’s grip eases half an inch off her coat. "Wanting people safe is the easy part," she says quietly. "Doing it without burning the law down is where it gets hard."',
        );
      },
      nextSceneId: 'ch1_gray_aftermath',
    },
    {
      id: 'aftermath_voice_deflect',
      label:
        'Keep your voice cool and opaque, giving Halloway zero personal detail: "You see a duffel, a safe shopkeeper, and an empty alley. Write down the facts and skip the interrogation."',
      hint: { kind: 'personality', label: 'Guarded · Deflection · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canDeflect &&
        !s.flags['ch1_aftermath_personality_beat'],
      effect: (s) => {
        s.flags['ch1_aftermath_personality_beat'] = true;
        s.narrativeFeed.push(
          'Halloway studies your unreadable posture with a frustrated exhale. "Closed book, huh? Fine—your next move is going to tell me everything anyway."',
        );
      },
      nextSceneId: 'ch1_gray_aftermath',
    },
    {
      id: 'aftermath_voice_intimidate',
      label:
        'Meet Halloway’s beam without blinking: "Precinct 4 took twenty minutes to answer a gunshot call in East Rail. Don’t point a flashlight in my face and pretend I’m the problem."',
      hint: { kind: 'personality', label: 'Aggressive / Harsh · Confrontation · Roleplay' },
      visible: (s) =>
        getPersonalityVoiceProfile(s.personality).canIntimidate &&
        !s.flags['ch1_aftermath_personality_beat'],
      effect: (s) => {
        s.flags['ch1_aftermath_personality_beat'] = true;
        s.narrativeFeed.push(
          'Halloway’s jaw sets hard, though she lowers the beam out of your eyes by a fraction. "Fair shot on response times. Still doesn’t make you judge and jury."',
        );
      },
      nextSceneId: 'ch1_gray_aftermath',
    },
  ];
}

export function buildHubContactPersonalityChoices(
  contact: 'halloway' | 'sal' | 'uha',
): ChoiceOption[] {
  if (contact === 'halloway') {
    return [
      {
        id: 'halloway_voice_manipulate',
        label:
          '"Let’s keep this practical, Detective—you leak me the Ironjacks freight schedules Precinct 4 can’t legally touch, and your clearance rate magically climbs."',
        hint: { kind: 'personality', label: 'Calculating / Pragmatic · Negotiation · Roleplay' },
        visible: (s) => getPersonalityVoiceProfile(s.personality).canManipulate,
        effect: (s) => {
          s.narrativeFeed.push(
            'Halloway’s lips press into a thin, calculating line before she murmurs, "I never heard that offer—and if a transit schedule happens to fall off my clipboard next week, that’s on the wind."',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'halloway_voice_intimidate',
        label:
          '"Tell your desk sergeants to stay out of my lane in East Rail, Halloway. If a patrol car boxes me in while I’m cleaning up their mess, nobody’s going to like how it ends."',
        hint: { kind: 'personality', label: 'Aggressive / Harsh · Intimidation · Roleplay' },
        visible: (s) => getPersonalityVoiceProfile(s.personality).canIntimidate,
        effect: (s) => {
          s.narrativeFeed.push(
            'Halloway meets your sharp stare without flinching. "Message heard—though threatening Major Crimes is a quick way to lose your only friend inside Precinct 4."',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'halloway_voice_persuade',
        label:
          '"You’re carrying half of East Rail on your back, Detective. Let me help take some of that weight off before Chicago crews swallow the neighborhood."',
        hint: { kind: 'personality', label: 'Idealist / Empathetic · Persuasion · Roleplay' },
        visible: (s) => getPersonalityVoiceProfile(s.personality).canPersuade,
        effect: (s) => {
          s.narrativeFeed.push(
            'For a rare heartbeat, Halloway looks ten years lighter. "Appreciate that more than I’m allowed to put in a report. Watch your back out there."',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'halloway_voice_deflect',
        label:
          '"No speeches, no promises—you tell me where the fire is, and I’ll decide how to put it out."',
        hint: { kind: 'personality', label: 'Guarded · Deflection · Roleplay' },
        visible: (s) => getPersonalityVoiceProfile(s.personality).canDeflect,
        effect: (s) => {
          s.narrativeFeed.push(
            'Halloway gives a crisp, professional nod. "Clean boundaries. Honestly, that might be the safest way for both of us to survive this winter."',
          );
        },
        nextSceneId: 'hub_main',
      },
    ];
  }

  if (contact === 'sal') {
    return [
      {
        id: 'sal_voice_manipulate',
        label:
          '"You’re paying me $300 for intel that’s about to save your dock brokers ten grand in Chicago tariffs, Sal. Next time, bring better leads—and a fairer cut."',
        hint: { kind: 'personality', label: 'Calculating / Pragmatic · Leverage · Roleplay' },
        visible: (s) => getPersonalityVoiceProfile(s.personality).canManipulate,
        effect: (s) => {
          s.narrativeFeed.push(
            'Sal freezes mid-sip, then breaks into a slow, wolfish grin. "Sharp eyes on the margins. Alright—next run, we talk real numbers."',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'sal_voice_intimidate',
        label:
          'Lean across the booth until the glass stops clinking: "One bad tip, Sal—just one setup—and the Half-Anchor becomes my next stop."',
        hint: { kind: 'personality', label: 'Aggressive / Harsh · Intimidation · Roleplay' },
        visible: (s) => getPersonalityVoiceProfile(s.personality).canIntimidate,
        effect: (s) => {
          s.narrativeFeed.push(
            'Sal sets his tumbler down carefully, keeping both hands visible on the table. "Relax—I like my lounge intact. Straight intel, straight business."',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'sal_voice_deflect',
        label:
          '"Don’t ask what I’m planning with the intel, Sal—just make sure your sources don’t talk."',
        hint: { kind: 'personality', label: 'Guarded · Deflection · Roleplay' },
        visible: (s) => getPersonalityVoiceProfile(s.personality).canDeflect,
        effect: (s) => {
          s.narrativeFeed.push(
            'Sal raises two fingers in a quiet salute. "No questions asked is how I’ve stayed in business twenty years."',
          );
        },
        nextSceneId: 'hub_main',
      },
    ];
  }

  // uha (Agent Evelyn Park)
  return [
    {
      id: 'uha_voice_manipulate',
      label:
        '"Let’s skip the polite briefing, Agent Park—Chicago wants eyes in Fairfield without committing a full UHA team. You get local intel; I keep complete autonomy."',
      hint: { kind: 'personality', label: 'Calculating / Pragmatic · Negotiation · Roleplay' },
      visible: (s) => getPersonalityVoiceProfile(s.personality).canManipulate,
      effect: (s) => {
        s.narrativeFeed.push(
          'Agent Park’s mouth curves in an appreciative, razor-thin smile. "You read organizational politics faster than most of my regional directors. Deal."',
        );
      },
      nextSceneId: 'hub_main',
    },
    {
      id: 'uha_voice_persuade',
      label:
        '"Old Ward and East Rail aren’t statistics on a Chicago map, Agent Park. If UHA truly exists to protect people, start showing up before towers fall."',
      hint: { kind: 'personality', label: 'Idealist / Empathetic · Persuasion · Roleplay' },
      visible: (s) => getPersonalityVoiceProfile(s.personality).canPersuade,
      effect: (s) => {
        s.narrativeFeed.push(
          'Park’s clinical composure cracks just enough to show genuine weariness. "You’re right—and I’m fighting that exact budget battle in Chicago every month. Keep holding the line here."',
        );
      },
      nextSceneId: 'hub_main',
    },
    {
      id: 'uha_voice_deflect',
      label:
        '"I’ll take the frequency, Agent Park—just don’t mistake taking a radio for signing onto UHA’s payroll."',
      hint: { kind: 'personality', label: 'Guarded · Deflection · Roleplay' },
      visible: (s) => getPersonalityVoiceProfile(s.personality).canDeflect,
      effect: (s) => {
        s.narrativeFeed.push(
          'Park inclines her head coolly. "No leash, no assumptions. Use the beacon only when Fairfield truly needs backup."',
        );
      },
      nextSceneId: 'hub_main',
    },
    {
      id: 'uha_voice_intimidate',
      label:
        '"Tell Chicago to keep their star capes off East Rail unless they plan on cleaning up their own collateral damage. I don’t answer to UHA."',
      hint: { kind: 'personality', label: 'Aggressive / Harsh · Confrontation · Roleplay' },
      visible: (s) => getPersonalityVoiceProfile(s.personality).canIntimidate,
      effect: (s) => {
        s.narrativeFeed.push(
          'Park doesn’t flinch at the sharp edge in your voice. "Point made—loud and clear. Just don’t turn yourself into the crisis Chicago has to respond to."',
        );
      },
      nextSceneId: 'hub_main',
    },
  ];
}
