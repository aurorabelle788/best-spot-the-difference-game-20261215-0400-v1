// Drawing the frame around the twin paintings: HUD, markers, loupe, cards.
// The paintings themselves arrive as offscreen canvases painted once a level.

import { LEVELS } from './levels-and-differences.js';

export const STAGE = { width: 1280, height: 800 };
export const PANELS = [
  { x: 28, y: 108, size: 600, tag: 'ORIGINAL' },
  { x: 652, y: 108, size: 600, tag: 'THE TWIN' },
];

export const BUTTONS = [
  { id: 'hint', x: 806, y: 726, w: 104, h: 46, label: 'Hint' },
  { id: 'loupe', x: 920, y: 726, w: 104, h: 46, label: 'Loupe' },
  { id: 'pause', x: 1034, y: 726, w: 104, h: 46, label: 'Pause' },
  { id: 'help', x: 1148, y: 726, w: 104, h: 46, label: 'Help' },
];

function pill(ctx, x, y, w, h, fill) {
  ctx.fillStyle = fill; ctx.beginPath(); ctx.roundRect(x, y, w, h, h / 2); ctx.fill();
}

function hudText(ctx, text, x, y, size, colour, align = 'center', weight = 800) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px 'Segoe UI', system-ui, sans-serif`;
  ctx.textAlign = align; ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawBackdrop(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 800);
  g.addColorStop(0, '#241839'); g.addColorStop(0.5, '#1c1230'); g.addColorStop(1, '#150d26');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(232,180,74,0.5)';
  for (let x = 24; x < 1280; x += 48) { ctx.beginPath(); ctx.arc(x, 12, 2, 0, Math.PI * 2); ctx.fill(); }
}

function drawTopBar(ctx, state) {
  const level = LEVELS[state.levelIndex];
  const total = level.differences.length;
  const found = state.found.size;
  hudText(ctx, 'TWINLIGHT ATELIER', 30, 30, 21, '#e8b44a', 'left');
  hudText(ctx, `Level ${state.levelIndex + 1} · ${level.name}`, 30, 62, 19, '#f7ead2', 'left', 600);
  // the counter the whole game is about, big enough to read at thumbnail size
  pill(ctx, 428, 14, 424, 62, '#f7ead2');
  hudText(ctx, `FOUND ${found} / ${total}  ·  ${total - found} LEFT`, 640, 46, 34, '#2b1d3a');
  hudText(ctx, `SCORE ${state.score}`, 1250, 30, 22, '#f7ead2', 'right');
  const streakText = state.streak > 1 ? `STREAK ×${state.streak}` : 'find one to start a streak';
  hudText(ctx, streakText, 1250, 62, 18, state.streak > 1 ? '#ffb45e' : '#b8a8cc', 'right', 700);
  // timer bar: drains left to right, warms up as it empties
  const frac = Math.max(0, Math.min(1, state.timeLeft / state.timeTotal));
  ctx.fillStyle = 'rgba(247,234,210,0.18)'; ctx.fillRect(0, 88, 1280, 12);
  const urgent = state.timeLeft <= 20;
  ctx.fillStyle = urgent ? (Math.floor(state.now * 3) % 2 ? '#e4572e' : '#ff7a4d') : '#e8b44a';
  ctx.fillRect(0, 88, 1280 * frac, 12);
  pill(ctx, 866, 20, 104, 52, urgent ? '#e4572e' : 'rgba(247,234,210,0.16)');
  hudText(ctx, `⏱ ${formatClock(state.timeLeft)}`, 918, 47, 25, urgent ? '#ffffff' : '#ffd97a');
}

function drawPanel(ctx, state, panelIndex, picture) {
  const panel = PANELS[panelIndex];
  const shaking = state.now < state.shakeUntil && state.shakePanel === panelIndex;
  const dx = shaking ? Math.sin(state.now * 70) * 5 : 0;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 8;
  ctx.fillStyle = '#0f0a1e'; ctx.fillRect(panel.x - 4 + dx, panel.y - 4, panel.size + 8, panel.size + 8);
  ctx.restore();
  ctx.drawImage(picture, panel.x + dx, panel.y, panel.size, panel.size);
  ctx.strokeStyle = '#e8b44a'; ctx.lineWidth = 3;
  ctx.strokeRect(panel.x + dx, panel.y, panel.size, panel.size);
  pill(ctx, panel.x + 12 + dx, panel.y + 12, 118, 30, 'rgba(27,18,48,0.82)');
  hudText(ctx, panel.tag, panel.x + 71 + dx, panel.y + 28, 16, '#ffd97a');
  drawMarkers(ctx, state, panel, dx);
  if (state.hintDiff && state.now < state.hintUntil) drawHintHalo(ctx, state, panel, dx);
  for (const mistake of state.mistakes) {
    if (mistake.panel !== panelIndex) continue;
    const age = state.now - mistake.at;
    if (age > 0.8) continue;
    const x = panel.x + mistake.x + dx, y = panel.y + mistake.y;
    ctx.strokeStyle = `rgba(228,60,50,${1 - age / 0.8})`; ctx.lineWidth = 7; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x - 17, y - 17); ctx.lineTo(x + 17, y + 17);
    ctx.moveTo(x + 17, y - 17); ctx.lineTo(x - 17, y + 17);
    ctx.stroke();
  }
}

function drawMarkers(ctx, state, panel, dx) {
  const level = LEVELS[state.levelIndex];
  for (const diff of level.differences) {
    if (!state.found.has(diff.id)) continue;
    const x = panel.x + diff.x + dx, y = panel.y + diff.y;
    const r = Math.max(27, diff.r * 0.78);
    ctx.strokeStyle = 'rgba(27,18,48,0.85)'; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = '#ffd23e'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#1f8a8c'; ctx.beginPath();
    ctx.arc(x + r * 0.72, y - r * 0.72, 13, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x + r * 0.72 - 6, y - r * 0.72);
    ctx.lineTo(x + r * 0.72 - 1.5, y - r * 0.72 + 5);
    ctx.lineTo(x + r * 0.72 + 7, y - r * 0.72 - 5);
    ctx.stroke();
  }
  for (const spark of state.sparkles) {
    const age = state.now - spark.at;
    if (age < 0 || age > 0.85) continue;
    const t = age / 0.85;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + spark.seed;
      const d = 14 + t * 52;
      const x = panel.x + spark.x + Math.cos(a) * d + dx;
      const y = panel.y + spark.y + Math.sin(a) * d - t * 16;
      ctx.fillStyle = `rgba(255,210,62,${1 - t})`;
      ctx.beginPath(); ctx.arc(x, y, 3.6 - t * 2.2, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawHintHalo(ctx, state, panel, dx) {
  const diff = state.hintDiff;
  const pulse = 0.5 + 0.5 * Math.sin(state.now * 5.2);
  const x = panel.x + diff.x + dx, y = panel.y + diff.y;
  const r = 74 + pulse * 20;
  const g = ctx.createRadialGradient(x, y, 8, x, y, r);
  g.addColorStop(0, 'rgba(255,224,140,0.34)');
  g.addColorStop(0.75, 'rgba(255,224,140,0.13)');
  g.addColorStop(1, 'rgba(255,224,140,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = `rgba(255,217,122,${0.55 + pulse * 0.4})`;
  ctx.lineWidth = 3.4; ctx.setLineDash([11, 9]); ctx.lineDashOffset = -state.now * 26;
  ctx.beginPath(); ctx.arc(x, y, r * 0.82, 0, Math.PI * 2); ctx.stroke();
  ctx.setLineDash([]);
}

function drawLoupe(ctx, state, pictures) {
  if (!state.loupe.on) return;
  const panel = PANELS[state.loupe.panel];
  const cx = panel.x + state.loupe.x, cy = panel.y + state.loupe.y;
  const radius = 98, zoom = 2.25;
  const src = pictures[state.loupe.panel];
  const srcScale = src.width / 600;
  const half = radius / zoom;
  ctx.save();
  ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2); ctx.clip();
  ctx.drawImage(src,
    (state.loupe.x - half) * srcScale, (state.loupe.y - half) * srcScale,
    half * 2 * srcScale, half * 2 * srcScale,
    cx - radius, cy - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.strokeStyle = '#2b1d3a'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#e8b44a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(cx, cy, radius + 3, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#8a6238'; ctx.lineWidth = 15; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + radius * 0.72, cy + radius * 0.72);
  ctx.lineTo(cx + radius * 1.22, cy + radius * 1.22);
  ctx.stroke();
  pill(ctx, cx - 58, cy - radius - 38, 116, 28, 'rgba(27,18,48,0.88)');
  hudText(ctx, 'LOUPE ×2.25', cx, cy - radius - 23, 15, '#ffd97a');
}

function drawCrosshair(ctx, state) {
  if (!state.crosshair.visible || state.phase !== 'playing') return;
  const panel = PANELS[state.crosshair.panel];
  const x = panel.x + state.crosshair.x, y = panel.y + state.crosshair.y;
  ctx.strokeStyle = 'rgba(27,18,48,0.8)'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x, y, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y); ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
  ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12); ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
  ctx.stroke();
}

function drawBottomBar(ctx, state) {
  LEVELS.forEach((level, i) => {
    const x = 44 + i * 62, y = 750;
    const done = state.completed.has(i);
    const current = i === state.levelIndex;
    ctx.fillStyle = done ? '#1f8a8c' : current ? '#e8b44a' : 'rgba(247,234,210,0.22)';
    ctx.beginPath(); ctx.arc(x, y, current ? 21 : 17, 0, Math.PI * 2); ctx.fill();
    hudText(ctx, done ? '✓' : String(i + 1), x, y + 1, 18, current || done ? '#2b1d3a' : '#b8a8cc');
    if (current) hudText(ctx, level.short, x, 786, 14, '#ffd97a');
  });
  hudText(ctx, 'Click either painting · Arrows + Enter · H hint · L loupe · P pause · M mute',
    640, 786, 15.5, '#b8a8cc', 'center', 600);
  if (state.message && state.now < state.messageUntil) {
    pill(ctx, 384, 718, 408, 40, 'rgba(247,234,210,0.95)');
    hudText(ctx, state.message, 588, 739, 17.5, '#2b1d3a');
  }
  for (const button of BUTTONS) {
    const active = (button.id === 'loupe' && state.loupe.on) || (button.id === 'pause' && state.phase === 'paused');
    ctx.fillStyle = active ? '#e8b44a' : 'rgba(247,234,210,0.16)';
    ctx.beginPath(); ctx.roundRect(button.x, button.y, button.w, button.h, 12); ctx.fill();
    ctx.strokeStyle = 'rgba(232,180,74,0.65)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(button.x, button.y, button.w, button.h, 12); ctx.stroke();
    const suffix = button.id === 'hint' ? ` (${state.hintsLeft})` : '';
    hudText(ctx, button.label + suffix, button.x + button.w / 2, button.y + button.h / 2 + 1, 19,
      active ? '#2b1d3a' : '#f7ead2');
  }
}

function drawCard(ctx, title, lines, footer) {
  ctx.fillStyle = 'rgba(16,10,30,0.62)'; ctx.fillRect(0, 100, 1280, 620);
  ctx.fillStyle = '#f7ead2'; ctx.beginPath(); ctx.roundRect(340, 238, 600, 330, 24); ctx.fill();
  ctx.strokeStyle = '#e8b44a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.roundRect(340, 238, 600, 330, 24); ctx.stroke();
  hudText(ctx, title, 640, 300, 40, '#2b1d3a');
  lines.forEach((line, i) => hudText(ctx, line, 640, 356 + i * 36, 21, '#46325e', 'center', 600));
  pill(ctx, 490, 486, 300, 52, '#2b1d3a');
  hudText(ctx, footer, 640, 513, 21, '#ffd97a');
}

function drawOverlay(ctx, state) {
  const level = LEVELS[state.levelIndex];
  if (state.phase === 'title') {
    drawCard(ctx, 'Twinlight Atelier', [
      'Two paintings. One is lying to you.',
      `Level 1 · ${level.name} — ${level.differences.length} differences hide in plain sight.`,
      'Click a change in either painting to ring it.',
      'Finds buy time. Mistakes cost it. Hints cost score.',
    ], '▶  CLICK OR PRESS ENTER');
  } else if (state.phase === 'help') {
    drawCard(ctx, 'How to hunt', [
      'Mouse: click the spot that changed, in either panel.',
      'Keyboard: arrows / WASD aim, Tab swaps panel, Enter marks.',
      'H spends a hint — a halo breathes around one change.',
      'Hold Shift or press L for the brass loupe. P pause, R restart.',
    ], 'BACK TO THE PAINTINGS');
  } else if (state.phase === 'paused') {
    drawCard(ctx, 'Paused', ['The paintings are holding still for you.'], 'RESUME  (P)');
  } else if (state.phase === 'levelComplete') {
    const stars = '★'.repeat(state.lastStars) + '☆'.repeat(3 - state.lastStars);
    drawCard(ctx, `${level.name} — solved!`, [
      stars,
      `Time left ${formatClock(state.timeLeft)} · mistakes ${state.mistakesThisLevel}`,
      `Score ${state.score} · best streak ×${state.bestStreak}`,
      state.levelIndex + 1 < LEVELS.length ? `Next: ${LEVELS[state.levelIndex + 1].name}` : 'That was the last painting.',
    ], state.levelIndex + 1 < LEVELS.length ? 'NEXT PAINTING  ▶' : 'FINISH  ▶');
  } else if (state.phase === 'gameOver') {
    drawCard(ctx, 'The light faded…', [
      `${level.differences.length - state.found.size} differences kept their secret.`,
      `Score ${state.score} · found ${state.found.size} of ${level.differences.length}`,
      'The twin is patient. Look again, slower.',
    ], 'RETRY THIS PAINTING  (R)');
  } else if (state.phase === 'campaignComplete') {
    drawCard(ctx, 'Master of the Twinlight', [
      'All six paintings surrendered their secrets.',
      `Final score ${state.score} · best streak ×${state.bestStreak}`,
      'Every ring you placed was earned by looking twice.',
    ], 'PLAY AGAIN FROM LEVEL 1');
  }
}

export function drawFrame(ctx, state, pictures) {
  drawBackdrop(ctx);
  drawTopBar(ctx, state);
  drawPanel(ctx, state, 0, pictures[0]);
  drawPanel(ctx, state, 1, pictures[1]);
  drawCrosshair(ctx, state);
  drawLoupe(ctx, state, pictures);
  drawBottomBar(ctx, state);
  drawOverlay(ctx, state);
}
