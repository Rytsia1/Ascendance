import { useCallback, useEffect, useState } from 'react';
import type { SceneNode } from '../types/scene';
import { ensureSceneLoaded, getLoadedScene } from '../data/scenes';

export interface ActiveSceneState {
  scene: SceneNode | null;
  isLoading: boolean;
  error: string | null;
  retry: () => void;
}

export function useActiveScene(sceneId: string): ActiveSceneState {
  const [loadedScene, setLoadedScene] = useState<SceneNode | null>(
    () => getLoadedScene(sceneId) ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const retry = useCallback(() => {
    setError(null);
    setAttempt((n) => n + 1);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const cached = getLoadedScene(sceneId);
    if (cached) {
      setLoadedScene(cached);
      setError(null);
      // Trigger non-blocking adjacent prefetch even on cache hits
      void ensureSceneLoaded(sceneId).catch(() => {});
      return;
    }

    setError(null);
    ensureSceneLoaded(sceneId)
      .then((node) => {
        if (!cancelled) {
          setLoadedScene(node);
          setError(null);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const message = err instanceof Error ? err.message : 'Failed to load chapter scene.';
          setError(message);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [sceneId, attempt]);

  const activeScene = loadedScene?.id === sceneId ? loadedScene : getLoadedScene(sceneId) ?? null;

  return {
    scene: activeScene,
    isLoading: !activeScene && !error,
    error,
    retry,
  };
}
