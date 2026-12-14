export type TimerSound = 'countdown' | 'work' | 'rest' | 'finish';

/** Contrato de reproducción de sonidos; en la app móvil se implementará con audio nativo. */
export interface SoundPlayer {
  /** Debe llamarse desde un gesto del usuario (clic) para que los móviles permitan el audio. */
  unlock(): void;
  play(sound: TimerSound): void;
}

interface Note {
  frequency: number;
  /** Segundos desde el inicio del sonido. */
  at: number;
  duration: number;
}

const SOUNDS: Record<TimerSound, Note[]> = {
  // Pitido corto para los últimos 3 segundos.
  countdown: [{ frequency: 880, at: 0, duration: 0.18 }],
  // Dos tonos ascendentes: ¡a trabajar!
  work: [
    { frequency: 660, at: 0, duration: 0.14 },
    { frequency: 990, at: 0.16, duration: 0.32 },
  ],
  // Dos tonos descendentes: descanso.
  rest: [
    { frequency: 880, at: 0, duration: 0.14 },
    { frequency: 587, at: 0.16, duration: 0.32 },
  ],
  // Arpegio de Do mayor: rutina completada.
  finish: [523.25, 659.25, 783.99, 1046.5].map((frequency, index) => ({
    frequency,
    at: index * 0.15,
    duration: index === 3 ? 0.55 : 0.14,
  })),
};

function getAudioContextConstructor(): typeof AudioContext | undefined {
  if (typeof window === 'undefined') return undefined;
  return (
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  );
}

/**
 * Sonidos generados con Web Audio API: sin archivos ni dependencias externas.
 *
 * Volumen: se usa onda cuadrada (sus armónicos caen en el rango donde el oído es
 * más sensible y los altavoces de celular rinden mejor, por lo que suena mucho más
 * fuerte que una senoidal) y un compresor de salida que permite un volumen alto
 * sin distorsión por saturación.
 */
export function createWebAudioSoundPlayer(volume = 0.8, waveform: OscillatorType = 'square'): SoundPlayer {
  let context: AudioContext | null = null;
  let output: AudioNode | null = null;

  const getContext = (): AudioContext | null => {
    if (context) return context;
    const AudioContextConstructor = getAudioContextConstructor();
    if (!AudioContextConstructor) return null;
    try {
      context = new AudioContextConstructor();
      const compressor = context.createDynamicsCompressor();
      compressor.threshold.value = -12;
      compressor.knee.value = 6;
      compressor.ratio.value = 8;
      compressor.attack.value = 0.002;
      compressor.release.value = 0.1;
      compressor.connect(context.destination);
      output = compressor;
    } catch {
      return null;
    }
    return context;
  };

  const resumeIfSuspended = (ctx: AudioContext) => {
    if (ctx.state === 'suspended') ctx.resume().catch(() => undefined);
  };

  return {
    unlock() {
      const ctx = getContext();
      if (ctx) resumeIfSuspended(ctx);
    },

    play(sound) {
      const ctx = getContext();
      if (!ctx || !output) return;
      resumeIfSuspended(ctx);

      const startAt = ctx.currentTime + 0.01;
      for (const note of SOUNDS[sound]) {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        const noteStart = startAt + note.at;
        const noteEnd = noteStart + note.duration;

        oscillator.type = waveform;
        oscillator.frequency.value = note.frequency;
        // Envolvente corta para evitar chasquidos.
        gain.gain.setValueAtTime(0.0001, noteStart);
        gain.gain.exponentialRampToValueAtTime(volume, noteStart + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.0001, noteEnd);

        oscillator.connect(gain).connect(output);
        oscillator.start(noteStart);
        oscillator.stop(noteEnd + 0.02);
      }
    },
  };
}
