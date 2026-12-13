/** Return a fresh key for one user-initiated AI action, never for a poll. */
export function createIdempotencyKey(): string {
  if (typeof globalThis.crypto?.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
}

export function aiRequestHeaders(): Record<string, string> {
  return { "Idempotency-Key": createIdempotencyKey() };
}
