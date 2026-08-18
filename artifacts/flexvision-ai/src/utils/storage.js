const KEY = 'flexvision-stats-v1';
const defaults = { xp: 0, highScore: 0, sessionCount: 0, bestPoseScore: 0, selectedMode: 'studio', preferences: { reducedMotion: false } };
export function readStats() { try { return { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { return defaults; } }
export function writeStats(patch) { const next = { ...readStats(), ...patch }; try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* storage can be unavailable in private contexts */ } return next; }
export function awardXp(amount, score = 0) { const current = readStats(); return writeStats({ xp: current.xp + amount, highScore: Math.max(current.highScore, score), bestPoseScore: Math.max(current.bestPoseScore, score) }); }