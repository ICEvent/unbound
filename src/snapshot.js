export const MIME='application/vnd.terra-unbound.world+json';
export const MAX=10*1024*1024;
const encoder=new TextEncoder();
const hex=b=>Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('');
export async function digest(text){return hex(await crypto.subtle.digest('SHA-256',encoder.encode(text)))}
export async function pack(world){
  const payload=JSON.stringify(world);
  const checksum=await digest(payload);
  const text=JSON.stringify({format:'terra-unbound.world',version:1,checksum,payload});
  const bytes=encoder.encode(text);
  if(bytes.length>MAX)throw Error('存档超过 10 MiB');
  return {bytes,checksum,idempotencyKey:'terra-world-v1:'+checksum};
}
export async function unpack(bytes,validate){
  if(!bytes.length||bytes.length>MAX)throw Error('存档大小无效');
  const envelope=JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes));
  if(envelope?.format!=='terra-unbound.world'||envelope.version!==1||typeof envelope.payload!=='string'||await digest(envelope.payload)!==envelope.checksum)throw Error('存档格式或校验不正确');
  const world=JSON.parse(envelope.payload);
  validate(world);
  return world;
}
