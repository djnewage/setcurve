import * as Sentry from "@sentry/nextjs";

// Logs an unexpected error and sends it to Sentry with what the user was doing
export function reportError(action: string, error: unknown): void {
  console.error(`Could not ${action}`, error);
  Sentry.captureException(error, { tags: { action } });
}
