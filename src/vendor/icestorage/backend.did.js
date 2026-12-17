export const idlFactory = ({ IDL }) => {
  const FileId = IDL.Text;
  const Result = IDL.Variant({ 'ok' : IDL.Nat, 'err' : IDL.Text });
  const ResourceError = IDL.Variant({
    'conflict' : IDL.Record({ 'currentRevision' : IDL.Nat64 }),
    'internal' : IDL.Text,
    'invalid' : IDL.Text,
    'forbidden' : IDL.Null,
    'alreadyExists' : IDL.Null,
    'notFound' : IDL.Null,
  });
  const ObjectUnitResult = IDL.Variant({
    'ok' : IDL.Null,
    'err' : ResourceError,
  });
  const Result_5 = IDL.Variant({
    'ok' : IDL.Vec(IDL.Principal),
    'err' : IDL.Text,
  });
  const ResourceId = IDL.Text;
  const GroupRef = IDL.Record({ 'id' : IDL.Text, 'namespace' : IDL.Text });
  const OwnerRef = IDL.Variant({
    'principal' : IDL.Principal,
    'group' : GroupRef,
  });
  const StorageId = IDL.Text;
  const StorageKey = IDL.Record({
    'owner' : OwnerRef,
    'storageId' : StorageId,
  });
  const ResourceKey = IDL.Record({
    'resourceId' : ResourceId,
    'storage' : StorageKey,
  });
  const AccessMode = IDL.Variant({
    'raw' : IDL.Null,
    'derived' : IDL.Null,
    'aggregate' : IDL.Null,
  });
  const DataAuthorizationRequest = IDL.Record({
    'resource' : ResourceKey,
    'mode' : AccessMode,
    'grantId' : IDL.Text,
    'purpose' : IDL.Text,
  });
  const Timestamp = IDL.Int;
  const ComputeOperation = IDL.Variant({
    'max' : IDL.Text,
    'min' : IDL.Text,
    'sum' : IDL.Text,
    'sha256' : IDL.Null,
    'average' : IDL.Text,
    'lineCount' : IDL.Null,
    'recordCount' : IDL.Null,
  });
  const ComputeScope = IDL.Vec(ComputeOperation);
  const DataAuthorization = IDL.Record({
    'resource' : ResourceKey,
    'expiresAt' : IDL.Opt(Timestamp),
    'exportAllowed' : IDL.Bool,
    'mode' : AccessMode,
    'grantId' : IDL.Text,
    'resaleAllowed' : IDL.Bool,
    'computeScope' : IDL.Opt(ComputeScope),
    'purpose' : IDL.Text,
  });
  const DataAuthorizationResult = IDL.Variant({
    'ok' : DataAuthorization,
    'err' : ResourceError,
  });
  const ObjectUploadRequest = IDL.Record({
    'sha256' : IDL.Opt(IDL.Vec(IDL.Nat8)),
    'size' : IDL.Nat,
    'mimeType' : IDL.Text,
    'fileName' : IDL.Opt(IDL.Text),
    'clientRequestId' : IDL.Opt(IDL.Text),
  });
  const ObjectStatus = IDL.Variant({
    'aborted' : IDL.Null,
    'uploading' : IDL.Null,
    'complete' : IDL.Null,
  });
  const ObjectId = IDL.Text;
  const ObjectUploadSession = IDL.Record({
    'status' : ObjectStatus,
    'completedAt' : IDL.Opt(Timestamp),
    'sha256' : IDL.Opt(IDL.Vec(IDL.Nat8)),
    'createdAt' : Timestamp,
    'size' : IDL.Nat,
    'mimeType' : IDL.Text,
    'objectId' : ObjectId,
    'clientRequestId' : IDL.Opt(IDL.Text),
    'chunkCount' : IDL.Nat,
    'sessionId' : IDL.Text,
  });
  const ObjectSessionResult = IDL.Variant({
    'ok' : ObjectUploadSession,
    'err' : ResourceError,
  });
  const FileMigration = IDL.Record({
    'sourceStorageFileId' : IDL.Text,
    'size' : IDL.Nat,
    'sourceChunkBase' : IDL.Nat,
    'fileId' : IDL.Text,
    'targetBucket' : IDL.Principal,
    'targetStorageFileId' : IDL.Text,
    'chunkCount' : IDL.Nat,
    'sourceBucket' : IDL.Principal,
  });
  const Result_17 = IDL.Variant({ 'ok' : FileMigration, 'err' : IDL.Text });
  const Result_16 = IDL.Variant({ 'ok' : IDL.Null, 'err' : ResourceError });
  const LicensedComputeRequest = IDL.Record({
    'resource' : ResourceKey,
    'grantId' : IDL.Text,
    'objectId' : ObjectId,
    'operation' : ComputeOperation,
    'purpose' : IDL.Text,
  });
  const ComputeValue = IDL.Variant({
    'integer' : IDL.Int,
    'count' : IDL.Nat,
    'digest' : IDL.Vec(IDL.Nat8),
    'ratio' : IDL.Record({ 'numerator' : IDL.Int, 'denominator' : IDL.Nat }),
  });
  const LicensedComputeOutput = IDL.Record({
    'resource' : ResourceKey,
    'value' : ComputeValue,
    'mode' : AccessMode,
    'grantId' : IDL.Text,
    'objectId' : ObjectId,
    'operation' : ComputeOperation,
  });
  const LicensedComputeResult = IDL.Variant({
    'ok' : LicensedComputeOutput,
    'err' : ResourceError,
  });
  const Receipt = IDL.Record({
    'protocolVersion' : IDL.Text,
    'expiresAt' : IDL.Int,
    'capabilities' : IDL.Vec(IDL.Text),
    'nonce' : IDL.Text,
    'caller' : IDL.Principal,
    'issuedAt' : IDL.Int,
    'bindingId' : IDL.Nat,
  });
  const PolicyStatus = IDL.Variant({
    'active' : IDL.Null,
    'disabled' : IDL.Null,
  });
  const AccessPolicyRequest = IDL.Record({
    'status' : PolicyStatus,
    'resource' : ResourceKey,
    'exportAllowed' : IDL.Bool,
    'blockedPurposes' : IDL.Vec(IDL.Text),
    'revocable' : IDL.Bool,
    'allowedModes' : IDL.Vec(AccessMode),
    'resaleAllowed' : IDL.Bool,
    'maxDurationNs' : IDL.Opt(IDL.Int),
    'computeScope' : IDL.Opt(ComputeScope),
    'allowedPurposes' : IDL.Vec(IDL.Text),
    'policyId' : IDL.Text,
  });
  const AccessPolicy = IDL.Record({
    'status' : PolicyStatus,
    'resource' : ResourceKey,
    'exportAllowed' : IDL.Bool,
    'blockedPurposes' : IDL.Vec(IDL.Text),
    'createdAt' : Timestamp,
    'revocable' : IDL.Bool,
    'allowedModes' : IDL.Vec(AccessMode),
    'updatedAt' : Timestamp,
    'resaleAllowed' : IDL.Bool,
    'revision' : IDL.Nat64,
    'maxDurationNs' : IDL.Opt(IDL.Int),
    'computeScope' : IDL.Opt(ComputeScope),
    'allowedPurposes' : IDL.Vec(IDL.Text),
    'policyId' : IDL.Text,
  });
  const AccessPolicyResult = IDL.Variant({
    'ok' : AccessPolicy,
    'err' : ResourceError,
  });
  const ResourceStatus = IDL.Variant({
    'deleted' : IDL.Null,
    'active' : IDL.Null,
    'revoked' : IDL.Null,
    'draft' : IDL.Null,
  });
  const Permission = IDL.Variant({
    'admin' : IDL.Null,
    'read' : IDL.Null,
    'write' : IDL.Null,
  });
  const Subject = IDL.Variant({
    'principal' : IDL.Principal,
    'group' : GroupRef,
  });
  const AccessGrant = IDL.Record({
    'permissions' : IDL.Vec(Permission),
    'expiresAt' : IDL.Opt(Timestamp),
    'subject' : Subject,
  });
  const ObjectRef = IDL.Record({
    'sha256' : IDL.Opt(IDL.Vec(IDL.Nat8)),
    'role' : IDL.Text,
    'size' : IDL.Nat,
    'mimeType' : IDL.Text,
    'objectId' : ObjectId,
  });
  const Visibility = IDL.Variant({
    'public' : IDL.Null,
    'private' : IDL.Null,
    'restricted' : IDL.Null,
    'unlisted' : IDL.Null,
  });
  const ResourceManifest = IDL.Record({
    'key' : ResourceKey,
    'status' : ResourceStatus,
    'protocolVersion' : IDL.Nat16,
    'title' : IDL.Opt(IDL.Text),
    'grants' : IDL.Vec(AccessGrant),
    'metadata' : IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
    'createdAt' : Timestamp,
    'tags' : IDL.Vec(IDL.Text),
    'summary' : IDL.Opt(IDL.Text),
    'objects' : IDL.Vec(ObjectRef),
    'updatedAt' : Timestamp,
    'resourceType' : IDL.Text,
    'revision' : IDL.Nat64,
    'visibility' : Visibility,
  });
  const ResourceResult = IDL.Variant({
    'ok' : ResourceManifest,
    'err' : ResourceError,
  });
  const StorageInstance = IDL.Record({
    'key' : StorageKey,
    'storageType' : IDL.Text,
    'name' : IDL.Text,
    'createdAt' : IDL.Int,
    'typeVersion' : IDL.Nat,
  });
  const StorageInstanceResult = IDL.Variant({
    'ok' : StorageInstance,
    'err' : IDL.Text,
  });
  const FileExtension = IDL.Variant({
    'aac' : IDL.Null,
    'avi' : IDL.Null,
    'gif' : IDL.Null,
    'jpg' : IDL.Null,
    'mp3' : IDL.Null,
    'mp4' : IDL.Null,
    'png' : IDL.Null,
    'svg' : IDL.Null,
    'wav' : IDL.Null,
    'jpeg' : IDL.Null,
  });
  const FileData = IDL.Record({
    'cid' : IDL.Principal,
    'owner' : IDL.Principal,
    'name' : IDL.Text,
    'createdAt' : Timestamp,
    'size' : IDL.Nat,
    'fileId' : FileId,
    'chunkCount' : IDL.Nat,
    'extension' : FileExtension,
    'uploadedAt' : Timestamp,
  });
  const Result_15 = IDL.Variant({ 'ok' : IDL.Principal, 'err' : IDL.Text });
  const Result_12 = IDL.Variant({ 'ok' : IDL.Text, 'err' : IDL.Text });
  const Result_13 = IDL.Variant({
    'ok' : IDL.Vec(IDL.Tuple(IDL.Principal, IDL.Nat)),
    'err' : IDL.Text,
  });
  const StorageCapabilities = IDL.Record({
    'protocol' : IDL.Text,
    'protocolVersion' : IDL.Nat16,
    'supportsCertifiedHttp' : IDL.Bool,
    'supportedResourceTypes' : IDL.Vec(IDL.Text),
    'supportsGroups' : IDL.Bool,
    'maxObjectSize' : IDL.Opt(IDL.Nat),
    'supportsHttp' : IDL.Bool,
  });
  const Sensitivity = IDL.Variant({
    'public' : IDL.Null,
    'personal' : IDL.Null,
    'sensitive' : IDL.Null,
  });
  const DataAsset = IDL.Record({
    'provenance' : IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
    'resource' : ResourceKey,
    'schema' : IDL.Opt(IDL.Text),
    'sensitivity' : Sensitivity,
    'createdAt' : Timestamp,
    'updatedAt' : Timestamp,
    'licensable' : IDL.Bool,
    'revision' : IDL.Nat64,
  });
  const DataAssetResult = IDL.Variant({
    'ok' : DataAsset,
    'err' : ResourceError,
  });
  const LicenseStatus = IDL.Variant({
    'active' : IDL.Null,
    'revoked' : IDL.Null,
    'expired' : IDL.Null,
  });
  const DataLicenseGrant = IDL.Record({
    'status' : LicenseStatus,
    'resource' : ResourceKey,
    'expiresAt' : IDL.Opt(Timestamp),
    'exportAllowed' : IDL.Bool,
    'revocationReason' : IDL.Opt(IDL.Text),
    'mode' : AccessMode,
    'grantId' : IDL.Text,
    'grantee' : Subject,
    'resaleAllowed' : IDL.Bool,
    'issuedAt' : Timestamp,
    'revision' : IDL.Nat64,
    'computeScope' : IDL.Opt(ComputeScope),
    'purpose' : IDL.Text,
    'revokedAt' : IDL.Opt(Timestamp),
    'policyId' : IDL.Opt(IDL.Text),
  });
  const DataLicenseResult = IDL.Variant({
    'ok' : DataLicenseGrant,
    'err' : ResourceError,
  });
  const FileLocation = IDL.Record({
    'fileId' : IDL.Text,
    'storageFileId' : IDL.Text,
    'bucket' : IDL.Principal,
  });
  const Result_14 = IDL.Variant({ 'ok' : IDL.Vec(FileData), 'err' : IDL.Text });
  const Usage = IDL.Record({
    'quotaBytes' : IDL.Nat,
    'reservedBytes' : IDL.Nat,
    'usedBytes' : IDL.Nat,
    'availableBytes' : IDL.Nat,
  });
  const ObjectInfo = IDL.Record({
    'status' : ObjectStatus,
    'completedAt' : IDL.Opt(Timestamp),
    'sha256' : IDL.Opt(IDL.Vec(IDL.Nat8)),
    'owner' : IDL.Principal,
    'createdAt' : Timestamp,
    'size' : IDL.Nat,
    'mimeType' : IDL.Text,
    'objectId' : ObjectId,
    'chunkCount' : IDL.Nat,
  });
  const ObjectInfoResult = IDL.Variant({
    'ok' : ObjectInfo,
    'err' : ResourceError,
  });
  const InstanceUsage = IDL.Record({
    'quotaBytes' : IDL.Opt(IDL.Nat),
    'reservedBytes' : IDL.Nat,
    'usedBytes' : IDL.Nat,
    'availableBytes' : IDL.Opt(IDL.Nat),
  });
  const UsageResult = IDL.Variant({ 'ok' : InstanceUsage, 'err' : IDL.Text });
  const StorageTypeDefinition = IDL.Record({
    'id' : IDL.Text,
    'name' : IDL.Text,
    'description' : IDL.Text,
    'version' : IDL.Nat,
    'dataPlaneReady' : IDL.Bool,
  });
  const Uploader = IDL.Record({
    'files' : IDL.Vec(FileId),
    'quota' : IDL.Nat,
    'uploader' : IDL.Principal,
  });
  const Permission__1 = IDL.Variant({ 'list' : IDL.Null, 'read' : IDL.Null });
  const Grant = IDL.Record({
    'permissions' : IDL.Vec(Permission__1),
    'expiresAt' : IDL.Int,
    'storage' : StorageKey,
    'grantee' : IDL.Principal,
    'revision' : IDL.Nat,
    'purpose' : IDL.Text,
  });
  const GrantResult = IDL.Variant({ 'ok' : Grant, 'err' : IDL.Text });
  const HeaderField = IDL.Tuple(IDL.Text, IDL.Text);
  const Request = IDL.Record({
    'url' : IDL.Text,
    'method' : IDL.Text,
    'body' : IDL.Vec(IDL.Nat8),
    'headers' : IDL.Vec(HeaderField),
  });
  const StreamingCallbackToken = IDL.Record({
    'key' : IDL.Text,
    'index' : IDL.Nat,
    'content_encoding' : IDL.Text,
  });
  const StreamingCallbackResponse = IDL.Record({
    'token' : IDL.Opt(StreamingCallbackToken),
    'body' : IDL.Vec(IDL.Nat8),
  });
  const StreamingCallback = IDL.Func(
      [StreamingCallbackToken],
      [StreamingCallbackResponse],
      ['query'],
    );
  const StreamingStrategy = IDL.Variant({
    'Callback' : IDL.Record({
      'token' : StreamingCallbackToken,
      'callback' : StreamingCallback,
    }),
  });
  const Response = IDL.Record({
    'body' : IDL.Vec(IDL.Nat8),
    'headers' : IDL.Vec(HeaderField),
    'streaming_strategy' : IDL.Opt(StreamingStrategy),
    'status_code' : IDL.Nat16,
  });
  const DataLicenseRequest = IDL.Record({
    'resource' : ResourceKey,
    'expiresAt' : IDL.Opt(Timestamp),
    'exportAllowed' : IDL.Bool,
    'mode' : AccessMode,
    'grantId' : IDL.Text,
    'grantee' : Subject,
    'resaleAllowed' : IDL.Bool,
    'computeScope' : IDL.Opt(ComputeScope),
    'purpose' : IDL.Text,
    'policyId' : IDL.Opt(IDL.Text),
  });
  const BucketInventoryEntry = IDL.Record({
    'hardened' : IDL.Bool,
    'inUpgradeSnapshot' : IDL.Bool,
    'inCapacityMap' : IDL.Bool,
    'legacy' : IDL.Bool,
    'objectBucket' : IDL.Bool,
    'canisterId' : IDL.Principal,
  });
  const Result_11 = IDL.Variant({
    'ok' : IDL.Vec(BucketInventoryEntry),
    'err' : IDL.Text,
  });
  const State = IDL.Variant({
    'active' : IDL.Null,
    'draining' : IDL.Null,
    'disabled' : IDL.Null,
  });
  const Config = IDL.Record({
    'displayName' : IDL.Text,
    'state' : State,
    'notes' : IDL.Text,
    'bucket' : IDL.Principal,
  });
  const Result_10 = IDL.Variant({ 'ok' : IDL.Vec(Config), 'err' : IDL.Text });
  const AuditAction = IDL.Variant({
    'grantRevoked' : IDL.Null,
    'dataAccessed' : IDL.Null,
    'policyUpdated' : IDL.Null,
    'policyDisabled' : IDL.Null,
    'grantIssued' : IDL.Null,
    'policyCreated' : IDL.Null,
  });
  const AuditOutcome = IDL.Variant({
    'allowed' : IDL.Null,
    'denied' : IDL.Null,
  });
  const AccessLogEntry = IDL.Record({
    'resource' : ResourceKey,
    'action' : AuditAction,
    'initiator' : Subject,
    'mode' : IDL.Opt(AccessMode),
    'grantId' : IDL.Opt(IDL.Text),
    'occurredAt' : Timestamp,
    'details' : IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
    'outcome' : AuditOutcome,
    'purpose' : IDL.Opt(IDL.Text),
    'sequence' : IDL.Nat64,
  });
  const AccessLogPage = IDL.Record({
    'items' : IDL.Vec(AccessLogEntry),
    'nextCursor' : IDL.Opt(IDL.Text),
  });
  const AccessPolicyPage = IDL.Record({
    'items' : IDL.Vec(AccessPolicy),
    'nextCursor' : IDL.Opt(IDL.Text),
  });
  const DataLicensePage = IDL.Record({
    'items' : IDL.Vec(DataLicenseGrant),
    'nextCursor' : IDL.Opt(IDL.Text),
  });
  const ObjectPage = IDL.Record({
    'items' : IDL.Vec(ObjectInfo),
    'nextCursor' : IDL.Opt(IDL.Text),
  });
  const ObjectPageResult = IDL.Variant({
    'ok' : ObjectPage,
    'err' : ResourceError,
  });
  const Intent = IDL.Record({
    'storage' : StorageKey,
    'size' : IDL.Nat,
    'objectId' : IDL.Text,
    'state' : IDL.Variant({ 'pending' : IDL.Null, 'complete' : IDL.Null }),
    'clientRequestId' : IDL.Text,
    'sessionId' : IDL.Text,
  });
  const ResourcePage = IDL.Record({
    'items' : IDL.Vec(ResourceManifest),
    'nextCursor' : IDL.Opt(IDL.Text),
  });
  const AuditEvent = IDL.Record({
    'grantRevision' : IDL.Nat,
    'action' : IDL.Variant({
      'revoked' : IDL.Null,
      'read' : IDL.Null,
      'granted' : IDL.Null,
    }),
    'storage' : StorageKey,
    'grantee' : IDL.Principal,
    'objectId' : IDL.Opt(IDL.Text),
    'occurredAt' : IDL.Int,
    'initiatedBy' : IDL.Principal,
  });
  const Assignment = IDL.Record({
    'projectId' : IDL.Text,
    'bucket' : IDL.Principal,
  });
  const Result_9 = IDL.Variant({
    'ok' : IDL.Vec(Assignment),
    'err' : IDL.Text,
  });
  const Project = IDL.Record({
    'id' : IDL.Text,
    'active' : IDL.Bool,
    'backend' : IDL.Principal,
  });
  const Result_8 = IDL.Variant({ 'ok' : IDL.Vec(Project), 'err' : IDL.Text });
  const Result_7 = IDL.Variant({ 'ok' : Usage, 'err' : IDL.Text });
  const FileInfo = IDL.Record({
    'owner' : IDL.Principal,
    'name' : IDL.Text,
    'createdAt' : Timestamp,
    'size' : IDL.Nat,
    'chunkCount' : IDL.Nat,
    'extension' : FileExtension,
  });
  const Result_6 = IDL.Variant({ 'ok' : FileId, 'err' : IDL.Text });
  const LicensedObjectChunkRequest = IDL.Record({
    'resource' : ResourceKey,
    'chunkNum' : IDL.Nat,
    'grantId' : IDL.Text,
    'objectId' : ObjectId,
    'purpose' : IDL.Text,
  });
  const LicensedObjectChunk = IDL.Record({
    'resource' : ResourceKey,
    'sha256' : IDL.Opt(IDL.Vec(IDL.Nat8)),
    'data' : IDL.Vec(IDL.Nat8),
    'mimeType' : IDL.Text,
    'chunkNum' : IDL.Nat,
    'grantId' : IDL.Text,
    'objectId' : ObjectId,
    'chunkCount' : IDL.Nat,
    'objectSize' : IDL.Nat,
  });
  const LicensedObjectChunkResult = IDL.Variant({
    'ok' : LicensedObjectChunk,
    'err' : ResourceError,
  });
  const StorageMetadataResult = IDL.Variant({
    'ok' : IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
    'err' : ResourceError,
  });
  const ObjectChunk = IDL.Record({
    'sha256' : IDL.Opt(IDL.Vec(IDL.Nat8)),
    'data' : IDL.Vec(IDL.Nat8),
    'mimeType' : IDL.Text,
    'chunkNum' : IDL.Nat,
    'objectId' : ObjectId,
    'chunkCount' : IDL.Nat,
    'objectSize' : IDL.Nat,
  });
  const ObjectChunkResult = IDL.Variant({
    'ok' : ObjectChunk,
    'err' : ResourceError,
  });
  const StorageQuota = IDL.Record({
    'remainingBytes' : IDL.Opt(IDL.Nat),
    'maxBytes' : IDL.Opt(IDL.Nat),
    'usedBytes' : IDL.Nat,
  });
  const StorageQuotaResult = IDL.Variant({
    'ok' : StorageQuota,
    'err' : ResourceError,
  });
  const Result_1 = IDL.Variant({ 'ok' : IDL.Null, 'err' : IDL.Text });
  const DataAssetRequest = IDL.Record({
    'provenance' : IDL.Vec(IDL.Tuple(IDL.Text, IDL.Text)),
    'resource' : ResourceKey,
    'schema' : IDL.Opt(IDL.Text),
    'sensitivity' : Sensitivity,
    'licensable' : IDL.Bool,
  });
  const StorageTypeResult = IDL.Variant({
    'ok' : StorageTypeDefinition,
    'err' : IDL.Text,
  });
  const Result_4 = IDL.Variant({
    'ok' : IDL.Opt(IDL.Principal),
    'err' : IDL.Text,
  });
  const Result_3 = IDL.Variant({ 'ok' : Config, 'err' : IDL.Text });
  const Result_2 = IDL.Variant({ 'ok' : IDL.Bool, 'err' : IDL.Text });
  const Container = IDL.Service({
    'abortLegacyFileUpload' : IDL.Func([FileId], [Result], []),
    'abortObjectUpload' : IDL.Func([IDL.Text], [ObjectUnitResult], []),
    'addBucketController' : IDL.Func(
        [IDL.Principal, IDL.Principal],
        [Result_5],
        [],
      ),
    'addModerator' : IDL.Func([IDL.Principal], [Result], []),
    'authorizeDataAccess' : IDL.Func(
        [DataAuthorizationRequest],
        [DataAuthorizationResult],
        ['query'],
      ),
    'availableCycles' : IDL.Func([], [IDL.Nat], ['query']),
    'beginAuthorizedObjectUpload' : IDL.Func(
        [IDL.Text, ObjectUploadRequest],
        [ObjectSessionResult],
        [],
      ),
    'beginLegacyFileMigration' : IDL.Func([FileId], [Result_17], []),
    'beginObjectUpload' : IDL.Func(
        [ObjectUploadRequest],
        [ObjectSessionResult],
        [],
      ),
    'beginStorageObjectUpload' : IDL.Func(
        [IDL.Text, ObjectUploadRequest],
        [ObjectSessionResult],
        [],
      ),
    'bindObjectToStorage' : IDL.Func(
        [IDL.Text, IDL.Text],
        [ObjectUnitResult],
        [],
      ),
    'canManageBucketLifecycle' : IDL.Func([], [IDL.Bool], ['query']),
    'checkAuthorizedObjectUpload' : IDL.Func(
        [IDL.Text, ObjectUploadRequest],
        [Result_16],
        ['query'],
      ),
    'cleanupExpiredObjectUploads' : IDL.Func([], [Result], []),
    'cleanupUninitializedBucketReferences' : IDL.Func(
        [IDL.Principal],
        [Result],
        [],
      ),
    'computeLicensedObject' : IDL.Func(
        [LicensedComputeRequest],
        [LicensedComputeResult],
        [],
      ),
    'consumeByosActivationReceipt' : IDL.Func(
        [IDL.Text],
        [IDL.Opt(Receipt)],
        [],
      ),
    'createDataAccessPolicy' : IDL.Func(
        [AccessPolicyRequest],
        [AccessPolicyResult],
        [],
      ),
    'createResource' : IDL.Func([ResourceManifest], [ResourceResult], []),
    'createStorageInstance' : IDL.Func(
        [IDL.Text, IDL.Opt(IDL.Text)],
        [StorageInstanceResult],
        [],
      ),
    'deleteObject' : IDL.Func([IDL.Text], [ObjectUnitResult], []),
    'deleteProjectPhoto' : IDL.Func([IDL.Text, IDL.Text], [ResourceResult], []),
    'deleteResource' : IDL.Func([ResourceKey, IDL.Nat64], [Result_16], []),
    'fetchFileChunk' : IDL.Func(
        [FileId, IDL.Nat],
        [IDL.Opt(IDL.Vec(IDL.Nat8))],
        [],
      ),
    'fetchFileChunks' : IDL.Func(
        [FileId],
        [IDL.Opt(IDL.Vec(IDL.Nat8))],
        ['composite_query'],
      ),
    'fetchFileInfo' : IDL.Func(
        [FileId],
        [IDL.Opt(FileData)],
        ['composite_query'],
      ),
    'finalizeLegacyFileMigration' : IDL.Func([FileId], [Result_15], []),
    'finalizeObjectUpload' : IDL.Func([IDL.Text], [ObjectSessionResult], []),
    'getAdmin' : IDL.Func([], [IDL.Principal], ['query']),
    'getBucketCanisterStatus' : IDL.Func([IDL.Principal], [Result_12], []),
    'getBucketCycles' : IDL.Func([], [Result_13], []),
    'getCapabilities' : IDL.Func([], [StorageCapabilities], ['query']),
    'getDataAccessPolicy' : IDL.Func(
        [ResourceKey, IDL.Text],
        [AccessPolicyResult],
        ['query'],
      ),
    'getDataAsset' : IDL.Func([ResourceKey], [DataAssetResult], ['query']),
    'getDataLicense' : IDL.Func(
        [ResourceKey, IDL.Text],
        [DataLicenseResult],
        ['query'],
      ),
    'getExternalIcmAdminTrust' : IDL.Func([], [IDL.Opt(IDL.Bool)], ['query']),
    'getFileIds' : IDL.Func([], [IDL.Vec(FileId)], ['query']),
    'getFileLocation' : IDL.Func([FileId], [IDL.Opt(FileLocation)], ['query']),
    'getLegacyBucketFiles' : IDL.Func([IDL.Principal], [Result_14], []),
    'getLegacyBuckets' : IDL.Func([], [IDL.Vec(IDL.Principal)], ['query']),
    'getLegacyMigrations' : IDL.Func([], [IDL.Vec(FileMigration)], ['query']),
    'getModerators' : IDL.Func([], [IDL.Vec(IDL.Principal)], ['query']),
    'getMyStorageUsage' : IDL.Func([], [IDL.Opt(Usage)], ['query']),
    'getObjectBucketStatus' : IDL.Func([], [Result_13], []),
    'getObjectInfo' : IDL.Func([IDL.Text], [ObjectInfoResult], ['query']),
    'getObjectReferenceCount' : IDL.Func(
        [IDL.Text],
        [IDL.Opt(IDL.Nat)],
        ['query'],
      ),
    'getObjectStorageKey' : IDL.Func(
        [IDL.Text],
        [IDL.Opt(StorageKey)],
        ['query'],
      ),
    'getObjectUpload' : IDL.Func([IDL.Text], [ObjectSessionResult], ['query']),
    'getProjectUploadedObjectInfo' : IDL.Func(
        [IDL.Text, IDL.Text],
        [ObjectInfoResult],
        ['query'],
      ),
    'getQuota' : IDL.Func(
        [],
        [IDL.Record({ 'used' : IDL.Nat, 'quota' : IDL.Nat })],
        ['query'],
      ),
    'getResource' : IDL.Func([ResourceKey], [ResourceResult], ['query']),
    'getStatus' : IDL.Func(
        [],
        [IDL.Vec(IDL.Tuple(IDL.Principal, IDL.Nat))],
        ['query'],
      ),
    'getStorageInfo' : IDL.Func(
        [],
        [
          IDL.Record({
            'protocol' : IDL.Text,
            'provider' : IDL.Text,
            'capabilities' : IDL.Vec(IDL.Text),
            'owner' : IDL.Principal,
            'maxBytes' : IDL.Opt(IDL.Nat),
            'version' : IDL.Text,
            'usedBytes' : IDL.Opt(IDL.Nat),
          }),
        ],
        ['query'],
      ),
    'getStorageInstance' : IDL.Func(
        [IDL.Text],
        [IDL.Opt(StorageInstance)],
        ['query'],
      ),
    'getStorageInstanceUsage' : IDL.Func([IDL.Text], [UsageResult], ['query']),
    'getStorageType' : IDL.Func(
        [IDL.Text],
        [IDL.Opt(StorageTypeDefinition)],
        ['query'],
      ),
    'getSystemData' : IDL.Func(
        [],
        [
          IDL.Record({
            'memory' : IDL.Nat,
            'heap' : IDL.Nat,
            'cycles' : IDL.Nat,
          }),
        ],
        ['query'],
      ),
    'getUploaders' : IDL.Func([], [IDL.Vec(Uploader)], []),
    'grantAccess' : IDL.Func(
        [ResourceKey, AccessGrant, IDL.Nat64],
        [ResourceResult],
        [],
      ),
    'grantStorageAccess' : IDL.Func(
        [IDL.Text, IDL.Principal, IDL.Vec(Permission__1), IDL.Text, IDL.Int],
        [GrantResult],
        [],
      ),
    'http_request' : IDL.Func([Request], [Response], ['composite_query']),
    'installEmptyBucket' : IDL.Func([IDL.Principal], [Result], []),
    'issueByosActivationReceipt' : IDL.Func(
        [IDL.Text, IDL.Nat, IDL.Principal, IDL.Vec(IDL.Text), IDL.Nat],
        [IDL.Opt(IDL.Text)],
        [],
      ),
    'issueDataLicense' : IDL.Func(
        [DataLicenseRequest],
        [DataLicenseResult],
        [],
      ),
    'issueProjectUploadGrant' : IDL.Func(
        [
          IDL.Principal,
          IDL.Text,
          IDL.Text,
          IDL.Nat,
          IDL.Opt(IDL.Vec(IDL.Nat8)),
        ],
        [Result_12],
        [],
      ),
    'listBucketControllers' : IDL.Func([IDL.Principal], [Result_5], []),
    'listBucketInventory' : IDL.Func([], [Result_11], ['composite_query']),
    'listBucketManagementConfigs' : IDL.Func([], [Result_10], []),
    'listDataAccessLog' : IDL.Func(
        [ResourceKey, IDL.Opt(IDL.Text), IDL.Nat16],
        [AccessLogPage],
        ['query'],
      ),
    'listDataAccessPolicies' : IDL.Func(
        [ResourceKey, IDL.Opt(IDL.Text), IDL.Nat16],
        [AccessPolicyPage],
        ['query'],
      ),
    'listDataLicenses' : IDL.Func(
        [ResourceKey, IDL.Opt(IDL.Text), IDL.Nat16],
        [DataLicensePage],
        ['query'],
      ),
    'listMyDataLicenses' : IDL.Func(
        [IDL.Opt(IDL.Text), IDL.Nat16],
        [DataLicensePage],
        ['query'],
      ),
    'listMyObjects' : IDL.Func(
        [IDL.Opt(IDL.Text), IDL.Nat16],
        [ObjectPageResult],
        ['query'],
      ),
    'listPendingStorageUploads' : IDL.Func(
        [IDL.Text],
        [IDL.Vec(Intent)],
        ['query'],
      ),
    'listResources' : IDL.Func(
        [IDL.Opt(IDL.Text), IDL.Nat16],
        [ResourcePage],
        ['query'],
      ),
    'listStorageAccessAudit' : IDL.Func(
        [IDL.Text, IDL.Nat, IDL.Nat16],
        [IDL.Vec(AuditEvent)],
        ['query'],
      ),
    'listStorageAccessGrants' : IDL.Func(
        [IDL.Text],
        [IDL.Vec(Grant)],
        ['query'],
      ),
    'listStorageInstances' : IDL.Func(
        [],
        [IDL.Vec(StorageInstance)],
        ['query'],
      ),
    'listStorageObjects' : IDL.Func(
        [StorageKey, IDL.Text, IDL.Opt(IDL.Text), IDL.Nat16],
        [ObjectPageResult],
        ['query'],
      ),
    'listStorageProjectBuckets' : IDL.Func([], [Result_9], ['query']),
    'listStorageProjects' : IDL.Func([], [Result_8], ['query']),
    'listStorageTypes' : IDL.Func(
        [],
        [IDL.Vec(StorageTypeDefinition)],
        ['query'],
      ),
    'migrateLegacyFileChunk' : IDL.Func([FileId, IDL.Nat], [Result], []),
    'migrateStorageByteAccounting' : IDL.Func(
        [IDL.Principal, IDL.Nat],
        [Result_7],
        [],
      ),
    'probeAuthorization' : IDL.Func(
        [],
        [IDL.Record({ 'authorized' : IDL.Bool })],
        [],
      ),
    'probeCapability' : IDL.Func(
        [IDL.Text],
        [IDL.Record({ 'usable' : IDL.Bool, 'capability' : IDL.Text })],
        ['query'],
      ),
    'probeHealth' : IDL.Func(
        [],
        [IDL.Record({ 'healthy' : IDL.Bool })],
        ['query'],
      ),
    'provisionStorageBytes' : IDL.Func(
        [IDL.Principal, IDL.Nat],
        [Result_7],
        [],
      ),
    'provisionUploader' : IDL.Func([IDL.Principal, IDL.Nat], [Result], []),
    'publishProjectPhoto' : IDL.Func(
        [IDL.Text, IDL.Text],
        [ResourceResult],
        [],
      ),
    'putFileChunks' : IDL.Func(
        [FileId, IDL.Nat, IDL.Nat, IDL.Vec(IDL.Nat8)],
        [Result],
        [],
      ),
    'putFileInfo' : IDL.Func([FileInfo], [Result_6], []),
    'readLicensedObjectChunk' : IDL.Func(
        [LicensedObjectChunkRequest],
        [LicensedObjectChunkResult],
        [],
      ),
    'readMetadata' : IDL.Func([IDL.Text], [StorageMetadataResult], ['query']),
    'readObjectChunk' : IDL.Func([IDL.Text, IDL.Nat], [ObjectChunkResult], []),
    'readPublicPhotoChunk' : IDL.Func(
        [ResourceKey, IDL.Text, IDL.Nat],
        [ObjectChunkResult],
        ['composite_query'],
      ),
    'readQuota' : IDL.Func([], [StorageQuotaResult], ['query']),
    'readStorageObjectChunk' : IDL.Func(
        [StorageKey, IDL.Text, IDL.Nat, IDL.Text],
        [ObjectChunkResult],
        [],
      ),
    'recoverAdmin' : IDL.Func([], [Result], []),
    'recoverOrdinaryObjectUpload' : IDL.Func([IDL.Text], [Result_1], []),
    'recoverProjectUploadTransaction' : IDL.Func([IDL.Text], [Result_1], []),
    'registerDataAsset' : IDL.Func([DataAssetRequest], [DataAssetResult], []),
    'registerStorageProject' : IDL.Func(
        [IDL.Text, IDL.Principal],
        [Result_1],
        [],
      ),
    'registerStorageType' : IDL.Func(
        [IDL.Text, IDL.Text, IDL.Text],
        [StorageTypeResult],
        [],
      ),
    'reinstallEmptyBucket' : IDL.Func([IDL.Principal], [Result], []),
    'removeBucketController' : IDL.Func(
        [IDL.Principal, IDL.Principal],
        [Result_5],
        [],
      ),
    'revokeAccess' : IDL.Func(
        [ResourceKey, Subject, IDL.Nat64],
        [ResourceResult],
        [],
      ),
    'revokeDataLicense' : IDL.Func(
        [ResourceKey, IDL.Text, IDL.Nat64, IDL.Opt(IDL.Text)],
        [DataLicenseResult],
        [],
      ),
    'revokeProjectPhoto' : IDL.Func([IDL.Text, IDL.Text], [ResourceResult], []),
    'revokeProjectUploadGrant' : IDL.Func([IDL.Text], [Result_1], []),
    'revokeStorageAccess' : IDL.Func(
        [IDL.Text, IDL.Principal],
        [ObjectUnitResult],
        [],
      ),
    'saveFileChunks' : IDL.Func(
        [FileId, IDL.Nat, IDL.Nat, IDL.Vec(IDL.Nat8)],
        [Result],
        [],
      ),
    'setAdmin' : IDL.Func([IDL.Principal], [Result], []),
    'setBucketLifecycleDelegate' : IDL.Func(
        [IDL.Opt(IDL.Principal)],
        [Result_4],
        [],
      ),
    'setBucketManagementConfig' : IDL.Func(
        [IDL.Principal, IDL.Text, IDL.Text, State],
        [Result_3],
        [],
      ),
    'setExternalAdminRecovery' : IDL.Func([IDL.Bool], [Result_2], []),
    'setExternalIcmAdminTrust' : IDL.Func([IDL.Bool], [Result_2], []),
    'setResourceStatus' : IDL.Func(
        [ResourceKey, ResourceStatus, IDL.Nat64],
        [ResourceResult],
        [],
      ),
    'setStorageInstanceQuota' : IDL.Func(
        [IDL.Text, IDL.Opt(IDL.Nat)],
        [UsageResult],
        [],
      ),
    'setStorageProjectActive' : IDL.Func([IDL.Text, IDL.Bool], [Result_1], []),
    'setUploaders' : IDL.Func([IDL.Principal, IDL.Nat], [Result], []),
    'setVisibility' : IDL.Func(
        [ResourceKey, Visibility, IDL.Nat64],
        [ResourceResult],
        [],
      ),
    'stopLegacyBucket' : IDL.Func([IDL.Principal], [Result], []),
    'topUpBucket' : IDL.Func([IDL.Principal, IDL.Nat], [Result], []),
    'unregisterBucket' : IDL.Func([IDL.Principal], [Result], []),
    'updateCanisterController' : IDL.Func(
        [IDL.Principal, IDL.Principal],
        [],
        [],
      ),
    'updateDataAccessPolicy' : IDL.Func(
        [AccessPolicyRequest, IDL.Nat64],
        [AccessPolicyResult],
        [],
      ),
    'updateDataAsset' : IDL.Func(
        [DataAssetRequest, IDL.Nat64],
        [DataAssetResult],
        [],
      ),
    'updateResource' : IDL.Func(
        [ResourceManifest, IDL.Nat64],
        [ResourceResult],
        [],
      ),
    'updateStatus' : IDL.Func([], [], []),
    'upgradeEmptyBucket' : IDL.Func([IDL.Principal], [Result], []),
    'uploadObjectChunk' : IDL.Func(
        [IDL.Text, IDL.Nat, IDL.Vec(IDL.Nat8)],
        [ObjectUnitResult],
        [],
      ),
    'wallet_receive' : IDL.Func([], [], []),
  });
  return Container;
};
export const init = ({ IDL }) => { return []; };

