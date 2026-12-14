export {
  CHAPTER_CHUNKS,
  KNOWN_SCENE_IDS,
  resolveChunkForScene,
  getLoadedScene,
  getLoadedChunkIds,
  loadSceneChunk,
  prefetchChunk,
  ensureSceneLoaded,
  loadAllScenes,
  resetSceneLoaderCache,
} from './loader';
export type { SceneChunkId, SceneChunkManifestEntry } from './loader';
