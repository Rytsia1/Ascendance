import type { SceneNode } from '../../types/scene';

export type SceneChunkId = 'setup' | 'prologue' | 'chapter1' | 'hub' | 'chapter2' | 'chapter3';

export interface SceneChunkManifestEntry {
  id: SceneChunkId;
  sceneIds: readonly string[];
  prefetchNext: readonly SceneChunkId[];
  load: () => Promise<Record<string, SceneNode>>;
}

export const CHAPTER_CHUNKS: Record<SceneChunkId, SceneChunkManifestEntry> = {
  setup: {
    id: 'setup',
    sceneIds: [
      'title_screen',
      'story_disclaimer',
      'difficulty_menu',
      'cheat_console',
      'identity_name',
      'identity_surname',
      'identity_gender',
      'identity_gender_custom',
      'identity_pronouns',
      'identity_ethnicity',
    ],
    prefetchNext: ['prologue'],
    load: () => import('./setup').then((m) => m.SETUP_SCENES),
  },
  prologue: {
    id: 'prologue',
    sceneIds: [
      'prologue_childhood_sky',
      'prologue_childhood_strength',
      'prologue_childhood_secondary',
      'prologue_childhood_weakness',
      'prologue_family_joshua',
      'prologue_family_joshua_cause',
      'prologue_family_amanda',
      'prologue_family_amanda_cause',
      'prologue_family_brian',
      'prologue_family_brian_cause',
      'prologue_family_rosemary',
      'prologue_family_rosemary_cause',
      'prologue_living_arrangement',
      'prologue_hs_crush',
      'prologue_hs_achievement',
      'prologue_post_hs',
      'prologue_morning',
      'prologue_appearance',
      'prologue_occupation',
      'prologue_need',
      'prologue_commute',
      'prologue_commute_text',
      'prologue_shift',
      'prologue_stone_find',
      'prologue_stone_instinct',
      'prologue_magliblirium',
      'prologue_power_forge',
      'prologue_starting_melee',
      'prologue_starting_ranged',
      'prologue_first_night',
      'prologue_fire_escape',
      'prologue_timeskip',
      'prologue_night_test',
      'prologue_night_test_combat',
      'prologue_night_test_win',
      'prologue_night_test_loss',
      'prologue_home',
      'prologue_keepsake',
      'prologue_alias',
      'prologue_costume',
      'prologue_costume_custom',
      'prologue_coda',
    ],
    prefetchNext: ['chapter1'],
    load: () => import('./act1/prologue').then((m) => m.PROLOGUE_SCENES),
  },
  chapter1: {
    id: 'chapter1',
    sceneIds: [
      'ch1_start',
      'ch1_patrol_start',
      'ch1_bodega_dilemma',
      'ch1_sledge_standoff',
      'ch1_sledge_combat',
      'ch1_sledge_victory',
      'ch1_sledge_parley',
      'ch1_sledge_defeat',
      'ch1_gray_aftermath',
      'ch1_morning_after',
      'ch1_ldi_lobby',
      'ch1_ldi_floor14',
      'ch1_checkpoint',
      'ch1_end_summary',
    ],
    prefetchNext: ['hub', 'chapter2'],
    load: () => import('./act1/chapter1').then((m) => m.CHAPTER1_SCENES),
  },
  hub: {
    id: 'hub',
    sceneIds: [
      'hub_main',
      'hub_patrol',
      'hub_patrol_combat',
      'hub_patrol_win',
      'hub_patrol_loss',
      'hub_heist',
      'hub_operations',
      'hub_day_job',
      'hub_train',
      'hub_clinic',
      'hub_armory',
      'hub_workshop',
      'hub_workshop_beggar',
      'hub_workshop_heist',
      'hub_workshop_heist_combat',
      'hub_workshop_heist_win',
      'hub_workshop_heist_loss',
      'hub_workshop_rd',
      'hub_family',
      'hub_social',
      'hub_social_halloway',
      'hub_social_sal',
      'hub_social_uha',
      'hub_investigate',
      'hub_dream_walk',
      'hub_hangout',
      'hub_manage_ops',
      'hub_fight_club',
      'hub_fight_club_combat',
      'hub_fight_club_win',
      'hub_fight_club_loss',
      'hub_dates_menu',
      'hub_date_venue',
      'hub_date_dinner',
      'hub_date_afterparty',
      'hub_deep_chat',
      'hub_daytime_off',
      'hub_gym_beltrand',
      'hub_darts_bar',
      'hub_self_study',
      'hub_dream_world',
      'hub_dream_action',
      'hub_casino',
      'hub_casino_table',
    ],
    prefetchNext: ['chapter1', 'chapter2', 'chapter3'],
    load: () => import('./hub').then((m) => m.HUB_SCENES),
  },
  chapter2: {
    id: 'chapter2',
    sceneIds: [
      'ch2_start',
      'ch2_ldi_briefing',
      'ch2_station',
      'ch2_groan',
      'ch2_first_failure',
      'ch2_mattias_stair',
      'ch2_r1_decide',
      'ch2_r1_result',
      'ch2_c_vow',
      'ch2_r2_escalation',
      'ch2_r2_decide',
      'ch2_r2_result',
      'ch2_metanite',
      'ch2_r3_decide',
      'ch2_r3_carry',
      'ch2_r3_result',
      'ch2_cordon_fd',
      'ch2_cordon_metanite',
      'ch2_cordon_press',
      'ch2_cordon_mattias',
      'ch2_cordon_uha',
      'ch2_cordon_halloway',
      'ch2_cordon_ldi',
      'ch2_hollis_tag',
      'ch2_hollis_choice',
      'ch2_hollis_night',
      'ch2_hollis_eli',
      'ch2_hollis_home',
      'ch2_ldi_hr_summons',
      'ch2_ldi_leave',
      'ch2_checkpoint',
      'ch2_end_summary',
    ],
    prefetchNext: ['chapter3', 'hub'],
    load: () => import('./act1/chapter2').then((m) => m.CHAPTER2_SCENES),
  },
  chapter3: {
    id: 'chapter3',
    sceneIds: [
      'ch3_start',
      'ch3_ldi_desk',
      'ch3_mattias_lift',
      'ch3_need_pressure',
      'ch3_family_ask',
      'ch3_okafor_night',
      'ch3_friday_morning',
      'ch3_third_street',
      'ch3_lobby',
      'ch3_masks_on',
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
      'ch3_statement',
      'ch3_after_street',
      'ch3_halloway_street',
      'ch3_money_evening',
      'ch3_sal_pay',
      'ch3_news_night',
      'ch3_saturday_hollis',
      'ch3_rent_morning',
      'ch3_gray_suit',
      'ch3_sweeper_ambush',
      'ch3_sweeper_combat',
      'ch3_sweeper_win',
      'ch3_sweeper_parley',
      'ch3_sweeper_defeat',
      'ch3_checkpoint',
      'ch3_end_summary',
    ],
    prefetchNext: ['hub'],
    load: () => import('./act1/chapter3').then((m) => m.CHAPTER3_SCENES),
  },
};

const SCENE_TO_CHUNK = new Map<string, SceneChunkId>();
for (const entry of Object.values(CHAPTER_CHUNKS)) {
  for (const sceneId of entry.sceneIds) {
    SCENE_TO_CHUNK.set(sceneId, entry.id);
  }
}

/**
 * Lightweight static set of all known scene IDs across every chapter.
 * Lets save validation and routing verify scene IDs without eagerly importing chapter prose.
 */
export const KNOWN_SCENE_IDS: ReadonlySet<string> = new Set(SCENE_TO_CHUNK.keys());

const loadedChunks = new Set<SceneChunkId>();
const inFlightChunks = new Map<SceneChunkId, Promise<void>>();
const sceneCache: Record<string, SceneNode> = {};

export function resolveChunkForScene(sceneId: string): SceneChunkId | null {
  return SCENE_TO_CHUNK.get(sceneId) ?? null;
}

export function getLoadedScene(sceneId: string): SceneNode | undefined {
  return sceneCache[sceneId];
}

export function getLoadedChunkIds(): SceneChunkId[] {
  return Array.from(loadedChunks);
}

export async function loadSceneChunk(chunkId: SceneChunkId): Promise<void> {
  if (loadedChunks.has(chunkId)) return;

  const existing = inFlightChunks.get(chunkId);
  if (existing) {
    await existing;
    return;
  }

  const entry = CHAPTER_CHUNKS[chunkId];
  const promise = entry
    .load()
    .then((scenes) => {
      Object.assign(sceneCache, scenes);
      loadedChunks.add(chunkId);
    })
    .finally(() => {
      inFlightChunks.delete(chunkId);
    });

  inFlightChunks.set(chunkId, promise);
  await promise;
}

export function prefetchChunk(chunkId: SceneChunkId): void {
  if (loadedChunks.has(chunkId) || inFlightChunks.has(chunkId)) return;
  void loadSceneChunk(chunkId).catch(() => {
    // Silent background prefetch failure is safe; foreground navigation retries cleanly.
  });
}

export async function ensureSceneLoaded(
  sceneId: string,
  options: { prefetchAdjacent?: boolean } = {},
): Promise<SceneNode> {
  const { prefetchAdjacent = true } = options;

  const cached = sceneCache[sceneId];
  if (cached) {
    if (prefetchAdjacent) {
      const chunkId = resolveChunkForScene(sceneId);
      if (chunkId) {
        for (const nextChunk of CHAPTER_CHUNKS[chunkId].prefetchNext) {
          prefetchChunk(nextChunk);
        }
      }
    }
    return cached;
  }

  const chunkId = resolveChunkForScene(sceneId);
  if (chunkId) {
    await loadSceneChunk(chunkId);
    const loaded = sceneCache[sceneId];
    if (loaded) {
      if (prefetchAdjacent) {
        for (const nextChunk of CHAPTER_CHUNKS[chunkId].prefetchNext) {
          prefetchChunk(nextChunk);
        }
      }
      return loaded;
    }
  }

  // Fallback for unregistered dynamic scenes: load any remaining chunks before throwing
  const allChunkIds = Object.keys(CHAPTER_CHUNKS) as SceneChunkId[];
  await Promise.all(allChunkIds.map((id) => loadSceneChunk(id)));
  const fallback = sceneCache[sceneId];
  if (!fallback) {
    throw new Error(`Missing scene node: "${sceneId}"`);
  }
  return fallback;
}

export async function loadAllScenes(): Promise<Record<string, SceneNode>> {
  const allChunkIds = Object.keys(CHAPTER_CHUNKS) as SceneChunkId[];
  await Promise.all(allChunkIds.map((id) => loadSceneChunk(id)));
  return { ...sceneCache };
}

/** Test utility to reset the in-memory dynamic chunk cache between test cases. */
export function resetSceneLoaderCache(): void {
  loadedChunks.clear();
  inFlightChunks.clear();
  for (const key of Object.keys(sceneCache)) {
    delete sceneCache[key];
  }
}
