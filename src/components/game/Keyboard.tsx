import { memo, useEffect } from 'react';
import type { LetterState } from '../../types';

interface KeyboardProps {
  letterMap: Record<string, LetterState>;
  onLetter: (l: string) => void;
  onDelete: () => void;
  onEnter: () => void;
  disabled: boolean;
}

const ROWS = [
  ['Q','W','E','R','T','Y','U','I','O','P'],
  ['A','S','D','F','G','H','J','K','L'],
  ['ENTER','Z','X','C','V','B','N','M','⌫'],
];

const KEY_STYLES: Record<LetterState, string> = {
  idle: 'bg-mist text-ink hover:bg-gold-light',
  active: 'bg-mist text-ink',
  correct: 'bg-gold text-ink',
  present: 'bg-crimson text-paper',
  absent: 'bg-slate text-paper',
};

export const Keyboard = memo(function Keyboard({
  letterMap, onLetter, onDelete, onEnter, disabled
}: KeyboardProps) {

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (disabled) return;
      if (e.key === 'Enter') onEnter();
      else if (e.key === 'Backspace') onDelete();
      else if (/^[a-zA-Z]$/.test(e.key)) onLetter(e.key.toUpperCase());
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [disabled, onLetter, onDelete, onEnter]);

  return (
    <div className="flex flex-col gap-1.5 items-center pb-6 px-2">
      {ROWS.map((row, i) => (
        <div key={i} className="flex gap-1.5">
          {row.map(key => {
            const isWide = key === 'ENTER' || key === '⌫';
            const state: LetterState = letterMap[key] ?? 'idle';
            const style = KEY_STYLES[state];

            return (
              <button
                key={key}
                disabled={disabled}
                onClick={() => {
                  if (key === 'ENTER') onEnter();
                  else if (key === '⌫') onDelete();
                  else onLetter(key);
                }}
                className={`
                  ${isWide ? 'px-3 min-w-[56px]' : 'w-9'}
                  h-14 rounded font-body font-semibold text-sm
                  transition-colors duration-150 select-none
                  disabled:opacity-50 disabled:cursor-not-allowed
                  ${style}
                `}
              >
                {key}
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
});
