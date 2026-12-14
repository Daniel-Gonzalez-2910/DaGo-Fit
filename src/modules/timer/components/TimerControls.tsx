import { Pause, Play, RotateCcw, SkipForward, Square, type LucideIcon } from 'lucide-react';
import { Button } from '../../../components/ui';
import { classNames } from '../../../utils/classNames';
import type { TimerStatus } from '../core';

interface TimerControlsProps {
  status: TimerStatus;
  onStart: () => void;
  onPause: () => void;
  onResume: () => void;
  onReset: () => void;
  onSkip: () => void;
  onFinish: () => void;
}

interface ControlButtonProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  main?: boolean;
}

function ControlButton({ icon: Icon, label, onClick, main }: ControlButtonProps) {
  return (
    <button type="button" className={classNames('timer-control', main && 'timer-control--main')} onClick={onClick}>
      <span className="timer-control__icon">
        <Icon size={main ? 32 : 22} aria-hidden="true" />
      </span>
      <span className="timer-control__label">{label}</span>
    </button>
  );
}

export function TimerControls({ status, onStart, onPause, onResume, onReset, onSkip, onFinish }: TimerControlsProps) {
  if (status === 'idle') {
    return (
      <div className="timer-controls">
        <Button icon={Play} className="timer-start" onClick={onStart}>
          Iniciar
        </Button>
      </div>
    );
  }

  const isRunning = status === 'running';

  return (
    <div className="timer-controls">
      <div className="timer-controls__row">
        <ControlButton icon={RotateCcw} label="Reiniciar" onClick={onReset} />
        <ControlButton
          icon={isRunning ? Pause : Play}
          label={isRunning ? 'Pausar' : 'Reanudar'}
          onClick={isRunning ? onPause : onResume}
          main
        />
        <ControlButton icon={SkipForward} label="Saltar" onClick={onSkip} />
      </div>
      <Button variant="ghost" size="sm" icon={Square} onClick={onFinish}>
        Finalizar entrenamiento
      </Button>
    </div>
  );
}
