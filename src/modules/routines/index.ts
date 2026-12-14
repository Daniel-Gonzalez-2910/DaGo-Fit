// API pública del módulo de rutinas. Otros módulos deben importar desde aquí.
export { RoutinesPage } from './pages/RoutinesPage';
export { useRoutines } from './hooks/useRoutines';
export { routineRepository } from './services';
export type { Exercise, Routine, RoutineInput } from './types/routine.types';
