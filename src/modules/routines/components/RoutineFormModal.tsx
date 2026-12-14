import { useState, type FormEvent } from 'react';
import { Button, FormField, Modal } from '../../../components/ui';
import type { Routine, RoutineInput } from '../types/routine.types';
import {
  createEmptyRoutineDraft,
  draftToRoutineInput,
  hasErrors,
  ROUTINE_LIMITS,
  routineToDraft,
  validateRoutineDraft,
  type RoutineDraft,
  type RoutineDraftErrors,
} from '../utils/routineForm';
import { ExerciseEditor } from './ExerciseEditor';

interface RoutineFormModalProps {
  /** Si se recibe una rutina, el formulario funciona en modo edición. */
  routine?: Routine;
  onSubmit: (input: RoutineInput) => Promise<unknown>;
  onClose: () => void;
}

const FORM_ID = 'routine-form';
const NO_ERRORS: RoutineDraftErrors = { exerciseErrors: {} };

export function RoutineFormModal({ routine, onSubmit, onClose }: RoutineFormModalProps) {
  const isEditing = Boolean(routine);
  const [draft, setDraft] = useState<RoutineDraft>(() =>
    routine ? routineToDraft(routine) : createEmptyRoutineDraft(),
  );
  // Los errores se muestran después del primer intento de guardar.
  const [hasTriedSubmit, setHasTriedSubmit] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const errors = hasTriedSubmit ? validateRoutineDraft(draft) : NO_ERRORS;

  const updateDraft = (changes: Partial<RoutineDraft>) => {
    setDraft((current) => ({ ...current, ...changes }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setHasTriedSubmit(true);
    if (hasErrors(validateRoutineDraft(draft))) return;

    setIsSaving(true);
    setSaveError(null);
    try {
      await onSubmit(draftToRoutineInput(draft));
      onClose();
    } catch {
      setSaveError('No se pudo guardar la rutina. Inténtalo de nuevo.');
      setIsSaving(false);
    }
  };

  return (
    <Modal
      title={isEditing ? 'Editar rutina' : 'Nueva rutina'}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancelar
          </Button>
          <Button type="submit" form={FORM_ID} disabled={isSaving}>
            {isEditing ? 'Guardar cambios' : 'Crear rutina'}
          </Button>
        </>
      }
    >
      <form id={FORM_ID} className="routine-form" onSubmit={handleSubmit} noValidate>
        {saveError && (
          <p className="alert alert--error" role="alert">
            {saveError}
          </p>
        )}

        <FormField label="Nombre" htmlFor="routine-name" error={errors.name}>
          <input
            id="routine-name"
            className="input"
            type="text"
            placeholder="Ej. Pierna y glúteo"
            maxLength={ROUTINE_LIMITS.nameMaxLength}
            value={draft.name}
            onChange={(event) => updateDraft({ name: event.target.value })}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'routine-name-error' : undefined}
            autoFocus
          />
        </FormField>

        <FormField label="Descripción" htmlFor="routine-description" optional>
          <textarea
            id="routine-description"
            className="input textarea"
            rows={2}
            placeholder="Ej. Lunes y jueves, enfoque en fuerza"
            maxLength={ROUTINE_LIMITS.descriptionMaxLength}
            value={draft.description}
            onChange={(event) => updateDraft({ description: event.target.value })}
          />
        </FormField>

        <ExerciseEditor
          exercises={draft.exercises}
          errors={errors.exerciseErrors}
          listError={errors.exercises}
          onChange={(exercises) => updateDraft({ exercises })}
        />
      </form>
    </Modal>
  );
}
