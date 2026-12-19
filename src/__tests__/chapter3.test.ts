import { describe, expect, it } from 'vitest';
import { CHAPTER_CHUNKS, KNOWN_SCENE_IDS, loadAllScenes } from '../data/scenes';
import { createInitialGameState } from '../engine/initialState';
import {
  executeChoice,
  getVisibleChoices,
  isSceneSaveLoadLocked,
  isSceneUndoLocked,
  transitionToScene,
} from '../engine/storyEngine';
import { hasMemory } from '../engine/memory';
import { parseAndRecoverSave } from '../engine/saveManager';
import { ENEMIES } from '../data/enemies';
import { resolveCombatTurn } from '../engine/combat';
import type { GameState, PowerOriginId } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import type { LdiDivisionId } from '../data/scenes/act1/chapter2/rescueEngine';
import {
  DIVISION_BANK_READ,
  DIVISION_RELEASE_NOTE,
  ORIGIN_MASKS_ON,
  ORIGIN_OPEN_MOMENT,
  ORIGIN_RECON,
  ORIGIN_THE_REACH,
} from '../data/scenes/act1/chapter3/midtownEngine';

const ALL_ORIGINS: PowerOriginId[] = [
  'earth',
  'fire',
  'water',
  'air',
  'darkness',
  'light',
  'animal',
  'time',
  'mental',
  'inventor',
];

const ALL_LDI_DIVISIONS: LdiDivisionId[] = [
  'ldi_systems',
  'ldi_legal',
  'ldi_comms',
  'ldi_safety',
  'ldi_security',
  'ldi_risk',
];

const ALWAYS_LOCKED_CH3_SCENES = [
  'ch3_floor',
  'ch3_jory',
  'ch3_jory_combat',
  'ch3_jory_combat_win',
  'ch3_jory_combat_defeat',
  'ch3_jory_combat_parley',
  'ch3_cardigan',
  'ch3_corridor',
  'ch3_annex',
  'ch3_alarm',
  'ch3_gale',
  'ch3_fight',
  'ch3_annex_ines_combat',
  'ch3_annex_ines_victory',
  'ch3_annex_fairweather_combat',
  'ch3_annex_fairweather_victory',
  'ch3_annex_fairweather_parley',
  'ch3_annex_fairweather_defeat',
  'ch3_annex_fairweather_kill_combat',
  'ch3_annex_kill_victory',
  'ch3_annex_combat_defeat',
  'ch3_finish',
  'ch3_staging',
  'ch3_gus',
  'ch3_spoils',
  'ch3_stash',
  'ch3_exit',
  'ch3_alley',
  'ch3_alley_combat',
  'ch3_alley_combat_win',
  'ch3_alley_combat_defeat',
  'ch3_alley_combat_parley',
  'ch3_p1_enters',
] as const;

function pick(
  state: GameState,
  registry: Record<string, SceneNode>,
  choiceId: string,
): GameState {
  const scene = registry[state.currentSceneId];
  const visible = getVisibleChoices(scene, state);
  const found = visible.find((v) => v.choice.id === choiceId);
  if (!found) {
    throw new Error(
      `Choice "${choiceId}" not visible in scene "${state.currentSceneId}". Visible: ${visible
        .map((v) => v.choice.id)
        .join(', ')}`,
    );
  }
  expect(found.selectable).toBe(true);
  return executeChoice(state, found.choice, registry, false);
}

describe('Act I · Chapter 3: Midtown Desperation', () => {
  it('registers all 59 scenes, enforces dynamic Undo/Save-Load locks, covers Appendices B/C/D/F, and patches Ch2 media continuity', async () => {
    const registry = await loadAllScenes();
    const ch3Ids = CHAPTER_CHUNKS.chapter3.sceneIds;

    expect(ch3Ids).toHaveLength(59);
    for (const id of ch3Ids) {
      expect(KNOWN_SCENE_IDS.has(id)).toBe(true);
      expect(registry[id]).toBeDefined();
    }

    // Dynamic lock at ch3_masks_on: locked inside bank, unlocked on walk-out
    const insideState = createInitialGameState();
    insideState.flags['ch3_in_bank'] = true;
    const outsideState = createInitialGameState();
    outsideState.flags['ch3_in_bank'] = false;

    expect(isSceneUndoLocked(registry.ch3_masks_on, insideState)).toBe(true);
    expect(isSceneSaveLoadLocked(registry.ch3_masks_on, insideState)).toBe(true);
    expect(isSceneUndoLocked(registry.ch3_masks_on, outsideState)).toBe(false);
    expect(isSceneSaveLoadLocked(registry.ch3_masks_on, outsideState)).toBe(false);

    for (const id of ALWAYS_LOCKED_CH3_SCENES) {
      expect(isSceneUndoLocked(registry[id], insideState)).toBe(true);
      expect(isSceneSaveLoadLocked(registry[id], insideState)).toBe(true);
    }
    expect(isSceneUndoLocked(registry.ch3_statement, insideState)).toBe(false);
    expect(isSceneSaveLoadLocked(registry.ch3_statement, insideState)).toBe(false);
    expect(isSceneUndoLocked(registry.ch3_after_street, outsideState)).toBe(false);

    // Appendices B, D, F: all 10 Power Origins produce distinct prose
    const reconSet = new Set<string>();
    const masksSet = new Set<string>();
    const reachSet = new Set<string>();
    const openSet = new Set<string>();
    for (const origin of ALL_ORIGINS) {
      const s = createInitialGameState();
      s.powerOrigin = origin;
      s.flags['ch3_in_bank'] = true;

      expect(registry.ch3_third_street.paragraphs(s).join('\n')).toContain(ORIGIN_RECON[origin]);
      expect(registry.ch3_masks_on.paragraphs(s).join('\n')).toContain(ORIGIN_MASKS_ON[origin]);
      expect(registry.ch3_fight.paragraphs(s).join('\n')).toContain(ORIGIN_OPEN_MOMENT[origin]);

      reconSet.add(ORIGIN_RECON[origin]);
      masksSet.add(ORIGIN_MASKS_ON[origin]);
      reachSet.add(ORIGIN_THE_REACH[origin]);
      openSet.add(ORIGIN_OPEN_MOMENT[origin]);
    }
    expect(reconSet.size).toBe(10);
    expect(masksSet.size).toBe(10);
    expect(reachSet.size).toBe(10);
    expect(openSet.size).toBe(10);

    // Appendix C & Node 2: all 6 LDI divisions produce distinct prose
    const releaseSet = new Set<string>();
    const bankReadSet = new Set<string>();
    for (const div of ALL_LDI_DIVISIONS) {
      const s = createInitialGameState();
      s.civilian.occupation = div;
      expect(registry.ch3_ldi_desk.paragraphs(s).join('\n')).toContain(DIVISION_RELEASE_NOTE[div]);
      expect(registry.ch3_third_street.paragraphs(s).join('\n')).toContain(DIVISION_BANK_READ[div]);
      releaseSet.add(DIVISION_RELEASE_NOTE[div]);
      bankReadSet.add(DIVISION_BANK_READ[div]);
    }
    expect(releaseSet.size).toBe(6);
    expect(bankReadSet.size).toBe(6);

    // Chapter 2 media continuity (WFFC Channel 6) + unlocked transition to Chapter 3
    const ch2Sample = createInitialGameState();
    expect(registry.ch2_cordon_press.paragraphs(ch2Sample).join('\n')).toContain('WFFC CHANNEL 6');
    expect(registry.ch2_cordon_press.paragraphs(ch2Sample).join('\n')).not.toContain('FAIRFIELD 7');
    expect(registry.ch2_hollis_eli.paragraphs(ch2Sample).join('\n')).toContain('WFFC Channel 6');
    const toCh3 = getVisibleChoices(registry.ch2_end_summary, ch2Sample).find(
      (c) => c.choice.id === 'ch2_to_ch3',
    );
    expect(toCh3).toBeDefined();
    expect(toCh3?.selectable).toBe(true);
    expect(toCh3?.choice.nextSceneId).toBe('ch3_start');
  });

  it('enforces the Walk-Out pure observer path (no walk_back/walk_mask) and unlocks ch3_clean_exit', async () => {
    const registry = await loadAllScenes();
    let s = createInitialGameState();
    s.powerOrigin = 'air';
    s.flags['prologue_need'] = 'treatment';

    s = transitionToScene(s, 'ch3_start', registry, false);
    s = pick(s, registry, 'ch3_hollis_go');
    s = pick(s, registry, 'ch3_release_hold');
    s = pick(s, registry, 'ch3_lift_quiet');
    expect(registry.ch3_need_pressure.paragraphs(s).join('\n')).toContain("Joshua's new medication");
    s = pick(s, registry, 'ch3_need_continue');
    s = pick(s, registry, 'ch3_ask_reuben');
    s = pick(s, registry, 'ch3_promise_ask');
    s = pick(s, registry, 'ch3_kit_costume');
    s = pick(s, registry, 'ch3_look_van');
    s = pick(s, registry, 'ch3_warn_leave');

    expect(s.currentSceneId).toBe('ch3_masks_on');
    expect(s.flags['ch3_in_bank']).toBe(false);
    expect(isSceneUndoLocked(registry.ch3_masks_on, s)).toBe(false);

    // Pure observer path: ONLY ch3_walk_on is visible (no walk_back or walk_mask)
    const walkChoices = getVisibleChoices(registry.ch3_masks_on, s).map((c) => c.choice.id);
    expect(walkChoices).toEqual(['ch3_walk_on']);

    s = pick(s, registry, 'ch3_walk_on');
    expect(s.currentSceneId).toBe('ch3_after_street');
    s = pick(s, registry, 'ch3_street_name');
    expect(s.currentSceneId).toBe('ch3_halloway_street');
    s = pick(s, registry, 'ch3_hal_quiet');
    s = pick(s, registry, 'ch3_money_need');
    s = pick(s, registry, 'ch3_sal_drink');
    s = pick(s, registry, 'ch3_news_leave');
    s = pick(s, registry, 'ch3_hollis_help');
    s = pick(s, registry, 'ch3_need_pay');
    s = pick(s, registry, 'ch3_gray_suit_continue');
    s = pick(s, registry, 'ch3_checkpoint_continue');

    expect(s.currentSceneId).toBe('ch3_end_summary');
    expect(s.unlockedAchievements).toContain('ch3_complete');
    expect(s.unlockedAchievements).toContain('ch3_clean_exit');
    expect(s.completedChapters).toContain('act1_ch3');
  });

  it('completes the full Help + Escort + Annex Photo + Halloway Trust path and passes save round-trip', async () => {
    const registry = await loadAllScenes();
    let s = createInitialGameState();
    s.powerOrigin = 'inventor';
    s.powers.purchasedIds = ['innate_engineering'];
    s.civilian.occupation = 'ldi_legal';
    s.flags['ch2_vincent_alive'] = true;
    s.flags['ch2_penrose_alive'] = true;
    s.flags['ch2_britney_alive'] = true;
    s.flags['ch2_teo_alive'] = true;

    s = transitionToScene(s, 'ch3_start', registry, false);
    s = pick(s, registry, 'ch3_hollis_stay');
    expect(hasMemory(s, 'ch3_hollis_stayed')).toBe(true);

    s = pick(s, registry, 'ch3_release_refuse');
    expect(hasMemory(s, 'ch3_ldi_release')).toBe(true);

    s = pick(s, registry, 'ch3_lift_ask');
    expect(s.flags['ch3_mattias_tone']).toBe('respect');

    s = pick(s, registry, 'ch3_need_continue');
    s = pick(s, registry, 'ch3_ask_family');
    s = pick(s, registry, 'ch3_promise_yes');
    s = pick(s, registry, 'ch3_kit_costume');
    s = pick(s, registry, 'ch3_look_guard');
    s = pick(s, registry, 'ch3_warn_alder');
    expect(s.flags['ch3_heat']).toBe(1);

    s = pick(s, registry, 'ch3_react_look');
    expect(s.flags['ch3_saw_details']).toBe(true);

    s = pick(s, registry, 'ch3_floor_alder');
    expect(s.flags['ch3_heat']).toBe(0);

    s = pick(s, registry, 'ch3_jory_talk');
    s = pick(s, registry, 'ch3_hana_go');
    expect(s.flags['ch3_escort']).toBe(true);

    s = pick(s, registry, 'ch3_cage_hold');
    expect(s.currentSceneId).toBe('ch3_annex');
    s = pick(s, registry, 'ch3_annex_photo');
    expect(s.flags['ch3_custody']).toBe('photographed');
    expect(s.flags['ch3_serrano_attention']).toBe(2);

    s = pick(s, registry, 'ch3_phone_take');
    s = pick(s, registry, 'ch3_gale_corridor');
    expect(s.currentSceneId).toBe('ch3_fight');
    expect(s.flags['ch3_brighella_silent']).toBe(true);

    s = pick(s, registry, 'ch3_fight_help');
    expect(s.currentSceneId).toBe('ch3_annex_ines_combat');
    expect(s.activeCombat?.enemyId).toBe('ines_arc_suit');
    expect(s.activeCombat!.enemyHp).toBeLessThan(s.activeCombat!.enemyMaxHp);
    expect(s.activeCombat?.canSurrenderOrParley).toBe(false);

    // Win Phase 1 vs Ines Arc-Suit -> Help victory -> ch3_finish
    s = transitionToScene(s, s.activeCombat!.victorySceneId, registry, false);
    expect(s.currentSceneId).toBe('ch3_annex_ines_victory');
    expect(s.flags['ch3_fight_lane']).toBe('help');
    expect(s.flags['ch3_hero_state']).toBe('conscious');
    expect(s.flags['ch3_hero_saw_player']).toBe(true);
    expect(s.unlockedAchievements).toContain('ch3_arc_breaker');
    s = pick(s, registry, 'ch3_annex_ines_to_finish');
    expect(s.currentSceneId).toBe('ch3_finish');

    s = pick(s, registry, 'ch3_help_helm');
    expect(s.flags['ch3_ines_state']).toBe('arrested');
    expect(s.currentSceneId).toBe('ch3_p1_enters');

    s = pick(s, registry, 'ch3_p1_ask');
    expect(s.currentSceneId).toBe('ch3_statement');
    s = pick(s, registry, 'ch3_stmt_all');
    expect(s.flags['ch3_public_read']).toBe('helper');
    expect(s.flags['ch3_p1_has_ear']).toBe(true);

    s = pick(s, registry, 'ch3_hal_tell');
    expect(s.flags['ch3_serrano_attention']).toBe(3);

    s = pick(s, registry, 'ch3_money_hollis');
    s = pick(s, registry, 'ch3_sal_ask');
    s = pick(s, registry, 'ch3_news_listen');
    s = pick(s, registry, 'ch3_hollis_give');
    s = pick(s, registry, 'ch3_need_neighbors');
    s = pick(s, registry, 'ch3_gray_suit_continue');
    s = pick(s, registry, 'ch3_checkpoint_continue');

    expect(s.currentSceneId).toBe('ch3_end_summary');
    expect(s.unlockedAchievements).toContain('ch3_complete');
    expect(s.unlockedAchievements).toContain('ch3_fairweather_saved');
    expect(s.unlockedAchievements).toContain('ch3_halloway_file');

    const roundTrip = parseAndRecoverSave(s);
    expect(roundTrip.ok).toBe(true);
  });

  it('resolves the Kill lane (staging, Gus, bag seizure, hot cash separation) and Wait lane (alley plate) cleanly', async () => {
    const registry = await loadAllScenes();

    // 1. Kill lane + left_floor triggers gray-man bag seizure at ch3_p1_enters (Attention -> 4, card received)
    let k = createInitialGameState();
    k.powerOrigin = 'darkness';
    k.civilian.occupation = 'ldi_security';
    k = transitionToScene(k, 'ch3_start', registry, false);
    k.flags['ch3_left_floor'] = true;
    k.flags['ch3_at_annex'] = true;
    k = transitionToScene(k, 'ch3_fight', registry, false);

    k = pick(k, registry, 'ch3_fight_kill');
    expect(k.currentSceneId).toBe('ch3_annex_ines_combat');
    k = transitionToScene(k, k.activeCombat!.victorySceneId, registry, false);
    k = pick(k, registry, 'ch3_annex_to_fairweather_kill');
    expect(k.currentSceneId).toBe('ch3_annex_fairweather_kill_combat');
    expect(k.activeCombat?.enemyId).toBe('fairweather_courier');
    expect(k.activeCombat?.canSurrenderOrParley).toBe(false);
    k = transitionToScene(k, k.activeCombat!.victorySceneId, registry, false);
    expect(k.currentSceneId).toBe('ch3_annex_kill_victory');
    expect(k.flags['ch3_hero_state']).toBe('dead');
    expect(k.flags['ch3_ines_state']).toBe('dead');
    expect(hasMemory(k, 'ch3_hero_killed')).toBe(true);
    expect(hasMemory(k, 'ch3_crew_killed')).toBe(true);
    expect(k.unlockedAchievements).toContain('ch3_annex_champion');
    k = pick(k, registry, 'ch3_annex_kill_continue');
    expect(k.currentSceneId).toBe('ch3_finish');

    k = pick(k, registry, 'ch3_finish_kill_continue');
    expect(k.currentSceneId).toBe('ch3_staging');
    k = pick(k, registry, 'ch3_stg_duel');
    expect(k.flags['ch3_staging']).toBe(3); // 2 + 1 Security bonus

    k = pick(k, registry, 'ch3_gus_let');
    expect(k.flags['ch3_gus_state']).toBe('escaped');
    expect(k.flags['ch3_gus_saw_player']).toBe(true);

    k = pick(k, registry, 'ch3_spoils_all');
    expect(k.flags['ch3_take']).toBe(3);
    expect(k.flags['ch3_case41']).toBe('player');

    k = pick(k, registry, 'ch3_stash_carry');
    expect(k.currentSceneId).toBe('ch3_p1_enters');
    expect(k.flags['ch3_bag_seized']).toBe(true);
    expect(k.flags['ch3_serrano_attention']).toBe(4);
    expect(k.flags['ch3_card_received']).toBe(true);
    expect(k.flags['ch3_public_read']).toBe('unseen');

    k = pick(k, registry, 'ch3_p1_comply');
    k = pick(k, registry, 'ch3_stmt_none');
    expect(registry.ch3_halloway_street.paragraphs(k).join('\n')).not.toMatch(/four years/i);
    expect(registry.ch3_halloway_street.paragraphs(k).join('\n')).toContain('incident logs');

    // 2. Hot cash separation: opening bag at ch3_money_evening sets ch3_cash_hot without adding to s.money
    let hot = createInitialGameState();
    hot.money = 500;
    hot.flags['ch3_stash'] = 'carry';
    hot.flags['ch3_take'] = 3;
    hot = transitionToScene(hot, 'ch3_money_evening', registry, false);
    hot = pick(hot, registry, 'ch3_money_bag');
    expect(hot.flags['ch3_cash_hot']).toBe(true);
    expect(hot.money).toBe(500);
    expect(hot.currentSceneId).toBe('ch3_sal_pay');
    hot = pick(hot, registry, 'ch3_sal_wash');
    expect(hot.flags['ch3_cash_wash']).toBe(true);
    expect(hot.money).toBe(500);

    // 3. Wait lane + follow alley -> partial plate unlocks ch3_hal_plate
    let w = createInitialGameState();
    w.flags['ch3_fight_lane'] = 'wait';
    w = transitionToScene(w, 'ch3_exit', registry, false);
    w = pick(w, registry, 'ch3_exit_follow');
    expect(w.currentSceneId).toBe('ch3_alley');
    w = pick(w, registry, 'ch3_alley_plate');
    expect(w.flags['ch3_plate_partial']).toBe(true);
    w = pick(w, registry, 'ch3_p1_comply');
    w = pick(w, registry, 'ch3_stmt_asked');
    const halChoices = getVisibleChoices(registry.ch3_halloway_street, w).map((c) => c.choice.id);
    expect(halChoices).toContain('ch3_hal_plate');
  });

  it('keeps all 4 social roleplay beats zero-drift and complies strictly with Appendix E & Mattias Rules', async () => {
    const registry = await loadAllScenes();
    const socialBeats = [
      { sceneId: 'ch3_ldi_desk', choiceId: 'ch3_ldi_rp_division' },
      { sceneId: 'ch3_statement', choiceId: 'ch3_stmt_rp_origin' },
      { sceneId: 'ch3_halloway_street', choiceId: 'ch3_hal_rp_origin' },
      { sceneId: 'ch3_sal_pay', choiceId: 'ch3_sal_rp_profile' },
    ];

    for (const { sceneId, choiceId } of socialBeats) {
      let s = createInitialGameState();
      s.powerOrigin = 'inventor';
      s.personality.cautious = 68;
      s = transitionToScene(s, sceneId, registry, false);

      const beforeMoney = s.money;
      const beforeAttrs = { ...s.attributes };
      const beforeSkills = { ...s.skills };
      const beforePers = { ...s.personality };
      const beforeRels = { ...s.relationships };
      const beforeFactions = { ...s.factions };
      const beforeTrueScores = { ...s.alignment.trueScores };
      const beforeMemoriesCount = s.memories.length;
      const beforeHeat = s.flags['ch3_heat'];
      const beforeAttention = s.flags['ch3_serrano_attention'];

      const after = pick(s, registry, choiceId);
      expect(after.currentSceneId).toBe(sceneId);
      expect(after.money).toBe(beforeMoney);
      expect(after.attributes).toEqual(beforeAttrs);
      expect(after.skills).toEqual(beforeSkills);
      expect(after.personality).toEqual(beforePers);
      expect(after.relationships).toEqual(beforeRels);
      expect(after.factions).toEqual(beforeFactions);
      expect(after.alignment.trueScores).toEqual(beforeTrueScores);
      expect(after.memories.length).toBe(beforeMemoriesCount);
      expect(after.flags['ch3_heat']).toBe(beforeHeat);
      expect(after.flags['ch3_serrano_attention']).toBe(beforeAttention);
      expect(after.narrativeFeed.length).toBeGreaterThan(0);

      // One-time beat disappears after use
      const visibleAfter = getVisibleChoices(registry[sceneId], after);
      expect(visibleAfter.some((c) => c.choice.id === choiceId)).toBe(false);
    }

    // Appendix E & Mattias Rules audit across all Chapter 3 scenes (including utility power beats)
    const probe = createInitialGameState();
    probe.powerOrigin = 'mental';
    probe.powers.hasPhotoMemory = true;
    probe.powers.hasInnateEngineering = true;
    probe.powers.hasInnateBiology = true;
    probe.powers.purchasedIds = ['photo_memory', 'super_eyesight'];
    probe.flags['ch3_in_bank'] = true;
    probe.flags['ch3_escort'] = true;
    probe.flags['ch3_fight_lane'] = 'kill';

    const allCh3Prose = CHAPTER_CHUNKS.chapter3.sceneIds
      .flatMap((id) => registry[id].paragraphs(probe))
      .join('\n');

    expect(allCh3Prose).not.toMatch(/\bserrano\b/i);
    expect(allCh3Prose).not.toMatch(/\batlas\b/i);
    expect(allCh3Prose).not.toMatch(/\bknightmare\b/i);
    expect(allCh3Prose).not.toMatch(/\bmetanite\b/i);

    const mattiasProse = registry.ch3_mattias_lift.paragraphs(probe).join('\n');
    expect(mattiasProse).toContain('butterfly bandage');
    expect(mattiasProse).not.toMatch(/\bfolks\b/i);
    expect(mattiasProse).not.toMatch(/\bfriend\b/i);

    // Verify all 4 Chapter 3 enemy definitions obey Appendix E
    const ch3EnemyText = [
      ENEMIES.rafe_enforcer,
      ENEMIES.ines_arc_suit,
      ENEMIES.fairweather_courier,
      ENEMIES.serrano_sweeper,
    ]
      .flatMap((e) => [
        e.name,
        e.title,
        e.armorDescription,
        e.openingLine,
        e.telepathyIntel?.revealLog ?? '',
        ...e.attackDescriptions,
        ...e.rangedDescriptions,
      ])
      .join('\n');
    expect(ch3EnemyText).not.toMatch(/\b(serrano|atlas|knightmare|metanite)\b/i);
  });

  it('supports interactive combat, fail-forward defeats, and contextual Parley across Lobby, 2-phase Annex, and Alley', async () => {
    const registry = await loadAllScenes();

    // 1. Lobby fight vs Rafe: full HP, Parley enabled, Win grants pistol, Defeat fails forward at 25% HP
    let lobby = createInitialGameState();
    lobby = transitionToScene(lobby, 'ch3_jory', registry, false);
    lobby = pick(lobby, registry, 'ch3_jory_fight');
    expect(lobby.currentSceneId).toBe('ch3_jory_combat');
    expect(lobby.activeCombat?.enemyId).toBe('rafe_enforcer');
    expect(lobby.activeCombat?.enemyHp).toBe(lobby.activeCombat?.enemyMaxHp);
    expect(lobby.activeCombat?.canSurrenderOrParley).toBe(true);

    // Parley resolution via combat engine (high Charisma + Psyche passes DC)
    const parleyState = structuredClone(lobby);
    parleyState.personality.charismatic = 80;
    parleyState.attributes.psyche = 45;
    const parleyRes = resolveCombatTurn(parleyState, 'attempt_parley');
    expect(parleyRes.status).toBe('parley');
    if (parleyRes.status === 'parley') {
      expect(parleyRes.nextSceneId).toBe('ch3_jory_combat_parley');
    }

    // Lobby Win & Defeat fail-forward
    const lobbyWin = transitionToScene(lobby, 'ch3_jory_combat_win', registry, false);
    expect(lobbyWin.flags['ch3_has_pistol']).toBe(true);
    expect(pick(lobbyWin, registry, 'ch3_jory_win_continue').currentSceneId).toBe('ch3_cardigan');

    const lobbyLoss = transitionToScene(lobby, 'ch3_jory_combat_defeat', registry, false);
    expect(lobbyLoss.hp).toBeGreaterThanOrEqual(8);
    expect(lobbyLoss.flags['ch3_jory_fired']).toBe(true);
    expect(pick(lobbyLoss, registry, 'ch3_jory_defeat_continue').currentSceneId).toBe('ch3_cardigan');

    // 2. Annex Spare 2-phase duel (Ines 60% HP -> Fairweather 60% HP, Parley enabled on Phase 2)
    let spare = createInitialGameState();
    spare = transitionToScene(spare, 'ch3_fight', registry, false);
    spare = pick(spare, registry, 'ch3_fight_spare');
    expect(spare.currentSceneId).toBe('ch3_annex_ines_combat');
    expect(spare.activeCombat!.enemyHp).toBe(Math.round(spare.activeCombat!.enemyMaxHp * 0.6));

    // Phase 1 defeat fails forward cleanly to Wait lane
    const p1Defeat = transitionToScene(spare, 'ch3_annex_combat_defeat', registry, false);
    expect(p1Defeat.flags['ch3_fight_lane']).toBe('wait');
    expect(p1Defeat.flags['ch3_case41']).toBe('crew');
    expect(p1Defeat.hp).toBeGreaterThanOrEqual(8);

    // Phase 1 win -> Phase 2 vs Fairweather (60% HP, Parley ON)
    spare = transitionToScene(spare, 'ch3_annex_ines_victory', registry, false);
    spare = pick(spare, registry, 'ch3_annex_to_fairweather_spare');
    expect(spare.currentSceneId).toBe('ch3_annex_fairweather_combat');
    expect(spare.activeCombat?.enemyId).toBe('fairweather_courier');
    expect(spare.activeCombat!.enemyHp).toBe(Math.round(spare.activeCombat!.enemyMaxHp * 0.6));
    expect(spare.activeCombat?.canSurrenderOrParley).toBe(true);

    // Phase 2 Parley pivots cleanly into Help lane
    const fwParley = transitionToScene(spare, 'ch3_annex_fairweather_parley', registry, false);
    expect(fwParley.flags['ch3_fight_lane']).toBe('help');
    expect(fwParley.flags['ch3_hero_state']).toBe('conscious');

    // Phase 2 Defeat fails forward with Ines still arrested
    const fwDefeat = transitionToScene(spare, 'ch3_annex_fairweather_defeat', registry, false);
    expect(fwDefeat.flags['ch3_ines_state']).toBe('arrested');
    expect(fwDefeat.hp).toBeGreaterThanOrEqual(8);

    // Phase 2 Victory completes Spare lane and unlocks ch3_annex_champion
    const fwWin = transitionToScene(spare, 'ch3_annex_fairweather_victory', registry, false);
    expect(fwWin.flags['ch3_hero_state']).toBe('unconscious');
    expect(fwWin.unlockedAchievements).toContain('ch3_annex_champion');
    expect(pick(fwWin, registry, 'ch3_annex_spare_continue').currentSceneId).toBe('ch3_finish');

    // 3. Alley interception vs Rafe (80% HP, Parley ON)
    let alley = createInitialGameState();
    alley.flags['ch3_fight_lane'] = 'wait';
    alley = transitionToScene(alley, 'ch3_alley', registry, false);
    alley = pick(alley, registry, 'ch3_alley_fight');
    expect(alley.currentSceneId).toBe('ch3_alley_combat');
    expect(alley.activeCombat?.enemyId).toBe('rafe_enforcer');
    expect(alley.activeCombat!.enemyHp).toBe(Math.round(alley.activeCombat!.enemyMaxHp * 0.8));
    expect(alley.activeCombat?.canSurrenderOrParley).toBe(true);

    let alleyWin = transitionToScene(alley, 'ch3_alley_combat_win', registry, false);
    expect(alleyWin.flags['ch3_rafe_captured_alley']).toBe(true);
    expect(alleyWin.flags['ch3_plate_partial']).toBe(true);
    alleyWin = pick(alleyWin, registry, 'ch3_alley_win_continue');
    expect(alleyWin.currentSceneId).toBe('ch3_p1_enters');
    expect(registry.ch3_p1_enters.paragraphs(alleyWin).join('\n')).toContain('Rafe');

    const alleyLoss = transitionToScene(alley, 'ch3_alley_combat_defeat', registry, false);
    expect(alleyLoss.hp).toBeGreaterThanOrEqual(8);
    expect(alleyLoss.flags['ch3_plate_partial']).toBe(true);
  });

  it('supports Lobby Power Blitz, Villain Heist Hijack, Syndicate stash extraction, Halloway continuity, Saturday Sweeper showdown, and Hub 2 transition', async () => {
    const registry = await loadAllScenes();

    // 1. Hub Syndicate recon beat appears in ch3_third_street
    let recon = createInitialGameState();
    recon.syndicate.active = true;
    recon.syndicate.mode = 'syndicate';
    recon.syndicate.operationType = 'South Docks Salvage Ring';
    expect(registry.ch3_third_street.paragraphs(recon).join('\n')).toContain('South Docks Salvage Ring');

    // 2. Spectacular Lobby Power Blitz grants Ambush Edge and launches Rafe combat at reduced HP
    let blitz = createInitialGameState();
    blitz.powerOrigin = 'fire';
    blitz.powers.hasFlight = true;
    blitz.powers.rayName = 'Flame Blast';
    blitz = transitionToScene(blitz, 'ch3_jory', registry, false);
    expect(getVisibleChoices(registry.ch3_jory, blitz).map((c) => c.choice.id)).toContain(
      'ch3_jory_power_blitz',
    );
    blitz = pick(blitz, registry, 'ch3_jory_power_blitz');
    expect(blitz.flags['ch3_lobby_ambush_edge']).toBe(true);
    expect(blitz.currentSceneId).toBe('ch3_jory_combat');
    expect(blitz.activeCombat?.enemyId).toBe('rafe_enforcer');
    expect(blitz.activeCombat!.enemyHp).toBeLessThan(blitz.activeCombat!.enemyMaxHp);

    // 3. Villain "Hijack the Heist" -> combat vs Rafe -> direct Annex breach
    let hijack = createInitialGameState();
    hijack.alignment.trueAlignment = 'villain';
    hijack = transitionToScene(hijack, 'ch3_jory', registry, false);
    hijack = pick(hijack, registry, 'ch3_jory_villain_hijack');
    expect(hijack.flags['ch3_hijack_attempted']).toBe(true);
    expect(hijack.currentSceneId).toBe('ch3_jory_combat');
    hijack = transitionToScene(hijack, 'ch3_jory_combat_win', registry, false);
    hijack = pick(hijack, registry, 'ch3_jory_hijack_annex');
    expect(hijack.flags['ch3_at_annex']).toBe(true);
    expect(hijack.currentSceneId).toBe('ch3_fight');

    // 4. Syndicate alley stash extraction + fast $1,200 cut in ch3_money_evening
    let stash = createInitialGameState();
    stash.syndicate.active = true;
    stash.syndicate.mode = 'syndicate';
    stash.syndicate.operationType = 'South Docks Salvage Ring';
    stash.flags['ch3_take'] = 3;
    stash.money = 400;
    stash = transitionToScene(stash, 'ch3_stash', registry, false);
    stash = pick(stash, registry, 'ch3_stash_syndicate');
    expect(stash.flags['ch3_stash']).toBe('syndicate');

    stash = transitionToScene(stash, 'ch3_money_evening', registry, false);
    stash = pick(stash, registry, 'ch3_money_syndicate_cut');
    expect(stash.money).toBe(400 + 1200);
    expect(stash.flags['ch3_cash_hot']).toBe(true);

    // 5. Halloway continuity awareness (recognizes player from Ch.1 instead of stranger intro)
    const knownHalloway = createInitialGameState();
    knownHalloway.flags['ch1_completed_patrol'] = true;
    const hallowayText = registry.ch3_halloway_street.paragraphs(knownHalloway).join('\n');
    expect(hallowayText).not.toContain('Halloway. Major Crimes, Precinct Four.');
    expect(hallowayText).toContain('First East Rail, then Lakeview, now Third Street.');

    // 6. Optional Saturday climactic showdown vs Vance Mercer (serrano_sweeper)
    let sweep = createInitialGameState();
    sweep.flags['ch3_serrano_attention'] = 3;
    sweep.money = 500;
    sweep = transitionToScene(sweep, 'ch3_gray_suit', registry, false);
    sweep = pick(sweep, registry, 'ch3_gray_suit_confront');
    expect(sweep.currentSceneId).toBe('ch3_sweeper_ambush');
    sweep = pick(sweep, registry, 'ch3_sweeper_engage');
    expect(sweep.currentSceneId).toBe('ch3_sweeper_combat');
    expect(sweep.activeCombat?.enemyId).toBe('serrano_sweeper');

    sweep = transitionToScene(sweep, 'ch3_sweeper_win', registry, false);
    expect(sweep.flags['ch3_sweeper_defeated']).toBe(true);
    expect(sweep.money).toBe(500 + 900);
    expect(sweep.resourcePoints).toBeGreaterThanOrEqual(15);

    // 7. ch3_freeplay enters Chapter-Aware Hub 2 with 5 Action Slots
    let endState = createInitialGameState();
    endState.hubCycle = 1;
    endState = transitionToScene(endState, 'ch3_end_summary', registry, false);
    endState = pick(endState, registry, 'ch3_freeplay');
    expect(endState.currentSceneId).toBe('hub_main');
    expect(endState.hubCycle).toBe(2);
    expect(endState.hubSlotsRemaining).toBe(5);

    // 8. Photographic Memory & utility reactivity in Ch.3: silent Annex recall (+1 attention), full 6-digit alley plate, and verbatim Halloway dossier
    let photo = createInitialGameState();
    photo.powerOrigin = 'light';
    photo.powers.hasPhotoMemory = true;
    photo.powers.purchasedIds = ['photo_memory'];
    photo.flags['ch3_in_bank'] = true;

    photo = transitionToScene(photo, 'ch3_annex', registry, false);
    photo = pick(photo, registry, 'ch3_annex_memorize');
    expect(photo.flags['ch3_annex_memorized']).toBe(true);
    expect(photo.flags['ch3_custody']).toBe('photographed');
    expect(photo.flags['ch3_serrano_attention']).toBe(1); // quieter than camera shutter (+2)!

    photo = transitionToScene(photo, 'ch3_alley', registry, false);
    photo = pick(photo, registry, 'ch3_alley_full_plate');
    expect(photo.flags['ch3_plate_partial']).toBe(true);
    expect(photo.flags['ch3_plate_full']).toBe(true);

    photo = transitionToScene(photo, 'ch3_halloway_street', registry, false);
    const halVisible = getVisibleChoices(registry.ch3_halloway_street, photo);
    expect(halVisible.some((v) => v.choice.id === 'ch3_hal_verbatim_dossier')).toBe(true);
    const fullPlateChoice = halVisible.find((v) => v.choice.id === 'ch3_hal_plate')!;
    expect(fullPlateChoice.label).toContain('all six characters');

    const halBefore = photo.relationships.detectiveHalloway;
    photo = pick(photo, registry, 'ch3_hal_verbatim_dossier');
    expect(photo.flags['ch3_hal_verbatim_given']).toBe(true);
    expect(photo.relationships.detectiveHalloway).toBeGreaterThan(halBefore);
  });
});
