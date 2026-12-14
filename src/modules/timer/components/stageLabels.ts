import type { StageType } from '../core';

export const STAGE_LABELS: Record<StageType, string> = {
  preparation: 'Preparación',
  work: 'Entrenamiento',
  rest: 'Descanso',
  cycleRest: 'Descanso entre ciclos',
};
