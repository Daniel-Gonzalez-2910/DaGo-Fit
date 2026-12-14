import { beforeEach, describe, expect, it } from 'vitest';
import { INITIAL_ROUTINES } from '../data/initialRoutines';
import type { Routine } from '../types/routine.types';
import { syncIntervalWithExercise } from './intervalSync';
import { createLocalStorageRoutineRepository } from './localStorageRoutineRepository';

const biceps = (): Routine => ({
  ...structuredClone(INITIAL_ROUTINES.find((routine) => routine.name === 'Bíceps')!),
  createdAt: '',
  updatedAt: '',
});

const withExercise = (routine: Routine, changes: Partial<Routine['exercises'][number]>): Routine => ({
  ...routine,
  exercises: [{ ...routine.exercises[0], ...changes }],
});

describe('syncIntervalWithExercise', () => {
  it('Series → Ciclos y Repeticiones → Rondas, actualizando las observaciones', () => {
    const synced = syncIntervalWithExercise(withExercise(biceps(), { sets: 3, reps: 5 }));
    expect(synced.interval).toMatchObject({ cycles: 3, rounds: 5, work: 30, restBetweenCycles: 35 });
    expect(synced.exercises[0].notes).toBe(
      'Preparación: 8 s · Entrenamiento: 30 s · Descanso: 0 s · Rondas: 5 · Ciclos: 3 · Descanso entre ciclos: 35 s',
    );
  });

  it('los tiempos editados en las observaciones llegan al temporizador', () => {
    const routine = biceps();
    const notes = routine.exercises[0].notes!.replace('Entrenamiento: 30 s', 'Entrenamiento: 45 s');
    expect(syncIntervalWithExercise(withExercise(routine, { notes })).interval?.work).toBe(45);
  });

  it('si se borran las observaciones, conserva los tiempos y usa series/repeticiones', () => {
    const synced = syncIntervalWithExercise(withExercise(biceps(), { notes: undefined, sets: 2 }));
    expect(synced.interval).toEqual({ preparation: 8, work: 30, rest: 0, rounds: 2, cycles: 2, restBetweenCycles: 35 });
  });

  it('no cambia nada si ya están sincronizados ni toca rutinas sin intervalos', () => {
    const routine = biceps();
    expect(syncIntervalWithExercise(routine)).toBe(routine);
    const plain: Routine = { id: 'p', name: 'P', exercises: [{ id: 'e', name: 'Remo', sets: 3, reps: 10 }], createdAt: '', updatedAt: '' };
    expect(syncIntervalWithExercise(plain)).toBe(plain);
  });
});

describe('editar una rutina por intervalos', () => {
  const KEY = 'dagofit.routines.sync-test';
  beforeEach(() => localStorage.clear());

  it('al guardar 3 series en Bíceps, el temporizador usa 3 ciclos', async () => {
    const repository = createLocalStorageRoutineRepository(KEY);
    const created = await repository.create(biceps());
    const updated = await repository.update(created.id, withExercise(created, { sets: 3 }));
    expect(updated.interval?.cycles).toBe(3);
    expect((await repository.getAll())[0].interval?.cycles).toBe(3);
  });

  it('corrige al cargar datos guardados antes de este cambio (series 3, ciclos 4)', async () => {
    const stale = withExercise(biceps(), { sets: 3 }); // interval.cycles sigue en 4
    localStorage.setItem(KEY, JSON.stringify({ version: 2, routines: [stale] }));
    const [loaded] = await createLocalStorageRoutineRepository(KEY).getAll();
    expect(loaded.interval?.cycles).toBe(3);
    expect(loaded.exercises[0].notes).toContain('Ciclos: 3');
  });
});
