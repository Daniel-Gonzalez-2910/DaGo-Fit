// API pública del módulo de temporizador por intervalos.
// La lógica pura está en ./core; aquí se añade la capa visual para la web.
export * from './core';
export { IntervalTimerScreen } from './components/IntervalTimerScreen';
export { createWebAudioSoundPlayer, type SoundPlayer, type TimerSound } from './services/soundPlayer';
export {
  clearTimerSession,
  loadTimerSession,
  saveTimerSession,
  type TimerSession,
} from './services/timerSessionStorage';
