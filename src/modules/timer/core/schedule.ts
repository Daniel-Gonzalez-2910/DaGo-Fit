import type { CompletedCounts, IntervalConfig, TimerStage } from './types';

const CONFIG_KEYS: Array<keyof IntervalConfig> = [
  'preparation',
  'work',
  'rest',
  'rounds',
  'cycles',
  'restBetweenCycles',
];

const isNonNegativeInteger = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

/** Una configuración es válida si todo es entero ≥ 0 y hay al menos 1 ronda, 1 ciclo y 1 s de trabajo. */
export function isValidIntervalConfig(value: unknown): value is IntervalConfig {
  if (typeof value !== 'object' || value === null) return false;
  const config = value as Record<string, unknown>;
  return (
    CONFIG_KEYS.every((key) => isNonNegativeInteger(config[key])) &&
    (config.work as number) >= 1 &&
    (config.rounds as number) >= 1 &&
    (config.cycles as number) >= 1
  );
}

/**
 * Construye la secuencia de etapas:
 * preparación → [trabajo → descanso]×rondas → descanso entre ciclos → … → fin.
 * No hay descanso tras la última ronda de un ciclo ni tras el último ciclo,
 * y las etapas de 0 segundos se omiten.
 */
export function buildSchedule(config: IntervalConfig): TimerStage[] {
  const stages: TimerStage[] = [];
  let cursorMs = 0;

  const addStage = (type: TimerStage['type'], seconds: number, round: number, cycle: number) => {
    if (seconds <= 0) return;
    const durationMs = seconds * 1000;
    stages.push({ type, startMs: cursorMs, durationMs, endMs: cursorMs + durationMs, round, cycle });
    cursorMs += durationMs;
  };

  addStage('preparation', config.preparation, 1, 1);
  for (let cycle = 1; cycle <= config.cycles; cycle++) {
    for (let round = 1; round <= config.rounds; round++) {
      addStage('work', config.work, round, cycle);
      if (round < config.rounds) addStage('rest', config.rest, round, cycle);
    }
    if (cycle < config.cycles) addStage('cycleRest', config.restBetweenCycles, config.rounds, cycle);
  }

  return stages;
}

export function getTotalDurationMs(schedule: readonly TimerStage[]): number {
  return schedule.length > 0 ? schedule[schedule.length - 1].endMs : 0;
}

/** Duración total estimada antes de iniciar. */
export function getEstimatedDurationMs(config: IntervalConfig): number {
  return getTotalDurationMs(buildSchedule(config));
}

/** Índice de la etapa en la posición dada (la última si ya terminó; -1 si no hay etapas). */
export function findStageIndex(schedule: readonly TimerStage[], positionMs: number): number {
  if (schedule.length === 0) return -1;
  const index = schedule.findIndex((stage) => positionMs < stage.endMs);
  return index === -1 ? schedule.length - 1 : index;
}

/** Rondas y ciclos cuyo trabajo terminó antes de la posición dada. */
export function getCompletedCounts(schedule: readonly TimerStage[], positionMs: number): CompletedCounts {
  const workStages = schedule.filter((stage) => stage.type === 'work');
  const lastWorkOfCycle = new Map<number, TimerStage>();
  for (const stage of workStages) lastWorkOfCycle.set(stage.cycle, stage);

  return {
    rounds: workStages.filter((stage) => stage.endMs <= positionMs).length,
    cycles: [...lastWorkOfCycle.values()].filter((stage) => stage.endMs <= positionMs).length,
  };
}
