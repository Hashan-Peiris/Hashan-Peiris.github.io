import { useEffect, useMemo, useState } from 'react';
import { AudioLines, Play, Square, VolumeX } from 'lucide-react';
import { DemoLayout } from './DemoLayout';
import { ChainView } from './ChainView';
import { biggestShift, hz, original, shift, sites, solve } from './chain';
import { usePlayer } from './usePlayer';

export function Instrument() {
  const [site, setSite] = useState(3);
  const [mass, setMass] = useState(3);
  const [mode, setMode] = useState(0);
  const modes = useMemo(() => solve(site, mass), [site, mass]);
  const { current, kind, error, play, stop, clock } = usePlayer(modes, mode);
  const active = current?.index ?? mode;
  const diff = shift(modes[active], active);
  const same = Math.abs(diff) < 1e-6;
  const before = current?.before;
  const node = Math.abs(original[active].shape[site]) < 1e-7;

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.altKey || event.metaKey || event.repeat) return;
      if (event.key === 'Escape') stop();
      if (/^[1-8]$/.test(event.key) && !(event.target instanceof HTMLInputElement)) {
        stop();
        setMode(Number(event.key) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [stop]);

  return (
    <DemoLayout
      title="Crystal Keys"
      icon={AudioLines}
      intro="Eight atoms, eight notes. Tap an atom and change its mass to hear how the chain vibrates."
      next={{ href: '/demos/one-more-calculation/', title: 'One More Calculation' }}
    >
      <section className="demo-panel" aria-label="Vibrating chain">
        <div className="flex flex-wrap items-center justify-between gap-2" aria-live="polite">
          <h2 className="text-xl font-semibold sm:text-2xl">
            Note {active + 1}
            <span className="ml-3 font-sans text-base font-medium tabular-nums sm:text-xl">
              <span className={before ? 'text-primary' : ''}>{hz(original[active]).toFixed(1)}</span>
              <span className="px-2 text-muted-foreground">→</span>
              <span className={!before ? 'text-primary' : ''}>{hz(modes[active]).toFixed(1)} Hz</span>
            </span>
          </h2>
          <span className="rounded-full bg-primary/10 px-3 py-1.5 text-sm font-medium text-primary">
            {same ? 'Same pitch' : Math.abs(diff).toFixed(Math.abs(diff) < 0.1 ? 2 : 1) + (diff > 0 ? '% higher' : '% lower')}
          </span>
        </div>
        <p className="mt-5 text-sm font-medium">Choose an atom to change</p>
        <ChainView site={before ? -1 : site} mass={mass} shape={(before ? original : modes)[active].shape}
          animation={current} clock={clock} silent={kind === 'silent'} onSelect={i => { stop(); setSite(i); }} />
        <div className="my-3 grid grid-cols-[1fr_auto] items-center gap-x-5 text-sm sm:grid-cols-[auto_1fr_auto]">
          <label htmlFor="mass" className="font-medium">Atom {site + 1} mass <span className="ml-1 text-primary">{mass.toFixed(1)}×</span></label>
          <input type="range" id="mass" min="0.5" max="5" step="0.5" value={mass}
            aria-valuetext={mass + ' times the standard mass'}
            onChange={event => { stop(); setMass(Number(event.target.value)); }}
            className="col-span-2 row-start-2 h-8 w-full cursor-pointer accent-primary sm:col-span-1 sm:row-start-auto" />
          <button className="rounded-full bg-secondary px-3 py-2 text-xs font-medium hover:text-primary" onClick={() => { stop(); setMass(1); }}>Reset mass</button>
        </div>
        <p className="mb-2 text-sm font-medium">Choose a note for the whole chain</p>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-8" role="group" aria-label="Vibration modes">
          {modes.map((m, i) => (
            <button key={i} onClick={() => { stop(); setMode(i); }} aria-pressed={active === i}
              aria-label={`Note ${i + 1}, ${hz(m).toFixed(1)} hertz`}
              className="rounded-lg border border-border bg-background/40 px-1 py-2 text-sm font-semibold transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary/10 aria-pressed:text-primary sm:py-3">
              {i + 1}
              <span className="mt-1 block text-xs font-normal tabular-nums">
                {hz(m).toFixed(1)} <span className="block min-[360px]:inline">Hz</span>
              </span>
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button className="demo-action" onClick={() => kind ? stop() : play('pair')}>
            {kind ? <Square size={16} aria-hidden /> : <Play size={16} aria-hidden />}
            {kind ? 'Stop' : 'Hear before & after'}
          </button>
          {kind ? (
            <span className="px-2 text-sm" role="status">
              {current && `${kind === 'silent' ? 'Silent' : before ? 'Original' : 'Changed'} · ${current.frequency.toFixed(1)} Hz`}
            </span>
          ) : (
            <>
              <button className="demo-alt" onClick={() => play('silent')}><VolumeX size={16} aria-hidden /> Watch silently</button>
              <button className="demo-alt" onClick={() => play('scale')}>Hear all eight</button>
            </>
          )}
        </div>
        {error && <p className="mt-3 text-sm" role="alert">{error}</p>}
        <div className="mt-5 border-t border-border pt-4 text-sm leading-relaxed">
          <p className="text-foreground/80">
            {mass === 1 ? 'All the masses are equal. Move the slider to change one atom.'
              : node ? `Atom ${site + 1} stays still for note ${active + 1}. Changing its mass leaves this note unchanged.`
              : `Watch atom ${site + 1} move around its dashed line. Try changing the mass of an atom that barely moves.`}
          </p>
          <div className="mt-2 flex flex-wrap gap-x-6 font-medium text-primary">
            <button className="py-1 hover:underline" onClick={() => { stop(); setSite(5); setMass(3); setMode(2); }}>Find an unchanged note</button>
            {mass !== 1 && <button className="py-1 hover:underline" onClick={() => { stop(); setMode(biggestShift(modes)); }}>Find the biggest pitch change</button>}
          </div>
        </div>
      </section>
      <details className="demo-explainer">
        <summary>How the chain makes music</summary>
        <p>
          Identical springs connect the atoms between fixed ends. Each note corresponds to a vibration pattern called a normal mode.
          The biggest pitch change compares percentage shifts across all eight modes. The gold atom marks the site you control.
          The motion is enlarged and slowed 250 times relative to the audio.
        </p>
        <p className="mt-2">
          The simulation solves K u = ω² M u in reduced units. The lowest original frequency maps to
          110 Hz, and all other notes keep their frequency ratios. These are audible analogues of
          crystal vibrations. Use keys 1–8 to select a mode and Escape to stop.
        </p>
        <table>
          <caption className="sr-only">Original and changed angular frequencies and audible pitches</caption>
          <thead><tr><th>Mode</th><th>Original ω</th><th>New ω</th><th>New Hz</th></tr></thead>
          <tbody>
            {modes.map((m, i) => (
              <tr key={i}><th scope="row">{i + 1}</th><td>{original[i].omega.toFixed(4)}</td>
                <td>{m.omega.toFixed(4)}</td><td>{hz(m).toFixed(1)}</td></tr>
            ))}
          </tbody>
        </table>
      </details>
    </DemoLayout>
  );
}
