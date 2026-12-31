import { useSetStore } from "@/stores/setStore";

export default function SaveStatus() {
  const saveStatus = useSetStore((state) => state.saveStatus);
  const saveNow = useSetStore((state) => state.saveNow);

  if (saveStatus === "failed") {
    return (
      <p role="alert" className="text-xs text-clash">
        Your set didn&apos;t save.{" "}
        <button type="button" onClick={saveNow} className="underline">
          Retry
        </button>
      </p>
    );
  }

  return (
    <p className="text-xs text-faint">
      {saveStatus === "saving" ? "Saving…" : "Saved"}
    </p>
  );
}
