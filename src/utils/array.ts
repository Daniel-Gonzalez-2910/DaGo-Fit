/** Devuelve una copia del arreglo con el elemento movido de una posición a otra. */
export function moveItem<T>(items: readonly T[], fromIndex: number, toIndex: number): T[] {
  const next = [...items];
  const isOutOfRange = (index: number) => index < 0 || index >= items.length;
  if (fromIndex === toIndex || isOutOfRange(fromIndex) || isOutOfRange(toIndex)) {
    return next;
  }
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}
