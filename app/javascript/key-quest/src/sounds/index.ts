import dingSoundAudio from 'assets/ding.wav';
import fizzleSoundAudio from 'assets/fizzle.wav';

type AudioContextConstructor = typeof AudioContext;
const POWER_EFFECT_GAIN = 0.3;
const PULSE_EFFECT_GAIN = 0.45;
const MISTYPE_EFFECT_GAIN = 0.16;

let sharedAudioContext: AudioContext | null = null;

const getAudioContext = () => {
  const AudioContextClass =
    window.AudioContext ||
    (window as Window & { webkitAudioContext?: AudioContextConstructor })
      .webkitAudioContext;

  if (!AudioContextClass) return null;
  sharedAudioContext ||= new AudioContextClass();
  return sharedAudioContext;
};

const playSweep = (
  volume: GLfloat,
  startFrequency: number,
  endFrequency: number,
  duration: number,
  type: OscillatorType,
  gainMultiplier = POWER_EFFECT_GAIN
) => {
  const context = getAudioContext();
  if (!context) return;
  if (context.state === 'suspended') void context.resume();

  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, now + duration);
  gain.gain.setValueAtTime(Math.max(volume * gainMultiplier, 0.0001), now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + duration);
};

export const dingSound = (volume: GLfloat) => {
  const dingSound = new Audio(dingSoundAudio);
  dingSound.volume = volume;
  dingSound.play();
};

export const fizzleSound = (volume: GLfloat) => {
  const fizzleSound = new Audio(fizzleSoundAudio);
  fizzleSound.volume = volume;
  fizzleSound.play();
};

export const pulseSound = (volume: GLfloat) =>
  playSweep(volume, 280, 65, 0.65, 'sine', PULSE_EFFECT_GAIN);

export const freezeSound = (volume: GLfloat) =>
  playSweep(volume, 440, 1320, 0.45, 'triangle');

export const thawSound = (volume: GLfloat) =>
  playSweep(volume, 880, 180, 0.7, 'sine');

export const mistypeSound = (volume: GLfloat) =>
  playSweep(volume, 180, 110, 0.12, 'square', MISTYPE_EFFECT_GAIN);

export const surgeIncomingSound = (volume: GLfloat) => {
  playSweep(volume, 220, 440, 0.35, 'triangle', POWER_EFFECT_GAIN);
  window.setTimeout(
    () => playSweep(volume, 260, 520, 0.35, 'triangle', POWER_EFFECT_GAIN),
    420
  );
};

export const surgeSound = (volume: GLfloat) =>
  playSweep(volume, 110, 880, 0.8, 'sawtooth', POWER_EFFECT_GAIN);
