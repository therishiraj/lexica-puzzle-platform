import { memo } from 'react';
import { GameTile } from './GameTile';
import type { Tile } from '../../types';

interface BoardProps {
  board: Tile[][];
  shakeRow: number | null;
  revealRow: number | null;
}

export const GameBoard = memo(function GameBoard({ board, shakeRow, revealRow }: BoardProps) {
  return (
    <div className="flex flex-col gap-2 items-center py-6">
      {board.map((row, rowIdx) => (
        <div
          key={rowIdx}
          className={`flex gap-2 ${shakeRow === rowIdx ? 'animate-shake' : ''}`}
        >
          {row.map((tile, colIdx) => (
            <GameTile
              key={colIdx}
              tile={tile}
              colIdx={colIdx}
              isRevealRow={revealRow === rowIdx}
            />
          ))}
        </div>
      ))}
    </div>
  );
});
