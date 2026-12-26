import * as THREE from 'three';
export function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const h3 = (x, y, z, s) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 2147483647 - 1274126177) ^ Math.imul(s, 1103515245); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967296; };
const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
function vnoise(x, y, z, per, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
  const m = per ? (i) => ((i % per) + per) % per : (i) => i, x0 = m(xi), x1 = m(xi + 1), y0 = m(yi), y1 = m(yi + 1), z0 = m(zi), z1 = m(zi + 1);
  const l = (a, b, t) => a + (b - a) * t;
  return l(l(l(h3(x0, y0, z0, s), h3(x1, y0, z0, s), u), l(h3(x0, y1, z0, s), h3(x1, y1, z0, s), u), v), l(l(h3(x0, y0, z1, s), h3(x1, y0, z1, s), u), l(h3(x0, y1, z1, s), h3(x1, y1, z1, s), u), v), w);
}
export const noise3 = (x, y, z, s = 1) => vnoise(x, y, z, 0, s);
export function fbm3(x, y, z, o = 4, s = 1) { let a = .5, f = 1, r = 0, n = 0; for (let i = 0; i < o; i++) { r += a * vnoise(x * f, y * f, z * f, 0, s + i); n += a; a *= .5; f *= 2.03; } return r / n; }
/** 64³ tileable RGBA noise: fbm / inverted worley / value / alt-fbm */
export function makeNoise3D(N = 64) {
  const d = new Uint16Array(N * N * N * 4), hf = THREE.DataUtils.toHalfFloat; const F = 4, W = 6; const pts = new Float32Array(W * W * W * 3);
  for (let i = 0; i < W * W * W; i++) for (let k = 0; k < 3; k++) pts[i * 3 + k] = h3(i, k, 7, 99);
  let mnR = 1, mxR = 0; const R = new Float32Array(N * N * N), A = new Float32Array(N * N * N); let p = 0;
  for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++, p++) {
    const X = x / N, Y = y / N, Z = z / N; let r = 0, a = 0, am = .5, f = F;
    for (let o = 0; o < 4; o++) { r += am * vnoise(X * f, Y * f, Z * f, f, 11 + o); a += am * vnoise(X * f * 1.0, Y * f, Z * f, f, 51 + o); am *= .52; f *= 2; }
    R[p] = r; A[p] = a; if (r < mnR) mnR = r; if (r > mxR) mxR = r;
    const wx = X * W, wy = Y * W, wz = Z * W, ix = wx | 0, iy = wy | 0, iz = wz | 0; let md = 9;
    for (let k = -1; k < 2; k++) for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const cx = ix + i, cy = iy + j, cz = iz + k, q = (((cz + W) % W) * W * W + ((cy + W) % W) * W + ((cx + W) % W)) * 3; const dx = cx + pts[q] - wx, dy = cy + pts[q + 1] - wy, dz = cz + pts[q + 2] - wz, D = dx * dx + dy * dy + dz * dz; if (D < md) md = D; }
    d[p * 4 + 1] = hf(Math.max(0, 1 - Math.sqrt(md))); d[p * 4 + 2] = hf(vnoise(X * 8, Y * 8, Z * 8, 8, 77));
  }
  const n = (v) => hf(Math.min(1, Math.max(0, .5 + (v - (mnR + mxR) / 2) / (mxR - mnR) * 1.12)));
  for (let i = 0; i < p; i++) { d[i * 4] = n(R[i]); d[i * 4 + 3] = n(A[i]); }
  const t = new THREE.Data3DTexture(d, N, N, N); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.unpackAlignment = 4; t.needsUpdate = true; return t;
}
