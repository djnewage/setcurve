import { useEffect } from "react";
import { useCrateStore } from "@/stores/crateStore";
import { useSetStore } from "@/stores/setStore";
import CratePanel from "./CratePanel";
import SetBuilder from "./SetBuilder";

interface PlannerProps {
  userId: string;
}

export default function Planner({ userId }: PlannerProps) {
  const isCrateLoading = useCrateStore((state) => state.isLoading);
  const hasCrateFailed = useCrateStore((state) => state.hasLoadFailed);
  const loadCrate = useCrateStore((state) => state.loadCrate);
  const isSetLoading = useSetStore((state) => state.isLoading);
  const hasSetFailed = useSetStore((state) => state.hasLoadFailed);
  const loadSet = useSetStore((state) => state.loadSet);

  const handleRetry = () => {
    loadCrate(userId);
    loadSet(userId);
  };

  useEffect(() => {
    loadCrate(userId);
    loadSet(userId);
  }, [loadCrate, loadSet, userId]);

  if (isCrateLoading || isSetLoading) {
    return <p className="p-6 text-faint">Loading your crate…</p>;
  }

  if (hasCrateFailed || hasSetFailed) {
    return (
      <div className="flex flex-col items-start gap-3 p-6">
        <p>Your crate and set didn&apos;t load.</p>
        <button
          type="button"
          onClick={handleRetry}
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
      <SetBuilder />
    </main>
  );
}
