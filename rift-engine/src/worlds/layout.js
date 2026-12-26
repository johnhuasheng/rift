import { rng } from '../core/noise.js';
/** Both universes are grown from this one street plan — world B is literally world A, ended. */
export const ROAD = 9, FRONT = 15.5, BLOCK = 70, CROSS_HW = 8, KMIN = -5, KMAX = 3;
export const crossDist = (z) => Math.abs((((z % BLOCK) + BLOCK) % BLOCK) - BLOCK / 2);
export function makeLots() {
  const R = rng(20770), lots = [];
  for (let k = KMIN; k <= KMAX; k++) for (const s of [-1, 1]) {
    const zc = k * BLOCK, L = 54; let z = zc - L / 2; const parts = R() < .45 ? [.36, .30, .34] : [.52, .48];
    for (const p of parts) { const d = p * L - .6, w = 20 + R() * 5; lots.push({ row: 1, k, s, x: s * (FRONT + w / 2), z: z + d / 2 + .3, w, d, h: 20 + Math.pow(R(), 1.3) * 44, seed: (R() * 1e6) | 0, type: R() }); z += p * L; }
    z = zc - L / 2; const pb = R() < .5 ? [1] : [.5, .5];
    for (const p of pb) { const d = p * L - 3, w = 27 + R() * 9; lots.push({ row: 2, k, s, x: s * (45 + w / 2), z: z + p * L / 2, w, d: Math.min(d, 40), h: 85 + Math.pow(R(), 1.2) * 150, seed: (R() * 1e6) | 0, type: R() }); z += p * L; }
  }
  return lots;
}
export function resolveCollision(lots, p, r, inset = 0) {
  for (const b of lots) { if (p.y > b.ch) continue; const hx = b.w / 2 - inset + r, hz = b.d / 2 - inset + r, dx = p.x - b.x, dz = p.z - b.z; if (Math.abs(dx) < hx && Math.abs(dz) < hz) { if (hx - Math.abs(dx) < hz - Math.abs(dz)) p.x = b.x + Math.sign(dx) * hx; else p.z = b.z + Math.sign(dz) * hz; } }
}
