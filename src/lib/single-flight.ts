/**
 * One result per page-load lifecycle.
 *
 * Used for the Firebase redirect result, which may only be consumed once.
 * Every caller receives the same promise, so concurrent consumers cannot each
 * call `getRedirectResult()`. The promise is intentionally kept after settling:
 * a reload creates a fresh module instance, which is the correct lifecycle.
 */
export function singleFlight<T>(work: () => Promise<T>): () => Promise<T> {
  let pending: Promise<T> | null = null;
  return () => {
    if (!pending) pending = Promise.resolve().then(work);
    return pending;
  };
}
