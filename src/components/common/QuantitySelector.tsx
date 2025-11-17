"use client";

interface QuantitySelectorProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
}

export function QuantitySelector({
  value,
  onChange,
  min = 1,
  max = 99,
}: QuantitySelectorProps) {
  const decrease = () => onChange(Math.max(min, value - 1));
  const increase = () => onChange(Math.min(max, value + 1));

  return (
    <div className="flex items-center gap-2 rounded-full border border-neutral-200/70 px-2 py-1">
      <button
        type="button"
        onClick={decrease}
        className="h-8 w-8 rounded-full border border-neutral-200 text-lg font-semibold leading-none text-neutral-600 transition hover:bg-emerald-50 hover:text-emerald-600"
      >
        -
      </button>
      <input
        type="number"
        value={value}
        onChange={(event) => onChange(Number.parseInt(event.target.value, 10))}
        min={min}
        max={max}
        className="w-12 border-none bg-transparent text-center text-sm font-medium text-neutral-800 focus:outline-none focus:ring-0"
      />
      <button
        type="button"
        onClick={increase}
        className="h-8 w-8 rounded-full border border-neutral-200 text-lg font-semibold leading-none text-neutral-600 transition hover:bg-emerald-50 hover:text-emerald-600"
      >
        +
      </button>
    </div>
  );
}



