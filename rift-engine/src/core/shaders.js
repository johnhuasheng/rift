import * as THREE from 'three';
const raw = import.meta.glob('../shaders/*.{glsl,vert,frag}', { query: '?raw', import: 'default', eager: true });
export const S = {};
for (const k in raw) S[k.split('/').pop()] = raw[k];
Object.assign(THREE.ShaderChunk, {
  rift_common: S['common.glsl'], rift_light: S['lighting.glsl'], rift_deform: S['deform.glsl'],
  rift_cut: S['cut.glsl'], rift_sdf: S['riftsdf.glsl'],
});
/** Uniforms shared by reference across every material in the engine. */
export const G = {
  uNoise: { value: null }, uTime: { value: 0 }, uReal: { value: 0 }, uFreeze: { value: 0 }, uLift: { value: 0 }, uMirror: { value: 0 },
  uFall: { value: 0 }, uRate: { value: 1 }, uRes: { value: new THREE.Vector2(1, 1) }, uScene: { value: null },
};
/** Quality-dependent #defines; materials register here so a tier switch recompiles them all. */
export const Q = { SHADOW_TAPS: 8, REFL_TAPS: 7, FOG_STEPS: 24, MARCH_DIST: '240.0', FAR_K: '.0042', AO_TAPS: 10, DOF_TAPS: 40, PLASMA_STEPS: 12 };
const live = new Set();
export function mat(vert, frag, { uniforms = {}, defines = {}, ...rest } = {}) {
  const m = new THREE.ShaderMaterial({ vertexShader: S[vert], fragmentShader: S[frag], defines: { ...Q, ...defines }, ...rest });
  m.uniforms = { ...G, ...uniforms };
  live.add(m); return m;
}
/** start every program at once; the driver compiles them on several threads instead of one by one at first use */
export function compileAll(R, cam) { const s = new THREE.Scene(), g = new THREE.BufferGeometry(); for (const m of live) s.add(new THREE.Mesh(g, m)); R.compile(s, cam); }
export function applyDefines(q) {
  let ch = false; for (const k in q) if (k in Q && Q[k] !== q[k]) { Q[k] = q[k]; ch = true; }
  if (ch) for (const m of live) { for (const k in Q) m.defines[k] = Q[k]; m.needsUpdate = true; }
}
