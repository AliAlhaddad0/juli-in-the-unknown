// Pixel sprites for Juli-as-Greg (with Wilbert piggyback), drawn from shapes.
// Each direction function takes a walk frame (0 idle, 1/2 steps) and returns a 32x48 grid of colors.
const SPR = (() => {
  const W = 32, H = 48;
  const C = {
    tp: '#cfc8ae', tl: '#f0e8cb', td: '#a39c84', tk: '#7d7765',
    skin: '#f2cba8', skinS: '#ddb08c', blush: '#eba293', hair: '#1b1519', hairHi: '#3d3239',
    gl: '#3c3438', eye: '#1b1519', lens: '#fbe3cd', mouth: '#a0524a',
    shirt: '#e9dfc6', collar: '#f7f1e1', ov: '#76875f', ovS: '#647350', ovD: '#4b5739',
    strap: '#5a4632', bag: '#6d5a45', bagD: '#4f4031', sock: '#e6dcc4', shoe: '#3a2a22',
    gold: '#e8b93a', goldD: '#b48a24',
    red: '#c0312b', redD: '#8f2320', blue: '#3a9bd0', white: '#f4f1ea',
    clip: '#e0607e', clipD: '#c9a227',
    frog: '#8cc63f', frogS: '#6ea42c', frogL: '#a9dc5c', frogW: '#fafaf2', frogE: '#4a3a1e', bow: '#4a8a1e', bowK: '#2f5e12',
    K: '#2a2226',
  };
  let g, OY = 0, FLIP = false, GW = W, GH = H;
  const mk = (w = W, h = H) => { GW = w; GH = h; return Array.from({ length: h }, () => Array(w).fill(null)); };
  const px = (x, y, c) => {
    x = Math.round(x); y = Math.round(y) + OY;
    if (FLIP) x = GW - 1 - x;
    if (x >= 0 && x < GW && y >= 0 && y < GH) g[y][x] = c === 'X' ? null : c;
  };
  const rect = (a, b, c, d, col) => { for (let y = b; y <= d; y++) for (let x = a; x <= c; x++) px(x, y, col); };
  const ell = (cx, cy, rx, ry, col) => {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, col);
      }
  };
  const line = (a, b, c, d, col) => {
    const n = Math.max(Math.abs(c - a), Math.abs(d - b));
    for (let i = 0; i <= n; i++) px(a + (c - a) * i / n, b + (d - b) * i / n, col);
  };
  // thin round wire-frame lens, 4x4
  const ring = (x, y) => [[1,0],[2,0],[0,1],[0,2],[3,1],[3,2],[1,3],[2,3]].forEach(([a, b]) => px(x + a, y + b, C.gl));
  function outline() {
    const o = g.map(r => r.slice());
    for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++)
      if (!g[y][x] && [[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => g[y + b] && g[y + b][x + a])) o[y][x] = C.K;
    g = o;
  }

  function teapot() {
    ell(5, 9, 3.2, 4.5, C.tp); ell(5.2, 9, 1.4, 2.6, 'X'); px(3, 8, C.td); px(3, 9, C.td);
    rect(7, 4, 24, 13, C.tp); rect(8, 14, 23, 15, C.tp); rect(9, 16, 22, 16, C.tk);
    rect(6, 2, 25, 3, C.tp); rect(7, 1, 24, 1, C.tl); rect(7, 3, 24, 3, C.td);
    rect(8, 4, 10, 14, C.td); rect(17, 4, 19, 13, C.tl); rect(22, 5, 22, 13, C.td);
    rect(25, 6, 26, 10, C.tp); rect(27, 5, 28, 8, C.tp); rect(29, 3, 29, 6, C.tp); px(30, 3, C.tp);
    px(27, 5, C.tl); px(25, 10, C.td); px(26, 10, C.td);
  }

  // ellipse with everything below maxY cut off (for hats sitting on the forehead)
  const ellTop = (cx, cy, rx, ry, col, maxY) => {
    for (let y = Math.floor(cy - ry); y <= maxY; y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const dx = (x + .5 - cx) / rx, dy = (y + .5 - cy) / ry;
        if (dx * dx + dy * dy <= 1) px(x, y, col);
      }
  };

  // crochet earflap + braid + tassel hanging from (x, 17)
  function earflap(x) {
    rect(x, 17, x + 2, 21, C.red); rect(x, 22, x + 2, 22, C.blue);
    for (let y = 23; y <= 30; y++) px(x + 1, y, y % 2 ? C.red : C.blue);
    for (let y = 31; y <= 33; y++) { px(x, y, C.blue); px(x + 1, y, C.red); px(x + 2, y, C.blue); }
  }

  function spiderHat(view) {
    ellTop(16, 17, 8, 8, C.red, 16);
    rect(8, 17, 24, 17, C.blue);
    if (view === 'front') {
      ell(12, 13, 3, 2.6, C.K); ell(12, 13, 2.2, 1.8, C.white);
      ell(20, 13, 3, 2.6, C.K); ell(20, 13, 2.2, 1.8, C.white);
      rect(16, 9, 16, 16, C.redD);
      earflap(7); earflap(22);
    } else if (view === 'side') {
      ell(21, 13, 2.6, 2.4, C.K); ell(21, 13, 1.9, 1.7, C.white);
      rect(17, 9, 17, 16, C.redD); rect(9, 13, 15, 13, C.redD);
      earflap(12);
    } else {
      rect(16, 9, 16, 16, C.redD); rect(9, 13, 23, 13, C.redD);
      earflap(7); earflap(22);
    }
  }

  function bareHead(view) {
    if (view === 'side') ellTop(15, 18, 7.5, 4.5, C.hair, 17);
    else ellTop(16, 18, 7.5, 4.5, C.hair, view === 'back' ? 18 : 17);
  }

  // butterfly clip, worn on the right side of her head
  function butterfly(x, y) {
    ['ww.ww', 'wwbww', '.w.w.'].forEach((row, b) => [...row].forEach((ch, a) => {
      if (ch !== '.') px(x + a, y + b, ch === 'b' ? C.clipD : C.clip);
    }));
  }
  const CLIP_AT = {
    front: { up: [6, 17], low: [6, 23] },
    side: { up: [12, 17], low: [9, 23] },
    back: { up: [21, 18], low: [19, 23] },
  };

  function headwear(view, o, far) {
    if (o.hat === 'teapot') { FLIP = view === 'back'; teapot(); FLIP = false; }
    else if (o.hat === 'spider') spiderHat(view);
    else bareHead(view);
    if (o.clip && !far) butterfly(...CLIP_AT[view][o.hat === 'spider' ? 'low' : 'up']);
  }

  const DEF = { hat: 'teapot', clip: false };

  function legsFB(f) {
    OY = 0;
    const l = f === 1 ? 1 : 0, r = f === 2 ? 1 : 0;
    rect(12, 42, 14, 45 - l, C.sock); rect(17, 42, 19, 45 - r, C.sock);
    rect(11, 45 - l, 14, 47 - l, C.shoe); rect(17, 45 - r, 20, 47 - r, C.shoe);
  }

  function front(f, o = DEF) {
    g = mk(); legsFB(f); OY = f ? 1 : 0;
    const as = f === 1 ? 1 : f === 2 ? -1 : 0;
    rect(7, 18, 24, 33, C.hair); ell(16, 33.5, 8.5, 1.5, C.hair);
    rect(6, 29 + as, 8, 35 + as, C.shirt); ell(7.5, 36.5 + as, 1.6, 1.6, C.skin);
    rect(23, 29 - as, 25, 35 - as, C.shirt); ell(24.5, 36.5 - as, 1.6, 1.6, C.skin);
    rect(9, 27, 22, 33, C.shirt);
    ell(16, 38, 9, 5, C.ov); ell(16, 40, 8, 2.6, C.ovS); rect(16, 39, 16, 42, C.ovD);
    rect(11, 33, 20, 35, C.ov); rect(10, 27, 11, 33, C.ov); rect(20, 27, 21, 33, C.ov);
    px(12, 34, C.ovD); px(19, 34, C.ovD);
    ell(16, 28, 4, 1.2, C.collar);
    line(10, 28, 23, 37, C.strap); ell(24, 38.5, 2.5, 2.5, C.bag); rect(22, 37, 26, 37, C.bagD);
    ell(16, 22, 7, 6.2, C.skin);
    // Wilbert's arms around her neck (rest of him is hidden behind her)
    rect(9, 27, 22, 27, C.frog); rect(9, 26, 10, 28, C.frog); rect(21, 26, 22, 28, C.frog); ell(16, 28, 2.2, 1, C.frogL);
    // gold necklace
    line(12, 29, 15, 31, C.goldD); line(19, 29, 16, 31, C.goldD); rect(15, 31, 16, 32, C.gold); px(16, 33, C.goldD);
    rect(9, 15, 22, 18, C.hair); rect(8, 17, 9, 31, C.hair); rect(22, 17, 23, 31, C.hair);
    px(12, 17, C.hairHi); px(13, 17, C.hairHi); px(19, 16, C.hairHi);
    ring(11, 19); ring(17, 19); px(15, 20, C.gl); px(16, 20, C.gl); px(10, 20, C.gl); px(21, 20, C.gl);
    px(12, 20, C.lens); px(19, 20, C.lens); rect(13, 20, 13, 21, C.eye); rect(18, 20, 18, 21, C.eye);
    px(11, 24, C.blush); px(20, 24, C.blush); px(15, 25, C.mouth); px(16, 25, C.mouth);
    headwear('front', o); OY = 0; outline(); return g;
  }

  function back(f, o = DEF) {
    g = mk(); legsFB(f); OY = f ? 1 : 0;
    const as = f === 1 ? 1 : f === 2 ? -1 : 0, sw = f === 1 ? 1 : f === 2 ? -1 : 0;
    rect(6, 29 + as, 8, 35 + as, C.shirt); ell(7.5, 36.5 + as, 1.6, 1.6, C.skin);
    rect(23, 29 - as, 25, 35 - as, C.shirt); ell(24.5, 36.5 - as, 1.6, 1.6, C.skin);
    rect(9, 27, 22, 33, C.shirt);
    ell(16, 38, 9, 5, C.ov); ell(16, 40, 8, 2.6, C.ovS); rect(16, 39, 16, 42, C.ovD);
    rect(10, 27, 11, 34, C.ov); rect(20, 27, 21, 34, C.ov);
    line(21, 28, 8, 37, C.strap); ell(7, 38.5, 2.5, 2.5, C.bag);
    ell(16, 21, 7.5, 6.5, C.hair); rect(8, 21, 23, 33, C.hair); ell(16, 33, 7.5, 1.8, C.hair);
    px(12, 18, C.hairHi); px(19, 19, C.hairHi);
    // Wilbert hanging on her back: dangling legs, body, head with eye bumps, arms over shoulders
    rect(11 + sw, 39, 12 + sw, 45, C.frog); rect(19 - sw, 39, 20 - sw, 45, C.frog);
    rect(9 + sw, 45, 13 + sw, 46, C.frog); rect(18 - sw, 45, 22 - sw, 46, C.frog);
    rect(10 + sw, 46, 12 + sw, 46, C.frogL); rect(19 - sw, 46, 21 - sw, 46, C.frogL);
    ell(16, 35.5, 5.5, 5, C.frog); ell(16, 37, 4.5, 2.5, C.frogS);
    rect(7, 26, 9, 28, C.frog); rect(22, 26, 24, 28, C.frog);
    ell(16, 29, 8.5, 5, C.frog); ell(10.5, 24.5, 2.6, 2.2, C.frog); ell(21.5, 24.5, 2.6, 2.2, C.frog);
    rect(10, 33, 22, 33, C.frogS); px(12, 26, C.frogL); px(13, 26, C.frogL);
    headwear('back', o); OY = 0; outline(); return g;
  }

  // facing right; left is the mirror
  function side(f, o = DEF, far = false) {
    g = mk(); OY = 0;
    if (f === 0) { rect(15, 42, 17, 45, C.sock); rect(15, 45, 19, 47, C.shoe); }
    else if (f === 1) { rect(18, 42, 19, 45, C.sock); rect(18, 45, 21, 47, C.shoe); rect(12, 42, 13, 44, C.sock); rect(10, 44, 13, 46, C.shoe); }
    else { rect(16, 42, 17, 45, C.sock); rect(16, 45, 19, 47, C.shoe); rect(13, 42, 14, 45, C.sock); rect(11, 45, 14, 47, C.shoe); }
    OY = f ? 1 : 0;
    const as = f === 1 ? 1 : f === 2 ? -1 : 0, sw = f === 1 ? -1 : f === 2 ? 1 : 0;
    const frog = !o.noFrog;   // noFrog: Wilbert is off her back (in her arms at the campfire)
    if (frog) {
      rect(5 + sw, 38, 6 + sw, 45, C.frog); rect(8 + sw, 38, 9 + sw, 44, C.frog);
      rect(3 + sw, 45, 7 + sw, 46, C.frog); rect(7 + sw, 44, 10 + sw, 45, C.frog);
      ell(9, 36, 4.5, 5, C.frog);
    }
    rect(12, 27, 20, 33, C.shirt); ell(16, 38, 7.5, 5, C.ov); ell(16, 40, 6.5, 2.5, C.ovS);
    rect(17, 33, 20, 35, C.ov); rect(18, 27, 19, 33, C.ov);
    line(13, 28, 20, 36, C.strap); ell(20.5, 38.5, 2.3, 2.5, C.bag);
    rect(9, 20, 14, 33, C.hair); ell(12, 33, 3, 1.5, C.hair);
    if (frog) {
      ell(9, 30, 5.5, 4.5, C.frog); ell(6, 26, 2, 1.8, C.frog);
      px(5, 26, C.frogE); px(6, 26, C.frogE); px(7, 26, C.frogE);
      // white belly/chin under his head + green bow tie
      ell(11, 32.6, 2.3, 1.4, C.frogW); px(9, 34, C.bow); px(10, 34, C.bowK); px(11, 34, C.bow); px(9, 35, C.bow); px(11, 35, C.bow);
    }
    rect(15 + as, 29, 17 + as, 35, C.shirt); ell(16.5 + as, 36.5, 1.5, 1.5, C.skin);
    ell(17, 22, 7, 6.2, C.skin); px(24, 21, C.skin);
    ell(12, 21, 4.5, 6, C.hair); rect(13, 15, 23, 18, C.hair); rect(8, 15, 13, 20, C.hair);
    px(17, 17, C.hairHi); px(10, 19, C.hairHi);
    ring(19, 19); px(18, 20, C.gl); px(17, 20, C.gl); px(20, 20, C.lens); rect(21, 20, 21, 21, C.eye);
    px(20, 24, C.blush); px(22, 25, C.mouth);
    if (frog) { rect(13, 28, 18, 28, C.frog); px(19, 28, C.frogL); }
    line(17, 29, 19, 31, C.goldD); px(19, 32, C.gold);
    headwear('side', o, far); OY = 0; outline(); return g;
  }

  // ---- Wirt (Ali): red cone hat, navy cape, wavy black hair, thick black glasses, mustache + goatee,
  // silver chain with a green pendant. Tall and skinny.
  const Wc = {
    skin: '#c08a63', skinS: '#a3714d', hair: '#17110f', beard: '#5a4034', frame: '#2b2427', lens: '#f6e2cf',
    eye: '#17110f', mouth: '#8a4a40', blush: '#d98a7a',
    hat: '#b8352c', hatS: '#8c2620', hatL: '#d2584b', navy: '#2d3a63', navyS: '#232e50',
    shirt: '#ece6d8', shirtS: '#d3ccbc', pants: '#6a5848', shoe: '#231a16',
    silver: '#c9ced6', jade: '#2e9e6b',
  };

  // small elf hat sitting on top of his head
  function wirtHat(cx = 16) {
    ellTop(cx, 15, 6.5, 3, Wc.hair, 14);
    for (let y = 5; y <= 13; y++) {
      const w = 0.5 + (y - 5) * 0.45, l = Math.floor(cx - w), r = Math.ceil(cx + w) - 1;
      rect(l, y, r, y, Wc.hat);
      if (r - l >= 3) px(l, y, Wc.hatS);
      if (y > 7 && y < 13) px(cx + 1, y, Wc.hatL);
    }
    rect(cx - 4, 13, cx + 3, 13, Wc.hatS);
  }

  // rectangular glasses: thin frame, clear lenses so his eyes show
  function wirtLens(x, y, eyeX) {
    rect(x, y, x + 3, y, Wc.frame); rect(x, y + 3, x + 3, y + 3, Wc.frame);
    px(x, y + 1, Wc.frame); px(x, y + 2, Wc.frame); px(x + 3, y + 1, Wc.frame); px(x + 3, y + 2, Wc.frame);
    px(x + 1, y + 1, Wc.lens); px(eyeX, y + 1, Wc.eye); px(eyeX, y + 2, Wc.eye);
  }

  function wirtLegs(f) {
    OY = 0;
    const l = f === 1 ? 1 : 0, r = f === 2 ? 1 : 0;
    rect(12, 39, 14, 42 - l, Wc.pants); rect(17, 39, 19, 42 - r, Wc.pants);
    rect(11, 43 - l, 14, 45 - l, Wc.shoe); rect(17, 43 - r, 20, 45 - r, Wc.shoe);
  }

  function wirtFront(f) {
    g = mk(); wirtLegs(f); OY = f ? 1 : 0;
    // cape hangs straight from the shoulders, flat hem
    rect(10, 27, 12, 38, Wc.navy); rect(19, 27, 21, 38, Wc.navy); rect(10, 27, 21, 28, Wc.navy);
    rect(10, 38, 12, 38, Wc.navyS); rect(19, 38, 21, 38, Wc.navyS);
    rect(13, 29, 18, 35, Wc.shirt); rect(12, 36, 19, 39, Wc.pants);
    px(13, 35, Wc.skin); px(18, 35, Wc.skin);
    rect(15, 26, 16, 28, Wc.skin);
    line(14, 28, 15, 30, Wc.silver); line(17, 28, 16, 30, Wc.silver); px(15, 31, Wc.jade); px(16, 31, Wc.jade);
    ell(16, 21, 6.5, 6.2, Wc.skin);
    rect(10, 14, 21, 15, Wc.hair); rect(10, 16, 13, 16, Wc.hair); rect(18, 16, 21, 16, Wc.hair);
    px(10, 17, Wc.hair); px(11, 17, Wc.hair); px(20, 17, Wc.hair); px(21, 17, Wc.hair);
    rect(9, 15, 10, 22, Wc.hair); rect(21, 15, 22, 22, Wc.hair); px(9, 23, Wc.hair); px(22, 23, Wc.hair);
    wirtLens(11, 18, 13); wirtLens(17, 18, 19);
    px(15, 19, Wc.frame); px(16, 19, Wc.frame);
    px(11, 23, Wc.blush); px(20, 23, Wc.blush);
    px(13, 24, Wc.beard); px(14, 24, Wc.beard); px(17, 24, Wc.beard); px(18, 24, Wc.beard);
    px(15, 25, Wc.mouth); px(16, 25, Wc.mouth); px(15, 26, Wc.beard); px(16, 26, Wc.beard);
    wirtHat(); OY = 0; outline(); return g;
  }

  function wirtBack(f) {
    g = mk(); wirtLegs(f); OY = f ? 1 : 0;
    // cape starts right where the hair ends, narrow at the nape, widening over the shoulders
    for (let y = 22; y <= 38; y++) {
      const w = Math.min(6.5, 3 + (y - 22) * 0.9);
      rect(Math.floor(16 - w), y, Math.ceil(16 + w) - 1, y, Wc.navy);
    }
    rect(10, 38, 21, 38, Wc.navyS);
    rect(13, 31, 13, 37, Wc.navyS); rect(18, 31, 18, 37, Wc.navyS);
    rect(12, 39, 19, 39, Wc.pants);
    rect(10, 14, 21, 22, Wc.hair); ell(16, 22.5, 6.5, 2, Wc.hair);
    wirtHat(); OY = 0; outline(); return g;
  }

  function wirtSide(f) {
    g = mk(); OY = 0;
    if (f === 0) { rect(15, 39, 17, 42, Wc.pants); rect(15, 43, 19, 45, Wc.shoe); }
    else if (f === 1) { rect(18, 39, 19, 42, Wc.pants); rect(18, 43, 21, 45, Wc.shoe); rect(12, 39, 13, 41, Wc.pants); rect(10, 42, 13, 44, Wc.shoe); }
    else { rect(16, 39, 17, 42, Wc.pants); rect(16, 43, 19, 45, Wc.shoe); rect(13, 39, 14, 42, Wc.pants); rect(11, 43, 14, 45, Wc.shoe); }
    OY = f ? 1 : 0;
    const as = f === 1 ? 1 : f === 2 ? -1 : 0;
    rect(15, 27, 19, 35, Wc.shirt); rect(14, 36, 19, 39, Wc.pants);
    rect(11, 27, 18, 38, Wc.navy); rect(11, 38, 18, 38, Wc.navyS);
    rect(13, 31, 13, 37, Wc.navyS); rect(16 + as, 31, 16 + as, 37, Wc.navyS); px(19, 36, Wc.skin);
    rect(16, 26, 18, 27, Wc.skin);
    px(18, 28, Wc.silver); px(19, 29, Wc.silver); px(19, 30, Wc.jade);
    ell(17, 21, 6, 6.2, Wc.skin); px(23, 21, Wc.skin);
    ell(13, 19, 4, 5, Wc.hair); rect(10, 14, 14, 22, Wc.hair); rect(11, 14, 22, 15, Wc.hair);
    rect(20, 16, 22, 16, Wc.hair); px(22, 17, Wc.hair);
    wirtLens(18, 18, 20); rect(15, 19, 17, 19, Wc.frame);
    px(19, 23, Wc.blush); px(21, 24, Wc.beard); px(22, 24, Wc.beard); px(21, 25, Wc.mouth); px(21, 26, Wc.beard);
    wirtHat(17); OY = 0; outline(); return g;
  }

  // Wilbert on his own (dialogue portrait / item card): sleepy eyes, white belly, bow tie, J + A feet
  function wilbert() {
    g = mk(); OY = 0;
    rect(12, 34, 13, 43, C.frog); rect(19, 34, 20, 43, C.frog);
    ell(11.5, 44.5, 3, 1.8, C.frog); ell(20.5, 44.5, 3, 1.8, C.frog);
    px(10, 45, C.frogE); px(11, 44, C.frogE); px(21, 44, C.frogE); px(20, 45, C.frogE); px(22, 45, C.frogE);
    rect(7, 24, 9, 31, C.frog); rect(23, 24, 25, 31, C.frog); ell(8, 32, 1.8, 1.5, C.frog); ell(24, 32, 1.8, 1.5, C.frog);
    ell(16, 29, 7, 7, C.frog); ell(16, 29.5, 4.5, 5, C.frogW);
    ell(16, 13, 10.5, 8.5, C.frog);
    ell(9, 6, 3.4, 2.8, C.frog); ell(23, 6, 3.4, 2.8, C.frog);
    rect(7, 6, 10, 6, C.frogE); px(6, 5, C.frogE); rect(22, 6, 25, 6, C.frogE); px(26, 5, C.frogE);
    px(14, 12, C.frogE); px(18, 12, C.frogE);
    for (let y = 15; y <= 21; y++) for (let x = 6; x <= 26; x++) {
      const dx = (x + .5 - 16) / 8.5, dy = (y + .5 - 16) / 6;
      if (dx * dx + dy * dy <= 1 && g[y][x]) g[y][x] = C.frogW;
    }
    rect(8, 15, 24, 15, C.frogS);
    rect(12, 22, 15, 24, C.bow); rect(17, 22, 20, 24, C.bow); rect(16, 22, 16, 24, C.bowK);
    px(12, 22, C.bowK); px(20, 22, C.bowK); px(12, 24, C.bowK); px(20, 24, C.bowK); px(14, 23, C.bowK); px(18, 23, C.bowK);
    outline(); return g;
  }

  const flipG = s => s.map(r => r.slice().reverse());
  const DIRS = { Front: front, Right: side, Back: back, Left: (f, o = DEF) => flipG(side(f, o, true)) };
  // opts: { hat: 'teapot' | 'spider' | 'none', clip: true/false }
  const WIRT = { Front: wirtFront, Right: wirtSide, Back: wirtBack, Left: f => flipG(wirtSide(f)) };
  // draw any other sprite with the same tools: fn receives the helpers, returns an outlined grid
  function custom(fn, w = W, h = H, opts = {}) {
    g = mk(w, h); OY = 0; FLIP = false;
    fn({ px, rect, ell, ellTop, line, C });
    if (opts.outline !== false) outline();
    return g;
  }

  return { W, H, DIRS, WIRT, wilbert, custom, make: (dir, f = 0, o = DEF) => DIRS[dir](f, o) };
})();
