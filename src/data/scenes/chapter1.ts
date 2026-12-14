import type { SceneNode } from '../../types/scene';
import { addSkill, fairAdd, healHp } from '../../engine/stats';

export const CHAPTER1_SCENES: Record<string, SceneNode> = {
  ch1_start: {
    id: 'ch1_start',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    isCheckpoint: true,
    heading: 'Chapter 1 — First Night in the Neon',
    paragraphs: (s) => [
      `Rain streaks the tall glass windows outside your desk as you stare at your half-finished ${s.civilian.workProjectName}. Across the aisle, your closest friend and coworker Marcus Chen slides a steaming paper coffee cup beside your keyboard.`,
      `"You look like you wrestled a subway train last night, ${s.civilian.firstName}," Marcus murmurs with a wry smile. "Try not to fall asleep before Friday’s review—boss is already breathing down our necks. Oh, and did you see the news feed? Another armored OmniCorp convoy is crossing Meridian Plaza right now."`,
      'As if on cue, every phone in the office buzzes simultaneously with a red emergency alert. Out the window, six blocks south, a pillar of electric-blue lightning splits the twilight sky above Meridian Plaza.',
    ],
    choices: [
      {
        id: 'ch1_marcus_reassure',
        label: '"Thanks for the coffee, Marcus. Stay inside and keep away from the windows—I have to check on something!"',
        hint: { kind: 'relationship', label: 'Marcus +10, Kind +8' },
        effect: (s) => {
          s.relationships.marcusChen = fairAdd(s.relationships.marcusChen, 10);
          s.personality.kind = fairAdd(s.personality.kind, 8);
        },
        nextSceneId: 'ch1_meridian_approach',
      },
      {
        id: 'ch1_marcus_intel',
        label: 'Scan the breaking feed first—what is OmniCorp hauling through downtown during rush hour?',
        hint: { kind: 'skill', label: 'Journalism / INT check' },
        effect: (s) => {
          if (s.skills.journalism >= 25 || s.attributes.intelligence >= 20) {
            s.flags['knows_convoy_cargo'] = true;
            s.narrativeFeed.push(
              'You spot a leaked shipping manifest before OmniCorp scrubs it: the convoy carries a stabilized Resonance Core worth millions!',
            );
          } else {
            s.narrativeFeed.push(
              'Corporate censors scrub the stream before you can read the cargo manifest, though eyewitnesses mention a glowing violet canister.',
            );
          }
          s.personality.cautious = fairAdd(s.personality.cautious, 10);
        },
        nextSceneId: 'ch1_meridian_approach',
      },
      {
        id: 'ch1_marcus_bolt',
        label: 'Don’t waste a second—slip straight into the stairwell, change into your gear, and head for Meridian Plaza.',
        hint: { kind: 'stat', label: 'Impulsive +10' },
        effect: (s) => {
          s.personality.cautious = fairAdd(s.personality.cautious, -10);
        },
        nextSceneId: 'ch1_meridian_approach',
      },
    ],
  },

  ch1_meridian_approach: {
    id: 'ch1_meridian_approach',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    heading: 'Chaos at Meridian Plaza',
    paragraphs: (s) => [
      `Minutes later you emerge from a shadowed service alley clad as ${s.civilian.alias}. You ${s.powers.propulsionVerb} toward the howling sirens of Meridian Plaza.`,
      'An overturned OmniCorp armored truck lies smoking beside the sunken fountain. Three patrol cars form a shattered barricade where Captain Elena Vance of the Metro Special Crimes Unit shouts into a static-choked radio while shielding two terrified civilians.',
      'Standing atop the wrecked transport is a man in a scorched copper-lined trenchcoat—Volt-Jack, a notorious electrokinetic mercenary. Between his crackling gloves hovers a heavy titanium case pulsing with violet Resonance light.',
      s.powers.sixthSenseName
        ? `Suddenly, your ${s.powers.sixthSenseName} spikes violently—Volt-Jack has rigged two overhead tram cables to drop on the police barricade the instant anyone rushes him head-on!`
        : 'Overhead, severed tram cables spark erratically above the wet plaza tiles.',
    ],
    choices: [
      {
        id: 'approach_flight_or_web',
        label: (s) =>
          s.powers.hasFlight
            ? 'Swoop in from above the tram wires and strike Volt-Jack before he can cut the cables!'
            : 'Swing overhead on silk lines to sever his trap and drop straight onto the armored truck!',
        visible: (s) => s.powers.hasFlight || s.powers.hasWebSling,
        hint: { kind: 'power', label: 'Aerial Advantage (+10 opening edge)' },
        effect: (s) => {
          s.flags['meridian_advantage'] = 'aerial';
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 10);
          s.narrativeFeed.push('Your aerial entry dazzles onlookers and throws Volt-Jack off his rhythm!');
        },
        nextSceneId: 'ch1_volt_jack_standoff',
      },
      {
        id: 'approach_teleport_or_speed',
        label: (s) =>
          s.powers.hasTeleport
            ? 'Blink straight past the electric arcs to pull the civilians clear and flank Volt-Jack.'
            : 'Blur across the plaza at super speed, snatching the civilians to safety before Volt-Jack reacts.',
        visible: (s) => s.powers.hasTeleport || s.powers.speedMultiplier > 1,
        hint: { kind: 'power', label: 'Speed/Teleport Rescue (Elena +12, Public +12)' },
        effect: (s) => {
          s.flags['meridian_advantage'] = 'speed_rescue';
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 12);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 12);
          s.narrativeFeed.push('Civilians gasp as you whisk them out of danger in the blink of an eye!');
        },
        nextSceneId: 'ch1_volt_jack_standoff',
      },
      {
        id: 'approach_invis_or_telepathy',
        label: (s) =>
          s.powers.invisibilityName
            ? `Slip into ${s.powers.invisibilityName} and stalk up behind Volt-Jack unseen.`
            : 'Probe Volt-Jack’s surface thoughts with Telepathy to read his next move and uncover his employer.',
        visible: (s) => Boolean(s.powers.invisibilityName) || s.powers.hasTelepathy,
        hint: { kind: 'power', label: 'Stealth / Psychic Intel' },
        effect: (s) => {
          s.flags['meridian_advantage'] = 'stealth_intel';
          if (s.powers.hasTelepathy) {
            s.flags['heard_pier9_hint'] = true;
            s.narrativeFeed.push(
              'You skim Volt-Jack’s frantic thoughts: a buyer named "Thorne" at Harbor Pier 9 paid him to steal the Core—no, wait, OmniCorp staged this?!',
            );
          } else {
            s.narrativeFeed.push('Completely unseen, you close to striking distance behind the smoking transport.');
          }
        },
        nextSceneId: 'ch1_volt_jack_standoff',
      },
      {
        id: 'approach_inventor_or_eng',
        label: 'Short out the sparking tram junction box with quick engineering so the trap fizzles harmlessly.',
        visible: (s) => s.attributes.intelligence >= 20 || s.skills.engineering >= 25,
        hint: { kind: 'skill', label: 'INT 20+ / Engineering 25+ (Elena +10)' },
        effect: (s) => {
          s.flags['meridian_advantage'] = 'tech_disarm';
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 10);
          addSkill(s, 'engineering', 5);
          s.narrativeFeed.push('You ground the junction relay—Volt-Jack’s overhead cable trap dies with a dull pop!');
        },
        nextSceneId: 'ch1_volt_jack_standoff',
      },
      {
        id: 'approach_direct',
        label: 'Step out into the neon glare in front of the barricade and challenge Volt-Jack directly.',
        hint: { kind: 'stat', label: 'Arrogant +8, Aggressive +8' },
        effect: (s) => {
          s.personality.arrogant = fairAdd(s.personality.arrogant, 8);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 8);
        },
        nextSceneId: 'ch1_volt_jack_standoff',
      },
    ],
  },

  ch1_volt_jack_standoff: {
    id: 'ch1_volt_jack_standoff',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    heading: 'Face-Off with Volt-Jack',
    paragraphs: (s) => [
      `Volt-Jack drops from the armored truck roof, boots hissing on the wet stone. Police spotlights swing onto you as Captain Elena Vance calls out, "Unknown Ascendant—stay back unless you’re here to help!"`,
      `Volt-Jack’s helmet speaker crackles with static laughter. "Look at this, a brand-new costume playing big leagues! Listen up, ${s.civilian.alias}—walk away right now and you keep your pulse. Or better yet, help me clear these cops and I’ll split the finder’s fee."`,
      s.flags['meridian_advantage']
        ? 'Your opening maneuver has already rattled him—his guard is slightly wide and his breathing is uneven.'
        : 'Arcs of blue voltage coil around his shoulders, ready to strike.',
    ],
    choices: [
      {
        id: 'standoff_fight_heroic',
        label: '"Drop the Resonance Core, Volt-Jack. Nobody else gets hurt tonight." [Engage in Combat]',
        hint: { kind: 'path', label: 'Kind +8, Paladin +8 → Combat' },
        effect: (s) => {
          s.personality.kind = fairAdd(s.personality.kind, 8);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 8);
        },
        nextSceneId: 'ch1_volt_jack_combat',
      },
      {
        id: 'standoff_fight_ruthless',
        label: '"Split the fee? Why share when I can take the Core off your unconscious body?" [Engage in Combat]',
        hint: { kind: 'path', label: 'Aggressive +12, Arrogant +10 → Combat' },
        effect: (s) => {
          s.personality.aggressive = fairAdd(s.personality.aggressive, 12);
          s.personality.arrogant = fairAdd(s.personality.arrogant, 10);
        },
        nextSceneId: 'ch1_volt_jack_combat',
      },
      {
        id: 'standoff_mind_or_emotion',
        label: 'Reach straight into his mind with your psychic powers and compel him to drop the case!',
        visible: (s) => s.powers.hasMindControl || s.powers.hasEmotionManipulation,
        hint: { kind: 'power', label: 'Mind Control / Emotion Manipulation (Bypass Combat)' },
        effect: (s) => {
          s.flags['volt_jack_parleyed'] = true;
          s.personality.cautious = fairAdd(s.personality.cautious, 8);
          s.narrativeFeed.push(
            'A wave of psychic pressure crashes over Volt-Jack—his knees buckle and the titanium case clatters onto the pavement!',
          );
        },
        nextSceneId: 'ch1_volt_jack_parley',
      },
      {
        id: 'standoff_parley_deal',
        label: 'Play along momentarily—"Alright, sparky. Tell me who hired you and maybe we talk business."',
        hint: { kind: 'stat', label: 'Charismatic / PSY check' },
        effect: (s) => {
          s.personality.charismatic = fairAdd(s.personality.charismatic, 8);
        },
        nextSceneId: (s) =>
          s.personality.charismatic + s.attributes.psyche >= 85
            ? 'ch1_volt_jack_parley'
            : 'ch1_volt_jack_combat',
      },
    ],
  },

  ch1_volt_jack_combat: {
    id: 'ch1_volt_jack_combat',
    mode: 'combat',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    heading: 'Battle at Meridian Plaza — vs. Volt-Jack',
    paragraphs: () => [
      'Rain hisses into steam as the plaza becomes your first real proving ground.',
    ],
    combat: {
      enemyId: 'volt_jack',
      canSurrenderOrParley: true,
      victorySceneId: 'ch1_volt_jack_victory',
      defeatSceneId: 'ch1_volt_jack_defeat',
      parleySceneId: 'ch1_volt_jack_parley',
      onStart: (s) => {
        if (s.flags['meridian_advantage']) {
          s.narrativeFeed.push('Opening advantage applied: Volt-Jack enters the clash slightly rattled!');
        }
      },
    },
  },

  ch1_volt_jack_victory: {
    id: 'ch1_volt_jack_victory',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    heading: 'Voltage Grounded',
    onEnter: (s) => {
      s.flags['volt_jack_defeated'] = true;
      addSkill(s, 'fighting', 5);
    },
    paragraphs: (s) => [
      'Volt-Jack skids across the slick flagstones, his copper coat smoking and his gloves sputtering out in dying blue sparks. He groans, clutching his ribs, completely unable to rise.',
      `Around the plaza, smartphones record every frame as ${s.civilian.alias} stands victorious over the wreckage. The titanium Resonance Core case rolls to a stop right at your boots, its violet indicator pulsing like a heartbeat.`,
      'Captain Elena Vance lowers her weapon slowly, eyeing you with wary respect. "Nice work—though I’m going to need you to step away from that OmniCorp container."',
      'At the exact same instant, an encrypted ping flashes across your burner commlink—or echoes from a shadowed rooftop doorway where a silver-masked figure watches. "Nyx here," a smooth voice says over the comm. "Walk out with that Core, rookie, and Neo-Metropolis’s underworld will put fifty grand and a throne at your feet."',
    ],
    choices: [
      {
        id: 'to_core_choice_from_vic',
        label: 'Look down at the pulsing Resonance Core and decide who you are going to be.',
        nextSceneId: 'ch1_core_choice',
      },
    ],
  },

  ch1_volt_jack_parley: {
    id: 'ch1_volt_jack_parley',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    heading: 'Stand-Down in the Rain',
    onEnter: (s) => {
      s.flags['volt_jack_parleyed'] = true;
      s.flags['heard_pier9_hint'] = true;
    },
    paragraphs: () => [
      'Volt-Jack’s arcs gutter out. Shaken and realizing he is outmatched, he mutters a curse under his breath. "Fine! Take the damn thing—OmniCorp’s Dr. Thorne at Harbor Pier 9 wasn’t paying me enough to die for it anyway!"',
      'He fires a blinding smoke flare at his feet and bolts into the subway stairwell before the squad can close in, leaving the humming titanium Resonance Core sitting right in front of you.',
      'Captain Elena Vance advances cautiously with her officers, while from an alley overhang, a silver-masked underworld fixer named Nyx taps a gloved finger to an earpiece: "Smart move, rookie. Grab that Core and disappear with me—unless you’d rather fetch for the badge."',
    ],
    choices: [
      {
        id: 'to_core_choice_from_parley',
        label: 'Reach for the Resonance Core and make your defining choice.',
        nextSceneId: 'ch1_core_choice',
      },
    ],
  },

  ch1_volt_jack_defeat: {
    id: 'ch1_volt_jack_defeat',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    heading: 'Knocked Down, Not Out',
    onEnter: (s) => {
      s.hp = Math.max(8, Math.round(s.maxHp * 0.35));
      s.flags['volt_jack_escaped'] = true;
    },
    paragraphs: () => [
      'A blistering surge of high-voltage plasma throws you backward into a stone planter, knocking the wind cleanly out of your lungs. Before Volt-Jack can finish you, Captain Elena Vance’s squad unleashes a hail of rubber suppression rounds, forcing him to drop the heavy Resonance Core and flee into the metro tunnels!',
      'Bruised and breathless, you push yourself back to your knees beside the abandoned titanium case. Vance shouts for medics—while an underworld voice crackles over a dropped syndicate comm nearby: "Still breathing, rookie? The cops haven’t secured the Core yet. Choose your side."',
    ],
    choices: [
      {
        id: 'to_core_choice_from_defeat',
        label: 'Stagger upright beside the Resonance Core and choose your path.',
        nextSceneId: 'ch1_core_choice',
      },
    ],
  },

  ch1_core_choice: {
    id: 'ch1_core_choice',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    heading: 'The Turning Point',
    paragraphs: (s) => [
      `This single choice will define how Neo-Metropolis—the public, the Vanguard Bureau, Captain Elena Vance, and the underworld—sees ${s.civilian.alias}.`,
    ],
    choices: [
      {
        id: 'choose_path_hero',
        label: '[HERO PATH] Hand the Resonance Core cleanly to Captain Elena Vance and offer your help to protect Neo-Metropolis.',
        hint: { kind: 'path', label: 'Hero Path · Elena +20, Public +18, Vanguard +15' },
        effect: (s) => {
          s.alignmentPath = 'hero';
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, 20);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 18);
          s.factions.vanguardStanding = fairAdd(s.factions.vanguardStanding, 15);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, 25);
          s.personality.kind = fairAdd(s.personality.kind, 10);
          s.money += 500;
          s.narrativeFeed.push(
            'Hero Path Chosen! Captain Vance secures the Core and slips you a private contact frequency—and the city grants a $500 Good Samaritan bounty.',
          );
        },
        nextSceneId: 'ch1_aftermath',
      },
      {
        id: 'choose_path_vigilante',
        label: '[VIGILANTE PATH] Smash the Core’s OmniCorp tracker, hide the device off-grid, and vanish before Vanguard agents arrive.',
        hint: { kind: 'path', label: 'Vigilante Path · Public +8, Nyx +10, Vigilante +20' },
        effect: (s) => {
          s.alignmentPath = 'vigilante';
          s.relationships.nyx = fairAdd(s.relationships.nyx, 10);
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, -5);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, 8);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -20);
          s.resourcePoints += 10;
          s.narrativeFeed.push(
            'Vigilante Path Chosen! You salvage 10 Resonance Resource Points from the casing before vanishing across the rooftops.',
          );
        },
        nextSceneId: 'ch1_aftermath',
      },
      {
        id: 'choose_path_villain',
        label: '[SUPERVILLAIN PATH] Blast a warning shot across the police barricade, seize the Resonance Core, and rendezvous with Nyx!',
        hint: { kind: 'path', label: 'Villain Path · +$2,000, Nyx +22, Underworld +25, Elena -25' },
        effect: (s) => {
          s.alignmentPath = 'villain';
          s.relationships.nyx = fairAdd(s.relationships.nyx, 22);
          s.relationships.elenaVance = fairAdd(s.relationships.elenaVance, -25);
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 25);
          s.factions.publicTrust = fairAdd(s.factions.publicTrust, -20);
          s.factions.vanguardStanding = fairAdd(s.factions.vanguardStanding, -22);
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -25);
          s.personality.aggressive = fairAdd(s.personality.aggressive, 15);
          s.money += 2000;
          s.narrativeFeed.push(
            'Supervillain Path Chosen! Nyx pays you $2,000 up front for delivering a scan of the Core—and warns that OmniCorp’s Harbor Pier 9 lab is where the real prize waits.',
          );
        },
        nextSceneId: 'ch1_aftermath',
      },
    ],
  },

  ch1_aftermath: {
    id: 'ch1_aftermath',
    chapterNumber: 1,
    chapterTitle: 'Chapter 1: First Night in the Neon',
    heading: 'Morning Headlines',
    onEnter: (s) => {
      if (s.powers.regenTier >= 2) {
        const healed = healHp(s, Math.ceil(s.maxHp * 0.4));
        if (healed > 0) {
          s.narrativeFeed.push(`Overnight regeneration restored +${healed} HP.`);
        }
      }
      s.hubSlotsRemaining = 3;
      s.hubCompletedActivities = [];
    },
    paragraphs: (s) => {
      const headline =
        s.alignmentPath === 'hero'
          ? `"NEW GUARDIAN RISES: '${s.civilian.alias.toUpperCase()}' SAVES MERIDIAN PLAZA!"`
          : s.alignmentPath === 'vigilante'
            ? `"MASKED ROGUE '${s.civilian.alias.toUpperCase()}' DEFIES BOTH POLICE AND MERCS AT PLAZA!"`
            : `"NEW SUPERVILLAIN '${s.civilian.alias.toUpperCase()}' HIJACKS OMNICORP RESONANCE CORE!"`;

      return [
        `By dawn, every holo-screen in Midtown flashes shaky cell-phone footage of your silhouette above the headline: ${headline}`,
        'Beneath the surface noise, a deeper thread is pulling tight. Rumors from the docks—and whispered chatter about OmniCorp scientist Dr. Aris Thorne—point toward a black-site facility hidden inside Harbor Pier 9.',
        'Before you make your move on Pier 9, you have a few precious evenings in Neo-Metropolis to prepare: train your skills, earn money or finish your work deadline, visit Ironworks Armory, craft workshop upgrades, mend your wounds, build alliances, or found your own operations network.',
      ];
    },
    choices: [
      {
        id: 'enter_city_hub',
        label: 'Enter Neo-Metropolis Downtime Hub (3 Action Slots before Chapter 2).',
        nextSceneId: 'hub_main',
      },
    ],
  },
};
