// Temporary: proves that server errors reach Sentry
export async function POST(): Promise<Response> {
  throw new Error("Test error from the server");
}
