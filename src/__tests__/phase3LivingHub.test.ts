import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../engine/initialState';
import { loadAllScenes } from '../data/scenes';
import { executeChoiceAsync } from '../engine/storyEngine';
import {
  canCommitOfficialRomance,
  commitOfficialRomance,
  getNpcBond,
  isCasinoUnlocked,
  isDreamTargetMet,
  isNpcUnlockedForSocial,
} from '../engine/socialEngine';
import { startCombatEncounter } from '../engine/combat';
import { ACHIEVEMENTS } from '../data/achievements';

describe('Phase 3: Living Fairfield City Hub & Story/Chapter Gating', () => {
  it('enforces strict Day -> Night -> Day alternation without losing evening slots', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.chapterNumber = 1;
    state.hubCycle = 1;
    state.hubSlotsRemaining = 4;
    state.hubTimeOfDay = 'day';
    state.currentSceneId = 'hub_main';

    // Daytime action (Endurance Jog) -> advances to Nighttime, keeps 4 evening slots!
    const jog = registry.hub_daytime_off.choices!.find((c) => c.id === 'day_endurance_jog')!;
    const endBefore = state.attributes.endurance;
    state = await executeChoiceAsync(state, jog, false);
    expect(state.hubTimeOfDay).toBe('night');
    expect(state.hubSlotsRemaining).toBe(4);
    expect(state.attributes.endurance).toBe(endBefore + 3);

    // Nighttime action (Darts practice) -> consumes 1 evening slot & flips cleanly to Day 2 Daytime!
    state.money = 200;
    const darts = registry.hub_darts_bar.choices!.find((c) => c.id === 'darts_practice')!;
    state = await executeChoiceAsync(state, darts, false);
    expect(state.hubSlotsRemaining).toBe(3);
    expect(state.hubTimeOfDay).toBe('day');
  });

  it('strictly enforces the Story & Chapter Gating Matrix (anti-spoiler hidden locks & Act II romance gate)', async () => {
    const registry = await loadAllScenes();
    const state = createInitialGameState();
    state.actNumber = 1;
    state.chapterNumber = 1;
    state.hubCycle = 1;

    // Hub 1: Crush, Reuben, Britney unlocked; Halloway, Sloane, Evelyn, Beltrand HIDDEN!
    expect(isNpcUnlockedForSocial(state, 'crush')).toBe(true);
    expect(isNpcUnlockedForSocial(state, 'reuben')).toBe(true);
    expect(isNpcUnlockedForSocial(state, 'britney')).toBe(true);
    expect(isNpcUnlockedForSocial(state, 'halloway')).toBe(false);
    expect(isNpcUnlockedForSocial(state, 'sloane')).toBe(false);
    expect(isNpcUnlockedForSocial(state, 'evelyn')).toBe(false);
    expect(isNpcUnlockedForSocial(state, 'beltrand')).toBe(false);

    // Casino hidden in Hub 1 before meeting Sal / reaching Infamy >= 25
    expect(isCasinoUnlocked(state)).toBe(false);
    // Train-carriage lifting hidden in Hub 1
    const trainLift = registry.hub_daytime_off.choices!.find(
      (c) => c.id === 'day_train_carriage_lift',
    )!;
    expect(trainLift.visible!(state)).toBe(false);

    // Act I cannot commit to official romance even at Bond 85 (hidden until Act II!)
    state.socialBonds!.crush = 85;
    expect(canCommitOfficialRomance(state, 'crush')).toBe(false);

    // Hub 2 unlocks Halloway, Casino, Train-Carriage Lifting (visible, disabled if STR <= 60),
    // and Sloane/Evelyn/Beltrand ONLY when their story criteria are met!
    state.hubCycle = 2;
    expect(isNpcUnlockedForSocial(state, 'halloway')).toBe(true);
    expect(isCasinoUnlocked(state)).toBe(true);
    expect(trainLift.visible!(state)).toBe(true);
    expect(trainLift.selectable!(state)).toBe(false); // STR <= 60
    state.attributes.strength = 65;
    expect(trainLift.selectable!(state)).toBe(true);

    // Evelyn stays HIDDEN if missed in Hub 1; unlocks once social_uha was completed
    expect(isNpcUnlockedForSocial(state, 'evelyn')).toBe(false);
    state.hubCompletedActivities.push('social_uha');
    expect(isNpcUnlockedForSocial(state, 'evelyn')).toBe(true);

    // Beltrand & Sloane unlock after meeting them
    expect(isNpcUnlockedForSocial(state, 'sloane')).toBe(false);
    state.flags['bought_armory_gear'] = true;
    expect(isNpcUnlockedForSocial(state, 'sloane')).toBe(true);

    expect(isNpcUnlockedForSocial(state, 'beltrand')).toBe(false);
    state.flags['met_beltrand'] = true;
    expect(isNpcUnlockedForSocial(state, 'beltrand')).toBe(true);

    // Act II unlocks Official Committed Romance cleanly!
    state.actNumber = 2;
    expect(canCommitOfficialRomance(state, 'crush')).toBe(true);
    commitOfficialRomance(state, 'crush');
    expect(state.romance?.inRelationship).toBe(true);
    expect(ACHIEVEMENTS.find((a) => a.id === 'find_love')!.check(state)).toBe(true);
  });

  it('runs full 3-stage Casual Date (venue -> Telepathy dinner -> afterparty + ID reveal) & Deep Chats', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.actNumber = 1;
    state.chapterNumber = 1;
    state.hubCycle = 1;
    state.hubTimeOfDay = 'day';
    state.hubSlotsRemaining = 3;
    state.money = 500;
    state.powers.hasTelepathy = true;
    state.socialBonds!.reuben = 70;

    // Start Casual Date with Reuben
    const startDate = registry.hub_dates_menu.choices!.find(
      (c) => c.id === 'start_date_romantic_reuben',
    )!;
    state = await executeChoiceAsync(state, startDate, false);
    expect(state.currentSceneId).toBe('hub_date_venue');

    // Stage 1: Comedy Club (matches Reuben's playful style)
    const venue = registry.hub_date_venue.choices!.find((c) => c.id === 'date_venue_comedy_club')!;
    state = await executeChoiceAsync(state, venue, false);
    expect(state.currentSceneId).toBe('hub_date_dinner');
    expect(registry.hub_date_dinner.paragraphs(state).join('\n')).toContain('late-night street tacos');

    // Stage 2: Mexican dinner (Telepathy craving match!)
    const dinner = registry.hub_date_dinner.choices!.find((c) => c.id === 'date_cuisine_mexican')!;
    state = await executeChoiceAsync(state, dinner, false);
    expect(state.currentSceneId).toBe('hub_date_afterparty');

    // Official romance choice MUST be hidden in Act I!
    const officialChoice = registry.hub_date_afterparty.choices!.find(
      (c) => c.id === 'afterparty_make_official',
    )!;
    expect(officialChoice.visible!(state)).toBe(false);

    // Stage 3: Reveal Secret Identity (Bond >= 65)
    const revealChoice = registry.hub_date_afterparty.choices!.find(
      (c) => c.id === 'afterparty_reveal_identity',
    )!;
    expect(revealChoice.visible!(state)).toBe(true);
    state = await executeChoiceAsync(state, revealChoice, false);
    expect(state.currentSceneId).toBe('hub_main');
    expect(state.hubTimeOfDay).toBe('night');
    expect(state.romance?.revealedIdentityTo).toContain('reuben');
    expect(getNpcBond(state, 'reuben')).toBeGreaterThan(70);

    // Deep Conversation Stage 1 advances cleanly
    const openDeep = registry.hub_dates_menu.choices!.find((c) => c.id === 'deep_chat_open_reuben')!;
    state = await executeChoiceAsync(state, openDeep, false);
    const engage = registry.hub_deep_chat.choices!.find((c) => c.id === 'deep_chat_engage')!;
    state = await executeChoiceAsync(state, engage, false);
    expect(state.deepChatsCompleted?.reuben).toBe(1);
  });

  it('enforces met-only Dream World targets, applies -15% boss combat debuffs, and inflicts Psyche backlash on failure', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.chapterNumber = 1;
    state.hubCycle = 1;
    state.hubSlotsRemaining = 3;
    state.hubTimeOfDay = 'night';
    state.powers.hasDreamManipulation = true;

    // Ironjaw & Ch.3 bosses are HIDDEN before being met
    expect(isDreamTargetMet(state, 'boss_pit_champion')).toBe(false);
    expect(isDreamTargetMet(state, 'boss_ines_arc_suit')).toBe(false);

    // Visiting Fight Club unlocks Darius "Ironjaw" Bell in Dream World
    state.flags['visited_fight_club'] = true;
    expect(isDreamTargetMet(state, 'boss_pit_champion')).toBe(true);

    // Low PSY nightmare causes Psyche Backlash (-15 HP, -2 PSY)
    state.attributes.psyche = 10;
    state.maxHp = 100;
    state.hp = 100;
    state.activeDreamTarget = 'boss_pit_champion';
    const nightmare = registry.hub_dream_action.choices!.find((c) => c.id === 'dream_act_nightmare')!;
    state = await executeChoiceAsync(state, nightmare, false);
    expect(state.attributes.psyche).toBe(8);
    expect(state.dreamDebuffedBosses).not.toContain('pit_champion');

    // High PSY nightmare succeeds and permanently debuffs Ironjaw in combat (-15% HP/AGI/PSY)
    state.attributes.psyche = 30;
    state.activeDreamTarget = 'boss_pit_champion';
    state = await executeChoiceAsync(state, nightmare, false);
    expect(state.dreamDebuffedBosses).toContain('pit_champion');
    expect(ACHIEVEMENTS.find((a) => a.id === 'nightmare_architect')!.check(state)).toBe(true);

    const baselineState = createInitialGameState();
    const baseCombat = startCombatEncounter(baselineState, {
      enemyId: 'pit_champion',
      victorySceneId: 'hub_fight_club_win',
      defeatSceneId: 'hub_fight_club_loss',
    });
    const debuffedCombat = startCombatEncounter(state, {
      enemyId: 'pit_champion',
      victorySceneId: 'hub_fight_club_win',
      defeatSceneId: 'hub_fight_club_loss',
    });
    expect(debuffedCombat.enemyMaxHp).toBeLessThan(baseCombat.enemyMaxHp);
    expect(debuffedCombat.enemyAgility).toBeLessThan(baseCombat.enemyAgility);
    expect(debuffedCombat.enemyPsyche).toBeLessThan(baseCombat.enemyPsyche);
    expect(debuffedCombat.combatLog.some((l) => l.includes('Nightmare'))).toBe(true);
  });

  it('supports multi-round Casino with Telekinesis cheating -> permanent CCTV ban, plus Beltrand Gym & Self-Study INT milestone', async () => {
    const registry = await loadAllScenes();
    let state = createInitialGameState();
    state.chapterNumber = 1;
    state.hubCycle = 2;
    state.hubSlotsRemaining = 3;
    state.hubTimeOfDay = 'night';
    state.money = 1000;
    state.powers.hasTelekinesis = true;

    // Enter casino floor (consumes 1 night slot)
    const enter = registry.hub_casino.choices!.find((c) => c.id === 'casino_enter_floor')!;
    state = await executeChoiceAsync(state, enter, false);
    expect(state.currentSceneId).toBe('hub_casino_table');

    // Cheat 3 times -> suspicion crosses 100 -> permanent CCTV ban & routed cleanly back to hub_main!
    const cheatBet = registry.hub_casino_table.choices!.find(
      (c) => c.id === 'casino_cheat_roulette_200',
    )!;
    state = await executeChoiceAsync(state, cheatBet, false);
    expect(state.currentSceneId).toBe('hub_casino_table');
    expect(state.casino?.cheatSuspicion).toBe(35);

    state = await executeChoiceAsync(state, cheatBet, false);
    expect(state.casino?.cheatSuspicion).toBe(70);

    state = await executeChoiceAsync(state, cheatBet, false);
    expect(state.casino?.banned).toBe(true);
    expect(state.currentSceneId).toBe('hub_main');

    // Beltrand Gym Private Session & Self-Study 2-session cumulative +4 INT milestone
    state.hubSlotsRemaining = 3;
    const studyLaw = registry.hub_self_study.choices!.find((c) => c.id === 'study_skill_law')!;
    const intBefore = state.attributes.intelligence;
    state = await executeChoiceAsync(state, studyLaw, false);
    expect(state.studySessionsCount).toBe(1);
    expect(state.attributes.intelligence).toBe(intBefore);

    state = await executeChoiceAsync(state, studyLaw, false);
    expect(state.studySessionsCount).toBe(2);
    expect(state.attributes.intelligence).toBe(intBefore + 4);
    expect(ACHIEVEMENTS.find((a) => a.id === 'iron_scholar')!.check(state)).toBe(true);
  });
});
