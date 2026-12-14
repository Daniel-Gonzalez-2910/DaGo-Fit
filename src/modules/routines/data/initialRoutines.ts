import type { IntervalConfig } from '../../timer/core';
import type { Routine } from '../types/routine.types';

/** Rutina inicial: id fijo para poder detectar si ya se cargó y no duplicarla. */
export type InitialRoutine = Pick<Routine, 'id' | 'name' | 'exercises' | 'interval'>;

/**
 * Rutina por intervalos: los parámetros estructurados van en `interval` (temporizador)
 * y se reflejan en el ejercicio: Ciclos → Series, Rondas → Repeticiones, tiempos en Observaciones.
 */
function intervalRoutine(id: string, name: string, params: IntervalConfig): InitialRoutine {
  const { preparation, work, rest, rounds, cycles, restBetweenCycles } = params;
  return {
    id,
    name,
    interval: { ...params },
    exercises: [
      {
        id: `${id}-1`,
        name,
        sets: cycles,
        reps: rounds,
        notes:
          `Preparación: ${preparation} s · Entrenamiento: ${work} s · Descanso: ${rest} s · ` +
          `Rondas: ${rounds} · Ciclos: ${cycles} · Descanso entre ciclos: ${restBetweenCycles} s`,
      },
    ],
  };
}

/** Si se modifica esta lista, incrementar INITIAL_ROUTINES_VERSION. */
export const INITIAL_ROUTINES_VERSION = 1;

export const INITIAL_ROUTINES: InitialRoutine[] = [
  intervalRoutine('seed-plancha-sentadilla-isometrica', 'Plancha y sentadilla isométrica', {
    preparation: 8, work: 60, rest: 30, rounds: 3, cycles: 1, restBetweenCycles: 0,
  }),
  intervalRoutine('seed-fisio-espalda-2', 'Fisio espalda 2', {
    preparation: 5, work: 30, rest: 0, rounds: 2, cycles: 3, restBetweenCycles: 10,
  }),
  intervalRoutine('seed-fisio-espalda-1', 'Fisio espalda 1', {
    preparation: 5, work: 30, rest: 0, rounds: 4, cycles: 1, restBetweenCycles: 10,
  }),
  intervalRoutine('seed-flexiones', 'Flexiones', {
    preparation: 8, work: 15, rest: 40, rounds: 3, cycles: 4, restBetweenCycles: 40,
  }),
  intervalRoutine('seed-cardio', 'Cardio', {
    preparation: 8, work: 15, rest: 0, rounds: 4, cycles: 14, restBetweenCycles: 30,
  }),
  intervalRoutine('seed-abdominales', 'Abdominales', {
    preparation: 8, work: 30, rest: 15, rounds: 7, cycles: 2, restBetweenCycles: 30,
  }),
  intervalRoutine('seed-biceps', 'Bíceps', {
    preparation: 8, work: 30, rest: 0, rounds: 2, cycles: 4, restBetweenCycles: 35,
  }),
  intervalRoutine('seed-pierna-gluteo', 'Pierna y glúteo', {
    preparation: 10, work: 30, rest: 30, rounds: 2, cycles: 5, restBetweenCycles: 35,
  }),
];
