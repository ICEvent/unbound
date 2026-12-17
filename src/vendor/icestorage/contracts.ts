/** SDK extension of docs/protocols/storage-protocol-v1.md.
 * Contracts only: no provider or capability is activated by these types.
 */
export interface AssetRef {
  readonly storageBindingId: string;
  readonly assetId: string;
}
export type StorageErrorCode =
  | 'not-found' | 'unauthorized' | 'quota-exceeded'
  | 'invalid-argument' | 'unsupported-input' | 'unavailable'
  | 'invalid-response';
export interface StorageOperationError {
  code: StorageErrorCode;
  message?: string;
  retryable?: boolean;
}
export interface UploadInput {
  bytes: Uint8Array;
  /** Stable across retries of the same logical write. */
  idempotencyKey: string;
  contentType?: string;
  name?: string;
}
export interface UploadOptions {
  signal?: AbortSignal;
  /** Acknowledged bytes, not merely transmitted bytes. */
  onProgress?: (acknowledgedBytes: number, totalBytes: number) => void;
}
export interface AssetData {
  assetId: string;
  bytes: Uint8Array;
  contentType?: string;
}
export interface StorageQuota {
  maxBytes?: number;
  usedBytes: number;
  remainingBytes?: number;
}
/** Construct only after identity-specific binding and capability validation.
 * Each operation must still enforce provider authorization.
 */
export interface StorageClient {
  readonly storageBindingId: string;
  putFile(input: UploadInput, options?: UploadOptions): Promise<AssetRef>;
  getFile(ref: AssetRef): Promise<AssetData>;
  getMetadata?(ref: AssetRef): Promise<Record<string, string>>;
  getQuota?(): Promise<StorageQuota>;
}

