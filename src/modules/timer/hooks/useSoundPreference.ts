import { useCallback, useState } from 'react';
import { localStorageClient } from '../../../services/storage/localStorageClient';
import { STORAGE_KEYS } from '../../../services/storage/storageKeys';

/** Sonidos activados/desactivados; la preferencia se recuerda entre sesiones. */
export function useSoundPreference() {
  const [soundEnabled, setSoundEnabled] = useState(
    () => localStorageClient.read<boolean>(STORAGE_KEYS.timerSoundEnabled) !== false,
  );

  const toggleSound = useCallback(() => {
    const next = !soundEnabled;
    localStorageClient.write(STORAGE_KEYS.timerSoundEnabled, next);
    setSoundEnabled(next);
  }, [soundEnabled]);

  return { soundEnabled, toggleSound };
}
