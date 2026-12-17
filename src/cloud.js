import {AuthClient} from '@dfinity/auth-client';
import {Actor,HttpAgent} from '@dfinity/agent';
import {Principal} from '@dfinity/principal';
import {agentConnector,connectScopedOwner} from './vendor/icestorage/index.ts';
import {idlFactory} from './vendor/icestorage/backend.did.js';
import {MIME as VALLEY_MIME,MAX,pack,unpack} from './snapshot.js';

const CITY=window.TERRA_WORLD_MODE==='city';
const MIME=CITY?'application/vnd.terra-unbound.city+json':VALLEY_MIME;
const $=id=>document.getElementById(id), NAME=CITY?'Terra Unbound Cities':'Terra Unbound Worlds';
let auth, actor, agent, principal, binding, client, instances=[], busy=false;
// Only operator-reviewed values should be committed here. A manual BYOS
// binding is independently supplied by the user, not inferred from discovery.
const config=window.TERRA_ICEVENT_CONFIG||{};
const endpointInput=$('storageCanister'),ownerInput=$('storageOwner');
endpointInput.value=config.canisterId||'';ownerInput.value=config.providerOwner||'';
const status=t=>$('cloudStatus').textContent=t;
const localStatus=t=>$('localFileStatus').textContent=t;
const parsePrincipal=s=>Principal.fromText(s.trim()).toText();
const bound=()=>!!client;
function sync(){
  $('identityState').textContent=principal||'离线访客';
  $('identityLogin').disabled=busy||!!principal;
  $('identityLogout').disabled=busy||!principal;
  $('storageConnect').disabled=busy||!principal;
  $('storageInstance').disabled=busy||!actor;
  $('storageCreate').disabled=busy||!actor||instances.length>0;
  $('cloudSave').disabled=busy||!bound();
  $('cloudList').disabled=busy||!bound();$('cloudObjects').disabled=busy||!bound();
  $('cloudLoad').disabled=busy||!bound()||!$('cloudObjects').value;
  $('fileExport').disabled=busy;$('fileImport').disabled=busy;
  endpointInput.disabled=busy||!!actor;ownerInput.disabled=busy||!!actor;
}
async function run(task,onError=status){if(busy)return;busy=true;sync();try{await task()}catch(e){onError(e?.message||e?.code||'操作失败，请检查授权与网络。')}finally{busy=false;sync()}}
function clearStorage(){actor=null;agent=null;binding=null;client=null;instances=[];$('storageInstance').replaceChildren();$('cloudObjects').replaceChildren()}
async function identity(){
  auth??=await AuthClient.create({idleOptions:{disableIdle:true}});
  if(await auth.isAuthenticated())principal=auth.getIdentity().getPrincipal().toText();
  sync();
}
async function connect(){
  if(!principal||!await auth.isAuthenticated())throw Error('请先登录 Internet Identity');
  clearStorage();
  const endpoint=parsePrincipal(endpointInput.value),owner=parsePrincipal(ownerInput.value);
  agent=await HttpAgent.create({identity:auth.getIdentity(),host:'https://icp-api.io'});
  const candidate=Actor.createActor(idlFactory,{agent,canisterId:endpoint});
  const info=await candidate.getStorageInfo();
  if(info.protocol!=='ice-storage'||info.version!=='1.0'||info.provider!=='ice-storage'||info.owner.toText()!==owner||!['asset.read','asset.write'].every(x=>info.capabilities.includes(x)))throw Error('存储服务身份或能力不匹配');
  const type=(await candidate.getStorageType('ice.general'))[0];
  if(!type||type.version!==1n||type.dataPlaneReady!==true)throw Error('General V1 存储数据面尚未启用');
  if((await candidate.probeAuthorization()).authorized!==true)throw Error('该身份未获 ICStorage 上传授权');
  actor=candidate;binding={endpoint,providerOwner:owner,caller:principal};
  await refreshInstances();
}
async function refreshInstances(){
  instances=(await actor.listStorageInstances()).filter(i=>i.name===NAME&&i.storageType==='ice.general'&&i.typeVersion===1n&&i.key.owner.principal?.toText()===principal);
  $('storageInstance').replaceChildren(new Option('选择游戏存档空间',''));
  for(const i of instances)$('storageInstance').append(new Option(i.name+' · '+i.key.storageId,i.key.storageId));
  if(instances.length===1){$('storageInstance').value=instances[0].key.storageId;await bind(instances[0].key.storageId)}
  else status(instances.length?'请选择存档空间。':'未发现游戏存档空间，可创建专属 General 实例。');
}
async function bind(id){
  client=null;$('cloudObjects').replaceChildren();
  if(!id)return;
  const i=(await actor.getStorageInstance(id))[0];
  if(!i||i.name!==NAME||i.storageType!=='ice.general'||i.typeVersion!==1n||i.key.owner.principal?.toText()!==principal||i.key.storageId!==id)throw Error('游戏存储实例验证失败');
  const b={...binding,storageBindingId:[CITY?'terra-unbound-city':'terra-unbound',binding.endpoint,principal,id].join(':'),storageOwner:principal,storageId:id,purpose:'owner'};
  const c=await connectScopedOwner(b,i.key,agentConnector(async()=>actor,Actor));
  binding=b;client=c;
  status(localStorage.getItem('terra-pending:'+b.storageBindingId)?'发现未确认的上传，下一次上传将重试原始存档。':'已连接私有游戏存档空间。上传和恢复均需手动操作。');
}
async function list(){
  const key={owner:{principal:Principal.fromText(principal)},storageId:binding.storageId};
  const options=[];let cursor=[];
  for(let i=0;i<20;i++){
    const page=await actor.listStorageObjects(key,'owner',cursor,100);
    if(!('ok' in page))throw Error('无法读取存档目录');
    for(const o of page.ok.items)if(o.mimeType===MIME&&o.owner.toText()===principal&&'complete' in o.status&&o.size<=BigInt(MAX))options.push(o);
    cursor=page.ok.nextCursor;if(!cursor.length)break;
  }
  options.sort((a,b)=>a.createdAt>b.createdAt?-1:a.createdAt<b.createdAt?1:0);
  $('cloudObjects').replaceChildren(new Option('选择要恢复的存档',''));
  for(const o of options)$('cloudObjects').append(new Option(new Date(Number(o.createdAt/1000000n)).toLocaleString()+' · '+Math.ceil(Number(o.size)/1024)+' KB · '+o.objectId,o.objectId));
  status('已找到 '+options.length+' 份世界存档'+(cursor.length?'（仅显示前 20 页）':'')+'。');
}
$('worldSaves').onclick=()=>{$('savesDialog').showModal();run(identity)};
$('closeSaves').onclick=()=>$('savesDialog').close();
$('identityLogin').onclick=()=>run(async()=>{
  await identity();if(principal)return;
  await new Promise((resolve,reject)=>auth.login({identityProvider:'https://identity.ic0.app',...(config.derivationOrigin?{derivationOrigin:config.derivationOrigin}:{}),onSuccess:resolve,onError:e=>reject(Error(String(e||'登录未完成')))}));
  await identity();status(config.derivationOrigin?'已登录配置的 ICEvent 身份。':'已登录 Internet Identity（本站独立 principal）。');
});
$('identityLogout').onclick=()=>run(async()=>{await auth.logout();principal=null;clearStorage();status('已退出；本地世界仍保留。')});
$('storageConnect').onclick=()=>run(connect);
$('storageInstance').onchange=()=>run(()=>bind($('storageInstance').value));
$('storageCreate').onclick=()=>run(async()=>{
  if(!confirm('在当前 ICStorage 创建专用 General 存档实例？'))return;
  const result=await actor.createStorageInstance(NAME,['ice.general']);
  if(!('ok' in result))throw Error('无法创建实例：'+String(result.err));
  await refreshInstances();
});
$('cloudSave').onclick=()=>run(async()=>{
  const journal='terra-pending:'+binding.storageBindingId;
  const pending=localStorage.getItem(journal);
  let p;
  if(pending){const saved=JSON.parse(pending); const w=await unpack(new TextEncoder().encode(saved.text),window.TerraWorld.validate);p=await pack(w);if(p.idempotencyKey!==saved.idempotencyKey)throw Error('待确认存档校验失败');status('正在重试此前未确认的存档…');}
  else{p=await pack(window.TerraWorld.snapshot());localStorage.setItem(journal,JSON.stringify({text:new TextDecoder().decode(p.bytes),idempotencyKey:p.idempotencyKey}));status('正在上传世界存档…');}
  const ref=await client.putFile({bytes:p.bytes,name:CITY?'terra-unbound.city.json':'terra-unbound.world.json',contentType:MIME,idempotencyKey:p.idempotencyKey},{onProgress:(n,total)=>status('已确认上传 '+Math.floor(n/total*100)+'%')});
  if(ref.storageBindingId!==binding.storageBindingId)throw Error('存储绑定不匹配');
  localStorage.removeItem(journal);status('云存档已确认：'+ref.assetId);
  try{await list()}catch{status('云存档已确认：'+ref.assetId+'；目录刷新失败，请稍后重试。')}
});
$('cloudList').onclick=()=>run(list);
$('cloudObjects').onchange=sync;
$('cloudLoad').onclick=()=>run(async()=>{
  const id=$('cloudObjects').value;
  const asset=await client.getFile({storageBindingId:binding.storageBindingId,assetId:id});
  if(asset.contentType!==MIME)throw Error('不是游戏世界存档');
  const world=await unpack(asset.bytes,window.TerraWorld.validate);
  if(confirm('恢复此云存档并覆盖当前本地世界？')){window.TerraWorld.restore(world);status('已恢复云存档。')}
});
$('fileExport').onclick=()=>run(async()=>{
  const p=await pack(window.TerraWorld.snapshot());
  const url=URL.createObjectURL(new Blob([p.bytes],{type:MIME}));
  const a=document.createElement('a');a.href=url;a.download=CITY?'terra-unbound.city.json':'terra-unbound.world.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),5000);localStatus('已生成本地存档文件。');
},localStatus);
$('fileImport').onchange=()=>run(async()=>{const file=$('fileImport').files[0];if(!file)return;if(file.size>MAX)throw Error('存档超过 10 MiB');const world=await unpack(new Uint8Array(await file.arrayBuffer()),window.TerraWorld.validate);if(confirm('导入存档并覆盖当前本地世界？')){window.TerraWorld.restore(world);localStatus('已恢复本地存档。')}},localStatus).finally(()=>{$('fileImport').value='' });
if(!config.derivationOrigin)$('originNote').textContent='目前使用本站独立 Internet Identity principal；待 ICEvent 批准共同身份域后才能共享同一 principal。';
sync();
