import { ICEStorageAdapter, type StorageActor } from './ICEStorageAdapter';
import type { StorageClient } from './contracts';
import { ICEStorageClient } from './StorageClient';

export interface OrdinaryBinding {
  readonly storageBindingId: string;
  readonly endpoint: string;
  readonly providerOwner: string;
  readonly caller: string;
}
interface PrincipalLike { toText(): string }
export interface DiscoverableActor<K> extends StorageActor<K> {
  getStorageInfo(): Promise<{protocol:string;version:string;provider:string;owner:PrincipalLike;capabilities:string[]}>;
  probeAuthorization(): Promise<{authorized:boolean}>;
  probeCapability(capability:string): Promise<{capability:string;usable:boolean}>;
}
/** Trusted integration boundary: the application must construct the actor
 * from its authenticated agent and return the actual endpoint and principal.
 * These values are not independently attested by this SDK.
 */
export interface ActorConnection<K> {
  actor: DiscoverableActor<K>;
  endpoint: string;
  caller: string;
  currentCaller?: () => Promise<string>;
}
async function validateConnection<K>(
  binding: OrdinaryBinding,
  connect: (endpoint:string)=>Promise<ActorConnection<K>>,
  mode: 'ordinary' | 'delegate' | 'project' = 'ordinary'
): Promise<ActorConnection<K>> {
  const expected = {...binding};
  const fail = (code:string,message:string):never=>{throw {code,message};};
  if (![expected.storageBindingId,expected.endpoint,expected.providerOwner,expected.caller].every(v=>typeof v==='string'&&v.trim()) || expected.caller==='2vxsx-fae')
    return fail('invalid-argument','Incomplete or anonymous binding');
  const connection = await connect(expected.endpoint);
  if (connection.endpoint!==expected.endpoint || connection.caller!==expected.caller)
    return fail('unauthorized','Actor connection does not match binding');
  const actor=connection.actor;
  const info=await actor.getStorageInfo();
  if (info?.protocol!=='ice-storage'||info.version!=='1.0'||info.provider!=='ice-storage'||info.owner?.toText()!==expected.providerOwner)
    return fail('invalid-response','Provider identity or protocol mismatch');
  // Principal-wide probes do not establish a scoped delegated grant.
  // Delegated authorization is enforced on every scoped read by the backend.
  if (mode !== 'ordinary') {
    if (!Array.isArray(info.capabilities)||!info.capabilities.includes(mode === 'project' ? 'asset.write' : 'asset.read'))
      return fail('unsupported-input','Required capability not advertised');
    return connection;
  }
  if ((await actor.probeAuthorization())?.authorized!==true)
    return fail('unauthorized','Provider authorization denied');
  for (const capability of ['asset.read','asset.write']) {
    if (!Array.isArray(info.capabilities)||!info.capabilities.includes(capability))
      return fail('unsupported-input','Required capability not advertised');
    const probe=await actor.probeCapability(capability);
    if (probe?.capability!==capability||probe.usable!==true)
      return fail('unavailable','Required capability not usable');
  }
  return connection;
}

export async function connectOrdinary<K>(binding: OrdinaryBinding, connect: (endpoint:string)=>Promise<ActorConnection<K>>): Promise<ICEStorageClient> {
  const expected = {...binding};
  const connection = await validateConnection(expected,connect);
  return new ICEStorageClient(expected.storageBindingId,new ICEStorageAdapter(connection.actor,{kind:'ordinary'},liveGuard(connection,expected.caller)));
}

export interface ScopedOwnerBinding extends OrdinaryBinding {
  readonly storageOwner: string;
  readonly storageId: string;
  readonly purpose: string;
}
export async function connectScopedOwner<K extends {owner:{principal:PrincipalLike};storageId:string}>(
  binding: ScopedOwnerBinding, storage: K, connect: (endpoint:string)=>Promise<ActorConnection<K>>
): Promise<ICEStorageClient> {
  const expected = {...binding};
  if (!expected.storageId?.trim() || !expected.purpose?.trim() ||
      storage?.storageId!==expected.storageId || storage?.owner?.principal?.toText()!==expected.storageOwner ||
      expected.storageOwner!==expected.caller)
    throw {code:'unauthorized',message:'Scoped owner binding mismatch'};
  const connection = await validateConnection(expected,connect);
  return new ICEStorageClient(expected.storageBindingId,new ICEStorageAdapter(connection.actor,{
    kind:'scoped',storageId:expected.storageId,storage,purpose:expected.purpose
  }, liveGuard(connection,expected.caller,()=>storage.storageId===expected.storageId && storage.owner.principal.toText()===expected.storageOwner)));
}

export type ScopedDelegateBinding = ScopedOwnerBinding;
export type ScopedReader = Pick<StorageClient,'storageBindingId'|'getFile'> & {
  getMetadata: NonNullable<StorageClient['getMetadata']>;
};
/** Connection validates provider identity, not grant existence.
 * The backend checks the live grant, purpose and object binding on every chunk.
 */
export async function connectScopedDelegate<K extends {owner:{principal:PrincipalLike};storageId:string}>(
  binding: ScopedDelegateBinding, storage: K, connect: (endpoint:string)=>Promise<ActorConnection<K>>
): Promise<ScopedReader> {
  const expected = {...binding};
  if (!expected.storageId?.trim() || !expected.purpose?.trim() ||
      !expected.storageOwner?.trim() || expected.storageOwner===expected.caller ||
      storage?.storageId!==expected.storageId || storage?.owner?.principal?.toText()!==expected.storageOwner)
    throw {code:'unauthorized',message:'Scoped delegate binding mismatch'};
  const connection = await validateConnection(expected,connect,'delegate');
  const check = async () => {
    if (!connection.currentCaller || await connection.currentCaller()!==expected.caller ||
        storage.storageId!==expected.storageId || storage.owner.principal.toText()!==expected.storageOwner)
      throw {code:'unauthorized',message:'Scoped delegate identity or key changed'};
  };
  await check();
  const client = new ICEStorageClient(expected.storageBindingId,new ICEStorageAdapter(connection.actor,{
    kind:'scoped',storageId:expected.storageId,storage,purpose:expected.purpose
  },liveGuard(connection,expected.caller,()=>storage.storageId===expected.storageId && storage.owner.principal.toText()===expected.storageOwner)));
  return Object.freeze({
    storageBindingId:expected.storageBindingId,
    async getFile(ref) { await check(); const data=await client.getFile(ref); await check(); return data; },
    async getMetadata(ref) { await check(); const data=await client.getMetadata(ref); await check(); return data; }
  } satisfies ScopedReader);
}

export interface ProjectBinding extends OrdinaryBinding {
  readonly grantId: string;
}
export type ProjectWriter = Pick<StorageClient,'storageBindingId'|'putFile'>;
/** A grant is issued by the project backend for one logical upload.
 * Connection discovery does not establish grant validity; beginAuthorizedObjectUpload does.
 */
export async function connectProject<K>(
  binding: ProjectBinding, connect: (endpoint:string)=>Promise<ActorConnection<K>>
): Promise<ProjectWriter> {
  const expected = {...binding};
  if (!expected.grantId?.trim()) throw {code:'invalid-argument',message:'Missing project grant'};
  const connection = await validateConnection(expected,connect,'project');
  const check = async () => {
    if (!connection.currentCaller || await connection.currentCaller()!==expected.caller)
      throw {code:'unauthorized',message:'Project caller identity changed'};
  };
  await check();
  const client = new ICEStorageClient(expected.storageBindingId,new ICEStorageAdapter(connection.actor,{
    kind:'project',grantId:expected.grantId
  },liveGuard(connection,expected.caller)));
  return Object.freeze({
    storageBindingId:expected.storageBindingId,
    async putFile(input,options) {
      await check();
      const ref=await client.putFile(input,options);
      await check();
      return ref;
    }
  } satisfies ProjectWriter);
}

function liveGuard<K>(connection: ActorConnection<K>, caller:string, keyMatches:()=>boolean=()=>true) {
  return {caller,currentCaller:async()=>{
    if (!connection.currentCaller || !keyMatches()) throw {code:'unauthorized',message:'Live identity or storage key unavailable'};
    return connection.currentCaller();
  }};
}

/** Owner-only Memory transport. Encryption is the application's responsibility. */
export interface MemoryOwnerBinding extends ScopedOwnerBinding {
  readonly purpose: 'owner';
}
export type MemoryClient = Pick<StorageClient,'storageBindingId'|'getFile'|'putFile'> & {
  getQuota: NonNullable<StorageClient['getQuota']>;
};
export async function connectMemoryOwner<K extends {owner:{principal:PrincipalLike};storageId:string}>(
  binding: MemoryOwnerBinding, storage: K, connect: (endpoint:string)=>Promise<ActorConnection<K>>
): Promise<MemoryClient> {
  const expected={...binding};
  if (expected.purpose!=='owner'||!expected.storageId?.trim()||expected.storageOwner!==expected.caller||
      storage?.storageId!==expected.storageId||storage?.owner?.principal?.toText()!==expected.storageOwner)
    throw {code:'unauthorized',message:'Memory owner binding mismatch'};
  const connection=await validateConnection(expected,connect);
  const guard=liveGuard(connection,expected.caller,()=>storage.storageId===expected.storageId&&storage.owner.principal.toText()===expected.storageOwner);
  const check=async()=>{if(await guard.currentCaller()!==expected.caller)throw {code:'unauthorized',message:'Memory caller changed'};};
  const actor=connection.actor as DiscoverableActor<K> & {
    getObjectStorageKey?(id:string):Promise<[]|[K]>;
    getStorageType?(id:string):Promise<[]|[{id:string;version:bigint;dataPlaneReady:boolean}]>;
    getStorageInstance?(id:string):Promise<[]|[{key:K;storageType:string;typeVersion:bigint}]>;
  };
  await check();
  if (!actor.getStorageType||!actor.getStorageInstance||!actor.getObjectStorageKey)throw {code:'unsupported-input',message:'Typed Memory discovery unavailable'};
  const types=await actor.getStorageType('ice.memory');
  await check();
  const instances=await actor.getStorageInstance(expected.storageId);
  await check();
  const type=types?.[0], instance=instances?.[0];
  if(types?.length!==1||type?.id!=='ice.memory'||type.version!==1n||type.dataPlaneReady!==true||
     instances?.length!==1||instance?.storageType!=='ice.memory'||instance.typeVersion!==1n||
     instance.key?.storageId!==expected.storageId||instance.key?.owner?.principal?.toText()!==expected.storageOwner)
    throw {code:'unsupported-input',message:'Ready Memory v1 instance required'};
  const verifyObject=async(id:string)=>{
    await check();
    const keys=await actor.getObjectStorageKey!(id);
    await check();
    if(keys?.length!==1||keys[0]?.storageId!==expected.storageId||keys[0]?.owner?.principal?.toText()!==expected.storageOwner)
      throw {code:'invalid-response',message:'Memory object storage binding mismatch'};
  };
  const client=new ICEStorageClient(expected.storageBindingId,new ICEStorageAdapter(actor,{kind:'scoped',storageId:expected.storageId,storage,purpose:'owner'},guard));
  return Object.freeze({
    storageBindingId:expected.storageBindingId,
    async putFile(input,options) {
      if(input.name!==undefined||(input.contentType!==undefined&&input.contentType!=='application/octet-stream'))
        throw {code:'invalid-argument',message:'Memory accepts opaque bytes without filename'};
      const ref=await client.putFile({...input,contentType:'application/octet-stream'},options);
      await verifyObject(ref.assetId);
      return ref;
    },
    async getFile(ref){if(ref.storageBindingId!==expected.storageBindingId)throw {code:'invalid-argument',message:'Memory reference binding mismatch'};await verifyObject(ref.assetId);const data=await client.getFile(ref);await verifyObject(ref.assetId);if(data.contentType!=='application/octet-stream')throw {code:'invalid-response',message:'Unexpected Memory MIME type'};return data;},
    async getQuota(){return client.getQuota();}
  } satisfies MemoryClient);
}

