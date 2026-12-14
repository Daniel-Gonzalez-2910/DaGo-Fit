import { beforeEach, describe, expect, it } from 'vitest';
import { createTimerState } from '../core';
import { STORAGE_KEYS } from '../../../services/storage/storageKeys';
import { clearTimerSession, loadTimerSession, saveTimerSession } from './timerSessionStorage';

const session = {
  id: 'r1',
  title: 'Cardio',
  config: { preparation: 8, work: 15, rest: 0, rounds: 4, cycles: 14, restBetweenCycles: 30 },
  state: { ...createTimerState(), status: 'running' as const, anchorAt: 1_000 },
};

describe('timerSessionStorage', () => {
  beforeEach(() => localStorage.clear());

  it('guarda y recupera el entrenamiento activo', () => {
    saveTimerSession(session);
    expect(loadTimerSession()).toMatchObject(session);
    clearTimerSession();
    expect(loadTimerSession()).toBeNull();
  });

  it('descarta sesiones antiguas o dañadas', () => {
    saveTimerSession(session);
    expect(loadTimerSession(Date.now() + 13 * 60 * 60 * 1000)).toBeNull();

    localStorage.setItem(STORAGE_KEYS.activeTimerSession, JSON.stringify({ ...session, config: { work: 0 } }));
    expect(loadTimerSession()).toBeNull();
  });
});
