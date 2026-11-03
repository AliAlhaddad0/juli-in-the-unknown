// Core engine: canvas, input, text, sprite caching and synthesized audio.
import { SONGS } from './music.js';

export const W = 480, H = 320, T = 32;

export const canvas = document.getElementById('game');
export const ctx = canvas.getContext('2d');

// The game is laid out at 480x320, but the canvas is backed at a whole-number multiple of that,
// so sprites can be drawn at 0.75x or 1.25x and still keep crisp, evenly sized pixels.
export const view = { k: 1 };
function fit() {
  const s = Math.min(innerWidth / W, innerHeight / H);
  const k = Math.max(2, Math.min(5, Math.ceil(s * (window.devicePixelRatio || 1))));
  if (canvas.width !== W * k) { canvas.width = W * k; canvas.height = H * k; }
  view.k = k;
  ctx.setTransform(k, 0, 0, k, 0, 0); ctx.imageSmoothingEnabled = false;
  canvas.style.width = Math.floor(W * s) + 'px';
  canvas.style.height = Math.floor(H * s) + 'px';
}
addEventListener('resize', fit); new ResizeObserver(fit).observe(document.documentElement); fit();

// ---------- input ----------
const KEYMAP = {
  ArrowUp: 'up', KeyW: 'up', ArrowDown: 'down', KeyS: 'down',
  ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right',
  Space: 'a', KeyZ: 'a', Enter: 'a',
  KeyX: 'b', Escape: 'b', Backspace: 'b',
  KeyI: 'menu', KeyC: 'cam', KeyF: 'frog', KeyJ: 'joshy', KeyM: 'mute',
};
const held = new Set(), fresh = new Set();
addEventListener('keydown', e => {
  const k = KEYMAP[e.code]; if (!k) return;
  e.preventDefault();
  if (!held.has(k)) fresh.add(k);
  held.add(k);
  audio.unlock();
});
addEventListener('keyup', e => { const k = KEYMAP[e.code]; if (k) held.delete(k); });
addEventListener('blur', () => held.clear());
export const input = {
  down: k => held.has(k),
  pressed: k => fresh.has(k),
  endFrame: () => fresh.clear(),
  // a direction that was just pressed or is being held
  dir: () => ['up', 'down', 'left', 'right'].find(k => held.has(k)) || null,
};

// ---------- text ----------
export const FONT = '"VT323", monospace';
export function text(str, x, y, { color = '#2a2226', size = 16, align = 'left', shadow = null } = {}) {
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = align; ctx.textBaseline = 'top';
  if (shadow) { ctx.fillStyle = shadow; ctx.fillText(str, x + 1, y + 1); }
  ctx.fillStyle = color; ctx.fillText(str, x, y);
}
export function wrap(str, maxW, size = 16) {
  ctx.font = `${size}px ${FONT}`;
  const out = [];
  for (const para of String(str).split('\n')) {
    let line = '';
    for (const word of para.split(' ')) {
      const t = line ? line + ' ' + word : word;
      if (ctx.measureText(t).width > maxW && line) { out.push(line); line = word; } else line = t;
    }
    out.push(line);
  }
  return out;
}

// ---------- drawing helpers ----------
export function box(x, y, w, h, { fill = '#f7f1e1', border = '#2a2226', inner = '#c9b48a' } = {}) {
  ctx.fillStyle = border; ctx.fillRect(x, y, w, h);
  ctx.fillStyle = inner; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = fill; ctx.fillRect(x + 4, y + 4, w - 8, h - 8);
}

const gridCache = new Map();
// turn a sprite color grid into a canvas once and reuse it
export function gridCanvas(key, makeGrid) {
  let c = gridCache.get(key);
  if (c) return c;
  const grid = makeGrid();
  c = document.createElement('canvas');
  c.height = grid.length; c.width = grid[0].length;
  const x = c.getContext('2d');
  grid.forEach((row, y) => row.forEach((col, i) => { if (col) { x.fillStyle = col; x.fillRect(i, y, 1, 1); } }));
  gridCache.set(key, c);
  return c;
}

export function makeCanvas(w, h, draw) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
  draw(x); return c;
}

// small deterministic random so tiles look the same every load
export function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

// ---------- asset manifest ----------
// assets/manifest.json lists the optional real files (photos, sticker scans, voice clips) that exist,
// so the game never asks the server for files that aren't there.
export const manifest = { files: new Set() };
export const manifestReady = fetch('assets/manifest.json').then(r => r.ok ? r.json() : { files: [] })
  .then(j => { manifest.files = new Set(j.files || []); }).catch(() => {});

// assets/lines/lines.json names every voiceable line (beatrice-01, owl-03...). A recording saved as
// assets/lines/<name>.mp3 (or .m4a/.wav/.ogg/.opus) plays when that line comes up.
const lineFiles = new Map();
manifestReady.then(() => fetch('assets/lines/lines.json')).then(r => r.ok ? r.json() : {}).then(j => {
  // beatrice-01.m4a, or several takes that play at once: chorus-01-noura.m4a + chorus-01-trish.m4a
  for (const [id, l] of Object.entries(j)) {
    const re = new RegExp(`^assets/lines/${id}(-[^/.]+)?\\.(mp3|m4a|wav|ogg|opus)$`);
    const paths = [...manifest.files].filter(f => re.test(f));
    if (paths.length) lineFiles.set(l.speaker + '|' + l.text, paths);
  }
}).catch(() => {});
// a recording can be any common format: 'assets/music/x.mp3' also finds x.m4a, x.wav, x.ogg or x.opus
export function findFile(path) {
  if (manifest.files.has(path)) return path;
  const base = path.replace(/\.[a-z0-9]+$/, '');
  return ['mp3', 'm4a', 'wav', 'ogg', 'opus'].map(x => `${base}.${x}`).find(f => manifest.files.has(f)) || null;
}
export const lineFile = (speaker, text) => lineFiles.get(speaker + '|' + text) || null;

// ---------- images (real photos, optional) ----------
const imgCache = new Map();
export function image(src) {
  if (!src || !manifest.files.has(src)) return null;
  let rec = imgCache.get(src);
  if (!rec) {
    rec = { img: new Image(), ok: false };
    rec.img.onload = () => { rec.ok = true; };
    rec.img.src = src;
    imgCache.set(src, rec);
  }
  return rec.ok ? rec.img : null;
}

// ---------- audio (all synthesized; recordings can replace voices later) ----------
export const audio = (() => {
  let ac = null, master = null, musicBus = null;
  const muted = { on: false, music: false };
  function unlock() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    ac = new (window.AudioContext || window.webkitAudioContext)();
    master = ac.createGain(); master.gain.value = 0.5; master.connect(ac.destination);
    musicBus = ac.createGain(); musicBus.gain.value = 0.55; musicBus.connect(master);
    loadVoices(); loadBanks();
    if (musicName) { const n = musicName; musicName = null; setMusic(n); }
  }
  function tone(freq, dur, { type = 'square', vol = 0.15, at = 0, slide = 0 } = {}) {
    if (!ac || muted.on) return;
    const t0 = ac.currentTime + at;
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.linearRampToValueAtTime(freq + slide, t0 + dur);
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  let noiseBuf = null;
  function noise(dur, { vol = 0.1, at = 0, freq = 1200, q = 1, type = 'bandpass' } = {}) {
    if (!ac || muted.on) return;
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = ac.currentTime + at;
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = type; f.frequency.value = freq; f.Q.value = q;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
  }
  const notes = (list, step = 0.09, opts = {}) => list.forEach((f, i) => f && tone(f, step * 1.6, { ...opts, at: i * step }));

  // recorded voice blips: any files under assets/voice/<voice>/ listed in the manifest
  const samples = {};
  function loadVoices() {
    manifestReady.then(() => {
      for (const path of manifest.files) {
        const m = path.match(/^assets\/voice\/([^/]+)\//);
        if (!m) continue;
        fetch(path).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b))
          .then(buf => (samples[m[1]] ||= []).push(buf)).catch(() => {});
      }
    });
  }
  function playSample(buf, vol = 0.9) {
    const s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = buf; g.gain.value = vol; s.connect(g); g.connect(master); s.start();
  }

  // dialogue beeps. f = pitch, v = how much it wobbles, vol = loudness (low pitches need more to be heard on
  // laptop speakers, and square/sawtooth carry better than sine down there)
  const VOICES = {
    // low
    beast:     { type: 'sawtooth', f: 82,  v: 12,  vol: 0.09 },
    woodsman:  { type: 'square',   f: 118, v: 14,  vol: 0.08 },
    fred:      { type: 'sawtooth', f: 135, v: 30,  vol: 0.08 },
    wilbert:   { type: 'square',   f: 150, v: 20,  vol: 0.07 },
    pumpkin:   { type: 'square',   f: 175, v: 35,  vol: 0.065 },
    peeta:     { type: 'triangle', f: 210, v: 25,  vol: 0.09 },
    snoopy:    { type: 'triangle', f: 230, v: 20,  vol: 0.08 },
    // middle
    wirt:      { type: 'square',   f: 255, v: 45,  vol: 0.06 },
    narrator:  { type: 'triangle', f: 330, v: 30,  vol: 0.07 },
    sign:      { type: 'triangle', f: 400, v: 0,   vol: 0.06 },
    zoop:      { type: 'sine',     f: 420, v: 400, vol: 0.08 },
    usagi:     { type: 'sawtooth', f: 480, v: 300, vol: 0.05 },
    // high
    owl:       { type: 'square',   f: 560, v: 60,  vol: 0.055 },
    julie:     { type: 'square',   f: 600, v: 80,  vol: 0.05 },
    granny:    { type: 'triangle', f: 640, v: 110, vol: 0.08 },
    gossip:    { type: 'square',   f: 680, v: 140, vol: 0.05 },
    beatrice:  { type: 'square',   f: 720, v: 120, vol: 0.05 },
    hachiware: { type: 'sine',     f: 760, v: 80,  vol: 0.07 },
    effie:     { type: 'square',   f: 820, v: 160, vol: 0.05 },
    ticktock:  { type: 'square',   f: 880, v: 0,   vol: 0.05 },
    clip:      { type: 'sine',     f: 940, v: 120, vol: 0.07 },
    joshy:     { type: 'sine',     f: 1050, v: 100, vol: 0.07 },
    chiikawa:  { type: 'sine',     f: 1150, v: 150, vol: 0.07 },
    mockingjay:{ type: 'sine',     f: 1700, v: 500, vol: 0.05 },
  };
  function blip(voice) {
    if (!ac || muted.on) return;
    const s = samples[voice];
    if (s && s.length) return playSample(s[Math.floor(Math.random() * s.length)]);
    const p = VOICES[voice] || VOICES.narrator;
    tone(p.f + (Math.random() - 0.5) * p.v, 0.05, { type: p.type, vol: p.vol });
  }

  const SFX = {
    step: () => noise(0.05, { vol: 0.05, freq: 700 + Math.random() * 500, q: 0.8 }),
    leaf: () => noise(0.08, { vol: 0.07, freq: 2500 + Math.random() * 1500, q: 0.6 }),
    select: () => tone(880, 0.06, { vol: 0.08 }),
    cancel: () => tone(440, 0.08, { vol: 0.08, slide: -120 }),
    bump: () => tone(90, 0.08, { type: 'triangle', vol: 0.2 }),
    item: () => notes([523, 659, 784, 1047], 0.08, { vol: 0.1 }),
    sticker: () => notes([784, 988, 1175, 1568, 0, 1568], 0.07, { vol: 0.1, type: 'triangle' }),
    door: () => { noise(0.25, { vol: 0.15, freq: 300 }); tone(140, 0.2, { type: 'triangle', vol: 0.15, at: 0.05 }); },
    whistle: () => notes([784, 932, 880, 587], 0.32, { type: 'sine', vol: 0.12 }),
    encounter: () => { for (let i = 0; i < 6; i++) tone(300 + i * 120, 0.08, { at: i * 0.06, vol: 0.08 }); },
    hit: () => { noise(0.15, { vol: 0.25, freq: 400, q: 0.5 }); tone(160, 0.15, { type: 'square', vol: 0.12, slide: -100 }); },
    flash: () => { noise(0.6, { vol: 0.2, freq: 3000, type: 'highpass' }); notes([1047, 1319, 1568, 2093], 0.06, { type: 'sine', vol: 0.1 }); },
    spell: () => { for (let i = 0; i < 16; i++) tone(400 + i * 60, 0.12, { type: 'sine', at: i * 0.08, vol: 0.05 }); },
    fanfare: () => notes([523, 523, 523, 698, 0, 659, 698, 784, 0, 0, 1047], 0.13, { vol: 0.12, type: 'square' }),
    growl: () => { tone(55, 0.9, { type: 'sawtooth', vol: 0.15, slide: -15 }); noise(0.9, { vol: 0.12, freq: 150 }); },
    cry: () => { for (let i = 0; i < 4; i++) tone(1200 - i * 80, 0.12, { type: 'sine', at: i * 0.14, vol: 0.06, slide: -200 }); },
    yaha: () => notes([660, 990], 0.1, { type: 'sawtooth', vol: 0.08 }),
    sparkle: () => notes([1760, 2349], 0.06, { vol: 0.035, type: 'sine' }),
    ribbit: () => { tone(140, 0.12, { type: 'sawtooth', vol: 0.1, slide: 60 }); tone(120, 0.12, { type: 'sawtooth', vol: 0.1, at: 0.15, slide: 50 }); },
    save: () => notes([659, 784], 0.08, { vol: 0.06, type: 'triangle' }),
    shutter: () => { noise(0.04, { vol: 0.25, freq: 3000, type: 'highpass' }); noise(0.06, { vol: 0.15, freq: 1500, at: 0.07 }); },
    bonk: () => { tone(520, 0.08, { type: 'square', vol: 0.12, slide: -300 }); noise(0.08, { vol: 0.2, freq: 600 }); },
    hop: () => tone(300, 0.08, { type: 'sine', vol: 0.08, slide: 300 }),
    pfff: () => { noise(0.5, { vol: 0.08, freq: 2200, q: 0.4 }); noise(0.4, { vol: 0.06, freq: 1600, q: 0.4, at: 0.6 }); },
    wrong: () => { tone(220, 0.15, { vol: 0.1 }); tone(180, 0.25, { vol: 0.1, at: 0.15 }); },
    right: () => notes([784, 1047], 0.08, { vol: 0.1, type: 'triangle' }),
    heal: () => notes([523, 659, 784], 0.07, { vol: 0.08, type: 'sine' }),
  };
  function sfx(name) {
    if (name === 'ribbit' && croak()) return;
    if (SFX[name]) SFX[name]();
  }

  // voice banks: one recording full of little noises (assets/sfx/wilbert.m4a), cut up at the
  // quiet gaps so each moment gets a different one
  const BANKS = ['wilbert'];
  const banks = {}, lastPick = {};
  function loadBanks() {
    manifestReady.then(() => {
      for (const name of BANKS) {
        const f = [...manifest.files].find(p => p.startsWith(`assets/sfx/${name}.`));
        if (f) loadBuffer(f).then(buf => { if (buf) banks[name] = splitAtSilence(buf).map(c => ({ ...c, buf })); });
      }
    });
  }
  // [{at, dur}] for each loud stretch, ignoring tiny gaps
  function splitAtSilence(buf, minGap = 6) {
    const d = buf.getChannelData(0), win = Math.floor(buf.sampleRate * 0.02), rms = [];
    for (let i = 0; i + win <= d.length; i += win) { let e = 0; for (let j = i; j < i + win; j++) e += d[j] * d[j]; rms.push(Math.sqrt(e / win)); }
    const peak = Math.max(...rms), thr = Math.max(0.01, peak * 0.12), out = [];
    let start = -1, quiet = 0;
    rms.forEach((r, i) => {
      if (r > thr) { if (start < 0) start = i; quiet = 0; }
      else if (start >= 0 && ++quiet > minGap) { out.push([start, i - quiet]); start = -1; quiet = 0; }
    });
    if (start >= 0) out.push([start, rms.length - 1]);
    return out.filter(([a, b]) => b - a >= 4).map(([a, b]) => ({ at: Math.max(0, a * 0.02 - 0.03), dur: (b - a) * 0.02 + 0.08 }));
  }
  function bank(name, vol = 1) {
    const list = banks[name];
    if (!ac || muted.on || !list || !list.length) return false;
    let i = Math.floor(Math.random() * list.length);
    if (list.length > 1 && i === lastPick[name]) i = (i + 1) % list.length;
    lastPick[name] = i;
    const c = list[i], s = ac.createBufferSource(), g = ac.createGain();
    s.buffer = c.buf; g.gain.value = vol; s.connect(g); g.connect(master); s.start(0, c.at, c.dur);
    return true;
  }
  const croak = () => bank('wilbert');

  // ---- music ----
  const NOTE = { C: -9, D: -7, E: -5, F: -4, G: -2, A: 0, B: 2 };
  const freqOf = n => { const m = n.match(/^([A-G])(#|b)?(\d)$/); if (!m) return 0; return 440 * 2 ** ((NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12) / 12); };
  const parsed = {};
  function parse(name) {
    if (parsed[name]) return parsed[name];
    const song = SONGS[name];
    const tracks = song.tracks.map(t => ({ ...t, seq: t.notes.trim().split(/\s+/).map(tok => tok === '.' ? null : t.drum ? tok : tok.split('+').map(freqOf)) }));
    return (parsed[name] = { ...song, tracks, len: Math.max(...tracks.map(t => t.seq.length)) });
  }
  function mnote(freq, dur, tr, t0) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.type = tr.wave; o.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(tr.vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(musicBus); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function drum(kind, vol, t0) {
    if (kind === 'k') {
      const o = ac.createOscillator(), g = ac.createGain();
      o.frequency.setValueAtTime(130, t0); o.frequency.exponentialRampToValueAtTime(45, t0 + 0.12);
      g.gain.setValueAtTime(0.25 * vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.15);
      o.connect(g); g.connect(musicBus); o.start(t0); o.stop(t0 + 0.2);
      return;
    }
    if (!noiseBuf) noise(0.01, { vol: 0.0001 });
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf; f.type = kind === 'h' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'h' ? 7000 : 1800;
    const d = kind === 'h' ? 0.04 : 0.12;
    g.gain.setValueAtTime((kind === 'h' ? 0.05 : 0.12) * vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(f); f.connect(g); g.connect(musicBus); s.start(t0, Math.random() * 0.5); s.stop(t0 + d + 0.02);
  }
  let musicName = null, playing = null;
  function setMusic(name) {
    if (name === musicName) return;
    musicName = name;
    if (playing && playing.src) { try { playing.src.stop(); } catch (e) { /* already stopped */ } }
    playing = null;
    if (!name || !ac) return;
    const file = findFile(`assets/music/${name}.mp3`);
    if (file) {   // a real recording replaces the synth version
      playing = { file: true };
      loadBuffer(file).then(buf => {
        if (musicName !== name || !buf) return;
        const src = ac.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(musicBus); src.start();
        playing.src = src;
      });
      return;
    }
    if (SONGS[name]) playing = { song: parse(name), step: 0, next: ac.currentTime + 0.1 };
  }
  setInterval(() => {
    if (!ac || !playing || !playing.song) return;
    const p = playing, song = p.song, sp = 60 / song.bpm * song.step;
    if (p.next < ac.currentTime) p.next = ac.currentTime + 0.05;
    while (p.next < ac.currentTime + 0.2) {
      if (!muted.music && !muted.on && !document.hidden) for (const tr of song.tracks) {
        const n = tr.seq[p.step % tr.seq.length];
        if (!n) continue;
        if (tr.drum) drum(n, tr.vol, p.next); else n.forEach(f => f && mnote(f, sp * tr.dur, tr, p.next));
      }
      p.next += sp; p.step++;
    }
  }, 40);
  function toggleMusic() {
    muted.music = !muted.music;
    if (musicBus) musicBus.gain.value = muted.music ? 0 : 0.55;
    return !muted.music;
  }
  // quieter music while a recorded song plays over it
  function duck(on, low = 0.0001) { if (musicBus && !muted.music) musicBus.gain.setTargetAtTime(on ? low : 0.55, ac.currentTime, 0.3); }

  // play a recording once (songs you sing); resolves when it ends, or right away if the file isn't there
  const buffers = {};
  function loadBuffer(path) {
    return buffers[path] ||= fetch(path).then(r => r.arrayBuffer()).then(b => ac.decodeAudioData(b)).catch(() => null);
  }
  async function playFile(path) {
    path = findFile(path);
    if (!ac || !path) return false;
    const buf = await loadBuffer(path);
    if (!buf) return false;
    duck(true);
    await new Promise(res => { const s = ac.createBufferSource(); s.buffer = buf; s.connect(master); s.onended = res; s.start(); });
    duck(false);
    return true;
  }

  // recorded dialogue lines (assets/lines/<id>.mp3). A new line cuts off the one before it.
  let line = null;
  function stopLine() {
    if (!line) return;
    line.stopped = true; for (const s of line.srcs) try { s.stop(); } catch (e) {}
    line = null; duck(false);
  }
  function playLine(paths) {
    stopLine();
    if (!ac || muted.on) return;
    const me = line = { stopped: false, srcs: [] };
    duck(true, 0.15);
    Promise.all(paths.map(loadBuffer)).then(bufs => {
      bufs = bufs.filter(Boolean);
      if (me.stopped) return;
      if (!bufs.length) { line = null; duck(false); return; }
      let left = bufs.length;
      for (const buf of bufs) {
        const s = ac.createBufferSource(); s.buffer = buf; s.connect(master); me.srcs.push(s);
        s.onended = () => { if (--left === 0 && line === me) { line = null; duck(false); } };
        s.start();
      }
    });
  }
  const preload = paths => ac && paths.forEach(loadBuffer);

  // ---- sounds placed in the world: the closer Juli is, the louder they get ----
  // spot = { id, kind: 'frogs' | 'banjo', x, y (tiles), files, radius (tiles), vol }
  // bed  = one looped recording for a whole area (Pottsfield chatter), kept quiet
  let spots = [], bed = null, ear = { x: 0, y: 0 };
  const loadAll = files => Promise.all(files.filter(f => manifest.files.has(f)).map(loadBuffer)).then(b => b.filter(Boolean));
  function setSpots(list = []) {
    for (const sp of spots) { sp.dead = true; sp.out && sp.out.disconnect(); }
    spots = [];
    if (!ac) return false;
    for (const def of list) {
      const sp = { ...def, out: ac.createGain(), bufs: [], next: 0, last: null };
      sp.out.gain.value = 0; sp.out.connect(master);
      loadAll(def.files).then(b => { sp.bufs = b; });
      spots.push(sp);
    }
    return true;
  }
  function setBed(path, vol = 0.06) {
    if (bed && bed.path === path) return;
    if (bed) { const old = bed; old.g.gain.setTargetAtTime(0, ac.currentTime, 0.5); setTimeout(() => { try { old.src && old.src.stop(); } catch (e) {} old.g.disconnect(); }, 2500); }
    bed = null;
    if (!ac || !path || !manifest.files.has(path)) return;
    const b = bed = { path, g: ac.createGain(), src: null };
    b.g.gain.value = 0; b.g.connect(master);
    loadBuffer(path).then(buf => {
      if (bed !== b || !buf) return;
      const s = b.src = ac.createBufferSource(); s.buffer = buf; s.loop = true; s.connect(b.g); s.start(0, Math.random() * buf.duration);
      b.g.gain.setTargetAtTime(muted.on ? 0 : vol, ac.currentTime, 1.5);
    });
  }
  // called every frame with Juli's position (in tiles)
  function listen(x, y) {
    ear.x = x; ear.y = y;
    if (!ac) return;
    for (const sp of spots) {
      const d = Math.hypot(sp.x - x, sp.y - y), k = Math.max(0, 1 - d / sp.radius);
      sp.level = muted.on ? 0 : k * k * sp.vol;
      sp.out.gain.setTargetAtTime(sp.level, ac.currentTime, 0.15);
      if (sp.level > 0.002 && sp.bufs.length && ac.currentTime >= sp.next && !document.hidden) (sp.kind === 'banjo' ? banjoPhrase : frogCall)(sp);
    }
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  function playChunk(sp, buf, at, len, rate, vol = 1) {
    const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + 0.02;
    s.buffer = buf; s.playbackRate.value = rate;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.04);
    g.gain.setValueAtTime(vol, t + len / rate - 0.08); g.gain.linearRampToValueAtTime(0, t + len / rate);
    s.connect(g); g.connect(sp.out); s.start(t, at, len); s.stop(t + len / rate + 0.05);
  }
  // a different frog every time: random recording, random bit of it, random pitch, overlapping a little
  function frogCall(sp) {
    const buf = sp.bufs[Math.floor(Math.random() * sp.bufs.length)];
    const len = Math.min(buf.duration, rnd(0.5, 1.6)), at = rnd(0, Math.max(0, buf.duration - len));
    const rate = rnd(0.8, 1.25);
    playChunk(sp, buf, at, len, rate, rnd(0.5, 1));
    sp.next = ac.currentTime + (len / rate) * rnd(0.35, 1.3);
  }
  // someone practicing, badly: short phrases, the same bit again and again, the odd sour note, sudden stops
  function banjoPhrase(sp) {
    const buf = sp.bufs[0];
    if (!sp.last || Math.random() < 0.45) sp.last = rnd(0, buf.duration - 4);
    let len = rnd(1, 3.2);
    if (Math.random() < 0.3) len = rnd(0.25, 0.7);                     // gives up mid-phrase
    const rate = Math.random() < 0.3 ? (Math.random() < 0.5 ? 0.93 : 1.07) : rnd(0.98, 1.02);   // out of tune
    playChunk(sp, buf, sp.last, len, rate);
    sp.next = ac.currentTime + len / rate + (Math.random() < 0.25 ? rnd(1.5, 3) : rnd(0.15, 0.9));
  }

  // ambience per area, rebuilt every few seconds with random little events
  let ambTimer = null, ambName = null;
  function setAmbient(name) {
    if (name === ambName) return;
    ambName = name; clearInterval(ambTimer);
    if (!name) return;
    ambTimer = setInterval(() => {
      if (!ac || muted.on || document.hidden) return;
      if (name === 'meadow') {
        noise(2.2, { vol: 0.025, freq: 500, q: 0.4 });
        if (Math.random() < 0.35) { const f = 2400 + Math.random() * 1500; tone(f, 0.08, { type: 'sine', vol: 0.025, slide: 400 }); tone(f + 200, 0.08, { type: 'sine', vol: 0.02, at: 0.12, slide: 300 }); }
      } else if (name === 'pottsfield') {
        noise(2.2, { vol: 0.02, freq: 400, q: 0.4 });
        for (let i = 0; i < 6; i++) if (Math.random() < 0.5) tone(4200, 0.03, { type: 'square', vol: 0.008, at: i * 0.07 });
      } else if (name === 'night') {
        noise(2.2, { vol: 0.03, freq: 250, q: 0.5 });
        for (let i = 0; i < 5; i++) if (Math.random() < 0.5) noise(0.03, { vol: 0.04, freq: 1800, at: Math.random() * 2 });
      } else if (name === 'indoor') {
        if (Math.random() < 0.2) noise(0.4, { vol: 0.02, freq: 200 });
      }
    }, 2000);
  }

  return { unlock, blip, sfx, tone, notes, noise, setAmbient, setMusic, toggleMusic, duck, playFile, playLine, stopLine, preload, croak, bank, setSpots, setBed, listen, muted };
})();
