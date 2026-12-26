from sub import sub
sub('main.js',[("const canvas = $('#view'), audio = new Audio(), E = new Engine(canvas, ui, audio);","const canvas = $('#view'), audio = new Audio(); let E;\nconst fail = (m) => { document.body.classList.add('failed'); $('#load-m').textContent = m; };\ntry { E = new Engine(canvas, ui, audio); } catch (e) { fail('无法启动 WebGL2。请在浏览器设置里打开硬件加速，或换用新版 Chrome / Edge'); throw e; }\ncanvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); document.body.classList.remove('ready'); fail('显卡连接中断，请刷新页面；若反复出现，请选低一档画质'); });\n"),
 ("let menu = true;","\nlet menu = true;"),("const fail = (m) => { document.body.classList.add('failed'); $('#load-m').textContent = m; };\n(async","(async"),
 ("  if (!canvas.getContext && !E.R) return fail('无法初始化 WebGL2'); const gl","  const gl"),
 ("E.director.play(); ui.world('A'); }","E.director.play(); ui.world('A'); setTimeout(() => say(touch ? '轻触任意按钮退出演示' : '按 Esc 退出演示'), 1200); }")])
