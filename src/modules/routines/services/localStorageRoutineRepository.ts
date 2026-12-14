import { localStorageClient } from '../../../services/storage/localStorageClient';
import { STORAGE_KEYS } from '../../../services/storage/storageKeys';
import { createId } from '../../../utils/id';
import type { Exercise, Routine } from '../types/routine.types';
import type { RoutineRepository } from './routineRepository';
import type { InitialRoutine } from '../data/initialRoutines';
import { migrateRoutine } from './routineMigrations';
import { syncIntervalWithExercise } from './intervalSync';

/**
 * Versión del formato guardado.
 * v1: rutinas y ejercicios. v2: + `interval` (parámetros del temporizador).
 */
const STORAGE_VERSION = 2;

interface RoutinesStorageSchema {
  version: number;
  routines: Routine[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isExercise(value: unknown): value is Exercise {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.sets === 'number' &&
    typeof value.reps === 'number'
  );
}

function isRoutine(value: unknown): value is Routine {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    Array.isArray(value.exercises) &&
    value.exercises.every(isExercise)
  );
}

interface InitialData {
  routines: InitialRoutine[];
  version: number;
  /** Clave donde se registra qué versión de los datos iniciales ya se cargó. */
  versionKey: string;
}

interface RepositoryOptions {
  initialData?: InitialData;
  /** Dónde guardar una copia de los datos antes de migrarlos. */
  backupKey?: string;
}

export function createLocalStorageRoutineRepository(
  storageKey: string = STORAGE_KEYS.routines,
  { initialData, backupKey }: RepositoryOptions = {},
): RoutineRepository {
  const readStored = (): Routine[] => {
    const data = localStorageClient.read<unknown>(storageKey);
    if (!isRecord(data) || !Array.isArray(data.routines)) return [];
    // Ignora registros dañados en lugar de romper la aplicación.
    const routines = data.routines.filter(isRoutine);
    const migrated = routines.map((routine) => syncIntervalWithExercise(migrateRoutine(routine)));

    if (migrated.some((routine, index) => routine !== routines[index])) {
      // Copia de seguridad única del formato anterior antes de sobrescribirlo.
      if (backupKey && localStorageClient.read(backupKey) === null) {
        localStorageClient.write(backupKey, data);
      }
      persist(migrated);
    }
    return migrated;
  };

  const persist = (routines: Routine[]) => {
    localStorageClient.write<RoutinesStorageSchema>(storageKey, {
      version: STORAGE_VERSION,
      routines,
    });
  };

  /**
   * Agrega una sola vez las rutinas iniciales, después de las existentes.
   * Si el usuario elimina una, no vuelve a aparecer al recargar.
   */
  const seedIfNeeded = () => {
    if (!initialData) return;
    if (localStorageClient.read<number>(initialData.versionKey) === initialData.version) return;

    const current = readStored();
    const existingIds = new Set(current.map((routine) => routine.id));
    const now = new Date().toISOString();
    const missing = initialData.routines
      .filter((routine) => !existingIds.has(routine.id))
      .map((routine): Routine => ({ ...routine, createdAt: now, updatedAt: now }));

    persist([...current, ...missing]);
    localStorageClient.write(initialData.versionKey, initialData.version);
  };

  const load = (): Routine[] => {
    seedIfNeeded();
    return readStored();
  };

  return {
    async getAll() {
      return load();
    },

    async create(input) {
      const now = new Date().toISOString();
      const routine: Routine = { ...input, id: createId(), createdAt: now, updatedAt: now };
      persist([...load(), routine]);
      return routine;
    },

    async update(id, input) {
      const routines = load();
      const existing = routines.find((routine) => routine.id === id);
      if (!existing) throw new Error('La rutina no existe.');

      const updated = syncIntervalWithExercise({ ...existing, ...input, updatedAt: new Date().toISOString() });
      persist(routines.map((routine) => (routine.id === id ? updated : routine)));
      return updated;
    },

    async remove(id) {
      persist(load().filter((routine) => routine.id !== id));
    },
  };
}
