import type {
  ChoiceMemoryRecord,
  GameState,
  MemorySubject,
  RumorChannel,
} from '../../types/gameState';
import { getIndirectRumorMemories } from '../../engine/memory';

export type RumorNpcKey = 'sloane' | 'sal' | 'halloway' | 'uha' | 'brian' | 'rosemary';

export interface NpcRumorBeat {
  memoryId: string;
  channelLabel: string;
  npcComment: string;
  replyChoiceLabel: string;
  replyHintLabel: string;
  replyReaction: string;
}

const NPC_CHANNELS: Record<RumorNpcKey, readonly RumorChannel[]> = {
  sloane: ['underworld', 'street'],
  sal: ['underworld', 'street'],
  halloway: ['precinct', 'news'],
  uha: ['news', 'precinct'],
  brian: ['street', 'news'],
  rosemary: ['street', 'news'],
};

const NPC_EXCLUDED_SUBJECTS: Partial<Record<RumorNpcKey, readonly MemorySubject[]>> = {
  sloane: ['sloane'],
  halloway: ['halloway'],
};

type BeatFactory = (state: GameState, mem: ChoiceMemoryRecord) => Omit<NpcRumorBeat, 'memoryId'>;

const RUMOR_BEATS: Record<string, Partial<Record<RumorNpcKey, BeatFactory>>> = {
  hub_heist_smashed: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} taps a scarred finger on the counter and gives you a sharp look. "Word down South Docks is somebody peeled an Ironjacks steel lockup door right off its tracks—pure brute force, watchmen running for their lives. Funny how half their buyers are suddenly shopping at my counter instead."`,
      replyChoiceLabel: '"Steel shutters fold fast when nobody wants to die for Sledge’s payroll, Sloane."',
      replyHintLabel: 'Underworld Rumor · Violence · Roleplay',
      replyReaction: `${s.dealerName} lets out a dry whistle and slides a rag across the glass. "Loud work, high heat—just don’t bring Precinct 4’s raid vans back to my loading dock."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal shakes his head with dark amusement over his glass. "Half of South Docks saw photos of that freight lockup you tore open like a sardine can. Pure violence sends a message fast—though it also gets the aldermen screaming for SWAT."',
      replyChoiceLabel: '"Subtlety wasn’t the point, Sal. Now every Ironjacks watchman thinks twice before clocking in."',
      replyHintLabel: 'Underworld Rumor · Violence · Roleplay',
      replyReaction: 'Sal raises his tumbler halfway. "Can’t argue with results—just keep the property damage off my side of the pier."',
    }),
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway taps a folded incident report against her sleeve. "Night shift pulled two terrified Ironjacks watchmen off the rail spur after someone ripped a steel roll-up door clear off its hinges. That kind of loud force lands straight on my captain’s desk."',
      replyChoiceLabel: '"Those watchmen were guarding stolen electronics and extortion cash, Detective. Save the sympathy."',
      replyHintLabel: 'Precinct Rumor · Violence · Roleplay',
      replyReaction: 'Halloway’s jaw tightens. "I don’t have sympathy for the Ironjacks—I have a problem when vigilantes kick doors off tracks and leave me holding the felony report."',
    }),
    uha: () => ({
      channelLabel: 'Fairfield News Brief',
      npcComment: 'Agent Park glances briefly at her slate. "Local morning broadcasts ran footage of a South Docks freight garage ripped open by sheer force. Chicago’s threat desk flags high-destruction raids quickly—even when the targets are gangsters."',
      replyChoiceLabel: '"Ironjacks only respect broken iron, Agent Park. Nobody got killed—just their supply line."',
      replyHintLabel: 'News Rumor · Violence · Roleplay',
      replyReaction: 'Park studies you coolly. "No fatalities kept it off federal escalation. Keep it that way."',
    }),
  },

  hub_heist_bribed: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} smirks over a box of brass casings. "Heard a funny story from two ex-Ironjacks watchmen drinking on 6th—said somebody slipped them $250 cash at the lockup fence and walked out with the whole stash without firing a shot. Smart money beats loud iron."`,
      replyChoiceLabel: '"Cheaper than replacing Kevlar—and nobody ended up in the ER."',
      replyHintLabel: 'Underworld Rumor · Bribery · Roleplay',
      replyReaction: `${s.dealerName} chuckles approvingly. "Look at you—thinking like a South Docks pro. Still, buy a decent backup piece for the day cash doesn’t talk."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal taps the vinyl table with genuine delight. "Word already hit my booth that you bought off Sledge’s lockup guards for $250 and emptied their garage without waking a dog. Bribery over bloodshed—now that’s an operator I can do business with."',
      replyChoiceLabel: '"Underpaid watchmen are always the cheapest lockpick in Fairfield, Sal."',
      replyHintLabel: 'Underworld Rumor · Bribery · Roleplay',
      replyReaction: 'Sal laughs low and slides his napkin aside. "Remember that when you’re hiring your own crew—pay on time."',
    }),
  },

  hub_heist_burned_cache: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} eyes you dryly across the counter. "Word on the docks is somebody trashed an Ironjacks weapons cache and called Precinct 4 straight to the ashes—right after pocketing the good parts. Bad for their suppliers, surprisingly good for my foot traffic."`,
      replyChoiceLabel: '"Fewer black-market rifles on East Rail means fewer stray bullets in Old Ward."',
      replyHintLabel: 'Underworld Rumor · Vigilantism · Roleplay',
      replyReaction: `${s.dealerName} shrugs cleanly. "I sell to survivors, not gang runners. Burn all the Ironjacks crates you want."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal narrows his eyes slightly. "Heard somebody smashed up an Ironjacks gun cache and dropped an anonymous tip straight onto Precinct 4’s lap. Careful playing both sides of the wire—dock crews hate snitches worse than heroes."',
      replyChoiceLabel: '"I didn’t snitch on South Docks, Sal—I took Ironjacks rifles off the street and let PD clean up the scrap."',
      replyHintLabel: 'Underworld Rumor · Vigilantism · Roleplay',
      replyReaction: 'Sal studies you for a quiet beat, then nods slowly. "Fair distinction. Just keep my name out of your anonymous tips."',
    }),
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway raises a skeptical eyebrow. "Funny anonymous tip hit dispatch last night—led my uniforms straight to a trashed Ironjacks arms garage, conveniently missing half its cash and electronics. Want to guess whose handiwork that smelled like?"',
      replyChoiceLabel: '"You got the illegal rifles off the street, Detective. Call the rest a finder’s fee."',
      replyHintLabel: 'Precinct Rumor · Vigilantism · Roleplay',
      replyReaction: 'Halloway sighs into her paper cup. "Keep skimming evidence lockers and one of these nights I won’t be able to look the other way."',
    }),
    uha: () => ({
      channelLabel: 'Fairfield News Brief',
      npcComment: 'Agent Park notes calmly, "Fairfield’s morning ticker reported an anonymous vigilante dismantling an Ironjacks weapons cache before police arrived. Effective disruption—though UHA legal always raises eyebrows at missing salvage."',
      replyChoiceLabel: '"The guns are gone and nobody bled. Chicago can live with messy accounting."',
      replyHintLabel: 'News Rumor · Vigilantism · Roleplay',
      replyReaction: 'Park allows a thin, measured nod. "Results buy latitude—up to a point."',
    }),
  },

  hub_patrol_silent_save: {
    sloane: (s) => ({
      channelLabel: 'Street Word',
      npcComment: `${s.dealerName} glances up with a rare, approving nod. "Heard from a mechanic off 11th that an Ironjacks bruiser went down cold before the nurse he cornered even finished yelling. Clean, quiet work—no wasted ammo."`,
      replyChoiceLabel: '"Best fight is the one that ends before anyone draws steel."',
      replyHintLabel: 'Street Rumor · Stealth · Roleplay',
      replyReaction: `${s.dealerName} smirks faintly. "Bad for my ammunition margins, good for staying alive. Respect."`,
    }),
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway’s posture relaxes a fraction. "Got an 11th Street statement from a late-shift nurse—said an Ironjacks enforcer dropped silently before he could swing his chain. Zero collateral, zero ER bills. That’s the kind of report I can actually defend upstairs."',
      replyChoiceLabel: '"She just wanted to get home from her shift, Detective. Glad I got there in time."',
      replyHintLabel: 'Precinct Rumor · Stealth · Roleplay',
      replyReaction: 'Halloway gives a brief, genuine nod. "Keep running clean nights like 11th Street and you’ll win over half this precinct."',
    }),
    brian: () => ({
      channelLabel: 'Clinic Word',
      npcComment: 'He adds with a relieved grin that a late-shift nurse from his hospital told the breakroom an East Rail guardian dropped a mugger silently before she even got a scratch.',
      replyChoiceLabel: '',
      replyHintLabel: '',
      replyReaction: '',
    }),
    rosemary: () => ({
      channelLabel: 'Neighborhood Word',
      npcComment: 'She mentions shyly that kids at school heard a nurse on 11th Street got saved in complete silence—like something out of a real comic book.',
      replyChoiceLabel: '',
      replyHintLabel: '',
      replyReaction: '',
    }),
  },

  hub_patrol_vigilante_tax: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} laughs dryly while locking a display rack. "Street word says you left an Ironjacks tough zip-tied right beneath a Precinct 4 camera—after lightening his pockets by three hundred bucks. Bold message."`,
      replyChoiceLabel: '"Consider it a neighborhood tax for bothering night-shift nurses."',
      replyHintLabel: 'Underworld Rumor · Vigilantism · Roleplay',
      replyReaction: `${s.dealerName} grins thinly. "Spend that Ironjacks cash wisely—they’re going to remember the humiliation longer than the bruises."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal chuckles into his drink. "Heard you gift-wrapped an Ironjacks bruiser under Precinct 4’s own camera and kept his street roll as a tax. Half the docks thinks it’s hilarious; the other half is checking their locks."',
      replyChoiceLabel: '"Good—let them know taxing working people goes both ways now."',
      replyHintLabel: 'Underworld Rumor · Vigilantism · Roleplay',
      replyReaction: 'Sal nods appreciatively. "Style and leverage. You’re learning Fairfield’s rules fast."',
    }),
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway shoots you a sharp, exasperated glare. "One of my desk sergeants found a bruised Ironjacks runner zip-tied directly beneath our front camera—with his pockets turned inside out. Dropping suspects on my doorstep while pocketing their roll isn’t partnership."',
      replyChoiceLabel: '"The nurse drove home safe and your sergeant got an easy collar, Halloway. Don’t look a gift arrest in the mouth."',
      replyHintLabel: 'Precinct Rumor · Vigilantism · Roleplay',
      replyReaction: 'Halloway pinches the bridge of her nose. "Next time leave the street cash in the evidence bag—or don’t use my camera as a stage."',
    }),
  },

  hub_patrol_win_ironjack_raider_killed: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} stops wiping the steel slide and looks straight at you. "Yellow tape all down 11th Street this morning—Ironjacks bruiser left cold beside a dumpster. South Docks is whispering you don’t take prisoners anymore."`,
      replyChoiceLabel: '"He swung a weighted chain at a nurse, Sloane. He made his choice."',
      replyHintLabel: 'Underworld Rumor · Violence · Roleplay',
      replyReaction: `${s.dealerName} sets the slide down softly. "Just remember: once you cross lethal, everybody else stops pulling their punches too."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal’s smile disappears completely as he leans in. "Body bag on 11th Street. Word travels fast on the docks—half the crews are spooked, and the other half are talking about pooling bounty money if you keep putting men in the ground."',
      replyChoiceLabel: '"Let them pool whatever they want, Sal. Nobody swings steel on my streets and walks away."',
      replyHintLabel: 'Underworld Rumor · Violence · Roleplay',
      replyReaction: 'Sal exhales slowly, watching you carefully. "Cold blood buys fear—never loyalty. Watch your corners."',
    }),
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway’s voice drops flat and icy. "An Ironjacks bruiser turned up dead behind the 11th Street laundry with a terrified nurse speeding away in shock. If you’re executing street runners on my beat, we’re running out of reasons to keep talking."',
      replyChoiceLabel: '"It was him or an innocent bystander, Detective—and I wasn’t gambling on a chain to the skull."',
      replyHintLabel: 'Precinct Rumor · Violence · Roleplay',
      replyReaction: 'Halloway stares down at the wet asphalt, jaw clenched. "There’s a line between defense and execution. Don’t blur it again."',
    }),
    uha: () => ({
      channelLabel: 'Fairfield News Brief',
      npcComment: 'Agent Park’s tone turns razor-cold. "A lethal altercation on 11th Street hit our Midwest threat feed before sunrise. Lethal force against unpowered street thugs triggers immediate UHA review—regardless of who started it."',
      replyChoiceLabel: '"You weren’t standing in that alley with a chain swinging at a nurse, Agent Park."',
      replyHintLabel: 'News Rumor · Violence · Roleplay',
      replyReaction: 'Park meets your gaze steadily. "I’m telling you how Chicago reads a coroner’s report—not lecturing you. Don’t hand them a warrant."',
    }),
    brian: () => ({
      channelLabel: 'Clinic Word',
      npcComment: 'His voice drops heavy as he mentions a coworker’s ambulance got waved off 11th Street because the Ironjacks mugger was already dead on arrival—leaving the nurse she saved trembling in shock.',
      replyChoiceLabel: '',
      replyHintLabel: '',
      replyReaction: '',
    }),
  },

  hub_patrol_win_ironjack_raider_threatened: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} gives a dry chuckle. "Heard an Ironjacks bruiser came limping back off 11th Street swearing you squeezed half his crew’s drop locations out of him before letting him crawl home. Fear’s a loud currency."`,
      replyChoiceLabel: '"He talked fast once he realized nobody was coming to bail him out."',
      replyHintLabel: 'Underworld Rumor · Intimidation · Roleplay',
      replyReaction: `${s.dealerName} nods once. "Effective—just keep an eye out for payback when his ribs heal."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal grins faintly over his rye. "Word from 11th Street is you scared an Ironjacks heavy so badly he coughed up his own drop-house stash just to keep both kneecaps. Brutal interrogation—efficient, too."',
      replyChoiceLabel: '"Cheaper than kicking down every warehouse in East Rail, Sal."',
      replyHintLabel: 'Underworld Rumor · Intimidation · Roleplay',
      replyReaction: 'Sal raises his glass. "No arguments here—just save the interrogation voice for our competitors."',
    }),
  },

  hub_patrol_win_ironjack_raider_spared: {
    sloane: (s) => ({
      channelLabel: 'Street Word',
      npcComment: `${s.dealerName} tilts her head curiously. "Street grapevine says you beat an Ironjacks bruiser behind 11th Street and still let him walk away upright. Rare kind of restraint down here."`,
      replyChoiceLabel: '"Breaking bones doesn’t fix East Rail—stopping the mugging was enough."',
      replyHintLabel: 'Street Rumor · Restraint · Roleplay',
      replyReaction: `${s.dealerName} shrugs with faint respect. "Hope he’s smart enough to stay gone. Most aren’t."`,
    }),
    brian: () => ({
      channelLabel: 'Clinic Word',
      npcComment: 'He smiles warmly, mentioning the 11th Street nurse told triage staff the East Rail vigilante actually stepped back and let the beaten mugger limp away once she was safe.',
      replyChoiceLabel: '',
      replyHintLabel: '',
      replyReaction: '',
    }),
  },

  hub_patrol_win_ironjack_raider_arrested: {
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway taps her notepad with a rare, approving glance. "Uniforms picked up that 11th Street Ironjacks bruiser cleanly restrained under a streetlamp—breathing, intact, witness statement ready. That’s how you earn capital with Precinct 4."',
      replyChoiceLabel: '"Clean collar, clean witness—figure you could use one less headache this week, Detective."',
      replyHintLabel: 'Precinct Rumor · Clean Arrest · Roleplay',
      replyReaction: 'Halloway lets out a genuine, tired smile. "Keep giving me cases like that and I might actually make it to Friday."',
    }),
    uha: () => ({
      channelLabel: 'Fairfield News Brief',
      npcComment: 'Agent Park inclines her head. "Local news credited you with a clean, non-lethal apprehension on 11th Street. Disciplined arrests go a long way toward keeping Chicago off your back."',
      replyChoiceLabel: '"Doing the job cleanly shouldn’t be news—even in Fairfield."',
      replyHintLabel: 'News Rumor · Clean Arrest · Roleplay',
      replyReaction: 'Park nods once. "In this city, restraint is always news."',
    }),
  },

  hub_inv_bribed_clerk: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} grins knowingly from behind the counter. "Word around the corner diners is somebody bought an Ironjacks delivery manifest straight off their dock clerk for $150 over coffee. Quiet bribery—half the crew is paranoid now wondering who else is for sale."`,
      replyChoiceLabel: '"Money talks faster than fists when you pick the right clerk, Sloane."',
      replyHintLabel: 'Underworld Rumor · Bribery · Roleplay',
      replyReaction: `${s.dealerName} laughs once. "Smart way to rattle a gang without breaking a knuckle."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal’s eyes glint with appreciation across the booth. "Heard an Ironjacks dock clerk traded their whole delivery timetable for a buck-fifty over diner coffee. Buying informants cleanly instead of shaking them down? You’re starting to sound like a real broker."',
      replyChoiceLabel: '"Why kick down a door when a clerk will hand you the key for lunch money?"',
      replyHintLabel: 'Underworld Rumor · Bribery · Roleplay',
      replyReaction: 'Sal taps the table approvingly. "Careful—keep working that smart and you’ll put me out of a job."',
    }),
  },

  hub_inv_persuaded_clerk: {
    sloane: (s) => ({
      channelLabel: 'Street Word',
      npcComment: `${s.dealerName} raises an eyebrow as you walk in. "Heard from a shopkeeper off 9th that you actually sat down and talked a terrified clerk into handing over Ironjacks truck plates—no threats, no cash, just patience. Unusual approach for South Docks."`,
      replyChoiceLabel: '"People talk when you treat them like neighbors instead of targets."',
      replyHintLabel: 'Street Rumor · Persuasion · Roleplay',
      replyReaction: `${s.dealerName} gives a small, thoughtful nod. "Fair enough—loyalty you earn lasts longer than fear."`,
    }),
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway looks surprised—and quietly impressed. "A 9th Street shopkeeper who refused to talk to my detectives for three months called in Ironjacks truck plates this morning—said you sat down and actually listened until they felt safe."',
      replyChoiceLabel: '"Folks in East Rail aren’t hiding from justice, Detective—they’re scared of getting hung out to dry."',
      replyHintLabel: 'Precinct Rumor · Persuasion · Roleplay',
      replyReaction: 'Halloway exhales softly, conceding the truth. "Hard to argue with that. You got us a lead my badge couldn’t."',
    }),
    brian: () => ({
      channelLabel: 'Neighborhood Word',
      npcComment: 'He mentions that shopkeepers along 9th Street are smiling for once—saying the newcomer actually sat and listened instead of intimidating witnesses.',
      replyChoiceLabel: '',
      replyHintLabel: '',
      replyReaction: '',
    }),
    rosemary: () => ({
      channelLabel: 'Neighborhood Word',
      npcComment: 'She smiles softly, saying her classmate’s aunt on 9th Street told everyone the East Rail hero was patient and gentle when nobody else had time to listen.',
      replyChoiceLabel: '',
      replyHintLabel: '',
      replyReaction: '',
    }),
  },

  hub_inv_emotion_calm: {
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway checks her notes. "That East Rail shopkeeper came into Precinct 4 calmer than I’ve ever seen a witness—rattled off Ironjacks plate numbers without shaking once. Whatever you did to steady their nerves, it worked."',
      replyChoiceLabel: '"Panic blurs details, Detective. Give people room to breathe and they remember everything."',
      replyHintLabel: 'Precinct Rumor · Persuasion · Roleplay',
      replyReaction: 'Halloway nods with quiet respect. "Wish half my squad had that touch."',
    }),
    brian: () => ({
      channelLabel: 'Clinic Word',
      npcComment: 'He mentions a local grocer who usually comes in with stress migraines suddenly seemed calm as glass after talking to the East Rail newcomer.',
      replyChoiceLabel: '',
      replyHintLabel: '',
      replyReaction: '',
    }),
  },

  hub_inv_forensic_sweep: {
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway taps her coffee cup thoughtfully. "Word from the rail yard inspectors is someone ran a cleaner forensic sweep on the Ironjacks transfer lane than my own crime lab could manage on a county budget."',
      replyChoiceLabel: '"Evidence doesn’t lie—you just have to look before the rain washes it away."',
      replyHintLabel: 'Precinct Rumor · Forensics · Roleplay',
      replyReaction: 'Halloway grins dryly. "If you ever want a county lab paycheck, don’t—it’s terrible. Keep sharing what you find."',
    }),
    uha: () => ({
      channelLabel: 'UHA Intel Brief',
      npcComment: 'Agent Park offers a measured nod. "Our regional wire picked up chatter that someone reconstructed an Ironjacks transfer chain through pure forensic precision rather than brute force. Chicago respects investigators."',
      replyChoiceLabel: '"Kicking doors breaks things; reading trails breaks networks."',
      replyHintLabel: 'Intel Rumor · Forensics · Roleplay',
      replyReaction: 'Park’s eyes show quiet approval. "A rare philosophy on the street. Hold onto it."',
    }),
  },

  hub_inv_street_legwork: {
    sloane: (s) => ({
      channelLabel: 'Street Word',
      npcComment: `${s.dealerName} smirks slightly. "Night clerks down by the rail yard say you’ve been combing receipts and camera angles like an old-school gumshoe. Good to see somebody in East Rail actually using their head."`,
      replyChoiceLabel: '"Powers don’t replace legwork, Sloane—receipts always tell the truth."',
      replyHintLabel: 'Street Rumor · Legwork · Roleplay',
      replyReaction: `${s.dealerName} nods toward the counter. "Smart habits keep you off a slab."`,
    }),
  },

  hub_op_salvage_fence: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} leans both elbows on the counter, eyes sharp. "Word just hit South Docks that you’ve got your own Rail-Yard Black-Market Fence moving gray-market parts. Trying to cut into Ironworks’ business, or looking for a partner?"`,
      replyChoiceLabel: '"I’m skimming Ironjacks salvage, Sloane—not poaching Ironworks’ customers."',
      replyHintLabel: 'Underworld Rumor · Syndicate · Roleplay',
      replyReaction: `${s.dealerName} relaxes an inch with a crooked smile. "Good answer. Keep your fence off my suppliers and we stay friendly."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal whistles softly across the booth. "A Rail-Yard Black-Market Fence already pulling parts across Chicago corridors? You move fast—half the dock brokers are asking whether they should fear you or deal with you."',
      replyChoiceLabel: '"Tell them to deal straight and everybody eats, Sal."',
      replyHintLabel: 'Underworld Rumor · Syndicate · Roleplay',
      replyReaction: 'Sal grins wide. "I’ll pass the word along—for my usual cut of the introductions."',
    }),
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway’s gaze hardens. "Rail-yard informants are whispering about a brand-new gray-market salvage fence moving parts out toward Chicago—and your alias keeps popping up on the margins. Tell me you’re not turning into the next Sledge."',
      replyChoiceLabel: '"Information and parts cost money in Fairfield, Detective. Focus on the gangs hurting civilians."',
      replyHintLabel: 'Precinct Rumor · Syndicate · Roleplay',
      replyReaction: 'Halloway’s mouth sets in a grim line. "Don’t cross into trafficking on my beat, or we’re done."',
    }),
  },

  hub_op_syndicate_gambling: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} eyes you with a wolfish smirk. "Heard you opened a South Docks backroom syndicate—card tables and street muscle already answering to your name. Moving up in the world fast."`,
      replyChoiceLabel: '"Somebody’s going to run South Docks, Sloane. Better someone who knows how to keep order."',
      replyHintLabel: 'Underworld Rumor · Syndicate · Roleplay',
      replyReaction: `${s.dealerName} taps the firearm case. "Big crews need bigger hardware—you know where to shop."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal raises his tumbler in slow tribute. "Backroom card rooms and six loyal muscle on South Docks already? Careful—you keep building an empire this quick, you’ll be buying the Half-Anchor by spring."',
      replyChoiceLabel: '"Relax, Sal—I still need a broker who knows where the bodies are buried."',
      replyHintLabel: 'Underworld Rumor · Syndicate · Roleplay',
      replyReaction: 'Sal laughs richly. "Flattery and ambition. My favorite combination."',
    }),
  },

  hub_op_civic_watch: {
    sloane: (s) => ({
      channelLabel: 'Street Word',
      npcComment: `${s.dealerName} shakes her head with an amused half-smile. "Shopkeepers on East Rail are talking about an encrypted Rapid-Alert Watch you set up—even paramedics are on the channel. Never thought I’d see Old Ward organized like that."`,
      replyChoiceLabel: '"Neighbors watching out for neighbors beats waiting twenty minutes for sirens."',
      replyHintLabel: 'Street Rumor · Civic Watch · Roleplay',
      replyReaction: `${s.dealerName} gives a curt nod of respect. "Can’t knock it. Safer streets mean my deliveries stop getting hijacked."`,
    }),
    halloway: () => ({
      channelLabel: 'Precinct 4 Wire',
      npcComment: 'Halloway actually lets out a rare, warm chuckle. "My dispatchers noticed East Rail emergency calls suddenly coming in clean and coordinated—turns out you built a neighborhood Rapid-Alert Watch. Half my precinct wishes the city had funded that five years ago."',
      replyChoiceLabel: '"Turns out ordinary people step up fast when somebody finally gives them a lifeline."',
      replyHintLabel: 'Precinct Rumor · Civic Watch · Roleplay',
      replyReaction: 'Halloway nods firmly. "Keep that network clean and Precinct 4 will back it however I can."',
    }),
    uha: () => ({
      channelLabel: 'Fairfield News Brief',
      npcComment: 'Agent Park looks genuinely impressed. "Local civic bulletins are already praising an East Rail Rapid-Alert Watch linking grocers and paramedics. Community infrastructure—that’s the kind of work UHA rarely manages from Chicago."',
      replyChoiceLabel: '"Fairfield doesn’t need capes on pedestals, Agent Park—it needs neighbors who aren’t alone."',
      replyHintLabel: 'News Rumor · Civic Watch · Roleplay',
      replyReaction: 'Park nods thoughtfully. "Well said. I’m putting that straight into my Midwest briefing."',
    }),
    rosemary: () => ({
      channelLabel: 'Neighborhood Word',
      npcComment: 'She beams softly, saying even the corner store near her school joined the new East Rail Rapid-Alert text line and everyone feels safer walking home after dusk.',
      replyChoiceLabel: '',
      replyHintLabel: '',
      replyReaction: '',
    }),
  },

  hub_op_street_recon: {
    sloane: (s) => ({
      channelLabel: 'Underworld Grapevine',
      npcComment: `${s.dealerName} lowers her voice behind the counter. "Night couriers have been passing notes across Cutler Yards—word is you put together a Street Recon Collective tracking gang shipments before they even unload."`,
      replyChoiceLabel: '"Eyes on the street beat guessing in the dark, Sloane."',
      replyHintLabel: 'Underworld Rumor · Street Recon · Roleplay',
      replyReaction: `${s.dealerName} nods approvingly. "Smart play. Knowing where the ambush sits is half the fight."`,
    }),
    sal: () => ({
      channelLabel: 'South Docks Network',
      npcComment: 'Sal smirks across the booth. "Night-shift workers and bike couriers feeding you gang movements? Clever—half my own scouts didn’t even realize they’d been out-watched until yesterday."',
      replyChoiceLabel: '"Working folks see everything on the late shift, Sal—people just forget to ask them."',
      replyHintLabel: 'Underworld Rumor · Street Recon · Roleplay',
      replyReaction: 'Sal tips his glass. "Note taken. I’ll keep my runners looking twice."',
    }),
  },

  hub_armory_bribed_permit: {
    sal: (s) => ({
      channelLabel: 'South Docks Network',
      npcComment: `Sal grins wickedly over his glass. "Word from South Docks is you dropped two hundred into ${s.dealerName}’s famous ‘paperwork jar’ at Ironworks Armory. Paying off the arms dealer no-questions-asked—smart way to stay armed without a precinct paper trail."`,
      replyChoiceLabel: '"Paperwork slows things down when the Ironjacks aren’t waiting for permits, Sal."',
      replyHintLabel: 'Underworld Rumor · Bribery · Roleplay',
      replyReaction: `Sal chuckles low. "Just make sure ${s.dealerName} actually greased the serial numbers before you pull a trigger downtown."`,
    }),
  },
};

/**
 * Selects the freshest unresolved indirect rumor beat for an NPC based strictly on
 * that NPC's realistic rumor channels.
 *
 * STRICT SECRET SILENCE: Never returns any memory with `visibility === 'secret'`.
 */
export function getNpcRumorBeat(state: GameState, npcKey: RumorNpcKey): NpcRumorBeat | null {
  const channels = NPC_CHANNELS[npcKey];
  const excludeSubjects = NPC_EXCLUDED_SUBJECTS[npcKey];
  const candidates = getIndirectRumorMemories(state, channels, {
    npcKey,
    excludeSubjects,
  });

  for (const mem of candidates) {
    const npcMap = RUMOR_BEATS[mem.id];
    const factory = npcMap?.[npcKey];
    if (factory) {
      return {
        memoryId: mem.id,
        ...factory(state, mem),
      };
    }
  }

  return null;
}
