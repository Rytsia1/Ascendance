import type { Attributes, GameState, HighSchoolCrushId, PowerOriginId } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import { addSkill, fairAdd, healHp, recordAlignmentAction } from '../../../engine/stats';
import { recordHiddenMemory } from '../../../engine/memory';
import { spendHubSlot } from './helpers';

const CRUSH_HANGOUT_COPY: Record<
  Exclude<HighSchoolCrushId, 'none'>,
  {
    name: string;
    label: string;
    sceneNote: string;
    result: string;
    personalityAxis: 'charismatic' | 'kind' | 'cautious' | 'openness';
  }
> = {
  alice: {
    name: 'Alice',
    label:
      'Meet Alice at a quiet late-night Meridian coffee shop between her office audits.',
    sceneNote:
      'Alice taps her pen twice against a folded newspaper column about Fairfield’s powered newcomers, watching your knuckles over her mug.',
    result:
      'Over burnt diner espresso, Alice dissects city zoning gossip with razor wit—and pauses once to touch the faint scrape on your wrist without forcing a confession. "Whatever double shift you’re really pulling, don’t let Fairfield burn you down to ash."',
    personalityAxis: 'cautious',
  },
  claire: {
    name: 'Claire',
    label:
      'Walk the dark Lake Michigan seawall with Claire after her evening physical-therapy shifts.',
    sceneNote:
      'Claire keeps pace effortlessly beside you in the cold wind, laughing until she spots how cleanly you match her stride.',
    result:
      'Claire wraps athletic tape around your sore forearm with practiced hands and grins up at you beneath the lakefront lamps. "You’re moving like someone who found a whole second gear since high school. Just promise me you’re stretching—and calling if you actually get hurt."',
    personalityAxis: 'openness',
  },
  maya: {
    name: 'Maya',
    label:
      'Meet Maya behind the 7th Street murals with two cups of cheap chai and a bag of spray caps.',
    sceneNote:
      'Maya has turquoise paint dried under her nails and a wild spark in her eyes as she sketches Fairfield’s newest masked silhouette onto wet brick.',
    result:
      'Maya catches you studying her mural of the streets and bumps her shoulder softly against yours. "Everybody in Old Ward is holding their breath waiting to see who owns the night now. Glad you still show up like a real person when the paint dries."',
    personalityAxis: 'charismatic',
  },
  damian: {
    name: 'Damian',
    label:
      'Grab late-night booth food on 6th with Damian after he locks up the gym.',
    sceneNote:
      'Damian leans back in his worn varsity jacket, eyeing your posture across the fries like a fighter reading another fighter.',
    result:
      'Damian clinks his glass against yours with a knowing grin. "Don’t feed me that line about climbing stairs at Hollis—you’re carrying yourself like somebody stepping into heavy rings. Whatever fight you’re in, watch your blind side."',
    personalityAxis: 'charismatic',
  },
  thomas: {
    name: 'Thomas',
    label:
      'Share quiet midnight tea and municipal archive printouts with Thomas at the 24-hour diner.',
    sceneNote:
      'Thomas slides a dog-eared folder across the laminate table—connecting Calloway Holdings and shell parcels nobody in Meridian talks about.',
    result:
      'Thomas watches you read every footnote without blinking and gives a dry, warm smile. "You always saw the angles nobody else wanted to admit were there. Stay sharp—the people writing Fairfield’s fine print hate it when somebody reads back."',
    personalityAxis: 'cautious',
  },
  julian: {
    name: 'Julian',
    label:
      'Slip onto Julian’s favorite Cutler Yards rooftop overlooking the river and Meridian’s skyline.',
    sceneNote:
      'Julian passes you a warm thermos and smiles crookedly at the neon haze over the freight bridges.',
    result:
      'Julian leans beside you on the parapet, his usual easy charm turning unexpectedly earnest in the lake wind. "Streets are loud lately, and you’ve got that look people get when they’re carrying a secret twice their weight. Whenever you want a roof where nobody asks questions, you know where to find me."',
    personalityAxis: 'openness',
  },
};

export function getOriginConditioningFocus(origin: PowerOriginId | null): {
  attr: keyof Attributes;
  label: string;
  vignette: string;
} {
  switch (origin) {
    case 'earth':
      return {
        attr: 'endurance',
        label: 'Endurance +4 (+16 Max HP)',
        vignette:
          'You anchor your stance in an abandoned Cutler Yards quarry, letting dense mineral tension knit your bones until impact feels like rain against granite.',
      };
    case 'fire':
    case 'air':
    case 'light':
    case 'time':
      return {
        attr: 'agility',
        label: 'Agility +4',
        vignette:
          'You run high-velocity reflex drills across the dark roof trusses of the old grain elevator, sharpening reaction windows down to razor fractions of a second.',
      };
    case 'animal':
      return {
        attr: 'strength',
        label: 'Strength +4',
        vignette:
          'Deep in the empty rail spurs, you push primal leverage against rusted freight couplings until every muscle fiber fires with terrifying explosive force.',
      };
    case 'mental':
    case 'darkness':
      return {
        attr: 'psyche',
        label: 'Psyche +4',
        vignette:
          'In total midnight silence above Lake Michigan, you sharpen your inner discipline—expanding mental reach and iron willpower until outside static cannot touch you.',
      };
    case 'inventor':
      return {
        attr: 'intelligence',
        label: 'Intelligence +4',
        vignette:
          'Spread across your workbench beneath a single desk lamp, you stress-test circuit equations and ballistic telemetry until your next architectural breakthrough clicks into place.',
      };
    case 'water':
    default:
      return {
        attr: 'endurance',
        label: 'Endurance +4 (+16 Max HP)',
        vignette:
          'Standing along the freezing lakefront breakwater, you cycle breath and cellular resilience against the icy spray until your stamina stretches far past human limits.',
      };
  }
}

export const HUB_EXTRA_ACTIVITY_SCENES: Record<string, SceneNode> = {
  // --- PERSONAL LIFE: HIGH SCHOOL CRUSH & REUBEN ---
  hub_hangout: {
    id: 'hub_hangout',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Personal Life',
    heading: 'Unmasked Hours — Friends & Romance',
    paragraphs: (s) => {
      const crushId = s.background?.highSchoolCrush;
      const crush = crushId && crushId !== 'none' ? CRUSH_HANGOUT_COPY[crushId] : null;
      const lines = [
        'Double lives fracture fastest when nobody knows the civilian beneath the alias. Stepping away from the streets for one evening reminds you who you were before the Magliblirium stone ever touched your palm.',
      ];
      if (crush) {
        lines.push(`${crush.name} texted earlier asking if you have an hour free tonight. ${crush.sceneNote}`);
      }
      lines.push(
        'Reuben also left a voice note from the garage—two greasy takeout bags on the hood of his borrowed van and a standing offer to hang out with zero lectures.',
      );
      return lines;
    },
    choices: [
      ...(['alice', 'claire', 'maya', 'damian', 'thomas', 'julian'] as const).map((cid) => {
        const info = CRUSH_HANGOUT_COPY[cid];
        return {
          id: `hangout_crush_${cid}`,
          label: info.label,
          visible: (s: GameState) => s.background?.highSchoolCrush === cid,
          hint: {
            kind: 'relationship' as const,
            label: `1 Slot · ${info.name} Bond · +20 HP Rest · Personality +6`,
          },
          effect: (s: GameState) => {
            spendHubSlot(s, `hangout_${cid}`);
            s.flags[`hub_hangout_${cid}`] = true;
            s.personality[info.personalityAxis] = fairAdd(s.personality[info.personalityAxis], 6);
            s.personality.kind = fairAdd(s.personality.kind, 4);
            const healed = healHp(s, 20);
            recordHiddenMemory(s, {
              id: `hub_hangout_${cid}_mem`,
              subject: `crush_${cid}`,
              category: 'loyalty',
              visibility: 'witnessed',
              sentiment: 'positive',
              method: 'persuasion',
              rumorChannels: [],
              summary: `spent a quiet unmasked evening with ${info.name} away from Fairfield’s chaos`,
              sceneId: 'hub_hangout',
            });
            s.narrativeFeed.push(`${info.result} (+${healed} HP)`);
          },
          nextSceneId: 'hub_main',
        };
      }),
      {
        id: 'hangout_reuben',
        label:
          'Spend the evening with your best friend Reuben over cheap takeout, bad music, and garage talk.',
        hint: { kind: 'relationship', label: '1 Slot · Reuben Bond · +20 HP Rest · Open +6, Kind +4' },
        effect: (s) => {
          spendHubSlot(s, 'hangout_reuben');
          s.flags['hub_hangout_reuben'] = true;
          s.personality.openness = fairAdd(s.personality.openness, 6);
          s.personality.kind = fairAdd(s.personality.kind, 4);
          const healed = healHp(s, 20);
          recordHiddenMemory(s, {
            id: 'hub_hangout_reuben_mem',
            subject: 'reuben',
            category: 'loyalty',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: [],
            summary: 'hung out late with Reuben over garage takeout to keep your footing outside the double life',
            sceneId: 'hub_hangout',
            rippleEcho:
              'Reuben wipes grease off a wrench and grins to himself—glad you still remember how to sit down and laugh like a normal human being.',
          });
          s.narrativeFeed.push(
            `Reuben tosses you a foil-wrapped sandwich and laughs until the tension leaves your shoulders. He doesn’t pry about your late nights—only tells you his couch and his van keys are yours whenever Fairfield gets too loud. (+${healed} HP)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'hangout_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- MANAGE SYNDICATE / CIVIC WATCH (+ HOT CASH LAUNDERING IN HUB 2) ---
  hub_manage_ops: {
    id: 'hub_manage_ops',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Network Operations',
    heading: (s) =>
      s.syndicate.mode === 'syndicate'
        ? `Manage Crew — ${s.syndicate.operationType}`
        : `Coordinate Network — ${s.syndicate.operationType}`,
    paragraphs: (s) => {
      const isSyndicate = s.syndicate.mode === 'syndicate';
      const lines = [
        `Active Network: ${s.syndicate.operationType} · Personnel: ${s.syndicate.memberCount} ${s.syndicate.memberType} · Gear Tier: ${s.syndicate.gearLevel} · Readiness Bonus: +${s.syndicate.readinessBonus}.`,
        isSyndicate
          ? 'Your South Docks lieutenants wait in the back room behind the rail spur for tonight’s orders—ready to run collections, upgrade hardware, or wash hot paper off the street.'
          : 'Your neighborhood spotters and encrypted radio relay await tonight’s tasking—ready to gather merchant support, tighten street intelligence, or expand coverage across Fairfield.',
      ];
      if (s.flags['ch3_cash_hot'] && !s.flags['ch3_cash_laundered']) {
        lines.push(
          isSyndicate
            ? 'Hot Bank Cash Ready: Your crew can break the Great Lakes Trust branch-stamped straps through South Docks card rooms and cash fronts at an 80% clean return (+$2,800 spendable cash).'
            : 'Hot Bank Cash Notice: Your Civic Watch volunteers will not touch stamped bank-heist bills—you would need Sal Morretti at the Half-Anchor to move them quietly.',
        );
      }
      return lines;
    },
    choices: [
      {
        id: 'manage_ops_collect',
        label: (s) =>
          s.syndicate.mode === 'syndicate'
            ? `Run South Docks collections and lean on rival skimmers (+$${750 + s.syndicate.readinessBonus * 10} cash & +6 Resource Points).`
            : `Coordinate Civic Watch tip drops and merchant relief fund (+$${350 + s.syndicate.readinessBonus * 5} support, +6 RP & Public Trust +10).`,
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: (s) => ({
          kind: 'path',
          label:
            s.syndicate.mode === 'syndicate'
              ? '1 Slot · Villain +4 (Secret) · Big Cash & RP'
              : '1 Slot · Hero +4 · Cash, RP & Public Trust',
        }),
        effect: (s) => {
          spendHubSlot(s, 'manage_ops_collect');
          s.resourcePoints += 6;
          if (s.syndicate.mode === 'syndicate') {
            const payout = 750 + s.syndicate.readinessBonus * 10;
            s.money += payout;
            s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
            recordAlignmentAction(s, {
              axis: 'villain',
              amount: 4,
              visibility: 'secret',
              sceneId: 'hub_manage_ops_collect',
            });
            s.narrativeFeed.push(
              `Your ${s.syndicate.operationType} clears $${payout.toLocaleString()} in clean street cuts and +6 Resource Points of salvaged tech without drawing precinct sirens.`,
            );
          } else {
            const payout = 350 + s.syndicate.readinessBonus * 5;
            s.money += payout;
            s.factions.publicTrust = fairAdd(s.factions.publicTrust, 10);
            recordAlignmentAction(s, {
              axis: 'hero',
              amount: 4,
              visibility: 'witnessed_public',
              sceneId: 'hub_manage_ops_collect',
            });
            s.narrativeFeed.push(
              `Your ${s.syndicate.operationType} flags two smash-and-grab crews before they strike—local shopkeepers pitch in $${payout.toLocaleString()} and +6 Resource Points of surplus radios.`,
            );
          }
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'manage_ops_upgrade',
        label: (s) =>
          s.syndicate.mode === 'syndicate'
            ? 'Invest $500 to arm your crew with reinforced vests, encrypted burners, and 3 new enforcers (+15 Readiness).'
            : 'Invest $500 to equip your Civic Watch with encrypted mesh relays, trauma kits, and 4 new spotters (+15 Readiness).',
        visible: (s) => s.hubSlotsRemaining > 0 && s.syndicate.readinessBonus < 45,
        selectable: (s) => s.money >= 500,
        disabledReason: 'Needs $500.',
        hint: { kind: 'cost', label: '1 Slot · -$500 · Permanent Network Upgrade' },
        effect: (s) => {
          spendHubSlot(s, 'manage_ops_upgrade');
          s.money -= 500;
          s.syndicate.readinessBonus += 15;
          if (s.syndicate.mode === 'syndicate') {
            s.syndicate.memberCount += 3;
            s.syndicate.gearLevel =
              s.syndicate.readinessBonus >= 30 ? 'Tactical Ballistic & Encrypted Comms' : 'Reinforced Street Gear';
            s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
            s.narrativeFeed.push(
              `Upgraded ${s.syndicate.operationType}! Crew expanded to ${s.syndicate.memberCount} enforcers (${s.syndicate.gearLevel}, Readiness +${s.syndicate.readinessBonus}).`,
            );
          } else {
            s.syndicate.memberCount += 4;
            s.syndicate.gearLevel =
              s.syndicate.readinessBonus >= 30 ? 'Citywide Mesh & Rapid Triage Kits' : 'Encrypted Relay & Scanners';
            s.factions.publicTrust = fairAdd(s.factions.publicTrust, 8);
            s.narrativeFeed.push(
              `Upgraded ${s.syndicate.operationType}! Network expanded to ${s.syndicate.memberCount} spotters (${s.syndicate.gearLevel}, Readiness +${s.syndicate.readinessBonus}).`,
            );
          }
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'manage_ops_launder_hot_cash',
        label:
          'Cycle the branch-stamped Great Lakes Trust heist cash through your Syndicate fronts (+$2,800 clean spendable cash).',
        visible: (s) =>
          s.hubSlotsRemaining > 0 &&
          s.syndicate.mode === 'syndicate' &&
          Boolean(s.flags['ch3_cash_hot']) &&
          !s.flags['ch3_cash_laundered'],
        hint: { kind: 'path', label: '1 Slot · Secret Villain +5 · +$2,800 Clean Cash' },
        effect: (s) => {
          spendHubSlot(s, 'manage_ops_launder');
          s.flags['ch3_cash_hot'] = false;
          s.flags['ch3_cash_laundered'] = true;
          s.money += 2800;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
          recordAlignmentAction(s, {
            axis: 'villain',
            amount: 5,
            visibility: 'secret',
            sceneId: 'hub_manage_ops_launder',
          });
          recordHiddenMemory(s, {
            id: 'hub2_syndicate_laundered_bank_cash',
            subject: 'bank',
            category: 'extortion',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'organization',
            rumorChannels: [],
            summary: 'laundered the stamped Great Lakes Trust heist cash cleanly through your South Docks Syndicate',
            sceneId: 'hub_manage_ops',
          });
          s.narrativeFeed.push(
            'Your South Docks cashiers strip every blue Midtown strap and cycle the bills across three card rooms before dawn—putting $2,800 in untraceable cash straight into your hands.',
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'manage_ops_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- UNDERGROUND FIGHT CLUB (BOILER-ROOM PIT) ---
  hub_fight_club: {
    id: 'hub_fight_club',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Underground Pit',
    heading: 'South Docks Boiler-Room Fight Club',
    onEnter: (s) => {
      s.flags['visited_fight_club'] = true;
    },
    paragraphs: (s) => [
      'Beneath a shuttered cannery two blocks off South Docks, bare yellow worklights hang over a chalk-marked concrete ring surrounded by chain-link fencing. Tonight’s headliner—Darius "Ironjaw" Bell—is taking open challengers for a $650 purse, no questions asked and no Precinct 4 badges allowed.',
      `Current status: ${s.hp}/${s.maxHp} HP · Fighting ${s.skills.fighting} · Underworld Infamy ${s.factions.underworldInfamy}.`,
    ],
    choices: [
      {
        id: 'fight_club_enter_ring',
        label:
          'Step inside the chain-link ring and fight Darius "Ironjaw" Bell for the $650 cash purse!',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'path', label: '1 Slot · Turn-Based Combat · $650 Purse, Fighting +10, Infamy +10' },
        effect: (s) => {
          spendHubSlot(s, 'fight_club_bout');
        },
        nextSceneId: 'hub_fight_club_combat',
      },
      {
        id: 'fight_club_undercover_recon',
        label:
          'Stay in the crowd, watch the bookies, and collect street intel on Chicago fight-fixers without stepping into the ring.',
        visible: (s) => s.hubSlotsRemaining > 0,
        hint: { kind: 'skill', label: '1 Slot · Undercover · Journalism +8, Fighting +4, +$200 Side Bet' },
        effect: (s) => {
          spendHubSlot(s, 'fight_club_recon');
          const j = addSkill(s, 'journalism', 8);
          const f = addSkill(s, 'fighting', 4);
          s.money += 200;
          s.personality.cautious = fairAdd(s.personality.cautious, 4);
          s.narrativeFeed.push(
            `Reading the ring patterns from the rafters nets you a clean $200 side-bet payout and names linking South Docks bookies to Midtown money (Journalism +${j}, Fighting +${f}).`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'fight_club_back',
        label: 'Leave the boiler room and return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_fight_club_combat: {
    id: 'hub_fight_club_combat',
    mode: 'combat',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Underground Pit',
    heading: 'Boiler-Room Bout — vs. Darius "Ironjaw" Bell',
    paragraphs: () => [
      'The chain-link gate clangs shut behind you and the bookie drops a brass bell—Darius "Ironjaw" Bell stalks forward with his guard high and heavy knuckles taped tight!',
    ],
    combat: {
      enemyId: 'pit_champion',
      canSurrenderOrParley: false,
      victorySceneId: 'hub_fight_club_win',
      defeatSceneId: 'hub_fight_club_loss',
    },
  },

  hub_fight_club_win: {
    id: 'hub_fight_club_win',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Underground Pit',
    heading: 'King of the Boiler Room',
    onEnter: (s) => {
      s.money += 650;
      addSkill(s, 'fighting', 10);
      s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
      s.flags['hub_fight_club_won'] = true;
      recordHiddenMemory(s, {
        id: 'hub_fight_club_champion',
        subject: 'fairfield_streets',
        category: 'defiance',
        visibility: 'rumored',
        sentiment: 'neutral',
        method: 'violence',
        rumorChannels: ['underworld', 'street'],
        summary: 'dropped Darius "Ironjaw" Bell inside the South Docks boiler-room ring',
        sceneId: 'hub_fight_club_win',
        rippleEcho:
          'Down at South Docks, bookies whisper about the newcomer who walked into the boiler room and put Darius Bell flat on the chalk.',
      });
    },
    paragraphs: (s) => [
      'Darius "Ironjaw" Bell hits the chalk-dusted concrete on one knee and stays down as the brass bell clangs three times. The boiler room erupts—half roaring in disbelief, half scrambling to pay off ruined betting slips.',
      `The promoter pushes $650 in worn twenties through the chain-link fence without meeting your eyes. Word travels fast on South Docks: ${s.civilian.alias} hits far harder than any street brawler has a right to.`,
    ],
    choices: [
      {
        id: 'fight_club_win_return',
        label: 'Pocket the $650 purse and slip out into the lake wind.',
        hint: { kind: 'stat', label: '+$650 · Fighting +10 · Underworld Infamy +10' },
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_fight_club_loss: {
    id: 'hub_fight_club_loss',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Underground Pit',
    heading: 'Counted Out on Concrete',
    onEnter: (s) => {
      s.hp = Math.max(8, Math.round(s.maxHp * 0.25));
      addSkill(s, 'fighting', 5);
    },
    paragraphs: () => [
      'A textbook uppercut from Darius Bell rattles your jaw and drops you onto one knee before the ref waves the bout off. Your ribs throb, yet the crowd applauds the grit—and you walk out with hard-earned lessons in ring timing (+5 Fighting).',
    ],
    choices: [
      {
        id: 'fight_club_loss_return',
        label: 'Ice your jaw and return to the Fairfield City Hub.',
        hint: { kind: 'stat', label: 'Fighting +5 · Visit Mercy Corner Clinic to Heal' },
        nextSceneId: 'hub_main',
      },
    ],
  },
};
