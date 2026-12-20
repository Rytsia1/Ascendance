import type { CoreNpcId, GameState } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import {
  CORE_NPCS,
  CORE_NPC_IDS,
  adjustNpcBond,
  canCommitOfficialRomance,
  commitOfficialRomance,
  ensureRomanceState,
  getNpcBond,
  getNpcDateEligibility,
  isNpcUnlockedForSocial,
  resolveDateAlcoholTolerance,
  revealSecretIdentityTo,
  type CuisineId,
  type PreferredVenueStyle,
} from '../../../engine/socialEngine';
import { fairAdd, healHp } from '../../../engine/stats';
import { spendActivePhaseSlot } from './helpers';

const DATE_VENUES: Array<{
  id: string;
  label: string;
  cost: number;
  style: PreferredVenueStyle;
  prose: (name: string) => string;
}> = [
  {
    id: 'coffeehouse',
    label: 'Old Ward Corner Coffeehouse ($30 — cozy conversation & warm mugs).',
    cost: 30,
    style: 'serious',
    prose: (name) =>
      `Rain taps softly against the steamed glass while you and ${name} claim a worn leather booth in the back corner.`,
  },
  {
    id: 'gallery',
    label: 'Meridian Photography & Art Gallery ($40 — quiet rooms and sharp impressions).',
    cost: 40,
    style: 'serious',
    prose: (name) =>
      `Under the gallery’s soft spotlights, ${name} leans closer to whisper irreverent commentary about half the framed pieces.`,
  },
  {
    id: 'action_movie',
    label: 'Lakefront Cinema — Late-Show Action Movie ($40 — loud popcorn escapism).',
    cost: 40,
    style: 'active',
    prose: (name) =>
      `The theater’s bass rattles the armrests while ${name} critiques every impossible stunt with an amused sideways glance.`,
  },
  {
    id: 'comedy_club',
    label: '6th Street Stand-Up Comedy Basement ($40 — bright energy & laughs).',
    cost: 40,
    style: 'playful',
    prose: (name) =>
      `Two comedians bomb gloriously and a third brings the house down, leaving ${name} laughing so hard they nearly tip their glass.`,
  },
  {
    id: 'seawall_walk',
    label: 'Walk along the Lake Michigan Seawall (Free — wind, skyline & zero crowds).',
    cost: 0,
    style: 'playful',
    prose: (name) =>
      `Lake spray glitters beneath the sodium lamps as you and ${name} pace the stone seawall with the city’s noise fading behind you.`,
  },
  {
    id: 'gym_spar',
    label: 'Friendly Spar & Conditioning Session at Southside Gym ($30 — kinetic & competitive).',
    cost: 30,
    style: 'active',
    prose: (name) =>
      `Gloves on and timers running, ${name} matches your rhythm round for round with competitive fire and genuine grins.`,
  },
];

const CUISINES: Array<{ id: CuisineId; label: string; cost: number }> = [
  { id: 'thai', label: 'Thai Street Noodles & Spicy Curry ($35)', cost: 35 },
  { id: 'mexican', label: 'Old Ward Late-Night Tacos & Mezcal ($30)', cost: 30 },
  { id: 'sushi', label: 'Quiet Late-Night Omakase Sushi ($55)', cost: 55 },
  { id: 'steakhouse', label: 'Char-Grilled Steakhouse & Cajun Plates ($60)', cost: 60 },
  { id: 'italian', label: 'Brick-Oven Pasta & Garlic Bread ($45)', cost: 45 },
  { id: 'diner', label: '24-Hour Greasy-Spoon Burgers & Shakes ($25)', cost: 25 },
];

function finishDateSession(state: GameState, closingNote: string): void {
  const romance = ensureRomanceState(state);
  const active = romance.activeDate;
  if (!active) return;

  const npc = CORE_NPCS[active.npcId];
  const name = npc.getName(state);
  const baseDelta = active.romantic ? 10 + active.venueScore * 2 : 8 + active.venueScore;
  const newBond = adjustNpcBond(state, active.npcId, baseDelta);
  romance.datesCompleted[active.npcId] = (romance.datesCompleted[active.npcId] ?? 0) + 1;
  romance.activeDate = null;

  const healed = healHp(state, 18);
  spendActivePhaseSlot(state, `date_${active.npcId}`);
  state.narrativeFeed.push(
    `${closingNote} (${name} Bond: ${newBond}% · +${healed} HP rest)`,
  );
}

export const HUB_DATES_AND_CHATS_SCENES: Record<string, SceneNode> = {
  // --- UNIFIED FRIENDS, CASUAL DATES & DEEP CHATS MENU (STORY-GATED) ---
  hub_dates_menu: {
    id: 'hub_dates_menu',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Personal Life',
    heading: 'Friends, Casual Dates & Deep Conversations',
    paragraphs: (s) => {
      const unlocked = CORE_NPC_IDS.filter((id) => isNpcUnlockedForSocial(s, id));
      const romance = ensureRomanceState(s);
      const lines = [
        'Stepping away from masks and crisis briefs reminds you who you’re actually sharing Fairfield with. Choose someone you know to hang out with, take on a casual multi-stage date, or share a deeper conversation.',
        `Available Connections (${unlocked.length}): ${unlocked
          .map((id) => `${CORE_NPCS[id].getName(s)} (${getNpcBond(s, id)}%)`)
          .join(' · ')}.`,
      ];
      if (romance.inRelationship && romance.partnerName) {
        lines.push(`Official Partner: ${romance.partnerName}.`);
      }
      return lines;
    },
    choices: [
      // Per-NPC Deep Conversation (progressive Stage 1 -> 2 -> 3)
      ...CORE_NPC_IDS.map((npcId) => ({
        id: `deep_chat_open_${npcId}`,
        label: (s: GameState) => {
          const def = CORE_NPCS[npcId];
          const stageIdx = s.deepChatsCompleted?.[npcId] ?? 0;
          const stage = def.deepChats[Math.min(2, stageIdx)];
          return `Deep Conversation with ${def.getName(s)} — ${stage.title}`;
        },
        visible: (s: GameState) => {
          if (!isNpcUnlockedForSocial(s, npcId)) return false;
          const stageIdx = s.deepChatsCompleted?.[npcId] ?? 0;
          if (stageIdx >= 3) return false;
          const stage = CORE_NPCS[npcId].deepChats[stageIdx];
          return s.hubCycle >= stage.minHubCycle || s.actNumber >= 2;
        },
        selectable: (s: GameState) => {
          const stageIdx = s.deepChatsCompleted?.[npcId] ?? 0;
          const stage = CORE_NPCS[npcId].deepChats[stageIdx];
          return getNpcBond(s, npcId) >= stage.minBond;
        },
        disabledReason: (s: GameState) => {
          const stageIdx = s.deepChatsCompleted?.[npcId] ?? 0;
          const stage = CORE_NPCS[npcId].deepChats[stageIdx];
          return `Requires Bond ${stage.minBond}+ (current: ${getNpcBond(s, npcId)}%).`;
        },
        effect: (s: GameState) => {
          s.flags['active_deep_chat_npc'] = npcId;
        },
        nextSceneId: 'hub_deep_chat',
      })),

      // Per-NPC Casual Romantic Date (Multi-Stage)
      ...CORE_NPC_IDS.map((npcId) => ({
        id: `start_date_romantic_${npcId}`,
        label: (s: GameState) => {
          const def = CORE_NPCS[npcId];
          return `Ask ${def.getName(s)} out on a Casual Date (Venue → Dinner → Nightcap · Bond ${getNpcBond(s, npcId)}%).`;
        },
        visible: (s: GameState) => isNpcUnlockedForSocial(s, npcId),
        selectable: (s: GameState) => getNpcDateEligibility(s, npcId).eligible,
        disabledReason: (s: GameState) => getNpcDateEligibility(s, npcId).reason ?? 'Not ready yet.',
        effect: (s: GameState) => {
          const romance = ensureRomanceState(s);
          romance.activeDate = {
            npcId,
            romantic: true,
            venueScore: 0,
            drinksTaken: 0,
          };
        },
        nextSceneId: 'hub_date_venue',
      })),

      // Per-NPC Platonic Hangout (Multi-Stage)
      ...CORE_NPC_IDS.map((npcId) => ({
        id: `start_date_platonic_${npcId}`,
        label: (s: GameState) => {
          const def = CORE_NPCS[npcId];
          return `Hang out platonically with ${def.getName(s)} (${def.role} · Bond ${getNpcBond(s, npcId)}%).`;
        },
        visible: (s: GameState) => isNpcUnlockedForSocial(s, npcId),
        effect: (s: GameState) => {
          const romance = ensureRomanceState(s);
          romance.activeDate = {
            npcId,
            romantic: false,
            venueScore: 0,
            drinksTaken: 0,
          };
        },
        nextSceneId: 'hub_date_venue',
      })),

      {
        id: 'dates_menu_back',
        label: 'Return to the Fairfield City Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- STAGE 1: VENUE PLANNING & SIGNATURE MID-DATE BEAT ---
  hub_date_venue: {
    id: 'hub_date_venue',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Outing',
    heading: (s) => {
      const active = ensureRomanceState(s).activeDate;
      const name = active ? CORE_NPCS[active.npcId].getName(s) : 'Your Companion';
      return `${active?.romantic ? 'Casual Date' : 'Hangout'} with ${name} — Picking the Spot`;
    },
    paragraphs: (s) => {
      const active = ensureRomanceState(s).activeDate;
      const def = active ? CORE_NPCS[active.npcId] : CORE_NPCS.reuben;
      const name = def.getName(s);
      return [
        `${name} meets you outside with coat collar turned up against Fairfield’s winter breeze, leaving the first stop up to you. (Cash on hand: $${s.money.toLocaleString()})`,
        'Where do you take them first?',
      ];
    },
    choices: [
      ...DATE_VENUES.map((venue) => ({
        id: `date_venue_${venue.id}`,
        label: venue.label,
        selectable: (s: GameState) => s.money >= venue.cost,
        disabledReason: `Needs $${venue.cost}.`,
        effect: (s: GameState) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return;
          s.money -= venue.cost;
          const def = CORE_NPCS[active.npcId];
          const name = def.getName(s);
          const matched = def.preferredStyle === venue.style;
          active.venueScore += matched ? 3 : 1;
          s.narrativeFeed.push(
            `${venue.prose(name)} ${matched ? `${name} lights up—you read their vibe effortlessly.` : `${name} relaxes into the evening with an easy smile.`} ${def.signatureBeat(s, name)}`,
          );
        },
        nextSceneId: 'hub_date_dinner',
      })),
    ],
  },

  // --- STAGE 2: RESTAURANT (6 CUISINES + TELEPATHY CRAVING CHEAT + BILL ETIQUETTE) ---
  hub_date_dinner: {
    id: 'hub_date_dinner',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Dinner',
    heading: 'Dinner Across Fairfield',
    paragraphs: (s) => {
      const active = ensureRomanceState(s).activeDate;
      const def = active ? CORE_NPCS[active.npcId] : CORE_NPCS.reuben;
      const name = def.getName(s);
      const lines = [
        `An hour later, cold air turns conversation toward food. Six neighborhood spots glow warm along the block. (Cash on hand: $${s.money.toLocaleString()})`,
      ];
      if (s.powers.hasTelepathy) {
        lines.push(
          `Telepathy Whisper: Skimming ${name}’s surface thoughts reveals they are quietly craving ${def.favoriteCuisineLabel}.`,
        );
      }
      return lines;
    },
    choices: [
      ...CUISINES.map((c) => ({
        id: `date_cuisine_${c.id}`,
        label: (s: GameState) => {
          const active = ensureRomanceState(s).activeDate;
          const def = active ? CORE_NPCS[active.npcId] : CORE_NPCS.reuben;
          const telepathyHint =
            s.powers.hasTelepathy && def.favoriteCuisine === c.id
              ? ' [Telepathy Match!]'
              : '';
          return `Suggest ${c.label}${telepathyHint} — and cover the bill yourself.`;
        },
        selectable: (s: GameState) => s.money >= c.cost,
        disabledReason: `Needs $${c.cost}.`,
        hint: (s: GameState) => {
          const active = ensureRomanceState(s).activeDate;
          const def = active ? CORE_NPCS[active.npcId] : CORE_NPCS.reuben;
          return s.powers.hasTelepathy && def.favoriteCuisine === c.id
            ? { kind: 'power' as const, label: 'Telepathy' }
            : undefined;
        },
        effect: (s: GameState) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return;
          s.money -= c.cost;
          const def = CORE_NPCS[active.npcId];
          const name = def.getName(s);
          const matched = def.favoriteCuisine === c.id;
          active.cuisineLabel = c.label;
          active.venueScore += matched ? 3 : 1;
          s.personality.kind = fairAdd(s.personality.kind, 3);
          s.narrativeFeed.push(
            matched
              ? `${name} stares at the menu in mock disbelief—"How did you guess I’ve been craving ${def.favoriteCuisineLabel} all week?" Covering the check leaves them beaming.`
              : `Warm food and unhurried banter carry you past nine o’clock; ${name} thanks you warmly when you pick up the tab.`,
          );
        },
        nextSceneId: 'hub_date_afterparty',
      })),
      {
        id: 'date_split_diner',
        label: 'Split the bill at a cheap 24-hour corner diner ($15 each — casual & honest).',
        selectable: (s) => s.money >= 15,
        disabledReason: 'Needs $15.',
        effect: (s) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return;
          s.money -= 15;
          active.venueScore += 1;
          s.narrativeFeed.push(
            'You split a basket of fries and hot coffee down the middle—easy, unpretentious, and relaxed.',
          );
        },
        nextSceneId: 'hub_date_afterparty',
      },
    ],
  },

  // --- STAGE 3: AFTER-PARTY, ALCOHOL TOLERANCE, IDENTITY REVEAL & ACT II ROMANCE GATE ---
  hub_date_afterparty: {
    id: 'hub_date_afterparty',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Late Hours',
    heading: 'Before the Night Ends',
    paragraphs: (s) => {
      const active = ensureRomanceState(s).activeDate;
      const def = active ? CORE_NPCS[active.npcId] : CORE_NPCS.reuben;
      const name = def.getName(s);
      return [
        `Stepping back onto the quiet winter street beside ${name}, neither of you is quite ready to call it a night yet.`,
        'How do you close out the evening?',
      ];
    },
    choices: [
      {
        id: 'afterparty_lounge_drinks',
        label: 'Head to a warm salsa & jazz lounge for two rounds of drinks and music ($30).',
        selectable: (s) => s.money >= 30,
        disabledReason: 'Needs $30.',
        hint: { kind: 'stat', label: 'END' },
        effect: (s) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return;
          s.money -= 30;
          active.drinksTaken = 2;
          const tol = resolveDateAlcoholTolerance(s, 2);
          if (tol.steady) active.venueScore += 2;
          const name = CORE_NPCS[active.npcId].getName(s);
          finishDateSession(
            s,
            `Neon amber light and warm brass music carry you and ${name} past midnight. ${tol.note}`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'afterparty_emotion_spark',
        label: 'Let a subtle wave of Emotion Manipulation warm the moment between you.',
        visible: (s) => s.powers.hasEmotionManipulation,
        hint: { kind: 'power', label: 'Emotion Manipulation' },
        effect: (s) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return;
          active.venueScore += 3;
          s.personality.moralAxis = fairAdd(s.personality.moralAxis, -3);
          const name = CORE_NPCS[active.npcId].getName(s);
          finishDateSession(
            s,
            `A soft hum of amplified warmth settles around the streetlight; ${name} lingers close with bright eyes before promising to see you again soon.`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'afterparty_reveal_identity',
        label: (s) => {
          const active = ensureRomanceState(s).activeDate;
          const name = active ? CORE_NPCS[active.npcId].getName(s) : 'them';
          return `Trust ${name} with the truth—tell them that you are ${s.civilian.alias}.`;
        },
        visible: (s) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return false;
          const romance = ensureRomanceState(s);
          return (
            !s.civilian.unmaskedIdentity &&
            !romance.revealedIdentityTo.includes(active.npcId) &&
            getNpcBond(s, active.npcId) >= 65
          );
        },
        effect: (s) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return;
          const reaction = revealSecretIdentityTo(s, active.npcId);
          finishDateSession(s, reaction);
        },
        nextSceneId: 'hub_main',
      },
      {
        // ACT II+ ONLY: Completely hidden during Act I per Story/Chapter Gating Matrix!
        id: 'afterparty_make_official',
        label: (s) => {
          const active = ensureRomanceState(s).activeDate;
          const name = active ? CORE_NPCS[active.npcId].getName(s) : 'them';
          return `Take ${name}’s hand and ask to make this official—become partners for real.`;
        },
        visible: (s) => {
          const active = ensureRomanceState(s).activeDate;
          return Boolean(active?.romantic && canCommitOfficialRomance(s, active.npcId));
        },
        effect: (s) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return;
          const msg = commitOfficialRomance(s, active.npcId);
          finishDateSession(s, msg);
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'afterparty_quiet_walk',
        label: 'Walk them safely to their door and end the night on a warm, unhurried note.',
        effect: (s) => {
          const active = ensureRomanceState(s).activeDate;
          if (!active) return;
          const name = CORE_NPCS[active.npcId].getName(s);
          s.personality.kind = fairAdd(s.personality.kind, 4);
          finishDateSession(
            s,
            `You walk ${name} all the way to the porch steps; they linger a heartbeat before smiling goodnight and asking when you’re free next.`,
          );
        },
        nextSceneId: 'hub_main',
      },
    ],
  },

  // --- PERSISTENT 3-STAGE DEEP CONVERSATION SCENE ---
  hub_deep_chat: {
    id: 'hub_deep_chat',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Deep Conversation',
    heading: (s) => {
      const npcId = (s.flags['active_deep_chat_npc'] as CoreNpcId) ?? 'reuben';
      const def = CORE_NPCS[npcId] ?? CORE_NPCS.reuben;
      const idx = Math.min(2, s.deepChatsCompleted?.[npcId] ?? 0);
      return `${def.getName(s)} — ${def.deepChats[idx].title}`;
    },
    paragraphs: (s) => {
      const npcId = (s.flags['active_deep_chat_npc'] as CoreNpcId) ?? 'reuben';
      const def = CORE_NPCS[npcId] ?? CORE_NPCS.reuben;
      const name = def.getName(s);
      const idx = Math.min(2, s.deepChatsCompleted?.[npcId] ?? 0);
      const stage = def.deepChats[idx];
      return [
        `You sit down with ${name} away from Fairfield’s rush for a real, unguarded talk.`,
        stage.promptLabel,
      ];
    },
    choices: [
      {
        id: 'deep_chat_engage',
        label: 'Listen closely and speak openly in return.',
        effect: (s) => {
          const npcId = (s.flags['active_deep_chat_npc'] as CoreNpcId) ?? 'reuben';
          const def = CORE_NPCS[npcId] ?? CORE_NPCS.reuben;
          const name = def.getName(s);
          const idx = Math.min(2, s.deepChatsCompleted?.[npcId] ?? 0);
          const stage = def.deepChats[idx];
          if (!s.deepChatsCompleted) s.deepChatsCompleted = {};
          s.deepChatsCompleted[npcId] = Math.min(3, idx + 1);
          const nextBond = adjustNpcBond(s, npcId, stage.bondDelta);
          s.personality[stage.personalityKey] = fairAdd(s.personality[stage.personalityKey], 5);
          const healed = healHp(s, 10);
          spendActivePhaseSlot(s, `deep_chat_${npcId}_${idx + 1}`);
          s.narrativeFeed.push(
            `${stage.narrative(s, name)} (${name} Bond: ${nextBond}% · +${healed} HP rest)`,
          );
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'deep_chat_cancel',
        label: 'Save the conversation for another time.',
        nextSceneId: 'hub_dates_menu',
      },
    ],
  },
};
