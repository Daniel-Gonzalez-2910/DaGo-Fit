import { useEffect, useState } from 'react';
import { ChevronDown, ChevronUp, Plus, Trash2 } from 'lucide-react';
import { Button, FormField, IconButton } from '../../../components/ui';
import { moveItem } from '../../../utils/array';
import {
  createEmptyExerciseDraft,
  ROUTINE_LIMITS,
  type ExerciseDraft,
  type RoutineDraftErrors,
} from '../utils/routineForm';

interface ExerciseEditorProps {
  exercises: ExerciseDraft[];
  errors: RoutineDraftErrors['exerciseErrors'];
  listError?: string;
  onChange: (exercises: ExerciseDraft[]) => void;
}

const onlyDigits = (value: string) => value.replace(/\D/g, '');

/** Lista editable de ejercicios: agregar, editar, eliminar y reordenar. */
export function ExerciseEditor({ exercises, errors, listError, onChange }: ExerciseEditorProps) {
  const [exerciseToFocus, setExerciseToFocus] = useState<string | null>(null);

  useEffect(() => {
    if (!exerciseToFocus) return;
    document.getElementById(`exercise-${exerciseToFocus}-name`)?.focus();
    setExerciseToFocus(null);
  }, [exerciseToFocus]);

  const updateExercise = (id: string, changes: Partial<ExerciseDraft>) => {
    onChange(exercises.map((exercise) => (exercise.id === id ? { ...exercise, ...changes } : exercise)));
  };

  const addExercise = () => {
    const newExercise = createEmptyExerciseDraft();
    onChange([...exercises, newExercise]);
    setExerciseToFocus(newExercise.id);
  };

  const removeExercise = (id: string) => {
    onChange(exercises.filter((exercise) => exercise.id !== id));
  };

  const errorProps = (fieldId: string, error?: string) =>
    error ? { 'aria-invalid': true, 'aria-describedby': `${fieldId}-error` } : {};

  return (
    <section className="exercise-editor" aria-labelledby="exercise-editor-title">
      <div className="exercise-editor__header">
        <h3 id="exercise-editor-title" className="exercise-editor__title">
          Ejercicios
        </h3>
        <span className="exercise-editor__count">{exercises.length}</span>
      </div>

      {listError && <p className="field__error">{listError}</p>}

      <ol className="exercise-editor__list">
        {exercises.map((exercise, index) => {
          const exerciseErrors = errors[exercise.id] ?? {};
          const baseId = `exercise-${exercise.id}`;
          const position = index + 1;

          return (
            <li key={exercise.id} className="exercise-item">
              <div className="exercise-item__toolbar">
                <span className="exercise-item__number">{position}</span>
                <div className="exercise-item__actions">
                  <IconButton
                    icon={ChevronUp}
                    label={`Subir ejercicio ${position}`}
                    onClick={() => onChange(moveItem(exercises, index, index - 1))}
                    disabled={index === 0}
                  />
                  <IconButton
                    icon={ChevronDown}
                    label={`Bajar ejercicio ${position}`}
                    onClick={() => onChange(moveItem(exercises, index, index + 1))}
                    disabled={index === exercises.length - 1}
                  />
                  <IconButton
                    icon={Trash2}
                    label={`Eliminar ejercicio ${position}`}
                    variant="danger"
                    onClick={() => removeExercise(exercise.id)}
                  />
                </div>
              </div>

              <FormField label="Nombre del ejercicio" htmlFor={`${baseId}-name`} error={exerciseErrors.name}>
                <input
                  id={`${baseId}-name`}
                  className="input"
                  type="text"
                  placeholder="Ej. Sentadilla"
                  maxLength={ROUTINE_LIMITS.exerciseNameMaxLength}
                  value={exercise.name}
                  onChange={(event) => updateExercise(exercise.id, { name: event.target.value })}
                  {...errorProps(`${baseId}-name`, exerciseErrors.name)}
                />
              </FormField>

              <div className="exercise-item__numbers">
                <FormField label="Series" htmlFor={`${baseId}-sets`} error={exerciseErrors.sets}>
                  <input
                    id={`${baseId}-sets`}
                    className="input"
                    type="text"
                    inputMode="numeric"
                    maxLength={2}
                    value={exercise.sets}
                    onChange={(event) => updateExercise(exercise.id, { sets: onlyDigits(event.target.value) })}
                    {...errorProps(`${baseId}-sets`, exerciseErrors.sets)}
                  />
                </FormField>
                <FormField label="Repeticiones" htmlFor={`${baseId}-reps`} error={exerciseErrors.reps}>
                  <input
                    id={`${baseId}-reps`}
                    className="input"
                    type="text"
                    inputMode="numeric"
                    maxLength={3}
                    value={exercise.reps}
                    onChange={(event) => updateExercise(exercise.id, { reps: onlyDigits(event.target.value) })}
                    {...errorProps(`${baseId}-reps`, exerciseErrors.reps)}
                  />
                </FormField>
              </div>

              <FormField label="Observaciones" htmlFor={`${baseId}-notes`} optional>
                <textarea
                  id={`${baseId}-notes`}
                  className="input textarea"
                  rows={2}
                  placeholder="Ej. Descanso de 90 s, peso 20 kg"
                  maxLength={ROUTINE_LIMITS.notesMaxLength}
                  value={exercise.notes}
                  onChange={(event) => updateExercise(exercise.id, { notes: event.target.value })}
                />
              </FormField>
            </li>
          );
        })}
      </ol>

      <Button variant="secondary" icon={Plus} onClick={addExercise} className="exercise-editor__add">
        Agregar ejercicio
      </Button>
    </section>
  );
}
