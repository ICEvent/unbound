import {makeCity,tick,metrics,validateCity,SECTORS,DISTRICTS,sector,netWorth,householdMembers,seekJob,setBudget,moveHouse,currency} from './city-model.js';
const $=id=>document.getElementById(id),KEY='terra-unbound-city-v1',money=n=>currency(n)+' TU$',status=p=>p.employer!==null?'就业':p.age<18||p.student?'学生':p.age>=65?'退休':'求职';
let world;try{world=JSON.parse(localStorage.getItem(KEY));validateCity(world)}catch{world=makeCity()}
let running=false,timer=null,selected=world.player??world.people.find(p=>p.employer!==null)?.id??0,district='all',lastList='',chartMode='gdp';
function persist(){try{localStorage.setItem(KEY,JSON.stringify(world));$('saveState').textContent='本地已保存'}catch{$('saveState').textContent='本地存储失败，请及时导出'}}
const find=id=>world.people[id],home=p=>world.homes[world.households[p.household].home],distName=id=>DISTRICTS.find(d=>d.id===id)?.name,fmt=(n,k)=>k==='unemployment'?n.toFixed(1)+'%':k==='price'?n+' 点':k==='wellbeing'?n+'/100':money(n);
function runMode(value){running=value;if(timer)clearInterval(timer);timer=null;if(value)timer=setInterval(()=>{if(!$('savesDialog').open)advance()},Number($('speed').value));$('play').textContent=value?'Ⅱ 暂停':'▶ 运行';$('runState').textContent=value?'城市正在演化':'时间已暂停';document.querySelector('.scenario').classList.toggle('running',value)}
function advance(){tick(world);persist();render()}
function metricCards(m){const items=[['总人口','100','48 个家庭'],['就业人数',m.employment,m.labor+' 人劳动力'],['失业率',m.unemployment.toFixed(1)+'%','空缺岗位 '+m.vacancies],['日消费额',currency(m.gdp),'TU$ · GDP 代理'],['家庭净资产中位数',currency(m.median),'TU$ · 房产 + 现金 − 债务'],['生活满意度',m.wellbeing+'/100','食品保障 '+m.food+'%']];$('metrics').innerHTML=items.map(([a,b,c])=>'<div class="metric"><span>'+a+'</span><strong>'+b+'</strong><small>'+c+'</small></div>').join('')}
const regions={harbor:[[25,178],[264,178],[264,441],[26,441]],centre:[[285,140],[626,140],[626,305],[285,305]],north:[[285,18],[626,18],[626,120],[285,120]],east:[[646,20],[973,20],[973,305],[646,305]],south:[[285,326],[973,326],[973,441],[285,441]]};
const bounds={harbor:[25,178,239,263],centre:[285,140,341,165],north:[285,18,341,102],east:[646,20,327,285],south:[285,326,688,115]};
const map=$('map'),ctx=map.getContext('2d');
function shape(pts,fill,stroke,width=1){ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke()}}
function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
function mapRender(){
 ctx.clearRect(0,0,1000,470);rect(0,0,1000,470,'#244c51');
 shape([[0,0],[194,0],[268,85],[266,156],[23,156],[23,441],[0,470]],'#183a41');
 for(let y=12;y<160;y+=21){ctx.strokeStyle='#38656a';ctx.beginPath();ctx.moveTo(10,y);ctx.lineTo(160,y);ctx.stroke()}
 // Main land, green belts, and street grid.
 rect(18,168,255,282,'#48584c');rect(277,10,704,440,'#45554a');rect(266,10,19,440,'#9a9e8a');rect(626,10,20,440,'#9a9e8a');rect(277,120,704,20,'#9a9e8a');rect(277,305,704,21,'#9a9e8a');
 rect(25,155,210,19,'#8d9a8a');rect(235,164,20,14,'#8d9a8a');
 for(const d of DISTRICTS){const [x,y,w,h]=bounds[d.id];shape(regions[d.id],d.id===district?'#526b59':'#374e43',d.id===district?'#d4e4ba':'#76917e',d.id===district?3:1);
   const size=d.id==='centre'||d.id==='east'?22:15;
   for(let yy=y+12;yy<y+h-14;yy+=size+8){for(let xx=x+11;xx<x+w-12;xx+=size+9){
      if((Math.floor(xx+yy*7)%11)<2){rect(xx,yy,size,size,'#577e58');continue}
      const c=d.id==='harbor'?'#789797':d.id==='centre'?'#b3b7a6':d.id==='east'?'#92a3af':'#a0b59b';
      rect(xx+3,yy+4,size-2,size-1,'#1d3330');rect(xx,yy,size-2,size-1,c);rect(xx+2,yy+2,size-6,3,'#c0c8b5');
   }}
   ctx.fillStyle='#13231ee8';ctx.fillRect(x+9,y+9,Math.min(w-18,150),29);
   ctx.fillStyle='#edf1e3';ctx.font='600 16px sans-serif';ctx.fillText(d.name,x+17,y+29);
   const count=world.people.filter(p=>home(p).district===d.id).length;ctx.fillStyle='#13231ee8';ctx.fillRect(x+9,y+h-35,110,26);ctx.fillStyle='#d2dec9';ctx.font='14px sans-serif';ctx.fillText(count+' 位居民',x+17,y+h-17);
 }
 // Harbor piers and vessels.
 for(let i=0;i<3;i++){rect(1,198+i*70,43,10,'#8b9a8a');rect(6,211+i*70,12,32,'#c5cec0')}
 const p=find(selected);if(p){const [x,y,w,h]=bounds[home(p).district];ctx.beginPath();ctx.arc(x+w-25,y+23,9,0,Math.PI*2);ctx.fillStyle='#e3c477';ctx.fill();ctx.strokeStyle='#192f29';ctx.lineWidth=3;ctx.stroke()}
}
function districtUI(){const people=world.people.filter(p=>district==='all'||home(p).district===district),homes=world.homes.filter(x=>district==='all'||x.district===district),firms=world.firms.filter(x=>district==='all'||x.district===district);
 $('districtLegend').innerHTML=DISTRICTS.map(d=>'<button data-area="'+d.id+'" class="'+(d.id===district?'active':'')+'"><i style="background:'+d.color+'"></i>'+d.name+'</button>').join('');
 $('districtStats').innerHTML='<div><span>'+(district==='all'?'全城':'本区域')+'人口</span><strong>'+people.length+'</strong></div><div><span>住宅 / 空置</span><strong>'+homes.length+' / '+homes.filter(h=>h.occupant===null).length+'</strong></div><div><span>营业机构</span><strong>'+firms.length+'</strong></div>';mapRender()
}
function peopleUI(){
 const q=$('search').value.trim().toLowerCase(),filter=$('jobFilter').value,people=world.people.filter(p=>(district==='all'||home(p).district===district)&&p.name.toLowerCase().includes(q)&&(filter==='all'||filter==='employed'&&status(p)==='就业'||filter==='unemployed'&&status(p)==='求职'||filter==='other'&&['学生','退休'].includes(status(p))));
 $('personCount').textContent=people.length+' 人';const list=people.sort((a,b)=>(b.id===selected)-(a.id===selected)||(b.age>=18&&b.age<65)-(a.age>=18&&a.age<65)||a.id-b.id).map(p=>'<button class="person-row '+(p.id===selected?'active':'')+'" data-person="'+p.id+'"><span class="avatar">'+p.name.split(' ').map(x=>x[0]).join('')+'</span><span class="info"><b>'+p.name+(p.id===world.player?' · 你':'')+'</b><small>'+p.age+' 岁 · '+(p.employer!==null?world.firms[p.employer].name:status(p))+'</small></span><span>'+status(p)+'</span></button>').join('');
 if(list!==lastList){$('people').innerHTML=list||'<p class="muted">没有符合条件的居民。</p>';lastList=list}
 const p=find(selected);if(!p)return;const h=world.households[p.household],a=world.homes[h.home],owned=a.owner===h.id;
 $('detail').innerHTML='<h3>'+p.name+' <span class="muted">'+p.age+' 岁 · '+status(p)+'</span></h3><p>'+distName(a.district)+' · 家庭 '+householdMembers(world,h).length+' 人 · '+(owned?'自有住房':'租住')+' · '+p.goal+'</p><div class="stats-mini"><div>个人现金<b>'+money(p.cash)+'</b></div><div>家庭净资产<b>'+money(netWorth(world,h))+'</b></div><div>住房债务 / 欠款<b>'+money(h.debt+h.arrears)+'</b></div><div>日收入 / 支出<b>'+currency(p.todayIncome)+' / '+currency(p.todaySpend)+'</b></div></div><p>家庭成员：'+householdMembers(world,h).map(x=>x.name+' '+x.age+'岁').join(' · ')+'</p><p>技能方向：'+sector(p.skill).name+' · 生活满意度 '+Math.round(h.wellbeing)+'/100</p><div class="person-actions">'+(world.player!==p.id?'<button data-action="takeover">接管此角色</button>':'<button data-action="release" class="quiet">返回观察者</button><button data-action="job" '+(status(p)==='求职'?'':'disabled')+'>主动求职</button><button data-action="move" '+(owned?'disabled':'')+'>寻找低租金住宅</button><select id="budget" aria-label="家庭消费策略"><option value="0.7" '+(h.budget===.7?'selected':'')+'>节俭</option><option value="1" '+(h.budget===1?'selected':'')+'>平衡消费</option><option value="1.3" '+(h.budget===1.3?'selected':'')+'>积极消费</option></select>')+'</div><p id="personStatus" role="status"></p>';
}
function chart(){const c=$('chart'),g=c.getContext('2d'),w=c.width,h=c.height,rows=world.history,values=rows.map(m=>m[chartMode]);let lo=Math.min(...values),hi=Math.max(...values);if(lo===hi){lo=Math.max(0,lo-1);hi+=1}const left=58,top=16,right=w-14,bottom=h-30,points=values.map((v,i)=>[left+(right-left)*i/Math.max(1,values.length-1),bottom-(v-lo)/(hi-lo)*(bottom-top)]);g.clearRect(0,0,w,h);g.font='12px sans-serif';for(let i=0;i<5;i++){let y=top+(bottom-top)*i/4;g.strokeStyle='#354943';g.beginPath();g.moveTo(left,y);g.lineTo(right,y);g.stroke();g.fillStyle='#9eb0a7';g.textAlign='right';g.fillText(Math.round(hi-(hi-lo)*i/4).toLocaleString(),left-8,y+4)}g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.lineTo(points.at(-1)[0],bottom);g.lineTo(points[0][0],bottom);g.fillStyle='#95be9630';g.fill();g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.strokeStyle='#c5d4a0';g.lineWidth=2.5;g.stroke();g.beginPath();g.arc(...points.at(-1),4,0,Math.PI*2);g.fillStyle='#dbc180';g.fill();g.fillStyle='#9eb0a7';g.textAlign='left';g.fillText('第 '+rows[0].day+' 天',left,h-8);g.textAlign='right';g.fillText('第 '+world.day+' 天 · '+fmt(values.at(-1),chartMode),right,h-8)}
function render(){const m=metrics(world);$('day').textContent='第 '+world.day+' 天';metricCards(m);districtUI();peopleUI();chart();$('flows').innerHTML=[['工资',m.wages],['税收',m.taxes],['保障支出',m.benefits],['公共财政',m.treasury]].map(([a,b])=>'<div><span>'+a+'</span><b>'+currency(b)+'</b></div>').join('');
 for(const k of ['automation','tax','income']){$(k).value=world.policy[k];$(k+'Out').textContent=world.policy[k]+(k==='income'?' TU$':'%')}
 $('policyStatus').textContent='公共财政 '+money(m.treasury)+' · 消费价格指数 '+m.price+'（初始 100）';
 $('firms').innerHTML=world.firms.map(f=>'<tr><td>'+f.name+'<small>'+sector(f.sector).name+' · '+distName(f.district)+'</small></td><td>'+world.people.filter(p=>p.employer===f.id).length+'/'+Math.max(1,Math.floor(f.slots*(1-world.policy.automation/200)))+'</td><td>'+sector(f.sector).wage+'</td><td>'+currency(f.sales)+'</td><td>'+currency(f.cash)+'</td></tr>').join('');
 $('events').innerHTML=world.events.length?world.events.map(e=>'<div class="event"><time>第 '+e.day+' 天</time><span>'+e.text+'</span></div>').join(''):'<p class="muted">城市已初始化；运行时间后将记录就业、搬家与财政事件。</p>';
}
function selectDistrict(id){district=id;const candidate=world.people.find(p=>id==='all'||home(p).district===id);if(candidate&&(id!=='all'&&home(find(selected)).district!==id))selected=candidate.id;render()}
$('districtLegend').onclick=e=>{const b=e.target.closest('[data-area]');if(b)selectDistrict(b.dataset.area)};
$('allDistricts').onclick=()=>selectDistrict('all');map.onclick=e=>{const r=map.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1000,y=(e.clientY-r.top)/r.height*470;const d=Object.entries(bounds).find(([,a])=>x>=a[0]&&x<=a[0]+a[2]&&y>=a[1]&&y<=a[1]+a[3]);if(d)selectDistrict(d[0])};
$('people').onclick=e=>{const b=e.target.closest('[data-person]');if(b){selected=Number(b.dataset.person);render()}};$('search').oninput=peopleUI;$('jobFilter').onchange=peopleUI;
$('detail').onclick=e=>{const act=e.target.closest('[data-action]')?.dataset.action;if(!act)return;let msg='';if(act==='takeover'){world.player=selected;msg='你已接管这个居民，原有家庭与资产保持不变。'}else if(act==='release'){world.player=null;msg='已返回观察者。'}else if(act==='job'&&world.player===selected){msg=seekJob(world,selected)?'已找到工作。':'暂时没有合适岗位。'}else if(act==='move'&&world.player===selected){msg=moveHouse(world,selected)?'家庭已迁入较低租金的空置住房。':'没有更便宜的空置租住房。'}persist();render();$('personStatus').textContent=msg};
$('detail').onchange=e=>{if(e.target.id==='budget'&&world.player===selected){setBudget(world,selected,Number(e.target.value));persist();render();$('personStatus').textContent='家庭预算已更新。'}};
$('step').onclick=()=>{runMode(false);advance()};$('play').onclick=()=>runMode(!running);$('speed').onchange=()=>{if(running)runMode(true)};$('chartMode').onchange=()=>{chartMode=$('chartMode').value;chart()};
for(const k of ['automation','tax','income'])$(k).oninput=()=>{world.policy[k]=Number($(k).value);$(k+'Out').textContent=world.policy[k]+(k==='income'?' TU$':'%');persist()};$('baseline').onclick=()=>{world.policy={tax:18,automation:0,income:0};persist();render()};
$('newWorld').onclick=()=>{if(confirm('重置现代城市？河谷存档不受影响。')){runMode(false);world=makeCity();selected=world.people.find(p=>p.employer!==null).id;district='all';persist();render()}};
window.TerraWorld=Object.freeze({snapshot:()=>JSON.parse(JSON.stringify(world)),validate:validateCity,restore(w){validateCity(w);localStorage.setItem(KEY,JSON.stringify(w));runMode(false);world=JSON.parse(JSON.stringify(w));selected=world.player??0;district='all';persist();render()}});
window.addEventListener('pagehide',persist);render();persist();
