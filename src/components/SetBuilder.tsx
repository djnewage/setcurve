import { useCrateStore } from "@/stores/crateStore";
import { useSetStore } from "@/stores/setStore";
import EnergyCurve from "./EnergyCurve";
import FillButton from "./FillButton";
import NextTracks from "./NextTracks";
import RemoveAllButton from "./RemoveAllButton";
import SaveStatus from "./SaveStatus";
import SetList from "./SetList";

export default function SetBuilder() {
  const crate = useCrateStore((state) => state.tracks);
  const trackIds = useSetStore((state) => state.trackIds);
  const curve = useSetStore((state) => state.curve);
  const setEnergy = useSetStore((state) => state.setEnergy);
  const addSlot = useSetStore((state) => state.addSlot);
  const removeSlot = useSetStore((state) => state.removeSlot);
  const swapTracks = useSetStore((state) => state.swapTracks);
  const removeFromSet = useSetStore((state) => state.removeFromSet);

  // Leaves out tracks that have been deleted from the crate
  const setTracks = trackIds.flatMap(
    (trackId) => crate.find(({ id }) => id === trackId) ?? [],
  );
  // On phones the builder comes first, once there are songs to build with
  const phoneOrder = crate.length ? "max-lg:order-first" : "";
  const isFull = setTracks.length >= curve.length;

  return (
    <section className={`flex min-w-0 flex-col gap-5 ${phoneOrder}`}>
      <EnergyCurve
        curve={curve}
        filledCount={setTracks.length}
        onChange={setEnergy}
        onAddSlot={addSlot}
        onRemoveSlot={removeSlot}
      />

      <section className="flex flex-col gap-2">
        <header className="flex items-center gap-4">
          <h2 className="flex-1 font-medium">
            Your set{" "}
            <span className="font-mono text-faint">
              {setTracks.length}/{curve.length}
            </span>
          </h2>
          <RemoveAllButton />
          <SaveStatus />
        </header>
        <SetList
          tracks={setTracks}
          curve={curve}
          onSwap={swapTracks}
          onRemove={removeFromSet}
        />
      </section>

      {isFull && (
        <p className="text-sm text-good">
          Your set is full. Add a slot to the curve to keep going.
        </p>
      )}
      {!isFull && crate.length > 0 && (
        <>
          <FillButton />
          <NextTracks
            crate={crate}
            setTracks={setTracks}
            targetEnergy={curve[setTracks.length]}
          />
        </>
      )}
    </section>
  );
}
