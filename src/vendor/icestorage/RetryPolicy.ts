/** Only use for operations whose replay semantics have been verified.
 * Never retry authorization, validation or ambiguous provider failures by default.
 */
export async function retryReplaySafe<T>(
  operation: () => Promise<T>, signal?: AbortSignal
): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    if (signal?.aborted) throw { code: 'unavailable', message: 'Cancelled locally' };
    try { return await operation(); }
    catch (error) {
      const e = error as { code?: string; retryable?: boolean };
      if (attempt >= 3 || e?.code !== 'unavailable' || e.retryable !== true || signal?.aborted) throw error;
      const delay = Math.min(8000, 500 * 2 ** attempt) + Math.floor(Math.random() * 250);
      await new Promise<void>((resolve, reject) => {
        const cancel = () => {
          clearTimeout(timer);
          signal?.removeEventListener('abort', cancel);
          reject({ code: 'unavailable', message: 'Cancelled locally' });
        };
        const timer = setTimeout(() => {
          signal?.removeEventListener('abort', cancel);
          resolve();
        }, delay);
        signal?.addEventListener('abort', cancel, { once: true });
        if (signal?.aborted) cancel();
      });
    }
  }
}

