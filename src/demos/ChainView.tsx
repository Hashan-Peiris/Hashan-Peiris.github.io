import { useEffect, useState } from 'react';
import { AtomPaint } from './AtomPaint';
import { sites } from './chain';

function spring(a: number, b: number) {
  const step = (b - a) / 12;
  return Array.from({ length: 13 }, (_, i) =>
    `${a + step * i},${i < 2 || i > 10 ? 64 : i % 2 ? 55 : 73}`
  ).join(' ');
}

interface ChainProps {
  site: number;
  mass: number;
  shape: number[];
  animation: { start: number; frequency: number } | null;
  clock: () => number;
  silent: boolean;
  onSelect: (i: number) => void;
}

export function ChainView({ site, mass, shape, animation, clock, silent, onSelect }: ChainProps) {
  const [phase, setPhase] = useState(1);
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame: number;
    function animate() {
      // A silent preview is an explicit request for motion. Audio alone respects reduced motion.
      if (!animation || (reduced.matches && !silent)) {
        setPhase(1);
        return;
      }
      setPhase(Math.cos(2 * Math.PI * animation.frequency * (clock() - animation.start) / 250));
      frame = requestAnimationFrame(animate);
    }
    function restart() {
      cancelAnimationFrame(frame);
      animate();
    }
    reduced.addEventListener('change', restart);
    animate();
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener('change', restart);
    };
  }, [animation, clock, silent]);

  const positions = [30, ...shape.map((v, i) => 130 + i * 100 + v * 20 * phase), 930];
  return (
    <div className="relative mt-3 rounded-xl border border-border/70 bg-background/50 pb-8 pt-2">
      <svg viewBox="0 0 960 128" className="w-full" aria-hidden>
        <AtomPaint id="mass" />
        <path d="M30 25v78 M930 25v78" stroke="currentColor" strokeWidth="7" opacity=".6" />
        {positions.slice(1).map((x, i) => (
          <polyline key={i} points={spring(positions[i], x)} stroke="currentColor" strokeWidth="2.6"
            strokeOpacity=".55" strokeLinejoin="round" fill="none" />
        ))}
        {sites.map(i => (
          <g key={i}>
            <path d={`M${130 + i * 100} 15v98`} stroke="currentColor" strokeDasharray="4 6" opacity=".35" strokeWidth="2" />
            <circle cx={positions[i + 1]} cy="64" r={18 * Math.cbrt(i === site ? mass : 1)}
              fill={`url(#mass${i === site ? 'primary' : 'crystal-blue'})`} />
          </g>
        ))}
      </svg>
      <div role="group" aria-label="Choose an atom" className="absolute inset-y-0 left-[8.333%] right-[8.333%] grid grid-cols-8">
        {sites.map(i => (
          <button type="button" key={i} onClick={() => onSelect(i)} aria-label={`Atom ${i + 1}`}
            aria-pressed={site === i} className="flex items-end justify-center rounded-md pb-2 text-sm text-muted-foreground hover:bg-primary/10 hover:text-primary aria-pressed:font-semibold aria-pressed:text-primary">
            {i + 1}
          </button>
        ))}
      </div>
    </div>
  );
}
