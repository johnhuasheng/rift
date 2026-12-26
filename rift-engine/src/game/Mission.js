import * as THREE from 'three';
import { Entity } from './entities.js';
import { resolveCollision } from '../worlds/layout.js';
const V3 = THREE.Vector3;
/** key: desktop wording / touch wording */
const K = (d, t) => (document.body.classList.contains('touch') ? t : d);
const STAGES = [
  { n: '回收第一枚时间锚', d: () => '绿色光柱标出了位置，走过去拾取', a: { w: 'A', x: -4, z: -6, y: 1.5 } },
  { n: '第二枚在另一个世界', d: () => K('按左键撕开裂缝，走进去', '点“裂缝”撕开空间，走进去'), a: { w: 'B', x: 3, z: -34, y: 1.7 } },
  { n: '噬隙体闯进来了', d: () => K('等它靠近，对着它按左键：裂缝张开时会把它吞掉', '等它靠近，对着它点“裂缝”，把它吞掉'), kill: 3, spawn: 3 },
  { n: '这枚锚在躲你', d: () => K('靠近后按 E 冻结时间，趁它停住时抓住', '靠近后点“时间”冻结，趁它停住时抓住'), a: { w: 'A', x: 0, z: -72, y: 1.7, dart: 7 }, foes: 1 },
  { n: '锚飘在四十米高空', d: () => K('按 Q 反转重力，落向天空再走过去', '点“重力”反转，落向天空再走过去'), a: { w: 'A', x: -2, z: -138, y: 42.3 }, foes: 1 },
  { n: '凝视者在远处开火', d: () => K('裂缝能当盾牌：子弹会飞进另一个世界。逼近后对着它按左键', '裂缝能当盾牌：子弹会飞进另一个世界。逼近后对着它点“裂缝”'), kill: 2, spawn: 0, gz: 2 },
  { n: '它们开始成群行动', d: () => K('引它们扎堆再撕裂缝；也可以让它们追你穿过裂缝，再按右键把它们关在另一侧', '引它们扎堆再点“裂缝”；也可以让它们追你穿过裂缝，再点“闭合”关在另一侧'), kill: 7, spawn: 4, gz: 1 },
  { n: '最后一枚：又高又快', d: () => '它在另一个世界的高空乱窜，重力和时停要一起用', a: { w: 'B', x: 0, z: -190, y: 42.3, dart: 6 }, foes: 1, gz: 1 },
  { n: '奇点苏醒，两个世界正在坠向彼此', d: (g) => `在奇点旁边撕开裂缝把它吞掉，还差 ${3 - g.hits} 次。它每次受创都会逃进另一个世界`, boss: 1, foes: 2, gz: 1 },
];
/** one of three after every anchor; `max` caps how often it can stack */
const UP = [
  { id: 'R', max: 2, n: '裂口扩散', d: '裂缝张开时的吞噬范围 +2.5 米', f: (m) => (m.R += 2.5) },
  { id: 'kill', max: 2, n: '虹吸', d: '每次吞噬多返还 14 点能量', f: (m) => (m.kill += 14) },
  { id: 'fz', max: 2, n: '凝滞', d: '冻结时间的能量消耗减少四成', f: (m) => (m.fz *= .6) },
  { id: 'spd', max: 2, n: '轻身', d: '移动速度 +18%', f: (m) => (m.spd *= 1.18) },
  { id: 'cut', max: 1, n: '断界', d: '关闭裂缝时引爆，杀伤范围扩大一倍', f: (m) => (m.cut = 7.5) },
  { id: 'en', max: 2, n: '蓄能', d: '能量上限 +30', f: (m) => (m.emax += 30) },
  { id: 'hp', max: 2, n: '韧性', d: '生命上限 +40，并立即回满', f: (m) => (m.hmax += 40) },
  { id: 'well', max: 1, n: '引力井', d: '敞开的裂缝会持续吸入附近的敌人', f: (m) => (m.well = 1) },
  { id: 'cost', max: 1, n: '锋刃', d: '撕开裂缝只需 14 点能量', f: (m) => (m.cost = 14) },
  { id: 'exec', max: 1, n: '时停处决', d: '时间冻结时，碰到敌人就能击碎它', f: (m) => (m.exec = 1) },
];
const LAIR = [{ w: 'B', x: 0, y: 9, z: -225 }, { w: 'A', x: 0, y: 9, z: -200 }, { w: 'B', x: 0, y: 10, z: -262 }];
export class Mission {
  constructor(E, ui) { this.E = E; this.ui = ui; this.on = false; this.foes = [0, 1, 2, 3, 4, 5].map(() => new Entity(E, 1)); for (let i = 0; i < 4; i++) this.foes.push(new Entity(E, 4)); this.orbs = Array.from({ length: 14 }, () => new Entity(E, 5)); this.anchor = new Entity(E, 2); this.boss = new Entity(E, 3); }
  get target() { return this.anchor.on ? this.anchor : this.boss.on ? this.boss : null; }
  start(level = 1) { this.stop(); this.level = level; this.sp = 1 + (level - 1) * .14; this.on = true; this.t = 0; this.m = { R: 6, kill: 24, fz: 1, spd: 1, cut: 3.6, emax: 100, hmax: 100, well: 0, cost: 20, exec: 0 }; this.owned = {}; this.choices = null; this.offerT = 0; this.E.player.boost = 1; this.hp = 100; this.en = 100; this.kills = 0; this.deaths = 0; this.got = 0; this.hits = 0; this.hurtT = 9; this.safe = { w: 'A', p: new V3(1.5, 1.72, 34) }; this.go(0); this.ui.mission(true); }
  stop() { this.on = false; this.choices = null; this.offerT = 0; this.E.player.boost = 1; for (const o of this.orbs) o.remove(); this.ui.offer(null); for (const f of this.foes) f.remove(); this.anchor.remove(); this.boss.remove(); this.ui.mission(false); }
  go(i) { this.i = i; const s = this.s = STAGES[i]; this.sk = 0; this.spT = s.kill ? 1.2 : 5; this.anchor.remove(); if (s.a) { const a = s.a, W = this.E[a.w]; this.anchor.place(a.w, a.x, a.y > 20 ? a.y : W.groundY(a.x, a.z) + a.y, a.z); this.home = this.anchor.p.clone(); this.ph = Math.random() * 6; } if (s.boss) { this.left = Math.max(70, 135 - this.level * 15); this.lair(0); this.E.audio.hit('warn'); } this.ui.objective(s.n, s.d(this), i, STAGES.length); }
  lair(k) { const l = LAIR[k]; this.boss.place(l.w, l.x, l.y, l.z); this.boss.scale = .01; this.boss.busy = 0; }
  // ── gates: powers now cost something ──
  can(code) { if (!this.on) return true; const E = this.E; if (code === 'rift') { if (this.en < this.m.cost) { this.ui.toast('能量不足'); return false; } this.en -= this.m.cost; return true; } if (code === 'KeyE' && !E.frozen && this.en < 12) { this.ui.toast('能量不足'); return false; } if (code === 'KeyQ' && !E.inverted && this.en < 12) { this.ui.toast('能量不足'); return false; } if (code === 'KeyF' || code === 'KeyC') { this.ui.toast('任务中不可用，可在“自由探索”里使用'); return false; } return true; }
  /** a tear just opened: anything standing in it is torn out of reality */
  onTear(r) { if (!this.on) return; const c = new V3().setFromMatrixPosition(r.pose[this.E.world.id]); let n = 0; for (const f of this.foes) if (f.on && !f.dead && f.w === this.E.world.id && f.p.distanceTo(c) < this.m.R) { this.kill(f, c); n++; } if (n > 1) this.ui.toast(`一次吞噬 ${n} 只`); const b = this.boss; if (b.on && !b.busy && b.w === this.E.world.id && b.p.distanceTo(c) < 15) this.wound(c); }
  /** closing a tear cuts what is near it and strands what followed you out */
  onClose(r) { if (!this.on) return; for (const id of ['A', 'B']) { const c = new V3().setFromMatrixPosition(r.pose[id]); for (const f of this.foes) if (f.on && !f.dead && f.w === id && (f.p.distanceTo(c) < this.m.cut || (id !== this.E.world.id && f.p.distanceTo(c) < 40))) this.kill(f, c); } }
  kill(f, c) { f.dead = 1e-3; f.u.uPull.value.copy(c); this.kills++; this.sk++; this.en = Math.min(this.m.emax, this.en + this.m.kill); this.E.audio.hit('kill'); this.E.wave(c, .5); }
  wound(c) { const b = this.boss; b.busy = 1e-3; b.u.uPull.value.copy(c); this.hits++; this.en = Math.min(this.m.emax, this.en + 40); this.E.shake = 1; this.E.flash = .35; this.E.wave(b.p.clone(), 1.4); this.E.audio.hit('cross'); this.E.audio.hit('kill'); this.ui.objective(this.s.n, this.s.d(this), this.i, STAGES.length); }
  offer() { const a = UP.filter((u) => (this.owned[u.id] || 0) < u.max); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } this.choices = a.slice(0, 3); this.E.charge = null; this.ui.offer(this.choices, this.owned); }
  pick(i) { const u = this.choices?.[i]; if (!u) return; this.owned[u.id] = (this.owned[u.id] || 0) + 1; u.f(this.m); this.E.player.boost = this.m.spd; if (u.id === 'hp') this.hp = this.m.hmax; if (u.id === 'en') this.en = this.m.emax; this.choices = null; this.ui.offer(null); this.ui.toast(`获得强化：${u.n}`); this.E.audio.hit('take'); }
  spawn(kind = 1) { const f = this.foes.find((x) => !x.on && x.kind === kind), E = this.E, P = E.player; if (!f) return; const a = Math.random() < .7 ? -1 : 1, fw = E.fwd(), z = P.p.z + Math.sign(fw.z || -1) * -a * (17 + Math.random() * 8), x = (Math.random() - .5) * 14; const y = P.p.y > 20 ? P.p.y : E.world.groundY(x, z) + (kind === 4 ? 4.5 : 1.6); f.place(E.world.id, x, y, z); f.dead = 0; f.st = 'seek'; f.cd = 1.2 + Math.random(); f.born = 0; f.lost = 0; f.scale = .01; E.audio.hit('spawn'); }
  hurt(d, dir) { if (this.hurtT < .9) return; this.hurtT = 0; this.hp -= d; const P = this.E.player; P.v.addScaledVector(dir, 9); P.grounded = false; this.E.shake = .55; this.ui.hurt(); this.E.audio.hit('hurt'); if (this.hp <= 0) this.die(); }
  die() { this.deaths++; this.t += 15; this.hp = this.m.hmax; this.en = Math.max(this.en, 70); for (const o of this.orbs) o.remove(); for (const f of this.foes) f.remove(); this.spT = 5; const E = this.E; E.clearRifts(); E.charge = null; E.setFreeze(false); E.setGravity(false); E.setWorld(this.safe.w); E.player.p.copy(this.safe.p); E.player.v.set(0, 0, 0); E.cutNext(); E.ui.world(this.safe.w); E.flash = .5; this.ui.toast('你被撕碎了 · 从上一枚锚重来，用时 +15 秒'); }
  take() { const E = this.E, c = this.anchor.p.clone(); this.got++; this.anchor.remove(); E.wave(c, 1); E.flash = .12; this.en = this.m.emax; this.hp = Math.min(this.m.hmax, this.hp + 35); E.audio.hit('take'); this.offerT = .8; const w = E.world, z = c.z; this.safe = { w: w.id, p: new V3(1.5, w.groundY(1.5, z) + 1.72, z) }; this.ui.toast(`时间锚 ${this.got} / 5`); this.next(); }
  next() { if (this.i + 1 < STAGES.length) this.go(this.i + 1); }
  win() { const E = this.E; this.on = false; for (const f of this.foes) f.remove(); this.boss.remove(); for (const o of this.orbs) o.remove(); this.offerT = 0; E.setFreeze(false); E.setGravity(false); E.flash = 1.2; E.audio.hit('take'); const s = this.t, rank = s < 240 && !this.deaths ? 'S' : s < 360 && this.deaths < 2 ? 'A' : s < 540 ? 'B' : 'C'; let best = null; try { best = +localStorage.getItem('rift-best-' + this.level) || null; if (!best || s < best) localStorage.setItem('rift-best-' + this.level, s); } catch { } this.ui.result({ level: this.level, rank, time: s, kills: this.kills, deaths: this.deaths, best, record: !best || s < best }); }
  fail() { for (const f of this.foes) f.remove(); this.deaths++; this.hits = 0; this.left = Math.max(70, 135 - this.level * 15); this.t += 15; this.hp = this.m.hmax; this.en = this.m.emax; for (const o of this.orbs) o.remove(); const E = this.E; E.clearRifts(); E.setFreeze(false); E.setGravity(false); E.setWorld(this.safe.w); E.player.p.copy(this.safe.p); E.cutNext(); E.ui.world(this.safe.w); this.lair(0); E.flash = 1; this.ui.toast('两个世界相撞了 · 重新挑战奇点'); this.ui.objective(this.s.n, this.s.d(this), this.i, STAGES.length); }
  step(dt, wt) {
    if (!this.on) return; if (this.offerT > 0 && (this.offerT -= dt) <= 0) this.offer(); const E = this.E, P = E.player, id = E.world.id, s = this.s; this.t += dt; this.hurtT += dt;
    // energy economy
    this.en += dt * (E.frozen ? -10 * this.m.fz : E.inverted ? -2.5 : 8); if (this.en <= 0) { this.en = 0; if (E.frozen) { E.setFreeze(false); this.ui.toast('能量耗尽，时间恢复'); } else if (E.inverted) { E.setGravity(false); this.ui.toast('能量耗尽，重力恢复'); } } this.en = Math.min(this.m.emax, this.en); if (this.hurtT > 7) this.hp = Math.min(this.m.hmax, this.hp + dt * 6);
    // anchor
    const a = this.anchor; if (a.on) { a.u.uSpin.value += dt * (.4 + .6 * E.ts); const d0 = a.w === id ? a.p.distanceTo(P.p) : 99; if (s.a.dart) { this.ph += wt * 2.1; const r = s.a.dart; a.p.set(this.home.x + Math.cos(this.ph) * r, this.home.y + Math.sin(this.ph * 1.7) * (s.a.y > 20 ? .5 : .7), this.home.z + Math.sin(this.ph) * r * 1.3); if (d0 < 4.2 && E.ts > .25) { this.ph += Math.PI * (.7 + Math.random() * .6); E.wave(a.p.clone(), .3); E.audio.hit('blink'); this.blink = (this.blink || 0) + 1; if (this.blink % 3 === 1) this.ui.toast(K('它跳走了：先按 E 再靠近', '它跳走了：先点“时间”再靠近')); } } else a.p.y = this.home.y + Math.sin(G_t(E) * 1.4) * .12; a.sync(); if (a.w === id && a.p.distanceTo(P.p) < 1.9) this.take(); }
    // riftlings
    const cnt = (k) => this.foes.filter((f) => f.on && !f.dead && f.kind === k).length, r = cnt(1), z = cnt(4), left = s.kill ? s.kill - this.sk - r - z : 9, up = this.level - 1; this.spT -= wt; if (this.spT <= 0 && left > 0 && !this.offerT) { const wr = s.kill ? (s.spawn ? s.spawn + up : 0) : s.foes ? s.foes + up : 0, wz = s.gz ? Math.min(4, s.gz + (up >> 1)) : 0; if (z < wz) { this.spawn(4); this.spT = s.kill ? 2 : 7; } else if (r < wr) { this.spawn(1); this.spT = s.kill ? 2.2 : s.boss ? 5 : 9; } } for (const f of this.foes) if (f.on) this.think(f, dt, wt); for (const o of this.orbs) if (o.on) this.fly(o, dt, wt); if (this.offerT <= 0) this.offerT = 0; if (s.kill && this.sk >= s.kill) { this.ui.toast('清除完毕'); this.next(); }
    // singularity
    const b = this.boss; if (b.on) { b.u.uSpin.value += wt; this.left -= wt; const near = b.w === id ? b.p.distanceTo(P.p) : 99; if (b.busy) { b.busy += dt / 1.5; b.u.uDie.value = Math.min(1, b.busy); b.u.uHot.value = 1; b.sync(.28); if (b.busy > 1) { if (this.hits >= 3) return this.win(); this.lair(this.hits); this.ui.toast('它逃进了另一个世界'); } } else { b.scale += (1 - b.scale) * Math.min(1, dt * 1.4); b.u.uHot.value = Math.max(0, .25 * Math.sin(G_t(E) * 5)); b.yaw += wt * .1; b.sync(.28); if (near < 60) E.shake = Math.max(E.shake || 0, .10 * (1 - near / 60)); if (near < 24 && !E.frozen) { const d = b.p.clone().sub(P.p); d.y = 0; d.normalize(); P.v.addScaledVector(d, wt * (24 - near) * 1.1); } if (near < 6.2) this.hurt(35, P.p.clone().sub(b.p).setY(.2).normalize()); } if (this.left <= 0) this.fail(); }
  }
  think(f, dt, wt) {
    const E = this.E, P = E.player, id = E.world.id, W = E[f.w]; f.u.uSpin.value += wt * (2 + f.u.uCharge.value * 7); if (f.dead) { f.dead += dt / .75; f.u.uDie.value = Math.min(1, f.dead); f.sync(); if (f.dead >= 1) f.remove(); return; } f.scale += (1.05 - f.scale) * Math.min(1, wt * 3); f.born += wt; f.cd -= wt;
    if (f.w === id && this.m.exec && E.ts < .3 && f.p.distanceTo(P.p) < 2) return this.kill(f, f.p.clone());
    if (f.w === id && this.m.well) for (const r of E.rifts) if (r.active && r.state === 'open') { const e = r.pose[id].elements, q = new V3(e[12], e[13], e[14]).sub(f.p), l = q.length(); if (l < 9.5) { f.p.addScaledVector(q, wt * (10.5 - l) * .85 / Math.max(l, .5)); if (l < 1.7) return this.kill(f, new V3(e[12], e[13], e[14])); } }
    if (f.kind === 4) return this.gaze(f, wt);
    let goal = P.p; if (f.w !== id) { const r = E.rifts.find((x) => x.active && x.state === 'open'); if (r) { const e = r.pose[f.w].elements, c = new V3(e[12], e[13], e[14]); const side = Math.sign(f.p.clone().applyMatrix4(r.inv[f.w]).z) || 1; goal = c.addScaledVector(new V3(e[8], e[9], e[10]), -side * 1.5); f.lost = 0; } else { f.lost += wt; if (f.lost > 4) { f.remove(); this.spT = Math.min(this.spT, 1.5); } f.sync(); return; } }
    const d = goal.clone().sub(f.p), L = d.length() || 1; d.divideScalar(L); const same = f.w === id;
    if (f.st === 'seek') { const sp = (same ? 4.6 : 7) * this.sp; f.v.lerp(d.clone().multiplyScalar(L > 3 ? sp : sp * .3).add(new V3(Math.sin(f.born * 1.7) * 1.5, Math.sin(f.born * 2.3) * .5, 0)), Math.min(1, wt * 2.4)); if (same && L < 8.5 && f.cd <= 0) { f.st = 'charge'; f.ct = 0; E.audio.hit('charge'); } }
    else if (f.st === 'charge') { f.ct += wt; f.v.multiplyScalar(Math.max(0, 1 - wt * 6)); f.u.uCharge.value = Math.min(1, f.ct / .75); if (f.ct > .8 / this.sp) { f.st = 'dash'; f.ct = 0; f.v.copy(d).multiplyScalar(19 * this.sp); } }
    else { f.ct += wt; f.u.uCharge.value = 1 - f.ct / .6; if (f.ct > .6) { f.st = 'seek'; f.cd = 1.5 + Math.random(); f.u.uCharge.value = 0; f.v.multiplyScalar(.2); } }
    const p0 = f.p.clone(); f.p.addScaledVector(f.v, wt); resolveCollision(E.lots, f.p, .9); f.p.y = Math.max(f.p.y, W.groundY(f.p.x, f.p.z) + 1.1); f.yaw = Math.atan2(d.x, d.z);
    for (const r of E.rifts) if (r.crossed(f.w, p0, f.p)) { const M = r.xform(f.w), a = Math.atan2(M.elements[8], M.elements[10]); f.p.applyMatrix4(M); f.v.applyAxisAngle(new V3(0, 1, 0), a); f.enter(f.w === 'A' ? 'B' : 'A'); break; }
    for (const o of this.foes) if (o !== f && o.on && o.w === f.w) { const q = f.p.clone().sub(o.p), l = q.length(); if (l < 2.4 && l > .01) f.p.addScaledVector(q, wt * (2.4 - l) / l); }
    if (f.w === id && E.ts > .15 && f.p.distanceTo(P.p) < 1.35) { this.hurt(f.st === 'dash' ? 28 : 14, P.p.clone().sub(f.p).setY(.25).normalize()); f.st = 'seek'; f.cd = 2; f.u.uCharge.value = 0; f.v.multiplyScalar(-.4); } f.sync(f.st === 'dash' ? .5 : 0);
  }
  /** keeps its distance and spits slow orbs; tears swallow the orbs whole */
  gaze(f, wt) {
    const E = this.E, P = E.player, id = E.world.id; if (f.w !== id) { f.lost += wt; if (f.lost > 4) { f.remove(); this.spT = Math.min(this.spT, 1.5); } f.sync(); return; } f.lost = 0;
    const d = P.p.clone().sub(f.p), h = Math.hypot(d.x, d.z) || 1, hi = P.p.y > 20, ty = P.p.y + (hi ? -2.4 : 2.6) + Math.sin(f.born * .9) * .5, k = h > 17 ? 1 : h < 11 ? -1 : 0, sp = 3.4 * this.sp; f.v.lerp(new V3(d.x / h * k * sp - d.z / h * Math.sin(f.born * .5) * 1.8, (ty - f.p.y) * 1.2, d.z / h * k * sp + d.x / h * Math.sin(f.born * .5) * 1.8), Math.min(1, wt * 2)); f.p.addScaledVector(f.v, wt); resolveCollision(E.lots, f.p, 1); f.yaw = Math.atan2(d.x, d.z);
    if (f.st === 'seek') { f.u.uCharge.value *= Math.exp(-wt * 5); if (f.cd <= 0 && h < 34) { f.st = 'charge'; f.ct = 0; E.audio.hit('charge'); } } else { f.ct += wt; f.u.uCharge.value = Math.min(1, f.ct / .9); if (f.ct > 1) { f.st = 'seek'; f.cd = 2.1 / this.sp; const o = this.orbs.find((x) => !x.on); if (o) { const v = d.clone().normalize(); o.place(f.w, f.p.x + v.x * 1.1, f.p.y + v.y * 1.1, f.p.z + v.z * 1.1); o.v.copy(v).multiplyScalar(11 * this.sp); o.life = 4.5; o.by = f; E.audio.hit('blink'); } } } f.sync(Math.atan2(-d.y, h));
  }
  fly(o, dt, wt) {
    const E = this.E, P = E.player; o.life -= wt; o.u.uSpin.value += wt; const a = o.p.clone(); o.p.addScaledVector(o.v, wt); const q = o.p.clone(); resolveCollision(E.lots, q, .1); if (o.life <= 0 || o.p.y < E[o.w].groundY(o.p.x, o.p.z) || q.distanceToSquared(o.p) > .01) return o.remove();
    for (const r of E.rifts) if (r.crossed(o.w, a, o.p)) { const M = r.xform(o.w), t = Math.atan2(M.elements[8], M.elements[10]); o.p.applyMatrix4(M); o.v.applyAxisAngle(new V3(0, 1, 0), t); o.enter(o.w === 'A' ? 'B' : 'A'); break; }
    if (wt > 0) for (const f of this.foes) if (f.on && !f.dead && f !== o.by && f.w === o.w && f.p.distanceTo(o.p) < 1.1) { this.kill(f, f.p.clone()); this.ui.toast('借刀杀人'); return o.remove(); }
    if (o.w === E.world.id && E.ts > .15 && o.p.distanceTo(P.p) < .8) { this.hurt(18, o.v.clone().normalize().setY(.15)); return o.remove(); } o.sync();
  }
  /** spare dynamic light follows whatever matters most in that universe */
  light(id, P, C) { const a = this.anchor, b = this.boss; if (b.on && b.w === id) { P.set(b.p.x, b.p.y, b.p.z, 46); C.set(22, 8, 34, 1); return; } if (a.on && a.w === id) { P.set(a.p.x, a.p.y, a.p.z, 17); C.set(3.4, 5.6, 1.7, 1); return; } const f = this.foes.find((x) => x.on && x.w === id && x.u.uCharge.value > .2) || this.foes.find((x) => x.on && x.w === id); if (f) { const k = 1 + f.u.uCharge.value * 5; P.set(f.p.x, f.p.y, f.p.z, 13); f.kind === 4 ? C.set(4 * k, 1.7 * k, .3 * k, 1) : C.set(4 * k, .4 * k, .5 * k, 1); } }
}
const G_t = (E) => E.real;
