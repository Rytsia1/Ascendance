import type { GameState } from '../../../types/gameState';
import type { SceneNode } from '../../../types/scene';
import {
  CORE_NPCS,
  DREAM_TARGETS,
  adjustNpcBond,
  ensureCasinoState,
  isDreamTargetMet,
  isNpcUnlockedForSocial,
} from '../../../engine/socialEngine';
import { addAttribute, damageHp, fairAdd, recordAlignmentAction } from '../../../engine/stats';
import { recordHiddenMemory } from '../../../engine/memory';
import { spendHubSlot } from './helpers';

function getDeterministicCasinoRoll(state: GameState, salt: string): number {
  const casino = ensureCasinoState(state);
  const seed = `${state.civilian.alias}:${state.hubCycle}:${casino.handsPlayed}:${state.money}:${salt}`;
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) % 100; // 0..99
}

function hasCasinoCheatPower(state: GameState): boolean {
  return Boolean(
    state.powers.hasTelekinesis || state.powers.sixthSenseName || state.powers.hasPrecognition,
  );
}

function getCasinoCheatPowerLabel(state: GameState): string {
  if (state.powers.hasTelekinesis) return 'Telekinesis';
  if (state.powers.hasPrecognition) return 'Precognition';
  return 'Sixth Sense';
}

function resolveCasinoBet(
  state: GameState,
  game: 'roulette_even' | 'roulette_pocket' | 'dice',
  wager: number,
  usePowerCheat: boolean,
): 'hub_casino_table' | 'hub_main' {
  const casino = ensureCasinoState(state);
  if (state.money < wager) {
    state.narrativeFeed.push(`You need at least $${wager} to place that wager.`);
    return 'hub_casino_table';
  }

  state.money -= wager;
  casino.handsPlayed += 1;

  if (usePowerCheat) {
    const powerLabel = getCasinoCheatPowerLabel(state);
    const mult = game === 'roulette_pocket' ? 6 : 2;
    const payout = wager * mult;
    const profit = payout - wager;
    state.money += payout;
    casino.netWinnings += profit;
    casino.cheatSuspicion += game === 'roulette_pocket' ? 45 : 35;

    if (casino.cheatSuspicion >= 100) {
      casino.banned = true;
      casino.inSession = false;
      state.factions.underworldInfamy = fairAdd(state.factions.underworldInfamy, 8);
      state.narrativeFeed.push(
        `Your ${powerLabel} nudges the table into a clean +$${profit} payout—but two pit bosses step out from behind the tinted CCTV mirror! Recognizing the impossible streak, they cash out your chips and permanently ban your face from Fairfield’s tables before anyone links you to ${state.civilian.alias}.`,
      );
      return 'hub_main';
    }

    state.narrativeFeed.push(
      `Using ${powerLabel}, you steer the ${game === 'dice' ? 'dice' : 'ivory ball'} cleanly into your favor (+$${profit} net · Cash: $${state.money.toLocaleString()} · Pit Suspicion: ${casino.cheatSuspicion}%).`,
    );
    return 'hub_casino_table';
  }

  const roll = getDeterministicCasinoRoll(state, `${game}:${wager}`);
  const winThreshold = game === 'roulette_pocket' ? 18 : game === 'dice' ? 48 : 47;
  const mult = game === 'roulette_pocket' ? 6 : 2;

  if (roll < winThreshold) {
    const payout = wager * mult;
    const profit = payout - wager;
    state.money += payout;
    casino.netWinnings += profit;
    state.narrativeFeed.push(
      `Clean win at the ${game === 'dice' ? 'backroom dice table' : 'roulette wheel'}! You pocket +$${profit} net (Cash: $${state.money.toLocaleString()}).`,
    );
  } else {
    casino.netWinnings -= wager;
    state.narrativeFeed.push(
      `The house takes this round (-$${wager} · Cash: $${state.money.toLocaleString()}).`,
    );
  }
  return 'hub_casino_table';
}

export const HUB_DREAM_AND_CASINO_SCENES: Record<string, SceneNode> = {
  // --- FULL NAMED-NPC DREAM WORLD (M0 — MET-ONLY ANTI-SPOILER) ---
  hub_dream_world: {
    id: 'hub_dream_world',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Dream World',
    heading: 'Architect of Sleep — Choose a Sleeping Mind',
    paragraphs: (s) => {
      const debuffed = s.dreamDebuffedBosses ?? [];
      const lines = [
        `At 2:00 a.m. Fairfield slows to a hum of radiators and distant lake fog. You close your eyes, stretch your Psyche (${s.attributes.psyche}) outward, and listen for the familiar rhythms of minds you have already crossed paths with.`,
        'You can only enter the dreams of people or rivals you have actually met. Successful Nightmares against upcoming bosses permanently drain their edge (-15% HP/AGI/PSY) in combat, though stronger minds can recoil against you.',
      ];
      if (debuffed.length > 0) {
        lines.push(`Currently Haunted Rivals (-15% Combat Stats): ${debuffed.join(', ')}.`);
      }
      return lines;
    },
    choices: [
      ...DREAM_TARGETS.map((target) => ({
        id: `dream_target_${target.id}`,
        label: (s: GameState) =>
          `Slip into ${target.name(s)}’s dream (Target PSY ${target.psyche} · ${target.summary}).`,
        visible: (s: GameState) => isDreamTargetMet(s, target.id),
        hint: { kind: 'power' as const, label: 'Dream Manipulation, PSY' },
        effect: (s: GameState) => {
          s.activeDreamTarget = target.id;
        },
        nextSceneId: target.kind === 'courier' ? 'hub_dream_walk' : 'hub_dream_action',
      })),
      {
        id: 'dream_world_back',
        label: 'Pull back into waking consciousness and return to the Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_dream_action: {
    id: 'hub_dream_action',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Dream World',
    heading: (s) => {
      const spec = DREAM_TARGETS.find((t) => t.id === s.activeDreamTarget);
      return spec ? `Inside ${spec.name(s)}’s Dream` : 'Inside a Sleeping Mind';
    },
    paragraphs: (s) => {
      const spec = DREAM_TARGETS.find((t) => t.id === s.activeDreamTarget);
      if (!spec) return ['Fragments of sleeping thoughts drift across silver mist.'];
      return [
        `You step across the silver threshold of ${spec.name(s)}’s sleep—your Psyche (${s.attributes.psyche}) pressing gently against their subconscious guard (Target PSY ${spec.psyche}).`,
        spec.kind === 'boss'
          ? 'Their sleeping mind bristles with adrenaline and battle-memory. Twisting this dream into a relentless Nightmare will leave them exhausted and shaken (-15% HP/AGI/PSY) when you next meet in combat—if your Psyche wins the clash.'
          : 'The dreamscape waits like wet clay: you can weave a comforting Nice Dream, a warm Romantic Dream, or shatter their sleep with a Nightmare.',
      ];
    },
    choices: [
      {
        id: 'dream_act_nightmare',
        label: (s) => {
          const spec = DREAM_TARGETS.find((t) => t.id === s.activeDreamTarget);
          return spec?.kind === 'boss'
            ? `Shape a relentless Nightmare to haunt ${spec.name(s)} (PSY vs ${spec.psyche} · Success: -15% Combat Stats / Fail: Backlash).`
            : `Twist the dream into a terrifying Nightmare (PSY vs ${spec?.psyche ?? 18}).`;
        },
        hint: { kind: 'power', label: 'Dream Manipulation, PSY' },
        effect: (s) => {
          const spec = DREAM_TARGETS.find((t) => t.id === s.activeDreamTarget);
          spendHubSlot(s, 'dream_world_nightmare');
          s.flags['dream_walked'] = true;
          if (!spec) return;
          const name = spec.name(s);

          if (s.attributes.psyche >= spec.psyche) {
            if (spec.kind === 'boss' && spec.enemyId) {
              if (!s.dreamDebuffedBosses) s.dreamDebuffedBosses = [];
              if (!s.dreamDebuffedBosses.includes(spec.enemyId)) {
                s.dreamDebuffedBosses.push(spec.enemyId);
              }
              s.flags['dream_debuffed_boss'] = true;
              recordAlignmentAction(s, {
                axis: 'vigilante',
                amount: 3,
                visibility: 'secret',
                sceneId: 'hub_dream_action',
              });
              s.narrativeFeed.push(
                `You trap ${name} inside an endless nightmare of failing armor and collapsing shadows—they wake drenched in cold sweat, permanently rattled (-15% HP, AGI & PSY in your next fight)!`,
              );
            } else if (spec.npcId) {
              adjustNpcBond(s, spec.npcId, -8);
              recordAlignmentAction(s, {
                axis: 'villain',
                amount: 4,
                visibility: 'secret',
                sceneId: 'hub_dream_action',
              });
              s.narrativeFeed.push(
                `Dark water floods ${name}’s sleeping streets—they bolt upright gasping before dawn, carrying an uneasy chill they can’t quite name.`,
              );
            }
          } else {
            damageHp(s, 15);
            addAttribute(s, 'psyche', -2);
            s.narrativeFeed.push(
              `Psychic Backlash! ${name}’s subconscious fortress snaps back violently—throwing you out of the dream with a splitting migraine (-15 HP, -2 PSY; now PSY ${s.attributes.psyche}).`,
            );
          }
          s.activeDreamTarget = null;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'dream_act_nice',
        label: 'Weave a calm, uplifting Nice Dream tailored to their spirit (+12 Bond, zero trace).',
        visible: (s) => {
          const spec = DREAM_TARGETS.find((t) => t.id === s.activeDreamTarget);
          return Boolean(spec?.kind === 'ally' && spec.npcId);
        },
        hint: { kind: 'power', label: 'Dream Manipulation' },
        effect: (s) => {
          const spec = DREAM_TARGETS.find((t) => t.id === s.activeDreamTarget);
          spendHubSlot(s, 'dream_world_nice');
          s.flags['dream_walked'] = true;
          if (spec?.npcId) {
            const name = CORE_NPCS[spec.npcId].getName(s);
            const nextBond = adjustNpcBond(s, spec.npcId, 12);
            s.personality.kind = fairAdd(s.personality.kind, 4);
            s.narrativeFeed.push(
              `You paint warm lake sunlight and quiet laughter through ${name}’s sleep—they wake unusually rested and warmly disposed toward you (${name} Bond: ${nextBond}%).`,
            );
          }
          s.activeDreamTarget = null;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'dream_act_romantic',
        label: 'Weave a golden sunset Romantic Dream that lingers warmly when they wake (+16 Bond).',
        visible: (s) => {
          const spec = DREAM_TARGETS.find((t) => t.id === s.activeDreamTarget);
          return Boolean(spec?.kind === 'ally' && spec.npcId && isNpcUnlockedForSocial(s, spec.npcId));
        },
        hint: { kind: 'power', label: 'Dream Manipulation' },
        effect: (s) => {
          const spec = DREAM_TARGETS.find((t) => t.id === s.activeDreamTarget);
          spendHubSlot(s, 'dream_world_romantic');
          s.flags['dream_walked'] = true;
          if (spec?.npcId) {
            const name = CORE_NPCS[spec.npcId].getName(s);
            const nextBond = adjustNpcBond(s, spec.npcId, 16);
            s.narrativeFeed.push(
              `Candlelight and soft lake wind drift through ${name}’s dream until they wake smiling at your name on their phone (${name} Bond: ${nextBond}%).`,
            );
          }
          s.activeDreamTarget = null;
        },
        nextSceneId: 'hub_main',
      },
      {
        id: 'dream_act_back',
        label: 'Withdraw gently without disturbing their sleep.',
        nextSceneId: 'hub_dream_world',
      },
    ],
  },

  // --- FAIRFIELD CASINO & BACKROOM DICE DEN (M10 — MULTI-ROUND SESSION) ---
  hub_casino: {
    id: 'hub_casino',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Riverboat Casino & Dice Den',
    heading: 'The Lakeshore Grand & Backroom Dice Den',
    paragraphs: (s) => {
      const casino = ensureCasinoState(s);
      return [
        `Velvet rope separates the glittering Lakeshore riverboat roulette floor from Sal’s smoke-stained backroom dice tables. Entering costs 1 Night Slot, after which you can play as many rounds as you like before cashing out. (Cash on hand: $${s.money.toLocaleString()} · Pit Suspicion: ${casino.cheatSuspicion}/100)`,
        hasCasinoCheatPower(s)
          ? `Your ${getCasinoCheatPowerLabel(s)} gives you an uncanny edge at the felt—just don’t push CCTV suspicion to 100%, or security will permanently ban you.`
          : 'Play fair against house odds across Roulette ($10–$500) and Backroom Dice ($20–$200).',
      ];
    },
    choices: [
      {
        id: 'casino_enter_floor',
        label: 'Step onto the gaming floor and buy chips (1 Night Slot — multi-round Roulette & Dice).',
        selectable: (s) => s.money >= 10 && !ensureCasinoState(s).banned,
        disabledReason: (s) =>
          ensureCasinoState(s).banned
            ? 'Permanently banned by Casino security.'
            : 'Needs at least $10 to buy chips.',
        effect: (s) => {
          spendHubSlot(s, 'casino_night');
          const casino = ensureCasinoState(s);
          casino.inSession = true;
          casino.netWinnings = 0;
          casino.handsPlayed = 0;
          s.narrativeFeed.push(
            'The pit boss nods you past the velvet rope; brass roulette wheels spin and ivory dice rattle against felt.',
          );
        },
        nextSceneId: 'hub_casino_table',
      },
      {
        id: 'casino_back',
        label: 'Keep your money in your pocket and return to the Hub.',
        nextSceneId: 'hub_main',
      },
    ],
  },

  hub_casino_table: {
    id: 'hub_casino_table',
    actNumber: 1,
    chapterNumber: 1,
    chapterTitle: 'Fairfield City: Gaming Floor',
    heading: 'Roulette Wheel & Backroom Dice',
    paragraphs: (s) => {
      const casino = ensureCasinoState(s);
      return [
        `Cash on hand: $${s.money.toLocaleString()} · Tonight’s Net: ${casino.netWinnings >= 0 ? `+$${casino.netWinnings}` : `-$${Math.abs(casino.netWinnings)}`} · Hands Played: ${casino.handsPlayed} · CCTV Suspicion: ${casino.cheatSuspicion}/100.`,
        'Place your next wager—or cash out your chips whenever you want to walk away ahead.',
      ];
    },
    choices: [
      {
        id: 'casino_roulette_50',
        label: 'Roulette — Bet $50 on Red/Black (Fair odds, 2x payout).',
        selectable: (s) => s.money >= 50,
        disabledReason: 'Needs $50.',
        nextSceneId: (s) => resolveCasinoBet(s, 'roulette_even', 50, false),
      },
      {
        id: 'casino_roulette_200',
        label: 'Roulette — Bet $200 on Red/Black (Fair odds, 2x payout).',
        selectable: (s) => s.money >= 200,
        disabledReason: 'Needs $200.',
        nextSceneId: (s) => resolveCasinoBet(s, 'roulette_even', 200, false),
      },
      {
        id: 'casino_roulette_500_pocket',
        label: 'Roulette — High-Roller $500 on a Lucky Pocket (High risk, 6x payout!).',
        selectable: (s) => s.money >= 500,
        disabledReason: 'Needs $500.',
        nextSceneId: (s) => resolveCasinoBet(s, 'roulette_pocket', 500, false),
      },
      {
        id: 'casino_dice_100',
        label: 'Backroom Dice — Roll $100 against South Docks regulars (2x payout).',
        selectable: (s) => s.money >= 100,
        disabledReason: 'Needs $100.',
        nextSceneId: (s) => resolveCasinoBet(s, 'dice', 100, false),
      },
      {
        id: 'casino_cheat_roulette_200',
        label: (s) =>
          `Subtly nudge a $200 Roulette bet with ${getCasinoCheatPowerLabel(s)} (Guaranteed +$200 · +35 CCTV Suspicion).`,
        visible: (s) => hasCasinoCheatPower(s),
        selectable: (s) => s.money >= 200,
        disabledReason: 'Needs $200.',
        hint: (s) => ({ kind: 'power', label: getCasinoCheatPowerLabel(s) }),
        nextSceneId: (s) => resolveCasinoBet(s, 'roulette_even', 200, true),
      },
      {
        id: 'casino_cheat_pocket_500',
        label: (s) =>
          `Rig a $500 Lucky Pocket spin with ${getCasinoCheatPowerLabel(s)} (Guaranteed +$2,500 · +45 CCTV Suspicion!).`,
        visible: (s) => hasCasinoCheatPower(s),
        selectable: (s) => s.money >= 500,
        disabledReason: 'Needs $500.',
        hint: (s) => ({ kind: 'power', label: getCasinoCheatPowerLabel(s) }),
        nextSceneId: (s) => resolveCasinoBet(s, 'roulette_pocket', 500, true),
      },
      {
        id: 'casino_cash_out',
        label: 'Cash out your chips and head back to the Fairfield City Hub.',
        effect: (s) => {
          const casino = ensureCasinoState(s);
          casino.inSession = false;
          if (casino.netWinnings >= 500) {
            s.flags['casino_big_win'] = true;
            recordHiddenMemory(s, {
              id: 'hub_casino_big_win',
              subject: 'sal',
              category: 'honesty',
              visibility: 'rumored',
              sentiment: 'positive',
              method: 'persuasion',
              rumorChannels: ['underworld'],
              summary: 'walked out of the Lakeshore gaming floor up $500+ in clean chips',
              sceneId: 'hub_casino_table',
            });
          }
          s.narrativeFeed.push(
            `You cash out cleanly (${casino.netWinnings >= 0 ? `+$${casino.netWinnings}` : `-$${Math.abs(casino.netWinnings)}`} net tonight) and slip back into the cool lake air.`,
          );
        },
        nextSceneId: 'hub_main',
      },
    ],
  },
};
