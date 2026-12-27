/* 交易用同一份报价生成预览与实际扣发。只把变动项交给原有持久化入口。 */
window.Treasury113=(()=>{
'use strict';
const B=BG113,{item,rank,idOf,parts,num,kind}=B,limit=Number.MAX_SAFE_INTEGER;
const count=(id,p=PROFILE)=>p.bag?.items?.[id]||0;
const check=n=>Number.isSafeInteger(n)&&n>=0;
function demand(ok,reason='请求已过期，请重新选择'){if(!ok)throw Error(reason)}
const copy=x=>JSON.parse(JSON.stringify(x));
const keys=['tasks','notes','shelf','history','pinned','kept','gear','opened','etched','marks','medals','charms'];
function read(p=PROFILE){
 const s={...p.treasury113};
 for(const k of keys)s[k]=Array.isArray(s[k])?s[k].slice():[];
 s.best={...s.best};s.counts={...s.counts};
 s.rev=check(s.rev)?s.rev:0;
 return s
}
const locked=(id,p=PROFILE)=>p.treasury113?.kept?.includes(id)||false;
const free=(id,p=PROFILE)=>locked(id,p)?0:count(id,p);
const record=(s,line)=>{s.history=[line,...s.history].slice(0,32)};
function advance(s,k,n=1){s.counts[k]=Math.min(limit,(s.counts[k]||0)+n)}
function style(id){const {n}=parts(id);return B.schools[n]}
function readyWing(s,w){return B.exhibits[w].every(n=>s.shelf.some(id=>parts(id).n===n))}
const seen=(s,n)=>s.shelf.find(id=>parts(id).n===n);
let pools;
// 固定物名的成品按不超过目标品阶选产地。首选本朝，其次为同阶的邻朝。
function target(it,c,n,max=rank(it)){
 const {e}=parts(it.id);
 let best=0,value=-1e3;
 for(let i=0;i<32;i++){
  const slot=idOf((e+i)%32,c,n),q=B.tiers.indexOf(WSS_ITEMS.quality822(slot));
  const score=q<=max?q*40-i:-q*40-i;
  if(score>value){value=score;best=slot}
 }
 return best
}
function pool(q,c){
 if(!pools){
  pools=B.tiers.map(()=>B.types.map(()=>[]));
  for(let i=1;i<=10240;i++)pools[B.tiers.indexOf(WSS_ITEMS.quality822(i))][Math.floor((i-1)/40)%8].push(i)
 }
 return pools[q][c]
}
const match=(it,c,offset=0,q=rank(it))=>B.pick(pool(q,c),113*it.id+offset*37);
function local(it,c,start,max=rank(it)){
 let best=null,score=-200;
 for(let k=0;k<40;k++){
  const i=idOf(parts(it.id).e,c,(start+k)%40),q=B.tiers.indexOf(WSS_ITEMS.quality822(i));
  const v=q<=max?q*40-k:-q*40-k;
  if(v>score){score=v;best=i}
 }
 return best
}
function compatible(id,p=PROFILE){
 const a=item(id),x=a.bg113;
 if(!x||![2,7].includes(x.c))return [];
 const ids=Object.keys(p.bag?.items||{}).map(Number).filter(i=>{
  if(i===id||!kind(i)||!free(i,p))return false;
  const y=parts(i);
  return x.c===y.c&&(x.c===7||x.e===y.e||x.n===y.n)
 });
 return ids.sort((i,j)=>rank(item(i))-rank(item(j))||Number(parts(j).n===x.n)-Number(parts(i).n===x.n)||free(j,p)-free(i,p)||i-j)
}
const units=ids=>ids.reduce((m,k)=>(m[k]=(m[k]||0)+1,m),{});
function blend(id,options,p=PROFILE){
 const need=parts(id).c===2?10:3,manual=options?.mix,choices=compatible(id,p);
 const take=[id];
 if(manual){
  demand(Array.isArray(manual)&&manual.length<=need-1&&manual.every(i=>i===id||choices.includes(i)),'选中的辅料发生改变');
  take.push(...manual)
 }else{
  const order=need===3?[...choices.filter(i=>style(i)===style(id)),id,...choices]:[id,...choices];
  const used=new Set();
  for(const i of order){
   if(used.has(i))continue;
   used.add(i);
   const n=Math.min(need-take.length,free(i,p)-(i===id?1:0));
   if(n>0)take.push(...Array(n).fill(i))
  }
 }
 return {take,choices,need,missing:need-take.length,cost:units(take)}
}
function craft(id,mix){
 const it=item(id),{n,e}=parts(id),[c,j]=B.recipes[n];
 const aligned=mix.length===3&&mix.every(i=>style(i)===style(id));
 const same=mix.length===3&&mix.every(i=>parts(i).e===e);
 const tier=Math.min(5,Math.floor(mix.reduce((s,v)=>s+rank(item(v)),0)/Math.max(3,mix.length))+(aligned?1:0));
 const result=target(it,c,j,tier),school=style(mix[1]||id);
 const alt=local(it,[3,6,1,4,2,0,3,4][school],j+school,tier);
 return {result,alt,aligned,same,tier,school}
}
function contractNext(row){
 const {n}=parts(row.id),r=B.route(n),visited=row.done;
 if(r.op==='set')return r.path.filter(i=>!visited.includes(i));
 if(r.op==='any')return visited.length?[]:r.path;
 return r.path.slice(visited.length,visited.length+1)
}
function clause(id){
 const it=item(id),{n}=parts(id),[key,goal,desc]=B.clauses[n],face=B.baseGold(it);
 const dynamic=[6,7,14,31,32].includes(n);
 const reward=Math.round(face*(.24+goal*.12));
 return {key,goal,desc,face,dynamic,reward,extra:dynamic?'另补 0–'+num(face)+' 元宝，最多一份票面额':'另奖 '+num(reward)+' 元宝'}
}
function signal(s,key,info={}){
 const out=[],amount=info.count||1;
 if(key==='venue')s.tasks=s.tasks.map(row=>{
  if(!contractNext(row).includes(info.i))return row;
  const task={...row,done:[...row.done,info.i]};
  const next=contractNext(task);out.push(item(row.id).name+(next.length?'　下一站 '+next.map(i=>B.venue[i]).join(' / '):'　可交付'));
  return task
 });
 s.notes=s.notes.map(row=>{
  const {n}=parts(row.id),c=clause(row.id);
  if(row.done>=c.goal)return row;
  const hit=c.key===key||key==='venue'&&(['anyWin',['','tide','poker','','crane','tower','normal',''][info.i]].includes(c.key))||
   c.key==='trade'&&['buy','sell','short','cover'].includes(key)||c.key==='profit'&&key==='sell'&&info.profit>0||
   c.key==='coverProfit'&&key==='cover'&&info.profit>0||c.key==='lossTrade'&&['cover','sell'].includes(key)&&info.profit<0;
  if(!hit)return row;
  const v=n===6?info.interest:n===14?Math.round(-info.profit/2):n===32?info.profit:info.fee;
  const done=Math.min(c.goal,row.done+amount),extra=c.dynamic?Math.min(c.face,Math.max(0,Math.round(v)||0)):c.reward;
  if(done===c.goal)out.push(item(row.id).name+'　已到期');
  return {...row,done,extra}
 });
 if(out.length)record(s,out.join(' · '));
 return out.join(' · ')
}
const patchState=s=>({treasury113:{...s,rev:s.rev+1}});
const safe=()=>!window.Credit89?.stale&&window.__wssCanWrite81?.()!==false;
function persist(patch,p,quiet=false){
 demand(PROFILE===p&&safe(),'账号或存档已变动，请重新打开行囊。');
 demand(W81.persist(patch,quiet),'存档写入失败，未消耗道具。请检查本地空间或刷新存档。');
 window.__wssScheduleAccountSync?.()
}
// 外部模式在自身结算时调用，提交权仍在原结算方；小显卡抽奖直接传入待保存的 patch。
function event(key,info={},dest=PROFILE){
 const a=PROFILE.treasury113;
 if(!a||!safe()||(!a.tasks?.length&&!a.notes?.length&&!a.charms?.length))return '';
 const s=read(),msg=signal(s,key,info),log=[];
 const use=s.charms.find(id=>{
  const k=B.charms[parts(id).n][0];
  return free(id)>0&&(key==='draw'&&['draw','koi','friend'].includes(k)||key===k&&['buy','sell'].includes(k)&&info.fee>0)
 });
 if(use){
  const it=item(use),k=B.charms[it.bg113.n][0],items={...(dest.bag||PROFILE.bag).items};
  if(!--items[use])delete items[use];
  s.charms=s.charms.filter(i=>i!==use);
  if(key==='draw'){
   const id=k==='draw'?match(it,0):k==='koi'?Relics891.base()+13:local(it,2,it.bg113.n);
   const n=k==='friend'?2:1;
   if(!check((items[id]||0)+n))return '';
   items[id]=(items[id]||0)+n;log.push(it.name+' → '+item(id).name+' ×'+n);
  }else{
   const fee=Math.min(B.baseGold(it),Math.round(info.fee));
   dest.yuanbao=(dest.yuanbao??PROFILE.yuanbao)+fee;log.push(it.name+' · 返还 '+num(fee)+' 元宝')
  }
  dest.bag={...(dest.bag||PROFILE.bag),items};
  record(s,log[0])
 }
 Object.assign(dest,patchState(s));return [msg,...log].filter(Boolean).join(' · ')
}
// 对局、潮生、招募、交易各有一格。替换退回携带状态，不冲销库存。
const battleKeys=B.words('equip heal red trick smash guard tiger calm balance hand wall cut plan slash storm range safe');
const tideKeys=B.words('blue wind fire haste aura');
const winKeys=B.words('win loss token pick harvest king money lucky treasure peace');
const group=k=>battleKeys.includes(k)?0:tideKeys.includes(k)?1:winKeys.includes(k)?2:['draw','friend','koi'].includes(k)?3:4;
const slot=id=>group(B.charms[parts(id).n][0]);
const slots=B.words('常规战术 鹤影潮生 常规结算 天机招募 钱庄交易');
const worn=(s,i)=>s.charms.find(id=>slot(id)===i);
function chest(it,s,option=0,hero=0){
 const {e,n}=it.bg113,a=B.cases[n],b=a[3],q=rank(it);
 let reward={},text='',gold=Math.round(200*it.power),rep=Math.round(28*it.power),xp=Math.round(50*it.power),supply=0,stock=-1;
 const add=(i,k=1)=>reward[i]=(reward[i]||0)+k;
 // 直接选一件时不突破该箱品阶。若某一物名没有低阶版本，明示可得的最低阶。
 if(option===0||option===1){
  const raw=a[option+1];add(target(it,Math.floor(raw/40),raw%40))
 }else if(option===2){
  switch(b){
   case 'order':add(Seals86.id(1));break;
   case 'travel':supply=1;text='行旅干粮 +1，出发时可兑换 3 步';break;
   case 'album':{
    const choices=Array.from({length:40},(_,i)=>(i+n)%40).filter(j=>!seen(s,j)&&rank(item(idOf(e,6,j)))<=q);
    const j=choices[0];add(j==null?local(it,6,n):idOf(e,6,j));break
   }
   case 'recipe':add(local(it,7,n),2);add(local(it,7,n+4));break;
   case 'luck':add(match(it,2,0,Math.min(1,q)),3);break;
   case 'key':add(match(it,3));break;
   case 'map':add(Relics891.base()+12);break;
   case 'coin':gold*=3;rep=xp=0;break;
   case 'spirit':add(local(it,2,n),3);break;
   case 'tower':stock=5;break;
   case 'heal':add(Relics891.base()-1);break;
   case 'omen':add(Relics891.base()+14);break;
   case 'xp':xp*=4;gold=rep=0;break;
   case 'choose':demand(Number.isInteger(hero)&&hero>=0&&hero<40);add(target(it,2,hero),3);break;
   case 'rep':rep*=5;gold=xp=0;break;
   default:throw Error('无对应宝物')
  }
 }else throw Error('请先选一件宝物');
 return {reward,gold,rep,xp,text,supply,stock,branch:b}
}
function quote(o,p=PROFILE,commit=false){
 const {op,id=0,opt=0,n=1}=o,s=read(p),it=id?item(id):null,x=it?.bg113;
 demand(Number.isSafeInteger(n)&&n>0&&n<=9999,'请输入 1–9999 之间的整数');
 const cost={},gain={},lines=[],missing=[],patch={},b={...p.bag,items:{...p.bag?.items},buffs:{...p.bag?.buffs}};
 let gold=0,rep=0,xp=0,label='',comment='',sound=true,rec=true,opened=0,finished=false;
 const own=i=>count(i,p);
 const requireItem=c=>demand(x&&x.c===c);
 const bad=msg=>{missing.push(msg)};
 const change=(map,i,k)=>{
  demand(item(i)&&check(k)&&k>0&&check((map[i]||0)+k),'无效的道具或数量');
  map[i]=(map[i]||0)+k
 };
 const take=(i,k=1)=>change(cost,i,k),give=(i,k=1)=>change(gain,i,k);
 const mark=(key,v)=>{const msg=signal(s,key,v);if(msg)lines.push(msg)};
 const warehouse=(i,qty)=>{
  const m=patch.market99??={...p.market99,bin:{...p.market99?.bin}};
  m.bin[i]=(m.bin[i]||0)+qty;demand(check(m.bin[i]),'共仓余量超出范围');lines.push(B.mats[i]+' +'+qty)
 };
 const vouchers=[];
 const giveHero=(h,show=true)=>{
  if(DiamondShop.isPrestige(h)){
   vouchers.push(h.n);
   (patch.prestigePass??=[...new Set(Array.isArray(p.prestigePass)?p.prestigePass:[])]).push(h.id)
  }else{
   (patch.unlockedIds??=[...(p.unlockedIds||[])]).push(h.id);
   if(show)lines.push('解锁 '+h.n+' · '+getHeroQuality(h).short)
  }
 };
 const excess=(t,k)=>{
  if(k<=0)return;
  gold+=Math.round(t.sell*15)*k;
  lines.push('可得武将与凭证已齐，'+num(k)+' 份碎片按组折为元宝')
 };
 function batchReady(){demand(Number.isSafeInteger(n)&&n>=1&&n<=9999)}
 if(['pin','keep','gear'].includes(op)){
  demand(it);const key={pin:'pinned',keep:'kept',gear:'gear'}[op];
  const exists=s[key].includes(id),name={pin:'收藏',keep:'保护',gear:'行装'}[op];
  if(op==='gear'&&!exists){
   demand(x&&own(id),'只能携带已拥有的基础道具');
   if(s.gear.length>=4)bad('行装已满，请先卸下一件')
  }
  if(exists)s[key]=s[key].filter(i=>i!==id);
  else s[key].push(id);
  if(op==='keep'&&!exists)s.charms=s.charms.filter(k=>k!==id);
  label=(exists?'取消':'加入')+name+' · '+it.name;rec=sound=false
 }else if(op==='kit'){
  demand(!s.kit,'本存档已领取过百工行囊');s.kit=true;
  for(const [i,k] of [[7,1],[41,1],[81,6],[82,4],[121,1],[123,1],[161,1],[179,1],[201,1],[241,1],[281,1],[287,1],[289,1]])give(i,k);
  label='领取百工行囊';comment='包含可混合聚魂的 10 枚碎片、两把钥匙和三份锻铁材料。每份存档一次。'
 }else if(op==='choose'){
  requireItem(0);take(id,n);
  const a=chest(it,s,opt,o.hero);
  label='择宝 · '+B.cases[x.n][0];gold+=n*a.gold;xp+=n*a.xp;rep+=n*a.rep;
  for(const [i,k] of Object.entries(a.reward))give(+i,k*n);
  if(a.supply){s.supply=(s.supply||0)+n;lines.push('行旅干粮 +'+n+'，每份可换 3 步')}
  if(a.stock>=0)warehouse(a.stock,(rank(it)+1)*n);
  opened+=n
 }else if(op==='mix'){
  demand(x&&[2,7].includes(x.c));
  const m=blend(id,o,p);for(const [i,k] of Object.entries(m.cost))take(+i,k);
  if(m.missing)bad('还缺 '+m.missing+' 件'+(x.c===2?'同朝或同名碎片':'材料'));
  if(x.c===2){
   const heroes=B.heroChoice(it,p);
   if(heroes.length||o.hero)demand(heroes[opt]&&(!o.hero||o.hero===heroes[opt].id),'候选已改变，请重新选择');
   label='定向聚魂';
   if(!heroes.length)excess(it,1);
   else{
    const h=heroes[opt];
    giveHero(h);
    if(DiamondShop.isPrestige(h)){
     const {wins,gems}=DiamondShop.hero(h);
     comment='仅获得凭证。累计 '+num(wins)+' 场有效胜利后，到图鉴支付 '+num(gems)+' 钻石招募。'
    }
   }
   advance(s,'hero')
  }else{
   const v=craft(id,m.take);demand(opt===0||opt===1);
   label=opt?'改制 · '+B.craftSchools[v.school]:B.crafts[x.n];
   give(opt?v.alt:v.result);
   if(v.same){warehouse(x.e%8,1)}
   comment='成品按材料平均品阶向下取整，同工种再升一阶。物名缺该阶时选择最接近的低阶成品。';
   if(!s.etched.includes(x.n))s.etched.push(x.n);
   mark('craft');advance(s,'craft')
  }
 }
 else if(op==='task'||op==='note'){
  const task=op==='task';requireItem(task?1:5);
  const list=task?s.tasks:s.notes;
  if(list.some(a=>a.id===id))bad('本件已经登记，请到办事簿查看');
  if(list.length>=3)bad((task?'委托':'契约')+'已有三份，请先交付或撤回');
  label=task?'接取委托':'登记契约';take(id);list.push({id,done:task?[]:0});
  comment='登记后暂存一件。交付前可撤回，原物退还，进度清空。';
  if(task){
   const r=B.route(x.n);
   lines.push(r.text+' · '+(r.op==='set'?'顺序不限':r.op==='seq'?'依次取胜':'任选一馆取胜')+'，完成得'+r.label)
  }else{
   const c=clause(id);lines.push(c.desc+'，到期兑付 '+num(c.face)+' 元宝，'+c.extra)
  }
 }else if(op==='cancel'||op==='claim'){
  demand(x&&[1,5].includes(x.c));
  const task=x.c===1,list=task?s.tasks:s.notes,j=list.findIndex(t=>t.id===id);
  demand(j>=0,'该记录已经处理');const row=list.splice(j,1)[0];
  if(op==='cancel'){
   give(id);label='撤回 · '+it.name;comment='将退回原物，并清空本单所有进度。'
  }else if(task){
   demand(!contractNext(row).length,'请先完成本单目标');label='交付 · '+it.name;
   const type=B.contractLoot[x.n],value=rank(it)+1,bid=Relics891.base();
   const object={pick:Seals86.id(0),seal0:bid+8,seal1:bid+9,seal2:bid+10,seal3:bid+11,mint:local(it,5,x.n),life:bid-1,reroll:Seals86.id(1),wonder:bid+13,ivory:local(it,6,x.n),map:bid+12,fan:bid+15};
   if(type==='badge'){
    const stock=(p.seals96?.stock||0)+1;demand(check(stock));
    patch.seals96={...p.seals96,stock};lines.push('武将印材 +1')
   }else if(object[type])give(object[type]);
   else warehouse(({ink:0,lens:2,banner:3,feather:4,star:5,trade:7})[type],value*2);
   rep=Math.round(40*it.power);gold=Math.round(it.sell*1.4);mark('token');advance(s,'task')
  }else{
   const c=clause(id);demand(row.done>=c.goal,'契约条件尚未达成');
   gold=c.face+row.extra;label='承兑 · '+it.name;lines.push('票面 '+num(c.face)+' · 奖励 '+num(row.extra));advance(s,'note')
  }
 }else if(op==='arm'){
  requireItem(4);demand(x.n>=3);
  const i=slot(id),prev=worn(s,i);
  s.charms=s.charms.filter(k=>slot(k)!==i);
  if(prev===id)label='收回符箓';
  else{
   if(!free(id,p))bad('请先解除保护或补充库存');
   s.charms.push(id);label='装备 · '+slots[i];
   if(prev)lines.push('替换 '+item(prev).name);
   lines.push(B.charms[x.n][1]);comment='每格同时携带一枚，触发后自动收回。现在不扣库存。'
  }
 }else if(op==='exhibit'){
  requireItem(6);take(id);
  const w=B.wing(x.n);
  if(seen(s,x.n))bad('同名典藏已在馆内，无需重复消耗');
  else s.shelf.push(id);
  label='展出 · '+B.themes[w];gold=Math.round(it.sell*1.4);rep=Math.round(40*it.power);
  if(readyWing(s,w)){lines.push('展厅集齐，解锁特长 · '+B.museumBonus[w]);if(s.activeWing==null)s.activeWing=w}
  comment='展品永久留馆，同一物名只需一件。';mark('museum');advance(s,'museum')
 }else if(op==='wing'){
  demand(B.themes[opt]&&readyWing(s,opt));s.activeWing=s.activeWing===opt?null:opt;
  label=(s.activeWing==null?'停用':'选用')+' · '+B.themes[opt];comment='下次行旅生效。'
 }else if(op==='puzzle'){
  requireItem(3);demand(Locks113.valid(o.board,id),'请先解开这座机关');
  take(id);label='解开 · '+B.locks[B.lockKinds[x.n]];
  gold=Math.round(200*it.power);rep=Math.round(35*it.power);
  give(match(it,0,o.board.moves%7));give(local(it,6,x.n));
  if(!s.opened.includes(id)){s.opened.push(id);warehouse(x.e%8,2)}
  advance(s,'puzzle');mark('puzzle')
 }else if(op==='sell'||op==='junk'){
  if(op==='sell'){
   demand(it&&it.id<Club82.id&&it.sell>0);take(id,n);
   gold=it.sell*n;label='出售 · '+it.name
  }else{
   label='出售凡品材料';comment='已跳过收藏、保护和行装内的材料。';
   for(const i of Object.keys(b.items).map(Number)){
    if(!kind(i)||parts(i).c!==7||rank(item(i))>0||!free(i,p)||s.pinned.includes(i)||s.gear.includes(i))continue;
    take(i,own(i));gold+=item(i).sell*own(i)
   }
   if(!gold)bad('没有可出售的凡品材料')
  }
 }
 else if(op==='quick'||op==='all'){
  const bulk=op==='all',ids=bulk?Object.keys(b.items).map(Number).filter(i=>free(i,p)&&item(i)?.cat==='chest'&&!s.pinned.includes(i)&&!s.gear.includes(i)):[id];
  let max=9999,classic=0,gifts=0;
  demand(bulk||it&&it.id<Club82.id&&(x||it.ranges||it.contents1125));
  label=bulk?'批量开箱':x?B.quick[x.c]:it.contents1125?'拆开节物':'拆开随礼';
  if(!ids.length)bad('没有可批量开启的宝箱');
  comment=bulk?'每批最多 9,999 件。跳过已收藏、受保护和行装中的宝箱。采用随缘开箱，不选定向奖励。':x?x.fast:it.desc;
  const rnd=a=>Math.floor(Math.random()*a);
  for(const i of ids){
   const t=item(i),z=t.bg113,k=bulk?Math.min(max,own(i)):n;
   if(k<1)break;
   max-=k;take(i,k*(z?.c===2?10:z?.c===7?3:1));
   if(t.contents1125){
    for(const [gift,qty] of Object.entries(t.contents1125))give(Number(gift),qty*k);
    opened+=k
   }else if(t.ranges){
    gifts+=k;
    if(commit)for(let j=0;j<k;j++){
     const [a,r,d]=t.ranges;gold+=a+rnd(a+1);rep+=r+rnd(r+1);xp+=d+rnd(d+1)
    }
   }else if(z.c===0){
    classic+=k;opened+=k;
    if(commit)for(let j=0;j<k;j++){
     gold+=Math.round((120+160*Math.random())*t.power);
     rep+=Math.round((15+25*Math.random())*t.power);
     xp+=Math.round((30+40*Math.random())*t.power);
     give(idOf(rnd(32),[1,2,7,5,6][rnd(5)],rnd(40)))
    }
   }else if(z.c===1||z.c===6){
    rep+=Math.round(40*t.power*k);gold+=Math.round(t.sell*1.4*k)
   }else if(z.c===2){
    const heroes=B.heroPool(p),available=Math.min(k,heroes.length);
    excess(t,k-available);
    if(commit){
     for(let j=0;j<available;j++)giveHero(heroes.splice(rnd(heroes.length),1)[0],j<8);
     if(available>8)lines.push('共解锁 '+num(available-vouchers.length)+' 位武将，获得 '+num(vouchers.length)+' 张凭证')
    }else if(available)lines.push('随机合将 '+num(available)+' 次，至臻仅得招募凭证')
   }else if(z.c===3){
    gold+=Math.round(200*t.power*k);rep+=Math.round(35*t.power*k);
    if(commit)give(B.pick(pool(rank(t),0),rnd(pool(rank(t),0).length)),k)
   }else if(z.c===4){
    const a=['gold2x','exp2x','rep2x'][z.buff],charges=Math.max(2,Math.round(t.power))*k;
    b.buffs[a]=(b.buffs[a]||0)+charges;demand(check(b.buffs[a]),'剩余场次已达上限');
    lines.push(B.charms[z.buff][1]+' +'+charges+' 场');xp+=Math.round(50*t.power)*k
   }else if(z.c===5)gold+=Math.round(t.sell*2.2*k);
   else if(z.c===7&&commit){
    const boxes=pool(Math.min(5,rank(t)+1),0);
    for(let j=0;j<k;j++)give(boxes[rnd(boxes.length)])
   }
  }
  if(commit&&(classic||gifts)){
   const day=getTodayKey(),v=p.odd891||{},same=day===v.day;
   const odd={...v,day,drops:same?{...v.drops}:{},salvage:same?v.salvage||0:0},wonders=[];
   for(let j=0;j<classic+gifts;j++){
    const box=j<classic;
    if((odd.drops.box||0)<5&&Math.random()<.15){
     const i=Relics891.base()+[0,1,2,3,8,9,10,11][rnd(8)];
     odd.drops.box=(odd.drops.box||0)+1;give(i);wonders.push(item(i).name)
    }
    if(Math.random()<(box?.5:.25))give(Seals86.id(Math.random()<.35?0:1));
    if(Math.random()<(box?.2:.05)){
     const r=Math.random();give(Draw89.item(r<.59?0:r<.88?1:2).id)
    }
   }
   if(wonders.length){odd.history=[wonders.join('、'),...(odd.history||[])].slice(0,8);patch.odd891=odd}
  }
 }else throw Error('未找到对应处置方式');
 if(opened){
  b.totalOpened=(b.totalOpened||0)+opened;demand(check(b.totalOpened));
  mark('open',{count:opened});advance(s,'open',opened)
 }
 for(const [i,k] of Object.entries(cost)){
  if(locked(+i,p)){bad(item(i).name+' 已保护');continue}
  if(!check(own(i))||own(i)<k){bad(item(i).name+' 缺 '+(k-own(i)));continue}
  const left=own(i)-k;
  if(left)b.items[i]=left;else delete b.items[i]
 }
 for(const [i,k] of Object.entries(gain)){
  const v=(b.items[i]||0)+k;demand(check(v),'库存超出可保存范围');b.items[i]=v
 }
 const hasBag=Object.keys(cost).length||Object.keys(gain).length;
 if(hasBag){
  patch.bag=b;
  s.charms=s.charms.filter(i=>b.items[i]>0);s.gear=s.gear.filter(i=>b.items[i]>0)
 }
 if(gold||rep||xp){
  demand([gold,rep,xp].every(check),'请分批处理，数值超出范围');
  patch.yuanbao=(p.yuanbao||0)+gold;patch.reputation=(p.reputation||0)+rep;patch.reputationTotalEarned=(p.reputationTotalEarned||0)+rep;
  if(xp){
   Object.assign(patch,{level:p.level,exp:p.exp});
   const result=wssApplyExp(xp,patch);
   if(result.leveledUp)lines.push('升至 '+patch.level+' 级，另奖 '+num(result.bonusGold)+' 元宝和 '+num(result.bonusRep)+' 声望')
  }
  for(const key of ['yuanbao','reputation','reputationTotalEarned'])demand(Number.isFinite(patch[key]),'余额过大，请分批处理')
 }
 const passNote=vouchers.length?'高阶招募凭证 · '+vouchers.join('、'):'';
 if(passNote)lines.push(passNote+'。图鉴达标后付钻招募。');
 if(rec)record(s,label+(it&&!label.includes(it.name)?' · '+it.name:'')+(n>1?' ×'+n:'')+(gold?'　+'+num(gold)+' 元宝':'')+(passNote?' · '+passNote:''));
 Object.assign(patch,patchState(s));
 const roster=x?.c===2&&(op==='mix'||op==='quick')?[p.unlockedIds,p.prestigePass]:null;
 const fingerprint=JSON.stringify([s.rev,cost,Object.keys(cost).map(i=>own(i)),gain,label,lines,missing,gold,xp,rep,patch.unlockedIds?.at(-1),roster]);
 return {label,lines,comment,cost,gain,patch,gold,xp,rep,missing,sound,fingerprint}
}
function execute(o,p,expected){
 const v=quote(o,p);
 demand(!expected||v.fingerprint===expected,'库存、进度或报价已改变，请重新确认。');
 demand(!v.missing.length,v.missing.join('，'));
 const a=o.op==='quick'||o.op==='all'?quote(o,p,true):v;
 persist(a.patch,p);return a
}
// 只有匹配的单机人类战局能使用战斗符。效果无目标时原物留在行囊。
const eligible=g=>window.Cross96?.eligible(g)&&g.arcOwner===String(window.__WSS_CURRENT_USER||'guest')&&g.players?.[0]?.isHuman&&!g.journeySurrender&&!g.autoTest&&!PROFILE.adminMode;
function equipped(i){
 const id=worn(read(),i);if(!id||!free(id))return null;
 const t=item(id);return {id,t,k:B.charms[t.bg113.n][0]}
}
function payOne(id){
 const s=read(),bag={...PROFILE.bag,items:{...PROFILE.bag.items}};
 if(!free(id)||!s.charms.includes(id)||!safe())return false;
 if(!--bag.items[id])delete bag.items[id];
 s.charms=s.charms.filter(j=>j!==id);record(s,'发动 · '+item(id).name);
 try{persist({...patchState(s),bag},PROFILE,true);return true}catch{return false}
}
function tide(r){
 if(!PROFILE.treasury113?.charms?.length||r.lab89||r.bg113)return;
 const a=equipped(1);
 if(!a||!payOne(a.id))return;
 if(a.k==='blue'){r.rolls++;r.armor=Math.max(.32,r.armor*.9)}
 if(a.k==='wind')r.speed*=1.1;
 if(a.k==='fire')r.charge=Math.min(100,r.charge+35);
 if(a.k==='haste')r.rolls+=2;
 if(a.k==='aura')r.range*=1.25;
 r.bg113=a.t.name;showToast('符箓 · '+a.t.name+' 已生效')
}
function bind(g){
 if(!eligible(g))return;
 const a=equipped(0);
 if(a){g.charm113=a.id;addLog('携带 · '+a.t.name+'　'+a.t.desc,'text-amber-200')}
}
function fire(p,trigger,card,dmg=0){
 if(!G?.charm113||G.over||G.players[0]!==p||!p.alive||p.hp<=0||!eligible(G))return dmg;
 const id=G.charm113,t=item(id),k=B.charms[t.bg113.n][0];
 const turn=trigger==='turn',played=trigger==='card',guard=trigger==='guard',d=card&&CARD_MAP[card.id];
 const red=c=>c.color==='red'||c.suit==='♥'||c.suit==='♦',slash=x=>x?.eff==='slash'||x?.eff?.endsWith('_slash');
 let run;
 function fetch(test){
  let i=G.deck.length-1;
  while(i>=0&&!test(G.deck[i]))i--;
  if(i>=0)run=()=>p.hand.push(G.deck.splice(i,1)[0])
 }
 if(k==='equip'&&turn)fetch(c=>CARD_MAP[c.id]?.cat==='equip');
 if(k==='tiger'&&trigger==='hurt')fetch(c=>slash(CARD_MAP[c.id]));
 if(k==='balance'&&played&&!red(card))fetch(red);
 if(k==='heal'&&turn&&p.hp<p.maxHp)run=()=>healPlayerWithOverflow(p,1);
 if(k==='red'&&played&&red(card)&&!p.nextSlashUnblockable)run=()=>p.nextSlashUnblockable=true;
 if(k==='smash'&&played&&slash(d)&&p.strat<p.maxStrat)run=()=>addStrat(p,2);
 if(k==='guard'&&guard&&dmg>0||k==='safe'&&guard&&dmg>=p.hp)run=()=>dmg--;
 if(k==='calm'&&turn&&p.delayed?.length)run=()=>G.discard.push(p.delayed.shift());
 if(k==='hand'&&turn&&p.hand.length<=2&&G.deck.length+G.discard.length>=2)run=()=>drawCards(p,2);
 if(k==='wall'&&turn&&p.shield<p.maxHp)run=()=>p.shield++;
 if(k==='cut'&&trigger==='order'&&!p.stratBoostNext)run=()=>p.stratBoostNext=true;
 if(k==='plan'&&trigger==='recast'&&p.recastUsed)run=()=>p.recastUsed=false;
 if(k==='slash'&&played&&d?.cat==='equip')run=()=>p.atlasCuts=(p.atlasCuts||0)+1;
 if(k==='range'&&played&&!red(card))run=()=>p.tempRangeBonus=(p.tempRangeBonus||0)+2;
 const look=n=>addLog('牌顶 · '+G.deck.slice(-n).reverse().map(c=>CARD_MAP[c.id]?.name||c.id).join('、'));
 if(k==='trick'&&played&&['trick','tactic'].includes(d?.cat)&&G.deck.length>=2)run=()=>{look(2);drawCards(p,1)};
 if(k==='storm'&&turn&&G.deck.length>=3)run=()=>{look(3);G.deck.push(G.deck.splice(-3,1)[0])};
 if(run&&payOne(id)){
  G.charm113=0;run();addLog('符箓发动 · '+t.name+'　'+B.charms[t.bg113.n][1],'text-amber-200');spawnFloat(p.idx,t.name.split('·')[1],'text-amber-200')
 }
 return dmg
}
function settle(g,won,kills,amt){
 const out={amt:amt.slice(),lines:[],protect:false};
 if(!eligible(g)||!safe()||g.paid113)return out;
 g.paid113=true;
 const bag={...PROFILE.bag,buffs:{...PROFILE.bag?.buffs},items:{...PROFILE.bag?.items}},s=read();
 ['gold2x','exp2x','rep2x'].forEach((key,i)=>{
  if(!bag.buffs[key]||amt[i]<=0)return;
  out.amt[i]*=2;bag.buffs[key]--;out.lines.push(B.charms[i][1]+' · 剩 '+bag.buffs[key]+' 场')
 });
 const a=equipped(2);
 if(a){
  const {id,t,k}=a,streak=PROFILE.stats?.winStreak||0;
  const hit=k==='loss'?!won&&streak:k==='money'?kills>0:k==='peace'||won;
  if(hit){
   const gain={win:Seals86.id(1),token:local(t,1,t.bg113.n),pick:Seals86.id(0),harvest:match(t,7),
    king:Relics891.base()+8,lucky:Relics891.base()+12,treasure:match(t,3),peace:local(t,5,t.bg113.n)}[k];
   const qty=k==='harvest'?2:1;
   if(!gain||check((bag.items[gain]||0)+qty)){
    s.charms=s.charms.filter(i=>i!==id);
    if(!--bag.items[id])delete bag.items[id];
    let note='';
    if(gain){bag.items[gain]=(bag.items[gain]||0)+qty;note=item(gain).name+' ×'+qty}
    else if(k==='loss'){out.protect=true;note='保留连胜 '+streak+' 场'}
    else if(k==='money'){const m=Math.min(5,kills)*80;out.amt[0]+=m;note='额外 '+m+' 元宝'}
    out.lines.push(t.name+' · '+note)
   }
  }
 }
 if(out.lines.length){
  record(s,out.lines.join('，'));
  // 与原局的奖励、胜负记录共同落盘，避免在结算中间另存一次。
  Object.assign(PROFILE,{bag,...patchState(s)})
 }
 return out
}
return {count,check,demand,copy,read,locked,free,record,advance,style,readyWing,seen,target,pool,match,local,
 compatible,blend,craft,contractNext,clause,signal,patchState,safe,persist,event,slot,slots,worn,chest,quote,execute,
 bind,tide,fire,settle,eligible}
})();

// 寰宇绝品 · 2177
