import { useLayoutEffect, useRef, useState } from 'react';
import { AppHeader } from '../components/layout/AppHeader';
import { RoutinesPage, type Routine } from '../modules/routines';
import {
  clearTimerSession,
  createTimerState,
  IntervalTimerScreen,
  loadTimerSession,
  saveTimerSession,
  type TimerSession,
  type TimerState,
} from '../modules/timer';
import { getScrollY, setScrollY } from '../utils/scroll';

type ActiveWorkout = Omit<TimerSession, 'savedAt'>;

/**
 * Raíz de la aplicación: alterna entre el listado de rutinas y la pantalla
 * de entrenamiento. Cuando haya más pantallas, aquí se añadirá un router.
 */
export function App() {
  // Si la página se recargó a mitad de un entrenamiento, se retoma donde iba.
  const [workout, setWorkout] = useState<ActiveWorkout | null>(() => loadTimerSession());
  const listScrollY = useRef(0);
  const isTraining = workout !== null;

  // El entrenamiento empieza arriba; al volver, el listado regresa a donde estaba.
  useLayoutEffect(() => {
    setScrollY(isTraining ? 0 : listScrollY.current);
  }, [isTraining]);

  const startWorkout = (routine: Routine) => {
    if (!routine.interval) return;
    listScrollY.current = getScrollY();
    const session: ActiveWorkout = {
      id: routine.id,
      title: routine.name,
      config: routine.interval,
      state: createTimerState(),
    };
    saveTimerSession(session);
    setWorkout(session);
  };

  const exitWorkout = () => {
    clearTimerSession();
    setWorkout(null);
  };

  const saveWorkoutState = (state: TimerState) => {
    if (workout) saveTimerSession({ ...workout, state });
  };

  return (
    <div className="app">
      <AppHeader />
      <main className="app-main container">
        {workout && (
          <IntervalTimerScreen
            key={workout.id}
            title={workout.title}
            config={workout.config}
            initialState={workout.state}
            onStateChange={saveWorkoutState}
            onExit={exitWorkout}
          />
        )}
        {/* El listado permanece montado (oculto) para conservar su estado y posición. */}
        <div hidden={isTraining}>
          <RoutinesPage onStartRoutine={startWorkout} />
        </div>
      </main>
    </div>
  );
}
