import { beforeEach, describe, expect, it } from 'vitest';
import { formatDuration, getEstimatedDurationMs } from '../../timer/core';
import { INITIAL_ROUTINES } from '../data/initialRoutines';
import type { Routine } from '../types/routine.types';
import { createLocalStorageRoutineRepository } from './localStorageRoutineRepository';
import { migrateRoutine, parseIntervalNotes } from './routineMigrations';

const KEY = 'dagofit.routines.migration-test';
const BACKUP_KEY = 'dagofit.routines.migration-test.backup';

/** Las 8 rutinas tal como quedaron guardadas en v1: sin `interval`, con los datos en observaciones. */
const v1Routines = (): Routine[] =>
  INITIAL_ROUTINES.map(({ interval: _interval, ...routine }) => ({
    ...routine,
    createdAt: '2026-12-01T00:00:00.000Z',
    updatedAt: '2026-12-01T00:00:00.000Z',
  }));

describe('parseIntervalNotes', () => {
  it('lee los seis parámetros sin confundir «Descanso» con «Descanso entre ciclos»', () => {
    expect(
      parseIntervalNotes(
        'Preparación: 8 s · Entrenamiento: 15 s · Descanso: 0 s · Rondas: 4 · Ciclos: 14 · Descanso entre ciclos: 30 s',
      ),
    ).toEqual({ preparation: 8, work: 15, rest: 0, rounds: 4, cycles: 14, restBetweenCycles: 30 });
  });

  it('devuelve null si el texto no tiene el formato', () => {
    expect(parseIntervalNotes('Agarre prono')).toBeNull();
    expect(parseIntervalNotes('Preparación: 8 s · Entrenamiento: 15 s')).toBeNull();
  });
});

describe('migración de las 8 rutinas iniciales', () => {
  beforeEach(() => localStorage.clear());

  it('convierte las observaciones en parámetros idénticos a los originales', () => {
    v1Routines().forEach((routine, index) => {
      expect(migrateRoutine(routine).interval).toEqual(INITIAL_ROUTINES[index].interval);
    });
  });

  it('es idempotente y no toca rutinas sin intervalos', () => {
    const [first] = v1Routines();
    const migrated = migrateRoutine(first);
    expect(migrateRoutine(migrated)).toBe(migrated);

    const plain: Routine = { ...first, exercises: [{ id: 'x', name: 'Remo', sets: 3, reps: 10 }] };
    expect(migrateRoutine(plain)).toBe(plain);
  });

  it('migra los datos guardados sin perder información y guarda una copia de seguridad', async () => {
    const original = { version: 1, routines: v1Routines() };
    localStorage.setItem(KEY, JSON.stringify(original));

    const routines = await createLocalStorageRoutineRepository(KEY, { backupKey: BACKUP_KEY }).getAll();

    expect(routines).toHaveLength(8);
    routines.forEach((routine, index) => {
      // Todo lo anterior se conserva (incluidas las observaciones) y se agrega `interval`.
      expect(routine).toEqual({ ...original.routines[index], interval: INITIAL_ROUTINES[index].interval });
    });
    expect(JSON.parse(localStorage.getItem(KEY)!).version).toBe(2);
    expect(JSON.parse(localStorage.getItem(BACKUP_KEY)!)).toEqual(original);
  });

  it('calcula la duración estimada de cada rutina', () => {
    const durations = Object.fromEntries(
      INITIAL_ROUTINES.map((routine) => [routine.name, formatDuration(getEstimatedDurationMs(routine.interval!))]),
    );
    expect(durations).toEqual({
      'Plancha y sentadilla isométrica': '4:08',
      'Fisio espalda 2': '3:25',
      'Fisio espalda 1': '2:05',
      Flexiones: '10:28',
      Cardio: '20:38',
      Abdominales: '10:38',
      Bíceps: '5:53',
      'Pierna y glúteo': '10:00',
    });
  });
});
