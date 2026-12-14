import { isValidIntervalConfig, type IntervalConfig } from '../../timer/core';
import type { Routine } from '../types/routine.types';

/*
 * Migración v1 → v2 (no destructiva):
 * en v1 los parámetros de intervalos se guardaron como texto en las
 * observaciones del ejercicio. En v2 se copian a `routine.interval` como
 * números. Las observaciones se conservan intactas.
 */

/** Etiqueta precedida por inicio de texto o "·", para no confundir "Descanso:" con "Descanso entre ciclos:". */
const field = (label: string) => new RegExp(`(?:^|·)\\s*${label}:\\s*(\\d+)`);

const NOTE_FIELDS: Record<keyof IntervalConfig, RegExp> = {
  preparation: field('Preparación'),
  work: field('Entrenamiento'),
  rest: field('Descanso'),
  rounds: field('Rondas'),
  cycles: field('Ciclos'),
  restBetweenCycles: field('Descanso entre ciclos'),
};

/** Extrae los parámetros de un texto de observaciones; null si falta alguno o no son válidos. */
export function parseIntervalNotes(notes: string): IntervalConfig | null {
  const values: Partial<Record<keyof IntervalConfig, number>> = {};
  for (const [key, pattern] of Object.entries(NOTE_FIELDS) as Array<[keyof IntervalConfig, RegExp]>) {
    const match = pattern.exec(notes);
    if (!match) return null;
    values[key] = Number(match[1]);
  }
  return isValidIntervalConfig(values) ? values : null;
}

/** Devuelve la misma referencia si no hay cambios (permite detectar si hay que guardar). */
export function migrateRoutine(routine: Routine): Routine {
  if (routine.interval !== undefined && isValidIntervalConfig(routine.interval)) return routine;

  for (const exercise of routine.exercises) {
    const interval = exercise.notes ? parseIntervalNotes(exercise.notes) : null;
    if (interval) return { ...routine, interval };
  }

  if (routine.interval === undefined) return routine;
  // Parámetros dañados: se descartan para no romper el temporizador.
  const withoutInterval = { ...routine };
  delete withoutInterval.interval;
  return withoutInterval;
}

export function canStartIntervalTimer(routine: Routine): boolean {
  return isValidIntervalConfig(routine.interval);
}
