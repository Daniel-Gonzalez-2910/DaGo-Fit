import { createId } from '../../../utils/id';
import type { Routine, RoutineInput } from '../types/routine.types';

export const ROUTINE_LIMITS = {
  nameMaxLength: 60,
  descriptionMaxLength: 300,
  exerciseNameMaxLength: 60,
  notesMaxLength: 200,
  maxSets: 99,
  maxReps: 999,
} as const;

/** Estado editable de un ejercicio: los números se manejan como texto mientras se escriben. */
export interface ExerciseDraft {
  id: string;
  name: string;
  sets: string;
  reps: string;
  notes: string;
}

export interface RoutineDraft {
  name: string;
  description: string;
  exercises: ExerciseDraft[];
}

export interface ExerciseDraftErrors {
  name?: string;
  sets?: string;
  reps?: string;
}

export interface RoutineDraftErrors {
  name?: string;
  exercises?: string;
  /** Errores por id de ejercicio. */
  exerciseErrors: Record<string, ExerciseDraftErrors>;
}

export function createEmptyExerciseDraft(): ExerciseDraft {
  return { id: createId(), name: '', sets: '3', reps: '10', notes: '' };
}

export function createEmptyRoutineDraft(): RoutineDraft {
  return { name: '', description: '', exercises: [createEmptyExerciseDraft()] };
}

export function routineToDraft(routine: Routine): RoutineDraft {
  return {
    name: routine.name,
    description: routine.description ?? '',
    exercises: routine.exercises.map((exercise) => ({
      id: exercise.id,
      name: exercise.name,
      sets: String(exercise.sets),
      reps: String(exercise.reps),
      notes: exercise.notes ?? '',
    })),
  };
}

/** Convierte texto a entero entre 1 y max; devuelve null si no es válido. */
export function parsePositiveInteger(value: string, max: number): number | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return null;
  const parsed = Number(trimmed);
  return parsed >= 1 && parsed <= max ? parsed : null;
}

export function validateRoutineDraft(draft: RoutineDraft): RoutineDraftErrors {
  const errors: RoutineDraftErrors = { exerciseErrors: {} };

  if (!draft.name.trim()) {
    errors.name = 'Escribe un nombre para la rutina.';
  } else if (draft.name.trim().length > ROUTINE_LIMITS.nameMaxLength) {
    errors.name = `Máximo ${ROUTINE_LIMITS.nameMaxLength} caracteres.`;
  }

  if (draft.exercises.length === 0) {
    errors.exercises = 'Agrega al menos un ejercicio.';
  }

  for (const exercise of draft.exercises) {
    const exerciseErrors: ExerciseDraftErrors = {};
    if (!exercise.name.trim()) {
      exerciseErrors.name = 'Escribe el nombre del ejercicio.';
    }
    if (parsePositiveInteger(exercise.sets, ROUTINE_LIMITS.maxSets) === null) {
      exerciseErrors.sets = `Entre 1 y ${ROUTINE_LIMITS.maxSets}.`;
    }
    if (parsePositiveInteger(exercise.reps, ROUTINE_LIMITS.maxReps) === null) {
      exerciseErrors.reps = `Entre 1 y ${ROUTINE_LIMITS.maxReps}.`;
    }
    if (Object.keys(exerciseErrors).length > 0) {
      errors.exerciseErrors[exercise.id] = exerciseErrors;
    }
  }

  return errors;
}

export function hasErrors(errors: RoutineDraftErrors): boolean {
  return Boolean(errors.name || errors.exercises || Object.keys(errors.exerciseErrors).length > 0);
}

/** Convierte un borrador válido en los datos que se guardan. */
export function draftToRoutineInput(draft: RoutineDraft): RoutineInput {
  const description = draft.description.trim();
  return {
    name: draft.name.trim(),
    description: description || undefined,
    exercises: draft.exercises.map((exercise) => {
      const notes = exercise.notes.trim();
      return {
        id: exercise.id,
        name: exercise.name.trim(),
        sets: parsePositiveInteger(exercise.sets, ROUTINE_LIMITS.maxSets) ?? 1,
        reps: parsePositiveInteger(exercise.reps, ROUTINE_LIMITS.maxReps) ?? 1,
        notes: notes || undefined,
      };
    }),
  };
}
