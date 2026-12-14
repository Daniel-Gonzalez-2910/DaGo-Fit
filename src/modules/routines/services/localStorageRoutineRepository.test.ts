import { beforeEach, describe, expect, it } from 'vitest';
import { createLocalStorageRoutineRepository } from './localStorageRoutineRepository';
import type { RoutineInput } from '../types/routine.types';
import { INITIAL_ROUTINES, INITIAL_ROUTINES_VERSION } from '../data/initialRoutines';
import { hasErrors, routineToDraft, validateRoutineDraft } from '../utils/routineForm';

const KEY = 'dagofit.routines.test';

const input: RoutineInput = {
  name: 'Torso',
  description: 'Lunes',
  exercises: [
    { id: 'e1', name: 'Press banca', sets: 4, reps: 8 },
    { id: 'e2', name: 'Remo', sets: 3, reps: 12, notes: 'Agarre prono' },
  ],
};

describe('localStorageRoutineRepository', () => {
  beforeEach(() => localStorage.clear());

  it('devuelve una lista vacía si no hay datos', async () => {
    expect(await createLocalStorageRoutineRepository(KEY).getAll()).toEqual([]);
  });

  it('crea rutinas y las conserva en LocalStorage entre instancias', async () => {
    const created = await createLocalStorageRoutineRepository(KEY).create(input);
    expect(created.id).toBeTruthy();
    expect(created.createdAt).toBeTruthy();

    // Una instancia nueva simula recargar la página.
    const reloaded = await createLocalStorageRoutineRepository(KEY).getAll();
    expect(reloaded).toEqual([created]);
    expect(JSON.parse(localStorage.getItem(KEY)!).version).toBe(2);
  });

  it('actualiza una rutina conservando su id y fecha de creación', async () => {
    const repository = createLocalStorageRoutineRepository(KEY);
    const created = await repository.create(input);
    const updated = await repository.update(created.id, {
      ...input,
      name: 'Torso A',
      exercises: [...input.exercises].reverse(),
    });

    expect(updated.id).toBe(created.id);
    expect(updated.createdAt).toBe(created.createdAt);
    const [stored] = await repository.getAll();
    expect(stored.name).toBe('Torso A');
    expect(stored.exercises.map((exercise) => exercise.id)).toEqual(['e2', 'e1']);
  });

  it('falla al actualizar una rutina inexistente', async () => {
    await expect(createLocalStorageRoutineRepository(KEY).update('nope', input)).rejects.toThrow();
  });

  it('elimina una rutina', async () => {
    const repository = createLocalStorageRoutineRepository(KEY);
    const first = await repository.create(input);
    const second = await repository.create({ ...input, name: 'Pierna' });
    await repository.remove(first.id);
    expect((await repository.getAll()).map((routine) => routine.id)).toEqual([second.id]);
  });

  describe('rutinas iniciales', () => {
    const seedOptions = {
      routines: INITIAL_ROUTINES,
      version: INITIAL_ROUTINES_VERSION,
      versionKey: 'dagofit.seed.test',
    };
    const seededRepository = () => createLocalStorageRoutineRepository(KEY, { initialData: seedOptions });

    it('se cargan una sola vez, aunque se recargue varias veces', async () => {
      await seededRepository().getAll();
      await seededRepository().getAll();
      const routines = await seededRepository().getAll();
      expect(routines.map((routine) => routine.id)).toEqual(INITIAL_ROUTINES.map((routine) => routine.id));
    });

    it('conservan las rutinas existentes y se agregan después', async () => {
      const existing = await createLocalStorageRoutineRepository(KEY).create(input);
      const routines = await seededRepository().getAll();
      expect(routines).toHaveLength(INITIAL_ROUTINES.length + 1);
      expect(routines[0]).toEqual(existing);
    });

    it('se pueden editar y eliminar sin que reaparezcan', async () => {
      const repository = seededRepository();
      const [first, second] = await repository.getAll();
      await repository.remove(first.id);
      await repository.update(second.id, { ...second, name: 'Fisio espalda B' });

      const reloaded = await seededRepository().getAll();
      expect(reloaded.some((routine) => routine.id === first.id)).toBe(false);
      expect(reloaded.find((routine) => routine.id === second.id)?.name).toBe('Fisio espalda B');
      expect(reloaded).toHaveLength(INITIAL_ROUTINES.length - 1);
    });

    it('cumplen las validaciones del formulario', () => {
      for (const routine of INITIAL_ROUTINES) {
        const draft = routineToDraft({ ...routine, createdAt: '', updatedAt: '' });
        expect(hasErrors(validateRoutineDraft(draft))).toBe(false);
      }
    });
  });

  it('tolera datos corruptos o con formato inválido', async () => {
    const repository = createLocalStorageRoutineRepository(KEY);
    localStorage.setItem(KEY, '{not json');
    expect(await repository.getAll()).toEqual([]);

    localStorage.setItem(KEY, JSON.stringify({ version: 1, routines: [{ id: 1 }, { ...input, id: 'ok' }] }));
    expect((await repository.getAll()).map((routine) => routine.id)).toEqual(['ok']);
  });
});
