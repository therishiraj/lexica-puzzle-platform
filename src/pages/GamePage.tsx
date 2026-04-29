import { useGame } from '../hooks/useGame';
import { GameBoard } from '../components/game/GameBoard';
import { Keyboard } from '../components/game/Keyboard';
import { getTodayString } from '../lib/puzzleEngine';
import dayjs from 'dayjs';

export default function GamePage() {
  const {
    board, phase, message, letterMap, shakeRow, revealRow,
    addLetter, deleteLetter, submitGuess, answer
  } = useGame();

  const today = dayjs(getTodayString()).format('dddd, MMMM D');

  return (
    <div className="max-w-xl mx-auto flex flex-col items-center min-h-[calc(100vh-56px)]">
      {/* Date */}
      <div className="mt-4 mb-2 text-center">
        <p className="font-body text-sm text-ink/40 tracking-wide">{today}</p>
      </div>

      {/* Toast message */}
      <div className={`
        transition-all duration-200 overflow-hidden
        ${message ? 'opacity-100 max-h-12 mb-2' : 'opacity-0 max-h-0'}
      `}>
        <div className="bg-ink text-paper font-body font-semibold text-sm px-5 py-2 rounded-full">
          {message}
        </div>
      </div>

      {/* Board */}
      <GameBoard board={board} shakeRow={shakeRow} revealRow={revealRow} />

      {/* Phase banners */}
      {phase === 'won' && (
        <div className="text-center py-4 animate-fade-up">
          <div className="text-4xl mb-2">🎉</div>
          <p className="font-display text-2xl font-bold text-ink">Brilliant!</p>
          <p className="font-body text-sm text-ink/60 mt-1">
            Come back tomorrow for the next puzzle
          </p>
        </div>
      )}
      {phase === 'lost' && (
        <div className="text-center py-4 animate-fade-up">
          <p className="font-display text-2xl font-bold text-crimson">Better luck tomorrow</p>
          <p className="font-body text-sm text-ink/60 mt-1">
            The word was <span className="font-mono font-bold">{answer}</span>
          </p>
        </div>
      )}

      {/* Spacer */}
      <div className="flex-1" />

      {/* Keyboard */}
      <Keyboard
        letterMap={letterMap}
        onLetter={addLetter}
        onDelete={deleteLetter}
        onEnter={submitGuess}
        disabled={phase !== 'playing'}
      />
    </div>
  );
}
