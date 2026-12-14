import { useEffect, useRef } from 'react';
import type { TimerView } from '../core';
import type { SoundPlayer } from '../services/soundPlayer';

/**
 * Reproduce sonidos según los cambios del temporizador:
 * inicio de trabajo, inicio de descanso, últimos 3 segundos y fin de la rutina.
 * Compara con el estado anterior, así que al volver de segundo plano suena
 * solo lo que corresponde al momento actual (sin ráfagas acumuladas).
 */
export function useTimerSounds(
  view: TimerView,
  completedAll: boolean,
  enabled: boolean,
  player: SoundPlayer,
) {
  const secondsLeft = Math.ceil(view.stageRemainingMs / 1000);
  const stageType = view.stage?.type;
  const previous = useRef({ status: view.status, stageIndex: view.stageIndex, secondsLeft });

  useEffect(() => {
    const before = previous.current;
    previous.current = { status: view.status, stageIndex: view.stageIndex, secondsLeft };
    if (!enabled) return;

    if (view.status === 'finished') {
      if (before.status !== 'finished' && completedAll) player.play('finish');
      return;
    }
    if (view.status !== 'running') return;

    const stageStarted = view.stageIndex !== before.stageIndex || before.status === 'idle';
    if (stageStarted) {
      if (stageType === 'work') player.play('work');
      else if (stageType === 'rest' || stageType === 'cycleRest') player.play('rest');
      return;
    }

    if (secondsLeft !== before.secondsLeft && secondsLeft >= 1 && secondsLeft <= 3) {
      player.play('countdown');
    }
  }, [view.status, view.stageIndex, stageType, secondsLeft, completedAll, enabled, player]);
}
