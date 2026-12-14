/** Parámetros de un entrenamiento por intervalos. Todos los tiempos en segundos. */
export interface IntervalConfig {
  preparation: number;
  work: number;
  rest: number;
  rounds: number;
  cycles: number;
  restBetweenCycles: number;
}

export type StageType = 'preparation' | 'work' | 'rest' | 'cycleRest';

/** Una etapa del plan de entrenamiento, con su posición absoluta en milisegundos. */
export interface TimerStage {
  type: StageType;
  startMs: number;
  durationMs: number;
  endMs: number;
  /** Ronda y ciclo a los que pertenece la etapa (1-indexados). */
  round: number;
  cycle: number;
}

export type TimerStatus = 'idle' | 'running' | 'paused' | 'finished';

/**
 * Estado serializable del temporizador. No guarda un contador que se
 * decrementa: guarda marcas temporales y la posición se calcula con el reloj.
 */
export interface TimerState {
  status: TimerStatus;
  /** Posición en el plan (ms) en el instante `anchorAt`, o posición fija si no corre. */
  positionMs: number;
  /** Marca temporal (ms) desde la que corre el tiempo; null si no está corriendo. */
  anchorAt: number | null;
  /** Tiempo real entrenado (sin pausas) acumulado hasta `anchorAt`. */
  activeMs: number;
  /** true si terminó al completar el plan; false si se finalizó antes. */
  completedAll: boolean;
}

/** Información derivada para mostrar en pantalla en un instante dado. */
export interface TimerView {
  status: TimerStatus;
  stageIndex: number;
  stage: TimerStage | null;
  nextStage: TimerStage | null;
  stageRemainingMs: number;
  /** Fracción transcurrida de la etapa actual (0 a 1). */
  stageProgress: number;
  positionMs: number;
  totalMs: number;
  /** Fracción transcurrida del entrenamiento completo (0 a 1). */
  overallProgress: number;
}

export interface CompletedCounts {
  /** Rondas completadas en total (sumando todos los ciclos). */
  rounds: number;
  cycles: number;
}
