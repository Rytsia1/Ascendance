import type { SceneNode } from '../../types/scene';
import { addSkill, fairAdd, healHp } from '../../engine/stats';

export const CHAPTER2_SCENES: Record<string, SceneNode> = {
  ch2_start: {
    id: 'ch2_start',
    chapterNumber: 2,
    chapterTitle: 'Chapter 2: Fracture Line',
    isCheckpoint: true,
    heading: 'Chapter 2 — Fracture Line',
    onEnter: (s) => {
      if (s.powers.regenTier >= 2) {
        healHp(s, Math.ceil(s.maxHp * 0.5));
      }
    },
    paragraphs: (s) => {
      const pathIntro =
        s.alignmentPath === 'hero'
          ? `Fog rolls off Neo-Metropolis Bay as you crouch atop a rusting gantry crane overlooking Harbor Pier 9. Over your encrypted ear-comm, Captain Elena Vance whispers, "${s.civilian.alias}, my squad has the perimeter blocked, but OmniCorp’s black-site warehouse is off our jurisdiction. If Dr. Aris Thorne is holding awakened citizens inside, you’re our only shot."`
          : s.alignmentPath === 'vigilante'
            ? `Midnight fog wraps Harbor Pier 9 in silver haze. No police escorts, no corporate warrants—just you, ${s.civilian.alias}, staring down at OmniCorp’s unmarked Resonance Harvesting warehouse where missing metahumans have been vanishing for weeks.`
            : `Midnight fog cloaks Harbor Pier 9 while your burner comm crackles with Nyx’s low laugh. "Inside Warehouse 9 sits Dr. Aris Thorne’s Resonance Catalyst—enough raw power to crown you ruler of Neo-Metropolis’s underworld. Fair warning, ${s.civilian.alias}: Vanguard Bureau interceptors are sniffing the docks too."`;

      const bonusIntel = s.flags['pier9_intel']
        ? 'Thanks to your Hub preparations, you know the warehouse’s laser grid cycles every ninety seconds and the auxiliary transformer sits on the east pier.'
        : 'Floodlights sweep across stacked containers, and armed OmniCorp mercenaries patrol the concrete apron below.';

      return [pathIntro, bonusIntel];
    },
    choices: [
      {
        id: 'ch2_entry_swim_or_flight',
        label: (s) =>
          s.powers.hasSwim || s.powers.immunities.includes('water')
            ? 'Slip silently beneath the black bay water and surface inside Pier 9’s flooded drainage grate.'
            : 'Drop straight from the fog above the skylight using Flight / Web-Slinging / Wall-Crawling.',
        visible: (s) =>
          s.powers.hasSwim ||
          s.powers.immunities.includes('water') ||
          s.powers.hasFlight ||
          s.powers.hasWebSling ||
          s.powers.hasWallClimb,
        hint: { kind: 'power', label: 'Power Entry · Unseen Breach (+10 Tactical Edge)' },
        effect: (s) => {
          s.flags['pier9_clean_entry'] = true;
          s.narrativeFeed.push(
            'Your movement powers carry you straight past every perimeter guard without raising a single alarm!',
          );
        },
        nextSceneId: 'ch2_lab_confrontation',
      },
      {
        id: 'ch2_entry_stealth_psychic',
        label: (s) =>
          s.powers.invisibilityName
            ? `Activate ${s.powers.invisibilityName} and glide straight through the loading bay door.`
            : s.powers.hasTeleport
              ? 'Teleport directly onto the interior catwalk overlooking the Resonance core.'
              : 'Use Mind Control / Telepathy to make the outer sentry unlock the security door and walk away.',
        visible: (s) =>
          Boolean(s.powers.invisibilityName) ||
          s.powers.hasTeleport ||
          s.powers.hasMindControl ||
          s.powers.hasTelepathy,
        hint: { kind: 'power', label: 'Ghost Entry · Total Surprise' },
        effect: (s) => {
          s.flags['pier9_clean_entry'] = true;
          s.narrativeFeed.push('You slip straight into the core chamber before Thorne’s sensors even register you.');
        },
        nextSceneId: 'ch2_lab_confrontation',
      },
      {
        id: 'ch2_entry_keycard_or_hack',
        label: (s) =>
          s.flags['nyx_keycard']
            ? 'Swipe Nyx’s cloned OmniCorp keycard at the east maintenance airlock.'
            : 'Loop the security camera feed and spoof the magnetic lock using Engineering / INT.',
        visible: (s) =>
          Boolean(s.flags['nyx_keycard']) ||
          s.skills.engineering >= 25 ||
          s.attributes.intelligence >= 25,
        hint: { kind: 'skill', label: 'Keycard / Engineering 25+ · Clean Breach' },
        effect: (s) => {
          s.flags['pier9_clean_entry'] = true;
          addSkill(s, 'engineering', 5);
          s.narrativeFeed.push('The airlock clicks green without a sound—you are inside the harvesting lab!');
        },
        nextSceneId: 'ch2_lab_confrontation',
      },
      {
        id: 'ch2_entry_storm',
        label: 'Shatter the reinforced steel bay door head-on and announce your arrival to everyone inside!',
        hint: { kind: 'stat', label: 'Aggressive +10, Arrogant +10 (Direct Assault)' },
        effect: (s) => {
          s.personality.aggressive = fairAdd(s.personality.aggressive, 10);
          s.personality.arrogant = fairAdd(s.personality.arrogant, 10);
          s.narrativeFeed.push(
            'Klaxons blare as you smash through the loading bay—sending terrified technicians diving for cover!',
          );
        },
        nextSceneId: 'ch2_lab_confrontation',
      },
    ],
  },

  ch2_lab_confrontation: {
    id: 'ch2_lab_confrontation',
    chapterNumber: 2,
    chapterTitle: 'Chapter 2: Fracture Line',
    heading: 'The Truth Behind the Pulse',
    paragraphs: (s) => [
      'Inside Warehouse 9 rises a towering glass column pulsing with blinding violet arcs—the Resonance Catalyst. Six stasis pods encircle the floor, holding unconscious street-level metahumans whose abilities are being siphoned straight into crystal batteries.',
      'Standing at the central console is Dr. Aris Thorne, cool-eyed in a tailored charcoal coat. He barely flinches as you step onto the steel catwalk.',
      `"Ah—${s.civilian.alias}," Thorne says calmly, tapping a tablet. "You really thought the Resonance Pulse three months ago was an accident? We triggered it deliberately to map human potential—and now Project Ascendant enters Phase Two. You’re merely the first harvest."`,
      s.alignmentPath === 'villain'
        ? 'Before Thorne can seal the vault, sirens shred the harbor fog outside—a silver-winged silhouette crashes through the skylight! Warden Kestrel of the Vanguard Bureau lands between you and the Catalyst, energy tonfas igniting.'
        : 'Thorne taps a silver ring on his thumb. Heavy blast doors slam open behind him, and a towering figure in matte-black exo-armor steps forward—Aegis-Null, OmniCorp’s prototype metahuman hunter.',
    ],
    choices: [
      {
        id: 'ch2_probe_thorne',
        label: 'Press Thorne with Journalism / Law / Telepathy to extract Project Ascendant’s true master before the fight erupts!',
        visible: (s) =>
          s.skills.journalism >= 25 ||
          s.skills.law >= 25 ||
          s.powers.hasTelepathy ||
          s.powers.hasEmotionManipulation,
        hint: { kind: 'skill', label: 'Bonus Conspiracy Intel · Unlocks Secret Clue' },
        effect: (s) => {
          s.flags['discovered_ascendant_conspiracy'] = true;
          addSkill(s, 'journalism', 5);
          s.narrativeFeed.push(
            'Thorne lets a crucial name slip—or you pluck it straight from his mind: the Mayor’s Office and a shadowed board called "The Directorate" funded the Pulse!',
          );
        },
        nextSceneId: (s) =>
          s.alignmentPath === 'villain' ? 'ch2_boss_combat_kestrel' : 'ch2_boss_combat_aegis',
      },
      {
        id: 'ch2_engage_boss',
        label: (s) =>
          s.alignmentPath === 'villain'
            ? '"Step aside, Vanguard dog—that Catalyst belongs to me!" [Boss Battle vs. Warden Kestrel]'
            : '"Project Ascendant ends tonight, Thorne!" [Boss Battle vs. Aegis-Null]',
        nextSceneId: (s) =>
          s.alignmentPath === 'villain' ? 'ch2_boss_combat_kestrel' : 'ch2_boss_combat_aegis',
      },
    ],
  },

  ch2_boss_combat_aegis: {
    id: 'ch2_boss_combat_aegis',
    mode: 'combat',
    chapterNumber: 2,
    chapterTitle: 'Chapter 2: Fracture Line',
    heading: 'Harbor Pier 9 Showdown — vs. Aegis-Null',
    paragraphs: () => [
      'Violet light strobes across the steel catwalk as OmniCorp’s deadliest armored enforcer locks onto you.',
    ],
    combat: {
      enemyId: 'aegis_null',
      canSurrenderOrParley: false,
      victorySceneId: 'ch2_boss_victory',
      defeatSceneId: 'ch2_boss_defeat',
      onStart: (s) => {
        if (s.flags['pier9_clean_entry'] || s.flags['elena_backup']) {
          s.narrativeFeed.push(
            'Your stealth breach and support network have disrupted Aegis-Null’s targeting relays!',
          );
        }
      },
    },
  },

  ch2_boss_combat_kestrel: {
    id: 'ch2_boss_combat_kestrel',
    mode: 'combat',
    chapterNumber: 2,
    chapterTitle: 'Chapter 2: Fracture Line',
    heading: 'Harbor Pier 9 Showdown — vs. Warden Kestrel',
    paragraphs: () => [
      'Vanguard’s golden poster boy hovers above the Resonance Catalyst, determined to put you in a black-site cell.',
    ],
    combat: {
      enemyId: 'warden_kestrel',
      canSurrenderOrParley: true,
      victorySceneId: 'ch2_boss_victory',
      defeatSceneId: 'ch2_boss_defeat',
      parleySceneId: 'ch2_boss_victory',
      onStart: (s) => {
        if (s.flags['pier9_clean_entry']) {
          s.narrativeFeed.push('Your surprise arrival caught Kestrel off balance before his backup arrived!');
        }
      },
    },
  },

  ch2_boss_victory: {
    id: 'ch2_boss_victory',
    chapterNumber: 2,
    chapterTitle: 'Chapter 2: Fracture Line',
    heading: 'The Champion Falls',
    onEnter: (s) => {
      s.flags['pier9_boss_defeated'] = true;
      addSkill(s, 'fighting', 8);
      if (s.alignmentPath === 'villain') {
        s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 25);
      } else {
        s.factions.publicTrust = fairAdd(s.factions.publicTrust, 20);
      }
    },
    paragraphs: (s) => [
      s.alignmentPath === 'villain'
        ? 'With a final devastating impact, Warden Kestrel’s hard-light wings shatter into dying sparks. He slams into a shipping crate and collapses, groaning in disbelief as you tower over Vanguard’s finest.'
        : 'Sparks erupt from Aegis-Null’s chest reactor as her hydraulic knees lock and buckle. OmniCorp’s prized hunter crashes face-down onto the steel deck, completely neutralized.',
      'At the upper console, Dr. Aris Thorne triggers an emergency harbor speedboat launch and bolts toward the river mist—leaving behind the glowing Resonance Catalyst, the six captive metahumans, and an unencrypted Directorate data drive.',
    ],
    choices: [
      {
        id: 'to_climax_choice_win',
        label: 'Step up to the Resonance Catalyst and decide the fate of Harbor Pier 9.',
        nextSceneId: 'ch2_climax_choice',
      },
    ],
  },

  ch2_boss_defeat: {
    id: 'ch2_boss_defeat',
    chapterNumber: 2,
    chapterTitle: 'Chapter 2: Fracture Line',
    heading: 'Battered by the Storm',
    onEnter: (s) => {
      s.hp = Math.max(8, Math.round(s.maxHp * 0.25));
      s.flags['pier9_narrow_escape'] = true;
    },
    paragraphs: (s) => [
      s.alignmentPath === 'villain'
        ? 'Warden Kestrel’s concussive barrage hurls you through a glass partition, every rib screaming. Just as he closes in to cuff you, Nyx’s remote EMP detonates the harbor lights—throwing the pier into chaos while Dr. Thorne flees by boat!'
        : 'Aegis-Null’s kinetic gauntlet blasts you off the catwalk onto the concrete floor below. Before she can deliver a killing blow, Captain Elena Vance’s snipers blow out the transformer outside—forcing Aegis-Null to drag Thorne away into the harbor fog!',
      'Coughing smoke, you stagger upright beside the destabilizing Resonance Catalyst. You still have seconds left to decide what you take from the wreckage.',
    ],
    choices: [
      {
        id: 'to_climax_choice_loss',
        label: 'Make your final move before Pier 9 locks down.',
        nextSceneId: 'ch2_climax_choice',
      },
    ],
  },

  ch2_climax_choice: {
    id: 'ch2_climax_choice',
    chapterNumber: 2,
    chapterTitle: 'Chapter 2: Fracture Line',
    heading: 'The Fate of Pier 9',
    paragraphs: () => [
      'Alarms howl across the bay as the Resonance Catalyst whines toward overload. Seconds remain before reinforcements—corporate, police, and underworld alike—flood the docks.',
    ],
    choices: [
      {
        id: 'climax_hero_save',
        label: 'Shut down the Catalyst safely, free all six captive metahumans, and hand Thorne’s data drive to Captain Vance.',
        hint: { kind: 'path', label: 'Heroic Climax · Elena +20, Public +25' },
        effect: (s) => {
          s.flags['climax_outcome'] = 'liberated_with_vance';
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 20);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 25);
          s.factions.vanguardStanding = fairAdd(s.factions.vanguardStanding, 15);
          s.money += 1500;
        },
        nextSceneId: 'ch2_epilogue',
      },
      {
        id: 'climax_vigilante_leak',
        label: 'Free the captives, overload the harvesting rig into the bay, and broadcast Thorne’s Directorate files straight to every newsroom in the city!',
        hint: { kind: 'path', label: 'Vigilante Climax · Public +20, Directorate Exposed' },
        effect: (s) => {
          s.flags['climax_outcome'] = 'exposed_to_world';
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 20);
          s.factions.vanguardStanding = fairAdd(s.factions.vanguardStanding, -10);
          s.relationships.marcusChen = fairAdd(s.relationships.marcusChen, 15);
        },
        nextSceneId: 'ch2_epilogue',
      },
      {
        id: 'climax_villain_claim',
        label: 'Siphon the Catalyst’s power crystal for yourself, recruit the freed metahumans into your syndicate, and erase the security logs!',
        hint: { kind: 'path', label: 'Villain Climax · +$5,000, +25 RP, Underworld +30' },
        effect: (s) => {
          s.flags['climax_outcome'] = 'claimed_catalyst';
          s.money += 5000;
          s.resourcePoints += 25;
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 30);
          s.relationships.nyx = fairAdd(s.relationships.nyx, 20);
          if (s.syndicate.active && s.syndicate.mode === 'syndicate') {
            s.syndicate.memberCount += 6;
            s.syndicate.weeklyIncome += 1500;
          }
        },
        nextSceneId: 'ch2_epilogue',
      },
    ],
  },

  ch2_epilogue: {
    id: 'ch2_epilogue',
    mode: 'ending',
    chapterNumber: 2,
    chapterTitle: 'End of Pilot Arc (Chapters 1–2)',
    isCheckpoint: true,
    heading: (s) => `Arc I Complete — The Legend of ${s.civilian.alias}`,
    onEnter: (s) => {
      s.flags['pilot_completed'] = true;
    },
    paragraphs: (s) => {
      const outcomeText =
        s.flags['climax_outcome'] === 'liberated_with_vance'
          ? `Sunrise paints Neo-Metropolis Bay gold as six rescued metahumans walk free under police protection. Captain Elena Vance looks up toward the gantry where ${s.civilian.alias} watches in silence—knowing the fight against OmniCorp and the hidden Directorate has only just begun.`
          : s.flags['climax_outcome'] === 'exposed_to_world'
            ? `By sunrise, Thorne’s leaked Directorate files are trending across every screen in Neo-Metropolis. Protests surge outside OmniCorp Tower, Vanguard scrambles to contain the scandal, and ${s.civilian.alias} becomes the uncatchable phantom keeping the powerful awake at night.`
            : `Deep beneath the Neon District, the stolen Resonance Catalyst hums inside your vault. Nyx raises a glass to Neo-Metropolis’s fastest-rising apex supervillain: ${s.civilian.alias}—with the Directorate’s retaliation already gathering on the horizon.`;

      const civilianSummary =
        s.civilian.workProgress >= 100 && s.civilian.rentPaid
          ? `Meanwhile, your civilian cover as ${s.civilian.firstName} ${s.civilian.surname} (${s.civilian.occupationLabel}) is thriving—rent paid and your ${s.civilian.workProjectName} earned praise from management.`
          : `Meanwhile, balancing a double life has left ${s.civilian.firstName} ${s.civilian.surname} stretched thin (Work Project: ${s.civilian.workProgress}%, Rent: ${s.civilian.rentPaid ? 'Paid' : 'Overdue'}).`;

      const opsSummary = s.syndicate.active
        ? `Your ${s.syndicate.operationType} now commands ${s.syndicate.memberCount} ${s.syndicate.memberType} ($${s.syndicate.weeklyIncome}/wk).`
        : 'You operated entirely solo during this opening arc without forming a syndicate or watch network.';

      const secretHook = s.flags['discovered_ascendant_conspiracy']
        ? 'You uncovered the secret name behind OmniCorp’s experiments: The Directorate—setting the stage directly for Chapter 3.'
        : 'Dr. Aris Thorne vanished into the harbor mist, leaving behind unanswered questions about who truly ordered the Resonance Pulse—a mystery waiting in Chapter 3.';

      return [
        outcomeText,
        civilianSummary,
        opsSummary,
        secretHook,
        'Congratulations! You have completed the Ascendant: Neo-Metropolis Vertical Slice Pilot (Prologue, Chapter 1, Full City Hub, and Chapter 2). Your Chapter 3-ready checkpoint has been saved automatically—use "Saves" to export your character JSON, inspect your build in "Show Stats", or replay with a different Power Origin or Alignment Path!',
      ];
    },
    choices: [
      {
        id: 'epilogue_revisit_hub',
        label: 'Return to Neo-Metropolis Hub in Free-Play Sandbox Mode (+3 fresh Action Slots to experiment with crafting, shop & fights).',
        effect: (s) => {
          s.hubSlotsRemaining = 3;
          s.hubCycle += 1;
          s.narrativeFeed.push('Free-Play Sandbox Cycle unlocked (+3 Action Slots).');
        },
        nextSceneId: 'hub_main',
      },
    ],
  },
};
