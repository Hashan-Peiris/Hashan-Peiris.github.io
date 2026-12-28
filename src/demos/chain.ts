export const sites = Array.from({ length: 8 }, (_, i) => i);
export interface Mode { omega: number; shape: number[] }

// A fixed end on each side gives diagonal 2 even at the first and last sites.
// Diagonalize M^(-1/2) K M^(-1/2) by Jacobi rotations. All springs have k = 1.
export function solve(site: number, mass: number): Mode[] {
  const masses = sites.map(i => i === site ? mass : 1);
  const a = sites.map(i => sites.map(j => {
    const stiffness = i === j ? 2 : Math.abs(i - j) === 1 ? -1 : 0;
    return stiffness / Math.sqrt(masses[i] * masses[j]);
  }));
  const vectors = sites.map(i => sites.map(j => Number(i === j)));

  for (let n = 0; n < 300; n++) {
    let p = 0, q = 1, max = 0;
    for (const i of sites) {
      for (let j = i + 1; j < sites.length; j++) {
        if (Math.abs(a[i][j]) > max) {
          p = i;
          q = j;
          max = Math.abs(a[i][j]);
        }
      }
    }
    if (max < 1e-13) break;
    const pp = a[p][p], qq = a[q][q], pq = a[p][q];
    const angle = 0.5 * Math.atan2(2 * pq, qq - pp);
    const c = Math.cos(angle), s = Math.sin(angle);
    for (const i of sites) {
      if (i !== p && i !== q) {
        const ip = a[i][p], iq = a[i][q];
        a[i][p] = a[p][i] = c * ip - s * iq;
        a[i][q] = a[q][i] = s * ip + c * iq;
      }
      const vp = vectors[i][p], vq = vectors[i][q];
      vectors[i][p] = c * vp - s * vq;
      vectors[i][q] = s * vp + c * vq;
    }
    a[p][p] = c * c * pp + s * s * qq - 2 * s * c * pq;
    a[q][q] = s * s * pp + c * c * qq + 2 * s * c * pq;
    a[p][q] = a[q][p] = 0;
  }

  // Transform back to displacements. Give each mode unit peak amplitude for display.
  return sites.map(i => {
    const raw = sites.map(j => vectors[j][i] / Math.sqrt(masses[j]));
    const norm = Math.max(...raw.map(Math.abs)) * Math.sign(raw[0] || 1);
    return { omega: Math.sqrt(a[i][i]), shape: raw.map(x => x / norm) };
  }).sort((x, y) => x.omega - y.omega);
}

export const original = solve(-1, 1);
export const hz = (mode: Mode) => 110 * mode.omega / original[0].omega;
export const shift = (mode: Mode, index: number) => (mode.omega / original[index].omega - 1) * 100;

export function biggestShift(modes: Mode[]) {
  const sizes = modes.map((mode, i) => Math.abs(shift(mode, i)));
  return sizes.indexOf(Math.max(...sizes));
}
