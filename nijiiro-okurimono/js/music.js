// 曲：録音が届いたら、下の file に音のファイル名（music/ の中）を書くと、その曲に差しかわる。無いあいだは、計算で鳴らすかりの音
// 録音のある曲は、読めなかったときだけ、かりの調べを鳴らす。vol は絵だけの場面での大きさ、soft の場面では文章のじゃまをしないよう半分ほどに下げる
// far=遠くから近づいてくるように、こもった音から始めて何秒で開くか　air=部屋や夜の空気の響きのまぜ方
const TUNES = {
  nijiiro: { file: '', vol: .9, bpm: 84, bars: 8, chords: [[50, 57, 62, 66], [55, 59, 62, 67], [50, 57, 62, 69], [57, 61, 64, 69], [47, 54, 62, 66], [55, 59, 62, 67], [52, 59, 64, 67], [57, 61, 64, 69]], tune: [[0, 78], [2, 81], [4, 83], [6, 81], [8, 78], [10, 76], [12, 74, 3], [16, 71], [18, 74], [20, 76], [22, 78], [24, 76, 3], [28, 73], [30, 76]] },
  kuroi: { file: 'kuroi-tsuki.mp3', gain: .62, far: 9, air: .34, vol: .8, bpm: 58, bars: 8, chords: [[47, 54, 59, 62], [43, 50, 59, 62], [45, 52, 57, 64], [42, 49, 57, 61], [47, 54, 59, 62], [43, 50, 59, 66], [40, 47, 55, 59], [42, 49, 58, 61]], tune: [[2, 74, 3], [6, 73], [8, 71, 4], [13, 69], [14, 66, 4], [18, 71, 3], [22, 74], [24, 71, 3], [28, 70, 4]] },
  happy: { file: 'happy-xmas-family-day.mp3', gain: .27, far: 0, air: .10, vol: .8, bpm: 72, bars: 8, chords: [[50, 57, 62, 66], [47, 54, 62, 66], [55, 59, 62, 67], [57, 61, 64, 67], [50, 57, 62, 66], [47, 54, 59, 66], [52, 55, 59, 64], [57, 61, 64, 69]], tune: [[0, 74, 2], [3, 76], [4, 78, 3], [8, 79, 2], [11, 78], [12, 76, 3], [16, 81, 2], [19, 78], [20, 74, 3], [24, 76, 2], [27, 73], [28, 74, 4]] },
  // ジングルベル（1857年）のふし。日本語の歌詞は使わない
  sori: { file: 'suzu-sori.mp3' }, suzu: { file: 'suzu.mp3' },
  jingle: { file: '', vol: 1, bpm: 168, bars: 16, chords: [...'DDDDGDEADDDDGDAD'].map(c => ({ D: [50, 57, 62, 66], G: [55, 59, 62, 67], E: [52, 56, 59, 64], A: [57, 61, 64, 67] }[c])), bell: true, tune: [] }
};
// 1ばん：ミミミ ミミミ ミソドレミ…（ニ長調）
const JINGLE = [[0, 78], [1, 78], [2, 78, 2], [4, 78], [5, 78], [6, 78, 2], [8, 78], [9, 81], [10, 74, 1.5], [11.5, 76, .5], [12, 78, 4], [16, 79], [17, 79], [18, 79, 1.5], [19.5, 79, .5], [20, 79], [21, 78], [22, 78], [23, 78, .5], [23.5, 78, .5], [24, 78], [25, 76], [26, 76], [27, 78], [28, 76, 2], [30, 81, 2], [32, 78], [33, 78], [34, 78, 2], [36, 78], [37, 78], [38, 78, 2], [40, 78], [41, 81], [42, 74, 1.5], [43.5, 76, .5], [44, 78, 4], [48, 79], [49, 79], [50, 79, 1.5], [51.5, 79, .5], [52, 79], [53, 78], [54, 78], [55, 78, .5], [55.5, 78, .5], [56, 81], [57, 81], [58, 79], [59, 76], [60, 74, 4]];
TUNES.jingle.tune = JINGLE;
const Mus = { name: '', soft: 1, lv: 0, raw: {}, buf: {}, src: null,
  // 録音は、本をひらく前や、場面が近づいたときに受けとっておく。ひろげた音は大きいので、鳴らしおわったら手ばなす
  get(n) { const T = TUNES[n]; return this.raw[n] || (this.raw[n] = fetch('music/' + T.file).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).catch(() => { T.file = ''; delete this.raw[n]; return null; })); },
  near(n) { const T = TUNES[n]; if (!T || !T.file || this.buf[n] !== undefined) return; if (!Aud.ctx) { this.get(n); return; } this.buf[n] = null; this.get(n).then(b => b && Aud.ctx.decodeAudioData(b.slice(0))).then(b => { if (b) this.buf[n] = b; else delete this.buf[n]; }).catch(() => { T.file = ''; delete this.buf[n]; }); },
  to(n, soft, from = 0) { this.soft = soft ? .45 : 1; if ((n || '') === this.name) return; this.stop(); this.name = n || ''; this.from = from; this.at = 0; this.lv = 0; this.over = false; if (n) this.near(n); },
  stop(sec = 1.3) { const s = this.src, n = this.name; if (s) { const t = Aud.ctx.currentTime; s.g.gain.cancelScheduledValues(t); s.g.gain.setTargetAtTime(0, t, sec / 1.6); s.f.frequency.cancelScheduledValues(t); s.f.frequency.setTargetAtTime(700, t, sec); s.s.stop(t + sec * 5); this.src = null; } setTimeout(() => { if (this.name !== n && !(this.src && this.src.n === n)) delete this.buf[n]; }, sec * 6000); },
  roll(n, b) { const c = Aud.ctx, T = TUNES[n], t = c.currentTime, s = c.createBufferSource(), f = Aud.filt('lowpass', T.far ? 700 : 16000, .5), g = Aud.g(0, Aud.out); s.buffer = b; s.connect(f).connect(g); g.connect(Aud.g(T.air, Aud.wet)); if (T.far) { f.frequency.setValueAtTime(700, t); f.frequency.exponentialRampToValueAtTime(14000, t + T.far); } s.start(t + .02, this.from); const o = this.src = { s, f, g, n }; s.onended = () => { if (this.src === o) { this.src = null; this.over = true; } }; },
  // そりの鈴：近づいて、通りすぎていく。本物の鈴の録音（出どころは music/README.md）
  ride() { const b = this.buf.sori; this.sled && this.sled.s.stop(); this.sled = b ? Aud.play(b, 1.05, { wet: .28 }) : null; if (!b) for (let j = 0; j < 14; j++) { const v = .05 + .10 * Math.sin(Math.PI * (j + 1) / 15); Aud.ctx && this.shake(Aud.ctx.currentTime + .1 + j * .6, v); } },
  pass() { const s = this.sled; if (s) { const t = Aud.ctx.currentTime; s.g.gain.setTargetAtTime(0, t, .5); s.s.stop(t + 3); this.sled = null; } },
  // 本を閉じたあとも、曲のおわりまで鳴らす
  finale() { this.soft = 1; if (this.src) this.src.g.gain.setTargetAtTime(TUNES[this.name].gain, Aud.ctx.currentTime, 1.6); else this.to(''); },
  tick(dt) { if (!this.name || !Aud.out || !Aud.live() || Aud.real && Aud.ctx.state !== 'running') return; const T = TUNES[this.name], t = Aud.ctx.currentTime; this.lv = Math.min(1, this.lv + dt / 1.2);
    if (T.file) { const b = this.buf[this.name]; if (b === undefined) this.near(this.name); if (b && !this.src && !this.over) this.roll(this.name, b); if (this.src) this.src.g.gain.setTargetAtTime(T.gain * this.soft, t, this.from ? .12 : .6); return; }
    if (Object.keys(Aud.b.felt || {}).length < 5) return; const B = 60 / T.bpm; if (!this.at || this.at < t - 1) { this.at = t + .25; this.i = 0; }
    // すこし先の1拍ぶんずつ、音をならべる
    while (this.at < t + .35) { const all = T.bars * 4, i = this.i % all, c = T.chords[i >> 2], v = this.soft * T.vol * (.4 + .6 * this.lv); if (T.bell) { if (i % 2 === 0) this.key(c[0], .16 * v, this.at); else { this.key(c[1], .09 * v, this.at); this.key(c[3], .09 * v, this.at); } this.shake(this.at, .028 * v); this.shake(this.at + B / 2, .018 * v); } else { const o = [0, 2, 1, 3][i % 4]; this.key(c[o], (i % 4 ? .085 : .13) * v, this.at); if (this.name !== 'kuroi') this.key(c[[2, 3, 2, 1][i % 4]], .055 * v, this.at + B / 2); }
      for (const [b, m, l = 1] of T.tune) if (b >= i && b < i + 1) { const w = this.at + (b - i) * B; if (T.bell) { Aud.note(m, .17 * v, w - t, 5200); Aud.note(m + 12, .05 * v, w - t, 6000); this.key(m - 12, .10 * v, w); } else this.key(m, .15 * v, w); } this.at += B; this.i++; } },
  key(m, v, t) { const f = Aud.b.felt; if (!f || Object.keys(f).length < 5) return; const k = Object.keys(f).reduce((a, q) => Math.abs(q - m) < Math.abs(a - m) ? q : a); Aud.play(f[k], v * 1.7, { r: 2 ** ((m - k) / 12), t, wet: .45 }); },
  shake(t, v) { if (this.buf.suzu) { Aud.play(this.buf.suzu, v * 3, { r: .97 + Math.random() * .06, t, wet: .2 }); return; } for (const f of [1, 1.19, 1.41]) Aud.play(Aud.b.suzuR, v, { r: f * (.98 + Math.random() * .04), t, wet: .3 }); } };
