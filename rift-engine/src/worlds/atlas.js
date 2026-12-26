import * as THREE from 'three';
const HT = ['RIFT//裂隙', '霓虹记忆银行', 'NEURA 神经链接', '第七区 SECTOR 7', '夜航便利店', 'OUROBOROS', '重力租赁 0.38G', '全息拉面', 'VOID COLA', '梦境交易所', 'KAIROS 时间保险', '雨夜旅社', '零号机械', 'HELIX 基因', '永不关机', '深空航运 DSX', '义体维修', '平行世界旅行社', 'LUMEN 光子', '天穹娱乐', '赤潮俱乐部', '量子寿司', 'ECHO//回声', '云端墓园', '电子羊牧场', '24H 充能站', '黑潮重工', 'ORBITAL 环轨', '无眠咖啡', '失物招领处', '超频', 'NO SIGNAL'];
const VT = ['霓虹拉面', '酒場裂隙', '義体診所', '夢境租賃', '平行旅社', '夜間薬局', '零式電気', '賽博茶楼', '深海遊楽', '記憶当鋪', '天台浴場', '電脳書店', '重力劇場', '機械理髪', '黒市通商', '無限回廊', '星港食堂', '蒸気麻雀', '光子舞庁', '時間銀行', '雨傘修理', '量子占卜', '幻影映画', '赤月居酒', '第七感覚', '永夜旅館', '合成花店', '龍骨重工', '霧都珈琲', '回声唱片', '仿生寵物', '末班列車'];
export const hRect = (i) => { i = ((i % 32) + 32) % 32; const c = i % 4, r = (i / 4) | 0; return [c * .25 + .003, 1 - (r + 1) / 16 + .003, .244, .0565]; };
export const vRect = (i) => { i = ((i % 32) + 32) % 32; const c = i % 16, r = (i / 16) | 0; return [c / 16 + .002, 1 - (1024 + (r + 1) * 512) / 2048 + .002, 1 / 16 - .004, .246]; };
/** Original fictional brands drawn to one text atlas. R = crisp glyph, G = tube glow */
export function makeAtlas(aniso) {
  const W = 2048, cv = document.createElement('canvas'); cv.width = cv.height = W; const g = cv.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, W, W); g.textAlign = 'center'; g.textBaseline = 'middle';
  const F = '"Noto Sans CJK SC","Noto Sans SC","PingFang SC","Microsoft YaHei UI","Microsoft YaHei","Hiragino Sans GB",sans-serif';
  const draw = (t, x, y, s, sx = 1) => { g.save(); g.translate(x, y); g.scale(sx, 1); g.font = `900 ${s}px ${F}`; g.globalCompositeOperation = 'lighter'; g.shadowColor = '#0f0'; g.fillStyle = '#0a0'; g.shadowBlur = s * .32; g.fillText(t, 0, 0); g.shadowBlur = s * .12; g.fillText(t, 0, 0); g.shadowBlur = 0; g.fillStyle = '#f00'; g.fillText(t, 0, 0); g.restore(); };
  HT.forEach((t, i) => { const c = i % 4, r = (i / 4) | 0; g.save(); g.beginPath(); g.rect(c * 512, r * 128, 512, 128); g.clip(); g.font = `900 88px ${F}`; const w = g.measureText(t).width; draw(t, c * 512 + 256, r * 128 + 66, 88, Math.min(1.25, 470 / w)); g.restore(); });
  VT.forEach((t, i) => { const c = i % 16, r = (i / 16) | 0; g.save(); g.beginPath(); g.rect(c * 128, 1024 + r * 512, 128, 512); g.clip(); [...t].forEach((ch, k) => draw(ch, c * 128 + 64, 1024 + r * 512 + 68 + k * 125, 104)); g.restore(); });
  const tx = new THREE.CanvasTexture(cv); tx.generateMipmaps = true; tx.minFilter = THREE.LinearMipmapLinearFilter; tx.anisotropy = aniso; tx.colorSpace = THREE.NoColorSpace; return tx;
}
