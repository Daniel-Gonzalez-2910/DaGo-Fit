import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { IntervalTimerScreen } from './IntervalTimerScreen';
import type { IntervalConfig } from '../core';

// 3 s prep → 4 s trabajo → 2 s descanso → 4 s trabajo  (2 rondas, 1 ciclo) = 13 s
const CONFIG: IntervalConfig = { preparation: 3, work: 4, rest: 2, rounds: 2, cycles: 1, restBetweenCycles: 0 };

const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const click = (name: string) => fireEvent.click(screen.getByRole('button', { name }));
const stageLabel = () => screen.getByRole('status').textContent;
const clock = () => screen.getByRole('timer').textContent;

describe('IntervalTimerScreen', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers({ now: new Date('2026-12-01T10:00:00Z') });
  });
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('recorre las etapas, pausa, salta y muestra el resumen final', () => {
    const onExit = vi.fn();
    render(<IntervalTimerScreen title="Prueba" config={CONFIG} onExit={onExit} />);

    // Antes de iniciar: duración estimada y primera etapa.
    expect(screen.getByText('Duración total estimada')).toBeTruthy();
    expect(screen.getByText('0:13')).toBeTruthy();
    expect(stageLabel()).toBe('Preparación');
    expect(clock()).toBe('0:03');

    click('Iniciar');
    advance(1000);
    expect(clock()).toBe('0:02');

    advance(2000);
    expect(stageLabel()).toBe('Entrenamiento');
    expect(screen.getByText('1 / 2')).toBeTruthy();

    // La pausa congela el tiempo.
    click('Pausar');
    advance(10_000);
    expect(stageLabel()).toBe('Entrenamiento');
    expect(clock()).toBe('0:04');

    click('Reanudar');
    advance(4000);
    expect(stageLabel()).toBe('Descanso');

    click('Saltar');
    expect(stageLabel()).toBe('Entrenamiento');
    expect(screen.getByText('2 / 2')).toBeTruthy();

    advance(4000);
    expect(screen.getByText('¡Rutina completada!')).toBeTruthy();
    expect(screen.getByText('Prueba')).toBeTruthy();
    expect(screen.getByText('2 de 2')).toBeTruthy();

    click('Volver a mis rutinas');
    expect(onExit).toHaveBeenCalled();
  });

  it('pide confirmación para reiniciar y para finalizar', () => {
    render(<IntervalTimerScreen title="Prueba" config={CONFIG} onExit={() => undefined} />);
    click('Iniciar');
    advance(5000);

    click('Reiniciar');
    let dialog = screen.getByRole('dialog', { name: 'Reiniciar entrenamiento' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(stageLabel()).toBe('Entrenamiento');

    click('Reiniciar');
    dialog = screen.getByRole('dialog', { name: 'Reiniciar entrenamiento' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Reiniciar' }));
    expect(screen.getByRole('button', { name: 'Iniciar' })).toBeTruthy();
    expect(clock()).toBe('0:03');

    click('Iniciar');
    advance(8000);
    click('Finalizar entrenamiento');
    dialog = screen.getByRole('dialog', { name: 'Finalizar entrenamiento' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Finalizar' }));
    expect(screen.getByText('Entrenamiento finalizado')).toBeTruthy();
    expect(screen.getByText('0:08')).toBeTruthy();
  });

  it('permite activar y desactivar los sonidos', () => {
    render(<IntervalTimerScreen title="Prueba" config={CONFIG} onExit={() => undefined} />);
    click('Desactivar sonidos');
    expect(screen.getByRole('button', { name: 'Activar sonidos' })).toBeTruthy();
    expect(localStorage.getItem('dagofit.timer.soundEnabled')).toBe('false');
  });
});
