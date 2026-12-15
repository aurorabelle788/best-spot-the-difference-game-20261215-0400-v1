// Boot, game state, input and the deterministic screenshot poses.
// The paintings are rendered once per level into offscreen canvases;
// each frame only composites panels, markers and HUD.

import { LEVELS, findDifferenceAt } from './levels-and-differences.js';
import { drawFrame, PANELS, BUTTONS, STAGE } from './render-hud-and-panels.js';
import {
  playFindChime, playMistakeThud, playHintShimmer,
  playLevelFanfare, playTimeWarning, setMuted, isMuted,
} from './sound-synth.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');

const state = {
  phase: 'title',
  levelIndex: 0,
  found: new Set(),
  completed: new Set(),
  score: 0, streak: 0, bestStreak: 0,
  hintsLeft: 3, hintsUsed: 0,
  timeLeft: 130, timeTotal: 130,
  mistakes: [], mistakesThisLevel: 0,
  sparkles: [],
  message: '', messageUntil: 0,
  hintDiff: null, hintUntil: 0,
  loupe: { on: false, panel: 1, x: 300, y: 300 },
  loupeLatched: false,
  crosshair: { visible: false, panel: 0, x: 300, y: 300 },
  shakeUntil: 0, shakePanel: 0,
  now: 0, lastStars: 0, completeAt: 0, lastWarningSecond: -1,
  shotMode: Boolean(shotName),
};

let pictures = [null, null];

function paintTwinPanels(levelIndex) {
  const level = LEVELS[levelIndex];
  const changedIds = new Set(level.differences.map((d) => d.id));
  pictures = [new Set(), changedIds].map((changed) => {
    const off = document.createElement('canvas');
    off.width = 1200; off.height = 1200;
    const offCtx = off.getContext('2d');
    offCtx.scale(2, 2);
    level.paint(offCtx, changed);
    return off;
  });
}

function say(text, seconds = 2.6) {
  state.message = text;
  state.messageUntil = state.now + seconds;
}

function startLevel(levelIndex, keepScore = true) {
  const level = LEVELS[levelIndex];
  state.levelIndex = levelIndex;
  state.found = new Set();
  state.streak = 0;
  state.hintsLeft = level.hints;
  state.hintsUsed = 0;
  state.timeTotal = level.seconds;
  state.timeLeft = level.seconds;
  state.mistakes = [];
  state.mistakesThisLevel = 0;
  state.sparkles = [];
  state.hintDiff = null;
  state.completeAt = 0;
  state.lastWarningSecond = -1;
  if (!keepScore) { state.score = 0; state.bestStreak = 0; state.completed = new Set(); }
  paintTwinPanels(levelIndex);
  state.phase = 'playing';
  say(level.intro, 3.4);
}

function finishLevel() {
  const frac = state.timeLeft / state.timeTotal;
  state.lastStars = frac > 0.45 && state.mistakesThisLevel <= 2 ? 3 : frac > 0.18 ? 2 : 1;
  state.score += Math.round(state.timeLeft) * 5;
  state.completed.add(state.levelIndex);
  state.phase = 'levelComplete';
  playLevelFanfare();
}

function markAt(panelIndex, pictureX, pictureY) {
  if (state.phase !== 'playing') return;
  const level = LEVELS[state.levelIndex];
  const diff = findDifferenceAt(level, pictureX, pictureY);
  if (diff && state.found.has(diff.id)) {
    say('Already ringed — keep hunting.');
    return;
  }
  if (diff) {
    state.found.add(diff.id);
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const points = 100 + (state.streak - 1) * 40;
    state.score += points;
    state.timeLeft = Math.min(state.timeTotal + 30, state.timeLeft + 6);
    state.sparkles.push({ x: diff.x, y: diff.y, at: state.now, seed: diff.x * 0.01 });
    if (state.hintDiff && state.hintDiff.id === diff.id) state.hintDiff = null;
    say(`${diff.label[0].toUpperCase()}${diff.label.slice(1)}!  +${points} · +6s`);
    playFindChime(state.streak);
    if (state.found.size === level.differences.length) state.completeAt = state.now + 0.95;
  } else {
    state.streak = 0;
    state.mistakesThisLevel += 1;
    state.mistakes.push({ panel: panelIndex, x: pictureX, y: pictureY, at: state.now });
    state.shakePanel = panelIndex;
    state.shakeUntil = state.now + 0.34;
    state.timeLeft = Math.max(0, state.timeLeft - 8);
    say('Nothing changed there.  −8 seconds');
    playMistakeThud();
    if (state.timeLeft <= 0) state.phase = 'gameOver';
  }
}

function spendHint() {
  if (state.phase !== 'playing') return;
  if (state.hintsLeft <= 0) { say('No hints left in this painting.'); return; }
  const level = LEVELS[state.levelIndex];
  const unfound = level.differences.filter((d) => !state.found.has(d.id));
  if (!unfound.length) return;
  const diff = unfound[state.hintsUsed % unfound.length];
  state.hintsUsed += 1;
  state.hintsLeft -= 1;
  state.score = Math.max(0, state.score - 150);
  state.hintDiff = diff;
  state.hintUntil = state.now + 4.5;
  const side = diff.x < 300 ? 'left half' : 'right half';
  const band = diff.y < 200 ? 'near the top' : diff.y > 420 ? 'near the bottom' : 'in the middle band';
  say(`Hint (−150): look ${band}, ${side}.`, 3.2);
  playHintShimmer();
}

function advanceOverlay() {
  if (state.phase === 'title' || state.phase === 'help') {
    if (state.phase === 'title') startLevel(0, false);
    else state.phase = state.returnPhase || 'playing';
  } else if (state.phase === 'paused') {
    state.phase = 'playing';
  } else if (state.phase === 'levelComplete') {
    if (state.levelIndex + 1 < LEVELS.length) startLevel(state.levelIndex + 1);
    else state.phase = 'campaignComplete';
  } else if (state.phase === 'gameOver') {
    startLevel(state.levelIndex);
  } else if (state.phase === 'campaignComplete') {
    startLevel(0, false);
  }
}

function stagePoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * STAGE.width / rect.width,
    y: (event.clientY - rect.top) * STAGE.height / rect.height,
  };
}

function panelAt(point) {
  for (let i = 0; i < PANELS.length; i++) {
    const p = PANELS[i];
    if (point.x >= p.x && point.x <= p.x + p.size && point.y >= p.y && point.y <= p.y + p.size) {
      return { panel: i, x: point.x - p.x, y: point.y - p.y };
    }
  }
  return null;
}

canvas.addEventListener('pointermove', (event) => {
  const point = stagePoint(event);
  const hit = panelAt(point);
  if (hit) {
    state.loupe.panel = hit.panel;
    state.loupe.x = hit.x; state.loupe.y = hit.y;
    state.crosshair.panel = hit.panel;
    state.crosshair.x = hit.x; state.crosshair.y = hit.y;
  }
  state.loupe.on = state.loupeLatched || event.shiftKey;
});

canvas.addEventListener('pointerdown', (event) => {
  const point = stagePoint(event);
  if (state.phase !== 'playing') { advanceOverlay(); return; }
  for (const button of BUTTONS) {
    if (point.x >= button.x && point.x <= button.x + button.w &&
        point.y >= button.y && point.y <= button.y + button.h) {
      pressButton(button.id);
      return;
    }
  }
  const hit = panelAt(point);
  if (hit) markAt(hit.panel, hit.x, hit.y);
});

function pressButton(id) {
  if (id === 'hint') spendHint();
  else if (id === 'loupe') { state.loupeLatched = !state.loupeLatched; state.loupe.on = state.loupeLatched; }
  else if (id === 'pause' && state.phase === 'playing') state.phase = 'paused';
  else if (id === 'help') { state.returnPhase = state.phase; state.phase = 'help'; }
}

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'tab') {
    event.preventDefault();
    state.crosshair.panel = 1 - state.crosshair.panel;
    state.crosshair.visible = true;
    return;
  }
  if (key === 'shift') { state.loupe.on = true; return; }
  if (state.phase !== 'playing') {
    if (key === 'enter' || key === ' ') { event.preventDefault(); advanceOverlay(); }
    else if (key === 'p' && state.phase === 'paused') state.phase = 'playing';
    else if (key === 'r' && state.phase === 'gameOver') startLevel(state.levelIndex);
    return;
  }
  const step = event.shiftKey ? 6 : 18;
  const moves = {
    arrowleft: [-step, 0], a: [-step, 0], arrowright: [step, 0], d: [step, 0],
    arrowup: [0, -step], w: [0, -step], arrowdown: [0, step], s: [0, step],
  };
  if (moves[key]) {
    event.preventDefault();
    state.crosshair.visible = true;
    state.crosshair.x = Math.max(8, Math.min(592, state.crosshair.x + moves[key][0]));
    state.crosshair.y = Math.max(8, Math.min(592, state.crosshair.y + moves[key][1]));
    state.loupe.panel = state.crosshair.panel;
    state.loupe.x = state.crosshair.x; state.loupe.y = state.crosshair.y;
  } else if (key === 'enter' || key === ' ') {
    event.preventDefault();
    markAt(state.crosshair.panel, state.crosshair.x, state.crosshair.y);
  } else if (key === 'h') spendHint();
  else if (key === 'l') pressButton('loupe');
  else if (key === 'p') state.phase = 'paused';
  else if (key === 'm') { setMuted(!isMuted()); say(isMuted() ? 'Sound off.' : 'Sound on.'); }
  else if (key === 'r') startLevel(state.levelIndex);
  else if (key === '?') pressButton('help');
});

window.addEventListener('keyup', (event) => {
  if (event.key.toLowerCase() === 'shift') state.loupe.on = state.loupeLatched;
});

function fitStageToWindow() {
  const scale = Math.min(window.innerWidth / STAGE.width, window.innerHeight / STAGE.height);
  canvas.style.width = `${Math.floor(STAGE.width * scale)}px`;
  canvas.style.height = `${Math.floor(STAGE.height * scale)}px`;
}
window.addEventListener('resize', fitStageToWindow);
fitStageToWindow();

// Screenshot poses: frozen, deterministic mid-hunt states (?shot=cover etc).
const SHOT_POSES = {
  cover: {
    level: 2, found: ['sign', 'awning', 'fruit', 'cat'], score: 1840, streak: 3,
    hintsLeft: 2, timeLeft: 94, message: 'The market cat is a different cat!  +180 · +6s',
    sparkleOn: 'cat', completed: [0, 1],
  },
  harbour: {
    level: 0, found: ['sail', 'beam'], score: 620, streak: 2,
    hintsLeft: 3, timeLeft: 102, message: 'The lighthouse beam went out!  +140 · +6s',
    sparkleOn: 'beam', completed: [],
  },
  hint: {
    level: 3, found: ['sunflower', 'fountain', 'cushion'], score: 1510, streak: 2,
    hintsLeft: 1, timeLeft: 88, message: 'Hint (−150): look near the top, right half.',
    hintOn: 'butterfly', loupeOn: 'butterfly', completed: [0, 1, 2],
  },
  alpine: {
    level: 1, found: ['scarf', 'star', 'curtain'], score: 980, streak: 3,
    hintsLeft: 2, timeLeft: 96, message: 'The snowman swapped scarves!  +180 · +6s',
    sparkleOn: 'scarf', completed: [0],
  },
  desert: {
    level: 4, found: ['saddle', 'tentflag', 'cactusflower', 'bird'], score: 2210, streak: 4,
    hintsLeft: 2, timeLeft: 83, message: 'The lead camel changed blankets!  +220 · +6s',
    sparkleOn: 'saddle', completed: [0, 1, 2, 3],
  },
  night: {
    level: 5, found: ['comet', 'aurora', 'telescope', 'owl', 'fox', 'sign', 'satellite'],
    score: 3420, streak: 5, hintsLeft: 1, timeLeft: 71,
    message: 'The satellite drifted away!  +260 · +6s',
    sparkleOn: 'satellite', completed: [0, 1, 2, 3, 4],
  },
};

function poseForScreenshot(name) {
  const pose = SHOT_POSES[name] || SHOT_POSES.cover;
  startLevel(pose.level, false);
  state.score = pose.score;
  state.streak = pose.streak;
  state.bestStreak = pose.streak;
  state.hintsLeft = pose.hintsLeft;
  state.timeLeft = pose.timeLeft;
  state.completed = new Set(pose.completed);
  for (const id of pose.found) state.found.add(id);
  const level = LEVELS[pose.level];
  if (pose.sparkleOn) {
    const diff = level.differences.find((d) => d.id === pose.sparkleOn);
    state.sparkles.push({ x: diff.x, y: diff.y, at: -0.28, seed: 0.7 });
  }
  if (pose.hintOn) {
    state.hintDiff = level.differences.find((d) => d.id === pose.hintOn);
    state.hintUntil = 999;
  }
  if (pose.loupeOn) {
    const diff = level.differences.find((d) => d.id === pose.loupeOn);
    state.loupe = { on: true, panel: 1, x: diff.x, y: diff.y };
  }
  state.now = 12;
  state.message = pose.message;
  state.messageUntil = 999;
  state.phase = 'playing';
}

if (shotName) poseForScreenshot(shotName);
else {
  const startAt = Math.max(0, Math.min(LEVELS.length - 1, Number(params.get('level') || 0)));
  paintTwinPanels(startAt);
  state.levelIndex = startAt;
  state.timeTotal = LEVELS[startAt].seconds;
  state.timeLeft = LEVELS[startAt].seconds;
}

let previousStamp = performance.now();
function frame(stamp) {
  const dt = Math.min(0.05, (stamp - previousStamp) / 1000);
  previousStamp = stamp;
  if (!state.shotMode) {
    state.now += dt;
    if (state.phase === 'playing') {
      if (state.completeAt && state.now >= state.completeAt) {
        state.completeAt = 0;
        finishLevel();
      } else if (!state.completeAt) {
        state.timeLeft -= dt;
        const whole = Math.ceil(state.timeLeft);
        if (whole <= 10 && whole > 0 && whole !== state.lastWarningSecond) {
          state.lastWarningSecond = whole;
          playTimeWarning();
        }
        if (state.timeLeft <= 0) { state.timeLeft = 0; state.phase = 'gameOver'; }
      }
    }
  }
  drawFrame(ctx, state, pictures);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
