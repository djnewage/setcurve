import { useSetStore } from "@/stores/setStore";

export default function RemoveAllButton() {
  const trackCount = useSetStore((state) => state.trackIds.length);
  const removedCount = useSetStore((state) => state.removedIds.length);
  const removeAll = useSetStore((state) => state.removeAll);
  const undoRemoveAll = useSetStore((state) => state.undoRemoveAll);

  if (removedCount) {
    return (
      <p role="status" className="text-xs text-soft">
        Removed {removedCount}.{" "}
        <button
          type="button"
          onClick={undoRemoveAll}
          className="text-accent underline"
        >
          Undo
        </button>
      </p>
    );
  }

  if (!trackCount) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={removeAll}
      className="text-xs text-faint hover:text-clash"
    >
      Remove all
    </button>
  );
}
