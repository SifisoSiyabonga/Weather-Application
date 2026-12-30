const TIMEOUT_MS = 12_000;

/** Fetches JSON, and gives up if the reader cancels or the service takes too long. */
export async function getJson<T>(url: URL, signal?: AbortSignal): Promise<T> {
  const timeout = AbortSignal.timeout(TIMEOUT_MS);
  const response = await fetch(url, { signal: signal ? AbortSignal.any([signal, timeout]) : timeout });
  if (!response.ok) throw new Error(`${url.hostname} answered with ${response.status}`);
  return (await response.json()) as T;
}
