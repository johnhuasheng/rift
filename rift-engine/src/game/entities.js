import * as THREE from 'three';
import { MeshBuilder, ngon } from '../geometry/MeshBuilder.js';
import { mat } from '../core/shaders.js';
import { L_SOLID, L_HOLO, L_FX } from '../worlds/World.js';
import { rng } from '../core/noise.js';
export const LIME = [.62, 1, .30];
const spike = (m, a, b, r, n = 5) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], q = (t) => a.map((v, i) => v + d[i] * t); m.beam(q(0), q(.34), .004, n, r); m.beam(q(.34), q(1), r, n, .003); };
function riftling() {
  const m = new MeshBuilder(2048), R = rng(66); m.sd = 0; m.set(1, [1, 1, 1], 0, 0); spike(m, [0, .95, 0], [0, -1.25, 0], .30, 6); spike(m, [-.35, .3, -.1], [.1, -.2, .8], .16, 5); spike(m, [.35, .3, -.1], [-.1, -.2, .8], .16, 5);
  for (let i = 1; i <= 18; i++) { const a = i / 18 * 6.283 + R() * .3, r = .62 + R() * .5, y = (R() - .5) * 1.5, L = .28 + R() * .55; m.set(1, [1, 1, 1], 0, i); spike(m, [Math.cos(a) * r, y + L, Math.sin(a) * r], [Math.cos(a + .35) * (r + .15), y - L * 1.3, Math.sin(a + .35) * (r + .15)], .06 + R() * .05, 4); }
  m.set(3, [1, .10, .10], 0, 0); const ring = (z, r) => ngon(0, .18, r, 12, 0, 1.5, .42).map((p) => [p[0], p[1], z]).reverse(); m.loft([ring(.33, .02), ring(.36, .10), ring(.40, .10), ring(.43, .02)]); return m.build();
}
function anchor() {
  const m = new MeshBuilder(4096); m.set(1, LIME, 0, 0); m.beam([0, -.62, 0], [0, -.05, 0], .01, 6, .27); m.beam([0, -.05, 0], [0, .72, 0], .27, 6, .01);
  [.62, .80, .98].forEach((r, k) => { m.set(1, LIME, 0, k + 1); const n = 56, p = ngon(0, 0, r, n); for (let i = 0; i < n; i++) if ((i + k * 7) % 14 !== 0) m.beam([p[i][0], 0, p[i][1]], [p[(i + 1) % n][0], 0, p[(i + 1) % n][1]], .013 + (i % 14 === 7 ? .02 : 0), 4); }); return m.build();
}
function singularity() {
  const m = new MeshBuilder(8192); m.set(1, [1, 1, 1], 0, 0); const rs = []; for (let i = 0; i <= 24; i++) { const t = i / 24 * Math.PI, r = Math.max(Math.sin(t) * 4, .001); rs.push(ngon(0, 0, r, 40).map((p) => [p[0], p[1], -Math.cos(t) * 4]).reverse().map((p) => [p[0], p[1], p[2]])); } m.loft(rs, false);
  for (const [s, y] of [[1, 0]]) { m.set(1, [1, 1, 1], 0, s); const a = ngon(0, 0, 4.1, 72), b = ngon(0, 0, 10.4, 72); for (let i = 0; i < 72; i++) { const j = (i + 1) % 72; m.quad([a[i][0], y, a[i][1]], [b[i][0], y, b[i][1]], [b[j][0], y, b[j][1]], [a[j][0], y, a[j][1]]); } } return m.build();
}
/** ranged foe: an iris in a broken gyroscope */
function gazer() {
  const m = new MeshBuilder(4096), sph = (r, z) => { const R = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; R.push(ngon(0, 0, Math.max(Math.sin(t) * r, .001), 18).map((p) => [p[0], p[1], z - Math.cos(t) * r]).reverse()); } m.loft(R, false); };
  m.set(1, [1, 1, 1], 0, 0); sph(.62, 0); m.set(3, [1, .48, .08], 0, 0); const ring = (z, r) => ngon(0, 0, r, 20).map((p) => [p[0], p[1], z]).reverse(); m.loft([ring(.58, .10), ring(.64, .24), ring(.62, .30), ring(.55, .32)]);
  for (let k = 1; k <= 3; k++) { m.set(1, [1, 1, 1], 0, k * 5); const r = .85 + k * .22, n = 30; for (let i = 0; i < n; i++) { if (i % 10 > 6) continue; const a = i / n * 6.283, b = (i + 1) / n * 6.283, y = (q) => Math.sin(q + k * 2) * .35 * k; m.beam([Math.cos(a) * r, y(a), Math.sin(a) * r], [Math.cos(b) * r, y(b), Math.sin(b) * r], .055, 4); } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m.set(1, [1, 1, 1], 0, 0); spike(m, [Math.cos(a) * .5, Math.sin(a) * .5, -.2], [Math.cos(a) * 1.05, Math.sin(a) * 1.05, -1.1], .08, 4); } return m.build();
}
function orb() { const m = new MeshBuilder(1024), R = []; m.set(1, [1, 1, 1], 0, 0); for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI; R.push(ngon(0, 0, Math.max(Math.sin(t) * .17, .001), 12).map((p) => [p[0], p[1], -Math.cos(t) * .17]).reverse()); } m.loft(R, false); m.set(1, [1, 1, 1], 0, 1); const p = ngon(0, 0, .34, 24); for (let i = 0; i < 24; i++) if (i % 8 < 6) m.beam([p[i][0], 0, p[i][1]], [p[(i + 1) % 24][0], 0, p[(i + 1) % 24][1]], .016, 3); return m.build(); }
let GEO; const beamGeo = new THREE.PlaneGeometry(1, 1);
/** scene object that can step from one universe's scene graph into the other */
export class Entity {
  constructor(E, kind) {
    GEO ||= { 1: riftling(), 2: anchor(), 3: singularity(), 4: gazer(), 5: orb() }; this.E = E; this.kind = kind; this.p = new THREE.Vector3(); this.v = new THREE.Vector3(); this.yaw = 0; this.scale = 1; this.on = false; this.w = null; const u = this.u = { uSpin: { value: Math.random() * 9 }, uDie: { value: 0 }, uCharge: { value: 0 }, uHot: { value: 0 }, uPull: { value: new THREE.Vector3() } };
    this.mats = {}; for (const w of [E.A, E.B]) this.mats[w.id] = mat('entity.vert', 'entity.frag', { uniforms: { ...w.U, ...u }, defines: { ...w.tag, KIND: kind }, side: THREE.DoubleSide }); this.mesh = new THREE.Mesh(GEO[kind], this.mats.A); this.mesh.layers.set(L_SOLID); this.mesh.matrixAutoUpdate = false; this.mesh.frustumCulled = false;
    if (kind === 2 || kind === 3) { this.bu = { uCol: { value: new THREE.Vector3(...(kind === 2 ? LIME : [.75, .3, 1])) }, uA: { value: 1 } }; const b = this.beam = new THREE.Mesh(beamGeo, mat('beam.vert', 'beam.frag', { uniforms: this.bu, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide })); b.layers.set(L_HOLO); b.matrixAutoUpdate = false; b.frustumCulled = false; }
  }
  place(world, x, y, z) { this.p.set(x, y, z); this.v.set(0, 0, 0); this.u.uDie.value = this.u.uCharge.value = this.u.uHot.value = 0; this.on = true; this.enter(world); this.sync(); return this; }
  enter(id) { this.w = id; const W = this.E[id]; this.mesh.material = this.mats[id]; W.scene.add(this.mesh); if (this.beam) W.scene.add(this.beam); }
  remove() { this.on = false; this.mesh.removeFromParent(); this.beam?.removeFromParent(); }
  sync(tilt = 0) { const m = this.mesh; m.position.copy(this.p); m.rotation.set(tilt, this.yaw, 0, 'YXZ'); m.scale.setScalar(this.scale); m.updateMatrix(); m.matrixWorld.copy(m.matrix); if (this.beam) { this.beam.matrix.makeTranslation(this.p.x, this.p.y, this.p.z); this.beam.matrixWorld.copy(this.beam.matrix); } }
}
export class Sheet { constructor(E) { this.u = { uFeet: { value: new THREE.Vector3() }, uA: { value: 0 } }; const g = new THREE.PlaneGeometry(110, 110).rotateX(-Math.PI / 2); this.m = new THREE.Mesh(g, mat('plane.vert', 'plane.frag', { uniforms: this.u, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, side: THREE.DoubleSide })); this.m.layers.set(L_FX); this.m.matrixAutoUpdate = false; this.m.frustumCulled = false; this.E = E; }
  update() { const E = this.E, P = E.player, a = E.director.mode ? 0 : Math.max(0, (P.flip - .5) * 2) * (P.fly ? 0 : 1); this.u.uA.value = a; if (a <= 0) { if (this.m.parent) this.m.removeFromParent(); return; } if (this.m.parent !== E.world.scene) E.world.scene.add(this.m); this.u.uFeet.value.copy(P.p); const y = Math.min(P.ceiling(E.world, P.p.x, P.p.z, P.p.y), 44) + .02; this.m.matrix.makeTranslation(P.p.x, y, P.p.z); this.m.matrixWorld.copy(this.m.matrix); } }
