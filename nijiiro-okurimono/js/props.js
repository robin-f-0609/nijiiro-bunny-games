// 絵の上に置くもの：stage.js の art を、水彩の絵と同じ紙の上に描く（めくると、絵といっしょに曲がる）
// 絵の座標は 0〜1。場所の絵と同じ形（3:2）の透明な紙に描いて、シェーダーで重ねる
const AW = 1350, AH = 900;
const WARM = '#ffe6a8';
class Art {
  constructor(l, IMG, st, clock) { this.l = l; this.IMG = IMG; this.st = st; this.clock = clock; this.key = ''; this.next = 0; this.spots = []; }
  // そのページの、いまの様子
  get t() { return this.clock.t; } get tt() { return this.l.tt; } get rt() { return this.l.rt; }
  get age54() { return Math.max(0, this.l.shown || 0); }
  get list() { return this.st().n[this.l.id] || []; } get n() { return this.list.length; } get last() { return this.list[this.n - 1]; } get held() { return this.l.held; }
  has(k) { return this.list.includes(k); }
  age(k) { if (!this.l.s.touch) return 99; const h = this.l.hits[this.l.s.touch > 1 && k === 0 && !this.multi ? 'x' : k]; return h == null ? 99 : this.t - h; }
  // i行目が出てから、w秒待って、d秒かけて0→1
  on(i, w = 0, d = .7) { if (this.l.bridge) return 1; const m = this.l.marks[i]; return m ? clamp((this.tt + (this.l.read ? this.rt : 0) - m[0] - w) / d, 0, 1) : 0; }
  op(...a) { this.ops.push(a); }
  put(n, x, y, w, o = {}) { if ((o.al ?? 1) > .003) this.op('put', n, x, y, w, o); if (o.hit != null) { const im = this.IMG[n], h = w * 1.5 * im.height / im.width * (o.sy || 1), ox = o.ox ?? .5, oy = o.oy ?? 1; this.spots.push({ x: x + (.5 - ox) * w, y: y + (.5 - oy) * h, rx: w / 2 + (o.pad || .02), ry: h / 2 + (o.pad || .02) * 1.5, k: o.hit }); } }
  spot(x, y, r, k) { this.spots.push({ x, y, rx: r, ry: r * 1.5, k }); }
  light(x, y, r, a, c = WARM) { a > .003 && this.op('light', x, y, r, a, c); } dark(x, y, r) { this.op('dark', x, y, r); } ring(x, y, a) { a > 0 && a < 4 && this.op('ring', x, y, a); }
  text(s, x, y, f, rot) { this.op('text', s, x, y, f, rot); } arc(n, x, y, w, u, al) { u > 0 && al > .003 && this.op('arc', n, x, y, w, u, al); }
  foot(x, y, r, a) { a > .003 && this.op('foot', x, y, r, a); } track(x0, y0, x1, y1) { const n = Math.floor(Math.hypot(x1 - x0, y1 - y0) / .016); for (let i = 1; i < n; i++) { const u = i / n; this.op('foot', lerp(x0, x1, u) + (i % 2 ? .004 : -.004), lerp(y0, y1, u), .0042 + .003 * (y1 - .7) * 4 * u, .55, '#6f86bd'); } }
  spark(x, y, i) { this.op('spark', x, y, .5 + .5 * Math.sin(this.t * 2.6 + i * 2.1)); } pane(n, x, y, w) { this.op('pane', n, x, y, w); }
  // 変わったときだけ描きなおす。描いたら true
  frame(force) { const f = this.l.g.art; if (!f) return false; if (!force && this.t < this.next) return false; this.next = this.t + .033; this.ops = []; this.spots = []; this.multi = this.l.s.touch > 1 && /^P(13|32|44)$/.test(this.l.id); f(this);
    const key = JSON.stringify(this.ops, (k, v) => typeof v === 'number' ? Math.round(v * 3000) / 3000 : v); if (key === this.key) return false; this.key = key; if (!this.c) { this.c = newCanvas(AW, AH); this.k = this.c.getContext('2d'); } const c = this.k; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, AW, AH); for (const [n, ...a] of this.ops) { c.save(); this['$' + n](c, ...a); c.restore(); } return true; }
  $put(c, n, x, y, w, o) { const im = this.IMG[n]; if (!im) return; const W = w * AW, r = o.crop || [0, 0, 1, 1], iw = im.width, ih = im.height, H = W * ih / iw; c.globalAlpha = clamp(o.al ?? 1, 0, 1); c.translate(x * AW, y * AH); c.rotate((o.rot || 0) * Math.PI / 180); c.scale(o.flip ? -1 : 1, o.sy || 1); const X = -(o.ox ?? .5) * W, Y = -(o.oy ?? 1) * H * (o.crop && !o.cy ? 1 : 1);
    if (o.shade) { c.save(); c.globalAlpha *= .35; c.fillStyle = '#0a1230'; c.beginPath(); c.ellipse(0, H * .32, W * .46, H * .2, 0, 0, TAU); c.fill(); c.restore(); }
    c.drawImage(im, r[0] * iw, r[1] * ih, (r[2] - r[0]) * iw, (r[3] - r[1]) * ih, X + r[0] * W, Y + r[1] * H, (r[2] - r[0]) * W, (r[3] - r[1]) * H); }
  $light(c, x, y, r, a, col) { c.translate(x * AW, y * AH); const R = r * AW, g = c.createRadialGradient(0, 0, 0, 0, 0, R), h = s => col + Math.round(clamp(a * s, 0, 1) * 255).toString(16).padStart(2, '0'); g.addColorStop(0, h(.75)); g.addColorStop(.35, h(.34)); g.addColorStop(.7, h(.08)); g.addColorStop(1, h(0)); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); }
  $dark(c, x, y, r) { c.translate(x * AW, y * AH); c.scale(1, .8); const R = r * AW, g = c.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, 'rgba(6,8,30,.85)'); g.addColorStop(.6, 'rgba(6,8,30,.6)'); g.addColorStop(1, 'rgba(6,8,30,0)'); c.fillStyle = g; c.fillRect(-R, -R, R * 2, R * 2); }
  $ring(c, x, y, a) { c.strokeStyle = '#fff3c8'; c.globalAlpha = .55 * Math.max(0, 1 - a / 4) ** 1.5; c.lineWidth = 5 + 6 * a; c.beginPath(); c.arc(x * AW, y * AH, 50 + a * 190, 0, TAU); c.stroke(); c.globalAlpha *= .5; c.lineWidth = 2; c.beginPath(); c.arc(x * AW, y * AH, 40 + a * 190, 0, TAU); c.stroke(); }
  $spark(c, x, y, a) { c.translate(x * AW, y * AH); c.globalAlpha = .25 + .75 * a; c.fillStyle = '#fff2c4'; c.shadowColor = '#ffe08a'; c.shadowBlur = 18; const r = 9 + 8 * a; c.beginPath(); for (let i = 0; i < 8; i++) { const q = i % 2 ? r * .28 : r; c.lineTo(Math.cos(i * Math.PI / 4) * q, Math.sin(i * Math.PI / 4) * q); } c.fill(); }
  $foot(c, x, y, r, a, col = '#101a3c') { c.translate(x * AW, y * AH); c.globalAlpha = a * .62; c.fillStyle = col; const R = r * AW; c.beginPath(); c.ellipse(0, 0, R * .62, R * .85, 0, 0, TAU); c.fill(); for (const d of [-1, 1]) { c.beginPath(); c.ellipse(d * R * .42, -R * 1.05, R * .25, R * .5, d * .15, 0, TAU); c.fill(); } }
  $text(c, s, x, y, f, rot) { c.translate(x * AW, y * AH); c.rotate(rot * Math.PI / 180); c.fillStyle = '#4b3b30'; c.textAlign = 'left'; c.textBaseline = 'middle'; const z = f * AH * 1.05; c.font = `600 ${z}px ${HAND}`; const q = yomi(s), w = q.map(g => c.measureText(g.ch).width), r = seeded(s.length * 7); let X = -w.reduce((a, b) => a + b, 0) / 2; q.forEach((g, i) => { c.font = `600 ${z}px ${HAND}`; c.textAlign = 'left'; c.save(); c.translate(X, (r() - .5) * z * .08); c.rotate((r() - .5) * .05); c.fillText(g.ch, 0, 0); c.restore(); if (g.y) { c.font = `600 ${z * .42}px ${HAND}`; c.textAlign = 'center'; c.fillText(g.y, X + w[i] * g.n / 2, -z * .74); } X += w[i]; }); }
  // にじ：左の足もとから、ゆっくり弧をかく
  $arc(c, n, x, y, w, u, al) { const im = this.IMG[n], W = w * AW, H = W * im.height / im.width; c.translate(x * AW, y * AH); const t = arc_(), k = t.getContext('2d'), s = t.width / W; k.setTransform(1, 0, 0, 1, 0, 0); k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, t.width, t.height); k.drawImage(im, 0, 0, t.width, H * s); if (u < 1) { k.globalCompositeOperation = 'destination-in'; const g = k.createConicGradient ? k.createConicGradient(Math.PI, t.width / 2, H * s) : null, e = u * .56; if (g) { g.addColorStop(0, '#000'); g.addColorStop(Math.max(0, e - .06), '#000'); g.addColorStop(Math.min(1, e), '#0000'); g.addColorStop(1, '#0000'); k.fillStyle = g; } else k.fillStyle = `rgba(0,0,0,${u})`; k.fillRect(0, 0, t.width, t.height); } c.globalAlpha = al; c.drawImage(t, 0, 0, t.width, H * s, -W / 2, -H, W, H); }
  // 窓ガラスの外だけに見えるもの
  $pane(c, n, x, y, w) { const t = this.p || (this.p = newCanvas(500, 400)), k = t.getContext('2d'), im = this.IMG[n], W = w * AW; k.globalCompositeOperation = 'source-over'; k.clearRect(0, 0, 500, 400); k.drawImage(im, x * AW - W / 2 - 100, y * AH - 100, W, W * im.height / im.width); k.globalCompositeOperation = 'destination-in'; k.drawImage(this.IMG.mado, 100 * 900 / AW, 100 * 600 / AH, 500 * 900 / AW, 400 * 600 / AH, 0, 0, 500, 400); c.drawImage(t, 100, 100); }
}
const arc_ = () => arc_.c || (arc_.c = newCanvas(1080, 700));
