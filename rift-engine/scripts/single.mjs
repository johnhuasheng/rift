// 把 dist/ 合并成可双击打开的单文件 RIFT_play.html
import fs from 'node:fs';
const A = 'dist/assets/', f = fs.readdirSync(A), js = fs.readFileSync(A + f.find((x) => x.endsWith('.js')), 'utf8'), css = fs.readFileSync(A + f.find((x) => x.endsWith('.css')), 'utf8');
let h = fs.readFileSync('dist/index.html', 'utf8').replace(/<script type="module"[^>]*><\/script>/, '').replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${css}</style>`);
h = h.replace('</body>', () => `<script type="module">${js.replaceAll('</script', '<\\/script')}</script>\n</body>`); fs.writeFileSync('RIFT_play.html', h); console.log('RIFT_play.html', (h.length / 1024).toFixed(0) + ' KB');
