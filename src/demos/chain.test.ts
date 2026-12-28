import { expect, it } from 'vitest';
import { biggestShift, hz, original, shift, sites, solve } from './chain';

it('matches all eight fixed-end modes of a uniform chain', () => {
  expect(hz(original[0])).toBeCloseTo(110);
  for (const i of sites) {
    expect(original[i].omega).toBeCloseTo(2 * Math.sin((i + 1) * Math.PI / 18), 10);
  }
});

it('satisfies the equations of motion at every slider setting and site', () => {
  for (const site of sites) {
    for (let mass = 0.5; mass <= 5; mass += 0.5) {
      const modes = solve(site, mass);
      expect(modes).toHaveLength(8);
      let last = 0;
      for (const { omega, shape } of modes) {
        expect(omega).toBeGreaterThan(last);
        last = omega;
        for (const i of sites) {
          const restoring = 2 * shape[i] - (shape[i - 1] ?? 0) - (shape[i + 1] ?? 0);
          const inertia = (i === site ? mass : 1) * omega ** 2 * shape[i];
          expect(restoring).toBeCloseTo(inertia, 9);
        }
      }
    }
  }
});

it('finds both an unchanged mode and the largest relative shift', () => {
  const changed = solve(5, 3);
  expect(changed[2].shape[5]).toBeCloseTo(0, 10);
  expect(shift(changed[2], 2)).toBeCloseTo(0, 10);
  const biggest = biggestShift(changed);
  for (const i of sites) {
    expect(Math.abs(shift(changed[biggest], biggest))).toBeGreaterThanOrEqual(Math.abs(shift(changed[i], i)));
  }
  expect(hz(solve(3, 3)[0])).toBeCloseTo(90.8, 1);
});
