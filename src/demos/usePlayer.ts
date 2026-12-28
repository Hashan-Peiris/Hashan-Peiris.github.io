import { useCallback, useEffect, useRef, useState } from 'react';
import { hz, original, sites, type Mode } from './chain';

type Playback = 'pair' | 'scale' | 'silent';
interface Note {
  start: number;
  index: number;
  before: boolean;
  frequency: number;
}

function tone(ctx: AudioContext, note: Note, duration: number) {
  const osc = ctx.createOscillator();
  const volume = ctx.createGain();
  const t = note.start;
  osc.frequency.value = note.frequency;
  volume.gain.setValueAtTime(0, t);
  volume.gain.linearRampToValueAtTime(0.065, t + 0.025);
  volume.gain.setValueAtTime(0.065, t + duration * 0.7);
  volume.gain.linearRampToValueAtTime(0, t + duration - 0.025);
  osc.connect(volume);
  volume.connect(ctx.destination);
  osc.onended = () => {
    osc.disconnect();
    volume.disconnect();
  };
  osc.start(t);
  osc.stop(t + duration);
  return () => {
    const now = ctx.currentTime;
    volume.gain.cancelScheduledValues(now);
    volume.gain.setTargetAtTime(0, now, 0.008);
    osc.stop(now + 0.035);
  };
}

export function usePlayer(modes: Mode[], mode: number) {
  const context = useRef<AudioContext>();
  const frame = useRef(0);
  const cancel = useRef<(() => void)[]>([]);
  const generation = useRef(0);
  const [current, setCurrent] = useState<Note | null>(null);
  const [kind, setKind] = useState<Playback | null>(null);
  const [error, setError] = useState('');

  const stop = useCallback(() => {
    generation.current++;
    cancelAnimationFrame(frame.current);
    cancel.current.forEach(silence => silence());
    cancel.current = [];
    setCurrent(null);
    setKind(null);
    setError('');
  }, []);

  useEffect(() => {
    const onHide = () => { if (document.hidden) stop(); };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', stop);
    return () => {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', stop);
      stop();
      void context.current?.close();
    };
  }, [stop]);

  async function play(type: Playback) {
    stop();
    const run = generation.current;
    setKind(type);
    try {
      const audible = type !== 'silent';
      const indices = type === 'scale' ? sites : [mode];
      const duration = type === 'scale' ? 0.48 : audible ? 1.8 : 5;
      if (audible) {
        context.current ??= new AudioContext();
        if (context.current.state !== 'running') await context.current.resume();
      }
      if (run !== generation.current) return;
      const clock = () => audible ? context.current!.currentTime : performance.now() / 1000;
      const start = clock() + 0.04;
      const notes = (audible ? [true, false] : [false]).flatMap((before, pass) =>
        indices.map((index, k) => ({
          start: start + pass * (duration * indices.length + 0.28) + k * duration,
          index, before, frequency: hz((before ? original : modes)[index]),
        }))
      );
      if (audible) {
        for (const note of notes) cancel.current.push(tone(context.current!, note, duration));
      }
      let prior: Note | null = null;
      const tick = () => {
        if (run !== generation.current) return;
        const now = clock();
        if (now >= notes[notes.length - 1].start + duration) return stop();
        const active = notes.find(note => now >= note.start && now < note.start + duration) ?? null;
        if (active !== prior) {
          setCurrent(active);
          prior = active;
        }
        frame.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      if (run !== generation.current) return;
      stop();
      setError('Audio is unavailable. You can still watch the motion or compare the frequencies.');
    }
  }

  const clock = useCallback(() =>
    kind === 'silent' ? performance.now() / 1000 : context.current?.currentTime ?? 0, [kind]);
  return { current, kind, error, play, stop, clock };
}
