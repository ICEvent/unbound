import type { UploadInput, UploadOptions } from './contracts';

import { retryReplaySafe } from './RetryPolicy';

export const CHUNK_BYTES = 512_000;
export const MAX_OBJECT_BYTES = 10_485_760;
export interface Session {
  sessionId: string;
  objectId: string;
  size: bigint;
  chunkCount: bigint;
  status: 'uploading' | 'complete' | 'aborted';
  sha256: Uint8Array;
  mimeType: string;
}
export interface UploadTransport {
  begin(input: UploadInput, digest: Uint8Array): Promise<Session>;
  chunk(sessionId: string, index: bigint, bytes: Uint8Array): Promise<void>;
  finalize(sessionId: string): Promise<Session>;
  status(sessionId: string): Promise<Session>;
}
const fail = (code: 'invalid-argument' | 'invalid-response' | 'unavailable', message: string) => ({ code, message });
const equal = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((v, i) => v === b[i]);

/** Cancellation stops scheduling, not remote state. Retry with the same key
 * to reconcile; remote abort is intentionally a separate provider operation.
 * Transport must normalize errors and enforce binding/caller authorization.
 */
export async function upload(
  transport: UploadTransport, input: UploadInput, options: UploadOptions = {}
): Promise<string> {
  const bytes = new Uint8Array(input.bytes);
  const mimeType = input.contentType ?? 'application/octet-stream';
  if (!bytes.length || bytes.length > MAX_OBJECT_BYTES ||
      !input.idempotencyKey || Array.from(input.idempotencyKey).length > 128 ||
      /[\t\r\n]/.test(input.idempotencyKey) ||
      mimeType.length > 256 || !/^[^/\s]+\/[^/\s]+$/.test(mimeType)) {
    throw fail('invalid-argument', 'Invalid upload metadata');
  }
  const checkCancel = () => {
    if (options.signal?.aborted) throw fail('unavailable', 'Upload cancelled locally; remote state may remain');
  };
  checkCancel();
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  checkCancel();
  const count = Math.ceil(bytes.length / CHUNK_BYTES);
  const session = await transport.begin({ ...input, bytes, contentType: mimeType }, digest);
  const verify = (s: Session) => {
    if (!s.sessionId || !s.objectId || s.sessionId !== session.sessionId ||
        s.objectId !== session.objectId || s.size !== BigInt(bytes.length) ||
        s.chunkCount !== BigInt(count) || s.mimeType !== mimeType ||
        !equal(s.sha256, digest) || !['uploading', 'complete', 'aborted'].includes(s.status)) {
      throw fail('invalid-response', 'Upload session does not match request');
    }
  };
  verify(session);
  if (session.status === 'complete') return session.objectId;
  if (session.status !== 'uploading') throw fail('invalid-argument', 'Upload session is not active');
  for (let i = 0; i < count; i++) {
    checkCancel();
    const end = Math.min((i + 1) * CHUNK_BYTES, bytes.length);
    await retryReplaySafe(() => transport.chunk(session.sessionId, BigInt(i + 1), bytes.slice(i * CHUNK_BYTES, end)), options.signal);
    options.onProgress?.(end, bytes.length);
  }
  checkCancel();
  let completed: Session;
  try {
    completed = await transport.finalize(session.sessionId);
  } catch (error) {
    // A lost response may hide a committed write. Never start another session.
    if ((error as { code?: string })?.code !== 'unavailable') throw error;
    completed = await transport.status(session.sessionId);
  }
  verify(completed);
  if (completed.status !== 'complete') throw fail('unavailable', 'Finalization not confirmed; reconcile same request');
  return completed.objectId;
}

