import type { AssetRef, AssetData, StorageClient, UploadInput, UploadOptions, StorageQuota } from './contracts';
import { upload, type UploadTransport } from './UploadManager';

export interface ValidatedTransport extends UploadTransport {
  read(assetId: string): Promise<AssetData>;
  quota?(): Promise<StorageQuota>;
}

/** The caller must supply a transport already validated for the binding,
 * identity and read/write capabilities under Storage Protocol v1.
 * This class does not itself perform discovery or authorization probes.
 */
export class ICEStorageClient implements StorageClient {
  constructor(
    readonly storageBindingId: string,
    private readonly transport: ValidatedTransport
  ) {
    if (!storageBindingId.trim()) throw { code: 'invalid-argument', message: 'Missing binding ID' };
  }

  async putFile(input: UploadInput, options?: UploadOptions): Promise<AssetRef> {
    const assetId = await upload(this.transport, input, options);
    return { storageBindingId: this.storageBindingId, assetId };
  }

  async getQuota(): Promise<StorageQuota> {
    if (!this.transport.quota) throw { code: 'unsupported-input', message: 'Quota capability unavailable' };
    return this.transport.quota();
  }

  async getMetadata(ref: AssetRef): Promise<Record<string, string>> {
    // Use the same authorized read path, never an unscoped metadata lookup.
    const asset = await this.getFile(ref);
    return { assetId: asset.assetId, size: String(asset.bytes.length),
      ...(asset.contentType === undefined ? {} : { contentType: asset.contentType }) };
  }

  async getFile(ref: AssetRef): Promise<AssetData> {
    if (ref.storageBindingId !== this.storageBindingId || !ref.assetId) {
      throw { code: 'invalid-argument', message: 'Asset reference belongs to another binding or is empty' };
    }
    const result = await this.transport.read(ref.assetId);
    if (result.assetId !== ref.assetId || !(result.bytes instanceof Uint8Array)) {
      throw { code: 'invalid-response', message: 'Invalid asset response' };
    }
    return result;
  }
}

