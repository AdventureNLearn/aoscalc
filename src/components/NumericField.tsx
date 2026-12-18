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

// Issues/Problems Found: The rule that decides whether typed text is committed lived inside the input handler, so it could not be tested without a browser.
// Fix/Solution Applied: Moved the same checks, in the same order and with the same messages, into evaluateNumericInput. The field calls it and behaves exactly as before. (Batboy_Supreme)
export function evaluateNumericInput(
  raw: string,
  bounds: { min?: number; max?: number; exclusiveMin?: number }
): { ok: true; value: number } | { ok: false; message: string } {
  const parsed = parseDecimal(raw);
  if (!parsed.ok) return { ok: false, message: parsed.message };
  if (bounds.exclusiveMin !== undefined && parsed.value <= bounds.exclusiveMin) {
    return { ok: false, message: 'Must be greater than 0.' };
  }
  if (bounds.min !== undefined && parsed.value < bounds.min) {
    return { ok: false, message: `Must be at least ${bounds.min}.` };
  }
  if (bounds.max !== undefined && parsed.value > bounds.max) {
    return { ok: false, message: `Must be at most ${bounds.max}.` };
  }
  return { ok: true, value: parsed.value };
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
          const result = evaluateNumericInput(raw, { min, max, exclusiveMin });
          if (!result.ok) {
            setError(result.message);
            return;
          }
          setError(null);
          onCommit(result.value);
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
