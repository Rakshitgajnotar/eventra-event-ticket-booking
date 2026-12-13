import { Minus, Plus } from 'lucide-react';

export function TicketQuantitySelector({ value, max = 10, onChange, disabled = false }) {
  const cappedMax = Math.max(1, Math.min(20, max));

  const decrement = () => {
    if (!disabled && value > 1) {
      onChange(value - 1);
    }
  };

  const increment = () => {
    if (!disabled && value < cappedMax) {
      onChange(value + 1);
    }
  };

  return (
    <div className="inline-flex items-center rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
      <button
        type="button"
        onClick={decrement}
        disabled={disabled || value <= 1}
        aria-label="Decrease ticket quantity"
        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none"
      >
        <Minus className="h-4 w-4" />
      </button>
      <span className="min-w-[3rem] text-center font-display text-base font-bold text-slate-900">
        {value}
      </span>
      <button
        type="button"
        onClick={increment}
        disabled={disabled || value >= cappedMax}
        aria-label="Increase ticket quantity"
        className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-slate-100 disabled:opacity-35 disabled:pointer-events-none"
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
