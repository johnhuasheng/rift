import * as THREE from 'three';
import { World, L_FX, L_GROUND, puffSystem } from './World.js';
import { buildRuins, buildGroundB, buildFragment, heightB } from './ruins.js';
import { makeRock, makeCar } from '../geometry/props.js';
import { rng, fbm3 } from '../core/noise.js';
export const ECL_DIR = new THREE.Vector3(.045, Math.sin(.335), -Math.cos(.335)).normalize();
export class RuinWorld extends World {
  constructor(lots, detail) {
    super('B'); const U = this.U; this.lots = lots; this.range = 130;
    U.uSunDir.value.copy(ECL_DIR); U.uSunCol.value.setRGB(4.4, 1.75, .60); U.uAmbUp.value.setRGB(.30, .130, .110); U.uAmbDn.value.setRGB(.085, .050, .056);
    const ctx = buildRuins(lots, detail), st = this.surface('archB.frag', { CUT: 1 }, { side: THREE.DoubleSide }); for (const c of ctx.chunks) this.chunk(c, st);
    const gm = this.surface('groundB.frag', {}, {}, 'ground.vert'); gm.userData.depth = null; this.add(buildGroundB(detail > .5 ? 1.35 : 2.2), gm, L_GROUND, false).frustumCulled = false;
    this.bakeVolume(ctx.lights, [-66, -2, -400], [132, 90, 660], [44, 26, 180]);
    const R = rng(17), dm = this.surface('archB.frag', { DEFORM: 2 }), V = 4;
    // rubble bound to the ground (lifts on reversal) + gravel + hovering field
    for (let v = 0; v < V; v++) { const A = [], B = [], C = []; const n = Math.round(620 * (.4 + .6 * detail)); for (let i = 0; i < n; i++) { const s = R() < .5 ? -1 : 1, big = R(), z = -350 + R() * 570, x = s * (i % 5 === 0 ? R() * 9 : 6.5 + Math.pow(R(), .7) * 13), sc = i % 5 === 0 ? .06 + R() * .22 : .14 + Math.pow(big, 4) * 1.9; A.push(x, heightB(x, z) + sc * .22, z, sc); B.push(R() - .5, R() - .5, R() - .5, .0001 * (R() < .5 ? 1 : -1)); C.push(R(), 0, 4 + Math.pow(R(), 1.5) * 34, R()); } this.instanced(makeRock(40 + v, v < 2 ? 2 : 1), A, B, C, dm); }
    for (let v = 0; v < V; v++) { const A = [], B = [], C = []; const n = Math.round(170 * (.4 + .6 * detail)); for (let i = 0; i < n; i++) { const z = -390 + R() * 540, far = R(), x = (R() - .5) * (18 + far * 44), y = 5 + Math.pow(R(), 1.25) * 74, sc = .16 + Math.pow(R(), 5) * 5.2 * (y > 14 ? 1 : .35); A.push(x, y, z, sc); B.push(R() - .5, R() - .5, R() - .5, (R() - .5) * .34 / (1 + sc)); C.push(R(), .3 + R() * .9, 6 + R() * 26, R()); } this.instanced(makeRock(80 + v, v < 2 ? 3 : 2), A, B, C, dm); }
    // colossal floating apartment fragments, each with an orbiting halo of grit
    const spots = [[-31, 44, -118, 1.0], [40, 66, -165, 1.25], [-46, 104, -240, 1.35], [21, 30, -62, .72], [-26, 30, -30, .75], [62, 118, -300, 1.6], [-70, 84, -230, 1.3], [6, 56, 40, .9], [-16, 42, 92, 1]]; for (let v = 0; v < 3; v++) { const A = [], B = [], C = []; spots.filter((_, i) => i % 3 === v).forEach((p) => { A.push(...p); B.push(.35 * (R() - .5), 1, .3 * (R() - .5), .035 * (R() < .5 ? -1 : 1)); C.push(R(), 1.3, 24, R() * .5); }); this.instanced(buildFragment(5 + v), A, B, C, dm); }
    { const A = [], B = [], C = []; for (const p of spots) for (let i = 0; i < 46; i++) { const a = R() * 6.283, r = (9 + R() * 9) * p[3]; A.push(p[0] + Math.cos(a) * r, p[1] - (4 + R() * 13) * p[3], p[2] + Math.sin(a) * r, .1 + Math.pow(R(), 3) * .8); B.push(R() - .5, R() - .5, R() - .5, (R() - .5) * .7); C.push(R(), 1, 24, R() * .5); } this.instanced(makeRock(121, 1), A, B, C, dm); }
    // wrecks
    for (let k = 0; k < 3; k++) { const A = [], B = [], C = []; for (let i = 0; i < 13; i++) { const s = R() < .5 ? -1 : 1, x = s * (3.4 + R() * 9), z = -330 + R() * 520; A.push(x, heightB(x, z) - .15, z, 1.05); B.push((R() - .5) * .25, 1, (R() - .5) * .25, .0001); C.push(R(), 0, 5 + R() * 15, .2 + R() * .8); } this.instanced(makeCar(k, true), A, B, C, dm); }
    puffSystem(this, ctx.puffs); this.particles(9500, this.fx('ash.vert', 'ash.frag', { uBox: { value: new THREE.Vector3(70, 40, 70) } }), 7); this.particles(1900, this.fx('ash.vert', 'ash.frag', { uBox: { value: new THREE.Vector3(18, 11, 18) } }), 8);
    this.addSky(); this.finish();
  }
  groundY(x, z) { return heightB(x, z); }
  update() {}
}
