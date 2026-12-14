/**
 * Acceso genérico a LocalStorage con serialización JSON.
 * Los módulos no usan window.localStorage directamente: pasan por aquí
 * para centralizar el manejo de errores y facilitar futuros cambios.
 */
export const localStorageClient = {
  read<T>(key: string): T | null {
    try {
      const raw = window.localStorage.getItem(key);
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      // Datos corruptos o almacenamiento no disponible.
      return null;
    }
  },

  write<T>(key: string, value: T): void {
    window.localStorage.setItem(key, JSON.stringify(value));
  },

  remove(key: string): void {
    window.localStorage.removeItem(key);
  },
};
