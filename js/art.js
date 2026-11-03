// NPC sprites (32x48), item icons (24x24) and the Beast, drawn with the same helpers as the main characters.
/* global SPR */
import { gridCanvas } from './engine.js';

const K = '#2a2226';
const c = (fn, w, h, o) => () => SPR.custom(fn, w, h, o);

function pumpkinPerson(d, { hat, wig, shawl, specs, suit = '#5b4636' } = {}) {
  const { rect, ell, px, ellTop } = d;
  rect(12, 42, 14, 46, '#3a2a22'); rect(17, 42, 19, 46, '#3a2a22');
  rect(11, 29, 20, 42, suit); rect(9, 30, 10, 39, suit); rect(21, 30, 22, 39, suit);
  ell(9.5, 40, 1.5, 1.5, '#7a5a3a'); ell(21.5, 40, 1.5, 1.5, '#7a5a3a');
  if (shawl) { rect(10, 29, 21, 33, shawl); px(15, 34, shawl); px(16, 34, shawl); }
  if (wig) { ell(16, 13, 9, 9, wig); ell(9, 20, 3, 5, wig); ell(23, 20, 3, 5, wig); }
  ell(16, 22, 8, 6.5, '#e07b22');
  rect(12, 17, 12, 27, '#b85f17'); rect(16, 16, 16, 28, '#b85f17'); rect(20, 17, 20, 27, '#b85f17');
  rect(15, 13, 17, 15, '#5c7a2a');
  px(12, 20, K); px(13, 20, K); px(12, 21, K); px(19, 20, K); px(20, 20, K); px(20, 21, K);
  rect(13, 24, 19, 24, K); px(14, 25, K); px(16, 25, K); px(18, 25, K);
  if (specs) { rect(11, 19, 14, 19, '#c9ced6'); rect(18, 19, 21, 19, '#c9ced6'); }
  if (hat === 'straw') { ellTop(16, 15, 11, 3, '#d8b45a', 16); ellTop(16, 15, 6, 5, '#d8b45a', 15); rect(10, 14, 22, 14, '#a8452a'); }
  if (hat === 'bonnet') { ellTop(16, 18, 9.5, 8, '#8a5aa8', 17); }
  if (hat === 'cap') { ellTop(16, 17, 8, 5, '#3a5a8a', 16); rect(16, 16, 24, 17, '#3a5a8a'); }
  if (wig) { ell(16, 10, 6, 4, wig); px(16, 4, '#f4c430'); ell(16, 6, 2, 2, '#f4c430'); }
}

export const SPRITES = {
  woodsman: c(({ rect, ell, ellTop, px, line }) => {
    rect(12, 41, 14, 46, '#2a201b'); rect(17, 41, 19, 46, '#2a201b');
    rect(10, 24, 21, 41, '#3b2f2a'); rect(8, 26, 9, 37, '#3b2f2a'); rect(22, 26, 23, 35, '#3b2f2a');
    rect(15, 24, 16, 41, '#2e241f');
    ell(16, 16, 5.5, 6, '#e2b48f'); ell(16, 21, 5.5, 4.5, '#d7d4cc'); px(14, 15, K); px(18, 15, K);
    rect(13, 13, 19, 13, '#bdb9b0');
    ellTop(16, 13, 6.5, 5, '#4a3a2e', 12); rect(9, 12, 23, 12, '#4a3a2e');
    line(23, 34, 24, 37, '#5a4a3a'); rect(22, 37, 26, 43, K); rect(23, 38, 25, 42, '#ffd36b'); px(24, 36, '#ffd36b');
  }),
  beatrice: c(({ rect, ell, px }) => {
    rect(7, 37, 10, 39, '#2c5f98'); ell(16, 38, 6.5, 5, '#3d7fc4'); ell(17, 40, 4, 3, '#e8eef5');
    ell(21, 32, 4, 3.8, '#3d7fc4'); px(22, 31, K); rect(25, 32, 26, 33, '#e8a33a'); ell(13, 37, 3.5, 2.5, '#2c5f98');
    rect(14, 43, 14, 46, '#e8a33a'); rect(18, 43, 18, 46, '#e8a33a');
  }),
  chiikawa: c(({ ell, px }) => {
    ell(11, 31, 2.5, 2.5, '#fbf8f2'); ell(21, 31, 2.5, 2.5, '#fbf8f2');
    ell(16, 38.5, 8, 7.5, '#fbf8f2');
    px(13, 37, K); px(13, 38, K); px(19, 37, K); px(19, 38, K);
    px(11, 40, '#f2a7b5'); px(12, 40, '#f2a7b5'); px(20, 40, '#f2a7b5'); px(21, 40, '#f2a7b5'); px(16, 40, K);
  }),
  chiikawaCry: c(({ ell, px }) => {
    ell(11, 31, 2.5, 2.5, '#fbf8f2'); ell(21, 31, 2.5, 2.5, '#fbf8f2'); ell(16, 38.5, 8, 7.5, '#fbf8f2');
    px(12, 37, K); px(13, 37, K); px(19, 37, K); px(20, 37, K);
    px(12, 38, '#7fc4f0'); px(12, 39, '#7fc4f0'); px(20, 38, '#7fc4f0'); px(20, 39, '#7fc4f0'); px(15, 41, K); px(16, 40, K); px(17, 41, K);
  }),
  hachiware: c(({ ell, ellTop, px, rect }) => {
    rect(9, 28, 11, 32, '#fbf8f2'); rect(21, 28, 23, 32, '#fbf8f2'); px(9, 28, 'X'); px(23, 28, 'X');
    ell(16, 38.5, 8, 7.5, '#fbf8f2'); ellTop(16, 38.5, 8, 7.5, '#5a6d8a', 36);
    for (let y = 31; y <= 36; y++) for (let x = 16 - (y - 30); x <= 15 + (y - 30); x++) px(x, y, '#fbf8f2');
    rect(9, 28, 11, 30, '#5a6d8a'); rect(21, 28, 23, 30, '#5a6d8a');
    px(13, 38, K); px(19, 38, K); px(16, 40, K); px(11, 40, '#f2a7b5'); px(21, 40, '#f2a7b5');
  }),
  usagi: c(({ ell, rect, px }) => {
    rect(12, 22, 14, 33, '#f6e08a'); rect(18, 22, 20, 33, '#f6e08a'); rect(13, 24, 13, 31, '#f2b8a0'); rect(19, 24, 19, 31, '#f2b8a0');
    ell(16, 39, 7.5, 7, '#f6e08a'); px(13, 37, K); px(19, 37, K); rect(15, 40, 17, 42, K); px(16, 41, '#d9586a');
  }),
  mockingjay: c(({ ell, rect, px }) => {
    ell(16, 20, 5, 3.5, '#2b2b2b'); ell(20, 17, 3, 2.8, '#2b2b2b'); px(21, 16, '#e8b93a'); rect(23, 17, 24, 17, '#e8b93a');
    rect(9, 19, 11, 20, '#2b2b2b'); rect(13, 19, 17, 19, '#f0f0f0'); rect(14, 21, 18, 21, '#c9a227');
  }),
  peeta: c(({ ell, px, rect }) => {
    ell(16, 37, 12, 9, '#5e7f34');
    for (let i = 0; i < 9; i++) rect(6 + i * 2.5, 26 + (i % 3), 6 + i * 2.5, 30, i % 2 ? '#78994a' : '#4a6628');
    ell(16, 36, 5, 4, '#d9b28f'); px(14, 35, '#fff'); px(18, 35, '#fff'); px(14, 36, K); px(18, 36, K);
    rect(12, 34, 13, 34, '#4a6628'); rect(19, 37, 20, 37, '#4a6628'); rect(15, 38, 17, 38, K);
  }),
  snoopy: c(({ rect, px, line, ell }) => {
    rect(5, 30, 26, 46, '#c0392b'); rect(12, 36, 19, 46, '#2a1515');
    for (let i = 0; i <= 11; i++) rect(4 + i, 29 - i, 27 - i, 29 - i, '#7a1f17');
    ell(16, 19, 7, 3, '#fbfbf6'); ell(10, 18, 2, 3, K); px(23, 18, K); px(18, 20, K); px(19, 20, K);
    px(24, 12, '#3a5a8a'); px(26, 9, '#3a5a8a'); px(27, 6, '#3a5a8a');
  }),
  doghouse: c(({ rect }) => {
    rect(5, 30, 26, 46, '#c0392b'); rect(12, 36, 19, 46, '#2a1515');
    for (let i = 0; i <= 11; i++) rect(4 + i, 29 - i, 27 - i, 29 - i, '#7a1f17');
  }),
  // Snoopy standing up (out of the doghouse)
  snoopyStand: c(({ rect, ell, px }) => {
    rect(12, 41, 13, 46, '#fbfbf6'); rect(18, 41, 19, 46, '#fbfbf6');
    ell(16, 37, 6, 5, '#fbfbf6'); rect(21, 33, 22, 36, '#fbfbf6');
    ell(15, 27, 5, 5.5, '#fbfbf6'); ell(20, 29, 3.5, 2.2, '#fbfbf6');
    ell(11.5, 28, 2, 4, K); px(23, 28, K); px(23, 29, K); px(16, 26, K); px(16, 27, K);
    rect(11, 33, 20, 33, '#c0392b');
  }),
  owlMad: c(({ ell, px, rect, line }) => {
    ell(16, 36, 9, 10, '#58cc02'); ell(16, 39, 6, 6, '#89e219');
    ell(12.5, 32, 3.2, 3.2, '#fff'); ell(19.5, 32, 3.2, 3.2, '#fff'); ell(13.5, 33, 1.5, 1.5, K); ell(18.5, 33, 1.5, 1.5, K);
    line(9, 28, 14, 30, '#3a8a02'); line(23, 28, 18, 30, '#3a8a02'); line(9, 29, 14, 31, '#3a8a02'); line(23, 29, 18, 31, '#3a8a02');
    rect(15, 35, 17, 36, '#ffc800'); rect(12, 46, 14, 46, '#ffc800'); rect(18, 46, 20, 46, '#ffc800');
    px(9, 26, '#58cc02'); px(23, 26, '#58cc02');
  }),
  zoop: c(({ ell, px, rect }) => {
    ell(16, 41, 6, 5, '#8fdc6a'); ell(16, 31, 7.5, 6, '#8fdc6a');
    for (const [a, b] of [[9, 23], [10, 24], [10, 25], [22, 23], [21, 24], [21, 25]]) px(a, b, '#8fdc6a');
    ell(12.5, 31, 2, 2.6, K); ell(19.5, 31, 2, 2.6, K); px(12, 30, '#fff'); px(19, 30, '#fff');
    px(16, 34, '#3a7a2a'); rect(22, 42, 25, 42, '#8fdc6a'); px(25, 41, '#8fdc6a');
  }),
  owl: c(({ ell, px, rect }) => {
    ell(16, 36, 9, 10, '#58cc02'); ell(16, 39, 6, 6, '#89e219');
    ell(12.5, 32, 3.2, 3.2, '#fff'); ell(19.5, 32, 3.2, 3.2, '#fff'); ell(13, 32.5, 1.5, 1.5, K); ell(20, 32.5, 1.5, 1.5, K);
    rect(15, 35, 17, 36, '#ffc800'); rect(12, 46, 14, 46, '#ffc800'); rect(18, 46, 20, 46, '#ffc800');
    px(9, 26, '#58cc02'); px(23, 26, '#58cc02');
  }),
  pumpkin: c(d => pumpkinPerson(d, { hat: 'straw' })),
  pumpkin2: c(d => pumpkinPerson(d, { hat: 'cap', suit: '#4a5a3a' })),
  pumpkin3: c(d => pumpkinPerson(d, { suit: '#6a4a5a' })),
  effie: c(d => pumpkinPerson(d, { wig: '#e64fa0', suit: '#c94f8a' })),
  gossip: c(d => pumpkinPerson(d, { hat: 'bonnet', suit: '#6a4a7a', shawl: '#c9b0d8' })),
  granny: c(d => pumpkinPerson(d, { shawl: '#a8452a', specs: true, suit: '#5a4a5a' })),
  ticktock: c(({ rect, ell, px }) => {
    rect(12, 42, 14, 46, '#3a3030'); rect(17, 42, 19, 46, '#3a3030');
    rect(10, 26, 21, 42, '#8a8a90'); rect(8, 27, 9, 37, '#8a8a90'); rect(22, 27, 23, 37, '#8a8a90');
    ell(16, 18, 5.5, 6, '#f0d0b0'); ell(16, 12, 6, 3.5, '#2a2020'); rect(10, 13, 11, 24, '#2a2020'); rect(21, 13, 22, 24, '#2a2020');
    px(14, 18, K); px(18, 18, K); rect(15, 21, 17, 21, '#a0524a');
  }),
  fred: c(({ rect, ell, px }) => {
    rect(9, 38, 11, 46, '#7a5232'); rect(20, 38, 22, 46, '#7a5232');
    ell(16, 34, 10, 7, '#9a6b45'); ell(16, 20, 5, 8, '#9a6b45'); ell(16, 26, 4, 3, '#b8875e');
    px(14, 18, K); px(18, 18, K); px(15, 27, K); px(17, 27, K);
    rect(12, 10, 13, 13, '#9a6b45'); rect(19, 10, 20, 13, '#9a6b45');
    const rb = ['#e84a4a', '#f2a03a', '#f2e04a', '#5ac85a', '#4a8ae8', '#a85ae8'];
    rb.forEach((col, i) => { rect(10 - (i % 2), 12 + i * 3, 11, 14 + i * 3, col); rect(21, 12 + i * 3, 22 + (i % 2), 14 + i * 3, col); });
    rb.forEach((col, i) => rect(25 + (i % 2), 30 + i * 2, 27, 31 + i * 2, col));
  }),
  scarecrow: c(({ rect, ell, px }) => {
    rect(15, 26, 16, 46, '#6b4a2e'); rect(5, 28, 26, 30, '#6b4a2e');
    rect(10, 27, 21, 38, '#7a8a5a'); rect(5, 31, 7, 34, '#d8b45a'); rect(24, 31, 26, 34, '#d8b45a');
    ell(16, 20, 5.5, 5.5, '#e6d2a0'); px(14, 19, K); px(18, 19, K); rect(14, 22, 18, 22, K);
    ell(16, 14, 6.5, 4, '#c0312b'); ell(13, 14, 1.8, 1.4, '#f4f1ea'); ell(19, 14, 1.8, 1.4, '#f4f1ea'); rect(9, 16, 23, 16, '#3a9bd0');
  }),
  scarecrowBare: c(({ rect, ell, ellTop, px }) => {
    rect(15, 26, 16, 46, '#6b4a2e'); rect(5, 28, 26, 30, '#6b4a2e');
    rect(10, 27, 21, 38, '#7a8a5a'); rect(5, 31, 7, 34, '#d8b45a'); rect(24, 31, 26, 34, '#d8b45a');
    ell(16, 20, 5.5, 5.5, '#e6d2a0'); px(14, 19, K); px(18, 19, K); rect(14, 22, 18, 22, K);
    ellTop(16, 16, 9, 3, '#d8b45a', 16); ellTop(16, 16, 5, 4, '#d8b45a', 15);
  }),
  joshy: c(({ ell, px, rect }) => {
    ell(13, 27, 1.8, 5, '#f4a9c4'); ell(19, 27, 1.8, 5, '#f4a9c4'); rect(13, 25, 13, 30, '#f9d3e2'); rect(19, 25, 19, 30, '#f9d3e2');
    ell(16, 41, 5.5, 5, '#f4a9c4'); ell(16, 34, 5.5, 4.8, '#f4a9c4');
    px(14, 34, K); px(18, 34, K); px(16, 36, '#d9586a'); ell(16, 42, 2.5, 2.5, '#f9d3e2');
  }),
  wilbertSmall: () => SPR.wilbert(),
};

// little props drawn in the world
export const PROPS = {
  // a council frog on a lily pad (16x12)
  frog: () => SPR.custom(({ ell, px, rect }) => {
    ell(8, 8, 7.5, 3.5, '#4f8a3a'); px(13, 6, 'X'); px(14, 6, 'X'); px(14, 7, 'X');
    ell(8, 6, 3.5, 2.6, '#8cc63f'); ell(6, 4, 1.3, 1.2, '#8cc63f'); ell(10, 4, 1.3, 1.2, '#8cc63f');
    px(6, 4, K); px(10, 4, K); ell(8, 7.3, 1.6, 0.8, '#fafaf2');
  }, 16, 12),
  // the frog in charge, with a tiny crown
  frogChief: () => SPR.custom(({ ell, px, rect }) => {
    ell(8, 9, 7.5, 3.5, '#4f8a3a');
    ell(8, 7, 3.8, 2.8, '#8cc63f'); ell(6, 5, 1.3, 1.2, '#8cc63f'); ell(10, 5, 1.3, 1.2, '#8cc63f');
    px(6, 5, K); px(10, 5, K); ell(8, 8.2, 1.6, 0.8, '#fafaf2');
    rect(6, 2, 10, 2, '#e8b93a'); px(6, 1, '#e8b93a'); px(8, 1, '#e8b93a'); px(10, 1, '#e8b93a');
  }, 16, 13),
  // Wirt's lantern (7x10)
  lantern: () => SPR.custom(({ rect, px }) => {
    px(3, 0, '#5a5650'); px(2, 1, '#5a5650'); px(4, 1, '#5a5650');
    rect(1, 2, 5, 2, '#3a2a22'); rect(1, 3, 5, 7, '#ffd36b'); rect(3, 3, 3, 7, '#fff1b0'); rect(1, 8, 5, 8, '#3a2a22');
  }, 7, 10),
  club: () => SPR.custom(({ rect, ell }) => { rect(2, 7, 3, 15, '#6b4a2e'); ell(3, 4, 3, 4.5, '#94683f'); }, 7, 16),
  rock: () => SPR.custom(({ ell, rect }) => { ell(4, 4, 3.5, 3, '#8c8a84'); rect(2, 2, 3, 2, '#aaa8a0'); }, 8, 8),
};
export const prop = name => gridCanvas('prop:' + name, PROPS[name]);

// 24x24 item icons
const icon = fn => () => SPR.custom(fn, 24, 24);
export const ICONS = {
  sticker: icon(({ ell, px }) => { ell(12, 12, 10, 10, '#fbf8f2'); ell(12, 12, 7, 7, '#f2c14a'); for (const [a, b] of [[12, 6], [12, 18], [6, 12], [18, 12]]) px(a, b, '#e07b22'); px(10, 11, K); px(14, 11, K); px(12, 14, K); }),
  rock: icon(({ ell, rect }) => { ell(12, 14, 9, 7, '#8c8a84'); rect(7, 10, 11, 11, '#aaa8a0'); rect(9, 18, 16, 19, '#6a6862'); }),
  // each rock is its own: shape, colour and pattern
  rockWhistle: icon(({ ell, rect, px }) => { ell(12, 13, 10, 6.5, '#6f7f92'); rect(6, 9, 11, 9, '#9fb0c2'); ell(12, 13, 2, 1.6, '#2a2226'); px(5, 13, '#55657a'); px(19, 15, '#55657a'); px(8, 17, '#55657a'); }),
  rockCamo: icon(({ ell, px, rect }) => { ell(12, 14, 8, 6, '#76904e'); ell(9, 13, 3, 2, '#55703a'); ell(15, 16, 2.5, 1.5, '#55703a'); ell(15, 12, 2, 1.5, '#a9b86e'); px(8, 16, '#a9b86e'); px(11, 17, '#3e5a2a'); rect(7, 10, 9, 10, '#a9b86e'); }),
  rockSnoopy: icon(({ ell, px, rect }) => { ell(12, 13, 8, 8, '#ece6d6'); ell(16, 10, 3, 4, '#2a2226'); px(7, 16, '#bdb6a4'); px(10, 18, '#bdb6a4'); rect(7, 8, 9, 8, '#fffdf6'); px(12, 14, '#e0607e'); px(11, 13, '#e0607e'); px(13, 13, '#e0607e'); }),
  rockClock: icon(({ ell, line, px }) => { ell(12, 13, 9, 8.5, '#a8743a'); ell(12, 13, 6, 5.5, '#dcb36d'); line(12, 13, 12, 9, '#2a2226'); line(12, 13, 15, 13, '#2a2226'); for (const [a, b] of [[12, 8], [17, 13], [12, 18], [7, 13]]) px(a, b, '#6b4520'); }),
  rockStreak: icon(({ ell, line, rect }) => { ell(12, 14, 7, 8.5, '#45454f'); rect(8, 8, 10, 8, '#6a6a76'); line(7, 19, 17, 8, '#f08a24'); line(8, 19, 17, 9, '#ffb347'); line(9, 19, 17, 10, '#f08a24'); }),
  yarn: icon(({ ell, line }) => { ell(12, 12, 9, 9, '#d9586a'); for (let i = 0; i < 4; i++) line(5 + i * 3, 5, 9 + i * 3, 19, '#a83a4a'); line(18, 18, 23, 22, '#d9586a'); }),
  frogkey: icon(({ ell, rect, px }) => { rect(11, 0, 12, 4, '#c9a227'); ell(12, 12, 6, 6, '#3f5a2e'); ell(12, 14, 3.5, 3.5, '#d8c8b0'); px(8, 7, K); px(16, 7, K); rect(6, 17, 7, 23, '#3f5a2e'); rect(16, 17, 17, 23, '#3f5a2e'); }),
  clip: icon(({ ell, rect }) => { ell(7, 8, 5, 5, '#e0607e'); ell(17, 8, 5, 5, '#e0607e'); ell(8, 16, 4, 4, '#e0607e'); ell(16, 16, 4, 4, '#e0607e'); rect(11, 4, 12, 20, '#c9a227'); }),
  spiderhat: icon(({ ell, ellTop, rect, px }) => { ellTop(12, 14, 10, 10, '#c0312b', 14); ell(8, 9, 3, 2.5, K); ell(8, 9, 2.2, 1.7, '#f4f1ea'); ell(16, 9, 3, 2.5, K); ell(16, 9, 2.2, 1.7, '#f4f1ea'); rect(2, 15, 21, 15, '#3a9bd0'); for (let y = 16; y < 23; y++) { px(3, y, y % 2 ? '#c0312b' : '#3a9bd0'); px(20, y, y % 2 ? '#c0312b' : '#3a9bd0'); } }),
  sketch: icon(({ rect, ell, line }) => { rect(3, 1, 20, 22, '#f4f1ea'); rect(3, 1, 4, 22, '#c0312b'); ell(12, 9, 4, 4.5, '#d8d4cc'); line(9, 14, 8, 20, '#8a8680'); line(15, 14, 16, 20, '#8a8680'); rect(9, 8, 15, 8, '#5a5650'); }),
  joshy: icon(({ ell, rect, px }) => {
    ell(8, 5, 1.8, 4.5, '#f4a9c4'); ell(16, 5, 1.8, 4.5, '#f4a9c4'); rect(8, 3, 8, 7, '#f9d3e2'); rect(16, 3, 16, 7, '#f9d3e2');
    ell(12, 19.5, 5, 3.8, '#f4a9c4'); ell(12, 20, 2.6, 2.4, '#f9d3e2'); ell(12, 12.5, 6, 5, '#f4a9c4');
    px(10, 12, K); px(14, 12, K); px(12, 14, '#d9586a'); px(9, 14, '#f2a7b5'); px(15, 14, '#f2a7b5');
  }),
  journal: icon(({ rect }) => { rect(3, 2, 20, 21, '#9aa0a8'); rect(5, 4, 18, 19, '#d4d8dd'); rect(3, 2, 5, 21, '#b4b9c0'); rect(13, 4, 14, 19, '#e8ebee'); rect(8, 8, 16, 11, '#f7f4ec'); }),
  digicam: icon(({ rect, ell, px }) => {
    rect(2, 7, 21, 19, '#c9ced6'); rect(2, 7, 21, 8, '#e8ebee'); rect(14, 4, 19, 6, '#9aa0a8');
    ell(10, 13.5, 4.5, 4.5, '#3a3a40'); ell(10, 13.5, 2.8, 2.8, '#6a7a9a'); px(9, 12, '#fff'); rect(17, 10, 19, 11, '#f2e4a0'); px(19, 16, '#e84a4a');
  }),
  feather: icon(({ line, ell }) => { ell(13, 10, 4, 8, '#3d7fc4'); ell(13, 10, 2, 6, '#7fb0e0'); line(13, 3, 9, 22, '#e8eef5'); }),
  ribbon: icon(({ ell, rect }) => { ell(12, 8, 6, 6, '#3a8ae0'); rect(8, 13, 10, 22, '#3a8ae0'); rect(14, 13, 16, 22, '#3a8ae0'); ell(12, 8, 3, 3, '#f2c14a'); }),
};

// the Beast: tall shadow with antlers and glowing eyes (64x80)
export const BEAST = () => SPR.custom(({ ell, rect, line, px }) => {
  const s = '#141018';
  ell(32, 58, 22, 22, s); ell(32, 34, 12, 12, s);
  for (const side of [-1, 1]) {
    line(32 + side * 6, 26, 32 + side * 16, 8, '#3a2e26'); line(32 + side * 12, 16, 32 + side * 22, 12, '#3a2e26');
    line(32 + side * 15, 10, 32 + side * 14, 2, '#3a2e26'); line(32 + side * 19, 13, 32 + side * 26, 4, '#3a2e26');
    line(32 + side * 7, 26, 32 + side * 17, 8, '#3a2e26');
  }
  ell(27, 35, 2.2, 1.6, '#f6e7a0'); ell(37, 35, 2.2, 1.6, '#f6e7a0'); px(27, 35, '#fff'); px(37, 35, '#fff');
  for (let i = 0; i < 8; i++) rect(12 + i * 5, 74 + (i % 2), 13 + i * 5, 79, s);
}, 64, 80, { outline: false });

export const sprite = (name) => gridCanvas('npc:' + name, SPRITES[name]);
export const iconCanvas = (name) => gridCanvas('icon:' + name, ICONS[name] || ICONS.sticker);
export const beastCanvas = () => gridCanvas('beast', BEAST);
