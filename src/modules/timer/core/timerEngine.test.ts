import { describe, expect, it } from 'vitest';
import { buildSchedule } from './schedule';
import {
  createTimerState,
  finishTimer,
  getTimerView,
  pauseTimer,
  resetTimer,
  resumeTimer,
  skipStage,
  startTimer,
  syncTimer,
} from './timerEngine';
import type { TimerState } from './types';

// preparación 5 → trabajo 20 → descanso 10 → trabajo 20 → entre ciclos 30 → trabajo 20 → descanso 10 → trabajo 20
const schedule = buildSchedule({ preparation: 5, work: 20, rest: 10, rounds: 2, cycles: 2, restBetweenCycles: 30 });
const T0 = 1_000_000;
const at = (seconds: number) => T0 + seconds * 1000;
const view = (state: TimerState, seconds: number) => getTimerView(state, schedule, at(seconds));

describe('motor del temporizador', () => {
  it('en reposo muestra la primera etapa completa y la duración total', () => {
    const v = view(createTimerState(), 100);
    expect(v.status).toBe('idle');
    expect(v.stage?.type).toBe('preparation');
    expect(v.stageRemainingMs).toBe(5_000);
    expect(v.nextStage?.type).toBe('work');
    expect(v.totalMs).toBe(135_000);
  });

  it('avanza por las etapas según el reloj, sin contador', () => {
    const running = startTimer(createTimerState(), schedule, at(0));
    expect(view(running, 2).stageRemainingMs).toBe(3_000);
    expect(view(running, 5).stage?.type).toBe('work');
    expect(view(running, 25).stage?.type).toBe('rest');
    expect(view(running, 35).stage).toMatchObject({ type: 'work', round: 2, cycle: 1 });
    expect(view(running, 55).stage).toMatchObject({ type: 'cycleRest', cycle: 1 });
    expect(view(running, 85).stage).toMatchObject({ type: 'work', round: 1, cycle: 2 });
    expect(view(running, 67.5).overallProgress).toBe(0.5);
  });

  it('se sincroniza tras un salto largo (pestaña en segundo plano)', () => {
    const running = startTimer(createTimerState(), schedule, at(0));
    // El navegador no ejecutó ningún intervalo durante 60 s.
    const v = view(running, 60);
    expect(v.stage?.type).toBe('cycleRest');
    expect(v.stageRemainingMs).toBe(25_000);
  });

  it('pausa y reanuda sin perder ni ganar tiempo', () => {
    let state = startTimer(createTimerState(), schedule, at(0));
    state = pauseTimer(state, schedule, at(8));
    expect(state.status).toBe('paused');
    // Durante la pausa el tiempo no avanza.
    expect(view(state, 500).positionMs).toBe(8_000);

    state = resumeTimer(state, at(500));
    expect(view(state, 502).positionMs).toBe(10_000);
    expect(view(state, 502).stageRemainingMs).toBe(15_000);
  });

  it('saltar va al inicio de la siguiente etapa, también en pausa', () => {
    let state = startTimer(createTimerState(), schedule, at(0));
    state = skipStage(state, schedule, at(2));
    expect(view(state, 2)).toMatchObject({ positionMs: 5_000, stageRemainingMs: 20_000 });
    expect(view(state, 2).stage?.type).toBe('work');

    state = pauseTimer(state, schedule, at(3));
    state = skipStage(state, schedule, at(10));
    expect(state.status).toBe('paused');
    expect(view(state, 10).stage?.type).toBe('rest');
  });

  it('saltar la última etapa completa el entrenamiento', () => {
    let state = startTimer(createTimerState(), schedule, at(0));
    state = skipStage(state, schedule, at(120));
    expect(state).toMatchObject({ status: 'finished', completedAll: true, positionMs: 135_000 });
  });

  it('termina al completar el plan y registra el tiempo real sin pausas', () => {
    let state = startTimer(createTimerState(), schedule, at(0));
    state = pauseTimer(state, schedule, at(10));
    state = resumeTimer(state, at(70)); // 60 s de pausa
    expect(syncTimer(state, schedule, at(100)).status).toBe('running');

    // Se detecta tarde (p. ej. al volver a la pestaña), pero la duración no se infla.
    state = syncTimer(state, schedule, at(400));
    expect(state).toMatchObject({ status: 'finished', completedAll: true, positionMs: 135_000, activeMs: 135_000 });
  });

  it('finalizar antes de tiempo conserva el avance', () => {
    let state = startTimer(createTimerState(), schedule, at(0));
    state = finishTimer(state, schedule, at(40));
    expect(state).toMatchObject({ status: 'finished', completedAll: false, positionMs: 40_000, activeMs: 40_000 });
  });

  it('reiniciar vuelve al estado inicial', () => {
    const state = startTimer(createTimerState(), schedule, at(0));
    expect(resetTimer()).toEqual(createTimerState());
    expect(view(resetTimer(), 50).positionMs).toBe(0);
    expect(state.status).toBe('running');
  });

  it('ignora acciones que no corresponden al estado', () => {
    const idle = createTimerState();
    expect(pauseTimer(idle, schedule, at(1))).toBe(idle);
    expect(resumeTimer(idle, at(1))).toBe(idle);
    expect(skipStage(idle, schedule, at(1))).toBe(idle);
    expect(finishTimer(idle, schedule, at(1))).toBe(idle);
    const running = startTimer(idle, schedule, at(0));
    expect(startTimer(running, schedule, at(1))).toBe(running);
  });
});
