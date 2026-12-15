import type { SceneNode } from '../../../types/scene';
import {
  fairAdd,
  formatFamilyLocation,
  getDeceasedFamilyMembers,
  getLivingFamilyMembers,
  healHp,
  recordAlignmentAction,
} from '../../../engine/stats';
import { hasMemory, markMemoryCalledBack, recordHiddenMemory } from '../../../engine/memory';
import { spendHubSlot } from './helpers';

export const HUB_SOCIAL_SCENES: Record<string, SceneNode> = {
  // --- FAMILY VISITS (JOSHUA, AMANDA, BRIAN, ROSEMARY) ---
  hub_family: {
    id: 'hub_family',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Family',
    heading: (s) =>
      getLivingFamilyMembers(s).length > 0
        ? `The ${s.civilian.surname} Family`
        : 'Lakefront Memorial Bench',
    paragraphs: (s) => {
      const living = getLivingFamilyMembers(s);
      const deceased = getDeceasedFamilyMembers(s);

      if (living.length === 0) {
        const soloLines = [
          'Lake Michigan wind bites through your jacket as you sit on the weathered cedar bench overlooking Fairfield’s breakwater. No one waiting at home; no missed calls from family.',
          `You think of Joshua, Amanda, Brian, and Rosemary ${s.civilian.surname}—and quietly ask yourself what they would think of the person you are becoming behind the mask.`,
        ];
        if (deceased.some((d) => d.lossCategory === 'collateral_frozenstar_meltdown')) {
          soloLines.push(
            'Across the dark water, Meridian’s skyline glows bright—the same towers that watched Frozenstar and Meltdown turn your family’s life into a footnote.',
          );
        } else if (deceased.some((d) => d.lossCategory === 'police')) {
          soloLines.push(
            'A Fairfield PD cruiser rolls slowly along the lakefront drive behind you. Your jaw tightens before you even realize it.',
          );
        }
        return soloLines;
      }

      const lines = [
        `Stepping out of the mask for an evening reminds you what is actually at stake. Your surviving family: ${living
          .map((m) => `${m.firstName} (${m.role} · ${formatFamilyLocation(m)}, Bond ${m.relationship}%)`)
          .join(' · ')}.`,
      ];
      if (deceased.length > 0) {
        lines.push(
          `Even on warm evenings, the empty chairs left by ${deceased.map((d) => d.firstName).join(', ')} linger quietly in the corners of the room.`,
        );
        if (deceased.some((d) => d.lossCategory === 'collateral_frozenstar_meltdown')) {
          lines.push(
            'Nobody at the table says the names Frozenstar or Meltdown out loud anymore—they don’t have to.',
          );
        }
      }
      lines.push('Who will you spend this evening with?');
      return lines;
    },
    choices: [
      {
        id: 'family_visit_joshua',
        label: (s) =>
          s.family.joshua.location === 'out_of_city'
            ? `Call your father, Joshua ${s.civilian.surname}, long-distance in ${s.family.joshua.cityName ?? 'New York'} from the fire escape.`
            : s.family.joshua.location === 'with_player'
              ? `Sit up late at the kitchen table with your father, Joshua ${s.civilian.surname}, fixing an old radio over black coffee.`
              : `Have coffee and fix an old radio on the porch across town with your father, Joshua ${s.civilian.surname}.`,
        visible: (s) => s.family.joshua.alive,
        hint: { kind: 'relationship', label: '1 Slot · Joshua +18, Kind +6, +15 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_joshua');
          s.flags['visited_family_hub'] = true;
          s.family.joshua.relationship = fairAdd(s.family.joshua.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 6);
          const healed = healHp(s, 15);
          recordHiddenMemory(s, {
            id: 'hub_family_visited_joshua',
            subject: 'family_joshua',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
          });
          s.narrativeFeed.push(
            s.family.joshua.location === 'out_of_city'
              ? `Static crackles softly on the line from ${s.family.joshua.cityName ?? 'New York'}. Joshua listens to the traffic beneath your window and says quietly, "Whatever you’re carrying out in Fairfield, kid, don’t let it turn you hollow." (+${healed} HP)`
              : `Joshua doesn’t ask why your knuckles are scraped—he just hands you a hot mug and says, "Whatever you’re carrying out there, kid, don’t let Fairfield turn you hollow." (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_visit_amanda',
        label: (s) =>
          s.family.amanda.location === 'out_of_city'
            ? `Call your mother, Amanda ${s.civilian.surname}, in ${s.family.amanda.cityName ?? 'New York'} and catch up while the kettle boils.`
            : s.family.amanda.location === 'with_player'
              ? `Share a late dinner right at home with your mother, Amanda ${s.civilian.surname}.`
              : `Share a late dinner at the kitchen table across town with your mother, Amanda ${s.civilian.surname}.`,
        visible: (s) => s.family.amanda.alive,
        hint: { kind: 'relationship', label: '1 Slot · Amanda +18, Kind +8, +20 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_amanda');
          s.flags['visited_family_hub'] = true;
          s.family.amanda.relationship = fairAdd(s.family.amanda.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 8);
          const healed = healHp(s, 20);
          recordHiddenMemory(s, {
            id: 'hub_family_visited_amanda',
            subject: 'family_amanda',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
          });
          s.narrativeFeed.push(
            s.family.amanda.location === 'out_of_city'
              ? `Even from ${s.family.amanda.cityName ?? 'New York'}, Amanda hears the exhaustion in your voice within ten seconds and stays on the line until you promise to get real sleep. (+${healed} HP)`
              : `Amanda catches the new bruise along your jawline before you even sit down, presses an ice pack into your palm, and makes you stay until your plate is clean. (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_visit_brian',
        label: (s) =>
          s.family.brian.location === 'out_of_city'
            ? `Call your older brother, Brian ${s.civilian.surname}, in ${s.family.brian.cityName ?? 'New York'} and trade dry stories over the phone.`
            : `Shoot pool and swap street rumors at a quiet corner tavern with your older brother, Brian ${s.civilian.surname}.`,
        visible: (s) => s.family.brian.alive,
        hint: { kind: 'relationship', label: '1 Slot · Brian +18, Cautious +6, +15 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_brian');
          s.flags['visited_family_hub'] = true;
          s.family.brian.relationship = fairAdd(s.family.brian.relationship, 18);
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          const healed = healHp(s, 15);
          recordHiddenMemory(s, {
            id: 'hub_family_visited_brian',
            subject: 'family_brian',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
          });
          let brianRumor =
            'Brian laughs over a scratched cue ball and mentions that dockworkers saw Ironjacks runners scrambling out of East Rail after someone in a mask shook them up.';
          if (hasMemory(s, 'ch1_alvarez_extorted')) {
            markMemoryCalledBack(s, 'ch1_alvarez_extorted');
            brianRumor =
              'Brian lowers his voice over the pool table, saying guys at the yard heard the new mask in East Rail didn’t just chase off the Ironjacks—they squeezed old man Alvarez for his register too.';
          } else if (hasMemory(s, 'ch1_toby_brutalized')) {
            markMemoryCalledBack(s, 'ch1_toby_brutalized');
            brianRumor =
              'Brian shakes his head over the pool table: word around East Rail is the new masked heavyweight put two Ironjacks kids in urgent care without blinking.';
          } else if (hasMemory(s, 'ch1_toby_spared_clean') || hasMemory(s, 'ch1_toby_empathic_calm')) {
            markMemoryCalledBack(s, 'ch1_toby_spared_clean');
            markMemoryCalledBack(s, 'ch1_toby_empathic_calm');
            brianRumor =
              'Brian grins over a scratched cue ball, saying East Rail shopkeepers can’t stop talking about how the new mask actually let a scared neighborhood kid walk away instead of breaking his bones.';
          }
          s.narrativeFeed.push(`${brianRumor} (+${healed} HP)`);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_visit_rosemary',
        label: (s) =>
          s.family.rosemary.location === 'out_of_city'
            ? `Video-call your younger sister, Rosemary ${s.civilian.surname}, in ${s.family.rosemary.cityName ?? 'New York'} while she shows you her latest sketches.`
            : s.family.rosemary.location === 'with_player'
              ? `Split hot cider on the steps outside Hollis Street with your younger sister, Rosemary ${s.civilian.surname}.`
              : `Walk the lakefront boardwalk and grab hot cider with your younger sister, Rosemary ${s.civilian.surname}.`,
        visible: (s) => s.family.rosemary.alive,
        hint: { kind: 'relationship', label: '1 Slot · Rosemary +18, Kind +8, +15 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_rosemary');
          s.flags['visited_family_hub'] = true;
          s.family.rosemary.relationship = fairAdd(s.family.rosemary.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 8);
          const healed = healHp(s, 15);
          recordHiddenMemory(s, {
            id: 'hub_family_visited_rosemary',
            subject: 'family_rosemary',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
          });
          const roseComment = hasMemory(s, 'ch1_alvarez_extorted')
            ? 'Rosemary sketches the Fairfield skyline and frowns, saying everyone at the bus stop thinks the new East Rail mask is just another shark wearing nicer armor.'
            : hasMemory(s, 'ch1_toby_spared_clean') || hasMemory(s, 'ch1_toby_empathic_calm')
              ? 'Rosemary sketches the Fairfield skyline and smiles faintly, saying her friend’s uncle at the corner bodega swears the new East Rail mask actually cares about regular people.'
              : 'Rosemary sketches the Fairfield skyline in her pocket notebook and asks softly whether that new masked figure in East Rail is trying to help—or just starting a war.';
          s.narrativeFeed.push(`${roseComment} (+${healed} HP)`);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_help_bills',
        label: (s) => {
          const living = getLivingFamilyMembers(s);
          const allOut = living.length > 0 && living.every((m) => m.location === 'out_of_city');
          return allOut
            ? `Wire $200 to ${living[0].cityName ?? 'New York'} to help cover groceries and winter utilities.`
            : 'Quietly slip $200 into the household envelope to help cover groceries and winter utilities.';
        },
        visible: (s) => getLivingFamilyMembers(s).length > 0 && !s.flags['helped_family_bills'],
        selectable: (s) => s.money >= 200,
        disabledReason: 'Needs $200.',
        hint: { kind: 'cost', label: 'Free Slot · -$200 · All Living Family +10, Kind +6' },
        effect: (s) => {
          s.money -= 200;
          s.flags['helped_family_bills'] = true;
          s.flags['visited_family_hub'] = true;
          for (const member of getLivingFamilyMembers(s)) {
            s.family[member.id].relationship = fairAdd(s.family[member.id].relationship, 10);
          }
          recordHiddenMemory(s, {
            id: 'hub_family_helped_bills',
            subject: `family_${getLivingFamilyMembers(s)[0].id}`,
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
            rippleEcho:
              'Inside the family kitchen, a folded $200 bill sits tucked beside the winter heating notice—quiet proof you have not forgotten where you came from.',
          });
          s.personality.kind = fairAdd(s.personality.kind, 6);
          s.narrativeFeed.push(
            'You leave $200 folded beside the utility bills—one small weight lifted off the people you still have left.',
          );
        },
        nextSceneId: 'hub_family',
      },
      {
        id: 'family_memorial_vigil',
        label: 'Sit by the breakwater in silence, honor their memory, and steady your resolve.',
        visible: (s) => getLivingFamilyMembers(s).length === 0,
        hint: { kind: 'relationship', label: '1 Slot · Cautious +8, +20 HP rest' },
        effect: (s) => {
          spendHubSlot(s, 'family_memorial');
          s.flags['visited_family_hub'] = true;
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
          const healed = healHp(s, 20);
          s.narrativeFeed.push(
            `You linger by the cold lake water until the noise in your head quiets down. (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- FAIRFIELD CITY CONTACTS ---
  hub_social: {
    id: 'hub_social',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Contacts',
    heading: 'Meet a Contact in Fairfield City',
    paragraphs: () => [
      'Fairfield City runs on quiet favors—from Precinct 4 detectives to South Docks brokers and visiting UHA staff. Who will you meet tonight?',
    ],
    choices: [
      {
        id: 'social_halloway',
        label: 'Meet Detective Nora Halloway behind Precinct 4 to share notes on Ironjacks suppliers.',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'relationship', label: '1 Slot · PD/UHA · Hero +4 · Halloway +18, Public Trust +8' },
        effect: (s) => {
          spendHubSlot(s, 'social_halloway');
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 4,
            visibility: 'witnessed_uha',
            sceneId: 'hub_social_halloway',
          });
          s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 18);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 8);
          let hallowayLine =
            'Halloway hands you a coffee cup and shares precinct wire summaries—warning that bigger crews from Chicago are starting to eye Fairfield’s rail corridors.';
          if (hasMemory(s, 'ch1_halloway_mind_fogged')) {
            markMemoryCalledBack(s, 'ch1_halloway_mind_fogged');
            hallowayLine =
              'Halloway rubs her temples over a paper coffee cup, frowning slightly as she glances at your silhouette. "Funny thing about East Rail—my dashcam shows three dead seconds I can’t account for. Don’t make me regret trusting my gut on you."';
          } else if (hasMemory(s, 'ch1_alvarez_extorted')) {
            markMemoryCalledBack(s, 'ch1_alvarez_extorted');
            hallowayLine =
              'Halloway keeps one hand near her coat pocket. "Mateo Alvarez wouldn’t sign a statement, which tells me somebody scared him worse than Sledge did. Keep your nose clean if you want my wire summaries."';
          } else if (hasMemory(s, 'ch1_halloway_street_split')) {
            markMemoryCalledBack(s, 'ch1_halloway_street_split');
            hallowayLine =
              'Halloway smirks dryly as she passes over a coffee cup. "Evidence room is still missing a few hundred dollars from East Rail, though somehow six corner shops made rent Monday. Don’t push your luck."';
          } else if (hasMemory(s, 'ch1_halloway_trusted_duffel')) {
            markMemoryCalledBack(s, 'ch1_halloway_trusted_duffel');
            hallowayLine =
              'Halloway greets you with rare warmth and passes over precinct wire summaries. "Turning in that duffel clean earned you real capital with me—and word is Chicago crews are eyeing our rail lines next."';
          }
          s.narrativeFeed.push(hallowayLine);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_sal_broker',
        label: 'Rendezvous with South Docks broker Sal at the Half-Anchor lounge for street intel and gray-market leads.',
        hint: { kind: 'relationship', label: '1 Slot · Secret · Vigilante/Villain +4 · Sal +18, +$300' },
        effect: (s) => {
          spendHubSlot(s, 'social_sal');
          recordAlignmentAction(s, {
            axis: s.alignment.trueAlignment === 'villain' ? 'villain' : 'vigilante',
            amount: 4,
            visibility: 'secret',
            sceneId: 'hub_social_sal',
          });
          s.relationships.docksBroker = fairAdd(s.relationships.docksBroker, 18);
          s.money += 300;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 6);
          let salLine =
            'Sal slides $300 across the booth for a tip on Sledge’s crew and remarks quietly that nobody has seen a real heavyweight since Knightmare vanished seven years ago.';
          if (hasMemory(s, 'ch1_sledge_secret_deal')) {
            markMemoryCalledBack(s, 'ch1_sledge_secret_deal');
            salLine =
              'Sal taps the table with a knowing smirk and slides $300 across. "Word already reached South Docks that you cut a quiet deal with Sledge in the rain. Smart operators last longer than heroes here."';
          } else if (hasMemory(s, 'ch1_alvarez_extorted')) {
            markMemoryCalledBack(s, 'ch1_alvarez_extorted');
            salLine =
              'Sal pours two glasses and slides $300 across the vinyl booth. "Heard you took over Alvarez’s block yourself. If you’re claiming East Rail, we’ve got plenty of business to talk about."';
          } else if (hasMemory(s, 'ch1_toby_brutalized')) {
            markMemoryCalledBack(s, 'ch1_toby_brutalized');
            salLine =
              'Sal slides $300 across carefully, keeping his hands visible. "Half the runners on East Rail are jumpy after what you did behind Alvarez’s bodega—good for leverage, bad for quiet deals."';
          }
          s.narrativeFeed.push(salLine);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_uha_liaison',
        label: 'Attend an informal rooftop check-in with a United Heroes Alliance (UHA) Midwest liaison passing through from Chicago.',
        visible: (s) => s.alignmentPath !== 'villain',
        hint: { kind: 'relationship', label: '1 Slot · UHA Desk · Hero +5 · UHA Contact +20, Standing +12' },
        effect: (s) => {
          spendHubSlot(s, 'social_uha');
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 5,
            visibility: 'witnessed_uha',
            sceneId: 'hub_social_uha',
          });
          s.relationships.uhaContact = fairAdd(s.relationships.uhaContact, 20);
          s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, 12);
          s.narrativeFeed.push(
            'The UHA liaison doesn’t ask for your legal name—no registration, no leash—only offers an encrypted emergency beacon frequency if a disaster hits Fairfield faster than Chicago can scramble.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'social_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
