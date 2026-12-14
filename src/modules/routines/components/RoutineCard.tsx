import { Eye, ListChecks, Pencil, Play, Trash2 } from 'lucide-react';
import { Button, IconButton } from '../../../components/ui';
import { pluralize } from '../../../utils/text';
import { canStartIntervalTimer } from '../services/routineMigrations';
import type { Routine } from '../types/routine.types';

interface RoutineCardProps {
  routine: Routine;
  onView: (routine: Routine) => void;
  onEdit: (routine: Routine) => void;
  onDelete: (routine: Routine) => void;
  /** Si se define, las rutinas con intervalos muestran «Iniciar rutina». */
  onStart?: (routine: Routine) => void;
}

export function RoutineCard({ routine, onView, onEdit, onDelete, onStart }: RoutineCardProps) {
  return (
    <article className="routine-card" aria-label={routine.name}>
      <div className="routine-card__content">
        <h3 className="routine-card__name">{routine.name}</h3>
        {routine.description && <p className="routine-card__description">{routine.description}</p>}
        <p className="routine-card__meta">
          <ListChecks size={16} aria-hidden="true" />
          {pluralize(routine.exercises.length, 'ejercicio', 'ejercicios')}
        </p>
        {onStart && canStartIntervalTimer(routine) && (
          <Button icon={Play} className="routine-card__start" onClick={() => onStart(routine)}>
            Iniciar rutina
          </Button>
        )}
      </div>
      <div className="routine-card__actions">
        <Button variant="ghost" size="sm" icon={Eye} onClick={() => onView(routine)}>
          Ver
        </Button>
        <Button variant="ghost" size="sm" icon={Pencil} onClick={() => onEdit(routine)}>
          Editar
        </Button>
        <IconButton
          icon={Trash2}
          label={`Eliminar ${routine.name}`}
          variant="danger"
          className="routine-card__delete"
          onClick={() => onDelete(routine)}
        />
      </div>
    </article>
  );
}
