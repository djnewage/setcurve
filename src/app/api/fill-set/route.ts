import { after } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { z } from "zod";
import { fillSet } from "@/lib/fillSet";
import { getAdminDatabase, getUserId } from "@/lib/firebaseAdmin";
import { reportError } from "@/lib/reportError";
import type { NewTrack, Track } from "@/lib/track";

const MAXIMUM_SLOTS = 30;

const FillRequest = z.object({
  trackIds: z.array(z.string()).max(MAXIMUM_SLOTS),
  curve: z.array(z.int().min(1).max(10)).min(1).max(MAXIMUM_SLOTS),
});

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

async function getCrate(userId: string): Promise<Track[]> {
  const snapshot = await getAdminDatabase()
    .collection(`users/${userId}/tracks`)
    .get();

  return snapshot.docs.map((trackDocument) => ({
    ...(trackDocument.data() as NewTrack),
    id: trackDocument.id,
  }));
}

export async function POST(request: Request): Promise<Response> {
  try {
    const userId = await getUserId(request);

    if (!userId) {
      return Response.json({ message: "Sign in first." }, { status: 401 });
    }

    Sentry.setUser({ id: userId });

    const fillRequest = FillRequest.safeParse(await readJson(request));

    if (!fillRequest.success) {
      return Response.json(
        { message: "Send up to 30 track IDs and a curve of 1 to 30 slots." },
        { status: 400 },
      );
    }

    const { trackIds, curve } = fillRequest.data;
    const crate = await getCrate(userId);
    const setTracks = trackIds.flatMap(
      (trackId) => crate.find(({ id }) => id === trackId) ?? [],
    );
    const addedTracks = fillSet({ crate, setTracks, curve });

    return Response.json({ addedIds: addedTracks.map(({ id }) => id) });
  } catch (error) {
    reportError("fill the set", error);
    // Sends the report before the server goes to sleep
    after(() => Sentry.flush());

    return Response.json({ message: "Filling failed." }, { status: 500 });
  }
}
