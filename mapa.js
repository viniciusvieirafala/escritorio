// Escritório em pixel art: mapa, móveis, bonequinhos e movimento.
(() => {
const T = 16, W = 216, H = 92;
const solid = Array.from({ length: H }, () => Array(W).fill(false));
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const px = (c, col, x, y, w = 1, h = 1) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
const block = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (solid[j]) solid[j][i] = true; };

// ---------- chão e paredes ----------
const bg = mk(W * T, H * T), b = bg.getContext('2d');
const rnd = (x, y) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); };

function wood(x0, y0, w, h, base, line, alt) {
  px(b, base, x0 * T, y0 * T, w * T, h * T);
  for (let r = 0; r < h * 2; r++) {
    const y = y0 * T + r * 8;
    px(b, line, x0 * T, y + 7, w * T, 1);
    for (let i = 0; i < w; i += 3) {
      const off = ((r * 19) % 48) + i * T;
      if (off < w * T) { px(b, line, x0 * T + off, y, 1, 7); if (rnd(i, r + y0) > .6) px(b, alt, x0 * T + off + 1, y, Math.min(40, w * T - off - 1), 7); }
    }
  }
}
function carpet(x0, y0, w, h, a, c2, edge) {
  px(b, a, x0 * T, y0 * T, w * T, h * T);
  for (let y = 0; y < h * 2; y++) for (let x = 0; x < w * 2; x++) if ((x + y) % 2) px(b, c2, x0 * T + x * 8, y0 * T + y * 8, 8, 8);
  if (edge) { px(b, edge, x0 * T, y0 * T, w * T, 2); px(b, edge, x0 * T, (y0 + h) * T - 2, w * T, 2); px(b, edge, x0 * T, y0 * T, 2, h * T); px(b, edge, (x0 + w) * T - 2, y0 * T, 2, h * T); }
}
function tiles(x0, y0, w, h, a, l) {
  px(b, a, x0 * T, y0 * T, w * T, h * T);
  for (let x = 0; x <= w; x++) px(b, l, (x0 + x) * T, y0 * T, 1, h * T);
  for (let y = 0; y <= h; y++) px(b, l, x0 * T, (y0 + y) * T, w * T, 1);
}
// jardim
px(b, '#8fd07a', 0, 0, W * T, H * T);
for (let i = 0; i < 9200; i++) { const x = Math.floor(rnd(i, 1) * W * T), y = Math.floor(rnd(i, 2) * H * T); px(b, i % 3 ? '#7cc169' : '#a6de90', x, y, 2, 1); }
wood(3, 13, 38, 14, '#e9c48d', '#d6ab70', '#f0cf9d');           // salão
carpet(3, 3, 9, 10, '#33508f', '#2e4984');                      // sala do gestor
carpet(13, 3, 8, 10, '#7f95b8', '#788eb2');                     // reunião
carpet(22, 3, 9, 10, '#4b4260', '#463d5a');                     // estúdio
tiles(32, 3, 9, 10, '#f3ece1', '#dfd4c4');                      // café
tiles(3, 15, 15, 12, '#cfd3da', '#bcc2cc');                     // estoque
for (let i = 0; i < 15; i++) px(b, i % 2 ? '#16213e' : '#f0b94a', (3 + i) * T, 15 * T, T, 3);
// caminho no jardim e prédio dos outros departamentos
px(b, '#e6d6b0', 41 * T, 17 * T, 8 * T, 2 * T); for (let i = 0; i < 16; i++) px(b, '#cdb98c', 41 * T + i * 8, 17 * T + (i % 3) * 10, 6, 2);
wood(49, 13, 27, 14, '#dcc7a6', '#c9b18b', '#e4d2b5');
carpet(49, 3, 12, 10, '#6b2f46', '#642b41', '#f0b94a');          // fundadores
carpet(62, 3, 14, 10, '#4d8a78', '#478270');                     // financeiro
carpet(50, 16, 25, 10, '#3f6fb5', '#3b69ad', '#f0b94a');         // marketing
carpet(20, 20, 20, 6, '#8d2f3c', '#872c39', '#f0b94a');         // palco dos instrumentos

let PAREDE = ['#1c294c', '#33457a'];
function cap(x, y, w, h) { px(b, PAREDE[0], x * T, y * T, w * T, h * T); px(b, PAREDE[1], x * T, y * T, w * T, 2); block(x, y, w, h); }
function face(x, y, w, col, dark) {
  px(b, col, x * T, y * T, w * T, 2 * T); px(b, dark, x * T, (y + 2) * T - 5, w * T, 5);
  px(b, 'rgba(255,255,255,.14)', x * T, y * T, w * T, 2); px(b, 'rgba(16,24,48,.22)', x * T, (y + 2) * T, w * T, 4); block(x, y, w, 2);
}
face(3, 1, 9, '#c9d6ef', '#8a6a3f'); face(13, 1, 8, '#dfe6f3', '#7386ab'); face(22, 1, 9, '#6b5f86', '#3b3350'); face(32, 1, 9, '#f2c36b', '#a86f34');
cap(2, 0, 40, 1); [2, 12, 21, 31, 41].forEach(x => cap(x, 0, 1, 13)); cap(2, 13, 1, 15); cap(41, 13, 1, 15); cap(2, 27, 40, 1);
const doors = [[4, 2], [14, 2], [24, 2], [38, 2]];
for (let x = 3; x < 41; x++) {
  if (doors.some(d => x >= d[0] && x < d[0] + d[1])) continue;
  cap(x, 10, 1, 1); face(x, 11, 1, '#b9c7e4', '#8a6a3f');
}
face(49, 1, 12, '#e6c9d2', '#8a6a3f'); face(62, 1, 14, '#d3e8df', '#3f7362');
cap(48, 0, 29, 1); cap(48, 0, 1, 28); cap(61, 0, 1, 13); cap(76, 0, 1, 28); cap(48, 27, 29, 1);
for (let x = 49; x < 76; x++) { if (x === 61 || x === 53 || x === 54 || x === 68 || x === 69) continue; cap(x, 10, 1, 1); face(x, 11, 1, '#e4d9ee', '#8a6a3f'); }
doors.push([53, 2], [68, 2]);
[41, 48].forEach(x => { px(b, '#e6d6b0', x * T, 17 * T, T, 2 * T); px(b, '#8a6a3f', x * T, 17 * T - 3, T, 3); px(b, '#8a6a3f', x * T, 19 * T, T, 3); solid[17][x] = solid[18][x] = false; });
doors.forEach(([x]) => { for (let y = 10; y < 13; y++) { solid[y][x] = solid[y][x + 1] = false; } px(b, '#8a6a3f', x * T - 2, 10 * T, 3, 3 * T); px(b, '#8a6a3f', (x + 2) * T - 1, 10 * T, 3, 3 * T); });
// entrada da loja
for (let x = 29; x < 32; x++) solid[27][x] = true;
px(b, '#9fd8ea', 28 * T, 27 * T + 3, 4 * T, 10); px(b, '#fff', 30 * T - 1, 27 * T + 3, 2, 10);
for (let x = 0; x < W; x++) for (let y = 0; y < H; y++) if (y >= 28 || x < 2 || x > 76 || (x > 41 && x < 48 && y !== 17 && y !== 18)) solid[y][x] = true;

// caminhos de pedra entre os prédios: fora deles ninguém anda no gramado
const uso = Array.from({ length: H }, () => Array(W).fill(false)), usa = (x, y, w, h) => { for (let j = Math.max(0, y); j < Math.min(H, y + h); j++) for (let i = Math.max(0, x); i < Math.min(W, x + w); i++) uso[j][i] = true; };
const abre = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) solid[j][i] = false; };
usa(0, 0, 77, 28);
function via(x, y, w, h) { px(b, '#e6d6b0', x * T, y * T, w * T, h * T); for (let i = 0; i < w * h * 1.4; i++) px(b, '#cdb98c', x * T + rnd(i, x + y) * (w * T - 8), y * T + rnd(i, x * 3 + y) * (h * T - 3), 6, 2); abre(x, y, w, h); usa(x, y, w, h); }
via(28, 28, 3, 1); via(28, 29, 89, 2); via(44, 19, 2, 10); via(44, 31, 2, 21); via(42, 50, 8, 2); via(117, 29, 35, 2); via(150, 31, 2, 19); via(150, 48, 64, 5); via(90, 31, 2, 2); via(115, 31, 2, 7);
[29, 30].forEach(x => { solid[27][x] = false; });
// prédios novos: teto, parede do fundo com rodapé e chão livre por dentro
function predio(x, y, w, h, wall, dark) { usa(x, y, w, h); block(x, y, w, h); abre(x + 1, y + 3, w - 2, h - 4); cap(x, y, w, 1); cap(x, y, 1, h); cap(x + w - 1, y, 1, h); cap(x, y + h - 1, w, 1); face(x + 1, y + 1, w - 2, wall, dark); }
// porta: abre o chão e pinta os batentes; 'v' é parede em pé, 'h' é parede deitada
function porta(x, y, w, h, cor, v) { px(b, cor, x * T, y * T, w * T, h * T); if (v) { px(b, '#8a6a3f', x * T, y * T - 3, w * T, 3); px(b, '#8a6a3f', x * T, (y + h) * T, w * T, 3); } else { px(b, '#8a6a3f', x * T - 2, y * T, 3, h * T); px(b, '#8a6a3f', (x + w) * T - 1, y * T, 3, h * T); } abre(x, y, w, h); }
const deita = (x0, x1, y, portas, wall, dark, chao) => { cap(x0, y, x1 - x0, 1); face(x0, y + 1, x1 - x0, wall, dark); portas.forEach(x => porta(x, y, 2, 3, chao)); };
// área dos visitantes
wood(3, 36, 38, 18, '#e6cfa8', '#cfb488', '#efdcba'); carpet(3, 36, 14, 9, '#2f6f8f', '#2b6785'); tiles(18, 36, 11, 9, '#f3ece1', '#dfd4c4'); carpet(30, 36, 11, 9, '#2f8f83', '#2b857a'); carpet(20, 49, 14, 4, '#c8793a', '#bd7034', '#f0b94a');
predio(2, 33, 40, 22, '#f2c36b', '#a86f34'); deita(3, 41, 45, [13, 22, 34], '#f2c36b', '#a86f34', '#e6cfa8'); cap(17, 33, 1, 13); cap(29, 33, 1, 13); porta(41, 50, 1, 2, '#e6cfa8', 1);
// marketing externo
wood(51, 36, 26, 18, '#dfe3ee', '#c4cadb', '#eceff6'); carpet(51, 36, 10, 9, '#4a5cc4', '#4455b8'); carpet(62, 36, 8, 9, '#e07a4f', '#d67147'); carpet(71, 36, 6, 9, '#2d3557', '#293150');
predio(50, 33, 28, 22, '#cfd6f5', '#4a5cc4'); deita(51, 77, 45, [58, 65, 73], '#cfd6f5', '#4a5cc4', '#dfe3ee'); cap(61, 33, 1, 13); cap(70, 33, 1, 13); porta(50, 50, 1, 2, '#dfe3ee', 1);
// loja de instrumentos populares (amarela, menor)
wood(85, 36, 12, 9, '#f2d27a', '#d9b44f', '#f8e09a'); carpet(87, 40, 8, 4, '#2a2a33', '#25252d', '#f4b400'); predio(84, 33, 14, 13, '#f4b400', '#8a6200'); porta(90, 33, 2, 3, '#f2d27a');
// loja de órgãos e teclados (vinho, a mais distante)
wood(107, 41, 18, 13, '#d9b8a0', '#bf9a81', '#e5c9b5'); carpet(109, 43, 14, 9, '#6e1f35', '#661b30', '#d9a441'); predio(106, 38, 20, 17, '#8c2f48', '#4d1122'); porta(115, 38, 2, 3, '#d9b8a0');
// ambiente do facilitador, num prédio só dele: em cima mesa, tarefas, café e descanso; um corredor no meio; embaixo reunião, treino, brainstorm e mural
wood(108, 4, 40, 23, '#dcbc8c', '#c6a473', '#e8cfa5'); carpet(109, 5, 8, 6, '#33508f', '#2e4984', '#f0b94a'); carpet(118, 5, 7, 6, '#2f8f83', '#2b857a', '#f0b94a'); tiles(127, 4, 10, 7, '#f3ead9', '#e2d3b8'); carpet(138, 4, 10, 7, '#5f9a6a', '#589163'); carpet(108, 11, 40, 3, '#33508f', '#2e4984', '#f0b94a');
carpet(108, 17, 6, 10, '#7f95b8', '#788eb2'); carpet(118, 17, 9, 10, '#8d2f3c', '#872c39'); carpet(128, 17, 10, 10, '#e3b04a', '#dca640'); carpet(139, 17, 9, 10, '#6f5aa8', '#6853a0'); carpet(115, 14, 2, 13, '#33508f', '#2e4984');
predio(107, 1, 42, 27, '#c9d6ef', '#8a6a3f'); cap(126, 4, 1, 7); cap(137, 4, 1, 7);
deita(108, 115, 14, [], '#dfe6f3', '#7386ab'); deita(117, 127, 14, [], '#f2c36b', '#a86f34'); deita(127, 138, 14, [129], '#fbeecb', '#b98a35', '#e3b04a'); deita(138, 148, 14, [139], '#d9cff2', '#5a4790', '#6f5aa8');
[114, 117, 127, 138].forEach(x => cap(x, 14, 1, 13)); porta(114, 21, 1, 2, '#7f95b8', 1); porta(117, 21, 1, 2, '#8d2f3c', 1); porta(115, 27, 2, 1, '#33508f'); via(115, 28, 2, 1);
px(b, '#b07a41', 119 * T, 17 * T, 7 * T, 3 * T); for (let i = 0; i < 6; i++) px(b, '#c88a4c', 119 * T, 17 * T + i * 8, 7 * T, 6); px(b, '#f0b94a', 119 * T, 20 * T - 3, 7 * T, 3); // palco do treino
px(b, '#e9c48d', 29 * T, 27 * T, 2 * T, T); px(b, '#9fd8ea', 28 * T + 3, 27 * T + 2, 10, 12); px(b, '#9fd8ea', 31 * T + 3, 27 * T + 2, 10, 12);

// ---------- salas próprias de cada setor: reunião com lousa, café e ideias ----------
// Marketing: três salas em pé, à direita da sala deles
tiles(77, 3, 2, 24, '#e6edf8', '#cbd6ea'); carpet(80, 3, 7, 7, '#3f6fb5', '#3b69ad', '#f0b94a'); tiles(80, 13, 7, 6, '#f3ece1', '#dfd4c4'); carpet(80, 22, 7, 5, '#e3b04a', '#dca640');
predio(76, 0, 12, 28, '#dfe8f7', '#3f6fb5'); cap(79, 3, 1, 24); deita(80, 87, 10, [], '#f2c36b', '#a86f34'); deita(80, 87, 19, [], '#fbeecb', '#b98a35'); porta(76, 18, 1, 2, '#3f6fb5', 1); [6, 15, 23].forEach(y => porta(79, y, 1, 2, '#e6edf8', 1));
// Onix: atrás da loja
wood(80, 48, 24, 3, '#f2d27a', '#d9b44f', '#f8e09a'); carpet(80, 54, 8, 6, '#2a2a33', '#25252d', '#f4b400'); tiles(89, 54, 7, 6, '#f3ece1', '#dfd4c4'); carpet(97, 54, 7, 6, '#e07a4f', '#d67147');
predio(79, 45, 26, 16, '#f4b400', '#8a6200'); deita(80, 104, 51, [86, 94, 102], '#f7c93a', '#8a6200', '#f2d27a'); cap(88, 51, 1, 9); cap(96, 51, 1, 9); porta(90, 45, 2, 3, '#f2d27a');
// Teclasom: ao lado da loja
wood(126, 41, 22, 3, '#d9b8a0', '#bf9a81', '#e5c9b5'); carpet(126, 47, 7, 7, '#6e1f35', '#661b30', '#d9a441'); tiles(134, 47, 7, 7, '#f3ece1', '#dfd4c4'); carpet(142, 47, 6, 7, '#4d8a78', '#478270');
predio(125, 38, 24, 17, '#8c2f48', '#4d1122'); deita(126, 148, 44, [131, 139, 146], '#a8475f', '#4d1122', '#d9b8a0'); cap(133, 44, 1, 10); cap(141, 44, 1, 10); porta(125, 42, 1, 2, '#d9b8a0', 1);
// ---------- Casa das Organistas: a maior loja, num terreno só dela, com fachada e praça na frente ----------
PAREDE = ['#a81c26', '#d8484c'];
wood(157, 4, 56, 40, '#f3cdbf', '#dba897', '#f9dcd1'); carpet(157, 4, 12, 11, '#c22f34', '#b7292f', '#f0b94a'); tiles(170, 4, 12, 11, '#fbe9e2', '#ecc9bd'); carpet(183, 4, 12, 11, '#e3b04a', '#dca640'); carpet(196, 4, 17, 11, '#5a1626', '#531322', '#f0b94a');
carpet(159, 19, 24, 11, '#c22f34', '#b7292f', '#f0b94a'); carpet(187, 19, 25, 24, '#4a1520', '#43121c', '#f0b94a'); carpet(158, 36, 8, 7, '#e3b04a', '#dca640', '#a81c26'); carpet(176, 36, 8, 7, '#e3b04a', '#dca640', '#a81c26');
predio(156, 1, 58, 44, '#e0403f', '#8f1620'); [169, 182, 195].forEach(x => cap(x, 1, 1, 14)); deita(157, 213, 15, [162, 175, 188, 203], '#e0403f', '#8f1620', '#f3cdbf'); cap(185, 15, 1, 29); deita(157, 185, 31, [159, 181], '#e0403f', '#8f1620', '#f3cdbf');
porta(185, 23, 1, 3, '#f3cdbf', 1); porta(185, 37, 1, 3, '#f3cdbf', 1); PAREDE = ['#1c294c', '#33457a'];
px(b, '#b07a41', 199 * T, 4 * T, 11 * T, 4 * T); for (let i = 0; i < 8; i++) px(b, '#c88a4c', 199 * T, 4 * T + i * 8, 11 * T, 6); px(b, '#f0b94a', 199 * T, 8 * T - 3, 11 * T, 3);
// fachada
usa(156, 45, 58, 3); block(156, 45, 58, 3); px(b, '#c22f34', 156 * T, 45 * T, 58 * T, 48); px(b, '#e0403f', 156 * T, 45 * T, 58 * T, 4); px(b, '#8f1620', 156 * T, 48 * T - 7, 58 * T, 7); for (let i = 0; i < 116; i++) px(b, i % 2 ? '#fff' : '#f0b94a', 156 * T + i * 8, 45 * T + 4, 8, 4);
porta(169, 44, 3, 4, '#f3cdbf'); carpet(169, 37, 3, 16, '#c22f34', '#b7292f', '#f0b94a'); [167, 172].forEach(x => { px(b, '#8f1620', x * T + 2, 45 * T + 10, 28, 31); px(b, '#a9e0f0', x * T + 4, 45 * T + 12, 24, 27); px(b, '#d8f4fa', x * T + 6, 45 * T + 14, 6, 20); });
// ---------- almoço: prédio grande, longe dos setores ----------
const PONTO_E = [[84, 13], [180, 4], [94, 59], [137, 53], [25, 36], [134, 4], [38, 3], [33, 66]], PRACA = [12, 63, 70, 27], PORTAL = [44, 63, 2, 3];
via(44, 52, 2, 11); via(46, 61, 62, 2); via(108, 61, 15, 9); wood(13, 66, 34, 23, '#eccb96', '#d4ad73', '#f4d9ab'); tiles(13, 66, 34, 3, '#f3ece1', '#dfd4c4'); carpet(48, 66, 33, 10, '#4b4260', '#463d5a', '#6ff2ff'); carpet(48, 79, 19, 10, '#2f8f83', '#2b857a', '#f0b94a'); carpet(68, 79, 13, 10, '#33508f', '#2e4984');
predio(...PRACA, '#f2c36b', '#a86f34'); cap(47, 66, 1, 23); deita(48, 81, 76, [56], '#d3e8df', '#3f7362', '#4b4260'); cap(67, 76, 1, 13); porta(...PORTAL, '#eccb96'); porta(47, 70, 1, 2, '#4b4260', 1); porta(47, 83, 1, 2, '#2f8f83', 1); porta(67, 83, 1, 2, '#33508f', 1);

function windowAt(x, y, w) { px(b, '#1c294c', x * T, y * T + 5, w * T, 20); for (let i = 0; i < w; i++) { px(b, '#a9e0f0', x * T + i * T + 2, y * T + 7, 12, 16); px(b, '#d8f4fa', x * T + i * T + 3, y * T + 8, 4, 8); } }
windowAt(8, 1, 3); windowAt(109, 2, 3); windowAt(113, 2, 3); windowAt(131, 2, 3); windowAt(139, 2, 3); windowAt(144, 2, 3); windowAt(19, 34, 3); windowAt(24, 34, 3); windowAt(51, 34, 2); windowAt(175, 2, 3); windowAt(197, 2, 2); windowAt(210, 2, 2); windowAt(178, 16, 4); windowAt(191, 16, 3); windowAt(207, 16, 4); windowAt(158, 45.5, 3); windowAt(162, 45.5, 3); windowAt(205, 45.5, 3); windowAt(209, 45.5, 3); windowAt(108, 39, 3); windowAt(120, 39, 3); windowAt(34, 1, 2); windowAt(38, 1, 2); windowAt(50, 1, 3); windowAt(57, 1, 3); windowAt(64, 1, 3); windowAt(71, 1, 3); windowAt(28, 64, 3); windowAt(33, 64, 3); windowAt(38, 64, 3); windowAt(49, 64, 3); windowAt(75, 64, 4); windowAt(70, 77, 4); windowAt(76, 77, 3);
// quadro do gestor e quadro branco da reunião
px(b, '#8a6a3f', 4 * T, T + 6, 40, 20); px(b, '#16213e', 4 * T + 2, T + 8, 36, 16); px(b, '#f0b94a', 4 * T + 8, T + 12, 24, 2); px(b, '#fff', 4 * T + 8, T + 17, 16, 2);
px(b, '#6d7a99', 14 * T, T + 4, 96, 23); px(b, '#fff', 14 * T + 2, T + 6, 92, 19); px(b, '#d9534f', 14 * T + 8, T + 10, 22, 2); px(b, '#3f6fb5', 14 * T + 8, T + 15, 34, 2); px(b, '#3c9a63', 14 * T + 8, T + 20, 14, 2);
[0, 1, 2, 3].forEach(i => px(b, '#3f6fb5', 14 * T + 58 + i * 8, T + 22 - (i + 1) * 3, 5, (i + 1) * 3));
// estúdio: fundo infinito
px(b, '#f6f6f2', 25 * T, T, 5 * T, 4 * T + 6); px(b, '#e3e3dc', 25 * T, 3 * T, 5 * T, 2); px(b, '#d24b4b', 22 * T + 6, T + 8, 26, 11); px(b, '#fff', 22 * T + 11, T + 12, 16, 3);
// pôsteres do marketing
[[57, '#e8649a', '#fff'], [59, '#37b6a2', '#16213e'], [62, '#f0b94a', '#8d2f3c']].forEach(([x, c, d]) => { px(b, '#16213e', x * T, 11 * T + 3, 20, 22); px(b, c, x * T + 2, 11 * T + 5, 16, 18); px(b, d, x * T + 5, 11 * T + 9, 10, 3); px(b, d, x * T + 5, 11 * T + 15, 6, 3); });
// quadros que abrem com um toque: lousa, mural, ideias, métricas e pedidos de criativos
const PONTOS = [['lousa', 'casa', 14, 1, 6, 2]];
function quadro(tipo, area, x, y, w) {
  PONTOS.push([tipo, area, x, y, w, 2]); const X = x * T, Y = y * T + 3, L = w * T, R = (c, a, d, e, f) => px(b, c, X + a, Y + d, e, f);
  R('#5d6885', 0, 0, L, 25); R(tipo === 'metricas' ? '#16213e' : tipo === 'mural' ? '#c99a62' : '#fff', 2, 2, L - 4, 21);
  if (tipo === 'lousa') { R('#d9534f', 8, 6, 22, 2); R('#3f6fb5', 8, 11, 34, 2); R('#3c9a63', 8, 16, 16, 2); [4, 9, 6, 13].forEach((n, i) => R('#3f6fb5', L - 36 + i * 7, 20 - n, 5, n)); }
  else if (tipo === 'treino') { R('#16213e', 2, 2, L - 4, 21); R('#e24a4a', 7, 6, 5, 5); R('#fff', 16, 7, 24, 3); for (let i = 0; i < 11; i++) R('#6ff2ff', 7 + i * 6, 19 - (i * 5 % 7), 3, 2 + (i * 5 % 7)); }
  else if (tipo === 'prato') { R('#2b3a2f', 2, 2, L - 4, 21); R('#f7f1e3', 8, 6, 34, 2); [0, 1, 2].forEach(i => { R('#f0b94a', 8, 11 + i * 4, 4, 2); R('#cdeeb8', 15, 11 + i * 4, 30 - i * 6, 2); }); R('#fff', L - 30, 8, 18, 10); R('#e24a4a', L - 26, 10, 6, 6); R('#57c97b', L - 19, 11, 5, 5); }
  else if (tipo === 'jogos') { R('#16213e', 2, 2, L - 4, 21); ['#e24a4a', '#6ff2ff', '#f0b94a', '#57c97b', '#e8649a'].forEach((c, i) => { R(c, 8 + i * 18, 6 + i % 2 * 3, 10, 10); R('#16213e', 11 + i * 18, 9 + i % 2 * 3, 4, 4); }); }
  else if (tipo === 'papo') { R('#16213e', 2, 2, L - 4, 21); R('#fff', 8, 5, 30, 9); R('#fff', 12, 14, 4, 3); R('#f0b94a', 46, 9, 34, 9); R('#f0b94a', 72, 18, 4, 3); }
  else if (tipo === 'metricas') { [5, 9, 7, 12, 10, 15].forEach((n, i) => R(i === 5 ? '#f0b94a' : '#6f97d3', 8 + i * 9, 20 - n, 6, n)); R('#57c97b', L - 24, 6, 16, 3); R('#8fa3d1', L - 24, 12, 12, 2); R('#8fa3d1', L - 24, 16, 14, 2); }
  else for (let i = 0; i < (L - 10) / 12; i++) { const c = ['#fbe38a', '#f5b8c8', '#b9e3f2', '#cdeeb8'][(i + x) % 4]; R(c, 5 + i * 12, 4 + (i % 3), 9, 8); R('rgba(16,24,48,.35)', 7 + i * 12, 7 + (i % 3), 5, 1); if (i % 2) { R(['#f5b8c8', '#fbe38a'][i % 4 >> 1], 5 + i * 12, 14, 9, 7); R('rgba(16,24,48,.35)', 7 + i * 12, 17, 5, 1); } }
}
quadro('lousa', 'visitas', 6, 34, 7); quadro('ideias', 'visitas', 32, 34, 7); quadro('mural', 'visitas', 25, 46, 8);
quadro('lousa', 'mktext', 54, 34, 6); quadro('ideias', 'mktext', 63, 34, 6); quadro('metricas', 'mktext', 72, 34, 4); quadro('mural', 'mktext', 52, 46, 5); quadro('criativos', 'mktext', 60, 46, 5);
quadro('tarefas', 'vini', 118, 2, 7); quadro('treino', 'vini', 119, 15, 6); quadro('lousa', 'brain', 132, 15, 5); quadro('mural', 'vini', 141, 15, 6); quadro('mural', 'onyx', 86, 34, 3); quadro('mural', 'teclasom', 112, 39, 3);
quadro('lousa', 'vini', 108, 15, 5); quadro('lousa', 'marketing', 81, 1, 5); quadro('ideias', 'marketing', 81, 20, 5); quadro('lousa', 'organistas', 159, 2, 8); quadro('ideias', 'organistas', 185, 2, 8); quadro('mural', 'organistas', 165, 16, 8); quadro('lousa', 'onyx', 80, 52, 5); quadro('ideias', 'onyx', 97, 52, 5); quadro('lousa', 'teclasom', 126, 45, 5); quadro('ideias', 'teclasom', 142, 45, 4);
quadro('prato', 'almoco', 16, 64, 9); quadro('jogos', 'almoco', 58, 64, 8); quadro('papo', 'almoco', 59, 77, 6);
// instrumentos na parede
function guitar(x, y, col, hi) { px(b, '#5b3a1e', x + 4, y, 2, 12); px(b, '#2b1c10', x + 3, y, 4, 3); px(b, col, x + 1, y + 11, 8, 5); px(b, col, x, y + 15, 10, 7); px(b, hi, x + 1, y + 16, 2, 5); px(b, '#1b120a', x + 4, y + 15, 2, 2); }
[['#c8652b', '#e68a4f'], ['#b5322f', '#d95a55'], ['#e0a640', '#f4c871'], ['#26324f', '#4a5a82'], ['#7c3f1d', '#a55f33'], ['#2f8f83', '#57b8ab']].forEach((g, i) => guitar(27 * T + 6 + i * 28, 11 * T + 2, ...g));
// telão da meta
const TV = { x: 17, y: 11, w: 6 };
px(b, '#0e1530', TV.x * T, TV.y * T + 1, TV.w * T, 27); px(b, '#f0b94a', TV.x * T, TV.y * T + 1, TV.w * T, 2);

// ---------- móveis ----------
const objs = [];
function obj(x, y, w, h, draw, o = {}) {
  const up = o.up || 0, c = mk(w * T, h * T + up), g = c.getContext('2d');
  draw(g, w * T, h * T + up);
  objs.push({ x: x * T, y: y * T - up, c, base: (y + h) * T - (o.lift || 0), kind: o.kind, bx: x, by: y, bw: w, bh: h });
  if (o.solid !== false) block(x, y, w, h);
}
const shadow = (g, w, h) => px(g, 'rgba(16,24,48,.2)', 1, h - 3, w - 2, 3);
function desk(x, y, o = {}) {
  const top = o.top || '#fdfdfd', leg = o.leg || '#3a4564', front = o.front || '#cfd7e8';
  obj(x - 1, y + 1, 3, 1, (g, w, h) => {
    shadow(g, w, h); px(g, leg, 2, h - 8, 3, 7); px(g, leg, w - 5, h - 8, 3, 7);
    px(g, front, 0, 14, w, 7); px(g, top, 0, 7, w, 8); px(g, 'rgba(16,24,48,.12)', 0, 14, w, 1);
    px(g, '#27314f', 4, 0, 13, 9); px(g, '#46557f', 5, 1, 11, 6); px(g, '#27314f', 9, 9, 3, 2);
    px(g, o.item || '#e8649a', 36, 5, 5, 5); px(g, '#f0b94a', 42, 8, 3, 2); px(g, '#e8edf7', 30, 10, 5, 3);
  }, { up: 6 });
}
function plant(x, y, pot = '#c8652b') {
  obj(x, y, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, pot, 4, h - 9, 8, 8); px(g, 'rgba(0,0,0,.2)', 4, h - 9, 8, 2); ['#2f8f4e', '#3fae62', '#57c97b'].forEach((c, i) => { px(g, c, 2 + i * 2, 4 + i, 12 - i * 4, 11 - i); px(g, c, 5 + i, 0 + i * 2, 5 - i, 8); }); px(g, '#2f8f4e', 0, 7, 3, 3); px(g, '#2f8f4e', 13, 6, 3, 3); }, { up: 8 });
}
function tree(x, y) { obj(x, y, 2, 2, (g, w, h) => { px(g, 'rgba(16,24,48,.18)', 4, h - 4, 24, 4); px(g, '#8a5a34', 13, h - 14, 6, 12); ['#3d9150', '#54ad62', '#74c97a'].forEach((c, i) => { px(g, c, 3 + i * 3, 6 + i * 2, 26 - i * 7, 22 - i * 6); px(g, c, 7 + i * 2, 2 + i * 2, 17 - i * 4, 28 - i * 7); }); }, { up: 8 }); }
function chair(x, y, c = '#3a4564') { obj(x, y, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, c, 3, 4, 10, 7); px(g, 'rgba(255,255,255,.18)', 3, 4, 10, 2); px(g, '#232c47', 4, 11, 2, 4); px(g, '#232c47', 10, 11, 2, 4); }, { solid: false, lift: 10 }); }
function sofa(x, y, w, c, hi) { obj(x, y, w, 1, (g, W2, h) => { shadow(g, W2, h); px(g, c, 0, 2, W2, h - 4); px(g, hi, 2, 2, W2 - 4, 6); for (let i = 0; i < w; i++) px(g, hi, 4 + i * T, 11, 11, 6); px(g, c, 0, 8, 3, h - 10); px(g, c, W2 - 3, 8, 3, h - 10); }, { up: 6 }); }

[[0, 1], [0, 6], [0, 12], [0, 18], [0, 23], [42, 3], [45, 6], [42, 10], [45, 13], [42, 21], [46, 23]].forEach(p => { tree(...p); usa(p[0] - 1, p[1] - 1, 4, 4); });
for (let i = 0; i < 1400; i++) { const x = Math.floor(rnd(i, 21) * (W - 2)), y = 1 + Math.floor(rnd(i, 43) * (H - 3)); let ok = true; for (let j = y - 1; j < y + 3; j++) for (let k = x - 1; k < x + 3; k++) if (uso[j] && uso[j][k]) ok = false; if (ok) { tree(x, y); usa(x - 1, y - 1, 5, 5); } }
// sala do facilitador: mesa de direção, estante, sofá
obj(110, 7, 5, 1, (g, w, h) => { shadow(g, w, h); px(g, '#5f3817', 3, h - 8, 5, 7); px(g, '#5f3817', w - 8, h - 8, 5, 7); px(g, '#8f5828', 0, 14, w, 8); px(g, '#f0b94a', 0, 20, w, 1); px(g, '#b9793f', 0, 6, w, 9); px(g, '#d39a5c', 2, 7, w - 4, 2); px(g, '#27314f', 8, 0, 15, 10); px(g, '#46557f', 9, 1, 13, 7); px(g, '#fff', 52, 8, 9, 5); px(g, '#f0b94a', 66, 4, 5, 6); px(g, '#3fae62', 72, 3, 6, 5); }, { up: 6 });
[111, 113].forEach(x => { obj(x, 10, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#8d2f3c', 3, 4, 10, 7); px(g, 'rgba(255,255,255,.18)', 3, 4, 10, 2); px(g, '#232c47', 4, 11, 2, 4); px(g, '#232c47', 10, 11, 2, 4); }, { solid: false, lift: 10 }); });
const estante = (x, y) => obj(x, y, 1, 2, (g, w, h) => { shadow(g, w, h); px(g, '#7a4a22', 0, 0, w, h - 2); for (let r = 0; r < 3; r++) { px(g, '#4e2d12', 2, 3 + r * 12, w - 4, 9); ['#d9534f', '#f0b94a', '#3f6fb5', '#3c9a63'].forEach((c, i) => px(g, c, 3 + i * 3, 4 + r * 12, 2, 8)); } }, { up: 8 });
estante(108, 6); estante(108, 9);
// área das tarefas: balcão com notebook e sofá
obj(120, 7, 3, 1, (g, w, h) => { shadow(g, w, h); px(g, '#fff', 0, 5, w, 8); px(g, '#cfd7e8', 0, 12, w, h - 14); px(g, '#27314f', 17, 0, 14, 9); px(g, '#8fb7ff', 18, 1, 12, 6); px(g, '#fbe38a', 4, 6, 7, 5); px(g, '#f5b8c8', 37, 6, 7, 5); }, { up: 6 });
// mesa da sala antiga
desk(7, 4, { top: '#b9793f', front: '#8f5828', leg: '#5f3817', item: '#f0b94a' });
chair(6, 7, '#8d2f3c'); chair(8, 7, '#8d2f3c'); plant(3, 3); plant(11, 8, '#16213e');
obj(3, 6, 1, 2, (g, w, h) => { shadow(g, w, h); px(g, '#7a4a22', 0, 0, w, h - 2); for (let r = 0; r < 3; r++) { px(g, '#4e2d12', 2, 3 + r * 12, w - 4, 9); ['#d9534f', '#f0b94a', '#3f6fb5', '#3c9a63'].forEach((c, i) => px(g, c, 3 + i * 3, 4 + r * 12, 2, 8)); } }, { up: 8 });
// reunião
obj(15, 5, 4, 2, (g, w, h) => { shadow(g, w, h); px(g, '#8f5828', 2, 6, w - 4, h - 9); px(g, '#c88a4c', 0, 4, w, h - 14); px(g, '#dba063', 3, 5, w - 6, 3); px(g, '#fff', 12, 12, 9, 6); px(g, '#fff', 40, 9, 9, 6); px(g, '#3f6fb5', 28, 12, 5, 5); });
const fila = (x, n, a, c) => [a, c].flatMap(y => Array.from({ length: n }, (_, i) => [x + i, y]));
const REUNIAO = { casa: fila(15, 4, 4, 7), visitas: fila(7, 5, 38, 41), mktext: fila(54, 3, 38, 41), vini: fila(109, 4, 20, 23), brain: fila(131, 4, 20, 23), marketing: fila(82, 3, 5, 8), organistas: fila(161, 5, 7, 10), onyx: fila(82, 4, 55, 58), teclasom: fila(127, 4, 49, 52) }; REUNIAO.casa.forEach(p => chair(...p, '#3f6fb5')); plant(20, 3); plant(13, 9, '#37b6a2');
// estúdio
obj(27, 6, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#12182c', 7, 12, 2, 12); px(g, '#12182c', 3, 20, 2, 6); px(g, '#12182c', 11, 20, 2, 6); px(g, '#2a3350', 3, 4, 11, 9); px(g, '#8fb7ff', 6, 6, 5, 5); px(g, '#e24a4a', 12, 2, 2, 2); }, { up: 12 });
[24, 30].forEach(x => obj(x, 4, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#12182c', 7, 12, 2, h - 14); px(g, '#12182c', 4, h - 4, 8, 2); px(g, '#fff4c9', 2, 2, 12, 11); px(g, '#12182c', 1, 1, 14, 1); px(g, '#12182c', 1, 13, 14, 1); }, { up: 18 }));
sofa(22, 8, 2, '#e8649a', '#f48db5'); plant(30, 8, '#37b6a2');
obj(28, 8, 2, 1, (g, w, h) => { shadow(g, w, h); px(g, '#27314f', 0, 4, w, h - 6); px(g, '#8fb7ff', 3, 0, 12, 8); px(g, '#f0b94a', 20, 6, 8, 3); px(g, '#e24a4a', 20, 11, 3, 3); }, { up: 4 });
// café
obj(32, 3, 4, 1, (g, w, h) => { px(g, '#fff', 0, 6, w, 6); px(g, '#8a5a34', 0, 12, w, h - 12); for (let i = 0; i < 4; i++) px(g, '#6f4525', i * T + 2, 14, 12, 8); px(g, '#27314f', 6, 0, 11, 9); px(g, '#e24a4a', 9, 3, 3, 2); px(g, '#7a4ad0', 24, 3, 5, 5); px(g, '#37b6a2', 33, 3, 5, 5); px(g, '#57c97b', 50, 0, 8, 7); }, { up: 8 });
obj(37, 3, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#e9eef8', 1, 0, 14, h - 2); px(g, '#b5c1da', 1, 12, 14, 1); px(g, '#7585a8', 12, 4, 1, 5); px(g, '#7585a8', 12, 15, 1, 6); }, { up: 14 });
obj(35, 6, 2, 2, (g, w, h) => { shadow(g, w, h); px(g, '#8f5828', 13, 14, 6, 14); px(g, '#c88a4c', 2, 4, w - 4, 16); px(g, '#dba063', 5, 5, w - 10, 3); px(g, '#fff', 8, 9, 5, 5); px(g, '#5b3a1e', 9, 10, 3, 2); px(g, '#e8649a', 20, 10, 5, 5); });
chair(34, 6, '#e2883b'); chair(37, 7, '#e2883b'); sofa(32, 9, 3, '#2f8f83', '#57b8ab'); plant(40, 3, '#8d2f3c');
// mesas
const seats = [
  { id: 'gestor', n: 'Sala do facilitador Vini', x: 112, y: 6 }, { id: 'recep', n: 'Recepção do Vini', x: 7, y: 4, junta: true, fixa: true }, { id: 'v1', n: 'Casa da Orquestra 1', x: 22, y: 15 }, { id: 'v2', n: 'Casa da Orquestra 2', x: 27, y: 15 }, { id: 'v3', n: 'Casa da Orquestra 3', x: 32, y: 15 }, { id: 'v4', n: 'Casa da Orquestra 4', x: 37, y: 15 }, { id: 'e1', n: 'Estoque', x: 11, y: 18 },
  { id: 'm1', n: 'Marketing 1', x: 52, y: 17 }, { id: 'm2', n: 'Marketing 2', x: 57, y: 17 }, { id: 'm3', n: 'Marketing 3', x: 62, y: 17 }, { id: 'm4', n: 'Marketing 4', x: 52, y: 22 }, { id: 'm5', n: 'Marketing 5', x: 57, y: 22 },
  { id: 'o1', n: 'Organistas, ponta da mesa', x: 161, y: 23, junta: true, dir: 'right' }, ...[163, 167, 171, 175].flatMap((x, i) => [{ id: 'o' + (i + 2), n: 'Organistas ' + (i + 2), x, y: 22, junta: true }, { id: 'o' + (i + 6), n: 'Organistas ' + (i + 6), x, y: 25, junta: true, dir: 'up' }]), { id: 'f1', n: 'Financeiro 1', x: 64, y: 5 }, { id: 'f2', n: 'Financeiro 2', x: 69, y: 5 }, { id: 'f3', n: 'Financeiro 3', x: 73, y: 5 }, { id: 'd1', n: 'Fundadores 1', x: 52, y: 5 }, { id: 'd2', n: 'Fundadores 2', x: 57, y: 5 },
  { id: 't1', n: 'Teclasom 1', x: 112, y: 46 }, { id: 't2', n: 'Teclasom 2', x: 119, y: 46 }, { id: 't3', n: 'Teclasom 3', x: 112, y: 49 }, { id: 't4', n: 'Teclasom 4', x: 119, y: 49 }, { id: 'x1', n: 'Onix 1', x: 88, y: 37 }, { id: 'x2', n: 'Onix 2', x: 94, y: 37 },
  { id: 'k1', n: 'Marketing externo 1', x: 57, y: 50 }, { id: 'k2', n: 'Marketing externo 2', x: 62, y: 50 }, { id: 'k3', n: 'Marketing externo 3', x: 67, y: 50 }, { id: 'k4', n: 'Marketing externo 4', x: 72, y: 50 }];
const ITEM = ['#f0b94a', '#57c97b', '#7a4ad0', '#e24a4a', '#37b6a2'], MAD = { top: '#c88a4c', front: '#9b6330', leg: '#5f3817' };
// mesa gigante das organistas: quatro de cada lado
obj(162, 23, 16, 2, (g, w, h) => {
  shadow(g, w, h); [3, w / 2 - 2, w - 7].forEach(x => px(g, '#5f3817', x, h - 8, 4, 7)); px(g, '#9b6330', 0, h - 12, w, 6); px(g, '#c88a4c', 0, 5, w, h - 17); px(g, '#dba063', 2, 6, w - 4, 2); px(g, '#c22f34', 4, 14, w - 8, 5); px(g, '#f0b94a', 4, 14, w - 8, 1); px(g, '#f0b94a', 4, 18, w - 8, 1);
  [1, 5, 9, 13].forEach((c, i) => { const x = c * T; px(g, '#27314f', x + 1, 0, 13, 9); px(g, '#46557f', x + 2, 1, 11, 6); px(g, '#27314f', x + 2, 20, 13, 4); px(g, '#8fb7ff', x + 3, 19, 11, 3); px(g, ITEM[i], x + 18, 8, 4, 4); px(g, '#fff', x - 8, 20, 6, 4); });
  [52, 116, 180].forEach(x => { px(g, '#3fae62', x, 8, 8, 5); px(g, '#e8649a', x + 1, 6, 3, 3); px(g, '#fff', x + 5, 7, 3, 3); px(g, '#f7f1e3', x + 2, 12, 4, 4); });
}, { up: 6 });
seats.slice(1).forEach((s, i) => s.junta || desk(s.x, s.y, { item: ITEM[i % 5], ...(/^[vdot]/.test(s.id) ? MAD : {}) }));
// estoque: prateleiras, caixas e carrinho
function shelf(x, y) { obj(x, y, 3, 1, (g, w, h) => { shadow(g, w, h); px(g, '#3a4564', 0, 0, 2, h - 2); px(g, '#3a4564', w - 2, 0, 2, h - 2); [12, 25].forEach((yy, r) => { px(g, '#56638a', 0, yy, w, 2); ['#c99356', '#b9793f', '#d9a868'].forEach((c, i) => { px(g, c, 4 + i * 14, yy - 10 + (i + r) % 2 * 2, 12, 10 - (i + r) % 2 * 2); px(g, '#f2e3c0', 9 + i * 14, yy - 10 + (i + r) % 2 * 2, 2, 5); }); }); }, { up: 14 }); }
shelf(4, 22); shelf(8, 22); shelf(4, 25); shelf(8, 25);
obj(4, 17, 2, 2, (g, w, h) => { shadow(g, w, h); px(g, '#b9793f', 1, 14, 18, 19); px(g, '#f2e3c0', 8, 14, 4, 19); px(g, '#d9a868', 17, 20, 14, 13); px(g, '#f2e3c0', 22, 20, 3, 13); px(g, '#c99356', 5, 2, 14, 12); px(g, '#f2e3c0', 10, 2, 3, 12); }, { up: 4 });
obj(14, 24, 2, 1, (g, w, h) => { shadow(g, w, h); px(g, '#e24a4a', 2, 11, 24, 3); px(g, '#e24a4a', 26, 0, 2, 14); px(g, '#12182c', 4, 14, 4, 4); px(g, '#12182c', 20, 14, 4, 4); px(g, '#c99356', 5, 2, 14, 9); px(g, '#f2e3c0', 11, 2, 2, 9); }, { up: 4 });
// órgão da Casa das Organistas
obj(202, 5, 4, 2, (g, w, h) => { shadow(g, w, h); for (let i = 0; i < 11; i++) { const k = Math.abs(5 - i) * 2; px(g, '#e7c873', 5 + i * 5, k, 4, 26 - k); px(g, '#fff0b8', 5 + i * 5, k, 1, 26 - k); } px(g, '#7c3f1d', 0, 24, w, 22); px(g, '#a55f33', 2, 26, w - 4, 4); px(g, '#fff', 8, 32, w - 16, 3); px(g, '#fff', 8, 37, w - 16, 3); for (let i = 0; i < 11; i++) { px(g, '#151b33', 11 + i * 4, 32, 1, 2); px(g, '#151b33', 11 + i * 4, 37, 1, 2); } }, { up: 16, kind: 'orgao' });
// cofre do financeiro e sofá dos donos
obj(75, 8, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#56638a', 0, 0, 16, h - 2); px(g, '#7585a8', 2, 2, 12, h - 6); px(g, '#f0b94a', 6, 7, 4, 4); }, { up: 6 });
sofa(70, 24, 3, '#37b6a2', '#6fd0c0'); sofa(50, 9, 2, '#f0b94a', '#ffd98a'); plant(60, 3); plant(60, 8, '#16213e'); plant(62, 3, '#16213e'); plant(62, 8); plant(64, 24, '#f0b94a'); plant(50, 25); plant(75, 14); plant(49, 14, '#37b6a2'); plant(74, 25, '#8d2f3c');
seats.forEach(s => objs.push({ x: s.x * T, y: s.y * T + (s.dir === 'up' ? 5 : -4), base: s.y * T + (s.dir === 'up' ? 15 : 2), c: (() => { const c = mk(16, 18), g = c.getContext('2d'); px(g, '#27314f', 2, 0, 12, 13); px(g, '#3f4d78', 3, 1, 10, 9); return c; })() }));
plant(18, 24, '#16213e'); plant(40, 14); plant(19, 14, '#37b6a2'); plant(3, 14);
const geladeira = (x, y, kind) => obj(x, y, 1, 2, (g, w, h) => { shadow(g, w, h); px(g, '#f4f6fb', 0, 0, w, h - 3); px(g, '#b5c1da', 0, 15, w, 1); ['#d2f0c0', '#fbe38a', '#f5c0b8'].forEach((c, i) => px(g, c, 2 + (i % 2) * 6, 3 + i * 6, 5, 4)); px(g, '#7585a8', 13, 20, 1, 8); }, { up: 8, kind }); geladeira(15, 21, 'geladeira');
// peças que se repetem nas áreas novas
const mesaR = (x, y, w, cor = '#c88a4c') => obj(x, y, w, 2, (g, W2, h) => { shadow(g, W2, h); px(g, shade(cor, .7), 2, 6, W2 - 4, h - 9); px(g, cor, 0, 4, W2, h - 14); px(g, 'rgba(255,255,255,.2)', 3, 5, W2 - 6, 3); for (let i = 0; i < w - 1; i++) px(g, i % 2 ? '#8fb7ff' : '#fff', 10 + i * 17, i % 2 ? 9 : 12, 9, 6); });
const balcao = (x, y) => obj(x, y, 4, 1, (g, w, h) => { px(g, '#fff', 0, 6, w, 6); px(g, '#8a5a34', 0, 12, w, h - 12); for (let i = 0; i < 4; i++) px(g, '#6f4525', i * T + 2, 14, 12, 8); px(g, '#27314f', 6, 0, 11, 9); px(g, '#e24a4a', 9, 3, 3, 2); px(g, '#f0b94a', 24, 3, 5, 5); px(g, '#37b6a2', 33, 3, 5, 5); px(g, '#e8649a', 50, 1, 8, 6); }, { up: 8 });
const redonda = (x, y, cor = '#c88a4c') => obj(x, y, 2, 2, (g, w, h) => { shadow(g, w, h); px(g, shade(cor, .7), 13, 14, 6, 14); px(g, cor, 2, 4, w - 4, 16); px(g, 'rgba(255,255,255,.22)', 5, 5, w - 10, 3); px(g, '#fff', 8, 10, 5, 5); px(g, '#e8649a', 20, 9, 5, 5); });
const puff = (x, y, c) => obj(x, y, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, c, 2, 5, 12, 9); px(g, 'rgba(255,255,255,.28)', 3, 5, 10, 3); }, { solid: false, lift: 10 });
// visitantes: reunião de 10 lugares, café, ideias e recepção
mesaR(7, 39, 5); REUNIAO.visitas.forEach(p => chair(...p, '#e2883b')); plant(3, 36, '#16213e'); plant(16, 36); plant(3, 44, '#37b6a2');
balcao(19, 36); obj(24, 36, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#e9eef8', 1, 0, 14, h - 2); px(g, '#b5c1da', 1, 12, 14, 1); px(g, '#7585a8', 12, 4, 1, 5); }, { up: 14 }); redonda(20, 40); chair(19, 40, '#e2883b'); chair(22, 41, '#e2883b'); sofa(25, 43, 3, '#3f6fb5', '#6f97d3'); plant(28, 36, '#8d2f3c');
redonda(34, 39, '#5db3a7'); puff(33, 39, '#f0b94a'); puff(36, 40, '#e8649a'); puff(34, 41, '#8a5ad6'); puff(35, 38, '#57c97b'); plant(30, 36); plant(40, 36, '#f0b94a'); plant(40, 44, '#16213e');
sofa(5, 50, 3, '#3f6fb5', '#6f97d3'); sofa(10, 50, 3, '#3f6fb5', '#6f97d3'); plant(3, 48); plant(40, 48, '#37b6a2'); plant(3, 53, '#c8652b'); plant(40, 53);
obj(16, 50, 3, 1, (g, w, h) => { shadow(g, w, h); px(g, '#8f5828', 0, 8, w, h - 10); px(g, '#c88a4c', 0, 4, w, 6); px(g, '#fff', 6, 0, 8, 6); px(g, '#f0b94a', 34, 0, 6, 5); }, { up: 4 });
// marketing externo
mesaR(54, 39, 3, '#6f7fd6'); REUNIAO.mktext.forEach(p => chair(...p, '#e07a4f')); plant(51, 36); plant(60, 36, '#16213e'); redonda(65, 39, '#f0b94a'); puff(64, 39, '#4a5cc4'); puff(67, 40, '#37b6a2'); puff(65, 41, '#fff'); plant(62, 44); plant(69, 36, '#16213e');
obj(72, 40, 4, 1, (g, w, h) => { shadow(g, w, h); px(g, '#4a5cc4', 0, 12, w, h - 14); px(g, '#7c8be6', 0, 8, w, 5); [4, 24, 44].forEach(x => { px(g, '#0e1530', x, 0, 15, 10); px(g, '#8fb7ff', x + 1, 1, 13, 7); px(g, '#f0b94a', x + 3, 4, 3, 4); px(g, '#57c97b', x + 8, 2, 3, 6); }); }, { up: 10 }); plant(71, 44, '#f0b94a');
plant(76, 48, '#e07a4f'); plant(76, 53); plant(51, 53, '#4a5cc4'); plant(51, 48);
// piano de cauda
obj(21, 21, 4, 3, (g, w, h) => {
  shadow(g, w, h); px(g, '#0f1426', 4, h - 10, 4, 9); px(g, '#0f1426', w - 10, h - 10, 4, 9); px(g, '#0f1426', 30, h - 16, 4, 8);
  px(g, '#151b33', 0, 12, w, 26); px(g, '#151b33', 6, 2, 34, 12); px(g, '#2a3560', 3, 14, w - 6, 3); px(g, '#2a3560', 9, 4, 28, 3); px(g, '#c99a3e', 10, 19, 40, 2);
  px(g, '#fff', 3, 31, w - 6, 8); for (let i = 0; i < 14; i++) { px(g, '#b9c1d6', 3 + i * 4, 31, 1, 8); if (i % 7 !== 2 && i % 7 !== 6) px(g, '#151b33', 6 + i * 4, 31, 2, 5); }
}, { kind: 'piano' });
obj(22, 24, 2, 1, (g, w, h) => { px(g, '#8d2f3c', 4, 2, 24, 7); px(g, '#151b33', 6, 9, 3, 5); px(g, '#151b33', 23, 9, 3, 5); }, { solid: false, lift: 4 });
// piano vertical, bateria, violoncelo, saxes
obj(27, 21, 2, 1, (g, w, h) => { shadow(g, w, h); px(g, '#7c3f1d', 0, 0, w, h - 3); px(g, '#a55f33', 2, 2, w - 4, 8); px(g, '#fff', 1, 16, w - 2, 5); for (let i = 0; i < 7; i++) px(g, '#151b33', 4 + i * 4, 16, 2, 3); }, { up: 14, kind: 'piano' });
obj(31, 22, 3, 2, (g, w, h) => { shadow(g, w, h); px(g, '#b5322f', 14, 12, 20, 20); px(g, '#f4efe4', 17, 15, 14, 14); px(g, '#d95a55', 4, 14, 12, 9); px(g, '#f4efe4', 4, 12, 12, 3); px(g, '#d95a55', 32, 14, 12, 9); px(g, '#f4efe4', 32, 12, 12, 3); px(g, '#f0c65a', 0, 5, 13, 3); px(g, '#f0c65a', 35, 3, 13, 3); px(g, '#7585a8', 6, 8, 1, 24); px(g, '#7585a8', 41, 6, 1, 26); }, { up: 4, kind: 'bateria' });
obj(30, 24, 1, 1, (g, w, h) => { px(g, '#5b3a1e', 7, 0, 2, 12); px(g, '#a3521f', 3, 11, 10, 7); px(g, '#a3521f', 2, 17, 12, 10); px(g, '#c8742f', 4, 12, 3, 13); px(g, '#2b1c10', 7, 26, 2, 5); }, { up: 16, kind: 'cordas' });
[35, 37, 39].forEach((x, i) => obj(x, i % 2 ? 23 : 22, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#27314f', 4, h - 6, 8, 2); px(g, '#f0c65a', 5, 2, 2, 16); px(g, '#f0c65a', 5, 16, 8, 4); px(g, '#f0c65a', 10, 10, 4, 8); px(g, '#fff0b8', 11, 10, 2, 2); px(g, '#27314f', 3, 1, 3, 2); px(g, '#c99a3e', 8, 6, 1, 1); px(g, '#c99a3e', 8, 10, 1, 1); }, { up: 10, kind: 'sopro' }));

// bateria, violões, guitarras e amplificador da loja de instrumentos populares
function bateria(x, y) { const m = objs.find(o => o.kind === 'bateria'); objs.push({ ...m, x: x * T, y: y * T - 4, base: (y + 2) * T, bx: x, by: y }); block(x, y, 3, 2); }
bateria(90, 40);
[['#b5322f', '#d95a55'], ['#26324f', '#4a5a82'], ['#2f8f83', '#57b8ab']].forEach((g, i) => guitar(93 * T + i * 16, 34 * T + 2, ...g));
const violao = (x, y, c, hi) => obj(x, y, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#5b3a1e', 7, 0, 2, 14); px(g, '#2b1c10', 6, 0, 4, 3); px(g, c, 4, 13, 8, 6); px(g, c, 3, 18, 10, 9); px(g, hi, 4, 19, 2, 7); px(g, '#1b120a', 6, 17, 4, 4); }, { up: 14, kind: 'cordas' });
violao(86, 42, '#c8742f', '#e69a58'); violao(87, 43, '#e0a640', '#f4c871'); violao(95, 42, '#7c3f1d', '#a55f33');
obj(94, 43, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#16161c', 0, 2, 16, h - 4); px(g, '#3a3a46', 2, 8, 12, h - 12); px(g, '#f4b400', 2, 4, 12, 2); }, { up: 4 }); plant(85, 36, '#16161c'); plant(96, 44, '#16161c');
// órgãos, teclados e cordas da loja vinho
{ const o = objs.find(q => q.kind === 'orgao'); objs.push({ ...o, x: 109 * T, y: 43 * T - 16, base: 45 * T, bx: 109, by: 43 }); block(109, 43, 4, 2); }
const teclado = (x, y, c) => obj(x, y, 2, 1, (g, w, h) => { shadow(g, w, h); px(g, '#12182c', 4, 12, 3, 11); px(g, '#12182c', w - 7, 12, 3, 11); px(g, c, 0, 5, w, 9); px(g, '#fff', 2, 9, w - 4, 4); for (let i = 0; i < 7; i++) px(g, '#151b33', 4 + i * 4, 9, 2, 2); px(g, '#57c97b', 4, 6, 4, 2); }, { up: 8, kind: 'piano' });
teclado(117, 43, '#2a2a33'); teclado(120, 43, '#8d2f3c'); teclado(109, 52, '#2a3560'); teclado(112, 52, '#2a2a33');
{ const v = objs.find(q => q.kind === 'cordas'), m = objs.find(q => q.kind === 'sopro'); objs.push({ ...v, x: 123 * T, y: 50 * T - 16, base: 51 * T, bx: 123, by: 50 }, { ...m, x: 121 * T, y: 52 * T - 10, base: 53 * T, bx: 121, by: 52 }); block(123, 50, 1, 1); block(121, 52, 1, 1); }
// ambiente do facilitador: mobília
sofa(120, 9, 3, '#f0b94a', '#ffd98a'); plant(116, 4, '#8d2f3c'); plant(117, 4); plant(125, 4, '#f0b94a'); plant(108, 4, '#16213e');
balcao(128, 5); redonda(133, 5, '#b9793f'); redonda(129, 8, '#b9793f'); [[132, 6, '#8d2f3c'], [135, 6, '#8d2f3c'], [128, 9, '#33508f'], [131, 9, '#33508f']].forEach(p => puff(...p)); plant(136, 4); plant(127, 4, '#8d2f3c');
sofa(139, 5, 3, '#8fb7ff', '#b9d2ff'); sofa(143, 5, 3, '#8fb7ff', '#b9d2ff'); redonda(141, 7, '#d8b27a'); [[139, 9, '#e8649a'], [144, 8, '#f0b94a'], [145, 9, '#37b6a2']].forEach(p => puff(...p)); plant(138, 4); plant(147, 4, '#37b6a2'); plant(142, 4, '#f0b94a'); estante(147, 8);
mesaR(109, 21, 4, '#b9793f'); REUNIAO.vini.forEach(p => chair(...p, '#8d2f3c')); plant(108, 17); plant(113, 17, '#37b6a2'); plant(108, 26, '#f0b94a'); plant(113, 26);
[118, 126].forEach(x => obj(x, 17, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#12182c', 7, 12, 2, h - 14); px(g, '#12182c', 4, h - 4, 8, 2); px(g, '#fff4c9', 2, 2, 12, 11); px(g, '#12182c', 1, 1, 14, 1); px(g, '#12182c', 1, 13, 14, 1); }, { up: 18 }));
obj(121, 19, 1, 1, (g, w, h) => { px(g, '#12182c', 7, 8, 2, h - 10); px(g, '#12182c', 4, h - 3, 8, 2); px(g, '#56638a', 5, 2, 6, 7); px(g, '#aeb9cf', 6, 3, 2, 3); }, { up: 8 });
obj(123, 21, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#12182c', 7, 12, 2, 12); px(g, '#12182c', 3, 20, 2, 6); px(g, '#12182c', 11, 20, 2, 6); px(g, '#2a3350', 3, 4, 11, 9); px(g, '#8fb7ff', 6, 6, 5, 5); px(g, '#e24a4a', 12, 2, 2, 2); }, { up: 12 });
[23, 25].forEach(y => [119, 121, 123, 125].forEach(x => chair(x, y, '#f0b94a')));
mesaR(131, 21, 4, '#f4f6fb'); REUNIAO.brain.forEach((p, i) => chair(...p, ['#e24a4a', '#33508f', '#37b6a2', '#e8649a'][i % 4])); [[128, 25, '#e24a4a'], [130, 26, '#33508f'], [135, 26, '#37b6a2'], [137, 25, '#e8649a']].forEach(p => puff(...p)); plant(128, 17, '#33508f'); plant(137, 17);
sofa(142, 21, 4, '#f0b94a', '#ffd98a'); redonda(143, 23, '#d8b27a'); [[141, 24, '#e8649a'], [146, 24, '#37b6a2']].forEach(p => puff(...p)); plant(147, 17); plant(139, 26, '#f0b94a'); plant(147, 26);
plant(107, 41, '#4d1122'); plant(124, 41, '#4d1122'); plant(107, 53, '#d9a441'); plant(124, 53, '#d9a441');

// salas dos setores: mesa de reunião, café e ideias
mesaR(82, 6, 3); mesaR(161, 8, 5, '#b9793f'); mesaR(82, 56, 4, '#f4b400'); mesaR(127, 50, 4, '#b9793f'); [['marketing', '#f0b94a'], ['organistas', '#f0b94a'], ['onyx', '#f4b400'], ['teclasom', '#d9a441']].forEach(([k, c]) => REUNIAO[k].forEach(p => chair(...p, c)));
balcao(80, 13); redonda(82, 15); puff(84, 15, '#e8649a'); puff(81, 16, '#3f6fb5'); plant(86, 13); balcao(89, 54); redonda(91, 56); puff(90, 57, '#2a2a33'); puff(93, 56, '#f4b400'); plant(89, 59, '#16161c'); balcao(134, 47); redonda(136, 50, '#b9793f'); puff(135, 51, '#8d2f3c'); puff(138, 50, '#d9a441'); plant(134, 53, '#d9a441'); plant(140, 53, '#4d1122');
redonda(82, 23, '#f4f6fb'); puff(81, 24, '#e24a4a'); puff(84, 23, '#37b6a2'); puff(83, 25, '#8a5ad6'); plant(86, 26); redonda(99, 56, '#f4f6fb'); puff(98, 57, '#f4b400'); puff(101, 56, '#37b6a2'); puff(100, 58, '#e8649a'); plant(103, 59); redonda(144, 50, '#f4f6fb'); puff(143, 51, '#f0b94a'); puff(146, 50, '#e8649a'); puff(145, 52, '#8fb7ff'); plant(147, 53); plant(142, 53, '#4d1122');
plant(80, 3); plant(86, 9, '#16213e'); plant(80, 59, '#16161c'); plant(126, 53, '#4d1122'); plant(147, 41); plant(103, 48, '#f4b400');
geladeira(72, 14, 'mural:marketing'); geladeira(183, 19, 'mural:organistas'); geladeira(85, 38, 'mural:onyx'); geladeira(107, 47, 'mural:teclasom');
// cantinho da energia: café (anda mais rápido) e energético (corre), em todos os cafés
const FORCA = { cafe: [1.5, 90], lata: [2, 60] };
const energia = (x, y) => {
  obj(x, y, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#8a5a34', 0, 15, 16, h - 17); px(g, '#27314f', 2, 0, 12, 15); px(g, '#3f4d78', 3, 1, 10, 4); px(g, '#e24a4a', 4, 2, 2, 2); px(g, '#57c97b', 8, 2, 2, 2); px(g, '#0e1530', 4, 7, 8, 7); px(g, '#fff', 6, 10, 4, 4); px(g, '#6f4525', 6, 10, 4, 1); }, { up: 12, kind: 'energia:cafe' });
  obj(x + 1, y, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#16213e', 1, 0, 14, h - 2); px(g, '#f0d03a', 1, 0, 14, 4); px(g, '#16213e', 7, 0, 3, 2); px(g, '#16213e', 5, 2, 3, 2); px(g, '#8fd8ff', 3, 6, 10, h - 11); ['#57c97b', '#e24a4a', '#f0d03a'].forEach((c, i) => [0, 1].forEach(r => { px(g, c, 4 + i * 3, 8 + r * 8, 2, 5); px(g, '#fff', 4 + i * 3, 8 + r * 8, 2, 1); })); }, { up: 12, kind: 'energia:lata' });
};
PONTO_E.forEach(p => energia(...p));
// van de entrega da Casa das Organistas, no fim da estrada
const VAN = [115, 67];
const MINI = { A: [2, 5, 7, 5, 5], C: [3, 4, 4, 4, 3], D: [6, 5, 5, 5, 6], G: [3, 4, 5, 5, 3], I: [7, 2, 2, 2, 7], N: [6, 5, 5, 5, 5], O: [2, 5, 5, 5, 2], R: [6, 5, 6, 5, 5], S: [3, 4, 2, 1, 6], T: [7, 2, 2, 2, 2] };
const escreve = (g, s, x, y, c) => [...s].forEach((k, i) => (MINI[k] || []).forEach((l, r) => [4, 2, 1].forEach((m, q) => { if (l & m) px(g, c, x + i * 4 + q, y + r, 1, 1); })));
obj(112, 63, 6, 3, (g, w, h) => {
  px(g, 'rgba(16,24,48,.25)', 4, h - 4, w - 6, 4); px(g, '#8f1620', 2, 10, 66, 38); px(g, '#c22f34', 2, 6, 66, 38); px(g, '#e0403f', 2, 6, 66, 4); px(g, '#c22f34', 68, 18, 24, 26); px(g, '#8f1620', 68, 40, 26, 8); px(g, '#e0403f', 68, 18, 20, 3);
  px(g, '#16213e', 70, 21, 16, 12); px(g, '#aee3f2', 72, 23, 12, 8); px(g, '#fff', 73, 24, 4, 2); px(g, '#f0d03a', 90, 34, 3, 5); px(g, '#16213e', 70, 37, 5, 2); px(g, '#8f1620', 67, 12, 1, 32);
  px(g, '#fff', 6, 13, 56, 22); escreve(g, 'CASA DAS', 18, 16, '#c22f34'); escreve(g, 'ORGANISTAS', 14, 25, '#16213e'); [0, 1, 2, 3, 4].forEach(i => px(g, '#f0b94a', 20 + i * 6, 37, 3, 3));
  [14, 72].forEach(x => { px(g, '#12182c', x, 41, 13, 11); px(g, '#12182c', x + 2, 39, 9, 15); px(g, '#b5c1da', x + 4, 44, 5, 5); });
}, { up: 10, kind: 'van:entrega' });
const caixaE = (x, y) => obj(x, y, 1, 1, (g, w, h) => { shadow(g, w, h); px(g, '#d9a868', 1, 2, 14, 12); px(g, '#f2e3c0', 6, 2, 3, 12); px(g, '#c99356', 1, 2, 14, 2); }, { up: 2 });
// Casa das Organistas por dentro: letreiro, recepção, área de instrumentos e salas
const letreiro = (g, s, x, y, k, c) => [...s].forEach((q, i) => (MINI[q] || []).forEach((l, r) => [4, 2, 1].forEach((m, n) => { if (l & m) px(g, c, x + (i * 4 + n) * k, y + r * k, k, k); })));
const estrela = (g, x, y, k = 1, c = '#f0b94a') => [8, 8, 127, 62, 28, 54, 34].forEach((l, r) => { for (let n = 0; n < 7; n++) if (l >> n & 1) px(g, c, x + n * k, y + r * k, k, k); });
px(b, '#f0b94a', 163 * T + 8, 32 * T + 1, 14 * T, 28); px(b, '#3a0d16', 163 * T + 10, 32 * T + 3, 14 * T - 4, 24); letreiro(b, 'CASA DAS ORGANISTAS', 163 * T + 45, 32 * T + 5, 2, '#fff'); for (let i = 0; i < 5; i++) estrela(b, 163 * T + 95 + i * 10, 32 * T + 18);
px(b, '#f0b94a', 176 * T, 45 * T + 9, 28 * T, 32); px(b, '#3a0d16', 176 * T + 3, 45 * T + 12, 28 * T - 6, 26); letreiro(b, 'CASA DAS ORGANISTAS', 176 * T + 14, 45 * T + 15, 4, '#fff'); for (let i = 0; i < 5; i++) estrela(b, 176 * T + 326 + i * 23, 45 * T + 18, 2);
for (let i = 0; i < 5; i++) estrela(b, 195 * T + 4 + i * 24, 16 * T + 4, 3);
const clona = (o, x, y) => { objs.push({ ...o, x: o.x + (x - o.bx) * T, y: o.y + (y - o.by) * T, base: o.base + (y - o.by) * T, bx: x, by: y }); block(x, y, o.bw, o.bh); };
{ const org = objs.find(q => q.kind === 'orgao'), cauda = objs.find(q => q.kind === 'piano' && q.bw === 4), arm = objs.find(q => q.kind === 'piano' && q.bx === 27);
  [188, 194, 200, 206].forEach(x => clona(org, x, 20)); [27, 30].forEach((y, r) => [188, 192, 196, 200, 204, 208].forEach((x, i) => teclado(x, y, ['#2a2a33', '#8d2f3c', '#2a3560', '#f4f6fb', '#7c3f1d', '#2f6f5f'][(i + r * 2) % 6])));
  [188, 197, 206].forEach(x => { clona(cauda, x, 33); puff(x + 1, 36, '#8d2f3c'); }); [188, 193, 198, 203, 208].forEach(x => { clona(arm, x, 40); puff(x, 41, '#2a2a33'); }); }
obj(168, 37, 5, 1, (g, w, h) => { shadow(g, w, h); px(g, '#8f1620', 0, 10, w, h - 12); px(g, '#c22f34', 2, 12, w - 4, h - 17); px(g, '#f7f1e3', 0, 5, w, 6); px(g, '#f0b94a', 0, 10, w, 1); for (let i = 0; i < 5; i++) estrela(g, 17 + i * 10, 14); px(g, '#27314f', 5, 0, 13, 8); px(g, '#8fb7ff', 6, 1, 11, 5); px(g, '#57c97b', w - 14, 1, 6, 4); px(g, '#e8649a', w - 13, 0, 4, 3); }, { up: 8 });
[159, 177].forEach((x, i) => { sofa(x, 37, 4, '#c22f34', '#e0605f'); redonda(x + 1, 39, '#b9793f'); puff(x + (i ? 4 : 0), 40, '#8d2f3c'); puff(x + 3, 41, '#fff'); });
balcao(171, 4); redonda(172, 8, '#b9793f'); redonda(177, 9, '#b9793f'); [[171, 9, '#f0b94a'], [174, 8, '#c22f34'], [176, 10, '#c22f34'], [179, 9, '#f0b94a']].forEach(p => puff(...p)); sofa(171, 13, 3, '#f0b94a', '#ffd98a');
redonda(186, 7, '#f4f6fb'); redonda(191, 9, '#f4f6fb'); [[185, 8, '#e24a4a'], [188, 7, '#37b6a2'], [187, 9, '#8a5ad6'], [190, 10, '#3f6fb5'], [193, 9, '#e8649a'], [192, 11, '#57c97b']].forEach(p => puff(...p));
[10, 12].forEach(y => [198, 200, 202, 205, 207, 209].forEach(x => chair(x, y, '#f0b94a'))); sofa(163, 29, 4, '#f0b94a', '#ffd98a'); sofa(173, 29, 4, '#f0b94a', '#ffd98a');
[[157, 4], [168, 4], [157, 14], [168, 14], [170, 14], [181, 14], [183, 4], [194, 4], [183, 14], [194, 14], [196, 4], [212, 4], [196, 14], [212, 14], [157, 18], [184, 22], [157, 30], [184, 30], [157, 34], [184, 34], [157, 43], [184, 43], [166, 43], [174, 43], [186, 18], [212, 18], [186, 43], [212, 43]].forEach(([x, y], i) => plant(x, y, ['#8d2f3c', '#f0b94a', '#fff'][i % 3]));
[[153, 48], [160, 48], [167, 48], [173, 48], [180, 48], [190, 48], [200, 48], [213, 48], [213, 52], [153, 52]].forEach(([x, y]) => plant(x, y, '#c22f34')); sofa(162, 51, 3, '#8f5828', '#c88a4c'); sofa(177, 51, 3, '#8f5828', '#c88a4c');
caixaE(111, 65); caixaE(110, 66); caixaE(110, 64); plant(122, 61); plant(122, 69, '#c22f34');
// almoço: bufê, mesas postas, jogos, bate-papo e descanso
const ASSENTO = new Map(), PRATO = ['#f0b94a', '#57c97b', '#e24a4a', '#c8742f'];
const mesaAl = (x, y, w, cor) => { obj(x, y, w, 2, (g, W2, h) => { shadow(g, W2, h); px(g, shade(cor, .65), 2, 8, W2 - 4, h - 11); px(g, cor, 0, 2, W2, h - 10); px(g, 'rgba(255,255,255,.22)', 2, 3, W2 - 4, 2); for (let i = 0; i < w; i += 2) [5, 14].forEach((yy, r) => { px(g, '#fff', 3 + i * T, yy, 11, 6); px(g, PRATO[(i / 2 + r) % 4], 6 + i * T, yy + 1, 5, 3); px(g, '#8fb7ff', 18 + i * T, yy, 4, 5); }); }); for (let i = 0; i < w; i += w > 8 ? 2 : 1) [[y - 1, 'down'], [y + 2, 'up']].forEach(([yy, d], k) => { chair(x + i, yy, ['#e2883b', '#2f8f83', '#8d2f3c', '#3f6fb5'][(i + k) % 4]); ASSENTO.set(x + i + ',' + yy, d); }); };
[15, 20, 25].forEach(x => { balcao(x, 66); objs[objs.length - 1].kind = 'prato'; }); geladeira(30, 66, 'prato'); mesaAl(16, 71, 24, '#c88a4c'); [77, 83].forEach((y, r) => [15, 22, 29, 36].forEach((x, i) => mesaAl(x, y, 4, (i + r) % 2 ? '#d8b27a' : '#b9793f')));
plant(13, 66, '#8d2f3c'); plant(46, 66, '#37b6a2'); plant(13, 88); plant(46, 88, '#16213e'); plant(42, 78, '#f0b94a'); plant(13, 75, '#f0b94a');
const fliper = (x, c, kind) => obj(x, 66, 2, 1, (g, w, h) => { shadow(g, w, h); px(g, c, 4, 0, 24, h - 2); px(g, shade(c, .7), 4, 22, 24, h - 24); px(g, '#0e1530', 7, 5, 18, 13); px(g, '#6ff2ff', 10, 8, 5, 3); px(g, '#f0b94a', 17, 11, 5, 4); px(g, '#fff', 7, 1, 18, 3); px(g, '#e24a4a', 9, 24, 3, 3); px(g, '#f0b94a', 15, 24, 3, 3); px(g, '#57c97b', 20, 24, 3, 3); }, { up: 18, kind });
fliper(50, '#e8649a', 'jogo:siga'); fliper(54, '#37b6a2', 'jogo:memoria'); fliper(67, '#f0b94a', 'jogo:quatro'); fliper(71, '#8a5ad6', 'jogo:velha');
const tabul = (x, kind, d) => obj(x, 70, 2, 2, (g, w, h) => { shadow(g, w, h); px(g, '#5f3817', 13, 18, 6, 10); px(g, '#c88a4c', 1, 3, w - 2, 18); d(g); }, { kind });
tabul(52, 'jogo:velha', g => { px(g, '#f4f6fb', 8, 5, 16, 14); [13, 18].forEach(x => px(g, '#16213e', x, 5, 1, 14)); [9, 14].forEach(y => px(g, '#16213e', 8, y, 16, 1)); px(g, '#e24a4a', 10, 6, 2, 2); px(g, '#3f6fb5', 15, 11, 2, 2); });
tabul(60, 'jogo:quatro', g => { px(g, '#3f6fb5', 6, 5, 20, 14); for (let i = 0; i < 12; i++) px(g, ['#f0b94a', '#e24a4a', '#dfe6f6'][(i * 7) % 3], 8 + i % 4 * 5, 6 + Math.floor(i / 4) * 4, 3, 3); });
[[51, 70, 'right'], [54, 71, 'left'], [59, 70, 'right'], [62, 71, 'left']].forEach(([x, y, d]) => { puff(x, y, '#f0b94a'); ASSENTO.set(x + ',' + y, d); });
obj(69, 71, 6, 3, (g, w, h) => { shadow(g, w, h); px(g, '#16213e', 6, h - 12, 3, 10); px(g, '#16213e', w - 9, h - 12, 3, 10); px(g, '#2f8f4e', 0, 4, w, h - 14); px(g, '#fff', 0, 4, w, 1); px(g, '#fff', 0, h - 11, w, 1); px(g, '#fff', 0, 20, w, 1); px(g, '#e8edf7', w / 2 - 1, 0, 3, h - 10); px(g, '#e24a4a', 12, 12, 7, 6); px(g, '#f0b94a', w - 24, 24, 4, 4); });
plant(48, 66); plant(80, 66, '#e8649a'); plant(48, 75, '#37b6a2'); plant(80, 75);
sofa(50, 81, 4, '#e2883b', '#f2a866'); sofa(60, 81, 4, '#8d2f3c', '#b04a58'); redonda(51, 83, '#d8b27a'); redonda(61, 83, '#d8b27a'); [[50, 86, '#f0b94a'], [53, 85, '#e8649a'], [56, 84, '#8fb7ff'], [60, 86, '#57c97b'], [63, 85, '#f0b94a'], [56, 87, '#e24a4a'], [58, 86, '#8a5ad6']].forEach(p => puff(...p)); plant(48, 79); plant(66, 79, '#e8649a'); plant(48, 88, '#f0b94a'); plant(66, 88);
const rede = (x, y, c, hi) => obj(x, y, 4, 1, (g, w, h) => { px(g, '#7a4a22', 0, 0, 3, h - 2); px(g, '#7a4a22', w - 3, 0, 3, h - 2); shadow(g, w, h); for (let i = 0; i < w - 6; i++) { const q = Math.round(Math.sin(i / (w - 6) * Math.PI) * 11); px(g, i % 8 < 4 ? c : hi, 3 + i, 4 + q, 1, 8); } }, { up: 10 });
rede(69, 81, '#e8649a', '#fff'); rede(75, 81, '#37b6a2', '#fff'); rede(69, 85, '#f0b94a', '#fff'); rede(75, 85, '#8fb7ff', '#fff'); [[70, 88], [78, 88], [74, 83]].forEach(p => plant(...p)); puff(73, 87, '#8fb7ff');

// ---------- bonequinhos ----------
function shade(hex, k) { return '#' + [1, 3, 5].map(i => Math.max(0, Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k))).toString(16).padStart(2, '0')).join(''); }
const okCol = (c, d) => /^#[0-9a-f]{6}$/i.test(c || '') ? c : d;
const cache = new Map();
// tipos e acessórios que cada pessoa escolhe em Mudar meu personagem
const TIPOS = { gente: 'Pessoa', robo: 'Robô', gato: 'Gato', cachorro: 'Cachorro', coelho: 'Coelho', urso: 'Urso', panda: 'Panda', raposa: 'Raposa', leao: 'Leão', sapo: 'Sapo' };
const ACESS = {
  cab: ['Na cabeça', { coroa: 'Coroa', cartola: 'Cartola', palha: 'Chapéu de palha', natal: 'Gorro de Natal', laco: 'Laço', flor: 'Flor', fone: 'Fone de ouvido' }],
  rosto: ['No rosto', { sol: 'Óculos escuros', bigode: 'Bigode', barba: 'Barba' }],
  pesc: ['No pescoço', { gravata: 'Gravata', borboleta: 'Gravata borboleta', cachecol: 'Cachecol', colar: 'Colar' }],
  costas: ['Nas costas', { capa: 'Capa de herói', violao: 'Violão', mochila: 'Mochila', asas: 'Asas' }]
};
const PELO = { panda: '#f4f4f0', raposa: '#e2772b', leao: '#e5ab4b', sapo: '#58b04f', robo: '#aeb9cf' };
const tem = (o, k) => Object.prototype.hasOwnProperty.call(o, k) ? k : '';
// cabeça de bicho ou de robô, no lugar da cabeça de gente
function bicho(P, tipo, F, dir) {
  const up = dir === 'up', o = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, D = shade(F, .75), rosa = '#f3a9c0', esc = parseInt(F.slice(1, 3), 16) + parseInt(F.slice(3, 5), 16) + parseInt(F.slice(5, 7), 16) < 260, olho = esc ? '#ffe27a' : '#1a1426';
  if (tipo === 'robo') {
    P('#e24a4a', 7, -2, 2, 2); P('#7585a8', 7, 0, 2, 3); P('#7585a8', 1, 6, 2, 4); P('#7585a8', 13, 6, 2, 4); P(F, 3, 3, 10, 10); P('#dfe6f3', 3, 3, 10, 1); P('#7f8cab', 3, 12, 10, 1);
    if (up) { P('#7f8cab', 5, 6, 6, 1); P('#7f8cab', 5, 8, 6, 1); } else { P('#16213e', 4, 5, 8, 4); P('#6ff2ff', 5 + o, 6, 2, 2); P('#6ff2ff', 9 + o, 6, 2, 2); [5, 7, 9].forEach(x => P('#16213e', x + o, 10, 1, 1)); } return;
  }
  if (tipo === 'leao') { P('#9a5526', 0, 2, 16, 11); P('#9a5526', 2, 0, 12, 14); P('#b76a31', 1, 4, 14, 2); }
  if (tipo === 'gato' || tipo === 'raposa') { [[2, 3], [10, 11]].forEach(([x, y], i) => { P(tipo === 'raposa' ? '#3a2416' : F, i ? 12 : 2, -1, 2, 2); P(F, x, 1, 4, 3); if (!up) P(rosa, i ? 11 : 3, 1, 2, 2); }); }
  if (tipo === 'coelho') [4, 9].forEach(x => { P(F, x, -2, 3, 6); if (!up) P(rosa, x + 1, -1, 1, 4); });
  if (tipo === 'urso' || tipo === 'panda' || tipo === 'leao') { const c = tipo === 'panda' ? '#1d1a24' : F; [2, 10].forEach(x => { P(c, x, 1, 4, 4); if (!up && tipo !== 'panda') P(D, x + 1, 2, 2, 2); }); }
  if (tipo === 'sapo') [3, 10].forEach(x => { P(F, x, 0, 4, 4); if (!up) { P('#fff', x + 1, 1, 2, 2); P('#1a1426', x + 1 + (o > 0 ? 1 : 0), 1, 1, 2); } });
  P(F, 3, 3, 10, 10); P(F, 2, 5, 12, 6);
  if (tipo === 'cachorro') { P(D, 1, 4, 3, 7); P(D, 12, 4, 3, 7); }
  if (up) { P(D, 5, 12, 6, 1); return; }
  if (tipo === 'panda') { P('#1d1a24', 4 + o, 6, 3, 4); P('#1d1a24', 9 + o, 6, 3, 4); P('#fff', 5 + o, 7, 1, 2); P('#fff', 10 + o, 7, 1, 2); }
  else if (tipo !== 'sapo') { P(olho, 5 + o, 6, 2, 2); P(olho, 9 + o, 6, 2, 2); }
  if (tipo === 'sapo') { P('#2c6b2a', 4 + o, 9, 8, 1); P(rosa, 3, 8, 1, 1); P(rosa, 12, 8, 1, 1); return; }
  if (tipo === 'raposa') { P('#fff', 2, 9, 3, 2); P('#fff', 11, 9, 3, 2); }
  P('#fbeedd', 5 + o, 9, 6, 3); P(tipo === 'gato' || tipo === 'coelho' ? '#e0708f' : '#1a1426', 7 + o, 9, 2, 1); P('#8a6a55', 7 + o, 11, 2, 1);
  if (tipo === 'gato') { P(D, 1, 9, 2, 1); P(D, 13, 9, 2, 1); }
  if (tipo === 'coelho') P('#fff', 7 + o, 12, 2, 1);
}
function costas(P, k, up) {
  if (k === 'capa') { if (up) { P('#c22f34', 2, 13, 12, 11); P('#97202a', 2, 22, 12, 2); P('#f0b94a', 3, 13, 10, 1); } else { P('#97202a', 0, 14, 16, 10); P('#c22f34', 1, 14, 14, 8); } }
  if (k === 'mochila') { if (up) { P('#2f6f8f', 3, 13, 10, 8); P('#4a95b8', 4, 14, 8, 2); P('#f0b94a', 7, 17, 2, 2); } else { P('#2f6f8f', 2, 13, 12, 7); } }
  if (k === 'violao') { P('#5b3a1e', 13, 3, 2, 11); P('#2b1c10', 12, 1, 4, 3); if (up) { P('#c8652b', 6, 13, 7, 4); P('#c8652b', 4, 16, 9, 6); P('#1b120a', 8, 17, 2, 2); } else P('#c8652b', 0, 17, 4, 5); }
  if (k === 'asas') { const l = up ? [[0, 12], [11, 12]] : [[-2, 12], [13, 12]]; l.forEach(([x, y], i) => { P('#dfe6f6', x, y, 5, 7); P('#fff', x, y, 5, 5); P('#dfe6f6', i ? x + 2 : x, y + 7, 3, 2); }); }
}
function acess(P, a, hair, dir) {
  const up = dir === 'up', o = dir === 'left' ? -1 : dir === 'right' ? 1 : 0, cab = a.cab, r = a.rosto, p = a.pesc, our = '#f0b94a';
  if (p === 'cachecol') { P('#c22f34', 3, 12, 10, 2); P('#f3cfb0', 5, 12, 2, 2); P('#f3cfb0', 9, 12, 2, 2); if (!up) { P('#c22f34', 10, 14, 2, 5); P('#f3cfb0', 10, 17, 2, 1); } }
  if (!up) {
    if (p === 'gravata') { P('#97202a', 7, 13, 2, 2); P('#c22f34', 7, 15, 2, 4); } if (p === 'borboleta') { P('#c22f34', 5, 13, 2, 3); P('#c22f34', 9, 13, 2, 3); P('#97202a', 7, 14, 2, 1); }
    if (p === 'colar') { [[4, 13], [5, 14], [10, 14], [11, 13]].forEach(([x, y]) => P(our, x, y, 1, 1)); P(our, 6, 15, 4, 1); P('#6ff2ff', 7, 16, 2, 2); }
    if (r === 'sol') { P('#11172a', 3, 7, 10, 1); P('#11172a', 4 + o, 7, 3, 3); P('#11172a', 9 + o, 7, 3, 3); P('#5d7fc0', 4 + o, 7, 1, 1); P('#5d7fc0', 9 + o, 7, 1, 1); }
    if (r === 'barba') { P(hair, 3, 10, 10, 3); P(hair, 4, 13, 8, 1); P('#c98d7a', 7 + o, 11, 2, 1); } if (r === 'bigode') { P(hair, 5 + o, 10, 6, 1); P(hair, 4 + o, 11, 2, 1); P(hair, 10 + o, 11, 2, 1); }
  }
  if (cab === 'coroa') { P(our, 3, 0, 10, 3); [3, 7, 11].forEach(x => P(our, x, -2, 2, 2)); P('#c9902a', 3, 2, 10, 1); P('#e24a4a', 7, 0, 2, 1); P('#3f6fb5', 4, 0, 1, 1); P('#3f6fb5', 11, 0, 1, 1); }
  if (cab === 'cartola') { P('#16213e', 4, -2, 8, 5); P('#c22f34', 4, 1, 8, 1); P('#16213e', 1, 3, 14, 1); }
  if (cab === 'palha') { P('#e8c86f', 4, -1, 8, 4); P('#97202a', 4, 2, 8, 1); P('#d9b44f', 0, 3, 16, 1); P('#f2dc95', 5, -1, 4, 1); }
  if (cab === 'natal') { P('#c22f34', 3, 0, 10, 3); P('#c22f34', 5, -2, 8, 2); P('#fff', 12, -2, 3, 3); P('#fff', 2, 2, 12, 2); }
  if (cab === 'laco') { P('#e8649a', 7, -1, 3, 4); P('#e8649a', 12, -1, 3, 4); P('#b83c70', 10, 0, 2, 2); }
  if (cab === 'flor') { P('#fff', 11, 1, 2, 5); P('#fff', 10, 2, 4, 3); P(our, 11, 3, 2, 1); }
  if (cab === 'fone') { P('#27314f', 3, 0, 10, 1); P('#27314f', 1, 1, 2, 5); P('#27314f', 13, 1, 2, 5); P('#e24a4a', 0, 5, 3, 5); P('#e24a4a', 13, 5, 3, 5); }
}
function sprite(a = {}, dir = 'down', step = 0) {
  const skin = okCol(a.skin, '#e8b48c'), hair = okCol(a.hair, '#3a2416'), shirt = okCol(a.shirt, '#3f6fb5'), calca = okCol(a.pants, '#26304d'), st = a.style || 'curto';
  if (a.ghost) {
    if (cache.has('fantasma')) return cache.get('fantasma');
    const c = mk(20, 30), g = c.getContext('2d'); px(g, 'rgba(16,24,48,.2)', 5, 28, 10, 2);
    px(g, '#8f9dc4', 5, 3, 10, 1); px(g, '#8f9dc4', 3, 5, 14, 20); px(g, '#8f9dc4', 4, 4, 12, 1); px(g, '#fff', 5, 4, 10, 2); px(g, '#fff', 4, 6, 12, 17); [4, 8, 12].forEach(x => { px(g, '#8f9dc4', x, 24, 4, 2); px(g, '#fff', x, 22, 3, 3); });
    px(g, '#16213e', 6, 10, 2, 3); px(g, '#16213e', 12, 10, 2, 3); px(g, '#f3a9c0', 5, 14, 2, 1); px(g, '#f3a9c0', 13, 14, 2, 1); px(g, '#16213e', 9, 15, 2, 2); cache.set('fantasma', c); return c;
  }
  const tipo = tem(TIPOS, a.tipo) === 'gente' ? '' : tem(TIPOS, a.tipo), ac = Object.fromEntries(Object.keys(ACESS).map(k => [k, tem(ACESS[k][1], a[k])])), F = PELO[tipo] || hair, mao = tipo ? F : skin;
  const key = [skin, hair, shirt, calca, st, a.glasses, dir, step, tipo, ...Object.values(ac)].join();
  if (cache.has(key)) return cache.get(key);
  const c = mk(20, 30), g = c.getContext('2d'), P = (col, x, y, w, h) => px(g, col, x + 2, y + 2, w, h);
  const dk = shade(skin, .82), sh = shade(shirt, .78), hi = shade(hair, 1.5), up = dir === 'up', side = dir === 'left' || dir === 'right';
  px(g, 'rgba(16,24,48,.28)', 4, 27, 12, 3);
  if (!up) costas(P, ac.costas, false);
  P(calca, 4, 20, 3, 5 - (step === 1 ? 2 : 0)); P(calca, 9, 20, 3, 5 - (step === 2 ? 2 : 0));
  P('#11172a', 4, 24 - (step === 1 ? 2 : 0), 3, 2); P('#11172a', 9, 24 - (step === 2 ? 2 : 0), 3, 2);
  P(shirt, 3, 13, 10, 8); P(sh, 3, 19, 10, 2); P(shirt, 1, 14, 2, 5); P(shirt, 13, 14, 2, 5); P(mao, 1, 18, 2, 2); P(mao, 13, 18, 2, 2);
  if (tipo === 'robo' && !up) { P('#dfe6f3', 5, 15, 6, 3); P('#e24a4a', 6, 16, 1, 1); P('#f0b94a', 8, 16, 1, 1); P('#57c97b', 10, 16, 1, 1); }
  if (ac.costas === 'mochila' && !up) { P('#2f6f8f', 4, 13, 1, 7); P('#2f6f8f', 11, 13, 1, 7); }
  if (tipo) {
    if (up && tipo !== 'robo' && tipo !== 'sapo') P(F, 7, 18, 2, 5);
    if (up) costas(P, ac.costas, true); bicho(P, tipo, F, dir);
    if (a.glasses && !up) { const o = dir === 'left' ? -1 : dir === 'right' ? 1 : 0; [4, 8].forEach(x => { P('#11172a', x + o, 5, 4, 1); P('#11172a', x + o, 8, 4, 1); P('#11172a', x + o, 5, 1, 4); P('#11172a', x + 3 + o, 5, 1, 4); }); }
    acess(P, ac, shade(F, .55), dir); cache.set(key, c); return c;
  }
  if (up) costas(P, ac.costas, true);
  if (st === 'longo' || st === 'coque') P(hair, 2, 6, 12, st === 'longo' ? 10 : 5);
  if (st === 'afro') { P(hair, -1, 0, 18, 12); P(hair, 1, -2, 14, 16); }
  P(skin, 3, 4, 10, 9); P(dk, 4, 12, 8, 1);
  if (!up) {
    const o = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
    if (!(side && dir === 'right')) P('#1a1426', 5 + o, 8, 2, 2); if (!(side && dir === 'left')) P('#1a1426', 9 + o, 8, 2, 2);
    P(shade(skin, .7), 7 + o, 11, 2, 1);
    if (a.glasses) { P('#11172a', 4 + o, 7, 4, 1); P('#11172a', 8 + o, 7, 4, 1); P('#11172a', 4 + o, 10, 4, 1); P('#11172a', 8 + o, 10, 4, 1); P('#11172a', 4 + o, 7, 1, 4); P('#11172a', 11 + o, 7, 1, 4); }
  } else P(hair, 3, 4, 10, 8);
  P(hair, 2, 2, 12, 3); P(hair, 3, 1, 10, 2); P(hair, 2, 4, 2, 4); P(hair, 12, 4, 2, 4); P(hi, 5, 2, 4, 1);
  if (st === 'espetado') { [3, 6, 9, 11].forEach((x, i) => P(hair, x, i % 2 ? -1 : 0, 2, 3)); }
  if (st === 'cacheado') { [2, 5, 8, 11].forEach((x, i) => P(hair, x, i % 2 ? -1 : 0, 3, 3)); P(hair, 1, 3, 2, 4); P(hair, 13, 3, 2, 4); }
  if (st === 'coque') { P(hair, 5, -2, 6, 4); P(hi, 6, -1, 2, 1); }
  if (st === 'longo') { P(hair, 2, 5, 2, 9); P(hair, 12, 5, 2, 9); }
  if (st === 'afro') { P(hair, 2, 1, 12, 4); P(hi, 1, 2, 2, 2); P(hi, 12, 0, 2, 2); }
  if (st === 'bone') { P(shirt, 2, 0, 12, 4); P(sh, dir === 'left' ? 0 : 3, 4, dir === 'down' ? 10 : 12, 1); }
  acess(P, ac, hair, dir); cache.set(key, c); return c;
}

// ---------- mascotes ----------
const MASC = { cao: 'Cachorrinho', gato: 'Gatinho', passaro: 'Passarinho', coelho: 'Coelhinho', dragao: 'Dragãozinho', robo: 'Robozinho', tartaruga: 'Tartaruga', nota: 'Nota musical' };
const pets = new Map();
function mascote(k, esq, passo) {
  if (!tem(MASC, k)) return null; const key = k + (esq ? 1 : 0) + passo; if (pets.has(key)) return pets.get(key);
  const c = mk(16, 16), g = c.getContext('2d'); if (esq) { g.translate(16, 0); g.scale(-1, 1); } const R = (col, x, y, w, h) => px(g, col, x, y, w, h), O = '#1a1426', p = passo ? 1 : 0;
  px(g, 'rgba(16,24,48,.24)', 3, 14, 10, 2);
  if (k === 'cao' || k === 'gato' || k === 'coelho') {
    const F = { cao: '#c98a4b', gato: '#8d97ad', coelho: '#f4f4f0' }[k], D = shade(F, .72);
    R(F, 2, 8, 9, 5); R(D, 3, 13 - p, 2, 2); R(D, 8, 13 - (1 - p), 2, 2); R(F, 8, 4, 7, 6); R(O, 12, 6, 1, 2); R('#e0708f', 14, 8, 1, 1);
    if (k === 'cao') { R(D, 7, 4, 2, 5); R(F, 0, 6 - p, 2, 3); R('#e24a4a', 8, 10, 4, 1); } if (k === 'gato') { R(F, 8, 2, 2, 2); R(F, 13, 2, 2, 2); R(F, 0, 4, 2, 6); R(D, 4, 8, 1, 3); R(D, 6, 8, 1, 3); } if (k === 'coelho') { R(F, 9, 0, 2, 4); R(F, 12, 0, 2, 4); R('#f3a9c0', 10, 1, 1, 3); R('#fff', 0, 9, 3, 3); }
  } else if (k === 'passaro') { const y = p ? -1 : 0; R('#3f9be0', 4, 5 + y, 8, 6); R('#3f9be0', 8, 2 + y, 5, 5); R('#bfe4ff', 8, 8 + y, 4, 3); R('#f0b94a', 13, 4 + y, 3, 2); R(O, 11, 3 + y, 1, 2); R('#2a72ad', 3, p ? 2 : 6, 5, 3); R('#2a72ad', 1, 8 + y, 3, 2); if (!p) { R('#f0b94a', 6, 11, 1, 3); R('#f0b94a', 9, 11, 1, 3); } }
  else if (k === 'dragao') { R('#4fae5a', 3, 7, 8, 6); R('#d6efb0', 6, 9, 5, 4); R('#4fae5a', 8, 3, 7, 6); R('#f0b94a', 8, 1, 1, 2); R('#f0b94a', 11, 1, 1, 2); R(O, 12, 5, 1, 2); R('#e2772b', 1, p ? 3 : 5, 5, 4); R('#4fae5a', 0, 11, 4, 2); R('#37803f', 4, 13 - p, 2, 2); R('#37803f', 8, 13 - (1 - p), 2, 2); }
  else if (k === 'robo') { R('#aeb9cf', 3, 3, 10, 7); R('#16213e', 5, 5, 8, 3); R('#6ff2ff', 7, 6, 1, 1); R('#6ff2ff', 10, 6, 1, 1); R('#e24a4a', 7, 0, 2, 2); R('#7585a8', 7, 2, 2, 1); R('#7585a8', 4, 10, 8, 2); R('#27314f', 3, 12, 4, 3); R('#27314f', 9, 12, 4, 3); R('#aeb9cf', p ? 4 : 5, 13, 1, 1); R('#aeb9cf', p ? 10 : 11, 13, 1, 1); }
  else if (k === 'tartaruga') { R('#7cc169', 11, 7, 4, 4); R(O, 13, 8, 1, 1); R('#3c7a3a', 2, 6, 9, 6); R('#3c7a3a', 4, 4, 5, 2); R('#66a652', 4, 7, 2, 2); R('#66a652', 7, 7, 2, 2); R('#7cc169', 3, 12 + p, 2, 2); R('#7cc169', 8, 13 - p, 2, 2); }
  else { const y = p ? 0 : 1; R('#f0b94a', 3, 9 + y, 6, 4); R('#f0b94a', 8, 2 + y, 2, 9); R('#f0b94a', 8, 1 + y, 6, 3); R('#ffe3a1', 4, 9 + y, 2, 1); R(O, 5, 10 + y, 1, 1); R(O, 7, 10 + y, 1, 1); }
  pets.set(key, c); return c;
}

// ---------- caminho ----------
function path(sx, sy, tx, ty, barra) {
  const tr = barra && !naPraca(sx, sy), free = (x, y) => x >= 0 && y >= 0 && x < W && y < H && !solid[y][x] && !(tr && dentro(x, y, ...PORTAL));
  if (!free(tx, ty)) { let best = null, d = 99; for (let y = ty - 3; y <= ty + 3; y++) for (let x = tx - 3; x <= tx + 3; x++) if (free(x, y)) { const k = Math.hypot(x - tx, y - ty); if (k < d) { d = k; best = [x, y]; } } if (!best) return []; [tx, ty] = best; }
  const prev = new Map([[sy * W + sx, -1]]), q = [[sx, sy]];
  while (q.length) {
    const [x, y] = q.shift(); if (x === tx && y === ty) break;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy, k = ny * W + nx; if (free(nx, ny) && !prev.has(k)) { prev.set(k, y * W + x); q.push([nx, ny]); } }
  }
  let k = ty * W + tx; if (!prev.has(k)) return [];
  const out = []; while (k !== -1) { out.unshift([k % W, Math.floor(k / W)]); k = prev.get(k); } return out.slice(1);
}
const naPraca = (x, y) => dentro(x, y, ...PRACA), fimDe = s => /-reuniao$/.test(s) ? 'reuniao' : /-cafe$|^a-/.test(s) ? 'pausa' : '';
const zoneOf = (x, y) => x < 41 && y >= 3 && y < 10 ? (x < 12 ? '' : x > 12 && x < 21 ? 'reuniao' : x > 21 && x < 31 ? 'gravando' : x > 31 ? 'pausa' : '') : { 'g-reuniao': 'reuniao', 'g-brain': 'reuniao', 'g-cafe': 'pausa', 'g-descanso': 'pausa', 'v-reuniao': 'reuniao', 'k-reuniao': 'reuniao', 'v-cafe': 'pausa' }[lugar(x, y)] || fimDe(lugar(x, y));
const ROOMS = [['Recepção do Vini', 7.5, 9.1], ['Facilitador Vini', 112.5, 9.4], ['Tarefas do Vini', 121.5, 10.6], ['Café do Vini', 133.5, 10.4], ['Descanso', 142.5, 10.4], ['Reunião com o Vini', 111, 25.2], ['Treino de oratória', 122.5, 26.4], ['Brainstorm', 133, 25], ['Mural do Vini', 143.5, 19.4], ['Reunião', 17, 9.1], ['Estúdio', 26.5, 9.1], ['Café', 36.5, 9.1], ['Estoque', 7, 20.6], ['Casa da Orquestra', 29.5, 18.6], ['Palco', 30, 25.6], ['Fundadores', 54.5, 9.1], ['Financeiro', 69, 9.1], ['Marketing', 62, 21.5], ['Casa das Organistas ★★★★★', 171, 27.6], ['Recepção', 170.5, 39.6], ['Órgãos', 199, 23.4], ['Teclados', 199, 32.3], ['Pianos', 199, 38.6], ['Sala de concerto', 204.5, 13.4],
  ['Reunião dos visitantes', 9, 43.5], ['Café e pausa', 23.5, 39], ['Ideias', 36, 43.5], ['Visitantes', 27, 51.2], ['Reunião', 56, 43.5], ['Brainstorm', 66, 43.5], ['Métricas', 74, 43], ['Marketing externo', 64.5, 53], ['Onix', 91, 43.6], ['Teclasom', 117, 52.4],
  ...[['Reunião', 83.5, 9.4], ['Café', 84.5, 18.2], ['Ideias', 85, 26.2], ['Reunião', 163.5, 12.6], ['Café', 178, 12.6], ['Ideias', 189, 13.2], ['Reunião', 84.5, 59.4], ['Café', 92.8, 58.8], ['Ideias', 100.2, 59.4], ['Reunião', 129.5, 53.3], ['Café', 139.3, 49.2], ['Ideias', 144.6, 53.4]], ['Almoço', 44.9, 75], ['Jogos', 64, 74.6], ['Bate-papo', 57.5, 82], ['Descanso', 74, 79.8]];

// cada lugar tem paredes: quem está do outro lado não ouve
const dentro = (x, y, a, b2, c, d) => x >= a && y >= b2 && x < a + c && y < b2 + d;
const area = (x, y) => dentro(x, y, 2, 33, 40, 22) ? 'visitas' : dentro(x, y, 50, 33, 28, 22) ? 'mktext' : dentro(x, y, 84, 33, 14, 13) ? 'onyx' : dentro(x, y, 106, 38, 20, 17) ? 'teclasom' : dentro(x, y, 156, 1, 58, 47) ? 'organistas' : dentro(x, y, 107, 1, 42, 27) ? 'vini' : naPraca(x, y) ? 'almoco' : dentro(x, y, 79, 46, 26, 15) ? 'onyx' : dentro(x, y, 126, 38, 23, 17) ? 'teclasom' : dentro(x, y, 49, 13, 39, 14) || dentro(x, y, 77, 0, 11, 28) ? 'marketing' : '';
const SALINHA = [['marketing-reuniao', [80, 3, 7, 7]], ['marketing-cafe', [80, 13, 7, 6]], ['marketing-ideias', [80, 22, 7, 5]], ['organistas-reuniao', [157, 4, 12, 11]], ['organistas-cafe', [170, 4, 12, 11]], ['organistas-ideias', [183, 4, 12, 11]], ['organistas-concerto', [196, 4, 17, 11]], ['organistas-loja', [186, 18, 27, 26]], ['organistas-recepcao', [157, 34, 28, 10]], ['onyx-reuniao', [80, 54, 8, 6]], ['onyx-cafe', [89, 54, 7, 6]], ['onyx-ideias', [97, 54, 7, 6]], ['teclasom-reuniao', [126, 47, 7, 7]], ['teclasom-cafe', [134, 47, 7, 7]], ['teclasom-ideias', [142, 47, 6, 7]]];
function lugar(x, y) {
  const a = area(x, y), sl = SALINHA.find(s => dentro(x, y, ...s[1])); if (sl) return sl[0]; if (a === 'almoco') return x < 47 ? 'a-almoco' : y < 76 ? 'a-jogos' : x < 67 ? 'a-papo' : 'a-descanso'; if (a === 'visitas') return y > 44 ? 'v-sala' : x < 17 ? 'v-reuniao' : x < 29 ? 'v-cafe' : 'v-ideias'; if (a === 'mktext') return y > 44 ? 'k-sala' : x < 61 ? 'k-reuniao' : x < 70 ? 'k-ideias' : 'k-metricas'; if (a === 'vini') return y < 11 ? (x < 118 ? 'g-mesa' : x < 127 ? 'g-tarefas' : x < 138 ? 'g-cafe' : 'g-descanso') : y < 14 || x > 113 && x < 118 ? 'g-corredor' : x < 114 ? 'g-reuniao' : x < 128 ? 'g-treino' : x < 139 ? 'g-brain' : 'g-mural'; if (a) return a;
  return y >= 28 || x > 76 ? 'caminho' : x < 42 ? (y >= 10 ? 'loja' : x < 12 ? 'livre' : x > 12 && x < 21 ? 'reuniao' : x > 21 && x < 31 ? 'estudio' : 'cafe') : x < 49 ? 'jardim' : y < 10 ? (x < 61 ? 'fundadores' : 'financeiro') : 'marketing';
}
// devolve o nome da sala de reunião em que a cadeira está, ou vazio
const sentado = (x, y) => Object.keys(REUNIAO).find(k => REUNIAO[k].some(c => c[0] === x && c[1] === y)) || '';
const SAIDA = { casa: [16, 9], visitas: [10, 43], mktext: [56, 43], vini: [115, 20], brain: [133, 18], marketing: [77, 7], organistas: [162, 19], onyx: [86, 50], teclasom: [131, 43] };

// ---------- som ----------
let ac; const notes = [];
// o navegador só deixa tocar depois do primeiro toque na página
function acorda(cria) { try { if (!ac && cria) ac = new (window.AudioContext || window.webkitAudioContext)(); if (ac && ac.state !== 'running') ac.resume().catch(() => { }); } catch (e) { } return !!ac && ac.state === 'running'; }
['pointerdown', 'keydown'].forEach(k => addEventListener(k, () => acorda(true), true));
function tone(f, t = 0, d = .5, type = 'triangle') { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), g = ac.createGain(), n = ac.currentTime + t; o.type = type; o.frequency.value = f; g.gain.setValueAtTime(.0001, n); g.gain.exponentialRampToValueAtTime(.16, n + .02); g.gain.exponentialRampToValueAtTime(.0001, n + d); o.connect(g).connect(ac.destination); o.start(n); o.stop(n + d + .05); } catch (e) { } }
const TUNE = { piano: [262, 330, 392, 523], bateria: [90, 140, 90, 180], cordas: [196, 294, 392, 494], sopro: [349, 440, 523, 698], orgao: [262, 349, 440, 523] };
function play(o) { (TUNE[o.kind] || TUNE.piano).forEach((f, i) => tone(f, i * .14, .55, o.kind === 'sopro' ? 'square' : o.kind === 'cordas' ? 'sawtooth' : 'triangle')); for (let i = 0; i < 6; i++) notes.push({ x: o.x + o.c.width / 2 + (rnd(i, o.x) - .5) * 30, y: o.y, t: -i * 8, s: i }); }
function party() { [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * .16, .6)); for (let i = 0; i < 40; i++) notes.push({ x: 20 * T + rnd(i, 5) * 20 * T, y: 25 * T - rnd(i, 7) * 40, t: -i * 3, s: i }); }

// ---------- cena ----------
window.Mapa = {
  seats, sprite, tipos: TIPOS, acess: ACESS, mascotes: MASC, mascote, lugar, area, sentado, cadeiras: REUNIAO, saida: SAIDA, tone, acorda, W, H,
  livre: (x, y) => !!solid[y] && solid[y][x] === false, caminho: path, naPraca, energias: PONTO_E, van: VAN, mini: [170, 36],
  start(box, api) {
    const cv = box.querySelector('canvas'), g = cv.getContext('2d'), lay = box.querySelector('.etiquetas');
    // só a área dos visitantes: a porta fica fechada e o resto do mapa não é desenhado
    const R = api.so ? { x: 2, y: 33, w: 40, h: 22 } : { x: 0, y: 0, w: W, h: H }, cabe = (x, y) => dentro(x, y, R.x, R.y, R.w, R.h);
    porta(41, 50, 1, 2, '#e6cfa8', 1); if (api.so) { solid[50][41] = solid[51][41] = true; cap(41, 50, 1, 2); px(b, '#8a5a34', 41 * T + 3, 50 * T, 10, 2 * T); px(b, '#f0b94a', 41 * T + 5, 51 * T - 2, 3, 4); }
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
    const act = new Map(), keys = new Set(); let z = 2, cx = 0, cy = 0, raf = 0, tick = 0, on = true, zone = '', near = null, dpr = 1, vw = 0, vh = 0;
    const rooms = ROOMS.filter(r => cabe(r[1], r[2])).map(([n, x, y]) => { const e = document.createElement('span'); e.className = 'sala'; e.textContent = n; lay.append(e); return { e, x: x * T, y: y * T }; });
    const tv = document.createElement('div'); tv.className = 'telao'; tv.innerHTML = '<b></b><i><u></u></i><span></span>'; lay.append(tv); tv.hidden = !!api.so;

    function actor(p) {
      let a = act.get(p.id); const seat = seats.find(s => s.id === p.desk) || { x: 37, y: 51 }, s = api.status(p.id);
      const tem = s && Number.isInteger(s.x) && solid[s.y] && solid[s.y][s.x] === false; const tx = tem && Number.isInteger(s.x) && s.x >= 0 && s.x < W ? s.x : seat.x, ty = tem && Number.isInteger(s.y) && s.y >= 0 && s.y < H ? s.y : seat.y;
      if (!a) { a = { x: tx, y: ty, dir: seat.dir && tx === seat.x && ty === seat.y ? seat.dir : 'down', way: [], k: '' }; const e = document.createElement('button'); e.className = 'nome'; e.onclick = () => api.open(p.id); lay.append(e); a.e = e; a.k = tx + ',' + ty; act.set(p.id, a); }
      const k = tx + ',' + ty;
      if (p.id !== api.me() && a.k !== k) { a.k = k; a.way = path(Math.round(a.x), Math.round(a.y), tx, ty); a.vel = a.way.length > 22 ? .3 : a.way.length > 7 ? .22 : .14; if (!a.way.length) { a.x = tx; a.y = ty; } }
      return a;
    }
    function label(p, a) {
      const s = api.status(p.id) || {}, info = api.info(p.id), key = [p.name, s.doing, s.voz, info.label, info.color, p.id === api.me(), near === p.id].join('|');
      if (a.key === key) return; a.key = key; a.e.replaceChildren();
      const d = document.createElement('i'); d.style.background = info.color; const n = document.createElement('b'); n.textContent = p.id === api.me() ? 'Você' : p.name; a.e.append(d, n); if (s.voz) { n.textContent += ' ' + s.voz; }
      if (s.doing) { const t = document.createElement('small'); t.textContent = s.doing; a.e.append(t); }
      a.e.title = p.name + ': ' + info.label; a.e.classList.toggle('eu', p.id === api.me()); a.e.classList.toggle('perto', near === p.id);
    }
    function size() {
      vw = box.clientWidth; vh = box.clientHeight; dpr = Math.min(3, window.devicePixelRatio || 1);
      const fit = Math.max(vw / (R.w * T), vh / (R.h * T)), zb = Math.ceil(Math.max(2, Math.min(3, fit)) * dpr) / dpr, tudo = Math.min(vw / (R.w * T), vh / (R.h * T));
      // zoom: 0 = perto (padrão) ... ZF.length - 1 = o mapa inteiro na tela
      z = zl >= ZF.length - 1 ? tudo : Math.max(tudo, Math.round(zb * ZF[zl] * dpr * 4) / (dpr * 4)); box.classList.toggle('longe', z < zb * .8); box.classList.toggle('bemlonge', z < zb * .4); pinta();
      cv.width = vw * dpr; cv.height = vh * dpr; cv.style.width = vw + 'px'; cv.style.height = vh + 'px';
    }
    // zoom: botões + e -, e o gesto de pinça do trackpad
    const ZF = [1, .7, .5, 0]; let zl = Math.min(ZF.length - 1, Math.max(0, +localStorage.getItem('zoom-mapa') || 0)), pula = false;
    const zm = document.createElement('div'); zm.className = 'zoom'; zm.innerHTML = '<button type="button" class="b s" aria-label="Aproximar">+</button><button type="button" class="b s" aria-label="Afastar e ver mais do mapa">−</button>'; box.append(zm);
    function pinta() { zm.children[0].disabled = zl === 0; zm.children[1].disabled = zl === ZF.length - 1; }
    function zoom(d) { const n = Math.min(ZF.length - 1, Math.max(0, zl + d)); if (n === zl) return; zl = n; localStorage.setItem('zoom-mapa', zl); pan = null; volta.hidden = true; pula = true; size(); }
    zm.children[0].onclick = () => zoom(-1); zm.children[1].onclick = () => zoom(1);
    let ultRoda = 0; const pinca = e => { if (!e.ctrlKey) return; e.preventDefault(); if (Date.now() - ultRoda < 250 || Math.abs(e.deltaY) < 2) return; ultRoda = Date.now(); zoom(e.deltaY > 0 ? 1 : -1); }; box.addEventListener('wheel', pinca, { passive: false });
    const ro = new ResizeObserver(size); ro.observe(box);

    // energia: vale por pouco tempo, só para quem bebeu
    let bebe = null, turbo = null; const frente = o => [[o.bx, o.by + 1], [o.bx, o.by - 1], [o.bx - 1, o.by], [o.bx + 1, o.by]].find(([x, y]) => solid[y] && solid[y][x] === false) || [o.bx, o.by + 1];
    function energiza(a) {
      if (turbo && Date.now() > turbo.ate) { turbo = null; if (api.energia) api.energia('', 0); }
      if (!bebe || !a || a.way.length) return; const [k, o] = bebe; bebe = null; if (Math.hypot(a.x - o.bx, a.y - o.by) > 1.6) return;
      turbo = { m: FORCA[k][0], ate: Date.now() + FORCA[k][1] * 1000 }; [523, 659, 880].forEach((f, i) => tone(f, i * .08, .25)); if (api.energia) api.energia(k, FORCA[k][1]);
    }
    const fora = a => !(api.almoco && api.almoco()) && !naPraca(Math.round(a.x), Math.round(a.y));
    function goTo(x, y) { bebe = null; solta(); const a = act.get(api.me()); if (a && naPraca(x, y) && fora(a)) { if (api.pedeAlmoco) api.pedeAlmoco(); return; } if (a) { if (api.saiu && (Math.round(a.x) !== x || Math.round(a.y) !== y)) api.saiu(Math.round(a.x), Math.round(a.y)); a.way = path(Math.round(a.x), Math.round(a.y), x, y, fora(a)); a.vel = a.way.length > 22 ? .3 : .12; const f = a.way[a.way.length - 1]; if (f && api.anda) api.anda(f[0], f[1]); } }
    function arrive(a) {
      const x = Math.round(a.x), y = Math.round(a.y), me = api.people().find(p => p.id === api.me()); if (!me) return;
      const seat = seats.find(s => s.id === me.desk), zn = seat && seat.x === x && seat.y === y ? 'mesa' : zoneOf(x, y); api.moved(x, y, zn !== zone ? zn : ''); zone = zn;
    }
    // arrastar com o mouse ou o dedo mostra o resto do mapa; andar traz a tela de volta
    let pan = null, seg = null, arrastou = 0;
    const volta = document.createElement('button'); volta.type = 'button'; volta.className = 'b g volta-cam'; volta.textContent = 'Voltar para mim'; volta.hidden = true; volta.onclick = () => solta(); box.append(volta);
    function solta() { pan = null; volta.hidden = true; }
    size();
    const faixa = (v, ini, tam, tela, sobra) => tam + sobra <= tela ? ini + (tam - tela) / 2 : Math.max(ini, Math.min(ini + tam + sobra - tela, v));
    // a sobra embaixo deixa ver o que fica atrás do painel
    function leva(x, y) { const pb = box.querySelector('.painel'), so = pb ? pb.offsetHeight + 80 : 80; pan = { x: faixa(x, R.x * T * z, R.w * T * z, vw, 0), y: faixa(y, R.y * T * z, R.h * T * z, vh, so) }; volta.hidden = false; }
    const pd = e => { if (e.button || !(e.target === cv || lay.contains(e.target))) return; if (seg) { if (e.pointerId !== seg.id) seg.mais = true; return; } seg = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy, foi: false }; };
    const pm = e => { if (!seg || e.pointerId !== seg.id) return; const dx = e.clientX - seg.x, dy = e.clientY - seg.y; if (!seg.foi && Math.hypot(dx, dy) < (e.pointerType === 'mouse' ? 5 : 10)) return; seg.foi = true; box.classList.add('arrasta'); leva(seg.cx - dx, seg.cy - dy); };
    const pu = e => { if (!seg || e.pointerId !== seg.id) return; if (seg.foi) arrastou = Date.now(); seg = null; box.classList.remove('arrasta'); };
    // soltar depois de arrastar não conta como clique
    const naoClica = e => { if (Date.now() - arrastou < 250 && (e.target === cv || lay.contains(e.target))) { arrastou = 0; e.stopPropagation(); e.preventDefault(); } };
    const roda = e => { if (e.ctrlKey || !(e.target === cv || lay.contains(e.target))) return; e.preventDefault(); const k = e.deltaMode ? 24 : 1; leva(cx + (e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX) * k, cy + (e.shiftKey && !e.deltaX ? 0 : e.deltaY) * k); };
    box.addEventListener('pointerdown', pd); addEventListener('pointermove', pm); addEventListener('pointerup', pu); addEventListener('pointercancel', pu); box.addEventListener('click', naoClica, true); box.addEventListener('wheel', roda, { passive: false });

    let last = 0;
    function frame(now = 0) {
      if (!on) return; const dt = Math.min(6, Math.max(.2, (now - last) / 16.7)); last = now; raf = requestAnimationFrame(frame); if (!vw) return; tick++;
      const ppl = api.people(), me = act.get(api.me());
      ppl.forEach(p => {
        const a = actor(p); a.mv = false;
        if (p.id === api.me() && keys.size && !a.way.length) {
          const k = [...keys].pop(), d = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }[k]; a.dir = k;
          const nx = Math.round(a.x) + d[0], ny = Math.round(a.y) + d[1]; if (dentro(nx, ny, ...PORTAL) && fora(a)) { keys.clear(); if (api.pedeAlmoco) api.pedeAlmoco(); } else if (solid[ny] && !solid[ny][nx]) { a.way = [[nx, ny]]; a.vel = .13; if (api.anda) api.anda(nx, ny); }
        }
        if (a.way.length) {
          const [tx, ty] = a.way[0], dx = tx - a.x, dy = ty - a.y, v = Math.min(.95, (a.vel || .12) * dt * (turbo && p.id === api.me() ? turbo.m : 1)); a.mv = true;
          a.dir = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
          if (Math.hypot(dx, dy) <= v) { a.x = tx; a.y = ty; a.way.shift(); if (!a.way.length) { if (p.id === api.me()) { if (!keys.size) arrive(a); a.late = keys.size > 0; } const mz = seats.find(s => s.x === tx && s.y === ty); if (mz) a.dir = mz.dir || 'down'; const as = ASSENTO.get(tx + ',' + ty); if (as) a.dir = as; const sl = sentado(tx, ty); if (sl) a.dir = ty === REUNIAO[sl][0][1] ? 'down' : 'up'; } }
          else { a.x += Math.sign(dx) * Math.min(v, Math.abs(dx)); a.y += Math.sign(dy) * Math.min(v, Math.abs(dy)); }
        } else if (a.late && !keys.size) { a.late = false; arrive(a); }
      });
      act.forEach((a, id) => { if (!ppl.some(p => p.id === id)) { a.e.remove(); act.delete(id); } });
      energiza(me);
      let n2 = null, dd = 2.3; if (me) ppl.forEach(p => { const a = act.get(p.id); if (p.id !== api.me()) { const d = Math.hypot(a.x - me.x, a.y - me.y); if (d < dd) { dd = d; n2 = p.id; } } });
      if (n2 !== near) { near = n2; api.near(near); }
      // câmera
      const x0 = R.x * T * z, y0 = R.y * T * z, mw = R.w * T * z, mh = R.h * T * z, fx = me ? me.x * T * z + 8 * z : mw / 2, fy = me ? me.y * T * z : mh / 2;
      const gx = x0 + (mw <= vw ? (mw - vw) / 2 : Math.max(0, Math.min(mw - vw, fx - x0 - vw / 2))), gy = y0 + (mh <= vh ? (mh - vh) / 2 : Math.max(0, Math.min(mh - vh, fy - y0 - vh / 2)));
      const e = tick < 3 || still || pula ? 1 : .12; pula = false; if (pan) { cx = pan.x; cy = pan.y; } else { cx += (gx - cx) * e; cy += (gy - cy) * e; }
      const ox = Math.round(cx * dpr) / dpr, oy = Math.round(cy * dpr) / dpr;
      g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = api.so ? '#1c294c' : '#8fd07a'; g.fillRect(0, 0, cv.width, cv.height);
      g.setTransform(z * dpr, 0, 0, z * dpr, -ox * dpr, -oy * dpr); g.imageSmoothingEnabled = false; const sx = Math.max(R.x * T, Math.floor(ox / z) - 1), sy = Math.max(R.y * T, Math.floor(oy / z) - 1), sw = Math.min((R.x + R.w) * T - sx, Math.ceil(vw / z) + 3), sh = Math.min((R.y + R.h) * T - sy, Math.ceil(vh / z) + 3); if (sw > 0 && sh > 0) g.drawImage(bg, sx, sy, sw, sh, sx, sy, sw, sh);
      const naTela = o => o.x + o.c.width > sx && o.x < sx + sw && o.y + o.c.height > sy && o.y < sy + sh && (!api.so || cabe(o.x / T, (o.y + o.c.height) / T - 1));
      // aura no chão: quando duas se encostam, a conversa abre
      if (api.aura) ppl.forEach(p => {
        const q = api.aura(p.id); if (!q) return; const a = act.get(p.id), r = (q.r || 1.5) * T + (q.fala && !still ? Math.sin(tick / 9) * 1.5 : 0);
        g.beginPath(); g.arc(a.x * T + 8, a.y * T + 10, r, 0, 7); g.fillStyle = q.cor; g.globalAlpha = q.fala ? .34 : .2; g.fill(); g.globalAlpha = q.fala ? 1 : .75; g.lineWidth = q.fala ? 2 : 1; g.strokeStyle = q.cor; if (q.pede) g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
      });
      if (turbo && me && !still) for (let i = 0; i < 4; i++) { const q = (tick / 14 + i / 4) % 1; g.globalAlpha = 1 - q; g.fillStyle = i % 2 ? '#fff' : '#f0d03a'; g.fillRect(me.x * T + 1 + i * 4, me.y * T + 14 - q * 18, 2, 3); } g.globalAlpha = 1;
      const list = objs.filter(naTela).map(o => ({ base: o.base, o }));
      ppl.forEach(p => { const a = act.get(p.id); if (!cabe(a.x, a.y)) return; list.push({ base: a.y * T + 14, p, a });
        // o mascote vem atrás da pessoa e para do lado dela
        const av = p.avatar || {}; if (!av.masc || p.futuro) return; const [ox2, oy2] = a.mv ? { left: [.9, .1], right: [-.9, .1], up: [0, .9], down: [0, -.8] }[a.dir] : [.95, .3], q = a.pet = a.pet || { x: a.x + ox2, y: a.y + oy2 }, dx = a.x + ox2 - q.x, dy = a.y + oy2 - q.y, d = Math.hypot(dx, dy), v = d > 5 ? 1 : 1 - Math.pow(.88, dt);
        q.x += dx * v; q.y += dy * v; if (Math.abs(dx) > .15) q.esq = dx < 0; q.anda = d > .12; list.push({ base: q.y * T + 13, pet: av.masc, q }); });
      list.sort((m, n) => m.base - n.base);
      list.forEach(i => {
        if (i.o) return g.drawImage(i.o.c, i.o.x, i.o.y);
        if (i.pet) { const m = mascote(i.pet, i.q.esq, !still && Math.floor(tick / (i.q.anda ? 7 : 34)) % 2); if (m) g.drawImage(m, Math.round(i.q.x * T), Math.round(i.q.y * T)); return; }
        const st = api.status(i.p.id) || {}; g.globalAlpha = i.p.futuro ? .85 : !st.vivo && (st.st === 'fora' || st.ausente) ? .6 : 1;
        const step = i.a.mv && !still ? 1 + Math.floor(tick / 8) % 2 : 0, bob = !i.a.mv && !still && Math.floor(tick / 40 + i.p.id.length) % 2 ? 1 : 0;
        const sp = sprite(i.p.avatar, i.a.dir, step), k = i.p.mini ? .8 : 1; g.drawImage(sp, Math.round(i.a.x * T) - 2 + sp.width * (1 - k) / 2, Math.round(i.a.y * T) - 14 + bob + sp.height * (1 - k), sp.width * k, sp.height * k); g.globalAlpha = 1;
      });
      for (let i = notes.length - 1; i >= 0; i--) { const n = notes[i]; n.t++; if (n.t < 0) continue; if (n.t > 110) { notes.splice(i, 1); continue; } const x = n.x + Math.sin(n.t / 12 + n.s) * 6, y = n.y - n.t * .5, c = ['#f0b94a', '#fff', '#e8649a', '#57c97b'][n.s % 4]; g.globalAlpha = 1 - n.t / 110; g.fillStyle = c; g.fillRect(x, y, 4, 3); g.fillRect(x + 3, y - 8, 1, 9); g.fillRect(x + 3, y - 8, 4, 2); g.globalAlpha = 1; }
      // etiquetas
      const put = (el, x, y, anchor) => { el.style.transform = `translate(${Math.round(x * z - ox)}px,${Math.round(y * z - oy)}px) ${anchor}`; };
      rooms.forEach(r => put(r.e, r.x, r.y, 'translate(-50%,-50%)'));
      ppl.forEach(p => { const a = act.get(p.id); a.e.hidden = !cabe(a.x, a.y); label(p, a); put(a.e, a.x * T + 8, a.y * T - 15, 'translate(-50%,-100%)'); a.e.style.zIndex = near === p.id ? 99 : Math.round(a.y); });
      const m = api.meta(); tv.style.width = (TV.w * T - 8) * z + 'px'; tv.style.height = 22 * z + 'px'; tv.style.fontSize = 6.8 * z + 'px'; put(tv, TV.x * T + 4, TV.y * T + 4, '');
      if (tv.dataset.k !== m.key) { tv.dataset.k = m.key; tv.children[0].textContent = m.big; tv.querySelector('u').style.width = m.pct + '%'; tv.children[2].textContent = m.small; }
    }
    cv.onclick = ev => {
      box.focus({ preventScroll: true });
      const r = cv.getBoundingClientRect(), wx = (ev.clientX - r.left + cx) / z, wy = (ev.clientY - r.top + cy) / z;
      const hit = api.people().find(p => { const a = act.get(p.id); return p.id !== api.me() && a && wx > a.x * T - 1 && wx < a.x * T + 17 && wy > a.y * T - 13 && wy < a.y * T + 15; });
      if (hit) return api.open(hit.id); const q = cabe(wx / T, wy / T) && PONTOS.find(([, , x, y, w, h]) => dentro(wx / T, wy / T, x, y, w, h)); if (q && api.ponto) return api.ponto(q[0], q[1]);
      const o = objs.find(o => o.kind && wx > o.x && wx < o.x + o.c.width && wy > o.y && wy < o.y + o.c.height);
      if (o) { if (o.kind === 'geladeira') return api.geladeira(); if (o.kind === 'prato') return api.ponto && api.ponto('prato', 'almoco'); const kk = o.kind.split(':'); if (kk[0] === 'energia') { goTo(...frente(o)); bebe = [kk[1], o]; return; } if (kk[1]) return api.ponto && api.ponto(kk[0], kk[1]); play(o); goTo(o.bx + Math.floor(o.bw / 2), o.by + o.bh); return; }
      goTo(Math.floor(wx / T), Math.floor(wy / T));
    };
    const K = { ArrowLeft: 'left', a: 'left', ArrowRight: 'right', d: 'right', ArrowUp: 'up', w: 'up', ArrowDown: 'down', s: 'down' };
    const typing = e => /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || document.querySelector('dialog[open],#lousa') || e.metaKey || e.ctrlKey;
    const kd = e => { const k = K[e.key]; if (k && !typing(e)) { e.preventDefault(); const a = act.get(api.me()); if (api.saiu && a) api.saiu(Math.round(a.x), Math.round(a.y), true); solta(); keys.add(k); } }, ku = e => keys.delete(K[e.key]), bl = () => keys.clear();
    addEventListener('keydown', kd); addEventListener('keyup', ku); addEventListener('blur', bl);
    frame();
    return { goTo, party, pos(id) { const a = act.get(id); return a && { x: Math.round(a.x), y: Math.round(a.y), indo: a.way.length > 0 }; }, setor(x, y) { goTo(x, y); }, go(id) { const a = act.get(id); if (!a) return false; const x = Math.round(a.x), y = Math.round(a.y), v = [[x, y + 1], [x + 1, y], [x - 1, y], [x, y - 1], [x + 1, y + 1], [x - 1, y + 1]].find(([i, j]) => solid[j] && solid[j][i] === false) || [x, y]; goTo(...v); return true; }, zoom, stop() { on = false; cancelAnimationFrame(raf); ro.disconnect(); removeEventListener('pointermove', pm); removeEventListener('pointerup', pu); removeEventListener('pointercancel', pu); removeEventListener('keydown', kd); removeEventListener('keyup', ku); removeEventListener('blur', bl); } };
  }
};
})();
