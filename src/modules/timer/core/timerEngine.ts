import { findStageIndex, getTotalDurationMs } from './schedule';
import type { TimerStage, TimerState, TimerView } from './types';

/*
 * Motor del temporizador: funciones puras (estado, plan, ahora) → nuevo estado.
 * La posición se calcula a partir de marcas temporales, por lo que no se
 * desfasa si el navegador retrasa los intervalos o la pestaña queda en segundo plano.
 * No depende de React ni del DOM.
 */

type Schedule = readonly TimerStage[];

export function createTimerState(): TimerState {
  return { status: 'idle', positionMs: 0, anchorAt: null, activeMs: 0, completedAll: false };
}

function elapsedSinceAnchor(state: TimerState, now: number): number {
  return state.anchorAt === null ? 0 : Math.max(0, now - state.anchorAt);
}

export function getPositionMs(state: TimerState, schedule: Schedule, now: number): number {
  return Math.min(getTotalDurationMs(schedule), state.positionMs + elapsedSinceAnchor(state, now));
}

/** Detiene el reloj en `now`, consolidando posición y tiempo activo. */
function freeze(state: TimerState, schedule: Schedule, now: number): TimerState {
  const positionMs = getPositionMs(state, schedule, now);
  return {
    ...state,
    positionMs,
    // Solo cuenta el tiempo realmente recorrido (sin pausas ni tiempo posterior al final).
    activeMs: state.activeMs + Math.max(0, positionMs - state.positionMs),
    anchorAt: null,
  };
}

function finished(state: TimerState, schedule: Schedule, completedAll: boolean): TimerState {
  return {
    ...state,
    status: 'finished',
    anchorAt: null,
    completedAll,
    positionMs: completedAll ? getTotalDurationMs(schedule) : state.positionMs,
  };
}

const isInProgress = (state: TimerState) => state.status === 'running' || state.status === 'paused';

/** Si el tiempo ya alcanzó el final del plan, marca el entrenamiento como completado. */
export function syncTimer(state: TimerState, schedule: Schedule, now: number): TimerState {
  if (state.status !== 'running') return state;
  if (state.positionMs + elapsedSinceAnchor(state, now) < getTotalDurationMs(schedule)) return state;
  return finished(freeze(state, schedule, now), schedule, true);
}

export function startTimer(state: TimerState, schedule: Schedule, now: number): TimerState {
  if (state.status !== 'idle' || schedule.length === 0) return state;
  return { ...createTimerState(), status: 'running', anchorAt: now };
}

export function pauseTimer(state: TimerState, schedule: Schedule, now: number): TimerState {
  if (state.status !== 'running') return state;
  const synced = syncTimer(state, schedule, now);
  if (synced.status === 'finished') return synced;
  return { ...freeze(state, schedule, now), status: 'paused' };
}

export function resumeTimer(state: TimerState, now: number): TimerState {
  if (state.status !== 'paused') return state;
  return { ...state, status: 'running', anchorAt: now };
}

/** Salta al inicio de la siguiente etapa; si es la última, termina el entrenamiento. */
export function skipStage(state: TimerState, schedule: Schedule, now: number): TimerState {
  if (!isInProgress(state)) return state;
  const synced = syncTimer(state, schedule, now);
  if (synced.status === 'finished') return synced;

  const frozen = freeze(state, schedule, now);
  const nextStage = schedule[findStageIndex(schedule, frozen.positionMs) + 1];
  if (!nextStage) return finished(frozen, schedule, true);

  return {
    ...frozen,
    positionMs: nextStage.startMs,
    anchorAt: state.status === 'running' ? now : null,
  };
}

/** Finaliza el entrenamiento antes de completarlo. */
export function finishTimer(state: TimerState, schedule: Schedule, now: number): TimerState {
  if (!isInProgress(state)) return state;
  const synced = syncTimer(state, schedule, now);
  if (synced.status === 'finished') return synced;
  return finished(freeze(state, schedule, now), schedule, false);
}

export function resetTimer(): TimerState {
  return createTimerState();
}

export function getTimerView(state: TimerState, schedule: Schedule, now: number): TimerView {
  const totalMs = getTotalDurationMs(schedule);
  const positionMs = getPositionMs(state, schedule, now);
  const stageIndex = findStageIndex(schedule, positionMs);
  const stage = schedule[stageIndex] ?? null;
  const stageElapsedMs = stage ? Math.min(Math.max(positionMs - stage.startMs, 0), stage.durationMs) : 0;

  return {
    status: state.status,
    stageIndex,
    stage,
    nextStage: schedule[stageIndex + 1] ?? null,
    stageRemainingMs: stage ? stage.durationMs - stageElapsedMs : 0,
    stageProgress: stage ? stageElapsedMs / stage.durationMs : 0,
    positionMs,
    totalMs,
    overallProgress: totalMs > 0 ? positionMs / totalMs : 0,
  };
}
