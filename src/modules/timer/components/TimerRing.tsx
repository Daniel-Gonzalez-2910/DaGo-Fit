import type { ReactNode } from 'react';

interface TimerRingProps {
  /** Fracción transcurrida de la etapa (0 = anillo completo, 1 = vacío). */
  progress: number;
  /** Cambia en cada etapa para reiniciar el anillo sin animación de retroceso. */
  stageKey: number;
  children: ReactNode;
}

const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function TimerRing({ progress, stageKey, children }: TimerRingProps) {
  const clamped = Math.min(Math.max(progress, 0), 1);

  return (
    <div className="timer-ring">
      <svg viewBox="0 0 200 200" aria-hidden="true">
        <circle className="timer-ring__track" cx="100" cy="100" r={RADIUS} fill="none" strokeWidth="10" />
        <circle
          key={stageKey}
          className="timer-ring__progress"
          cx="100"
          cy="100"
          r={RADIUS}
          fill="none"
          strokeWidth="10"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * clamped}
        />
      </svg>
      <div className="timer-ring__center">{children}</div>
    </div>
  );
}
