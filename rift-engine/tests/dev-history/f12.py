from sub import sub
sub('main.js',[("w.classList.toggle('foe', !!f);","w.classList.toggle('foe', !!f); if (f && d < 9 && !back) { w.style.display = 'none'; return; }")])
p='/home/claude/rift-engine/src/style.css'; c=open(p).read()
import re
c=re.sub(r"\.mission \.stat\{[^}]*\}",".mission .stat,.mission #gpu{display:none}",c)
c+="#mis:before{content:\"\";position:absolute;left:0;top:0;width:min(620px,100vw);height:190px;background:radial-gradient(ellipse at 0 0,rgba(4,5,8,.72),transparent 70%)}\n"
open(p,'w').write(c)
r=open('/home/claude/rift-engine/README.md').read()
r=r.replace("## 操作\n","""## 任务

两个世界正在坠向彼此。回收五枚时间锚，再在倒计时结束前吞掉奇点。共八关，每关教会或考验一种能力：

| 能力 | 在任务里的用处 | 能量 |
|---|---|---|
| 撕开裂缝 | 去另一个世界；裂缝张开时会吞掉约 6 米内的敌人；用来重创奇点 | 每次 20 |
| 关闭裂缝 | 切断旁边的敌人，或把追你过来的敌人关在另一侧 | 免费 |
| 冻结时间 | 抓住会躲闪的锚；让敌人停下 | 每秒 10 |
| 反转重力 | 走到四十米高空的锚旁边 | 每秒 2.5 |

- 噬隙体靠近后会蓄力（全身变红约 0.8 秒）再冲刺，侧移可以躲开；它们会追着你穿过裂缝。
- 吞噬敌人返还 24 点能量。脱战 7 秒后生命开始恢复。
- 倒下后从上一枚锚重来，用时加 15 秒。
- 通关按用时和失败次数评级（S / A / B / C），之后可挑战更高难度：敌人更快更多，倒计时更短。
- 飞行和电影运镜只在“自由探索”中可用。

关卡数据在 `src/game/Mission.js` 顶部的 `STAGES` 与 `LAIR`，改数组即可增删关卡。

## 操作
""",1).replace("src/rift      裂缝对象","src/game      任务、敌人、时间锚、奇点\nsrc/rift      裂缝对象").replace("隐藏所有 UI |","隐藏所有 UI |\n| Esc | 暂停 / 返回菜单 |")
open('/home/claude/rift-engine/README.md','w').write(r)
