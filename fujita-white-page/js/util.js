const TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), lerp = (a, b, t) => a + (b - a) * t, ease = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, sst = (a, b, x) => ease((x - a) / (b - a));
function seeded(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const mulberry = seeded, $ = i => document.getElementById(i), newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
class Pen { curve(p, n = 8) { const o = [], g = i => p[clamp(i, 0, p.length - 1)]; for (let i = 0; i < p.length - 1; i++) for (let k = 0; k < n; k++) { const t = k / n, [a, b, c, d] = [g(i - 1), g(i), g(i + 1), g(i + 2)], f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t); o.push([f(0), f(1)]); } o.push(p[p.length - 1]); return o; } }
// 文章の組版。色チャンネル：G=現れる時刻 B=話者の色番号
const FONT = '"Zen Maru Gothic","Hiragino Maru Gothic ProN","Yu Gothic",sans-serif', WHO = { 'ふじた': .2, 'ふじたの声': .2, '生徒': .4, 'ウサコ': .6, 'ウサコの声': .6, 'ウサギ': .6, 'おじいさん': .6, 'おじいさんの声': .6, 'ピピ': .8, '鳥': .8 };
const NOHEAD = '」』、。！？…ー〜ぁぃぅぇぉっゃゅょゎァィゥェォッャュョ・ )）', NOTAIL = '「『（(';
function compose(lines, w, fs, center) { const c = compose.c || (compose.c = newCanvas(4, 4).getContext('2d')), out = []; let y = 0, t = 0; const marks = [];
  // wait：この行の前の間（秒）　slow：文字の出る遅さ　big：字の大きさと、上のあき
  lines.forEach((l, i) => { const z = l.big || 1, slow = l.slow || 1, f = l.poem ? `600 ${fs * 1.06}px ${HAND}` : l.big ? `600 ${fs * z}px ${HAND}` : `500 ${fs}px ${FONT}`, lh = fs * z * (l.poem ? 1.95 : 1.80); if (i) { y += fs * (l.big ? 1.5 : .42); t += .30; } t += l.wait || 0; marks.push([t, l.speaker || '']); const rows = [[]]; let x = 0; const push = (ch, cw, fo, col, m = { n: 1, k: 0 }) => { if (!m.k && x + cw * m.n > w + (NOHEAD.includes(ch) ? fs * .35 : 0) && rows[rows.length - 1].length) { const r = rows[rows.length - 1], back = []; if (NOHEAD.includes(ch)) while (r.length > 2) { const g = r.pop(); back.unshift(g); if (!NOHEAD.includes(g.ch) && !g.k) break; } while (r.length > 1 && NOTAIL.includes(r[r.length - 1].ch)) back.unshift(r.pop()); rows.push([]); x = l.poem ? 0 : 0; for (const b of back) { b.x = x; x += b.cw; rows[rows.length - 1].push(b); } } rows[rows.length - 1].push({ ch, x, cw, fo, col, t, k: m.k, n: m.n, y: m.y }); x += cw; };
    if (l.speaker) { const nf = `700 ${fs * .66}px ${FONT}`; c.font = nf; for (const m of yomi(l.speaker)) push(m.ch, c.measureText(m.ch).width, nf, WHO[l.speaker] ?? .95, m); x += fs * .30; }
    c.font = f; for (const m of yomi(l.speaker ? `「${l.text}」` : l.text)) { const ch = m.ch; if (ch === '\n') { rows.push([]); x = 0; t += .12 * slow; continue; } const cw = c.measureText(ch).width; push(ch, cw, f, .02, m); t += ('、。！？…'.includes(ch) ? .10 : .036) * slow; }
    rows.forEach(r => { const rw = r.length ? r[r.length - 1].x + r[r.length - 1].cw : 0, ox = center ? (w - rw) / 2 : l.poem ? fs * .9 : 0; r.forEach(g => out.push({ ...g, y_: g.y, fz: parseFloat(g.fo.split(' ')[1]), x: g.x + ox, y: y + lh / 2 + fs * .06 })); y += lh; }); });
  return { out, h: y, dur: Math.max(.4, t), marks }; }
function paintText(c, L, x, y, pr) { c.textBaseline = 'middle'; c.textAlign = 'left'; for (const g of L.out) { c.font = g.fo; c.fillStyle = `rgb(255,${Math.round(clamp(g.t / L.dur, 0, 1) * 240) + 4},${Math.round(g.col * 255)})`; c.fillText(g.ch, x + g.x, y + g.y); if (g.y_) { const z = g.fz * (g.fz < 16 ? .54 : .47); c.font = `500 ${z}px ${FONT}`; c.textAlign = 'center'; c.fillText(g.y_, x + g.x + g.cw * g.n / 2, y + g.y - g.fz * .5 - z * .56); c.textAlign = 'left'; } } }
// 絵の読みこみ：お話の順に、4枚ずつ。12秒たっても届かない絵は、もう一度たのむ（はじめのが先に届けば、それを使う）
// ひらくのは、ぜんぶそろったとき。20秒たってもそろわなければ、先にひらいて、遅れた絵は late で受けとる
function loadArt(files, IMG, tell) {
  const L = { late: null }, wait = [...files], t0 = performance.now(), key = f => f.split('.')[0]; let got = 0, open;
  const settle = (f, i) => { got++; if (i) { IMG[key(f)] = i; L.late && L.late(key(f)); } tell(got, files.length); next(); check(); };
  function one(f) { let done = false, tries = 0, dead = 0; const ask = () => { const i = new Image(), n = tries++; i.onload = () => { if (!done) { done = true; settle(f, i); } }; i.onerror = () => { if (done) return; if (tries < 3) setTimeout(() => done || ask(), 800 * tries); else if (++dead) { done = true; settle(f, null); } }; i.src = 'img/' + f + (n ? '?r=' + n : ''); if (n < 2) setTimeout(() => { if (!done && tries === n + 1) { if (!n) next(); ask(); } }, 12000); }; ask(); }
  function next() { const f = wait.shift(); f && one(f); }
  function check() { if (got === files.length || performance.now() - t0 > 20000) open(); }
  L.ready = new Promise(r => { const w = setInterval(check, 250); open = () => { clearInterval(w); r(); }; }); for (let i = 0; i < 4; i++) next(); return L;
}
