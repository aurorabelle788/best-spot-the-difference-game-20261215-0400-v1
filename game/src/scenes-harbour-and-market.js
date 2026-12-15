// Scenes 1 and 3: a harbour at dawn and a lantern-lit market alley.
// Each painter receives the set of difference ids that are "changed" in
// this panel; the left panel passes an empty set, the right passes them all.

import {
  skyWash, disc, ellipse, box, roundBox, triangle, strokeLine, label,
  speckleField, paintCloud, paintBird, paintPerson, paintLamp, paintCrate,
  paintBarrel, paintBunting, paintWindow, vignette,
} from './paint-primitives.js';
import { makeSeededRandom, randomBetween } from './seeded-random-and-palette.js';

export const HARBOUR_DIFFERENCES = [
  { id: 'sail', x: 306, y: 362, r: 48, label: 'the big sail changed colour' },
  { id: 'beam', x: 168, y: 150, r: 48, label: 'the lighthouse beam went out' },
  { id: 'gull', x: 472, y: 116, r: 30, label: 'a gull flew away' },
  { id: 'window', x: 508, y: 296, r: 30, label: 'a cottage window went dark' },
  { id: 'crate', x: 128, y: 500, r: 36, label: 'a crate left the dock' },
  { id: 'barrel', x: 446, y: 522, r: 34, label: 'the painted barrel was swapped' },
];

function paintBoat(ctx, x, y, scale, hull, sailColour, flagColour) {
  strokeLine(ctx, x, y, x, y - 118 * scale, '#4a3226', 4 * scale);
  triangle(ctx, x + 4 * scale, y - 114 * scale, x + 4 * scale, y - 22 * scale, x + 62 * scale, y - 22 * scale, sailColour);
  triangle(ctx, x - 4 * scale, y - 104 * scale, x - 4 * scale, y - 22 * scale, x - 44 * scale, y - 22 * scale, '#f7ead2');
  triangle(ctx, x, y - 118 * scale, x + 26 * scale, y - 110 * scale, x, y - 102 * scale, flagColour);
  ctx.fillStyle = hull; ctx.beginPath();
  ctx.moveTo(x - 58 * scale, y); ctx.lineTo(x + 66 * scale, y);
  ctx.lineTo(x + 44 * scale, y + 26 * scale); ctx.lineTo(x - 36 * scale, y + 26 * scale);
  ctx.closePath(); ctx.fill();
  box(ctx, x - 58 * scale, y - 6 * scale, 124 * scale, 7 * scale, '#f0d9ae');
  ellipse(ctx, x + 4 * scale, y + 36 * scale, 58 * scale, 6 * scale, 'rgba(255,255,255,0.28)');
}

export function paintHarbourDawn(ctx, changed) {
  skyWash(ctx, '#7fb6dd', '#f6c98b', '#f9e3b8');
  disc(ctx, 438, 128, 46, 'rgba(255,190,90,0.35)');
  disc(ctx, 438, 128, 33, '#ffcf7d');
  paintCloud(ctx, 150, 72, 1.0, 'rgba(255,244,224,0.9)');
  paintCloud(ctx, 330, 48, 0.8, 'rgba(255,238,214,0.85)');
  paintCloud(ctx, 520, 196, 0.7, 'rgba(255,240,218,0.8)');
  paintBird(ctx, 250, 110, 1, '#3c4a63'); paintBird(ctx, 292, 92, 0.8, '#3c4a63');
  paintBird(ctx, 392, 168, 0.9, '#3c4a63'); paintBird(ctx, 540, 84, 0.85, '#3c4a63');
  if (!changed.has('gull')) paintBird(ctx, 472, 116, 1.15, '#2f3d55');
  // far headland and shore cottages
  ctx.fillStyle = '#7d9b76'; ctx.beginPath();
  ctx.moveTo(330, 338); ctx.quadraticCurveTo(470, 252, 600, 300); ctx.lineTo(600, 360); ctx.lineTo(330, 360); ctx.fill();
  const cottages = [[452, 292, '#f2e3c2', '#b5522f'], [508, 272, '#f7ead2', '#7a4a8c'], [556, 300, '#eed9b8', '#1f8a8c']];
  for (const [hx, hy, wall, roof] of cottages) {
    box(ctx, hx - 26, hy, 52, 44, wall);
    triangle(ctx, hx - 32, hy + 2, hx + 32, hy + 2, hx, hy - 26, roof);
    box(ctx, hx + 12, hy - 22, 8, 16, '#8d8577');
  }
  paintWindow(ctx, 440, 306, 15, 19, true);
  paintWindow(ctx, 500, 286, 16, 20, !changed.has('window'));
  paintWindow(ctx, 548, 314, 14, 18, true);
  // lighthouse on its rock
  ctx.fillStyle = '#6e6259'; ctx.beginPath();
  ctx.moveTo(18, 368); ctx.lineTo(74, 300); ctx.lineTo(138, 330); ctx.lineTo(158, 368); ctx.closePath(); ctx.fill();
  speckleField(ctx, 41, 60, { x: 24, y: 318, w: 120, h: 44 }, ['#857768', '#5c5148', '#9a8b78']);
  if (!changed.has('beam')) {
    ctx.fillStyle = 'rgba(255,224,140,0.42)'; ctx.beginPath();
    ctx.moveTo(96, 138); ctx.lineTo(258, 104); ctx.lineTo(258, 196); ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 5; i++) {
    const w = 44 - i * 3.4;
    box(ctx, 96 - w / 2, 292 - i * 32, w, 32, i % 2 ? '#e4572e' : '#f7ead2');
  }
  roundBox(ctx, 80, 118, 32, 22, 3, '#33263f');
  disc(ctx, 96, 129, 8, changed.has('beam') ? '#5c5470' : '#ffe28c');
  triangle(ctx, 74, 120, 118, 120, 96, 98, '#b5522f');
  paintWindow(ctx, 89, 196, 14, 18, true);
  // sea
  const sea = ctx.createLinearGradient(0, 352, 0, 600);
  sea.addColorStop(0, '#3d8fa8'); sea.addColorStop(1, '#1d5f7a');
  ctx.fillStyle = sea; ctx.fillRect(0, 352, 600, 248);
  const rand = makeSeededRandom(99);
  for (let i = 0; i < 90; i++) {
    const x = rand() * 600, y = 362 + rand() * 210, w = randomBetween(rand, 12, 42);
    strokeLine(ctx, x, y, x + w, y, i % 3 ? 'rgba(255,255,255,0.30)' : 'rgba(255,205,130,0.5)', 2.2);
  }
  for (let i = 0; i < 16; i++) ellipse(ctx, 438 + randomBetween(rand, -26, 26), 366 + i * 13, randomBetween(rand, 14, 34), 3.4, 'rgba(255,190,100,0.45)');
  paintBoat(ctx, 292, 442, 1.12, '#7a3b2e', changed.has('sail') ? '#1f8a8c' : '#d94f30', '#e8b44a');
  paintBoat(ctx, 478, 416, 0.72, '#2e5f6e', '#f7ead2', '#d95d7b');
  paintBoat(ctx, 168, 398, 0.5, '#5c4632', '#f2c14e', '#1f8a8c');
  disc(ctx, 352, 486, 11, '#e4572e'); box(ctx, 341, 482, 22, 7, '#f7ead2');
  // dock foreground
  box(ctx, 0, 528, 600, 72, '#7d5636');
  for (let x = 0; x < 600; x += 46) strokeLine(ctx, x, 528, x - 14, 600, '#66452a', 3);
  box(ctx, 0, 522, 600, 10, '#96683f');
  paintCrate(ctx, 56, 472, 50, '#a9743f', '#e4572e');
  if (!changed.has('crate')) paintCrate(ctx, 110, 480, 42, '#b9854c', '#f2c14e');
  paintCrate(ctx, 66, 428, 40, '#96683f');
  paintBarrel(ctx, 424, 488, 44, 62, changed.has('barrel') ? '#8a5a34' : '#1f7a8c');
  paintBarrel(ctx, 474, 498, 38, 52, '#8a5a34');
  paintLamp(ctx, 548, 532, 86, true);
  paintPerson(ctx, 238, 540, 74, '#1f8a8c', '#e8b44a');
  paintPerson(ctx, 386, 546, 68, '#b5522f', '#f7ead2');
  strokeLine(ctx, 262, 492, 318, 452, '#4a3226', 2.6);
  paintBunting(ctx, 20, 420, 238, 462, 26, ['#e4572e', '#f2c14e', '#1f8a8c', '#d95d7b']);
  speckleField(ctx, 7, 120, { x: 0, y: 536, w: 600, h: 60 }, ['#66452a', '#96683f', '#b9854c']);
  vignette(ctx, 0.13);
}

export const MARKET_DIFFERENCES = [
  { id: 'sign', x: 118, y: 178, r: 40, label: 'the tea sign was re-lettered' },
  { id: 'clock', x: 300, y: 104, r: 34, label: 'the tower clock jumped an hour' },
  { id: 'lantern', x: 386, y: 150, r: 32, label: 'a lantern went missing' },
  { id: 'rug', x: 82, y: 264, r: 40, label: 'the rug lost its diamond' },
  { id: 'awning', x: 300, y: 292, r: 46, label: 'the awning stripes changed colour' },
  { id: 'flowers', x: 502, y: 240, r: 34, label: 'the window flowers vanished' },
  { id: 'fruit', x: 181, y: 478, r: 42, label: 'apples became oranges' },
  { id: 'hat', x: 352, y: 446, r: 34, label: 'a shopper changed hats' },
  { id: 'cat', x: 478, y: 528, r: 36, label: 'the market cat is a different cat' },
];

function paintStall(ctx, x, y, w, stripeA, stripeB, goods) {
  box(ctx, x, y, w, 12, '#6b4632');
  box(ctx, x + 8, y + 12, 8, 92, '#5a3d2b'); box(ctx, x + w - 16, y + 12, 8, 92, '#5a3d2b');
  for (let i = 0; i < 8; i++) {
    const sx = x - 8 + i * ((w + 16) / 8);
    ctx.fillStyle = i % 2 ? stripeA : stripeB; ctx.beginPath();
    ctx.moveTo(sx, y - 44); ctx.lineTo(sx + (w + 16) / 8, y - 44);
    ctx.lineTo(sx + (w + 16) / 8 + 10, y); ctx.lineTo(sx + 10, y); ctx.closePath(); ctx.fill();
    disc(ctx, sx + 14, y + 2, 8, i % 2 ? stripeA : stripeB);
  }
  box(ctx, x + 4, y + 58, w - 8, 40, '#8a5a34');
  const rand = makeSeededRandom(x + y);
  for (let i = 0; i < 26; i++) {
    disc(ctx, x + 16 + rand() * (w - 32), y + 34 + rand() * 30, randomBetween(rand, 6, 10), goods[i % goods.length]);
  }
}

function paintCat(ctx, x, y, fur) {
  ellipse(ctx, x, y, 24, 17, fur);
  disc(ctx, x - 18, y - 16, 13, fur);
  triangle(ctx, x - 29, y - 24, x - 20, y - 38, x - 15, y - 24, fur);
  triangle(ctx, x - 13, y - 26, x - 4, y - 38, x - 2, y - 23, fur);
  ctx.strokeStyle = fur; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 20, y + 4); ctx.quadraticCurveTo(x + 42, y - 4, x + 38, y - 28); ctx.stroke();
  disc(ctx, x - 22, y - 17, 2, '#2b1d3a'); disc(ctx, x - 13, y - 17, 2, '#2b1d3a');
  strokeLine(ctx, x - 30, y - 10, x - 38, y - 12, 'rgba(43,29,58,0.6)', 1.4);
  strokeLine(ctx, x - 6, y - 10, x + 2, y - 12, 'rgba(43,29,58,0.6)', 1.4);
  ellipse(ctx, x - 8, y + 15, 12, 5, fur); ellipse(ctx, x + 14, y + 15, 12, 5, fur);
}

export function paintMarketAlley(ctx, changed) {
  skyWash(ctx, '#4a3a6e', '#c96f4a', '#f2b880');
  disc(ctx, 300, 66, 30, 'rgba(255,205,130,0.5)');
  // back wall + clock tower
  box(ctx, 168, 150, 264, 300, '#d9a066');
  box(ctx, 258, 44, 84, 210, '#c98a52');
  triangle(ctx, 248, 48, 352, 48, 300, 6, '#5c3a5e');
  disc(ctx, 300, 104, 27, '#f7ead2');
  ctx.strokeStyle = '#4a3550'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(300, 104, 27, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    disc(ctx, 300 + Math.cos(a) * 21, 104 + Math.sin(a) * 21, 1.8, '#4a3550');
  }
  const hourAngle = changed.has('clock') ? -Math.PI / 2 + Math.PI / 3 : -Math.PI / 2;
  strokeLine(ctx, 300, 104, 300 + Math.cos(hourAngle) * 14, 104 + Math.sin(hourAngle) * 14, '#2b1d3a', 4);
  strokeLine(ctx, 300, 104, 316, 112, '#2b1d3a', 3);
  paintWindow(ctx, 204, 196, 30, 42, true); paintWindow(ctx, 368, 196, 30, 42, true);
  paintWindow(ctx, 286, 176, 28, 38, false);
  // side buildings
  box(ctx, 0, 92, 172, 368, '#b5522f'); box(ctx, 428, 92, 172, 368, '#7a4a6e');
  box(ctx, 0, 92, 172, 16, '#8f3f24'); box(ctx, 428, 92, 172, 16, '#5f3854');
  speckleField(ctx, 31, 160, { x: 4, y: 116, w: 164, h: 330 }, ['#a04a2a', '#c2603a', '#8f3f24']);
  speckleField(ctx, 32, 160, { x: 432, y: 116, w: 164, h: 330 }, ['#6e4262', '#87567a', '#5f3854']);
  paintWindow(ctx, 34, 128, 34, 46, true); paintWindow(ctx, 104, 128, 34, 46, false);
  paintWindow(ctx, 462, 128, 34, 46, true); paintWindow(ctx, 532, 128, 34, 46, true);
  paintWindow(ctx, 486, 206, 32, 42, true);
  if (!changed.has('flowers')) {
    box(ctx, 482, 248, 44, 12, '#6b4632');
    const rand = makeSeededRandom(5);
    for (let i = 0; i < 12; i++) disc(ctx, 486 + rand() * 36, 240 + rand() * 8, 5, ['#d95d7b', '#e4572e', '#f2c14e'][i % 3]);
  }
  // hanging rug (left) and fabrics (right)
  box(ctx, 38, 214, 88, 100, '#8c2f39');
  box(ctx, 46, 222, 72, 84, '#a83a44');
  if (!changed.has('rug')) {
    ctx.save(); ctx.translate(82, 264); ctx.rotate(Math.PI / 4);
    box(ctx, -24, -24, 48, 48, '#f2c14e'); box(ctx, -15, -15, 30, 30, '#1f8a8c'); box(ctx, -7, -7, 14, 14, '#f7ead2');
    ctx.restore();
  }
  for (let i = 0; i < 5; i++) strokeLine(ctx, 44 + i * 19, 314, 44 + i * 19, 328, '#f2c14e', 2.4);
  const fabrics = ['#1f8a8c', '#e8b44a', '#d95d7b'];
  fabrics.forEach((c, i) => { box(ctx, 452 + i * 44, 300, 36, 104 - i * 12, c); box(ctx, 452 + i * 44, 300, 36, 10, 'rgba(255,255,255,0.35)'); });
  // signs
  roundBox(ctx, 66, 156, 104, 44, 8, '#33263f');
  label(ctx, changed.has('sign') ? 'EAT' : 'TEA', 118, 179, 30, '#ffd97a');
  roundBox(ctx, 452, 156, 104, 44, 8, '#33263f');
  label(ctx, 'SPICE', 504, 179, 26, '#ffd97a');
  strokeLine(ctx, 84, 156, 84, 140, '#2b1d3a', 3); strokeLine(ctx, 152, 156, 152, 140, '#2b1d3a', 3);
  // lantern strings
  const lanternRow = (x1, y1, x2, y2, skipX) => {
    ctx.strokeStyle = 'rgba(43,29,58,0.8)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + 44, x2, y2); ctx.stroke();
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
      const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + 44) + t * t * y2;
      if (skipX && Math.abs(px - skipX) < 26) continue;
      disc(ctx, px, py + 14, 15, 'rgba(255,190,90,0.30)');
      ellipse(ctx, px, py + 14, 10, 13, ['#e4572e', '#f2c14e', '#d95d7b', '#1f8a8c'][i % 4]);
      box(ctx, px - 5, py, 10, 4, '#33263f');
    }
  };
  lanternRow(8, 108, 300, 84, 0);
  lanternRow(300, 84, 592, 108, changed.has('lantern') ? 386 : 0);
  // cobbled ground
  box(ctx, 0, 452, 600, 148, '#7a6a72');
  const cobble = makeSeededRandom(64);
  for (let i = 0; i < 130; i++) {
    ellipse(ctx, cobble() * 600, 458 + cobble() * 134, randomBetween(cobble, 12, 26), randomBetween(cobble, 5, 9),
      ['#8d7d84', '#6b5c66', '#9a8a90'][i % 3]);
  }
  // stalls
  paintStall(ctx, 196, 330, 208, changed.has('awning') ? '#1f8a8c' : '#d94f30', '#f7ead2',
    ['#e4572e', '#f2c14e', '#4c956c', '#d95d7b']);
  paintStall(ctx, 430, 356, 150, '#7a4a8c', '#f7ead2', ['#f2c14e', '#d95d7b', '#1f8a8c']);
  paintStall(ctx, 22, 356, 138, '#1f8a8c', '#f7ead2', ['#4c956c', '#f2c14e', '#e4572e']);
  // fruit crates front-left
  paintCrate(ctx, 150, 462, 62, '#a9743f', changed.has('fruit') ? '#f08c1e' : '#d92b2b');
  paintCrate(ctx, 222, 478, 52, '#96683f', '#7ab648');
  paintBarrel(ctx, 96, 470, 40, 56, '#8a5a34');
  // people and cat
  paintPerson(ctx, 352, 540, 96, '#2e6e8e', changed.has('hat') ? '#d94f30' : '#1f8a8c');
  paintPerson(ctx, 262, 528, 84, '#d95d7b', '#f2c14e');
  paintPerson(ctx, 520, 486, 72, '#4c956c', '#f7ead2');
  paintCat(ctx, 478, 528, changed.has('cat') ? '#453d63' : '#e8873a');
  paintLamp(ctx, 30, 560, 96, true); paintLamp(ctx, 574, 560, 96, true);
  speckleField(ctx, 12, 90, { x: 0, y: 470, w: 600, h: 120 }, ['rgba(255,220,170,0.5)', 'rgba(60,40,70,0.4)']);
  vignette(ctx, 0.15);
}
