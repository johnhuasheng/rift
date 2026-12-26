# 测试

测试用无头 Chromium 运行，不需要显卡（软件渲染，速度慢，不能反映真实帧率）。

```bash
npm install
npm i --no-save playwright && npx playwright install chromium
npm run single                 # 生成 dist/ 与 RIFT_play.html
npm run preview                # 保持运行，另开一个终端执行下面的脚本
```

| 脚本 | 检查内容 |
|---|---|
| `node tests/bot.mjs` | 机器人以三种水平打任务；前两种应通关（`on:false, hits:3`），完全不还手的应反复阵亡 |
| `node tests/e2e.mjs` | 菜单、任务、能量、暂停、结算、下一难度、自由探索、触屏 |
| `node tests/e3.mjs` | 强化三选一、性能测试流程、触屏选卡 |
| `node tests/inter.mjs` | 穿越接缝的帧间差、四档画质、自由探索的全部按键 |
| `node tests/final.mjs` | 单文件版、演示结束与退出、无 WebGL 时的提示 |
| `node tests/lock.mjs` | 鼠标锁定被拒绝、无回应、暂停后失败、完全禁止时的提示与重试（直接测 `RIFT_play.html`，不需要 preview） |
| `node tests/set.mjs` | 灵敏度与音量：两处同步、立即生效、刷新后保留、坏数据回默认、各尺寸布局（不需要 preview） |
| `node tests/perf.mjs` | 性能机制（不是帧率）：首次开裂缝不临时编译、动态分辨率升降、裂缝可见部分不被裁剪框切掉（不需要 preview） |
| `tests/go.sh <清单> "<名字…>"` | 按 `shots/` 里的清单截图并拼成总览（需要 Python 与 Pillow） |

截图写到 `tests/out/`。可用环境变量：`RIFT_URL`、`RIFT_OUT`、`PLAYWRIGHT_DIR`。

`dev-history/` 是开发过程中的一次性改写脚本，内容早已合入 `src/`，仅作存档，**不要再运行**。
