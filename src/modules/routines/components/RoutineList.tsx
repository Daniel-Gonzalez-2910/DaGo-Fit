import type { Routine } from '../types/routine.types';
import { RoutineCard } from './RoutineCard';

interface RoutineListProps {
  routines: Routine[];
  onView: (routine: Routine) => void;
  onEdit: (routine: Routine) => void;
  onDelete: (routine: Routine) => void;
  onStart?: (routine: Routine) => void;
}

export function RoutineList({ routines, ...handlers }: RoutineListProps) {
  return (
    <ul className="routine-list">
      {routines.map((routine) => (
        <li key={routine.id}>
          <RoutineCard routine={routine} {...handlers} />
        </li>
      ))}
    </ul>
  );
}
