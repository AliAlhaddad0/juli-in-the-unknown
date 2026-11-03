// The game: world, movement, dialogue, items, scrapbook, events, the Beast and the ending.
/* global SPR */
import { W, H, T, canvas, ctx, input, text, wrap, box, gridCanvas, makeCanvas, image, audio, lineFile, FONT } from './engine.js';
import { TILES, tileCanvas, topCanvas } from './tiles.js';
import { sprite, iconCanvas, beastCanvas, prop } from './art.js';
import { buildMaps } from './maps.js';
import { AREA_MUSIC } from './music.js';
import { TITLE, SUBTITLE, NAMES, VOICE, INTRO, D, ITEMS, STICKER_IDS, FROG_NAMES, FROG_ACCEPT, PHOTO_LIST, CREDITS } from './content.js';

const MAPS = buildMaps();
// ?test in the URL plays on a throwaway save, so testing never touches the real one
const TEST = new URLSearchParams(location.search).has('test');
const SAVE_KEY = TEST ? 'juli-test-save' : 'julie-in-the-unknown-v1';
const DIRV = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };
const DIRNAME = { down: 'Front', up: 'Back', left: 'Left', right: 'Right' };
const STEP_FRAMES = 16;
// Juli is small; Wirt is tall. These are whole steps of 1/4 so pixels stay even.
const JULI_S = 0.75, WIRT_S = 1.25;

// ---------------- state ----------------
let S;
function freshState() {
  return {
    map: 'meadow', x: 3, y: 12, dir: 'right', flags: {}, items: {}, outfit: { hat: 'teapot', clip: false },
    frogTries: 0, talkCounts: {}, steps: 0, heckle: 0, photoList: {}, joshyTalk: 0,
  };
}
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) { /* private mode */ } }
function loadSave() { try { return JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { return null; } }

const player = { x: 0, y: 0, fromX: 0, fromY: 0, t: 0, moving: false, frame: 0, stepToggle: 0, turnWait: 0 };
const wirt = { x: 0, y: 0, fromX: 0, fromY: 0, dir: 'right', away: false };
const joshyF = { x: 0, y: 0, fromX: 0, fromY: 0, dir: 'right' };
let map = MAPS.meadow;
let busy = 0;          // > 0 while a script is running
let banner = null;     // area name popup
let frameCount = 0;

// ---------------- overlays (UI stack) ----------------
const ui = [];
function push(o) { return new Promise(res => { o.done = v => { const i = ui.indexOf(o); if (i >= 0) ui.splice(i, 1); res(v); }; ui.push(o); }); }
const wait = ms => new Promise(r => setTimeout(r, ms));
// run fn(progress 0..1, frame) once per frame for n frames
const tickers = new Set();
function frames(n, fn) {
  return new Promise(res => { let i = 0; const t = () => { if (fn) fn(Math.min(1, i / n), i); if (++i > n) { tickers.delete(t); res(); } }; tickers.add(t); });
}
// little things drawn in the world during scripts: { sy (row, for sorting), draw(cx, cy) }
const fx = [];
const entAlt = {};       // entity id -> sprite name to show instead (null hides it)
let scene = null;        // campfire cutscene actors (the party is hidden while it plays)
let lanternAt = null;    // where Wirt's lantern is this frame (the light at the Garden Wall)
let toast = null;
const showToast = text => { toast = { text, t: 0 }; };
async function run(fn) { busy++; try { await fn(); } catch (e) { console.error(e); } finally { busy--; } }

// ---------------- dialogue ----------------
function dialog(pages) {
  const o = { i: 0, shown: 0, lines: null };
  const voiceOf = sp => VOICE[sp] || sp;
  // a recorded line plays instead of the blips
  function layout() {
    const [sp, txt] = pages[o.i]; o.lines = wrap(txt, W - 48, 16); o.total = o.lines.join(' ').length; o.shown = 0;
    o.rec = lineFile(sp, txt);
    if (o.rec) audio.playLine(o.rec); else audio.stopLine();
    if (!o.rec && audio.bank(sp)) o.rec = 'bank';   // Wilbert's ribbits, Usagi's noises
  }
  pages.forEach(([sp, txt]) => { const f = lineFile(sp, txt); if (f) audio.preload(f); });
  layout();
  o.update = () => {
    if (o.shown < o.total) {
      o.shown += 1;
      const ch = o.lines.join(' ')[o.shown - 1];
      if (!o.rec && o.shown % 2 === 0 && ch && ch !== ' ') audio.blip(voiceOf(pages[o.i][0]));
      if (input.pressed('a') || input.pressed('b')) o.shown = o.total;
    } else if (input.pressed('a') || input.pressed('b')) {
      audio.sfx('select');
      o.i++;
      if (o.i >= pages.length) { if (o.rec && o.rec !== 'bank') audio.stopLine(); return o.done(); }
      layout();
    }
  };
  o.draw = () => {
    const [sp] = pages[o.i];
    const y = H - 84;
    box(8, y, W - 16, 76);
    const portrait = sp === 'wilbert';
    if (portrait) { const c = gridCanvas('wilbertPortrait', () => SPR.wilbert()); ctx.drawImage(c, 0, 0, 32, 34, 14, y + 8, 48, 51); }
    const name = NAMES[sp];
    if (name) { box(16, y - 18, Math.max(70, name.length * 9 + 20), 24, { fill: '#2a2226', inner: '#c9b48a', border: '#2a2226' }); text(name, 26, y - 14, { color: '#f7f1e1' }); }
    let left = o.shown, ty = y + 12;
    for (const ln of o.lines) {
      if (left <= 0) break;
      text(ln.slice(0, left), portrait ? 70 : 22, ty, { size: 16 });
      left -= ln.length + 1; ty += 17;
    }
    if (o.shown >= o.total && Math.floor(frameCount / 20) % 2) text('▼', W - 30, y + 58, { size: 14 });
  };
  return o;
}
const say = pages => push(dialog(pages));

// grid: lay the options out in columns inside the text box (used in battle so nothing covers the Beast)
function choice(question, options, { grid = false, rows = 3 } = {}) {
  const o = { sel: 0, kind: 'choice' };
  o.update = () => {
    const n = options.length;
    if (input.pressed('up')) { o.sel = (o.sel + n - 1) % n; audio.sfx('select'); }
    if (input.pressed('down')) { o.sel = (o.sel + 1) % n; audio.sfx('select'); }
    if (grid && input.pressed('right') && o.sel + rows < n) { o.sel += rows; audio.sfx('select'); }
    if (grid && input.pressed('left') && o.sel - rows >= 0) { o.sel -= rows; audio.sfx('select'); }
    if (input.pressed('a')) { audio.sfx('select'); o.done(o.sel); }
  };
  o.draw = () => {
    const y = H - 84;
    box(8, y, W - 16, 76);
    if (grid) {
      const q = wrap(question, W - 44, 15);
      q.forEach((l, i) => text(l, 22, y + 7 + i * 14, { size: 15, color: '#5a4632' }));
      const colW = rows === 3 ? 150 : 215;
      options.forEach((s, i) => text((i === o.sel ? '▶ ' : '  ') + s, 22 + Math.floor(i / rows) * colW, y + 10 + q.length * 14 + (i % rows) * 16, { size: 16 }));
      return;
    }
    wrap(question, W - 48).forEach((l, i) => text(l, 22, y + 12 + i * 17));
    const ow = Math.max(...options.map(s => s.length)) * 8 + 40, oh = options.length * 20 + 14;
    box(W - ow - 12, y - oh - 4, ow, oh);
    options.forEach((s, i) => text((i === o.sel ? '▶ ' : '  ') + s, W - ow, y - oh + 6 + i * 20));
  };
  return push(o);
}

// ---------------- items ----------------
function itemArt(id, size) {
  const it = ITEMS[id];
  const photo = image(it.img);
  if (photo && it.kind === 'sticker') return { img: dieCut(photo), w: size, h: size };
  if (photo) return { img: photo, w: size, h: size * photo.height / photo.width };
  return { img: iconCanvas(it.icon), w: size, h: size };
}
async function give(id, { silent = false } = {}) {
  const it = ITEMS[id];
  S.items[id] = true; save();
  if (silent) return;
  audio.sfx(it.kind === 'sticker' ? 'sticker' : 'item');
  await push(itemCard(id));
  if (it.kind === 'wear') {
    const pick = await choice(`Wear the ${it.name} now?`, ['Wear it now', 'Keep it in your bag']);
    if (pick === 0) {
      if (it.slot === 'hat') S.outfit.hat = it.value; else S.outfit.clip = true;
      if (id === 'spiderhat') { S.flags.spiderSeen = true; await say(D.spiderHatWirt); }
    }
    save();
  }
  if (id === 'frogkey') audio.sfx('ribbit');
  if (id === 'sketch' && image(it.img)) await push(photoView(image(it.img)));
}
// a real photo/drawing shown big, pinned to the screen with a bit of tape
function photoView(img) {
  const o = { t: 0 };
  o.update = () => { o.t++; if (o.t > 20 && (input.pressed('a') || input.pressed('b'))) o.done(); };
  o.draw = () => {
    ctx.fillStyle = 'rgba(20,14,10,0.8)'; ctx.fillRect(0, 0, W, H);
    const h = H - 44, w = h * img.width / img.height, k = Math.min(1, o.t / 12);
    ctx.save(); ctx.translate(W / 2, H / 2 - 4); ctx.rotate(-0.025); ctx.scale(0.9 + 0.1 * k, 0.9 + 0.1 * k); ctx.globalAlpha = k;
    ctx.fillStyle = '#fbf8f2'; ctx.fillRect(-w / 2 - 6, -h / 2 - 6, w + 12, h + 12);
    ctx.drawImage(img, -w / 2, -h / 2, w, h);
    ctx.fillStyle = 'rgba(240,226,180,0.8)'; ctx.fillRect(-24, -h / 2 - 12, 48, 14);
    ctx.restore();
    if (o.t > 20) text('SPACE', W - 16, H - 18, { align: 'right', size: 12, color: '#c9b48a' });
  };
  return o;
}
function itemCard(id) {
  const it = ITEMS[id];
  const o = { t: 0 };
  o.update = () => { o.t++; if (o.t > 20 && (input.pressed('a') || input.pressed('b'))) o.done(); };
  o.draw = () => {
    ctx.fillStyle = 'rgba(20,14,10,0.55)'; ctx.fillRect(0, 0, W, H);
    const bw = 360, bh = 210, bx = (W - bw) / 2, by = 40;
    box(bx, by, bw, bh);
    text(`Juli obtained the ${it.name.replace(/^The /, '')}!`, W / 2, by + 12, { align: 'center', size: it.name.length > 18 ? 16 : 18 });
    const art = itemArt(id, 96), s = Math.min(1, 110 / art.h);
    const bob = Math.sin(o.t / 10) * 3;
    ctx.drawImage(art.img, W / 2 - art.w * s / 2, by + 36 + bob, art.w * s, art.h * s);
    wrap(it.text, bw - 30, 15).forEach((l, i) => text(l, W / 2, by + 152 + i * 15, { align: 'center', size: 15, color: '#5a4632' }));
  };
  return o;
}
const count = kind => Object.keys(S.items).filter(k => ITEMS[k] && ITEMS[k].kind === kind).length;
const stickersHave = () => STICKER_IDS.filter(k => S.items[k]);

// ---------------- screen effects ----------------
function fade(to, frames = 20) {
  const o = { t: 0 };
  o.update = () => { if (++o.t >= frames) o.done(); };
  o.draw = () => { const a = to === 'out' ? o.t / frames : 1 - o.t / frames; ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.fillRect(0, 0, W, H); };
  return push(o);
}
function blackScreen(pages) {
  const o = { update() {}, draw() { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); } };
  ui.push(o);
  return say(pages).then(() => { ui.splice(ui.indexOf(o), 1); });
}
function flashes(n = 3) {
  const o = { t: 0 };
  o.update = () => { if (++o.t >= n * 10) o.done(); };
  o.draw = () => { if (Math.floor(o.t / 5) % 2 === 0) { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, W, H); } };
  return push(o);
}

// ---------------- sprites for people ----------------
function julieCanvas(dir, f) {
  const { hat, clip } = S.outfit;
  return gridCanvas(`julie:${dir}:${f}:${hat}:${clip}`, () => SPR.make(DIRNAME[dir], f, { hat, clip }));
}
function wirtCanvas(dir, f) {
  const scarf = !!S.flags.scarf;
  return gridCanvas(`wirt:${dir}:${f}:${scarf}`, () => {
    const g = SPR.WIRT[DIRNAME[dir]](f);
    if (!scarf) return g;
    const oy = f ? 1 : 0, red = '#c0392b', cream = '#efe6d0';
    const put = (x, y, c) => { if (dir === 'left') x = 31 - x; if (g[y + oy]) g[y + oy][x] = c; };
    if (dir === 'down') { for (let x = 12; x <= 19; x++) { put(x, 26, red); put(x, 27, x % 3 ? red : cream); } for (let y = 28; y <= 32; y++) { put(17, y, red); put(18, y, y % 2 ? cream : red); } }
    else if (dir === 'up') { for (let x = 11; x <= 20; x++) { put(x, 22, red); put(x, 23, x % 3 ? red : cream); } }
    else { for (let x = 15; x <= 19; x++) { put(x, 26, red); put(x, 27, x % 3 ? red : cream); } for (let y = 28; y <= 31; y++) put(14, y, y % 2 ? cream : red); }
    return g;
  });
}
const joshyCanvas = () => sprite('joshy');
// draw a sprite canvas scaled around its feet (bottom-centre), optionally only the top part of it
function drawScaled(c, footX, footY, s, sh = c.height) {
  ctx.drawImage(c, 0, 0, c.width, sh, Math.round(footX - c.width * s / 2), Math.round(footY - sh * s), c.width * s, sh * s);
}
// where Wirt holds his lantern, in sprite pixels, per facing
const LANTERN_HAND = { down: [18, 35], up: [10, 34], right: [19, 36], left: [12, 36] };

// ---------------- map helpers ----------------
const tileAt = (x, y) => (map.tiles[y] && map.tiles[y][x]) || 'T';
const visibleEntities = () => map.entities.filter(e => !(e.pickup && S.items[e.item]) && (!e.cond || e.cond(S)));
const entityAt = (x, y) => visibleEntities().find(e => e.x === x && e.y === y);

function blocked(x, y) {
  if (x < 0 || y < 0 || x >= map.w || y >= map.h) return true;
  const t = TILES[tileAt(x, y)];
  if (t && t.solid) return true;
  const e = entityAt(x, y);
  return !!(e && e.solid && !e.onTree);
}

function enterMap(key, x, y, dir) {
  map = MAPS[key];
  S.map = key; S.x = x; S.y = y; S.dir = dir;
  Object.assign(player, { x, y, fromX: x, fromY: y, t: 0, moving: false });
  const [dx, dy] = DIRV[dir];
  Object.assign(wirt, { x: x - dx, y: y - dy, fromX: x - dx, fromY: y - dy, dir });
  Object.assign(joshyF, { x: x - dx * 2, y: y - dy * 2, fromX: x - dx * 2, fromY: y - dy * 2, dir });
  audio.setAmbient(map.ambient);
  audio.setMusic(AREA_MUSIC[map.ambient]);
  banner = { text: map.name, t: 0 };
  save();
}

// ---------------- scripts ----------------
const SCRIPTS = {
  async woodsman() {
    if (S.flags.quest) return say(D.woodsmanAfter);
    await say(D.woodsman); await give('journal'); S.flags.quest = true; save();
  },
  async beatrice() {
    if (!S.flags.bea) { await say(D.beatrice); S.flags.bea = true; await give('digicam'); return; }
    if (!S.items.digicam) return give('digicam');
    if (S.items.feather) return say(D.beatriceAfterAll);
    if (S.flags.photoListDone) { await say(D.beatriceDone); await give('feather'); return; }
    await say(D.beatriceAfter); await say(D.beatriceList);
  },
  async chiikawa() { if (S.items.st_chiikawa) return say(D.chiikawaAfter); await say(D.chiikawa); await give('st_chiikawa'); },
  async usagi() { if (!lineFile('usagi', D.usagi[0][1])) audio.sfx('yaha'); await say(D.usagi); },
  async peeta() { if (S.items.rock_peeta) return say(D.peetaAfter); await say(D.peeta); await give('rock_peeta'); },
  async mockingjay() {
    if (!await audio.playFile('assets/sfx/mockingjay.m4a')) { audio.sfx('whistle'); await wait(1400); }
    if (S.items.rock_mockingjay) return say(D.mockingjayAfter);
    if (!S.flags.mj) { await say(D.mockingjayFirst); S.flags.mj = true; }
    if (await choice(D.mockingjayAsk, ['Whistle back', 'Not now']) === 0) {
      await say(D.mockingjayTry); audio.sfx('pfff'); await wait(1300);
      await say(D.mockingjayYes); await give('rock_mockingjay');
    }
  },
  async snoopy() {
    if (S.items.rock_snoopy) return say(D.snoopyAfter);
    const n = S.talkCounts.snoopy = (S.talkCounts.snoopy || 0) + 1;
    if (n < 5) return say([D.snoopy[(n - 1) % D.snoopy.length]]);
    await say(D.snoopyWake);
    await snoopyThrow();
    await give('rock_snoopy');
  },
  async clipStump() { await say(D.clipFound); await give('clip'); },
  async effie() { await say(D.effieAfter); },
  async granny() {
    if (S.flags.scarf) return say(D.grannyAfter);
    if (count('yarn') >= 3) { await say(D.grannyHasYarn); await knit(); S.flags.scarf = true; save(); await say(D.scarfWirt); return; }
    await say(D.granny);
  },
  async ticktock() {
    S.talkCounts.tick = (S.talkCounts.tick || 0) + 1;
    if (S.talkCounts.tick >= 5 && !S.items.rock_tick) { await say(D.ticktockGift); await give('rock_tick'); } else await say(D.ticktock);
  },
  async scarecrow() { if (S.items.spiderhat) return say(D.scarecrowBare); await say(D.scarecrow); await give('spiderhat'); },
  async joshy() { await say(D.joshyFound); await give('joshy'); await say(D.joshyHint); },
  async sketchDesk() { await say(D.sketchDesk); await give('sketch'); },
  async reaping() {
    if (S.flags.reaping) return;
    S.dir = 'right';
    await say(D.reaping);
    await fade('out'); wirt.away = true; await wait(600);
    await blackScreen([['narrator', '(Somewhere in the pumpkin patch: honking. Splashing. A boy yelling "WHY IS THERE A GOOSE".)']]);
    await fade('in'); await wait(900);
    await fade('out', 12); wirt.away = false; await fade('in', 12);
    await say(D.reapingReturn);
    await give('ribbon'); await give('st_bmo');
    S.flags.reaping = true; save();
    await harvestSong();
  },
  async wallArrive() { await say(D.wallArrive); },
  async campfire() { if (await choice(D.campfire, D.campfireOptions) === 0) await campfireScene(); },
  async door() {
    const missing = STICKER_IDS.length - stickersHave().length;
    if (missing > 0) return say(D.doorMissing(missing));
    await say(D.doorReady);
    audio.sfx('growl');
    await battle();
  },
};
async function interact(e, key) {
  const name = e ? e.talk : key;
  if (e && e.pickup) { await give(e.item); return; }
  if (SCRIPTS[name]) return SCRIPTS[name]();
  if (D[name]) return say(D[name]);
}

async function frogGag() {
  const n = S.frogTries++;
  audio.sfx('ribbit');
  if (n < FROG_NAMES.length) await say(D.frogNo(FROG_NAMES[n]));
  else await say(D.frogLast(FROG_ACCEPT));
  save();
}

async function joshyTalk() {
  audio.sfx('hop');
  await say(D.joshyTalk[S.joshyTalk++ % D.joshyTalk.length]);
  save();
}

// ---------------- little animations ----------------
const juliFoot = () => { const [x, y] = lerpPos(player, 1); return [x + 16, y + 32]; };
// a hop along an arc, in world pixels
function arc(o, x0, y0, x1, y1, n, height) {
  return frames(n, p => { o.x = x0 + (x1 - x0) * p; o.y = y0 + (y1 - y0) * p - Math.sin(p * Math.PI) * height; });
}
async function snoopyThrow() {
  const e = map.entities.find(e => e.id === 'snoopy');
  // he jumps down on the side away from Juli, so he can wind up and throw
  const side = player.x <= e.x ? 1 : -1;
  const roofX = e.x * T + 16, roofY = e.y * T - 2, groundX = e.x * T + 16 + side * 30, groundY = e.y * T + 30;
  const dog = { x: roofX, y: roofY };
  const dogFx = { sy: e.y + 0.5, draw: (cx, cy) => drawScaled(sprite('snoopyStand'), dog.x - cx, dog.y - cy, 1) };
  entAlt.snoopy = 'doghouse'; fx.push(dogFx);
  audio.sfx('hop'); await arc(dog, roofX, roofY, groundX, groundY, 26, 22);
  await wait(500);
  const [jx, jy] = juliFoot();
  const rock = { x: dog.x, y: dog.y - 20 };
  const rockFx = { sy: 99, draw: (cx, cy) => ctx.drawImage(prop('rock'), Math.round(rock.x - cx - 4), Math.round(rock.y - cy - 4)) };
  fx.push(rockFx); audio.sfx('select');
  await arc(rock, rock.x, rock.y, jx, jy - 22, 30, 36);
  audio.sfx('bonk'); player.shake = 14;
  fx.splice(fx.indexOf(rockFx), 1);
  await say(D.snoopyOw.slice(0, 1));
  audio.sfx('hop'); await arc(dog, groundX, groundY, roofX, roofY, 26, 22);
  fx.splice(fx.indexOf(dogFx), 1); delete entAlt.snoopy;
  await say(D.snoopyOw.slice(1));
}

// ---------------- the campfire (a little cutscene) ----------------
const walkActor = (a, tx, ty) => walkActorPx(a, tx * T + 16, ty * T + 31);
async function walkActorPx(a, x1, y1) {
  const x0 = a.x, y0 = a.y;
  a.dir = dirTo(x0, y0, x1, y1) || a.dir;
  await frames(STEP_FRAMES, p => { a.x = x0 + (x1 - x0) * p; a.y = y0 + (y1 - y0) * p; a.frame = p < 0.5 ? a.step : 0; });
  a.step = 3 - (a.step || 1);
  audio.sfx('step');
}
async function hum() {
  if (await audio.playFile('assets/music/to-adelaide.mp3')) return;
  // no recording yet: a soft little hum so it isn't silent
  const tune = [392, 440, 494, 440, 392, 330, 294, 330, 392, 0, 440, 392, 330, 294, 262, 0, 294, 330, 392, 330, 294, 262];
  audio.notes(tune, 0.42, { type: 'sine', vol: 0.05 });
  await wait(tune.length * 420);
}
async function campfireScene() {
  await fade('out', 16);
  const seat = (tx, ty, ox = 0, oy = 0) => ({ x: tx * T + 16 + ox, y: ty * T + 31 + oy });
  const juli = { kind: 'juli', ...seat(5, 9, 4), dir: 'right', sit: true };
  const w = { kind: 'wirt', ...seat(7, 9, -4), dir: 'left', sit: true, step: 1 };
  const josh = S.items.joshy ? { kind: 'joshy', ...seat(5, 9, -6, 9), dir: 'right', sit: true } : null;
  scene = { actors: [juli, w, josh].filter(Boolean), hum: false };
  Object.assign(player, { x: 6, y: 9, fromX: 6, fromY: 9, moving: false });
  audio.setMusic(null);
  await fade('in', 16);
  await wait(700);
  scene.hum = true;
  const humming = hum();
  await say(D.campfireHum);
  await humming;
  scene.hum = false;
  await wait(500);
  // Wirt gets up and comes round to sit next to her
  w.sit = false;
  await walkActor(w, 7, 8); await walkActor(w, 6, 8); await walkActor(w, 5, 8); await walkActor(w, 4, 8);
  const next = seat(5, 9, -18);   // on the same log, right beside her
  await walkActorPx(w, next.x, next.y);
  Object.assign(w, next, { dir: 'right', sit: true, frame: 0 });
  await wait(700);
  await say(D.campfireLine);
  const who = S.items.clip && S.items.joshy ? 'chorus' : S.items.clip ? 'clip' : S.items.joshy ? 'joshy' : null;
  scene.shout = true;
  await say(who ? [[who, D.campfireInterrupt[0][1]]] : D.campfireInterruptFrog);
  scene.shout = false;
  await say(D.campfireSigh);
  await wait(400);
  await fade('out', 16);
  scene = null;
  Object.assign(player, { x: 5, y: 9, fromX: 5, fromY: 9 }); S.dir = 'right'; S.x = 5; S.y = 9;
  Object.assign(wirt, { x: 5, y: 8, fromX: 5, fromY: 8, dir: 'right' });
  Object.assign(joshyF, { x: 4, y: 8, fromX: 4, fromY: 8 });
  audio.setMusic(AREA_MUSIC[map.ambient]);
  await fade('in', 16);
  save();
}

// ---------------- the harvest song: every pumpkin in town dances ----------------
let dancing = false;
const DANCERS = ['pumpkin', 'pumpkin2', 'pumpkin3', 'effie', 'gossip', 'granny', 'fred', 'scarecrow'];
async function harvestSong() {
  await say(D.harvestSongIntro);
  dancing = true;
  const sang = audio.playFile('assets/music/potatoes-and-molasses.mp3');
  await say(D.harvestSong);
  if (await sang) await wait(300); else await wait(1500);
  dancing = false;
  await say(D.harvestSongAfter);
}

// ---------------- Duo ambushes you in the tall grass ----------------
async function owlBattle() {
  audio.setMusic('duo'); audio.sfx('encounter');
  await flashes(3);
  const o = { t: 0, hearts: 3, hp: D.owlQuiz.length, shown: D.owlQuiz.length, shake: 0, jshake: 0, mad: false };
  o.update = () => {};
  o.draw = () => {
    o.t++;
    ctx.fillStyle = '#eef3dc'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#b8cf8a'; ctx.beginPath(); ctx.ellipse(350, 152, 92, 22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(120, 232, 100, 24, 0, 0, 7); ctx.fill();
    const slide = Math.min(1, o.t / 25);
    const sx = o.shake ? (o.shake % 2 ? 4 : -4) : 0; if (o.shake) o.shake--;
    const bob = Math.sin(o.t / 9) * 2;
    ctx.drawImage(sprite(o.mad ? 'owlMad' : 'owl'), 0, 24, 32, 24, 350 - 54 + (1 - slide) * 200 + sx, 152 - 78 + bob, 108, 81);
    const jx = o.jshake ? (o.jshake % 2 ? 3 : -3) : 0; if (o.jshake) o.jshake--;
    ctx.drawImage(julieCanvas('up', 0), 0, 0, 32, 48, 92 + jx, 236 - 96, 64, 96);
    box(16, 16, 200, 50);
    text('DUO', 28, 22, { size: 16 }); text('Lv. 365', 150, 22, { size: 14, color: '#5a4632' });
    o.shown += (o.hp - o.shown) * 0.1;
    ctx.fillStyle = '#2a2226'; ctx.fillRect(28, 44, 170, 10);
    ctx.fillStyle = '#58cc02'; ctx.fillRect(30, 46, 166 * Math.max(0, o.shown / D.owlQuiz.length), 6);
    box(W - 196, 168, 180, 46);
    text('JULI', W - 184, 174, { size: 16 });
    for (let i = 0; i < 3; i++) text(i < o.hearts ? '♥' : '♡', W - 120 + i * 20, 172, { size: 20, color: '#e84a4a' });
    text(`streak: ${S.flags.owl ? 1 : 0} days`, W - 184, 194, { size: 13, color: '#8a6a4a' });
  };
  ui.push(o);
  await say([['narrator', D.owlAppear]]);
  await say(D.owlIntro);
  let qi = 0, wrong = 0;
  while (qi < D.owlQuiz.length && o.hearts > 0) {
    const q = D.owlQuiz[qi];
    const a = await choice(q.q, q.a, { grid: true, rows: 2 });
    if (a === q.right) {
      audio.sfx('right'); audio.sfx('hit'); o.hp--; o.shake = 16; o.mad = true;
      await say([['narrator', 'It\'s super effective!'], ...q.yes]);
      qi++;
    } else {
      audio.sfx('wrong'); o.hearts--; o.jshake = 16;
      await say(D.owlWrong[wrong++ % D.owlWrong.length]);
    }
  }
  const won = o.hearts > 0;
  await say(won ? D.owlWin : D.owlLose);
  ui.splice(ui.indexOf(o), 1);
  audio.setMusic(AREA_MUSIC[map.ambient]);
  if (won) { S.flags.owl = true; await give('rock_owl'); } else S.owlCool = 4;
  save();
}

// ---------------- tall grass: a wild Chiikawa ----------------
async function wildEncounter() {
  audio.sfx('encounter');
  await flashes(3);
  const o = { t: 0, cry: false, gone: 0 };
  o.update = () => {};
  o.draw = () => {
    o.t++;
    ctx.fillStyle = '#f4ecd8'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#c9d6a0'; ctx.beginPath(); ctx.ellipse(340, 150, 90, 22, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(120, 230, 100, 24, 0, 0, 7); ctx.fill();
    const slide = Math.min(1, o.t / 25);
    const cx = 340 + (1 - slide) * 200 + o.gone * 12;
    ctx.drawImage(sprite(o.cry ? 'chiikawaCry' : 'chiikawa'), 0, 20, 32, 28, cx - 48, 150 - 80, 96, 84);
    ctx.drawImage(julieCanvas('up', 0), 0, 0, 32, 48, 80, 236 - 120 + 20, 80, 120);
  };
  ui.push(o);
  await say(D.wildChiikawa.slice(0, 2));
  o.cry = true; audio.sfx('cry');
  await say(D.wildChiikawa.slice(2, 3));
  for (let i = 0; i < 20; i++) { o.gone++; await wait(20); }
  await say(D.wildChiikawa.slice(3));
  ui.splice(ui.indexOf(o), 1);
  S.flags.wildChiikawa = true; save();
}

// ---------------- knitting minigame ----------------
function knit() {
  const ARROWS = { up: '↑', down: '↓', left: '←', right: '→' }, keys = Object.keys(ARROWS);
  const rows = Array.from({ length: 5 }, () => Array.from({ length: 6 }, () => keys[Math.floor(Math.random() * 4)]));
  const o = { r: 0, c: 0, shake: 0, doneT: 0, kind: 'knit', rows };
  o.update = () => {
    if (o.doneT) { if (++o.doneT > 60 && input.pressed('a')) o.done(); return; }
    const k = keys.find(k => input.pressed(k));
    if (!k) return;
    if (k === rows[o.r][o.c]) { audio.tone(500 + o.c * 60, 0.06, { type: 'triangle', vol: 0.1 }); if (++o.c >= 6) { o.c = 0; o.r++; audio.sfx('select'); if (o.r >= rows.length) { o.doneT = 1; audio.sfx('item'); } } }
    else { audio.sfx('bump'); o.shake = 8; }
  };
  o.draw = () => {
    ctx.fillStyle = '#e8dcc0'; ctx.fillRect(0, 0, W, H);
    box(16, 16, 280, 288);
    text('Knit Wirt a scarf!', 156, 26, { align: 'center', size: 20 });
    text('Press the arrows in order.', 156, 48, { align: 'center', size: 14, color: '#5a4632' });
    text('Wrong key? Dropped stitch. Just try again.', 156, 62, { align: 'center', size: 13, color: '#8a6a4a' });
    rows.forEach((row, r) => row.forEach((k, c) => {
      const x = 46 + c * 38 + (r === o.r && o.shake ? (o.shake % 2 ? 2 : -2) : 0), y = 84 + r * 40;
      const doneSt = r < o.r || (r === o.r && c < o.c);
      ctx.fillStyle = doneSt ? '#c0392b' : r === o.r ? '#fff8e8' : '#d8ccb0'; ctx.fillRect(x, y, 30, 30);
      text(ARROWS[k], x + 15, y + 4, { align: 'center', size: 24, color: doneSt ? '#f7f1e1' : '#2a2226' });
    }));
    if (o.shake) o.shake--;
    // the scarf grows
    box(310, 16, 154, 288, { fill: '#f7f1e1' });
    const len = (o.r * 6 + o.c) / 30;
    for (let i = 0; i < Math.floor(len * 24); i++) { ctx.fillStyle = i % 4 === 3 ? '#efe6d0' : '#c0392b'; ctx.fillRect(365, 40 + i * 10, 44, 10); }
    if (o.doneT) text('Done! Press SPACE', 387, 270, { align: 'center', size: 16 });
  };
  return push(o);
}

// ---------------- the digicam ----------------
// Photos are small JPEGs kept in their own save slot (so the main save stays tiny).
const PHOTO_KEY = TEST ? 'juli-test-photos' : 'juli-in-the-unknown-photos-v1', MAX_PHOTOS = 24;
let photos = [];
try { photos = JSON.parse(localStorage.getItem(PHOTO_KEY)) || []; } catch (e) { photos = []; }
const photoImgs = new Map();
function photoImage(p) {
  let im = photoImgs.get(p.src);
  if (!im) { im = new Image(); im.src = p.src; photoImgs.set(p.src, im); }
  return im.complete && im.naturalWidth ? im : null;
}
function savePhotos() {
  while (photos.length > MAX_PHOTOS) photos.shift();
  for (;;) {
    try { localStorage.setItem(PHOTO_KEY, JSON.stringify(photos)); return; }
    catch (e) { if (photos.length <= 1) return; photos.shift(); }   // storage full: drop the oldest
  }
}
const camPan = { x: 0, y: 0 };
const STAMP = "11 03 '26";
const FRAME = { x0: 34, y0: 26, x1: W - 34, y1: H - 30 };
// which photo-list subjects are inside the viewfinder right now
function subjectsInFrame() {
  const [cx, cy] = camera();
  return PHOTO_LIST.filter(p => {
    if (p.need && !S.flags[p.need]) return false;
    let x, y;
    if (p.at === 'wirt') { if (wirt.away) return false; const [wx, wy] = lerpPos(wirt, 1); x = wx + 16 - cx; y = wy + 4 - cy; }
    else { if (p.at[0] !== map.key) return false; x = p.at[1] * T + 16 - cx; y = p.at[2] * T + 8 - cy; }
    return x > FRAME.x0 + 10 && x < FRAME.x1 - 10 && y > FRAME.y0 && y < FRAME.y1;
  });
}
function stamp(x, str, px, py, size) {
  x.font = `${size}px ${FONT}`; x.textAlign = 'right'; x.textBaseline = 'bottom';
  x.fillStyle = 'rgba(80,20,0,0.6)'; x.fillText(str, px + 1, py + 1);
  x.fillStyle = '#ff9a3a'; x.fillText(str, px, py);
}
// copy what's on screen into a warm, slightly faded "digicam" photo
function capture() {
  const pw = 240, ph = 160;
  return makeCanvas(pw, ph, x => {
    x.imageSmoothingEnabled = true;
    x.filter = 'saturate(1.25) contrast(1.06) sepia(0.18) brightness(1.04)';
    const k = canvas.width / W;
    x.drawImage(canvas, FRAME.x0 * k, FRAME.y0 * k, (FRAME.x1 - FRAME.x0) * k, (FRAME.y1 - FRAME.y0) * k, 0, 0, pw, ph);
    x.filter = 'none';
    x.fillStyle = 'rgba(255,150,70,0.10)'; x.fillRect(0, 0, pw, ph);
    const g = x.createRadialGradient(pw / 2, ph / 2, ph * 0.3, pw / 2, ph / 2, pw * 0.7);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(30,10,0,0.35)'); x.fillStyle = g; x.fillRect(0, 0, pw, ph);
    for (let i = 0; i < 500; i++) { x.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'; x.fillRect(Math.random() * pw, Math.random() * ph, 1, 1); }
    stamp(x, STAMP, pw - 8, ph - 5, 16);
  });
}
function digicam() {
  const o = { kind: 'cam', flash: 0, shot: null, t: 0, snap: false };
  o.update = () => {
    o.t++;
    if (input.pressed('b') || input.pressed('cam')) { audio.sfx('cancel'); camPan.x = camPan.y = 0; return o.done(); }
    if (input.down('left')) camPan.x = Math.max(-80, camPan.x - 2);
    if (input.down('right')) camPan.x = Math.min(80, camPan.x + 2);
    if (input.down('up')) camPan.y = Math.max(-60, camPan.y - 2);
    if (input.down('down')) camPan.y = Math.min(60, camPan.y + 2);
    if (input.pressed('a') && (!o.shot || o.shot.t > 25)) o.snap = true;
  };
  o.draw = () => {
    if (o.snap) {   // the world was just drawn without any UI on top: grab it
      o.snap = false;
      const pic = capture();
      const got = subjectsInFrame().filter(p => !S.photoList[p.id]);
      got.forEach(p => { S.photoList[p.id] = true; });
      photos.push({ src: pic.toDataURL('image/jpeg', 0.82), map: map.name, subjects: subjectsInFrame().map(p => p.id) });
      savePhotos();
      audio.sfx('shutter'); o.flash = 1;
      o.shot = { pic, t: 0, got };
      if (got.length) setTimeout(() => audio.sfx('item'), 250);
      if (PHOTO_LIST.every(p => S.photoList[p.id]) && !S.flags.photoListDone) { S.flags.photoListDone = true; setTimeout(() => showToast(D.photoListDone), 900); }
      save();
    }
    // warm tint + vignette
    ctx.fillStyle = 'rgba(255,160,80,0.08)'; ctx.fillRect(0, 0, W, H);
    const g = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.65);
    g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.45)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // outside the frame is the camera body
    ctx.fillStyle = 'rgba(20,20,26,0.82)';
    ctx.fillRect(0, 0, W, FRAME.y0); ctx.fillRect(0, FRAME.y1, W, H - FRAME.y1); ctx.fillRect(0, FRAME.y0, FRAME.x0, FRAME.y1 - FRAME.y0); ctx.fillRect(FRAME.x1, FRAME.y0, W - FRAME.x1, FRAME.y1 - FRAME.y0);
    // corner brackets
    ctx.fillStyle = '#f4f4f4';
    for (const [x, y, sx, sy] of [[FRAME.x0 + 8, FRAME.y0 + 8, 1, 1], [FRAME.x1 - 8, FRAME.y0 + 8, -1, 1], [FRAME.x0 + 8, FRAME.y1 - 8, 1, -1], [FRAME.x1 - 8, FRAME.y1 - 8, -1, -1]]) {
      ctx.fillRect(Math.min(x, x + sx * 16), y - (sy < 0 ? 1 : 0), 16, 2); ctx.fillRect(x - (sx < 0 ? 1 : 0), Math.min(y, y + sy * 16), 2, 16);
    }
    // focus box: turns green when something from the photo list is in frame
    const inFrame = subjectsInFrame().filter(p => !S.photoList[p.id]);
    ctx.fillStyle = inFrame.length ? '#7be07b' : '#f4f4f4';
    const fx0 = W / 2 - 20, fy0 = H / 2 - 14;
    for (const [x, y] of [[fx0, fy0], [fx0 + 34, fy0], [fx0, fy0 + 26], [fx0 + 34, fy0 + 26]]) ctx.fillRect(x, y, 6, 2);
    if (inFrame.length) text('♥ ' + inFrame.map(p => p.label).join(', '), W / 2, FRAME.y0 + 12, { align: 'center', size: 14, color: '#c8ffc8', shadow: '#000' });
    // little camera readouts
    text('● P   4:3   ISO 200', FRAME.x0 + 2, 6, { size: 14, color: '#e8e8e8' });
    ctx.fillStyle = '#e8e8e8'; ctx.fillRect(FRAME.x1 - 30, 8, 24, 11); ctx.fillRect(FRAME.x1 - 6, 11, 3, 5); ctx.fillStyle = '#7be07b'; ctx.fillRect(FRAME.x1 - 28, 10, 15, 7);
    const done = PHOTO_LIST.filter(p => S.photoList[p.id]).length;
    text(`photo list ${done}/${PHOTO_LIST.length}   ·   ${photos.length} pics`, FRAME.x0 + 2, H - 24, { size: 14, color: '#e8e8e8' });
    stamp(ctx, STAMP, FRAME.x1 - 6, FRAME.y1 - 4, 18);
    text('SPACE snap · arrows aim · X close', W - FRAME.x0, H - 24, { size: 13, color: '#b8b8c0', align: 'right' });
    if (o.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${o.flash})`; ctx.fillRect(0, 0, W, H); o.flash -= 0.08; }
    // the photo you just took pops out like a print
    if (o.shot && o.shot.t < 110) {
      const sh = o.shot, p = Math.min(1, sh.t / 12), slideOut = sh.t > 90 ? (sh.t - 90) / 20 : 0;
      sh.t++;
      ctx.save(); ctx.translate(W - 110 + slideOut * 160, H - 90 + (1 - p) * 40); ctx.rotate(0.06);
      ctx.fillStyle = '#2a2226'; ctx.fillRect(-64, -46, 128, 98); ctx.fillStyle = '#fbf8f2'; ctx.fillRect(-63, -45, 126, 96);
      ctx.drawImage(sh.pic, -58, -40, 116, 77);
      if (sh.got.length) text('✓ ' + sh.got[0].label, 0, 39, { align: 'center', size: 12, color: '#3a7a2a' });
      ctx.restore();
    }
  };
  return push(o);
}

// ---------------- scrapbook (inventory + wardrobe) ----------------
function scrapbook() {
  const TABS = [['Stickers', 'sticker'], ['Keepsakes', 'keepsake'], ['Rocks', 'rock'], ['Photos', 'photos'], ['Wardrobe', 'wardrobe']];
  const o = { tab: 0, sel: 0 };
  const list = () => {
    const kind = TABS[o.tab][1];
    if (kind === 'wardrobe') {
      const opts = [['hat', 'teapot', 'Teapot']];
      if (S.items.spiderhat) opts.push(['hat', 'spider', 'Spider-Man Hat']);
      opts.push(['hat', 'none', 'No hat']);
      if (S.items.clip) opts.push(['clip', !S.outfit.clip, S.outfit.clip ? 'Take off Butterfly Clip' : 'Wear Butterfly Clip']);
      return opts;
    }
    if (kind === 'photos') return photos.map((p, i) => i).reverse();
    if (kind === 'keepsake') return Object.keys(ITEMS).filter(k => S.items[k] && ['keepsake', 'wear', 'key', 'yarn'].includes(ITEMS[k].kind)).filter((k, i, a) => ITEMS[k].kind !== 'yarn' || a.findIndex(j => ITEMS[j].kind === 'yarn') === i);
    return Object.keys(ITEMS).filter(k => S.items[k] && ITEMS[k].kind === kind);
  };
  o.update = () => {
    const L = list();
    if (input.pressed('b') || input.pressed('menu')) { audio.sfx('cancel'); return o.done(o.react); }
    const n = TABS.length;
    if (input.pressed('left')) { o.tab = (o.tab + n - 1) % n; o.sel = 0; audio.sfx('select'); }
    if (input.pressed('right')) { o.tab = (o.tab + 1) % n; o.sel = 0; audio.sfx('select'); }
    if (input.pressed('up') && L.length) { o.sel = (o.sel + L.length - 1) % L.length; audio.sfx('select'); }
    if (input.pressed('down') && L.length) { o.sel = (o.sel + 1) % L.length; audio.sfx('select'); }
    if (input.pressed('a') && TABS[o.tab][1] === 'wardrobe' && L[o.sel]) {
      const [slot, val] = L[o.sel]; S.outfit[slot] = val; audio.sfx('item');
      if (slot === 'hat' && val === 'spider' && !S.flags.spiderSeen) { S.flags.spiderSeen = true; o.react = 'spider'; }
      save();
    }
    if (input.pressed('a') && TABS[o.tab][1] === 'photos' && L.length) { downloadPhoto(L[o.sel]); audio.sfx('save'); }
    if (input.pressed('a') && L[o.sel] === 'sketch' && image(ITEMS.sketch.img)) { audio.sfx('select'); push(photoView(image(ITEMS.sketch.img))); }
  };
  o.draw = () => {
    ctx.fillStyle = '#6b4a2e'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#f4ead2'; ctx.fillRect(14, 30, W / 2 - 16, H - 44); ctx.fillRect(W / 2 + 2, 30, W / 2 - 16, H - 44);
    ctx.fillStyle = '#d8c8a8'; ctx.fillRect(W / 2 - 2, 30, 4, H - 44);
    // washi tape
    ctx.fillStyle = 'rgba(224,96,126,0.6)'; ctx.fillRect(40, 24, 60, 14); ctx.fillStyle = 'rgba(140,198,63,0.6)'; ctx.fillRect(W - 110, 24, 60, 14);
    TABS.forEach(([n], i) => text(n, 24 + i * 92, 8, { color: i === o.tab ? '#f7f1e1' : '#c9a882', size: 17 }));
    text(TABS[o.tab][1] === 'photos' ? '← →  tabs     ↑ ↓  pick     SPACE  save to computer     X  close' : '← →  tabs     ↑ ↓  pick     X  close', W / 2, H - 13, { align: 'center', size: 13, color: '#e8d8b8' });
    const L = list(), kind = TABS[o.tab][1];
    if (kind === 'sticker') text(`${stickersHave().length} / ${STICKER_IDS.length} stickers`, 28, 40, { size: 14, color: '#8a6a4a' });
    if (kind === 'photos') return drawPhotosTab(L, o.sel);
    if (!L.length) text('(nothing here yet)', 28, 70, { color: '#8a6a4a' });
    L.forEach((k, i) => {
      const label = kind === 'wardrobe' ? k[2] + ((k[0] === 'hat' && S.outfit.hat === k[1]) ? '  ✓' : '') : (ITEMS[k].kind === 'yarn' ? `Yarn x${count('yarn')}` : ITEMS[k].name);
      text((i === o.sel ? '▶ ' : '  ') + label, 26, 60 + i * 19, { size: 16 });
    });
    const k = L[o.sel];
    if (kind === 'wardrobe') {
      const c = julieCanvas('down', 0); ctx.drawImage(c, W * 0.75 - 48, 70, 96, 144);
      text('Juli', W * 0.75, 226, { align: 'center' });
    } else if (k) {
      const art = itemArt(k, 96), s = Math.min(1, 120 / art.h);
      ctx.save(); ctx.translate(W * 0.75, 110); ctx.rotate(-0.04);
      ctx.fillStyle = '#fff'; ctx.fillRect(-art.w * s / 2 - 6, -60, art.w * s + 12, art.h * s + 12);
      ctx.drawImage(art.img, -art.w * s / 2, -54, art.w * s, art.h * s); ctx.restore();
      text(ITEMS[k].name, W * 0.75, 186, { align: 'center', size: 17 });
      wrap(ITEMS[k].text, W / 2 - 40, 14).forEach((l, i) => text(l, W * 0.75, 206 + i * 14, { align: 'center', size: 14, color: '#5a4632' }));
    }
  };
  return push(o);
}

function downloadPhoto(i) {
  const a = document.createElement('a');
  a.href = photos[i].src; a.download = `juli-in-the-unknown-${i + 1}.jpg`;
  document.body.appendChild(a); a.click(); a.remove();
  showToast('Saved to your computer!');
}
function drawPhotosTab(L, sel) {
  if (!S.items.digicam) { text('(nothing here yet)', 28, 70, { color: '#8a6a4a' }); return; }
  text("Beatrice's photo list:", 26, 40, { size: 15, color: '#8a6a4a' });
  PHOTO_LIST.forEach((p, i) => text((S.photoList[p.id] ? '☑ ' : '☐ ') + p.label, 26, 58 + i * 16, { size: 15, color: S.photoList[p.id] ? '#3a7a2a' : '#2a2226' }));
  const y0 = 58 + PHOTO_LIST.length * 16 + 10;
  if (!L.length) { text('(press C out there to take pictures)', 26, y0, { size: 14, color: '#8a6a4a' }); return; }
  const first = Math.max(0, Math.min(sel - 2, L.length - 5));
  L.slice(first, first + 5).forEach((idx, i) => text(((first + i) === sel ? '▶ ' : '  ') + `Photo ${idx + 1} · ${photos[idx].map}`, 26, y0 + i * 16, { size: 15 }));
  const ph = photos[L[sel]], im = ph && photoImage(ph);
  ctx.save(); ctx.translate(W * 0.75, 130); ctx.rotate(-0.035);
  ctx.fillStyle = '#2a2226'; ctx.fillRect(-103, -76, 206, 168); ctx.fillStyle = '#fff'; ctx.fillRect(-102, -75, 204, 166);
  if (im) ctx.drawImage(im, -94, -67, 188, 125); else { ctx.fillStyle = '#ddd'; ctx.fillRect(-94, -67, 188, 125); }
  ctx.restore();
  if (ph && ph.subjects && ph.subjects.length) text(PHOTO_LIST.filter(p => ph.subjects.includes(p.id)).map(p => p.label).join(', '), W * 0.75, 232, { align: 'center', size: 13, color: '#5a4632' });
}

// ---------------- the Beast ----------------
// a sticker scan, fitted into a square and given a white die-cut border
const cutCache = new Map();
function dieCut(photo, size = 160, edge = 5) {
  let c = cutCache.get(photo);
  if (c) return c;
  const fit = (size - edge * 2 - 4) / Math.max(photo.width, photo.height);
  const w = photo.width * fit, h = photo.height * fit, x = (size - w) / 2, y = (size - h) / 2;
  const sil = document.createElement('canvas'); sil.width = sil.height = size;
  const sx = sil.getContext('2d');
  sx.drawImage(photo, x, y, w, h); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#fffdf6'; sx.fillRect(0, 0, size, size);
  c = document.createElement('canvas'); c.width = c.height = size;
  const cx = c.getContext('2d');
  cx.shadowColor = 'rgba(40,25,20,.35)'; cx.shadowBlur = 3; cx.shadowOffsetY = 1.5;
  for (let a = 0; a < 16; a++) cx.drawImage(sil, Math.cos(a / 8 * Math.PI) * edge, Math.sin(a / 8 * Math.PI) * edge);
  cx.shadowColor = 'transparent';
  cx.drawImage(photo, x, y, w, h);
  cutCache.set(photo, c);
  return c;
}
function stickerArt(id) {
  const it = ITEMS[id], photo = image(it.img);
  if (photo) return dieCut(photo);
  return gridCanvas('stk:' + id, () => SPR.custom(({ ell, px }) => {
    ell(12, 12, 11, 11, '#fbf8f2'); ell(12, 12, 8, 8, it.color || '#f2c14a');
    px(9, 11, '#2a2226'); px(15, 11, '#2a2226'); px(11, 14, '#2a2226'); px(12, 15, '#2a2226'); px(13, 14, '#2a2226');
  }, 24, 24));
}
async function battle() {
  const have = stickersHave();
  const joshy = !!S.items.joshy;
  const maxHp = have.length + (joshy ? 1 : 0), barMax = maxHp + 0.5;   // a little headroom so the pancakes show
  const b = { hp: maxHp, shown: maxHp, used: [], flight: null, shake: 0, alpha: 1, t: 0, hud: true, joshy: null };
  audio.setMusic('battle'); audio.sfx('encounter');
  await flashes(4);
  const BX = 350, BY = 18;     // where the Beast is drawn (128x160)
  const orbit = () => b.used.map((id, i) => {
    const a = b.t / 40 + i * (Math.PI * 2 / Math.max(1, b.used.length));
    return { id, x: BX + Math.cos(a) * 92, y: 104 + Math.sin(a) * 26, front: Math.sin(a) > 0, s: 24 + Math.sin(a) * 6 };
  });
  const drawOrbit = (list, front) => list.filter(o => o.front === front).forEach(o => {
    ctx.globalAlpha = front ? 1 : 0.75;
    ctx.drawImage(stickerArt(o.id), o.x - o.s / 2, o.y - o.s / 2, o.s, o.s);
    ctx.globalAlpha = 1;
  });
  b.update = () => {};
  b.draw = () => {
    b.t++;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#141a33'); g.addColorStop(1, '#2a2440');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#25304a'; ctx.beginPath(); ctx.ellipse(350, 168, 100, 20, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(120, 232, 110, 22, 0, 0, 7); ctx.fill();
    // stickers behind the Beast first, then the Beast, then the ones passing in front: a 3D orbit
    const orb = orbit();
    drawOrbit(orb, false);
    ctx.globalAlpha = b.alpha;
    const sx = b.shake ? (b.shake % 2 ? 4 : -4) : 0;
    const bob = Math.sin(b.t / 30) * 3;
    ctx.drawImage(beastCanvas(), BX - 64 + sx, BY + bob, 128, 160);
    if (b.shake) { b.shake--; if (b.shake % 4 < 2) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(beastCanvas(), BX - 64 + sx, BY + bob, 128, 160); ctx.globalCompositeOperation = 'source-over'; } }
    ctx.globalAlpha = 1;
    drawOrbit(orb, true);
    // Joshy's little adventure
    if (b.joshy) {
      const j = b.joshy;
      ctx.drawImage(sprite('joshy'), 0, 20, 32, 28, j.x - 20, j.y - 35, 40, 35);
      ctx.save(); ctx.translate(j.x + 12, j.y - 14); ctx.rotate(j.club); ctx.drawImage(prop('club'), -4, -24, 14, 32); ctx.restore();
    }
    // Juli from behind
    ctx.drawImage(julieCanvas('up', 0), 70, 236 - 130, 80, 120);
    if (b.hud) {
      box(16, 16, 200, 50);
      text('THE BEAST', 28, 24, { size: 16 });
      b.shown += (b.hp - b.shown) * 0.1;
      ctx.fillStyle = '#2a2226'; ctx.fillRect(28, 46, 170, 10);
      const f = b.shown / barMax;
      ctx.fillStyle = f > 0.5 ? '#5ac85a' : f > 0.2 ? '#f2c14a' : '#e84a4a';
      ctx.fillRect(30, 48, 166 * Math.max(0, f), 6);
    }
    if (b.flight) {
      const f = b.flight, p = Math.min(1, f.t / 40);
      const x = 110 + (350 - 110) * p, y = 170 + (110 - 170) * p - Math.sin(p * Math.PI) * 110;
      const s = 48 + Math.sin(p * Math.PI) * 16;
      ctx.drawImage(stickerArt(f.id), x - s / 2, y - s / 2, s, s);
      f.t++;
    }
  };
  ui.push(b);
  await say([['narrator', D.battleStart]]);
  await say(D.beastIntro);
  let turn = 0;
  const fly = id => new Promise(res => { b.flight = { id, t: 0 }; const iv = setInterval(() => { if (b.flight.t >= 40) { clearInterval(iv); b.flight = null; res(); } }, 16); });
  const hit = async (dmg = 1) => { audio.sfx('hit'); b.shake = 20; b.hp = Math.max(0.3, b.hp - dmg); await wait(500); };
  const nameOf = id => ITEMS[id].name.replace(' Sticker', '');
  let left = have.slice();
  while (left.length) {
    const pick = await choice('Which sticker will Juli send out?', left.map(nameOf), { grid: true });
    const id = left[pick], it = ITEMS[id];
    left = left.filter(k => k !== id);
    await say([['narrator', `Juli sent out ${nameOf(id).toUpperCase()}!`]]);
    await fly(id);
    b.used.push(id);
    if (it.special === 'pancakes') {
      audio.sfx('heal'); b.hp = Math.min(barMax, b.hp + 0.5); await wait(400);
      await say(D.pancakes);
      if (!left.length) await say(D.pancakesLast);
    } else {
      await hit();
      await say([['narrator', `${nameOf(id)} used ${it.move || 'TACKLE'}! It's super effective!`]]);
    }
    if (joshy && b.used.length === 2) await joshyBonk(b, hit);
    if (left.length) await say(D.battleTurns[turn++ % D.battleTurns.length]);
  }
  b.hp = 0; await wait(900);
  await say(D.beastFade);
  for (let i = 0; i < 40; i++) { b.alpha = 1 - i / 40; await wait(30); }
  ui.splice(ui.indexOf(b), 1);
  await mergeEnding(have);
}
// Joshy hops off Juli's back, waddles over, bonks the Beast with a club, waddles back. Silence.
async function joshyBonk(b, hit) {
  b.hud = false;
  const j = b.joshy = { x: 128, y: 214, club: -0.3 };
  audio.sfx('hop'); await arc(j, 128, 214, 150, 228, 14, 18);
  for (let i = 0; i < 4; i++) { audio.sfx('hop'); await arc(j, j.x, j.y, j.x + 36, 228 - i * 15, 16, 12); }
  await wait(300);
  await frames(14, p => { j.club = -0.3 - p * 1.6; });
  await frames(5, p => { j.club = -1.9 + p * 2.8; });
  audio.sfx('bonk'); await hit();
  await wait(500);
  await frames(8, p => { j.club = 0.9 - p * 1.2; });
  for (let i = 0; i < 4; i++) { audio.sfx('hop'); await arc(j, j.x, j.y, j.x - 36, 168 + 15 + i * 15, 16, 12); }
  audio.sfx('hop'); await arc(j, j.x, j.y, 128, 214, 14, 18);
  b.joshy = null;
  await wait(1600);
  b.hud = true;
  await say(D.joshyBonk);
}

// ---------------- the merge + ending ----------------
function drawJournal(cx, cy, scale, finished, glow) {
  const photo = image(finished ? 'assets/photos/journal-finished.jpg' : 'assets/photos/journal-blank.jpg');
  if (glow) { ctx.fillStyle = `rgba(255,230,150,${0.25 + 0.15 * Math.sin(frameCount / 8)})`; ctx.beginPath(); ctx.arc(cx, cy, 70 * scale, 0, 7); ctx.fill(); }
  if (photo) { const w = 110 * scale, h = w * photo.height / photo.width; ctx.drawImage(photo, cx - w / 2, cy - h / 2, w, h); return; }
  const w = 90 * scale, h = 120 * scale;
  // light silvery-gray cover with a soft sheen
  ctx.fillStyle = '#2a2226'; ctx.fillRect(cx - w / 2 - 2, cy - h / 2 - 2, w + 4, h + 4);
  ctx.fillStyle = '#d4d8dd'; ctx.fillRect(cx - w / 2, cy - h / 2, w, h);
  ctx.fillStyle = '#e8ebee'; ctx.fillRect(cx - w / 2 + 22 * scale, cy - h / 2, 8 * scale, h);
  ctx.fillStyle = '#b4b9c0'; ctx.fillRect(cx - w / 2, cy - h / 2, 10 * scale, h);
  ctx.fillStyle = '#f7f4ec'; ctx.fillRect(cx - w / 4, cy - h / 3, w / 1.8, 22 * scale);
  if (finished) {
    text(D.toJulie, cx + 5 * scale, cy - h / 3 + 3 * scale, { align: 'center', size: Math.round(16 * scale) });
    stickersHave().forEach((id, i) => {
      const a = i * 2.4, r = 18 + (i % 3) * 9;
      ctx.drawImage(stickerArt(id), cx + 5 * scale + Math.cos(a) * r * scale - 11 * scale, cy + 18 * scale + Math.sin(a) * r * 0.8 * scale - 11 * scale, 22 * scale, 22 * scale);
    });
  }
}
async function mergeEnding(have) {
  const m = { t: 0, phase: 'float', inCount: 0, finished: false, name: false };
  m.update = () => {};
  m.draw = () => {
    m.t++;
    ctx.fillStyle = '#0d0f1f'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,240,200,${0.3 + 0.3 * Math.sin(m.t / 20 + i)})`; ctx.fillRect((i * 97) % W, (i * 53) % H, 2, 2); }
    const cy = m.phase === 'float' ? 230 - Math.min(1, m.t / 80) * 90 : 140;
    drawJournal(W / 2, cy, 1, m.finished, true);
    if (m.phase === 'circle') {
      const r = Math.max(30, 140 - m.t * 0.6);
      have.forEach((id, i) => {
        if (i < m.inCount) return;
        const a = m.t / 18 + i * Math.PI * 2 / have.length;
        ctx.drawImage(stickerArt(id), W / 2 + Math.cos(a) * r - 16, 140 + Math.sin(a) * r * 0.6 - 16, 32, 32);
      });
    }
    if (m.name) {
      text(D.toJulie, W / 2, 30, { align: 'center', size: 30, color: '#f6e7a0', shadow: '#000' });
    }
    if (m.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${m.flash})`; ctx.fillRect(0, 0, W, H); m.flash -= 0.02; }
  };
  ui.push(m);
  audio.setMusic('ending');
  await say(D.merge);
  await wait(1200);
  m.phase = 'circle'; m.t = 0; audio.sfx('spell');
  await wait(2500);
  for (let i = 0; i < have.length; i++) { m.inCount = i + 1; audio.tone(600 + i * 90, 0.15, { type: 'sine', vol: 0.1 }); await wait(350); }
  audio.sfx('flash'); m.flash = 1; m.finished = true; m.phase = 'done';
  await wait(1500);
  await say(D.revealName);
  m.name = true; audio.sfx('fanfare');
  await wait(2200);
  ui.splice(ui.indexOf(m), 1);
  await trophy();
}
async function trophy() {
  const o = { t: 0 };
  o.update = () => {};
  o.draw = () => {
    o.t++;
    ctx.fillStyle = '#f4ead2'; ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) { ctx.fillStyle = ['#e0607e', '#8cc63f', '#f2c14a', '#3a9bd0'][i % 4]; ctx.fillRect((i * 71 + o.t * (1 + i % 3)) % W, (i * 37 + o.t * 2) % H, 4, 4); }
    text(D.trophyTitle, W / 2, 14, { align: 'center', size: 22 });
    drawJournal(W / 2, 128, 1.2, true, false);
    if (S.items.joshy) ctx.drawImage(sprite('joshy'), 0, 20, 32, 28, W / 2 + 66, 150, 48, 42);
  };
  ui.push(o);
  audio.sfx('fanfare');
  await wait(1500);
  await say(D.ending);
  ui.splice(ui.indexOf(o), 1);
  S.flags.finished = true; save();
  const all = stickersHave().length === STICKER_IDS.length && S.items.joshy && count('rock') >= 5 && S.flags.scarf;
  const card = { t: 0 };
  card.update = () => { if (++card.t > 240 && input.pressed('a')) { audio.sfx('select'); card.done(); } };
  card.draw = () => {
    ctx.fillStyle = '#0d0f1f'; ctx.fillRect(0, 0, W, H);
    wrap(D.finalCard, W - 80, 26).forEach((l, i) => text(l, W / 2, 110 + i * 30, { align: 'center', size: 26, color: '#f7f1e1' }));
    if (all) wrap(D.bonusAll, W - 80, 16).forEach((l, i) => text(l, W / 2, 230 + i * 18, { align: 'center', size: 16, color: '#f6e7a0' }));
    if (card.t > 240 && Math.floor(card.t / 30) % 2) text(D.backToTitle, W / 2, H - 26, { align: 'center', size: 14, color: '#8a8aa0' });
  };
  await push(card);
  await credits();
  backToTitle();
}
function credits() {
  const o = { t: 0 };
  const rows = CREDITS.flatMap(([role, name]) => [[role, 15, '#c9b48a'], [name, 20, '#f7f1e1'], ['', 14]]);
  const total = 140 + rows.length * 22 + H;
  o.update = () => { o.t++; if (o.t * 0.5 > total || (o.t > 60 && input.pressed('a'))) o.done(); };
  o.draw = () => {
    ctx.fillStyle = '#0d0f1f'; ctx.fillRect(0, 0, W, H);
    let y = H + 20 - o.t * 0.5;
    text(TITLE, W / 2, y, { align: 'center', size: 30, color: '#f6e7a0' }); y += 70;
    for (const [str, size, color] of rows) { if (str) text(str, W / 2, y, { align: 'center', size, color }); y += 22; }
    text('Happy birthday, Juli ♥', W / 2, Math.max(H / 2 - 10, y + 40), { align: 'center', size: 24, color: '#f6e7a0' });
  };
  return push(o);
}
function backToTitle() {
  ui.length = 0; fx.length = 0; scene = null;
  audio.setAmbient(null); audio.setMusic('meadow');
  S = null;
  startGame();
}

// ---------------- title + intro ----------------
function title() {
  const saved = loadSave();
  const opts = saved && saved.flags && saved.flags.quest ? ['Continue', 'New Game'] : ['New Game'];
  const o = { sel: 0, t: 0, leaves: Array.from({ length: 24 }, (_, i) => ({ x: (i * 53) % W, y: (i * 97) % H, s: 0.4 + (i % 5) * 0.2 })) };
  o.update = () => {
    if (input.pressed('up') || input.pressed('down')) { o.sel = (o.sel + 1) % opts.length; audio.sfx('select'); }
    if (input.pressed('a')) { audio.sfx('select'); o.done(opts[o.sel]); }
  };
  o.draw = () => {
    o.t++;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a2440'); g.addColorStop(1, '#6b3a2a');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    for (const l of o.leaves) { l.y += l.s; l.x += Math.sin((o.t + l.y) / 30) * 0.5; if (l.y > H) l.y = -5; ctx.fillStyle = ['#d07a2c', '#b04a24', '#e0a83a'][Math.floor(l.s * 10) % 3]; ctx.fillRect(l.x, l.y, 4, 3); }
    text(TITLE, W / 2, 60, { align: 'center', size: 40, color: '#f6e7a0', shadow: '#000' });
    text(SUBTITLE, W / 2, 104, { align: 'center', size: 18, color: '#e8d8b8' });
    const wf = Math.floor(o.t / 16) % 2 ? 1 : 2;
    drawScaled(gridCanvas('title-wirt' + wf, () => SPR.WIRT.Right(wf)), 112, 250, 2 * WIRT_S);
    drawScaled(gridCanvas('title-juli' + wf, () => SPR.make('Right', wf, { hat: 'teapot', clip: false })), 176, 247, 2 * JULI_S);
    opts.forEach((s, i) => text((i === o.sel ? '▶ ' : '  ') + s, 300, 180 + i * 24, { size: 20, color: '#f7f1e1' }));
    text('arrows/WASD move · SPACE talk · I scrapbook · C camera · F frog · M music', W / 2, H - 22, { align: 'center', size: 13, color: '#c9b48a' });
  };
  return push(o);
}

async function startGame() {
  audio.setMusic('meadow'); audio.setAmbient(null);
  const choiceMade = await title();
  if (choiceMade === 'Continue') {
    S = Object.assign(freshState(), loadSave());
    enterMap(S.map, S.x, S.y, S.dir);
    return;
  }
  S = freshState();
  enterMap('meadow', MAPS.meadow.start.x, MAPS.meadow.start.y, 'right');
  await run(async () => {
    await blackScreen(INTRO);
    await fade('in', 40);
    await say(D.wakeUp);
  });
}

// ---------------- world update ----------------
function tryMove(dir) {
  S.dir = dir;
  const [dx, dy] = DIRV[dir];
  const nx = player.x + dx, ny = player.y + dy;
  const exit = map.exits.find(e => e.x === nx && e.y === ny);
  if (exit && exit.need && !S.flags[exit.need]) { run(() => say(D.exitBlocked)); return; }
  if (blocked(nx, ny)) { if (frameCount - (player.lastBump || 0) > 20) { audio.sfx('bump'); player.lastBump = frameCount; } return; }
  // followers step into the spot ahead of them
  Object.assign(joshyF, { fromX: joshyF.x, fromY: joshyF.y, x: wirt.x, y: wirt.y });
  joshyF.dir = dirTo(joshyF.fromX, joshyF.fromY, joshyF.x, joshyF.y) || joshyF.dir;
  Object.assign(wirt, { fromX: wirt.x, fromY: wirt.y, x: player.x, y: player.y });
  wirt.dir = dirTo(wirt.fromX, wirt.fromY, wirt.x, wirt.y) || wirt.dir;
  Object.assign(player, { fromX: player.x, fromY: player.y, x: nx, y: ny, t: 0, moving: true });
  player.stepToggle ^= 1;
}
const dirTo = (ax, ay, bx, by) => bx > ax ? 'right' : bx < ax ? 'left' : by > ay ? 'down' : by < ay ? 'up' : null;

function afterStep() {
  S.x = player.x; S.y = player.y; S.steps++;
  const t = tileAt(player.x, player.y);
  audio.sfx(t === 'leaves' || t === 'tg' ? 'leaf' : 'step');
  const exit = map.exits.find(e => e.x === player.x && e.y === player.y);
  if (exit) { run(async () => { audio.sfx('door'); await fade('out', 12); enterMap(exit.to, exit.tx, exit.ty, exit.dir); await fade('in', 12); }); return; }
  const trig = map.triggers.find(g => player.x >= g.x && player.x < g.x + g.w && player.y >= g.y && player.y < g.y + g.h && !(g.once && S.flags['trig_' + g.script]));
  if (trig) { if (trig.once) S.flags['trig_' + trig.script] = true; run(() => SCRIPTS[trig.script]()); return; }
  const og = map.owlGrass;
  const inOwl = og && player.x >= og.x0 && player.x <= og.x1 && player.y >= og.y0 && player.y <= og.y1;
  if (S.owlCool > 0) S.owlCool--;
  else if (inOwl && t === 'tg' && !S.flags.owl && S.flags.quest) {
    S.owlSteps = (S.owlSteps || 0) + 1;
    if (Math.random() < 0.3 || S.owlSteps >= 3) { S.owlSteps = 0; run(owlBattle); return; }
  }
  if (!inOwl && t === 'tg' && !S.flags.wildChiikawa && S.flags.quest && Math.random() < 0.2) { run(wildEncounter); return; }
  if (S.outfit.clip && S.items.clip && S.heckle < D.clipHeckles.length && S.steps % 45 === 0) {
    run(() => say(D.clipHeckles[S.heckle++]));
  }
}

function updateWorld() {
  if (player.moving) {
    player.t += 1 / STEP_FRAMES;
    if (player.t >= 1) { player.t = 1; player.moving = false; afterStep(); }
    return;
  }
  if (busy) return;
  if (input.pressed('menu')) { audio.sfx('select'); run(async () => { if (await scrapbook() === 'spider') await say(D.spiderHatWirt); }); return; }
  if (input.pressed('frog')) { run(frogGag); return; }
  if (input.pressed('joshy') && S.items.joshy) { run(joshyTalk); return; }
  if (input.pressed('cam') && S.items.digicam) { audio.sfx('select'); run(digicam); return; }
  if (input.pressed('a')) {
    const [dx, dy] = DIRV[S.dir], fx = player.x + dx, fy = player.y + dy;
    const e = entityAt(fx, fy);
    const sign = map.signs[fx + ',' + fy];
    if (e) { if (e.dir && !e.onTree && e.sprite) e.face = { up: 'down', down: 'up', left: 'right', right: 'left' }[S.dir]; run(() => interact(e)); return; }
    if (sign) { run(() => interact(null, sign)); return; }
  }
  const d = input.dir();
  if (d) {
    if (d !== S.dir && !player.held) { S.dir = d; player.turnWait = 5; player.held = true; return; }
    if (player.turnWait > 0) { player.turnWait--; return; }
    tryMove(d);
  } else player.held = false;
}

// ---------------- drawing the world ----------------
function camera() {
  const px = (player.fromX + (player.x - player.fromX) * player.t) * T, py = (player.fromY + (player.y - player.fromY) * player.t) * T;
  const mw = map.w * T, mh = map.h * T;
  let cx = px + T / 2 - W / 2 + camPan.x, cy = py + T / 2 - H / 2 + camPan.y;
  cx = mw < W ? (mw - W) / 2 : Math.max(0, Math.min(mw - W, cx));
  cy = mh < H ? (mh - H) / 2 : Math.max(0, Math.min(mh - H, cy));
  return [Math.round(cx), Math.round(cy)];
}
const lerpPos = (o, t) => [(o.fromX + (o.x - o.fromX) * t) * T, (o.fromY + (o.y - o.fromY) * t) * T];

function drawWorld() {
  const [cx, cy] = camera();
  ctx.fillStyle = map.indoor ? '#1a1410' : '#4a5a2a'; ctx.fillRect(0, 0, W, H);
  const x0 = Math.max(0, Math.floor(cx / T)), y0 = Math.max(0, Math.floor(cy / T));
  const x1 = Math.min(map.w - 1, Math.ceil((cx + W) / T)), y1 = Math.min(map.h - 1, Math.ceil((cy + H) / T) + 1);
  const anim = Math.floor(frameCount / 30) % 2;
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    const key = tileAt(x, y), def = TILES[key] || {};
    ctx.drawImage(tileCanvas(key, x * 7 + y * 13, def.anim ? anim : 0), x * T - cx, y * T - cy);
  }
  if (map.decor) for (const d of map.decor) if (d.kind === 'frogs') drawFrogCouncil(d.x * T + 16 - cx, d.y * T + 16 - cy);
  // everything that stands up, sorted by row
  const list = [];
  for (let y = y0; y <= Math.min(map.h - 1, y1 + 2); y++) for (let x = x0; x <= x1; x++) {
    const key = tileAt(x, y), def = TILES[key];
    if (def && def.top) list.push({ sy: y, draw: () => ctx.drawImage(topCanvas(def.top, x * 7 + y * 13, def.anim ? anim : 0), x * T - cx, y * T - T - cy) });
  }
  const walkFrame = o => o.moving ? (player.t < 0.5 ? (player.stepToggle ? 1 : 2) : 0) : 0;
  for (const e of visibleEntities()) {
    list.push({ sy: e.y + (e.onTree ? 0.6 : 0), draw: () => {
      const bx = e.x * T - cx, by = e.y * T - cy;
      if (e.pickup || e.icon) {
        const bob = Math.sin(frameCount / 12 + e.x) * 2;
        ctx.drawImage(iconCanvas(e.pickup ? ITEMS[e.item].icon : e.icon), bx + 4, by + 2 + bob - (e.icon ? 10 : 0), 24, 24);
        if (Math.floor(frameCount / 15 + e.x) % 4 === 0) { ctx.fillStyle = '#fff8d0'; ctx.fillRect(bx + 24, by + 2, 2, 2); ctx.fillRect(bx + 4, by + 20, 2, 2); }
        return;
      }
      let name = e.id in entAlt ? entAlt[e.id] : e.sprite;
      if (!name) return;
      if (e.id === 'scarecrow' && S.items.spiderhat) name = 'scarecrowBare';
      const dance = dancing && DANCERS.includes(e.sprite);
      const hop = e.bounce || dance ? Math.abs(Math.sin(frameCount / (dance ? 8 : 14) + e.x)) * (dance ? -6 : -3) : 0;
      ctx.drawImage(sprite(name), bx, by - 16 + hop - (e.onTree ? 20 : 0));
    } });
  }
  const t = player.t;
  const [ppx, ppy] = lerpPos(player, player.moving ? t : 1);
  const pf = player.moving ? (t < 0.5 ? (player.stepToggle ? 1 : 2) : 0) : 0;
  const night = map.tint === 'night';
  lanternAt = null;
  if (!scene) {
    // Juli always draws over her followers: tall Wirt one tile behind her would hide her completely
    const followSy = Math.max(wirt.away ? -1 : Math.max(wirt.y, wirt.fromY), S.items.joshy ? joshyF.y : -1) + 0.05;
    list.push({ sy: Math.max(player.moving ? Math.max(player.y, player.fromY) : player.y, followSy), draw: () => {
      const shake = player.shake ? (player.shake-- % 2 ? 2 : -2) : 0;
      drawScaled(julieCanvas(S.dir, pf), ppx + 16 - cx + shake, ppy + 32 - cy, JULI_S);
      if (tileAt(player.x, player.y) === 'tg' && !player.moving) ctx.drawImage(tileCanvas('tg', 1), 0, 20, 32, 12, Math.round(ppx - cx), Math.round(ppy - cy) + 20, 32, 12);
    } });
    if (!wirt.away) {
      const [wx, wy] = lerpPos(wirt, player.moving ? t : 1);
      list.push({ sy: player.moving ? Math.max(wirt.y, wirt.fromY) : wirt.y, draw: () => {
        const wf = pf ? 3 - pf : 0;
        drawScaled(wirtCanvas(wirt.dir, wf), wx + 16 - cx, wy + 32 - cy, WIRT_S);
        if (night) drawLantern(wirt.dir, wx + 16 - cx, wy + 32 - cy, wf, cx, cy);
      } });
    }
    if (S.items.joshy) {
      const [jx, jy] = lerpPos(joshyF, player.moving ? t : 1);
      list.push({ sy: joshyF.y - 0.1, draw: () => ctx.drawImage(joshyCanvas(), 0, 20, 32, 28, Math.round(jx - cx) + 7, Math.round(jy - cy) + 10 - (player.moving ? Math.abs(Math.sin(t * Math.PI)) * 4 : 0), 18, 16) });
    }
  } else for (const a of scene.actors) list.push({ sy: a.y / T - 0.6, draw: () => drawActor(a, cx, cy, night) });
  for (const f of fx) list.push({ sy: f.sy, draw: () => f.draw(cx, cy) });
  list.sort((a, b) => a.sy - b.sy).forEach(d => d.draw());
  drawLeaves(cx, cy);

  // time of day
  if (map.tint === 'dusk') { ctx.fillStyle = 'rgba(255,120,50,0.13)'; ctx.fillRect(0, 0, W, H); ctx.fillStyle = 'rgba(60,30,90,0.12)'; ctx.fillRect(0, 0, W, H); }
  if (map.tint === 'night') drawNight(cx, cy, ppx, ppy);
  if (scene && scene.hum) drawNotes(scene.actors.find(a => a.kind === 'wirt'), cx, cy);
  drawHint(cx, cy);

  // little HUD: area banner + sticker count
  if (banner) {
    banner.t++;
    const a = Math.min(1, Math.min(banner.t / 20, (150 - banner.t) / 20));
    if (a > 0) { ctx.globalAlpha = a; box(W / 2 - 90, 10, 180, 30); text(banner.text, W / 2, 16, { align: 'center', size: 18 }); ctx.globalAlpha = 1; }
    if (banner.t > 150) banner = null;
  }
  if (S.flags.quest) {
    ctx.drawImage(iconCanvas('sticker'), W - 66, 6, 18, 18);
    text(`${stickersHave().length}/${STICKER_IDS.length}`, W - 44, 7, { size: 16, color: '#f7f1e1', shadow: '#2a2226' });
  }
}
// whatever Juli is facing that SPACE would use gets a few sparkles and a little chime
let hintKey = null;
function drawHint(cx, cy) {
  let key = null, area = null;
  if (!busy && !scene && !player.moving) {
    const [dx, dy] = DIRV[S.dir], fx = player.x + dx, fy = player.y + dy;
    const e = entityAt(fx, fy);
    if (e && !e.pickup && (e.talk || e.icon)) { key = 'e:' + e.id; const tall = e.sprite && !e.icon; area = [fx * T, fy * T - (tall ? 16 : 0) - (e.onTree ? 20 : 0), T, tall ? T + 16 : T]; }
    else if (map.signs[fx + ',' + fy]) { key = 's:' + fx + ',' + fy; area = [fx * T, fy * T, T, T]; }
  }
  if (key !== hintKey) { hintKey = key; if (key) audio.sfx('sparkle'); }
  if (!area) return;
  const [x, y, w, h] = [area[0] - cx, area[1] - cy, area[2], area[3]];
  for (let i = 0; i < 5; i++) {
    const t = (frameCount / 40 + i / 5) % 1, a = Math.sin(t * Math.PI);
    const sx = x + ((i * 37 + Math.floor(frameCount / 40) * 13) % w), sy = y + h * (1 - t) - 2;
    ctx.globalAlpha = a; ctx.fillStyle = '#fff8d0';
    ctx.fillRect(sx, sy - 2, 1, 5); ctx.fillRect(sx - 2, sy, 5, 1);
    ctx.globalAlpha = 1;
  }
}
// Wirt's lantern hangs from his hand; it's the light at the Garden Wall
function drawLantern(dir, footX, footY, f, cx, cy) {
  const [hx, hy] = LANTERN_HAND[dir];
  const c = prop('lantern'), sway = f ? (f === 1 ? 1 : -1) : 0;
  const x = footX - 16 * WIRT_S + hx * WIRT_S - 4 + sway, y = footY - 48 * WIRT_S + (hy + (f ? 1 : 0)) * WIRT_S;
  if (dir !== 'up') ctx.drawImage(c, Math.round(x), Math.round(y), 7 * WIRT_S, 10 * WIRT_S);
  lanternAt = [x + 4, y + 8];
}
// the campfire cutscene: people sitting on logs, Juli holding Wilbert, Joshy beside her
function drawActor(a, cx, cy, night) {
  const x = a.x - cx, y = a.y - cy, log = w => { ctx.fillStyle = '#2a2226'; ctx.fillRect(Math.round(x - w / 2) - 1, Math.round(y - 5), w + 2, 8); ctx.fillStyle = '#6b4a2e'; ctx.fillRect(Math.round(x - w / 2), Math.round(y - 4), w, 6); ctx.fillStyle = '#94683f'; ctx.fillRect(Math.round(x - w / 2), Math.round(y - 4), w, 2); };
  if (a.kind === 'juli') {
    const { hat, clip } = S.outfit;
    const c = gridCanvas(`juli-sit:${a.dir}:${hat}:${clip}`, () => SPR.make(DIRNAME[a.dir], 0, { hat, clip, noFrog: true }));
    drawScaled(c, x, y + 1, JULI_S, 42);
    const wil = gridCanvas('wilbertPortrait', () => SPR.wilbert());
    ctx.drawImage(wil, Math.round(x + 3), Math.round(y - 13), 9, 13);
    log(24);
  } else if (a.kind === 'wirt') {
    const c = wirtCanvas(a.dir, a.sit ? 0 : a.frame || 0);
    if (a.sit) { drawScaled(c, x, y + 2, WIRT_S, 39); log(28); if (night) { const lx = a.dir === 'left' ? x + 14 : x - 23; ctx.drawImage(prop('lantern'), Math.round(lx), Math.round(y - 12), 9, 12); lanternAt = [lx + 4, y - 4]; } }
    else { drawScaled(c, x, y, WIRT_S); if (night) drawLantern(a.dir, x, y, a.frame || 0, cx, cy); }
  } else if (a.kind === 'joshy') {
    const hop = scene && scene.shout ? Math.abs(Math.sin(frameCount / 4)) * 4 : 0;
    ctx.drawImage(sprite('joshy'), 0, 20, 32, 28, Math.round(x - 9), Math.round(y - 15 - hop), 18, 16);
  }
}
function drawNotes(w, cx, cy) {
  if (!w) return;
  for (let i = 0; i < 3; i++) {
    const p = ((frameCount + i * 40) % 120) / 120;
    ctx.globalAlpha = 1 - p;
    text(i % 2 ? '♪' : '♫', w.x - cx - 4 + Math.sin(p * 6 + i) * 8, w.y - cy - 56 - p * 34, { size: 16, color: '#f6e7a0', shadow: '#2a2226' });
  }
  ctx.globalAlpha = 1;
}
// seven frogs on lily pads in a circle, the one with the crown in the middle
function drawFrogCouncil(x, y) {
  const n = 6, f = prop('frog');
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + 0.3;
    const hop = Math.floor(frameCount / 30) % 11 === i ? -2 : 0;
    ctx.drawImage(f, Math.round(x + Math.cos(a) * 34 - 8), Math.round(y + Math.sin(a) * 15 - 6 + hop));
  }
  ctx.drawImage(prop('frogChief'), Math.round(x - 8), Math.round(y - 7));
  if (Math.floor(frameCount / 90) % 4 === 1) text('ribbit.', x + 22, y - 30, { size: 13, color: '#f7f1e1', shadow: '#2a2226' });
}
// falling autumn leaves (and the odd blade of grass), drifting with the wind
const LEAF_COLS = ['#d07a2c', '#b04a24', '#e0a83a', '#c8642a', '#d07a2c'];
const leafList = Array.from({ length: 24 }, () => newLeaf(true));
let lastCam = null;
function newLeaf(anywhere) {
  const grass = Math.random() < 0.2;
  return { x: Math.random() * (W + 80) - 20, y: anywhere ? Math.random() * H : -8 - Math.random() * 40, vx: -0.12 - Math.random() * 0.3, vy: 0.22 + Math.random() * 0.32, ph: Math.random() * 6, grass, c: grass ? '#a3b05d' : LEAF_COLS[Math.floor(Math.random() * LEAF_COLS.length)] };
}
function drawLeaves(cx, cy) {
  if (map.indoor) return;
  const dx = lastCam ? cx - lastCam[0] : 0, dy = lastCam ? cy - lastCam[1] : 0;
  lastCam = [cx, cy];
  for (let i = 0; i < leafList.length; i++) {
    const l = leafList[i];
    l.ph += 0.05; l.x += l.vx + Math.sin(l.ph) * 0.35 - dx; l.y += l.vy - dy;
    if (l.y > H + 10 || l.x < -30 || l.x > W + 60) { leafList[i] = newLeaf(false); continue; }
    ctx.fillStyle = l.c;
    if (l.grass) ctx.fillRect(Math.round(l.x), Math.round(l.y), 1, 3);
    else if (Math.abs(Math.sin(l.ph * 1.7)) > 0.5) ctx.fillRect(Math.round(l.x), Math.round(l.y), 3, 2);
    else ctx.fillRect(Math.round(l.x), Math.round(l.y), 2, 3);
  }
}
const nightLayer = makeCanvas(W, H, () => {});
function drawNight(cx, cy, ppx, ppy) {
  const n = nightLayer.getContext('2d');
  n.globalCompositeOperation = 'source-over'; n.clearRect(0, 0, W, H);
  n.fillStyle = 'rgba(8,10,34,0.74)'; n.fillRect(0, 0, W, H);
  n.globalCompositeOperation = 'destination-out';
  const flick = Math.sin(frameCount / 6) * 4;
  const glow = (x, y, r) => { const g = n.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); n.fillStyle = g; n.beginPath(); n.arc(x, y, r, 0, 7); n.fill(); };
  for (const [lx, ly, r] of map.lights) glow(lx * T + 16 - cx, ly * T + 8 - cy, r + flick);
  if (lanternAt) glow(lanternAt[0], lanternAt[1], 86 + flick); else glow(ppx + 16 - cx, ppy + 8 - cy, 60);
  ctx.drawImage(nightLayer, 0, 0);
  if (lanternAt) { const [lx, ly] = lanternAt, g = ctx.createRadialGradient(lx, ly, 0, lx, ly, 46); g.addColorStop(0, 'rgba(255,200,90,0.22)'); g.addColorStop(1, 'rgba(255,200,90,0)'); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = g; ctx.fillRect(lx - 46, ly - 46, 92, 92); ctx.globalCompositeOperation = 'source-over'; }
  ctx.globalCompositeOperation = 'lighter';
  for (const [lx, ly] of map.lights) { const x = lx * T + 16 - cx, y = ly * T + 8 - cy, g = ctx.createRadialGradient(x, y, 0, x, y, 50); g.addColorStop(0, 'rgba(255,170,60,0.25)'); g.addColorStop(1, 'rgba(255,170,60,0)'); ctx.fillStyle = g; ctx.fillRect(x - 50, y - 50, 100, 100); }
  ctx.globalCompositeOperation = 'source-over';
}

// ---------------- main loop ----------------
let started = false;
// sounds that live somewhere on the map (the pond frogs, the banjo hut) plus Pottsfield's chatter
const FROG_FILES = ['assets/sfx/frogs-chorus.ogg', 'assets/sfx/frog-rana.ogg', 'assets/sfx/frog-single.ogg', 'assets/sfx/frog-hyla.ogg'];
let soundsFor;
function placeSounds() {
  const here = started && S && !scene ? map : null;
  if (here !== soundsFor) {
    const list = [];
    if (here) {
      for (const d of here.decor || []) if (d.kind === 'frogs') list.push({ kind: 'frogs', x: d.x, y: d.y, radius: 12, vol: 0.6, files: FROG_FILES });
      const banjo = Object.entries(here.signs).find(([, v]) => v === 'hutBanjo');
      if (banjo) { const [x, y] = banjo[0].split(',').map(Number); list.push({ kind: 'banjo', x, y, radius: 11, vol: 0.45, files: ['assets/sfx/banjo.ogg'] }); }
    }
    if (!audio.setSpots(list)) return;      // no sound yet (nothing pressed); try again next frame
    audio.setBed(here && here.key === 'pottsfield' ? 'assets/sfx/chatter.ogg' : null, 0.05);
    soundsFor = here;
  }
  if (here) { const [px, py] = lerpPos(player, player.moving ? player.t : 1); audio.listen(px / T, py / T); }
}

function loop() {
  frameCount++;
  for (const t of [...tickers]) t();
  if (input.pressed('mute')) showToast(audio.toggleMusic() ? '♪ music on' : '♪ music off');
  if (ui.length) ui[ui.length - 1].update();
  else if (started && S) updateWorld();
  if (S && started) drawWorld(); else { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  placeSounds();
  for (const o of ui) o.draw();
  if (toast) {
    const a = Math.min(1, Math.min(toast.t / 10, (150 - toast.t) / 20));
    ctx.globalAlpha = Math.max(0, a);
    const w = Math.max(120, toast.text.length * 8 + 30);
    box(W / 2 - w / 2, H - 120, w, 28); text(toast.text, W / 2, H - 114, { align: 'center', size: 16 });
    ctx.globalAlpha = 1;
    if (++toast.t > 150) toast = null;
  }
  input.endFrame();
  requestAnimationFrame(loop);
}

// sanity check: nothing placed on a wall
for (const m of Object.values(MAPS)) for (const e of m.entities) {
  const t = TILES[m.tiles[e.y][e.x]];
  if (t && t.solid && !e.onTree && !e.icon) console.warn(`[map ${m.key}] ${e.id} sits on solid tile ${m.tiles[e.y][e.x]} at ${e.x},${e.y}`);
}

document.fonts.load(`16px ${FONT}`).finally(() => {
  requestAnimationFrame(loop);
  started = true;
  S = null;
  startGame();
});
// handy for testing from the browser console
window.__game = {
  get S() { return S; }, get busy() { return busy + ui.length; }, get top() { return ui.length ? ui[ui.length - 1].kind || 'ui' : null; }, get topObj() { return ui[ui.length - 1]; }, MAPS, give,
  enterMap: (k, x, y, d = 'down') => enterMap(k, x, y, d),
};
