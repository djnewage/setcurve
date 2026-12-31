import type { PointerEvent } from "react";

interface EnergyBarProps {
  energy: number;
  label: string;
  barStyle: string;
  onChange: (energy: number) => void;
}

export default function EnergyBar({
  energy,
  label,
  barStyle,
  onChange,
}: EnergyBarProps) {
  const followPointer = (event: PointerEvent<HTMLDivElement>) => {
    const { bottom, height } = event.currentTarget.getBoundingClientRect();
    const level = Math.round(((bottom - event.clientY) / height) * 10);
    const newEnergy = Math.min(10, Math.max(1, level));

    if (newEnergy !== energy) {
      onChange(newEnergy);
    }
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    // Keeps the drag on this bar when the finger slides off it
    event.currentTarget.setPointerCapture(event.pointerId);
    followPointer(event);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      followPointer(event);
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      className="relative min-w-0 flex-1 cursor-ns-resize touch-none select-none"
    >
      {/* Phones can't drag a hidden slider, so it's only for keyboards and screen readers */}
      <input
        type="range"
        min="1"
        max="10"
        aria-label={label}
        value={energy}
        onChange={(event) => onChange(Number(event.target.value))}
        className="peer pointer-events-none absolute inset-0 h-full w-full opacity-0 [direction:rtl] [writing-mode:vertical-lr]"
      />
      <div
        style={{ height: `${energy * 10}%` }}
        className={`absolute inset-x-0 bottom-0 rounded-t pt-0.5 text-center font-mono text-xs peer-focus-visible:outline-2 peer-focus-visible:outline-accent ${barStyle}`}
      >
        {energy}
      </div>
    </div>
  );
}
