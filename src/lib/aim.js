// IGL AIM LAB scoring: pure helpers (unit-tested in tests/reducer.test.mjs).
export const ROUND_MS = 15000
export const TARGET_MS = 1400 // a target left alone this long jumps somewhere else

// Score thresholds, lowest first. Under 60% accuracy drops you one tier: spraying the screen doesn't rank up.
export const RANKS = [
  { name: 'IRON', min: 0, color: '#8a8f98' },
  { name: 'SILVER', min: 12, color: '#c9d3df' },
  { name: 'GOLD', min: 18, color: '#ffcf5a' },
  { name: 'DIAMOND', min: 24, color: '#b48cff' },
  { name: 'ASCENDANT 3', min: 30, color: '#2ee59d' },
]

export function rankFor(score, accuracy) {
  let i = RANKS.reduce((best, r, j) => (score >= r.min ? j : best), 0)
  if (accuracy < 60 && i > 0) i -= 1
  return RANKS[i]
}

/** hits, misses (clicks that missed), reaction times in ms → the result card. */
export function summarize(hits, misses, reactions) {
  const shots = hits + misses
  const accuracy = shots ? Math.round((hits / shots) * 100) : 0
  const avgMs = reactions.length ? Math.round(reactions.reduce((a, b) => a + b, 0) / reactions.length) : 0
  return { score: hits, accuracy, avgMs, rank: rankFor(hits, accuracy) }
}

export const shareText = ({ score, accuracy, avgMs, rank }) =>
  `🎯 IGL AIM LAB: ${score} targets in 15s · ${accuracy}% accuracy · ${avgMs}ms avg reaction · ${rank.name}. Beat my score → https://vedantmazumdar.com`
