// Scenes 5 and 6: a dusk caravan and an observatory under the aurora.
// The late scenes hide their differences in crowds, reflections and stars.

import {
  skyWash, disc, ellipse, box, roundBox, triangle, strokeLine, label,
  speckleField, paintCloud, paintPine, paintPerson, paintLamp, paintBarrel,
  paintBunting, paintWindow, paintStarField, vignette,
} from './paint-primitives.js';
import { makeSeededRandom, randomBetween } from './seeded-random-and-palette.js';

export const DESERT_DIFFERENCES = [
  { id: 'sunband', x: 470, y: 118, r: 40, label: 'a cloud band crossed the sun' },
  { id: 'saddle', x: 238, y: 398, r: 40, label: 'the lead camel changed blankets' },
  { id: 'bell', x: 450, y: 390, r: 34, label: 'a camel bell went silent' },
  { id: 'tentflag', x: 132, y: 272, r: 36, label: 'the tent flag changed colour' },
  { id: 'palmfruit', x: 516, y: 268, r: 36, label: 'the palm lost its dates' },
  { id: 'reflection', x: 470, y: 506, r: 40, label: 'the moon reflection left the oasis' },
  { id: 'cactusflower', x: 64, y: 452, r: 32, label: 'the cactus flower closed' },
  { id: 'potpattern', x: 168, y: 522, r: 34, label: 'a clay pot lost its zigzag' },
  { id: 'bird', x: 180, y: 140, r: 32, label: 'a desert bird flew off' },
  { id: 'shadow', x: 392, y: 478, r: 40, label: 'a long shadow shortened' },
  { id: 'lantern', x: 300, y: 500, r: 36, label: 'the camp lantern went out' },
];

function paintCamel(ctx, x, y, scale, blanket, bell) {
  const fur = '#c98d54', dark = '#a9743f';
  for (const dx of [-34, -20, 24, 38]) {
    strokeLine(ctx, x + dx * scale, y - 44 * scale, x + (dx + (dx < 0 ? -3 : 3)) * scale, y, fur, 8 * scale);
    ellipse(ctx, x + (dx + (dx < 0 ? -3 : 3)) * scale, y + 2 * scale, 8 * scale, 3.4 * scale, dark);
  }
  ellipse(ctx, x, y - 62 * scale, 52 * scale, 27 * scale, fur);
  ellipse(ctx, x - 16 * scale, y - 88 * scale, 20 * scale, 17 * scale, fur);
  ellipse(ctx, x + 18 * scale, y - 88 * scale, 20 * scale, 17 * scale, fur);
  roundBox(ctx, x - 24 * scale, y - 96 * scale, 48 * scale, 30 * scale, 6 * scale, blanket);
  box(ctx, x - 24 * scale, y - 82 * scale, 48 * scale, 6 * scale, '#f7ead2');
  for (let i = 0; i < 4; i++) triangle(ctx, x + (-20 + i * 12) * scale, y - 66 * scale, x + (-14 + i * 12) * scale, y - 66 * scale, x + (-17 + i * 12) * scale, y - 56 * scale, '#f2c14e');
  ctx.strokeStyle = fur; ctx.lineWidth = 15 * scale; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 44 * scale, y - 70 * scale);
  ctx.quadraticCurveTo(x + 66 * scale, y - 96 * scale, x + 62 * scale, y - 124 * scale); ctx.stroke();
  ellipse(ctx, x + 70 * scale, y - 128 * scale, 16 * scale, 10 * scale, fur, 0.25);
  disc(ctx, x + 68 * scale, y - 132 * scale, 2.6 * scale, '#2b1d3a');
  triangle(ctx, x + 56 * scale, y - 136 * scale, x + 62 * scale, y - 148 * scale, x + 66 * scale, y - 134 * scale, dark);
  strokeLine(ctx, x - 50 * scale, y - 70 * scale, x - 60 * scale, y - 34 * scale, dark, 5 * scale);
  disc(ctx, x - 61 * scale, y - 30 * scale, 6 * scale, dark);
  if (bell) { disc(ctx, x + 56 * scale, y - 102 * scale, 7 * scale, '#f2c14e'); disc(ctx, x + 56 * scale, y - 98 * scale, 2.4 * scale, '#8a6238'); }
}

function paintPalm(ctx, x, y, height, fruit) {
  ctx.strokeStyle = '#7d5636'; ctx.lineWidth = 11; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 16, y - height * 0.6, x + 34, y - height); ctx.stroke();
  for (let i = 0; i < 6; i++) strokeLine(ctx, x + 4 + i * 5, y - 30 - i * height * 0.13, x + 16 + i * 5, y - 36 - i * height * 0.13, '#66452a', 2.6);
  const topX = x + 34, topY = y - height;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (0.05 + i * 0.115);
    ctx.strokeStyle = i % 2 ? '#2e8a5e' : '#35755f'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(topX, topY);
    ctx.quadraticCurveTo(topX + Math.cos(a) * 62, topY - Math.sin(a) * 52 - 14,
      topX + Math.cos(a) * 96, topY - Math.sin(a) * 44 + 30);
    ctx.stroke();
  }
  if (fruit) {
    const rand = makeSeededRandom(x);
    for (let i = 0; i < 14; i++) disc(ctx, topX - 12 + rand() * 26, topY + 8 + rand() * 22, 5, '#e8873a');
  }
}

export function paintDesertCaravan(ctx, changed) {
  skyWash(ctx, '#5c3a6e', '#d96f4a', '#f7c873');
  paintStarField(ctx, 14, 70, 170, 'rgba(255,248,224,0.8)');
  disc(ctx, 470, 118, 52, 'rgba(255,180,90,0.35)');
  disc(ctx, 470, 118, 40, '#ffb45e');
  if (changed.has('sunband')) paintCloud(ctx, 470, 118, 1.05, 'rgba(92,58,110,0.88)');
  else paintCloud(ctx, 150, 84, 0.85, 'rgba(247,200,160,0.75)');
  paintCloud(ctx, 330, 60, 0.7, 'rgba(247,200,160,0.65)');
  if (!changed.has('bird')) {
    ellipse(ctx, 180, 140, 17, 8, '#3c2c4e', -0.3);
    triangle(ctx, 168, 136, 140, 116, 176, 130, '#3c2c4e');
    triangle(ctx, 190, 134, 214, 118, 196, 140, '#3c2c4e');
    disc(ctx, 196, 136, 5, '#3c2c4e'); triangle(ctx, 200, 134, 212, 138, 200, 141, '#f2c14e');
  }
  // dunes
  const dune = (y, colour, lift) => {
    ctx.fillStyle = colour; ctx.beginPath(); ctx.moveTo(0, y);
    ctx.quadraticCurveTo(150, y - lift, 320, y - lift * 0.3);
    ctx.quadraticCurveTo(470, y + lift * 0.4, 600, y - lift * 0.5);
    ctx.lineTo(600, 600); ctx.lineTo(0, 600); ctx.fill();
  };
  dune(330, '#e0a05c', 60); dune(410, '#eda964', 52); dune(492, '#f2bc78', 44);
  speckleField(ctx, 18, 300, { x: 0, y: 360, w: 600, h: 230 }, ['#d98f4a', '#f7d09a', '#c97f3e'], 2.4);
  // tent
  triangle(ctx, 36, 430, 210, 430, 122, 300, '#8c4a3a');
  triangle(ctx, 66, 430, 180, 430, 122, 330, '#a85a44');
  triangle(ctx, 100, 430, 146, 430, 122, 362, '#33263f');
  strokeLine(ctx, 122, 300, 122, 262, '#4a3226', 4);
  triangle(ctx, 122, 262, 158, 272, 122, 284, changed.has('tentflag') ? '#1f8a8c' : '#d94f30');
  paintBunting(ctx, 44, 402, 202, 402, 22, ['#f2c14e', '#d95d7b', '#1f8a8c']);
  // oasis
  ellipse(ctx, 478, 512, 118, 38, '#2e8aa8');
  ellipse(ctx, 478, 506, 102, 30, '#4aa8c4');
  const ripple = makeSeededRandom(26);
  for (let i = 0; i < 22; i++) strokeLine(ctx, 396 + ripple() * 160, 490 + ripple() * 36, 414 + ripple() * 160, 490 + ripple() * 36, 'rgba(255,255,255,0.45)', 2);
  if (!changed.has('reflection')) {
    for (let i = 0; i < 6; i++) ellipse(ctx, 470 + randomBetween(ripple, -14, 14), 492 + i * 7, randomBetween(ripple, 12, 26), 2.8, 'rgba(255,205,130,0.75)');
  }
  paintPalm(ctx, 482, 492, 224, !changed.has('palmfruit'));
  paintPalm(ctx, 552, 500, 168, true);
  paintFlowerPatchGrass(ctx);
  // caravan shadows then camels
  ellipse(ctx, 250, 486, 96, 13, 'rgba(140,80,40,0.4)');
  ellipse(ctx, changed.has('shadow') ? 372 : 392, 478, changed.has('shadow') ? 52 : 84, 11, 'rgba(140,80,40,0.4)');
  paintCamel(ctx, 238, 482, 1.0, changed.has('saddle') ? '#1f8a8c' : '#b52f4a', true);
  paintCamel(ctx, 404, 474, 0.82, '#2e6e8e', !changed.has('bell'));
  paintPerson(ctx, 318, 512, 78, '#f7ead2', '#d94f30');
  strokeLine(ctx, 300, 470, 268, 428, '#4a3226', 2.6);
  // cactus with flower
  roundBox(ctx, 52, 452, 24, 96, 12, '#2e8a5e');
  roundBox(ctx, 26, 486, 16, 44, 8, '#35755f'); roundBox(ctx, 26, 486, 34, 15, 7, '#35755f');
  roundBox(ctx, 86, 472, 16, 50, 8, '#2e8a5e'); roundBox(ctx, 68, 508, 34, 15, 7, '#2e8a5e');
  speckleField(ctx, 33, 40, { x: 54, y: 458, w: 20, h: 84 }, ['#f7ead2'], 1.5);
  if (!changed.has('cactusflower')) {
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ellipse(ctx, 64 + Math.cos(a) * 10, 452 + Math.sin(a) * 10, 9, 5.4, '#d95d7b', a);
    }
    disc(ctx, 64, 452, 5, '#f2c14e');
  }
  // clay pots and camp lantern
  const pot = (x, y, s, zigzag) => {
    ellipse(ctx, x, y, 24 * s, 28 * s, '#b5522f');
    box(ctx, x - 11 * s, y - 38 * s, 22 * s, 14 * s, '#a84f2e');
    ellipse(ctx, x, y - 38 * s, 13 * s, 5 * s, '#8f3f24');
    if (zigzag) {
      ctx.strokeStyle = '#f7ead2'; ctx.lineWidth = 3 * s; ctx.beginPath();
      for (let i = 0; i <= 6; i++) ctx[i ? 'lineTo' : 'moveTo'](x - 18 * s + i * 6 * s, y + (i % 2 ? -7 : 5) * s);
      ctx.stroke();
    }
  };
  pot(168, 532, 1, !changed.has('potpattern'));
  pot(216, 544, 0.78, true);
  paintBarrel(ctx, 96, 528, 36, 48, '#8a5a34');
  paintLamp(ctx, 300, 562, 62, !changed.has('lantern'));
  disc(ctx, 540, 440, 9, '#8d8577'); disc(ctx, 566, 452, 7, '#7a7264'); disc(ctx, 36, 566, 10, '#c97f3e');
  vignette(ctx, 0.16);
}

function paintFlowerPatchGrass(ctx) {
  const rand = makeSeededRandom(48);
  for (let i = 0; i < 46; i++) {
    const x = 372 + rand() * 216, y = 478 + rand() * 56;
    strokeLine(ctx, x, y, x + randomBetween(rand, -7, 7), y - randomBetween(rand, 12, 26), '#2e8a5e', 2.2);
  }
}

export const OBSERVATORY_DIFFERENCES = [
  { id: 'comet', x: 128, y: 104, r: 42, label: 'the comet lost its tail' },
  { id: 'constellation', x: 452, y: 92, r: 38, label: 'a constellation star went out' },
  { id: 'mooncrater', x: 530, y: 196, r: 34, label: 'a moon crater filled in' },
  { id: 'aurora', x: 250, y: 150, r: 46, label: 'an aurora ribbon faded' },
  { id: 'telescope', x: 330, y: 300, r: 42, label: 'the telescope swung to a new star' },
  { id: 'domewindow', x: 238, y: 352, r: 32, label: 'the dome window went dark' },
  { id: 'owl', x: 96, y: 420, r: 34, label: 'the owl closed its eyes' },
  { id: 'pathlamp', x: 420, y: 466, r: 36, label: 'a path lamp went out' },
  { id: 'cabinwindow', x: 500, y: 420, r: 34, label: 'the cabin curtain changed' },
  { id: 'satellite', x: 356, y: 64, r: 32, label: 'the satellite drifted away' },
  { id: 'fox', x: 222, y: 512, r: 46, label: 'the fox lost its white tail-tip' },
  { id: 'sign', x: 300, y: 484, r: 40, label: 'the star-chart sign was re-lettered' },
];

export function paintObservatoryNight(ctx, changed) {
  skyWash(ctx, '#141033', '#2b1d52', '#4a3068');
  paintStarField(ctx, 101, 240, 420);
  // milky way band
  const mw = makeSeededRandom(77);
  for (let i = 0; i < 130; i++) {
    const t = mw();
    disc(ctx, 60 + t * 480 + randomBetween(mw, -26, 26), 40 + t * 210 + randomBetween(mw, -18, 18),
      randomBetween(mw, 0.7, 1.9), 'rgba(220,225,255,0.75)');
  }
  // aurora ribbons
  const ribbon = (baseY, colour, phase) => {
    ctx.fillStyle = colour; ctx.beginPath();
    for (let x = 0; x <= 600; x += 20) ctx[x ? 'lineTo' : 'moveTo'](x, baseY + Math.sin(x / 90 + phase) * 26);
    for (let x = 600; x >= 0; x -= 20) ctx.lineTo(x, baseY + 44 + Math.sin(x / 90 + phase + 0.7) * 26);
    ctx.closePath(); ctx.fill();
  };
  ribbon(96, 'rgba(80,230,170,0.30)', 0);
  if (!changed.has('aurora')) ribbon(150, 'rgba(120,160,255,0.26)', 1.6);
  ribbon(196, 'rgba(200,120,255,0.16)', 3.1);
  // comet
  if (!changed.has('comet')) {
    const grad = ctx.createLinearGradient(128, 104, 30, 46);
    grad.addColorStop(0, 'rgba(200,240,255,0.9)'); grad.addColorStop(1, 'rgba(200,240,255,0)');
    ctx.fillStyle = grad; ctx.beginPath();
    ctx.moveTo(128, 96); ctx.lineTo(24, 34); ctx.lineTo(44, 66); ctx.lineTo(122, 114); ctx.closePath(); ctx.fill();
  }
  disc(ctx, 128, 104, 9, '#eafcff'); disc(ctx, 128, 104, 15, 'rgba(190,235,255,0.35)');
  // constellation (a little ladle)
  const stars = [[408, 66], [436, 80], [452, 104], [470, 92], [492, 108], [486, 132], [458, 128]];
  ctx.strokeStyle = 'rgba(255,240,190,0.55)'; ctx.lineWidth = 1.8;
  ctx.beginPath();
  stars.forEach(([sx, sy], i) => { if (changed.has('constellation') && i === 2) return; ctx[i ? 'lineTo' : 'moveTo'](sx, sy); });
  ctx.stroke();
  stars.forEach(([sx, sy], i) => {
    if (changed.has('constellation') && i === 2) return;
    disc(ctx, sx, sy, 4.2, '#fff3c4');
    strokeLine(ctx, sx - 8, sy, sx + 8, sy, 'rgba(255,243,196,0.6)', 1.4);
    strokeLine(ctx, sx, sy - 8, sx, sy + 8, 'rgba(255,243,196,0.6)', 1.4);
  });
  // satellite
  if (!changed.has('satellite')) {
    ctx.save(); ctx.translate(356, 64); ctx.rotate(0.5);
    roundBox(ctx, -9, -7, 18, 14, 3, '#c9d4e8');
    box(ctx, -34, -5, 22, 10, '#5b8def'); box(ctx, 12, -5, 22, 10, '#5b8def');
    strokeLine(ctx, -34, 0, -12, 0, '#c9d4e8', 2); strokeLine(ctx, 12, 0, 34, 0, '#c9d4e8', 2);
    disc(ctx, 0, 0, 3, '#e4572e');
    ctx.restore();
  }
  // moon
  disc(ctx, 530, 196, 42, 'rgba(247,234,210,0.25)');
  disc(ctx, 530, 196, 34, '#f7ead2');
  disc(ctx, 516, 182, 7, '#e2d2b2'); disc(ctx, 544, 210, 9, '#e2d2b2');
  if (!changed.has('mooncrater')) disc(ctx, 530, 196, 6, '#d9c8a4');
  disc(ctx, 512, 208, 4.4, '#e2d2b2');
  // hills and pines
  ctx.fillStyle = '#241a42'; ctx.beginPath();
  ctx.moveTo(0, 430); ctx.quadraticCurveTo(180, 360, 360, 420);
  ctx.quadraticCurveTo(500, 462, 600, 420); ctx.lineTo(600, 600); ctx.lineTo(0, 600); ctx.fill();
  ctx.fillStyle = '#1b1336'; ctx.beginPath();
  ctx.moveTo(0, 500); ctx.quadraticCurveTo(220, 446, 430, 496);
  ctx.quadraticCurveTo(540, 522, 600, 500); ctx.lineTo(600, 600); ctx.lineTo(0, 600); ctx.fill();
  speckleField(ctx, 60, 160, { x: 0, y: 470, w: 600, h: 120 }, ['rgba(190,200,255,0.35)', 'rgba(255,255,255,0.5)'], 1.8);
  paintPine(ctx, 52, 512, 150, '#173d33');
  paintPine(ctx, 112, 496, 104, '#1d4a3e');
  paintPine(ctx, 566, 516, 140, '#173d33');
  paintPine(ctx, 452, 478, 84, '#1d4a3e');
  // owl on a branch
  strokeLine(ctx, 58, 446, 138, 438, '#4a3226', 6);
  ellipse(ctx, 96, 420, 17, 22, '#8a6238');
  disc(ctx, 96, 398, 15, '#a9743f');
  triangle(ctx, 84, 390, 88, 376, 94, 388, '#8a6238');
  triangle(ctx, 98, 388, 104, 376, 108, 390, '#8a6238');
  disc(ctx, 90, 398, 6.4, '#f7ead2'); disc(ctx, 102, 398, 6.4, '#f7ead2');
  if (changed.has('owl')) {
    strokeLine(ctx, 85, 398, 95, 398, '#2b1d3a', 2.6);
    strokeLine(ctx, 97, 398, 107, 398, '#2b1d3a', 2.6);
  } else {
    disc(ctx, 90, 398, 3, '#2b1d3a'); disc(ctx, 102, 398, 3, '#2b1d3a');
  }
  triangle(ctx, 93, 404, 99, 404, 96, 410, '#f2c14e');
  ellipse(ctx, 96, 426, 10, 13, '#c99a63');
  // observatory dome + telescope
  box(ctx, 196, 356, 168, 108, '#4a3a68');
  speckleField(ctx, 66, 90, { x: 200, y: 362, w: 160, h: 96 }, ['#3c2f58', '#584878']);
  ctx.fillStyle = '#8d9bb8'; ctx.beginPath();
  ctx.arc(280, 356, 92, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#6e7d9c'; ctx.lineWidth = 3;
  for (const dx of [-62, -32, 0, 32, 62]) {
    ctx.beginPath(); ctx.moveTo(280 + dx, 356);
    ctx.quadraticCurveTo(280 + dx * 0.7, 292, 280, 266); ctx.stroke();
  }
  box(ctx, 188, 350, 184, 12, '#6e7d9c');
  // slit + telescope tube (angle is a difference)
  const aim = changed.has('telescope') ? -0.52 : -0.92;
  ctx.save(); ctx.translate(318, 330); ctx.rotate(aim);
  roundBox(ctx, 0, -13, 118, 26, 10, '#d94f30');
  roundBox(ctx, 96, -16, 26, 32, 8, '#f2c14e');
  roundBox(ctx, -16, -9, 18, 18, 6, '#33263f');
  box(ctx, 30, -13, 8, 26, '#f7ead2'); box(ctx, 62, -13, 8, 26, '#f7ead2');
  ctx.restore();
  strokeLine(ctx, 318, 330, 296, 386, '#33263f', 7);
  strokeLine(ctx, 318, 330, 342, 386, '#33263f', 7);
  disc(ctx, 318, 330, 10, '#f2c14e');
  paintWindow(ctx, 224, 338, 28, 36, !changed.has('domewindow'));
  roundBox(ctx, 268, 398, 30, 66, 6, '#33263f');
  disc(ctx, 290, 432, 3, '#f2c14e');
  // astronomer cabin right
  box(ctx, 470, 398, 96, 66, '#5c4632');
  triangle(ctx, 460, 400, 576, 400, 518, 360, '#3c2f58');
  paintWindow(ctx, 486, 406, 28, 34, true);
  box(ctx, 486, 406, 13, 34, changed.has('cabinwindow') ? '#1f8a8c' : '#d95d7b');
  paintWindow(ctx, 528, 406, 24, 30, true);
  // path lamps + star-chart sign
  paintLamp(ctx, 356, 522, 58, true);
  paintLamp(ctx, 420, 528, 58, !changed.has('pathlamp'));
  box(ctx, 296, 500, 7, 44, '#4a3226');
  roundBox(ctx, 258, 462, 84, 44, 7, '#33263f');
  label(ctx, changed.has('sign') ? 'STARS' : 'STAR MAP', 300, 485, 19, '#ffd97a');
  // fox foreground
  const fox = '#e07b39';
  ellipse(ctx, 176, 538, 34, 17, fox);
  disc(ctx, 142, 522, 14, fox);
  triangle(ctx, 132, 512, 136, 496, 142, 510, fox);
  triangle(ctx, 146, 510, 154, 496, 156, 512, fox);
  triangle(ctx, 130, 528, 114, 536, 134, 538, '#f7ead2');
  disc(ctx, 138, 520, 2.6, '#2b1d3a');
  for (const dx of [-20, -8, 16, 28]) strokeLine(ctx, 176 + dx, 550, 176 + dx, 570, '#b5522f', 6);
  ctx.strokeStyle = fox; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(206, 532); ctx.quadraticCurveTo(240, 522, 244, 496); ctx.stroke();
  if (!changed.has('fox')) disc(ctx, 244, 494, 9, '#f7ead2');
  ellipse(ctx, 176, 546, 24, 10, '#f2c9a0');
  vignette(ctx, 0.2);
}
