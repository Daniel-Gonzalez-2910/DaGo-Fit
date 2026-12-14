/**
 * Genera un identificador único.
 * Usa crypto.randomUUID cuando está disponible (contextos seguros) y,
 * si no, un respaldo suficiente para datos locales (p. ej. al abrir la app
 * desde otro dispositivo de la red por http).
 */
export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
