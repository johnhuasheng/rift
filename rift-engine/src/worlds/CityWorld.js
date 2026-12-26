import * as THREE from 'three';
import { World, L_FX, L_GROUND, L_HOLO, L_SOLID, quadGeo, puffSystem } from './World.js';
import { buildCity, buildGroundA } from './city.js';
import { makeCar, makePerson, makeCrate, makeWhale } from '../geometry/props.js';
import { MeshBuilder } from '../geometry/MeshBuilder.js';
import { rng } from '../core/noise.js';
import { G } from '../core/shaders.js';
import { crossDist } from './layout.js';
export class CityWorld extends World {
  constructor(lots, atlas, detail) {
    super('A'); const U = this.U; this.lots = lots; this.range = 95;
    U.uSunDir.value.set(-.42, .80, .30).normalize(); U.uSunCol.value.setRGB(.34, .52, .78); U.uAmbUp.value.setRGB(.105, .088, .165); U.uAmbDn.value.setRGB(.050, .058, .080);
    const ctx = buildCity(lots, detail); this.stat = this.surface('archA.frag'); for (const c of ctx.chunks) this.chunk(c, this.stat);
    this.bakeVolume(ctx.lights, [-66, -2, -400], [132, 122, 660], [60, 40, 250]);
    this.add(buildGroundA(), this.ground = this.surface('groundA.frag', {}, {}, 'ground.vert'), L_GROUND, false).frustumCulled = false; this.ground.userData.depth = null;
    // signage & LED walls: one instanced draw
    { const g = quadGeo(), n = ctx.displays.length, f = (k, s) => { const a = new Float32Array(n * s); ctx.displays.forEach((d, i) => a.set(d[k], i * s)); return a; }; const P = new Float32Array(n * 4), S = new Float32Array(n * 4); ctx.displays.forEach((d, i) => { P.set(d.p, i * 4); S.set(d.s, i * 4); }); const a = (nm, arr, s) => g.setAttribute(nm, new THREE.InstancedBufferAttribute(arr, s)); a('iP', P, 4); a('iS', S, 4); a('iT', f('t', 4), 4); a('iK', f('k', 4), 4); a('iC3', f('c', 3), 3); g.instanceCount = n; const m = this.surface('display.frag', {}, { uniforms: { uAtlas: { value: atlas } } }, 'display.vert'); m.userData.depth = null; this.add(g, m, L_SOLID, false); this.nDisplays = n; }
    // hover traffic
    const R = rng(71), D1 = { DEFORM: 1 }, car = this.surface('archA.frag', D1), sets = [[], [], []].map(() => ({ A: [], B: [], C: [] })); const put = (k, o, dir, sp, len, sc, bob, lift = 1) => { const s = sets[k]; s.A.push(...o, R() * len); s.B.push(...dir, sp, len); s.C.push(R(), sc, bob, lift); };
    const lanes = []; for (const [x, y, d, v] of [[-4.5, 21, -1, 17], [4.5, 21.8, 1, 16], [-6, 32, -1, 24], [6, 33, 1, 23], [0, 46, -1, 30], [-9, 48, 1, 27], [8, 62, -1, 34], [-3, 78, 1, 38]]) lanes.push({ o: [x, y, -100], d: [0, d], v, L: 760, n: 17 }); for (let k = -5; k <= 2; k++) for (const [y, d, v] of [[26 + (k & 1) * 8, 1, 19], [41 + (k & 3) * 5, -1, 25], [70, 1, 32]]) lanes.push({ o: [0, y, k * 70 + 35 + d * 3], d: [d, 0], v, L: 620, n: 9 });
    for (const q of [-3.2, 3.2]) lanes.push({ o: [0, 18.9, -105 + q], d: [q > 0 ? 1 : -1, 0], v: 21, L: 440, n: 11, b: 0, big: .3 });
    for (const [x, d] of [[-6.4, -1], [6.4, 1]]) lanes.push({ o: [x, .35, -100], d: [0, d], v: 7.5, L: 700, n: 11, b: .02, big: .16, lift: 2.4 });
    for (const l of lanes) for (let i = 0; i < l.n; i++) { const t = R(), k = t < (l.big ?? .12) ? 2 : t < .6 ? 0 : 1; put(k, [l.o[0] + (R() - .5) * (l.b === 0 || l.b === .02 ? .3 : 2.2), l.o[1] + (l.b === 0 || l.b === .02 ? 0 : (R() - .5) * 4), l.o[2]], l.d, l.v * (l.b === undefined ? .85 + R() * .3 : 1), l.L, 1.05, l.b ?? .22, l.lift ?? 1); }
    const tm = this.fx('trail.vert', 'trail.frag', {}, D1); tm.blendDst = THREE.OneFactor; const tr = [0, 1, 2].map((k) => { const m = new MeshBuilder(64), z = k === 2 ? 4.7 : 2.4, y = k === 2 ? .8 : .62, X = k === 2 ? .8 : .62; for (const s of [-1, 1]) { m.set(0, [1, .05, .03]); m.quad([s * X - .16, y, -z], [s * X + .16, y, -z], [s * X + .16, y, -z - 9], [s * X - .16, y, -z - 9], 0, 0, 1, 1); m.quad([s * X, y - .14, -z], [s * X, y + .14, -z], [s * X, y + .14, -z - 9], [s * X, y - .14, -z - 9], 0, 0, 1, 1); m.set(0, [.42, .40, .34]); m.quad([s * X * .8 - .22, y, z], [s * X * .8 + .22, y, z], [s * X + 1.7, y - .7, z + 11], [s * X - 1.7, y - .7, z + 11], 0, 0, 1, 1); m.quad([s * X * .8, y - .22, z], [s * X * .8, y + .22, z], [s * X, y + 1.0, z + 11], [s * X, y - 1.8, z + 11], 0, 0, 1, 1); } return m; });
    sets.forEach((s, k) => { if (!s.A.length) return; this.instanced(makeCar(k), s.A, s.B, s.C, car); this.instanced(tr[k], s.A, s.B, s.C, tm, L_HOLO, false, 3); });
    // monorail
    { const m = new MeshBuilder(1 << 13); for (let c = 0; c < 5; c++) { const z = (c - 2) * 15.2; m.set(6, [.05, .06, .07]); m.set(2, [.30, .32, .35]); m.box(0, 11.6, z, 2.7, 12.5, 14.8); m.box(0, 14.3, z, 2.5, 14.8, 14.6); m.set(3, [.95, .88, .7], .05); m.box(0, 12.5, z, 2.62, 14.3, 14.4, 0, 1); m.set(2, [.16, .17, .19]); for (let i = 0; i <= 8; i++) m.box(0, 12.5, z - 7.2 + i * 1.8, 2.72, 14.3, .28, 0, 1); m.set(3, [.05, .72, 1], .45); m.box(0, 12.32, z, 2.76, 12.42, 14.8, 0, 1); m.set(2, [.05, .05, .055]); m.box(0, 11.3, z, 1.6, 11.6, 13); } m.set(3, [1, .95, .85], .9); m.box(0, 11.9, 38.2, 1.8, 12.15, .1); m.set(3, [1, .05, .03], .8); m.box(0, 11.9, -38.2, 1.8, 12.15, .1); this.instanced(m, [-12.4, 0, -100, 0, -12.4, 0, -100, 450], [0, -1, 26, 900, 0, -1, 26, 900], [0, 1, 0, 0, 0, 1, 0, 0], this.surface('archA.frag', { DEFORM: 4 })); }
    // pedestrians
    { const pm = this.surface('archA.frag', { DEFORM: 3 }); for (let v = 0; v < 5; v++) { const A = [], B = [], C = []; for (let i = 0; i < 34; i++) { const s = R() < .5 ? -1 : 1, d = R() < .5 ? -1 : 1; A.push(s * (10.6 + R() * 2.9), .16, -90, R() * 420); B.push(0, d, .75 + R() * .7, 420); C.push(R(), .93 + R() * .14, 0, 0); } this.instanced(makePerson(v), A, B, C, pm); } }
    // loose objects that answer to gravity
    { const dm = this.surface('archA.frag', { DEFORM: 2 }); for (let v = 0; v < 3; v++) { const A = [], B = [], C = []; for (let i = 0; i < 90; i++) { const s = R() < .5 ? -1 : 1, z = -330 + R() * 520, x = v === 2 ? (R() - .5) * 26 : s * (9.9 + R() * 4), sc = v === 2 ? .6 : v ? .9 : .5 + R() * .5; A.push(x, (Math.abs(x) > 9 ? .16 : 0) + (v === 2 ? .04 : sc * .5), z, sc); B.push((R() - .5) * .06, 1, (R() - .5) * .06, .0001 * (R() < .5 ? 1 : -1)); C.push(R(), 0, 6 + R() * 26, R()); } this.instanced(makeCrate(v), A, B, C, dm); } }
    // hologram leviathan
    { const h = this.fx('holo.vert', 'holo.frag', { uSwim: this.swim = { value: 0 } }); h.blendDst = THREE.OneFactor; this.whale = this.add(makeWhale().build(), h, L_HOLO, false, 4); this.whale.frustumCulled = false; }
    puffSystem(this, ctx.puffs);
    const box = { value: new THREE.Vector3(46, 30, 46) }, rain = this.fx('rain.vert', 'rain.frag', { uBox: box, uNear: { value: 0 } }); this.rain = this.particles(30000, rain, 8); const near = this.fx('rain.vert', 'rain.frag', { uBox: { value: new THREE.Vector3(13, 9, 13) }, uNear: { value: 1 } }); this.particles(6000, near, 9);
    const sp = this.fx('splash.vert', 'splash.frag', { uBox: { value: new THREE.Vector3(30, 1, 30) } }); sp.blendDst = THREE.OneFactor; this.particles(3600, sp, 6);
    this.addSky(); this.finish(); this.nextFlash = 6; this.fl = 0;
  }
  groundY(x, z) { return Math.abs(x) > 9 && crossDist(z) > 8 ? .16 : 0; }
  update(dt) { // dt = world dt
    const t = G.uTime.value; this.swim.value += dt * 1.15; const a = t * .045, z = 60 - ((t * 5.2) % 420); this.whale.position.set(Math.sin(a * 3) * 11, 50 + Math.sin(t * .31) * 4 + G.uLift.value * 12, z); this.whale.rotation.set(Math.sin(t * .31) * .06, Math.PI + Math.cos(a * 3) * .55, Math.sin(t * .22) * .12); this.whale.scale.setScalar(1.45); this.whale.updateMatrix(); this.whale.updateMatrixWorld(true);
    if (t > this.nextFlash || t < this.nextFlash - 40) { this.fl = 1; this.nextFlash = t + 5 + Math.random() * 9; } this.fl = Math.max(0, this.fl - dt * 1.9); const f = this.fl; this.U.uFlash.value = f * f * (.55 + .45 * Math.sin(f * 46));
  }
}
