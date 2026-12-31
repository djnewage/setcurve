import { getEnergyLabel } from "@/lib/energyLabel";

interface EnergyCurveProps {
  curve: number[];
  filledCount: number;
  onChange: (slot: number, energy: number) => void;
  onAddSlot: () => void;
  onRemoveSlot: () => void;
}

const ENERGY_MARKS = [10, 7, 5, 1];

const colorKey = [
  { label: "In your set", style: "bg-blue-600" },
  {
    label: "Next to pick",
    style: "border border-dashed border-accent bg-accent-soft",
  },
  { label: "Still empty", style: "bg-line" },
];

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
        <h2 className="mr-auto font-medium sm:mr-0">Energy curve</h2>
        <p className="order-last basis-full text-xs text-faint sm:order-none sm:min-w-48 sm:flex-1">
          The energy you want at each point in the night. Picks are matched to
          it. Drag a bar to change it.
        </p>
        <div className="flex items-center gap-2">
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
        </div>
      </header>
      <div className="flex gap-2">
        <ul className="relative h-32 w-18 shrink-0 text-right text-xs text-faint">
          {ENERGY_MARKS.map((energy) => (
            <li
              key={energy}
              style={{ bottom: `${energy * 10}%` }}
              className="absolute right-0 translate-y-1/2 whitespace-nowrap"
            >
              {getEnergyLabel(energy)}{" "}
              <span className="font-mono">{energy}</span>
            </li>
          ))}
        </ul>
        <div className="flex h-32 min-w-0 flex-1 gap-1">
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
      </div>
      <div className="flex gap-2 text-xs text-faint">
        <span className="w-18 shrink-0 text-right">Track</span>
        <ol className="flex min-w-0 flex-1 gap-1 text-center font-mono">
          {curve.map((_, slot) => (
            <li key={slot} className="min-w-0 flex-1">
              {slot + 1}
            </li>
          ))}
        </ol>
      </div>
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-soft">
        {colorKey.map(({ label, style }) => (
          <li key={label} className="flex items-center gap-1.5">
            <span className={`size-3 rounded-sm ${style}`} />
            {label}
          </li>
        ))}
      </ul>
    </section>
  );
}
