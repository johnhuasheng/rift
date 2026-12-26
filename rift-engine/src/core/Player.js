import * as THREE from 'three';
import { resolveCollision } from '../worlds/layout.js';
const EYE = 1.72, UP = new THREE.Vector3(0, 1, 0), Zax = new THREE.Vector3(0, 0, 1);
/** first-person body that keeps walking when up becomes down */
export class Player {
  constructor() { this.p = new THREE.Vector3(0, EYE, 30); this.v = new THREE.Vector3(); this.yaw = 0; this.pitch = 0; this.flip = 0; this.fly = false; this.bob = 0; this.q = new THREE.Quaternion(); this.grounded = true; this.land = 0; this.sens = 1; }
  ceiling(world, x, z, y) { return world.id === 'A' && Math.abs(z + 105) < 6.5 && y < 17 ? 15.5 : 44 + Math.sin(x * .1) * .4; }
  look(dx, dy, s = .0021 * this.sens) { const c = Math.cos(this.flip * Math.PI); this.yaw -= dx * s * c; this.pitch = Math.max(-1.52, Math.min(1.52, this.pitch - dy * s * c)); }
  orient(q = this.q) { q.setFromEuler(new THREE.Euler(this.pitch, this.yaw, 0, 'YXZ')); if (this.flip > 1e-4) q.multiply(new THREE.Quaternion().setFromAxisAngle(Zax, this.flip * Math.PI)); return q; }
  update(dt, ax, world, inverted) {
    this.flip += ((inverted ? 1 : 0) - this.flip) * (1 - Math.exp(-dt * 2.6)); if (Math.abs(this.flip - (inverted ? 1 : 0)) < 1e-3) this.flip = inverted ? 1 : 0; const q = this.orient(), sp = (this.fly ? 13 : 5) * (ax.run ? (this.fly ? 3 : 2.1) : 1) * (this.boost || 1);
    const f = new THREE.Vector3(0, 0, -1).applyQuaternion(q), r = new THREE.Vector3(1, 0, 0).applyQuaternion(q); if (!this.fly) { f.y = 0; r.y = 0; f.normalize(); r.normalize(); } const w = new THREE.Vector3().addScaledVector(f, -ax.z).addScaledVector(r, ax.x); if (w.lengthSq() > 1) w.normalize(); w.multiplyScalar(sp);
    const g = inverted ? 1 : -1, k = 1 - Math.exp(-dt * (this.fly ? 3.2 : this.grounded ? 11 : 2.2)); this.v.x += (w.x - this.v.x) * k; this.v.z += (w.z - this.v.z) * k;
    if (this.fly) this.v.y += (w.y + ax.y * sp * .7 * -g - this.v.y) * k; else { this.v.y += g * 11.5 * dt; if (this.grounded && ax.y > 0) { this.v.y = -g * 5.4; this.grounded = false; } }
    this.p.addScaledVector(this.v, dt); resolveCollision(world.lots, this.p, .55, 0); this.p.x = Math.max(-240, Math.min(240, this.p.x)); this.p.z = Math.max(-385, Math.min(240, this.p.z));
    const lo = world.groundY(this.p.x, this.p.z) + (inverted ? .5 : EYE), hi = this.fly ? 230 : inverted ? this.ceiling(world, this.p.x, this.p.z, this.p.y) - EYE : 260; const was = this.grounded; this.grounded = false; if (this.p.y < lo) { if (!inverted && !was && this.v.y < -4) this.land = Math.min(.22, -this.v.y * .014); this.p.y += (lo - this.p.y) * (lo - this.p.y > .4 ? 1 : 1 - Math.exp(-dt * 22)); if (this.v.y < 0) this.v.y = 0; if (!inverted) this.grounded = true; } if (this.p.y > hi) { this.p.y = hi; if (this.v.y > 0) this.v.y *= -.12; if (inverted) this.grounded = true; } if (!inverted && was && !this.grounded && this.v.y <= 0 && this.p.y - lo < .35 && !this.fly) { this.p.y = lo; this.grounded = true; }
    const s = Math.hypot(this.v.x, this.v.z); if (this.grounded && !this.fly) this.bob += s * dt * 1.55; this.land *= Math.exp(-dt * 7); this.amp = this.grounded && !this.fly ? Math.min(1, s / 5) : 0;
  }
  camera(cam) { const u = this.flip > .5 ? -1 : 1, a = this.amp || 0; cam.position.copy(this.p); cam.position.y += (Math.sin(this.bob * 2) * .032 * a - this.land) * u; this.orient(cam.quaternion); cam.quaternion.multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0, Math.sin(this.bob) * .0035 * a))); }
  teleport(M) { this.p.applyMatrix4(M); const a = Math.atan2(M.elements[8], M.elements[10]); this.yaw += a; this.v.applyAxisAngle(UP, a); }
}
