import { useState } from 'react';
import { ArrowLeft, Volume2, VolumeX } from 'lucide-react';
import { Button, ConfirmDialog, IconButton } from '../../../components/ui';
import {
  formatCountdown,
  formatDuration,
  formatElapsed,
  formatSeconds,
  getCompletedCounts,
  type IntervalConfig,
  type TimerState,
} from '../core';
import { useIntervalTimer } from '../hooks/useIntervalTimer';
import { useSoundPreference } from '../hooks/useSoundPreference';
import { useTimerSounds } from '../hooks/useTimerSounds';
import { useWakeLock } from '../hooks/useWakeLock';
import { createWebAudioSoundPlayer } from '../services/soundPlayer';
import { STAGE_LABELS } from './stageLabels';
import { TimerControls } from './TimerControls';
import { TimerRing } from './TimerRing';
import { TimerSummary } from './TimerSummary';
import '../timer.css';

interface IntervalTimerScreenProps {
  title: string;
  config: IntervalConfig;
  onExit: () => void;
  /** Para continuar un entrenamiento guardado. */
  initialState?: TimerState;
  onStateChange?: (state: TimerState) => void;
}

type PendingConfirmation = 'reset' | 'finish' | null;

/** Pantalla completa de entrenamiento por intervalos. No conoce el módulo de rutinas. */
export function IntervalTimerScreen({ title, config, onExit, initialState, onStateChange }: IntervalTimerScreenProps) {
  const timer = useIntervalTimer(config, { initialState, onStateChange });
  const { state, view } = timer;
  const { soundEnabled, toggleSound } = useSoundPreference();
  const [player] = useState(createWebAudioSoundPlayer);
  const [pendingConfirmation, setPendingConfirmation] = useState<PendingConfirmation>(null);

  useTimerSounds(view, state.completedAll, soundEnabled, player);
  useWakeLock(state.status === 'running');

  if (state.status === 'finished') {
    return (
      <TimerSummary
        title={title}
        config={config}
        completed={getCompletedCounts(timer.schedule, state.positionMs)}
        completedAll={state.completedAll}
        durationMs={state.activeMs}
        onExit={onExit}
      />
    );
  }

  const isIdle = state.status === 'idle';
  const stage = view.stage;
  const overallPercent = Math.round(view.overallProgress * 100);

  // Cada toque en un control es un gesto del usuario: se aprovecha para habilitar
  // el audio en móviles (también tras restaurar un entrenamiento después de recargar).
  const withAudioUnlock = (action: () => void) => () => {
    player.unlock();
    action();
  };
  const handleStart = withAudioUnlock(timer.start);

  const handleToggleSound = () => {
    if (!soundEnabled) player.unlock();
    toggleSound();
  };

  const confirmPending = () => {
    if (pendingConfirmation === 'reset') timer.reset();
    if (pendingConfirmation === 'finish') timer.finish();
    setPendingConfirmation(null);
  };

  return (
    <section className="timer-screen" data-stage={stage?.type}>
      <div className="timer-topbar">
        {isIdle ? (
          <Button variant="ghost" size="sm" icon={ArrowLeft} onClick={onExit}>
            Mis rutinas
          </Button>
        ) : (
          <span />
        )}
        <IconButton
          icon={soundEnabled ? Volume2 : VolumeX}
          label={soundEnabled ? 'Desactivar sonidos' : 'Activar sonidos'}
          onClick={handleToggleSound}
        />
      </div>

      <h1 className="timer-title">{title}</h1>

      <p className="timer-stage" role="status">
        <span className="timer-stage__dot" aria-hidden="true" />
        {stage ? STAGE_LABELS[stage.type] : 'Sin etapas'}
      </p>

      <TimerRing progress={view.stageProgress} stageKey={view.stageIndex}>
        <span className="timer-ring__time" role="timer" aria-label="Tiempo restante de la etapa">
          {formatCountdown(view.stageRemainingMs)}
        </span>
        <span className="timer-ring__caption">
          {state.status === 'paused' ? 'En pausa' : isIdle ? 'Listo para comenzar' : ' '}
        </span>
      </TimerRing>

      <div className="timer-counters">
        <div className="timer-counter">
          <span className="timer-counter__label">Ronda</span>
          <span className="timer-counter__value">
            {stage?.round ?? 0} / {config.rounds}
          </span>
        </div>
        <div className="timer-counter">
          <span className="timer-counter__label">Ciclo</span>
          <span className="timer-counter__value">
            {stage?.cycle ?? 0} / {config.cycles}
          </span>
        </div>
      </div>

      <p className="timer-next">
        Siguiente:{' '}
        {view.nextStage ? (
          <>
            <strong>{STAGE_LABELS[view.nextStage.type]}</strong> · {formatSeconds(view.nextStage.durationMs / 1000)}
          </>
        ) : (
          <strong>Fin del entrenamiento</strong>
        )}
      </p>

      <div className="timer-progress">
        <div className="timer-progress__labels">
          <span>{isIdle ? 'Duración total estimada' : 'Progreso total'}</span>
          <span>
            {isIdle ? formatDuration(view.totalMs) : `${formatElapsed(view.positionMs)} / ${formatDuration(view.totalMs)}`}
          </span>
        </div>
        <div
          className="timer-progress__bar"
          role="progressbar"
          aria-label="Progreso total"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={overallPercent}
        >
          <div className="timer-progress__fill" style={{ width: `${overallPercent}%` }} />
        </div>
      </div>

      <TimerControls
        status={state.status}
        onStart={handleStart}
        onPause={withAudioUnlock(timer.pause)}
        onResume={withAudioUnlock(timer.resume)}
        onSkip={withAudioUnlock(timer.skip)}
        onReset={() => setPendingConfirmation('reset')}
        onFinish={() => setPendingConfirmation('finish')}
      />

      {pendingConfirmation && (
        <ConfirmDialog
          title={pendingConfirmation === 'reset' ? 'Reiniciar entrenamiento' : 'Finalizar entrenamiento'}
          message={
            pendingConfirmation === 'reset'
              ? 'El temporizador volverá al inicio y se perderá el avance actual.'
              : '¿Quieres terminar el entrenamiento ahora? Verás el resumen de lo completado.'
          }
          confirmLabel={pendingConfirmation === 'reset' ? 'Reiniciar' : 'Finalizar'}
          onConfirm={confirmPending}
          onCancel={() => setPendingConfirmation(null)}
        />
      )}
    </section>
  );
}
