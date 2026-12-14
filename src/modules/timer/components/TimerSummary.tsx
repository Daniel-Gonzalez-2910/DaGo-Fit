import { ArrowLeft, Flag, Trophy } from 'lucide-react';
import { Button } from '../../../components/ui';
import { formatDuration, type CompletedCounts, type IntervalConfig } from '../core';

interface TimerSummaryProps {
  title: string;
  config: IntervalConfig;
  completed: CompletedCounts;
  completedAll: boolean;
  durationMs: number;
  onExit: () => void;
}

export function TimerSummary({ title, config, completed, completedAll, durationMs, onExit }: TimerSummaryProps) {
  const Icon = completedAll ? Trophy : Flag;

  return (
    <section className="timer-summary">
      <span className="timer-summary__icon">
        <Icon size={32} aria-hidden="true" />
      </span>
      <h1 className="timer-summary__title">{completedAll ? '¡Rutina completada!' : 'Entrenamiento finalizado'}</h1>
      <p className="timer-summary__routine">{title}</p>

      <dl className="timer-summary__stats">
        <div className="timer-summary__stat">
          <dt>Duración</dt>
          <dd>{formatDuration(durationMs)}</dd>
        </div>
        <div className="timer-summary__stat">
          <dt>Rondas</dt>
          <dd>
            {completed.rounds} de {config.rounds * config.cycles}
          </dd>
        </div>
        <div className="timer-summary__stat">
          <dt>Ciclos</dt>
          <dd>
            {completed.cycles} de {config.cycles}
          </dd>
        </div>
      </dl>

      <p className="timer-summary__message">
        {completedAll
          ? '¡Excelente trabajo! Cada sesión te acerca a tu objetivo.'
          : 'Buen esfuerzo. Lo importante es mantener la constancia.'}
      </p>

      <Button icon={ArrowLeft} onClick={onExit}>
        Volver a mis rutinas
      </Button>
    </section>
  );
}
