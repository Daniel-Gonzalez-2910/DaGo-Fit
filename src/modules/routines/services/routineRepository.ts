import type { Routine, RoutineInput } from '../types/routine.types';

/**
 * Contrato de acceso a datos de rutinas.
 * Es asíncrono a propósito: hoy se implementa con LocalStorage, pero
 * mañana puede implementarse con una API o base de datos sin cambiar
 * los hooks ni los componentes.
 */
export interface RoutineRepository {
  getAll(): Promise<Routine[]>;
  create(input: RoutineInput): Promise<Routine>;
  update(id: string, input: RoutineInput): Promise<Routine>;
  remove(id: string): Promise<void>;
}
