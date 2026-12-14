export interface CombatActionOption {
  id: string;
  label: string;
  hint?: string;
  disabled?: boolean;
  disabledReason?: string;
}

export interface CombatTurnOutcome {
  status: 'ongoing' | 'victory' | 'defeat' | 'parley';
  nextSceneId?: string;
}

export type HitQuality = 'full' | 'partial' | 'miss';

export interface PlayerActionResult {
  skipEnemyAttackForInvis: boolean;
  playerBrokeInvis: boolean;
  parleySceneId?: string;
}
