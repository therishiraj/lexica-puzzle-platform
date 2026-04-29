import { memo } from 'react';
import type { Tile } from '../../types';

interface TileProps {
  tile: Tile;
  colIdx: number;
  isRevealRow: boolean;
}

const STATE_STYLES: Record<string, string> = {
  idle: 'bg-transparent border-2 border-mist text-ink',
  active: 'bg-transparent border-2 border-slate text-ink scale-105',
  correct: 'bg-gold border-gold text-ink',
  present: 'bg-crimson border-crimson text-paper',
  absent: 'bg-slate border-slate text-paper',
};

export const GameTile = memo(function GameTile({ tile, colIdx, isRevealRow }: TileProps) {
  const base = STATE_STYLES[tile.state] ?? STATE_STYLES.idle;
  const delay = isRevealRow ? `${colIdx * 0.12}s` : '0s';

  return (
    <div
      className={`
        w-14 h-14 flex items-center justify-center
        font-display font-bold text-2xl uppercase
        rounded select-none transition-all duration-150
        ${base}
        ${isRevealRow && tile.state !== 'idle' ? 'tile-reveal' : ''}
        ${tile.letter && !isRevealRow ? 'tile-pop' : ''}
      `}
      style={{ animationDelay: delay }}
    >
      {tile.letter}
    </div>
  );
});
