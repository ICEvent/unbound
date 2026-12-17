import type { AssetData, UploadInput, StorageQuota } from './contracts';
import type { ValidatedTransport } from './StorageClient';
import { CHUNK_BYTES, MAX_OBJECT_BYTES, type Session } from './UploadManager';

type Opt<T> = [] | [T];
type Bytes = Uint8Array | number[];
type Result<T> = { ok: T } | { err: Record<string, unknown> };
type WireSession = Omit<Session, 'status' | 'sha256'> & {
  status: { uploading: null } | { complete: null } | { aborted: null };
  sha256: Opt<Bytes>;
};
type Request = { size: bigint; mimeType: string; sha256: Opt<Bytes>; clientRequestId: Opt<string>; fileName: Opt<string> };
type Chunk = { objectId: string; chunkNum: bigint; chunkCount: bigint; objectSize: bigint; mimeType: string; data: Bytes; sha256: Opt<Bytes> };
type Mode<K> = { kind: 'ordinary' } | { kind: 'project'; grantId: string } | { kind: 'scoped'; storageId: string; storage: K; purpose: string };

export interface StorageActor<K> {
  getStorageInstanceUsage?(id: string): Promise<{ok:{quotaBytes:Opt<bigint>;usedBytes:bigint;reservedBytes:bigint;availableBytes:Opt<bigint>}}|{err:string}>;
  readQuota?(): Promise<Result<{maxBytes: Opt<bigint>; usedBytes: bigint; remainingBytes: Opt<bigint>}>>;
  beginObjectUpload(request: Request): Promise<Result<WireSession>>;
  beginAuthorizedObjectUpload(grantId: string, request: Request): Promise<Result<WireSession>>;
  beginStorageObjectUpload(storageId: string, request: Request): Promise<Result<WireSession>>;
  uploadObjectChunk(id: string, index: bigint, bytes: Bytes): Promise<Result<null>>;
  finalizeObjectUpload(id: string): Promise<Result<WireSession>>;
  getObjectUpload(id: string): Promise<Result<WireSession>>;
  readObjectChunk(id: string, index: bigint): Promise<Result<Chunk>>;
  readStorageObjectChunk(storage: K, id: string, index: bigint, purpose: string): Promise<Result<Chunk>>;
}

function invalid(message: string): never { throw { code: 'invalid-response', message }; }
async function call<T>(operation: () => Promise<Result<T>>): Promise<T> {
  let result: Result<T>;
  try { result = await operation(); }
  catch { throw { code: 'unavailable', message: 'Canister call failed; outcome may be uncertain' }; }
  if (!result || typeof result !== 'object') return invalid('Missing result');
  if ('ok' in result && !('err' in result)) return result.ok;
  if (!('err' in result) || 'ok' in result || !result.err || typeof result.err !== 'object') return invalid('Malformed result');
  const keys = Object.keys(result.err);
  if (keys.length !== 1) return invalid('Malformed error');
  switch (keys[0]) {
    case 'forbidden': throw { code: 'unauthorized' };
    case 'notFound': throw { code: 'not-found' };
    case 'invalid': case 'alreadyExists': throw { code: 'invalid-argument', message: String(result.err[keys[0]] ?? keys[0]) };
    case 'conflict': case 'internal': throw { code: 'unavailable', message: keys[0] };
    default: return invalid('Unknown provider error');
  }
}
function wireBytes(value: unknown): Uint8Array {
  if (value instanceof Uint8Array) return new Uint8Array(value);
  if (!Array.isArray(value) || !Array.from(value).every(v => Number.isInteger(v) && v >= 0 && v <= 255)) return invalid('Malformed bytes');
  return new Uint8Array(value);
}
function checksum(value: unknown): Uint8Array {
  if (!Array.isArray(value) || value.length !== 1) return invalid('Missing checksum');
  const bytes = wireBytes(value[0]);
  if (bytes.length !== 32) return invalid('Invalid checksum length');
  return bytes;
}
const equal = (a: Uint8Array,b: Uint8Array) => a.length === b.length && a.every((v,i)=>v===b[i]);
function session(s: WireSession): Session {
  if (!s || !s.status || !Array.isArray(s.sha256) || s.sha256.length !== 1) return invalid('Missing session checksum or status');
  const keys = Object.keys(s.status);
  if (keys.length !== 1 || !['uploading','complete','aborted'].includes(keys[0])) return invalid('Unknown session status');
  return { ...s, status: keys[0] as Session['status'], sha256: checksum(s.sha256) };
}

/** Actor must be authenticated and binding/capabilities validated externally.
 * Project grant is per logical upload; create a new adapter for a new grant.
 * Project reads are deliberately disabled until a resource-scoped read policy is supplied.
 */
export class ICEStorageAdapter<K> implements ValidatedTransport {
  constructor(private readonly actor: StorageActor<K>, private readonly mode: Mode<K>, private readonly ownerConnection?: {caller: string; currentCaller: () => Promise<string>}) {
    if (mode.kind === 'scoped') {
      const key = mode.storage as {storageId?: unknown};
      if (!mode.storageId || !key || key.storageId !== mode.storageId || !mode.purpose.trim())
        throw {code:'invalid-argument', message:'Scoped storage key or purpose mismatch'};
    }
    if (mode.kind === 'project' && !mode.grantId.trim())
      throw {code:'invalid-argument', message:'Missing project grant'};
  }
  private async checkCaller(): Promise<void> {
    if (this.ownerConnection && await this.ownerConnection.currentCaller() !== this.ownerConnection.caller)
      throw {code:'unauthorized',message:'Storage caller changed; reconnect required'};
  }
  private async guarded<T>(operation:()=>Promise<T>):Promise<T> {
    await this.checkCaller();
    const result=await operation();
    await this.checkCaller();
    return result;
  }
  async quota(): Promise<StorageQuota> {
    const nat = (v: unknown): number => {
      if (typeof v !== 'bigint' || v < 0n || v > BigInt(Number.MAX_SAFE_INTEGER)) return invalid('Invalid quota value');
      return Number(v);
    };
    const opt = (v: unknown): number | undefined => {
      if (!Array.isArray(v) || v.length > 1) return invalid('Malformed quota option');
      return v.length ? nat(v[0]) : undefined;
    };
    if (this.mode.kind === 'scoped') {
      const owner = (this.mode.storage as {owner?:{principal?:{toText():string}}}).owner?.principal?.toText();
      if (!this.ownerConnection || !owner || owner !== this.ownerConnection.caller ||
          owner !== await this.ownerConnection.currentCaller())
        throw {code:'unauthorized',message:'Verified current storage owner required'};
      if (!this.actor.getStorageInstanceUsage) throw {code:'unsupported-input'};
      let result;
      try { result = await this.actor.getStorageInstanceUsage(this.mode.storageId); }
      catch { throw {code:'unavailable',message:'Instance usage query failed'}; }
      if (owner !== await this.ownerConnection.currentCaller()) throw {code:'unauthorized'};
      if (!result || typeof result !== 'object') return invalid('Missing instance usage');
      if ('err' in result && !('ok' in result)) {
        if (result.err === 'forbidden') throw {code:'unauthorized'};
        throw {code:'unavailable',message:'Instance usage unavailable'};
      }
      if (!('ok' in result) || 'err' in result || !result.ok) return invalid('Malformed instance usage');
      const q = result.ok;
      nat(q.reservedBytes);
      return {maxBytes:opt(q.quotaBytes),usedBytes:nat(q.usedBytes),remainingBytes:opt(q.availableBytes)};
    }
    if (this.mode.kind !== 'ordinary' || !this.actor.readQuota) throw {code:'unsupported-input'};
    const q = await this.guarded(() => call(() => this.actor.readQuota!()));
    if (!q || typeof q !== 'object') return invalid('Missing quota');
    return { maxBytes: opt(q.maxBytes), usedBytes: nat(q.usedBytes), remainingBytes: opt(q.remainingBytes) };
  }
  async begin(input: UploadInput, digest: Uint8Array): Promise<Session> {
    const request: Request = { size: BigInt(input.bytes.length), mimeType: input.contentType ?? 'application/octet-stream',
      sha256: [digest], clientRequestId: [input.idempotencyKey], fileName: input.name === undefined ? [] : [input.name] };
    const mode = this.mode;
    return session(await this.guarded(() => call(() => mode.kind === 'project' ? this.actor.beginAuthorizedObjectUpload(mode.grantId, request)
      : mode.kind === 'scoped' ? this.actor.beginStorageObjectUpload(mode.storageId, request) : this.actor.beginObjectUpload(request))));
  }
  async chunk(id: string, index: bigint, bytes: Uint8Array): Promise<void> {
    await this.guarded(() => call(() => this.actor.uploadObjectChunk(id, index, bytes)));
  }
  async finalize(id: string): Promise<Session> { return session(await this.guarded(() => call(() => this.actor.finalizeObjectUpload(id)))); }
  async status(id: string): Promise<Session> { return session(await this.guarded(() => call(() => this.actor.getObjectUpload(id)))); }
  async read(id: string): Promise<AssetData> {
    const mode = this.mode;
    if (mode.kind === 'project') throw { code: 'unsupported-input', message: 'Project resource read policy required' };
    const read = (index: bigint) => this.guarded(() => call(() => mode.kind === 'scoped'
      ? this.actor.readStorageObjectChunk(mode.storage, id, index, mode.purpose)
      : this.actor.readObjectChunk(id, index)));
    const first = await read(1n);
    if (!first || typeof first.objectSize !== 'bigint' || first.objectSize < 1n || first.objectSize > BigInt(MAX_OBJECT_BYTES)) return invalid('Invalid object size');
    const expected = checksum(first.sha256);
    const size = Number(first.objectSize);
    const count = Math.ceil(size / CHUNK_BYTES);
    const bytes = new Uint8Array(size);
    for (let i = 0; i < count; i++) {
      const c = i === 0 ? first : await read(BigInt(i + 1));
      if (!c || c.objectId !== id || c.chunkNum !== BigInt(i + 1) || c.chunkCount !== BigInt(count) ||
          c.objectSize !== first.objectSize || c.mimeType !== first.mimeType) return invalid('Inconsistent chunk metadata');
      if (!equal(checksum(c.sha256), expected)) return invalid('Inconsistent chunk checksum');
      const data = wireBytes(c.data);
      if (data.length !== Math.min(CHUNK_BYTES, size - i * CHUNK_BYTES)) return invalid('Invalid chunk length');
      bytes.set(data, i * CHUNK_BYTES);
    }
    const actual = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
    if (!equal(actual, expected)) return invalid('Checksum mismatch');
    return { assetId: id, bytes, contentType: first.mimeType };
  }
}

