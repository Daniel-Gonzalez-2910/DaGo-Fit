import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  buildSchedule,
  createTimerState,
  finishTimer,
  getTimerView,
  pauseTimer,
  resetTimer,
  resumeTimer,
  skipStage,
  startTimer,
  syncTimer,
  type IntervalConfig,
  type TimerState,
} from '../core';

/** Frecuencia de refresco de la pantalla. La precisión la dan las marcas temporales, no este valor. */
const TICK_MS = 250;

interface UseIntervalTimerOptions {
  /** Estado guardado para continuar un entrenamiento (p. ej. tras recargar la página). */
  initialState?: TimerState;
  /** Se llama cada vez que cambia el estado (acciones o fin), útil para guardarlo. */
  onStateChange?: (state: TimerState) => void;
}

/** Conecta el motor puro del temporizador con React. */
export function useIntervalTimer(config: IntervalConfig, { initialState, onStateChange }: UseIntervalTimerOptions = {}) {
  const schedule = useMemo(() => buildSchedule(config), [config]);
  const [state, setState] = useState<TimerState>(() => initialState ?? createTimerState());
  const [now, setNow] = useState(() => Date.now());
  const isRunning = state.status === 'running';

  const onStateChangeRef = useRef(onStateChange);
  useEffect(() => {
    onStateChangeRef.current = onStateChange;
  }, [onStateChange]);
  useEffect(() => {
    onStateChangeRef.current?.(state);
  }, [state]);

  useEffect(() => {
    if (!isRunning) return;
    const tick = () => setNow(Date.now());
    const intervalId = window.setInterval(tick, TICK_MS);
    // Al volver a la pestaña (los navegadores frenan los intervalos en segundo plano)
    // se recalcula de inmediato a partir del reloj.
    document.addEventListener('visibilitychange', tick);
    window.addEventListener('pageshow', tick);
    window.addEventListener('focus', tick);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', tick);
      window.removeEventListener('pageshow', tick);
      window.removeEventListener('focus', tick);
    };
  }, [isRunning]);

  // Detecta el final del plan.
  useEffect(() => {
    setState((current) => syncTimer(current, schedule, now));
  }, [schedule, now]);

  const run = useCallback((action: (current: TimerState, at: number) => TimerState) => {
    const at = Date.now();
    setNow(at);
    setState((current) => action(current, at));
  }, []);

  const controls = useMemo(
    () => ({
      start: () => run((current, at) => startTimer(current, schedule, at)),
      pause: () => run((current, at) => pauseTimer(current, schedule, at)),
      resume: () => run((current, at) => resumeTimer(current, at)),
      skip: () => run((current, at) => skipStage(current, schedule, at)),
      finish: () => run((current, at) => finishTimer(current, schedule, at)),
      reset: () => run(() => resetTimer()),
    }),
    [run, schedule],
  );

  return { schedule, state, view: getTimerView(state, schedule, now), ...controls };
}
