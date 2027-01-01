/* 同一玩家的两个快照。只合并进度，不合并身份凭据，不叠加共有余额。 */
(function(root){
 'use strict';
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const obj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
 const list=x=>Array.isArray(x)?x:[];
 const n=x=>Number.isFinite(x)?x:0;
 const str=x=>JSON.stringify(x);
 const eq=(a,b)=>a===b||str(a)===str(b);
 const num=x=>/^\d+$/.test(String(x))?BigInt(x):0n;
 const max=(a,b)=>Math.max(n(a),n(b));
 const bestTime=(a,b)=>a>0&&b>0?Math.min(a,b):max(a,b);
 function unique(a,b,key=str){
  const seen=new Set();return [...list(a),...list(b)].filter(v=>{const k=key(v);if(seen.has(k))return false;seen.add(k);return true})
 }
 function history(a,b,limit){
  const t=r=>n(r?.ts||r?.at||r?.time||r?.updated);
  return unique(a,b).sort((x,y)=>t(y)-t(x)).slice(0,limit)
 }
 function map(a,b,fn){
  const out={...b};
  for(const [k,v] of Object.entries(a||{})){
   if(['prototype','__proto__','constructor'].includes(k))throw Error('异常存档字段');
   out[k]=own(out,k)?fn(v,out[k],k):v
  }
  return out
 }
 const vector=(a,b)=>Array.from({length:Math.max(list(a).length,list(b).length)},(_,i)=>max(a?.[i],b?.[i]));
 const mask=(a,b)=>map(a,b,(v,w)=>v|w);
 const rank=(a,b,props)=>{
  if(!a||!b)return a||b;
  for(const k of props){
   const d=n(a[k])-n(b[k]);if(d)return d>0?a:b
  }
  return b
 };
 function scores(a,b){
  if(typeof a==='number'&&typeof b==='number')return Math.max(a,b);
  if(typeof a==='boolean')return a||b;
  if(obj(a)&&obj(b))return map(a,b,scores);
  return b??a
 }
 function relay(a,b){
  const all=new Map();
  for(const v of [...list(b),...list(a)]){
   if(!v?.key)continue;
   const w=all.get(v.key);
   // Retain each playable run whole, including its checksum/token and actor.
   const better=w&&!!v.body!==!!w.body?v.body?v:w:rank(v,w,['depth109','wave','level','at']);
   all.set(v.key,better)
  }
  return [...all.values()].sort((x,y)=>Number(!!y.body)-Number(!!x.body)||n(y.depth109)-n(x.depth109)||n(y.wave)-n(x.wave)||n(y.at)-n(x.at))
 }
 function star(a,b){
  if(!a||!b)return a||b||null;
  const s={...a,...b};
  s.stars=map(a.stars,b.stars,max);s.best=max(a.best,b.best);s.coins=max(a.coins,b.coins);
  s.tech=vector(a.tech,b.tech);
  const playable=r=>r&&!['won','lost'].includes(r.phase);
  s.run=!!playable(a.run)!==!!playable(b.run)?playable(a.run)?a.run:b.run:rank(a.run,b.run,['level','wave','kills','time'])||null;
  s.deck=s.run===a.run&&a.run?a.deck:b.deck;
  s.fav=[0,1,2].map(i=>unique(b.fav?.[i],a.fav?.[i]));
  for(const other of [a,b])list(other.deck).forEach((v,i)=>{
   const fav=s.fav[Number(i>=4)];if(v!==s.deck?.[i]&&!fav.includes(v))fav.push(v)
  });
  if(a.frontier110&&b.frontier110){
   const x=a.frontier110,y=b.frontier110,f=s.frontier110={...x,...y};
   for(const k of ['stars','mastery'])f[k]=map(x[k],y[k],max);
   f.best=max(x.best,y.best);f.helpSeen=!!(x.helpSeen||y.helpSeen);
   f.maps=unique(y.maps,x.maps).slice(0,12);
   f.run=rank(x.run,y.run,['stage','level','wave','kills','t','tick'])||null;
   f.duels=map(x.duels,y.duels,(u,v)=>({...scores(u,v),best:bestTime(u.best,v.best)}))
  }
  return s
 }
 // 千里燃灯与九阵分槽。星标和天律按位合并，最快用时取非零最小值。
 // 续行采用较新的战役检查点，已结算的空槽不能被旧设备复活。
 function craneJournal(a,b){
  if(!obj(a))return b;
  if(!obj(b))return a;
  const preferB=n(b.updated)>n(a.updated)||n(b.updated)===n(a.updated)&&n(b.sequence)>=n(a.sequence);
  const z=preferB?b:a,q={...z,v:1};
  const series=(key,fn,size=36)=>Array.from({length:size},(_,i)=>fn(n(a[key]?.[i]),n(b[key]?.[i])));
  q.stars=series('stars',(x,y)=>(x|y)&7);
  q.oaths=series('oaths',(x,y)=>(x|y)&63);
  q.scores=series('scores',max);
  q.ascents=series('ascents',max);
  q.times=series('times',bestTime);
  q.best=series('best',bestTime,4);
  for(const key of ['wins','lineHits','lines','returnShots','rescues','sequence'])q[key]=max(a[key],b[key]);
  for(const key of ['seen','pages','ending'])q[key]=n(a[key])|n(b[key]);
  for(let k=0;k<6;k++){
    const total=q.stars.slice(k*6,k*6+6).reduce((sum,v)=>sum+(v&1)+(v>>1&1)+(v>>2&1),0);
    if(total>=12)q.pages|=1<<k
  }
  if(q.stars[35]&1)q.ending|=q.stars.every(v=>v&1)?3:1;
  const w=n(a.week)>n(b.week)?a:b;
  q.week=n(w.week);
  q.night=n(a.week)===n(b.week)?max(a.night,b.night):n(w.night);
  q.nightTime=n(a.week)===n(b.week)?bestTime(n(a.nightTime),n(b.nightTime)):n(w.nightTime);
  q.run=z.run||null;
  return q
 }

 function edge(a,b){
  const e={...a,...b};
  if(a.journal||b.journal)e.journal=craneJournal(a.journal,b.journal);
  if(a.smith||b.smith){
   const x=a.smith,y=b.smith;
   if(!x||!y)e.smith=x||y;
   else if(globalThis.CraneSmith?.merge)e.smith=globalThis.CraneSmith.merge(x,y);
   else{
    // Account import may run before the game scripts finish loading.
    const stamp=v=>[String(n(v.at)).padStart(16,'0'),String(n(v.rev)).padStart(12,'0'),String(n(v.seed)).padStart(10,'0'),n(v.serial)].join('/');
    const l=stamp(x),r=stamp(y);
    const z=e.smith={...(l>r||l===r&&JSON.stringify(x)>JSON.stringify(y)?x:y)};
    for(const k of ['seen','pages','book','peaks','glyph','bands'])z[k]=vector(x[k],y[k]);
    for(const k of ['floor','won','gained','spent','retired'])z[k]=max(x[k],y[k]);
   }
  }
  if(a.growth||b.growth){
   const x=a.growth||{},y=b.growth||{};
   e.growth={...(b.growth&&(!a.growth||n(b.tick)>=n(a.tick))?y:x),xp:max(x.xp,y.xp),rank:map(x.rank,y.rank,max),progress:vector(x.progress,y.progress)}
  }
  for(const k of ['tick','visits','conquests','tower','endless','peak'])e[k]=max(a[k],b[k]);
  for(const k of ['lesson','wonHard'])e[k]=!!(a[k]||b[k]);
  for(const k of ['setList','pages'])e[k]=unique(b[k],a[k]);
  e.tally=map(a.tally,b.tally,max);e.wins=vector(a.wins,b.wins);
  e.best=map(a.best,b.best,(x,y)=>rank(x,y,['stage','score']));
  if(a.tidal||b.tidal){
   e.tidal={};
   for(const k of ['rescue','raid','flawless'])e.tidal[k]=((a.tidal?.[k]||0)|(b.tidal?.[k]||0))&4095;
  }
  if(a.journeys||b.journeys){
   e.journeys={};
   for(const mode of [4,5,6,7]){
    const x=a.journeys?.[mode],y=b.journeys?.[mode];
    if(!x&&!y)continue;
    // Never merge two combat snapshots field by field. A newer empty
    // slot is a real completion, including an endless cash-out.
    const newer=!x?y:!y?x:n(x.at)!==n(y.at)?n(x.at)>n(y.at)?x:y:
      n(x.rev)!==n(y.rev)?n(x.rev)>n(y.rev)?x:y:!x.run?x:!y.run?y:
      JSON.stringify(x)>JSON.stringify(y)?x:y;
    e.journeys[mode]=newer;
   }
  }
  e.daily=a.daily?.date===b.daily?.date?rank(a.daily,b.daily,['score','stage']):String(a.daily?.date||'')>String(b.daily?.date||'')?a.daily:b.daily;
  e.run=rank(a.run,b.run,['cleared','stage','score','elapsed'])||null;
  e.recent=unique(b.recent,a.recent).sort((x,y)=>String(y?.date).localeCompare(String(x?.date))).slice(0,10);
  // Both devices may have given two different clips the same local number.
  let next=Math.max(1,n(a.nextId),n(b.nextId),...list(a.library).map(x=>x.id+1),...list(b.library).map(x=>x.id+1));
  e.library=list(b.library).slice(0,12);
  for(const v of list(a.library)){
   if(e.library.length>=12)break;
   if(e.library.some(x=>eq(x.clip,v.clip)))continue;
   e.library.push(e.library.some(x=>x.id===v.id)?{...v,id:next++}:v)
  }
  e.nextId=next;
  return e
 }
 function lantern(a,b){
  const out={...a,...b};
  for(const k of ['bond','found','gifts','boss','relics','relay','relayWins','garden','medals','wins','routes','wish'])out[k]=vector(a[k],b[k]);
  for(const k of ['touch','races','games'])out[k]=max(a[k],b[k]);
  out.stamp=scores(a.stamp||{},b.stamp||{});
  if(a.daily===b.daily)out.dailyBest=max(a.dailyBest,b.dailyBest);
  else if(a.daily>b.daily){out.daily=a.daily;out.dailyBest=a.dailyBest}
  return out
 }
 // An old balance cannot compete with a post-payment balance until both
 // include the same payments. Each writer has a monotone cumulative total.
 function legacy139(c){
  const rows={...c.legacy139};
  for(const t of list(c.ledger)){
   if(!t||t.tx139||!Number.isSafeInteger(t.amount)||t.amount>=0)continue;
   rows[str([t.time,t.label,t.amount,t.after])]=-t.amount
  }
  return rows
 }
 function accounts139(a,b,c){
  const pair=(x,y)=>map(x,y,(u,v)=>n(u.spent)>n(v.spent)?u:v);
  const A=legacy139(a),B=legacy139(b),old=map(A,B,max);
  const paid=pair(a.paid139||{},b.paid139||{});
  const bonuses=map(a.bonus139||{},b.bonus139||{},max);
  if(Object.keys(paid).length)c.paid139=paid;
  if(Object.keys(old).length)c.legacy139=old;
  if(Object.keys(bonuses).length)c.bonus139=bonuses;
  if(a.checked139||b.checked139)c.checked139=map(a.checked139||{},b.checked139||{},max);
  const missing=(p,seen)=>{
   let sum=0;
   for(const [key,cost] of Object.entries(old)){
    if(own(seen,key))continue;
    // A complete newer page of old statements may already have retired this row.
    const rows=list(p.ledger).filter(t=>!t.tx139);
    if(rows.length>=80&&JSON.parse(key)[0]<rows[79].time)continue;
    sum+=cost
   }
   for(const [id,row] of Object.entries(paid))sum+=n(row.spent)-n(p.paid139?.[id]?.spent);
   if(!Number.isSafeInteger(sum)||sum<0)throw Error('额度扣款记录异常，已保留原档');
   return sum
  };
  return [missing(a,A),missing(b,B)]
 }
 function proceeds139(l,r,q){
  // Independent exchanges deliver both packs, with one monthly bonus per tier.
  const c=q.credit89;
  if(!c?.paid139||!l.credit89||!r.credit89)return;
  const sum=(p,key)=>Object.values(p.paid139||{}).reduce((v,row)=>v+n(row[key]),0)+
    (key==='diamonds'?Object.values(p.bonus139||{}).reduce((v,x)=>v+n(x),0):0);
  for(const key of ['diamonds','yuanbao']){
   const total=sum(c,key),dx=total-sum(l.credit89,key),dy=total-sum(r.credit89,key);
   if(dx>0&&dy>0)q[key]=Math.max(n(l[key])+dx,n(r[key])+dy)
  }
 }
 function credit(a,b){
  // Keep a single card's ID and payment credentials. Opening transfers pending credit.
  const c={...(a.issued&&!b.issued?a:b)};
  // V118.1 stores whole minutes and the tail separately. Keep complete
  // durations per mode, never splice an older 59s onto a newer 1m01s.
  const duration=(p,k)=>n(p.earned?.[k])*60000+n(p.remainders?.[k]);
  const keys=new Set([a,b].flatMap(p=>[...Object.keys(p.earned||{}),...Object.keys(p.remainders||{})]));
  c.earned={};c.remainders={};
  for(const k of keys){
   if(['__proto__','constructor','prototype'].includes(k))continue;
   const ms=max(duration(a,k),duration(b,k));
   if(ms>=60000||own(a.earned||{},k)||own(b.earned||{},k))c.earned[k]=Math.floor(ms/60000);
   if(ms%60000||own(a.remainders||{},k)||own(b.remainders||{},k))c.remainders[k]=ms%60000
  }
  const rates=root.Credit89?.config?.rates;
  const carry=p=>Number.isSafeInteger(p.timeFraction)&&p.timeFraction>=0&&p.timeFraction<60000?p.timeFraction:
    Object.entries(p.remainders||{}).reduce((v,[k,t])=>v+n(t)*n(rates?.[k]),0);
  const units=p=>(n(p.balance)+n(p.pending))*60000+carry(p);
  const [da,db]=accounts139(a,b,c);
  const x=units(a)-da*60000,y=units(b)-db*60000;
  let chosen=Math.max(x,y);
  // A stale copy with no new receipts may contribute new play time, but
  // cannot restore a higher unsubstantiated opening balance.
  function ceiling(p,other,value){
   if(!rates)return Infinity;
   let extra=0;
   for(const k of keys)if(own(rates,k))extra+=Math.max(0,duration(other,k)-duration(p,k))*rates[k];
   const seen=new Set(list(p.ledger).map(str));
   for(const row of list(other.ledger)){
    if(row?.amount>0&&!seen.has(str(row))&&!String(row.label).startsWith('免费开卡'))extra+=row.amount*60000
   }
   return value+extra
  }
  const checkDiff=(p,t)=>Object.keys(p.checked139||{}).some(k=>!own(t.checked139||{},k));
  if((da>0&&!db)||checkDiff(b,a))chosen=Math.min(chosen,ceiling(b,a,y));
  if((db>0&&!da)||checkDiff(a,b))chosen=Math.min(chosen,ceiling(a,b,x));
  if(!Number.isSafeInteger(chosen)||chosen<0)throw Error('两端累计扣款超出可用额度，已暂停合并并保留原档');
  const amount=Math.floor(chosen/60000);
  if(rates||a.timeFraction!=null||b.timeFraction!=null)c.timeFraction=chosen%60000;
  c.balance=c.issued?amount:0;c.pending=c.issued?0:amount;
  c.skins=unique(b.skins,a.skins);
  c.first=map(a.first||{},b.first||{},(x,y)=>String(x)>String(y)?x:y);
  c.ledger=history(b.ledger,a.ledger,80);c.revision=max(a.revision,b.revision);
  return c
 }
 const collection=new Set(['unlockedIds','favHeroIds','bgPref.galleryStars','lessons119','manual119','checkout119','school119','schoolGrids119','guide89','retired96','reverted95','journey67.day.heroes','journey67.day.modes','pavilion67.stamps','pavilion67.wardrobe.owned','twins83.book109.found','twins83.book109.masters','bag.protected','bag.favs','bag.favorites','bag.locks','bag.locked','bag.seen','bag.fav','bag.discovered']);
 const logs={scroll821:80,'wishes.history':24,'twins83.book109.runs':12,'odd891.history':60,'shanhai.history':24,'market99.log':40};
 const highest=new Set(['yuanbao','diamonds','deposit','reputation','reputationTotalEarned','gachaPity','gachaHeroHits','gachaTotal','matchesPlayedToday','gachaUsedToday','gemWins81','tickets813','daily82','lastFinanceSettleTs','orders86.rev']);
 const rich=/^(?:bag\.(items|buffs)|estates|holdings|honor85|repProjects|achievements|stats|mail81|pvGifts90|stars81|foils81|victory821|events|pavilion67\.stats|pavilion67\.wardrobeRecord|court70\.stats|draw89|club82|journey67|wishes|twins83|arc104|tales110|market99\.(stock|bin|earned)|seals96|shan113\.medals|shanhai\.seen|shanhai\.best|shanhai\.clears|bag\.totalOpened|voyage110)(\.|$)/;
 const tide139=(()=>{
  'use strict';
  const ids = [1055,1021,1161,1048,1026,1130,1002,1011,1062,1078,1151,1030,1168,1003,1039,1071,1112,1054,1070,1089];
  const prices = [0,0,120,180,480,360,480,180,240,360,240,180,480,240,360,480,180,240,480,240];
  const cap = 101, treeCap = 40, masterCap = 20, specAt = 3;
  const branches = [
    {name:'破军',desc:'提高威力。每升 5 阶，对首领的伤害再加 2%。'},
    {name:'固垒',desc:'增加生命和减伤，每 25 杀回血，间隔 1.5 秒。'},
    {name:'灵枢',desc:'强化技能伤害，缩短闪身冷却，每 25 杀充能，间隔 1.5 秒。'}
  ];
  const specs = [
    {name:'追猎',desc:'基础威力加成提高 10 个百分点，首领伤害加成提高 12 个百分点。'},
    {name:'回春',desc:'基础生命加成提高 10 个百分点，每 25 杀额外回复 2% 生命，间隔 1.5 秒。'}
  ];
  const valid = i => Number.isInteger(i) && i >= 0 && i < ids.length;
  const branch = j => Number.isInteger(j) && j >= 0 && j < branches.length;
  const nat = (x,max=Number.MAX_SAFE_INTEGER) => Number.isFinite(x) ? Math.min(max,Math.max(0,Math.floor(x))) : 0;
  const array = value => Array.isArray(value) ? value : [];
  const price = i => valid(i) ? prices[i] : 0;
  // 第一级起每级需要 40、50、60……经验。满级后保留累计熟练和经验的上限。
  const threshold = level => (level-1)*(40+5*(level-2));
  function progress(xp,limit) {
    const level = Math.min(limit,1+Math.floor((Math.sqrt(1225+20*xp)-35)/10));
    return {level,into:xp-threshold(level),need:level===limit?0:40+10*(level-1)};
  }
  function normalize(raw) {
    const xp = nat(raw?.xp,threshold(cap));
    let available = progress(xp,cap).level-1;
    const tree = branches.map((_,j)=>{
      const n = nat(raw?.tree?.[j],Math.min(treeCap,available));
      available -= n;
      return n;
    });
    const heroes = ids.map((_,i)=>{
      const h = raw?.heroes?.[i];
      const owned = i < 2 || h?.owned === true;
      const xp = owned ? nat(h?.xp,threshold(masterCap)) : 0;
      const spec = xp >= threshold(specAt) && (h?.spec===1 || h?.spec===2) ? h.spec : 0;
      return {owned,xp,spec,partner:owned&&valid(h?.partner)&&h.partner!==i&&(h.partner<2||raw?.heroes?.[h.partner]?.owned===true)&&raw.xp>=40?h.partner:-1,paid:owned&&h?.paid===prices[i]?prices[i]:0};
    });
    const receipts = array(raw?.receipts).slice(-256).filter(x=>Number.isSafeInteger(x)&&x>0);
    return {v:1,rev:nat(raw?.rev),xp,coins:nat(raw?.coins),tree,heroes,receipts};
  }
  function read(profile,starterIds=[]) {
    const tide = profile?.twins83;
    const raw = tide?.growth139;
    const g = normalize(raw);
    if(raw && typeof raw==='object' && Array.isArray(raw.heroes))return g;
    // 仅首迁保留老档。主模式初始名单中，二十人只有 1161 属于赠将。
    const starter = new Set([1161,...array(starterIds).map(Number)]);
    const main = new Set(array(profile?.unlockedIds).map(Number));
    const unlock = i => {if(valid(i))g.heroes[i].owned=true};
    ids.forEach((id,i)=>{if(main.has(id) && !starter.has(id))unlock(i)});
    for(const p of array(tide?.relay100?.pages))unlock(p?.fighter);
    for(const i of array(tide?.book109?.masters))unlock(i);
    for(const record of array(tide?.book109?.runs))unlock(record?.hero);
    for(const [key,value] of Object.entries(profile?.honor85||{})){
      const hit = /^v85_tide[012]_(\d{1,2})_(\d{1,2})$/.exec(key);
      if(hit && +value>0)unlock(+hit[1]);
    }
    return g;
  }
  const cost = (g,j) => !branch(j)||g.tree[j]>=treeCap ? 0 : 20+4*g.tree[j];
  const refund = g => g.tree.reduce((total,ranks)=>total+ranks*(20+2*(ranks-1)),0);
  function stats(g,i) {
    const h = g.heroes[i] || {xp:0,spec:0,owned:false};
    const {level,into,need} = progress(g.xp,cap);
    const m = progress(h.xp,masterCap);
    const [a,d,s] = g.tree;
    const spent = a+d+s;
    const l = level-1, skill = m.level-1;
    const hunt = h.spec===1, spring = h.spec===2;
    // 整数千分位计算。开局几级的收益更高，首败即可感到下一局的差别。
    const power = (1000+14*l+20*Math.min(10,l)+20*a+30*Math.min(5,a)+20*skill+(hunt?100:0))/1000;
    const hp = (1000+9*l+11*Math.min(10,l)+9*d+21*Math.min(5,d)+5*skill+(spring?100:0))/1000;
    return {
      level,into,need,mastery:m.level,mInto:m.into,mNeed:m.need,
      points:l-spent,spent,hp,power,armor:(1000-4*d)/1000,
      skill:(1000+8*s)/1000,boss:(100+2*Math.floor(a/5)+(hunt?12:0))/100,
      heal:((d>0?10+5*Math.floor(d/10):0)+(spring?20:0))/1000,
      charge:s ? 4+Math.floor(s/5) : 0,dash:(1000-5*s)/1000,
      price:price(i),owned:h.owned,spec:h.spec
    };
  }
  const fail = (g,error) => ({ok:false,error,g});
  function commit(g,extra={}) {
    g.rev++;
    return {ok:true,error:'',g,...extra};
  }
  function buy(g,i,yuanbao) {
    if(!valid(i))return fail(g,'未知武将');
    if(g.heroes[i].owned)return fail(g,'已永久解锁，无需重复购买');
    if(!Number.isFinite(yuanbao)||yuanbao<prices[i])return fail(g,'元宝不足');
    const next = normalize(g);
    next.heroes[i].owned=true;
    next.heroes[i].paid=prices[i];
    return commit(next,{price:prices[i],yuanbao:yuanbao-prices[i]});
  }
  function plan(g,j,count=1) {
    const available=stats(g,0).points;
    const max=branch(j)?Math.min(available,treeCap-g.tree[j],nat(count,treeCap)):0;
    let ranks=0,price=0;
    for(;ranks<max;ranks++){
      const next=20+4*(g.tree[j]+ranks);
      if(price+next>g.coins)break;
      price+=next
    }
    return {ranks,price};
  }
  function train(g,j,count=1) {
    if(!branch(j))return fail(g,'未知天赋');
    if(!cost(g,j))return fail(g,'该天赋已满阶');
    if(stats(g,0).points<1)return fail(g,'历练升级后可获得天赋点');
    const {price,ranks}=plan(g,j,count);
    if(!ranks)return fail(g,'潮币不足，再战一局可获得潮币');
    const next = normalize(g);
    next.tree[j]+=ranks;
    next.coins-=price;
    return commit(next,{price,ranks});
  }
  function reset(g) {
    const coins = refund(g);
    if(!coins)return fail(g,'暂未分配天赋');
    const next = normalize(g);
    next.tree.fill(0);
    next.coins=nat(next.coins+coins);
    return commit(next,{coins});
  }
  function specialize(g,i,spec) {
    if(!valid(i)||!g.heroes[i].owned)return fail(g,'请先解锁这位武将');
    if(spec!==1&&spec!==2)return fail(g,'未知专长');
    if(stats(g,i).mastery<specAt)return fail(g,'熟练达到 3 级可选专长');
    if(g.heroes[i].spec===spec)return fail(g,'已选用此专长');
    const next = normalize(g);
    next.heroes[i].spec=spec;
    return commit(next);
  }
  function partner(g,i,j){
    if(!valid(i)||!g.heroes[i].owned)return fail(g,'请先招募出战武将');
    if(stats(g,i).level<2)return fail(g,'队伍历练 2 级开放合招');
    if(j!==-1&&(!valid(j)||i===j||!g.heroes[j].owned))return fail(g,'请选择另一位已招募的武将');
    if(g.heroes[i].partner===j)return fail(g,'援将未改变');
    const next=normalize(g);
    next.heroes[i].partner=j;
    return commit(next)
  }
  function settle(g,i,run,options={}) {
    if(!run||run.lab89)return fail(g,'掌印试炼不计入历练');
    if(!valid(i)||!g.heroes[i].owned)return fail(g,'尚未解锁此武将');
    const stamp = run.stamp89;
    if(!Number.isSafeInteger(stamp)||stamp<1)return fail(g,'缺少战局编号');
    if(g.receipts.includes(stamp))return fail(g,'本局历练已结算');
    const seconds = nat(run.t,900), kills = nat(run.kills,2400), bosses = nat(run.bosses,30);
    const win = options.win===true && !options.exit;
    const endless = options.mode===2 && bosses>=1;
    if(options.exit&&!endless)return fail(g,'主动撤退不计历练，无尽击败首领后可撤离结算');
    const active = run.moveSeconds>=1 || [run.dashes,run.casts88,run.usage99,run.ult].some(x=>x>0);
    if(!win&&!endless&&!(active && ((seconds>=8&&kills>=3)||(seconds>=15&&kills>=1)))){
      return fail(g,'移动至少 1 秒或操作招式，生存 8 秒击败 3 敌，或生存 15 秒击败 1 敌即可获历练');
    }
    const first = win&&options.first===true, bonus = win&&options.bonus===true;
    const volume = nat(options.volume,19);
    const effort = Math.floor(Math.min(kills,600,seconds*10)/6)+Math.floor(seconds/5)+bosses*12;
    const base = win?90:endless?65:40;
    const gain = Math.floor((base+effort)*(100+volume*4)/100);
    const next = normalize(g);
    const h = next.heroes[i];
    next.xp = Math.min(threshold(cap),next.xp+gain+(first?50:0)+(bonus?35:0));
    next.coins = nat(next.coins+Math.floor(gain*.6)+(first?30:0)+(bonus?22:0));
    h.xp = Math.min(threshold(masterCap),h.xp+Math.floor(gain*.38)+(first?14:0)+(bonus?10:0));
    let assistXp=0;
    const partner=run.partner139;
    if(valid(partner)&&partner!==i&&next.heroes[partner].owned&&run.pairCount139>0){
      const helper=next.heroes[partner];
      assistXp=Math.min(threshold(masterCap)-helper.xp,60,Math.floor(gain*.06)+nat(run.pairCount139,20)*3);
      helper.xp+=assistXp
    }
    // 每次存盘都会换 token，跨刷新用同一场战局不变的开局时间去重。
    next.receipts.push(stamp);
    if(next.receipts.length>256)next.receipts.shift();
    return commit(next,{xp:next.xp-g.xp,coins:next.coins-g.coins,mastery:h.xp-g.heroes[i].xp,
      assistXp,before:stats(g,i),after:stats(next,i),first,bonus});
  }
  // 同账号不同设备可能携带两套天赋。先还原历史获得的潮币，再减去保留的配置，只计算一次。
  function merge(a,b,preferLeft=true) {
    const l=normalize(a), r=normalize(b), keep=preferLeft?l:r, other=preferLeft?r:l;
    const xp=Math.max(l.xp,r.xp);
    const coins=Math.max(l.coins+refund(l),r.coins+refund(r))-refund(keep);
    const heroes=keep.heroes.map((h,i)=>{
      const q=other.heroes[i];
      return {owned:h.owned||q.owned,partner:h.owned?h.partner:q.partner,paid:h.paid||q.paid||0,xp:Math.max(h.xp,q.xp),spec:h.spec||q.spec};
    });
    const receipts=Array.from(new Set([...l.receipts,...r.receipts])).sort((x,y)=>x-y);
    return normalize({...keep,xp,coins,heroes,receipts,rev:Math.max(l.rev,r.rev)});
  }
  function mergeRoad(l,r) {
    const road={};
    for(let c=0;c<20;c++){
      if(!l?.[c]&&!r?.[c])continue;
      const a=l?.[c]||{}, b=r?.[c]||{}, times={}, seals={}, stars={};
      for(const item of [a,b]){
        for(const [k,x] of Object.entries(item.times||{}))if(/^(0|[1-9]\d{0,2})$/.test(k)&&+k<540&&Number.isFinite(x)&&x>0)times[k]=Math.min(x,times[k]??Infinity);
        for(const [k,x] of Object.entries(item.seals||{}))if(/^(0|[1-9]\d?)$/.test(k)&&+k<30)seals[k]=(seals[k]||0)|(nat(x)&15);
        for(const k of Object.keys(item.stars||{}))if(item.stars[k]&&/^(q([0-9]|[1-9]\d|[1-4]\d\d|5[0-3]\d)|s([0-9]|[12]\d)-[0-3])$/.test(k))stars[k]=true;
      }
      road[c]={stage:Math.max(nat(a.stage,30),nat(b.stage,30)),times,seals,stars};
    }
    return road;
  }
  // 共同存档后的两份副本都改变元宝时，扣回各自缺少的新增招募费用。同一角色只计一次。
  function syncBalance(base,l,r,normal) {
    if(!base||![base.yuanbao,l.yuanbao,r.yuanbao,normal].every(Number.isSafeInteger))return normal;
    const p=base.twins83?.growth139, a=l.twins83?.growth139, b=r.twins83?.growth139;
    if(!p||!a||!b)return normal;
    let x=0,y=0;
    for(let i=2;i<ids.length;i++){
      if(p.heroes?.[i]?.owned)continue;
      const left=a.heroes?.[i],right=b.heroes?.[i];
      if(left?.owned&&!right?.owned&&left.paid===prices[i])y+=prices[i];
      if(right?.owned&&!left?.owned&&right.paid===prices[i])x+=prices[i];
    }
    if(!x&&!y)return normal;
    const adjusted=Math.min(normal,Math.max(l.yuanbao-x,r.yuanbao-y));
    if(adjusted<0)throw Error('两端分别招募的角色超出元宝余额，请保留其中一个存档');
    return adjusted;
  }
  const api = {plan,partner,merge,mergeRoad,syncBalance,ids,cap,treeCap,masterCap,specAt,branches,specs,price,cost,refund,read,stats,buy,train,reset,specialize,settle};

  return api
 })();
 if(typeof window!=='undefined')root.TideGrowth139=tide139;
 function progress(o,l,r,path,hasBase,preferLocal){
  if(eq(l,r))return r;
  if(hasBase){
   if(eq(o,l))return r;
   if(eq(o,r))return l
  }
  if(l==null||r==null)return r??l;
  const pick=preferLocal?l:r;
  if(collection.has(path))return unique(r,l,path==='unlockedIds'||path==='favHeroIds'?String:str);
  if(own(logs,path))return history(r,l,logs[path]);
  // Oldest clients saved a boolean, later ones a claim date. Preserve the
  // date as evidence even if the other offline copy has an explicit false.
  if(/^mail81\..+\.(claimed|plus1125)$/.test(path)){
   if(!l||!r)return l||r;
   if(typeof l==='string'||typeof r==='string')return typeof l!=='string'?r:typeof r!=='string'?l:l>r?l:r;
   return l===true||r===true?true:pick
  }
  if(path==='credit89')return credit(l,r);
  if(path==='modes119.edge')return edge(l,r);
  if(path==='modes119.lantern')return lantern(l,r);
  if(path==='modes119.chase')return map(l,r,(x,y)=>obj(x)&&obj(y)?{...rank(x,y,['score']),score:max(x.score,y.score),won:!!(x.won||y.won)}:y);
  if(path==='twins83.growth139')return tide139.merge(l,r,preferLocal);
  if(path==='twins83.road139')return tide139.mergeRoad(l,r);
  if(path==='twins83.last139'||path==='twins83.seal139')return pick;
  if(path==='twins83.relay100.pages')return relay(l,r);
  if(path==='twins83.seals84'||path==='arc104.flags'||path==='tales110.choices')return mask(l,r);
  if(path==='twins83.records84'||path==='twins83.records89'||path==='events.arcade91.wins'||path==='tales110.best')return map(l,r,bestTime);
  if(path==='journey67.day'&&l.date!==r.date)return String(l.date||'')>String(r.date||'')?l:r;
  if(path==='tales110.week'&&l.key!==r.key)return l.key>r.key?l:r;
  if(/^pokerDay821\.[^.]+$/.test(path)&&l.date!==r.date)return l.date>r.date?l:r;
  if(path==='wishes.edge'||path==='seals96.used'||/^tales110\.(?:week\.)?(?:paid|finals)$/.test(path))return l|r;
  if(path==='league95'&&l.week!==r.week){
   const key=v=>String(v.week||'').split('-').reduce((s,n)=>s*100+(Number(n)||0),0);
   return key(l)>key(r)?l:r
  }
  if(path==='league95.mask'||path==='cross96.mask')return l|r;
  if(path==='bgPref.galleryRecent')return unique(pick,preferLocal?r:l).slice(0,32);
  if(path==='bgPref.randomMode')return pick;
  if(path==='cinema109.stills')return unique(r,l).slice(0,24);
  if(path==='cinema109.record'||path==='shan113.rev'||path==='shan113.seals')return max(l,r);
  if(path==='voyage110.today'){
   if(l.date!==r.date)return String(l.date||'')>String(r.date||'')?l:r;
   return n(l.won)>n(r.won)||n(l.won)===n(r.won)&&list(l.picks).length>list(r.picks).length?l:r
  }
  if(path==='voyage110.pins')return unique(r,l).slice(0,60);
  if(path==='voyage110.skyBest')return map(l,r,bestTime);
  if(/^voyage110\.(runs|skies)\./.test(path))return pick;
  if(path==='shan113.cards'||/^shanhai\.seen\./.test(path))return unique(r,l);
  if(path==='shanhai.memories')return unique(r,l,v=>v.signature||str(v)).slice(0,6);
  if(path==='shan113.slots')return Array.from({length:Math.max(l.length,r.length)},(_,i)=>{
   const a=l[i],b=r[i];if(!a||!b)return a||b||null;
   const round=x=>n(x.lines?.[x.active]?.turn??x.turn??x.season);
   return round(a)===round(b)?pick[i]:round(a)>round(b)?a:b
  });
  if(path==='shanhai.run')return rank(l,r,['act','depth','chapter','floor','step','stage','turn']);
  if(path==='finance.loan')return rank(l,r,['principal','borrowedAt']);
  if(path==='finance.fixedDeposits'||path==='finance.limitOrders'||path==='market99.orders'){
   // An identical contract may occur more than once. Match by stable IDs, otherwise by full row.
   const key=v=>v?.id!=null?'id:'+v.id:str(v),seen=new Map(),a=new Map(),result=[...r];
   for(const v of r)seen.set(key(v),(seen.get(key(v))||0)+1);
   for(const v of l){const k=key(v);a.set(k,1+(a.get(k)||0));if(a.get(k)>(seen.get(k)||0))result.push(v)}
   return result
  }
  if(/^(holdings|finance\.shorts|finance\.funds)\.[^.]+$/.test(path))return rank(l,r,['qty','shares','margin']);
  if(path==='finance.network101'||path==='finance.guild97'||path==='adminMode'||path==='orders86.active'||path==='arc104.active'||path==='decks81'||path==='twins83.book109.daily'||path==='bag.active'||/^events\.(arcade91|expeditions)\.runs\.[^.]+$/.test(path))return pick;
  if(Array.isArray(l)&&Array.isArray(r)){
   if(/(?:^|\.)(owned|badges|heroes|completed|unlocked|found|collected|learned|cleared|achieved|discovered|favorites|stamps|mastered|revealed|colours|banners|costumes|skins|trophies|books)$/.test(path)&&[...l,...r].every(v=>typeof v==='string'||typeof v==='number'))return unique(r,l);
   return pick
  }
  if(obj(l)&&obj(r)){
   const out={};
   for(const k of new Set([...Object.keys(r),...Object.keys(l)])){
    if(['__proto__','constructor','prototype'].includes(k))throw Error('异常存档字段');
    const v=progress(o?.[k],l[k],r[k],path?path+'.'+k:k,hasBase,preferLocal);
    if(v!==undefined)out[k]=v
   }
   return out
  }
  if(typeof l==='boolean'&&typeof r==='boolean'&&!/(options|settings|sound|hints|auto|adminMode)/i.test(path))return l||r;
  if(typeof l==='number'&&typeof r==='number'&&(highest.has(path)||rich.test(path)))return Math.max(l,r);
  return pick
 }
 function combine(base,local,cloud){
  const id=cloud?.pid96;
  if(!/^[1-9]\d{15}$/.test(id)||typeof id!=='string'||local?.pid96!==id||base&&base.pid96!==id)throw Error('玩家 ID 不同，已阻止自动合并');
  const l=local.profile,r=cloud.profile;
  if(!obj(l)||!obj(r)||!Array.isArray(l.unlockedIds)||!Array.isArray(r.unlockedIds))throw Error('缺少可合并的完整进度');
  const p=progress(base?.profile,l,r,'',!!base,n(local.ts)>n(cloud.ts));
  const advanced=num(l.level)===num(r.level)?num(l.exp)>num(r.exp)?l:r:num(l.level)>num(r.level)?l:r;
  const result={...cloud,profile:{...p,level:advanced.level??1,exp:advanced.exp??0},ts:Math.max(n(cloud.ts),n(local.ts))};
  const q=result.profile;
  proceeds139(l,r,q);
  if(base&&l.twins83?.growth139&&r.twins83?.growth139)q.yuanbao=tide139.syncBalance(base.profile,l,r,q.yuanbao);
  if(l.saga129||r.saga129)q.saga129=map(l.saga129,r.saga129,max);
  q.unlockedIds=unique(r.unlockedIds,l.unlockedIds,String);
  if(l.prestigePass||r.prestigePass)q.prestigePass=unique(r.prestigePass,l.prestigePass).filter(Number.isSafeInteger);
  for(const k of ['school119','schoolGrids119','lessons119','manual119','checkout119','guide89','retired96','reverted95'])if(l[k]||r[k])q[k]=unique(r[k],l[k]);
  const scholar=root.WssScholar119||(typeof module!=='undefined'&&require('./scholar119.js'));
  scholar.reconcile(q,base?.profile,l,r);
  if(q.united95)q.united95=Object.fromEntries(Object.entries(q.united95).filter(([,receipt])=>!q.reverted95?.includes(receipt)));
  if(q.stats&&l.stats&&r.stats)q.stats={...q.stats,matches:Math.max(n(q.stats.matches),n(q.stats.wins)+n(q.stats.losses))};
  for(const k of ['gachaDate','gachaUsedToday','matchesPlayedToday'])if(l.gachaDate&&r.gachaDate&&l.gachaDate!==r.gachaDate)q[k]=l.gachaDate>r.gachaDate?l[k]:r[k];
  if(l.wishes&&r.wishes&&l.wishes.day!==r.wishes.day){
   const fresh=l.wishes.day>r.wishes.day?l.wishes:r.wishes;
   q.wishes={...q.wishes};
   for(const k of ['day','wins','loss','bonus','salvaged'])q.wishes[k]=fresh[k]
  }
  result.matches=history(cloud.matches,local.matches,100);
  result.plays=history(cloud.plays,local.plays,300);
  const a=local.star93,b=cloud.star93,o=base?.star93;
  result.star93=eq(a,b)||base&&eq(o,a)?b:base&&eq(o,b)?a:star(a,b);
  return result
 }
 // Only suggest a correction when the two encrypted originals prove a
 // missing charge, the merged statement still contains it and the old
 // maximum accounts for the entire excess. Never infer debt from age.
 function review139(a,b,current){
  if(!a?.issued||!b?.issued||!current?.issued||a.number!==b.number||current.number!==a.number)return;
  if(a.paid139||b.paid139||current.paid139)return;
  const repaired=credit(a,b),high=Math.max(a.balance,b.balance),delta=high-repaired.balance;
  if(!(delta>0&&current.balance>=high))return;
  const left=legacy139(a),right=legacy139(b),now=legacy139(current);
  const ids=Object.keys(repaired.legacy139||{}).filter(k=>!own(left,k)||!own(right,k));
  if(!ids.length||ids.some(k=>!own(now,k)||own(current.checked139||{},k)))return;
  if(ids.reduce((s,k)=>s+now[k],0)!==delta)return;
  if(Object.keys(now).some(k=>!own(repaired.legacy139,k)))return;
  return {delta,checked139:{...current.checked139,...Object.fromEntries(ids.map(k=>[k,now[k]]))}}
 }
 const api={combine,review139};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WssUnion119=api
})(globalThis);
