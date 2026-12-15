// Scenes 2 and 4: a snowbound cabin and a glasshouse in full bloom.

import {
  skyWash, disc, ellipse, box, roundBox, triangle, strokeLine, label,
  speckleField, paintCloud, paintBird, paintPine, paintPerson, paintLamp,
  paintCrate, paintFlowerPatch, paintWindow, vignette,
} from './paint-primitives.js';
import { makeSeededRandom, randomBetween } from './seeded-random-and-palette.js';

export const ALPINE_DIFFERENCES = [
  { id: 'smoke', x: 392, y: 168, r: 36, label: 'a smoke ring drifted off' },
  { id: 'curtain', x: 262, y: 330, r: 32, label: 'the cabin curtain changed colour' },
  { id: 'scarf', x: 122, y: 414, r: 36, label: 'the snowman swapped scarves' },
  { id: 'sled', x: 470, y: 508, r: 40, label: 'the sled was repainted' },
  { id: 'lantern', x: 176, y: 402, r: 34, label: 'a path lantern went out' },
  { id: 'deer', x: 548, y: 306, r: 42, label: 'the deer lost an antler' },
  { id: 'star', x: 66, y: 234, r: 34, label: 'the tall pine lost its star' },
];

function paintDeer(ctx, x, y, scale, bothAntlers) {
  const fur = '#9a6a44';
  strokeLine(ctx, x - 26 * scale, y - 34 * scale, x - 30 * scale, y, fur, 7 * scale);
  strokeLine(ctx, x - 12 * scale, y - 34 * scale, x - 10 * scale, y, fur, 7 * scale);
  strokeLine(ctx, x + 22 * scale, y - 34 * scale, x + 26 * scale, y, fur, 7 * scale);
  strokeLine(ctx, x + 34 * scale, y - 34 * scale, x + 32 * scale, y, fur, 7 * scale);
  ellipse(ctx, x, y - 46 * scale, 42 * scale, 24 * scale, fur);
  ellipse(ctx, x + 2 * scale, y - 40 * scale, 30 * scale, 15 * scale, '#b98a5c');
  strokeLine(ctx, x + 34 * scale, y - 56 * scale, x + 52 * scale, y - 88 * scale, fur, 13 * scale);
  ellipse(ctx, x + 60 * scale, y - 92 * scale, 15 * scale, 10 * scale, fur, 0.4);
  disc(ctx, x + 66 * scale, y - 96 * scale, 2.6 * scale, '#2b1d3a');
  disc(ctx, x + 73 * scale, y - 88 * scale, 3.4 * scale, '#4a3226');
  const antler = (dx) => {
    strokeLine(ctx, x + dx * scale, y - 100 * scale, x + (dx - 6) * scale, y - 128 * scale, '#6b4a2f', 3.4 * scale);
    strokeLine(ctx, x + (dx - 3) * scale, y - 114 * scale, x + (dx - 16) * scale, y - 122 * scale, '#6b4a2f', 2.6 * scale);
    strokeLine(ctx, x + (dx - 5) * scale, y - 122 * scale, x + (dx + 6) * scale, y - 132 * scale, '#6b4a2f', 2.6 * scale);
  };
  antler(50);
  if (bothAntlers) antler(60);
  triangle(ctx, x - 42 * scale, y - 56 * scale, x - 56 * scale, y - 40 * scale, x - 38 * scale, y - 38 * scale, '#f7ead2');
}

export function paintAlpineCabin(ctx, changed) {
  skyWash(ctx, '#a8cdea', '#dceef8', '#fdf6e8');
  disc(ctx, 96, 84, 30, '#fff3c4'); disc(ctx, 96, 84, 40, 'rgba(255,243,196,0.4)');
  paintCloud(ctx, 300, 66, 0.9, 'rgba(255,255,255,0.92)');
  paintCloud(ctx, 508, 110, 0.75, 'rgba(255,255,255,0.9)');
  paintBird(ctx, 420, 70, 0.8, '#5c708c'); paintBird(ctx, 462, 92, 0.7, '#5c708c');
  // peaks
  const peak = (x, base, h, w, rock) => {
    triangle(ctx, x - w / 2, base, x + w / 2, base, x, base - h, rock);
    triangle(ctx, x - w * 0.17, base - h * 0.72, x + w * 0.17, base - h * 0.72, x, base - h, '#ffffff');
    triangle(ctx, x, base - h, x + w * 0.17, base - h * 0.72, x + w * 0.05, base - h * 0.6, '#e8f2fa');
  };
  peak(120, 330, 250, 300, '#7d93ad'); peak(330, 340, 300, 340, '#6b84a0'); peak(540, 330, 230, 280, '#87a0ba');
  // snowy ground and frozen lake
  box(ctx, 0, 392, 600, 208, '#f4f9fd');
  ellipse(ctx, 150, 540, 170, 44, '#bfe0f2');
  ellipse(ctx, 150, 540, 140, 34, '#d4ecfa');
  const cracks = makeSeededRandom(21);
  for (let i = 0; i < 9; i++) {
    const x = 50 + cracks() * 210, y = 518 + cracks() * 42;
    strokeLine(ctx, x, y, x + randomBetween(cracks, 18, 46), y + randomBetween(cracks, -6, 6), 'rgba(255,255,255,0.85)', 1.8);
  }
  speckleField(ctx, 3, 220, { x: 0, y: 400, w: 600, h: 190 }, ['#ffffff', '#e2eef8', '#cfe2f2'], 2.6);
  // forest edges
  paintPine(ctx, 66, 430, 190, '#2e6e5e', '#ffffff');
  if (!changed.has('star')) {
    ctx.save(); ctx.translate(66, 232); ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14;
      ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.restore();
  }
  paintPine(ctx, 130, 420, 130, '#35755f', '#ffffff');
  paintPine(ctx, 556, 436, 170, '#2e6e5e', '#ffffff');
  paintPine(ctx, 500, 418, 116, '#3a7d66', '#ffffff');
  paintPine(ctx, 196, 404, 92, '#35755f', '#ffffff');
  paintPine(ctx, 428, 402, 86, '#2e6e5e', '#ffffff');
  // cabin
  box(ctx, 226, 300, 168, 118, '#8a5a34');
  for (let y = 308; y < 414; y += 15) strokeLine(ctx, 226, y, 394, y, '#744a2a', 2.4);
  triangle(ctx, 208, 306, 412, 306, 310, 216, '#6e3b2a');
  triangle(ctx, 208, 306, 412, 306, 310, 216, 'rgba(255,255,255,0)');
  ctx.fillStyle = '#ffffff'; ctx.beginPath();
  ctx.moveTo(216, 300); ctx.lineTo(310, 216); ctx.lineTo(404, 300); ctx.lineTo(384, 300);
  ctx.lineTo(310, 234); ctx.lineTo(236, 300); ctx.closePath(); ctx.fill();
  box(ctx, 362, 222, 26, 52, '#8d8577'); box(ctx, 358, 216, 34, 10, '#6e6259');
  const smokeAt = [[375, 196, 13], [392, 168, 17], [416, 140, 21], [446, 118, 25]];
  smokeAt.forEach(([sx, sy, sr], i) => {
    if (changed.has('smoke') && i === 1) return;
    disc(ctx, sx, sy, sr, 'rgba(255,255,255,0.88)');
    disc(ctx, sx - sr * 0.4, sy + 3, sr * 0.65, 'rgba(240,246,252,0.9)');
  });
  roundBox(ctx, 296, 340, 34, 78, 5, '#5c3a24');
  disc(ctx, 322, 382, 3.4, '#f2c14e');
  ellipse(ctx, 313, 322, 15, 15, '#2e6e5e');
  disc(ctx, 313, 322, 4, '#d94f30'); disc(ctx, 303, 314, 3, '#f2c14e'); disc(ctx, 323, 330, 3, '#d95d7b');
  paintWindow(ctx, 246, 318, 32, 40, true);
  box(ctx, 246, 318, 14, 40, changed.has('curtain') ? '#1f8a8c' : '#d95d7b');
  paintWindow(ctx, 346, 318, 32, 40, true);
  box(ctx, 364, 318, 14, 40, '#d95d7b');
  // wood pile + axe stump
  for (let row = 0; row < 3; row++) for (let i = 0; i < 4 - (row === 2 ? 1 : 0); i++) {
    disc(ctx, 410 + i * 17 + row * 8, 404 - row * 15, 8, '#c99a63');
    disc(ctx, 410 + i * 17 + row * 8, 404 - row * 15, 4.4, '#a9743f');
  }
  // fence and path lanterns
  for (let x = 150; x <= 470; x += 40) { box(ctx, x, 428, 7, 34, '#7d5636'); disc(ctx, x + 3, 426, 6, '#ffffff'); }
  strokeLine(ctx, 146, 440, 478, 440, '#8a6238', 5); strokeLine(ctx, 146, 454, 478, 454, '#8a6238', 5);
  paintLamp(ctx, 176, 486, 74, !changed.has('lantern'));
  paintLamp(ctx, 438, 486, 74, true);
  // snowman
  disc(ctx, 118, 478, 34, '#ffffff'); disc(ctx, 118, 424, 24, '#ffffff'); disc(ctx, 118, 384, 17, '#ffffff');
  ctx.strokeStyle = '#d7e6f2'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(118, 478, 34, 0, Math.PI * 2); ctx.stroke();
  disc(ctx, 112, 380, 2.4, '#2b1d3a'); disc(ctx, 124, 380, 2.4, '#2b1d3a');
  triangle(ctx, 118, 384, 142, 390, 118, 392, '#e8873a');
  roundBox(ctx, 98, 396, 40, 12, 6, changed.has('scarf') ? '#1f8a8c' : '#d94f30');
  roundBox(ctx, 128, 404, 13, 36, 5, changed.has('scarf') ? '#1f8a8c' : '#d94f30');
  box(ctx, 100, 356, 36, 8, '#2b1d3a'); box(ctx, 106, 330, 24, 28, '#2b1d3a'); box(ctx, 106, 348, 24, 7, '#d94f30');
  strokeLine(ctx, 96, 424, 62, 398, '#6b4632', 4); strokeLine(ctx, 140, 424, 172, 404, '#6b4632', 4);
  disc(ctx, 118, 420, 3.4, '#2b1d3a'); disc(ctx, 118, 436, 3.4, '#2b1d3a');
  // deer, sled, skater
  paintDeer(ctx, 500, 404, 0.92, !changed.has('deer'));
  const sledColour = changed.has('sled') ? '#1f8a8c' : '#d94f30';
  ctx.strokeStyle = '#6b4632'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(414, 528); ctx.lineTo(520, 528); ctx.quadraticCurveTo(544, 528, 540, 508); ctx.stroke();
  roundBox(ctx, 424, 500, 96, 14, 6, sledColour);
  for (let i = 0; i < 4; i++) box(ctx, 434 + i * 24, 486, 7, 16, sledColour);
  roundBox(ctx, 452, 462, 40, 28, 6, '#f2c14e');
  strokeLine(ctx, 452, 476, 492, 476, '#d94f30', 5);
  paintPerson(ctx, 196, 552, 66, '#d95d7b', '#f7ead2');
  strokeLine(ctx, 178, 554, 214, 554, '#8d8577', 2.6);
  ellipse(ctx, 300, 560, 90, 12, 'rgba(190,215,238,0.7)');
  speckleField(ctx, 8, 130, { x: 0, y: 0, w: 600, h: 420 }, ['rgba(255,255,255,0.9)'], 2.4);
  vignette(ctx, 0.1);
}

export const GREENHOUSE_DIFFERENCES = [
  { id: 'butterfly', x: 452, y: 150, r: 32, label: 'a butterfly changed wings' },
  { id: 'pane', x: 150, y: 128, r: 36, label: 'a glass pane cracked' },
  { id: 'sunflower', x: 96, y: 330, r: 38, label: 'a sunflower lost its face' },
  { id: 'can', x: 500, y: 470, r: 38, label: 'the watering can was swapped' },
  { id: 'pot', x: 238, y: 516, r: 34, label: 'a terracotta pot vanished' },
  { id: 'cushion', x: 356, y: 478, r: 36, label: 'the bench cushion changed colour' },
  { id: 'fountain', x: 300, y: 398, r: 40, label: 'the fountain jet stopped' },
  { id: 'orchid', x: 540, y: 300, r: 34, label: 'the orchid bloomed pink instead' },
  { id: 'snail', x: 140, y: 540, r: 30, label: 'the snail moved on' },
  { id: 'vine', x: 300, y: 96, r: 36, label: 'a hanging vine lost its lantern flower' },
];

function paintButterfly(ctx, x, y, wing, scale = 1) {
  ellipse(ctx, x - 13 * scale, y - 7 * scale, 14 * scale, 9 * scale, wing, -0.6);
  ellipse(ctx, x + 13 * scale, y - 7 * scale, 14 * scale, 9 * scale, wing, 0.6);
  ellipse(ctx, x - 10 * scale, y + 8 * scale, 11 * scale, 7 * scale, wing, 0.5);
  ellipse(ctx, x + 10 * scale, y + 8 * scale, 11 * scale, 7 * scale, wing, -0.5);
  ellipse(ctx, x, y, 3.4 * scale, 13 * scale, '#2b1d3a');
  strokeLine(ctx, x, y - 12 * scale, x - 9 * scale, y - 22 * scale, '#2b1d3a', 1.8);
  strokeLine(ctx, x, y - 12 * scale, x + 9 * scale, y - 22 * scale, '#2b1d3a', 1.8);
}

function paintLeafyPlant(ctx, x, y, scale, leaf, seed) {
  const rand = makeSeededRandom(seed);
  for (let i = 0; i < 11; i++) {
    const a = -Math.PI / 2 + randomBetween(rand, -1.05, 1.05);
    const len = scale * randomBetween(rand, 44, 86);
    const ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
    strokeLine(ctx, x, y, ex, ey, '#2e6e4e', 3);
    ellipse(ctx, ex, ey, scale * randomBetween(rand, 13, 21), scale * 7, leaf, a + 0.5);
  }
}

export function paintGreenhouse(ctx, changed) {
  skyWash(ctx, '#bfe8d8', '#e8f6df', '#f7ead2');
  disc(ctx, 522, 70, 34, 'rgba(255,220,130,0.65)');
  // glass arch
  ctx.fillStyle = 'rgba(190,230,240,0.38)'; ctx.beginPath();
  ctx.moveTo(36, 560); ctx.lineTo(36, 250); ctx.quadraticCurveTo(300, -60, 564, 250); ctx.lineTo(564, 560); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(70,110,100,0.75)'; ctx.lineWidth = 5;
  for (let i = 0; i <= 6; i++) {
    const x = 36 + i * 88;
    ctx.beginPath(); ctx.moveTo(x, 560); ctx.lineTo(x, 250 - Math.sin((i / 6) * Math.PI) * 128); ctx.stroke();
  }
  for (const t of [0.18, 0.42, 0.66, 0.88]) {
    ctx.beginPath();
    for (let i = 0; i <= 24; i++) {
      const a = Math.PI * (i / 24);
      const x = 300 + Math.cos(a) * 264, y = 250 - Math.sin(a) * 190 * t + (1 - t) * 180;
      ctx[i ? 'lineTo' : 'moveTo'](x, Math.max(52, y));
    }
    ctx.stroke();
  }
  if (changed.has('pane')) {
    ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 2;
    const cx = 150, cy = 128;
    for (let i = 0; i < 7; i++) {
      const a = i * Math.PI / 3.5;
      strokeLine(ctx, cx, cy, cx + Math.cos(a) * 34, cy + Math.sin(a) * 30, 'rgba(255,255,255,0.95)', 2);
    }
    ctx.beginPath(); ctx.arc(cx, cy, 16, 0, Math.PI * 2); ctx.stroke();
  }
  // hanging vines
  for (const vx of [120, 300, 472]) {
    ctx.strokeStyle = '#2e6e4e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(vx, 40);
    ctx.quadraticCurveTo(vx + 22, 110, vx - 6, 176); ctx.stroke();
    const rand = makeSeededRandom(vx);
    for (let i = 0; i < 8; i++) ellipse(ctx, vx + randomBetween(rand, -16, 18), 58 + i * 16, 11, 6, i % 2 ? '#4c956c' : '#35755f', rand() * 2);
  }
  if (!changed.has('vine')) {
    disc(ctx, 300, 96, 17, 'rgba(255,190,90,0.4)');
    ellipse(ctx, 300, 98, 11, 15, '#f28c28');
    triangle(ctx, 289, 88, 311, 88, 300, 76, '#2e6e4e');
  }
  // back planting beds
  box(ctx, 0, 430, 600, 170, '#7a5a40');
  box(ctx, 0, 430, 600, 18, '#5c8a52');
  speckleField(ctx, 44, 260, { x: 0, y: 452, w: 600, h: 140 }, ['#66452a', '#8a6a4c', '#4c7a44']);
  ellipse(ctx, 300, 566, 150, 30, '#c9b18c');
  for (let i = 0; i < 7; i++) ellipse(ctx, 190 + i * 38, 566, 17, 9, '#b89a72');
  // sunflower left
  strokeLine(ctx, 96, 470, 96, 348, '#2e6e4e', 6);
  ellipse(ctx, 76, 420, 22, 10, '#4c956c', -0.6); ellipse(ctx, 118, 396, 22, 10, '#35755f', 0.6);
  for (let i = 0; i < 14; i++) {
    const a = i * Math.PI / 7;
    ellipse(ctx, 96 + Math.cos(a) * 30, 330 + Math.sin(a) * 30, 15, 8, '#f2b705', a);
  }
  disc(ctx, 96, 330, 24, changed.has('sunflower') ? '#f2b705' : '#6b4632');
  if (!changed.has('sunflower')) speckleField(ctx, 9, 40, { x: 80, y: 314, w: 32, h: 32 }, ['#4a3226', '#8a6238'], 2);
  paintLeafyPlant(ctx, 176, 452, 1.05, '#2e8a5e', 17);
  paintLeafyPlant(ctx, 452, 448, 0.95, '#35755f', 23);
  paintLeafyPlant(ctx, 540, 470, 0.8, '#4c956c', 29);
  // orchid right
  strokeLine(ctx, 540, 380, 540, 306, '#2e6e4e', 4);
  for (let i = 0; i < 5; i++) {
    const ox = 518 + i * 12, oy = 316 - Math.abs(i - 2) * -8 - i * 4;
    for (let p = 0; p < 5; p++) {
      const a = p * Math.PI * 2 / 5;
      ellipse(ctx, ox + Math.cos(a) * 7, oy + Math.sin(a) * 7, 7, 4.6, changed.has('orchid') ? '#f2a7c3' : '#b57edc', a);
    }
    disc(ctx, ox, oy, 3, '#fff3c4');
  }
  // fountain centre
  ellipse(ctx, 300, 452, 74, 20, '#8d8577'); ellipse(ctx, 300, 446, 64, 16, '#7ec8e3');
  box(ctx, 292, 402, 16, 46, '#9a9184');
  ellipse(ctx, 300, 402, 34, 10, '#8d8577'); ellipse(ctx, 300, 398, 27, 8, '#7ec8e3');
  if (!changed.has('fountain')) {
    ctx.strokeStyle = 'rgba(160,220,250,0.95)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    for (const dx of [-30, -15, 0, 15, 30]) {
      ctx.beginPath(); ctx.moveTo(300, 372);
      ctx.quadraticCurveTo(300 + dx * 0.7, 350, 300 + dx * 1.7, 442); ctx.stroke();
    }
    disc(ctx, 300, 368, 6, '#cdeffb');
    speckleField(ctx, 55, 36, { x: 248, y: 420, w: 104, h: 26 }, ['#cdeffb', '#ffffff'], 2.4);
  }
  // bench with cushion
  box(ctx, 322, 492, 96, 10, '#6b4632');
  box(ctx, 330, 502, 8, 30, '#5a3d2b'); box(ctx, 402, 502, 8, 30, '#5a3d2b');
  roundBox(ctx, 326, 472, 62, 20, 8, changed.has('cushion') ? '#1f8a8c' : '#d95d7b');
  roundBox(ctx, 392, 476, 30, 16, 7, '#f2c14e');
  // pots row
  const pot = (x, y, s, flower) => {
    ctx.fillStyle = '#c2603a'; ctx.beginPath();
    ctx.moveTo(x - 20 * s, y); ctx.lineTo(x + 20 * s, y); ctx.lineTo(x + 14 * s, y + 34 * s); ctx.lineTo(x - 14 * s, y + 34 * s);
    ctx.closePath(); ctx.fill();
    box(ctx, x - 22 * s, y - 8 * s, 44 * s, 10 * s, '#a84f2e');
    paintLeafyPlant(ctx, x, y - 6 * s, 0.5 * s, '#4c956c', x);
    if (flower) paintFlowerPatch(ctx, x * 2, x - 18 * s, y - 34 * s, 36 * s, [flower, '#f7ead2'], 7);
  };
  pot(70, 520, 1, '#d95d7b');
  if (!changed.has('pot')) pot(238, 516, 0.92, '#f2c14e');
  pot(452, 528, 0.85, '#b57edc');
  // watering can
  const canColour = changed.has('can') ? '#d94f30' : '#1f8a8c';
  roundBox(ctx, 478, 456, 46, 36, 8, canColour);
  triangle(ctx, 478, 466, 446, 438, 456, 428, canColour);
  disc(ctx, 450, 432, 9, canColour);
  ctx.strokeStyle = canColour; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(524, 470, 15, -1.2, 1.2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(486, 456); ctx.quadraticCurveTo(501, 434, 516, 456); ctx.stroke();
  // butterflies, bee, snail
  paintButterfly(ctx, 452, 150, changed.has('butterfly') ? '#f28c28' : '#5b8def', 1.1);
  paintButterfly(ctx, 196, 212, '#d95d7b', 0.85);
  paintButterfly(ctx, 356, 252, '#f2c14e', 0.7);
  ellipse(ctx, 130, 262, 11, 8, '#f2c14e');
  box(ctx, 126, 255, 5, 15, '#2b1d3a'); box(ctx, 135, 255, 5, 15, '#2b1d3a');
  ellipse(ctx, 128, 250, 9, 5, 'rgba(255,255,255,0.75)', -0.5);
  if (!changed.has('snail')) {
    ellipse(ctx, 140, 546, 22, 8, '#a8c686');
    disc(ctx, 132, 534, 14, '#e8873a');
    ctx.strokeStyle = '#b5522f'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(132, 534, 9, 0, Math.PI * 1.7); ctx.stroke();
    ctx.beginPath(); ctx.arc(132, 534, 4.6, 0, Math.PI * 1.7); ctx.stroke();
    strokeLine(ctx, 156, 540, 166, 526, '#a8c686', 3); disc(ctx, 167, 525, 3, '#2b1d3a');
  }
  paintFlowerPatch(ctx, 71, 24, 452, 180, ['#d95d7b', '#f2c14e', '#ffffff', '#b57edc'], 34);
  paintFlowerPatch(ctx, 72, 404, 452, 172, ['#e4572e', '#f7ead2', '#d95d7b'], 30);
  paintCrate(ctx, 540, 528, 44, '#a9743f', '#d92b2b');
  label(ctx, 'FERN HOUSE', 300, 250, 17, 'rgba(70,110,100,0.55)');
  vignette(ctx, 0.11);
}
