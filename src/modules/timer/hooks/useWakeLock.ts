import { useEffect } from 'react';

/**
 * Mantiene la pantalla encendida mientras `active` sea true (Screen Wake Lock API).
 * El navegador libera el bloqueo al ocultar la pestaña, por eso se vuelve a
 * solicitar al regresar. Si la API no existe, no hace nada.
 */
export function useWakeLock(active: boolean) {
  useEffect(() => {
    if (!active || typeof navigator === 'undefined' || !('wakeLock' in navigator)) return;

    let sentinel: WakeLockSentinel | null = null;
    let cancelled = false;

    const request = async () => {
      if (document.visibilityState !== 'visible') return;
      try {
        const lock = await navigator.wakeLock.request('screen');
        if (cancelled) await lock.release();
        else sentinel = lock;
      } catch {
        // Denegado (p. ej. batería baja): el temporizador sigue funcionando.
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && (!sentinel || sentinel.released)) void request();
    };

    void request();
    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      sentinel?.release().catch(() => undefined);
    };
  }, [active]);
}
