import { Pencil } from 'lucide-react';
import { Button, Modal } from '../../../components/ui';
import { pluralize } from '../../../utils/text';
import type { Routine } from '../types/routine.types';

interface RoutineDetailModalProps {
  routine: Routine;
  onEdit: (routine: Routine) => void;
  onClose: () => void;
}

export function RoutineDetailModal({ routine, onEdit, onClose }: RoutineDetailModalProps) {
  return (
    <Modal
      title={routine.name}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cerrar
          </Button>
          <Button icon={Pencil} onClick={() => onEdit(routine)}>
            Editar
          </Button>
        </>
      }
    >
      {routine.description && <p className="routine-detail__description">{routine.description}</p>}

      <p className="routine-detail__summary">
        {pluralize(routine.exercises.length, 'ejercicio', 'ejercicios')}
      </p>

      <ol className="routine-detail__list">
        {routine.exercises.map((exercise, index) => (
          <li key={exercise.id} className="routine-detail__item">
            <span className="routine-detail__number" aria-hidden="true">
              {index + 1}
            </span>
            <div className="routine-detail__body">
              <p className="routine-detail__name">{exercise.name}</p>
              <p className="routine-detail__volume">
                <span className="chip">{pluralize(exercise.sets, 'serie', 'series')}</span>
                <span className="routine-detail__times" aria-hidden="true">
                  ×
                </span>
                <span className="chip">{pluralize(exercise.reps, 'repetición', 'repeticiones')}</span>
              </p>
              {exercise.notes && <p className="routine-detail__notes">{exercise.notes}</p>}
            </div>
          </li>
        ))}
      </ol>
    </Modal>
  );
}
