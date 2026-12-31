interface EnergyCurveProps {
  curve: number[];
  filledCount: number;
  onChange: (slot: number, energy: number) => void;
  onAddSlot: () => void;
  onRemoveSlot: () => void;
}

export default function EnergyCurve({
  curve,
  filledCount,
  onChange,
  onAddSlot,
  onRemoveSlot,
}: EnergyCurveProps) {
  const getBarStyle = (slot: number) => {
    if (slot < filledCount) {
      return "bg-blue-600 text-white";
    }

    if (slot === filledCount) {
      return "border border-dashed border-accent bg-accent-soft";
    }

    return "bg-line";
  };

  return (
    <section className="flex flex-col gap-2 rounded-lg border border-elevated bg-surface p-3">
      <header className="flex flex-wrap items-center gap-2">
        <h2 className="font-medium">Energy curve</h2>
        <p className="flex-1 text-xs text-faint">
          Drag a bar to shape the night
        </p>
        <button
          type="button"
          aria-label="Remove the last slot"
          onClick={onRemoveSlot}
          className="rounded bg-elevated px-2.5 py-1 hover:bg-line"
        >
          −
        </button>
        <span className="font-mono text-xs text-faint">
          {curve.length} tracks
        </span>
        <button
          type="button"
          aria-label="Add a slot"
          onClick={onAddSlot}
          className="rounded bg-elevated px-2.5 py-1 hover:bg-line"
        >
          +
        </button>
      </header>
      <div className="flex h-32 gap-1">
        {curve.map((energy, slot) => (
          <div key={slot} className="relative min-w-0 flex-1">
            {/* The slider is see-through and sits over the bar it controls */}
            <input
              type="range"
              min="1"
              max="10"
              aria-label={`Energy for track ${slot + 1}`}
              value={energy}
              onChange={(event) => onChange(slot, Number(event.target.value))}
              className="peer absolute inset-0 z-10 h-full w-full cursor-ns-resize touch-none opacity-0 [direction:rtl] [writing-mode:vertical-lr]"
            />
            <div
              style={{ height: `${energy * 10}%` }}
              className={`absolute inset-x-0 bottom-0 rounded-t pt-0.5 text-center font-mono text-xs peer-focus-visible:outline-2 peer-focus-visible:outline-accent ${getBarStyle(slot)}`}
            >
              {energy}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
