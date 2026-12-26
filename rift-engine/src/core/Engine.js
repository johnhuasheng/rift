import * as THREE from 'three';
import { G, applyDefines, compileAll } from './shaders.js';
import { makeNoise3D } from './noise.js';
import { TIERS } from './Quality.js';
import { Pipeline } from './Pipeline.js';
import { Player } from './Player.js';
import { Rift } from '../rift/Rift.js';
import { makeLots } from '../worlds/layout.js';
import { makeAtlas } from '../worlds/atlas.js';
import { CityWorld } from '../worlds/CityWorld.js';
import { RuinWorld, ECL_DIR } from '../worlds/RuinWorld.js';
import { Director } from '../cinema/Director.js';
import { Mission } from '../game/Mission.js';
import { Sheet } from '../game/entities.js';
const V3 = THREE.Vector3, _fr = new THREE.Frustum(), _pv = new THREE.Matrix4(), _s = new THREE.Sphere(), _f = new V3(), _pl = new THREE.Plane();
export class Engine {
  constructor(canvas, ui, audio) {
    this.R = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' }); const R = this.R; R.autoClear = false; R.info.autoReset = true; R.setClearColor(0x000000, 1); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; this.ui = ui; this.audio = audio;
    this.cam = new THREE.PerspectiveCamera(62, 1, .1, 2600); this.cam.projectionMatrix0 = this.cam.projectionMatrix; this.pipe = new Pipeline(R); this.real = 0; this.ts = 1; this.grav = -1; this.frozen = false; this.inverted = false; this.lift = 0; this.player = new Player(); this.prevVP = new THREE.Matrix4(); this.waves = [0, 1, 2, 3].map(() => ({ p: new V3(), t: 9, s: 0, w: 'A' })); this.wv = this.waves.map(() => new THREE.Vector4()); this.flash = 0; this.bars = 0; this.drs = 1; this.useDRS = true; this.ft = 16; this.focusK = 1; this.charge = null; this.tint = new V3(1, 1, 1); this.sun = new THREE.Vector2();
  }
  async build(progress, detail) {
    const tick = (p, m) => { progress(p, m); return new Promise((r) => setTimeout(r, 20)); };
    await tick(.05, '合成三维噪声场'); G.uNoise.value = makeNoise3D(64); this.lots = makeLots(); this.detail = detail;
    await tick(.18, '生长世界 A · 霓虹城市'); this.atlas = makeAtlas(8); this.A = new CityWorld(this.lots, this.atlas, detail);
    await tick(.52, '坍塌世界 B · 日食废墟'); this.B = new RuinWorld(this.lots, detail);
    await tick(.86, '校准裂隙发生器'); this.pipe.addWorld(this.A); this.pipe.addWorld(this.B); this.rifts = [0, 1, 2].map((i) => new Rift(i)); for (const r of this.rifts) { r.vcam = new THREE.PerspectiveCamera(); r.vcam.matrixAutoUpdate = false; r.vcam.matrixWorldAutoUpdate = false; r.vcam.projectionMatrix0 = new THREE.Matrix4(); }
    this.world = this.A; this.director = new Director(this); this.game = new Mission(this, this.ui); this.sheet = new Sheet(this); this.shake = 0; this.setQuality(this.tier ?? 2); await tick(.94, '预热两个世界'); this.ready = true; this.warm();
  }
  /** draw everything once from both sides of a throwaway tear, so the first real one does not stall on shader and geometry upload */
  warm() {
    compileAll(this.R, this.cam);
    const c = this.cam, G0 = this.game, keep = { rifts: this.rifts, world: this.world, p: c.position.clone(), q: c.quaternion.clone(), foc: this.pipe.resetFocus }, r = this.probe ||= new Rift(8); if (!r.vcam) { r.vcam = new THREE.PerspectiveCamera(); r.vcam.matrixAutoUpdate = r.vcam.matrixWorldAutoUpdate = false; r.vcam.projectionMatrix0 = new THREE.Matrix4(); }
    this.rifts = [r]; c.position.set(1.5, 3, 20); c.quaternion.identity(); const spare = [G0.foes[5], G0.foes[9], G0.orbs[13], G0.anchor, G0.boss].filter((e) => !e.on);
    for (const w of [this.A, this.B]) { this.world = w; r.open(w.id, new THREE.Matrix4().setPosition(1.5, 3, 13), new THREE.Matrix4().setPosition(1.5, 5, 13), 2.5, 1); r.U.uOpen.value.set(1, 1); const cull = [];
      for (const x of [this.A, this.B]) for (const m of x.scene.children) if (m.frustumCulled) { m.frustumCulled = false; cull.push(m); } const far = w.lods.map((l) => l.far); for (const e of spare) e.enter(w.id); const had = this.sheet.m.parent; w.scene.add(this.sheet.m);
      this.render(); w.lods.forEach((l) => (l.far = -1e9)); this.render(); w.lods.forEach((l, i) => (l.far = far[i])); for (const m of cull) m.frustumCulled = true; for (const e of spare) e.remove(); this.sheet.m.removeFromParent(); if (had) had.add(this.sheet.m); }
    r.active = false; r.state = 'idle'; this.rifts = keep.rifts; this.world = keep.world; c.position.copy(keep.p); c.quaternion.copy(keep.q); c.updateMatrixWorld(); this.pipe.resetFocus = true;
  }
  other(w = this.world) { return w === this.A ? this.B : this.A; }
  setWorld(id) { this.world = this[id]; }
  setQuality(i) { this.tier = i; const q = this.q = TIERS[i]; applyDefines(q.def); if (!this.A) return; for (const w of [this.A, this.B]) { w.setShadowSize(q.shadow); w.setDensity(Math.min(1, q.density / 1.6)); } this.atlas.anisotropy = q.aniso; this.atlas.needsUpdate = true; this.drs = 1; this.hold = 4000; this.resize(true); this.ui.quality?.(i); if (this.ready) this.warm(); }
  resize(force) { if (!this.q) return; const w = innerWidth, h = innerHeight, pr = this.fixedPR || Math.min(devicePixelRatio || 1, this.q.pixel); if (this._sz !== w + '|' + h + '|' + pr) { this._sz = w + '|' + h + '|' + pr; this.R.setPixelRatio(pr); this.R.setSize(w, h, true); } const k = pr * this.q.scale * this.drs, a = Math.max(2, Math.round(w * k / 2) * 2), b = Math.max(2, Math.round(h * k / 2) * 2); if (force || a !== this.pipe.w || b !== this.pipe.h) this.pipe.resize(a, b, this.q); this.cam.aspect = w / h; this.cam.updateProjectionMatrix(); }
  // ── world state verbs ──
  setFreeze(v) { if (v === this.frozen) return; this.frozen = v; this.audio.hit(v ? 'freeze' : 'thaw'); this.wave(this.cam.position.clone().addScaledVector(this.fwd(), 5), .55); this.ui.state?.(this); }
  setGravity(v) { if (v === this.inverted) return; this.inverted = v; this.player.grounded = false; this.audio.hit('flip'); this.ui.state?.(this); }
  fwd() { return new V3(0, 0, -1).applyQuaternion(this.cam.quaternion); }
  wave(p, s) { const w = this.waves.reduce((a, b) => (a.t > b.t ? a : b)); w.p.copy(p); w.t = 0; w.s = s; w.w = this.world.id; }
  clearRifts() { for (const r of this.rifts) { r.active = false; r.state = 'idle'; } }
  resetState(w) { this.clearRifts(); this.setWorld(w); this.frozen = this.inverted = false; this.ts = 1; this.grav = -1; this.lift = 0; this.flash = 0; G.uTime.value = 12; this.A.nextFlash = 14; this.ui.state?.(this); }
  tear(w, inP, outP, H, seed) { const live = this.rifts.slice(0, this.q.rifts); let r = live.find((x) => !x.active); if (!r) r = live.reduce((a, b) => (a.t > b.t ? a : b)); r.open(w, inP, outP, H, seed); this.last = r; this.audio.hit('open'); this.wave(new V3().setFromMatrixPosition(inP), .5 + H * .1); this.flash = Math.max(this.flash, .10); return r; }
  grow(h) { if (this.last?.active) this.last.want = h; }
  /** left button: rip a hole in front of the eye; exit pose is framed toward the far world's landmark */
  createRift() {
    const c = this.cam.position, f = this.fwd(), w = this.world, o = this.other(), H = 2.5, d = 6.5, fly = this.player.fly || this.inverted; let h = fly ? f.clone() : new V3(f.x, 0, f.z); h.normalize(); const p = c.clone(); for (let i = 0; i < d * 4; i++) { const n = p.clone().addScaledVector(h, .25); let hit = false; for (const b of w.lots) if (n.y < (w.id === 'A' ? b.ch : b.chB) && Math.abs(n.x - b.x) < b.w / 2 + 1.4 && Math.abs(n.z - b.z) < b.d / 2 + 1.4) hit = true; if (hit) break; p.copy(n); }
    const g = w.groundY(p.x, p.z); if (!fly) p.y = g + H * .93; else p.y = Math.max(p.y, g + H * .93); const yaw = Math.atan2(-f.x, -f.z), ex = Math.max(-4.5, Math.min(4.5, p.x * .45)), ez = Math.max(-250, Math.min(120, p.z)), ey = o.groundY(ex, ez) + (p.y - g), oy = (Math.random() - .5) * .16;
    this.charge = this.tear(w.id, new THREE.Matrix4().makeRotationY(yaw).setPosition(p), new THREE.Matrix4().makeRotationY(oy).setPosition(ex, ey, ez), H); this.game.onTear(this.charge); if (!this.game.on) this.ui.toast?.('空间撕裂 — 按住扩张，走进去');
  }
  closeRift() { let b = null, bs = 1e9; const f = this.fwd(); for (const r of this.rifts) if (r.active && r.state === 'open') { const v = new V3().setFromMatrixPosition(r.pose[this.world.id]).sub(this.cam.position), s = v.length() * (2 - v.normalize().dot(f)); if (s < bs) { bs = s; b = r; } } if (b) { this.wave(new V3().setFromMatrixPosition(b.pose[this.world.id]), .4); b.close(); this.game.onClose(b); this.audio.hit('close'); if (!this.game.on) this.ui.toast?.('裂缝已闭合'); } }
  cross(r) {
    const from = this.world.id, M = r.xform(from); if (this.director.mode === 'film') { this.director.teleport(M); this.cam.position.applyMatrix4(M); this.cam.quaternion.premultiply(new THREE.Quaternion().setFromRotationMatrix(M)); } else { this.player.teleport(M); this.cam.position.applyMatrix4(M); this.cam.quaternion.premultiply(new THREE.Quaternion().setFromRotationMatrix(M)); }
    this.world = this.other(); this.prevVP.multiply(M.clone().invert()); this.crossings = (this.crossings || 0) + 1; this.audio.hit('cross'); this.flash = Math.max(this.flash, .05); this.wave(this.cam.position.clone().addScaledVector(this.fwd(), 3), .8); this.ui.world?.(this.world.id);
  }
  /** advance simulation by real dt */
  step(dt, input) {
    this.real += dt; G.uReal.value = this.real % 1000; const film = this.director.mode;
    this.ts += ((this.frozen ? 0 : 1) - this.ts) * (1 - Math.exp(-dt * (this.frozen ? 4.6 : 3.2))); if (this.frozen && this.ts < .002) this.ts = 0; this.grav += ((this.inverted ? 1 : -1) - this.grav) * (1 - Math.exp(-dt * 1.7)); const wt = dt * this.ts; this.lift = Math.max(0, Math.min(1, this.lift + (this.inverted ? 1 : -1) * wt / 5.2));
    G.uTime.value += wt; G.uRate.value = -this.grav * this.ts; G.uFall.value += wt * -this.grav; G.uFreeze.value = 1 - this.ts; const l = this.lift; G.uLift.value = l; this.A.update(wt); this.B.update(wt); for (const r of this.rifts) r.update(dt, .35 + .65 * this.ts);
    const pos0 = this.cam.position.clone(), w0 = this.world; this.cam.updateMatrixWorld(); this.prevVP.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse.copy(this.cam.matrixWorld).invert()); let cut = false;
    if (this.charge) { this.charge.want = Math.min(7.5, this.charge.want + dt * 1.7); }
    if (film) cut = this.director.update(dt, this.cam); else { if (input) { this.player.look(input.dx, input.dy); input.dx = input.dy = 0; this.player.update(dt, input.axis(), this.world, this.inverted); } const fv = 64 + Math.min(12, this.player.v.length() * .35); this.cam.fov += (fv - this.cam.fov) * Math.min(1, dt * 4); this.cam.updateProjectionMatrix(); this.player.camera(this.cam); }
    if (input && film) input.dx = input.dy = 0; if (this._cut) { cut = true; this._cut = false; } if (!cut && this.world === w0) for (const r of this.rifts) if (r.crossed(this.world.id, pos0, this.cam.position)) { this.cross(r); break; }
    if (!film) this.game.step(dt, wt); this.sheet.update(); this.shake *= Math.exp(-dt * 3.4); if (this.shake > .004 && !film) { const t = this.real * 34, k = this.shake * .035; this.cam.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.sin(t) * k, Math.sin(t * 1.31 + 2) * k, Math.sin(t * .83 + 4) * k * .7))); }
    this.cam.updateMatrixWorld(); if (cut) { this.prevVP.multiplyMatrices(this.cam.projectionMatrix, this.cam.matrixWorldInverse); this.pipe.resetFocus = true; }
    this.flash *= Math.exp(-dt * 5); this.waves.forEach((w) => (w.t += dt)); this.bars += ((film && !this.noBars ? 1 : 0) - this.bars) * (1 - Math.exp(-dt * 3.5)); this.audio.set(this.world.id, 1 - this.ts, this.rifts.reduce((a, r) => { if (!r.active) return a; const d = new V3().setFromMatrixPosition(r.pose[this.world.id]).distanceTo(this.cam.position); return Math.max(a, 1 / (1 + d * .12)); }, 0)); this.dt = dt;
  }
  /** virtual camera on the far side: V = exit · entry⁻¹ · eye, near plane sheared onto the tear (Lengyel) */
  virtual(r, from) {
    const v = r.vcam, c = this.cam, to = from === 'A' ? 'B' : 'A', M = r.xform(from); v.matrixWorld.multiplyMatrices(M, c.matrixWorld); v.matrixWorldInverse.copy(v.matrixWorld).invert(); v.position.setFromMatrixPosition(v.matrixWorld); const P = v.projectionMatrix.copy(c.projectionMatrix); v.projectionMatrix0.copy(P);
    const e = r.pose[to].elements, n = new V3(e[8], e[9], e[10]), o = new V3(e[12], e[13], e[14]); let d = n.dot(v.position) - n.dot(o); if (d > 0) n.negate(); d = Math.abs(d); if (d > .22) { _pl.setFromNormalAndCoplanarPoint(n, o.addScaledVector(n, -.02)).applyMatrix4(v.matrixWorldInverse); const cp = new THREE.Vector4(_pl.normal.x, _pl.normal.y, _pl.normal.z, _pl.constant), q = new THREE.Vector4((Math.sign(cp.x) + P.elements[8]) / P.elements[0], (Math.sign(cp.y) + P.elements[9]) / P.elements[5], -1, (1 + P.elements[10]) / P.elements[14]); cp.multiplyScalar(2 / cp.dot(q)); P.elements[2] = cp.x; P.elements[6] = cp.y; P.elements[10] = cp.z + 1; P.elements[14] = cp.w; } v.projectionMatrixInverse.copy(P).invert(); return v;
  }
  render() {
    const p = this.pipe, c = this.cam, W = this.world, O = this.other(); p.calls = 0; c.updateMatrixWorld(); c.matrixWorldInverse.copy(c.matrixWorld).invert(); c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); _fr.setFromProjectionMatrix(_pv.multiplyMatrices(c.projectionMatrix, c.matrixWorldInverse)); const act = this.rifts.filter((r) => r.active);
    for (const w of [this.A, this.B]) { const P = w.U.uDynPos.value, C = w.U.uDynCol.value; for (let i = 0; i < 4; i++) P[i].w = 0; act.forEach((r, i) => r.light(w.id, P[i], C[i])); if (this.game.on) this.game.light(w.id, P[3], C[3]); }
    const vis = act.filter((r) => { const e = r.pose[W.id].elements; _s.center.set(e[12], e[13], e[14]); _s.radius = r.size.y * 2.2 + 2; return _fr.intersectsSphere(_s); }).sort((a, b) => _d(b, W, c) - _d(a, W, c)); const f = this.fwd(); W.renderShadow(this.R, c.position, f.setY(0).normalize()); let done = false, sunCam = W.id === 'B' ? c : null;
    act.forEach((r) => (r.view = null)); vis.forEach((r, i) => { const pv = p.portals[p.portals.length - vis.length + i] || null; if (!pv || r.U.uOpen.value.x < .015) return; const b = r.bounds(W.id, c, .10 + r.size.x * .3); if (b && (b[2] <= b[0] || b[3] <= b[1])) return; const v = this.virtual(r, W.id); if (!done) { const g = new V3(0, 0, -1).transformDirection(v.matrixWorld).setY(0).normalize(); O.renderShadow(this.R, v.position, g); done = true; } p.world(pv, O, v, { rifts: act.filter((x) => x !== r), gate: { rift: r, world: W.id, cam: c }, lod: .8 }); r.view = pv; if (O.id === 'B') sunCam = v; });
    p.world(p.main, W, c, { rifts: vis }); act.forEach((r) => (r.view = null));
    let on = 0; if (sunCam) { const g = new V3(0, 0, -1).transformDirection(sunCam.matrixWorld), k = g.dot(ECL_DIR); if (k > .15) { const s = ECL_DIR.clone().multiplyScalar(1000).add(sunCam.position).applyMatrix4(sunCam.matrixWorldInverse).applyMatrix4(sunCam.projectionMatrix0); this.sun.set(s.x * .5 + .5, s.y * .5 + .5); on = Math.min(1, (k - .15) * 1.6); } }
    this.waves.forEach((w, i) => { const v = this.wv[i]; v.w = 0; if (w.t > 1.6 || w.w !== W.id) return; const q = w.p.clone().applyMatrix4(c.matrixWorldInverse); const z = Math.max(-q.z, .6); if (q.z > 0) return; q.applyMatrix4(c.projectionMatrix); v.set(q.x * .5 + .5, q.y * .5 + .5, w.t * (1.5 + 5 / z), w.s * Math.pow(1 - w.t / 1.6, 2)); });
    const D = this.director, film = D.mode; p.finish(c, { sun: this.sun, sunOn: on, prevVP: this.prevVP, blur: film ? .55 : .35, focus: film ? D.focus : 0, aperture: film ? D.aperture * 1.0 : .42, focusK: 1 - Math.exp(-(this.dt || .016) * 5), uExposure: 1, uCA: .010 + (1 - this.ts) * .014, uBars: this.bars, uFade: film ? D.fade : 1, uFreezeFx: (1 - this.ts) * .55, uFlashW: this.flash, tint: this.tint, waves: this.wv });
  }
  /** dynamic resolution. Every change reallocates the targets, so jump straight to the scale the frame time asks for (cost ∝ pixels).
   *  A 60 Hz screen never shows less than 16.7 ms, so when that holds steady, probe upwards and back off if it did not fit. */
  adapt(ms) {
    this.ft += (Math.min(ms, 60) - this.ft) * .06; if (!this.useDRS) return; this.dT = (this.dT || 0) + ms; this.since = (this.since || 0) + ms; if (this.dT < 1600) return; this.dT = 0; let k = this.drs;
    if (this.ft > 18.6) { if (this.probing && this.since < 8000) this.hold = Math.min(60000, this.hold * 2); k = Math.max(.55, Math.min(k - .05, k * Math.sqrt(15.5 / this.ft))); }
    else if (k < 1) { if (this.ft < 12.5) k = Math.min(1, k * Math.min(1.35, Math.sqrt(14.5 / this.ft))); else if (this.ft < 17.4 && this.since > this.hold) k = Math.min(1, k * 1.12); }
    if (Math.abs(k - this.drs) > .02 || (k === 1 && this.drs < 1)) { this.probing = k > this.drs; this.since = 0; this.drs = k; this.resize(); }
  }
  filmEnd() { this.director.stop(); this.ui.filmEnd?.(); }
  caption(c) { this.ui.caption?.(c); }
  cutNext() { this._cut = true; }
}
const _d = (r, W, c) => { const e = r.pose[W.id].elements; return Math.hypot(e[12] - c.position.x, e[13] - c.position.y, e[14] - c.position.z); };
