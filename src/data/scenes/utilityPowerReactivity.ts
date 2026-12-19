import type { GameState } from '../../types/gameState';

export type UtilitySceneContext =
  | 'prologue_first_night'
  | 'prologue_night_test'
  | 'ch1_bodega'
  | 'ch1_sledge'
  | 'ch1_aftermath'
  | 'ch2_groan'
  | 'ch2_rescue_read'
  | 'ch2_cordon_halloway'
  | 'ch2_cordon_ldi'
  | 'ch3_third_street'
  | 'ch3_masks_on'
  | 'ch3_annex'
  | 'ch3_fight'
  | 'ch3_alley'
  | 'ch3_halloway';

export function hasSuperEyesight(state: GameState): boolean {
  return state.powers.purchasedIds.includes('super_eyesight');
}

export function hasAnyCognitiveSensoryPower(state: GameState): boolean {
  const p = state.powers;
  return Boolean(
    p.hasPhotoMemory ||
      p.hasPrecognition ||
      p.sixthSenseName ||
      p.hasNightVision ||
      p.hasMaterialsMastery ||
      p.hasInnateBiology ||
      p.hasInnateEngineering ||
      hasSuperEyesight(state),
  );
}

/**
 * Returns one concise, scene-tailored automatic reactive prose beat for cognitive & sensory utility powers.
 * Strictly obeys Chapter 3 Appendix E (no forbidden franchise names in ch3_* contexts).
 */
export function getUtilityPowerBeat(
  state: GameState,
  context: UtilitySceneContext,
): string | null {
  const p = state.powers;
  const eyesight = hasSuperEyesight(state);

  switch (context) {
    case 'prologue_first_night': {
      if (p.hasPhotoMemory) {
        return 'At the exact same instant, your mind clicks into razor-sharp focus—suddenly every license plate you passed on Hollis Street, every hairline crack in the hallway plaster, and the full six-digit serial stamped on your radiator sit behind your eyes like high-resolution stills you can zoom into at will.';
      }
      if (p.hasPrecognition) {
        return 'Two full seconds before the floorboards even creak in the hall, a phantom flash of the doorway swinging open plays behind your eyelids—your mind is already reading half a heartbeat ahead of time.';
      }
      if (p.hasNightVision) {
        return 'When the kitchen bulb flickers out, the dark doesn’t swallow the room—every grain in the linoleum and dust mote in the corner resolves cleanly, crisp as overcast noon.';
      }
      if (p.hasMaterialsMastery) {
        return 'Even through your shoes, you can suddenly feel the grain of the apartment’s cast-iron pipes, the exact fatigue stress in the rusted window latch, and the weak mortar line beneath the sink.';
      }
      if (p.hasInnateEngineering) {
        return 'Looking at the humming refrigerator and wall outlet, invisible schematics snap into place across your mind—you can hear the loose capacitor whine and know exactly how to rewire half the block from scratch.';
      }
      if (p.hasInnateBiology) {
        return 'You catch the exact tempo of your own pulse—and the fainter, steady heartbeat of a neighbor through the drywall—with an uncanny, surgical clarity for every muscle fiber and nerve bundle.';
      }
      if (p.sixthSenseName) {
        return `Beneath the rush of power sits a quiet second alarm—${p.sixthSenseName}—a cool prickle at the base of your neck warning you the instant someone shifts weight down the hall.`;
      }
      if (eyesight) {
        return 'Through the rain-streaked kitchen window, you can read the fine print on a faded bus schedule posted two full blocks down Hollis Street without even squinting.';
      }
      return null;
    }

    case 'prologue_night_test': {
      if (p.hasNightVision) {
        return 'To ordinary eyes, Track 6 is pitch black outside the dying sodium lamp—to your night vision, every rail tie, loose gravel patch, and Vince’s clumsy footwork read as clearly as midday.';
      }
      if (p.hasPhotoMemory) {
        return 'In a single glance, your photographic recall freezes Vince’s face, the Ironjacks stencil on his cuff, the copper spool gauge inside the satchel, and the three unblocked exit lines off Track 6.';
      }
      if (p.hasPrecognition || p.sixthSenseName) {
        return 'Before Vince even shifts his boots, your heightened danger sense flags the exact arc of his heavy wrench and the loose tie behind his left heel.';
      }
      if (p.hasMaterialsMastery || p.hasInnateEngineering) {
        return 'One glance tells you Vince’s wrench has a hairline fatigue crack near the jaw and the boxcar brake wheel beside him is rusted through at the pin—one sharp strike would snap either clean.';
      }
      if (p.hasInnateBiology) {
        return 'You read Vince’s shallow adrenaline breathing and favored right shoulder immediately—he’s telegraphing every wide swing from the hip while the apprentice is one panic spike from freezing solid.';
      }
      if (eyesight) {
        return 'Even through blowing snow dust, your superhuman eyesight picks out the rusted safety latch on the boxcar door and the exact weight balance of Vince’s grip from forty yards away.';
      }
      return null;
    }

    case 'ch1_bodega': {
      if (p.hasPhotoMemory) {
        return 'Your photographic recall locks onto every detail in a split second: Frankie’s scarred brow from a Precinct 4 bulletin you passed on 9th, the unloaded-looking rust on Toby’s cylinder, and the white St. Jude Dialysis Clinic slip sticking halfway out of the kid’s jacket pocket.';
      }
      if (p.hasInnateBiology) {
        return 'Your innate grasp of human physiology reads the whole alley in one breath—Mr. Alvarez has bruised ribs but no internal bleed, Toby’s pulse is hammering past 140 in pure panic, and Frankie’s bad left knee shifts weight every time he raises the tire iron.';
      }
      if (p.hasPrecognition || p.sixthSenseName) {
        return 'A sharp split-second warning flashes behind your eyes: Frankie means to swing low toward the crates first, while Toby’s trembling finger isn’t even settled on the trigger yet.';
      }
      if (p.hasNightVision || eyesight) {
        return 'Cutting cleanly through the rain and alley glare, your eyes spot the exact notch of Toby’s uncocked hammer and the slick oil sheen right beneath Frankie’s left boot.';
      }
      if (p.hasMaterialsMastery || p.hasInnateEngineering) {
        return 'You instantly clock the bent steel seam on Frankie’s tire iron and the cheap corroded firing pin on Toby’s Saturday-night special—neither weapon will survive a clean counter.';
      }
      return null;
    }

    case 'ch1_sledge': {
      if (p.hasPhotoMemory) {
        return 'Your photographic recall matches the faded chalk stenciling on Sledge’s canvas duffel to an East Rail freight locker number you saw three weeks ago—and locks in every scar along his knuckles.';
      }
      if (p.hasMaterialsMastery) {
        return 'The second Sledge’s skin hardens into slate-gray plate, your sense for structural stress reads the hairline tension seam wrapping around his right wrist and collarbone.';
      }
      if (p.hasInnateBiology) {
        return 'Beneath Sledge’s hardened shell, you can read the slight hitch in his rib expansion—his armor drains oxygen fast when he pushes past a twenty-second sprint.';
      }
      if (p.hasPrecognition || p.sixthSenseName) {
        return 'Your instincts flare cold and crisp: Sledge leads with a heavy right hook to herd opponents toward the brick wall, leaving his left flank wide open for a heartbeat.';
      }
      if (p.hasNightVision || eyesight || p.hasInnateEngineering) {
        return 'Even in the rain-washed gloom under the rail trestle, you clock the exact footing behind the steel drum and the frayed zipper pull on Sledge’s cash duffel.';
      }
      return null;
    }

    case 'ch1_aftermath': {
      if (p.hasPhotoMemory) {
        return 'Without even looking twice, you file away Detective Halloway’s exact Precinct 4 badge number, the faded bank-strap ink inside the open duffel, and the squad car plate sliding into the alley mouth.';
      }
      if (p.hasInnateBiology) {
        return 'You read the heavy, nineteen-year exhaustion beneath Halloway’s steady pulse—she isn’t posturing for a headline; she’s measuring whether you’re another headache or a lifeline.';
      }
      if (p.hasNightVision || eyesight) {
        return 'Through the strobing blue reflections on the wet brick, you catch the quiet glint of a backup patrolman’s hand resting near his holster half a block behind Halloway.';
      }
      return null;
    }

    case 'ch2_groan': {
      if (p.hasMaterialsMastery || p.hasInnateEngineering) {
        return 'Before the coffee cups even ripple, your mind screams the exact failure mechanics: a main seventh-floor transfer girder just sheared off its bearing plate—the east stairwell is going to take the first load transfer in under four seconds.';
      }
      if (p.hasPhotoMemory) {
        return 'Instantly, the entire Calloway Building floorplan from Friday’s binder snaps behind your eyes in crystalline detail—every stair width, Level 6 partition, and the exact redline note scribbled next to Transfer Girder 7-East.';
      }
      if (p.hasPrecognition || p.sixthSenseName) {
        return 'Half a heartbeat before the concrete actually moves, a violent spike of warning slams through your nerves—the floor beneath the east bays is about to drop.';
      }
      if (p.hasNightVision || eyesight) {
        return 'As drywall dust explodes across the concourse, your eyes cut right through the gray haze, tracking where every person in the room is standing while everyone else goes blind.';
      }
      if (p.hasInnateBiology) {
        return 'Above the shriek of twisting rebar, your ears pick out the sharp pitch of panicked breathing and the sudden silence from the lower service stair—telling you immediately where people are still conscious.';
      }
      return null;
    }

    case 'ch2_rescue_read': {
      if (p.hasPhotoMemory) {
        return 'Photographic recall keeps the entire Level 4–7 schematic pinned cleanly in your head—stair doors, vent shafts, and load-bearing columns mapped down to the foot even through choking dust.';
      }
      if (p.hasMaterialsMastery || p.hasInnateEngineering) {
        return 'Every groan of the steel frame reads like a countdown clock in your head—you can tell which concrete slabs are wedged solid and which will pancake the moment someone shifts a beam.';
      }
      if (p.hasInnateBiology) {
        return 'Even through sirens and falling plaster, your biological sense locks onto uneven breathing, shock tremors, and which trapped voices are running out of oxygen fastest.';
      }
      if (p.hasNightVision || eyesight) {
        return 'Smoke and dead emergency lighting can’t blind you—you pick out shifting ceiling hangers, clear floor lanes, and pinned limbs yards before anyone else can see their own boots.';
      }
      if (p.hasPrecognition || p.sixthSenseName) {
        return 'Your split-second danger sense keeps you half a stride ahead of falling ceiling joists and snapping conduit lines.';
      }
      return null;
    }

    case 'ch2_cordon_halloway': {
      if (p.hasPhotoMemory) {
        return 'Every minute of the last two hours still sits in perfect, timestamped clarity behind your eyes—the exact Revision Three date stamp, the girder bay number, and every word spoken on the site radio.';
      }
      if (p.hasMaterialsMastery || p.hasInnateEngineering) {
        return 'You can still picture the clean torch-cut bevel on the seventh-floor flange—nobody who understands steel could ever mistake that shear for natural settling.';
      }
      if (p.hasInnateBiology) {
        return 'You clock the gray ring of zero sleep under Halloway’s eyes and the steady, controlled cadence of her breathing—she already suspects foul play and is waiting to see if you’ll confirm it.';
      }
      if (eyesight) {
        return 'Even from three feet away, your eyes easily read the words "TRANSFER GIRDER / SIGN-OFF?" underlined twice in Halloway’s open notebook.';
      }
      return null;
    }

    case 'ch2_cordon_ldi': {
      if (p.hasPhotoMemory) {
        return 'One casual glance across the folding table is all it takes: your photographic recall captures every word of Pierce’s waiver—plus the upside-down cover memo peeking from his open briefcase, down to the routing date and legal counsel’s initials.';
      }
      if (eyesight) {
        return 'Without leaning forward an inch, your eyes effortlessly read the fine-print footnote at the bottom of Pierce’s own clipboard copy—confirming the payroll freeze has zero legal tie to this waiver.';
      }
      if (p.hasInnateBiology) {
        return 'Despite Pierce’s warm, practiced tone, his carotid pulse skips half a beat the moment his hand slides the paper across—he needs these signatures far more urgently than he’s letting on.';
      }
      return null;
    }

    case 'ch3_third_street': {
      if (p.hasPhotoMemory) {
        return 'Your photographic recall silently archives the entire block in three seconds: the faded fleet decal on the double-parked tan sedan, the guard’s exact rotation cadence by the brass doors, and the irregular blink interval of the side-wall security LED.';
      }
      if (eyesight || p.hasNightVision) {
        return 'From clean across Third Street, your sharpened vision spots the taped-over latch plate on the gray alley door and the faint reflection of a scoped earpiece inside the tan sedan’s windshield.';
      }
      if (p.hasInnateEngineering || p.hasMaterialsMastery) {
        return 'The side alarm box’s amber diode isn’t cycling on a standard bank timer—somebody bridged the relay cleanly with commercial bypass jumpers within the last hour.';
      }
      if (p.hasPrecognition || p.sixthSenseName) {
        return 'A cold, prickling pressure settles between your shoulder blades the moment you look at the bank’s brass doors—something calibrated and violent is scheduled for noon.';
      }
      if (p.hasInnateBiology) {
        return 'Even from the sidewalk, you read the brittle, over-caffeinated tension in the young man lingering near the teller queue—his knuckles are white before a single word has been spoken.';
      }
      return null;
    }

    case 'ch3_masks_on': {
      if (p.hasPhotoMemory) {
        return 'Half a second before the knit masks drop over their faces, your mind snaps crystal-clear stills of all three: the big man’s crooked nose bridge, the woman’s faded caliper tattoo at her left wrist, and the kid’s pale, panicked eyes.';
      }
      if (p.hasPrecognition || p.sixthSenseName) {
        return 'You feel the room shift half a heartbeat before the first shout—your weight is already balanced cleanly before the brass lock clicks home.';
      }
      if (p.hasInnateEngineering || p.hasMaterialsMastery) {
        return 'Even zipped inside the woman’s gray canvas roll, you recognize the dense metallic resonance of interlocking alloy plates and high-draw battery cells—not ordinary contractor tools.';
      }
      if (p.hasInnateBiology) {
        return 'The room’s cortisol spikes all at once, yet the big man’s breathing stays eerily flat at sixty beats a minute while the kid’s pistol hand shakes from pure adrenaline.';
      }
      if (eyesight || p.hasNightVision) {
        return 'You catch the exact safety-notch position on the kid’s pistol and the thin wire disappearing beneath the woman’s collar before anyone else even finishes dropping to the carpet.';
      }
      return null;
    }

    case 'ch3_annex': {
      if (p.hasPhotoMemory) {
        return 'You realize immediately that you don’t need a noisy phone shutter—one slow sweep of your eyes across Row Three locks every shelf code, oilcloth tag, and exposed ledger column permanently into your mind.';
      }
      if (p.hasMaterialsMastery || p.hasInnateEngineering) {
        return 'The second gate isn’t standard bank stock—it’s tool-grade alloy hung on a separate keypad circuit routed straight out to the alley door, completely independent of the teller alarm loop.';
      }
      if (eyesight || p.hasNightVision) {
        return 'Even in the dim windowless aisle, your eyes pick out the tiny stamped custody index along the spine of the folders on Row Three without taking a single step closer.';
      }
      return null;
    }

    case 'ch3_fight': {
      if (p.hasMaterialsMastery || p.hasInnateEngineering) {
        return 'Through the steam venting along the gunmetal suit’s spine, your eyes lock onto the exact overloaded dorsal seam where the lineman’s tape is blistering—one solid hit there will drop its output cold.';
      }
      if (p.hasInnateBiology) {
        return 'One glance at the woman in the gray windbreaker tells you her nose is broken and her left collarbone is close to cracking—while inside the steaming shell, Ines is fighting acute heat-exhaustion hypoxia.';
      }
      if (p.hasPrecognition || p.sixthSenseName) {
        return 'The static whine rises half a second early in your nerves—you already see where the next blue discharge would arc if the suit gets back to its feet.';
      }
      if (p.hasPhotoMemory) {
        return 'Even with the serial plates ground down, your photographic recall catches the faint partial tooling stamp left under the shoulder hinge—and the courier company crest stitched inside the windbreaker’s cuff.';
      }
      if (eyesight || p.hasNightVision) {
        return 'Through swirling folders and white steam, you track every detail clearly: the exact angle of Jory’s dropped pistol on the concrete and the hairline crack spreading across the suit’s helm latch.';
      }
      return null;
    }

    case 'ch3_alley': {
      if (p.hasPhotoMemory || eyesight) {
        return 'Even as the tan sedan accelerates into the glare toward Fourth Street, your gaze locks cleanly onto the rear bumper—every single character of the license plate, the faded fleet frame, and the blue inspection sticker freezing sharp in your mind.';
      }
      if (p.hasNightVision) {
        return 'Cutting cleanly through the alley shadow and exhaust haze, your vision tracks the sedan’s rear bumper and damaged door latch all the way onto Fourth Street.';
      }
      return null;
    }

    case 'ch3_halloway': {
      if (p.hasPhotoMemory) {
        return 'Even without trying, your mind holds the entire Friday morning timeline in flawless sequence—every timestamp, keypad digit, and exact phrase spoken inside the lobby and corridor.';
      }
      if (eyesight) {
        return 'Without shifting your cup, your eyes easily read the tight pencil margin in Halloway’s open notebook: "11:51 BACK ROOM — P1 RESPONSE TOO FAST."';
      }
      if (p.hasInnateBiology) {
        return 'You read the tight restraint in Halloway’s jaw and shoulders—she isn’t fishing for a routine witness signature; she’s building an off-the-books case that could get her suspended.';
      }
      return null;
    }
  }
}
