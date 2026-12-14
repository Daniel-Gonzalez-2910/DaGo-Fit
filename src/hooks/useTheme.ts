import { useCallback, useEffect, useState } from 'react';
import { localStorageClient } from '../services/storage/localStorageClient';
import { STORAGE_KEYS } from '../services/storage/storageKeys';

export type Theme = 'light' | 'dark';

const isTheme = (value: unknown): value is Theme => value === 'light' || value === 'dark';

/** Preferencia guardada por el usuario o, si no existe, la del sistema operativo. */
export function getInitialTheme(): Theme {
  const stored = localStorageClient.read<unknown>(STORAGE_KEYS.theme);
  if (isTheme(stored)) return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Tema claro/nocturno. Se aplica como atributo data-theme en <html>;
 * index.html hace lo mismo antes de cargar React para evitar parpadeos.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === 'dark' ? 'light' : 'dark';
    localStorageClient.write(STORAGE_KEYS.theme, next);
    setTheme(next);
  }, [theme]);

  return { theme, toggleTheme };
}
