import { FirebaseError } from "firebase/app";

const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

const authMessages: Record<string, string> = {
  "auth/email-already-in-use":
    "That email already has an account. Sign in instead.",
  "auth/invalid-credential": "That email or password isn't right.",
  "auth/invalid-email": "Enter a valid email address.",
  "auth/network-request-failed": "Check your connection and try again.",
  "auth/too-many-requests": "Too many tries. Wait a few minutes and try again.",
  "auth/weak-password": "Use a password with at least 6 characters.",
};

// Says whether the user can fix the problem, such as a wrong password
export function isExpectedAuthError(error: unknown): boolean {
  return error instanceof FirebaseError && error.code in authMessages;
}

// Turns a Firebase sign-in error into a sentence the user can act on
export function getAuthMessage(error: unknown): string {
  if (!(error instanceof FirebaseError)) {
    return DEFAULT_MESSAGE;
  }

  return authMessages[error.code] ?? DEFAULT_MESSAGE;
}
