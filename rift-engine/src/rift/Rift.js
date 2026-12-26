import * as THREE from 'three';
import { mat, G } from '../core/shaders.js';
import { MeshBuilder } from '../geometry/MeshBuilder.js';
import { quadGeo } from '../worlds/World.js';
import { rng } from '../core/noise.js';
const J = (() => { const r = rng(4242), a = new Float32Array(64); for (let i = 0; i < 64; i++) a[i] = r() * 2 - 1; return a; })();
const nz = (x) => { const i = Math.floor(x), f = x - i; return J[i & 63] * (1 - f) + J[(i + 1) & 63] * f; }, zig = (x) => (nz(x + 20) + .52 * nz(x * 2.63 + 31.3) + .30 * nz(x * 6.1 + 47.7)) / 1.35;
const LOOK = { // edge palette by the world you are standing in
  A: { core: [1, .86, .62], edge: [1, .34, .06], far: [.62, .07, .30], light: [1, .42, .12] },
  B: { core: [.80, .95, 1], edge: [.08, .55, 1], far: [.42, .10, 1], light: [.20, .55, 1] },
};
const add = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide };
const _bm = new THREE.Matrix4(), _bv = new THREE.Vector3(); let arcGeo, sparkGeo; const box = new THREE.BoxGeometry(2, 2, 2);
function geos() {
  const n = 40, g = new THREE.InstancedBufferGeometry(), T = [], I = []; for (let i = 0; i <= n; i++) for (const s of [-1, 1]) T.push(i / n, s); for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(T.length / 2 * 3), 3)); g.setAttribute('aT', new THREE.BufferAttribute(new Float32Array(T), 2)); g.setIndex(I); const A = new Float32Array(30 * 4).map(() => Math.random()); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.instanceCount = 30; arcGeo = g;
  const s = quadGeo(); s.setAttribute('aR', new THREE.InstancedBufferAttribute(new Float32Array(1300 * 4).map(() => Math.random()), 4)); s.instanceCount = 1300; sparkGeo = s;
}
/** One tear linking a pose in A with a pose in B. Lives in a pool; never reallocated. */
export class Rift {
  constructor(i) {
    if (!arcGeo) geos(); this.i = i; this.active = false; this.state = 'idle'; this.pose = { A: new THREE.Matrix4(), B: new THREE.Matrix4() }; this.inv = { A: new THREE.Matrix4(), B: new THREE.Matrix4() }; this.size = new THREE.Vector2(1, 3); this.want = 3; this.vx = 0; this.t = 0;
    const V3 = () => ({ value: new THREE.Vector3() }); const U = this.U = { uSize: { value: this.size }, uOpen: { value: new THREE.Vector2(0, 0) }, uSeed: { value: 0 }, tZig: { value: null }, uT: { value: 0 }, uCore: V3(), uEdge: V3(), uFar: V3(), uInv: { value: new THREE.Matrix4() }, uFwd: { value: new THREE.Matrix4() }, uVP: { value: new THREE.Matrix4() }, tPortal: { value: null }, tScene: { value: null }, tPDepth: { value: null }, uPInvProj: { value: new THREE.Matrix4() }, uDilate: { value: 0 }, uLive: { value: 1 } };
    this.zig = new Float32Array(1024 * 4); const zt = U.tZig.value = new THREE.DataTexture(this.zig, 1024, 1, THREE.RGBAFormat, THREE.FloatType); zt.needsUpdate = true;
    const st = (func, zPass, w = true) => ({ stencilWrite: w, stencilRef: i + 1, stencilFunc: func, stencilZPass: zPass, stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp }), P = (n, o) => mat('riftbox.vert', 'rift.frag', { uniforms: U, defines: { PASS: n }, side: THREE.BackSide, ...o }); const mk = (m, g = box) => { const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.matrixAutoUpdate = false; o.layers.enableAll(); return o; };
    this.mask = mk(P(0, { colorWrite: false, ...st(THREE.AlwaysStencilFunc, THREE.ReplaceStencilOp) }));
    this.prime = mk(P(0, { colorWrite: false, depthWrite: false, depthTest: false, ...st(THREE.AlwaysStencilFunc, THREE.ReplaceStencilOp), stencilRef: 1 }));
    this.surf = mk(P(1, { depthTest: false, depthWrite: false, ...st(THREE.EqualStencilFunc, THREE.KeepStencilOp) }));
    this.lite = mk(P(1, {})); this.lite.material.uniforms = { ...this.lite.material.uniforms, uLive: { value: 0 } };
    this.refr = mk(P(2, { depthWrite: false, ...st(THREE.NotEqualStencilFunc, THREE.KeepStencilOp) }));
    this.patch = mk(P(4, { colorWrite: false, depthFunc: THREE.AlwaysDepth, ...st(THREE.EqualStencilFunc, THREE.KeepStencilOp) }));
    this.plasma = mk(P(3, { ...add, side: THREE.BackSide, depthTest: false })); this.arcs = mk(mat('arc.vert', 'arc.frag', { uniforms: U, ...add }), arcGeo); this.sparks = mk(mat('spark.vert', 'spark.frag', { uniforms: U, ...add }), sparkGeo);
  }
  open(world, inP, outP, H, seed = Math.random() * 10) { this.active = true; this.state = 'open'; this.t = 0; this.vx = 0; this.want = H; this.size.set(H * .37, H); this.U.uOpen.value.set(0, 0); this.U.uSeed.value = seed; for (let i = 0; i < 1024; i++) { const y = i / 511.5 - 1, b = y * 4.3 + seed * 2; this.zig[i * 4] = zig(y * 2.1 + seed); this.zig[i * 4 + 1] = zig(b + 9.37); this.zig[i * 4 + 2] = zig(b); } this.U.tZig.value.needsUpdate = true; const o = world === 'A' ? 'B' : 'A'; this.pose[world].copy(inP); this.pose[o].copy(outP); this.inv.A.copy(this.pose.A).invert(); this.inv.B.copy(this.pose.B).invert(); this.born = world; }
  close() { if (this.active && this.state !== 'closing') { this.state = 'closing'; } }
  update(dt, slow) {
    if (!this.active) return; this.t += dt; const o = this.U.uOpen.value; this.U.uT.value += dt * slow;
    if (this.state === 'open') { o.y += (1 - o.y) * (1 - Math.exp(-dt * 7)); if (this.t > .22) { const k = 34, c = 6.2; this.vx += ((1 - o.x) * k - this.vx * c) * dt; o.x = Math.max(0, o.x + this.vx * dt); } }
    else { o.x += (-.02 - o.x) * (1 - Math.exp(-dt * 9)); if (o.x < .06) o.y += (-.05 - o.y) * (1 - Math.exp(-dt * 8)); if (o.y < .02) { this.active = false; this.state = 'idle'; } }
    const h = this.size.y + (this.want - this.size.y) * (1 - Math.exp(-dt * 3.2)); if (Math.abs(h - this.size.y) > 1e-4) { const dy = h - this.size.y; for (const w of ['A', 'B']) { this.pose[w].elements[13] += dy * .92; this.inv[w].copy(this.pose[w]).invert(); } this.size.set(h * .37, h); }
  }
  /** aim shared uniforms at the end standing in `world` as seen by `cam` */
  bind(world, cam) { const U = this.U, k = LOOK[world], F = this.pose[world], H = this.size.y; U.uCore.value.set(...k.core); U.uEdge.value.set(...k.edge); U.uFar.value.set(...k.far); U.uFwd.value.copy(F); U.uInv.value.copy(this.inv[world]); U.uVP.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const m = this._m || (this._m = new THREE.Matrix4()); m.makeScale(H * 1.35 + 1.2, H * 1.5 + .4, .5 + H * .25).premultiply(F); for (const o of [this.mask, this.prime, this.surf, this.lite, this.refr, this.patch, this.plasma, this.arcs, this.sparks]) { o.matrix.copy(m); o.matrixWorld.copy(m); } }
  axis(y) { return zig(y * 2.1 + this.U.uSeed.value) * this.size.x * .62 * Math.max(1 - y * y, 0); }
  sdf(x, py) { const H = this.size.y * Math.max(this.U.uOpen.value.y, .001), y = py / H, dx = x - this.axis(y), k = Math.max(1 - y * y, 0), w = this.size.x * this.U.uOpen.value.x * Math.pow(k, 1.15) * (1 + .42 * zig(y * 4.3 + this.U.uSeed.value * 2 + (dx > 0 ? 9.37 : 0)) + .035 * Math.sin(this.U.uT.value * 1.7 + y * 6)); const d = Math.abs(dx) - w, o = Math.max(Math.abs(y) - 1, 0) * H; return o > 0 ? Math.hypot(Math.max(d, 0), o) : d * .86; }
  /** did the eye pass through the opening between two frames? */
  crossed(world, a, b) { if (!this.active || this.U.uOpen.value.x < .25) return false; const I = this.inv[world], p = a.clone().applyMatrix4(I), q = b.clone().applyMatrix4(I); if (p.z === 0 || Math.sign(p.z) === Math.sign(q.z)) return false; const t = p.z / (p.z - q.z); return this.sdf(p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t) < .02; }
  /** screen box [x0, y0, x1, y1] (0–1) around the opening plus the rim the portal is drawn for; null = eye is in the plane, assume everything */
  bounds(world, cam, dilate) {
    const V = _bv.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(this.inv[world]); if (Math.abs(V.z) < .05) return null;
    const e = _bm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).multiply(this.pose[world]).elements, H = this.size.y * this.U.uOpen.value.y, D = dilate * 1.2 + this.size.y * .03, B = [1, 1, 0, 0], N = 1e-3;
    const at = (x, y) => [e[0] * x + e[4] * y + e[12], e[1] * x + e[5] * y + e[13], e[3] * x + e[7] * y + e[15]], put = (p) => { const u = p[0] / p[2] * .5 + .5, v = p[1] / p[2] * .5 + .5; B[0] = Math.min(B[0], u); B[1] = Math.min(B[1], v); B[2] = Math.max(B[2], u); B[3] = Math.max(B[3], v); };
    const edge = (p, q) => { if (p[2] >= N) put(p); if (q[2] >= N) put(q); if (p[2] >= N !== q[2] >= N) { const t = (N - p[2]) / (q[2] - p[2]); put([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, N]); } }; let l0, r0;
    for (let i = 0; i <= 66; i++) { const y = Math.max(-1, Math.min(1, (i - 1) / 32 - 1)), yy = y * H + (i === 0 ? -D : i === 66 ? D : 0), a = this.axis(y), w = this.size.x * this.U.uOpen.value.x * 1.62 * Math.pow(Math.max(1 - y * y, 0), 1.15) + D, l = at(a - w, yy), r = at(a + w, yy); edge(l, r); if (l0) { edge(l0, l); edge(r0, r); } l0 = l; r0 = r; }
    B[0] = Math.max(0, B[0]); B[1] = Math.max(0, B[1]); B[2] = Math.min(1, B[2]); B[3] = Math.min(1, B[3]); return B;
  }
  xform(from) { return new THREE.Matrix4().multiplyMatrices(this.pose[from === 'A' ? 'B' : 'A'], this.inv[from]); }
  light(world, P, C) { const e = this.pose[world].elements, k = LOOK[world], o = this.U.uOpen.value, f = .85 + .15 * Math.sin(this.U.uT.value * 13) * Math.sin(this.U.uT.value * 7.3), I = (2.0 + this.size.y * 1.15) * (.25 * o.y + .75 * Math.min(o.x, 1.3)) * f; P.set(e[12], e[13], e[14], 9 + this.size.y * 5.5); C.set(k.light[0] * I, k.light[1] * I, k.light[2] * I, 1); }
}
