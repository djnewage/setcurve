import { useSetStore } from "@/stores/setStore";

export default function FillButton() {
  const fillStatus = useSetStore((state) => state.fillStatus);
  const fillRest = useSetStore((state) => state.fillRest);

  const isFilling = fillStatus === "filling";

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <button
        type="button"
        disabled={isFilling}
        onClick={fillRest}
        className="rounded bg-elevated px-3 py-1.5 hover:bg-line disabled:opacity-60"
      >
        {isFilling ? "Filling…" : "Fill the rest for me"}
      </button>
      <p role="status" className="text-xs text-stretch empty:hidden">
        {fillStatus === "failed" && "That didn't work. Please try again."}
        {fillStatus === "ranOut" &&
          "Your crate ran out of different songs, so some slots are empty."}
      </p>
    </div>
  );
}
