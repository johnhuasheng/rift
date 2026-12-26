// 公共环境：找到 Playwright、被测地址、输出目录。不依赖任何固定路径。
import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module'; import { fileURLToPath, pathToFileURL } from 'node:url';
export const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '..'), OUT = path.resolve(process.env.RIFT_OUT || path.join(HERE, 'out'));
export const BASE = (process.env.RIFT_URL || 'http://localhost:4173').replace(/\/$/, '') + '/';   // 需先 npm run build && npm run preview
export const PLAY = pathToFileURL(path.join(ROOT, 'RIFT_play.html')).href;
let pw; try { pw = await import('playwright'); } catch { if (!process.env.PLAYWRIGHT_DIR) throw new Error('缺少 Playwright：npm i --no-save playwright && npx playwright install chromium'); pw = createRequire(path.join(process.env.PLAYWRIGHT_DIR, '/'))('playwright'); }
export const chromium = pw.chromium ?? pw.default.chromium; fs.mkdirSync(OUT, { recursive: true }); export const out = (f) => path.join(OUT, f);
