import { describe, expect, it } from 'vitest';
import { CHAPTER_CHUNKS, KNOWN_SCENE_IDS, loadAllScenes } from '../data/scenes';
import { createInitialGameState } from '../engine/initialState';
import {
  executeChoice,
  getVisibleChoices,
  transitionToScene,
} from '../engine/storyEngine';
import { hasMemory } from '../engine/memory';
import { parseAndRecoverSave } from '../engine/saveManager';
import type { GameState, PowerOriginId } from '../types/gameState';
import type { SceneNode } from '../types/scene';
import {
  LDI_NO_PRIOR_KNOWLEDGE,
  LDI_READ_THE_ROOM,
  LDI_WHAT_YOU_KNOW,
  ORIGIN_FIRST_USE,
  ORIGIN_GROAN,
  ORIGIN_SHORING_HOLLIS,
  type LdiDivisionId,
} from '../data/scenes/act1/chapter2/rescueEngine';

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

const LOCKED_RESCUE_SCENES = [
  'ch2_r1_decide',
  'ch2_r1_result',
  'ch2_c_vow',
  'ch2_r2_escalation',
  'ch2_r2_decide',
  'ch2_r2_result',
  'ch2_metanite',
  'ch2_r3_decide',
  'ch2_r3_carry',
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

describe('Act I · Chapter 2: The Collapsing Building', () => {
  it('registers all 32 Chapter 2 scenes, enforces Undo/Save-Load locks on scenes 6–14, and covers Appendices A/B/C', async () => {
    const registry = await loadAllScenes();
    const ch2Ids = CHAPTER_CHUNKS.chapter2.sceneIds;

    expect(ch2Ids).toHaveLength(32);
    for (const id of ch2Ids) {
      expect(KNOWN_SCENE_IDS.has(id)).toBe(true);
      expect(registry[id]).toBeDefined();
    }

    // Lock contract: scenes 6..14 locked; scene 5 and scene 15 unlocked
    expect(registry.ch2_mattias_stair.lockUndo).toBeFalsy();
    expect(registry.ch2_mattias_stair.lockSaveLoad).toBeFalsy();
    for (const lockedId of LOCKED_RESCUE_SCENES) {
      expect(registry[lockedId].lockUndo).toBe(true);
      expect(registry[lockedId].lockSaveLoad).toBe(true);
    }
    expect(registry.ch2_r3_result.lockUndo).toBeFalsy();
    expect(registry.ch2_r3_result.lockSaveLoad).toBeFalsy();

    // Appendix A & C: all 10 Power Origins produce distinct prose
    const groanLines = new Set<string>();
    const shoreLines = new Set<string>();
    for (const origin of ALL_ORIGINS) {
      expect(ORIGIN_GROAN[origin].length).toBeGreaterThan(20);
      expect(ORIGIN_FIRST_USE[origin].length).toBeGreaterThan(20);
      expect(ORIGIN_SHORING_HOLLIS[origin].length).toBeGreaterThan(20);

      const s = createInitialGameState();
      s.powerOrigin = origin;
      s.flags['ch2_hollis_action'] = 'shore';
      const gText = registry.ch2_groan.paragraphs(s).join('\n');
      const shText = registry.ch2_hollis_night.paragraphs(s).join('\n');
      expect(gText).toContain(ORIGIN_GROAN[origin]);
      expect(shText).toContain(ORIGIN_SHORING_HOLLIS[origin]);
      groanLines.add(ORIGIN_GROAN[origin]);
      shoreLines.add(ORIGIN_SHORING_HOLLIS[origin]);
    }
    expect(groanLines.size).toBe(10);
    expect(shoreLines.size).toBe(10);

    // Appendix B: all 6 LDI divisions produce distinct prose in station, r1_decide, and cordon_ldi
    const knowSet = new Set<string>();
    const readSet = new Set<string>();
    const stmtSet = new Set<string>();
    for (const div of ALL_LDI_DIVISIONS) {
      const s = createInitialGameState();
      s.civilian.occupation = div;
      expect(registry.ch2_station.paragraphs(s).join('\n')).toContain(LDI_WHAT_YOU_KNOW[div]);
      expect(registry.ch2_r1_decide.paragraphs(s).join('\n')).toContain(LDI_READ_THE_ROOM[div]);
      expect(registry.ch2_cordon_ldi.paragraphs(s).join('\n')).toContain(
        LDI_NO_PRIOR_KNOWLEDGE[div],
      );
      knowSet.add(LDI_WHAT_YOU_KNOW[div]);
      readSet.add(LDI_READ_THE_ROOM[div]);
      stmtSet.add(LDI_NO_PRIOR_KNOWLEDGE[div]);
    }
    expect(knowSet.size).toBe(6);
    expect(readSet.size).toBe(6);
    expect(stmtSet.size).toBe(6);
  });

  it('enforces Calibrated Impossibility on a powered rescue run, unlocks achievements, maps {RO}, and freezes LDI day job', async () => {
    const registry = await loadAllScenes();
    let s = createInitialGameState();
    s.powerOrigin = 'earth';
    s.powers.purchasedIds = ['enhanced_strength'];
    s.civilian.occupation = 'ldi_security';
    s.civilian.alias = 'Bedrock';
    s.civilian.homeType = 'walkup_412';
    s.civilian.workProgress = 75;
    s.personality.charismatic = 65; // Persuades Metanite
    s.background = { age: 24, highSchoolCrush: 'maya' };
    s.alignment.startingMotivation = 'protect_fairfield';
    s.alignment.trueAlignment = 'hero';

    s = transitionToScene(s, 'ch2_start', registry, false);
    s = pick(s, registry, 'ch2_pack_mask');
    expect(s.flags['ch2_mask_brought']).toBe(true);
    expect(s.currentSceneId).toBe('ch2_ldi_briefing');
    s = pick(s, registry, 'ch2_brief_back_britney');

    s = pick(s, registry, 'ch2_to_kiosk');
    s = pick(s, registry, 'ch2_shout');
    s = pick(s, registry, 'ch2_power_covered');
    expect(s.flags['ch2_power_use']).toBe('covered');
    expect(s.flags['ch2_exposure']).toBe(1);

    s = pick(s, registry, 'ch2_mattias_defer');
    expect(s.currentSceneId).toBe('ch2_r1_decide');

    // R1: Zone A (+1.0 base + 0.5 Security division bonus = 1.5 AP)
    s = pick(s, registry, 'ch2_r1_a');
    expect(s.flags['ch2_a_ap']).toBe(1.5);
    s = pick(s, registry, 'ch2_r1_continue');

    // R2 Escalation: FD adds +0.5 to Zone A -> 2.0 AP
    expect(s.flags['ch2_a_ap']).toBe(2);
    s = pick(s, registry, 'ch2_r2_esc_continue');

    // R2: Zone C with Earth Signature (+1.0 base + 0.5 Earth Sig = 1.5 AP) -> first entry triggers ch2_c_vow
    s = pick(s, registry, 'ch2_r2_c_sig');
    expect(s.currentSceneId).toBe('ch2_c_vow');
    expect(hasMemory(s, 'ch2_fd_defied')).toBe(true);

    s = pick(s, registry, 'ch2_vow_heavy_yes');
    expect(s.currentSceneId).toBe('ch2_r2_result');
    expect(hasMemory(s, 'ch2_vow_crew')).toBe(true);
    expect(s.flags['ch2_c_ap']).toBe(1.5);
    s = pick(s, registry, 'ch2_r2_continue');

    // Metanite: persuade toward Level 7
    s = pick(s, registry, 'ch2_metanite_ask');
    expect(s.flags['ch2_metanite_persuaded']).toBe(true);
    expect(hasMemory(s, 'ch2_metanite_cooperated')).toBe(true);
    // Metanite added +1.0 to C at 9:01 -> 2.5 AP, B stays at 0 AP
    expect(s.flags['ch2_c_ap']).toBe(2.5);
    expect(s.flags['ch2_b_ap']).toBe(0);

    // R3: Zone C (+1.0 base -> 3.5 AP >= 3.0 -> all 6 Yardline crew out)
    s = pick(s, registry, 'ch2_r3_c');
    expect(s.currentSceneId).toBe('ch2_r3_carry');
    s = pick(s, registry, 'ch2_carry_walkout');
    expect(s.currentSceneId).toBe('ch2_r3_result');

    // Calibrated Impossibility verified: A & C saved, but B suffered total loss (0 AP)
    expect(s.flags['ch2_a_done']).toBe(true);
    expect(s.flags['ch2_vincent_alive']).toBe(true);
    expect(s.flags['ch2_dale_alive']).toBe(true);
    expect(s.flags['ch2_hector_alive']).toBe(true);
    expect(s.flags['ch2_teo_alive']).toBe(true);
    expect(s.flags['ch2_penrose_alive']).toBe(false);
    expect(s.flags['ch2_britney_alive']).toBe(false);
    expect(hasMemory(s, 'ch2_vow_broken')).toBe(false);

    // Cordon sequence
    s = pick(s, registry, 'ch2_r3_result_continue');
    expect(hasMemory(s, 'ch2_brian_cordon')).toBe(true);
    s = pick(s, registry, 'ch2_fd_tell_all');
    s = pick(s, registry, 'ch2_cm_stay');
    s = pick(s, registry, 'ch2_press_alias');
    expect(s.flags['ch2_exposure']).toBe(2);
    s = pick(s, registry, 'ch2_mattias_sit');
    expect(s.flags['ch2_mattias_tone']).toBe('respect');
    s = pick(s, registry, 'ch2_uha_talk');
    expect(s.alignment.uhaPerception).toBe('hero');
    s = pick(s, registry, 'ch2_hall_trust');
    expect(s.flags['ch2_dale_offer']).toBe(true);
    s = pick(s, registry, 'ch2_ldi_refuse');
    expect(s.flags['ch2_ldi_refused']).toBe(true);

    // Hollis + Eli + Home ({RO} = Maya) + Leave + Checkpoint + Summary
    s = pick(s, registry, 'ch2_hollis_tag_continue');
    s = pick(s, registry, 'ch2_hollis_shore');
    expect(hasMemory(s, 'ch2_hollis_shored')).toBe(true);
    s = pick(s, registry, 'ch2_hollis_night_continue');
    s = pick(s, registry, 'ch2_eli_truth');
    expect(hasMemory(s, 'ch2_eli_secret')).toBe(true);

    // Verify {RO} resolves to Maya -> LDI HR Summons -> Administrative Leave
    expect(registry.ch2_hollis_home.paragraphs(s).join('\n')).toContain('Maya');
    s = pick(s, registry, 'ch2_home_ro');
    expect(s.flags['ch2_sleeping_at']).toBe('ro');
    expect(s.currentSceneId).toBe('ch2_ldi_hr_summons');
    s = pick(s, registry, 'ch2_hr_dignified_exit');

    // LDI administrative leave freezes workStatus
    expect(s.civilian.workStatus).toBe('on_leave');
    s = pick(s, registry, 'ch2_leave_ask');
    expect(s.flags['ch2_asked_revision']).toBe(true);
    expect(s.currentSceneId).toBe('ch2_checkpoint');

    s = pick(s, registry, 'ch2_checkpoint_continue');
    expect(s.currentSceneId).toBe('ch2_end_summary');
    expect(s.completedChapters).toContain('act1_ch2');
    expect(s.unlockedAchievements).toContain('ch2_complete');
    expect(s.unlockedAchievements).toContain('ch2_concourse_saved');
    expect(s.unlockedAchievements).toContain('ch2_metanite_turned');
    expect(s.unlockedAchievements).toContain('ch2_hollis_stand');

    // Save/load Zod validation passes with new memories & workStatus
    const roundTrip = parseAndRecoverSave(s);
    expect(roundTrip.ok).toBe(true);
    if (roundTrip.ok) {
      expect(roundTrip.state.civilian.workStatus).toBe('on_leave');
    }

    // Hub day job disables work shift when on leave
    s = pick(s, registry, 'ch2_freeplay');
    s = transitionToScene(s, 'hub_day_job', registry, false);
    const shiftChoice = getVisibleChoices(registry.hub_day_job, s).find(
      (c) => c.choice.id === 'job_work_shift',
    );
    expect(shiftChoice).toBeDefined();
    expect(shiftChoice?.selectable).toBe(false);
    expect(shiftChoice?.disabledReason).toContain('Administrative leave');
  });

  it('tracks held-back powers, broken vows, Legal Section 4.2 sanctioned entry, and Hollis abandonment', async () => {
    const registry = await loadAllScenes();

    // Test 1: Held-back powered run + broken vow + self Hollis + sign LDI
    let s = createInitialGameState();
    s.powerOrigin = 'mental';
    s.civilian.occupation = 'ldi_systems';
    s.personality.charismatic = 40;
    s.skills.journalism = 10;
    s.skills.law = 10;

    s = transitionToScene(s, 'ch2_start', registry, false);
    s = pick(s, registry, 'ch2_leave_mask');
    expect(s.currentSceneId).toBe('ch2_ldi_briefing');
    s = pick(s, registry, 'ch2_brief_back_britney');
    s = pick(s, registry, 'ch2_to_lobby');
    s = pick(s, registry, 'ch2_move');
    s = pick(s, registry, 'ch2_hands'); // No power used
    s = pick(s, registry, 'ch2_mattias_mock');

    // R1: Enter C and vow, triage many (0.75 AP, Teo + Pete out)
    s = pick(s, registry, 'ch2_r1_c');
    s = pick(s, registry, 'ch2_vow_many_yes');
    s = pick(s, registry, 'ch2_r1_continue');
    s = pick(s, registry, 'ch2_r2_esc_continue');

    // R2: Comply with Chief Banks instead of returning to C -> breaks vow!
    s = pick(s, registry, 'ch2_r2_comply');
    expect(hasMemory(s, 'ch2_vow_broken')).toBe(true);
    expect(hasMemory(s, 'ch2_fd_defied')).toBe(false);
    expect(s.flags['ch2_a_ap']).toBe(0.5); // FD bonus applied from comply
    s = pick(s, registry, 'ch2_r2_continue');

    // Metanite fails persuasion -> commits to B (+1.0)
    s = pick(s, registry, 'ch2_metanite_ask');
    expect(s.flags['ch2_metanite_persuaded']).toBe(false);
    expect(s.flags['ch2_b_ap']).toBe(1);

    // R3: Leave building
    s = pick(s, registry, 'ch2_r3_leave');
    expect(s.currentSceneId).toBe('ch2_r3_result');
    expect(s.flags['ch2_a_done']).toBe(false);
    expect(s.flags['ch2_vincent_alive']).toBe(false);
    expect(hasMemory(s, 'ch2_held_back')).toBe(true);
    const heldBackMem = s.memories.find((m) => m.id === 'ch2_held_back');
    expect(heldBackMem?.visibility).toBe('secret');
    expect(heldBackMem?.rumorChannels).toEqual([]);

    // Finish cordon + leave Hollis + sign LDI
    s = pick(s, registry, 'ch2_r3_result_continue');
    s = pick(s, registry, 'ch2_fd_silent');
    s = pick(s, registry, 'ch2_cm_correct');
    expect(hasMemory(s, 'ch2_metanite_challenged')).toBe(true);
    s = pick(s, registry, 'ch2_press_face');
    expect(s.flags['ch2_exposure']).toBe(3);
    s = pick(s, registry, 'ch2_mattias_leave');
    s = pick(s, registry, 'ch2_uha_watch');
    expect(s.flags['ch2_saw_uha_priorities']).toBe(true);
    s = pick(s, registry, 'ch2_hall_half');
    s = pick(s, registry, 'ch2_ldi_sign');
    expect(s.flags['ch2_knew_risk']).toBe(true);
    s = pick(s, registry, 'ch2_hollis_tag_continue');
    s = pick(s, registry, 'ch2_hollis_self');
    expect(hasMemory(s, 'ch2_hollis_left')).toBe(true);

    // Test 2: Legal & Compliance Section 4.2 entry skips ch2_fd_defied
    let legal = createInitialGameState();
    legal.civilian.occupation = 'ldi_legal';
    legal = transitionToScene(legal, 'ch2_r2_decide', registry, false);
    legal = pick(legal, registry, 'ch2_r2_legal_b');
    expect(legal.currentSceneId).toBe('ch2_r2_result');
    expect(hasMemory(legal, 'ch2_fd_defied')).toBe(false);
  });

  it('keeps all 4 cordon exclusive roleplay beats zero-drift and complies with all Mattias Rules', async () => {
    const registry = await loadAllScenes();
    const cordonScenes = [
      { sceneId: 'ch2_cordon_metanite', choiceId: 'ch2_cm_rp_origin' },
      { sceneId: 'ch2_cordon_uha', choiceId: 'ch2_uha_rp_origin' },
      { sceneId: 'ch2_cordon_halloway', choiceId: 'ch2_hall_rp_origin' },
      { sceneId: 'ch2_cordon_ldi', choiceId: 'ch2_ldi_rp_profile' },
    ];

    for (const { sceneId, choiceId } of cordonScenes) {
      let s = createInitialGameState();
      s.powerOrigin = 'light';
      s.personality.aggressive = 68;
      s = transitionToScene(s, sceneId, registry, false);

      const beforeMoney = s.money;
      const beforeAttrs = { ...s.attributes };
      const beforeSkills = { ...s.skills };
      const beforePers = { ...s.personality };
      const beforeRels = { ...s.relationships };
      const beforeFactions = { ...s.factions };
      const beforeTrueScores = { ...s.alignment.trueScores };
      const beforeMemoriesCount = s.memories.length;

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
      expect(after.narrativeFeed.length).toBeGreaterThan(0);

      // One-time beat: hidden after use
      const visibleAfter = getVisibleChoices(registry[sceneId], after);
      expect(visibleAfter.some((c) => c.choice.id === choiceId)).toBe(false);
    }

    // Mattias Rules verification: strict verbal-tic & frame separation
    const sample = createInitialGameState();
    sample.flags['ch2_penrose_alive'] = true;
    sample.flags['ch2_britney_alive'] = true;

    const mattiasText = [
      ...registry.ch2_mattias_stair.paragraphs(sample),
      ...registry.ch2_cordon_mattias.paragraphs(sample),
    ].join('\n');
    expect(mattiasText).not.toMatch(/\bfolks\b/i);
    expect(mattiasText).not.toMatch(/\bfriend\b/i);
    expect(mattiasText).toContain('butterfly bandage');

    const metaniteText = [
      ...registry.ch2_metanite.paragraphs(sample),
      ...registry.ch2_cordon_metanite.paragraphs(sample),
    ].join('\n');
    expect(metaniteText).not.toMatch(/\bmattias\b/i);
    expect(metaniteText).not.toMatch(/\bcole\b/i);
    expect(metaniteText).not.toMatch(/\bamateur\b/i);
    expect(metaniteText).not.toMatch(/\bcute\b/i);
  });

  it('supports LDI office scenes (briefing & HR summons), ATLAS suite loot, Pierce extortion, specific power showcases, and Hub network Hollis payoffs', async () => {
    const registry = await loadAllScenes();
    let s = createInitialGameState();
    s.powerOrigin = 'air';
    s.powers.hasFlight = true;
    s.powers.hasTelepathy = true;
    s.powers.speedMultiplier = 4;
    s.alignment.trueAlignment = 'villain';
    s.syndicate.active = true;
    s.syndicate.mode = 'syndicate';
    s.syndicate.operationType = 'South Docks Salvage Ring';
    s.money = 500;

    // 1. Pre-walkthrough Level 14 briefing covert Telepathy scan
    s = transitionToScene(s, 'ch2_start', registry, false);
    s = pick(s, registry, 'ch2_pack_mask');
    expect(s.currentSceneId).toBe('ch2_ldi_briefing');
    s = pick(s, registry, 'ch2_brief_covert_scan');
    expect(s.flags['ch2_pre_brief_intel']).toBe(true);
    expect(s.currentSceneId).toBe('ch2_station');

    // 2. Proactive Villain ATLAS suite loot in Round 1
    s = transitionToScene(s, 'ch2_r1_decide', registry, false);
    s = pick(s, registry, 'ch2_r1_loot_atlas');
    expect(s.flags['ch2_atlas_drive_stolen']).toBe(true);
    expect(s.money).toBe(500 + 750);
    expect(s.resourcePoints).toBeGreaterThanOrEqual(10);
    expect(s.currentSceneId).toBe('ch2_r1_result');
    expect(registry.ch2_r1_result.paragraphs(s).join('\n')).toContain('ATLAS');

    // 3. Specific purchased-power showcase in rescue result (Flight)
    const rescueProbe = createInitialGameState();
    rescueProbe.powers.hasFlight = true;
    rescueProbe.flags['ch2_power_use'] = 'covered';
    rescueProbe.flags['ch2_r1_zone'] = 'A';
    expect(registry.ch2_r1_result.paragraphs(rescueProbe).join('\n')).toContain('open air');

    // 4. Live-camera power flex vs. Metanite at cordon
    s = transitionToScene(s, 'ch2_cordon_metanite', registry, false);
    s = pick(s, registry, 'ch2_cm_power_flex');
    expect(s.flags['ch2_metanite_flexed']).toBe(true);
    expect(s.currentSceneId).toBe('ch2_cordon_press');

    // 5. Harlan Pierce extortion using stolen ATLAS drive (+$900)
    const moneyBeforeExtort = s.money;
    s = transitionToScene(s, 'ch2_cordon_ldi', registry, false);
    s = pick(s, registry, 'ch2_ldi_extort_atlas');
    expect(s.money).toBe(moneyBeforeExtort + 900);
    expect(s.flags['ch2_ldi_choice']).toBe('extort');

    // 6. Hub Syndicate payoff at 412 Hollis
    s = transitionToScene(s, 'ch2_hollis_tag', registry, false);
    s = pick(s, registry, 'ch2_hollis_tag_continue');
    const hollisChoices = getVisibleChoices(registry.ch2_hollis_choice, s).map((c) => c.choice.id);
    expect(hollisChoices).toContain('ch2_hollis_syndicate');
    s = pick(s, registry, 'ch2_hollis_syndicate');
    expect(s.flags['ch2_hollis_action']).toBe('syndicate');

    // Also verify Civic Watch payoff when mode is watch_network (and ensure neither sets ch2_hollis_left!)
    expect(hasMemory(s, 'ch2_hollis_left')).toBe(false);
    let watch = createInitialGameState();
    watch.syndicate.active = true;
    watch.syndicate.mode = 'watch_network';
    watch.syndicate.operationType = 'East Rail Civic Watch';
    watch = transitionToScene(watch, 'ch2_hollis_choice', registry, false);
    watch = pick(watch, registry, 'ch2_hollis_watch');
    expect(watch.flags['ch2_hollis_action']).toBe('watch');
    expect(hasMemory(watch, 'ch2_hollis_left')).toBe(false);

    // 7. LDI HR Conference Room Confrontation (covert power & counter-leverage)
    s = transitionToScene(s, 'ch2_ldi_hr_summons', registry, false);
    const hrChoices = getVisibleChoices(registry.ch2_ldi_hr_summons, s).map((c) => c.choice.id);
    expect(hrChoices).toContain('ch2_hr_covert_power');
    expect(hrChoices).toContain('ch2_hr_counter_leverage');

    const moneyBeforeHr = s.money;
    s = pick(s, registry, 'ch2_hr_counter_leverage');
    expect(s.money).toBe(moneyBeforeHr + 400);
    expect(s.currentSceneId).toBe('ch2_ldi_leave');

    let hrPsych = createInitialGameState();
    hrPsych.powers.hasTelepathy = true;
    hrPsych = transitionToScene(hrPsych, 'ch2_ldi_hr_summons', registry, false);
    hrPsych = pick(hrPsych, registry, 'ch2_hr_covert_power');
    expect(hrPsych.flags['ch2_hr_secret_intel']).toBe(true);
    expect(hrPsych.currentSceneId).toBe('ch2_ldi_leave');

    // 8. Photographic Memory & utility reactivity in ch2_groan, rescue showcase, Halloway brief & Pierce waiver recall
    let photo = createInitialGameState();
    photo.powerOrigin = 'light';
    photo.powers.hasPhotoMemory = true;
    photo.powers.purchasedIds = ['photo_memory'];
    expect(registry.ch2_groan.paragraphs(photo).join('\n')).toContain('Transfer Girder 7-East');
    photo.flags['ch2_power_use'] = 'covered';
    photo.flags['ch2_r1_zone'] = 'A';
    expect(registry.ch2_r1_result.paragraphs(photo).join('\n')).toContain('photographic recall');

    const halRelBefore = photo.relationships.detectiveHalloway;
    photo = transitionToScene(photo, 'ch2_cordon_halloway', registry, false);
    photo = pick(photo, registry, 'ch2_hall_utility_brief');
    expect(photo.flags['ch2_halloway_utility_impressed']).toBe(true);
    expect(photo.relationships.detectiveHalloway).toBeGreaterThan(halRelBefore);

    photo = transitionToScene(photo, 'ch2_cordon_ldi', registry, false);
    expect(registry.ch2_cordon_ldi.paragraphs(photo).join('\n')).toContain('upside-down cover memo');
    photo = pick(photo, registry, 'ch2_ldi_memorize_waiver');
    expect(photo.flags['ch2_pierce_memorized']).toBe(true);
    expect(photo.flags['ch2_ldi_leaked_sourced']).toBe(true);
    expect(photo.currentSceneId).toBe('ch2_hollis_tag');
  });
});
