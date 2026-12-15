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
> - Player is **24 years old** on the 13th anniversary of Breaking Day (11 years old when the asteroid broke apart).
> - Each choice ends in an HTML comment `<!-- remembered: ... -->`. That is what the game stores silently under the hood (`GameState.memories` / `alignment` / `family` / `background`). Mechanical Prologue choices display concise build/stat hints by default in the game UI while keeping hidden memories completely silent; Act 1+ story hints default to OFF unless enabled in Settings.
> - Blocks marked `[if ...]` are variant text; show only the one that matches.
> - Story time: Section 1 spans ages 11–24; Sections 2–6 take place on Breaking Day (13th anniversary, late September, Age 24); Section 7 is three months later (late December).
> - Canon Fairfield City districts: **Meridian** (downtown glass towers, UHA regional office), **Old Ward** (old brick quarter, Hollis Street), **Cutler Yards** (industrial side across the river, including East Rail & South Docks).
> - Fixed family first names (inheriting `{surname}`): Father **Joshua**, Mother **Amanda**, Older Brother **Brian**, Younger Sister **Rosemary** — 16 survival combinations plus living arrangement (`with_player`, `fairfield`, `out_of_city` e.g. New York, or mixed).
> - High School Crushes (3 female, 3 male + none): **Alice (F)**, **Claire (F)**, **Maya (F)** / **Damian (M)**, **Thomas (M)**, **Julian (M)** / **Nobody**.
> - 7-Tier Money-Gated Housing is chosen in **Section 7 (Three Months Later)** right after Post-HS savings + 3-month wages + Power Forge Wealth.

---

## Before You Begin

This story remembers.

The choices you make will be kept, and some of them will come back. Not always soon, and not always where you expect them. Nothing is marked as the right answer in advance, and there is no warning before the ones that matter.

Choose as if it counts.

---

## 1. Growing Up in Fairfield (Age 11 → 24)

You are eleven years old the night the sky cracks open.

Nobody in the Old Ward knows what is happening at first—only that every car on Hollis Street stops dead in the crosswalk and people step out onto the asphalt staring northeast over Lake Michigan. Hundreds of thin amber scratches drag slowly across the black water, silent from this far down.

Later everyone learns the short version: a rock the size of a small mountain was supposed to end the world, and people you will never meet threw unmanned machines at the exact same spot on it until it split in high orbit—no warheads, just metal and speed and math. Nobody asks where the pieces landed until ordinary people begin picking up strange veined stones—**Magliblirium**, though on the street everyone calls it the **Philosopher Stone**—and walking away able to lift a bus. No side effects. No fine print. Then came the heroes, the United Heroes Alliance, and the other kind.

You are eleven, standing in the damp September air with your sleeves pulled over your knuckles.

**Choice: Your name & gender**

`[TEXT INPUT: first name]` `[TEXT INPUT: last name]`
- Gender: Male / Female / Non-Binary / Custom (`[TEXT INPUT: gender]`)
- Pronouns: He / She / They
- Heritage / Ethnicity: Single selection, multi-select for **Mixed** heritage, or custom text *(pure roleplay, zero stat locks)*
<!-- remembered: name, surname, gender, pronouns, ethnicity -->

Even before anyone in Fairfield knew what a powered person looked like, kids on your block noticed one thing about you before anything else.

**Choice: Growing up, what were you best known for?**

1. **You were unusually strong for your age.** First one called to haul crates, move furniture, or shove a stuck freight door.
   <!-- remembered: childhood_primary = strength (+10) -->
2. **You were quick on your feet.** Fast around corners, hard to tag, impossible to pin down in an alley.
   <!-- remembered: childhood_primary = agility (+10) -->
3. **You could take a hit and keep going.** Cold mornings, long walks, bruised ribs—you just didn't stay down.
   <!-- remembered: childhood_primary = endurance (+10) -->
4. **You were sharp.** You figured out broken radios, homework, and adults' lies before anyone else finished talking.
   <!-- remembered: childhood_primary = intelligence (+10) -->
5. **You were stubborn and hard to rattle.** When older kids tried to push you around, you stared right back until they blinked.
   <!-- remembered: childhood_primary = psyche (+10) -->

Aside from that, the teachers and neighbors also noticed a quieter second habit.

**Choice: What else stood out about you as a kid?** *(Excludes primary strength)*

1. You had real physical strength behind your frame. *(STR +4)*
2. You moved with natural balance and quick reflexes. *(AGI +4)*
3. You had quiet stamina that outlasted everyone else. *(END +4)*
4. You picked up books and patterns faster than expected. *(INT +4)*
5. You had a calm nerve and an easy way of holding a room. *(PSY +4)*
<!-- remembered: childhood_secondary (+4) -->

Nobody grows up without a blind spot.

**Choice: What was your clearest weakness?** *(Excludes attributes already chosen above)*

1. **A little slight and underpowered.** Heavy lifting and straight-up brawls never came easy. *(STR -2)*
2. **A bit clumsy.** Loose floorboards, icy steps, and tight footwork had a way of catching you out. *(AGI -2)*
3. **Short-winded and easy to wear down.** Hard blows lingered longer than you ever admitted. *(END -2)*
4. **Scattered with books and theory.** Long lectures and dense paperwork always made your eyes glaze over. *(INT -2)*
5. **Soft-hearted and easy to shake.** Loud rooms and cold stares got under your skin faster than they should. *(PSY -2)*
<!-- remembered: childhood_weakness (-2) -->

Thirteen years is long enough for a city to change—and long enough for a family to scatter, or not make it. On the dresser sits an old four-by-six photograph of the {surname} family, soft at the edges from moving apartments.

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
**Choice: By the time you reach twenty-four, who else has a key to your place—and where are the rest of them?**

1. **They live right here with you.** Same roof, same radiator banging through the pipes, same thin walls on Hollis Street.
   <!-- remembered: living_arrangement = with_player -->
2. **You live alone here; they live across town in Fairfield.** Twenty minutes away in Cutler Yards or Old Ward—close enough for Sunday dinner, far enough to keep your doors shut.
   <!-- remembered: living_arrangement = fairfield_separate -->
3. **You live alone in Fairfield; they live out of state, in New York.** Different skyline, different time zone, long-distance phone calls on Sunday nights.
   <!-- remembered: living_arrangement = out_of_city_ny -->
4. `[if Rosemary is alive AND at least one other member is alive]` **Rosemary stays here with you; the rest of the family moved out to New York.**
   <!-- remembered: living_arrangement = mixed_rosemary_here -->
5. `[if Joshua or Amanda is alive AND Brian or Rosemary is alive]` **Your parent(s) share the place on Hollis Street with you; your sibling(s) left for New York.**
   <!-- remembered: living_arrangement = mixed_parents_here -->

High school came and went in four fast winters at Fairfield Central—brick corridors smelling of wet wool, cracked lockers, and fluorescent buzz. There was one person in those hallways you always noticed before you meant to.

**Choice: In high school, who did you have a thing for?**

1. **Alice (F).** Always two chapters ahead of the teacher, ink smudges on her thumb, sharp enough to dismantle an argument in three quiet sentences.
   <!-- remembered: hs_crush = alice -->
2. **Claire (F).** Track captain with tape wrapped around her ankles, fierce on the starting blocks, laughing like she never ran out of air.
   <!-- remembered: hs_crush = claire -->
3. **Maya (F).** Paint under her fingernails, headphones hanging around her neck, warm and a little reckless—the only one in the Old Ward who treated rules like rough drafts.
   <!-- remembered: hs_crush = maya -->
4. **Damian (M).** Varsity jacket worn thin at the elbows, competitive down to the bone, the guy everyone looked to when a game went sideways.
   <!-- remembered: hs_crush = damian -->
5. **Thomas (M).** Quiet in the back row with dog-eared notebooks, razor-sharp when he actually spoke, seeing angles nobody else caught.
   <!-- remembered: hs_crush = thomas -->
6. **Julian (M).** Easy smile, dry humor, always knowing a shortcut through every locked door in school—the kind of charm that got him out of trouble twice a week.
   <!-- remembered: hs_crush = julian -->
7. **Nobody.** You kept your head down, got through the bells, and saved your energy for surviving the week.
   <!-- remembered: hs_crush = none -->

**Choice: What were you actually doing—or known for—during those four years?**

1. **Varsity track and the boxing gym.** Early mornings, sore calves, and learning how to keep your hands up when someone swings first.
   <!-- remembered: hs_achievement = varsity_athletics (fighting +10, agility +2) -->
2. **Honors lab and the robotics club.** Staying past five o'clock soldering salvaged boards nobody else could make work.
   <!-- remembered: hs_achievement = academic_robotics (engineering +12, intelligence +2) -->
3. **The school newspaper and debate table.** Asking teachers questions they didn't want on the record.
   <!-- remembered: hs_achievement = school_paper (journalism +10, law +8) -->
4. **Theater crew and the social center of the lunchroom.** Reading a room in two seconds flat and knowing how to talk people down.
   <!-- remembered: hs_achievement = theater_social (charismatic +10, psyche +3) -->
5. **After-school shifts and alley scraps.** Working off the books to help with bills and learning early how to hold your ground.
   <!-- remembered: hs_achievement = street_shifts (fighting +10, marksmanship +6, +$400) -->
6. **Volunteering at the neighborhood clinic.** Taping sprains, sorting supplies, and learning how to stay calm around blood.
   <!-- remembered: hs_achievement = clinic_volunteer (firstAid +14, kind +6) -->

Then graduation ended, the bleachers emptied, and six years passed between eighteen and twenty-four.

**Choice: What defined those six years after high school?**

1. **College.** Four years of cramped dorms, night shifts, and student loans—walking out with a degree and a head sharpened by late-night exams.
   <!-- remembered: post_hs = college (INT +4, journalism +8, law +8, +$600) -->
2. **Straight into work and the trades.** Skipping the lecture halls, pulling overtime across Fairfield's rail yards and shops, and putting real money away.
   <!-- remembered: post_hs = trades_work (engineering +12, END +3, +$2,000) -->
3. **You joined the military.** Four years of early reveille, range drills, and learning to stay steady when everything goes loud—discharged and back in Fairfield by twenty-four.
   <!-- remembered: post_hs = military (fighting +15, marksmanship +15, END +4, +$2,500) -->
4. **Hustling and drifting.** Odd jobs, backroom card tables, and two restless years bouncing between Chicago and Milwaukee before drifting back to Fairfield with cash folded in your boot.
   <!-- remembered: post_hs = street_hustle (fighting +12, AGI +4, underworldInfamy +8, +$3,200) -->
5. **Staying close to home.** Taking local shifts, covering family bills, and becoming the person everyone called whenever something broke or someone got sick.
   <!-- remembered: post_hs = family_caretaker (firstAid +15, PSY +4, living family +12, +$1,100) -->

Now you are twenty-four years old, and it is late September again.

---

## 2. Morning (Age 24 — 412 Hollis Street)

The radiator wakes you before the alarm does. It bangs three times, hard, like someone with a grievance, and then settles into the long wet hiss it keeps up every morning from September to May.

Your apartment is a third-floor walk-up at 412 Hollis Street, in the Old Ward, over Ocampo's Wash & Fold. Two rooms, plus a kitchen that is really a hallway with a stove in it. The cornerstone says 1911. The floors slope toward the street, so a coin dropped by the bed ends up under the window.

Hollis is already loud. A delivery truck idles at the curb. Somebody two blocks over is leaning on a horn. And under all of it, thin and tinny from somebody's radio, a news voice is saying the two words it will say all day: *Breaking Day.* Thirteen years since the night you stood outside at eleven years old watching the sky burn.

You swing your legs out of bed. The floor is cold. On the dresser, propped against the mirror beside the creased family photo, your work badge shows your twenty-four-year-old face looking about as rested as you feel.

**Mirror & Everyday Wardrobe (Age 24 — Interactive Customizer, pure roleplay):**
- Height, Body Build, Face & Expression, Hair Style & Color, Eye Color, Distinguishing Mark (optional custom), and Everyday Civilian Clothes (presets or custom text).

**Choice: The badge on the dresser. Where does it get you in?**

1. **Fairfield Transit Authority, Maintenance.** *(skill: engineering)*
2. **Old Ward Tenants' Law Clinic.** *(skill: law)*
3. **The *Ward Report*.** *(skill: journalism)*
4. **Lakeshore Home Care.** *(skill: firstAid)*
5. **Halcyon, a club in Meridian.** *(skill: fighting)*
6. **Cutler Yards Indoor Range.** *(skill: marksmanship)*

You pull on yesterday's jeans and go into the kitchen. The thing you have been avoiding is on the counter:

**Choice: What is it?** (`home` rent hike / dynamic `treatment` insurance denial / `job` second written warning / `debt` $11,400 collection notice)

On the stairs down, you notice the crack in the plaster along 412 Hollis again—running past the second-floor landing toward the street door. Downstairs, Mrs. Ocampo hauls up the laundromat shutter and tells you that you look tired.

---

## 3. Commute & 4. The Shift

- Green Line over Old Ward roofs, brown river, Meridian glass towers, **13 YEARS. STILL STANDING**, seven-year disappearance of **Knightmare**, Fairfield Water Department man (`trust` / `resent` / `indifferent`).
- Phone buzz: Living family (`Rosemary` / `Brian` / `Parent`, adapting if in New York), **Reuben**, **Eli**, or an unexpected Breaking Day text from your **High School Crush** (`Alice`, `Claire`, `Maya`, `Damian`, `Thomas`, or `Julian`).
- 6 tailored occupation shift vignettes + noon Breaking Day minute of silence (**IN MEMORY OF THOSE WE HAVE LOST SINCE**) + dynamic loss reflection (`family_store` / `future` / `quiet_weight`).

---

## 5. The Stone & Power Forge

- Evening discovery (`buried` Hollis water-main trench / `carried` $8 thrift coat / `slipped` under bedroom floorboards).
- Walnut-sized **Magliblirium** (*Philosopher Stone*) with a honey-colored seam → first instinct (`report` / `sell` / `none`).
- Warmth climbing up the wrist → 10 tactile origin awakenings (`earth` through `inventor`) → **Power Forge** (including optional *Independent Wealth* upgrades!).

---

## 6. The Night

- Trying the power on purpose → 10 origin-specific apartment accidents at 412 Hollis.
- Household family member down the hall (if `with_player`) OR **Mr. Okafor from 3B** pounding on the door (`lie` / `half_truth` / `silence`).
- Fire escape over Hollis Street watching Meridian's fireworks → 4 honest motivations (`protect` → Hero, `take` → Villain, `trust_no_one` → Vigilante, `undecided` → Uncommitted).

---

## 7. Three Months Later (Late December & Money-Gated Housing)

Winter comes to Fairfield sideways off the lake. Three months of secret training out past Cutler Yards and Meridian. Okafor (or household family) leaving duct tape and bandages if `half_truth`. Your pressing `need` and `bond` follow-ups play out.

Between your savings from the past six years, three months of paychecks, and whatever else you managed to pull together, December arrives—and with the lease turning over, you decide where you are actually living now.

**Choice: Where do you live in Fairfield City?** *(Selectable based on current money; Basement Studio always selectable)*

1. **A basement studio under 412 Hollis Street, Old Ward ($850/month).** *(Always available)*
2. **A shared walk-up flat at 412 Hollis Street, Old Ward ($1,050/month).** *(Requires $1,050+)*
3. **Your third-floor walk-up at 412 Hollis Street, Old Ward ($1,350/month).** *(Requires $1,350+)*
4. **A narrow brick rowhouse on Hollis Street, Old Ward ($1,550/month).** *(Requires $1,550+)*
5. **A renovated riverfront loft in Cutler Yards ($2,200/month).** *(Requires $2,200+)*
6. **A one-bedroom glass high-rise apartment in downtown Meridian ($3,500/month).** *(Requires $3,500+)*
7. **A penthouse overlooking Lake Michigan in Meridian ($6,000/month).** *(Requires $6,000+)*
<!-- remembered: home_type, rent -->

Then **Alias**, **Costume** (`recognizable`, `anonymous`, `intimidating`, `no_mask`, or **5th option: `custom` free-text description**), and Thursday night in late December walking past Hollis Street:

*A building on Hollis Street is starting to come down.*

**End of Prologue.**
