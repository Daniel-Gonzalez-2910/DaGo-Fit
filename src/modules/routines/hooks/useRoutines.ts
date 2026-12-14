import { useCallback, useEffect, useState } from 'react';
import { routineRepository as defaultRepository, type RoutineRepository } from '../services';
import type { Routine, RoutineInput } from '../types/routine.types';

/** Estado y operaciones CRUD de las rutinas. */
export function useRoutines(repository: RoutineRepository = defaultRepository) {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;
    repository
      .getAll()
      .then((data) => {
        if (isActive) setRoutines(data);
      })
      .catch(() => {
        if (isActive) setLoadError('No se pudieron cargar tus rutinas.');
      })
      .finally(() => {
        if (isActive) setIsLoading(false);
      });
    return () => {
      isActive = false;
    };
  }, [repository]);

  const createRoutine = useCallback(
    async (input: RoutineInput) => {
      const created = await repository.create(input);
      setRoutines((current) => [...current, created]);
      return created;
    },
    [repository],
  );

  const updateRoutine = useCallback(
    async (id: string, input: RoutineInput) => {
      const updated = await repository.update(id, input);
      setRoutines((current) => current.map((routine) => (routine.id === id ? updated : routine)));
      return updated;
    },
    [repository],
  );

  const deleteRoutine = useCallback(
    async (id: string) => {
      await repository.remove(id);
      setRoutines((current) => current.filter((routine) => routine.id !== id));
    },
    [repository],
  );

  return { routines, isLoading, loadError, createRoutine, updateRoutine, deleteRoutine };
}
