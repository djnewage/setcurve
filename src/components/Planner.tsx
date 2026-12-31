import { useEffect } from "react";
import { useCrateStore } from "@/stores/crateStore";
import CratePanel from "./CratePanel";

interface PlannerProps {
  userId: string;
}

export default function Planner({ userId }: PlannerProps) {
  const isLoading = useCrateStore((state) => state.isLoading);
  const hasLoadFailed = useCrateStore((state) => state.hasLoadFailed);
  const loadCrate = useCrateStore((state) => state.loadCrate);

  useEffect(() => {
    loadCrate(userId);
  }, [loadCrate, userId]);

  if (isLoading) {
    return <p className="p-6 text-faint">Loading your crate…</p>;
  }

  if (hasLoadFailed) {
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p>Your crate didn&apos;t load.</p>
        <button
          type="button"
          onClick={() => loadCrate(userId)}
          className="rounded bg-blue-600 px-3 py-1.5 font-medium text-white hover:bg-blue-500"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <main className="grid gap-6 p-4 lg:grid-cols-[27rem_minmax(0,1fr)]">
      <CratePanel />
    </main>
  );
}
