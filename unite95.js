/* 万界狂想曲 V95 · 合并时只读取两个已验证的独立存档。汇总和预览使用同一份计算结果。 */
window.Unite95=(()=>{
'use strict';
const fail=s=>{throw Error(s)};
const copy=x=>structuredClone(x),list=x=>Array.isArray(x)?x:[], obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
function number(x){
 if(x==null)return 0;
 if(!Number.isFinite(x)||Math.abs(x)>Number.MAX_SAFE_INTEGER)fail('数值异常或超出精度上限，原账号未变更');
 return x
}
const add=(a,b)=>number(number(a)+number(b)),max=(a,b)=>Math.max(number(a),number(b));
const positive=(a,b)=>{if(number(a)<0||number(b)<0)fail('资源为负数，请先检查存档');return add(a,b)};
function join(a,b,op){
 const r={...obj(a)};for(const [k,v] of Object.entries(obj(b))){
  if(['__proto__','prototype','constructor'].includes(k))fail('不支持的存档字段');
  r[k]=Object.hasOwn(r,k)?op(r[k],v,k):copy(v)
 }return r
}
const flags=(a,b)=>join(a,b,(x,y)=>x||y),sumMap=(a,b)=>join(a,b,add),top=(a,b)=>join(a,b,max);
const unique=(a,b)=>Array.from(new Set([...list(a),...list(b)]));
function history(a,b,limit){
 const seen=new Set();return [...list(a),...list(b)].filter(x=>{
  if(!x)return false;const s=JSON.stringify(x);if(seen.has(s))return false;seen.add(s);return true
 }).sort((l,r)=>(r.ts||r.time||0)-(l.ts||l.time||0)).slice(0,limit)
}
function records(a,b){
 return join(a,b,(x,y,k)=>{
  if(typeof x==='number'&&typeof y==='number')return /^(max|best|endlessBest|longest|winStreak|streak)/i.test(k)?max(x,y):add(x,y);
  if(typeof x==='boolean')return x||y;
  if(obj(x)===x&&obj(y)===y)return records(x,y);
  return x
 })
}
function positions(a,b,n,cost){
 return join(a,b,(x,y)=>{
  const total=positive(x[n],y[n]),v={...x,[n]:total};
  v[cost]=total?number((number(x[cost])*number(x[n])+number(y[cost])*number(y[n]))/total):0;
  if(n==='qty'&&cost==='avgPrice')v.margin=positive(x.margin,y.margin);
  return v
 })
}
function star(a,b){
 if(!a||!b)return copy(a||b||null);
 const s=copy(a),spent=n=>n*(n+1)/2;
 s.stars=top(a.stars,b.stars);s.best=max(a.best,b.best);s.coins=positive(a.coins,b.coins);
 s.tech=a.tech.map((v,i)=>{s.coins=add(s.coins,spent(Math.min(v,b.tech[i])));return max(v,b.tech[i])});
 s.fav=s.fav.map((f,i)=>unique(f,b.fav[i]));
 // 另一方已配装的蓝图在新存档中仍可直接从收藏找到。
 b.deck.forEach((id,i)=>{if(a.deck[i]!==id)s.fav[+(i>=4)]=unique(s.fav[+(i>=4)],[id])});
 if(!a.run&&b.run){s.run=copy(b.run);s.run.deck=s.deck.slice()}
 if(b.frontier110){
  if(!a.frontier110)s.frontier110=copy(b.frontier110);
  else{
   const f=s.frontier110,x=a.frontier110,y=b.frontier110;
   f.stars=top(x.stars,y.stars);f.mastery=top(x.mastery,y.mastery);
   f.best=max(x.best,y.best);f.helpSeen=!!(x.helpSeen||y.helpSeen);
   f.maps=unique(x.maps,y.maps).slice(0,12);
   if(!x.run&&y.run)f.run=copy(y.run);
   f.duels??={};
   for(const [k,battle] of Object.entries(y.duels||{})){
    if(!/^[0-7]-[0-2]-[0-2]$/.test(k))continue;
    const d=f.duels[k];
    if(!d)f.duels[k]=copy(battle);
    else{
     d.games=positive(d.games,battle.games);d.wins=positive(d.wins,battle.wins);
     d.rank=Math.max(d.rank,battle.rank);
     d.best=Math.min(d.best||Infinity,battle.best||Infinity);if(!Number.isFinite(d.best))d.best=0
    }
   }
   const earned=z=>Object.values(z.stars).reduce((n,v)=>n+v,0);
   // 同一关的星章只能用于一次经典科研，已购买的科技取双方最高值。
   s.coins=Math.max(0,s.coins-(earned(x)+earned(y)-earned(f)))
  }
 }

 return s
}
function journey(a,b){
 if(!a||!b)return copy(a||b);
 const r={...a,stages:top(a.stages,b.stages),forfeitHeroes:sumMap(a.forfeitHeroes,b.forfeitHeroes)};
 for(const k of ['fullDays','dragons','crane','surrenders'])r[k]=add(a[k],b[k]);
 const x=a.day,y=b.day;
 if(!x||y?.date>x.date)r.day=y;
 else if(y&&x.date===y.date)r.day={...x,used:x.used||y.used,full:x.full||y.full,credit89:x.credit89||y.credit89,
  counts:sumMap(x.counts,y.counts),heroes:unique(x.heroes,y.heroes),modes:unique(x.modes,y.modes),paid:flags(x.paid,y.paid),boxes:flags(x.boxes,y.boxes)};
 return r
}
function experience(p,q){
 wssMigrateLevel(p);wssMigrateLevel(q);
 const total=wssExpToLevel(wssNatural(p.level))+wssNatural(p.exp)+wssExpToLevel(wssNatural(q.level))+wssNatural(q.exp);
 let lo=1n,hi=2n;while(wssExpToLevel(hi)<=total)hi*=2n;
 while(lo+1n<hi){const mid=(lo+hi)/2n;if(wssExpToLevel(mid)<=total)lo=mid;else hi=mid}
 p.level=wssPack(lo);p.exp=wssPack(total-wssExpToLevel(lo));p.levelCurve=67
}
function mergeCredit(p,q){
 if(!p.credit89&&!q.credit89)return;
 const x={...Credit89.fresh(),...p.credit89},y={...Credit89.fresh(),...q.credit89};
 // 仅沿用主账号卡号及支付验证。未开卡时新额度暂存为待领。
 const total=positive(positive(x.balance,x.pending),positive(y.balance,y.pending));
 const c={...x,balance:x.issued?total:0,pending:x.issued?0:total,first:flags(x.first,y.first),skins:unique(x.skins,y.skins),
  earned:sumMap(x.earned,y.earned),remainders:sumMap(x.remainders,y.remainders),revision:max(x.revision,y.revision)};
 for(const k of Object.keys(c.remainders))if(c.remainders[k]>=60000&&Object.hasOwn(Credit89.config.rates,k)){
  const n=Math.floor(c.remainders[k]/60000);c.remainders[k]%=60000;c.earned[k]=add(c.earned[k],n);
  const field=c.issued?'balance':'pending';c[field]=positive(c[field],n*Credit89.config.rates[k])
 }
 p.credit89=Credit89.trace(c,'账号合并',positive(y.balance,y.pending))
}
function carryIncome(bundle,now){
 const p=bundle.profile,elapsed=Math.max(0,now-number(p.lastFinanceSettleTs||now));
 if(!elapsed)return;
 const crisis=!!MACRO_REGIMES[bundle.market?.meta?.regimeIdx]?.isCrisis;
 const rate=getHourlyFinanceRate({...p,estates:p.estates||{}},crisis).totalExact;
 const hours=Math.min(24*365*2,elapsed/FINANCE_SETTLE_MS);
 p.finance||={};
 const exact=add(p.finance.accruedFrac,rate*hours),amount=Math.trunc(exact);
 p.finance.accruedFrac=exact-amount;
 if(amount>=0)p.yuanbao=positive(p.yuanbao,amount);
 else{
  p.finance.loan||={borrowedAt:now};
  p.finance.loan.principal=positive(p.finance.loan.principal,-amount)
 }
}
function combine(first,second,now=Date.now()){
 const a=copy(first),b=copy(second),p=a.profile,q=b.profile,day=getTodayKey(),d=Club82.today();
 carryIncome(a,now);carryIncome(b,now);
 const h=p.stats||{},j=q.stats||{};
 p.gemWins81=positive(p.gemWins81??h.wins,q.gemWins81??j.wins);
 for(const k of ['yuanbao','diamonds','reputation','reputationTotalEarned','deposit','gachaTotal','gachaHeroHits'])p[k]=positive(p[k],q[k]);
 for(const k of ['gachaUsedToday','matchesPlayedToday'])p[k]=add(p.gachaDate===day?p[k]:0,q.gachaDate===day?q[k]:0);
 p.gachaDate=day;p.gachaPity=max(p.gachaPity,q.gachaPity);p.daily82=max(p.daily82,q.daily82);
 for(const [k,v] of [['buy82','qty'],['thurs86','used']])if(q[k]?.day===day)p[k]={...q[k],[v]:add(p[k]?.day===day?p[k][v]:0,q[k][v])};
 p.draw89=join(p.draw89,q.draw89,(x,y)=>({...x,draws:add(x.draws,y.draws),day,today:add(x.day===day?x.today:0,y.day===day?y.today:0),progress:max(x.progress,y.progress)}));
 p.unlockedIds=unique(p.unlockedIds,q.unlockedIds);p.favHeroIds=unique(p.favHeroIds,q.favHeroIds);
 p.stats=records(h,j);p.stats.winStreak=h.winStreak||0;
 experience(p,q);
 p.achievements={...p.achievements,claimed:flags(p.achievements?.claimed,q.achievements?.claimed),forcedDone:flags(p.achievements?.forcedDone,q.achievements?.forcedDone)};
 for(const k of ['foils81','stars81'])p[k]=flags(p[k],q[k]);
 p.honor85=sumMap(p.honor85,q.honor85);p.repProjects=sumMap(p.repProjects,q.repProjects);
 p.tutorialClearedV51=!!(p.tutorialClearedV51||q.tutorialClearedV51);
 p.started86=!!(p.started86||q.started86);
 for(const k of ['mail81','pvGifts90'])p[k]=join(p[k],q[k],(x,y)=>({...y,...x,read:x.read||y.read,claimed:x.claimed||y.claimed,bonus86:x.bonus86||y.bonus86}));
 p.victory821=join(p.victory821,q.victory821,(x,y)=>x>y?x:y);
 p.pokerDay821=join(p.pokerDay821,q.pokerDay821,(x,y)=>x.date===y.date?{...x,n:add(x.n,y.n),win:x.win||y.win}:x.date>y.date?x:y);
 p.reverted95=unique(p.reverted95,q.reverted95);
 if(q.odd891){
  const u=p.odd891||{},v=q.odd891;
  const a=u.day===day?u:{},b=v.day===day?v:{};
  p.odd891={...v,...u,day,drops:sumMap(a.drops,b.drops),salvage:add(a.salvage,b.salvage),task:u.task||v.task,history:unique(u.history,v.history).slice(0,8)}
 }
 p.decks81={...q.decks81,...p.decks81};
 p.scroll821=history(p.scroll821,q.scroll821,80);
 p.journey67=journey(p.journey67,q.journey67);
 if(p.wishes||q.wishes)p.wishes=Wishes.merge(p.wishes,q.wishes);
 if(q.seals96){
  const x=p.seals96||{},y=q.seals96;
  p.seals96={...y,...x,day,used:(x.day===day?x.used:0)|(y.day===day?y.used:0),stock:positive(x.stock,y.stock),heroes:join(x.heroes,y.heroes,(u,v)=>({...v,...u,list:unique(u.list,v.list)}))}
 }
 if(p.arc104||q.arc104)p.arc104=window.SuperArc.merge(p.arc104,q.arc104);
 if(q.market99){
  const a=p.market99||{},b=q.market99;
  p.market99={day,earned:join(a.day===day?a.earned:{},b.day===day?b.earned:{},positive),
   stock:join(a.stock,b.stock,positive),bin:join(a.bin,b.bin,positive),active:{...b.active,...a.active},
   orders:[...(a.orders||[]),...(b.orders||[])],log:[...(a.log||[]),...(b.log||[])].slice(0,40)}
 }
 const x=p.bag||{},y=q.bag||{};
 p.bag={...x,starterGranted:!!(x.starterGranted||y.starterGranted),items:join(x.items,y.items,positive),buffs:sumMap(x.buffs,y.buffs),totalOpened:positive(x.totalOpened,y.totalOpened)};
 if(p.tickets813||q.tickets813){p.bag.items[Club82.id]=positive(p.bag.items[Club82.id],positive(p.tickets813,q.tickets813));delete p.tickets813}
 if(p.orders86||q.orders86)p.orders86={...p.orders86,rev:1+max(p.orders86?.rev,q.orders86?.rev)};
 const e=p.events||{},f=q.events||{};
 if(p.events||q.events){
  p.events={...f,...e,points:positive(e.points,f.points),progress:top(e.progress,f.progress)};
  for(const k of ['signedDays','milestoneClaimed','claimed'])p.events[k]=flags(e[k],f[k]);
  if(e.arcade91||f.arcade91)p.events.arcade91={wins:join(e.arcade91?.wins,f.arcade91?.wins,(x,y)=>Math.min(x,y)),runs:{...f.arcade91?.runs,...e.arcade91?.runs}}
 }
 const r=p.pavilion67||{},s=q.pavilion67||{};
 if(p.pavilion67||q.pavilion67)p.pavilion67={...s,...r,stats:records(r.stats,s.stats),stamps:unique(r.stamps,s.stamps),wardrobeRecord:records(r.wardrobeRecord,s.wardrobeRecord),
  wardrobe:{...s.wardrobe,...r.wardrobe,owned:unique(r.wardrobe?.owned,s.wardrobe?.owned)}};
 if(q.court70)p.court70={...p.court70,stats:records(p.court70?.stats,q.court70.stats)};
 const u=p.twins83||{},v=q.twins83||{};
 if(p.twins83||q.twins83){
  const t=p.twins83={...v,...u};
  if(u.book109||v.book109){
   const a=u.book109||{},b=v.book109||{};
   const j=t.book109={...b,...a,found:unique(a.found,b.found),masters:unique(a.masters,b.masters),
    best:max(a.best,b.best),bestChain:max(a.bestChain,b.bestChain),furthest112:max(a.furthest112,b.furthest112),clears:positive(a.clears,b.clears),stars:join(a.stars,b.stars,max)};
   const seen109=new Set();
   j.runs=[...list(a.runs),...list(b.runs)].filter(x=>x&&Number.isFinite(x.at)).sort((x,y)=>y.at-x.at).filter(x=>{
    const id=[x.at,x.seed,x.hero].join('-');if(seen109.has(id))return false;seen109.add(id);return true
   }).slice(0,12);
   if(b.daily&&(!a.daily||b.daily.day>a.daily.day||b.daily.day===a.daily.day&&b.daily.points>a.daily.points))j.daily=b.daily
  }
  if(u.ink112||v.ink112){
   const a=u.ink112||{},b=v.ink112||{},old=new Set();
   const db=t.ink112={...b,...a,stamps112:(a.stamps112|b.stamps112)&126,top:max(a.top,b.top),count:positive(a.count,b.count),paired:positive(a.paired,b.paired),paper:join(a.paper,b.paper,max)};
   db.days=unique(a.days,b.days).filter(Number.isSafeInteger).sort((x,y)=>y-x).slice(0,180);
   db.rows=[...list(a.rows),...list(b.rows)].filter(e=>Number.isFinite(e?.at)&&typeof e.code==='string'&&e.code.length===98).sort((x,y)=>y.at-x.at).filter(e=>!old.has(e.code)&&old.add(e.code)).slice(0,8);
   if(b.paperDay&&(!a.paperDay||b.paperDay.day>a.paperDay.day||b.paperDay.day===a.paperDay.day&&b.paperDay.stars>a.paperDay.stars))db.paperDay=b.paperDay
  }
  if(u.relay100||v.relay100){
   const all=[...(u.relay100?.pages||[]),...(v.relay100?.pages||[]).filter(x=>x.body)];
   const keys=new Set();
   t.relay100={pages:all.sort((a,b)=>b.at-a.at).filter(x=>!keys.has(x.key)&&keys.add(x.key)),seen:{...v.relay100?.seen,...u.relay100?.seen}}
  }
  for(const k of ['ink','tide'])if(u[k]||v[k])t[k]=records(u[k],v[k]);
  for(const k of ['stage','longest','best','waves84'])t[k]=max(u[k],v[k]);
  t.seals84=join(u.seals84,v.seals84,(x,y)=>x|y);
  for(const k of ['records84','records89'])t[k]=join(u[k],v[k],(x,y)=>Math.min(x,y))
 }
 p.estates=join(p.estates,q.estates,positive);
 p.holdings=positions(p.holdings,q.holdings,'qty','avgCost');
 const l=p.finance||{},m=q.finance||{};
 p.finance={...l,network101:Fin101.merge(l.network101,m.network101),guild97:Guild97.merge(l.guild97,m.guild97),shorts:positions(l.shorts,m.shorts,'qty','avgPrice'),funds:positions(l.funds,m.funds,'shares','avgNav'),
  loan:{principal:positive(l.loan?.principal,m.loan?.principal),borrowedAt:Math.max(l.loan?.borrowedAt||0,m.loan?.borrowedAt||0)},
  fixedDeposits:[...list(l.fixedDeposits),...list(m.fixedDeposits)],limitOrders:[...list(l.limitOrders),...list(m.limitOrders)],
  totalRealizedPnl:add(l.totalRealizedPnl,m.totalRealizedPnl),accruedFrac:add(l.accruedFrac,m.accruedFrac)};
 p.lastFinanceSettleTs=now;
 mergeCredit(p,q);
 // 同一天的签到与发放只计算一次。未到期的同种权益按剩余日数顺延。
 p.club82=join(p.club82,q.club82,(x,y)=>{
  if(x.end<d||y.end<d)return x.end>=y.end?x:y;
  return {...y,...x,start:Math.min(x.start,y.start),end:d+(x.end-d+1)+(y.end-d+1)-1,paid:max(x.paid,y.paid),bonus:max(x.bonus,y.bonus),boxDay:max(x.boxDay,y.boxDay)}
 });
 const refund=Credit89.refund(p.club82,d,Club82.plans);
 if(refund){
  p.yuanbao=positive(p.yuanbao,refund.gold);p.diamonds=positive(p.diamonds,refund.gems);
  Credit89.reward(p,refund.credit,'合并超期权益折算')
 }
 a.v=95;a.ts=Date.now();a.star93=star(a.star93,b.star93);a.matches=history(a.matches,b.matches,100);a.plays=history(a.plays,b.plays,300);
 return {bundle:a,refund}
}

// 资源面板只显示经过验证的账号，动态名称全部写入 textContent。
const fmt=x=>typeof x==='bigint'?x.toLocaleString('zh-CN'):number(x).toLocaleString('zh-CN',{maximumFractionDigits:3});
const count=x=>Object.keys(x||{}).length;
const total=(o,key)=>Object.values(o||{}).reduce((acc,x)=>add(acc,key?x[key]:x),0);
function columns(b){
 const p=b.profile,s=b.star93,c=p.credit89,f=p.finance;
 return [p.yuanbao,p.diamonds,p.unlockedIds.length,total(p.bag?.items),p.reputation,p.events?.points,
  positive(c?.balance,c?.pending)/1000,p.deposit,total(f?.fixedDeposits,'principal'),f?.loan?.principal,
  total(p.holdings,'qty'),total(f?.funds,'shares'),total(f?.shorts,'qty'),total(f?.shorts,'margin'),total(p.estates),list(f?.limitOrders).length,
  wssNatural(p.level),p.stats?.matches,count(p.achievements?.claimed),list(p.pavilion67?.wardrobe?.owned).length,
  count(s?.stars),s?.coins,total(s?.tech),s?.best,s?.fav?.reduce((n,f)=>n+f.length,0)].map(v=>v??0)
}
function mount(ops){
 const dlg=document.createElement('dialog');dlg.id='union95';dlg.setAttribute('aria-labelledby','unionTitle95');
 dlg.innerHTML=`<section class="u95">
  <header><div><span>万界狂想曲　/　账号管理</span><h2 id="unionTitle95">合并账号</h2></div><button type="button" id="dismiss95" aria-label="关闭合并窗口">关闭 ×</button></header>
  <div class="mode95"><button id="joinTab95" type="button">合并资源</button><button type="button" id="undoTab95">恢复合并前存档</button></div>
  <form id="verify95" autocomplete="off">
   <div class="owners95">
    <fieldset><legend>主账号 · 保留身份</legend><strong id="main95"></strong>
     <label>主账号密码<input type="password" id="keyA95" maxlength="32" autocomplete="off" required></label>
    </fieldset>
    <fieldset><legend>副账号 · 并入资源</legend><label><select id="from95" required aria-label="选择副账号"></select></label>
     <label>副账号密码<input type="password" id="keyB95" autocomplete="off" maxlength="32" required></label>
    </fieldset>
   </div>
   <div id="payRow95" hidden><label>副账号的 6 位游戏支付密码<input type="password" id="pay95" inputmode="numeric" maxlength="6" autocomplete="off"></label></div>
   <p id="what95"></p>
   <button class="primary95" type="submit" id="review95">验证并预览</button>
  </form>
  <div id="result95" hidden>
   <p id="heading95"></p>
   <div class="table95" aria-label="资源明细" tabindex="0"><table><thead><tr><th>资源</th><th>主账号</th><th>副账号</th><th>合并后</th></tr></thead><tbody></tbody></table></div>
   <p id="notice95"></p>
   <label class="consent95"><input type="checkbox" id="agree95"><span id="agreeText95"></span></label>
   <footer><button id="again95" type="button">返回核对</button><button id="commit95" class="primary95" type="button" disabled>确认合并</button></footer>
  </div>
  <div id="alert95" role="status"></div>
 </section>`;
 document.body.append(dlg);
 const el=id=>dlg.querySelector('#'+id+'95');
 let draft=null,undo=false,owner='',serial=0;
 function clear(){
  serial++;draft=null;
  for(const id of ['keyA','keyB','pay'])el(id).value='';
  el('agree').checked=false;el('commit').disabled=true;el('alert').textContent='';dlg.querySelector('tbody').replaceChildren()
 }
 function setup(mode){
  clear();undo=mode;owner=ops.current();el('main').textContent=owner;
  el('result').hidden=true;el('verify').hidden=false;el('joinTab').classList.toggle('pick95',!mode);el('undoTab').classList.toggle('pick95',mode);
  const choices=ops.list(undo),select=el('from');select.replaceChildren();
  for(const id of choices)select.add(new Option(id,id));
  if(!choices.length)select.add(new Option(undo?'暂无备份':'暂无独立副账号',''));
  el('what').textContent=!choices.length?(mode?'本机没有可恢复的合并记录。':'请先在此设备登录过两个不同账号。请先用副账号 ID 和密码登录一次，再切回主账号。'):
    mode?'将恢复上次合并前的两份独立存档。合并后新增的进度不会分到原账号，请先导出当前存档。':
    '请仅合并本人账号。合并后只留下主账号，副账号从列表移除，原账号名和编号都不能再登录。';
  select.disabled=choices.length<2;el('review').disabled=!choices.length;el('review').textContent=mode?'核对恢复范围':'验证并预览';
  function pin(){
   el('keyB').value='';el('pay').value='';
   const show=!!select.value&&ops.hasCard(select.value,mode);el('payRow').hidden=!show;el('pay').required=show
  }
  select.onchange=pin;pin();dlg.scrollTop=0
 }
 function preview(t){
  const {left,right,after,source,refund,mainId,removed}=t;
  el('heading').textContent=undo?'将恢复「'+owner+'」和「'+source+'」合并前的存档。':'「'+source+'」并入「'+owner+'」 · 仅预览，尚未写入';
  const rows=['元宝','钻石','已拥有武将','行囊物品','声望','活动积分','金库额度','活期存款','定期本金','贷款本金','持仓批数','基金份额','空仓批数','保证金','产业等级','委托单','等级','对局场次','已领成就','扑克皮肤','塔防过关','科研星章','科技等级','无尽纪录','蓝图收藏'];
  const a=columns(left),b=columns(right),c=columns(after),body=dlg.querySelector('tbody');
  dlg.querySelector('thead th:last-child').textContent=undo?'当前共有':'合并后';
  rows.forEach((name,i)=>{
   if(i>5&&!a[i]&&!b[i]&&!c[i])return;
   const tr=body.insertRow();
   for(const s of [name,fmt(a[i]),fmt(b[i]),fmt(c[i])])tr.insertCell().textContent=s;
   if(i===9)tr.className='debt95'
  });
  const box=dlg.querySelector('.table95');box.scrollTop=0;box.scrollLeft=0;
  el('notice').textContent=undo?'两端旧进度将重新独立，当前合并档另存本机。请勿再从旧设备覆盖恢复结果。':
   '保留主 ID '+mainId+'，副账号「'+source+'」及编号 '+removed+' 将移除。可滚动查看全部资源。'+(c[9]?'合并后贷款本金为 '+fmt(c[9])+'。':'')+'保留主账号昵称、卡号、行情和设置。经验相加，外观去重，钱庄结息并转入挂单。塔防星级与科技取高，重复研发返还星章。'+
   (left.profile.odd891?.task&&right.profile.odd891?.task?'双方均有接力委托，保留主账号任务。':'')+
   (left.star93?.run&&right.star93?.run?'两边都有塔防战局，将续玩主账号的一局。':'')+
   (refund?.text||'')+' 云端合并不可撤销。副账号将从所有联网设备移除。';
  el('agreeText').textContent=undo?'我确认回到合并前，之后的进度不再生效。':'我已核对资源，确认移除副账号，只保留主账号登录。';
  el('commit').textContent=undo?'恢复两份存档':'确认合并';
  el('verify').hidden=true;el('result').hidden=false;dlg.scrollTop=0
 }
 el('verify').onsubmit=async e=>{
  e.preventDefault();if(el('review').disabled)return;
  const id=++serial;el('review').disabled=true;el('alert').textContent='正在验证两个账号…';
  try{
   const t=await ops.prepare(owner,el('from').value,el('keyA').value,el('keyB').value,el('pay').value,undo);
   if(id!==serial||!dlg.open)return;
   clear();draft=t;preview(t)
  }catch(e){if(id===serial){clear();el('alert').textContent=e.message}}
  finally{if(dlg.open&&el('from').value)el('review').disabled=false}
 };
 el('agree').onchange=()=>{el('commit').disabled=!el('agree').checked||!draft};
 el('commit').onclick=async()=>{
  if(!draft||!el('agree').checked||el('commit').disabled)return;
  el('commit').disabled=true;
  try{el('commit').textContent='正在同步…';await ops.finish(draft);dlg.close()}
  catch(e){setup(undo);el('alert').textContent=e.message}
 };
 el('joinTab').onclick=()=>setup(false);el('undoTab').onclick=()=>setup(true);el('again').onclick=()=>setup(undo);
 el('dismiss').onclick=()=>dlg.close();dlg.onclose=clear;
 dlg.addEventListener('keydown',e=>e.stopPropagation());
 document.getElementById('openUnion95').onclick=()=>{
  try{ops.ready();setup(false);el('undoTab').hidden=!ops.list(true).length;dlg.showModal()}catch(e){showToast(e.message)}
 }
}
return {combine,mount,columns}
})();
