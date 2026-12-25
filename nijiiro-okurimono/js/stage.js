// 場面表：各ページの文章が、どの絵の、どこで読まれるか。文章そのものは story.js
// cam=[見る中心x,y,寄り]　camAt={行:cam} その行で視線がうつる　pan=[[秒,x,y,寄り],…] 時間で視線がうつる
// lit=部屋の明るさ　litAt={行:明るさ}　music=流れる曲（music.js の名前）　art=絵の上に置くもの　words=[行,文字,x,y] 音や声の文字
const CREAM = [.996, .965, .910], NIGHT = [.135, .165, .325];
const PLACES = { // box=絵の描かれている範囲
  ie: { kind: 1, box: [.05, .95, .05, .92], wash: NIGHT, amb: 'yuki' }, mori: { kind: 2, box: [.08, .93, .05, .84], wash: NIGHT, amb: 'yuki' },
  tsuki: { kind: 5, box: [.08, .93, .06, .80], wash: NIGHT, amb: 'yuki' }, heya: { kind: 9, box: [.06, .94, .06, .92], amb: 'heya' } };
const OUT = { at: 'ie', snow: 1 }, FOREST = { at: 'mori', snow: .35 }, SKY = { at: 'tsuki', snow: .3 }, ROOM = { at: 'heya', lit: .95, snow: .8 }, DARK = { ...ROOM, lit: .1, wash: NIGHT };
const HOOK = [.47, .335], TONE = ['ド', 'レ', 'ミ', 'ファ', 'ソ', 'ラ', 'シ'];
// ---- 絵の上に置くもの。q.put(絵, x, y, 幅, {…})。x,yは絵の中の位置、もとの点は下の真ん中
const sway = (q, a = 1, p = 0) => Math.sin(q.t * 1.3 + p) * a, back = x => { x = clamp(x, 0, 1) - 1; return 1 + 2.7 * x ** 3 + 1.7 * x * x; };
const pair = (q, rx, dx, y = .93, w = .088) => { q.put('robin', rx, y, w, { rot: sway(q, .7), sy: 1 + sway(q, .006) }); q.put('daichi', dx, y + .005, w, { rot: sway(q, .7, 2), sy: 1 + sway(q, .006, 1) }); };
// くつした：口の輪を(x,y)にかけて、ぶらさげる　fat=ふくらみ　glow=なかの光
const sock = (q, x, y, w, o = {}) => { const f = o.fat || 0; if (o.glow) q.light(x + .004, y + w * .55, w * 1.5, o.glow * (.75 + .1 * Math.sin(q.t * 2))); q.put('sock', x, y, w * (1 + f * .20), { ox: .5, oy: .02, rot: (o.rot || 0) + sway(q, o.sway ?? 1.1), sy: (o.sy || 1) / (1 + f * .11), hit: o.hit, pad: .03 }); };
const STRETCH = [.095, .115, .137, .165], STR_Y = [1, 1.02, 1.05, 1.08];
const sockHome = (q, o) => sock(q, ...HOOK, STRETCH[3], { sy: STR_Y[3], ...o });
const FRONT = [.47, .30, .205], sockFront = (q, o) => sock(q, ...FRONT, { sy: 1, ...o });
const sleep = (q, o = {}) => q.put('neru', .226, .682, .262, { sy: 1 + sway(q, .018), ...o });
const letter = (q, y, lines, foot) => { q.put('tegami', .5, y, .40, { oy: .5, rot: -1.5 + sway(q, .4) }); lines.forEach((s, i) => q.text(s, .5, y - .052 + i * .088 - (lines.length - 1) * .03, .043, -1.5)); foot && q.text(foot, .5, y + .098, .029, -1.5); };
const toys = (q, o = {}) => { const j = i => o.dance ? Math.abs(Math.sin(q.t * 4.6 + i * 1.1)) * .022 : 0, r = i => o.dance ? Math.sin(q.t * 4.6 + i) * 5 : 0; q.put('guitar', .605, .915 - j(1), .085, { rot: 7 + r(1), hit: o.hit }); q.put('kuma', .495, .905 - j(0) , .115, { rot: r(0) + (o.kick || 0) }); q.put('kisha', .372, .91 - j(2), .135, { rot: r(2) * .5 }); };
const yasai = (q, u) => { q.put('ninjin', lerp(.47, .345, u), lerp(.42, .80, u) - Math.sin(Math.PI * u) * .22, .075, { oy: .5, rot: 20 - 380 * u, al: u > .02 ? 1 : 0 }); q.put('kyuri', lerp(.47, .605, u), lerp(.42, .82, u) - Math.sin(Math.PI * u) * .26, .115, { oy: .5, rot: -12 + 340 * u, al: u > .02 ? 1 : 0 }); };
// きゅうりの道
const KYU = [[.462, .762, .092], [.425, .675, .072], [.492, .600, .056], [.462, .525, .042]];
const steps = (q, n) => { for (let i = 0; i < n; i++) for (let k = 0; k < 4; k++) { const a = KYU[i], b = KYU[i + 1] || [.476, .47, .03], f = (k + .5) / 4; q.foot(lerp(a[0], b[0], f) + (k % 2 ? .5 : -.5) * lerp(a[2], b[2], f) * .30, lerp(a[1], b[1], f), lerp(a[2], b[2], f) * .125, i === n - 1 ? clamp(q.age(q.last) * 3 - k * .5, 0, 1) : 1); } };
const hut = q => { q.put('tonakai', .345, .66, .085, { flip: 1, rot: sway(q, .5) }); q.put('koya', .50, .655, .235); q.light(.487, .545, .16, .5, '#ffc46a'); q.put('tonakai', .655, .70, .125, { rot: sway(q, .6, 1) }); };
const SPOTS = [[.385, .865, 'tsutsumi1', .115], [.485, .735, 'tsutsumi3', .10], [.652, .80, 'tsutsumi2', .095]];
const niji = (q, a, o = {}) => q.arc('niji', .5, .80, .80, a, o.al ?? 1);
const STAGE = {
  P01: { ...OUT, cam: [.50, .30, 1], music: 'nijiiro' }, P02: { ...OUT, cam: [.56, .42, 1.12], music: 'nijiiro' },
  P03: { ...OUT, cam: [.515, .56, 1.7], music: 'nijiiro', art: q => { for (const [n, x, i] of [['robin', .4445, 0], ['daichi', .4635, 1]]) q.put(n, x, .6335, .0165, { crop: [0, 0, 1, .55], al: .92, rot: sway(q, 2, i) }); } },
  P04: { ...ROOM, via: 'door', cam: [.47, .56, 1], art: q => { const k = Math.min(3, q.n), a = q.age(0), e = Math.exp(-a * 3.2) * Math.cos(a * 13); sock(q, ...HOOK, STRETCH[k] * (1 - .10 * e), { sy: STR_Y[k] * (1 + .22 * e), sway: 1.1 + 5 * Math.exp(-a * 2), hit: 0 }); pair(q, .385, .565); } },
  P05: { ...ROOM, cam: [.47, .58, 1.12], art: q => { sockHome(q); pair(q, .385, .565); q.put('ninjin', .60, .62 + sway(q, .006), .055, { oy: .5, rot: 14, al: q.on(1) * (1 - q.on(4)) }); q.put('kyuri', .665, .665 + sway(q, .006, 1), .085, { oy: .5, rot: -16, al: q.on(1, .8) * (1 - q.on(4)) }); } },
  P06: { ...ROOM, cam: [.47, .50, 1], art: q => { sockHome(q); pair(q, .385, .565); q.arc('niji', .385, .665, .15, q.on(1, .2, 1.6), .85 * (1 - q.on(3, 1))); } },
  P07: { ...ROOM, cam: [.30, .46, 1], art: q => { sockHome(q); pair(q, .30, .425, .95); } },
  P08: { ...ROOM, cam: [.30, .50, 1.1], art: q => { sockHome(q); const j = q.on(3) * (1 - q.on(4)) * Math.abs(Math.sin(q.t * 9)) * .02; pair(q, .30, .425, .95 - j); } },
  P09: { ...ROOM, cam: [.44, .56, 1.12], art: q => { sockHome(q); pair(q, .40, .53); } }, P10: { ...ROOM, cam: [.47, .52, 1], art: q => { sockHome(q); pair(q, .40, .53); } },
  P11: { ...ROOM, cam: [.47, .60, 1.2], cry: { 0: 'だいち' }, words: [[0, st => aizu(st), .56, .50, 'big']], art: q => { sockHome(q); pair(q, .395, .54); } },
  P12: { ...OUT, via: 'turn', cam: [.515, .60, 1.05], art: q => { const a = q.on(0, 0, 12), b = q.on(2, 0, 12); q.track(.515, .70, .515 + .19 * a, .70 + .16 * a, 1); q.track(.505, .70, .505 - .17 * b, .70 + .17 * b, 1); q.put('robin', .52 + .19 * a, .71 + .16 * a, .042 + .022 * a, { rot: Math.sin(q.t * 7) * 3 * (a < 1) }); q.put('daichi', .50 - .17 * b, .71 + .17 * b, .042 + .022 * b, { rot: Math.sin(q.t * 7 + 2) * 3 * (b < 1 && b > 0) }); } },
  P13: { ...FOREST, via: 'turn', cam: [.46, .56, 1.05], art: q => { steps(q, q.n); KYU.forEach(([x, y, w], i) => { const a = q.age(i); q.has(i) ? a < .5 && q.put('kyuri', x, y - a * .10, w * (1 + a * .5), { oy: .5, al: 1 - a * 2, rot: -10 + a * 90 }) : q.put('kyuri', x, y, w, { oy: .5, rot: [-10, 14, -22, 8][i], hit: i, pad: .025, shade: 1 }); }); } },
  P14: { ...FOREST, cam: [.47, .50, 1.7], art: q => { steps(q, 4); const u = q.on(0, 0, 12); q.put('kyuri', .478, .487, .030, { oy: .5, rot: 20, al: u < .3 ? 1 : 0 }); q.put('kyuri', .462, .452, .022, { oy: .5, rot: -14, al: u < .7 ? 1 : 0 }); q.put('daichi', lerp(.483, .470, u), lerp(.52, .435, u), lerp(.040, .012, u), { rot: Math.sin(q.t * 7) * 4, al: 1 - sst(.85, 1, u) }); } },
  P15: { ...ROOM, via: 'turn', lit: .8, cam: [.40, .54, 1], art: q => { sockHome(q); const f = q.on(3, .2, .6); if (f) sheep(q, f, 2, .34); q.put('robin', .42, .94, .095, { rot: sway(q, .7) - 4 }); } },
  P16: { ...ROOM, lit: .55, cam: [.40, .54, 1], art: q => { sockHome(q); sheep(q, 1, 5, .62); q.put('robin', .42, .94, .095, { rot: q.on(2, 1.2) ? sway(q, 3) : sway(q, .7) - 6 }); } },
  P17: { ...FOREST, via: 'turn', lit: .55, snow: .7, cam: [.44, .50, 1], art: q => q.put('daichi', .47, .81, .085, { rot: Math.sin(q.t * 3.4) * 2.5, flip: Math.sin(q.t * 1.3) > 0 }) },
  P18: { ...SKY, via: 'turn', cam: [.60, .34, 1], art: q => { q.put('robin', .56, .795, .062, { rot: sway(q, .5) }); q.spot(.667, .233, .11, 0); const a = q.age(0); if (a < 6) for (let i = 0; i < 4; i++) q.ring(.667, .233, a - i * .5); } },
  P19: { ...SKY, camAt: { 0: [.30, .56, 1.15], 1: [.72, .56, 1.15], 2: [.52, .40, 1] }, cam: [.30, .56, 1.15], art: q => far(q) },
  P20: { ...SKY, music: 'kuroi', pan: [[0, .667, .235, 1.5], [7, .667, .24, 1.15], [16, .667, .245, 1.12], [23, .32, .56, 1.0], [31, .74, .56, 1.0], [39, .68, .40, 1.05], [50, .667, .26, 1.3]], art: q => far(q) },
  P21: { ...SKY, music: 'kuroi', soft: 1, cam: [.30, .56, 1.15], camAt: { 0: [.30, .56, 1.15], 1: [.72, .56, 1.15], 2: [.58, .33, 1.25] }, art: q => far(q) },
  P22: { ...SKY, cam: [.62, .36, 1], art: q => far(q) },
  P23: { ...SKY, cam: [.72, .62, 1.55], art: q => { const a = Math.max(0, q.tt - .4), e = Math.exp(-a * 2) * Math.sin(a * 22); q.put('daichi', .72, .80, .085, { rot: e * 7 + sway(q, .5), sy: 1 + Math.abs(e) * .06 }); } },
  P24: { ...SKY, cam: [.33, .60, 1.35], cry: { 0: 'だいち' }, words: [[0, st => aizu(st), .36, .40, 'lt']], art: q => { const a = q.age(0), e = Math.exp(-a * 5) * Math.sin(a * 24); q.put('robin', .33, .80, .085, { rot: e * 6 + sway(q, .5), hit: 0, pad: .03 }); } },
  P25: { ...SKY, cam: [.46, .58, 1.1], cry: { 1: 'ろびん', 2: 'だいち', 3: 'ろびん', 4: 'だいち' }, words: [[1, st => aizu(st), .40, .42, ''], [2, st => aizu(st), .60, .36, ''], [3, st => aizu(st), .40, .40, ''], [4, st => aizu(st), .53, .34, 'big']], art: q => { const u = q.on(1, 0, 6); q.put('robin', .41, .80, .075, { rot: sway(q, .7) }); q.put('daichi', lerp(.80, .515, u), .80, .075, { rot: u < 1 ? Math.sin(q.t * 7) * 3 : sway(q, .7) }); } },
  P26: { ...SKY, cam: [.46, .62, 1.35], art: q => { q.put('robin', .41, .80, .075, { rot: sway(q, 1) + 3 }); q.put('daichi', .515, .80, .075, { rot: sway(q, .7) }); box(q, .555, .805, .062, 0, q.on(1, 1)); } },
  P27: { ...FOREST, via: 'turn', cam: [.50, .46, 1.05], art: hut }, P28: { ...FOREST, cam: [.49, .50, 1.6], art: hut },
  P29: { ...ROOM, via: 'turn', cam: [.50, .64, 1.2], art: q => { const a = q.has(0) ? q.age(0) : -1; pair(q, .365, .635, .90); if (a > .3) q.light(.5, .74, .26, Math.min(1, a - .3)); box(q, .5, .915, .17, a < 0 ? 0 : back(a / .8), 1, 0, a < 0 ? sway(q, 1.2) : 0); a < 0 && q.spot(.5, .82, .10, 0); } },
  P30: { ...ROOM, cam: [.50, .60, 1.2], art: q => { const u = q.on(1, 0, 1.4); pair(q, .365, .635, .90); q.light(.5, .74, .26, 1 - .5 * u); q.put('tegami', .5, lerp(.80, .62, ease(u)), .12, { rot: -4 + sway(q, 2), al: u > 0 ? 1 : 0, crop: [0, 0, 1, lerp(.5, 1, u)], cy: 1 }); box(q, .5, .915, .17, 1, 1); } },
  P31: { ...ROOM, cam: [.5, .50, 1], art: q => { letter(q, .46, ['ホッホッホー！', 'メリークリスマス！']); pair(q, .355, .645, .93, .08); } },
  P32: { ...DARK, cam: [.5, .56, 1], art: q => { SPOTS.forEach(([x, y, n, w], i) => { const a = q.age(i); if (q.has(i)) { q.light(x, y - .06, w * 1.7, .8); q.put(n, x, y - Math.abs(Math.sin(Math.min(1, a) * Math.PI)) * .03, w * back(a * 2.2)); } else { q.dark(x, y - .05, w * .85); q.spark(x + .012 * Math.sin(q.t + i * 2), y - .06 + .01 * Math.cos(q.t * 1.3 + i), i); q.spot(x, y - .05, w * .85, i); } }); } },
  P33: { ...ROOM, cam: [.49, .66, 1.12], art: q => { toys(q); } },
  P34: { ...ROOM, cam: [.52, .62, 1.25], chord: 1, words: [[1, 'ぽろん', .60, .42, 'lt']], art: q => { const a = q.on(1, 0, 1.2), u = q.on(2, 0, 2.6); q.put('guitar', .50, .92, .15, { rot: 7 + Math.sin(q.t * 30) * .7 * a * (1 - a) * 4 }); q.put('tegami', lerp(.50, .625, u) + Math.sin(u * 9) * .03 * (1 - u), lerp(.52, .90, u), .10, { oy: .5, rot: Math.sin(u * 9) * 26 * (1 - u) - 8, al: Math.min(1, u * 8) }); } },
  P35: { ...ROOM, cam: [.5, .46, 1.05], art: q => letter(q, .46, ['ときどきは、', '思い出してね。'], '思い出のプレゼントたちより') },
  P36: { ...ROOM, lit: .75, cam: [.49, .64, 1.1], art: q => { toys(q); pair(q, .43, .55, 1.0, .095); } }, P37: { ...ROOM, cam: [.52, .62, 1.05], art: q => { toys(q); pair(q, .43, .53, 1.0, .095); } },
  P38: { ...ROOM, cam: [.49, .64, 1.1], pause: 2.2, knock: 1, art: q => { const a = q.rt - .7, e = a > 0 ? Math.exp(-a * 3) * Math.sin(a * 16) : 0; toys(q, { kick: e * 9 }); pair(q, .43, .56, 1.0, .095); } },
  P39: { ...ROOM, cam: [.49, .58, 1], litAt: { 2: .12 }, camAt: { 2: [.27, .58, 1.05] }, party: 1, art: q => { const u = q.on(2, .3, 1.2); sockHome(q, { sway: u ? 1 : 3 }); toys(q, { dance: !u }); if (u < 1) { const j = Math.abs(Math.sin(q.t * 4.6)) * .025; q.put('robin', .43, .99 - j, .095, { rot: Math.sin(q.t * 4.6) * 6, al: 1 - u }); q.put('daichi', .55, .99 - .025 + j, .095, { rot: -Math.sin(q.t * 4.6) * 6, al: 1 - u }); } sleep(q, { al: u }); } },
  // 8. 読む子の出番
  P40: { ...DARK, via: 'open', cam: [.235, .42, 1.2], bells: 1, art: q => { sockHome(q); sleep(q); const u = q.on(1, .2, 7.5); if (u > 0 && u < 1) q.pane('sori', lerp(.44, -.04, u), .335 - Math.sin(Math.PI * u) * .045, .22, u < .5 ? 1 : 1); } },
  P41: { ...DARK, cam: [.30, .52, 1], art: q => { sockHome(q); sleep(q); } }, P42: { ...DARK, cam: [.28, .56, 1.12], art: q => { sockHome(q); sleep(q); } },
  P43: { ...DARK, cam: [.47, .50, 1], art: q => sockHome(q) },
  P44: { ...DARK, lit: .22, cam: [.47, .56, 1], art: q => { const f = i => q.has(i) ? clamp(q.age(i) / .9, 0, 1) : 0, go = (i, n, x, y, w, r) => { const u = f(i), e = ease(u); u < 1 && q.put(n, lerp(x, .475, e), lerp(y, .36, e) - Math.sin(Math.PI * e) * .16, w * (1 - .45 * e), { oy: .5, rot: r + e * 200 + (u ? 0 : sway(q, 2, i)), hit: q.has(i) ? null : i, pad: .035 }); }; go(0, 'ninjin', .365, .80, .105, 20); go(1, 'kyuri', .575, .80, .14, -14); const last = Math.min(q.has(0) ? q.age(0) : 99, q.has(1) ? q.age(1) : 99) - .85, e = last > 0 ? Math.exp(-last * 4) * Math.cos(last * 14) : 0; sockFront(q, { fat: .18 * q.n, sy: 1 + .07 * e }); } },
  P45: { ...DARK, lit: .22, cam: [.47, .54, 1], art: q => sockFront(q, { fat: .36 }) }, P46: { ...DARK, lit: .25, cam: [.47, .54, 1], art: q => sockFront(q, { fat: .36 }) },
  P47: { ...DARK, lit: .22, cam: [.47, .56, 1.05], art: q => sing(q, .36, .62, 0) }, P48: { ...DARK, lit: .22, cam: [.47, .56, 1.05], art: q => sing(q, .62, 1, .5) },
  P49: { ...DARK, lit: .16, cam: [.42, .54, 1], hush: 1, art: q => { sleep(q, { rot: q.on(0) * (1 - q.on(1)) * Math.sin(q.t * 9) * .8 }); const u = q.has(0) ? ease(q.age(0) / 1.8) : 0; sock(q, lerp(FRONT[0], HOOK[0], u), lerp(FRONT[1], HOOK[1], u) + Math.sin(Math.PI * u) * .03, lerp(FRONT[2], STRETCH[3], u), { fat: 1, glow: .55, sway: .6, hit: 0 }); } },
  P50: { ...DARK, cam: [.30, .46, 1], art: q => { sockHome(q, { fat: 1, glow: .5, sway: q.has(0) ? 1 + 6 * Math.exp(-q.age(0)) : 1 }); sleep(q, { rot: q.has(0) ? Math.exp(-q.age(0)) * Math.sin(q.t * 24) * 2 : 0 }); q.spot(.21, .33, .15, 0); if (!q.has(0)) q.light(.21, .33, .13, .20 + .12 * Math.sin(q.t * 3), '#bcd0ff'); } },
  P51: { ...ROOM, lit: .55, cam: [.36, .54, 1], camAt: { 1: [.47, .52, 1.1] }, art: q => { sleep(q, { crop: [.5, 0, 1, 1] }); sockHome(q, { fat: 1, glow: .5 }); q.put('robin', .40, .95, .095, { rot: sway(q, 1) }); } },
  P52: { ...ROOM, lit: .8, cam: [.26, .58, 1.15], art: q => { sockHome(q, { fat: 1, glow: .4 }); sleep(q, { crop: [.5, 0, 1, 1], rot: q.on(0) * (1 - q.on(1)) * Math.sin(q.t * 11) * 1.2 }); q.put('robin', .36, .95, .095, { rot: sway(q, 1) - 5 }); } },
  P53: { ...ROOM, lit: .85, cam: [.47, .56, 1], art: q => { const a = q.has(0) ? q.age(0) : 0; sockHome(q, { fat: 1 + Math.min(.25, a * .2), glow: .5 + Math.min(.7, a * .5), hit: 0, sway: 1.1 + Math.min(4, a * 6) }); pair(q, .36, .58, .97); } },
  P54: { ...ROOM, wash: NIGHT, music: 'jingle', cam: [.5, .50, .92], camL: [.5, .62, .92], pause: 9, sparkle: 1, art: q => { const T = q.age54, u = clamp((T - .4) / 1.5, 0, 1); niji(q, clamp((T - 1.1) / 4.5, 0, 1)); sockHome(q, { fat: 1 - .8 * u, glow: 1.2 * (1 - u * .5), sway: 2.4 }); yasai(q, ease(u)); pair(q, .40, .54, 1.0 - .012 * Math.abs(Math.sin(q.t * 4))); } },
  P55: { ...ROOM, music: 'jingle', soft: 1, cam: [.5, .50, .92], art: q => { niji(q, 1); sockHome(q, { fat: .2 }); yasai(q, 1); pair(q, .40, .54, 1.0); } },
  // 10. おしまい
  P56: { ...ROOM, music: 'happy', soft: 1, cam: [.49, .60, .95], art: q => { niji(q, 1, { al: .8 }); sockHome(q, { fat: .2 }); toys(q); pair(q, .43, .555, 1.02, .09); } },
  P57: { ...ROOM, music: 'happy', soft: 1, cam: [.825, .28, 1.45], art: q => { q.put('kisha', .835, .219, .062); q.put('kuma', .897, .221, .060, { rot: sway(q, .5) }); q.put('boshi', .9005, .132, .040, { rot: 6 + sway(q, .5) }); q.put('guitar', .688, .905, .075, { rot: -7 }); } },
  P58: { ...OUT, via: 'turn', music: 'happy', soft: 1, cam: [.50, .32, .95] }, P59: { via: 'turn', music: 'happy', pause: 2.5 }
};
// 遠くはなれた、ふたりの影
function far(q) { q.put('robin', .285, .795, .058, { rot: sway(q, .5) }); q.put('daichi', .745, .795, .058, { rot: sway(q, .5, 2), flip: 1 }); }
function box(q, x, y, w, open, al = 1, _ = 0, rot = 0) { q.put('hako', x, y, w, { al, rot }); q.put('futa', x + open * w * .62, y - w * .70 + open * w * .59, w * 1.08, { al, rot: rot + open * 24, oy: .95 }); }
function sheep(q, al, n, sp) { for (let i = 0; i < n; i++) { const u = ((q.t * sp * .30 + i / n) % 1 + 1) % 1; q.put('hitsuji', lerp(.70, .14, u), .72 - Math.sin(Math.PI * clamp((u - .3) / .4, 0, 1)) * .20, .075, { al: al * sst(0, .1, u) * (1 - sst(.9, 1, u)) * .95, rot: -Math.cos(Math.PI * clamp((u - .3) / .4, 0, 1)) * (u > .3 && u < .7 ? 14 : 0) }); } }
function sing(q, f0, f1, g0) { const u = q.has(0) ? ease(clamp((q.age(0) - .7) / .8, 0, 1)) : 0, s = q.has(0) ? q.age(0) - .9 : -1, e = s > 0 ? Math.exp(-s * 3.4) * Math.cos(s * 14) : 0; sockFront(q, { fat: lerp(f0, f1, u), glow: lerp(g0, g0 + .5, u), sy: 1 + .10 * e + (q.held ? Math.sin(q.t * 9) * .012 : 0), hit: 0 }); }
