/** Terra Unbound modern city: synthetic scenario, integer currency units. */
export const SECTORS=[
 {id:'food',name:'食品零售',wage:112,price:24,output:9,color:'#7ca889'},
 {id:'service',name:'餐饮服务',wage:125,price:32,output:6,color:'#c3a16e'},
 {id:'construction',name:'建筑与维修',wage:180,price:65,output:3,color:'#cf9678'},
 {id:'tech',name:'科技与通讯',wage:220,price:43,output:5,color:'#8b9dcf'},
 {id:'health',name:'医疗与教育',wage:175,price:38,output:5,color:'#bd8fa9'},
 {id:'logistics',name:'物流运输',wage:145,price:28,output:7,color:'#9db6ae'}
];
export const DISTRICTS=[{id:'harbor',name:'港湾物流区',color:'#547c8b'},{id:'centre',name:'城市中心',color:'#9e8b68'},{id:'north',name:'北岸住宅区',color:'#77957c'},{id:'east',name:'东部产业区',color:'#7e8ea9'},{id:'south',name:'南部社区',color:'#9d806f'}];
const FIRST=['Emma','Daniel','Robert','Maya','Liam','Sofia','Noah','Ava','Ethan','Olivia','Lucas','Isla','Grace','Leo','Mia','Nathan','Ella','Theo','Chloe','Jack'];
const LAST=['Chen','Patel','Kim','Wilson','Singh','Lee','Martin','Nguyen','Wong','Brown'];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const pick=(w,a)=>a[Math.floor(random(w)*a.length)];
function random(w){w.rng=(Math.imul(w.rng,1664525)+1013904223)>>>0;return w.rng/4294967296}
function transfer(from,to,amount){const paid=Math.min(from.cash,Math.max(0,Math.round(amount)));from.cash-=paid;to.cash+=paid;return paid}
export const currency=v=>Math.round(v).toLocaleString('en-CA');
const working=p=>p.age>=18&&p.age<65&&!p.student;
export const sector=id=>SECTORS.find(s=>s.id===id);
export const jobs=w=>w.firms.reduce((n,f)=>n+Math.max(0,capacity(w,f)-w.people.filter(p=>p.employer===f.id).length),0);
function capacity(w,f){return Math.max(1,Math.floor(f.slots*(1-w.policy.automation/200)))}
export function makeCity(seed=271828){
 const w={format:'terra-city',version:1,day:0,rng:seed>>>0,people:[],households:[],homes:[],firms:[],bank:{cash:900000},government:{cash:260000},policy:{tax:18,automation:0,income:0},player:null,events:[],history:[],last:{gdp:0,taxes:0,wages:0,benefits:0,foodCoverage:1,jobChanges:0,rent:0},initialCash:0};
 const businessNames=['Harbour Market','North Fresh','Maple Kitchen','Station Café','Pacific Builders','Cedar Works','Coast Digital','Civic Network','Community Health','North Academy','Harbour Freight','Metro Transport'];
 SECTORS.forEach((s,i)=>{for(let k=0;k<2;k++)w.firms.push({id:i*2+k,name:businessNames[i*2+k],sector:s.id,district:['centre','south','centre','north','east','south','centre','east','north','south','harbor','harbor'][i*2+k],cash:Math.round(45000+random(w)*38000),slots:[7,5,6,5,5,5][i]+k,price:s.price,sales:0,capacity:0,wages:0})});
 w.landlord={cash:180000};
 // Each occupied home is an existing household, plus 12 vacant homes.
 for(let i=0;i<60;i++){
  const district=pick(w,['north','south','centre','east','harbor']),value=Math.round((250000+random(w)*500000)/1000)*1000,rent=Math.round((1400+random(w)*1150)/30);
  w.homes.push({id:i,district,value,rent,occupant:i<48?i:null,owner:i<48&&random(w)<.48?i:null});
 }
 for(let i=0;i<48;i++){let home=w.homes[i],owned=home.owner===i;w.households.push({id:i,home:i,debt:owned?Math.round(home.value*(.15+random(w)*.62)):0,arrears:0,budget:1,wellbeing:70,foodCoverage:1,income:0,spend:0})}
 const ages=Array.from({length:100},(_,i)=>i<15?7+Math.floor(random(w)*11):i<27?65+Math.floor(random(w)*20):18+Math.floor(random(w)*47));
 // Exactly 48 homes: distribute adults first, then other members.
 const adults=ages.map((a,i)=>({a,i})).filter(x=>x.a>=18), minors=ages.map((a,i)=>({a,i})).filter(x=>x.a<18), order=[...adults,...minors];
 order.forEach(({a,i},j)=>{
  const preferred=pick(w,SECTORS),household=j<48?j:Math.floor(random(w)*48),student=a>=18&&a<=24&&random(w)<.45;
  w.people.push({id:i,name:FIRST[(i*37+13)%FIRST.length]+' '+LAST[Math.floor(((i*37+13)%200)/FIRST.length)],age:a,household,student,skill:preferred.id,cash:Math.round(a<18?30+random(w)*300:a>=65?10000+random(w)*70000:1000+random(w)*26000),employer:null,goal:a<18?'学习成长':a>=65?'健康与自由':student?'完成学业':pick(w,['积累储蓄','职业成长','平衡生活','改善住房']),todayIncome:0,todaySpend:0,preferences:Math.round(random(w)*100)});
 });
 w.people.sort((a,b)=>a.id-b.id);
 for(const p of w.people.filter(working))if(random(w)>.11)hire(w,p);
 w.initialCash=moneyTotal(w);w.history.push(metrics(w));return w
}
function hire(w,p){if(!working(p)||p.employer!==null)return false;const open=w.firms.filter(f=>w.people.filter(q=>q.employer===f.id).length<capacity(w,f)&&f.cash>sector(f.sector).wage*5);const f=open.find(f=>f.sector===p.skill)||open[0];if(!f)return false;p.employer=f.id;return true}
export const householdMembers=(w,h)=>w.people.filter(p=>p.household===h.id);
const householdCash=(w,h)=>householdMembers(w,h).reduce((s,p)=>s+p.cash,0);
export function netWorth(w,h){return householdCash(w,h)+(w.homes[h.home].owner===h.id?w.homes[h.home].value:0)-h.debt-h.arrears}
export function moneyTotal(w){return [...w.people,...w.firms,w.bank,w.government,w.landlord].reduce((n,a)=>n+a.cash,0)}
function householdPay(w,h,to,amount){let left=Math.round(amount),paid=0;for(const p of householdMembers(w,h).sort((a,b)=>b.cash-a.cash)){let v=transfer(p,to,left);left-=v;paid+=v;p.todaySpend+=v;if(left<=0)break}return paid}
function note(w,text){w.events.unshift({day:w.day,text});w.events=w.events.slice(0,60)}
export function seekJob(w,id){const p=w.people.find(p=>p.id===id);if(!p||!hire(w,p))return false;note(w,p.name+' 入职 '+w.firms[p.employer].name);return true}
export function setBudget(w,id,value){const p=w.people.find(p=>p.id===id);if(!p||![0.7,1,1.3].includes(value))return false;w.households[p.household].budget=value;return true}
export function moveHouse(w,id){const p=w.people.find(p=>p.id===id);if(!p)return false;const h=w.households[p.household],home=w.homes[h.home];if(home.owner===h.id)return false;const cheaper=w.homes.filter(a=>a.occupant===null&&a.owner===null&&a.rent<home.rent).sort((a,b)=>a.rent-b.rent)[0];if(!cheaper)return false;home.occupant=null;cheaper.occupant=h.id;h.home=cheaper.id;note(w,p.name+' 家庭迁入 '+DISTRICTS.find(d=>d.id===cheaper.district).name+'，日租降低 '+(home.rent-cheaper.rent));return true}
export function tick(w){
 w.day++;const l=w.last={gdp:0,taxes:0,wages:0,benefits:0,foodCoverage:0,jobChanges:0,rent:0};
 for(const p of w.people){p.todayIncome=0;p.todaySpend=0}
 for(const h of w.households){h.income=0;h.spend=0}
 // Automation reallocates existing payroll slots; excess workers enter job market.
 for(const f of w.firms){
   let employees=w.people.filter(p=>p.employer===f.id);
   while(employees.length>capacity(w,f)||employees.length*sector(f.sector).wage>f.cash){const p=employees.pop();p.employer=null;l.jobChanges++;note(w,p.name+' 离开 '+f.name)}
   f.sales=0;f.wages=0;f.capacity=0;
 }
 for(const p of w.people.filter(working))if(p.employer===null&&random(w)<.30&&hire(w,p)){l.jobChanges++;note(w,p.name+' 找到工作：'+w.firms[p.employer].name)}
 for(const f of w.firms)f.capacity=Math.round(w.people.filter(p=>p.employer===f.id).length*sector(f.sector).output*(1+w.policy.automation/100));
 for(const p of w.people){
  let paid=0;if(p.employer!==null){let f=w.firms[p.employer],gross=transfer(f,p,sector(f.sector).wage);f.wages+=gross;l.wages+=gross;const tax=transfer(p,w.government,gross*w.policy.tax/100);l.taxes+=tax;paid=gross-tax;}
  else if(p.age>=65||working(p)){const v=transfer(w.government,p,p.age>=65?45:24);paid+=v;l.benefits+=v}
  if(p.age>=18&&w.policy.income>0){const v=transfer(w.government,p,w.policy.income);paid+=v;l.benefits+=v}
  p.todayIncome=paid;w.households[p.household].income+=paid;
 }
 for(let j=0;j<w.households.length;j++){const h=w.households[(j+w.day)%w.households.length];
  const members=householdMembers(w,h),home=w.homes[h.home],owned=home.owner===h.id;
  // Essentials first: one food unit per person. Supply is limited by paid labor.
  const consume=(sid,qty)=>{
   let bought=0;const sellers=w.firms.filter(f=>f.sector===sid).sort((a,b)=>a.price-b.price);
   for(const f of sellers)while(bought<qty&&f.capacity>0&&householdCash(w,h)>=f.price){const amount=householdPay(w,h,f,f.price);f.capacity--;f.sales+=amount;l.gdp+=amount;h.spend+=amount;bought++}
   return bought;
  };
  h.foodCoverage=consume('food',members.length)/members.length;l.foodCoverage+=h.foodCoverage*members.length;
  if(owned){const interest=Math.ceil(h.debt*.04/365),principal=Math.min(h.debt,Math.round(home.value*.001/30)),paid=householdPay(w,h,w.bank,interest+principal);h.debt-=Math.max(0,paid-interest);h.arrears+=Math.max(0,interest-paid);l.rent+=paid;h.spend+=paid}
  else {const paid=householdPay(w,h,w.landlord,home.rent);h.arrears+=home.rent-paid;l.rent+=paid;h.spend+=paid}
  const optional=Math.floor(h.budget*members.length*.60+random(w));
  for(let j=0;j<optional;j++)consume(pick(w,['service','construction','tech','health','logistics']),1);
  h.wellbeing=clamp(h.wellbeing+(h.foodCoverage===1?.25:-3)+(members.some(p=>p.employer!==null)||members.every(p=>p.age>=65)?0:-.4)-(h.arrears>home.rent*5?.6:0),0,100);
 }
 l.foodCoverage/=w.people.length;
 // Price adjustment only on utilized capacity; bounded by baseline prices.
 for(const f of w.firms){const base=sector(f.sector).price;f.price=clamp(f.price+(f.capacity===0&&f.sales>0?1:f.capacity>5?-1:0),Math.round(base*.7),Math.round(base*2))}
 if(w.day%7===0)for(const h of w.households){const p=householdMembers(w,h).find(working);if(p&&h.arrears>100&&random(w)<.2)moveHouse(w,p.id)}
 if(w.day%7===0)note(w,'本周结算：就业 '+metrics(w).employment+' 人，公共储备 '+currency(w.government.cash));
 w.history.push(metrics(w));w.history=w.history.slice(-120);return w
}
export function metrics(w){
 const labor=w.people.filter(working),employment=labor.filter(p=>p.employer!==null).length,wealth=w.households.map(h=>netWorth(w,h)).sort((a,b)=>a-b),gdp=w.last.gdp;
 const average=wealth.reduce((a,b)=>a+b,0)/wealth.length;
 return {day:w.day,gdp,employment,labor:labor.length,unemployment:labor.length?100*(labor.length-employment)/labor.length:0,median:Math.round((wealth[23]+wealth[24])/2),average:Math.round(average),food:Math.round(w.last.foodCoverage*100),wellbeing:Math.round(w.households.reduce((a,h)=>a+h.wellbeing,0)/w.households.length),cash:moneyTotal(w),treasury:w.government.cash,price:Math.round(w.firms.reduce((a,f)=>a+f.price/sector(f.sector).price,0)/w.firms.length*100),debt:w.households.reduce((a,h)=>a+h.debt,0),vacancies:jobs(w),taxes:w.last.taxes,wages:w.last.wages,benefits:w.last.benefits};
}
export function validateCity(w){
 const bad=()=>{throw Error('城市存档结构无效')},integer=(n,min=0,max=1e12)=>Number.isInteger(n)&&n>=min&&n<=max,finite=(n,min=0,max=1e12)=>typeof n==='number'&&Number.isFinite(n)&&n>=min&&n<=max;
 const array=(x,n)=>Array.isArray(x)&&x.length===n, safe=(s)=>typeof s==='string'&&s.length<160&&!/[<>&"'\u0060]/.test(s);
 if(!w||w.format!=='terra-city'||w.version!==1||!integer(w.day)||!integer(w.rng,0,4294967295)||!array(w.people,100)||!array(w.households,48)||!array(w.homes,60)||!array(w.firms,12)||!w.policy||!integer(w.policy.tax,0,45)||!integer(w.policy.automation,0,80)||!integer(w.policy.income,0,100)||!(w.player===null||integer(w.player,0,99))||![w.bank,w.government,w.landlord].every(x=>x&&integer(x.cash))||!integer(w.initialCash)||moneyTotal(w)!==w.initialCash)bad();
 for(const [i,p] of w.people.entries())if(!p||p.id!==i||!safe(p.name)||!integer(p.age,0,110)||!integer(p.household,0,47)||typeof p.student!=='boolean'||!sector(p.skill)||!integer(p.cash)||!(p.employer===null||integer(p.employer,0,11)&&working(p))||!safe(p.goal)||!integer(p.todayIncome)||!integer(p.todaySpend)||!integer(p.preferences,0,100))bad();
 for(const [i,h] of w.households.entries())if(!h||h.id!==i||!integer(h.home,0,59)||![.7,1,1.3].includes(h.budget)||!integer(h.debt)||!integer(h.arrears)||!finite(h.wellbeing,0,100)||!finite(h.foodCoverage,0,1)||!integer(h.income)||!integer(h.spend)||!w.people.some(p=>p.household===i)||w.homes[h.home].occupant!==i)bad();
 for(const [i,h] of w.homes.entries())if(!h||h.id!==i||!DISTRICTS.some(d=>d.id===h.district)||!integer(h.value,1)||!integer(h.rent,1)||!(h.occupant===null||integer(h.occupant,0,47)&&w.households[h.occupant].home===i)||!(h.owner===null||h.owner===h.occupant))bad();
 for(const [i,f] of w.firms.entries())if(!f||f.id!==i||!sector(f.sector)||!safe(f.name)||!DISTRICTS.some(d=>d.id===f.district)||!integer(f.cash)||!integer(f.slots,1,30)||!integer(f.price,1,1000)||!integer(f.sales)||!integer(f.capacity)||!integer(f.wages))bad();
 if(!w.last||!['gdp','taxes','wages','benefits','jobChanges','rent'].every(k=>integer(w.last[k]))||!finite(w.last.foodCoverage,0,1)||!Array.isArray(w.events)||w.events.length>60||!w.events.every(e=>e&&integer(e.day)&&safe(e.text))||!Array.isArray(w.history)||!w.history.length||w.history.length>120||!w.history.every(m=>m&&Object.keys(metrics(w)).every(k=>typeof m[k]==='number'&&Number.isFinite(m[k]))))bad();
 return true;
}
