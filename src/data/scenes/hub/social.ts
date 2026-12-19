import type { SceneNode } from '../../../types/scene';
import {
  fairAdd,
  formatFamilyLocation,
  getDeceasedFamilyMembers,
  getLivingFamilyMembers,
  healHp,
  recordAlignmentAction,
} from '../../../engine/stats';
import {
  hasMemory,
  markMemoryCalledBack,
  markRumorResolvedForNpc,
  recordHiddenMemory,
} from '../../../engine/memory';
import { getNpcRumorBeat } from '../rumorNetwork';
import { canAccessOfficialContact } from '../../../engine/alignment';
import { getHubTimeSnapshot } from '../../../engine/hubTime';
import {
  buildHubContactPersonalityChoices,
  getContactVoiceNote,
} from '../../../engine/personalityVoice';
import { spendHubSlot } from './helpers';
import {
  getFamilyMemberExtraNote,
  getFamilyOpeningFlavor,
  getHallowayHubProfileLine,
  getHallowayProfileChoice,
  getOriginReactivity,
  getSalProfileChoice,
  getSalProfileLine,
  getUhaProfileChoice,
  getUhaProfileLine,
  isUnmasked,
} from '../characterReactivity';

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
          `You think of Joshua, Amanda, Brian, and Rosemary ${s.civilian.surname}—and quietly ask yourself what they would think of the person you are becoming${isUnmasked(s) ? ' out on these streets' : ' behind the mask'}.`,
          getFamilyOpeningFlavor(s),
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
        `${isUnmasked(s) ? 'Stepping away from the streets' : 'Stepping out of the mask'} for an evening reminds you what is actually at stake. Your surviving family: ${living
          .map((m) => `${m.firstName} (${m.role} · ${formatFamilyLocation(m)}, Bond ${m.relationship}%)`)
          .join(' · ')}.`,
        getFamilyOpeningFlavor(s),
      ];
      const clock = getHubTimeSnapshot(s);
      if (clock.familyDinnerMissed && !s.flags['visited_family_hub']) {
        lines.push(
          'You already missed Saturday’s family dinner while running Fairfield’s nights. The dishes are cleared and the house is quieter now—showing up tonight is an apology as much as a visit.',
        );
      } else if (clock.familyDinnerUrgent) {
        lines.push(
          'Saturday dinner is still waiting tonight—if you spend this evening elsewhere, the weekend will slip by without seeing them.',
        );
      }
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
          const makingAmends =
            Boolean(s.flags['hub_missed_family_dinner']) && !s.flags['made_amends_family_dinner'];
          if (makingAmends) s.flags['made_amends_family_dinner'] = true;
          s.flags['visited_family_hub'] = true;
          spendHubSlot(s, 'family_joshua');
          s.family.joshua.relationship = fairAdd(s.family.joshua.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 6);
          s.personality.openness = fairAdd(s.personality.openness, 4);
          const healed = healHp(s, 15);
          recordHiddenMemory(s, {
            id: 'hub_family_visited_joshua',
            subject: 'family_joshua',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
          });
          const amendsNote = makingAmends
            ? ' He lets out a long breath over missing Saturday dinner—"Just tell me next time, kid. An empty chair gets loud fast." '
            : ' ';
          const joshuaBase =
            s.family.joshua.location === 'out_of_city'
              ? `Static crackles softly on the line from ${s.family.joshua.cityName ?? 'New York'}. Joshua hears the exhaustion in your voice and immediately lays into you about staying off East Rail after dark—stern and loud only because protecting his family is the one duty he refuses to fail.`
              : `Joshua spots your scraped knuckles before the coffee even cools and gives you a sharp, protective lecture about keeping out of East Rail’s crossfire—firm and vocal, yet sliding a hot mug into your hands the moment you promise to be careful.`;
          s.narrativeFeed.push(
            `${joshuaBase}${amendsNote.trimEnd()}${getFamilyMemberExtraNote(s, 'joshua')} (+${healed} HP)`,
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
          const makingAmends =
            Boolean(s.flags['hub_missed_family_dinner']) && !s.flags['made_amends_family_dinner'];
          if (makingAmends) s.flags['made_amends_family_dinner'] = true;
          s.flags['visited_family_hub'] = true;
          spendHubSlot(s, 'family_amanda');
          s.family.amanda.relationship = fairAdd(s.family.amanda.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 8);
          s.personality.openness = fairAdd(s.personality.openness, 4);
          const healed = healHp(s, 20);
          recordHiddenMemory(s, {
            id: 'hub_family_visited_amanda',
            subject: 'family_amanda',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
          });
          const amendsNote = makingAmends
            ? ' She pulls out the foil-wrapped plate she saved from Saturday without a word of blame, hugging you half a second longer than usual.'
            : '';
          const amandaBase =
            s.family.amanda.location === 'out_of_city'
              ? `Even from ${s.family.amanda.cityName ?? 'New York'}, Amanda hears the strain in your voice within ten seconds—reassuring you warmly that she’s always on your side and staying on the line until you promise to get real rest.`
              : `Amanda catches the faint bruise along your jawline before you even sit down, presses a wrapped ice pack into your palm with gentle warmth, and tells you softly that whatever you’re choosing out there, she’ll always be in your corner—just come home whole.`;
          s.narrativeFeed.push(
            `${amandaBase}${amendsNote}${getFamilyMemberExtraNote(s, 'amanda')} (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_visit_brian',
        label: (s) =>
          s.family.brian.location === 'out_of_city'
            ? `Call your older brother, Brian ${s.civilian.surname}, in ${s.family.brian.cityName ?? 'New York'} between his EMT shifts to check in.`
            : `Grab coffee and late diner food with your older brother, Brian ${s.civilian.surname}, right after his EMT shift.`,
        visible: (s) => s.family.brian.alive,
        hint: { kind: 'relationship', label: '1 Slot · Brian +18, Cautious +6, +15 HP rest' },
        effect: (s) => {
          const makingAmends =
            Boolean(s.flags['hub_missed_family_dinner']) && !s.flags['made_amends_family_dinner'];
          if (makingAmends) s.flags['made_amends_family_dinner'] = true;
          s.flags['visited_family_hub'] = true;
          spendHubSlot(s, 'family_brian');
          s.family.brian.relationship = fairAdd(s.family.brian.relationship, 18);
          s.personality.cautious = fairAdd(s.personality.cautious, 6);
          s.personality.openness = fairAdd(s.personality.openness, 4);
          const healed = healHp(s, 15);
          recordHiddenMemory(s, {
            id: 'hub_family_visited_brian',
            subject: 'family_brian',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
          });
          const amendsNote = makingAmends
            ? ' He gives you a quiet, forgiving nod about missing Saturday dinner—"I know what double shifts feel like, just don’t disappear on us."'
            : '';
          const streetTag = isUnmasked(s) ? 'bare-faced newcomer' : 'new mask';
          let brianRumor = isUnmasked(s)
            ? 'Brian waves off your questions about his double shifts with a gentle smile, insisting he’s fine—and mentions that neighbors on his ambulance route saw Ironjacks runners scrambling out of East Rail after an unmasked newcomer shook them up.'
            : 'Brian waves off your questions about his double shifts with a gentle smile, insisting he’s fine—and mentions that neighbors on his ambulance route saw Ironjacks runners scrambling out of East Rail after someone in a mask shook them up.';
          if (hasMemory(s, 'ch1_alvarez_extorted')) {
            markMemoryCalledBack(s, 'ch1_alvarez_extorted');
            brianRumor = `Brian’s gentle smile fades into quiet concern over his coffee cup—he heard from folks near the clinic that the ${streetTag} in East Rail didn’t just chase off the Ironjacks, they squeezed old man Alvarez for his register too. "Hard enough watching ordinary people get hurt," he says softly.`;
          } else if (hasMemory(s, 'ch1_toby_brutalized')) {
            markMemoryCalledBack(s, 'ch1_toby_brutalized');
            brianRumor = `Brian rubs his tired eyes before forcing a small smile: his crew treated two badly bruised Ironjacks kids at Fairfield General triage, both too terrified to give real names. "Whoever that ${streetTag} is," he murmurs, "I hope they remember there are real people under those bruises."`;
          } else if (hasMemory(s, 'ch1_toby_spared_clean') || hasMemory(s, 'ch1_toby_empathic_calm')) {
            markMemoryCalledBack(s, 'ch1_toby_spared_clean');
            markMemoryCalledBack(s, 'ch1_toby_empathic_calm');
            brianRumor = `Brian’s tired face lights up with a warm, genuine smile over his coffee—saying East Rail shopkeepers and clinic staff can’t stop talking about how the ${streetTag} actually let a frightened neighborhood kid walk away unharmed.`;
          }
          const brianIndirect = getNpcRumorBeat(s, 'brian');
          const brianHubRumor = brianIndirect ? ` ${brianIndirect.npcComment}` : '';
          if (brianIndirect) {
            markRumorResolvedForNpc(s, 'brian', brianIndirect.memoryId);
          }
          s.narrativeFeed.push(
            `${brianRumor}${amendsNote}${brianHubRumor}${getFamilyMemberExtraNote(s, 'brian')} (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'family_visit_rosemary',
        label: (s) =>
          s.family.rosemary.location === 'out_of_city'
            ? `Video-call your sixteen-year-old sister, Rosemary ${s.civilian.surname}, in ${s.family.rosemary.cityName ?? 'New York'} while she quietly shows you her latest sketchbook.`
            : s.family.rosemary.location === 'with_player'
              ? `Share hot cider at the kitchen table with your sixteen-year-old sister, Rosemary ${s.civilian.surname}, after she finishes her homework.`
              : `Walk quietly along the lakefront and share hot cider with your sixteen-year-old sister, Rosemary ${s.civilian.surname}, after school.`,
        visible: (s) => s.family.rosemary.alive,
        hint: { kind: 'relationship', label: '1 Slot · Rosemary +18, Kind +8, +15 HP rest' },
        effect: (s) => {
          const makingAmends =
            Boolean(s.flags['hub_missed_family_dinner']) && !s.flags['made_amends_family_dinner'];
          if (makingAmends) s.flags['made_amends_family_dinner'] = true;
          s.flags['visited_family_hub'] = true;
          spendHubSlot(s, 'family_rosemary');
          s.family.rosemary.relationship = fairAdd(s.family.rosemary.relationship, 18);
          s.personality.kind = fairAdd(s.personality.kind, 8);
          s.personality.openness = fairAdd(s.personality.openness, 4);
          const healed = healHp(s, 15);
          recordHiddenMemory(s, {
            id: 'hub_family_visited_rosemary',
            subject: 'family_rosemary',
            category: 'family_bond',
            visibility: 'witnessed',
            sentiment: 'positive',
            sceneId: 'hub_family',
          });
          const amendsNote = makingAmends
            ? ' She brightens immediately even though you missed Saturday dinner, quietly pouring you the first mug of cider.'
            : '';
          const roseFigure = isUnmasked(s) ? 'bare-faced hero' : 'masked silhouette';
          const roseComment = hasMemory(s, 'ch1_alvarez_extorted')
            ? `Rosemary hesitantly turns a page of her hidden hero sketchbook and lowers her eyes, whispering that kids at Fairfield Central are saying the new East Rail ${isUnmasked(s) ? 'vigilante' : 'mask'} is just another predator—and quickly apologizes in case bringing it up sounded rude.`
            : hasMemory(s, 'ch1_toby_spared_clean') || hasMemory(s, 'ch1_toby_empathic_calm')
              ? `Rosemary glances around to make sure Dad isn’t listening, then shyly opens her sketchbook to a careful pencil study of a ${roseFigure}—smiling softly as she tells you her classmate’s uncle at the corner bodega swears the new East Rail hero actually cares about ordinary people.`
              : `Rosemary politely asks if you mind her sketching while you talk, sneaking glances at a quiet drawing of Fairfield’s skyline and a shadowed hero—asking softly whether the new ${isUnmasked(s) ? 'unmasked figure' : 'masked figure'} in East Rail is really trying to help people, and hoping it won’t start a fight.`;
          const roseIndirect = getNpcRumorBeat(s, 'rosemary');
          const roseHubRumor = roseIndirect ? ` ${roseIndirect.npcComment}` : '';
          if (roseIndirect) {
            markRumorResolvedForNpc(s, 'rosemary', roseIndirect.memoryId);
          }
          s.narrativeFeed.push(
            `${roseComment}${amendsNote}${roseHubRumor}${getFamilyMemberExtraNote(s, 'rosemary')} (+${healed} HP)`,
          );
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
            `You linger by the cold lake water until the noise in your head quiets down.${getFamilyMemberExtraNote(s, 'memorial')} (+${healed} HP)`,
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
    paragraphs: (s) => {
      const clock = getHubTimeSnapshot(s);
      const lines = [
        'Fairfield City runs on quiet favors—from Precinct 4 detectives to South Docks brokers and visiting UHA staff. Who will you meet tonight?',
      ];
      if (canAccessOfficialContact(s.alignment)) {
        if (clock.evelynMissed) {
          lines.push(
            'Agent Evelyn Park’s two-evening layover has ended—she already boarded the southbound train back to Chicago, leaving only local Fairfield contacts available tonight.',
          );
        } else if (clock.evelynLastNight) {
          lines.push(
            'Tonight is Agent Evelyn Park’s final evening in Fairfield before her Chicago train departs.',
          );
        } else if (clock.eveningNumber === 1 && !s.hubCompletedActivities.includes('social_uha')) {
          lines.push(
            'Agent Evelyn Park is only passing through Fairfield for the first two evenings before returning to Chicago.',
          );
        }
      }
      return lines;
    },
    choices: [
      {
        id: 'social_halloway',
        label: 'Meet Detective Nora Halloway behind Precinct 4 to share notes on Ironjacks suppliers.',
        visible: (s) => canAccessOfficialContact(s.alignment),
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
        nextSceneId: 'hub_social_halloway',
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
        nextSceneId: 'hub_social_sal',
      },
      {
        id: 'social_uha_liaison',
        label:
          'Attend an informal rooftop check-in with Agent Evelyn Park, the United Heroes Alliance (UHA) Midwest liaison passing through from Chicago.',
        visible: (s) => canAccessOfficialContact(s.alignment),
        selectable: (s) => !getHubTimeSnapshot(s).evelynMissed,
        disabledReason:
          'Missed Window — Agent Evelyn Park already boarded the late train back to Chicago after Evening 2.',
        hint: (s) => {
          const clock = getHubTimeSnapshot(s);
          const windowTag = clock.evelynMissed
            ? 'Window Missed — Departed'
            : clock.evelynLastNight
              ? 'Last Night Before Chicago Train'
              : 'Evening 1–2 Only';
          return {
            kind: 'relationship',
            label: `1 Slot · ${windowTag} · Hero +5 · Evelyn Park +20, Standing +12`,
          };
        },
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
            'Agent Evelyn Park doesn’t ask for your legal name—no registration, no leash—only hands over an encrypted emergency beacon frequency in case a crisis hits Fairfield faster than Chicago can scramble. Still, her calm gaze lingers half a beat too long, as if she can read the exact weight of every truth you leave unsaid.',
          );
        },
        nextSceneId: 'hub_social_uha',
      },
      {
        id: 'social_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_social_halloway: {
    id: 'hub_social_halloway',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Contacts',
    heading: 'Behind Precinct 4 — Detective Nora Halloway',
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        'Steam curls from two paper cups under the flickering service bulb behind Precinct 4. Distant dispatch chatter crackles faintly from Halloway’s parked sedan.',
        getHallowayHubProfileLine(s),
      ];
      if (origin) {
        lines.push(origin.hubHallowayBias);
      }
      const hallowayRumor = getNpcRumorBeat(s, 'halloway');
      if (hallowayRumor) {
        lines.push(hallowayRumor.npcComment);
      }
      lines.push(
        getContactVoiceNote(s, 'halloway'),
        'Halloway takes a slow sip and waits to see how you answer.',
      );
      return lines;
    },
    choices: [
      {
        id: 'halloway_reply_origin',
        label: (s) => getOriginReactivity(s)?.hubHallowayExclusive.choiceLabel ?? '',
        hint: (s) => {
          const origin = getOriginReactivity(s);
          return origin
            ? { kind: 'origin', label: origin.hubHallowayExclusive.hintLabel }
            : undefined;
        },
        visible: (s) => Boolean(getOriginReactivity(s)),
        effect: (s) => {
          const origin = getOriginReactivity(s);
          if (origin) {
            s.narrativeFeed.push(origin.hubHallowayExclusive.reaction);
          }
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'halloway_reply_profile',
        label: (s) => getHallowayProfileChoice(s, 'hub').choiceLabel,
        hint: (s) => ({
          kind: 'background',
          label: getHallowayProfileChoice(s, 'hub').hintLabel,
        }),
        effect: (s) => {
          s.narrativeFeed.push(getHallowayProfileChoice(s, 'hub').reaction);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'halloway_reply_standard',
        label:
          '"Keep the wire summaries coming, Detective. Fairfield needs both of us watching the rail corridors."',
        effect: (s) => {
          s.narrativeFeed.push(
            'Halloway crushes her empty cup and tosses it cleanly into the bin. "Stay out of my captain’s line of fire—and keep your scanner tuned."',
          );
        },
        nextSceneId: 'hub_main',
      },
      ...buildHubContactPersonalityChoices('halloway'),
      {
        id: 'halloway_rumor_reply',
        label: (s) => getNpcRumorBeat(s, 'halloway')?.replyChoiceLabel ?? '',
        hint: (s) => {
          const beat = getNpcRumorBeat(s, 'halloway');
          return beat ? { kind: 'background', label: beat.replyHintLabel } : undefined;
        },
        visible: (s) => Boolean(getNpcRumorBeat(s, 'halloway')),
        effect: (s) => {
          const beat = getNpcRumorBeat(s, 'halloway');
          if (!beat) return;
          markRumorResolvedForNpc(s, 'halloway', beat.memoryId);
          s.narrativeFeed.push(beat.replyReaction);
        },
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_social_sal: {
    id: 'hub_social_sal',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Contacts',
    heading: 'The Half-Anchor Lounge — Sal Morretti',
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        'Low neon buzzes over the back booth of the Half-Anchor while Lake Michigan wind rattles the bolted dockside shutters. Sal Morretti swirls two fingers of rye and studies you like an investment.',
        getSalProfileLine(s),
      ];
      if (origin) {
        lines.push(origin.hubSalBias);
      }
      const salRumor = getNpcRumorBeat(s, 'sal');
      if (salRumor) {
        lines.push(salRumor.npcComment);
      }
      lines.push(
        getContactVoiceNote(s, 'sal'),
        'Sal leans forward on his elbows, waiting for your read.',
      );
      return lines;
    },
    choices: [
      {
        id: 'sal_reply_origin',
        label: (s) => getOriginReactivity(s)?.hubSalExclusive.choiceLabel ?? '',
        hint: (s) => {
          const origin = getOriginReactivity(s);
          return origin
            ? { kind: 'origin', label: origin.hubSalExclusive.hintLabel }
            : undefined;
        },
        visible: (s) => Boolean(getOriginReactivity(s)),
        effect: (s) => {
          const origin = getOriginReactivity(s);
          if (origin) {
            s.narrativeFeed.push(origin.hubSalExclusive.reaction);
          }
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'sal_reply_profile',
        label: (s) => getSalProfileChoice(s).choiceLabel,
        hint: (s) => ({ kind: 'background', label: getSalProfileChoice(s).hintLabel }),
        effect: (s) => {
          s.narrativeFeed.push(getSalProfileChoice(s).reaction);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'sal_launder_bank_cash',
        label:
          'Slide the branch-stamped Great Lakes Trust cash across the booth and take Sal’s one-third washing deal (+$2,300 clean cash).',
        visible: (s) => Boolean(s.flags['ch3_cash_hot']) && !s.flags['ch3_cash_laundered'],
        hint: { kind: 'cost', label: 'Free Follow-Up · Villain +4 (Secret) · +$2,300 Clean Spendable Cash' },
        effect: (s) => {
          s.flags['ch3_cash_hot'] = false;
          s.flags['ch3_cash_laundered'] = true;
          s.money += 2300;
          s.relationships.docksBroker = fairAdd(s.relationships.docksBroker, 10);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 4,
            visibility: 'secret',
            sceneId: 'hub_social_sal_launder',
          });
          s.narrativeFeed.push(
            'Sal doesn’t blink. Two dockside runners slip out the back with the blue-stamped straps and return before midnight with $2,300 in worn, untraceable fifties. "Clean paper," Sal murmurs. "Don’t spend it all on Hollis."',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'sal_reply_standard',
        label:
          '"Keep your ear on South Docks, Sal. If Chicago crews make a move, I want to hear it first."',
        effect: (s) => {
          s.narrativeFeed.push(
            'Sal taps the table twice and pockets his lighter. "You bring clean intel, I keep the cash flowing. Don’t get sloppy out there."',
          );
        },
        nextSceneId: 'hub_main',
      },
      ...buildHubContactPersonalityChoices('sal'),
      {
        id: 'sal_rumor_reply',
        label: (s) => getNpcRumorBeat(s, 'sal')?.replyChoiceLabel ?? '',
        hint: (s) => {
          const beat = getNpcRumorBeat(s, 'sal');
          return beat ? { kind: 'background', label: beat.replyHintLabel } : undefined;
        },
        visible: (s) => Boolean(getNpcRumorBeat(s, 'sal')),
        effect: (s) => {
          const beat = getNpcRumorBeat(s, 'sal');
          if (!beat) return;
          markRumorResolvedForNpc(s, 'sal', beat.memoryId);
          s.narrativeFeed.push(beat.replyReaction);
        },
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_social_uha: {
    id: 'hub_social_uha',
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Contacts',
    heading: 'Meridian Rooftop — Agent Evelyn Park (UHA)',
    paragraphs: (s) => {
      const origin = getOriginReactivity(s);
      const lines = [
        'Twenty stories above Meridian’s wet traffic, Agent Evelyn Park stands clear of the stairwell floodlight with a folded encrypted slate tucked beneath her arm.',
        getUhaProfileLine(s),
      ];
      if (origin) {
        lines.push(origin.hubUhaBias);
      }
      const uhaRumor = getNpcRumorBeat(s, 'uha');
      if (uhaRumor) {
        lines.push(uhaRumor.npcComment);
      }
      lines.push(
        getContactVoiceNote(s, 'uha'),
        'Her calm eyes stay level on yours, offering you the floor.',
      );
      return lines;
    },
    choices: [
      {
        id: 'uha_reply_origin',
        label: (s) => getOriginReactivity(s)?.hubUhaExclusive.choiceLabel ?? '',
        hint: (s) => {
          const origin = getOriginReactivity(s);
          return origin
            ? { kind: 'origin', label: origin.hubUhaExclusive.hintLabel }
            : undefined;
        },
        visible: (s) => Boolean(getOriginReactivity(s)),
        effect: (s) => {
          const origin = getOriginReactivity(s);
          if (origin) {
            s.narrativeFeed.push(origin.hubUhaExclusive.reaction);
          }
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'uha_reply_profile',
        label: (s) => getUhaProfileChoice(s).choiceLabel,
        hint: (s) => ({ kind: 'background', label: getUhaProfileChoice(s).hintLabel }),
        effect: (s) => {
          s.narrativeFeed.push(getUhaProfileChoice(s).reaction);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'uha_reply_standard',
        label:
          '"I’ll keep the emergency frequency close, Agent Park—just make sure Chicago treats Fairfield like a city, not a footnote."',
        effect: (s) => {
          s.narrativeFeed.push(
            'Agent Park nods once and steps back toward the stairwell door. "Fairfield’s on my desk now. Don’t hesitate to ping the beacon if the roof starts falling."',
          );
        },
        nextSceneId: 'hub_main',
      },
      ...buildHubContactPersonalityChoices('uha'),
      {
        id: 'uha_rumor_reply',
        label: (s) => getNpcRumorBeat(s, 'uha')?.replyChoiceLabel ?? '',
        hint: (s) => {
          const beat = getNpcRumorBeat(s, 'uha');
          return beat ? { kind: 'background', label: beat.replyHintLabel } : undefined;
        },
        visible: (s) => Boolean(getNpcRumorBeat(s, 'uha')),
        effect: (s) => {
          const beat = getNpcRumorBeat(s, 'uha');
          if (!beat) return;
          markRumorResolvedForNpc(s, 'uha', beat.memoryId);
          s.narrativeFeed.push(beat.replyReaction);
        },
        nextSceneId: 'hub_main',
      },
    ],
  },
};
