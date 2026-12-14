import { localStorageClient } from '../../../services/storage/localStorageClient';
import { STORAGE_KEYS } from '../../../services/storage/storageKeys';
import { isValidIntervalConfig, type IntervalConfig, type TimerState, type TimerStatus } from '../core';

/**
 * Entrenamiento activo guardado para sobrevivir a recargas de la página
 * (p. ej. cuando el celular descarta la pestaña al cambiar de aplicación).
 * Como el estado usa marcas temporales absolutas, al restaurarlo el
 * temporizador muestra exactamente el punto en el que debería estar.
 */
export interface TimerSession {
  /** Identificador de lo que se entrena (p. ej. el id de la rutina). */
  id: string;
  title: string;
  config: IntervalConfig;
  state: TimerState;
  savedAt: number;
}

/** Sesiones más antiguas se descartan (entrenamiento olvidado). */
const MAX_SESSION_AGE_MS = 12 * 60 * 60 * 1000;
const STATUSES: TimerStatus[] = ['idle', 'running', 'paused', 'finished'];

function isTimerState(value: unknown): value is TimerState {
  if (typeof value !== 'object' || value === null) return false;
  const state = value as Record<string, unknown>;
  return (
    STATUSES.includes(state.status as TimerStatus) &&
    Number.isFinite(state.positionMs) &&
    Number.isFinite(state.activeMs) &&
    (state.anchorAt === null || Number.isFinite(state.anchorAt)) &&
    typeof state.completedAll === 'boolean'
  );
}

function isTimerSession(value: unknown): value is TimerSession {
  if (typeof value !== 'object' || value === null) return false;
  const session = value as Record<string, unknown>;
  return (
    typeof session.id === 'string' &&
    typeof session.title === 'string' &&
    Number.isFinite(session.savedAt) &&
    isValidIntervalConfig(session.config) &&
    isTimerState(session.state)
  );
}

export function loadTimerSession(now = Date.now()): TimerSession | null {
  const session = localStorageClient.read<unknown>(STORAGE_KEYS.activeTimerSession);
  if (!isTimerSession(session) || now - session.savedAt > MAX_SESSION_AGE_MS) {
    clearTimerSession();
    return null;
  }
  return session;
}

export function saveTimerSession(session: Omit<TimerSession, 'savedAt'>): void {
  try {
    localStorageClient.write<TimerSession>(STORAGE_KEYS.activeTimerSession, { ...session, savedAt: Date.now() });
  } catch {
    // Sin espacio o sin acceso: el temporizador sigue funcionando sin restauración.
  }
}

export function clearTimerSession(): void {
  localStorageClient.remove(STORAGE_KEYS.activeTimerSession);
}
