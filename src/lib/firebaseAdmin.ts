import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore, type Firestore } from "firebase-admin/firestore";

// Starts on first use, so the app still builds without the secret key
function getAdminApp(): App {
  const [existingApp] = getApps();

  if (existingApp) {
    return existingApp;
  }

  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;

  if (!serviceAccount) {
    throw new Error("FIREBASE_SERVICE_ACCOUNT is missing");
  }

  return initializeApp({ credential: cert(JSON.parse(serviceAccount)) });
}

export function getAdminDatabase(): Firestore {
  return getFirestore(getAdminApp());
}

// Returns the signed-in user's ID, or null when the token isn't valid
export async function getUserId(request: Request): Promise<string | null> {
  const token = request.headers.get("authorization")?.replace("Bearer ", "");

  if (!token) {
    return null;
  }

  const adminAuth = getAuth(getAdminApp());

  try {
    const { uid } = await adminAuth.verifyIdToken(token);

    return uid;
  } catch {
    return null;
  }
}
