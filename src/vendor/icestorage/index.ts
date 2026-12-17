export type { AssetRef, StorageErrorCode, StorageOperationError, UploadInput, UploadOptions, AssetData, StorageQuota, StorageClient } from './contracts';
export { ICEStorageClient } from './StorageClient';
export { ICEStorageAdapter } from './ICEStorageAdapter';
export type { StorageActor } from './ICEStorageAdapter';
export { CHUNK_BYTES, MAX_OBJECT_BYTES } from './UploadManager';

export { connectOrdinary } from './ValidatedBinding';
export type { OrdinaryBinding, ActorConnection, DiscoverableActor } from './ValidatedBinding';

export { agentConnector } from './AgentConnection';
export type { AgentLike, ActorInspector } from './AgentConnection';

export { connectScopedOwner } from './ValidatedBinding';
export type { ScopedOwnerBinding } from './ValidatedBinding';

export { connectScopedDelegate } from './ValidatedBinding';
export type { ScopedDelegateBinding, ScopedReader } from './ValidatedBinding';

export { connectProject } from './ValidatedBinding';
export type { ProjectBinding, ProjectWriter } from './ValidatedBinding';

export { connectMemoryOwner } from './ValidatedBinding';
export type { MemoryOwnerBinding, MemoryClient } from './ValidatedBinding';

