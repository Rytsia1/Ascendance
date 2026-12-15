import type {
  ActionVisibility,
  GameState,
  MemorySubject,
  Pronouns,
} from '../../types/gameState';
import type { ChoiceOption } from '../../types/scene';
import { recordHiddenMemory } from '../memory';
import { fairAdd, getPronouns, recordAlignmentAction } from '../stats';

export type PostDefeatDisposition = 'spare' | 'arrest' | 'threaten' | 'kill' | 'power_bonus';

export type PostDefeatBonusPowerKind =
  | 'mind_control'
  | 'telepathy'
  | 'emotion'
  | 'dream';

export interface PostDefeatConfig {
  enemyId: string;
  enemyName: string;
  enemyPronouns: Pronouns;
  sceneId: string;
  nextSceneId: string;
  memorySubject: MemorySubject;
  /** Visibility of sparing / threatening (defaults to 'witnessed_public'). */
  streetVisibility?: ActionVisibility;
  /** Visibility of killing when discovered by PD/UHA (defaults to 'witnessed_uha'). */
  killVisibility?: ActionVisibility;
  /** Resource Points gained from Threaten/Interrogate (defaults to 10). */
  threatenRewardRp?: number;
  /** Optional custom choice labels. */
  labels?: Partial<Record<PostDefeatDisposition, string>>;
  /** Optional custom narrative feed lines on selection. */
  feeds?: Partial<Record<PostDefeatDisposition, string>>;
  /** Optional rippleEcho text for hidden memories. */
  ripples?: Partial<Record<PostDefeatDisposition, string>>;
  /** Optional hook executed right after core disposition effects are applied. */
  onResolve?: (
    state: GameState,
    disposition: PostDefeatDisposition,
    bonusPowerKind?: PostDefeatBonusPowerKind,
  ) => void;
}

/**
 * Determines which single signature non-combat/mental power bonus disposition
 * (if any) the player qualifies for after defeating an opponent.
 */
export function resolveBonusPowerKind(state: GameState): PostDefeatBonusPowerKind | null {
  const p = state.powers;
  if (p.hasMindControl) return 'mind_control';
  if (p.hasTelepathy) return 'telepathy';
  if (p.hasEmotionManipulation) return 'emotion';
  if (p.hasDreamManipulation) return 'dream';
  return null;
}

/**
 * Builds the standardized Post-Defeat Disposition choices for any combat victory scene:
 * 1. Spare (Mercy — let them walk away)
 * 2. Arrest / Restrain (Hero — hand over to Fairfield PD / UHA)
 * 3. Threaten / Interrogate (Vigilante — extract intel & Workshop RP)
 * 4. Kill (Lethal — Vigilante +8, Villain +6, permanent death flag)
 * 5. + 1 Bonus Power option if the player owns an eligible mental power.
 */
export function buildPostDefeatChoices(config: PostDefeatConfig): ChoiceOption[] {
  const {
    enemyId,
    enemyName,
    enemyPronouns,
    sceneId,
    nextSceneId,
    memorySubject,
    streetVisibility = 'witnessed_public',
    killVisibility = 'witnessed_uha',
    threatenRewardRp = 10,
    labels = {},
    feeds = {},
    ripples = {},
    onResolve,
  } = config;

  const ep = getPronouns(enemyPronouns);
  const idPrefix = `post_defeat_${enemyId}`;

  return [
    {
      id: `${idPrefix}_spare`,
      label:
        labels.spare ??
        `Spare ${enemyName}—step back, tell ${ep.obj} to stay off this block, and let ${ep.obj} limp away into the dark.`,
      hint: { kind: 'path', label: 'Spare · Hero +5, Kind +10, Moral +8' },
      effect: (s) => {
        s.flags[`disposition_${enemyId}`] = 'spared';
        recordAlignmentAction(s, {
          axis: 'hero',
          amount: 5,
          visibility: streetVisibility,
          sceneId,
        });
        s.personality.kind = fairAdd(s.personality.kind, 10);
        s.personality.moralAxis = fairAdd(s.personality.moralAxis, 8);
        recordHiddenMemory(s, {
          id: `${sceneId}_${enemyId}_spared`,
          subject: memorySubject,
          category: 'mercy',
          visibility: 'witnessed',
          sentiment: 'positive',
          method: 'persuasion',
          rumorChannels: ['street'],
          summary: `spared ${enemyName} and let them walk away`,
          sceneId,
          rippleEcho: ripples.spare,
        });
        s.narrativeFeed.push(
          feeds.spare ??
            `You lower your guard and let ${enemyName} drag ${ep.obj}self upright and disappear into the alley—spared, though shaken.`,
        );
        onResolve?.(s, 'spare');
      },
      nextSceneId,
    },
    {
      id: `${idPrefix}_arrest`,
      label:
        labels.arrest ??
        `Restrain ${enemyName} cleanly and leave ${ep.obj} secured under the streetlamp for Fairfield PD and the UHA desk.`,
      hint: { kind: 'path', label: 'Arrest · Hero +8, Public +10, UHA +6, Halloway +8' },
      effect: (s) => {
        s.flags[`disposition_${enemyId}`] = 'arrested';
        recordAlignmentAction(s, {
          axis: 'hero',
          amount: 8,
          visibility: 'public',
          sceneId,
        });
        s.factions.publicTrust = fairAdd(s.factions.publicTrust, 10);
        s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, 6);
        s.relationships.detectiveHalloway = fairAdd(s.relationships.detectiveHalloway, 8);
        s.personality.moralAxis = fairAdd(s.personality.moralAxis, 8);
        recordHiddenMemory(s, {
          id: `${sceneId}_${enemyId}_arrested`,
          subject: memorySubject,
          category: 'loyalty',
          visibility: 'witnessed',
          sentiment: 'positive',
          method: 'vigilantism',
          rumorChannels: ['precinct', 'news', 'street'],
          summary: `restrained ${enemyName} cleanly for Fairfield PD`,
          sceneId,
          rippleEcho: ripples.arrest,
        });
        s.narrativeFeed.push(
          feeds.arrest ??
            `You secure ${enemyName}’s wrists cleanly and check ${ep.poss} breathing before leaving ${ep.obj} in plain sight for Precinct 4.`,
        );
        onResolve?.(s, 'arrest');
      },
      nextSceneId,
    },
    {
      id: `${idPrefix}_threaten`,
      label:
        labels.threaten ??
        `Pin ${enemyName} down, threaten ${ep.obj} into coughing up crew intel and stash locations, and send a message back to ${ep.poss} bosses.`,
      hint: {
        kind: 'path',
        label: `Threaten · Vigilante +7, Infamy +10, +${threatenRewardRp} RP`,
      },
      effect: (s) => {
        s.flags[`disposition_${enemyId}`] = 'threatened';
        recordAlignmentAction(s, {
          axis: 'vigilante',
          amount: 7,
          visibility: streetVisibility,
          sceneId,
        });
        s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 10);
        s.personality.kind = fairAdd(s.personality.kind, -6);
        s.personality.moralAxis = fairAdd(s.personality.moralAxis, -6);
        s.resourcePoints += threatenRewardRp;
        recordHiddenMemory(s, {
          id: `${sceneId}_${enemyId}_threatened`,
          subject: memorySubject,
          category: 'cruelty',
          visibility: 'witnessed',
          sentiment: 'uneasy',
          method: 'intimidation',
          rumorChannels: ['underworld', 'street'],
          summary: `pinned down and interrogated ${enemyName} for crew intel`,
          sceneId,
          rippleEcho: ripples.threaten,
        });
        s.narrativeFeed.push(
          feeds.threaten ??
            `Pinned against the brick, ${enemyName} talks fast—giving up a spare hardware drop (+${threatenRewardRp} Workshop RP) before scrambling away with your warning ringing in ${ep.poss} ears.`,
        );
        onResolve?.(s, 'threaten');
      },
      nextSceneId,
    },
    {
      id: `${idPrefix}_kill`,
      label:
        labels.kill ??
        `End ${enemyName} permanently. No second chances, no precinct bail, no coming back after you or anyone on this block.`,
      hint: {
        kind: 'path',
        label: 'Kill · Lethal · Vigilante +8, Villain +6, Infamy +15, UHA -8, Public -6',
      },
      effect: (s) => {
        s.flags[`disposition_${enemyId}`] = 'killed';
        s.flags[`killed_${enemyId}`] = true;
        recordAlignmentAction(s, {
          axis: 'vigilante',
          amount: 8,
          visibility: killVisibility,
          sceneId,
        });
        recordAlignmentAction(s, {
          axis: 'villain',
          amount: 6,
          visibility: killVisibility,
          sceneId,
        });
        s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 15);
        s.factions.uhaStanding = fairAdd(s.factions.uhaStanding, -8);
        s.factions.publicTrust = fairAdd(s.factions.publicTrust, -6);
        s.personality.kind = fairAdd(s.personality.kind, -12);
        s.personality.moralAxis = fairAdd(s.personality.moralAxis, -12);
        recordHiddenMemory(s, {
          id: `${sceneId}_${enemyId}_killed`,
          subject: memorySubject,
          category: 'cruelty',
          visibility: 'witnessed',
          sentiment: 'negative',
          method: 'violence',
          rumorChannels: ['precinct', 'news', 'underworld', 'street'],
          summary: `killed ${enemyName} on the street`,
          sceneId,
          rippleEcho: ripples.kill,
        });
        s.narrativeFeed.push(
          feeds.kill ??
            `You finish it in cold silence. ${enemyName} stops breathing beneath the wet streetlights—a line crossed that Fairfield City will not forget.`,
        );
        onResolve?.(s, 'kill');
      },
      nextSceneId,
    },
    {
      id: `${idPrefix}_power_bonus`,
      visible: (s) => resolveBonusPowerKind(s) !== null,
      label: (s) => {
        if (labels.power_bonus) return labels.power_bonus;
        const kind = resolveBonusPowerKind(s);
        if (kind === 'mind_control') {
          return `[Mind Control] Lock a quiet post-hypnotic order into ${enemyName}’s mind—leave the crew, forget your silhouette, and turn ${ep.obj}self in at Precinct 4.`;
        }
        if (kind === 'telepathy') {
          return `[Telepathy] Peel back ${enemyName}’s unguarded surface memories for drop-house intel before leaving ${ep.obj} bound for PD.`;
        }
        if (kind === 'emotion') {
          return `[Emotion Manipulation] Flood ${enemyName} with crushing remorse so ${ep.subj} abandons the gang for good without another broken bone.`;
        }
        return `[Dream Manipulation] Etch a waking nightmare warning into ${enemyName}’s subconscious so ${ep.subj} flees Fairfield before sunrise.`;
      },
      hint: (s) => {
        const kind = resolveBonusPowerKind(s);
        if (kind === 'mind_control') {
          return { kind: 'power', label: 'Mind Control · Secret Vigilante +5, +12 RP' };
        }
        if (kind === 'telepathy') {
          return { kind: 'power', label: 'Telepathy · Secret Vigilante +3, +10 RP' };
        }
        if (kind === 'emotion') {
          return { kind: 'power', label: 'Emotion · Hero +5, Kind +6, Clean Exit' };
        }
        return { kind: 'power', label: 'Dream · Secret Vigilante +4, Infamy +8' };
      },
      effect: (s) => {
        const kind = resolveBonusPowerKind(s);
        if (!kind) return;
        s.flags[`disposition_${enemyId}`] = `power_${kind}`;

        if (kind === 'mind_control') {
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 5,
            visibility: 'secret',
            sceneId,
          });
          s.resourcePoints += 12;
          recordHiddenMemory(s, {
            id: `${sceneId}_${enemyId}_mind_controlled`,
            subject: memorySubject,
            category: 'mental_intrusion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'psychic',
            rumorChannels: [],
            summary: `mind-controlled ${enemyName} to surrender`,
            sceneId,
            rippleEcho: ripples.power_bonus,
          });
          s.narrativeFeed.push(
            feeds.power_bonus ??
              `${enemyName}’s eyes glaze flat for two seconds as your command settles in. ${ep.subj[0].toUpperCase()}${ep.subj.slice(1)} recites a dead-drop code (+12 Workshop RP) and rises stiffly to walk straight toward Precinct 4.`,
          );
        } else if (kind === 'telepathy') {
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 3,
            visibility: 'secret',
            sceneId,
          });
          s.resourcePoints += 10;
          recordHiddenMemory(s, {
            id: `${sceneId}_${enemyId}_telepathy_swept`,
            subject: memorySubject,
            category: 'mental_intrusion',
            visibility: 'secret',
            sentiment: 'neutral',
            method: 'psychic',
            rumorChannels: [],
            summary: `telepathically skimmed ${enemyName}’s surface thoughts`,
            sceneId,
            rippleEcho: ripples.power_bonus,
          });
          s.narrativeFeed.push(
            feeds.power_bonus ??
              `You skim ${enemyName}’s unguarded thoughts before ${ep.subj} can steady ${ep.poss} focus—lifting a hidden parts cache (+10 Workshop RP) and leaving ${ep.obj} restrained without a mark of how you knew.`,
          );
        } else if (kind === 'emotion') {
          recordAlignmentAction(s, {
            axis: 'hero',
            amount: 5,
            visibility: streetVisibility,
            sceneId,
          });
          s.personality.kind = fairAdd(s.personality.kind, 6);
          recordHiddenMemory(s, {
            id: `${sceneId}_${enemyId}_emotion_broken`,
            subject: memorySubject,
            category: 'mercy',
            visibility: 'witnessed',
            sentiment: 'positive',
            method: 'persuasion',
            rumorChannels: ['street'],
            summary: `dissolved ${enemyName}’s bravado with empathic remorse`,
            sceneId,
            rippleEcho: ripples.power_bonus,
          });
          s.narrativeFeed.push(
            feeds.power_bonus ??
              `A wave of sudden, heavy remorse breaks through ${enemyName}’s bravado. ${ep.subj[0].toUpperCase()}${ep.subj.slice(1)} drops ${ep.poss} head into ${ep.poss} hands and swears off the block before limping away.`,
          );
        } else {
          recordAlignmentAction(s, {
            axis: 'vigilante',
            amount: 4,
            visibility: 'secret',
            sceneId,
          });
          s.factions.underworldInfamy = fairAdd(s.factions.underworldInfamy, 8);
          recordHiddenMemory(s, {
            id: `${sceneId}_${enemyId}_dream_marked`,
            subject: memorySubject,
            category: 'mental_intrusion',
            visibility: 'secret',
            sentiment: 'uneasy',
            method: 'psychic',
            rumorChannels: [],
            summary: `planted a waking nightmare warning in ${enemyName}`,
            sceneId,
            rippleEcho: ripples.power_bonus,
          });
          s.narrativeFeed.push(
            feeds.power_bonus ??
              `You press a cold, waking nightmare behind ${enemyName}’s eyes. ${ep.subj[0].toUpperCase()}${ep.subj.slice(1)} scrambles backward in pale terror—certain that if ${ep.subj} ever sleeps in Fairfield again, you’ll be waiting.`,
          );
        }

        onResolve?.(s, 'power_bonus', kind);
      },
      nextSceneId,
    },
  ];
}
