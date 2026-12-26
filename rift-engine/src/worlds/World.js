import * as THREE from 'three';
import { G, mat } from '../core/shaders.js';
export const L_SOLID = 0, L_FX = 1, L_GROUND = 2, L_HOLO = 3, L_CAST = 5;
const BIAS = new THREE.Matrix4().set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1);
const HALF = new Uint16Array(1);
/** Base universe: private scene graph, light rig, baked neon volume, shadow map, LOD selection. */
export class World {
  constructor(id) {
    this.id = id; this.scene = new THREE.Scene(); this.scene.matrixWorldAutoUpdate = false; this.lods = []; this.casters = []; this.scalable = []; this.tag = id === 'A' ? { WORLD_A: 1 } : { WORLD_B: 1 };
    this.U = { uShadow: { value: null }, uShadowMat: { value: new THREE.Matrix4() }, uShadowTexel: { value: 1 / 2048 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() }, uAmbUp: { value: new THREE.Color() }, uAmbDn: { value: new THREE.Color() }, uVol: { value: null }, uVolMin: { value: new THREE.Vector3() }, uVolInv: { value: new THREE.Vector3() }, uDynPos: { value: [0, 1, 2, 3].map(() => new THREE.Vector4(0, 0, 0, 0)) }, uDynCol: { value: [0, 1, 2, 3].map(() => new THREE.Vector4()) }, uFlash: { value: 0 }, uRefl: { value: null }, uReflMat: { value: new THREE.Matrix4() }, uReflOn: { value: 0 } };
    this.scam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 1200); this.scam.layers.set(L_CAST); this.range = 90;
  }
  surface(frag, defines = {}, extra = {}, vert = 'arch.vert') {
    const d = { ...this.tag, ...defines }, m = mat(vert, frag, { uniforms: { ...this.U, ...(extra.uniforms || {}) }, defines: d, side: extra.side ?? THREE.FrontSide });
    m.userData.depth = mat('depth.vert', 'depth.frag', { uniforms: this.U, defines: d, side: THREE.DoubleSide, colorWrite: false }); return m;
  }
  fx(vert, frag, extra = {}, defines = {}) { return mat(vert, frag, { uniforms: { ...this.U, ...extra }, defines: { ...this.tag, ...defines }, transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide }); }
  add(geo, material, layer = L_SOLID, cast = true, order = 0) { const m = new THREE.Mesh(geo, material); m.layers.set(layer); m.matrixAutoUpdate = false; m.renderOrder = order; if (cast && material.userData.depth) { m.layers.enable(L_CAST); this.casters.push(m); } if (geo.isInstancedBufferGeometry) m.frustumCulled = false; this.scene.add(m); return m; }
  chunk(c, material) { const hi = this.add(c.hi, material), lo = c.lo ? this.add(c.lo, material) : null; if (lo) { const s = c.hi.boundingSphere; this.lods.push({ hi, lo, c: s.center, r: s.radius, far: c.far }); lo.visible = false; } }
  selectLOD(p, bias = 1) { for (const l of this.lods) { const near = l.c.distanceTo(p) - l.r * .5 < l.far * bias; l.hi.visible = near; l.lo.visible = !near; } }
  instanced(builder, A, B, C, material, layer = L_SOLID, cast = true, order = 0) { const g = builder.isBufferGeometry ? builder : builder.build(new THREE.InstancedBufferGeometry()); const s = (n, a) => g.setAttribute(n, new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); s('iA', A); if (B) s('iB', B); if (C) s('iC', C); g.instanceCount = A.length / 4; const m = this.add(g, material, layer, cast, order); m.userData.full = g.instanceCount; this.scalable.push(m); return m; }
  particles(n, material, order = 5) { const g = quadGeo(), a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute('aR', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n; const m = this.add(g, material, L_FX, false, order); m.userData.full = n; this.scalable.push(m); return m; }
  setDensity(k) { for (const m of this.scalable) m.geometry.instanceCount = Math.max(1, Math.round(m.userData.full * k)); }
  /** splat every static emitter into a half-float 3D texture: unlimited lights for surfaces, rain and fog */
  bakeVolume(lights, min, size, dim) {
    const [X, Y, Z] = dim, F = new Float32Array(X * Y * Z * 3), c = [size[0] / X, size[1] / Y, size[2] / Z];
    for (const l of lights) { const r = l.r * 1.6, a = [l.x, l.y, l.z].map((v, i) => [Math.max(0, Math.floor((v - r - min[i]) / c[i])), Math.min(dim[i] - 1, Math.ceil((v + r - min[i]) / c[i]))]);
      for (let z = a[2][0]; z <= a[2][1]; z++) for (let y = a[1][0]; y <= a[1][1]; y++) for (let x = a[0][0]; x <= a[0][1]; x++) { const dx = min[0] + (x + .5) * c[0] - l.x, dy = min[1] + (y + .5) * c[1] - l.y, dz = min[2] + (z + .5) * c[2] - l.z, d2 = dx * dx + dy * dy + dz * dz; let w = 1 - d2 / (r * r); if (w <= 0) continue; w = w * w * l.I / (d2 * .42 + 3.2); const q = ((z * Y + y) * X + x) * 3; F[q] += l.c[0] * w; F[q + 1] += l.c[1] * w; F[q + 2] += l.c[2] * w; } }
    const D = new Uint16Array(X * Y * Z * 4); for (let i = 0; i < X * Y * Z; i++) { for (let k = 0; k < 3; k++) D[i * 4 + k] = THREE.DataUtils.toHalfFloat(Math.min(F[i * 3 + k], 60)); D[i * 4 + 3] = 15360; }
    const t = new THREE.Data3DTexture(D, X, Y, Z); t.format = THREE.RGBAFormat; t.type = THREE.HalfFloatType; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.U.uVol.value = t; this.U.uVolMin.value.set(...min); this.U.uVolInv.value.set(1 / size[0], 1 / size[1], 1 / size[2]);
  }
  setShadowSize(n) { this.srt?.dispose(); const rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: true, format: THREE.RedFormat, generateMipmaps: false }); rt.depthTexture = new THREE.DepthTexture(n, n, THREE.UnsignedIntType); rt.depthTexture.compareFunction = THREE.LessEqualCompare; rt.depthTexture.minFilter = rt.depthTexture.magFilter = THREE.LinearFilter; this.srt = rt; this.U.uShadow.value = rt.depthTexture; this.U.uShadowTexel.value = 1 / n; this.sn = n; }
  renderShadow(R, focus, fwd) {
    const c = this.scam, s = this.range, d = this.U.uSunDir.value; c.left = c.bottom = -s; c.right = c.top = s; c.near = 1; c.far = 900; c.updateProjectionMatrix();
    const t = focus.clone(); t.y = Math.min(t.y, 30); t.addScaledVector(fwd, s * .55); c.position.copy(t).addScaledVector(d, 480); c.up.set(0, 1, 0); c.lookAt(t); c.updateMatrixWorld();
    const px = 2 * s / this.sn, v = t.applyMatrix4(c.matrixWorldInverse), ox = v.x - Math.round(v.x / px) * px, off = new THREE.Vector3().setFromMatrixPosition(c.matrixWorld); const rx = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 0), ry = new THREE.Vector3().setFromMatrixColumn(c.matrixWorld, 1); const sx = off.dot(rx), sy = off.dot(ry); c.position.addScaledVector(rx, Math.round(sx / px) * px - sx).addScaledVector(ry, Math.round(sy / px) * px - sy); c.updateMatrixWorld();
    for (const m of this.casters) { m.userData.mat = m.material; m.material = m.material.userData.depth; } R.setRenderTarget(this.srt); R.clear(true, true, false); R.render(this.scene, c); for (const m of this.casters) m.material = m.userData.mat;
    this.U.uShadowMat.value.copy(BIAS).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  }
  addSky() { const g = new THREE.IcosahedronGeometry(1, 3), m = mat('sky.vert', 'sky.frag', { uniforms: this.U, defines: this.tag, side: THREE.BackSide, depthWrite: false }); const s = this.add(g, m, L_SOLID, false, 100); s.frustumCulled = false; }
  finish() { this.scene.updateMatrixWorld(true); }
}
export function quadGeo() { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-.5, -.5, 0, .5, -.5, 0, .5, .5, 0, -.5, .5, 0]), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2)); g.setIndex([0, 1, 2, 0, 2, 3]); return g; }
export function puffSystem(w, list) { const A = [], B = [], C = []; for (const p of list) for (let i = 0; i < p.n; i++) { A.push(...p.p, p.s); B.push(...p.c, p.a); C.push(i / p.n + Math.random() * .1, p.rate, p.rise, p.wind); } const g = quadGeo(); return w.instanced(g, A, B, C, w.fx('puff.vert', 'puff.frag'), L_FX, false, 2); }
