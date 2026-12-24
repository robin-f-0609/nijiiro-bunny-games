// 読む子が、えんぴつで書いたもの。線は [x,y,x,y,…]（書く場所の幅を1000とした整数、左上が原点）
function drawMark(c, mark, b, o = {}) {
  if (!mark || !mark.length) return;
  let k = b.w / 1000, X = b.x, Y = b.y, x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (const l of mark) for (let i = 0; i < l.length; i += 2) { x0 = Math.min(x0, l[i]); x1 = Math.max(x1, l[i]); y0 = Math.min(y0, l[i + 1]); y1 = Math.max(y1, l[i + 1]); }
  // はみ出すとき（画面の向きが変わったとき）と、別のページに写すときは、枠にあわせて真ん中へ
  if (o.fit || x0 * k < -2 || y0 * k < -2 || x1 * k > b.w + 2 || y1 * k > b.h + 2) { k = Math.min(k, (b.w - 12) / Math.max(1, x1 - x0), (b.h - 12) / Math.max(1, y1 - y0)); X = b.x + b.w / 2 - (x0 + x1) / 2 * k; Y = b.y + b.h / 2 - (y0 + y1) / 2 * k; }
  const n = mark.reduce((a, l) => a + l.length, 0), r = seeded(5), W = clamp(k * 11, 2.2, 4.4); let d = 0; c.lineCap = c.lineJoin = 'round';
  for (const l of mark) for (let i = 0; i < l.length; i += 2, d += 2) { const j = Math.max(0, i - 2); if (i === 0 && l.length > 2) continue; c.strokeStyle = o.col ? o.col(d / n) : '#4a4038'; c.lineWidth = W * (l.length > 2 ? .72 + r() * .5 : 1.7); c.globalAlpha = .82 + r() * .18; const e = i + 2 >= l.length, P = (a, b) => [X + (l[a] + l[b]) / 2 * k, Y + (l[a + 1] + l[b + 1]) / 2 * k]; c.beginPath(); c.moveTo(...(j < 2 ? P(j, j) : P(j - 2, j))); c.quadraticCurveTo(X + l[j] * k, Y + l[j + 1] * k, ...P(j, i)); if (e) c.lineTo(X + l[i] * k + .01, Y + l[i + 1] * k); c.stroke(); }
  c.globalAlpha = 1;
}
// えんぴつを受けとって、紙に書く。書いているあいだはページをめくらない
function makePen({ st, cur, ready, area, bake, save, sign, start, rub }) {
  const pad = document.getElementById('pad'), pen = document.getElementById('pencil'), k = pad.getContext('2d'); let line = null, held = false, quiet = 0, idle = 0, shown = false, last = 0, dx = 0, dy = 0, dirty = 0, pr = 1;
  const here = () => !!(cur().g.pen && !cur().bridge && cur().read && ready()), home = () => { const a = area(); return [a.x + a.w * .60, a.y + a.h * .80]; };
  const rest = () => { const a = area(); return [a.x + a.w - 186, a.y + a.h + 8]; };
  const put = (x, y, rot) => { pen.style.transform = `translate(${x}px,${y}px) rotate(${rot}deg)`; };
  const size = () => { const w = innerWidth, h = innerHeight; pr = Math.min(devicePixelRatio || 1, 2); if (pad.width !== Math.round(w * pr) || pad.height !== Math.round(h * pr)) { pad.width = Math.round(w * pr); pad.height = Math.round(h * pr); } };
  const paint = () => { k.setTransform(pr, 0, 0, pr, 0, 0); k.clearRect(0, 0, pad.width, pad.height); if (line) drawMark(k, [line], { ...area(), h: 1e6 }); };
  function add(x, y, first) { x += dx; y += dy; const a = area(), u = Math.round((clamp(x, a.x, a.x + a.w) - a.x) / a.w * 1000), v = Math.round((clamp(y, a.y, a.y + a.h) - a.y) / a.w * 1000), n = line.length; if (!first && Math.hypot(u - line[n - 2], v - line[n - 1]) < 7) return; if (st().mark.reduce((s, l) => s + l.length, n) > 6000) return; line.push(u, v); put(a.x + u * a.w / 1000, a.y + v * a.w / 1000, 24); const now = performance.now(); if (!first && now - last > 55) { last = now; rub(); } paint(); }
  function down(e) { start(); if (!here() || line || !e.isPrimary) return; const a = area(), grab = pen.contains(e.target), h = st().signed ? rest() : home(); if (!grab && (e.clientX < a.x - 16 || e.clientX > a.x + a.w + 16 || e.clientY < a.y - 16 || e.clientY > a.y + a.h + 16)) return; dx = grab && !held ? h[0] - e.clientX : 0; dy = grab && !held ? h[1] - e.clientY : 0; e.preventDefault(); e.stopPropagation(); if (!held && !st().signed && !st().mark.length) idle = 0; held = true; quiet = 0; line = []; size(); pen.classList.add('hold'); pen.classList.remove('call'); try { pad.setPointerCapture(e.pointerId); } catch (x) {} down.id = e.pointerId; rub(); add(e.clientX, e.clientY, true); }
  function move(e) { if (!line || e.pointerId !== down.id) return; e.stopPropagation(); for (const q of e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]) add(q.clientX, q.clientY); }
  function up(e) { if (!line || e.pointerId !== down.id) return; e.stopPropagation(); start(); st().mark.push(line); line = null; quiet = 0; save(); bake(); dirty = .12; }
  for (const t of [pad, pen]) { t.addEventListener('pointerdown', down); t.addEventListener('pointermove', move); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up); }
  return { step(dt) { const on = here(), draw = on && (held || !st().signed); pad.classList.toggle('on', draw); pen.classList.toggle('on', on); if (dirty > 0 && (dirty -= dt) <= 0 && !line) paint();
      if (!on) { if (shown) { shown = held = false; line = null; pen.classList.remove('call', 'hold'); size(); paint(); } return false; }
      if (!shown) { shown = true; idle = quiet = 0; size(); const s = st().signed, h = s ? rest() : home(); put(innerWidth + 40, h[1] - (s ? 0 : 120), s ? 86 : 40); void pen.offsetWidth; put(h[0], h[1], s ? 86 : 34); }
      idle += dt; if (!st().mark.length && !line) { pen.classList.toggle('call', idle > 1.1); return idle > 1.5; }
      // 指をはなして少したつと、えんぴつを置き、ふじたが見る
      if (held && !line) { quiet += dt; if (quiet > 1.8) { held = false; pen.classList.remove('hold'); put(...rest(), 86); if (!st().signed) { st().signed = true; save(); sign(); } } } return false; },
    point() { const h = home(); return [h[0] + 34, h[1] - 60]; } };
}
