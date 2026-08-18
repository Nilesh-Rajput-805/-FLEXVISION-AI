import { useCallback, useState } from 'react';
import { awardXp, readStats, writeStats } from '../utils/storage';

export function useSessionStats() {
  const [stats, setStats] = useState(readStats);
  const addXp = useCallback((amount, score = 0) => setStats(awardXp(amount, score)), []);
  const update = useCallback((patch) => setStats(writeStats(patch)), []);
  return { stats, addXp, update };
}