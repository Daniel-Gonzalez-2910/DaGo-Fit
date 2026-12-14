import { STORAGE_KEYS } from '../../../services/storage/storageKeys';
import { INITIAL_ROUTINES, INITIAL_ROUTINES_VERSION } from '../data/initialRoutines';
import { createLocalStorageRoutineRepository } from './localStorageRoutineRepository';
import type { RoutineRepository } from './routineRepository';

export type { RoutineRepository } from './routineRepository';
export { createLocalStorageRoutineRepository } from './localStorageRoutineRepository';

/**
 * Implementación activa del repositorio de rutinas.
 * Para migrar a un backend basta con cambiar esta línea.
 */
export const routineRepository: RoutineRepository = createLocalStorageRoutineRepository(
  STORAGE_KEYS.routines,
  {
    initialData: {
      routines: INITIAL_ROUTINES,
      version: INITIAL_ROUTINES_VERSION,
      versionKey: STORAGE_KEYS.routinesSeedVersion,
    },
    backupKey: STORAGE_KEYS.routinesBackupV1,
  },
);
