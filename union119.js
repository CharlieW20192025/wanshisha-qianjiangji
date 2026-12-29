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
  const chosen=max(units(a),units(b));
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
 const api={combine};
 if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WssUnion119=api
})(globalThis);
