from sub import sub
sub('shaders/entity.vert',[("#if KIND==1\n","#if KIND==1||KIND==4\n"),("  #else\n    if(s>.5){ mat2 r=rot(uSpin*(s>1.5","  #elif KIND==5\n    if(s>.5){ mat3 m=axisRot(normalize(vec3(.3,1.,.2)),uSpin*4.); p=m*p; n=m*n; }\n  #else\n    if(s>.5){ mat2 r=rot(uSpin*(s>1.5")])
sub('shaders/entity.frag',[("  #if KIND==1\n","  #if KIND==5\n    c=vM.y>.5?vec3(1.,.42,.06)*7.:mix(vec3(1.,.38,.05)*5.,vec3(1.,.9,.7)*12.,sat(dot(N,V)*1.3-.2));\n  #elif KIND==1||KIND==4\n    #if KIND==4\n      const vec3 HC=vec3(1.,.46,.05);\n    #else\n      const vec3 HC=vec3(1.,.06,.10);\n    #endif\n"),
 ("s.emi=vec3(1.,.06,.10)*(","s.emi=HC*(")])
sub('game/entities.js',[("let GEO; const beamGeo","""/** ranged foe: an iris in a broken gyroscope */
function gazer() {
  const m = new MeshBuilder(4096), sph = (r, z) => { const R = []; for (let i = 0; i <= 12; i++) { const t = i / 12 * Math.PI; R.push(ngon(0, 0, Math.max(Math.sin(t) * r, .001), 18).map((p) => [p[0], p[1], z - Math.cos(t) * r]).reverse()); } m.loft(R, false); };
  m.set(1, [1, 1, 1], 0, 0); sph(.62, 0); m.set(3, [1, .48, .08], 0, 0); const ring = (z, r) => ngon(0, 0, r, 20).map((p) => [p[0], p[1], z]).reverse(); m.loft([ring(.58, .10), ring(.64, .24), ring(.62, .30), ring(.55, .32)]);
  for (let k = 1; k <= 3; k++) { m.set(1, [1, 1, 1], 0, k * 5); const r = .85 + k * .22, n = 30; for (let i = 0; i < n; i++) { if (i % 10 > 6) continue; const a = i / n * 6.283, b = (i + 1) / n * 6.283, y = (q) => Math.sin(q + k * 2) * .35 * k; m.beam([Math.cos(a) * r, y(a), Math.sin(a) * r], [Math.cos(b) * r, y(b), Math.sin(b) * r], .055, 4); } }
  for (let i = 0; i < 6; i++) { const a = i / 6 * 6.283; m.set(1, [1, 1, 1], 0, 0); spike(m, [Math.cos(a) * .5, Math.sin(a) * .5, -.2], [Math.cos(a) * 1.05, Math.sin(a) * 1.05, -1.1], .08, 4); } return m.build();
}
function orb() { const m = new MeshBuilder(1024), R = []; m.set(1, [1, 1, 1], 0, 0); for (let i = 0; i <= 8; i++) { const t = i / 8 * Math.PI; R.push(ngon(0, 0, Math.max(Math.sin(t) * .17, .001), 12).map((p) => [p[0], p[1], -Math.cos(t) * .17]).reverse()); } m.loft(R, false); m.set(1, [1, 1, 1], 0, 1); const p = ngon(0, 0, .34, 24); for (let i = 0; i < 24; i++) if (i % 8 < 6) m.beam([p[i][0], 0, p[i][1]], [p[(i + 1) % 24][0], 0, p[(i + 1) % 24][1]], .016, 3); return m.build(); }
let GEO; const beamGeo"""),("3: singularity() };","3: singularity(), 4: gazer(), 5: orb() };"),("if (kind !== 1) {","if (kind === 2 || kind === 3) {")])
sub('core/Player.js',[("* (ax.run ? (this.fly ? 3 : 2.1) : 1)","* (ax.run ? (this.fly ? 3 : 2.1) : 1) * (this.boost || 1)")])
s=open('/home/claude/rift-engine/src/game/Mission.js').read()
def r(a,b,n=1):
    global s
    if a not in s: print('MISS',a[:90]); return
    s=s.replace(a,b) if n==0 else s.replace(a,b,n)
r("const LAIR","""/** one of three after every anchor; `max` caps how often it can stack */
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
const LAIR""")
r("const V3 = THREE.Vector3, COST = 20;","const V3 = THREE.Vector3;")
r("  { n: '它们开始成群行动'","  { n: '凝视者在远处开火', d: () => K('裂缝能当盾牌：子弹会飞进另一个世界。逼近后对着它按左键', '裂缝能当盾牌：子弹会飞进另一个世界。逼近后对着它点“裂缝”'), kill: 2, spawn: 0, gz: 2 },\n  { n: '它们开始成群行动'")
r("kill: 6, spawn: 4 }","kill: 7, spawn: 4, gz: 1 }")
r("dart: 6 }, foes: 2 }","dart: 6 }, foes: 1, gz: 1 }")
r("boss: 1, foes: 3 }","boss: 1, foes: 2, gz: 1 }")
r(".map(() => new Entity(E, 1));",".map(() => new Entity(E, 1)); for (let i = 0; i < 4; i++) this.foes.push(new Entity(E, 4)); this.orbs = Array.from({ length: 14 }, () => new Entity(E, 5));")
r("this.t = 0; this.hp = 100;","this.t = 0; this.m = { R: 6, kill: 24, fz: 1, spd: 1, cut: 3.6, emax: 100, hmax: 100, well: 0, cost: 20, exec: 0 }; this.owned = {}; this.choices = null; this.offerT = 0; this.E.player.boost = 1; this.hp = 100;")
r("stop() { this.on = false;","stop() { this.on = false; this.choices = null; this.offerT = 0; this.E.player.boost = 1; for (const o of this.orbs) o.remove(); this.ui.offer(null);")
r("COST","this.m.cost",0)
r("f.p.distanceTo(c) < 6)","f.p.distanceTo(c) < this.m.R)")
r("f.p.distanceTo(c) < 3.6","f.p.distanceTo(c) < this.m.cut")
r("Math.min(100, this.en + 24)","Math.min(this.m.emax, this.en + this.m.kill)")
r("Math.min(100, this.en + 40)","Math.min(this.m.emax, this.en + 40)")
r("(E.frozen ? -10 :","(E.frozen ? -10 * this.m.fz :")
r("this.en = Math.min(100, this.en); if","this.en = Math.min(this.m.emax, this.en); if")
r("Math.min(100, this.hp + dt * 6)","Math.min(this.m.hmax, this.hp + dt * 6)")
r("this.en = 100; this.hp = Math.min(100, this.hp + 35);","this.en = this.m.emax; this.hp = Math.min(this.m.hmax, this.hp + 35);")
r("this.t += 15; this.hp = 100; this.en = Math.max(this.en, 70);","this.t += 15; this.hp = this.m.hmax; this.en = Math.max(this.en, 70); for (const o of this.orbs) o.remove();")
r("this.hp = this.en = 100;","this.hp = this.m.hmax; this.en = this.m.emax; for (const o of this.orbs) o.remove();")
r("  spawn() { const f = this.foes.find((x) => !x.on),","""  offer() { const a = UP.filter((u) => (this.owned[u.id] || 0) < u.max); for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [a[i], a[j]] = [a[j], a[i]]; } this.choices = a.slice(0, 3); this.E.charge = null; this.ui.offer(this.choices, this.owned); }
  pick(i) { const u = this.choices?.[i]; if (!u) return; this.owned[u.id] = (this.owned[u.id] || 0) + 1; u.f(this.m); this.E.player.boost = this.m.spd; if (u.id === 'hp') this.hp = this.m.hmax; if (u.id === 'en') this.en = this.m.emax; this.choices = null; this.ui.offer(null); this.ui.toast(`获得强化：${u.n}`); this.E.audio.hit('take'); }
  spawn(kind = 1) { const f = this.foes.find((x) => !x.on && x.kind === kind),""")
r("const y = P.p.y > 20 ? P.p.y : E.world.groundY(x, z) + 1.6;","const y = P.p.y > 20 ? P.p.y : E.world.groundY(x, z) + (kind === 4 ? 4.5 : 1.6);")
r("E.audio.hit('take'); const w = E.world","E.audio.hit('take'); this.offerT = .8; const w = E.world")
r("if (!this.on) return; const E = this.E, P = E.player, id","if (!this.on) return; if (this.offerT > 0 && (this.offerT -= dt) <= 0) this.offer(); const E = this.E, P = E.player, id")
a=s.index("    const want = s.kill"); b=s.index("for (const f of this.foes) if (f.on) this.think")
s=s[:a]+"""    const cnt = (k) => this.foes.filter((f) => f.on && !f.dead && f.kind === k).length, r = cnt(1), z = cnt(4), left = s.kill ? s.kill - this.sk - r - z : 9, up = this.level - 1; this.spT -= wt; if (this.spT <= 0 && left > 0 && !this.offerT) { const wr = s.kill ? (s.spawn ? s.spawn + up : 0) : s.foes ? s.foes + up : 0, wz = s.gz ? Math.min(4, s.gz + (up >> 1)) : 0; if (z < wz) { this.spawn(4); this.spT = s.kill ? 2 : 7; } else if (r < wr) { this.spawn(1); this.spT = s.kill ? 2.2 : s.boss ? 5 : 9; } } """+s[b:]
r("if (s.kill && this.sk","for (const o of this.orbs) if (o.on) this.fly(o, dt, wt); if (this.offerT <= 0) this.offerT = 0; if (s.kill && this.sk")
r("f.born += wt; f.cd -= wt;","""f.born += wt; f.cd -= wt;
    if (f.w === id && this.m.exec && E.ts < .3 && f.p.distanceTo(P.p) < 2) return this.kill(f, f.p.clone());
    if (f.w === id && this.m.well) for (const r of E.rifts) if (r.active && r.state === 'open') { const e = r.pose[id].elements, q = new V3(e[12], e[13], e[14]).sub(f.p), l = q.length(); if (l < 9.5) { f.p.addScaledVector(q, wt * (10.5 - l) * .85 / Math.max(l, .5)); if (l < 1.7) return this.kill(f, new V3(e[12], e[13], e[14])); } }
    if (f.kind === 4) return this.gaze(f, wt);""")
r("  /** spare dynamic light","""  /** keeps its distance and spits slow orbs; tears swallow the orbs whole */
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
  /** spare dynamic light""")
r("const f = this.foes.find((x) => x.on && x.w === id); if (f)","const f = this.foes.find((x) => x.on && x.w === id && x.u.uCharge.value > .2) || this.foes.find((x) => x.on && x.w === id); if (f)")
r("C.set(4 * k, .4 * k, .5 * k, 1);","f.kind === 4 ? C.set(4 * k, 1.7 * k, .3 * k, 1) : C.set(4 * k, .4 * k, .5 * k, 1);")
r("E.setFreeze(false); E.setGravity(false); E.flash = 1.2;","for (const o of this.orbs) o.remove(); this.offerT = 0; E.setFreeze(false); E.setGravity(false); E.flash = 1.2;")
open('/home/claude/rift-engine/src/game/Mission.js','w').write(s)

sub('main.js',[
("  hurt() { const h","  offer(c, own) { const o = $('#offer'); o.classList.toggle('on', !!c); if (!c) { input.dx = input.dy = 0; return; } $('#cards').innerHTML = c.map((u, i) => `<button data-i=\"${i}\"><kbd>${i + 1}</kbd><b>${u.n}</b><span>${u.d}</span>${own[u.id] ? `<em>已有 ${own[u.id]} 层</em>` : ''}</button>`).join(''); document.querySelectorAll('#cards button').forEach((b) => (b.onclick = () => E.game.pick(+b.dataset.i))); },\n  hurt() { const h"),
("if (paused) return; if (ev === 'lmb')","if (paused) return; if (E.game.choices) { if (ev === 'key' && /^(Digit|Numpad)[1-3]$/.test(code)) E.game.pick(+code.slice(-1) - 1); return; } if (ev === 'lmb')"),
("if (!paused) E.step(","if (!paused && !E.game.choices && !bench.on) E.step("),
("E.render(); hud();","if (bench.on) return bench.tick(t); E.render(); hud();"),
("g.hp / 100)","g.hp / g.m.hmax)"),("scaleX(${g.en / 100})","scaleX(${g.en / g.m.emax})"),
("a.p.distanceTo(E.player.p) - b.p","(a.kind === 4 ? -6 : 0) + a.p.distanceTo(E.player.p) - b.p"),
("$('#wp-t').textContent = f ? '噬隙体'","$('#wp-t').textContent = f ? (f.kind === 4 ? '凝视者' : '噬隙体')"),
("b.preventDefault","b.preventDefault") if False else ("if (E.director.mode) return play(); if (a === 'rift')","if (E.game.choices) return; if (E.director.mode) return play(); if (a === 'rift')"),
("addEventListener('resize', () => E.resize());","""/** real-GPU benchmark: the same three heavy moments on every tier, DRS off, first frames discarded */
const bench = { on: false, shots: [12, 31.5, 43], run() { this.on = true; this.rows = []; this.q = 0; this.s = 0; this.f = []; this.warm = 14; this.keep = [E.tier, E.useDRS]; E.useDRS = false; E.game.stop(); document.body.classList.remove('menu'); document.body.classList.add('bench'); $('#bn').classList.add('on'); $('#bn-go').style.display = 'none'; $('#bn-t').innerHTML = ''; this.set(); },
  set() { E.setQuality(this.q); this.cue(); }, cue() { E.director.play(); while (E.director.t < this.shots[this.s]) E.step(.05, null); E.waves.forEach((w) => (w.t = 9)); this.warm = 14; this.n = 0; $('#bn-m').textContent = `正在测试“${TIERS[this.q].name}”画质，场景 ${this.s + 1} / 3`; },
  tick(t) { const ms = t - (this.lt || t); this.lt = t; E.step(1 / 120, null); E.render(); if (this.warm-- > 0) { this.n = 0; return; } this.f.push(ms); this.n += ms; if (this.n < 2600) return; if (++this.s < 3) return this.cue(); const a = this.f.sort((x, y) => x - y), avg = a.reduce((x, y) => x + y, 0) / a.length, low = a[Math.min(a.length - 1, Math.floor(a.length * .99))]; this.rows.push([TIERS[this.q].name, `${E.pipe.w}×${E.pipe.h}`, Math.round(1000 / avg), Math.round(1000 / low)]); this.draw(); this.s = 0; this.f = []; if (++this.q < 4) return this.set(); this.end(); },
  draw() { $('#bn-t').innerHTML = '<tr><th>画质</th><th>内部分辨率</th><th>平均</th><th>最低 1%</th></tr>' + this.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join(''); },
  end() { this.on = false; this.lt = 0; let b = 0; this.rows.forEach((r, i) => { if (r[2] >= 58) b = i; }); E.useDRS = this.keep[1]; E.director.stop(); E.setQuality(b); this.text = `RIFT 性能测试\\n显卡：${$('#gpu').textContent || '未知'}\\n窗口：${innerWidth}×${innerHeight} @${devicePixelRatio}\\n` + this.rows.map((r) => r.join('  ')).join('\\n'); $('#bn-m').textContent = `已切换到“${TIERS[b].name}”。帧率上限受屏幕刷新率限制。显卡：${$('#gpu').textContent || '未知'}`; $('#bn-go').style.display = 'flex'; showMenu(true); },
  close() { $('#bn').classList.remove('on'); document.body.classList.remove('bench'); } };
$('#b-bench').onclick = () => bench.run(); $('#bn-ok').onclick = () => bench.close(); $('#bn-cp').onclick = () => navigator.clipboard.writeText(bench.text).then(() => ($('#bn-cp').textContent = '已复制'), () => ($('#bn-m').textContent = '复制失败，请截图发送'));
addEventListener('resize', () => E.resize());"""),
])
p='/home/claude/rift-engine/index.html'; h=open(p).read()
h=h.replace('<button data-q="3">极致</button>','<button data-q="3">极致</button><button id="b-bench">性能测试</button>')
h=h.replace('<div id="hurt"></div>','<div id="hurt"></div>\n<div id="offer"><p>选择一项强化</p><div id="cards"></div></div>\n<section id="bn"><h2>性能测试</h2><p id="bn-m"></p><table id="bn-t"></table><div class="go" id="bn-go"><button id="bn-cp">复制结果</button><button id="bn-ok">完成</button></div></section>')
open(p,'w').write(h)
p='/home/claude/rift-engine/src/style.css'; c=open(p).read()
c+="""#b-bench{padding:7px 0 7px 14px;margin-left:10px;border-left:1px solid var(--line);color:var(--dim);font-size:14px}#b-bench:hover{color:var(--ink)}
#offer{position:fixed;inset:0;display:none;place-content:center;justify-items:center;gap:22px;background:rgba(4,5,8,.6);z-index:4;padding:16px}#offer.on{display:grid}#offer p{font-size:22px;font-weight:700}#cards{display:grid;grid-template-columns:repeat(3,minmax(0,220px));gap:14px}#cards button{display:grid;gap:9px;align-content:start;text-align:left;padding:20px 18px 22px;min-height:172px;background:rgba(9,12,17,.86);border:1px solid var(--line);transition:border-color .15s,background .15s}#cards button:hover{border-color:#c6ff7a;background:rgba(20,27,22,.92)}#cards kbd{font:600 14px var(--mono);color:#c6ff7a}#cards b{font-size:21px}#cards span{font-size:14.5px;line-height:1.5;color:rgba(233,238,242,.84)}#cards em{font-style:normal;font-size:13px;color:var(--cy)}.noui #offer{display:none}.noui #offer.on{display:grid}
@media(max-width:700px){#cards{grid-template-columns:minmax(0,320px)}#cards button{min-height:0;padding:14px 16px}#cards kbd{display:none}}
#bn{position:fixed;inset:0;display:none;place-content:center;justify-items:center;gap:16px;background:rgba(4,5,8,.72);z-index:6;padding:18px;text-align:center}#bn.on{display:grid}#bn h2{font-size:26px}#bn-m{font-size:15px;color:rgba(233,238,242,.86);max-width:560px;line-height:1.6}#bn-t{border-collapse:collapse;font-size:16px;font-variant-numeric:tabular-nums}#bn-t th{font-weight:500;font-size:13px;color:var(--dim)}#bn-t th,#bn-t td{padding:8px 18px;text-align:right;border-bottom:1px solid var(--line)}#bn-t th:first-child,#bn-t td:first-child{text-align:left}.bench #cap,.bench #hud,.bench #toast,.bench #menu{visibility:hidden}
"""
open(p,'w').write(c)
