// The three acts (+ the schoolhouse), built from simple shapes so they're easy to rearrange.
// Entities: NPCs, pickups and objects. `talk` names a dialogue/script in game.js.
import { rng } from './engine.js';

function base(w, h, fill = 'g') {
  const tiles = Array.from({ length: h }, () => Array(w).fill(fill));
  const m = {
    w, h, tiles, entities: [], exits: [], signs: {}, triggers: [], lights: [],
    set(x, y, t) { if (x >= 0 && y >= 0 && x < w && y < h) tiles[y][x] = t; },
    rect(x0, y0, x1, y1, t) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) m.set(x, y, t); },
    border(t = 'T') { m.rect(0, 0, w - 1, 0, t); m.rect(0, h - 1, w - 1, h - 1, t); m.rect(0, 0, 0, h - 1, t); m.rect(w - 1, 0, w - 1, h - 1, t); },
    sprinkle(t, chance, seed, only = fill) { const r = rng(seed); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (tiles[y][x] === only && r() < chance) tiles[y][x] = t; },
    pond(cx, cy, rx, ry) { for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) tiles[y][x] = 'w'; },
    put(list, t) { list.forEach(([x, y]) => m.set(x, y, t)); },
    npc(e) { m.entities.push({ solid: true, dir: 'down', ...e }); },
    // a solid prop tile with something to say when you face it
    deco(x, y, t, talk) { m.set(x, y, t); if (talk) m.signs[x + ',' + y] = talk; },
    house(x0, y0, w, roof, doorX, talk, winX = []) {
      m.rect(x0, y0, x0 + w - 1, y0, roof); m.rect(x0, y0 + 1, x0 + w - 1, y0 + 1, 'wall');
      winX.forEach(x => m.set(x, y0 + 1, 'win'));
      m.deco(doorX, y0 + 1, 'doorL', talk);
    },
    pickup(id, x, y, item) { m.entities.push({ id, x, y, item, solid: true, pickup: true }); },
  };
  return m;
}

function meadow() {
  const m = base(36, 24);
  m.name = 'The Meadow'; m.ambient = 'meadow'; m.tint = null;
  m.sprinkle('flowers', 0.07, 11); m.sprinkle('leaves', 0.04, 12);
  m.border(); m.put([[1, 1], [34, 1], [1, 22], [34, 22], [2, 1], [1, 2], [33, 22], [34, 21]], 'T');
  m.rect(1, 12, 35, 12, 'p'); m.rect(12, 5, 12, 12, 'p'); m.rect(22, 12, 22, 19, 'p');
  m.rect(15, 3, 22, 7, 'tg');
  m.pond(18, 17, 3.6, 2.2);
  m.put([[4, 4], [6, 5], [3, 8], [8, 3], [25, 9], [28, 10], [31, 14], [5, 16], [8, 21], [14, 21], [27, 20], [33, 6], [24, 2], [10, 15], [30, 2], [17, 10], [2, 15]], 'T');
  m.put([[9, 7], [11, 9], [26, 16], [32, 9]], 'b');
  m.put([[20, 10], [29, 17]], 'r');
  m.set(9, 18, 's'); m.set(16, 14, 'sign');
  m.signs['16,14'] = 'pondSign';
  for (let y = 0; y < 24; y++) for (let x = 0; x < 36; x++) if (m.tiles[y][x] === 'w') m.signs[x + ',' + y] = 'frogCouncil';
  m.decor = [{ kind: 'frogs', x: 18, y: 17 }];
  // Duo lurks in this patch of tall grass
  m.set(5, 16, 'g'); m.rect(2, 17, 7, 21, 'tg'); m.owlGrass = { x0: 2, y0: 17, x1: 7, y1: 21 };
  // the Woodsman's mill and his things
  m.house(3, 14, 5, 'roof', 6, 'millDoor', [4]); m.rect(3, 13, 7, 13, 'roof');
  m.deco(8, 14, 'logs', 'logPile');
  m.deco(14, 14, 'well', 'well'); m.deco(11, 13, 'mailbox', 'mailbox'); m.deco(19, 14, 'bench', 'bench');
  m.deco(27, 8, 'picnic', 'picnic'); m.deco(24, 6, 'hay', 'hay'); m.deco(25, 7, 'hay', 'hay');
  for (const [x, y] of [[33, 15], [32, 16], [34, 16], [33, 17]]) m.deco(x, y, 'mush', 'mushrooms');
  m.deco(34, 11, 'sign', 'signPotts'); m.deco(30, 13, 'cart', 'pumpkinCart');
  m.rect(14, 11, 17, 11, 'f'); m.rect(24, 13, 28, 13, 'f');
  m.start = { x: 3, y: 12, dir: 'right' };

  m.npc({ id: 'woodsman', x: 6, y: 11, sprite: 'woodsman', talk: 'woodsman' });
  m.npc({ id: 'beatrice', x: 10, y: 11, sprite: 'beatrice', talk: 'beatrice' });
  m.npc({ id: 'chiikawa', x: 27, y: 5, sprite: 'chiikawa', talk: 'chiikawa' });
  m.npc({ id: 'hachiware', x: 29, y: 5, sprite: 'hachiware', talk: 'hachiware' });
  m.npc({ id: 'usagi', x: 31, y: 4, sprite: 'usagi', talk: 'usagi', bounce: true });
  m.npc({ id: 'mockingjay', x: 6, y: 5, sprite: 'mockingjay', talk: 'mockingjay', onTree: true });
  m.npc({ id: 'peeta', x: 10, y: 8, sprite: 'peeta', talk: 'peeta' });
  m.npc({ id: 'snoopy', x: 31, y: 18, sprite: 'snoopy', talk: 'snoopy' });
  m.npc({ id: 'zoop', x: 27, y: 15, sprite: 'zoop', talk: 'zoop', bounce: true });
  m.npc({ id: 'owl', x: 4, y: 19, sprite: 'owl', talk: 'owlAfter', cond: s => s.flags.owl });
  m.npc({ id: 'clipStump', x: 9, y: 18, sprite: null, icon: 'clip', talk: 'clipStump', cond: s => !s.items.clip });

  m.pickup('p_st_frog', 19, 4, 'st_frog');
  m.pickup('p_st_jake', 25, 21, 'st_jake');
  m.pickup('p_yarn1', 30, 8, 'yarn1');
  m.pickup('p_frogkey', 13, 17, 'frogkey');

  m.exits.push({ x: 35, y: 12, to: 'pottsfield', tx: 1, ty: 12, dir: 'right', need: 'quest' });
  return m;
}

function pottsfield() {
  const m = base(36, 24);
  m.name = 'Pottsfield'; m.ambient = 'pottsfield'; m.tint = 'dusk';
  m.sprinkle('leaves', 0.1, 21); m.sprinkle('flowers', 0.03, 22);
  m.border();
  m.rect(0, 12, 14, 12, 'p'); m.rect(14, 9, 22, 15, 'p'); m.rect(18, 0, 18, 8, 'p'); m.rect(23, 12, 27, 12, 'p'); m.rect(27, 7, 27, 12, 'p');
  m.rect(2, 2, 10, 7, 'soil');
  [[3, 3], [5, 3], [8, 3], [3, 6], [5, 6], [9, 5], [8, 7], [2, 5]].forEach(([x, y]) => m.set(x, y, 'pk'));
  m.rect(24, 16, 33, 21, 'soil');
  for (let y = 16; y <= 21; y++) for (let x = 24; x <= 33; x++) if (x % 2 === 0 && y % 2 === 0) m.set(x, y, 'pk');
  m.rect(24, 3, 30, 4, 'roof'); m.rect(24, 5, 30, 6, 'wall'); m.set(25, 5, 'win'); m.set(29, 5, 'win'); m.set(27, 6, 'door');
  m.set(23, 7, 'sign'); m.signs['23,7'] = 'schoolSign';
  m.set(3, 11, 'sign'); m.signs['3,11'] = 'pottsSign';
  m.set(20, 10, 'table'); m.signs['20,10'] = 'mahogany';
  m.set(32, 9, 'clock');
  m.put([[4, 9], [9, 19], [12, 4], [22, 4], [33, 13], [20, 20], [2, 15], [14, 18], [34, 2]], 'T');
  // little pumpkin houses
  m.house(1, 18, 4, 'thatch', 3, 'hutGranny', [2]);
  m.house(9, 16, 4, 'thatch', 11, 'hutCat', [10]);
  m.house(16, 19, 4, 'thatch', 18, 'hutBanjo', [16]);
  m.house(29, 12, 4, 'thatch', 31, 'hutClock', [29]);
  m.house(20, 1, 4, 'roof', 21, 'hutStare', [23]);
  // fences, hay, barrels, corn, the market stall
  m.rect(2, 8, 5, 8, 'f'); m.rect(7, 8, 10, 8, 'f');
  for (const [x, y] of [[12, 6], [13, 7], [1, 9]]) m.deco(x, y, 'hay', 'hay');
  m.deco(5, 19, 'barrel', 'barrel'); m.deco(13, 17, 'barrel', 'barrel');
  for (let y = 15; y <= 21; y++) m.deco(34, y, 'corn', 'corn');
  m.deco(24, 9, 'stall', 'stall'); m.deco(25, 9, 'stall', 'stall');
  m.put([[13, 9], [23, 9], [23, 15]], 'lamp');
  m.deco(21, 8, 'pkg', 'bonfirePile'); m.deco(13, 13, 'pkg', 'bonfirePile');
  m.deco(7, 10, 'well', 'well');
  m.start = { x: 1, y: 12, dir: 'right' };

  m.npc({ id: 'effie', x: 18, y: 10, sprite: 'effie', talk: 'effie' });
  m.npc({ id: 'memory1', x: 15, y: 8, sprite: 'pumpkin', talk: 'memory1' });
  m.npc({ id: 'memory2', x: 21, y: 16, sprite: 'pumpkin2', talk: 'memory2' });
  m.npc({ id: 'memory3', x: 11, y: 10, sprite: 'pumpkin3', talk: 'memory3' });
  m.npc({ id: 'clue', x: 13, y: 15, sprite: 'pumpkin2', talk: 'joshyClue1' });
  m.npc({ id: 'gossip', x: 16, y: 16, sprite: 'gossip', talk: 'gossip' });
  m.npc({ id: 'granny', x: 5, y: 16, sprite: 'granny', talk: 'granny' });
  m.npc({ id: 'ticktock', x: 31, y: 10, sprite: 'ticktock', talk: 'ticktock' });
  m.npc({ id: 'fred', x: 8, y: 14, sprite: 'fred', talk: 'fred' });
  m.npc({ id: 'scarecrow', x: 6, y: 4, sprite: 'scarecrow', talk: 'scarecrow' });
  m.npc({ id: 'joshy', x: 31, y: 20, sprite: 'joshy', talk: 'joshy', cond: s => !s.items.joshy });
  m.npc({ id: 'citizen1', x: 10, y: 21, sprite: 'pumpkin3', talk: 'citizen1' });
  m.npc({ id: 'citizen2', x: 33, y: 7, sprite: 'pumpkin2', talk: 'citizen2' });
  m.npc({ id: 'citizen3', x: 26, y: 8, sprite: 'pumpkin', talk: 'citizen3' });

  m.pickup('p_st_wirt', 33, 3, 'st_wirt');
  m.pickup('p_yarn2', 12, 20, 'yarn2');
  m.pickup('p_yarn3', 28, 14, 'yarn3');

  m.triggers.push({ x: 14, y: 9, w: 1, h: 7, script: 'reaping', once: true });
  m.exits.push({ x: 0, y: 12, to: 'meadow', tx: 34, ty: 12, dir: 'left' });
  m.exits.push({ x: 18, y: 0, to: 'wall', tx: 11, ty: 16, dir: 'up' });
  m.exits.push({ x: 27, y: 6, to: 'school', tx: 6, ty: 8, dir: 'up' });
  return m;
}

function school() {
  const m = base(13, 10, 'floor');
  m.name = 'Schoolhouse'; m.ambient = 'indoor'; m.tint = null; m.indoor = true;
  m.rect(0, 0, 12, 1, 'iwall'); m.rect(0, 0, 0, 9, 'iwall'); m.rect(12, 0, 12, 9, 'iwall'); m.rect(0, 9, 12, 9, 'iwall');
  m.rect(5, 1, 7, 1, 'board'); m.set(6, 9, 'door');
  for (const y of [3, 5, 7]) for (const x of [2, 4, 8, 10]) { m.set(x, y, 'desk'); m.signs[x + ',' + y] = 'desk'; }
  for (const x of [5, 6, 7]) m.signs[x + ',1'] = 'board';
  m.start = { x: 6, y: 8, dir: 'up' };
  m.npc({ id: 'sketchDesk', x: 8, y: 5, sprite: null, icon: 'sketch', talk: 'sketchDesk', cond: s => !s.items.sketch });
  m.exits.push({ x: 6, y: 9, to: 'pottsfield', tx: 27, ty: 7, dir: 'down' });
  return m;
}

function wall() {
  const m = base(22, 18);
  m.name = 'The Garden Wall'; m.ambient = 'night'; m.tint = 'night';
  m.sprinkle('leaves', 0.08, 31);
  m.border(); m.rect(1, 1, 20, 2, 'GW'); m.set(11, 2, 'GD');
  m.rect(11, 3, 11, 17, 'p');
  m.set(6, 9, 'fire');
  m.put([[9, 13], [13, 13], [9, 6], [13, 6]], 'lamp');
  m.put([[3, 5], [17, 4], [19, 10], [4, 14], [16, 15], [18, 7], [2, 11], [7, 4]], 'T');
  m.signs['11,2'] = 'door'; m.signs['6,9'] = 'campfire';
  m.lights = [[6, 9, 90], [9, 13, 60], [13, 13, 60], [9, 6, 60], [13, 6, 60]];
  m.start = { x: 11, y: 16, dir: 'up' };
  m.pickup('p_st_greg', 16, 11, 'st_greg');
  m.triggers.push({ x: 11, y: 15, w: 1, h: 1, script: 'wallArrive', once: true });
  m.exits.push({ x: 11, y: 17, to: 'pottsfield', tx: 18, ty: 1, dir: 'down' });
  return m;
}

export function buildMaps() {
  const maps = { meadow: meadow(), pottsfield: pottsfield(), school: school(), wall: wall() };
  for (const [k, m] of Object.entries(maps)) m.key = k;
  return maps;
}
