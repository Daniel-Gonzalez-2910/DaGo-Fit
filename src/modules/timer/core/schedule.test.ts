import { describe, expect, it } from 'vitest';
import {
  buildSchedule,
  findStageIndex,
  getCompletedCounts,
  getEstimatedDurationMs,
  isValidIntervalConfig,
} from './schedule';
import type { IntervalConfig } from './types';

const config = (overrides: Partial<IntervalConfig> = {}): IntervalConfig => ({
  preparation: 5,
  work: 20,
  rest: 10,
  rounds: 2,
  cycles: 2,
  restBetweenCycles: 30,
  ...overrides,
});

const describeStages = (c: IntervalConfig) =>
  buildSchedule(c).map((stage) => `${stage.type}:${stage.durationMs / 1000}:r${stage.round}c${stage.cycle}`);

describe('buildSchedule', () => {
  it('genera la secuencia completa sin descansos tras la última ronda ni el último ciclo', () => {
    expect(describeStages(config())).toEqual([
      'preparation:5:r1c1',
      'work:20:r1c1',
      'rest:10:r1c1',
      'work:20:r2c1',
      'cycleRest:30:r2c1',
      'work:20:r1c2',
      'rest:10:r1c2',
      'work:20:r2c2',
    ]);
  });

  it('omite las etapas de cero segundos', () => {
    expect(describeStages(config({ preparation: 0, rest: 0, restBetweenCycles: 0 }))).toEqual([
      'work:20:r1c1',
      'work:20:r2c1',
      'work:20:r1c2',
      'work:20:r2c2',
    ]);
  });

  it('con una ronda y un ciclo no hay ningún descanso', () => {
    expect(describeStages(config({ rounds: 1, cycles: 1 }))).toEqual(['preparation:5:r1c1', 'work:20:r1c1']);
  });

  it('las etapas son contiguas', () => {
    const schedule = buildSchedule(config());
    schedule.slice(1).forEach((stage, index) => expect(stage.startMs).toBe(schedule[index].endMs));
  });

  it('calcula la duración total estimada', () => {
    // 5 + 2 × (20+10+20) + 30 = 135 s
    expect(getEstimatedDurationMs(config())).toBe(135_000);
  });
});

describe('isValidIntervalConfig', () => {
  it('acepta configuraciones válidas y rechaza las incompletas o imposibles', () => {
    expect(isValidIntervalConfig(config())).toBe(true);
    expect(isValidIntervalConfig(config({ preparation: 0, rest: 0, restBetweenCycles: 0 }))).toBe(true);
    expect(isValidIntervalConfig(config({ rounds: 0 }))).toBe(false);
    expect(isValidIntervalConfig(config({ work: 0 }))).toBe(false);
    expect(isValidIntervalConfig(config({ rest: -1 }))).toBe(false);
    expect(isValidIntervalConfig(config({ cycles: 1.5 }))).toBe(false);
    expect(isValidIntervalConfig({ work: 10 })).toBe(false);
    expect(isValidIntervalConfig(undefined)).toBe(false);
  });
});

describe('findStageIndex y getCompletedCounts', () => {
  const schedule = buildSchedule(config());

  it('localiza la etapa de una posición', () => {
    expect(findStageIndex(schedule, 0)).toBe(0);
    expect(findStageIndex(schedule, 4_999)).toBe(0);
    expect(findStageIndex(schedule, 5_000)).toBe(1);
    expect(findStageIndex(schedule, 999_999)).toBe(schedule.length - 1);
    expect(findStageIndex([], 0)).toBe(-1);
  });

  it('cuenta rondas y ciclos completados', () => {
    expect(getCompletedCounts(schedule, 0)).toEqual({ rounds: 0, cycles: 0 });
    expect(getCompletedCounts(schedule, 25_000)).toEqual({ rounds: 1, cycles: 0 });
    expect(getCompletedCounts(schedule, 55_000)).toEqual({ rounds: 2, cycles: 1 });
    expect(getCompletedCounts(schedule, 135_000)).toEqual({ rounds: 4, cycles: 2 });
  });
});
