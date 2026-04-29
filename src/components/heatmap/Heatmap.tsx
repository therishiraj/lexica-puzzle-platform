import { memo, useMemo } from 'react';
import { useHeatmap, type HeatmapDay } from '../../hooks/useHeatmap';
import dayjs from 'dayjs';

const LEVEL_COLORS = [
  'bg-mist',           // 0 - no activity
  'bg-crimson/60',     // 1 - played, lost
  'bg-gold/70',        // 2 - played, won
  'bg-gold',           // 3 - won fast (≤3 attempts)
];

const LEVEL_LABELS = ['No activity', 'Played & lost', 'Played & won', 'Won in ≤3 tries'];

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];

interface CellProps { day: HeatmapDay }

const HeatCell = memo(function HeatCell({ day }: CellProps) {
  const label = day.activity
    ? `${day.date}: ${day.activity.won ? `Won in ${day.activity.attempts}` : 'Lost'}`
    : day.date;

  return (
    <div
      title={label}
      className={`heatmap-cell w-3 h-3 rounded-sm cursor-pointer ${LEVEL_COLORS[day.level]}`}
    />
  );
});

export function Heatmap() {
  const { weeks, streakInfo, loading } = useHeatmap();

  const monthLabels = useMemo(() => {
    const labels: Array<{ month: string; col: number }> = [];
    let lastMonth = -1;
    weeks.forEach((week, col) => {
      const firstDay = week[0];
      if (!firstDay) return;
      const m = dayjs(firstDay.date).month();
      if (m !== lastMonth) {
        labels.push({ month: MONTHS[m], col });
        lastMonth = m;
      }
    });
    return labels;
  }, [weeks]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="bg-paper rounded-2xl p-6 border border-mist">
      <h2 className="font-display text-2xl text-ink mb-6">Activity</h2>

      {/* Streak stats */}
      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Current Streak', value: streakInfo.current, suffix: '🔥' },
          { label: 'Max Streak', value: streakInfo.max, suffix: '⚡' },
          { label: 'Puzzles Played', value: streakInfo.totalPlayed, suffix: '🎮' },
          { label: 'Win Rate', value: streakInfo.totalPlayed > 0 ? Math.round((streakInfo.totalWon / streakInfo.totalPlayed) * 100) : 0, suffix: '%' },
        ].map(({ label, value, suffix }) => (
          <div key={label} className="text-center">
            <div className="font-display text-3xl font-bold text-ink">
              {value}<span className="text-xl ml-1">{suffix}</span>
            </div>
            <div className="font-body text-xs text-ink/50 mt-1">{label}</div>
          </div>
        ))}
      </div>

      {/* Heatmap grid */}
      <div className="overflow-x-auto">
        <div className="inline-flex gap-1 min-w-0">
          {/* Day labels */}
          <div className="flex flex-col gap-1 pt-5 mr-1">
            {DAYS.map((d, i) => (
              <div
                key={d}
                className="h-3 flex items-center text-[9px] font-mono text-ink/30"
                style={{ visibility: i % 2 === 0 ? 'hidden' : 'visible' }}
              >
                {d}
              </div>
            ))}
          </div>

          {/* Grid */}
          <div>
            {/* Month labels */}
            <div className="flex gap-1 mb-1" style={{ paddingLeft: 0 }}>
              {weeks.map((_, col) => {
                const found = monthLabels.find(m => m.col === col);
                return (
                  <div key={col} className="w-3 text-[9px] font-mono text-ink/40 text-center">
                    {found ? found.month : ''}
                  </div>
                );
              })}
            </div>

            {/* Cells */}
            <div className="flex gap-1">
              {weeks.map((week, wIdx) => (
                <div key={wIdx} className="flex flex-col gap-1">
                  {week.map((day, dIdx) => (
                    <HeatCell key={dIdx} day={day} />
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-4 flex-wrap">
        <span className="font-body text-xs text-ink/40">Less</span>
        {LEVEL_COLORS.map((cls, i) => (
          <div key={i} className="flex items-center gap-1" title={LEVEL_LABELS[i]}>
            <div className={`w-3 h-3 rounded-sm ${cls}`} />
          </div>
        ))}
        <span className="font-body text-xs text-ink/40">More</span>
      </div>
    </div>
  );
}
