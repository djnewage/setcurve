import { after } from "next/server";
import * as Sentry from "@sentry/nextjs";
import { getUserId } from "@/lib/firebaseAdmin";
import { rateCrate } from "@/lib/rateCrate";
import { reportError } from "@/lib/reportError";

export const maxDuration = 120;

export async function POST(request: Request): Promise<Response> {
  try {
    const userId = await getUserId(request);

    if (!userId) {
      return Response.json({ message: "Sign in first." }, { status: 401 });
    }

    Sentry.setUser({ id: userId });

    return Response.json(await rateCrate(userId));
  } catch (error) {
    reportError("rate energy", error);
    // Sends the report before the server goes to sleep
    after(() => Sentry.flush());

    return Response.json({ message: "Rating failed." }, { status: 502 });
  }
}
