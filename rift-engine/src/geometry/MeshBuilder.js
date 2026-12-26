import * as THREE from 'three';
/** Growable merged-geometry writer. One draw call per finished builder, 32 bytes per vertex. */
export class MeshBuilder {
  constructor(cap = 1 << 14) { this.n = 0; this.ni = 0; this._alloc(cap); this.I = new Uint32Array(cap * 2); this.m = 0; this.sd = 0; this.pr = 0; this.st = 0; this.r = this.g = this.b = 128; this.mtx = null; this._v = new THREE.Vector3(); this._nm = new THREE.Matrix3(); }
  _alloc(c) { const o = this.P ? this : null, P = new Float32Array(c * 3), N = new Int8Array(c * 4), U = new Float32Array(c * 2), C = new Uint8Array(c * 4), M = new Uint8Array(c * 4); if (o) { P.set(this.P); N.set(this.N); U.set(this.U); C.set(this.C); M.set(this.M); } this.cap = c; this.P = P; this.N = N; this.U = U; this.C = C; this.M = M; }
  /** material id, linear rgb 0-1, param 0-1, seed 0-255, style */
  set(m, rgb, pr = 0, sd = this.sd, st = 0) { this.m = m; if (rgb) { this.r = rgb[0] * 255; this.g = rgb[1] * 255; this.b = rgb[2] * 255; } this.pr = pr * 255; this.sd = sd & 255; this.st = st; return this; }
  xf(m) { this.mtx = m; if (m) this._nm.setFromMatrix4(m); return this; }
  v(x, y, z, nx, ny, nz, u, w) {
    if (this.n >= this.cap) this._alloc(this.cap * 2); const i = this.n++, a = i * 3, b = i * 4;
    if (this.mtx) { const V = this._v.set(x, y, z).applyMatrix4(this.mtx); x = V.x; y = V.y; z = V.z; V.set(nx, ny, nz).applyMatrix3(this._nm).normalize(); nx = V.x; ny = V.y; nz = V.z; }
    this.P[a] = x; this.P[a + 1] = y; this.P[a + 2] = z; this.N[b] = nx * 127; this.N[b + 1] = ny * 127; this.N[b + 2] = nz * 127; this.U[i * 2] = u; this.U[i * 2 + 1] = w;
    this.C[b] = this.r; this.C[b + 1] = this.g; this.C[b + 2] = this.b; this.M[b] = this.m; this.M[b + 1] = this.sd; this.M[b + 2] = this.pr; this.M[b + 3] = this.st; return i;
  }
  tri(a, b, c) { if (this.ni + 3 > this.I.length) { const I = new Uint32Array(this.I.length * 2); I.set(this.I); this.I = I; } this.I[this.ni++] = a; this.I[this.ni++] = b; this.I[this.ni++] = c; }
  /** quad a→b→c→d CCW; uv in metres unless given */
  quad(a, b, c, d, u0 = 0, v0 = 0, u1, v1) {
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2], e2x = d[0] - a[0], e2y = d[1] - a[1], e2z = d[2] - a[2];
    let nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (u1 === undefined) { u1 = u0 + Math.hypot(e1x, e1y, e1z); v1 = v0 + Math.hypot(e2x, e2y, e2z); }
    const i = this.v(a[0], a[1], a[2], nx, ny, nz, u0, v0); this.v(b[0], b[1], b[2], nx, ny, nz, u1, v0); this.v(c[0], c[1], c[2], nx, ny, nz, u1, v1); this.v(d[0], d[1], d[2], nx, ny, nz, u0, v1); this.tri(i, i + 1, i + 2); this.tri(i, i + 2, i + 3);
  }
  /** box centred at x,z sitting between y0..y1, optional yaw; f = face mask bits: 1 sides, 2 top, 4 bottom */
  box(x, y0, z, w, y1, d, yaw = 0, f = 7) {
    const c = Math.cos(yaw), s = Math.sin(yaw), hw = w / 2, hd = d / 2, p = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    const q = [p(-hw, hd), p(hw, hd), p(hw, -hd), p(-hw, -hd)];
    if (f & 1) for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) & 3]; this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], 0, y0, i & 1 ? d : w, y1); }
    if (f & 2) this.quad([q[0][0], y1, q[0][1]], [q[1][0], y1, q[1][1]], [q[2][0], y1, q[2][1]], [q[3][0], y1, q[3][1]]);
    if (f & 4) this.quad([q[3][0], y0, q[3][1]], [q[2][0], y0, q[2][1]], [q[1][0], y0, q[1][1]], [q[0][0], y0, q[0][1]]);
  }
  /** vertical walls of a CCW polygon [[x,z]…] with optional top scale/twist poly */
  walls(pl, y0, y1, pl2 = pl) { let u = 0; for (let i = 0; i < pl.length; i++) { const a = pl[i], b = pl[(i + 1) % pl.length], a2 = pl2[i], b2 = pl2[(i + 1) % pl.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); this.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b2[0], y1, b2[1]], [a2[0], y1, a2[1]], u, y0, u + l, y1); u += l; } }
  cap_(pl, y, up = true) { const s = this.n; for (const p of pl) this.v(p[0], y, p[1], 0, up ? 1 : -1, 0, p[0], p[1]); for (let i = 1; i < pl.length - 1; i++) up ? this.tri(s, s + i, s + i + 1) : this.tri(s, s + i + 1, s + i); }
  prism(pl, y0, y1, bottom = true) { this.walls(pl, y0, y1); this.cap_(pl, y1, true); if (bottom) this.cap_(pl, y0, false); }
  /** square/round beam from p to q */
  beam(p, q, r, sides = 4, r2 = r) {
    const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], L = Math.hypot(...d) || 1; d[0] /= L; d[1] /= L; d[2] /= L; const up = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let a = [up[1] * d[2] - up[2] * d[1], up[2] * d[0] - up[0] * d[2], up[0] * d[1] - up[1] * d[0]]; const la = Math.hypot(...a); a = a.map((v) => v / la); const b = [d[1] * a[2] - d[2] * a[1], d[2] * a[0] - d[0] * a[2], d[0] * a[1] - d[1] * a[0]];
    const s = this.n, o = sides === 4 ? Math.PI / 4 : 0; for (let i = 0; i <= sides; i++) { const t = o + (i / sides) * Math.PI * 2, c = Math.cos(t), n = Math.sin(t), nx = a[0] * c + b[0] * n, ny = a[1] * c + b[1] * n, nz = a[2] * c + b[2] * n; this.v(p[0] + nx * r, p[1] + ny * r, p[2] + nz * r, nx, ny, nz, i / sides, 0); this.v(q[0] + nx * r2, q[1] + ny * r2, q[2] + nz * r2, nx, ny, nz, i / sides, L); }
    for (let i = 0; i < sides; i++) { const k = s + i * 2; this.tri(k, k + 2, k + 3); this.tri(k, k + 3, k + 1); }
  }
  path(pts, r, sides = 4) { for (let i = 0; i < pts.length - 1; i++) this.beam(pts[i], pts[i + 1], r, sides); }
  /** loft closed rings of equal length → smooth normals */
  loft(rings, cap = true, vs = 1) {
    const s = this.n, k = rings[0].length; const nr = (i, j) => { const a = rings[i][(j + 1) % k], b = rings[i][(j + k - 1) % k], c = rings[Math.min(i + 1, rings.length - 1)][j], d = rings[Math.max(i - 1, 0)][j]; const e = [a[0] - b[0], a[1] - b[1], a[2] - b[2]], f = [c[0] - d[0], c[1] - d[1], c[2] - d[2]]; const n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1; return n.map((v) => v / l); };
    for (let i = 0; i < rings.length; i++) for (let j = 0; j <= k; j++) { const p = rings[i][j % k], n = nr(i, j % k); this.v(p[0], p[1], p[2], n[0], n[1], n[2], j / k, i * vs); }
    for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < k; j++) { const a = s + i * (k + 1) + j, b = a + k + 1; this.tri(a, a + 1, b + 1); this.tri(a, b + 1, b); }
    if (cap) for (const i of [0, rings.length - 1]) { const c = [0, 0, 0]; for (const p of rings[i]) for (let q = 0; q < 3; q++) c[q] += p[q] / k; const o = this.n; const a = rings[i][0], b = rings[i][1]; this.v(...c, 0, 0, i ? 1 : -1, 0, 0); for (let j = 0; j < k; j++) this.v(...rings[i][j], 0, 0, i ? 1 : -1, 0, 0); for (let j = 0; j < k; j++) i ? this.tri(o, o + 1 + j, o + 1 + ((j + 1) % k)) : this.tri(o, o + 1 + ((j + 1) % k), o + 1 + j); }
  }
  get tris() { return this.ni / 3; }
  build(target = new THREE.BufferGeometry()) {
    const n = this.n, a = (A, s, nm) => new THREE.BufferAttribute(A.slice(0, n * s), s, nm);
    target.setAttribute('position', a(this.P, 3)); target.setAttribute('normal', new THREE.BufferAttribute(this.N.slice(0, n * 4), 4, true)); target.setAttribute('uv', a(this.U, 2)); target.setAttribute('aCol', new THREE.BufferAttribute(this.C.slice(0, n * 4), 4, true)); target.setAttribute('aMat', a(this.M, 4, false));
    target.setIndex(new THREE.BufferAttribute(n > 65535 ? this.I.slice(0, this.ni) : new Uint16Array(this.I.subarray(0, this.ni)), 1)); if (!target.isInstancedBufferGeometry) target.computeBoundingSphere(); return target;
  }
}
export const rect = (x, z, w, d) => [[x - w / 2, z + d / 2], [x + w / 2, z + d / 2], [x + w / 2, z - d / 2], [x - w / 2, z - d / 2]];
export function chamfer(x, z, w, d, c) { const a = w / 2, b = d / 2; return [[x - a + c, z + b], [x + a - c, z + b], [x + a, z + b - c], [x + a, z - b + c], [x + a - c, z - b], [x - a + c, z - b], [x - a, z - b + c], [x - a, z + b - c]]; }
export function ngon(x, z, r, n, o = 0, sx = 1, sz = 1) { const p = []; for (let i = 0; i < n; i++) { const t = o - (i / n) * Math.PI * 2; p.push([x + Math.cos(t) * r * sx, z + Math.sin(t) * r * sz]); } return p; }
export function offset(pl, o) { let cx = 0, cz = 0; for (const p of pl) { cx += p[0] / pl.length; cz += p[1] / pl.length; } return pl.map(([x, z]) => { const dx = x - cx, dz = z - cz, w = Math.abs(dx), d = Math.abs(dz); return [x + Math.sign(dx) * (w > .01 ? o : 0) * Math.min(1, w / 2), z + Math.sign(dz) * (d > .01 ? o : 0) * Math.min(1, d / 2)]; }); }
