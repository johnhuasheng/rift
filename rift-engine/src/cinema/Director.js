import * as THREE from 'three';
const ease = (t) => t * t * (3 - 2 * t);
/** non-uniform Catmull-Rom over [t, px,py,pz, lx,ly,lz, fov, roll] keys */
export function sample(K, t) {
  let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++; const p1 = K[i], p2 = K[i + 1], p0 = K[Math.max(i - 1, 0)], p3 = K[Math.min(i + 2, K.length - 1)], h = p2[0] - p1[0], u = Math.max(0, Math.min(1, (t - p1[0]) / h)), o = []; for (let k = 1; k < 9; k++) { const a = p0 === p1 ? 0 : (p2[k] - p0[k]) / (p2[0] - p0[0]) * h, b = p3 === p2 ? 0 : (p3[k] - p1[k]) / (p3[0] - p1[0]) * h, u2 = u * u, u3 = u2 * u; o.push((2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * a + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * b); } return o;
}
const P = (x, y, z, yaw = 0) => new THREE.Matrix4().makeRotationY(yaw).setPosition(x, y, z);
/** 60-second single-player film. Every event is live engine state, nothing is pre-rendered. */
export const FILM = [
  { t: 0, end: 9.5, w: 'A', cap: ['NEO-KAIROS · 02:17', '永不入眠的城市'], keys: [[0, 7, 92, 118, -2, 58, 20, 46, .05], [3.5, 5, 66, 84, -1, 40, -20, 48, .03], [7, -2, 33, 40, 0, 24, -60, 52, -.02], [9.5, -4, 17, 6, 1, 13, -80, 54, -.03]] },
  { t: 9.5, end: 17, w: 'A', keys: [[9.5, -3.2, .62, 6, 1.6, 3.4, -30, 40, 0], [13.5, -1.2, .80, -9, 2.2, 5.0, -48, 38, 0], [17, 1.4, 1.15, -21, 1.2, 7.5, -66, 36, .01]] },
  { t: 17, end: 25, w: 'A', cap: ['T = 0', '时间冻结'], aperture: .55, focus: 5, on: [[17.7, (e) => e.setFreeze(true)]], keys: [[17, 7.6, 1.25, -2, -2.0, 3.4, -10, 42, 0], [20, 5.0, 1.55, -13.5, -5, 3.6, -3, 40, .03], [23, -3.6, 2.0, -12.0, 6, 4.6, 6, 40, -.02], [25, -7.2, 2.6, -4.5, 7, 4.4, -12, 44, -.03]] },
  { t: 25, end: 38.2, w: 'A', cap: ['裂隙事件 #001', '空间正在撕裂'], on: [[25.5, (e) => e.setFreeze(false)], [26.6, (e) => e.tear('A', P(0, 5.0, -52, 0), P(0, 5.35, 34, .02), 5.6, 2.3)], [30.5, (e) => e.grow(6.6)]], keys: [[25, -5.4, 1.1, -22, .6, 4.8, -52, 46, .03], [28, -3.4, 1.5, -26, .2, 5.0, -52, 46, .01], [31.5, -.9, 2.4, -33, 0, 4.7, -60, 48, 0], [34.6, .0, 3.3, -49.0, 0, 4.7, -76, 56, 0], [36.4, .1, 3.7, -58, .4, 13, -100, 58, 0], [38.2, .5, 4.4, -63, 1, 25, -120, 56, 0]] },
  { t: 38.2, end: 45.5, w: 'B', cap: ['同一座城市 · 另一种结局', '日食纪元 第 41 年'], keys: [[38.2, -6.5, 1.7, 18, 1.5, 22, -60, 52, -.02], [41.5, -2.5, 7, 0, 3, 33, -84, 50, 0], [45.5, 4, 19, -26, 4, 56, -140, 48, .03]] },
  { t: 45.5, end: 52.8, w: 'B', cap: ['g = −9.81', '重力反转'], on: [[46.3, (e) => e.setGravity(true)]], keys: [[45.5, 1.5, 2.6, 26, 1, 14, -20, 54, 0], [47.6, 1.2, 3.4, 23, 1, 15, -24, 54, .30], [50, .6, 10, 17, 1, 19, -30, 54, 2.2], [52.8, -1.5, 21, 8, 1, 30, -50, 52, 3.02]] },
  { t: 52.8, end: 60, w: 'B', cap: ['RIFT', '时空裂缝引擎'], title: 1, on: [[52.8, (e) => e.setGravity(false)], [53.1, (e) => e.tear('B', P(0, 19, -58, 0), P(0, 41, 96, 0), 20, 6.1)]], keys: [[52.8, -9, 10, 14, 0, 20, -58, 50, .04], [55, -4, 14, -4, 0, 21, -70, 50, .02], [57.0, 0, 20, -47, 0, 21, -100, 56, 0], [58.1, 0, 22, -64, 0, 21, -120, 56, 0], [60, 0, 27, -82, 0, 24, -150, 50, 0]] },
];
export const LOOPS = {
  A: [{ d: 11, keys: [[0, -8, 3.2, 0, 3, 7, -30, 40, .02], [6, 0, 5, -20, 3, 10, -50, 42, 0], [11, 7, 9, -44, -2, 14, -90, 44, -.02]] }, { d: 11, keys: [[0, 9, 36, 60, 0, 34, 0, 44, .04], [6, 0, 42, 34, -3, 36, -40, 44, 0], [11, -9, 39, 6, 0, 30, -70, 46, -.04]] }, { d: 10, ap: 1.4, keys: [[0, 12.6, 1.5, 24, 5, 2.4, 4, 34, 0], [5, 11.6, 1.6, 13, 6, 2.6, -8, 32, 0], [10, 10.9, 1.7, 2, 3, 3.4, -20, 34, 0]] }, { d: 10, keys: [[0, -3, 24, -72, 0, 19, -108, 46, 0], [5, 2, 22.5, -86, 1, 24, -140, 48, .02], [10, 5, 25, -99, 0, 36, -190, 50, .03]] }],
  B: [{ d: 12, keys: [[0, -7, 2.2, 50, 3, 14, -30, 40, 0], [6, 0, 4, 26, 3, 20, -60, 42, 0], [12, 6, 8, 4, 2, 26, -100, 44, .02]] }, { d: 12, keys: [[0, 13, 58, 20, 0, 40, -60, 44, -.05], [6, 2, 50, -20, 2, 42, -120, 44, 0], [12, -9, 45, -60, 4, 52, -170, 46, .04]] }, { d: 11, ap: 1.2, keys: [[0, 7.6, 1.6, -36, 0, 5, -70, 34, 0], [6, 4, 1.9, -48, -2, 8, -90, 36, 0], [11, -2, 3.2, -58, 0, 14, -120, 40, 0]] }],
};
export class Director {
  constructor(E) { this.E = E; this.mode = null; this.t = 0; this.M = new THREE.Matrix4(); this.R = new THREE.Matrix4(); }
  play() { const E = this.E; this.mode = 'film'; this.t = 0; this.si = -1; this.prev = -1; E.resetState('A'); }
  loop() { this.mode = 'loop'; this.t = 0; this.li = 0; this.M.identity(); this.cut = true; }
  stop() { this.mode = null; this.E.caption(null); }
  apply(o, cam) { cam.fov = o[6]; cam.updateProjectionMatrix(); const e = new THREE.Vector3(o[0], o[1], o[2]), l = new THREE.Vector3(o[3], o[4], o[5]); const t = this.E.real; e.x += Math.sin(t * .9) * .012; e.y += Math.sin(t * 1.27) * .010; cam.position.copy(e); cam.up.set(0, 1, 0); cam.lookAt(l); cam.rotateZ(o[7]); if (!this.crossedOnce) return; cam.position.applyMatrix4(this.M); cam.quaternion.premultiply(new THREE.Quaternion().setFromRotationMatrix(this.M)); }
  teleport(M) { this.M.premultiply(M); this.crossedOnce = true; }
  /** returns true on a hard cut */
  update(dt, cam) {
    const E = this.E; let cut = false; this.prev = this.t; this.t += dt; if (this.mode === 'loop') { const L = LOOPS[E.world.id]; let s = L[this.li % L.length]; if (this.t > s.d || this.lw !== E.world.id) { this.li = this.lw !== E.world.id ? 0 : this.li + 1; this.t = 0; this.lw = E.world.id; cut = true; s = L[this.li % L.length]; } if (this.cut) { cut = true; this.cut = false; } this.crossedOnce = false; this.M.identity(); this.focus = 0; this.aperture = s.ap || .9; this.apply(sample(s.keys, this.t), cam); return cut; }
    if (this.t >= 60) { this.t = 60; E.filmEnd(); return false; } let i = FILM.findIndex((s) => this.t >= s.t && this.t < s.end); if (i < 0) i = FILM.length - 1; const s = FILM[i]; if (i !== this.si) { this.si = i; cut = true; this.crossedOnce = false; this.M.identity(); E.setWorld(s.w); if (s.t !== 38.2) E.clearRifts(); E.caption(s.cap ? { a: s.cap[0], b: s.cap[1], title: s.title } : null); }
    for (const [t, f] of s.on || []) if (t > this.prev && t <= this.t || (cut && t === s.t)) f(E); this.focus = s.focus || 0; this.aperture = s.aperture || .8; this.apply(sample(s.keys, this.t), cam); return cut;
  }
  get fade() { if (this.mode !== 'film') return 1; const t = this.t; return Math.min(1, t / 1.4) * Math.min(1, Math.max(0, (60 - t) / .9)); }
}
