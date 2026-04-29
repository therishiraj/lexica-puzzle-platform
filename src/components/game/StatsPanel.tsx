import { useEffect, useState } from 'react';
import { computeStats } from '../../lib/db';
import type { Stats } from '../../types';

export function StatsPanel() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    computeStats().then(setStats);
  }, []);

  if (!stats) return null;

  const maxDist = Math.max(...Object.values(stats.distribution), 1);

  return (
    <div className="bg-paper rounded-2xl p-6 border border-mist">
      <h2 className="font-display text-2xl text-ink mb-6">Statistics</h2>

      {/* Summary */}
      <div className="grid grid-cols-4 gap-3 mb-8">
        {[
          { label: 'Played', value: stats.played },
          { label: 'Win %', value: stats.played > 0 ? Math.round((stats.won / stats.played) * 100) : 0 },
          { label: 'Streak', value: stats.currentStreak },
          { label: 'Best', value: stats.maxStreak },
        ].map(({ label, value }) => (
          <div key={label} className="text-center">
            <div className="font-display text-3xl font-bold text-ink">{value}</div>
            <div className="font-body text-xs text-ink/50 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Distribution */}
      <h3 className="font-body font-semibold text-sm text-ink/60 uppercase tracking-widest mb-4">
        Guess Distribution
      </h3>
      <div className="space-y-2">
        {[1,2,3,4,5,6].map(attempt => {
          const count = stats.distribution[attempt] ?? 0;
          const pct = Math.round((count / maxDist) * 100);
          return (
            <div key={attempt} className="flex items-center gap-3">
              <span className="font-mono text-sm text-ink/60 w-4">{attempt}</span>
              <div className="flex-1 h-7 bg-mist rounded overflow-hidden">
                <div
                  className="h-full bg-gold flex items-center justify-end pr-2 transition-all duration-700"
                  style={{ width: `${Math.max(pct, count > 0 ? 8 : 0)}%` }}
                >
                  {count > 0 && (
                    <span className="font-mono text-xs font-bold text-ink">{count}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
