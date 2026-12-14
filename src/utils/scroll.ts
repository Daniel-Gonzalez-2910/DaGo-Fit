/** Posición vertical actual de la página. */
export function getScrollY(): number {
  return window.scrollY || (document.scrollingElement ?? document.documentElement).scrollTop || 0;
}

/** Desplaza la página a una posición vertical sin animación. */
export function setScrollY(y: number): void {
  (document.scrollingElement ?? document.documentElement).scrollTop = y;
}
