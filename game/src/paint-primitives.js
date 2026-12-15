// Brush-box: the small shapes every Twinlight scene is built from.
// All coordinates live in a 600x600 picture space; panels scale it up.

import { makeSeededRandom, randomBetween, pickFrom, shade } from './seeded-random-and-palette.js';

export function skyWash(ctx, top, middle, bottom) {
  const g = ctx.createLinearGradient(0, 0, 0, 600);
  g.addColorStop(0, top); g.addColorStop(0.55, middle); g.addColorStop(1, bottom);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 600);
}

export function disc(ctx, x, y, r, colour) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, colour, rot = 0) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2); ctx.fill();
}

export function box(ctx, x, y, w, h, colour) {
  ctx.fillStyle = colour; ctx.fillRect(x, y, w, h);
}

export function roundBox(ctx, x, y, w, h, r, colour) {
  ctx.fillStyle = colour; ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fill();
}

export function triangle(ctx, x1, y1, x2, y2, x3, y3, colour) {
  ctx.fillStyle = colour; ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath(); ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, colour, width = 2) {
  ctx.strokeStyle = colour; ctx.lineWidth = width; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
}

export function label(ctx, text, x, y, size, colour, align = 'center', weight = 700) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function speckleField(ctx, seed, count, region, colours, maxR = 2.2) {
  const rand = makeSeededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = randomBetween(rand, region.x, region.x + region.w);
    const y = randomBetween(rand, region.y, region.y + region.h);
    disc(ctx, x, y, randomBetween(rand, 0.7, maxR), pickFrom(rand, colours));
  }
}

export function paintCloud(ctx, x, y, scale, colour) {
  ellipse(ctx, x, y, 42 * scale, 15 * scale, colour);
  ellipse(ctx, x - 28 * scale, y + 5 * scale, 28 * scale, 11 * scale, colour);
  ellipse(ctx, x + 30 * scale, y + 6 * scale, 30 * scale, 12 * scale, colour);
  ellipse(ctx, x + 2 * scale, y - 10 * scale, 26 * scale, 14 * scale, colour);
}

export function paintBird(ctx, x, y, scale, colour) {
  ctx.strokeStyle = colour; ctx.lineWidth = 2.4 * scale; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 11 * scale, y); ctx.quadraticCurveTo(x - 4 * scale, y - 7 * scale, x, y);
  ctx.quadraticCurveTo(x + 4 * scale, y - 7 * scale, x + 11 * scale, y);
  ctx.stroke();
}

export function paintPine(ctx, x, y, height, colour, snow = null) {
  box(ctx, x - 3, y - height * 0.16, 6, height * 0.16, '#5a3d2b');
  for (let tier = 0; tier < 3; tier++) {
    const w = height * (0.42 - tier * 0.1), top = y - height + tier * height * 0.26;
    triangle(ctx, x - w / 2, top + height * 0.34, x + w / 2, top + height * 0.34, x, top, shade(colour, tier * 9));
    if (snow) triangle(ctx, x - w * 0.22, top + height * 0.15, x + w * 0.22, top + height * 0.15, x, top, snow);
  }
}

export function paintRoundTree(ctx, x, y, height, leafColour, fruitColour = null, seed = 7) {
  box(ctx, x - 4, y - height * 0.42, 8, height * 0.42, '#6b4632');
  strokeLine(ctx, x, y - height * 0.4, x - height * 0.2, y - height * 0.62, '#6b4632', 5);
  strokeLine(ctx, x, y - height * 0.4, x + height * 0.2, y - height * 0.66, '#6b4632', 5);
  const rand = makeSeededRandom(seed);
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2, d = height * randomBetween(rand, 0.1, 0.3);
    disc(ctx, x + Math.cos(a) * d, y - height * 0.72 + Math.sin(a) * d * 0.7,
      height * randomBetween(rand, 0.16, 0.24), shade(leafColour, Math.floor(randomBetween(rand, -14, 18))));
  }
  disc(ctx, x, y - height * 0.78, height * 0.26, leafColour);
  if (fruitColour) {
    for (let i = 0; i < 12; i++) {
      disc(ctx, x + randomBetween(rand, -height * 0.32, height * 0.32),
        y - height * randomBetween(rand, 0.52, 0.95), 3.4, fruitColour);
    }
  }
}

export function paintPerson(ctx, x, y, height, coat, hat, skin = '#e8b48c') {
  const headR = height * 0.11;
  strokeLine(ctx, x, y - height * 0.42, x - height * 0.13, y, '#3a2c4a', height * 0.07);
  strokeLine(ctx, x, y - height * 0.42, x + height * 0.14, y, '#3a2c4a', height * 0.07);
  roundBox(ctx, x - height * 0.16, y - height * 0.78, height * 0.32, height * 0.42, height * 0.1, coat);
  strokeLine(ctx, x - height * 0.14, y - height * 0.68, x - height * 0.3, y - height * 0.42, coat, height * 0.08);
  strokeLine(ctx, x + height * 0.14, y - height * 0.68, x + height * 0.3, y - height * 0.48, coat, height * 0.08);
  disc(ctx, x, y - height * 0.88, headR, skin);
  ellipse(ctx, x, y - height * 0.96, headR * 1.7, headR * 0.42, hat);
  roundBox(ctx, x - headR * 0.95, y - height * 1.08, headR * 1.9, headR * 1.1, 3, hat);
}

export function paintLamp(ctx, x, y, height, lit = true, glow = 'rgba(255,205,110,0.35)') {
  if (lit) disc(ctx, x, y - height, height * 0.34, glow);
  box(ctx, x - 2.5, y - height, 5, height, '#33263f');
  roundBox(ctx, x - 9, y - height - 14, 18, 22, 4, '#33263f');
  roundBox(ctx, x - 6, y - height - 11, 12, 16, 3, lit ? '#ffd97a' : '#5c5470');
  triangle(ctx, x - 12, y - height - 13, x + 12, y - height - 13, x, y - height - 24, '#33263f');
}

export function paintCrate(ctx, x, y, size, wood = '#a9743f', fill = null) {
  box(ctx, x, y, size, size, wood);
  ctx.strokeStyle = shade(wood, -38); ctx.lineWidth = 2;
  ctx.strokeRect(x + 1, y + 1, size - 2, size - 2);
  strokeLine(ctx, x, y, x + size, y + size, shade(wood, -30), 2);
  strokeLine(ctx, x + size, y, x, y + size, shade(wood, -30), 2);
  if (fill) {
    const rand = makeSeededRandom(x * 3 + y);
    for (let i = 0; i < 7; i++) disc(ctx, x + 6 + rand() * (size - 12), y - 2 + rand() * 6, 5, fill);
  }
}

export function paintBarrel(ctx, x, y, w, h, colour = '#8a5a34') {
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2, colour);
  box(ctx, x + 2, y + 4, w - 4, h - 8, colour);
  ellipse(ctx, x + w / 2, y + 5, w / 2 - 2, 6, shade(colour, 26));
  strokeLine(ctx, x + 1, y + h * 0.3, x + w - 1, y + h * 0.3, shade(colour, -45), 3);
  strokeLine(ctx, x + 1, y + h * 0.72, x + w - 1, y + h * 0.72, shade(colour, -45), 3);
}

export function paintFlowerPatch(ctx, seed, x, y, w, colours, count = 26) {
  const rand = makeSeededRandom(seed);
  for (let i = 0; i < count; i++) {
    const fx = x + rand() * w, fy = y + rand() * 26;
    strokeLine(ctx, fx, fy + 9, fx, fy, '#3f7d4e', 1.6);
    disc(ctx, fx, fy, randomBetween(rand, 2.6, 4.4), pickFrom(rand, colours));
    disc(ctx, fx, fy, 1.3, '#fff3c4');
  }
}

export function paintBunting(ctx, x1, y1, x2, y2, sag, colours, skipIndex = -1) {
  const steps = 11;
  ctx.strokeStyle = 'rgba(43,29,58,0.75)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(x1, y1);
  ctx.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); ctx.stroke();
  for (let i = 1; i < steps; i++) {
    if (i === skipIndex) continue;
    const t = i / steps;
    const px = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
    const py = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
    triangle(ctx, px - 8, py, px + 8, py, px, py + 17, colours[i % colours.length]);
  }
}

export function paintWindow(ctx, x, y, w, h, lit, frame = '#4a3550') {
  roundBox(ctx, x - 3, y - 3, w + 6, h + 6, 4, frame);
  box(ctx, x, y, w, h, lit ? '#ffd97a' : '#39506b');
  strokeLine(ctx, x + w / 2, y, x + w / 2, y + h, frame, 2.4);
  strokeLine(ctx, x, y + h / 2, x + w, y + h / 2, frame, 2.4);
  if (lit) { box(ctx, x + 2, y + 2, w / 2 - 4, h / 2 - 4, 'rgba(255,246,200,0.8)'); }
}

export function paintStarField(ctx, seed, count, maxY = 380, colour = '#fff8e0') {
  const rand = makeSeededRandom(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * 600, y = rand() * maxY, r = randomBetween(rand, 0.7, 2.1);
    disc(ctx, x, y, r, colour);
    if (r > 1.8) { strokeLine(ctx, x - 5, y, x + 5, y, 'rgba(255,248,224,0.55)', 1.2); strokeLine(ctx, x, y - 5, x, y + 5, 'rgba(255,248,224,0.55)', 1.2); }
  }
}

export function vignette(ctx, strength = 0.16) {
  const g = ctx.createRadialGradient(300, 290, 240, 300, 300, 470);
  g.addColorStop(0, 'rgba(20,10,30,0)');
  g.addColorStop(1, `rgba(20,10,30,${strength})`);
  ctx.fillStyle = g; ctx.fillRect(0, 0, 600, 600);
}
