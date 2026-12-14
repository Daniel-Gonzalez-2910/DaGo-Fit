import { describe, expect, it } from 'vitest';
import {
  createEmptyRoutineDraft,
  draftToRoutineInput,
  hasErrors,
  parsePositiveInteger,
  routineToDraft,
  validateRoutineDraft,
  type RoutineDraft,
} from './routineForm';

const validDraft = (): RoutineDraft => ({
  name: '  Pierna  ',
  description: '   ',
  exercises: [{ id: 'e1', name: ' Sentadilla ', sets: '4', reps: '12', notes: '' }],
});

describe('parsePositiveInteger', () => {
  it('acepta enteros dentro del rango', () => {
    expect(parsePositiveInteger('3', 99)).toBe(3);
    expect(parsePositiveInteger(' 99 ', 99)).toBe(99);
  });

  it('rechaza vacío, cero, decimales y valores fuera de rango', () => {
    for (const value of ['', '0', '2.5', '-1', 'abc', '100']) {
      expect(parsePositiveInteger(value, 99)).toBeNull();
    }
  });
});

describe('validateRoutineDraft', () => {
  it('no marca errores en un borrador válido', () => {
    expect(hasErrors(validateRoutineDraft(validDraft()))).toBe(false);
  });

  it('exige nombre de rutina y al menos un ejercicio', () => {
    const errors = validateRoutineDraft({ name: ' ', description: '', exercises: [] });
    expect(errors.name).toBeDefined();
    expect(errors.exercises).toBeDefined();
  });

  it('valida los campos de cada ejercicio', () => {
    const draft = validDraft();
    draft.exercises[0] = { id: 'e1', name: '', sets: '0', reps: '', notes: '' };
    const errors = validateRoutineDraft(draft);
    expect(errors.exerciseErrors.e1).toEqual({
      name: expect.any(String),
      sets: expect.any(String),
      reps: expect.any(String),
    });
  });

  it('el borrador vacío inicial no es válido', () => {
    expect(hasErrors(validateRoutineDraft(createEmptyRoutineDraft()))).toBe(true);
  });
});

describe('conversión entre borrador y rutina', () => {
  it('limpia espacios, convierte números y omite opcionales vacíos', () => {
    expect(draftToRoutineInput(validDraft())).toEqual({
      name: 'Pierna',
      description: undefined,
      exercises: [{ id: 'e1', name: 'Sentadilla', sets: 4, reps: 12, notes: undefined }],
    });
  });

  it('es reversible', () => {
    const input = draftToRoutineInput(validDraft());
    const routine = { ...input, id: 'r1', createdAt: '', updatedAt: '' };
    expect(draftToRoutineInput(routineToDraft(routine))).toEqual(input);
  });
});
