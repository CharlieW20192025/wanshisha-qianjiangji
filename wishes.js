/* 心愿簿。进度和实物写入同一份玩家档案。结算只推进进度，确认领取才改变库存。 */
window.Wishes=(()=>{
'use strict';
const tiers=['fine','rare','epic','legendary','mythic','prestige'];
const grades=['凡品','精良','史诗','传说','神话','至臻'];
const halls={
 main:['常规战场',6],trial:['十境战局',7],crane:['鹤引三境',7],ink:['一纸风云',5],
 tide:['鹤影潮生',8],star:['星际塔防',8],poker:['扑克馆',3],festival:['万史历',6],
 arcade:['千戏馆',2],relay:['追鹤令',4],chase:['双城追逐',4],sky:['星轨解谜',2],guild:['商会委托',6]
};
const shan=document.getElementById('gate-shan113');
if(shan)halls.shan=['万史山河',7];
const cats={badge:'奇物与军令',hand:'起手牌',art:'潮生秘术',port:'星港蓝图',lens:'侦察',bag:'行囊道具'};
const num=x=>Number.isSafeInteger(x)&&x>0?x:0, fmt=n=>n.toLocaleString('zh-CN');
const plus=(a,b)=>{const n=num(a)+num(b);if(!Number.isSafeInteger(n))throw Error('进度已达上限');return n};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const actor=()=>String(window.__WSS_CURRENT_USER||'guest');
const owned=()=>new Set(PROFILE.unlockedIds.map(Number));
// 图鉴标价以千元宝为单位。每档分别为标价、心愿、征战日、玩法种数、每种胜场、减免百分比。
const terms=[
 [12800, 180, 3,1,6,15],
 [32800, 360, 5,2,8,14],
 [38800, 480, 7,2,12,13],
 [88800, 840,10,3,14,12],
 [108800,1080,14,3,18,11],
 [188800,1800,21,4,24,10],
 [368800,3600,35,5,32,9],
 [888800,7200,56,6,45,8],
 [938800,8400,63,7,50,7],
 [988800,9600,75,7,60,6],
 [1088800,12000,90,8,65,5]
].map(([p,wish,days,modes,wins,off],i)=>Object.freeze({
 p,wish,days,modes,wins,off,step:i+1,full:p*1000,gold:p*10*(100-off)
}));
const byPrice=new Map(terms.map(t=>[t.p,t]));
const fields=new Set(['main','trial','crane','ink','tide','star','shan']);
let priceFilter=0,invoice;
function trail(t){
 return {days:num(t?.days),on:typeof t?.on==='string'?t.on:'',wins:{...t?.wins}}
}
function registerWin(s,key,prev){
 const v=s.trail;
 if(prev<3)v.wins[key]=plus(v.wins[key],1);
 if(fields.has(key)&&v.on!==s.day){v.days++;v.on=s.day}
}
function proof(a,s){
 const t=a.terms,v=s.trail||{},wins=v.wins||{};
 const modes=Object.keys(halls).filter(k=>num(wins[k])>=t.wins).length;
 return {modes,days:num(v.days),met:num(v.days)>=t.days&&modes>=t.modes}
}
function available(a,s){
 if(!a||a.taken)return false;
 if(a.gems){
  if(DiamondShop.balance()<a.gems||num(s.long)<a.price)return false;
  return a.type==='foil'?DiamondShop.wins()>=a.wins:a.status.canBuy&&(!a.price||proof(a,s).met)
 }
 if(a.type!=='hero')return (a.p?num(s.kit):num(s.long))>=a.price;
 if(a.free)return true;
 return !!(!a.only&&a.status.canBuy&&a.terms&&num(s.long)>=a.price&&num(PROFILE.yuanbao)>=a.terms.gold&&proof(a,s).met)
}
function needText(a,s){
 if(a.status?.offer?.exclusive)return a.status.canBuy?'可支付 50 钻＋5 亿元宝':'寰宇招募 · 条件 '+a.status.cur+' / 4';
 if(a.free)return '免费可领';
 if(a.only)return '先达成赠将条件';
 const t=a.terms;
 if(!t)return '请走图鉴招募';
 const v=proof(a,s);
 if(!a.status.canBuy)return '原招募条件未完成';
 if(a.gems&&DiamondShop.balance()<a.gems)return '还差 '+(a.gems-DiamondShop.balance())+' 钻';
 if(a.gems&&!a.price)return '可付钻招募';
 if(v.days<t.days)return '还需 '+(t.days-v.days)+' 个征战日';
 if(v.modes<t.modes)return '还需 '+(t.modes-v.modes)+' 种玩法达标';
 if(num(s.long)<a.price)return '还差 '+fmt(a.price-num(s.long))+' 心愿';
 if(!a.gems&&num(PROFILE.yuanbao)<t.gold)return '还差 '+fmt(t.gold-num(PROFILE.yuanbao))+' 元宝';
 return '可折价招募'
}
const cash=n=>fmt(n)+' 元宝';
function titleCost(a){
 if(a.status?.offer?.exclusive)return '50 钻＋5 亿元宝';
 if(a.gems)return (a.price?fmt(a.price)+' 心愿 ＋ ':'')+a.gems+' 钻'+(a.type==='foil'?' · '+a.wins+' 胜':'');
 if(a.type!=='hero')return '选定 · '+(a.p?'备战 ':'心愿 ')+fmt(a.price);
 if(a.only)return a.free?'已达标 · 免费领取':'原途径赠将 · 查看条件';
 const t=a.terms;
 if(!t)return '仅限原招募方式';
 return '第 '+t.step+' 档 · '+fmt(t.wish)+' 心愿<br>'+cash(t.gold)+' · 省 '+t.off+'%'
}
function requirement(ok,left,right){
 return '<div class="wishReq '+(ok?'met':'')+'"><span>'+left+'</span><b>'+(ok?'✓ ':'')+right+'</b></div>'
}
const rules='常规、十境、三境、一纸风云、潮生、塔防'+(shan?'和山河':'')+'任一正式胜局计一个征战日。每日最多记一天，可间断。各玩法每日最多计前三胜，切换心愿保留战绩。折价招募后重新累计，原价招募和免费领取都不清空。';
function heroProgress(a,s){
 if(a?.type==='foil'&&!a.taken)return '<div class="wishQuote">'+requirement(DiamondShop.wins()>=a.wins,'有效胜场',DiamondShop.wins()+' / '+a.wins)+'<b>'+titleCost(a)+'</b><small>'+DiamondShop.remaining(a.gems)+'</small></div>';
 if(a?.type!=='hero'||a.taken)return '';
 const t=a.terms,st=a.status;
 const base='<div class="wishOrigin">'+button('detail:'+a.i,'看原条件','trace')+'<span>'+esc(st.rule.label||'图鉴条件')+' · '+(st.rule.mode==='gold'?'可直购':st.met?'已达成':fmt(st.cur)+' / '+fmt(st.target))+'</span></div>';
 if(st.offer?.exclusive)return '<div class="wishQuote">'+base+'<b>'+titleCost(a)+'</b><small>'+esc(st.condText)+'</small></div>';
 if(a.gems&&!a.price)return '<div class="wishQuote">'+base+'<b>'+a.gems+' 钻 · 不扣心愿与战绩</b><small>'+DiamondShop.remaining(a.gems)+'</small></div>';
 if(a.only)return '<div class="wishQuote">'+base+'<small>依原赠将条件免费领取。心愿无法跳过条件，不消耗征战记录。</small></div>';
 if(!t)return '<div class="wishQuote">'+base+'请到武将图鉴查看招募方式。</div>';
 const d=proof(a,s),v=s.trail.wins;
 const rows=Object.entries(halls).sort(([k],[j])=>num(v[j])-num(v[k])).map(([key,[name]])=>
   '<span class="'+(num(v[key])>=t.wins?'met':'')+'">'+name+' '+Math.min(num(v[key]),t.wins)+'/'+t.wins+'</span>').join('');
 const gold=num(PROFILE.yuanbao);
 const fee=a.gems?'<div class="wishAmount">'+titleCost(a)+'</div><small>图鉴价 '+st.offer.gems+' 钻 · 省 1 钻 · '+DiamondShop.remaining(a.gems)+'</small>':'<div class="wishBill"><strong>第 '+t.step+' 档</strong><del>'+fmt(t.full)+'</del>省 '+t.off+'%</div>'+
 '<div class="wishAmount">'+cash(t.gold)+'</div>'+
 '<small>'+(gold<t.gold?'还差 '+cash(t.gold-gold):'元宝足够')+' · 可省 '+fmt(t.full-t.gold)+'</small>';
 return '<div class="wishQuote">'+fee+base+
 requirement(d.days>=t.days,'征战日',fmt(d.days)+' / '+t.days+' 天')+
 requirement(d.modes>=t.modes,'各胜 '+t.wins+' 场',d.modes+' / '+t.modes+' 种玩法')+
 '<details class="wishRecord"><summary>查看战绩与计入规则</summary><p>'+rules+'</p><div>'+rows+'</div></details></div>'
}
function levels(){
 return '<div class="wishRateHead">'+button('rates','查看 11 档')+(priceFilter?button('catalog:hero','清除第 '+byPrice.get(priceFilter).step+' 档筛选'):'<span>先满足图鉴条件。高级招募满 2 钻可减 1 钻，寰宇绝品不折价。</span>')+'</div>'
}
function rateTable(){
 return '<div class="wishRate"><h2>武将招募 · 十一档</h2><p>点击筛选。高级招募仍需有效胜场和钻石。1 钻仅追踪，不扣心愿，满 2 钻可减 1 钻。</p>'+
 '<div class="wishRateRow"><span>档 · 原价</span><span>心愿</span><span>征战日</span><span>玩法 × 胜场</span><span>减免</span></div>'+
 terms.map(t=>{
   const exemplar=ALL_HEROES.find(h=>h.q!=='universe'&&h.p===t.p&&!STARTER_IDS.includes(h.id));
   const price=DiamondShop.hero(exemplar)?.gems;
   if(price)return button('tier:'+t.p,'<span><i>'+t.step+'</i> '+price+' 钻</span>'+(price===1?'<span>—</span><span>—</span><span>—</span><span>—</span>':'<span>'+fmt(t.wish)+'</span><span>'+t.days+' 天</span><span>'+t.modes+' × '+t.wins+'</span><span>1 钻</span>'),'wishRateRow');
   return button('tier:'+t.p,'<span><i>'+t.step+'</i> '+t.p/10+'万</span><span>'+fmt(t.wish)+'</span><span>'+t.days+' 天</span><span>'+t.modes+' × '+t.wins+'</span><span>'+t.off+'%</span>','wishRateRow')}).join('')+
 '<p>玩法 × 胜场表示需要几种玩法、每种赢几次。'+rules+'</p></div>'
}
function bill(a,s){
 if(a.gems){
  invoice={id:a.id,gold:PROFILE.yuanbao,gems:a.gems,wish:a.price,balance:DiamondShop.balance(),long:s.long};
  view='bill';cancelSearch();
  dlg.innerHTML='<header><h1>核对购买</h1>'+button('goals','‹ 返回')+button('close','关闭 ×')+'</header>'+
   '<main><section class="wishCheckout"><div class="wishTop">'+picture(a)+'<h2>'+esc(a.name)+'</h2></div>'+
   '<div class="wishAmount">'+titleCost(a)+'</div><p>'+DiamondShop.remaining(a.gems)+'</p>'+
   '<p>心愿 '+fmt(s.long)+' → '+fmt(s.long-a.price)+' · '+(a.type==='hero'&&a.price?'本轮征战进度会重置':'保留征战进度')+'</p>'+
   '<div class="wishActions">'+button('goals','取消')+button('paygem:'+a.id,a.status?.offer?.exclusive?'支付 50 钻＋5 亿元宝':'确认支付 '+a.gems+' 钻','solid')+'</div></section></main><footer role="status">'+(a.status?.offer?.exclusive?'元宝 '+fmt(PROFILE.yuanbao)+' → '+fmt(PROFILE.yuanbao-500000000)+'，确认后永久拥有。':'确认后永久拥有，元宝余额不变。')+'</footer>';
  return
 }
 const t=a.terms;
 invoice={id:a.id,p:t.p,gold:t.gold,wish:t.wish,balance:PROFILE.yuanbao};
 view='bill';cancelSearch();
 dlg.innerHTML='<header><div><small>武将招募　/　第 '+t.step+' 档</small><h1>核对招募</h1></div>'+button('goals','‹ 返回')+button('close','关闭 ×')+'</header>'+
 '<main><section class="wishCheckout"><div class="wishTop">'+picture(a)+'<div><h2>'+esc(a.name)+'</h2><p>'+esc(a.sub)+'</p></div></div>'+
 '<p>原价 '+cash(t.full)+'，本次节省 '+cash(t.full-t.gold)+'。</p><div class="wishAmount">支付 '+cash(t.gold)+'</div>'+
 '<p>元宝余额　'+fmt(PROFILE.yuanbao)+' → '+fmt(PROFILE.yuanbao-t.gold)+'</p>'+
 '<p>心愿余额　'+fmt(s.long)+' → '+fmt(s.long-t.wish)+'</p>'+
 '<p>本轮征战日与各玩法招募胜场将重置。保留剩余心愿、备战、同行天数和普通玩法累计胜场。</p>'+
 '<div class="wishActions">'+button('goals','取消')+button('hire:'+a.i,'确认支付并招募','solid')+'</div></section></main><footer role="status">确认后武将永久入列。仅从游戏存档内扣款。</footer>'
}
function renderGoals(msg){view='goals';render(msg)}
// 备战不直接出售可用于聚魂的同编号碎片或招募卡，原背包和工坊仍可照常使用。
function eligibleSupply(k,i){
 if(k==='badge'&&i>=4&&i<=7)return false;
 if(k==='bag'&&WSS_ITEMS.CATEGORIES[Math.floor(i/40)%WSS_ITEMS.CATEGORIES.length]?.id==='shard')return false;
 return true
}

function read(value=PROFILE.wishes||{}){
 if(!value||typeof value!=='object')value={};
 const day=getTodayKey(),d=value.day===day?value:{};
 return {day,trail:trail(value.trail),wins:{...d.wins},loss:num(d.loss),bonus:!!d.bonus,salvaged:num(d.salvaged),
  edge:num(value.edge),days:num(value.days),total:{...value.total},long:num(value.long),kit:num(value.kit),
  hero:value.hero||'',gear:value.gear||'',history:(Array.isArray(value.history)?value.history:[]).slice(0,24)}
}
function merge(a={},b={}){
 const x=read(a),y=read(b);
 for(const k of ['total','wins'])for(const h of Object.keys(halls))if(y[k][h])x[k][h]=plus(x[k][h],y[k][h]);
 for(const k of ['days','long','kit','loss','salvaged'])x[k]=plus(x[k],y[k]);
 // 同日期、同玩法的两份存档不能叠加招募资格。
 x.trail.days=Math.max(x.trail.days,y.trail.days);
 if(y.trail.on>x.trail.on)x.trail.on=y.trail.on;
 for(const k of Object.keys(halls))if(num(y.trail.wins[k]))x.trail.wins[k]=Math.max(num(x.trail.wins[k]),num(y.trail.wins[k]));
 x.edge|=y.edge;x.bonus=x.bonus||y.bonus||done(x);x.hero||=y.hero;x.gear||=y.gear;
 x.history=x.history.concat(y.history).sort((a,b)=>b.at-a.at).slice(0,24);
 return x
}
const counts=s=>Object.values(s.wins).map(num).filter(Boolean);
const done=s=>counts(s).length>=3||counts(s).reduce((a,b)=>a+b,0)>=5;
function entry(s,label,l,k){
 s.history.unshift({at:Date.now(),label,l,k});s.history.length=Math.min(24,s.history.length)
}
function advance(patch,label,l,k,extra){
 const s=extra||read(patch.wishes);
 if(!l&&!k)return '';
 s.long=plus(s.long,l);s.kit=plus(s.kit,k);
 entry(s,label,l,k);patch.wishes=s;
 return l===k?'心愿与备战各 +'+l:[l?'心愿 +'+l:'',k?'备战 +'+k:''].filter(Boolean).join(' · ')
}
// 双卷里只核对正式合卷的主档奖励。预演、单卷攻克、重开和支出都不推进。
function campaign(patch){
 const old=PROFILE.shan113,b=patch.shan113,today=getTodayKey();
 if(!shan||!b||patch.wishes||!old||b.rev!==old.rev+1)return '';
 const slot=b.last,prev=old.slots?.[slot]?.base,next=b.slots?.[slot]?.base;
 if(!prev||!next||prev.scenario!==next.scenario||next.turn!==prev.turn+1)return '';
 const wins=old.daily?.day===today?num(old.daily.count):0;
 const won=next.wins>prev.wins&&b.daily?.day===today&&b.daily.count===wins+1&&wins<3;
 const extra=Object.keys(b.medals||{}).filter(k=>!old.medals?.[k]&&b.medals[k]===today&&/^[0-2]-[0-6]$/.test(k))
  .reduce((n,k)=>n+[4,6,8,10,12,20,36][+k[2]],0);
 const race=next.race?.id,mark='race-'+race;
 const weekly=slot===3&&Number.isInteger(race)&&prev.race?.id===race&&next.ended&&!old.medals?.[mark]&&b.medals?.[mark]===true&&b.records?.[race]?.score>=1400;
 const msg=won?fight(patch,'shan',{owner:actor(),win:true}):'';
 return [msg,extra?'功业 · '+advance(patch,'万史山河 · 功业',extra,extra):'',
  weekly?'八季定局 · '+advance(patch,'万史山河 · 八季定局',20,20):''].filter(Boolean).join(' · ')
}
function confirmCampaign(msg){
 const p=PROFILE;
 queueMicrotask(()=>{
  if(p!==PROFILE)return;
  refresh();
  const root=document.querySelector('#shan113[open] .sm-content');
  if(!root)return showToast(msg);
  const row=document.createElement('p');row.className='sm-desc';row.setAttribute('role','status');
  row.textContent='心愿簿 · '+msg;root.prepend(row)
 })
}
// 预告和实际结算共用同一算法。预告用副本，不改变胜场或领取状态。
function winScore(s,key,r={}){
 let [name,n]=halls[key],bonus=[];
 if(key==='tide'&&r.mode===4){name='九渡';n=14+Math.min(3,num(r.heat))*3}
 if(key==='star'&&!r.endless&&r.totalWaves>=10)n+=2;
 if(key==='festival'&&r.first)n+=2;
 const prev=num(s.wins[key]);
 registerWin(s,key,prev);
 if(!counts(s).length){
  s.days++;
  if(s.days%7===0){bonus.push('七日同行');n+=20}
  else if(s.days%7===3){bonus.push('三日同行');n+=10}
 }
 s.wins[key]=prev+1;s.total[key]=plus(s.total[key],1);
 if(!prev){n+=4;bonus.push('首胜')}
 else if(prev>=3&&['poker','arcade','sky'].includes(key))n=1;
 if(!s.bonus&&done(s)){n+=10;s.bonus=true;bonus.push('今日达标')}
 return {name,n,bonus}
}
function fight(patch,key,r){
 if(!Object.hasOwn(halls,key)||r.owner!==actor()||window.__wssCanWrite81?.()===false||Credit89.stale)return '';
 const s=read(patch.wishes),today=getTodayKey();
 if(PROFILE.wishes?.day>today)return '';
 if(r.win===false){
  if(s.loss>=3)return '';
  s.loss++;
  return '惜败 · '+advance(patch,halls[key][0]+' · 惜败',1,2,s)
 }
 if(r.win!==true)return '';
 const {name,n,bonus}=winScore(s,key,r);
 const tag=bonus.join(' · '),msg=advance(patch,[name,tag].filter(Boolean).join(' · '),n,n,s);
 const a=goal(s,true),b=goal(s,false),gap=a&&!a.taken?a.price-s.long:0;
 const hit=ready(s);
 const hint=hit?(!available(a,s)?'备战可领':'征程录可兑现'):!b&&s.kit>=4&&!a?'征程录可自选物资':'';
 return [tag,msg,a?.type==='hero'&&!a.taken&&!available(a,s)?a.name+' · '+(gap>0?'心愿还差 '+fmt(gap):needText(a,s)):gap>0?a.name+' 还差 '+gap:'',hint].filter(Boolean).join(' · ')
}
// 旧档未指定目标时先积累。换目标、达成后继续玩、从别处抽到同名武将，都不损失余额。
const roster=new Map(ALL_HEROES.map(h=>[h.id,h]));
const img={hand:'bg_ev_war',art:'bg_prestige_neon',lens:'poker821',port:'orbit95',badge:'gold821',bag:'bg_ev_market',foil:'bg_winter'};
const foils=['','青玉流萤','丹霞烙印','紫微星轨'];
function lookup(id,set){
 if(typeof id!=='string'||!/^[a-z]+:\d{1,5}$/.test(id))return;
 const [type,t]=id.split(':'),i=+t;
 if(type==='hero'){
  const h=roster.get(i);if(!h||STARTER_IDS.includes(i))return;
  const q=h.q==='universe'?5:tiers.indexOf(h.q);if(q<0)return;
  const taken=set?set.has(i):PROFILE.unlockedIds.includes(i);
  const status=getHeroUnlockStatus(h),t=byPrice.get(h.p);
  const only=['ach_free','rep_free'].includes(status.rule.mode);
  const free=only&&!taken&&status.canFreeClaim;
  const gems=status.offer?.exclusive?status.offer.gems:status.offer?Math.max(1,status.offer.gems-1):0;
  return {id,type,i,h,name:h.n,gems,price:status.offer?.exclusive||only||status.offer?.gems===1?0:t?.wish||0,taken,free,only,terms:t,status,
   sub:(h.q==='universe'?'寰宇绝品':grades[q])+' · '+(FACTION_MAP[h.f]?.name||'群英')+' · '+h.hp+' 体力',desc:(h.s||[]).map(s=>s.n).join(' · ')}
 }
 if(type==='foil'&&foils[i])return {id,type,i,name:foils[i],gems:DiamondShop.foil(i).gems,wins:Math.ceil(DiamondShop.foil(i).wins/2),price:120+60*i,taken:!!PROFILE.foils81?.[i],sub:'永久 · 卡背流光',desc:['','青碧萤火沿着牌迹浮起','朱红印纹在落点绽开','金紫双星沿椭圆轨道交汇'][i]+'。心愿可将所需胜场减半，向上取整。买后在钻石阁启用。'};
 if(type==='seal'){
  const h=roster.get(i);
  if(!h||!(set?set.has(i):PROFILE.unlockedIds.includes(i)))return;
  const list=PROFILE.seals96?.heroes?.[i]?.list||[];
  const missing=WarSeal96.recipes().filter(r=>!list.includes(r.id));
  return {id,type,i,h,name:h.n+' · 战印',price:missing.length*3,missing,taken:!missing.length,
   sub:'永久学会 · 缺 '+missing.length+' 枚，每枚 3 心愿',
   desc:missing.map(r=>r.name).join('、')+'。前往武将战印任选一枚装备，保留当前搭配。'}
 }
 if(!Object.hasOwn(cats,type)||!eligibleSupply(type,i))return;
 const p=Market99.wishProduct(type,i);if(!p)return;
 const price=type==='bag'?[6,10,16,28,48,80][tiers.indexOf(WSS_ITEMS.get(p.id).q)]:Math.max(4,p.price);
 if(!price)return;
 const quality=type==='bag'?WSS_ITEMS.get(p.id).qName+' · ':'';
 return {id,type,i,p,name:p.name,price,sub:quality+cats[type]+' · '+(p.id?'收入行囊':type==='badge'?'收入战印库':'工坊携带'),desc:p.detail}
}
function goal(s,long){
 const id=long?s.hero:s.gear;
 if(!id)return;
 const a=lookup(id);return a&&!!a.p!==long?a:null
}
function ready(s){
 return [true,false].some(l=>available(goal(s,l),s))
}
function taskValue(r){
 if(r.id==='rank')return 4*Math.min(1000000,Number(r.due)||1);
 if(r.id.startsWith('g-'))return 2*Math.max(1,r.due);
 if(r.id.startsWith('b-'))return ({20:1,50:2,80:3,100:6})[r.n]||0;
 return r.k==='arrive'?1:r.extra?2:3
}
function tasks(rows){
 const n=rows.reduce((a,r)=>a+taskValue(r),0);
 return advance(PROFILE,'征程录 · 任务与晋阶',n,n)
}
const dlg=document.createElement('dialog');
dlg.id='wishbook';dlg.setAttribute('aria-label','心愿簿');document.body.append(dlg);
let shownPrice,lastSeal,owner,user,view,kind,page,query,filter,focusBack,preview;
const $=s=>dlg.querySelector(s);
const button=(action,text,style='',off=false)=>'<button type="button" data-wish="'+esc(action)+'" class="'+style+'" '+(off?'disabled':'')+'>'+text+'</button>';
function safe(){
 return owner===PROFILE&&actor()===user&&!Credit89.stale&&window.__wssCanWrite81?.()!==false
}
let lastBrief;
function refresh(){
 const el=document.getElementById('journey-wishes');if(!el)return;
 const s=PROFILE.wishes||{},target=Number(String(s.hero||'').split(':')[1]);
 const key=[s.long,s.kit,s.hero,s.gear,DiamondShop.balance(),DiamondShop.wins(),PROFILE.yuanbao,PROFILE.level,PROFILE.reputation,PROFILE.unlockedIds.length,PROFILE.foils81?.[target],PROFILE.seals96?.heroes?.[target]?.list?.length].join('|');
 if(lastBrief===key&&el.firstElementChild&&!String(s.hero||'').startsWith('hero:'))return;
 lastBrief=key;
 const a=goal(s,true),b=goal(s,false),long=num(s.long),kit=num(s.kit);
 const can=available(a,s)||available(b,s);
 el.innerHTML='<span><b>心愿簿</b>　'+(a&&!a.taken?esc(a.name)+(a.type==='hero'?' · '+esc(needText(a,s)):' '+fmt(long)+' / '+a.price):'自选名将 '+fmt(long))+'　·　'+(b?esc(b.name)+' '+fmt(kit)+' / '+b.price:'备战 '+fmt(kit))+'</span><strong>'+(can?'可兑现 ›':'选目标 ›')+'</strong>';
 document.getElementById('journey-open')?.classList.toggle('wish-ready',!!can)
}
function notice(msg){$('footer').textContent=msg}
// 另一页即使只抽卡、解锁武将或换装，也不能用过期库存兑付。
function matches(disk){
 return ['diamonds','prestigePass','wishes','unlockedIds','bag','foils81','seals96','market99','treasury113'].every(k=>
  JSON.stringify(disk[k])===JSON.stringify(PROFILE[k]))
}
function save(patch,msg){
 let current=false;
 try{
  const disk=JSON.parse(localStorage.getItem('wanshisha_profile_v3')||'{}');
  current=matches(disk)&&disk.yuanbao===PROFILE.yuanbao;
  if(current&&patch.unlockedIds)current=['level','stats','achievements','reputation','repProjects'].every(k=>JSON.stringify(disk[k])===JSON.stringify(PROFILE[k]))
 }catch{}
 if(!current||!safe()||('diamonds' in patch&&!DiamondShop.current())||!W81.persist(patch,!('diamonds' in patch))){notice('进度未变，请核对其他页面的存档或存储空间，刷新后再试。');return false}
 window.__wssScheduleAccountSync?.();refresh();
 view='goals';render(msg);return true
}
function choose(id){
 const a=lookup(id);if(!a||a.taken||!safe())return render('该目标已变更，请重新选择。');
 const s=read();s[a.p?'gear':'hero']=a.id;
 save({wishes:s},'已选「'+a.name+'」，更换目标不会扣进度。')
}
function have(a){
 if(!a?.p)return 0;
 if(a.p.id)return num(PROFILE.bag?.items?.[a.p.id]);
 if(a.type==='badge')return num(PROFILE.seals96?.stock);
 return num(PROFILE.market99?.stock?.[a.p.card?'card:'+a.p.card:a.p.key])
}
const kept=id=>!!(window.Treasury113?.locked?.(id)||PROFILE.treasury113?.kept?.includes(id));
function haveText(a){
 const id=a.p.id,h=have(a),it=id&&WSS_ITEMS.get(id);
 if(id&&kept(id))return '库存 '+fmt(h)+' · 已锁定';
 const need=it?.cat==='material'?3:it?.cat==='shard'?10:0;
 if(need)return '库存 '+fmt(h)+' · 同编号'+(h>=need?'可合成':('还差 '+(need-h)+' 件合成'));
 if(it||a.type==='badge')return '库存 '+fmt(h);
 const active=PROFILE.market99?.active?.[a.type],code=a.p.card?'card:'+a.p.card:a.p.key;
 return '库存 '+fmt(h)+(active===code?' · 已携带':active?' · 原携带保留':' · 领取后携带')
}
function batch(x,balance){
 if(!x?.p)return '';
 const max=Math.min(10,Math.floor(balance/x.price));
 const count=max>=2?'<select id="wishBatch" aria-label="备战领取数量">'+Array.from({length:max},(_,i)=>'<option value="'+(i+1)+'">× '+(i+1)+'　用 '+(i+1)*x.price+'</option>').join('')+'</select>':'';
 return '<div class="wishQty"><small>'+haveText(x)+'</small>'+count+'</div>'
}
function claim(long,id,confirm=false){
 const s=read(),a=goal(s,long),pool=long?'long':'kit';
 if(!safe()||!a||a.id!==id||!available(a,s))return renderGoals('目标、进度或账号已变更，请核对后再试。');
 if(long&&!a.free&&a.price!==shownPrice)return renderGoals('领取条件已变更，请核对最新进度后再确认。');
 if(a.gems){
  if(!confirm)return bill(a,s);
  if(view!=='bill'||invoice?.id!==a.id||invoice.gems!==a.gems||invoice.wish!==a.price||invoice.balance!==DiamondShop.balance()||invoice.long!==s.long)return renderGoals('价格或余额已变化，请重新核对。')
 }else if(a.type==='hero'&&!a.free){
  if(!confirm)return bill(a,s);
  if(view!=='bill'||invoice?.id!==a.id||invoice.p!==a.h.p||invoice.wish!==a.price||invoice.gold!==a.terms.gold||invoice.balance!==PROFILE.yuanbao)return renderGoals('价格或余额已变更，请重新核对。')
 }
 const units=long?1:Number($('#wishBatch')?.value||1);
 if(!Number.isInteger(units)||units<1||units>10||s[pool]<units*a.price)return render('请核对本次领取的份数。');
 const patch={wishes:s};
 if(a.status?.offer?.exclusive){const paid=DiamondShop.originPatch(a.h,invoice.balance,invoice.gold);if(!paid)return renderGoals('余额或招募条件变化，请重新核对。');Object.assign(patch,paid)}
 else if(a.gems){patch.diamonds=DiamondShop.balance()-a.gems;patch.source81='心愿 · '+a.name}
 let result='';
 if(a.type==='hero'){
  if(!a.free&&a.price){
   if(!a.gems)patch.yuanbao=PROFILE.yuanbao-a.terms.gold;
   s.trail={days:0,on:s.trail.on,wins:{}}
  }
  patch.unlockedIds=[...PROFILE.unlockedIds,a.i];result=shan?'永久入列，可点将出战，也能进入万史山河任职。':'永久入列，可在点将时选用。'}
 else if(a.type==='foil'){patch.foils81={...PROFILE.foils81,[a.i]:true};result='已收藏，可在钻石页切换。'}
 else if(a.type==='seal'){
  const seals=PROFILE.seals96||{},known=seals.heroes?.[a.i]||{};
  const list=[...(known.list||[]),...a.missing.map(r=>r.id)];
  patch.seals96={...seals,heroes:{...seals.heroes,[a.i]:{...known,list}}};
  result='已学会 '+a.missing.length+' 枚。前往武将战印切换。'
 }
 else {
  const out=Market99.wishDelivery(a.type,a.i,units);
  if(!out)return notice('物品已调整，请重新选择。');
  Object.assign(patch,out.patch);result=out.message
 }
 const name=a.name+(a.free?'（免费）':'')+(units>1?' ×'+units:'');
 s[pool]-=units*a.price;if(long)s.hero='';
 entry(s,(a.status?.offer?.exclusive?'购买 · '+name+' · 50 钻＋5 亿元宝':a.gems?'购买 · '+name+' · 钻石 −'+a.gems:a.type==='hero'&&!a.free?'招募 · '+name+' · 元宝 −'+fmt(a.terms.gold):'领取 · '+name),long?-a.price:0,long?0:-a.price*units);
 if(save(patch,name+' · '+result)){
  if(a.type==='seal')lastSeal=a.i;
  if(patch.bag)document.getElementById('stage-bag-dot')?.classList.remove('hidden');
  if(a.type==='hero'){HeroPrison.refresh();updateAchievementNavDot()}
  Orders86.paint();updateTopHud()
 }
}
function picture(a){
 if(a?.p?.id)return '<div class="wishInventory">'+Loot822.art(WSS_ITEMS.get(a.p.id))+'</div>';
 if(a?.p&&['art','hand','lens','port'].includes(a.type))return '<i class="wishStamp '+a.type+'"><b>'+esc(a.type==='lens'?a.name.split(' ').at(-1):a.type==='art'?a.name.split(' · ').at(-1).slice(0,2):a.type==='port'?a.name.split(' ')[1]?.slice(0,2):a.name.slice(0,2))+'</b><small>№ '+(a.i+1)+'</small></i>';
 if(a?.h)return '<img alt="" loading="lazy" src="'+esc(getHeroPortrait(a.h))+'">';
 return '<img alt="" loading="lazy" src="ink/'+(img[a?.type]||'bg_ev_expedition')+'.webp">'
}
function skills(a){
 if(a?.type!=='hero'||a.taken)return '';
 return '<details class="wishSkills"><summary>查看技能效果</summary>'+a.h.s.map(k=>
  '<p><b>'+esc(k.n)+'</b>　'+esc(k.d||PRIMITIVES[k.e]?.desc||'详见武将图鉴')+'</p>').join('')+'</details>'
}
function card(s,long){
 const a=goal(s,long),n=long?s.long:s.kit,k=long?'hero':'badge',text=long?'长愿 · 名将与收藏':'备战 · 自选物资';
 const paid=available(a,s),missing=!a||a.taken;
 if(long)shownPrice=a?.price;
 const title=a?.name||(long?'想带谁出战？':'下一局怎么打？');
 const detail=a?.taken?'已从其他途径获得。进度完整保留，可换一个目标。':a?.desc||(long?'满足图鉴条件后可抵扣元宝，或给 2 钻以上的武将减 1 钻。流光可用心愿降低胜场要求，仍需支付钻石。':'自选起手牌、潮生秘术、塔防蓝图、奇物或行囊道具。领取后可继续积累同一件。');
 return '<article class="wishGoal '+(long?'long':'kit')+'"><div class="wishTop">'+picture(a||{type:long?'hero':'port'})+'<div><small>'+text+'</small><h2>'+esc(title)+'</h2><span>'+esc(a?.sub||(long?'可搜将名、技能和阵营':'直接进入游戏库存'))+'</span></div></div><p>'+esc(detail)+'</p>'+skills(a)+heroProgress(a,s)+batch(a,n)+
 '<div class="wishN"><b>'+fmt(n)+(missing||!a.price?' 已存':' / '+fmt(a.price))+'</b><span>'+(missing?'未花费':a.only?(a.free?'符合免费条件':'原途径赠将'):paid?'已达成':n>=a.price?'心愿已满':'还差 '+fmt(a.price-n))+'</span></div><div class="wishBar"><i style="width:'+(missing?0:!a.price?(paid?100:0):Math.min(100,n*100/a.price))+'%"></i></div>'+
 '<div class="wishActions">'+button('catalog:'+k,missing?'选择目标':'换目标',missing?'solid':'')+(missing?'':button('take:'+a.id,a.gems?(paid?'核对购买':'条件未齐'):a.free?'免费领取':paid?(a.type==='hero'?'核对招募':a.type==='seal'?'领取战印':'领取奖励'):a.type==='hero'?'条件未齐':'积累中','solid',!paid))+'</div></article>'
}
function quickPlay(s){
 const kind=goal(s,false)?.type,key=({hand:'main',art:'tide',port:'star',lens:'poker'})[kind];
 if(!key||!Market99.peek(kind))return '';
 return button('play:'+key,'去'+halls[key][0],'solid')
}
function goals(s){
 const a=counts(s),w=a.reduce((x,y)=>x+y,0),n=s.days%7;
 return '<div class="wishPair">'+card(s,true)+card(s,false)+'</div>'+
 '<section class="wishToday"><div><small>今日任选一路</small><b>'+(s.bonus?'已达成 · 两项各 +10':'赢 '+Math.min(5,w)+'/5 场 或 赢遍 '+Math.min(3,a.length)+'/3 种玩法')+'</b><span>先达成一项，两个目标各推进 10</span></div>'+
 '<div><small>同行第 '+fmt(s.days)+' 天 · 无需连续</small><b>再玩 '+(n<3?3-n:7-n)+' 天　各 +'+(n<3?10:20)+'</b><span>当天首次胜利计 1 天，七天一轮</span></div></section>'+
 '<div class="wishActions wide">'+(quickPlay(s)||button('sources','去玩一局','solid'))+button('forge','万象工坊')+button('seal','武将战印')+'</div>'
}
// 鹤刃行单独存档，按同一账号的正式勋章核对。只读取本机记录，领取标志随主档走。
function edgeMedals(s){
 const vault=window.CraneVault,user=window.__WSS_CURRENT_USER;
 if(!user||!vault?.open||!vault.medals)return;
 try{
  const {d,warning}=vault.open(localStorage,user);
  if(warning||d.version!==1)return;
  const medals=vault.medals(d).slice(0,15);
  let mask=0;
  medals.forEach((m,i)=>{if(m.won&&!(s.edge&(1<<i)))mask|=1<<i});
  return {mask,medals}
 }catch{return}
}
function edgePrizes(s){
 const data=edgeMedals(s);if(!data)return '';
 const items=data.medals.filter((m,i)=>data.mask&(1<<i));
 return '<section class="wishEdge"><b>鹤刃行 · 本机勋章</b><p>每枚勋章首次获得后，心愿与备战各推进 6。'+(items.length?esc(items.map(m=>m.name).join('、')):'已领取的勋章不会重复计入。')+'</p>'+
 button('edge',items.length?'领取 '+items.length+' 枚勋章奖励':'暂无可领','solid',!items.length)+'</section>'
}
function collectEdge(){
 const s=read(),data=edgeMedals(s);
 if(!data?.mask)return render('未发现新的勋章。');
 const n=data.medals.filter((m,i)=>data.mask&(1<<i)).length;
 s.edge|=data.mask;
 const patch={},msg=advance(patch,'鹤刃行 · 勋章 ×'+n,6*n,6*n,s);
 save(patch,msg)
}
const landscapes={main:'bg_classical',trial:'bg_lol_demacia',crane:'pavilion85',ink:'bg_ev_war',tide:'bg_prestige_neon',star:'orbit95',poker:'poker821',festival:'bg_ev_expedition',arcade:'bg_ev_quiz',relay:'bg_lol_ionia',chase:'bg_lol_piltover',sky:'bg_winter',guild:'bg_ev_market',shan:'city'};
function sources(s){
 const long=goal(s,true),kit=goal(s,false);
 return edgePrizes(s)+'<p>点选玩法直接进入。显示下一胜的基础收益，已计入首胜、今日达标和同行奖励。心愿和备战各得一份。</p>'+
 '<div class="wishSources">'+Object.entries(halls).map(([key,[name]])=>{
  const w=num(s.wins[key]),capped=key==='shan'&&w>=3;
  const next={...s,wins:{...s.wins},total:{...s.total},trail:trail(s.trail)};
  const x=capped?0:winScore(next,key).n;
  next.long+=x;next.kit+=x;
  const reach=a=>!available(a,s)&&available(a,next);
  const can=[reach(long,s.long)?'心愿':'',reach(kit,s.kit)?'备战':''].filter(Boolean).join('和');
  return button('play:'+key,'<img alt="" loading="lazy" src="ink/'+landscapes[key]+'.webp"><b>'+name+'</b><em>'+(capped?'功业':'+'+x)+'</em><small>'+(can?'再赢可领'+can:(w?'今日 '+w+' 胜':'含首胜')+' · 累计 '+num(s.total[key])+' 胜')+'</small>',can?'reachable':'')
 }).join('')+'</div><p>有效惜败还可计 '+Math.max(0,3-s.loss)+' 场，心愿 +1、备战 +2。常规、十境、三境、一纸风云、潮生和星门每日共享三次。</p><p>九渡基础 14，每档难度再加 3。星门战役达 10 波再加 2，万史历首次通关再加 2。星轨已解关卡仅可完成每天首胜。扑克、千戏馆、星轨各自当日第 4 胜起每胜 +1。商会需正式出资并成功结算。'+(shan?'万史山河每天前三次合卷攻城获胜推进，初次功业另计。八季定局每周首次达到 1400 分各 +20。':'')+'任务、活跃宝箱、成就、签到和超级活动也可推进。</p>'
}
function history(s){
 return '<p>进度永久保留。领取只扣对应的一项，余额可继续用于下个目标。</p><div class="wishLog"><div><span>最近 24 笔</span><span>心愿</span><span>备战</span></div>'+
 s.history.map(x=>'<div><span><small>'+new Date(x.at).toLocaleDateString('zh-CN')+'</small>'+esc(x.label)+'</span>'+[x.l,x.k].map(n=>'<b>'+(n>0?'+':'')+(Number(n)||'—')+'</b>').join('')+'</div>').join('')+(s.history.length?'':'<p>赢下一局，或完成一项任务，就能在这里查看进度。</p>')+'</div>'
}
// 只列出玩家明确选择的闲置库存。每张/枚换 1 点长愿，每天最多 12 点。
function spare(){
 const bag=PROFILE.bag?.items||{},gpu=[0,1,2].map(i=>Draw89.item(i).id);
 return [...gpu,...Object.keys(bag).map(Number).filter(i=>i>0&&i<=WSS_ITEMS.BASE&&WSS_ITEMS.get(i)?.cat==='shard')].filter(i=>num(bag[i])&&!kept(i))
}
function recycle(s){
 const list=spare(),limit=Math.max(0,12-s.salvaged);
 return '<p>将闲置的低阶招募卡或零散碎片用于长愿。每件推进 1 点，今天还可转 '+limit+' 件。不列出已锁定的物品。只消耗下方选中的物品，确认后无法撤销。</p>'+
 (list.length&&limit?'<section class="wishSwap"><label>物品<select aria-label="选择闲置物品" id="wishItem">'+list.map(i=>'<option value="'+i+'">'+esc(WSS_ITEMS.get(i).name)+' × '+fmt(PROFILE.bag.items[i])+'　#'+i+'</option>').join('')+'</select></label><label>数量<select id="wishQty" aria-label="转入数量"></select></label></section><div id="wishConfirm"></div>':'<p>'+(limit?'行囊里暂无符合条件的物品。':'今天已转满，改日再来。')+'</p>')
}
function review(){
 const el=$('#wishItem');if(!el)return;
 const i=+el.value,n=+$('#wishQty').value;
 const it=WSS_ITEMS.get(i),before=num(PROFILE.bag?.items?.[i]);
 preview={i,n,before};
 $('#wishConfirm').innerHTML='<p>消耗「'+esc(it.name)+'」× '+n+'，库存 '+before+' → '+(before-n)+'。'+esc(it.desc)+'</p>'+button('recycle','确认消耗 · 心愿 +'+n,'solid')
}
function qty(){
 if(!$('#wishItem'))return;
 const max=Math.min(12-read().salvaged,num(PROFILE.bag.items[$('#wishItem').value]));
 $('#wishQty').innerHTML=Array.from({length:max},(_,i)=>'<option>'+(i+1)+'</option>').join('');review()
}
function recycleNow(){
 if(!preview||!safe())return;
 const {i,n,before}=preview,s=read();
 if(!spare().includes(i)||n<=0||!num(n)||n+s.salvaged>12||before!==PROFILE.bag.items[i]||n>before||i!==+$('#wishItem').value||n!==+$('#wishQty').value)return render('库存已变更，请重新选择。');
 const patch={bag:Gifts813.bagWith({[i]:-n})};
 if(before===n)delete patch.bag.items[i];
 s.salvaged+=n;advance(patch,'转入 · '+WSS_ITEMS.get(i).name+' ×'+n,n,0,s);
 save(patch,'已消耗 '+n+' 件，心愿 +'+n)
}
const labels={goals:'我的目标',sources:'玩法收益',spare:'闲置转入',history:'明细'};
function catalog(){
 if(kind==='rates')return rateTable();
 const main=['hero','foil','seal'].includes(kind);
 const choices=main?{hero:'未拥有武将',seal:'武将战印',foil:'卡背流光'}:cats;
 return '<div class="wishCats">'+Object.entries(choices).map(([k,v])=>button('catalog:'+k,v,kind===k?'on':'')).join('')+'</div>'+
 (kind==='hero'?levels():kind==='bag'||kind==='badge'?'<small>备战不出售武将碎片和招募卡。原工坊与行囊照常使用。</small>':'')+
 '<div class="wishSearch"><input type="search" id="wishSearch" placeholder="'+(kind==='hero'?'将名、技能、阵营或编号':'名称、用途或编号')+'" aria-label="搜索目标">'+
 (['hero','bag'].includes(kind)?'<select id="wishTier" aria-label="筛选品质"><option value="">全部品质</option>'+(kind==='hero'?'<option value="universe">寰宇绝品</option>':'')+tiers.map((k,i)=>'<option value="'+k+'">'+grades[i]+'</option>').join('')+'</select>':'')+
 (kind==='bag'?'<select id="wishCat" aria-label="道具分类"><option value="">全部道具</option>'+WSS_ITEMS.CATEGORIES.filter(c=>c.id!=='shard').map(c=>'<option value="'+c.id+'">'+esc(c.name)+'</option>').join('')+'</select>':'')+'</div><div id="wishResults"></div>'
}
// 分批检索，翻页只读取当前八件。每次仅保留一个大目录的索引，关闭后释放。
let searchTimer,revision=0,list=null,indexKind='',searchText=[],itemType='';
const pageSize=8;
const pause=()=>globalThis.scheduler?.yield?.()||new Promise(r=>setTimeout(r,0));
function cancelSearch(){
 clearTimeout(searchTimer);revision++;list=null
}
async function results(){
 cancelSearch();
 const id=revision,box=$('#wishResults');if(!box)return;
 const mine=owned(),q=query.trim().toLowerCase(),tokens=q.split(/\s+/).filter(Boolean);
 const direct=/^#?\d+$/.test(q)?Number(q.replace('#','')):null;
 const match=text=>tokens.every(t=>text.includes(t));
 const a=[];
 if(kind==='hero'){
  const buckets=terms.map(()=>[]);
  for(const h of ALL_HEROES){
   if(mine.has(h.id)||STARTER_IDS.includes(h.id)||priceFilter&&h.p!==priceFilter||filter&&filter!==h.q)continue;
   if(direct!=null?direct!==h.id:q&&!match([h.n,h.t,FACTION_MAP[h.f]?.name,...(h.s||[]).map(k=>k.n)].join(' ').toLowerCase()))continue;
   const t=byPrice.get(h.p);if(t)buckets[t.step-1].push('hero:'+h.id)
  }
  for(const group of buckets)a.push(...group)
 }else if(kind==='seal'){
  for(const i of mine){
   if(direct!=null&&direct!==i)continue;
   const p=lookup('seal:'+i,mine);
   if(p&&!p.taken&&(direct!=null||match((p.name+' '+p.desc).toLowerCase())))a.push(p.id)
  }
 }else if(kind==='foil'){
  for(const key of ['foil:1','foil:2','foil:3']){
   const p=lookup(key);if(!p.taken&&(direct!=null?direct===p.i:match(p.name.toLowerCase())))a.push(key)
  }
 }else{
  const n=Market99.wishCount(kind);
  if(!filter&&!itemType&&!q&&kind!=='bag'&&kind!=='badge'){list={length:n,at:i=>kind+':'+i};paintPage();return}
  if(indexKind!==kind){searchText=[];indexKind=kind}
  const ref=kind==='port'&&/^([tf])0*(\d+)$/.exec(q);
  const target=ref?(+ref[2]>=1&&+ref[2]<=10368?+ref[2]+(ref[1]==='f'?10368:0):0):direct;
  let start=performance.now();
  const begin=target===null?0:target-1,end=target===null?n:target;
  for(let i=begin;i<end&&i>=0&&i<n;i++){
   if((i&63)===0&&performance.now()-start>6){
    if(!box.hasAttribute('aria-busy')){box.setAttribute('aria-busy','true');box.innerHTML='<p>正在检索…</p>'}
    await pause();if(revision!==id||!box.isConnected)return;start=performance.now()
   }
   if(!eligibleSupply(kind,i))continue;
   if(filter&&WSS_ITEMS.quality822(i+1)!==filter)continue;
   if(itemType&&WSS_ITEMS.CATEGORIES[Math.floor(i/40)%WSS_ITEMS.CATEGORIES.length].id!==itemType)continue;
   if(target===null&&q){
    if(searchText[i]===undefined){
     const p=Market99.wishProduct(kind,i);
     searchText[i]=(p.name+' '+p.detail).toLowerCase()
    }
    if(!match(searchText[i]))continue
   }
   a.push(kind+':'+i)
  }
 }
 if(revision!==id)return;
 list=a;paintPage()
}
function paintPage(){
 const box=$('#wishResults');if(!box||!list)return;
 const mine=owned(),pages=Math.max(1,Math.ceil(list.length/pageSize));page=Math.min(Math.max(0,page),pages-1);
 const bar='<div class="wishPages"><span>'+fmt(list.length)+' 项　'+(page+1)+' / '+pages+'</span>'+button('prev','上一页','',!page)+button('next','下一页','',page===pages-1)+'</div>';
 const ids=Array.from({length:Math.min(pageSize,list.length-page*pageSize)},(_,i)=>list.at(i+page*pageSize));
 box.removeAttribute('aria-busy');
 box.innerHTML=bar+'<div class="wishList">'+ids.map(id=>{
  const x=lookup(id,mine);if(!x)return '';
  const sub=(x.p?'#'+(x.i+1)+'　':x.h?'#'+x.i+'　':'')+x.sub;
  return button('choose:'+id,picture(x)+'<div><b>'+esc(x.name)+'</b><small>'+esc(sub)+'</small><span>'+esc(x.desc)+'</span><em>'+titleCost(x)+'</em></div>')
 }).join('')+'</div>'+(list.length?'':'<p>暂无匹配。已拥有的武将和收藏不会重复列出。</p>')
}
function render(msg=''){
 cancelSearch();preview=null;invoice=null;
 const s=read(),pick=view==='catalog';
 dlg.innerHTML='<header><div><small>征程录　/　心愿 '+fmt(s.long)+'　备战 '+fmt(s.kit)+'</small><h1>'+(pick?'选择目标':'心愿簿')+'</h1></div>'+
 (pick?button('goals','‹ 返回'):'')+button('close','关闭 ×')+'</header>'+
 (pick?'':'<nav>'+Object.entries(labels).map(([k,n])=>button(k,n,k===view?'on':'')).join('')+'</nav>')+
 '<main>'+(pick?catalog():({goals,sources,spare:recycle,history})[view](s))+'</main><footer role="status"></footer>';
 if(pick&&kind!=='rates')results();
 if(view==='spare')qty();
 notice(msg||(pick?'选择目标不扣费。按目标核对钻石、元宝或心愿。':'两条进度独立积累，换目标不清零。'))
}
function open(){
 if(dlg.open)return;
 lastSeal=null;owner=PROFILE;user=actor();focusBack=document.activeElement;view='goals';render();dlg.showModal()
}
function linkHero(h){
 const target=lookup('hero:'+h.id);
 if(!target||target.taken)return;
 const el=document.createElement('button');
 el.type='button';el.className='wishLink';
 el.textContent=(PROFILE.wishes?.hero===target.id?'查看心愿':'设为心愿')+(target.gems?' · '+titleCost(target):target.only?' · 原条件赠将':target.terms?' · 第 '+target.terms.step+' 档 · '+cash(target.terms.gold):'');
 el.onclick=()=>{
  document.getElementById('hero-modal').classList.add('hidden');
  open();choose(target.id)
 };
 document.querySelector('#hero-modal-body .wss-detail-portrait')?.nextElementSibling?.append(el)
}
function linkBag(box,it,amount){
 const add=(label,run)=>{
  const el=document.createElement('button');el.type='button';el.className='wishLink';el.textContent=label;
  el.onclick=()=>{document.getElementById('btn-close-bag').click();open();run()};
  box.append(el)
 };
 if(it.id<=WSS_ITEMS.BASE){
  const a=lookup('bag:'+(it.id-1));
  if(a)add('设为备战目标 · '+a.price,()=>choose(a.id))
 }
 if(amount&&!kept(it.id)&&(it.cat==='shard'||it.lite89!=null))add('转入心愿 · 预览',()=>{
  view='spare';render();
  if($('#wishItem')&&spare().includes(it.id)){$('#wishItem').value=it.id;qty()}
 })
}
dlg.addEventListener('keydown',e=>e.stopPropagation());
dlg.onclose=()=>{if(dlg.open)return;cancelSearch();searchText=[];indexKind='';owner=null;focusBack?.focus?.({preventScroll:true})};
dlg.oninput=e=>{
 if(e.target.id!=='wishSearch')return;
 query=e.target.value;page=0;cancelSearch();
 const box=$('#wishResults');box.setAttribute('aria-busy','true');box.innerHTML='<p>正在检索…</p>';
 if(!e.isComposing)searchTimer=setTimeout(results,45)
};
dlg.addEventListener('compositionend',e=>{if(e.target.id==='wishSearch'){query=e.target.value;page=0;results()}});
dlg.onchange=e=>{
 if(!safe())return dlg.close();
 if(e.target.id==='wishCat'){itemType=e.target.value;page=0;results()}
 if(e.target.id==='wishTier'){if(priceFilter){priceFilter=0;const el=$('.wishRateHead');if(el)el.outerHTML=levels()}filter=e.target.value;page=0;results()}
 if(e.target.id==='wishItem')qty();
 if(e.target.id==='wishQty')review()
};
dlg.onclick=e=>{
 const b=e.target.closest('button[data-wish]');
 if(!b||!b.isConnected||b.disabled)return;
 const [op,k,i]=b.dataset.wish.split(':');
 if(op==='close')return dlg.close();
 if(!safe())return notice('账号或存档已经变化，请刷新游戏后再试。');
 if(Object.hasOwn(labels,op)){view=op;render();return}
 if(op==='detail'){dlg.close();WssJourney.hide();return openHeroModal(+k)}
 if(op==='paygem')return claim(true,k+':'+i,true);
 if(op==='hire')return claim(true,'hero:'+k,true);
 if(op==='rates'){kind='rates';return render()}
 if(op==='tier'){priceFilter=+k;kind='hero';page=0;query=filter=itemType='';return render()}
 if(op==='catalog'){priceFilter=0;view=op;kind=k;page=0;query=filter=itemType='';return render()}
 if(op==='next'||op==='prev'){page+=op==='next'?1:-1;$('main').scrollTop=0;paintPage();return}
 if(op==='choose')return choose(k+':'+i);
 if(op==='take')return claim(!Object.hasOwn(cats,k),k+':'+i);
 if(op==='recycle')return recycleNow();
 if(op==='edge')return collectEdge();
 if(!document.getElementById('gameover-modal').classList.contains('hidden'))return notice('请先返回大厅，再进入其他玩法。');
 dlg.close();WssJourney.hide();
 if(op==='play'&&k==='shan')return shan.click();
 if(op==='play')return k==='guild'?Guild97.open():SuperArc.play({hall:k});
 if(op==='forge')Market99.open();
 if(op==='seal')WarSeal96.open(null,lastSeal)
};
return {open,refresh,matches,tasks,taskValue,fight,advance,merge,campaign,confirmCampaign,linkHero,linkBag,close:()=>{if(dlg.open)dlg.close()}}
})();

// 寰宇绝品 · 2177
