import React, { useEffect, useState } from 'react';
import { parseDecimal } from '../engine/validateProject';

interface NumericFieldProps {
  id: string;
  label: string;
  value: number;
  min?: number;
  max?: number;
  exclusiveMin?: number;
  step?: number;
  onCommit: (value: number) => void;
  className?: string;
  externalError?: string;
}

// Issues/Problems Found: Number boxes turned blank or letter input into 0, and a 0% cap rate was rewritten to 6%.
// Fix/Solution Applied: Keep the typed text, show an inline error, and only commit a real number. (Batboy_Supreme)
export const NumericField: React.FC<NumericFieldProps> = ({
  id,
  label,
  value,
  min,
  max,
  exclusiveMin,
  step,
  onCommit,
  className,
  externalError,
}) => {
  const [text, setText] = useState(() => String(value));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof document !== 'undefined' && document.activeElement?.id === id) return;
    setText(String(value));
  }, [id, value]);

  const shown = error || externalError || null;

  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1 truncate">
        {label}
      </label>
      <input
        id={id}
        type="text"
        inputMode="decimal"
        step={step}
        value={text}
        aria-invalid={shown ? true : undefined}
        onChange={(e) => {
          const raw = e.target.value;
          setText(raw);
          const parsed = parseDecimal(raw);
          if (!parsed.ok) {
            setError(parsed.message);
            return;
          }
          if (exclusiveMin !== undefined && parsed.value <= exclusiveMin) {
            setError('Must be greater than 0.');
            onCommit(parsed.value);
            return;
          }
          if (min !== undefined && parsed.value < min) {
            setError(`Must be at least ${min}.`);
            onCommit(parsed.value);
            return;
          }
          if (max !== undefined && parsed.value > max) {
            setError(`Must be at most ${max}.`);
            onCommit(parsed.value);
            return;
          }
          setError(null);
          onCommit(parsed.value);
        }}
        className={`${className ?? ''} ${shown ? 'border-red-500 dark:border-red-400' : ''}`}
      />
      {shown && (
        <p role="alert" className="mt-1 text-[11px] text-red-600 dark:text-red-400">
          {shown}
        </p>
      )}
    </div>
  );
};
