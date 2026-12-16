# Ascendance — Chapter 2: The Collapsing Building

**Story Draft 1 (English), 2026-12-15.** Prose for the 30 scene nodes in `chapter2_plan.md` (Draft 2). Scene numbers match §5 of that plan.

## How to read this draft

- Second person, present tense, US spelling, to match the Prologue and Chapter 1.
- `[TAG: …]` marks a conditional paragraph or line. Tags follow game state (origin, LDI division, intent, flags).
- `{ALIAS}`, `{COSTUME}`, `{NAME}`, `{FAMILY}` are state tokens the engine already fills.
- `→ scene_id` is where a choice goes. `ENGINE:` lines are hidden effects. The player never sees them, and no choice text hints at them.
- Appendix A (origin lines), Appendix B (LDI divisions) and Appendix C (shoring Hollis) hold the lines that repeat across scenes.
- Nothing here names Mattias Cole's secret, and nothing should. See "Mattias rules" at the end of Part 4.

---

## 1 · `ch2_start`

**Chapter heading:** Chapter 2: The Collapsing Building
**Scene heading:** Monday, 7:41 a.m.

[HOUSING: 412 Hollis or Old Ward rowhouse] The radiator knocks out its one tune against the wall. Under the floor, steel scrapes steel: Mrs. Ocampo, hauling up the laundromat shutter, who has never once let you help with it.

[HOUSING: other] Outside, a truck backs up, beeping at nothing. The city has been awake for hours and has not waited for you.

The weekend is over. You spent it the way you spend everything lately, in pieces.

[FAMILY: living, visited in hub] Sunday is still in your sleeves: the smell of {FAMILY}'s cooking, a plastic tub of leftovers you promised to bring back.

[FAMILY: living, not visited] Three texts from {FAMILY} sit under Friday's date. You read them again. You don't answer them again.

[WORK: workProgress high] The Calloway binder is on the table with its tabs squared. You did that Saturday night, with a ruler, because it was something that could be finished.

[WORK: workProgress low] The Calloway binder is where you dropped it Friday. The tabs are still crooked. One of them has a coffee ring on it.

In the hall closet, {COSTUME} hangs between your winter coat and a vacuum you never use.

[HUB: the player patrolled or ran a night job] Sunday night is still in the seams, a smell of rain and rail yard that the closet hasn't managed to take out.

[HUB: otherwise] It's been four days since you wore it. You know the number without counting.

Your phone buzzes against the table.

**J. PENROSE:** *Calloway walkthrough 9:30. Level 6. ATLAS Energy's project director will be in the room. Be early. Not on time. Early.*

[INTENT: protect] You've started listening for sirens the way other people listen for a phone.

[INTENT: take] Somewhere in Calloway there's a client who writes checks. Lately you've started noticing who writes the checks.

[INTENT: trust_no_one] You haven't told anyone what's in the closet. You've arranged your life so nobody has to be told.

[INTENT: undecided] You still don't know what the thing in the closet is for. Some mornings that's easier than others.

**Choices**

- `ch2_leave_mask` — "Close the closet door. Today is a meeting." → `ch2_station`
- `ch2_pack_mask` — "Slide {COSTUME} to the bottom of your bag, under the binder." → `ch2_station`

*ENGINE: `ch2_mask_brought` = true on pack. Set `ch2_round = 0`. No cue on screen that this matters.*

---

## 2 · `ch2_station`

**Scene heading:** Lakeview Station, 8:31 a.m.

[HOUSING: 412 Hollis] You pass the crack on the stairs on your way down. Two fingers wide now. It was one in September. You pass it the way you pass someone you owe money: eyes forward, a little faster than you'd like.

The Green Line at Hollis and Ninth is a tin can full of wet coats. You get a pole and an excellent view of a man's neck. At Seventh, a Water Department jacket folds in beside you, and you know the face.

[WATER DEPT: trust] He gives you the small nod of a man who has decided you're all right, and you give it back.

[WATER DEPT: resent] He finds something fascinating in the ad above your head and stays with it for six stops.

[WATER DEPT: indifferent] He is asleep on his feet, one hand around the pole, one around a thermos.

Lakeview is where the Green Line runs out of city. The concourse is tile and fluorescent light, a coffee kiosk with a line out its door, two escalators climbing to a lobby of glass. Over all of it, twelve stories of Calloway Building in a scaffold coat. A banner hangs from the third floor: BUILDING FAIRFIELD'S NEXT CENTURY. On the scaffold fence, a permit board lists its names in a neat column: OWNER'S REPRESENTATIVE: CALLOWAY HOLDINGS LLC. GENERAL CONTRACTOR: LDI. On the pillar by the escalators, someone has taped a laminated sign. PLEASE EXCUSE THE NOISE.

The noise is a pneumatic hammer, somewhere far above. Steady as a pulse. It stops while you're reading the sign. Nobody else looks up.

Vincent Monroe is waiting at the lobby doors in a hi-vis vest two sizes wrong for him, holding a clipboard as if it owes him money.

"{NAME}." He says it the way he says everyone's, like it's good news. He's already holding out a paper cup. "Corporate lent me to the site for the walkthrough. Vest, clipboard, a walkie that only does static. I've been promoted to sir."

"Penrose is up there?"

"Since seven. She's got the face." He holds up a hand with the fingers pinched, a measure of how little of the face is smiling. "East escalator has a loose tread. I put a cone on it. If you see a cone, be the kind of person who respects cones." He glances at the clock above the doors. "And if anyone schedules a debrief after four, they're my enemy. My kid's got a thing at six. Band. Trombone. I've been told the trombone is a journey."

You laugh, because he wants you to, and because it works.

[DIVISION: see Appendix B, "What you know"]

Your phone buzzes again.

**B. MOREAU:** *Cole's been in the glass room since eight. Rehearsing. At the WINDOW. Out loud. Please come up before I learn the pitch by heart.*

You have forty minutes of early. The kiosk line is shorter than it was.

**Choices**

- `ch2_to_lobby` — "Take the escalator up to the lobby." → `ch2_groan`
- `ch2_to_kiosk` — "Get a real coffee first. You're early on purpose." → `ch2_groan`

*ENGINE: `ch2_start_loc` = lobby | concourse. Both locations belong to Zone A.*

---

## 3 · `ch2_groan`

**Scene heading:** 8:46 a.m.

[LOC: concourse] The barista has her back to the line, steaming milk. A man in a gray puffer is explaining to his phone that he's almost there. A woman ahead of you is balancing two coffees and a tote bag with the concentration of a surgeon.

[LOC: lobby] The lobby is all glass and echo. A security desk, a bank of dead elevators with their doors taped open, a long view of the street. Behind you the escalators carry people up out of the concourse at the speed of a Monday.

The hammer has been quiet for a minute. You notice it the way you notice a clock that has stopped.

Then, under the milk-steam and the voices and the shuffle of two hundred pairs of shoes, a sound.

Low. Long. Not a rumble. A bending.

You've heard it once before. Wednesday night, through the soles of your boots, on Hollis Street.

[ORIGIN: see Appendix A, "Groan"]

Fine gray dust begins to sift from the joint between two ceiling panels, so slowly that you could mistake it for light. At the lobby doors, Vincent has stopped talking to a delivery driver. He is looking up, one hand flat on the door frame, like a man feeling a stove to see if it's on.

The woman with the two coffees looks up at the ceiling because you are.

You have about thirty seconds. Most of the people around you will spend them on Monday.

**Choices**

- `ch2_shout` — "Shout. Loud, flat, no explanation: 'Everybody out. Now.'" → `ch2_first_failure`
- `ch2_move` — "Don't say a word. Take the woman with the coffees by the elbow and start walking her toward the west stairs." → `ch2_first_failure`

*ENGINE: `ch2_opening` = shouted | moved. Shouted: more people are already moving when the ceiling goes, and Vincent hears you. Moved: you are standing next to the woman and the man in the puffer.*

---

## 4 · `ch2_first_failure`

**Scene heading:** 8:47 a.m.

The sound stops being a sound. It becomes a place you're standing in.

Somewhere above you, the east side of Calloway Building sits down.

You feel it in your teeth first, then in the floor, which jumps. Every light in the concourse goes out and comes back as a strobe, red, red, red, and in the red you can see the ceiling over the east escalator hall split from wall to wall in one clean, patient line. Dust rolls down the escalators like something being poured. A slab the size of a dining table drops through the gap onto the coffee kiosk. The barista is screaming. The sound is very small under everything else.

[OPENING: shouted] Because you shouted, a dozen heads turned. A dozen people were already moving when the floor jumped. The rest were not.

[OPENING: moved] Because you moved, you are already holding the woman's elbow when it happens. She has not let go of either coffee. You will think about that later.

Two hundred people discover at the same moment that they are one crowd. It does what crowds do. It lurches toward the doors it knows.

Vincent has the lobby doors braced open with his whole body and his clipboard, and his voice cuts through the dust in the flat register that security guards learn and never use. "West stairs! Not the escalators! West stairs! Walk! Walk! Walk!"

The man in the gray puffer is on one knee, looking at his phone. It is still showing him a map.

You have about thirty seconds, and nobody is going to tell you what to do with them.

**Choices**

- `ch2_run` — "Run. Go with the crowd up the west stairs and out." → `ch2_mattias_stair`
- `ch2_hands` — "Grab the woman with the coffees and the man in the puffer and push them toward the stairs. Hands only." → `ch2_mattias_stair`
- `ch2_power_covered` — [MASK BROUGHT] "Pull your mask on and use it." / [NOT BROUGHT] "Drag your scarf up over your face and use it." → `ch2_mattias_stair`
- `ch2_power_bare` — "There's no time for a mask. Use it, face showing." → `ch2_mattias_stair`

[POWER: first-use lines, see Appendix A, "First use"]

*ENGINE: `ch2_fled` / `ch2_power_use` (none | covered | bare) / `ch2_exposure` (covered = 1, bare = 3). `ch2_held_back` is logged later if the player has power and uses none through M3.*

---

## 5 · `ch2_mattias_stair`

**Scene heading:** 8:51 a.m.

[IF `ch2_fled`] Lakeview Avenue is a hundred people coughing the same cough. The dust has painted all of them the same color, gray from hair to shoes, and you cannot tell the commuters from the lawyers. Sirens are somewhere far off and not getting closer.

[IF not fled] The lobby is a cave with the lights going. The west stair door is open, and people are coming down it in a line that never quite becomes a line. Someone has put a cone on the loose tread of the east escalator, and the cone is on its side, and the escalator is not there anymore.

Then: "Left. Left. Don't look at it. Look at the door."

Mattias Cole comes out of the stairwell with five people in front of him, and he is moving them the way you'd move a flock, with his arms out and his body between them and whatever's behind. The good suit is a rumor. His hair is gray with dust. There's a woman over his shoulder whose name you don't know, a project engineer with a lanyard and one shoe.

He sets her down against the wall as though she were a box that might break and says to nobody, "Medic. Somebody."

Then he sees you.

"Oh, good," he says. "You."

[IF flag `shift_mattias_clapback`] His eyes go over you once, head to foot, and the edge of his mouth does something that on another day would be a smirk. "Save the speech for HR."

"You're early," he says. "Penrose will be thrilled. Sixth floor east, she won't leave Moreau. There's a beam across Moreau's leg and the ceiling's still making up its mind. Two more of ours under a desk. Above that, Yardline's crew was cutting on seven. Nobody's heard anything since the floor went."

He wipes his face with the back of a wrist and makes it worse.

"I tried the beam. It doesn't move for one man. Facade came down on Third, and there are cars under it, and I can hear people in them. I can move a car." He says it flat, like a fact he dislikes. "I can't be in two places. Neither can you. Do the math."

He doesn't wait to see if you do. He puts a hand on the shoulder of the nearest person he's rescued, turns them toward the street, says "*Out,*" and goes through the side door onto Third Street, into the dust, and the dust closes behind him.

You don't see him do anything else. You see the place where he was, and the door still swinging.

You have no way to follow him, and he has made it clear you'd have no reason to.

**Choices**

- `ch2_mattias_defer` — "Nod. 'Go.'" → `ch2_r1_decide`
- `ch2_mattias_mock` — "'Look at you. A hero.'" → `ch2_r1_decide`
- `ch2_mattias_ask` — "'Stay. We need hands in here.'" → `ch2_r1_decide`

[IF `ch2_mattias_ask`] "I need hands out *there*," he says, already moving. "Don't tell me what I need."

[IF `ch2_mattias_mock`] "Look at you," he says back, without turning. "Standing."

*ENGINE: `ch2_mattias_tone` = defer | mock | ask. No hidden-memory record. The player cannot change Mattias's fate in any version of this scene. Round clock: 8:52. `ch2_round` = 1. Undo lock begins at `ch2_r1_decide`.*

---
## 6 · `ch2_r1_decide`

**Scene heading:** 8:52 a.m.

*Undo and reload are locked from this scene through `ch2_r3_result`.*

The building has stopped moving for the moment. This is not the same as stopping.

Everything you can do is in one of three places. You can feel the shape of each one the way you feel a bill you haven't opened.

**The concourse.** The crack over the east escalator hall has stopped talking and started listening. Forty people are still in the hall beneath it, some walking, some not, some holding up their phones. Vincent has the lobby door and a voice. If that ceiling goes, there's nothing between it and them.

**Level six.** Penrose's voice comes down the service stair in pieces, not loud: a manager's voice with the manager taken out of it. "Britney. Britney, look at me."

**Level seven.** Nobody is calling from seven. You've learned in the last five minutes that silent and empty are different things.

You get one minute that counts, then another, then another. You can't hold the numbers in your head, so you hold faces.

[DIVISION: Appendix B, "Read the room"]

**Choices**

- `ch2_r1_a` — "The concourse. Get under the crack and keep it from becoming a ceiling." → `ch2_r1_result`
- `ch2_r1_b` — "Level six. Take the service stair toward Penrose's voice." → `ch2_r1_result`
- `ch2_r1_c` — "Level seven. Nobody is calling from seven, and that is not the same as nobody being there." → `ch2_c_vow` (first entry), otherwise `ch2_r1_result`
- `ch2_r1_stay` — "Stay out. Pull people off the sidewalk and keep them away from the building." → `ch2_r1_result`

*ENGINE: `ch2_round` = 1. Each zone choice has a base label and, where the origin or division fits the zone, one extra variant carrying the Signature or division bonus (Appendix A and B). Signature variants are never flagged on screen. `ch2_r1_stay` is the civilian path: it earns no zone progress and sets `ch2_held_back` if the player has used no power so far.*

---

## 7 · `ch2_r1_result`

**Scene heading:** 8:52–8:54 a.m.

### If A (concourse)

You go to the crack, not away from it.

Forty-odd people are standing in a hall they have decided is safe because they're in it. You put your back to the east escalator hall and say the only sentence that works on a crowd. "Walk. Don't run. West stairs. Walk." Then you say it again to the man in the gray puffer, personally, because crowds are made of men in puffers.

[POWER: none] The kiosk's steel shutter is lying where the slab left it. You and a transit cop drag it across the worst of the gap, push a luggage cart underneath, and wedge both with a bench. It won't hold a ceiling. It might hold a second.

[POWER: covered or bare] You do what your power does. The ceiling doesn't stop falling. It falls slower.

[SIG used: Appendix A, "Signature A"]

[DIVISION: Appendix B, "Signature bonus", if Security Desk or Comms]

Vincent passes people through the lobby doors like a bouncer who loves everyone. Thirty. Thirty-five. The hall thins to a handful, and the crack above it hasn't grown. It's thinking.

"Thought you were early," Vincent says, hauling a woman through by her coat. "Not insane."

### If B (level six)

The service stair is a throat of poured concrete and dust. At six, the corridor is a lean-to. Behind a wall of frosted glass the conference room is intact, a pale Monday, the screen still holding a slide: ATLAS ENERGY / CALLOWAY MICROGRID / PHASE ONE. Past it, where the office was, there isn't an office. There is a slope.

Jessica Penrose is on her knees in the rubble with both hands pressed to Britney Moreau's thigh, her blazer dark to the wrist. She doesn't look up.

"You're early," she says, as if logging it for a file.

A beam the width of a door lies across Britney's leg. Britney is conscious and furious about it. "I'm *fine*," she says. "Penrose, go. You're bleeding on my — it's a nice rug."

"Cole tried the beam," Penrose says to you. "He said he'd send someone. He sent you." Her voice cracks on *you* and she covers it with a cough.

[POWER: none] You take Penrose's scarf and Britney's belt and do the thing you learned from a poster and a weekend: pressure first, then the line, then the lean of the beam. The man under the desk is awake. You get him out. The woman beside him isn't talking yet. The beam you leave. Nothing on this floor can lift it, and you're not going to find out the hard way.

[POWER: covered or bare] You take the weight of the beam off Britney's leg for as long as you can hold it, and Penrose pulls her clear with a sound you'd rather not have heard. The man under the desk is next. The woman beside him still isn't talking.

[SIG used: Appendix A, "Signature B"]

[DIVISION: Health & Safety] You triage out loud, the way you were trained, without hearing yourself do it: *airway, bleeding, can walk.* Penrose stops fighting you somewhere in the middle of it.

By the time you straighten, the floor is moving the way a boat moves.

### If C (level seven)

*Resolved after `ch2_c_vow` with the triage rule it set.*

[TRIAGE: heavy] The girder over Dale takes everything you have. [POWER: none] You use the crew's own bottle jack, a length of rebar and Hector's voice for leverage, counting out loud in a language you don't speak, and Dale comes out in one long ugly moment and sits against the wall with his radio in his lap, gray to the lips.

[POWER: covered or bare] You take the girder's weight the way you'd take a heavy door from someone, and Dale slides out from under it with his radio in both hands.

"Not bad," he says. "Not bad."

The other five are where you left them. Hector watches you with an expression you will remember.

[TRIAGE: many] Teo comes out first. He isn't hurt, only cut off by a partition, and he is shaking so hard his hard hat rattles. Pete Navarro next. Then you're out of minutes. Behind you Dale says, very quietly, "Go on. Take the ones who'll walk." He means it. It doesn't help.

[SIG used: Appendix A, "Signature C"]

### If Stay

You stay on the sidewalk. You pull a man out of a taxi on Third with the door crushed in around him, and then a woman, and then you're holding a stranger's coffee for her while she screams at a phone. It's work. It is actually work. Above you, the building keeps making noises like a throat.

[IF the player has a power] You are the only one on the street who could do something about the sounds. You pull another man out of a car.

**Continue** → `ch2_r2_escalation` (or `ch2_c_vow` if C was chosen for the first time, then returns here)

*ENGINE: `ch2_a_ap`, `ch2_b_ap`, `ch2_c_ap` accumulate (placeholders per plan §6.2). `ch2_c_out` lists who is out. Memory: `ch2_vow_crew` set in `ch2_c_vow` if the vow was made.*

---

## 8 · `ch2_c_vow`

**Scene heading:** Level 7, 8:53 a.m.

Seven is where the building stopped lying.

The floor is a ramp. Where the east wall was there is a view of Third Street through a hole with rebar teeth, and cold coming through it. The saw-cut girders lie where they fell, bright steel at the ends, the cuts still clean enough to smell the cutting oil.

Nobody is shouting. You learn why in about four seconds. "Quiet," a man is saying, in the kind of voice that carries because it doesn't try to. "Everybody stay quiet. A voice is a load. Don't move the dust."

Hector Lund is mid-forties, with a face like a closed door and both legs under a slab of floor from the knee. He's giving orders to people who can't move, because it's the only job left.

There are six of them. Dale Whitcomb is pinned beneath a transfer girder on the far side with his eyes open, a radio on his chest that he holds in both hands like a rosary. Teo Marrero is twenty-two and uninjured, cut off behind a collapsed partition, and he is looking at you with the whole of his face. Three more, Luis Ferreira, Andre Boyd, Pete Navarro, are caught in places that look survivable if nobody breathes wrong.

Dale speaks first. His voice is a clean, level voice, a superintendent's. "Revision three," he says. "Somebody tell them it was revision three." Then, to Hector, quietly: "Don't let it be the kid."

Hector doesn't answer. He looks at you.

"You're not fire department," he says. "You can't lift everything. I'd like you to know I know that." He breathes once through his nose. "Pick."

"You're coming back," Teo says. It isn't a question. It's a boy trying to make it one.

**Choices**

- `ch2_vow_heavy_yes` — "'Dale first. Then Hector. I'm coming back for all of you.'" → `ch2_r{round}_result`
- `ch2_novow_heavy` — "Say nothing. Go to Dale and start lifting." → `ch2_r{round}_result`
- `ch2_vow_many_yes` — "'Teo, you're with me. Then the rest. I'm coming back for all of you.'" → `ch2_r{round}_result`
- `ch2_novow_many` — "Say nothing. Go to Teo and Pete and start moving." → `ch2_r{round}_result`

*ENGINE: `ch2_triage` = heavy | many; `ch2_vowed` = true | false. Memory `ch2_vow_crew` (vow, witnessed) if vowed. `ch2_vow_broken` (betrayal, witnessed) is written later if the player spends a later round anywhere but C after vowing and C is not finished. `ch2_crew_triage` (mercy, witnessed) records the rule.*

---

## 9 · `ch2_r2_escalation`

**Scene heading:** 8:54 a.m.

The sirens finally arrive. Lakeview Avenue fills with red.

Fairfield Fire & Rescue comes in the way they were taught: fast, loud, all at once. Engine 4, Ladder 2, Rescue 1, a battalion buggy with its door still swinging. A woman in a white helmet climbs out of it with a megaphone in one hand and a radio in the other, looks at Calloway Building for exactly as long as she can afford, and makes a decision you can see she doesn't like.

Chief Loretta Banks is fifty-five, and has the face of someone who has already attended this funeral in her head.

[IF A done in round 1] Her people are walking into a concourse that's already moving. She gives you one second of arithmetic as she passes. "Whoever did that," she says, to nobody, "thank you."

[IF A not touched in round 1] Her people stop at the lobby doors. Through the glass, the hall is still full, and the crack over the east escalator hall is still deciding. Banks puts the megaphone to her mouth. "Out. All of you. *Out.*"

"All personnel withdraw," she says, and the megaphone makes it flat and clean. "Calloway is structurally unsound. Nobody enters. Nobody. Civilians to the Lakeview cordon. Firefighters to the perimeter."

She says it twice. She says it like she's reading it, because she's been told to read it. Then, lower, to the lieutenant beside her, not meant for you: "I've got eleven people and one building that's still moving. I'm not trading eleven for forty."

She isn't wrong. That's what makes it hard.

Above you, the east side lets out a second, smaller breath. A slab the size of a car comes off the sixth floor and lands on Third Street, and the street shakes like a dropped tray. People scream, and the scream is almost a relief, because it means they're still there to do it.

[IF exposure > 0] Somewhere behind the cordon, a camera operator swings a lens toward whatever it was you did a minute ago.

**Continue** → `ch2_r2_decide`

*ENGINE: `ch2_round` = 2. FD adds 0.5 to Zone A only if the player put at least 0.5 into A in round 1. Otherwise Banks pulls her people back from the concourse.*

---

## 10 · `ch2_r2_decide`

**Scene heading:** 8:55 a.m.

Banks has given an order, and the order is reasonable. Behind it there are people. You can hear them if you stop breathing.

[DIVISION: Legal & Compliance] You know the permit. Section 4.2 gives LDI's authorized representatives emergency access to the site "at their own risk." You are, as of this morning, an authorized representative.

[DIVISION: Communications & PR] You know what a cordon is, and who it's for. Banks will give a person with a clipboard and a press badge exactly one warning, and it will sound like two.

**Choices**

- `ch2_r2_comply` — "Obey. Step back to the cordon and give Banks everything you know about this building." → `ch2_r2_result`
- `ch2_r2_a` — "Go back to the concourse." → `ch2_r2_result`
- `ch2_r2_b` — "Go back up to six. Penrose is still holding on." → `ch2_r2_result`
- `ch2_r2_c` — "Go back to seven." [IF vowed] "Go back to seven. You said you would." → `ch2_r2_result`
- [DIVISION: Legal & Compliance] `ch2_r2_legal` — "Invoke the permit's emergency-access clause and go in as LDI's authorized representative." → `ch2_r2_result` (zone chosen in the next line)
- `ch2_r2_stay` — "Stay out. Keep pulling people off the sidewalk." → `ch2_r2_result`

*ENGINE: going in against Banks's order writes `ch2_fd_defied` (defiance, rumored, channel precinct) unless sanctioned (Legal's clause, or a succeeded persuasion by Comms). `ch2_r2_comply` earns no zone progress this round but gives Banks the building's sequence and a cleaner record; it adds the 0.5 FD bonus to A even if the player skipped A in round 1, and makes the later cordon scenes friendlier.*

---

## 11 · `ch2_r2_result`

**Scene heading:** 8:55–8:58 a.m.

### If Comply

You step back to the cordon and tell Banks what you know.

[DIVISION: Systems & Engineering Analyst] You give her the sequence, in order, out loud. Seven carries eight. The transfer girder is the thing that's keeping eight off six. If the girder on seven lets go, six goes. She writes it on her glove. She writes it as though she's being handed something.

[DIVISION: other] You give her what you have. It's less than you'd like and more than anyone else standing here.

"Good," Banks says. Her eyes are on the building. "Now stay."

You stay. You stand where you were told to stand, behind a yellow ribbon that's mostly an idea. If you stop breathing, you can hear a voice from seven. One voice. Then not even that.

### If A

[IF A done] The concourse is empty. Banks's people have it. You've spent a minute on a finished job. You don't know that until you're standing in it, looking at your own footprints.

[IF A not done] You go back into the hall with the firefighters behind you. The crack over the escalators has opened a hand's width since you left. You do the job twice as fast. When the last person is through the lobby doors, the ceiling sighs, and you go out after them.

### If B

[IF B visited in round 1] Penrose has not moved. She has Britney's head in her lap, and her blazer is somebody else's blood to the elbow. The woman who wasn't talking is talking: she's asking for her mother. You do the second beam. You do the third thing, the one nobody tells you about, which is to look at Penrose and say, "I've got her. Go."

"No," Penrose says. She doesn't raise her voice. "I'm not going to be a person who left."

[IF B not visited in round 1] Britney has stopped being furious. That's the first thing you notice. She's gray and quiet, and Penrose's hands are the only thing between her and the floor.

[SIG used: Appendix A, "Signature B"]

### If C

[TRIAGE: heavy] Hector comes out with a sound you'll hear again at three in the morning. He can't walk. He doesn't ask you to carry him. You carry him. He says, into your shoulder, "My daughter's twelve." You say you know. You don't.

[TRIAGE: many] Luis and Andre come out together, supporting each other like men leaving a bar. You get them to the stair. Behind you, Hector says, calmly, "Go back." Not to you. To the dark where the others are.

[SIG used: Appendix A, "Signature C"]

[IF vowed and not in C this round] *You said you were coming back.* That's all the text says. It's enough.

**Continue** → `ch2_metanite`

*ENGINE: `ch2_round` = 2 results written. Zone C extraction follows the triage rule: heavy = Dale (R1), Hector (R2), then Teo/Luis/Andre/Pete; many = Teo+Pete (R1), Luis+Andre (R2), then Hector/Dale.*

---

## 12 · `ch2_metanite`

**Scene heading:** 8:56 a.m.

He arrives the way weather arrives.

First the sound, a hard round thud the air makes when something moves through it faster than it was asked to. Then the helicopters, three of them, in newsroom colors, swinging in over Third Street as if they'd been waiting. Then he is simply there on Lakeview Avenue, and everyone has stopped looking at the building.

The light on him belongs to someone else's day. He is tall in a way that photographs well. When he speaks, his voice is amplified by nothing at all and reaches the cordon anyway.

"Folks! Everybody stay calm. Metanite's here."

Banks is already walking toward him. "Metanite, the structure is—"

"I read the structure from the air, Chief." He doesn't look at her. He looks at the cameras. "Sixth floor, east wing. That's where the people are."

"Six, and seven—"

"Six is where the cameras are," he says, and smiles at one of them. "I'll take six."

He lifts. Not toward six. Not yet. He circles the building once for the cameras, a long slow loop with his arms out, and the cameras love it, and the loop takes two minutes you do not have.

Seven is the floor with no windows.

He passes within a few feet of where you are, close enough to feel the displaced air in your chest.

**Choices**

- `ch2_metanite_ask` — "Say it to his face. 'There's a crew on seven. Nobody can see them from the street.'" → `ch2_r3_decide`
- `ch2_metanite_challenge` — "'You're going where the cameras are. The people who are dying aren't there.'" → `ch2_r3_decide`
- `ch2_metanite_ignore` — "Don't waste the breath. Go back in." → `ch2_r3_decide`

### If you ask

[PERSONALITY: arrogant or impulsive] You say what he wants to hear: that seven is the hard one, and the hard one is the one that gets remembered.

[PERSONALITY: humble or cautious] You say *please*. You say it like you mean it, and it isn't a thing you're used to saying to a man in a cape.

[PERSUADED] He stops mid-air and tastes it. "Seven," he says. "On camera."

"On camera."

"Say my name when they ask who sent you." He is already moving. "And you're welcome in advance."

[FAILED] He laughs, genuinely, a warm broadcast laugh. "Seven? You want me to dig, friend. I don't dig." And he goes to six.

### If you challenge

[IF on camera] He doesn't answer. His smile doesn't move. It just stops being for you.

[IF not on camera] He glances down at you, and for half a second there is a person in there who is tired of being looked at. Then it's gone. "You can say that to the cameras after," he says, and goes to six.

### If you ignore

He's already a star in the air above the east wing. You turn and run for the lobby.

*ENGINE: `ch2_metanite_ask` writes `ch2_metanite_cooperated` (loyalty, witnessed) if persuaded. `ch2_metanite_challenge` writes `ch2_metanite_challenged` (defiance, witnessed if on camera). Persuaded: Metanite commits to Zone C at 9:01, adds 1.0 to C, and does not add 1.0 to B. Not persuaded: he commits to B at 9:01. In both cases he commits at round 3, not earlier. Metanite refers to everyone as "folks" or "friend." He never uses a name for a stranger and never meets the player's eyes.*

---

## 13 · `ch2_r3_decide`

**Scene heading:** 9:01 a.m.

Five minutes and a few seconds ago the building sat down. Now it's thinking about lying down.

You can feel it in your soles, the way you felt Hollis. [DIVISION: Systems & Engineering Analyst] You know the order it will happen in. Seven goes first. Then six. The concourse last, and it will be quick.

[IF A done] Through the lobby doors, the escalator hall is empty and dark.

[IF A not done] Through the lobby doors you can see the crack over the escalator hall. It is wider. A handful of people inside it aren't moving, because they're filming.

Above you, the east side of the building makes one long, low sound.

**Choices**

- `ch2_r3_a` — "The concourse. One more push." → `ch2_r3_carry`
- `ch2_r3_b` — "Level six." → `ch2_r3_carry`
- `ch2_r3_c` — "Level seven." → `ch2_r3_carry`
- `ch2_r3_leave` — "Get out. Get yourself out and stay out." → `ch2_r3_result`

*ENGINE: `ch2_round` = 3. The Zone A failure happens at the start of this scene if A was not finished: ±14 commuters and Vincent die. `ch2_r3_leave` is the civilian-exit path; writes `ch2_held_back` (secret, uneasy) if the player has a power and used none, and `ch2_vow_broken` if vowed and C is unfinished.*

---

## 14 · `ch2_r3_carry`

**Scene heading:** 9:03 a.m.

The building starts a sentence it isn't going to finish.

You have enough left for one more carry. You always did. That's what they'll say later, the people who weren't here. The hard part is that you know exactly who it won't be.

*(Shown only for the zone you chose, and only for people still there.)*

### Zone C

- `ch2_carry_dale` — [IF Dale remains] Dale has the radio against his chest and his eyes shut. "Take the kid," he says. "I've had a long time to think about it." → `ch2_r3_result`
- `ch2_carry_hector` — [IF Hector remains] Hector has stopped giving orders. "Take whoever you can lift," he says. "I won't be the reason." → `ch2_r3_result`
- `ch2_carry_teo` — [IF Teo remains] Teo says nothing. He has his hands out like a person trying to hold the door shut. → `ch2_r3_result`
- `ch2_carry_pair` — [IF Luis and Andre remain] Luis and Andre are holding on to each other and to the same pipe. → `ch2_r3_result`
- `ch2_carry_pete` — [IF Pete remains] Pete Navarro has stopped talking about his truck. → `ch2_r3_result`

### Zone B

- `ch2_carry_britney` — [IF Britney remains] Britney's eyes are open. She is trying to say something about a rug.
- `ch2_carry_penrose` — [IF Penrose remains] Penrose has Britney's head in her lap and the look of someone who made up her mind a long time ago.

### Zone A

- `ch2_carry_hall` — [IF A not done] The six people nearest the east hall, still filming. → `ch2_r3_result`
- `ch2_carry_vincent` — [IF Vincent remains] Vincent has the door, and the door has him.

*ENGINE: The last carry resolves with the player's remaining AP, so it is a chosen person, not an automatic one. The carried person survives the final failure. `ch2_crew_triage` (mercy, witnessed) records the carry. If nobody remains in the chosen zone, the carry is replaced by a short walk out.*

---

## 15 · `ch2_r3_result`

**Scene heading:** 9:04 a.m.

Calloway Building finishes its sentence.

It isn't an explosion. You'd know what to do with an explosion. It's a long, quiet, unhurried sound, like a very large animal lying down, and the street fills with gray and stays full.

[POWER: none] You come out of the building the way people come out of buildings: by being lucky and by not looking back.

[POWER: covered or bare] You come out of the building on the last second of your own strength, carrying what you can carry.

### The concourse

[A done] The ceiling comes down on an empty hall. Vincent Monroe is on the sidewalk with his vest torn, counting heads on a clipboard with a pen that doesn't work. He's doing it anyway. "Thirty-six," he says. "Thirty-seven." He's not talking to you.

[A not done] The ceiling over the east escalator hall comes down at 9:01 and the sound the lobby doors make is something you'll carry. Vincent had the doors. He still had the doors when the ceiling went. You'll learn the number later: fourteen, and him. For now you know the noise the frame made.

### Level six

[B satisfied] Penrose comes out with Britney in a fireman's carry, the way you carry someone you refuse to put down. Britney is swearing. Penrose is not talking at all.

[Britney lost] Britney Moreau's hand is warm and then it isn't. Penrose doesn't let go for a long time. She comes out because someone makes her.

[Penrose lost] Penrose would not leave. She said so, and meant it. You'll hear later that she was still holding on when the floor went.

[Staff lost] One of the two staff you found on six isn't among them.

### Level seven

*One line per person. Choose the version that matches who is out.*

[Dale out] Dale Whitcomb is out, gray and shaking, with his radio. [Dale lost] Dale is not. The radio is. It's on the street, in pieces, in the dust.

[Hector out] Hector Lund is out and swearing at a paramedic in two languages. [Hector lost] Hector is not out. His crew will tell you for the rest of their lives that his last order was quiet.

[Teo out] Teo Marrero is out, in the arms of a firefighter, shaking so hard his hard hat is still rattling. [Teo lost] Teo is not. You hear his name once more, from a man on the street.

[Luis out / Andre out / Pete out] Out. Coughing. [Luis, Andre or Pete lost] Not out. Their names will be on a list by noon.

[IF Metanite persuaded] Seven comes apart like paper. Light pours in through a hole you didn't make, onto a crew that has been in the dark for nine minutes. Hector looks up and says, "Well. That's one way to open a door." The cameras get all of it.

[IF Metanite on six] A figure in the east wing, six floors up, lifts a section of ceiling like a man holding a door. The cameras get all of it.

The street makes a sound you'll hear for a long time. It isn't screaming. It's the sound of screaming not happening, a few hundred people holding the same breath.

You are alive. You are standing on Lakeview Avenue in a world that is a different color.

**Continue** → `ch2_cordon_fd`

*ENGINE: Undo unlocks. Autosave overwrites. `ch2_rescue_tally` computed silently (not shown): who is out, who is lost, deaths in A, Metanite's commit, `ch2_exposure`, `ch2_fd_defied`, `ch2_vow_broken`. Memory written here: `ch2_vincent_door`, `ch2_dale_fate`, `ch2_crew_triage`, `ch2_held_back`, `ch2_vow_broken` (as applicable).*

---
## 16 · `ch2_cordon_fd`

**Scene heading:** 9:10 a.m., Lakeview Avenue

Someone has put a blanket over your shoulders. You don't remember who.

The cordon is a line of yellow tape across a street that stopped being a street. Behind it Calloway Building is a gray hill with a few floors still sticking out of it like the ribs of something. The dust is settling in layers, finest last, and it makes everything look like it's been through an old photograph.

Fire & Rescue is counting. You can see it in how they stand.

[BRIAN lives in Fairfield and is on shift] "Hey. Hey. Look at me."

Brian is on your arm with a penlight, the way he's been on your arm since long before he was a paramedic. He checks one pupil, then the other. [IF `ch2_exposure` = 3] His eyes stay on your face a second longer than the job requires. He doesn't say what he's thinking. "Sit down," he says. "You're bleeding." You didn't know.

[IF covered] He looks at the scarf you have in your hand, then at you, and doesn't ask.

[IF the player went in no deeper than the concourse] He just checks you and says "Breathe," twice, in a voice that has been practicing for this day for years.

[BRIAN not available] A medic you've never met takes your wrist. *Dani Kwan*, her badge says. She counts to fifteen against her watch and looks at your hands. "You went in," she says. It isn't a question.

Chief Loretta Banks comes down the line with a glove covered in numbers. She stops in front of you.

[IF the player obeyed her order in round 2] "You're the one who gave me the sequence," she says. "It was right." That is all the thanks she has, and she means every word.

[IF the player defied her order] "You went past a lieutenant and a tape," she says. "I'll have you cited." She looks at your face. "After I count."

"All eleven of mine are out," Banks says. "Forty-one civilians out. Seven I'm still looking for." She says it as though she has already forgiven herself for being wrong. "Tell me about the building."

**Choices**

- `ch2_fd_tell_all` — "Tell her everything. The shoring revision, the cut on seven, the date it was signed." → `ch2_cordon_metanite`
- `ch2_fd_tell_saw` — "Tell her what you saw. Nothing about LDI." → `ch2_cordon_metanite`
- `ch2_fd_silent` — "Say nothing. Let Brian do the talking." → `ch2_cordon_metanite`

[IF `ch2_fd_tell_all`] She writes it on her glove. When you reach "revision three" she stops, looks up, and says, very quietly, "Say that again." You say it again.

[IF `ch2_fd_tell_saw`] "Okay," Banks says. She writes it on her glove. She'll know what she didn't ask, and so will you.

*ENGINE: `ch2_told_banks` = all | saw | silent. Memory `ch2_brian_cordon` (family_bond, witnessed) written if Brian is on scene. `ch2_fd_tell_all` raises the chance that the revision is on record by Ch 4.*

---

## 17 · `ch2_cordon_metanite`

**Scene heading:** 9:15 a.m.

The cameras have a place they like, and Metanite is standing in it.

He's at the end of the cordon, on a slab of broken concrete someone has cleared for him, with dust on his shoulders, and the dust looks good on him. A reporter holds a mic up to him from a polite distance. Six more lenses behind her. He's got the voice in order.

"We lost people today," he says. "I want to be honest about that. I couldn't save everybody. Nobody could." He lets it sit. He is very good. "But there are twelve families in Fairfield tonight who aren't going to get a phone call, because some of us decided not to stand behind a line."

The word *decided* doesn't sit right. Banks's eyes, forty feet away, move.

[IF `ch2_exposure` > 0] "And to those who ran toward the fire," he adds, as if he has just remembered you exist, "whoever you are, I saw you. Thank you."

You can feel the lenses decide whether you're worth it.

[IF the player persuaded him toward C] "And a special thanks," he adds, with a half-turn, "to the individual who pointed me where I was needed."

**Choices**

- `ch2_cm_stay` — "Stay out of frame." → `ch2_cordon_press`
- `ch2_cm_step` — "Step into the light. Let the cameras find you." → `ch2_cordon_press`
- `ch2_cm_correct` — "Say it loud enough for the lenses. 'Not all of them. Somebody tell them about seven.'" → `ch2_cordon_press`

[IF `ch2_cm_correct`] He does not stop smiling. A reporter swings her mic toward you with the speed of someone who has just been handed a different story. Metanite's eyes pass over you once, the way a hand passes over a light switch. "Folks, we're all emotional," he says, to all of them and none. At 9:20 he lifts off, trailing three helicopters and a long note of applause that has nowhere to go.

*ENGINE: `ch2_cm_step`: `ch2_exposure` = max(exposure, 2); `ch2_cm_correct`: writes `ch2_metanite_challenged` (defiance, witnessed on camera) if not written. Metanite never learns who the player is in any branch. Dust anonymizes everyone on Lakeview Avenue; nobody is recognized unless a named character already knows them.*

---

## 18 · `ch2_cordon_press`

**Scene heading:** 9:25 a.m.

The reporter finds you in under two minutes.

Her name is Priya Anand, according to the mic flag: WFFC CHANNEL 6. She's thirty and in a good coat that is now the same color as everything else. She has a cameraman at her shoulder and the particular, hungry courtesy of a person with eleven minutes until the hour.

"Excuse me. I'm told you went in."

"Everyone says that," you say.

"Everyone's right." She has a notebook as well as a mic, which tells you something about her. "A man from the crew on seven, Hector Lund's crew, is saying someone came for them. He doesn't have a name. He says he doesn't care." She angles the mic down, a courtesy. "What do I call you?"

The camera has a small red light. It isn't looking at you yet. It could.

[IF `ch2_exposure` = 3] You already know what the camera knows. It has your face from nine different angles, in the lobby, on the sidewalk, in the dust.

**Choices**

- `ch2_press_alias` — "'{ALIAS}.'" → `ch2_cordon_mattias`
- `ch2_press_none` — "'No name. Write that you were helped.'" → `ch2_cordon_mattias`
- `ch2_press_face` — "Give your own name. Look into the lens." → `ch2_cordon_mattias`

[IF `ch2_press_alias`] "{ALIAS}," Priya repeats, writing it down. "Spelled how?" You spell it. She writes it twice.

[IF `ch2_press_none`] She looks at you for a moment, and then she crosses something out. "Okay," she says. "Somebody helped." It reads like a headline. It is.

[IF `ch2_press_face`] Her mic hand doesn't move. The cameraman's does. "Thank you," Priya says, and means something you can't read.

*ENGINE: `ch2_exposure`: alias = 2, none = max(1, current), face = 3. This number is read by Chapter 4's headline logic. `ch2_press_face` also writes a rumor entry on channel `news`.*

---

## 19 · `ch2_cordon_mattias`

**Scene heading:** 9:35 a.m., the ambulances

Mattias Cole is sitting on the bumper of an ambulance with a silver blanket around his shoulders, a paper cup of water he isn't drinking, and a butterfly bandage over one eyebrow that a paramedic has applied while being told, in a flat voice, that this isn't necessary.

You almost don't recognize him with his face still. It's the first time you've seen him without something to say.

[IF Penrose is alive] Penrose is standing three feet from him. She isn't touching him. She's close enough to.

"He got us out of the stair," she says to you, without looking at him. "All of us who could walk. Then he went around to Third to dig." She says it as though reading it off a card she isn't sure she believes. "I didn't know he could."

"Facade came down on a row of cars," Mattias says to the cup. "A Honda was folded. I was under it for a while." A short breath. "Somebody dug me out. Metanite, apparently."

Penrose says nothing.

"Showed off the whole time," Mattias adds. "I'd shake his hand." He says it as someone says *I'd pay my taxes*.

[TONE: defer] He looks up. "You listened," he says. "Don't let it go to your head."

[TONE: mock] "Look who's standing," he says, and it's almost the same joke, and it doesn't land the way it did at 8:51.

[TONE: ask] "I told you not to tell me what I need," he says. A pause. "I needed it, though."

[IF Britney is alive] "Moreau?" he says, too quickly.

"She's alive."

He nods once. He looks at the cup for a long time.

[IF Britney is lost] "Moreau?" he says.

You don't have to say it. He looks at the cup. His jaw does something you'll remember, a small hard motion, like a man swallowing a coin. He doesn't say anything else.

[IF Penrose is alive] "You were early," Penrose says to you. It is the sentence she's said to you every morning for a year, and this time it is not a complaint. She walks away before you can answer.

**Choices**

- `ch2_mattias_sit` — "Sit down on the bumper next to him. Say nothing." → `ch2_cordon_uha`
- `ch2_mattias_leave` — "Leave him alone." → `ch2_cordon_uha`

*ENGINE: `ch2_mattias_tone` updates: sit = respect, leave = unchanged. No hidden-memory record. Mattias and Metanite never share a frame in this scene or the previous one. Do not describe Mattias's hands, voice rhythm, or posture in ways that echo `ch2_cordon_metanite`. The cover story ("under a Honda on Third, dug out by Metanite") comes from Mattias and is corroborated only by Penrose's account of what she heard.*

---

## 20 · `ch2_cordon_uha`

**Scene heading:** 9:40 a.m.

Forty minutes out of Chicago, give or take. Fairfield has always known the number. They are finally here.

Two black SUVs, a long gray van with no markings, and a drone the size of a dinner plate that hangs at the building's edge looking at it. The people who get out wear gray, not uniform, with the Alliance's quiet badge at the collar and the hands of people who are never in a hurry.

The man in front is about forty, with a neat jaw and a manner like a pleasant lawyer. His name tag reads RIEDER, UHA RAPID RESPONSE. He has a clipboard of his own.

He doesn't go to the survivors. He doesn't go to the ambulances. He doesn't go to the fire chief, who has just spent three hours of her life in this street. He crosses the cordon with two colleagues and a case the size of a suitcase and walks straight toward the building's ninth floor.

"Thank you for your patience," he says to the nearest firefighter, with real courtesy. "We'll take it from here."

The firefighter says, "Forty minutes ago."

Rieder stops for the length of one breath. "I know," he says. Then he goes in.

[IF the player's prologue loss was `collateral_frozenstar_meltdown`] You know exactly what a late Alliance sounds like. It's the sound of a door that opens after the thing has already happened. Your jaw sets before you know it.

[IF `ch2_exposure` > 0] An analyst peels off from the group, a young woman with a tablet and a polite, unreadable face. "We'd like to speak with the individuals who assisted," she says, a little louder than she needs to. "Voluntarily. We're not asking anyone to register. We're asking to talk."

**Choices**

- `ch2_uha_talk` — "Give her your alias and one fact." → `ch2_cordon_halloway`
- `ch2_uha_decline` — "Decline. You've said what you'll say." → `ch2_cordon_halloway`
- `ch2_uha_watch` — "Watch them go to the ninth floor and say nothing." → `ch2_cordon_halloway`

*ENGINE: `uhaPerception`: talk = hero or vigilante (by `trueAlignment`); decline = unknown; watch = unknown, plus a private flag `ch2_saw_uha_priorities`. Rieder never learns who the player is in any branch. UHA secures level nine before any search for the missing on seven, which is the fourth Act I clue (plan §4).*

---

## 21 · `ch2_cordon_halloway`

**Scene heading:** 10:15 a.m.

Detective Nora Halloway has the look of a woman who has been awake since a different morning.

She stands at the cordon in the same worn wool coat, a paper cup in each hand, and holds one out to you without a word. It's black coffee, and it's very bad, and it's the best thing you've had all day.

[CH1: trusted the duffel] "Duffel's still in evidence," she says. "I haven't forgotten how that went. I'm still not sure I understood it." She sips. "You and I are going to have a better conversation than most people in this street."

[CH1: street split] "I'm still working out what you are," she says. "I do know what you did on East Rail. And I know what you did here." It's neither an accusation nor a compliment.

[CH1: cash stolen] "Somebody took what was in that duffel," she says flatly, "and I haven't stopped thinking about it. We'll talk about that later." She looks at the wreck. "Today, I have a different problem."

[CH1: mind fogged] "I lost an hour of a Thursday," she says. She says it lightly, like a woman describing weather. "I don't like losing hours. I'm still working out what to do about that." She looks at you. "Not today."

She looks at the building for a long time.

"A transfer girder was cut at eight-thirty on a Monday," Halloway says. "Somebody had to decide to do that. Somebody had to sign a piece of paper that said it was fine." She drinks her coffee. "I've been a cop for nineteen years. I've never seen a building fall down by itself."

[IF Dale is alive] "The site superintendent is in the second ambulance," she adds. "He's been asking for whoever pulled him out of seven." She gives you a flat look. "He doesn't want to talk to me."

[IF Dale is lost] "The one person who could have told me what that paper said is under that," she says. "I'll have to find out the long way."

"Anything you'd like to tell me?"

**Choices**

- `ch2_hall_trust` — "Tell her. Revision three, the cut, the radio, the whole thing." → `ch2_cordon_ldi`
- `ch2_hall_half` — "Tell her it looked like an accident." → `ch2_cordon_ldi`
- `ch2_hall_none` — "Tell her nothing." → `ch2_cordon_ldi`

[IF Dale alive, any choice] On your way to the next scene, you pass the second ambulance. Dale Whitcomb is sitting up on the gurney with his radio in his lap. He doesn't look at you. "If you want to burn them," he says to the radio, "you'll need me alive. I'm not saying I'll talk." He doesn't say anything else.

*ENGINE: `ch2_hall_trust` writes `ch2_dale_fate` (mercy, witnessed) if Dale is alive, and raises the chance that Halloway's forensics get the revision. `ch2_hall_half` writes `ch2_ldi_statement` (coverup, secret) if not already written. `ch2_hall_none` writes nothing. Dale's line sets the flag `ch2_dale_offer` for the Take path.*

---

## 22 · `ch2_cordon_ldi`

**Scene heading:** 11:00 a.m., the lobby of the Lakeview Plaza Hotel

LDI has taken over a hotel lobby across the street.

It happened fast. There's a long folding table, two LDI banners on stands, a coffee urn nobody wants, and a small crowd of people in dust-colored business clothes holding paper cups and looking at their phones. They're staff. They are the people who would have been in the walkthrough.

[IF Penrose is alive] Penrose is there, in a cardigan someone has lent her, with her hands wrapped around a cup she doesn't drink from.

Harlan Pierce stands behind the table. Fifty-eight, in a suit that has stayed clean in a way that feels like a position. He has the soft, certain voice of someone who has been in the room where things are decided. He shakes every hand and holds each one a half second long.

"We're so sorry," he says. "We're going to take care of everyone here." He means it in the way a company means things. "I want you to know that LDI's priority is its people."

The sheet he slides across the table is a single page on LDI letterhead. STATEMENT OF NO PRIOR KNOWLEDGE. It is two sentences long. The second sentence says that you had no knowledge of any structural concern at the Calloway site before this morning.

"Payroll's frozen for the review," Pierce adds, gently, as if it were weather. "That's standard. The sign-off is the first step to unfreeze it. It's a formality." He lets the word sit. "It protects you."

[DIVISION: Systems & Engineering Analyst] Your initials are on a comment in a review queue. The sheet says you never saw it.

[DIVISION: Legal & Compliance] You stamped revision three for filing. The sheet says you never saw it.

[DIVISION: Communications & PR] You wrote *No structural concerns have been identified at any stage of the Calloway program.* The sheet says you had no reason to doubt it.

[DIVISION: Health & Safety] You refused to sign the toolbox talk twice. The sheet says you had no concerns.

[DIVISION: Corporate Security Desk] You noticed the fire-watch log. The sheet says you saw nothing.

[DIVISION: Risk & Asset Protection] You watched the score drop. The sheet says you never saw a score.

**Choices**

- `ch2_ldi_sign` — "Sign. It's one line, and everyone else already did." → `ch2_hollis_tag`
- `ch2_ldi_refuse` — "Push the sheet back across the table. 'I'm not signing that.'" → `ch2_hollis_tag`
- `ch2_ldi_leak` — "Photograph the sheet and Pierce's cover note. Then sign nothing." → `ch2_hollis_tag`
- `ch2_ldi_leverage` — [IF Dale alive and intent is take or trust_no_one] "Take the sheet. Don't sign. Tell Pierce you'll think about it, and let him wonder what you know." → `ch2_hollis_tag`

[IF `ch2_ldi_sign`] Your pen makes a small ordinary sound. Pierce says "Thank you," and writes something on his own copy.

[IF `ch2_ldi_refuse`] A beat. "Of course," Pierce says warmly. He doesn't pick the sheet up. "That's your right." Behind him, a young woman with an LDI lanyard writes something down.

[IF `ch2_ldi_leak`] You take the picture with your thumb. Nobody sees. You've put a very small hole in a very large boat.

[IF `ch2_ldi_leverage`] "I'll think about it," you say. Pierce's smile doesn't change, and that's the first time you understand he can hear the weight of what you aren't saying. "Of course," he says. He gives you his card. It's heavier than a card should be.

*ENGINE: `ch2_ldi_statement`: sign = deception (secret) for divisions that knew, coverup (witnessed) for Comms; refuse = writes nothing (but sets `ch2_ldi_refused`); leak = coverup (secret) with a "sourced" flag read by Ch 4; leverage = extortion (secret). `ch2_knew_risk` (all divisions except Comms and Security) and `ch2_wrote_statement` (Comms) are written here if signed. Pierce is the Act II face of the program; he does not appear in the Hollis scenes.*

---
## 23 · `ch2_hollis_tag`

**Scene heading:** Tuesday, 7:50 a.m., Hollis Street

Monday doesn't end. It stops.

There's a night in the middle of it that you'll remember as a sequence of lights: an ambulance bay, a hotel lobby, the Green Line at eleven with nobody in it. Then the radiator knocks, or doesn't, or a truck backs up outside. You wake and the world has a new date.

On Hollis Street, snow has gone gray on the curbs. A white pickup with FAIRFIELD DEPARTMENT OF BUILDINGS stenciled on the door sits double-parked in front of 412, and a man in a hard hat is stapling a sheet of orange paper to the front door with the tired precision of someone who has stapled a lot of them since eight yesterday.

The sheet says UNSAFE. DO NOT OCCUPY AFTER 7:00 A.M. THURSDAY. By order of the Department of Buildings. Beneath it, a smaller line: *Owner's representative: Calloway Holdings LLC.*

The inspector's badge says WALTER DUNNE. He doesn't look up. "Anybody with a lease, bring it Thursday morning to the Department. They'll sort the hotel vouchers. Anybody without one, bring a neighbor who has one." He shifts the stapler. "I'm sorry. It's the crack. It's been the crack since September, and nobody did a thing until a building on Lakeview fell down."

[IF you live at 412] "You're in 3A?" he says, reading a list. "Forty-seven hours."

[IF you don't live at 412] You're here because you couldn't not be.

Mrs. Ocampo stands on the laundromat steps with her arms wrapped around a bag of quarters. The shutter is half-down. She looks very small, and very straight. She is praying under her breath in Tagalog, the way she does when she's doing sums.

Eli sits two steps below her, backpack in his lap. He's ten and he's already read the sheet twice. He doesn't look up when you come.

Mr. Okafor is in the stairwell door, as if he's been there since six. He reads the sheet, then the owner's line, then looks at you.

"Calloway Holdings," he says. "That's the same name on the sign at Lakeview." He lets that stand for as long as it needs to. "Funny thing, a name."

[PROLOGUE: Okafor, lie] He doesn't ask. He looks at your hands as if they might say something.

[PROLOGUE: Okafor, half-truth] He studies you like a man balancing a ledger and not liking either column. "Old building," he says finally, to the air. "Things happen."

[PROLOGUE: Okafor, silence] He nods once. Whatever he decided on that stair in October, he's still holding to it.

**Continue** → `ch2_hollis_choice`

*ENGINE: Fourth-clue note: the "owner's representative" shell is shared between Calloway and Hollis. LDI's name is not on the Hollis notice, and nothing in the scene says the player's employer is involved. Adjusts plan §4 clue 3 from "the same contractor" to "the same shell owner."*

---

## 24 · `ch2_hollis_choice`

**Scene heading:** Tuesday, 8:20 a.m.

There are twenty-two units in 412 Hollis and forty-seven hours to empty them.

You can see them all, in the way you can see a family album when somebody drops it: a man in a bathrobe holding a canary cage, two sisters arguing in low voices over whose fault it is, a woman with a laundry basket she can't think what to put in. Someone has propped open the front door with a milk crate. A man you've never seen is carrying a mattress down the stairs very carefully, like it's asleep.

Mrs. Ocampo has not come down from the steps. She's counting quarters.

Reuben arrives in a borrowed van with two coffees and a face that says he didn't sleep either. He sets one on the step beside you. He doesn't say anything. He's your best friend; he knows the shape of a question you haven't asked.

You have two days. You can't do all of it. [PERSONALITY: cautious] You've been trying to do all of it since yesterday.

**Choices**

- `ch2_hollis_shore` — "Shore it up. Tonight, with your hands, before anyone else has to decide anything." → `ch2_hollis_night`
- `ch2_hollis_pay` — [IF the player has cash] "Pay. Rooms, a truck, a week of food." / [IF broke] "Pay. You don't have the money. You're going to say yes anyway." → `ch2_hollis_night`
- `ch2_hollis_organize` — "Organize. The Tenants' Law Clinic opens at ten. Get everyone there, with their leases and their phones." → `ch2_hollis_night`
- `ch2_hollis_self` — "Pack your bag and go. You can't save a building and a job." → `ch2_hollis_night`

*ENGINE: no memory yet. Hidden-memory writes happen in `ch2_hollis_night` per branch. The cash/broke label follows `rentPaid` and the civilian money state.*

---

## 25 · `ch2_hollis_night`

**Scene heading:** Tuesday, 11:20 p.m.

### If Shore

The basement of 412 Hollis smells like wet brick and old coin.

You come down the stairs at midnight with no mask and no excuse. The flashlight Mr. Okafor left on the bottom step is still on. He is standing by the north footing with a short wooden mallet in one hand and a face that has seen this before. "Pillar eleven's carrying what pillar twelve gave up," he says, and doesn't look at you.

He doesn't ask. That's the thing you'll keep.

"Whatever you do," he says, "do it at the north. The south's fine. The south's always been fine."

[ORIGIN: Appendix C, "Shoring"]

It takes four hours. Near the end the plaster stops listening. The crack on the stair you've watched since September closes by a finger, not from healing, but from agreement. You come out gray and shaking onto a street that's already blue.

Okafor locks the basement door behind you. He has never locked it before.

### If Pay

You put it on a card you shouldn't.

The calls go in order: a motel on Route 9 with eleven rooms, a moving company that wants cash and gets cards, a church on Eighth with a basement and a big kitchen. By ten the first van is outside. By eleven there's a list of names on a legal pad, twenty-two lines. Reuben is on the phone with his cousin about the canary.

Mrs. Ocampo refuses the first offer. She refuses the second. She takes the key to the last room on the motel list the way you take an insult you've decided to survive.

"I'll pay you back," she says in the dark of the doorway, which is the one lie she has ever told you.

[IF broke] The number on the card statement is a thing you'll look at on Friday.

### If Organize

The Old Ward Tenants' Law Clinic is a storefront with a yellow awning and three folding tables, and at ten it opens like a lung. Nineteen tenants come. They bring leases, phones, a shoebox of receipts, and a toddler who is not allowed to touch anything.

The clinic's lawyer is a woman in a cardigan with a stack of forms. "Who owns the building?" she asks.

"Calloway Holdings."

"Who owns Calloway Holdings?" She writes it down. She writes it again. "I'll need to know who owns the owners."

You sit at the end of a folding table at midnight with a pen and a list. By one in the morning there's a sign-in sheet with nineteen names on it and a blurry photo of the orange notice with the owner's line circled in red. Reuben brings coffee at two. Okafor comes at three, reads the sheet, and signs his own name at the bottom without being asked.

It is the first time the building has had a signature on it that wasn't a landlord's.

### If Self

You pack in twelve minutes. It's a short list.

On the stairs, you pass Mr. Okafor carrying a lamp. He stops. He doesn't say anything. You pass the crack in the plaster. You don't put your hand on it.

At the bottom, Eli is sitting on the laundromat step with his backpack in his lap, though it is eleven at night and a school holiday and nobody has told him to go to bed. He watches you go. He doesn't wave. He's ten, and he knows exactly what leaving looks like.

*ENGINE: Shore writes `ch2_hollis_shored` (loyalty, witnessed by Okafor; origin line shown from Appendix C); Pay writes nothing hidden but sets `ch2_hollis_paid` and reduces cash; Organize sets `ch2_hollis_clinic` and strengthens the shell-owner clue for Ch 15; Self writes `ch2_hollis_left` (family_neglect-adjacent; subject ocampo) with sentiment uneasy.*

---

## 26 · `ch2_hollis_eli`

**Scene heading:** Wednesday, 6:55 a.m.

Eli is on the laundromat step again.

He has his grandmother's phone, the one he's not supposed to have, held in both hands as if it were hot. He doesn't greet you. He turns the screen so you can see it. It's the WFFC Channel 6 clip, paused, a blurry shot of someone in a ruined lobby carrying someone else.

"Is that you?" he says.

[IF `ch2_exposure` = 3] The face on the screen is yours. It isn't clear. It's clear enough.

[IF `ch2_exposure` = 2] The caption says {ALIAS}. He's already said it three times in his head.

[IF `ch2_exposure` = 1 or masked] Whoever's on the screen has a scarf up. He points at the boots. "You have the same boots."

[IF no exposure and the player stayed out] "Grandma says you were at Lakeview," he says. "She says you were going to a meeting. And you came back all gray."

"Grandma says don't say it out loud," Eli adds. "So I'm saying it quiet."

**Choices**

- `ch2_eli_lie` — "'It's not me, Eli. I just look like a lot of people.'" → `ch2_hollis_home`
- `ch2_eli_half` — "'I was there. I helped. That's all I can tell you.'" → `ch2_hollis_home`
- `ch2_eli_truth` — "'Yes. And you can't tell anyone, not even Reuben.'" → `ch2_hollis_home`

[IF `ch2_eli_lie`] He looks at you for a long time. "Okay," he says. The way a ten-year-old says okay to a lie is the way you'll remember.

[IF `ch2_eli_half`] He nods. "Was it scary?" he asks, and he doesn't mean the building.

[IF `ch2_eli_truth`] Eli takes a breath and lets it out. "I'm really good at secrets," he says. "I haven't told Grandma about the roof." He thinks. "Okay. Thanks."

*ENGINE: Writes `ch2_eli_secret` (deception for lie; family_bond for half or truth; witnessed). Mrs. Ocampo overhears nothing but the player's face in the next scene.*

---

## 27 · `ch2_hollis_home`

**Scene heading:** Wednesday, 3:10 p.m.

Where you sleep tonight is not a question about beds.

[IF the player has living family and visited them in the hub or was invited] The table at {FAMILY}'s is set for one more than usual, and nobody mentions it.

Rosemary, sixteen and trying to look like she isn't paying attention, has her chemistry homework open next to her plate. In its margin, in pencil, there's a figure in a scarf. Beneath it, in careful block letters: SAVIOR OF MERIDIAN?? — with two question marks, because she is, after all, sixteen. She turns the page over when she sees you looking. She doesn't turn it fast enough.

[IF Brian recognized you at the cordon] Brian passes the potatoes. His eyes say everything that his mouth won't. "I'm not telling Mom," he says, to the potatoes.

[IF the player has no living family] The apartment is empty in a way you've learned to ignore.

Reuben has a couch. It's a very bad couch and it has a dent exactly the shape of a person who's been sleeping on it since June.

[IF the player has a romantic interest] There's a message from {RO}. It's three words long and has no punctuation. It says *Are you okay*.

There's a motel on Route 9 where nobody knows your name.

**Choices**

- `ch2_home_family` — [IF living family] "Go to {FAMILY}'s. Let them feed you." → `ch2_ldi_leave`
- `ch2_home_reuben` — "Reuben's couch." → `ch2_ldi_leave`
- `ch2_home_ro` — [IF RO] "Go to {RO}." → `ch2_ldi_leave`
- `ch2_home_motel` — "The motel on Route 9. Alone." → `ch2_ldi_leave`

*ENGINE: sets `ch2_sleeping_at` for Ch 3 and Ch 6. Writes `ch2_brian_cordon` follow-up if the family option is chosen and Brian recognized the player. No other hidden memory.*

---

## 28 · `ch2_ldi_leave`

**Scene heading:** Wednesday, 4:40 p.m.

Your phone rings while you're still carrying your bag.

**CATHERINE SILVESTRI (HR)**

"Hi. It's Catherine." She sounds like someone reading from a card and hating how it sounds. "I'm calling because I'm required to call before the email goes. I want you to hear it from a person."

"Okay."

"This is not a termination." She says it twice, in two registers. "It's an administrative leave without pay, pending the review of the Calloway incident. It's effective immediately. Your badge will be deactivated. Your benefits continue thirty days. This applies to every employee assigned to the project." She breathes. "I'm also required to remind you that the written warning in your file stays active."

You remember the second warning, the one she handed you gently in October. *One more mark and you're out.*

[WORK: workProgress high] "For what it's worth," Catherine says, lower, "your numbers are the only reason I'm allowed to say *not a termination*."

[WORK: workProgress low] "I can't tell you what it'll look like in sixty days," she says. "I wish I could."

[NEED: rent] The rent is due Friday.

[NEED: treatment] You do the sum on the pills, the refills, the thirty days.

[NEED: job] You do the sum on how long it takes to be someone else's problem.

[NEED: debt] The number sits in your chest and doesn't move.

"Is there anything you want me to note in the file?" Catherine says.

There isn't. There's a lot. None of it is something that goes in a file.

**Choices**

- `ch2_leave_ok` — "'No. Thank you, Catherine.'" → `ch2_checkpoint`
- `ch2_leave_ask` — "'Who signed the revision?'" → `ch2_checkpoint`

[IF `ch2_leave_ask`] A long silence. "I don't have access to that," she says. And then, very fast, very quiet: "I wouldn't ask that on this line." The call ends.

*ENGINE: sets `ch2_on_leave`, `civilian.workStatus` = on_leave, `workProgress` frozen. `ch2_leave_ask` sets `ch2_asked_revision`, which Ch 3 and Ch 14 read.*

---

## 29 · `ch2_checkpoint`

**Scene heading:** Wednesday, 11:58 p.m.

[LOC: the family table] You fall asleep on the couch with the television on mute.

[LOC: Reuben's couch] You lie on a bad couch and hear Reuben pretending to be asleep.

[LOC: RO] A hand finds yours in the dark and stays.

[LOC: motel] A truck goes by on Route 9 and the window shakes like it knows something.

The clip is still playing. Metanite, on a slab of broken concrete, saying *twelve families*. The corner of the screen has a number, and the number has changed three times since dinner.

You don't know how many of them you could have carried.

The room is quiet. Somewhere in the walls of someone else's house, a pipe knocks twice and stops.

**Continue** → `ch2_end_summary`

*ENGINE: autosave and `evaluateChapterCheckpoint` for `act1_ch2` run here. Undo is fully enabled.*

---

## 30 · `ch2_end_summary`

**Mode:** ending
**Chapter heading:** Act I · Chapter 2 Complete

**Heading by alignment**
- hero: *Chapter 2 Complete: What the Dust Remembered*
- villain: *Chapter 2 Complete: What the Dust Was Worth*
- vigilante / undecided: *Chapter 2 Complete: Nobody Asked You to Count*

**What Fairfield saw**

[`ch2_exposure` = 0] Fairfield saw a building fall and a hero save it. It didn't see you.

[`ch2_exposure` = 1] Fairfield saw a shape in a scarf, or a mask, and wrote a word for it: *helper*.

[`ch2_exposure` = 2] Fairfield saw {ALIAS}. The name was on a news ticker by noon.

[`ch2_exposure` = 3] Fairfield saw your face. It saw it for about eight seconds, which was enough.

**What the Alliance saw**

[uhaPerception = unknown] The United Heroes Alliance came late and went straight to the ninth floor. It doesn't know your name.

[uhaPerception = hero] The Alliance wrote down your alias in a column marked *assisting*. It's a kind word on a form that doesn't use kind words.

[uhaPerception = vigilante] The Alliance wrote down your alias in a column marked *unaffiliated*. It's a different word on a different form.

**What you know**

You were at Calloway when it fell. [IF carried at least one] You carried {CARRIED_COUNT} people out of it. [IF none] You walked out on your own feet. You said what you said to the fire chief, to the detective, to Priya Anand's camera, to a man in a clean suit. Hollis Street has a sheet of orange paper on its front door, and the owner is a name on a sign in the same shape on Lakeview.

[IF `ch2_on_leave`] Payroll is frozen. Your badge doesn't work. The rent is due Friday.

**Next in Act I:** Chapter 3, *Midtown Desperation.* The money is going to have to come from somewhere.

**Choices**

- `ch2_to_ch3` — "Continue to Chapter 3." (Locked until Chapter 3 is playable.)
- `ch2_freeplay` — "Return to the city." → hub freeplay
- `ch2_to_title` — "Return to the title screen."

*ENGINE: `hub_freeplay_active` as in Ch 1. The manifest `act1_ch2` flips to `playable` once all 30 nodes ship.*

---

## Appendix A — Origin lines

### Groan (scene 3)
- **earth:** It comes up through the floor into your shins first, a shear running through the bedrock like a zipper opening. Concrete doesn't groan. This is the concrete admitting something.
- **fire:** A hot dry taste at the back of your throat, the one you get from a cutting torch. Somewhere above, steel that was cut too early is carrying more than it was ever meant to, and you can feel the heat of it complaining.
- **water:** The condensation on the kiosk window shivers in a pattern that has nothing to do with the train. Every drop in the walls is moving at once, finding the new cracks.
- **air:** The air pressure in the concourse changes by one small step, like a door opening in a far room. Dust takes the long way around a pillar and doesn't come back.
- **darkness:** The shadows under the escalators lean. Not much. The way a crowd leans before it knows why.
- **light:** Every fluorescent tube in the concourse flickers in the same instant, as if the building has blinked.
- **animal:** The pigeons nesting in the girders overhead go still, then go up all at once. You were already looking at them before the first one moved.
- **time:** A half second stutters in your head like a skipped frame. A ceiling tile hangs in the air and then has always been falling.
- **mental:** Two hundred minds in the concourse: coffee, late, rent, a text. Under all of it, one thin cold wire of dread belonging to a man at the lobby doors who is looking up.
- **inventor:** An engineer's dread, immediate and total: a load path breaking. You can almost draw the failure on the back of the binder.

### First use (scene 4)
- **earth:** The floor under the woman's feet lifts an inch into a flat ridge and slides her toward the stairs like a tray.
- **fire:** You burn a clear lane through the dust and the strobe, a hot white line people follow without knowing why.
- **water:** The dead fire sprinklers open at your word, and the dust goes to mud in the air.
- **air:** A flat wall of moving air takes the dust and the people with it, hard, toward the west stairs.
- **darkness:** You fold the strobe's red into nothing, and the hall goes a clean steady black people can walk through.
- **light:** You make the hall bright and white, every pane, every face, and the doors become the only dark.
- **animal:** You take the man's collar and the woman's coffees and the slab all in one motion, a body doing something no body should.
- **time:** The slab falls and falls and then it hasn't. You have about twenty seconds to be somewhere else.
- **mental:** You push one word into two hundred heads: *west.* They go.
- **inventor:** You throw a flare from your bag, and it spits a shield of light across the gap. Invention, not magic.

### Signature, Zone A (concourse)
- **water:** You call the spilled suppression water up off the floor into one slow sheet and lay it over the dust, and the air in the hall turns breathable. Every drain in the concourse sings along behind you. *Cost: your hands shake for an hour, and somebody's camera has the water going the wrong way.*
- **light:** You turn the dead lights back on, every fixture in the hall, one steady white that is yours. People find the doors. *Cost: the brightness is a flare. Every phone in the room has your face, even through the dust.*
- **mental:** You reach for the crowd and take the panic out of it like a hand under a tablecloth. Forty people walk who were about to run. *Cost: it all goes through you. In an hour you'll shake and not know why.*
- **time:** Twenty seconds go backward. A slab hangs and then doesn't fall. Only you remember it did. *Cost: you remember two versions, and one of them has Vincent in it.*

### Signature, Zone B (level six)
- **earth:** You coax a column of the poured floor up under the beam, a stone shoulder where there wasn't one. *Cost: you're emptied, and the concourse below cracks where you took the ground from.*
- **water:** You draw the blood-slick moisture out of the air and the dust out of Britney's lungs and the pressure out of the cut. *Cost: you hold her to the world with something that is also yours.*
- **animal:** You smell the buried woman before anyone hears her, and you lift the beam with a strength that isn't polite. *Cost: your forearms are open, and the animal in you didn't want to stop.*
- **inventor:** A jack, a length of conduit and two clamps from your bag become a spreader that holds the beam off Britney's leg. *Cost: the kit is spent. Rebuilding it means money.*
- **time:** You rewind twenty seconds of the beam's fall. It doesn't come down on her leg. *Cost: you remember her both ways.*

### Signature, Zone C (level seven)
- **earth:** You grow a pillar under the cut girder and let it carry what the saw cut. *Cost: you're emptied, and the floor below you shudders where you took it.*
- **fire:** You cut the pinned steel with a seam of white heat, as clean as the saw's. *Cost: the smoke shows from Third. Everyone on the street knows something on seven is burning.*
- **air:** You go out the hole in the east wall and along the outside, a man's collar in each hand. *Cost: every camera on Third has you in the air.*
- **darkness:** You walk through the shadow behind the girders, where the dust is thickest, and come out with Teo. No camera sees. *Cost: you carry less, and nobody will ever know you were here.*
- **animal:** You hear Pete's breathing under a collapsed duct and Luis's through eight inches of ceiling. You dig with hands that have stopped being yours. *Cost: your knuckles tear.*
- **mental:** You reach into the dark and find five minds, and one is Teo's, a bright white scream. You tell it to be quiet. It is. *Cost: you carry five panics home, and one of them stays.*
- **inventor:** Shoring screws and a folded jack from your bag become a stand that takes the girder's weight for ninety seconds. *Cost: the kit is spent.*
- **time:** Twenty seconds backward. The partition doesn't land on Teo. *Cost: you remember both.*

## Appendix B — LDI divisions

### What you know (scene 2)
- **Systems & Engineering Analyst:** Three weeks ago you flagged a mismatch between the temporary shoring drawings and the load schedule for level seven. The comment sits in a review queue with your initials on it. Nobody has closed it. Nobody has answered it.
- **Legal & Compliance Associate:** In November a permit amendment crossed your desk: temporary shoring, revision three, signed by two people you'd never met. You stamped it for filing because the signatures were in order. The signatures were always in order.
- **Communications & PR:** Last week Harlan Pierce's office asked you to draft a line for the project newsletter: *No structural concerns have been identified at any stage of the Calloway program.* You wrote it. You didn't ask who had checked.
- **Health & Safety Coordinator:** You have refused to sign the toolbox-talk sheet for Calloway twice. The sheet says *temporary shoring verified.* Nobody could tell you by whom.
- **Corporate Security Desk:** The fire-watch log for Calloway has had the same initials on every line since the first of the month. The ink doesn't change. You noticed, and said nothing, because it wasn't your log.
- **Risk & Asset Protection:** Calloway carried an *elevated* structural risk score until three weeks ago. Then it was revised down to *moderate*, with a one-line note you couldn't trace.

### Read the room (scene 6)
- **Engineering:** You do the load path in your head the way other people do their taxes. Seven is carrying eight. If the girder on seven lets go, six goes with it.
- **Legal:** You know what a cordon will mean in about two minutes, and what it won't.
- **Comms:** You know what a crowd does when someone it trusts is calm. Somebody is going to have to be calm.
- **Health & Safety:** You know the order. Airway, bleeding, can walk. You know it so well you've stopped hearing it.
- **Security:** You know where the doors are, all of them. You walked the fire-watch route in your head last night.
- **Risk:** You know the service stair runs to seven. You've seen the drawing, and nobody else in the concourse has.

### Signature bonus lines
- **Security (A):** You've walked this evacuation in your head so many times it comes out as a script: three lines, four names, one door.
- **Comms (A):** You find the person with the loudest phone and put them to work holding the crowd.
- **Health & Safety (B):** see scene 7, Zone B.
- **Risk (C):** You take the stair to seven two steps at a time.

## Appendix C — Shoring Hollis (scene 25)
- **earth:** You lay both palms on the north footing and ask the ground to remember it's a floor. It does, for a price.
- **fire:** You heat-dry the swollen joists at the north wall until the wood stops complaining, in a basement that smells like a bakery.
- **water:** You draw the damp out of the footing, the plaster, the cold stone. The basement dries by a degree.
- **air:** You pressurize the dead air in the stairwell until it holds the plaster up. The crack stops listening.
- **darkness:** You leave the basement light off and work by feel, where nobody can see a thing.
- **light:** You make the basement bright enough to see the crack as it is, and then make it hold.
- **animal:** You lean your shoulder into the north footing the way you'd lean on a stuck truck. It isn't a metaphor.
- **time:** You hold the crack at last Tuesday. You hold it there. You're tired in a way sleep won't fix.
- **mental:** You sit with the building the way you'd sit with a person, listening for what it's afraid of. Then you tell it, kindly, to hold.
- **inventor:** You build a jack stand out of Okafor's lumber and your pocket tools. It isn't elegant, and it holds.

## Mattias rules (for whoever writes the next draft)

1. Mattias and Metanite never share a scene, a frame, or a sentence. Do not use the same verbal tics: Mattias says *amateur*, *cute*, *relax, it's a joke.* Metanite says *folks* and *friend.*
2. Do not describe Mattias's hands, build, posture or voice cadence in a way that echoes the Metanite scenes.
3. No injury on Mattias that later conveniently vanishes. The butterfly bandage is the only mark, and it stays.
4. The cover story ("a Honda on Third, dug out by Metanite") comes from Mattias and Penrose's secondhand account only. Nobody else confirms it. Nobody contradicts it.
5. Mattias may be arrogant and heroic on the same page. That is the characterization, not a clue.
6. The only tell is the gap, 8:52 to 9:35. Do not add another.
