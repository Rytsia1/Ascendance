import type { GameState, PowerOriginId } from '../../types/gameState';
import { formatEthnicity } from '../characterCustomization';

export interface RoleplayExchange {
  hintLabel: string;
  choiceLabel: string;
  reaction: string;
}

export interface OriginReactivityProfile {
  id: PowerOriginId;
  shortLabel: string;
  fireEscapeAftershock: string;
  timeskipPractice: string;
  costumeNote: string;
  codaCollapseSense: string;
  ch1ReadyTell: string;
  ch1RainTell: string;
  bodegaAuraLine: string;
  bodegaExclusive: RoleplayExchange;
  sledgePrejudice: string;
  sledgeExclusive: RoleplayExchange;
  sledgeAftermathTrace: string;
  hallowayAftermathBias: string;
  hallowayAftermathExclusive: RoleplayExchange;
  radioRumorTag: string;
  familyHomeTell: string;
  joshuaOriginNote: string;
  amandaOriginNote: string;
  brianOriginRumor: string;
  rosemaryOriginSketch: string;
  hubHallowayBias: string;
  hubHallowayExclusive: RoleplayExchange;
  hubSalBias: string;
  hubSalExclusive: RoleplayExchange;
  hubUhaBias: string;
  hubUhaExclusive: RoleplayExchange;
}

export const ORIGIN_REACTIVITY: Record<PowerOriginId, OriginReactivityProfile> = {
  earth: {
    id: 'earth',
    shortLabel: 'Earth Origin',
    fireEscapeAftershock:
      'Under your boots, the rusted fire-escape iron groans softly—not giving way, just answering the strange iron density still humming in your bones.',
    timeskipPractice:
      'Out on the dead rail spurs, you learned how stone and scrap rebar answer a clenched fist, leaving spiderwebbed concrete where nobody walks by daylight.',
    costumeNote:
      'Whatever you wear has to survive scraping brick and buckling asphalt when your weight drops like poured steel.',
    codaCollapseSense:
      'You feel it through the soles of your boots before your ears even catch it—a sick, deep shear ripping straight through the load-bearing brick and bedrock.',
    ch1ReadyTell:
      'As you shift your weight by the door, the floorboards answer with a low, heavy creak; your knuckles carry the dense stillness of quarried stone.',
    ch1RainTell:
      'Rainwater sheets off your shoulders while every steel girder and wet paving stone beneath East Rail vibrates up through your boots like a second pulse.',
    bodegaAuraLine:
      'A hairline crack spiderwebs across the wet concrete beneath your heel as you step forward; Frankie’s eyes drop to the pavement and narrow.',
    bodegaExclusive: {
      hintLabel: 'Earth Origin · Roleplay',
      choiceLabel:
        'Drive your boot heel down until the alley concrete shudders under their shoes: "Drop the iron before I drop the whole lane."',
      reaction:
        'A dull thud rolls through the puddles. Toby stumbles backward off balance, and Frankie mutters, "Great—another concrete-cracking brickhead."',
    },
    sledgePrejudice:
      'Sledge’s gaze drops to the fractured concrete under your boots, and his lip curls. "Mineral-heavy, huh? Same stone trash I drew—except you look like you haven’t even learned how to take a real hit without crying to the city."',
    sledgeExclusive: {
      hintLabel: 'Earth Origin · Roleplay',
      choiceLabel:
        'Crack your knuckles with a sound like grinding slate: "Same mineral, Sledge. Difference is I didn’t sell mine out to shake down grocers."',
      reaction:
        'Sledge’s jaw locks and the pale veins across his forearms flare harder. "Big talk for a rookie standing on my asphalt."',
    },
    sledgeAftermathTrace:
      'Fine stone grit settles in the rainwater around your boots where the alley asphalt buckled under your stance.',
    hallowayAftermathBias:
      'Halloway shines her flashlight over the cracked concrete around your boots. "Seismic types always leave a five-figure city repair bill behind them—and half the time they think being bulletproof puts them above Precinct 4."',
    hallowayAftermathExclusive: {
      hintLabel: 'Earth Origin · Roleplay',
      choiceLabel:
        '"The street was crumbling before I got here, Detective. Worry about the guys swinging rebar at old men, not my footprints."',
      reaction:
        'Halloway exhales through her nose, beam steadying. "Easy to say when you’re not the one explaining structural claims to the alderman."',
    },
    radioRumorTag: 'a street-cracking heavy who shook the paving stones behind Alvarez’s Bodega',
    familyHomeTell:
      'Even indoors, the floorboards creak louder beneath your steps than they did last summer—a quiet weight you keep trying to step lightly around.',
    joshuaOriginNote:
      'Joshua frowns as your mug sets down a fraction too hard on the table, muttering that folks with stone-and-iron strength always think they can carry a collapsing wall alone until it buries them.',
    amandaOriginNote:
      'Amanda brushes faint masonry dust from your sleeve with a worried look, asking softly how you keep coming home covered in mortar grit from a desk job.',
    brianOriginRumor:
      'He adds that the corner grocers swear the pavement itself rattled during the East Rail fight.',
    rosemaryOriginSketch:
      'In the corner of her drawing, jagged lines of fractured concrete ripple outward from the figure’s boots.',
    hubHallowayBias:
      'Halloway eyes the faint scuffs on the alley brick beside you. "City engineers hate Earth-class supers almost as much as insurance adjusters do. One bad brawl and a century-old water main blows under Old Ward."',
    hubHallowayExclusive: {
      hintLabel: 'Earth Origin · Roleplay',
      choiceLabel:
        '"If I’d wanted to flatten a block, Precinct 4 would’ve heard it from downtown. I know how to hold my weight."',
      reaction:
        'Halloway studies you over the rim of her cup. "Good. Keep proving that, because the mayor’s office is already looking for someone to bill."',
    },
    hubSalBias:
      'Sal taps the vinyl table with a gold ring. "Brick-and-iron heavies usually make terrible business partners—too stubborn to bend, too loud for quiet work. Tell me you’ve got more upstairs than Sledge Kovac."',
    hubSalExclusive: {
      hintLabel: 'Earth Origin · Roleplay',
      choiceLabel:
        '"Stone doesn’t break when the pressure rises, Sal. You should know better than to confuse leverage with stupidity."',
      reaction:
        'Sal lets out a low chuckle and leans back. "Fair enough. Just keep the seismic theatrics off my piers."',
    },
    hubUhaBias:
      'Agent Park glances at her tablet before looking back up. "Earth-spectrum awakenings show high collateral-damage rates in dense urban grids. Chicago’s desk flags juggernauts early—not out of malice, out of math."',
    hubUhaExclusive: {
      hintLabel: 'Earth Origin · Roleplay',
      choiceLabel:
        '"Put precision in your math, Agent. Holding a ceiling up takes the same force as bringing one down."',
      reaction:
        'Park’s expression softens by a fraction of a millimeter. "Then let’s hope Fairfield’s ceilings hold when you’re underneath them."',
    },
  },

  fire: {
    id: 'fire',
    shortLabel: 'Fire Origin',
    fireEscapeAftershock:
      'Cold September air hits your forearms and comes away warm, a ghost of furnace heat coiled tight behind your ribs as you watch the fireworks bloom.',
    timeskipPractice:
      'Inside an abandoned grain elevator on the river, you taught the furnace in your chest how to flare hot enough to blister brick—and how to choke it down before smoke drew fire trucks.',
    costumeNote:
      'Cheap synthetic cloth scorches the second your pulse spikes; whatever you wear out there has to endure heat without turning into a beacon.',
    codaCollapseSense:
      'Your skin flushes hot as a ruptured gas line hisses somewhere inside the groaning walls—one stray spark away from turning Hollis Street into an inferno.',
    ch1ReadyTell:
      'Steam ghosts faintly off the damp cuff of your sleeve before you even step outside; the furnace behind your sternum is already awake.',
    ch1RainTell:
      'Cold Lake Michigan rain hits your shoulders and hisses away in thin threads of white vapor under the sodium lamps.',
    bodegaAuraLine:
      'Raindrops sizzle faintly into mist off your collar; Frankie takes half a step back, his eyes going wide with immediate suspicion.',
    bodegaExclusive: {
      hintLabel: 'Fire Origin · Roleplay',
      choiceLabel:
        'Let a slow, warning shimmer of heat curl across your knuckles: "Drop the tire iron, or find out how fast wet steel gets too hot to hold."',
      reaction:
        'Steam curls off your hand in the alley glare. Frankie curses under his breath—"Damn pyro freak—just like Meltdown!"—while Toby’s grip trembles violently.',
    },
    sledgePrejudice:
      'Sledge catches the faint hiss of rain steaming off your shoulders and spits in disgust. "A damn fire-starter. Half of Meridian still remembers Meltdown burning out three blocks, and now some pyro amateur wants to play king of East Rail?"',
    sledgeExclusive: {
      hintLabel: 'Fire Origin · Roleplay',
      choiceLabel:
        '"Meltdown didn’t care who burned. I aim my heat—and right now it’s aimed straight at you, Sledge."',
      reaction:
        'Sledge’s eyes narrow against the rising shimmer in the rain. "Every fire freak says they’ve got control right up until the roof caves in."',
    },
    sledgeAftermathTrace:
      'A ring of steaming, half-dried asphalt marks where you stood in the pouring rain, smelling faintly of scorched ozone.',
    hallowayAftermathBias:
      'Halloway’s hand tightens near her holster the second she sees rainwater steaming off your sleeves. "A pyrokinetic in a wooden-framed neighborhood? After Meltdown, half the precinct considers your kind a walking arson felony before you even throw a punch."',
    hallowayAftermathExclusive: {
      hintLabel: 'Fire Origin · Roleplay',
      choiceLabel:
        '"Look around, Detective—not a single awning is singed. Stop pinning Meltdown’s body count on me."',
      reaction:
        'Halloway scans the unburned crates, jaw still tight. "Tonight, maybe. One bad temper flare in East Rail and nobody’s forgiving you."',
    },
    radioRumorTag: 'a heat-wielding pyrokinetic who left rain boiling into steam down East Rail',
    familyHomeTell:
      'Whenever your pulse rises, the room feels two degrees warmer and your coffee never quite cools down.',
    joshuaOriginNote:
      'Joshua eyes the faint scorch mark on an old pot holder and grumbles that hotheads and fire powers are the fastest way to burn down everything you’re trying to save.',
    amandaOriginNote:
      'Amanda touches your wrist and pulls back with a gentle frown—"You’re burning up, sweetheart, are you sure you aren’t coming down with something?"',
    brianOriginRumor:
      'He mentions the fire department got two false-alarm calls from witnesses who saw steam rising off someone in the rain.',
    rosemaryOriginSketch:
      'She carefully shaded bright orange-gold heat trails rising from the figure’s hands in graphite and colored pencil.',
    hubHallowayBias:
      'Halloway refuses to sit near the Precinct 4 dumpster wall while steam ghosts off your wet coat. "Pyros make every beat cop in Fairfield twitchy—five years after Meltdown, the word ‘fire’ on a dispatch turns a routine call into SWAT."',
    hubHallowayExclusive: {
      hintLabel: 'Fire Origin · Roleplay',
      choiceLabel:
        '"Then put in your notes that I keep a tighter leash on my heat than your SWAT teams keep on their triggers."',
      reaction:
        'Halloway lets out a humorless laugh. "Touché. Just don’t give Internal Affairs or the fire marshal a reason to prove me right."',
    },
    hubSalBias:
      'Sal keeps a careful foot of distance across the booth as warmth radiates from your jacket. "Fire types are bad for warehouses, bad for warehouses full of liquor, and terrible for keeping a low profile. Everybody remembers Meltdown—nobody wants a sequel on South Docks."',
    hubSalExclusive: {
      hintLabel: 'Fire Origin · Roleplay',
      choiceLabel:
        '"Fire cooks a deal cleanly when nobody double-crosses me, Sal. Keep your ledger honest and your docks stay dry."',
      reaction:
        'Sal raises both palms in mock surrender. "Message received. Just keep the sparks out of the Half-Anchor."',
    },
    hubUhaBias:
      'Agent Park’s gaze lingers on the dry heat rising off your shoulders in the lake wind. "Thermal and plasma profiles sit at the top of UHA’s containment watchlists—Meltdown’s aftermath made sure of that. Fair or not, Chicago expects a pyrokinetic to escalate."',
    hubUhaExclusive: {
      hintLabel: 'Fire Origin · Roleplay',
      choiceLabel:
        '"If Chicago wants to judge me by Meltdown’s shadow, they can come stand in Old Ward and see who actually keeps the lights on."',
      reaction:
        'Park gives a cool, measuring nod. "Restraint under fire is the only currency that changes a UHA file. Show me restraint."',
    },
  },

  water: {
    id: 'water',
    shortLabel: 'Water Origin',
    fireEscapeAftershock:
      'Dew condenses across the cold iron railing wherever your fingers rest, pulling silently toward your palm before freezing into needles of white frost.',
    timeskipPractice:
      'Along the icy river piers after midnight, you learned to draw Lake Michigan mist into razor ribbons and freeze stagnant puddles solid without letting the chill numb your own blood.',
    costumeNote:
      'You need gear that sheds soaked lake sleet and doesn’t stiffen when frost crusts across your sleeves.',
    codaCollapseSense:
      'You hear the building’s plumbing scream first—every copper riser inside the brick shearing under sudden pressure as water floods the wall cavities.',
    ch1ReadyTell:
      'Condensation beads quietly along the windowpane as you dress, leaning subtly toward your hand before you snap your fingers shut.',
    ch1RainTell:
      'The East Rail storm doesn’t slow you down—every falling drop feels mapped in midair, cold rainwater hovering a hair’s breadth from your sleeves like obedient silver.',
    bodegaAuraLine:
      'The puddles around your boots skin over with sudden pale frost; Frankie stares down at the ice and grimaces.',
    bodegaExclusive: {
      hintLabel: 'Water Origin · Roleplay',
      choiceLabel:
        'Flick your wrist so the puddle beneath Frankie’s boots snaps into slick black ice: "One more step and you break your own skull on the curb."',
      reaction:
        'Frankie’s boot skids half an inch on the sudden frost. "Frozenstar’s little cousin, huh?" he snarls—though his stance goes rigid and cautious.',
    },
    sledgePrejudice:
      'Sledge eyes the frost riming the puddles around your boots and sneers. "Ice and water? Don’t tell me you’re one of Frozenstar’s little UHA fanboys come down to freeze out East Rail for a photo op."',
    sledgeExclusive: {
      hintLabel: 'Water Origin · Roleplay',
      choiceLabel:
        '"Don’t ever put my name next to Frozenstar’s, Sledge. Frozenstar works for cameras. I’m here for you."',
      reaction:
        'Sledge’s smirk tightens into a hard scowl as the cold air bites around his fists. "Fine by me—ice shatters just like glass."',
    },
    sledgeAftermathTrace:
      'Thin veins of jagged white frost linger along the curb drains where the alley rainwater froze mid-splash.',
    hallowayAftermathBias:
      'Halloway glances at the frost webbing the alley gutter and frowns. "Cryokinetic signature. Half the city still has strong feelings about Frozenstar—either they expect a glossy UHA poster child, or they remember the people crushed under his ice walls."',
    hallowayAftermathExclusive: {
      hintLabel: 'Water Origin · Roleplay',
      choiceLabel:
        '"I’m not Frozenstar, and I don’t drop ice bridges on civilians. Judge me by this alley, not his press tour."',
      reaction:
        'Halloway’s eyes linger on the thin frost along the drain. "I’ll judge you by what you do in the next thirty seconds."',
    },
    radioRumorTag: 'a frost-and-water newcomer witnesses are already comparing to UHA’s Frozenstar',
    familyHomeTell:
      'Frost feathers quietly around the rim of your cold water glass whenever your thoughts drift back to the streets.',
    joshuaOriginNote:
      'Joshua glances out at the lake ice and mutters darkly that Fairfield has already seen enough of what cold powers do when someone forgets people live underneath them.',
    amandaOriginNote:
      'Amanda rubs your chilled hands between hers with quiet concern, asking why your fingers feel like winter glass even beside a hot stove.',
    brianOriginRumor:
      'He notes that half the neighborhood is arguing whether East Rail’s newcomer is connected to Frozenstar because of the frozen puddles left in the lane.',
    rosemaryOriginSketch:
      'She drew swirling arcs of frozen rain curling like ribbons around the shadowed silhouette.',
    hubHallowayBias:
      'Halloway watches rainwater bend strangely off your cuff. "Every time an ice or water super shows up in the Midwest, reporters scream Frozenstar—and half of Old Ward remembers the wreckage from five years ago. You’ve got a PR problem before you even start."',
    hubHallowayExclusive: {
      hintLabel: 'Water Origin · Roleplay',
      choiceLabel:
        '"I don’t care what downtown anchors call me. Water cleans up messes—it doesn’t pose for statues."',
      reaction:
        'Halloway gives a tired half-nod. "Good. Fairfield has plenty of statues and not enough people cleaning up messes."',
    },
    hubSalBias:
      'Sal eyes the condensation sliding sideways across his cocktail glass. "Hydro-types make dockworkers nervous—too easy to drown a shipment or freeze a lock solid. And if you’re playing Frozenstar’s boy scout routine, you’re in the wrong bar."',
    hubSalExclusive: {
      hintLabel: 'Water Origin · Roleplay',
      choiceLabel:
        '"I know these docks better than any Meridian cape, Sal. Freeze a lock or thaw a problem—depends on how straight you talk."',
      reaction:
        'Sal smirks and slides his glass an inch back. "Cold, practical, and local. Now you’re talking my language."',
    },
    hubUhaBias:
      'Agent Park studies the frost vapor lifting off your breath. "Hydro-cryokinetic profiles inevitably draw comparisons to Frozenstar inside UHA leadership. Some on the board will assume you want his mentorship; others will watch closely to ensure you don’t repeat his collateral record."',
    hubUhaExclusive: {
      hintLabel: 'Water Origin · Roleplay',
      choiceLabel:
        '"Tell your board to keep Frozenstar’s name off my file. I’m not auditioning to be anyone’s sidekick."',
      reaction:
        'Park taps a quiet note into her encrypted slate. "Noted—verbatim. Independence can be an asset here."',
    },
  },

  air: {
    id: 'air',
    shortLabel: 'Air Origin',
    fireEscapeAftershock:
      'The lake breeze stalls dead around the fire escape, then curls back across your palms carrying faint needles of dry blue static.',
    timeskipPractice:
      'High atop unfinished Meridian parking decks, you practiced riding violent lakefront gusts and bleeding off stray lightning arcs before you fried a street transformer.',
    costumeNote:
      'Loose fabric whips like a sail at high speed; whatever you wear has to cut cleanly through gale-force wind and stray static.',
    codaCollapseSense:
      'The barometric air inside Hollis Street drops half a breath before the brick cracks—a sudden rush of dust-heavy draft pulling straight toward the failing wall.',
    ch1ReadyTell:
      'Static snaps softly between your fingertips as you pull the door shut, making the hallway dust dance in your wake.',
    ch1RainTell:
      'The midnight squall bends around your shoulders like an old habit, wind whistling softly while faint pale static crackles across your knuckles.',
    bodegaAuraLine:
      'A sharp gust snaps the alley awning overhead and smells suddenly of ozone; Frankie flinches as his coat whips sideways.',
    bodegaExclusive: {
      hintLabel: 'Air Origin · Roleplay',
      choiceLabel:
        'Crack an arc of blue static across your fingers over the roar of the wind: "Drop the iron before the storm drops on you."',
      reaction:
        'Ozone stings the damp air. Toby covers his eyes with a gasp while Frankie barks, "Damn sky-runner—think you’re untouchable up there?"',
    },
    sledgePrejudice:
      'Sledge squints through the swirling wind around you and grunts contemptuously. "Wind and sparks? Typical flyboy—always darting around like a mosquito because you can’t stand toe-to-toe for ten seconds."',
    sledgeExclusive: {
      hintLabel: 'Air Origin · Roleplay',
      choiceLabel:
        '"Funny—lightning doesn’t need ten seconds to split stone, Sledge. Keep swinging at empty air."',
      reaction:
        'Sledge’s boots scrape the wet gravel as he braces himself. "You’re gonna run out of alley before I run out of patience."',
    },
    sledgeAftermathTrace:
      'The sharp tang of storm ozone hangs over the alley puddles long after the wind settles.',
    hallowayAftermathBias:
      'Halloway pushes wind-blown hair out of her eyes, eyeing the static snapping along your cuffs. "Speedsters and storm-callers are a nightmare for Major Crimes—you blow in, wreck half a street grid’s power lines, and vanish before a cruiser even clears the corner."',
    hallowayAftermathExclusive: {
      hintLabel: 'Air Origin · Roleplay',
      choiceLabel:
        '"Every streetlamp on this block is still lit, Detective. If I wanted to vanish on you, I wouldn’t still be standing here."',
      reaction:
        'Halloway glances up at the buzzing sodium lamp, conceding the point with a tight nod. "Fair. Don’t make me chase you across rooftops later."',
    },
    radioRumorTag: 'a storm-fast newcomer trailing wind and blue static through the East Rail alleys',
    familyHomeTell:
      'Small sparks jump off doorknobs whenever you reach for them, and the kitchen curtains stir even when the window is latched.',
    joshuaOriginNote:
      'Joshua shakes his head when a light bulb flickers overhead, grumbling that moving too fast is how good people miss the hit coming from the blind side.',
    amandaOriginNote:
      'Amanda winces lightly at a harmless static snap when she hands you a mug, teasing that winter air never used to cling to you like a storm cloud.',
    brianOriginRumor:
      'He says his partner swears the power lines hummed right before the Ironjacks went running out of Alvarez’s lane.',
    rosemaryOriginSketch:
      'Fine sweeping wind-lines and crackling zigzags of lightning frame the figure soaring over East Rail’s tracks.',
    hubHallowayBias:
      'Halloway flicks her radio antenna as faint static hisses through the channel. "Air and lightning types always act like gravity and jurisdiction are optional. My captain hates anyone who can cross three precincts in ninety seconds."',
    hubHallowayExclusive: {
      hintLabel: 'Air Origin · Roleplay',
      choiceLabel:
        '"Speed’s the only reason anyone reaches Old Ward before the sirens do, Halloway. Be glad it’s on your side tonight."',
      reaction:
        'Halloway exhales, the radio static clearing. "Just keep your bolts off precinct transformers."',
    },
    hubSalBias:
      'Sal frowns as the neon beer sign behind the booth buzzes brighter near you. "Fast-movers and spark-throwers have short attention spans—always chasing the next thrill, never respecting turf lines. Tell me you’re not just blowing through Fairfield."',
    hubSalExclusive: {
      hintLabel: 'Air Origin · Roleplay',
      choiceLabel:
        '"I live under these clouds, Sal. Wind doesn’t ignore turf—it decides which way the smoke blows."',
      reaction:
        'Sal grins thinly and taps his cigar ash. "Poetic. Let’s see if you stay grounded when real money hits the table."',
    },
    hubUhaBias:
      'Agent Park tilts her head as the rooftop wind parts cleanly around you. "High-mobility atmospheric supers are UHA’s hardest asset class to track—or regulate. Chicago assumes any lightning-capable freelancer is one bad storm away from blowing a municipal substation."',
    hubUhaExclusive: {
      hintLabel: 'Air Origin · Roleplay',
      choiceLabel:
        '"Then Chicago hasn’t watched me work. Precision beats brute voltage every time."',
      reaction:
        'Park allows a faint, skeptical smile. "Precision is easy on a quiet roof. We’ll see how it holds when the wind turns."',
    },
  },

  darkness: {
    id: 'darkness',
    shortLabel: 'Darkness Origin',
    fireEscapeAftershock:
      'Even as Meridian’s gold fireworks flare across the sky, the shadows beneath the iron grating stay stubbornly pitch-black, coiling gently around your ankles.',
    timeskipPractice:
      'Under the dead rail bridges where streetlights never reached, you learned to pull living shadow like silk—and noticed how stray dogs crossed the street rather than walk through your dark.',
    costumeNote:
      'People in Fairfield already whisper one terrible name whenever shadows move on their own; what you wear decides whether you lean into that dread or fight it.',
    codaCollapseSense:
      'The dark inside the brick cracks suddenly deepens and spills outward—dozens of hollow voids opening inside the structure as mortar gives way.',
    ch1ReadyTell:
      'The hallway bulb dims by a hair as you reach for the deadbolt, shadows clinging to your hem like smoke.',
    ch1RainTell:
      'Beneath East Rail’s buzzing sodium lamps, the alley shadows lean subtly toward your stride, swallowing the glare off your shoulders.',
    bodegaAuraLine:
      'The alley lamp overhead flickers hard as the dark pools unnaturally thick around your boots; Toby goes pale and whispers, "No way—is that Knightmare?"',
    bodegaExclusive: {
      hintLabel: 'Darkness Origin · Roleplay',
      choiceLabel:
        'Let the alley shadows stretch ten feet taller behind your shoulders: "Knightmare’s been gone seven years. You’re dealing with me."',
      reaction:
        'Frankie’s grip turns white-knuckled on the tire iron—"Shadow freak! Every dark-sider in this city’s a damn killer!"—while Toby looks ready to bolt.',
    },
    sledgePrejudice:
      'Sledge’s eyes lock onto the unnatural dark curling at your heels, and real venom enters his voice. "Shadows? Don’t tell me we’ve got some wannabe Knightmare creeping around East Rail. Everybody knows what shadow-types really are—cutthroats playing dress-up."',
    sledgeExclusive: {
      hintLabel: 'Darkness Origin · Roleplay',
      choiceLabel:
        '"Careful, Sledge. If you really think I’m anything like Knightmare, you should already be running."',
      reaction:
        'A flicker of genuine unease crosses Sledge’s face before pride slams the door on it. "Knightmare’s dead. You’re just another alley rat."',
    },
    sledgeAftermathTrace:
      'For three long seconds, the streetlight’s reflection refuses to return to the puddle where you stood.',
    hallowayAftermathBias:
      'Halloway’s flashlight beam catches the unnatural edge of darkness clinging to your silhouette, and her finger slides straight down the side of her holster. "Shadow manipulation. Seven years after Knightmare vanished, you really think walking into East Rail wearing darkness isn’t going to put every cop and UHA hunter on your throat?"',
    hallowayAftermathExclusive: {
      hintLabel: 'Darkness Origin · Roleplay',
      choiceLabel:
        '"I didn’t pick what the stone gave me, Detective—I pick what I do with it. Stop looking at me and seeing Knightmare."',
      reaction:
        'Halloway doesn’t move her hand from her coat, eyes flint-hard. "Knightmare left ghosts all over this city. You’ve got twice as much to prove as anyone else."',
    },
    radioRumorTag: 'a shadow-wielding phantom that already has callers nervously invoking Knightmare’s name',
    familyHomeTell:
      'The corners of the room always seem a shade deeper wherever you sit, even with the kitchen lamp burning bright.',
    joshuaOriginNote:
      'Joshua stares uneasily at the dim hallway lamp and reminds you sternly that powers born in the dark make neighbors lock their doors—whether you deserve it or not.',
    amandaOriginNote:
      'Amanda switches on an extra kitchen light without quite realizing why, telling you gently not to let the city’s shadows swallow your good heart.',
    brianOriginRumor:
      'His voice drops an octave as he admits people in the clinic waiting room are whispering Knightmare’s name because the newcomer bent the alley dark.',
    rosemaryOriginSketch:
      'She used heavy charcoal strokes to capture ink-black shadow ribbons wrapping cleanly around a lone watcher.',
    hubHallowayBias:
      'Halloway’s eyes track the unnatural pool of dark beneath the alley lamp behind you. "Half of Precinct 4 still pulls old Knightmare case files whenever someone reports moving shadows. Fair warning: with your power set, nobody in law enforcement gives you the benefit of the doubt."',
    hubHallowayExclusive: {
      hintLabel: 'Darkness Origin · Roleplay',
      choiceLabel:
        '"Good—I don’t need their comfort. Just make sure your file tracks what I actually do, not who scared this city seven years ago."',
      reaction:
        'Halloway holds your stare for a beat, then nods slowly. "My file tracks facts. Give me clean ones."',
    },
    hubSalBias:
      'Sal’s eyes gleam with dark amusement as the booth lamp dims slightly near your elbow. "Shadow-craft. Half the street thinks Knightmare crawled out of the grave, and the other half wants to hire you for wetwork. Don’t act surprised if folks assume you’ve got blood on your hands."',
    hubSalExclusive: {
      hintLabel: 'Darkness Origin · Roleplay',
      choiceLabel:
        '"Let them guess, Sal. Fear is free—and it saves me from having to explain myself twice."',
      reaction:
        'Sal smiles over his glass, genuinely impressed. "Spoken like someone who understands how South Docks works."',
    },
    hubUhaBias:
      'Agent Park steps half a pace closer to the rooftop floodlight, her clinical calm sharpening. "I won’t insult you by pretending UHA doesn’t flag Darkness-spectrum signatures automatically. Knightmare’s file never closed—and Chicago treats any umbral operator as a Tier-1 containment risk until proven otherwise."',
    hubUhaExclusive: {
      hintLabel: 'Darkness Origin · Roleplay',
      choiceLabel:
        '"If UHA judges people by the color of their power instead of their actions, no wonder Old Ward doesn’t trust your banners."',
      reaction:
        'Park meets your gaze without flinching. "Fair point—and still the reality you’re walking into. Prove my analysts wrong."',
    },
  },

  light: {
    id: 'light',
    shortLabel: 'Light Origin',
    fireEscapeAftershock:
      'Every distant firework burst splits into crisp prism edges across your vision, stray glints of white light lingering along your fingertips before fading.',
    timeskipPractice:
      'Inside the empty freight sheds, you practiced bending streetlight beams into solid blades and hiding your own reflection until even mirrors forgot where you stood.',
    costumeNote:
      'A glowing silhouette screams "UHA poster hero" in Fairfield—whether you want that reputation or despise it.',
    codaCollapseSense:
      'Hairline dust plumes catch the streetlamp beams spilling out of the masonry joints—your eyes reading every micro-shift of light as the brick facade bows outward.',
    ch1ReadyTell:
      'A razor-thin halo of bent lamplight skims off your knuckles before you pull your sleeves down.',
    ch1RainTell:
      'Every raindrop catching the sodium lamps refracts in crystalline clarity around you, bright threads of hard light humming just beneath your skin.',
    bodegaAuraLine:
      'A crisp flare of pale prism light glints across your hands; Frankie squints and spits, "Oh great—a shiny UHA golden child slumming it in East Rail."',
    bodegaExclusive: {
      hintLabel: 'Light Origin · Roleplay',
      choiceLabel:
        'Bend the streetlamp glare into a blinding lance across Frankie’s eyes: "Drop the iron, or the next flash won’t be a warning."',
      reaction:
        'Frankie throws an arm over his face, cursing furiously—"Damn corporate spotlight cape!"—while Mr. Alvarez blinks in awe.',
    },
    sledgePrejudice:
      'Sledge eyes the crisp gleam catching off your silhouette and laughs bitterly. "A damn photon-spinner. Let me guess—UHA internship didn’t pan out in Meridian, so you came down to East Rail to blind working thugs for TV points?"',
    sledgeExclusive: {
      hintLabel: 'Light Origin · Roleplay',
      choiceLabel:
        '"Never wore a UHA badge in my life, Sledge. And you won’t be laughing when solid light cuts straight through that stone hide."',
      reaction:
        'Sledge’s grin fades as he raises his hardened forearms defensively. "Pretty lights don’t break ribs—let’s see what you’ve got."',
    },
    sledgeAftermathTrace:
      'Faint pale afterimages dance across the wet brick walls where the streetlights bent around your final move.',
    hallowayAftermathBias:
      'Halloway shades her eyes briefly against the crisp sheen around your posture. "Light-bender. Great—the public sees glowing powers and automatically hands you a halo, even when we don’t know a damn thing about who you really are."',
    hallowayAftermathExclusive: {
      hintLabel: 'Light Origin · Roleplay',
      choiceLabel:
        '"Don’t confuse bright powers with soft hands, Detective. I’m not here for a parade float."',
      reaction:
        'Halloway’s mouth quirks in a dry half-smile. "Good. The parade-float crowd never lasts past midnight in East Rail."',
    },
    radioRumorTag: 'a blinding, prism-bright figure already being hailed—or mocked—as Fairfield’s next golden cape',
    familyHomeTell:
      'Overhead bulbs seem to shimmer faintly brighter when you walk into a room, casting sharp reflections in the kitchen glassware.',
    joshuaOriginNote:
      'Joshua warns you gruffly that shining bright in a dark city just paints a bigger target on your chest for every jealous crook and camera crew.',
    amandaOriginNote:
      'Amanda smiles softly as the kitchen lamp catches your eyes, saying she hopes whatever light you’re carrying never burns you out.',
    brianOriginRumor:
      'He says witnesses told the paramedics the alley lit up like midday for half a second.',
    rosemaryOriginSketch:
      'She left clean white negative space across the dark paper so the figure appears to glow straight off the page.',
    hubHallowayBias:
      'Halloway squints under the precinct alley lamp. "Radiant supers always get the easy headlines—people assume bright means righteous. Makes my job harder when everyone wants to treat you like Metanite’s polite cousin."',
    hubHallowayExclusive: {
      hintLabel: 'Light Origin · Roleplay',
      choiceLabel:
        '"Light doesn’t lie, Halloway—it just shows what’s already hiding in the dark. Keep me out of Metanite’s shadow."',
      reaction:
        'Halloway nods once, approvingly. "Keep talking like that and we might actually get along."',
    },
    hubSalBias:
      'Sal narrows his eyes against the bar’s neon reflection on your collar. "Light-show types usually scream UHA recruit or choirboy. Half my crew thinks you’re wearing a wire just because you don’t look like a monster."',
    hubSalExclusive: {
      hintLabel: 'Light Origin · Roleplay',
      choiceLabel:
        '"Laser light burns cleaner than a blowtorch, Sal. Don’t mistake polish for weakness."',
      reaction:
        'Sal studies you quietly, then lets out a slow whistle. "Fair warning. I won’t underestimate the shine again."',
    },
    hubUhaBias:
      'Agent Park observes you with unmistakable professional interest. "Photon-spectrum operators test extraordinarily well with public approval metrics—which means Meridian PR teams will try to claim you before you even decide where you stand."',
    hubUhaExclusive: {
      hintLabel: 'Light Origin · Roleplay',
      choiceLabel:
        '"I’m not a billboard for Meridian, Agent Park. If UHA wants help in Fairfield, deal with me straight."',
      reaction:
        'Park tilts her head with quiet respect. "Refreshing. Most people with your signature ask about licensing deals first."',
    },
  },

  animal: {
    id: 'animal',
    shortLabel: 'Animal Origin',
    fireEscapeAftershock:
      'Your heartbeat slows into a deep, coiled predator’s rhythm; three blocks away you can smell wet cedar, fried onions, and the sharp copper tang of a stray dog’s blood.',
    timeskipPractice:
      'Running the dark river levees past two in the morning, you pushed your reflexes and primal senses until your instincts reacted faster than conscious thought—and fought every night to keep the hunger on a leash.',
    costumeNote:
      'Taut seams rip the moment your shoulders coil; you need gear that moves like hide and doesn’t dull your senses.',
    codaCollapseSense:
      'Before the first brick cracks, your nose catches the sudden chalky rush of pulverized mortar—and the sharp spike of adrenaline from sleeping tenants inside.',
    ch1ReadyTell:
      'Every scent in the stairwell—wet wool, rust, rain blowing off the lake—hits crisp and electric before you touch the knob.',
    ch1RainTell:
      'Rain mats against your shoulders while every muscle coils effortlessly, your nostrils catching cheap gun oil, sour sweat, and fear two alleys ahead.',
    bodegaAuraLine:
      'You move with an unnerving, silent predator’s crouch; Frankie jerks back a half-step, muttering, "Oh hell—it’s one of those feral beast-types."',
    bodegaExclusive: {
      hintLabel: 'Animal Origin · Roleplay',
      choiceLabel:
        'Drop your voice to a low, steady snarl that makes every hair on their necks stand up: "I smell how scared you are. Drop the weapons before my patience runs out."',
      reaction:
        'Toby’s knees nearly buckle, and Frankie snaps, "Stay back, you damn animal!"—backing straight into a crate.',
    },
    sledgePrejudice:
      'Sledge catches the coiled, predatory stillness in your stance and scoffs. "Primal freak. Heard about your kind—half beast, zero brains, scratching up alleys like a stray dog until someone puts you down."',
    sledgeExclusive: {
      hintLabel: 'Animal Origin · Roleplay',
      choiceLabel:
        '"You smell like cheap rye and stale bravado, Sledge. Let’s see what an apex hunter does to a loud bull."',
      reaction:
        'Sledge’s grin slips for half a heartbeat as he raises his fists higher. "Try biting through rebar and see what happens to your teeth."',
    },
    sledgeAftermathTrace:
      'Deep gouges score the wet wooden pallet beside the wall where your grip bit clean through soaked pine.',
    hallowayAftermathBias:
      'Halloway keeps an extra step of distance, eyes tracking your posture like a cop facing an unleashed hound. "Primal-class awakened. Precinct briefings always flag your type as high-aggression—one rush of adrenaline and suspects end up in the trauma unit."',
    hallowayAftermathExclusive: {
      hintLabel: 'Animal Origin · Roleplay',
      choiceLabel:
        '"Instinct kept me alive tonight, Detective—not bloodlust. If I were feral, you wouldn’t be taking a statement right now."',
      reaction:
        'Halloway’s gaze stays guarded, though her shoulders ease a fraction. "Fair enough. Keep that leash tight."',
    },
    radioRumorTag: 'a feral, razor-fast hunter who moved across East Rail’s alleys like a cornered wolf',
    familyHomeTell:
      'Your head snaps toward hallway footsteps two floors down before anyone else hears a sound, and your appetite has doubled since September.',
    joshuaOriginNote:
      'Joshua watches you clear a second plate without blinking and gruffly reminds you to keep your temper civilized—Fairfield already treats rough neighborhoods like cages.',
    amandaOriginNote:
      'Amanda laughs warmly as she piles extra food onto your plate, though her eyes linger briefly on the sharp intensity in your gaze.',
    brianOriginRumor:
      'He mentions a bodega witness told EMTs the newcomer moved like a panther across the wet brick.',
    rosemaryOriginSketch:
      'She sketched sharp, dynamic motion lines—almost feral claws and coiled athletic grace perched above the tracks.',
    hubHallowayBias:
      'Halloway taps her notepad, watching your restless posture. "Department psychologists love labeling Animal-spectrum supers as impulse risks. Half the desk sergeants expect you to maul somebody by February."',
    hubHallowayExclusive: {
      hintLabel: 'Animal Origin · Roleplay',
      choiceLabel:
        '"Their desk charts don’t know the difference between sharp instincts and losing control. I’m still the one calling the shots."',
      reaction:
        'Halloway snorts softly. "I hate department shrinks too. Just don’t prove them right on my beat."',
    },
    hubSalBias:
      'Sal eyes your coiled stillness with wary respect. "Feral heavies are great pit-fighters and lousy diplomats—too much tooth, not enough ledger. People on South Docks assume you’d rather rip a throat than split a cut."',
    hubSalExclusive: {
      hintLabel: 'Animal Origin · Roleplay',
      choiceLabel:
        '"Predators don’t waste energy killing when a clean deal feeds them better, Sal. Stop reading street rumors."',
      reaction:
        'Sal raises his glass in a slow salute. "Smart hunter. That’s the only kind that survives winter out here."',
    },
    hubUhaBias:
      'Agent Park observes the stillness of your stance from across the rooftop. "Primal awakenings suffer the sharpest public bias in our polls—citizens cheer flight and light, yet call emergency lines the moment claws or fangs appear."',
    hubUhaExclusive: {
      hintLabel: 'Animal Origin · Roleplay',
      choiceLabel:
        '"Let the polls talk. People in East Rail don’t care if the hand pulling them out of trouble has claws."',
      reaction:
        'Park’s eyes sharpen with quiet agreement. "That’s true—right up until a camera catches the wrong frame. Watch your angles."',
    },
  },

  time: {
    id: 'time',
    shortLabel: 'Chronos Origin',
    fireEscapeAftershock:
      'A firework shell splits overhead and hangs frozen in a golden web for half an impossible heartbeat before snapping back into roaring sound.',
    timeskipPractice:
      'On deserted platforms at three in the morning, you practiced stretching single seconds into quiet hallways—learning how brutal the migraine feels when you pull against the clock too hard.',
    costumeNote:
      'You move half a step ahead of everyone else’s eyes; whatever you wear is just the afterimage they catch a second too late.',
    codaCollapseSense:
      'For one vertiginous heartbeat, you hear the thunder of falling brick before the first crack even forms—time stuttering a warning straight down your spine.',
    ch1ReadyTell:
      'Your watch ticks unevenly against your wrist, skipping a beat as your focus locks onto the night ahead.',
    ch1RainTell:
      'Falling raindrops seem to drag a hair slower around your silhouette, each silver streak hanging just long enough for you to read the whole alley.',
    bodegaAuraLine:
      'You cross six feet of wet asphalt in a stuttered blur that makes Frankie blink twice, muttering, "What the hell—my eyes glitching, or is this a clock-freak?"',
    bodegaExclusive: {
      hintLabel: 'Chronos Origin · Roleplay',
      choiceLabel:
        'Step neatly aside a fraction of a second before Frankie even shifts his weight: "You’re already too slow. Drop the iron."',
      reaction:
        'Frankie freezes mid-twitch, unsettled to the bone. "How the hell did you know I was moving? Damn time-bender!"',
    },
    sledgePrejudice:
      'Sledge blinks hard as your movement stutters across his vision and scowls deeply. "A clock-twister? Worse than psychics—cheating bastards rewinding every mistake because you can’t win an honest brawl."',
    sledgeExclusive: {
      hintLabel: 'Chronos Origin · Roleplay',
      choiceLabel:
        '"I don’t need a second try for you, Sledge. I already saw the right hook you’re about to telegraph."',
      reaction:
        'Sledge’s right fist twitches involuntarily, his scowl darkening. "Stop playing head games and fight!"',
    },
    sledgeAftermathTrace:
      'Your cheap wrist-watch sits dead at 12:14, its second hand trembling harmlessly in place.',
    hallowayAftermathBias:
      'Halloway checks her digital watch, frowning as it flashes three seconds behind her cruiser’s dashboard clock. "Temporal anomalies. Do you have any idea how fast defense attorneys shred a chain-of-custody timeline when a chronokinetic walks through a crime scene?"',
    hallowayAftermathExclusive: {
      hintLabel: 'Chronos Origin · Roleplay',
      choiceLabel:
        '"Your dashcam still caught who threw the first punch, Detective. Don’t blame the clock for a messy neighborhood."',
      reaction:
        'Halloway taps her watch face irritably. "Easy for you to say—you don’t have to testify to a judge about missing seconds."',
    },
    radioRumorTag: 'an uncanny newcomer witnesses swear skipped across the alley like a scratched film reel',
    familyHomeTell:
      'Every clock in the apartment drifts a minute slow whenever you’re exhausted, and you catch falling cups before they even tip.',
    joshuaOriginNote:
      'Joshua taps his stopped kitchen wall clock with a suspicious look and warns you that trying to outrun time always collects interest sooner or later.',
    amandaOriginNote:
      'Amanda blinks in surprise when you catch a slipping plate before it even tilts, smiling softly—"Always half a step ahead of the room lately, aren’t you?"',
    brianOriginRumor:
      'He laughs nervously that the East Rail witnesses couldn’t agree whether the fight lasted ten seconds or two minutes.',
    rosemaryOriginSketch:
      'She drew overlapping ghosted outlines of the figure moving smoothly across three moments in a single panel.',
    hubHallowayBias:
      'Halloway glances at her watch twice before speaking. "Temporal supers make prosecutors sweat—nobody trusts someone who can dodge consequences by stepping sideways out of the second hand."',
    hubHallowayExclusive: {
      hintLabel: 'Chronos Origin · Roleplay',
      choiceLabel:
        '"I can’t undo what Fairfield lost, Halloway—only buy a few seconds before the next person gets hurt."',
      reaction:
        'Halloway’s rigid posture softens slightly. "A few seconds in Major Crimes is usually the difference between a rescue and a body bag."',
    },
    hubSalBias:
      'Sal narrows his eyes over his glass. "Time-riggers are bad news at card tables and worse news in business—everybody figures you’re running an angle three moves ahead of the handshake."',
    hubSalExclusive: {
      hintLabel: 'Chronos Origin · Roleplay',
      choiceLabel:
        '"If I’m three moves ahead, Sal, that means I already know whether you’re trying to shortchange me."',
      reaction:
        'Sal gives a sharp, cautious laugh. "Note to self: never play poker with you."',
    },
    hubUhaBias:
      'Agent Park’s calm eyes lock onto yours with sudden, razor-sharp focus. "Chronokinetic awakenings are among the rarest—and most heavily scrutinized—classifications in the UHA registry. Chicago’s threat board assumes any time manipulator can break containment at will."',
    hubUhaExclusive: {
      hintLabel: 'Chronos Origin · Roleplay',
      choiceLabel:
        '"Then Chicago can relax—I’m spending my seconds in Fairfield, not poking holes in your containment protocols."',
      reaction:
        'Park studies you in silence for a beat. "I’ll relay that. Just remember: rare powers attract powerful collectors."',
    },
  },

  mental: {
    id: 'mental',
    shortLabel: 'Psionic Origin',
    fireEscapeAftershock:
      'Even out in the cold wind, the building behind you hums softly with half-sleeping thoughts—a dull pressure behind your eyes that takes real discipline to shut out.',
    timeskipPractice:
      'Alone on quiet roofs above Cutler Yards, you learned to build walls inside your own skull so Fairfield’s stray anxieties wouldn’t drown out your own voice—and tested how lightly a thought could bend steel or rattle a bully’s nerve.',
    costumeNote:
      'People fear what they can’t see; the second Fairfield suspects a psychic is on the block, every glance turns paranoid.',
    codaCollapseSense:
      'A sharp chorus of startled, half-asleep panic spikes through the brick walls an instant before the masonry groans—dozens of minds jolting awake inside a failing building.',
    ch1ReadyTell:
      'A faint pressure hums cleanly behind your temples as you center your thoughts and shut out the chatter down the street.',
    ch1RainTell:
      'Through the hiss of rain, stray spikes of alley hostility and fear brush against the edge of your awareness like static on a quiet frequency.',
    bodegaAuraLine:
      'An unseen pressure makes the spilled produce crates rattle an inch across the concrete; Frankie’s eyes widen in instant paranoia—"Aw hell, a head-case! Get out of my skull!"',
    bodegaExclusive: {
      hintLabel: 'Psionic Origin · Roleplay',
      choiceLabel:
        'Hold your hands visibly open while the air hums taut around them: "I don’t need to touch your heads to know neither of you wants to die for Sledge."',
      reaction:
        'Frankie clutches his temple even though you never touched his mind—"Freak! Mind-rat!"—while Toby stares at you in stunned, quiet dread.',
    },
    sledgePrejudice:
      'Sledge taps his own temple with a knuckle and glares at you with raw, ugly hatred. "A damn psychic. Worst kind of rat in Fairfield—peeking into people’s heads, pulling strings behind their eyes because you haven’t got the spine to fight clean."',
    sledgeExclusive: {
      hintLabel: 'Psionic Origin · Roleplay',
      choiceLabel:
        '"Relax, Sledge—there isn’t much inside your head worth stealing. Just a whole lot of noise and two active warrants."',
      reaction:
        'Sledge’s face flushes dark red beneath the rain. "Keep out of my skull or I’ll crush yours flat!"',
    },
    sledgeAftermathTrace:
      'A faint, breathless stillness hangs in the alley air, as if the rain itself had paused to listen.',
    hallowayAftermathBias:
      'Halloway’s jaw clenches visibly the moment she clocks the telekinetic dust hovering near your boots. "A psionic. Look at me straight—no tricks, no pushing. Half of Precinct 4 thinks mind-types should be under mandatory federal lockup, no-registry laws or not."',
    hallowayAftermathExclusive: {
      hintLabel: 'Psionic Origin · Roleplay',
      choiceLabel:
        '"My hands are clear and your thoughts are your own, Detective. Stop treating every psionic like a puppeteer."',
      reaction:
        'Halloway rubs the bridge of her nose, still wary. "Easy to promise. Impossible for an unpowered cop to verify."',
    },
    radioRumorTag: 'an unnerving psychic newcomer who already has callers demanding answers about mind-altering powers',
    familyHomeTell:
      'Sometimes you answer a family member’s question half a second before they finish asking it, forcing yourself to pause and act natural.',
    joshuaOriginNote:
      'Joshua frowns when you finish his sentence out of habit, saying bluntly that nobody likes feeling read like an open ledger—not even by family.',
    amandaOriginNote:
      'Amanda squeezes your hand gently, asking if the city’s noise is giving you headaches again and slipping aspirin beside your plate.',
    brianOriginRumor:
      'He says folks near the bodega were spooked—claiming crates slid across the wet brick without anyone touching them.',
    rosemaryOriginSketch:
      'She sketched delicate concentric rings radiating quietly from the hero’s temples over the darkened skyline.',
    hubHallowayBias:
      'Halloway keeps both hands firmly on her coffee cup and watches your eyes like a hawk. "Nothing spooks cops—or jurors—faster than a psychic. Everyone remembers the rumors about rogue mind-benders, and nobody can prove when a psionic is telling the truth."',
    hubHallowayExclusive: {
      hintLabel: 'Psionic Origin · Roleplay',
      choiceLabel:
        '"If I wanted to manipulate Precinct 4, Halloway, we wouldn’t be having an honest conversation in the cold."',
      reaction:
        'Halloway lets out a tight sigh. "That’s the exact problem with psionics—even honesty sounds like a bluff. Still, I’m here."',
    },
    hubSalBias:
      'Sal’s easy smile turns razor-thin across the booth. "Mind-readers don’t get invited to South Docks twice. A guy who steals secrets straight out of somebody’s head is bad for everyone’s blood pressure—so keep your nose strictly on your side of the table."',
    hubSalExclusive: {
      hintLabel: 'Psionic Origin · Roleplay',
      choiceLabel:
        '"Relax, Sal—I charge extra for therapy. I’m here for street intel, not your childhood regrets."',
      reaction:
        'Sal barks a surprised laugh, though his eyes stay guarded. "Keep the jokes coming. Keeps me from wondering what you’re listening to."',
    },
    hubUhaBias:
      'Agent Park’s gaze is polite, steady, and unmistakably guarded. "Psionic-class operators trigger the sharpest civil-liberties debates in UHA. Even without registration laws, Chicago watches telepaths and telekinetics closer than anyone else—trust is fragile when thoughts aren’t private."',
    hubUhaExclusive: {
      hintLabel: 'Psionic Origin · Roleplay',
      choiceLabel:
        '"Then let’s keep boundaries clear, Agent Park. I don’t read allies without consent—and I expect UHA not to profile me like a criminal."',
      reaction:
        'Park inclines her head carefully. "Boundaries noted. Hold that line, and I’ll hold mine."',
    },
  },

  inventor: {
    id: 'inventor',
    shortLabel: 'Inventor Origin',
    fireEscapeAftershock:
      'Your eyes automatically measure the shear load on the rusted fire-escape bolts while your fingertips itch for a soldering iron and clean copper wire.',
    timeskipPractice:
      'Under a single buzzing work lamp, you turned salvaged Cutler Yards actuators, scrap capacitors, and hand-etched circuits into field-ready hardware—burning through coffee and solder fumes until sunrise.',
    costumeNote:
      'Every strap, seam, and housing on your kit is an engineering problem—balancing concealment against power draw and armor tolerance.',
    codaCollapseSense:
      'Your eyes immediately read the diagonal shear fracture climbing the brick facade—ten seconds of catastrophic load redistribution before the third-floor lintel fails.',
    ch1ReadyTell:
      'You run a final two-second check on your custom rig’s micro-actuators and power cells; every indicator seats cleanly.',
    ch1RainTell:
      'Rain beads off custom-sealed seams and matte housings while your mind silently maps sightlines, blind spots, and ballast across the rusted rail overpass.',
    bodegaAuraLine:
      'A faint, crisp servo hum cuts beneath the rain; Frankie snorts, "Look at this tin-can nerd—bought some surplus toys off the internet and thinks he’s a real super."',
    bodegaExclusive: {
      hintLabel: 'Inventor Origin · Roleplay',
      choiceLabel:
        'Cycle a sharp high-frequency whine through your custom rig: "Built it myself, Frankie. Want to test my math against a tire iron?"',
      reaction:
        'Frankie’s sneer wobbles as the hardware whirs smoothly in the rain—"Damn tech-head!"—while Toby lowers the .38 an inch.',
    },
    sledgePrejudice:
      'Sledge eyes your custom hardware and laughs ugly and loud. "A gadget kid? Not even a real powered heavy—just some Meridian lab-rat hiding behind batteries and mail-order armor. One clean hit and your toys turn to scrap."',
    sledgeExclusive: {
      hintLabel: 'Inventor Origin · Roleplay',
      choiceLabel:
        '"Funny—your mineral hide still obeys basic physics, Sledge. And I built this rig specifically to break things harder than you."',
      reaction:
        'Sledge’s smirk drops as he squares his shoulders. "Talk all the science you want—let’s see your circuit boards eat a knuckle."',
    },
    sledgeAftermathTrace:
      'A faint smell of warm solder and discharged capacitors lingers in the damp alley air.',
    hallowayAftermathBias:
      'Halloway shines her flashlight over your custom gear with flat skepticism. "Unlicensed tech vigilante. Half the precinct calls gadget-types rich hobbyists with dangerous toys—and the ATF loves asking where custom hardware came from."',
    hallowayAftermathExclusive: {
      hintLabel: 'Inventor Origin · Roleplay',
      choiceLabel:
        '"No trust fund here, Detective—just salvaged scrap and long nights. My gear doesn’t misfire, and it just saved Mr. Alvarez."',
      reaction:
        'Halloway lowers the flashlight an inch, studying the hand-machined housing. "Hand-built, huh? Impressive—and still a headache for my paperwork."',
    },
    radioRumorTag: 'a custom-geared tech vigilante callers are already debating whether to call a real super or a garage genius',
    familyHomeTell:
      'Solder marks dot your fingertips and half-sketched schematics sit tucked under your coffee mug whenever you think nobody is looking.',
    joshuaOriginNote:
      'Joshua eyes the nicked insulation on your pocket multimeter and grumbles that tinkering late into the night is fine—just don’t blow the apartment wiring again.',
    amandaOriginNote:
      'Amanda gently wipes a smudge of machine grease off your knuckle and smiles, saying your mind has always run faster than your hands could keep up.',
    brianOriginRumor:
      'He laughs softly that some East Rail kids swore the new hero looked like a walking robotics lab.',
    rosemaryOriginSketch:
      'She carefully drew angular armor seams, glowing visor optics, and neat mechanical lines across the hero’s silhouette.',
    hubHallowayBias:
      'Halloway eyes your gear with dry pragmatism. "Unpowered-looking tech operators get zero respect from real heavies—and twice the scrutiny from federal weapons desks. Everybody assumes either you’re funded by some Meridian exec or your batteries are about to blow."',
    hubHallowayExclusive: {
      hintLabel: 'Inventor Origin · Roleplay',
      choiceLabel:
        '"Let the heavies underestimate me, Halloway. Makes it easier to out-think them before they throw a punch."',
      reaction:
        'Halloway chuckles once, genuinely amused. "Fair strategy. Just keep your schematics out of evidence lockup."',
    },
    hubSalBias:
      'Sal taps the table, looking your rig up and down like an appraiser. "Tech-heads always look like easy marks to South Docks crews—until someone finds out what your gadgets cost on the black market. Half my contacts assume you’re either a corp brat or selling prototypes."',
    hubSalExclusive: {
      hintLabel: 'Inventor Origin · Roleplay',
      choiceLabel:
        '"Nothing I build is for sale, Sal—and anyone who tries stripping my gear off me won’t enjoy the anti-tamper circuit."',
      reaction:
        'Sal grins and lifts his glass. "Good to know. Keeps my boys’ hands in their pockets."',
    },
    hubUhaBias:
      'Agent Park studies your hardware with cool analytical interest. "Cognitive-engineering awakenings are routinely underestimated by street criminals—and aggressively courted by defense contractors. UHA’s legal desk will assume you’re running restricted military components until they see otherwise."',
    hubUhaExclusive: {
      hintLabel: 'Inventor Origin · Roleplay',
      choiceLabel:
        '"Not a single stolen defense part on me, Agent Park—just Fairfield scrap and my own blueprints. And I’m not for hire by contractors."',
      reaction:
        'Park’s expression warms a fraction. "Hold onto your patents, then. Meridian firms eat independent inventors alive."',
    },
  },
};

export function getOriginReactivity(state: GameState): OriginReactivityProfile | null {
  if (!state.powerOrigin) return null;
  return ORIGIN_REACTIVITY[state.powerOrigin] ?? null;
}

export function isUnmasked(state: GameState): boolean {
  return Boolean(state.civilian.unmaskedIdentity);
}

export function getIdentityDescriptor(state: GameState): string {
  return isUnmasked(state) ? 'bare-faced newcomer' : 'new mask';
}

export interface HeritageContext {
  hasHeritage: boolean;
  isMixed: boolean;
  isCustom: boolean;
  label: string;
  primaryGroup:
    | 'black'
    | 'east_asian'
    | 'hispanic'
    | 'indigenous'
    | 'mena'
    | 'pacific_islander'
    | 'south_asian'
    | 'southeast_asian'
    | 'white'
    | 'mixed'
    | 'custom'
    | 'unspecified';
}

export function getHeritageContext(state: GameState): HeritageContext {
  const custom = state.civilian.ethnicityCustom?.trim();
  const list = Array.from(new Set((state.civilian.ethnicity ?? []).filter(Boolean)));
  const label = formatEthnicity(list, custom);

  if (custom) {
    return { hasHeritage: true, isMixed: false, isCustom: true, label, primaryGroup: 'custom' };
  }
  if (list.length === 0) {
    return {
      hasHeritage: false,
      isMixed: false,
      isCustom: false,
      label: 'Unspecified',
      primaryGroup: 'unspecified',
    };
  }
  if (list.length >= 2) {
    return { hasHeritage: true, isMixed: true, isCustom: false, label, primaryGroup: 'mixed' };
  }

  const single = list[0];
  switch (single) {
    case 'Black / African-American':
      return { hasHeritage: true, isMixed: false, isCustom: false, label, primaryGroup: 'black' };
    case 'East Asian':
      return { hasHeritage: true, isMixed: false, isCustom: false, label, primaryGroup: 'east_asian' };
    case 'Hispanic / Latino':
      return { hasHeritage: true, isMixed: false, isCustom: false, label, primaryGroup: 'hispanic' };
    case 'Indigenous / Native American':
      return { hasHeritage: true, isMixed: false, isCustom: false, label, primaryGroup: 'indigenous' };
    case 'Middle Eastern / North African':
      return { hasHeritage: true, isMixed: false, isCustom: false, label, primaryGroup: 'mena' };
    case 'Pacific Islander':
      return {
        hasHeritage: true,
        isMixed: false,
        isCustom: false,
        label,
        primaryGroup: 'pacific_islander',
      };
    case 'South Asian':
      return {
        hasHeritage: true,
        isMixed: false,
        isCustom: false,
        label,
        primaryGroup: 'south_asian',
      };
    case 'Southeast Asian':
      return {
        hasHeritage: true,
        isMixed: false,
        isCustom: false,
        label,
        primaryGroup: 'southeast_asian',
      };
    case 'White / European':
      return { hasHeritage: true, isMixed: false, isCustom: false, label, primaryGroup: 'white' };
    default:
      return { hasHeritage: true, isMixed: false, isCustom: true, label, primaryGroup: 'custom' };
  }
}

export interface AppearanceContext {
  height: string;
  heightTier: 'short' | 'average' | 'tall' | 'towering';
  bodyBuild: string;
  buildTier: 'slight' | 'athletic' | 'imposing';
  face: string;
  faceTier: 'sharp' | 'soft' | 'weathered' | 'warm' | 'stoic' | 'youthful';
  hairStyle: string;
  hairColor: string;
  isShaved: boolean;
  hairPhrase: string;
  eyeColor: string;
  distinguishingMark: string;
  hasMark: boolean;
  markKind: 'none' | 'scar' | 'tattoo' | 'glasses' | 'dimples' | 'custom';
  everydayClothes: string;
  clothesTier: 'working' | 'street' | 'formal' | 'practical' | 'custom';
}

export function getAppearanceContext(state: GameState): AppearanceContext {
  const a = state.civilian.appearance;
  const height = a?.height || 'Average height';
  const heightLower = height.toLowerCase();
  const heightTier: AppearanceContext['heightTier'] = heightLower.includes('towering')
    ? 'towering'
    : heightLower.includes('tall')
      ? 'tall'
      : heightLower.includes('short')
        ? 'short'
        : 'average';

  const bodyBuild = a?.bodyBuild || 'Lean & wiry';
  const buildLower = bodyBuild.toLowerCase();
  const buildTier: AppearanceContext['buildTier'] =
    buildLower.includes('muscular') ||
    buildLower.includes('broad') ||
    buildLower.includes('stocky')
      ? 'imposing'
      : buildLower.includes('slender') ||
          buildLower.includes('lean') ||
          buildLower.includes('soft')
        ? 'slight'
        : 'athletic';

  const face = a?.face || 'Weathered & tired';
  const faceLower = face.toLowerCase();
  const faceTier: AppearanceContext['faceTier'] = faceLower.includes('sharp')
    ? 'sharp'
    : faceLower.includes('soft')
      ? 'soft'
      : faceLower.includes('warm')
        ? 'warm'
        : faceLower.includes('stoic')
          ? 'stoic'
          : faceLower.includes('freckled') || faceLower.includes('youthful')
            ? 'youthful'
            : 'weathered';

  const hairStyle = a?.hairStyle || 'Short & messy';
  const hairColor = a?.hairColor || 'Dark brown';
  const isShaved =
    hairStyle.toLowerCase().includes('bald') || hairStyle.toLowerCase().includes('shaved');
  const hairPhrase = isShaved
    ? 'shaved head'
    : `${hairStyle.toLowerCase()} ${hairColor.toLowerCase()} hair`;

  const eyeColor = a?.eyeColor || 'Dark brown';
  const distinguishingMark = (a?.distinguishingMark || 'None').trim();
  const hasMark = Boolean(distinguishingMark && distinguishingMark.toLowerCase() !== 'none');
  const markLower = distinguishingMark.toLowerCase();
  const markKind: AppearanceContext['markKind'] = !hasMark
    ? 'none'
    : markLower.includes('scar') || markLower.includes('crooked nose')
      ? 'scar'
      : markLower.includes('tattoo')
        ? 'tattoo'
        : markLower.includes('glasses')
          ? 'glasses'
          : markLower.includes('dimples')
            ? 'dimples'
            : 'custom';

  const everydayClothes =
    (a?.everydayClothes || state.civilian.civilianLook || 'Faded flannel, jeans & scuffed work boots').trim();
  const clothesLower = everydayClothes.toLowerCase();
  const clothesTier: AppearanceContext['clothesTier'] = clothesLower.includes('button-down') ||
    clothesLower.includes('slacks') ||
    clothesLower.includes('wool coat')
    ? 'formal'
    : clothesLower.includes('hoodie') || clothesLower.includes('leather jacket')
      ? 'street'
      : clothesLower.includes('clinic') || clothesLower.includes('cargo')
        ? 'practical'
        : clothesLower.includes('flannel') || clothesLower.includes('work boots')
          ? 'working'
          : 'custom';

  return {
    height,
    heightTier,
    bodyBuild,
    buildTier,
    face,
    faceTier,
    hairStyle,
    hairColor,
    isShaved,
    hairPhrase,
    eyeColor,
    distinguishingMark,
    hasMark,
    markKind,
    everydayClothes,
    clothesTier,
  };
}

// ── PROLOGUE REACTIVITY HELPERS ──────────────────────────────────────────────

export function getNeedClothesParagraph(state: GameState): string {
  const app = getAppearanceContext(state);
  const markBit = app.hasMark
    ? app.markKind === 'glasses'
      ? ' You slide on your wire-rimmed glasses before picking up the envelope.'
      : ` You catch your ${app.distinguishingMark.toLowerCase()} in the dark oven glass for half a second before looking down at the envelope.`
    : '';
  return `Already dressed in your ${app.everydayClothes.toLowerCase()}, you walk into the narrow kitchen. The thing you have been avoiding is on the counter, where you left it last night so you would have to look at it this morning.${markBit}`;
}

export function getCommuteOcampoNote(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  const lookLine =
    app.markKind === 'scar'
      ? `Her sharp eyes flick briefly to your ${app.distinguishingMark.toLowerCase()}, then soften.`
      : app.markKind === 'glasses'
        ? 'She taps the bridge of her own spectacles with a knowing huff.'
        : app.faceTier === 'youthful'
          ? 'She shakes her head at your youthful face, muttering that Meridian ages kids twice as fast.'
          : app.faceTier === 'stoic' || app.faceTier === 'sharp'
            ? `Even with your ${app.face.toLowerCase()} expression, she reads straight past it.`
            : `She catches the shadow under your ${app.eyeColor.toLowerCase()} eyes and tuts softly.`;

  let communityLine = '';
  switch (heritage.primaryGroup) {
    case 'southeast_asian':
      communityLine =
        ' "Still eating real rice, or living off Meridian vending machines?" she adds in a warm, teasing cadence that sounds almost like family.';
      break;
    case 'east_asian':
    case 'south_asian':
    case 'pacific_islander':
      communityLine =
        ' "Don’t let those Meridian offices grind you down—Old Ward remembers who built half these blocks," she mutters warmly.';
      break;
    case 'black':
    case 'hispanic':
    case 'indigenous':
    case 'mena':
      communityLine =
        ' "Keep your badge visible when you cross into Meridian today—parade cops get twitchy around folks from our side of the river," she adds, voice dropping half a register.';
      break;
    case 'mixed':
      communityLine =
        ' "You got the whole neighborhood’s grit in you—don’t let downtown act like you’re visiting," she says with an approving nod.';
      break;
    case 'white':
      communityLine =
        ' "Same stubborn Old Ward look your grandparents had," she says dryly, tapping the shutter pole.';
      break;
    case 'custom':
      communityLine = ` "Old Ward’s got room for every accent and story—${heritage.label} included—don’t let Meridian forget it," she murmurs warmly.`;
      break;
    default:
      break;
  }

  return `${lookLine}${communityLine}`;
}

export function getCommuteProfilingParagraph(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  const buildLook =
    app.heightTier === 'towering' || app.buildTier === 'imposing'
      ? `Across the aisle, a Meridian commuter in a pressed trench coat pulls his briefcase tighter to his chest the moment your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} frame shifts beside the pole.`
      : app.heightTier === 'short' || app.buildTier === 'slight'
        ? `A broad-shouldered commuter in a downtown suit tries to edge past your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} frame without even an excuse-me, assuming you’ll fold out of the way.`
        : `Across the car, a downtown commuter glances over your ${app.everydayClothes.toLowerCase()} and ${app.hairPhrase} with cool Meridian dismissal.`;

  let biasLine = '';
  switch (heritage.primaryGroup) {
    case 'black':
      biasLine =
        ' Two transit officers patrolling the platform lock onto you half a second longer than anyone else in the car—eyes dropping from your face to your pockets—while the Water Department man mutters, "See that? Parade day and they still stare down Old Ward folks like we’re the problem."';
      break;
    case 'hispanic':
      biasLine =
        ' Near the doors, a stiff-collared Meridian passenger lets out an audible sigh and checks his wallet the second he clocks your face and Old Ward stop—the kind of quiet, practiced suspicion you’ve smelled on the Green Line since you were sixteen.';
      break;
    case 'mena':
      biasLine =
        ' At the transfer stop, a transit patrolman’s gaze lingers pointedly on your bag and your face before moving on—loud enough in its silence that two riders shift half a foot down the rail.';
      break;
    case 'east_asian':
    case 'southeast_asian':
    case 'south_asian':
      biasLine =
        ' A loud parade-goer in a UHA jersey bumps your shoulder and cracks a smug, patronizing grin—"Relax, pal, you’re heading to the Meridian tech floors, right?"—already filing you into whatever neat box downtown prefers.';
      break;
    case 'indigenous':
    case 'pacific_islander':
      biasLine =
        ' Two downtown commuters trade a lingering, sizing-up stare at your face and build—half curiosity, half guarded wariness—before pretending to study the transit map above your head.';
      break;
    case 'mixed':
      biasLine =
        ' A sharp-suited commuter squints at you with that familiar, irritating *"where are you actually from?"* look before deciding your Old Ward stop tells him everything he wants to assume.';
      break;
    case 'white':
      biasLine =
        ' A Meridian commuter in an expensive wool coat eyes your Old Ward clothes like rust on fresh paint—same skin, wrong zip code, and he makes sure you feel the border crossing the river.';
      break;
    case 'custom':
      biasLine = ` A pair of Meridian commuters clock your ${heritage.label} features and Old Ward stop with unmistakable downtown condescension, pulling their shoulders inward as the doors slide shut.`;
      break;
    default:
      if (app.markKind === 'scar' || app.markKind === 'tattoo') {
        biasLine = ` His gaze catches your ${app.distinguishingMark.toLowerCase()} and instantly decides you don’t belong past the river.`;
      }
      break;
  }

  return `${buildLook}${biasLine}`;
}

export function getCommuteExclusiveChoice(state: GameState): RoleplayExchange {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (
    heritage.hasHeritage &&
    heritage.primaryGroup !== 'white' &&
    heritage.primaryGroup !== 'unspecified'
  ) {
    return {
      hintLabel: `${heritage.label} · Roleplay`,
      choiceLabel:
        'Hold the Meridian commuter’s stare until he looks away first: "Relax—I ride this line to work every morning. Save the suspicious glare for the capes."',
      reaction:
        'The downtown commuter flushes and buries his face in his phone. The Water Department man beside you lets out a sharp, approving snort: "Ha. Somebody finally said it."',
    };
  }

  if (app.markKind === 'scar' || app.markKind === 'tattoo' || app.markKind === 'custom') {
    return {
      hintLabel: `${app.distinguishingMark} · Roleplay`,
      choiceLabel:
        'Meet the commuter’s gaze cleanly, letting him take a good look at your distinguishing detail: "Take a picture if you want—it lasts longer."',
      reaction:
        'The man jolts and turns sharply toward the window. Beside you, the Water Department worker chuckles under his breath: "Meridian folks can’t handle anybody who looks like they’ve lived a real day."',
    };
  }

  if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
    return {
      hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
      choiceLabel:
        'Shift your full weight cleanly onto the handrail without giving an inch of floor space: "Plenty of room in the car—nobody’s biting."',
      reaction:
        'The commuter swallows hard and steps two paces back down the aisle. The Water Department man grins thinly: "Works every time."',
    };
  }

  return {
    hintLabel: `${app.everydayClothes.split(',')[0]} · Roleplay`,
    choiceLabel:
      'Smooth your sleeve with dry calm and look straight through the downtown sneer: "Funny—my LDI badge opens the same turnstiles yours does."',
    reaction:
      'The commuter mutters something stiff and stares up at the overhead screens while the Water Department man nods in quiet solidarity.',
  };
}

export function getShiftMattiasPrejudice(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  const clothesJab =
    app.clothesTier === 'formal'
      ? `Mattias’s eyes sweep down your ${app.everydayClothes.toLowerCase()} with a thin, cruel smirk. "Cute thrift-store impression of management—almost hides the Old Ward bus pass."`
      : `Mattias flicks a dismissive glance over your ${app.everydayClothes.toLowerCase()}. "HR keeps telling us Meridian is ‘business professional,’ yet somehow Hollis Street’s laundry pile still walks onto the fourteenth floor."`;

  const markOrLookJab =
    app.markKind === 'scar'
      ? ` He taps his own cheek mockingly toward your ${app.distinguishingMark.toLowerCase()}: "Careful in client meetings—nobody wants to look like they crawled out of a South Docks bar fight."`
      : app.markKind === 'tattoo'
        ? ' He nods pointedly at the smudged ink on your forearm: "Roll your sleeves down before the executives walk through, yeah? We’re running infrastructure, not a biker bar."'
        : app.markKind === 'glasses'
          ? ' He peers smugly at your wire-rimmed glasses: "All that squinting at spreadsheets and you still missed a tab?"'
          : app.markKind === 'dimples' || app.faceTier === 'youthful' || app.faceTier === 'soft'
            ? ' He gives you a patronizing pat on the partition—"Honestly, you look like an unpaid high-school intern who got lost on the elevator."'
            : app.markKind === 'custom'
              ? ` His eyes linger disdainfully on your ${app.distinguishingMark.toLowerCase()}: "Very ‘Old Ward edgy.’ Not exactly executive material."`
              : ` His gaze slides over your ${app.hairPhrase} and ${app.face.toLowerCase()} face with bored contempt.`;

  let heritageJab = '';
  switch (heritage.primaryGroup) {
    case 'black':
      heritageJab =
        ' Lowering his voice just enough to stay deniable if HR walks by, he adds with a poisonous smile: "Hey, don’t stress—we both know the diversity brochure looks great with your face on page three, even if the numbers lag."';
      break;
    case 'hispanic':
      heritageJab =
        ' Leaning on your divider with a fake-friendly grin, he drops his voice: "Relax—if Jessica cuts you loose, I’m sure facilities always needs extra hands downstairs."';
      break;
    case 'east_asian':
    case 'southeast_asian':
    case 'south_asian':
      heritageJab =
        ' He chuckles smoothly, loud enough for two nearby cubicles: "Honestly, I’m shocked—I figured you’d be cranking out spreadsheets in your sleep. Guess the stereotype doesn’t always hold up, huh?"';
      break;
    case 'mena':
      heritageJab =
        ' He lowers his grin into something sharper: "Just keep your badge out on the executive floor, okay? Building security gets nervous fast around here, and I’d hate for a misunderstanding to ruin your review."';
      break;
    case 'indigenous':
    case 'pacific_islander':
      heritageJab =
        ' He tilts his head with smug corporate curiosity: "Always forget how you ended up on fourteen—my uncle loves a good ‘local roots’ story for the press packets, right up until deadlines slip."';
      break;
    case 'mixed':
      heritageJab =
        ' He flashes a toothy, condescending smile: "My uncle’s PR team loves that ‘modern Fairfield blend’ look for the quarterly slides—just try not to embarrass the photo before December."';
      break;
    case 'white':
      heritageJab =
        ' He wrinkles his nose as if smelling diesel off Hollis Street: "Wild how two people can share a city and still come from completely different planets. Try to keep up with the grown-ups this quarter."';
      break;
    case 'custom':
      heritageJab = ` He flashes a sleek, venomous smile: "My uncle’s PR desk loves putting ${heritage.label} faces on the ‘Fairfield Together’ deck—just don’t make HR regret the optics."`;
      break;
    default:
      break;
  }

  return `${clothesJab}${markOrLookJab}${heritageJab}`;
}

export function getShiftExclusiveChoice(state: GameState): RoleplayExchange {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (heritage.hasHeritage && heritage.primaryGroup !== 'white') {
    return {
      hintLabel: `${heritage.label} · Roleplay`,
      choiceLabel:
        'Keep your voice flat and loud enough for Britney and Catherine to hear: "Say that again on the record, Mattias. I’m sure HR would love to hear your thoughts on who belongs on fourteen."',
      reaction:
        'Mattias’s smug smile snaps tight for half a second as Britney Moreau’s pen stops dead across the aisle. "Relax, it’s a joke—don’t get sensitive," he mutters, retreating fast toward the elevators while Catherine Silvestri watches him go with a tight frown.',
    };
  }

  if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
    return {
      hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
      choiceLabel:
        'Stand up slowly to your full height beside the cubicle wall until Mattias has to tilt his chin up: "Funny how brave you get when your uncle’s name is on the lobby glass."',
      reaction:
        'Mattias takes an involuntary half-step back, his espresso sloshing onto his cuff. "Watch the attitude—I’ll have Jessica write that up too," he snaps, hurrying down the aisle.',
    };
  }

  return {
    hintLabel: `${app.hasMark ? app.distinguishingMark : app.everydayClothes.split(',')[0]} · Roleplay`,
    choiceLabel:
      'Look Mattias dead in the eye without flinching: "At least I earned my badge without borrowing my uncle’s last name. Now get off my desk."',
    reaction:
      'Two cubicles go dead quiet. Mattias’s jaw tightens—"Enjoy your performance review"—before he stalks off toward the breakroom while Britney hides a razor-thin smirk.',
  };
}

export function getTimeskipAppearanceLine(state: GameState): string {
  const app = getAppearanceContext(state);
  const markDetail = app.hasMark
    ? ` Your ${app.distinguishingMark.toLowerCase()} catches the cold bathroom light more starkly now.`
    : '';
  const buildDetail =
    app.buildTier === 'imposing'
      ? `Your ${app.bodyBuild.toLowerCase()} frame carries the new power like coiled iron, though doorways and bus seats feel tighter every week.`
      : app.buildTier === 'slight'
        ? `Nobody looking at your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} build on the morning train would ever guess what you can now do in the dark.`
        : `Your ${app.bodyBuild.toLowerCase()} frame hardens quietly under your ${app.everydayClothes.toLowerCase()}, moving with a new economy nobody on fourteen notices yet.`;
  return `${buildDetail} Your ${app.eyeColor.toLowerCase()} eyes carry less sleep and more focus than they did in September.${markDetail}`;
}

export function getCostumeReflectionParagraph(state: GameState): string {
  const app = getAppearanceContext(state);
  const origin = getOriginReactivity(state);
  const markBit = app.hasMark
    ? ` Anyone who gets a clear look at your ${app.distinguishingMark.toLowerCase()} or your ${app.hairPhrase} will remember you twice as fast—so leaving your face bare is a real gamble.`
    : ` Even without a scar or tattoo, your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} build and ${app.eyeColor.toLowerCase()} eyes are hard to erase from a witness report once people start looking.`;
  const originBit = origin ? ` ${origin.costumeNote}` : '';
  return `You check your reflection in the warped glass.${markBit}${originBit}`;
}

// ── CHAPTER 1 (MASK-AWARE) REACTIVITY HELPERS ────────────────────────────────

export function getFieldSilhouetteParagraph(state: GameState): string {
  const app = getAppearanceContext(state);
  if (isUnmasked(state)) {
    const markBit = app.hasMark ? `, your ${app.distinguishingMark.toLowerCase()} plain in the sodium glare` : '';
    return `No mask, no visor—just rain streaming off your ${app.hairPhrase} and ${app.face.toLowerCase()} face${markBit}, your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} frame silhouetted brazenly against the wet brick.`;
  }
  return `Rain beads along your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} silhouette; behind your cover, only the cold focus of your ${app.eyeColor.toLowerCase()} eyes catches the sodium streetlight.`;
}

export function getBodegaAppearanceAndHeritageLine(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (!isUnmasked(state)) {
    if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
      return `Frankie takes one look at your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} frame filling the alley mouth and curses under his breath—suddenly gripping the tire iron with both hands.`;
    }
    if (app.heightTier === 'short' || app.buildTier === 'slight') {
      return `Frankie sneers as he sizes up your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} build under the mask. "Seriously? A pint-sized cape thinks they’re gonna scare off the Ironjacks?"`;
    }
    return `Frankie narrows his eyes at your masked silhouette and the steady gleam of your ${app.eyeColor.toLowerCase()} eyes. "Another costumed nobody trying to play hero in East Rail."`;
  }

  // Unmasked: bare face, marks, and ethnicity explicitly exposed & profiled!
  const markBit = app.hasMark
    ? ` His eyes snag immediately on your ${app.distinguishingMark.toLowerCase()}.`
    : '';
  let heritageLine = '';
  switch (heritage.primaryGroup) {
    case 'black':
      heritageLine =
        ' Frankie sneers ugly and loud—"Look at this clown, walking into East Rail bare-faced like you own the block. Wait till the cops roll up and see you standing over a busted shopkeeper; let’s see who they cuff first."';
      break;
    case 'hispanic':
      heritageLine =
        ' Frankie spits toward the crates—"No mask? Cute. Think having the same roots as old man Alvarez means you get a free pass on Sledge’s block?" Beside the door, Mateo Alvarez stares at your bare face with a sudden flicker of stunned kinship.';
      break;
    case 'east_asian':
    case 'southeast_asian':
    case 'south_asian':
      heritageLine =
        ' Frankie lets out a mocking bark of a laugh—"No mask at all? What, you wander off the Meridian office line looking for martial-arts movie practice? Wrong neighborhood, pal."';
      break;
    case 'mena':
      heritageLine =
        ' Frankie’s lip curls in crude street hostility—"Bare-faced and cocky, huh? Better vanish before Precinct 4 rolls up, ‘cause we both know who they’re pointing guns at first."';
      break;
    case 'indigenous':
    case 'pacific_islander':
      heritageLine =
        ' Frankie sizes up your bare face and build with rough, wary disdain—"No mask? Either you’re crazy or you think being tough makes you bulletproof on East Rail."';
      break;
    case 'mixed':
      heritageLine =
        ' Frankie squints at your bare face under the streetlight—"No mask, huh? Pretty brave—or stupid—showing a face that memorable on Ironjacks turf."';
      break;
    case 'white':
      heritageLine =
        ' Frankie laughs harshly at your bare face—"No mask? Look at this Hollis Street tough guy thinking he can stroll into East Rail on sheer nerve."';
      break;
    case 'custom':
      heritageLine = ` Frankie sneers at your bare ${heritage.label} face under the sodium glare—"No mask at all? You’re making it real easy for the Ironjacks to find where you sleep."`;
      break;
    default:
      heritageLine =
        ' Frankie stares in disbelief at your bare face—"No mask? Either you’re suicidal or you’re begging to get hunted down by morning."';
      break;
  }
  return `Both men freeze when they realize you aren’t even wearing a mask—your ${app.face.toLowerCase()} face and ${app.hairPhrase} completely exposed in the streetlight.${markBit}${heritageLine}`;
}

export function getBodegaProfileChoice(state: GameState): RoleplayExchange {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (isUnmasked(state)) {
    if (heritage.hasHeritage && heritage.primaryGroup !== 'unspecified') {
      return {
        hintLabel: `Unmasked · ${heritage.label} · Roleplay`,
        choiceLabel:
          '"Look closely, Frankie—no mask to hide behind, and I’m not afraid of you or Precinct 4. Get off Mr. Alvarez’s block."',
        reaction:
          'Mr. Alvarez inhales sharply in quiet awe while Frankie’s bluster cracks by an inch—"Crazy bastard..."—tightening his grip on the tire iron.',
      };
    }
    return {
      hintLabel: 'Unmasked · Roleplay',
      choiceLabel:
        '"Take a good look at my face, Frankie—I want the Ironjacks to know exactly who broke their shakedown."',
      reaction:
        'Toby’s hands shake even harder at the sheer nerve, and Frankie curses under his breath.',
    };
  }

  if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
    return {
      hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
      choiceLabel:
        'Step squarely into the alley light, rolling your broad shoulders once: "Still want to swing that tire iron, Frankie?"',
      reaction:
        'Toby takes two quick steps back toward the brick wall, and even Frankie’s cocky grin tightens into hard wariness.',
    };
  }

  return {
    hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
    choiceLabel:
      '"Keep underestimating my size, Frankie. Makes it faster when you hit the pavement."',
    reaction:
      'Frankie spits into the puddle with a forced laugh, though he shifts into a much tighter guard.',
  };
}

export function getSledgeAppearanceAndHeritageLine(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (!isUnmasked(state)) {
    if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
      return `Sledge looks you up and down—a rare flicker of respect crossing his face at your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} build. "Alright, at least you’ve got some frame on you. Won’t snap like dry kindling."`;
    }
    if (app.heightTier === 'short' || app.buildTier === 'slight') {
      return `Sledge lets out a gravelly laugh as he eyes your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} silhouette. "Wait—that’s it? You’re built like a runner who skipped dinner. One clean shoulder check and you’re folding in half."`;
    }
    return `Sledge studies your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} posture and steady ${app.eyeColor.toLowerCase()} gaze through the rain. "Standing steady, huh? We’ll see how steady after the first punch."`;
  }

  const markLine =
    app.markKind === 'scar'
      ? ` His eyes catch your ${app.distinguishingMark.toLowerCase()} and he grunts—"Least you’ve taken a hit before."`
      : app.markKind === 'glasses'
        ? ' He snorts at your wire-rimmed glasses—"Didn’t even take your specs off? Hope you’ve got a spare pair."'
        : app.markKind === 'tattoo'
          ? ' He glances at the smudged ink on your forearm and scoffs—"Street ink doesn’t make you heavy."'
          : app.hasMark
            ? ` His gaze lingers on your ${app.distinguishingMark.toLowerCase()}—"Real easy face to put a bounty on."`
            : '';

  let heritageTaunt = '';
  switch (heritage.primaryGroup) {
    case 'black':
    case 'hispanic':
    case 'mena':
    case 'indigenous':
      heritageTaunt =
        ' "No mask on your face, walking right into an alley where sirens are two minutes out? Balls or stupidity—either way, cops won’t hesitate when they see you standing over bruised men."';
      break;
    case 'east_asian':
    case 'southeast_asian':
    case 'south_asian':
    case 'pacific_islander':
      heritageTaunt =
        ' "Walking bare-faced into East Rail? You look like you wandered out of a Meridian cubicle and decided to play vigilante—let’s see how long that lasts."';
      break;
    case 'mixed':
    case 'custom':
    case 'white':
      heritageTaunt =
        ' "No mask, bare face right under the streetlamp? Either you’re arrogant as hell or you don’t care who comes knocking at your door tomorrow."';
      break;
    default:
      heritageTaunt =
        ' "No mask at all? Bold move for somebody whose face is about to be all over South Docks by dawn."';
      break;
  }

  return `Sledge blinks when he sees your bare ${app.face.toLowerCase()} face and ${app.hairPhrase} in the rain.${markLine}${heritageTaunt}`;
}

export function getSledgeProfileChoice(state: GameState): RoleplayExchange {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (isUnmasked(state)) {
    return {
      hintLabel: heritage.hasHeritage
        ? `Unmasked · ${heritage.label} · Roleplay`
        : 'Unmasked · Roleplay',
      choiceLabel:
        '"I don’t need a mask to clean up East Rail, Sledge—and if the Ironjacks want my name, they can come ask me in person."',
      reaction:
        'Sledge’s eyes narrow with grudging grit. "Crazy bastard. Alright—let’s see if your jaw is as hard as your mouth."',
    };
  }

  if (app.heightTier === 'short' || app.buildTier === 'slight') {
    return {
      hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
      choiceLabel:
        '"Big guys always swing slow when they think they’ve got a size advantage, Sledge. Come test that theory."',
      reaction:
        'Sledge’s jaw works tightly as he shifts his weight forward. "Talk is cheap in the rain, little cape."',
    };
  }

  return {
    hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
    choiceLabel:
      '"You’re not the biggest thing walking East Rail tonight, Sledge. Drop the duffel or find out."',
    reaction:
      'Sledge rolls his neck until it pops and steps into the glare. "Finally—somebody who doesn’t flinch."',
  };
}

export function getHallowayAftermathProfileLine(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (!isUnmasked(state)) {
    if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
      return `Her flashlight climbs your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} silhouette slowly, measuring the sheer physical threat you pose in a narrow alley.`;
    }
    if (app.heightTier === 'short' || app.buildTier === 'slight') {
      return `Her beam sweeps your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} frame—a brief flash of surprise crossing her tired face that someone your size just went toe-to-toe with Sledge Kovac.`;
    }
    return `Her flashlight holds steady just below your ${app.eyeColor.toLowerCase()} eyes, taking in every inch of your silhouette for the precinct report.`;
  }

  const markLine = app.hasMark
    ? ` She visibly catalogs your ${app.distinguishingMark.toLowerCase()}—already committing it to her case file.`
    : '';
  let profilingLine = '';
  switch (heritage.primaryGroup) {
    case 'black':
      profilingLine =
        ' Her thumb stays heavy near the holster strap a half-second longer than procedure calls for as her eyes clock your bare face—the old, unmistakable Fairfield PD reflex kicking in before her detective’s brain catches up. "Unmasked, standing over a gang scene in East Rail? You know damn well how half my precinct is going to write this up."';
      break;
    case 'hispanic':
      profilingLine =
        ' Her gaze flicks sharply between your bare face and Sledge’s Ironjacks cash duffel—an instant, ugly assumption flashing behind her eyes before she forces her voice level. "No mask? Tell me straight—are you protecting East Rail, or are you another local crew muscling in on Kovac’s territory?"';
      break;
    case 'mena':
      profilingLine =
        ' Her posture stiffens subtly as the beam illuminates your bare face, her radio hand rising an inch toward her shoulder mic out of conditioned suspicion. "Unmasked and powered in the middle of a felony scene—keep your hands strictly where I can see them."';
      break;
    case 'east_asian':
    case 'southeast_asian':
    case 'south_asian':
      profilingLine =
        ' She blinks in sharp surprise at your bare face—clearly not matching the mental sketch she walked into the alley expecting. "Unmasked? You look like you work downtown, not like an East Rail brawler—what the hell are you doing out here without cover?"';
      break;
    case 'indigenous':
    case 'pacific_islander':
      profilingLine =
        ' Her beam lingers hard on your bare face and build, her grip staying tight on her holster strap as she runs every department stereotype through her head. "No mask, no backup, standing over a powered enforcer—give me a reason not to call for tactical units right now."';
      break;
    case 'mixed':
    case 'custom':
      profilingLine = ` Her flashlight fixes cleanly on your bare ${heritage.label} features—calculating how fast precinct facial-rec and street informants will put a legal name to your alias. "No mask at all? You’re either fearless or you haven’t thought through what happens when my captain pulls dashcam stills."`;
      break;
    default:
      profilingLine =
        ' Her eyes widen half a fraction at your completely bare face. "No mask? You realize my dashcam is recording every detail of your face right now, right?"';
      break;
  }

  return `Her beam catches your bare ${app.face.toLowerCase()} face and ${app.hairPhrase}—zero mask between you and Precinct 4’s camera.${markLine}${profilingLine}`;
}

export function getHallowayHubProfileLine(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (!isUnmasked(state)) {
    if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
      return `Behind Precinct 4, Halloway leans against the brick wall and eyes your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} silhouette. "Every desk sergeant who saw the alley report assumes you’re a walking battering ram. Doesn’t help my pitch when I tell them you can work clean."`;
    }
    if (app.heightTier === 'short' || app.buildTier === 'slight') {
      return `Halloway looks over your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} frame with a wry, tired glint. "Half the beat cops couldn’t believe the East Rail eyewitness height estimates—they kept expecting somebody twice your size."`;
    }
    return `Halloway studies the calm steadiness of your ${app.eyeColor.toLowerCase()} eyes behind your cover. "You stay disciplined under pressure—that’s more than I can say for half the rookies in this precinct."`;
  }

  const markLine = app.hasMark
    ? ` Her eyes flick briefly to your ${app.distinguishingMark.toLowerCase()}.`
    : '';
  let profilingLine = '';
  switch (heritage.primaryGroup) {
    case 'black':
    case 'hispanic':
    case 'mena':
    case 'indigenous':
      profilingLine =
        ' "I’m saying this once, off the record: walking around Fairfield bare-faced means every nervous patrolman on the night shift is going to profile you before they read my memo. Don’t give them an excuse to reach for their belt."';
      break;
    case 'east_asian':
    case 'southeast_asian':
    case 'south_asian':
    case 'pacific_islander':
      profilingLine =
        ' "Funny thing—my lieutenant saw the dashcam still of your bare face and swore you couldn’t be the East Rail heavy because you ‘looked too clean-cut.’ People in this city love their boxes."';
      break;
    case 'mixed':
    case 'custom':
    case 'white':
      profilingLine =
        ' "Meeting me behind Precinct 4 without a mask is asking for a patrol cruiser to snap a photo. Keep your head down when the shift changes."';
      break;
    default:
      profilingLine =
        ' "Operating bare-faced means half this precinct already knows what you look like—whether I redact your file or not."';
      break;
  }

  return `Halloway glances down the alley to make sure no squad car is idling nearby before looking straight at your bare ${app.face.toLowerCase()} face and ${app.hairPhrase}.${markLine}${profilingLine}`;
}

export function getHallowayProfileChoice(
  state: GameState,
  context: 'aftermath' | 'hub',
): RoleplayExchange {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (isUnmasked(state)) {
    if (
      heritage.primaryGroup === 'black' ||
      heritage.primaryGroup === 'hispanic' ||
      heritage.primaryGroup === 'mena' ||
      heritage.primaryGroup === 'indigenous'
    ) {
      return {
        hintLabel: `Unmasked · ${heritage.label} · Roleplay`,
        choiceLabel:
          context === 'aftermath'
            ? '"Take your hand off your holster, Detective. I just stopped an extortion crew—stop profiling me like I’m the suspect because I didn’t wear a mask."'
            : '"Don’t pretend Precinct 4 treats an unmasked face like mine the same as a shiny Meridian cape, Halloway. We both know who gets stopped twice."',
        reaction:
          context === 'aftermath'
            ? 'Halloway’s jaw tightens—she doesn’t deny it, slowly lifting her hand away from the retention strap. "Point taken. Now don’t give my captain ammo."'
            : 'Halloway’s eyes drop briefly to her coffee cup, voice quieter and sharper. "I’m not going to lie to you about my own department. That’s why I meet you in the alley instead of the bullpen."',
      };
    }

    return {
      hintLabel: app.hasMark
        ? `Unmasked · ${app.distinguishingMark} · Roleplay`
        : 'Unmasked · Roleplay',
      choiceLabel:
        context === 'aftermath'
          ? '"Let the dashcam roll, Detective. I’m not hiding behind a mask while Fairfield falls apart."'
          : '"You’ve got my face on file, Halloway. If I were hiding from accountability, I’d be wearing a visor."',
      reaction:
        context === 'aftermath'
          ? 'Halloway exhales through her nose. "Bold. Just hope nobody worse than Precinct 4 pulls that footage."'
          : 'Halloway shakes her head with reluctant respect. "You’ve got nerve—I’ll give you that. Keep it from getting you killed."',
    };
  }

  if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
    return {
      hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
      choiceLabel:
        '"Stop measuring my shoulders for a threat report, Detective. If I wanted trouble with PD, we wouldn’t be talking."',
      reaction:
        'Halloway lets out a dry breath. "Occupational habit—big silhouettes usually mean bigger ER bills. Glad tonight’s different."',
    };
  }

  return {
    hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
    choiceLabel:
      '"Don’t let the build fool you, Detective—I handled Sledge Kovac just fine without a squad car."',
    reaction:
      'Halloway’s mouth twitches into a brief, wry line. "Noted. I won’t underestimate you again."',
  };
}

export function getRadioVisualDescription(state: GameState): string {
  const app = getAppearanceContext(state);
  const origin = getOriginReactivity(state);
  const originBit = origin ? origin.radioRumorTag : 'a powered newcomer';

  if (isUnmasked(state)) {
    const markBit = app.hasMark ? ` with ${app.distinguishingMark.toLowerCase()}` : '';
    return `Callers are already buzzing that ${state.civilian.alias} didn’t even bother with a mask—describing ${originBit}, ${app.height.toLowerCase()} with ${app.hairPhrase}${markBit}, operating openly in the rain.`;
  }

  return `Witnesses describe ${originBit}—a ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} silhouette moving through East Rail’s sodium glare in ${state.civilian.costumeSummary.toLowerCase()}.`;
}

// ── HUB / SOCIAL REACTIVITY HELPERS ──────────────────────────────────────────

export function getFamilyOpeningFlavor(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);
  const origin = getOriginReactivity(state);

  const clothesBit = `In your ${app.everydayClothes.toLowerCase()},`;
  const heritageBit =
    heritage.hasHeritage && heritage.primaryGroup !== 'unspecified'
      ? ` the familiar cadence and ${heritage.label} roots of the ${state.civilian.surname} household ground you faster than anything downtown ever could.`
      : ` the familiar rhythm of the ${state.civilian.surname} household grounds you faster than anything downtown ever could.`;
  const originBit = origin ? ` ${origin.familyHomeTell}` : '';

  return `${clothesBit}${heritageBit}${originBit}`;
}

export function getFamilyMemberExtraNote(
  state: GameState,
  member: 'joshua' | 'amanda' | 'brian' | 'rosemary' | 'memorial',
): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);
  const origin = getOriginReactivity(state);

  if (member === 'joshua') {
    const originLine = origin ? ` ${origin.joshuaOriginNote}` : '';
    const heritageLine =
      heritage.hasHeritage && heritage.primaryGroup !== 'white' && heritage.primaryGroup !== 'unspecified'
        ? ` He lowers his voice before you leave—"Fairfield PD and Meridian bosses don’t give ${heritage.label} folks second chances when trouble hits. Keep your head sharp."`
        : app.markKind === 'scar'
          ? ` His gaze lingers briefly on your ${app.distinguishingMark.toLowerCase()}, muttering that you’ve already collected enough battle scars for one lifetime.`
          : '';
    return `${originLine}${heritageLine}`;
  }

  if (member === 'amanda') {
    const originLine = origin ? ` ${origin.amandaOriginNote}` : '';
    const lookLine =
      app.hasMark && app.markKind !== 'glasses'
        ? ` She gently brushes past your ${app.distinguishingMark.toLowerCase()} and straightens the collar of your ${app.everydayClothes.toLowerCase()}.`
        : ` She smooths the collar of your ${app.everydayClothes.toLowerCase()} and searches your ${app.eyeColor.toLowerCase()} eyes for how much sleep you’re actually getting.`;
    return `${lookLine}${originLine}`;
  }

  if (member === 'brian') {
    const originLine = origin ? ` ${origin.brianOriginRumor}` : '';
    const maskLine = isUnmasked(state)
      ? ` He chuckles uneasily that one bodega bystander swore the newcomer didn’t even wear a mask—just walked in with ${app.hairPhrase} and cold nerve.`
      : ` He mentions witnesses described a ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} masked figure who didn’t flinch once.`;
    return `${originLine}${maskLine}`;
  }

  if (member === 'rosemary') {
    const originLine = origin ? ` ${origin.rosemaryOriginSketch}` : '';
    const maskLine = isUnmasked(state)
      ? ` You notice she drew the hero’s face uncovered—catching an uncanny hint of your own ${app.face.toLowerCase()} features before she blushes and turns the page.`
      : ` Even in rough pencil, the figure’s ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} build looks startlingly familiar.`;
    return `${originLine}${maskLine}`;
  }

  // memorial
  const originLine = origin ? ` ${origin.familyHomeTell}` : '';
  const clothesLine = ` You pull your ${app.everydayClothes.toLowerCase()} tighter against the lakefront wind.`;
  return `${clothesLine}${originLine}`;
}

export function getSalProfileLine(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (!isUnmasked(state)) {
    if (app.heightTier === 'towering' || app.buildTier === 'imposing') {
      return `Sal leans back against the cracked leather booth, eyeing your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} silhouette with a broker’s grin. "Heavy frame, quiet walk—half the guys at the bar already think I hired a new enforcer."`;
    }
    if (app.heightTier === 'short' || app.buildTier === 'slight') {
      return `Sal smirks as he measures your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} build across the booth. "Funny—word from East Rail made you sound seven feet tall. Good lesson for South Docks: never bet by weight class."`;
    }
    return `Sal catches the glint of your ${app.eyeColor.toLowerCase()} eyes through the booth’s dim neon. "Masked, composed, no wasted motion. You’re learning fast."`;
  }

  const markLine = app.hasMark
    ? ` His eyes linger approvingly on your ${app.distinguishingMark.toLowerCase()}.`
    : '';
  let heritageLine = '';
  switch (heritage.primaryGroup) {
    case 'black':
    case 'hispanic':
    case 'mena':
    case 'indigenous':
      heritageLine =
        ' "Walking into the Half-Anchor bare-faced? Respect—though half the old dock bosses still get tribal about outsiders who don’t look like their cousins. Make sure they fear your name before they test your patience."';
      break;
    case 'east_asian':
    case 'southeast_asian':
    case 'south_asian':
    case 'pacific_islander':
      heritageLine =
        ' "No mask in a South Docks bar? Bold. Some of the dock crews assume a clean Meridian face like yours belongs to an accountant—use that to blindside them."';
      break;
    case 'mixed':
    case 'custom':
    case 'white':
      heritageLine =
        ' "Sitting in my booth bare-faced takes serious brass—or a death wish. Half the regulars already memorized your face, so don’t slip up."';
      break;
    default:
      heritageLine =
        ' "No mask in South Docks? Gutsy—just remember favors here stick to your real face now."';
      break;
  }

  return `Sal lifts an eyebrow at your bare ${app.face.toLowerCase()} face and ${app.hairPhrase} in the neon booth.${markLine}${heritageLine}`;
}

export function getSalProfileChoice(state: GameState): RoleplayExchange {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (isUnmasked(state)) {
    return {
      hintLabel: heritage.hasHeritage
        ? `Unmasked · ${heritage.label} · Roleplay`
        : 'Unmasked · Roleplay',
      choiceLabel:
        '"Let your dock bosses stare all they want, Sal. They don’t need to like my face—they just need to remember it."',
      reaction:
        'Sal raises his tumbler with a wicked grin. "That’s the spirit. Word’s going to travel fast tonight."',
    };
  }

  return {
    hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
    choiceLabel:
      app.heightTier === 'short' || app.buildTier === 'slight'
        ? '"Let South Docks keep underestimating my frame, Sal. Cheaper for me when they bet wrong."'
        : '"Size just saves me from repeating myself, Sal. Now keep the leads honest."',
    reaction:
      'Sal chuckles low and slides his napkin across the cash. "Smart operator. Same time next week."',
  };
}

export function getUhaProfileLine(state: GameState): string {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (!isUnmasked(state)) {
    return `Her trained eyes take a swift, clinical inventory of your ${app.height.toLowerCase()}, ${app.bodyBuild.toLowerCase()} stance and your ${state.civilian.costumeSummary.toLowerCase()}. "Clean field profile—though Chicago’s analysts always get uneasy when a local operator stays anonymous."`;
  }

  const markLine = app.hasMark
    ? ` Her gaze registers your ${app.distinguishingMark.toLowerCase()} with quiet precision.`
    : '';
  let heritageLine = '';
  switch (heritage.primaryGroup) {
    case 'black':
    case 'hispanic':
    case 'mena':
    case 'indigenous':
      heritageLine =
        ' "I’ll be candid with you: operating unmasked in Fairfield carries unequal risk. UHA’s public-relations board loves diverse success stories on paper, yet local law enforcement still escalates faster against faces that don’t look like Metanite’s."';
      break;
    case 'east_asian':
    case 'southeast_asian':
    case 'south_asian':
    case 'pacific_islander':
      heritageLine =
        ' "Unmasked already? Meridian’s media consultants will immediately try to frame you as a polished civic model—right up until you step outside their script."';
      break;
    case 'mixed':
    case 'custom':
    case 'white':
      heritageLine =
        ' "Operating without a mask guarantees your face hits regional feeds before spring. Once Chicago puts a real name to you, privacy stops existing."';
      break;
    default:
      heritageLine =
        ' "No mask means zero buffer between your civilian life and your enemies. Make sure you meant that choice."';
      break;
  }

  return `Agent Park pauses half a beat longer on your uncovered ${app.face.toLowerCase()} face and ${app.hairPhrase}.${markLine}${heritageLine}`;
}

export function getUhaProfileChoice(state: GameState): RoleplayExchange {
  const app = getAppearanceContext(state);
  const heritage = getHeritageContext(state);

  if (isUnmasked(state)) {
    return {
      hintLabel: heritage.hasHeritage
        ? `Unmasked · ${heritage.label} · Roleplay`
        : 'Unmasked · Roleplay',
      choiceLabel:
        '"Fairfield deserves to see who’s actually showing up for it—PR boards and precinct bias be damned."',
      reaction:
        'Agent Park’s mouth curves into the faintest, genuine smile. "Then hold your ground. The Midwest desk could use someone who doesn’t hide behind polish."',
    };
  }

  return {
    hintLabel: `${app.height} / ${app.bodyBuild} · Roleplay`,
    choiceLabel:
      '"My silhouette is all UHA needs to recognize me by, Agent Park. Keep Chicago’s analysts off my doorstep."',
    reaction:
      'Park slips the encrypted beacon card into her coat pocket and gives a crisp nod. "Your secret stays yours—so long as Fairfield stays standing."',
  };
}
