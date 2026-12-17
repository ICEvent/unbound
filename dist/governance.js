// Terra Unbound: local, deterministic constitutional experiment. TU is fictional.
export const COUNT=60, CHARTER=Object.freeze({quorum:.60,approval:.50,voteDays:3,maxMint:.05});
export const SERVICES=['知识与研究','软件与数据','教育与辅导','设计与制作','社区互助','维护与运营'];
export const TYPES={fee:'共同服务费',equal:'平等分红',merit:'贡献分红',need:'需求保障',mint:'货币发行',project:'购买公共服务'};
const num=(x,a=0,b=1e12)=>Number.isSafeInteger(x)&&x>=a&&x<=b;
function rand(w){w.rng=(Math.imul(w.rng,1664525)+1013904223)>>>0;return w.rng/4294967296}
function tx(w,kind,from,to,amount,extra={}){w.ledger.unshift({day:w.day,kind,from,to,amount,...extra});w.ledger=w.ledger.slice(0,350)}
function event(w,text){w.events.unshift({day:w.day,text});w.events=w.events.slice(0,80)}
const pick=(w,a)=>a[Math.floor(rand(w)*a.length)];
export const total=w=>w.treasury+w.members.reduce((s,m)=>s+m.cash,0);
export const supply=w=>w.genesis+w.minted;
export function createWorld(baseline){
 const w={format:'terra-autonomy',version:1,day:0,rng:98917,members:[],treasury:0,fee:0,genesis:0,minted:0,sales:0,fees:0,gifts:0,distributed:0,publicSpend:0,publicUnits:0,workUnits:0,member:null,proposals:[],nextId:1,ledger:[],events:[],history:[]};
 const countries=baseline.economies.filter(x=>x.population>0);const pop=countries.reduce((a,x)=>a+x.population,0);let idx=0,cum=countries[0].population;
 for(let i=0;i<COUNT;i++){let p=(i+.5)*pop/COUNT;while(p>cum&&idx<countries.length-1){idx++;cum+=countries[idx].population}let c=countries[idx];let wallet=100+Math.floor(rand(w)*600),skill=SERVICES[i%SERVICES.length];w.members.push({id:i,country:c.code,name:'成员 '+String(i+1).padStart(2,'0'),skill,cash:wallet,score:0,earned:0,spent:0,dividend:0,gift:0,units:0,solidarity:rand(w),prudence:rand(w),merit:rand(w),initiative:rand(w)})}
 w.genesis=total(w);event(w,'创世：60 名模拟成员获初始实验货币，公共金库为零。');propose(w,0,'fee',10);w.history.push(metrics(w));return w;
}
export function metrics(w){return {day:w.day,supply:supply(w),cash:total(w),treasury:w.treasury,sales:w.sales,distributed:w.distributed,publicSpend:w.publicSpend,workUnits:w.workUnits,publicUnits:w.publicUnits,fees:w.fees,gifts:w.gifts,gini:gini(w.members.map(m=>m.cash))}}
export function gini(v){let a=[...v].sort((a,b)=>a-b),s=a.reduce((n,x)=>n+x,0);return s?Math.max(0,Math.min(1,a.reduce((n,x,i)=>n+(2*(i+1)-a.length-1)*x,0)/(a.length*s))):0}
export function enroll(w,id){if(w.member!==null||!num(id,0,COUNT-1))return false;w.member=id;event(w,w.members[id].name+' 由本地参与者接管，投票席位已固定。');return true}
export function maxFor(w,type){return type==='fee'?30:type==='mint'?Math.floor(supply(w)*CHARTER.maxMint):w.treasury}
export function propose(w,by,type,value){
 if(!num(by,0,COUNT-1)||!Object.hasOwn(TYPES,type)||w.proposals.some(p=>p.status==='open')||!num(value,type==='fee'?0:1,maxFor(w,type)))return false;
 let p={id:w.nextId++,by,type,value,created:w.day,close:w.day+CHARTER.voteDays,eligible:COUNT,votes:{},status:'open',result:null};w.proposals.unshift(p);event(w,w.members[by].name+' 发起 '+TYPES[type]+' 提案');return p
}
export function vote(w,id,choice,reason='成员自主选择'){
 let p=w.proposals.find(p=>p.status==='open');if(!p||w.day>=p.close||!num(id,0,COUNT-1)||!['yes','no','abstain'].includes(choice)||Object.hasOwn(p.votes,id))return false;
 p.votes[id]={choice,reason};return true
}
export function tally(p){let choices=Object.values(p.votes).map(v=>v.choice);return {yes:choices.filter(v=>v==='yes').length,no:choices.filter(v=>v==='no').length,abstain:choices.filter(v=>v==='abstain').length,turnout:choices.length}}
function opinion(w,m,p){
 const cashMedian=[...w.members].sort((a,b)=>a.cash-b.cash)[Math.floor(COUNT/2)].cash;
 let s=0;
 if(p.type==='fee')s=m.solidarity*.8-m.prudence*.25-p.value/65+.12;
 if(p.type==='equal')s=m.solidarity*.7+(m.cash<cashMedian?.20:0)-m.merit*.2-.25;
 if(p.type==='merit')s=m.merit*.8+(m.score>0?.14:0)-m.solidarity*.2-.20;
 if(p.type==='need')s=m.solidarity*.9+(m.cash<cashMedian?.35:0)-.36;
 if(p.type==='mint')s=(m.cash<cashMedian?.45:0)+m.initiative*.35-m.prudence*.85-.12;
 if(p.type==='project')s=m.initiative*.6+m.solidarity*.3-m.prudence*.3-.15;
 return Math.abs(s)<.055?{choice:'abstain',reason:'利弊接近'}:s>0?{choice:'yes',reason:'符合个人利益与价值偏好'}:{choice:'no',reason:'成本或制度风险超出偏好'};
}
function allocation(amount,weights){const s=weights.reduce((a,b)=>a+b,0);if(!s)return weights.map(()=>0);let a=weights.map(x=>Math.floor(amount*x/s)),left=amount-a.reduce((a,b)=>a+b,0);const order=weights.map((v,i)=>({i,r:amount*v%s})).filter(x=>weights[x.i]>0).sort((a,b)=>b.r-a.r||a.i-b.i);for(let i=0;i<left;i++)a[order[i%order.length].i]++;return a}
function execute(w,p){
 if(p.status!=='open')return false;
 let t=tally(p);p.result=t;
 if(t.turnout<Math.ceil(p.eligible*CHARTER.quorum)||t.yes<=t.no||t.yes===0){p.status='rejected';event(w,'提案 '+p.id+' 未获通过');return false}
 if(p.value>maxFor(w,p.type)){p.status='failed';event(w,'提案 '+p.id+' 执行条件失效');return false}
 if(p.type==='fee'){w.fee=p.value;tx(w,'执行费率','治理','规则',0,{proposal:p.id,value:p.value})}
 else if(p.type==='mint'){w.treasury+=p.value;w.minted+=p.value;tx(w,'货币发行','发行','金库',p.value,{proposal:p.id})}
 else if(p.type==='project'){
   // Members independently opt into delivering one public work unit, paid after output.
   let volunteers=w.members.filter(m=>m.initiative+m.solidarity>1).sort((a,b)=>b.initiative-a.initiative);
   let n=Math.min(volunteers.length,Math.floor(p.value/5));if(!n){p.status='failed';event(w,'公共任务无可交付成员或预算不足');return false}
   for(const m of volunteers.slice(0,n)){w.treasury-=5;m.cash+=5;m.earned+=5;m.score+=5;m.units++;w.publicSpend+=5;w.publicUnits++;w.workUnits++;tx(w,'公共服务','金库',m.name,5,{proposal:p.id,service:m.skill})}
 }else{
   let weights=p.type==='equal'?w.members.map(()=>1):p.type==='merit'?w.members.map(m=>m.score):w.members.map(m=>Math.max(0,500-m.cash));
   if(!weights.reduce((a,b)=>a+b,0)){p.status='failed';event(w,'提案 '+p.id+' 缺少符合条件的收款对象');return false}
   const payments=allocation(p.value,weights);
   payments.forEach((v,i)=>{if(v>0){w.treasury-=v;w.members[i].cash+=v;w.members[i].dividend+=v;w.distributed+=v;tx(w,'共同财富分配','金库',w.members[i].name,v,{proposal:p.id})}})
 }
 p.status='executed';event(w,'提案 '+p.id+' 获通过并执行：'+TYPES[p.type]);return true
}
export function donate(w,id,amount){if(!num(id,0,COUNT-1)||!num(amount,1,w.members[id].cash))return false;let m=w.members[id];m.cash-=amount;m.gift+=amount;w.treasury+=amount;w.gifts+=amount;tx(w,'自愿贡献',m.name,'金库',amount);return true}
export function step(w){
 w.day++;
 // Individual exchange: sellers offer work; buyers choose affordable service.
 const suppliers=w.members.filter(m=>rand(w)<.45+m.initiative*.35);
 for(let i=0;i<COUNT;i++){
   const b=w.members[(i+w.day)%COUNT];if(rand(w)>.55||b.cash<15)continue;
   const opts=suppliers.filter(m=>m.id!==b.id&&m.skill!==b.skill);if(!opts.length)continue;
   const a=pick(w,opts),price=8+Math.floor(a.initiative*12);if(b.cash<price)continue;
   const fee=Math.floor(price*w.fee/100);b.cash-=price;b.spent+=price;a.cash+=price-fee;a.earned+=price-fee;a.score+=price;a.units++;w.treasury+=fee;w.sales+=price;w.fees+=fee;w.workUnits++;
   tx(w,'服务成交',b.name,a.name,price,{fee,service:a.skill});
 }
 // Voluntary cash contribution never increases the monetary supply.
 for(const m of w.members)if(m.id!==w.member&&m.cash>50&&rand(w)<m.solidarity*.08)donate(w,m.id,2+Math.floor(m.solidarity*4));
 let p=w.proposals.find(p=>p.status==='open');
 if(p){
   for(const m of w.members)if(m.id!==w.member&&!Object.hasOwn(p.votes,m.id)&&rand(w)<(w.day===p.close?.95:.55)){let v=opinion(w,m,p);p.votes[m.id]=v;}
   if(w.day>=p.close)execute(w,p);
 }else if(w.day%5===0){
   const author=w.members.filter(m=>m.id!==w.member&&m.initiative>.55);const a=pick(w,author.length?author:w.members);
   if(w.treasury>=60){let type=a.merit>a.solidarity?'merit':a.solidarity>.73?'need':a.initiative>.85?'project':'equal';propose(w,a.id,type,Math.max(1,Math.floor(w.treasury*.35)))}
   else if(w.fee<10)propose(w,a.id,'fee',10);
 }
 w.history.push(metrics(w));w.history=w.history.slice(-150);return w
}
export function verify(w){
 const fail=()=>{throw Error('自治世界存档无效')};
 if(!w||w.format!=='terra-autonomy'||w.version!==1||!num(w.day)||!num(w.rng,0,4294967295)||!Array.isArray(w.members)||w.members.length!==COUNT||!num(w.genesis)||!num(w.minted)||!num(w.treasury)||!num(w.fee,0,30)||total(w)!==supply(w)||!(w.member===null||num(w.member,0,COUNT-1)))fail();
 for(const [i,m] of w.members.entries())if(!m||m.id!==i||m.name!=='成员 '+String(i+1).padStart(2,'0')||!(/^[A-Z0-9]{3}$/).test(m.country)||!SERVICES.includes(m.skill)||!['cash','score','earned','spent','dividend','gift','units'].every(k=>num(m[k]))||!['solidarity','prudence','merit','initiative'].every(k=>Number.isFinite(m[k])&&m[k]>=0&&m[k]<=1))fail();
 if(!['sales','fees','gifts','distributed','publicSpend','publicUnits','workUnits','nextId'].every(k=>num(w[k]))||w.treasury!==w.fees+w.gifts+w.minted-w.distributed-w.publicSpend||!Array.isArray(w.proposals)||w.proposals.filter(p=>p.status==='open').length>1||!Array.isArray(w.ledger)||w.ledger.length>350||!Array.isArray(w.events)||w.events.length>80||!Array.isArray(w.history)||w.history.length>150)fail();
 const safe=x=>typeof x==='string'&&x.length<=120&&!/[<>&"'\u0060]/.test(x);
 const ids=new Set();for(const p of w.proposals){if(!p||!num(p.id,1)||ids.has(p.id)||!num(p.by,0,COUNT-1)||!Object.hasOwn(TYPES,p.type)||!num(p.value)||!num(p.created)||p.close!==p.created+CHARTER.voteDays||p.eligible!==COUNT||!['open','executed','rejected','failed'].includes(p.status)||!p.votes||!Object.entries(p.votes).every(([k,v])=>num(Number(k),0,COUNT-1)&&v&&['yes','no','abstain'].includes(v.choice)&&safe(v.reason)))fail();ids.add(p.id)}
 if(!w.events.every(e=>e&&num(e.day)&&safe(e.text))||!w.ledger.every(e=>e&&num(e.day)&&safe(e.kind)&&safe(e.from)&&safe(e.to)&&num(e.amount)&&(!e.service||safe(e.service))&&(!e.fee||num(e.fee)))||!w.history.every(h=>h&&Object.keys(metrics(w)).every(k=>Number.isFinite(h[k]))))fail();return true
}
