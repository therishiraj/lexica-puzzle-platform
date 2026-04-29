import { useState, useEffect, useCallback, useRef } from 'react';
import { getDailyWord, validateGuess, isValidWord, getTodayString } from '../lib/puzzleEngine';
import { getResult, saveResult } from '../lib/db';
import type { Tile, GamePhase } from '../types';

const MAX_ATTEMPTS = 6;
const WORD_LENGTH = 5;

function emptyBoard(): Tile[][] {
  return Array.from({ length: MAX_ATTEMPTS }, () =>
    Array.from({ length: WORD_LENGTH }, (): Tile => ({ letter: '', state: 'idle' }))
  );
}

export function useGame() {
  const answer = getDailyWord();
  const today = getTodayString();

  const [board, setBoard] = useState<Tile[][]>(emptyBoard);
  const [currentRow, setCurrentRow] = useState(0);
  const [currentCol, setCurrentCol] = useState(0);
  const [phase, setPhase] = useState<GamePhase>('playing');
  const [message, setMessage] = useState('');
  const [letterMap, setLetterMap] = useState<Record<string, Tile['state']>>({});
  const [shakeRow, setShakeRow] = useState<number | null>(null);
  const [revealRow, setRevealRow] = useState<number | null>(null);
  const startTime = useRef(Date.now());

  useEffect(() => {
    getResult(today).then(saved => {
      if (!saved) return;
      setPhase(saved.won ? 'won' : 'lost');
      const newBoard = emptyBoard();
      const newMap: Record<string, Tile['state']> = {};
      saved.guesses.forEach((guess, rowIdx) => {
        const results = validateGuess(guess, answer);
        guess.split('').forEach((ch, colIdx) => {
          newBoard[rowIdx][colIdx] = { letter: ch, state: results[colIdx] };
          const prev = newMap[ch];
          if ((prev as string) !== 'correct') {
            if ((results[colIdx] as string) === 'correct') newMap[ch] = 'correct';
            else if ((results[colIdx] as string) === 'present' && prev !== 'correct') newMap[ch] = 'present';
            else if (!newMap[ch]) newMap[ch] = 'absent';
          }
        });
      });
      setBoard(newBoard);
      setCurrentRow(saved.guesses.length);
      setLetterMap(newMap);
    });
  }, [today, answer]);

  const showMessage = useCallback((msg: string, duration = 1800) => {
    setMessage(msg);
    setTimeout(() => setMessage(''), duration);
  }, []);

  const addLetter = useCallback((letter: string) => {
    if (phase !== 'playing' || currentCol >= WORD_LENGTH) return;
    setBoard(prev => {
      const next = prev.map(r => [...r]);
      next[currentRow][currentCol] = { letter, state: 'active' };
      return next;
    });
    setCurrentCol(c => c + 1);
  }, [phase, currentRow, currentCol]);

  const deleteLetter = useCallback(() => {
    if (phase !== 'playing' || currentCol === 0) return;
    const col = currentCol - 1;
    setBoard(prev => {
      const next = prev.map(r => [...r]);
      next[currentRow][col] = { letter: '', state: 'idle' };
      return next;
    });
    setCurrentCol(col);
  }, [phase, currentRow, currentCol]);

  const submitGuess = useCallback(async () => {
    if (phase !== 'playing' || currentCol !== WORD_LENGTH) return;
    const guess = board[currentRow].map(t => t.letter).join('');

    if (!isValidWord(guess)) {
      setShakeRow(currentRow);
      setTimeout(() => setShakeRow(null), 600);
      showMessage('Not in word list');
      return;
    }

    const results = validateGuess(guess, answer);
    setRevealRow(currentRow);
    setTimeout(() => setRevealRow(null), 500 * WORD_LENGTH);

    setBoard(prev => {
      const next = prev.map(r => [...r]);
      results.forEach((state, i) => {
        next[currentRow][i] = { letter: guess[i], state };
      });
      return next;
    });

    setLetterMap(prev => {
      const next = { ...prev };
      results.forEach((state, i) => {
        const ch = guess[i];
        if ((next[ch] as string) === 'correct') return;
        if ((state as string) === 'correct') next[ch] = 'correct';
        else if ((state as string) === 'present' && (next[ch] as string) !== 'correct') next[ch] = 'present';
        else if (!next[ch]) next[ch] = 'absent';
      });
      return next;
    });

    const won = results.every(r => r === 'correct');
    const nextRow = currentRow + 1;

    const allGuesses = [
      ...Array.from({ length: currentRow }, (_, i) => board[i].map(t => t.letter).join('')),
      guess,
    ];

    if (won) {
      const msgs = ['Genius!', 'Magnificent!', 'Impressive!', 'Splendid!', 'Great!', 'Phew!'];
      setTimeout(() => { showMessage(msgs[currentRow] ?? 'You got it!', 3000); setPhase('won'); }, 1600);
      await saveResult({ date: today, won: true, attempts: nextRow, guesses: allGuesses, timeMs: Date.now() - startTime.current });
    } else if (nextRow >= MAX_ATTEMPTS) {
      setTimeout(() => { showMessage(`The word was ${answer}`, 4000); setPhase('lost'); }, 1600);
      await saveResult({ date: today, won: false, attempts: MAX_ATTEMPTS, guesses: allGuesses, timeMs: Date.now() - startTime.current });
    }

    setCurrentRow(nextRow);
    setCurrentCol(0);
  }, [phase, currentCol, currentRow, board, answer, today, showMessage]);

  return { board, currentRow, currentCol, phase, message, letterMap, shakeRow, revealRow, answer, addLetter, deleteLetter, submitGuess };
}
