from sub import sub
sub('game/Mission.js',[
("  { n: '最后一枚：又高又快'","  { n: '它们开始成群行动', d: () => K('引它们扎堆再撕裂缝；也可以让它们追你穿过裂缝，再按右键把它们关在另一侧', '引它们扎堆再点“裂缝”；也可以让它们追你穿过裂缝，再点“闭合”关在另一侧'), kill: 6, spawn: 4 },\n  { n: '最后一枚：又高又快'"),
("start() { this.stop();","start(level = 1) { this.stop(); this.level = level; this.sp = 1 + (level - 1) * .14;"),
("this.left = 120; this.lair(0);","this.left = Math.max(70, 135 - this.level * 15); this.lair(0);"),("this.hits = 0; this.left = 120;","this.hits = 0; this.left = Math.max(70, 135 - this.level * 15);"),
("Math.min(s.spawn, s.kill - this.sk) : s.foes || 0","Math.min(s.spawn + this.level - 1, s.kill - this.sk) : s.foes ? s.foes + this.level - 1 : 0"),
("const sp = same ? 4.6 : 7;","const sp = (same ? 4.6 : 7) * this.sp;"),("f.ct > .8)","f.ct > .8 / this.sp)"),("multiplyScalar(19)","multiplyScalar(19 * this.sp)"),
("this.ui.result({ rank,","this.ui.result({ level: this.level, rank,"),
("'rift-best'","'rift-best-' + this.level")])
sub('main.js',[("function mission() { play(true); E.game.start(); }","let level = 1;\nfunction mission(l) { level = typeof l === 'number' ? l : 1; play(true); E.game.start(level); }"),
("$('#b-mission').onclick = $('#r-again').onclick = mission;","$('#b-mission').onclick = () => mission(1); $('#r-again').onclick = () => mission(level); $('#r-up').onclick = () => mission(level + 1);"),
("$('#r-rank').textContent = r.rank;","$('#r-rank').textContent = r.rank; $('#r-lv').textContent = `第 ${r.level} 级`; $('#r-up').textContent = `挑战第 ${r.level + 1} 级`;")])
import re
p='/home/claude/rift-engine/index.html'; h=open(p).read()
h=h.replace('<dl><dt>用时','<dl><dt>难度</dt><dd id="r-lv"></dd><dt>用时').replace('<button id="r-again">再来一次</button>','<button id="r-up"></button><button id="r-again">再来一次</button>'); open(p,'w').write(h)
