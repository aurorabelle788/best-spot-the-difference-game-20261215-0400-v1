// Deterministic randomness: every scene paints identically on every load,
// which keeps the hunt fair and the screenshots stable. No Math.random here.

export function makeSeededRandom(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state ^= state << 13; state >>>= 0;
    state ^= state >> 17;
    state ^= state << 5; state >>>= 0;
    return state / 4294967296;
  };
}

export function randomBetween(rand, low, high) {
  return low + rand() * (high - low);
}

export function pickFrom(rand, list) {
  return list[Math.floor(rand() * list.length) % list.length];
}

// Shared ink: warm paper, deep plum shadows, brass highlights. Every scene
// borrows from this family so the two panels always read as one painting.
export const INK = {
  plum: '#2b1d3a', plumSoft: '#46325e', paper: '#f7ead2', brass: '#e8b44a',
  coral: '#e4572e', teal: '#1f8a8c', leaf: '#4c956c', rose: '#d95d7b',
  sky: '#8ec9e8', cream: '#fff6e3', bark: '#6b4632', stone: '#8d8577',
};

export function shade(hex, amount) {
  const n = parseInt(hex.slice(1), 16);
  const clamp = (v) => Math.max(0, Math.min(255, Math.round(v)));
  const r = clamp((n >> 16) + amount), g = clamp(((n >> 8) & 255) + amount), b = clamp((n & 255) + amount);
  return `rgb(${r},${g},${b})`;
}
