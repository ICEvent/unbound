import test from 'node:test';
import assert from 'node:assert/strict';
import {pack,unpack} from '../src/snapshot.js';
test('deterministic world envelope and digest',async()=>{
 const world={minute:480,people:[{name:'行者'}]};
 const a=await pack(world),b=await pack(world);
 assert.equal(a.idempotencyKey,b.idempotencyKey);
 assert.deepEqual(await unpack(a.bytes,()=>true),world);
 const c=await pack({...world,minute:485});assert.notEqual(c.idempotencyKey,a.idempotencyKey);
});
test('tampering, schema rejection and unsupported versions',async()=>{
 const {bytes}=await pack({minute:1});
 const e=JSON.parse(new TextDecoder().decode(bytes));e.payload='{"minute":2}';
 await assert.rejects(unpack(new TextEncoder().encode(JSON.stringify(e)),()=>true),/校验/);
 await assert.rejects(unpack(bytes,()=>{throw Error('invalid world')}),/invalid world/);
 e.version=2;await assert.rejects(unpack(new TextEncoder().encode(JSON.stringify(e)),()=>true),/校验/);
});
