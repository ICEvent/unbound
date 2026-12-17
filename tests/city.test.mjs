import test from 'node:test';import assert from 'node:assert/strict';
import {makeCity,tick,metrics,validateCity,moneyTotal,seekJob,setBudget,moveHouse} from '../dist/city-model.js';
import {pack,unpack} from '../src/snapshot.js';
test('initialized modern city has mixed ages, employment, housing, wealth and debt',()=>{
 const w=makeCity(),m=metrics(w);assert(validateCity(w));assert.equal(w.people.length,100);assert.equal(w.households.length,48);assert.equal(w.homes.filter(a=>a.occupant===null).length,12);assert(w.people.some(p=>p.age<18));assert(w.people.some(p=>p.age>=65));assert(m.employment>0&&m.employment<m.labor&&m.debt>0&&m.median>0);assert.deepEqual(makeCity(),w);
});
test('365-day cash conservation, nonnegative balances, finite metrics and deterministic trajectory',()=>{
 const a=makeCity(),b=makeCity();const total=moneyTotal(a);
 for(let i=0;i<365;i++){tick(a);tick(b);assert.equal(moneyTotal(a),total);assert(validateCity(a));}
 assert.deepEqual(a,b);assert(a.history.length<=120);assert(a.last.gdp>0);
});
test('policy interventions alter actual jobs, cashflows and simulate constrained public spending',()=>{
 const baseline=makeCity(),experiment=makeCity();experiment.policy={automation:80,tax:30,income:100};
 for(let i=0;i<30;i++){tick(baseline);tick(experiment)}
 assert(metrics(experiment).employment<metrics(baseline).employment);
 assert(metrics(experiment).treasury<metrics(baseline).treasury);
 assert(experiment.government.cash>=0);assert.equal(moneyTotal(experiment),experiment.initialCash);assert(validateCity(experiment));
});
test('takeover actions alter existing household rather than creating a new person; export/restore',async()=>{
 const w=makeCity();const p=w.people.find(p=>p.age>=18&&p.age<65&&!p.student&&p.employer===null);w.player=p.id;
 assert(seekJob(w,p.id));assert(setBudget(w,p.id,.7));assert.equal(w.people.length,100);
 const renter=w.people.find(p=>w.homes[w.households[p.household].home].owner===null&&w.homes.some(a=>a.occupant===null&&a.rent<w.homes[w.households[p.household].home].rent));assert(renter);assert(moveHouse(w,renter.id));assert(validateCity(w));
 const snap=await pack(w);assert.deepEqual(await unpack(snap.bytes,validateCity),w);
 assert.throws(()=>validateCity({...w,format:'valley'}));const bad=structuredClone(w);bad.people[0].name='<img>';assert.throws(()=>validateCity(bad));const changed=structuredClone(w);changed.people[0].cash+=1;assert.throws(()=>validateCity(changed));
});
