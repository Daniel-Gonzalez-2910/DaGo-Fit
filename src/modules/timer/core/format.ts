/** 75 → "1:15"; 3725 → "1:02:05". */
export function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = String(safe % 60).padStart(2, '0');
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${seconds}` : `${minutes}:${seconds}`;
}

/** Cuenta regresiva: redondea hacia arriba para que "0:00" solo aparezca al terminar. */
export const formatCountdown = (ms: number) => formatSeconds(Math.ceil(ms / 1000));

/** Tiempo transcurrido: redondea hacia abajo. */
export const formatElapsed = (ms: number) => formatSeconds(Math.floor(ms / 1000));

/** Duraciones totales: redondeo al segundo más cercano. */
export const formatDuration = (ms: number) => formatSeconds(Math.round(ms / 1000));
