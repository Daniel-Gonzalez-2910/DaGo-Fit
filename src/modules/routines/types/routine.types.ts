import type { IntervalConfig } from '../../timer/core';

export interface Exercise {
  id: string;
  name: string;
  sets: number;
  reps: number;
  notes?: string;
}

export interface Routine {
  id: string;
  name: string;
  description?: string;
  /** El orden del arreglo es el orden de ejecución de los ejercicios. */
  exercises: Exercise[];
  /** Parámetros del temporizador por intervalos; solo en rutinas compatibles. */
  interval?: IntervalConfig;
  createdAt: string;
  updatedAt: string;
}

/** Datos que el usuario puede editar de una rutina. */
export type RoutineInput = Pick<Routine, 'name' | 'description' | 'exercises'>;
