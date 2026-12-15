---
title: "Prologue: Before"
act: 1
pov: player (second person)
tense: present
language: en
status: canon
---

# Prologue: Before

> **Notes for implementation (not shown to the player)**
>
> - `{name}`, `{surname}`, `{alias}` are player inputs. `{they}/{them}/{their}` follow the pronoun choice.
> - Each choice ends in an HTML comment `<!-- remembered: ... -->`. That is what the game stores silently under the hood (`GameState.memories` / `alignment` / `family`). **No stat or path hints are shown on any choice.**
> - Blocks marked `[if ...]` are variant text; show only the one that matches.
> - Story time: Breaking Day (13th anniversary), late September. The coda is three months later, late December.
> - Canon Fairfield City districts: **Meridian** (downtown glass towers, UHA regional office), **Old Ward** (old brick quarter, Hollis Street, the player's home), **Cutler Yards** (industrial side across the river, including East Rail & South Docks).
> - Fixed family first names (inheriting `{surname}`): Father **Joshua**, Mother **Amanda**, Older Brother **Brian**, Younger Sister **Rosemary** — 16 survival combinations plus living arrangement (`with_player`, `fairfield`, `out_of_city` e.g. New York, or mixed household).

---

## Before You Begin

This story remembers.

The choices you make will be kept, and some of them will come back. Not always soon, and not always where you expect them. Nothing is marked as the right answer in advance, and there is no warning before the ones that matter.

Choose as if it counts.

---

## 1. Morning

The radiator wakes you before the alarm does. It bangs three times, hard, like someone with a grievance, and then settles into the long wet hiss it keeps up every morning from September to May.

Hollis Street is already loud outside. A delivery truck idles at the curb. Somebody two blocks over is leaning on a horn. And under all of it, thin and tinny from somebody's radio, a news voice is saying the two words it will say all day.

*Breaking Day.*

Thirteen years ago tonight, a rock the size of a small mountain was supposed to end the world. It didn't, because people you will never meet threw machine after machine at the same spot on it until it cracked—no warheads, just metal and speed and math. That is the version everyone learned. The details came out afterward, in pieces, and nobody in the Old Ward ever cared much about them. What people here remember is the sky that night: hundreds of long scratches of light, falling slow and silent over the lake.

Nobody remembers anyone asking where the pieces landed. Within a few years they knew anyway, because ordinary people kept picking up strange veined stones—scientists named the mineral **Magliblirium**, though on the street everyone just called it the **Philosopher Stone**—and some of those people could suddenly lift a bus. No side effects. No catch written on the side of the rock. The heroes came after that, and the United Heroes Alliance that holds them together, and then the other kind. By now it has been thirteen years. The world has had time to get used to it, and mostly it has.

You swing your legs out of bed. The floor is cold.

**Choice: What kind of place is this?**

1. **A third-floor walk-up at 412 Hollis Street, over Ocampo's Wash & Fold.** Two rooms, plus a kitchen that is really a hallway with a stove in it. The cornerstone says 1911. The floors slope toward the street, so a coin dropped by the bed ends up under the window.
   <!-- remembered: home_type = walkup_412 (rent: $1,350/mo) -->
2. **A narrow brick rowhouse two doors down from Ocampo's.** Two cramped stories, steep stairs, and a porch step that gives an inch when it rains. It has been in the family longer than anyone remembers, though the property taxes and upkeep never stop asking for money.
   <!-- remembered: home_type = rowhouse_hollis (rent/upkeep: $1,450/mo) -->
3. **A basement studio under 412 Hollis Street.** Half-windows level with the sidewalk, damp brick along the back wall, and pipes overhead that rattle whenever anyone on the third floor runs the tap. Cheap, quiet, and mostly dark even at noon.
   <!-- remembered: home_type = basement_studio (rent: $950/mo) -->
4. **A shared walk-up flat at 412 Hollis Street.** Two small bedrooms off a narrow hall, a fridge covered in stray magnets, and walls thin enough that nobody in the unit ever really keeps a secret for long.
   <!-- remembered: home_type = shared_flat (rent: $1,050/mo) -->

On the dresser, propped against the mirror, your work badge shows your face looking about as rested as you feel.

**Choice: Your name**

`[TEXT INPUT: first name]` `[TEXT INPUT: last name]`
<!-- remembered: name, surname -->

**Choice: When people talk about you, what do they call you?**

1. He.
2. She.
3. They.
<!-- remembered: pronouns -->

**Choice: The badge on the dresser. Where does it get you in?**

1. **Fairfield Transit Authority, Maintenance.** You keep the elevated line running: signal relays, track switches, anything with a fuse in it. Mostly nights. Days when somebody calls out, which is often.
   <!-- remembered: occupation = transit_tech (skill: engineering) -->
2. **Old Ward Tenants' Law Clinic.** You're a paralegal. You fill out forms for people who are about to lose their homes, and sometimes the forms work.
   <!-- remembered: occupation = paralegal (skill: law) -->
3. **The *Ward Report*.** A local news site that pays by the story, and not well. You chase fires, council meetings, and the occasional powered incident, if you can get there before the tape goes up.
   <!-- remembered: occupation = stringer (skill: journalism) -->
4. **Lakeshore Home Care.** You spend your days in other people's apartments, changing dressings, counting pills, and listening to stories nobody else has time for.
   <!-- remembered: occupation = care_aide (skill: firstAid) -->
5. **Halcyon, a club in Meridian.** You work the door in a black jacket and decide who gets in. When someone who shouldn't tries anyway, you decide how they leave.
   <!-- remembered: occupation = door_security (skill: fighting) -->
6. **Cutler Yards Indoor Range.** Eight lanes, bad ventilation, and regulars who all have opinions about each other. You're the range officer. You watch everyone's hands and keep your voice level.
   <!-- remembered: occupation = range_officer (skill: marksmanship) -->

Tucked into the corner of the mirror next to your badge is an old four-by-six photograph, soft at the edges from moving apartments: the {surname} family, taken on a lakefront bench years before everything got complicated.

Thirteen years is long enough for people to scatter, or not make it.

**Choice: Your father, Joshua {surname}.**

1. **He's still here.** Gray at the temples now, calloused hands, still the quietest voice in any room he walks into.
   <!-- remembered: family.joshua = alive -->
2. **He's gone.** A crane cable snapped at the Cutler Yards loading docks before you were old enough to know what to do with a suit and tie.
   <!-- remembered: family.joshua = deceased (yards_accident) -->
3. **He's gone.** Two brutal Midwest winters and a slow illness that never let up took him piece by piece.
   <!-- remembered: family.joshua = deceased (illness) -->

**Choice: Your mother, Amanda {surname}.**

1. **She's still here.** Sharp-eyed, practical, still the first person to notice when you're lying about how tired you are.
   <!-- remembered: family.amanda = alive -->
2. **She's gone.** A sudden medical crisis one October evening, and a hospital corridor that still smells like bleach whenever you remember it.
   <!-- remembered: family.amanda = deceased (medical_crisis) -->
3. **She's gone.** She was caught in the wrong intersection during an early powered street clash years ago—before anyone knew how fast a block could come apart.
   <!-- remembered: family.amanda = deceased (powered_crossfire) -->

**Choice: Your older brother, Brian {surname}.**

1. **He's still here.** Still trades dry jokes with you, still works too many hours, still steps in front of trouble before thinking twice.
   <!-- remembered: family.brian = alive -->
2. **He's gone.** Nine years ago he was on his lunch break in Meridian when two powered people started a fight outside his building. The report called him *collateral*. It never said whose fight it was.
   <!-- remembered: family.brian = deceased (meridian_collateral; long-term revenge seed) -->
3. **He's gone.** Black ice on the highway south toward Chicago took him in one blind winter second.
   <!-- remembered: family.brian = deceased (highway_crash) -->

**Choice: Your younger sister, Rosemary {surname}.**

1. **She's still here.** Nineteen, restless, works the counter at a bakery in Cutler Yards, and still sketches skylines in the margins of receipts.
   <!-- remembered: family.rosemary = alive -->
2. **She's gone.** A congenital heart condition took her far too young, leaving half-finished sketchbooks stacked in a closet.
   <!-- remembered: family.rosemary = deceased (heart_condition) -->
3. **She's gone.** An electrical fire tore through a Cutler Yards community workshop before the engines could get through the rail crossing.
   <!-- remembered: family.rosemary = deceased (workshop_fire) -->

`[if at least one family member is alive]`
You look from the photograph to the spare key hanging on a bent nail by the front door.

**Choice: Who else has a key to this place—and where are the rest of them?**

1. **They live right here with you.** Same roof, same radiator banging through the pipes, same thin walls on Hollis Street.
   <!-- remembered: living_arrangement = with_player (all living family share home) -->
2. **You live alone here; they live across town in Fairfield.** Twenty minutes away in Cutler Yards or the edge of Old Ward—close enough for Sunday dinner, far enough to keep your doors shut when you need to.
   <!-- remembered: living_arrangement = fairfield_separate (all living family in Fairfield) -->
3. **You live alone in Fairfield; they live out of state, in New York.** Different skyline, different time zone, long-distance phone calls on Sunday nights. Nobody on Hollis Street knows your surname well enough to ask questions.
   <!-- remembered: living_arrangement = out_of_city_ny (all living family in New York) -->
4. `[if Rosemary is alive AND at least one other member is alive]` **Rosemary stays here with you; the rest of the family moved out to New York.** You split the groceries, argue over who forgot to turn off the porch light, and call New York on weekends.
   <!-- remembered: living_arrangement = mixed_rosemary_here -->
5. `[if Joshua or Amanda is alive AND Brian or Rosemary is alive]` **Your parent(s) share the place on Hollis Street with you; your sibling(s) left for New York.** Somebody had to stay and keep the place upright.
   <!-- remembered: living_arrangement = mixed_parents_here -->

`[if no family members are alive]`
There is only one key on the nail by the door. The apartment stays exactly the way you leave it, down to the angle of the chair.

You pull on yesterday's jeans and go into the kitchen. The thing you have been avoiding is on the counter, where you left it last night so you would have to look at it this morning.

**Choice: What is it?**

1. **A letter from the building's new owners.** A management company out of Meridian bought this block of Hollis in August. Starting in December, your rent goes up by almost half. There is a number to call with questions. You've called it four times.
   <!-- remembered: need = home -->
2. **A denial letter from insurance.** `[if Joshua or Amanda or Brian or Rosemary is alive]` The new medication finally works for {living_relative}—for the first time in two years they've been themselves again—and the insurer just decided it isn't necessary. Three thousand dollars a month starting next month, or back to the pills that didn't work. `[if all four are deceased]` The clinic specialists finally found a regimen that keeps your old injury from locking up, and the insurer just decided it isn't necessary. Three thousand dollars a month starting next month.
   <!-- remembered: need = treatment -->
3. **Your second written warning, printed and signed.** One more and you're out, and the paycheck goes with you, and so does the health insurance. The first warning was fair. This one wasn't. That doesn't change anything.
   <!-- remembered: need = job -->
4. **A notice from a collection agency.** It's for a loan you co-signed for someone who has stopped answering your calls. Eleven thousand four hundred dollars, and the interest keeps growing while you sleep. They've started calling you at work.
   <!-- remembered: need = debt -->

You read it again, as if the numbers might have softened overnight. They haven't. You fold it once and put it in your jacket pocket, which is a stupid place to keep a thing like that, and you do it anyway.

On the stairs down—or stepping out onto the Hollis Street sidewalk—you notice the crack in the plaster along 412 Hollis again. Last month it stopped at the light switch on the third-floor landing. Now it runs past the second floor and keeps going, thin as a hair, toward the street door. You tell yourself to mention it to someone, the way you told yourself last month.

Downstairs, Mrs. Ocampo is hauling up the shutter on the laundromat. She is seventy-something and has never once let you help her with it.

"Breaking Day," she says, the way she might say *rain*. "You going downtown for the parade?"

"Working."

"Good. Meridian's going to be crazy. All those capes." She gets the shutter up with one last yank and looks at you over her glasses. "You look tired, {name}."

"I'm always tired."

"That's what I'm saying."

---

## 2. Commute

The Green Line platform at Hollis and Ninth is crowded for a weekday, half commuters and half people already dressed for the parade. A teenager has a UHA flag tied around his neck like a cape. His mother keeps telling him to take it off before he gets it caught in the doors.

The train comes in late and full. You get a pole near the back and hold on while it lurches out over the rooftops of the Old Ward: tar roofs, water tanks, a church steeple with a satellite dish bolted to it. Then the river, brown and slow. Then Meridian rising up on the far side, all glass, catching the morning like it was built for that.

The screens above the doors usually show delays. Today they show the parade route. The procession forms at Lakeshore Drive at six, passes the UHA's regional office on Grand at seven, and ends at the waterfront with fireworks over the lake. A banner crawls along the bottom: **13 YEARS. STILL STANDING.**

Then the screen cuts to the news.

The anchor does a solemn minute on the anniversary and a cheerful minute on the parade. Then her face changes, and she says the other name.

Seven years ago this month, the figure the world calls **Knightmare** was seen for the last time. The screen shows the one picture everybody knows: a figure on a broken overpass, at night, out of focus, as if the camera could not decide where to look. Seven years without a sighting. No verified record of what Knightmare could really do. A retired UHA analyst explains in a careful voice that the alliance has never formally closed the file. A professor says Knightmare is almost certainly dead. A third guest says nobody that powerful just stops.

The anchor thanks them all and goes to weather.

"Seven years," says the man pressed against your shoulder. He is in his sixties and wears a Fairfield Water Department jacket gone soft with washing. He nods at the screen. "Thirteen years they've had, those people. All the money in the world, the UN behind them, walking free on American soil without even a registry. They can't find one man. But they'll throw themselves a parade."

He seems to want an answer.

**Choice: What do you say?**

1. "They've kept a lot of people alive in thirteen years."
   <!-- remembered: view_uha = trust (secret lean: hero +3) -->
2. "They don't come down to the Old Ward anyway. What do I care what they find?"
   <!-- remembered: view_uha = resent (secret lean: vigilante +3) -->
3. Nothing. You give him the kind of half-smile that ends conversations.
   <!-- remembered: view_uha = indifferent -->

`[if view_uha = trust]`
He grunts. "Sure. People in Meridian, anyway." But he looks back at the screen with something less sour on his face, and when the train jerks, he catches your elbow before you can lose your balance.

`[if view_uha = resent]`
"Ha. There it is." He points a finger at you like you've won something. "Nobody in a cape ever fixed a water main. I've been under this city thirty years. Never once seen one of them down there."

`[if view_uha = indifferent]`
He takes the hint. He goes back to glaring at the screen, and you go back to watching the river slide by below.

Your phone buzzes in your pocket.

**Choice: Who is it from?**

1. `[if Rosemary is alive]` **Rosemary, your little sister.** She has never once used a capital letter. `[if in New York]` *saw the breaking day parade feed from nyc. tell me fairfield isnt losing its mind again. also i need to tell u something later not over text. its fine. mostly* `[else]` *r u coming to the roof for fireworks tonight or are u being old again. also i need to tell u something but not over text. its fine. mostly*
   <!-- remembered: bond = family_rosemary -->
2. `[if Brian is alive]` **Brian, your older brother.** `[if in New York]` *Breaking Day traffic even out here in Brooklyn. Don't work a double tonight if you can help it. Call me Sunday.* `[else]` *Breaking Day. Tavern on 6th after your shift, first round's on me. Don't give me "tired" as an excuse.*
   <!-- remembered: bond = family_brian -->
3. `[if Amanda or Joshua is alive]` **{Amanda / Joshua}.** `[if in New York]` *Good morning sweetheart. Saw Fairfield on the morning news from New York. Eat something real before your shift. Don't worry about us.* `[else]` *Good morning sweetheart. The hallway light is flickering again and the super says Monday. Don't stay out too late around the parade crowds.*
   <!-- remembered: bond = family_parent -->
4. **Reuben, your best friend since you were twelve.** *Breaking Day. Tavern on 6th. You owe me from last time and I'm not accepting "tired" as payment. Also I got a job offer in Denver and I need someone to tell me not to take it.*
   <!-- remembered: bond = friend_reuben -->
5. **Eli, ten years old, Mrs. Ocampo's grandson, texting from his grandmother's phone.** *this is eli. grandma says i cant go on the roof for fireworks unless a grownup comes. ur a grownup right. please*
   <!-- remembered: bond = neighbor_eli -->

It isn't anything. It's the kind of message you get a dozen times a month, and you'll answer it at lunch. But you already know something about yourself that you've never had to test. If your phone rang one day and it was about them, you wouldn't stop to think. You would just go.

The train dives underground at the edge of Meridian, and the screen goes dark.

---

## 3. The Shift

`[if occupation = transit_tech]`
Your call today is a dead signal relay at the Cutler Yards interchange, sitting in a steel box on a catwalk forty feet above the freight tracks. The box was installed in 1987 and has been patched by six different technicians since, every one of them with their own ideas. You work through the morning with your fingers going numb and trains shaking the catwalk under you every eleven minutes. Your supervisor calls twice to ask if it's done yet. The second time you hold the phone out so he can hear the train.

`[if occupation = paralegal]`
The clinic's waiting room is full by nine: a woman with three kids and an eviction notice, a man whose landlord shut off the heat in September to make a point, a couple who don't speak much English and have brought every piece of paper they own in a grocery bag. You sort the bag into piles on your desk. Somewhere in there is the one letter that matters, and if you find it in time, they get to stay. You find it at a quarter to twelve.

`[if occupation = stringer]`
Your editor wants three hundred words on the parade by tonight. "Color," he says, "local angle," which means he wants someone from the Old Ward saying something either sweet or bitter. You spend the morning on Grand Street with your recorder, collecting quotes. Most people say *safe* and *grateful*. A woman selling pretzels says the capes never tip. You write that one down twice.

`[if occupation = care_aide]`
Your first client is Mr. Halvorsen, ninety-two, who calls you by his dead brother's name and cheats at cards. Your second is a woman your own age who will not walk again after a powered fight on Lakeshore Drive last spring. She doesn't talk about how it happened, and you don't ask. You change the dressing on her hip while the parade coverage plays on her TV with the sound off, and neither of you says anything about that either.

`[if occupation = door_security]`
Halcyon doesn't open until ten, but the owner has called everyone in early for a "Breaking Day meeting." It turns out the club is hosting an after-party for "people connected to the parade." He won't say who, but the guest list has three names that are only initials. He tells the door staff to be polite to everyone and not to touch anybody, no matter what. Someone asks what happens if one of the initials starts something. He looks at you for a long second and says, "Then you call me."

`[if occupation = range_officer]`
It's a slow morning at the range, which is good, because the air handler is broken again and the lanes smell like a struck match. A regular named Doyle spends an hour putting tight groups into a paper target with a hand-drawn cape on it. Then he asks if you think regular bullets would work. You tell him to keep his muzzle downrange. He laughs, but he does it.

At noon, it happens the way it does every Breaking Day. Every screen in Fairfield goes white, then black, and a single line of text comes up: **IN MEMORY OF THOSE WE HAVE LOST SINCE.**

One minute of silence, for everyone hurt in the years after the sky fell: in the fights, the accidents, the bad first weeks when people found what they had and had no idea what to do with it. Most of the city keeps the minute without thinking about it. You think about it, because you always do.

`[if any family members are deceased]`
Your mind goes first to the empty chairs in your own house—{deceased_names}—and the quiet arithmetic of who isn't coming back.

Thirteen years is long enough for something else to be taken from anyone.

**Choice: What else sits heavy when the screens go black?**

1. **Your family's hardware store.** Your grandfather opened it on the corner of Hollis and Sixth, and your family kept it open for forty-one years. Then a development firm wanted the corner. There were inspections, then fines, then a fire nobody could explain. Now there's a coffee shop.
   <!-- remembered: loss = family_store (development firm, unnamed) -->
2. **The life you were supposed to have.** At nineteen you ran the eight hundred meters, and you were good enough that people with money had started paying attention. Then a car ran the light on Lake Avenue and the driver didn't stop. Your knee never came back, and neither did the rest of it. They never found the car.
   <!-- remembered: loss = future (hit-and-run, driver unknown) -->
3. **Nothing else needs naming.** Whatever Fairfield took from you already has a name, and sixty seconds of black screens downtown won't give a single minute of it back.
   <!-- remembered: loss = quiet_weight -->

The screens come back. Somebody's phone pings. Across the room a man laughs at something, catches himself, and then laughs again more quietly. The city starts moving again.

You get back to work. That's what there is to do.

---

## 4. The Stone

By the time you get back to Hollis Street it's past seven and the sky over Meridian has gone orange. You can hear the parade from here: the bass of a marching band, coming across the river half a second late.

You don't go. You meant to, maybe. But your feet hurt, the letter is still in your jacket, and the evening goes a different way.

**Choice: How does the evening go?**

1. **The hole in the street.** The city has had Hollis torn up for a week, chasing a leak in a water main laid before anyone alive was born. The crew has gone home for the night and left the trench open behind orange fencing. On the heap of wet dirt beside it, every rock and chunk of broken brick shines under the streetlight. Except one. One stone doesn't catch the light at all. It's like a gap in the picture. You pick it up through the cuff of your sleeve, without quite knowing why, and carry it inside.
   <!-- remembered: found = buried (water main trench, Hollis St) -->
2. **The coat.** You stop at the thrift store on the corner for a winter coat, heavy wool, the kind nobody makes anymore. It's eight dollars. At home, hanging it up, you feel a weight in the hem. Something has been sewn into the lining on purpose, with small careful stitches. You cut them open with a kitchen knife. Somebody wanted to carry this everywhere and never lose it. Then the coat ended up on a rack for eight dollars.
   <!-- remembered: found = carried (sewn into a thrift-store coat; previous owner unknown) -->
3. **The floor.** The radiator finally does what it's been threatening for three winters and splits a seam, and rusty water spreads across your bedroom floor. You pry up the warped board under it to let the water drain. In the gap between the joists, wedged against the old brick, there's a stone. It has been under your bed. You can't stop wondering for how long.
   <!-- remembered: found = slipped (under the floorboards on Hollis St) -->

Now it sits on your kitchen table under the light.

It's the size of a walnut, irregular, gray going on black, with a seam through the middle the color of old honey. It isn't glowing. It isn't humming. If you'd seen it on a beach you would have stepped over it.

You know what it is anyway. **Magliblirium.** A Philosopher Stone. Everyone in Fairfield has heard the stories. Everyone knows someone who knows someone who swore they found a piece once and it turned out to be nothing. Thirteen years, people say. If there were any left, they'd have been found by now.

**Choice: What is your first thought?**

1. *Somebody should know about this.* The UHA tip line is printed on the back of every bus in the city. You take out your phone. But you want to be sure before you call, so you reach for the stone first.
   <!-- remembered: first_instinct = report -->
2. *These sell.* You've heard what people pay, and you've heard where. You think about the letter in your jacket, and you reach for the stone to feel how heavy it is.
   <!-- remembered: first_instinct = sell -->
3. You don't think anything at all. You just reach for it.
   <!-- remembered: first_instinct = none -->

It's warm. Not hot. It's warm the way a mug stays warm after the coffee is gone.

Then the warmth isn't in the stone anymore. It's in your palm, and then your wrist, and it moves up the inside of your arm slowly, like it's feeling its way along a dark hallway. You can't let go. You find, with a calm that will frighten you later, that you don't want to.

It's looking for something in you.

It finds it.

**Choice: What does it find?**

1. **Your bones go heavy.** Not tired: heavy, dense, *anchored*, as if the floor has stopped holding you up and started holding on to you. Through your feet you can feel the whole building settle on its old brick, and the ground under the building, and the deep slow ache of the ground under that.
   <!-- remembered: origin = earth -->
2. **A heat rises under your skin** like a fever that doesn't make you sick. The radiator's hiss suddenly sounds weak and far away. Your breath comes out hot enough that you can see it shimmer.
   <!-- remembered: origin = fire -->
3. **You hear the water.** It's in the pipes in the walls, in the glass by your bed, in the faucet that never quite stops dripping, and in your own veins. All of it is waiting, as if it's been waiting your whole life for you to say something.
   <!-- remembered: origin = water -->
4. **Every hair on your arms stands up.** The air in the room turns grainy, and you can feel its weight and its direction. Somewhere over the lake a storm you can't see is moving, and you know exactly where it is.
   <!-- remembered: origin = air -->
5. **The shadows lean toward you.** The lamp is still on. But the dark under the bed, behind the door, and in the corners has all turned to face you, the way a dog turns its head when it hears its name.
   <!-- remembered: origin = darkness -->
6. **You see the light itself.** Not the things it touches, but the light: bending around the window frame, pooling under the lamp, scattering off the dust. It has a texture. It looks like something you could pick up.
   <!-- remembered: origin = light -->
7. **The world comes in through your nose.** Wet plaster, rust, Mrs. Ocampo's detergent rising through the floor, a dog three buildings away, and your own blood. Your heart is beating very fast, and some old part of you is not afraid at all. It's hungry.
   <!-- remembered: origin = animal -->
8. **The clock on the wall stutters.** The second hand ticks, hangs, ticks. A drop of water falls from the kitchen faucet, and you see it land before it lands. For one long moment you are standing a little ahead of everything else.
   <!-- remembered: origin = time -->
9. **The walls get thin.** Through them, the building comes in like six radios on six stations: a baby dreaming in 2A, the couple next door arguing about money without raising their voices, Mrs. Ocampo downstairs praying under her breath in Tagalog. None of it is said out loud.
   <!-- remembered: origin = mental -->
10. **Everything suddenly makes sense.** The radiator, the lock on your door, the cheap clock on the wall: you can see how each one works, and why it fails, and three better ways to build it. Your head is full of drawings. Your hands want tools.
    <!-- remembered: origin = inventor -->

When you look down, the stone is going.

It doesn't break. It sinks into your skin the way water sinks into dry ground. The honey-colored seam goes first, then the gray. For a second there's a fine dust caught in the lines of your palm, and then there's nothing at all.

Your hand looks exactly like your hand.

`[SYSTEM: Power Forge. The player spends Hero Points within the chosen origin's power pool.]`

---

## 5. The Night

For a long time you just sit at the kitchen table and look at your hand.

Then, because you are a person and not a saint, you try it on purpose.

It isn't like flexing a muscle. It's more like remembering a word that has been on the tip of your tongue for years. You reach for the feeling you had when you touched the stone, and it's right there, closer than you expected and much bigger.

`[if origin = earth]`
The floorboard under your chair splits down its whole length with a crack like a gunshot, and one leg of the chair punches through to the joist.

`[if origin = fire]`
The kitchen curtain goes up in a sheet of yellow. You beat it out with a dish towel, burning your fingers, which makes no sense, because a minute ago you were the one on fire. The smoke alarm screams until you rip it off the ceiling.

`[if origin = water]`
Every pipe in the kitchen wall shrieks at once. The one under the sink bursts, and then the water spraying out of it freezes in midair into a white, jagged fan.

`[if origin = air]`
The kitchen window blows outward. You hear the glass hit Hollis Street three floors down, a long bright shatter, and then a car alarm and somebody swearing.

`[if origin = darkness]`
Every bulb in the apartment pops at once. You fumble for your phone's flashlight, and its beam goes a foot and then stops, as if the dark were a wall. It stays that way for most of a minute.

`[if origin = light]`
There is a flash that leaves you blind and gasping on the floor. When your sight comes back, a black line is scorched across the wall above the stove, straight as a ruler, right through the calendar.

`[if origin = animal]`
You don't break anything except yourself. Your hand goes through the cabinet door before you know you've moved. There's blood, a lot of it. Then, while you watch, the skin pulls itself shut, and the smell of the blood is the only thing left.

`[if origin = time]`
The glass you knock off the table hangs in the air at knee height. You stare at it. Then everything catches up at once: the glass hits the floor and shatters, and the clock on the wall jumps forward four minutes and stops for good.

`[if origin = mental]`
You push, just a little. Every person in the building wakes up at the same time. You hear all of them startle, all their hearts racing, all of them thinking *what was that* in a dozen different voices. The bathroom mirror cracks corner to corner from the pressure of your own headache.

`[if origin = inventor]`
You take the microwave apart to see if you can, and then put it back together better. It's much better. It also pulls so much power that the fuse box in the hall gives up, and the whole floor goes dark.

`[if household family member lives with player]`
Footsteps hurry down the narrow hall. {household_member} stops outside the kitchen doorway, rubbing sleep from their eyes, staring into the dim room.

"Hey—{name}? Are you okay? What just happened out here?"

`[else]`
Someone pounds on your door. Mr. Okafor from 3B, by the voice.

"Hey! You okay in there? What was that?"

**Choice: What do you tell them?**

1. You lie easily, and you're good at it: "Sorry! Dropped a whole shelf. I'm fine. Go back to bed."
   <!-- remembered: secrecy = lie -->
2. You face them and tell the truth, or the part of it you can say: "I don't know what happened." They look past you at the damage, and then at you, for a little too long.
   <!-- remembered: secrecy = half_truth (witness suspects something) -->
3. You say nothing. You stand very still in the dark until they finally give up and walk away.
   <!-- remembered: secrecy = silence -->

`[if secrecy = lie]`
"Shelf," comes the answer after a beat. "Okay. Okay." A pause. "Big shelf." Then the footsteps retreat.

`[if secrecy = half_truth]`
"Old building," they say finally. "Things happen." They don't believe it, and they know you know they don't. `[if Okafor]` He nods once, goes back to 3B, and you hear him lock his door. He has never locked it before. `[if household family]` They linger in the doorway a second longer before closing their bedroom door softly—watching your hands the whole time.

`[if secrecy = silence]`
One more knock, softer. "{name}?" Then the footsteps go away, and the hall is quiet again. You realize you've been holding your breath.

When it's quiet, you look at what you did. The repair will cost money. You don't have the money. The letter in your jacket pocket has not gone anywhere, and it doesn't care what happened in your kitchen tonight.

You climb out onto the fire escape—or step onto the back porch—because it's the only place that isn't broken.

Over Meridian, the fireworks have started. They burst gold and white over the lake, and a second later the sound reaches you, soft as somebody knocking at a far-off door. Down on Hollis Street a few people have come out onto their stoops to watch. Somebody's radio plays the parade coverage. An announcer is reading out the names of the alliance's founders, one by one, while the crowd downtown cheers each name.

Thirteen years ago, the sky fell, and the world decided what the pieces were for. Tonight a piece fell into your hand, and nobody is going to decide for you.

You sit on the cold iron with your knees pulled up and turn one question over and over: *What is this for?*

**Choice: What is the honest answer?**

1. ***Somebody has to be there when things fall.*** Not in Meridian, with cameras and banners, but here, where nobody comes. If you can stand between people and the worst of it, then that's where you're going to stand.
   <!-- remembered: intent = protect (True Alignment start: hero, +15 anchor; Public/UHA: unknown) -->
2. ***This city has been taking from you your whole life.*** The rent, the bills, the people, the years. Now you have something nobody can take back, and it's your turn.
   <!-- remembered: intent = take (True Alignment start: villain, +15 anchor; Public/UHA: unknown) -->
3. ***You don't trust any of them.*** Not the UHA, not the police, not the people who decide what counts as justice and who gets it. From now on, you decide what's right, and you answer to yourself.
   <!-- remembered: intent = trust_no_one (True Alignment start: vigilante, +15 anchor; Public/UHA: unknown) -->
4. ***You don't know yet.*** You don't know what this is for, or what you are now. Maybe that's the most honest answer anyone could give, and maybe you'll find out by doing things and seeing what you can live with.
   <!-- remembered: intent = undecided (True Alignment start: undecided; shaped purely by later choices) -->

The last firework fades over the lake. Downtown, the crowd is still cheering for people who will never know your name.

You go back inside, sweep up what you can, and lie awake until the radiator starts banging again.

---

## 6. Three Months Later

Winter comes to Fairfield the way it always does: all at once, sideways, off the lake.

You spend the three months learning in secret. Mostly at night, in places nobody goes: the dead rail spurs out past Cutler Yards, an empty grain elevator on the river, the roof of a parking structure Meridian forgot to finish. You learn how far you can push before it pushes back. You learn what it costs you in sleep, in food, and in how much attention you have left for everyone else. You get better. Not as fast as you want, but faster than you probably should.

Nobody knows. Or almost nobody.

`[if secrecy = half_truth]`
`[if household family]` {household_member} watches you across the kitchen sometimes and doesn't say anything. Once, in November, they leave a roll of duct tape and a fresh box of bandages beside your boots with no note. `[else]` Mr. Okafor watches you on the stairs sometimes and doesn't say anything. Once, in November, he leaves a roll of duct tape and a box of bandages outside your door with no note.

The rest of your life didn't wait for you to figure this out.

`[if need = home]` The new owners sent a second letter. December came, and the rent went up, just like they said it would.
`[if need = treatment]` The old pills started again in November. Everyone calls it a minor adjustment. You hear the difference in the voice every time.
`[if need = job]` You're still employed, technically. Your supervisor hasn't spoken to you in two weeks, which you know means something.
`[if need = debt]` The collection agency found your cell number, then your mailing address, and in December a man in a parked car outside Hollis Street wrote something down when you came home. You tell yourself it was nothing.

`[if bond = family_rosemary]` Rosemary still hasn't told you the thing she couldn't say over text. She says it's handled. She says it the way you say it.
`[if bond = family_brian]` Brian keeps asking if you're getting enough sleep, even when you insist you're fine.
`[if bond = family_parent]` You still haven't told them why your knuckles stay scraped in December. They haven't pushed—yet.
`[if bond = friend_reuben]` Reuben didn't take the Denver job. He says it was his own decision. You aren't sure it was.
`[if bond = neighbor_eli]` Eli has decided you're his friend now. He waits on the laundromat steps for you after school, even in the cold, until Mrs. Ocampo drags him back in.

Somewhere in those three months you also understood something you'd been circling since September. Sooner or later, someone is going to see you. When that happens, they'll need something to call you, and if you don't choose it, the news will.

**Choice: What will they call you?**

`[TEXT INPUT: alias]`
<!-- remembered: alias -->

**Choice: And when you go out, what do you wear?**

1. **Something people will remember.** A fitted suit in colors you chose yourself, with a mark on the chest that you drew forty times before you got it right. If you're going to be seen, you want to be seen clearly.
   <!-- remembered: costume = recognizable -->
2. **Something people will forget.** Thrift-store layers, a dark hood, and a scarf pulled up to the eyes. If anyone describes you afterward, they'll be describing half the Old Ward.
   <!-- remembered: costume = anonymous -->
3. **Something that ends arguments.** Dark, armored, with a face that isn't a face. You want anyone who sees you coming to have already decided not to try.
   <!-- remembered: costume = intimidating -->
4. **Nothing.** No mask. Just your own coat and your own face. If someone wants to know who you are, let them try to do something about it.
   <!-- remembered: costume = no_mask (unmaskedIdentity: true; consequences in Chapter 1+) -->

It's a Thursday night in late December, a little before midnight. The snow on Hollis Street has gone gray under the streetlights. You're walking home from somewhere you shouldn't have been, cold all the way to the bone, thinking about nothing more than sleep.

Then you hear it, under the hum of the city.

It's a long, low groan, deep in the brick, like a ship's hull bending. Then a sharp crack, and then another. You know the sound before you understand it. Some part of you has been listening for it since September, every time you passed that crack on the stairs.

A building on Hollis Street is starting to come down.

**End of Prologue.**
