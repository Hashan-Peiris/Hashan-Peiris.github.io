import { useRef, useState } from 'react';
import { ArrowRightLeft, RotateCcw } from 'lucide-react';
import { AtomPaint } from './AtomPaint';

const names = ['A', 'B', 'C', 'D', 'E', 'F'];
const predictions = [[6, 14, 21, 36, 49, 56], [28, 14, 7, 46, 59, 68]];
const examples = [[30, 14, 9, 36, 49, 56], [4, 14, 19, 46, 59, 68]];
const lowest = (values: number[]) => values.indexOf(Math.min(...values));
const favorites = predictions.map(lowest);
const meanError = (model: number[], values: number[]) =>
  values.reduce((sum, value, i) => sum + Math.abs(value - model[i]), 0) / values.length;

// Eight sites in the same cell, shown from back to front. Only the arrangement changes.
const sites = [[58, 12], [22, 26], [96, 30], [60, 44], [58, 72], [22, 86], [96, 90], [60, 104]];
const arrangements = ['11110000', '10010110', '10100101'];

function Crystal({ index }: { index: number }) {
  const id = names[index];
  return (
    <svg viewBox="0 0 120 116" className="mx-auto my-2 w-20 max-w-full sm:my-4 sm:w-28" aria-hidden>
      <AtomPaint id={id} />
      <path d="M58 12 22 26 60 44 96 30Z M58 72 22 86 60 104 96 90Z M58 12V72 M22 26V86 M60 44V104 M96 30V90"
        fill="none" stroke="currentColor" strokeOpacity=".43" strokeWidth="2.5" />
      {sites.map(([cx, cy], i) => (
        <circle key={i} cx={cx} cy={cy} r={10} fill={`url(#${id}${arrangements[index][i] === '1' ? 'primary' : 'crystal-blue'})`} />
      ))}
    </svg>
  );
}

function clue(checked: number, values: number[]) {
  const value = values[checked];
  const [first, second] = predictions.map(model => Math.abs(model[checked] - value));
  const context = first === second
    ? 'Both models predicted this value, so the check doesn’t tell them apart.'
    : `Model ${first < second ? 1 : 2} was closer on this crystal.`;
  return `You calculated ${value} meV/atom for ${names[checked]}. ${context}`;
}

function AllEnergies({ values }: { values?: number[] }) {
  return (
    <details className="demo-explainer">
      <summary>See the numbers for all six crystals</summary>
      <p>
        Each structure arranges the same atoms differently. Both models predict higher energies for D, E and F,
        so you choose among A, B and C. All energies use the same baseline.
        A check simulates a density functional theory (DFT) calculation. One result alone can’t tell
        you which model will be more accurate on other materials.
      </p>
      <table>
        <caption className="text-left text-muted-foreground">Energy in millielectronvolts per atom (meV/atom)</caption>
        <thead>
          <tr><th scope="col">Crystal</th><th scope="col">Model 1</th><th scope="col">Model 2</th>
            {values && <th scope="col">Actual</th>}</tr>
        </thead>
        <tbody>
          {names.map((name, i) => (
            <tr key={name} className={values && i === lowest(values) ? 'text-primary' : ''}>
              <th scope="row">{name}</th><td>{predictions[0][i]}</td><td>{predictions[1][i]}</td>
              {values && <td>{values[i]}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      {values && (
        <div className="mt-4 space-y-2">
          <p>Mean absolute error is the average distance between predictions and actual energies.</p>
          {predictions.map((model, i) => (
            <p key={i} className="tabular-nums">
              Model {i + 1} · ({model.map((p, j) => Math.abs(p - values[j])).join(' + ')}) ÷ 6 = {meanError(model, values)} meV/atom
            </p>
          ))}
        </div>
      )}
    </details>
  );
}

export function Calculation() {
  const [checked, setChecked] = useState<number | null>(null);
  const [pick, setPick] = useState<number | null>(null);
  const [other, setOther] = useState(false);
  const panel = useRef<HTMLElement>(null);
  const result = pick !== null;
  const values = examples[Number(other)];
  const winner = lowest(values);
  const loss = result ? values[pick] - values[winner] : 0;
  const rightModel = favorites.indexOf(winner);
  const wrongModel = 1 - rightModel;
  const action = checked === null ? 'Check' : 'Pick';

  function focusQuestion() {
    panel.current?.focus({ preventScroll: true });
    if (panel.current && panel.current.getBoundingClientRect().top < 0) {
      panel.current.scrollIntoView({ block: 'start' });
    }
  }

  function advance(index: number) {
    if (checked === null) setChecked(index);
    else setPick(index);
    focusQuestion();
  }

  function restart() {
    setChecked(null);
    setPick(null);
    setOther(false);
    focusQuestion();
  }

  return (
    <>
      <section ref={panel} tabIndex={-1} aria-labelledby="question" className="demo-panel scroll-mt-4 outline-none">
        <div aria-live="polite" aria-atomic="true">
          <p className="mb-1 text-sm font-medium text-primary">
            {result ? (other ? 'Second example · same predictions, new energies' : 'Your result') : (checked === null ? 'Step 1 of 2' : 'Step 2 of 2')}
          </p>
          <h2 id="question" className="text-2xl font-semibold sm:text-3xl">
            {!result && (checked === null ? 'You can check one crystal. Which one?' : 'Which has the lowest energy?')}
            {result && (other ? `Now ${names[winner]} has the lowest energy.` :
              loss === 0 ? `You found it. ${names[winner]} has the lowest energy.` :
                `${names[winner]} wins. Your pick, ${names[pick]}, is ${loss} meV/atom higher.`)}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-foreground/80 sm:text-base">
            {checked === null && 'Model 1 favors A. Model 2 favors C. Both predict 14 for B.'}
            {checked !== null && !result && clue(checked, values)}
            {result && `Both models have the same average error of ${meanError(predictions[0], values)} meV/atom. Only Model ${rightModel + 1} picks the winner.`}
          </p>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2 sm:gap-4">
          {names.slice(0, 3).map((name, i) => {
            const highlight = result ? winner === i : checked === i;
            const content = (
              <>
                <span className="font-display text-2xl font-bold">{name}</span>
                {checked === i && !result ? (
                  <span className="mx-auto my-2 flex aspect-[120/116] w-20 max-w-full flex-col items-center justify-center text-primary sm:my-4 sm:w-28">
                    <span className="text-xs sm:text-sm">Calculated</span>
                    <strong className="text-3xl sm:text-4xl">{values[i]}</strong>
                  </span>
                ) : <Crystal index={i} />}
                {result ? (
                  <>
                    <span className="block text-2xl font-semibold tabular-nums">{values[i]}</span>
                    <span className="block min-h-5 text-xs sm:text-sm">
                      {winner === i ? 'Lowest' : !other && pick === i ? 'Your pick' : ''}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="mx-auto block max-w-32 space-y-1 text-xs tabular-nums sm:text-sm">
                      {predictions.map((model, j) => (
                        <span key={j} className="flex flex-col justify-between min-[360px]:flex-row">
                          <span className="text-foreground/70">Model {j + 1}</span>
                          <strong className={favorites[j] === i ? 'text-primary' : ''}>{model[i]}</strong>
                        </span>
                      ))}
                    </span>
                    <span className="mx-auto mt-4 block max-w-36 rounded-full bg-primary py-2.5 text-sm font-semibold text-primary-foreground group-hover:bg-primary/90">
                      {action} {name}
                    </span>
                  </>
                )}
              </>
            );
            const style = `rounded-xl border py-3 px-1.5 text-center sm:p-5 ${highlight ? 'border-primary/70 bg-primary/10' : 'border-border bg-background/40'}`;
            return result
              ? <div key={name} className={style}>{content}</div>
              : <button key={name} type="button"
                  aria-label={`${action} ${name}. ${checked === i ? 'Calculated ' + values[i] + '. ' : ''}Model 1 predicts ${predictions[0][i]}, Model 2 predicts ${predictions[1][i]}.`}
                  className={style + ' group transition-colors hover:border-primary'} onClick={() => advance(i)}>{content}</button>;
          })}
        </div>
        <p className="mt-3 text-center text-xs leading-relaxed text-muted-foreground sm:text-sm">
          {result ? 'Calculated' : 'Predicted'} energies · meV/atom · Synthetic data
        </p>
        {result && (
          <div className="mt-5 border-t border-border pt-5">
            <p className="leading-relaxed text-foreground/90">
              Model {wrongModel + 1} underestimated the energy of {names[favorites[wrongModel]]} and overestimated the energy of {names[winner]}.
              Model {rightModel + 1} made its biggest errors on the three crystals already ruled out.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <button className="demo-action" onClick={() => { setOther(!other); focusQuestion(); }}>
                <ArrowRightLeft size={16} aria-hidden />{other ? 'Back to your result' : 'What if Model 1 picked the winner?'}
              </button>
              <button className="demo-alt" onClick={restart}><RotateCcw size={16} aria-hidden /> Play again</button>
            </div>
          </div>
        )}
      </section>
      <AllEnergies values={result ? values : undefined} />
    </>
  );
}
