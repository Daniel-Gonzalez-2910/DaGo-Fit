import { isValidIntervalConfig, type IntervalConfig } from '../../timer/core';
import type { Routine } from '../types/routine.types';
import { parseIntervalNotes } from './routineMigrations';

/** Captura el prefijo de una etiqueta numérica de las observaciones para reemplazar solo el número. */
const numberInNotes = (label: string) => new RegExp(`((?:^|·)\\s*${label}:\\s*)\\d+`);

const sameConfig = (a: IntervalConfig, b: IntervalConfig) =>
  (Object.keys(a) as Array<keyof IntervalConfig>).every((key) => a[key] === b[key]);

/**
 * En una rutina por intervalos, lo que el usuario edita en el formulario manda:
 *   Series → Ciclos · Repeticiones → Rondas · tiempos → leídos de las Observaciones.
 * Así, cambiar "Bíceps" a 3 series hace que el temporizador use 3 ciclos.
 * Las cifras de Rondas/Ciclos dentro de las observaciones se actualizan para que no se contradigan.
 * Devuelve la misma referencia si no hay cambios.
 */
export function syncIntervalWithExercise(routine: Routine): Routine {
  if (!routine.interval) return routine;

  // Ejercicio vinculado: el que tiene los parámetros en sus observaciones,
  // o el único ejercicio de la rutina si las observaciones se borraron.
  let index = routine.exercises.findIndex((exercise) => exercise.notes && parseIntervalNotes(exercise.notes));
  if (index === -1 && routine.exercises.length === 1) index = 0;
  if (index === -1) return routine;

  const exercise = routine.exercises[index];
  const timesFromNotes = exercise.notes ? parseIntervalNotes(exercise.notes) : null;
  const interval: IntervalConfig = {
    ...(timesFromNotes ?? routine.interval),
    rounds: exercise.reps,
    cycles: exercise.sets,
  };
  if (!isValidIntervalConfig(interval)) return routine;

  const notes = timesFromNotes
    ? exercise
        .notes!.replace(numberInNotes('Rondas'), `$1${exercise.reps}`)
        .replace(numberInNotes('Ciclos'), `$1${exercise.sets}`)
    : exercise.notes;

  if (notes === exercise.notes && sameConfig(interval, routine.interval)) return routine;

  const exercises = [...routine.exercises];
  exercises[index] = { ...exercise, notes };
  return { ...routine, interval, exercises };
}
