import { useState } from 'react';
import { Dumbbell, Plus } from 'lucide-react';
import { Button, ConfirmDialog, EmptyState } from '../../../components/ui';
import { pluralize } from '../../../utils/text';
import { useRoutines } from '../hooks/useRoutines';
import { RoutineList } from '../components/RoutineList';
import { RoutineFormModal } from '../components/RoutineFormModal';
import { RoutineDetailModal } from '../components/RoutineDetailModal';
import type { Routine } from '../types/routine.types';
import '../routines.css';

/** Ventana emergente activa en la pantalla (solo una a la vez). */
type ActiveModal =
  | { type: 'create' }
  | { type: 'view'; routineId: string }
  | { type: 'edit'; routineId: string }
  | { type: 'delete'; routineId: string }
  | null;

interface RoutinesPageProps {
  /** Abre el temporizador para una rutina con intervalos. */
  onStartRoutine?: (routine: Routine) => void;
}

export function RoutinesPage({ onStartRoutine }: RoutinesPageProps) {
  const { routines, isLoading, loadError, createRoutine, updateRoutine, deleteRoutine } = useRoutines();
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const closeModal = () => setActiveModal(null);
  const openCreate = () => setActiveModal({ type: 'create' });

  // Se busca la rutina en la lista para mostrar siempre los datos más recientes.
  const selectedRoutine =
    activeModal && activeModal.type !== 'create'
      ? routines.find((routine) => routine.id === activeModal.routineId)
      : undefined;

  const handleDelete = async (id: string) => {
    try {
      await deleteRoutine(id);
      setActionError(null);
    } catch {
      setActionError('No se pudo eliminar la rutina.');
    }
    closeModal();
  };

  return (
    <section className="routines-page">
      <div className="page-header">
        <div>
          <h1 className="page-header__title">Mis rutinas</h1>
          {routines.length > 0 && (
            <p className="page-header__subtitle">{pluralize(routines.length, 'rutina', 'rutinas')}</p>
          )}
        </div>
        {routines.length > 0 && (
          <Button icon={Plus} onClick={openCreate}>
            Nueva rutina
          </Button>
        )}
      </div>

      {(loadError || actionError) && (
        <p className="alert alert--error" role="alert">
          {loadError ?? actionError}
        </p>
      )}

      {isLoading ? (
        <p className="loading-text">Cargando rutinas…</p>
      ) : routines.length === 0 ? (
        <EmptyState
          icon={Dumbbell}
          title="Aún no tienes rutinas"
          description="Crea tu primera rutina y organiza tus ejercicios, series y repeticiones."
          action={
            <Button icon={Plus} onClick={openCreate}>
              Nueva rutina
            </Button>
          }
        />
      ) : (
        <RoutineList
          routines={routines}
          onView={(routine) => setActiveModal({ type: 'view', routineId: routine.id })}
          onEdit={(routine) => setActiveModal({ type: 'edit', routineId: routine.id })}
          onDelete={(routine) => setActiveModal({ type: 'delete', routineId: routine.id })}
          onStart={onStartRoutine}
        />
      )}

      {activeModal?.type === 'create' && <RoutineFormModal onSubmit={createRoutine} onClose={closeModal} />}

      {activeModal?.type === 'edit' && selectedRoutine && (
        <RoutineFormModal
          routine={selectedRoutine}
          onSubmit={(input) => updateRoutine(selectedRoutine.id, input)}
          onClose={closeModal}
        />
      )}

      {activeModal?.type === 'view' && selectedRoutine && (
        <RoutineDetailModal
          routine={selectedRoutine}
          onEdit={(routine) => setActiveModal({ type: 'edit', routineId: routine.id })}
          onClose={closeModal}
        />
      )}

      {activeModal?.type === 'delete' && selectedRoutine && (
        <ConfirmDialog
          title="Eliminar rutina"
          message={
            <>
              ¿Seguro que quieres eliminar <strong>{selectedRoutine.name}</strong>? Esta acción no se puede
              deshacer.
            </>
          }
          confirmLabel="Eliminar"
          onConfirm={() => handleDelete(selectedRoutine.id)}
          onCancel={closeModal}
        />
      )}
    </section>
  );
}
