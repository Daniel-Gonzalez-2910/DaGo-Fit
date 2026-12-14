/** Claves de LocalStorage centralizadas para evitar colisiones entre módulos. */
export const STORAGE_KEYS = {
  routines: 'dagofit.routines',
  /** Versión de las rutinas iniciales ya cargadas (evita duplicarlas). */
  routinesSeedVersion: 'dagofit.routines.seedVersion',
  theme: 'dagofit.theme',
  timerSoundEnabled: 'dagofit.timer.soundEnabled',
  /** Entrenamiento en curso, para restaurarlo si la página se recarga. */
  activeTimerSession: 'dagofit.timer.activeSession',
  /** Copia de las rutinas tal como estaban antes de migrar al formato v2. */
  routinesBackupV1: 'dagofit.routines.backup.v1',
} as const;
