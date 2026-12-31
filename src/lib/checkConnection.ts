// Firestore waits for a connection instead of failing, so this fails for it
export function checkConnection(): void {
  if (!navigator.onLine) {
    throw new Error("There is no internet connection");
  }
}
