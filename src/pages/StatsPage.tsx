import { StatsPanel } from '../components/game/StatsPanel';
import { Heatmap } from '../components/heatmap/Heatmap';

export default function StatsPage() {
  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
      <StatsPanel />
      <Heatmap />
    </div>
  );
}
