/* 千帆卷 · 通商行。航迹只记录起手编号。货币、购买凭证与结算记录留在当前主账号。 */
'use strict';
(function(S){
 const units={gold:'元宝',rep:'声望',xp:'经验',pick:'点将卡',swap:'换将卡',marks:'航印'};
 const plans=[
  null,
  {name:'满舱商船',text:'开局多 52 钱，少 1 枚罗盘。',unit:'gold',cost:388,icon:37},
  {name:'观星台',text:'开局多 2 枚罗盘，少 35 钱。',unit:'rep',cost:48,icon:43},
  {name:'轻舸疾行',text:'移去一张基础攻击和一张基础防御，生命与上限各减 5。',unit:'swap',cost:1,icon:19},
  {name:'客将传艺',text:'选一名领队，以其首张专属牌替换一张基础攻击，少 35 钱。',unit:'pick',cost:1,icon:15}
 ];
 const goods=[
  {unit:'gold',qty:2400,cost:6,icon:6},{unit:'rep',qty:60,cost:5,icon:32},
  {unit:'swap',qty:1,cost:6,icon:42},{unit:'pick',qty:1,cost:12,icon:44}
 ];
 const orders=[
  ['以少胜多','打出 2 次双星合击',r=>r.stat.joint>=2],
  ['无痕','至少 2 战无伤',r=>r.stat.perfect>=2],
  ['先见','化解 2 次设伏',r=>r.stat.outread>=2],
  ['回锋','至少 3 次招架',r=>r.stat.parried>=3],
  ['取长补短','合契 1 张牌',r=>r.stat.fused>=1],
  ['孤帆','最终牌组至多 14 张',r=>r.deck.length<=14],
  ['珍藏','得到至少 4 件奇珍',r=>r.relics.length>=4],
  ['留一手','未用药剂',r=>r.stat.potions===0],
  ['百炼','击败至少 1 支精锐',r=>r.stat.elites>=1],
  ['逆风','第 5 阶或更高',r=>r.diff>=4],
  ['远洋','完成 4 章或以上',r=>S.modes[r.mode][1]>=4],
  ['险渡','第 3 阶或更高且生命不低于一半',r=>r.diff>=2&&r.hp*2>=r.max]
 ];
 function board(day=S.today()){
  const seed=S.branch(day,619,9);
  return [0,4,8].map(i=>i+S.int(seed,4))
 }
 const natural=n=>Number.isSafeInteger(n)&&n>=0?n:0;
 const planId=n=>Number.isInteger(n)&&n>=1&&n<4+S.heroes.length?Math.min(n,4):0;
 const allowed=mode=>[0,1,2,5].includes(mode);
 const name=n=>planId(n)?plans[planId(n)].name+(n>=4?' · '+S.heroes[n-4].name:''):'常规补给';
 function apply(r,n){
  if(!allowed(r.mode)||r.charter||r.supply||!planId(n))return;
  r.supply=n;
  if(n===1){r.gold+=52;r.compass--}
  else if(n===2){r.gold-=35;r.compass+=2}
  else if(n===3){
   for(const id of [0,1])r.deck.splice(r.deck.findIndex(c=>c.id===id),1);
   r.max-=5;r.hp-=5
  }else{
   r.gold-=35;
   const id=S.starterID(n-4);
   r.deck[r.deck.findIndex(c=>c.id===0)]={id};S.track(r.seen.cards,id)
  }
  S.note(r,'通商行 · '+name(n)+'　'+plans[planId(n)].text)
 }
 function state(book){
  const x=book?.trade||{},unlocked=plans.map((_,i)=>i).filter(i=>i&&Array.isArray(x.unlocked)&&x.unlocked.includes(i));
  return {seq:natural(x.seq),day:natural(x.day),marks:natural(x.marks),earned:natural(x.earned),unlocked,
   complete:Array.isArray(x.complete)?x.complete.filter(i=>Number.isInteger(i)&&!!orders[i]):[],
   log:Array.isArray(x.log)?x.log.slice(0,24):[]}
 }
 function offer(market,wallet,type,n){
  const buy=type==='plan';
  if(!Number.isInteger(n)||!['plan','goods'].includes(type))return null;
  const offer=buy?plans[n]:goods[n];if(!offer)return null;
  const {unit,cost,qty}=offer;
  const key=buy?unit:'marks',have=buy?wallet[unit]:market.marks;
  const pay=buy?{[key]:-cost}:{[unit]:qty,marks:-cost};
  const title=buy?'解锁「'+offer.name+'」':'兑换 '+qty+' '+units[unit];
  const owned=buy&&market.unlocked.includes(n);
  const error=owned?'已解锁':buy&&wallet.locked?.[unit]?'已锁定，请先在主模式行囊解锁':!Number.isSafeInteger(have)?'余额异常':have<cost?'还差 '+(cost-have)+' '+units[key]:'';
  return {type,n,seq:market.seq,pay,title,key,have,cost,error}
 }
 function prize(m,r,day=S.today()){
  if(!r||r.screen!=='result'||!r.won||!r.reported||r.testBranch||r.charter||r.practice||!r.payout||!S.modes[r.mode])return null;
  const seas=S.modes[r.mode][1],first=m.day<day;
  const met=m.day>day?[]:board(day).filter(i=>(first||!m.complete.includes(i))&&orders[i][2](r));
  const base=Math.ceil(seas*(1+r.diff/12))+(r.mode===4?1:0)+(r.reflection==='won'?2:0);
  const pay={gold:r.payout*20,rep:seas*4+r.diff,xp:seas*10+r.diff*2,marks:base+2*met.length};
  if(first){pay.pick=1;pay.swap=2}
  return {type:'win',seq:m.seq,title:S.modes[r.mode][0]+' · 第 '+(r.diff+1)+' 阶',day,first,met,pay}
 }
 function advance(m,d,receipt){
  if(!d||d.error||m.seq!==d.seq)throw Error('交易已变化，请重新选择。');
  const delta=d.pay.marks||0,next={...m,seq:m.seq+1,marks:m.marks+delta,earned:m.earned+Math.max(0,delta)};
  if(!Number.isSafeInteger(next.marks)||next.marks<0||!Number.isSafeInteger(next.seq))throw Error('航印余额异常。');
  if(d.type==='plan')next.unlocked=[...m.unlocked,d.n];
  if(d.type==='win'&&d.day>=m.day){
   next.day=d.day;next.complete=[...(d.first?[]:m.complete),...d.met]
  }
  next.log=[receipt,...m.log].slice(0,24);
  return next
 }
 // W81 writes PROFILE and the game save in a single operation. All balance changes are built on detached data.
 const key='wanshisha_profile_v3';
 const identity=()=>String(window.__WSS_CURRENT_USER||'');
 function wallet(p){
  const a=Seals86.id(0),b=Seals86.id(1),lock=id=>!!window.Treasury113?.locked?.(id,p);
  return {gold:Number(p.yuanbao??0),rep:Number(p.reputation??0),pick:Number(p.bag?.items?.[a]??0),swap:Number(p.bag?.items?.[b]??0),locked:{pick:lock(a),swap:lock(b)}}
 }
 function sameAccountData(saved,p){
  if(!saved)return !state(p.shanhai).seq;
  if(state(saved.shanhai).seq!==state(p.shanhai).seq)return false;
  if((saved.credit89?.revision||0)!==(p.credit89?.revision||0))return false;
  if(JSON.stringify(wallet(saved))!==JSON.stringify(wallet(p)))return false;
  return ['level','exp','reputationTotalEarned'].every(k=>String(saved[k]??(k==='level'?1:0))===String(p[k]??(k==='level'?1:0)))
 }
 function add(old,n){
  const a=Number(old??0),v=a+n;
  if(!Number.isSafeInteger(a)||a<0||v<0||!Number.isSafeInteger(v))throw Error('余额不足或已达上限，未能结算。');
  return v
 }
 function resources(p,d){
  const patch={},pay={...d.pay};
  if(pay.gold)patch.yuanbao=add(p.yuanbao,pay.gold);
  if(pay.rep){
   patch.reputation=add(p.reputation,pay.rep);
   if(pay.rep>0)patch.reputationTotalEarned=add(p.reputationTotalEarned,pay.rep)
  }
  if(pay.pick||pay.swap){
   const items={...p.bag?.items};
   for(const [j,n] of [pay.pick,pay.swap].entries())if(n){
    const id=Seals86.id(j);
    if(n<0&&(window.Treasury113?.locked?.(id,p)||window.Treasury113?.free?.(id,p)<-n))throw Error('军令已锁定或数量不足。');
    const v=add(items[id],n);
    if(v)items[id]=v;else delete items[id]
   }
   patch.bag={...p.bag,items}
  }
  let level;
  if(pay.xp){
   const profile={level:p.level,exp:p.exp,yuanbao:p.yuanbao,reputation:p.reputation,reputationTotalEarned:p.reputationTotalEarned,...patch};
   const bonus=wssApplyExp(pay.xp,profile);
   Object.assign(patch,{level:profile.level,exp:profile.exp,levelCurve:profile.levelCurve});
   if(bonus.leveledUp){
    level=profile.level;
    patch.yuanbao=add(patch.yuanbao??p.yuanbao,bonus.bonusGold);
    patch.reputation=add(patch.reputation??p.reputation,bonus.bonusRep);
    patch.reputationTotalEarned=add(patch.reputationTotalEarned??p.reputationTotalEarned,bonus.bonusRep);
    pay.gold=(pay.gold||0)+bonus.bonusGold;pay.rep=(pay.rep||0)+bonus.bonusRep
   }
  }
  return {patch,receipt:{seq:d.seq+1,title:d.title,at:Date.now(),pay,level,first:d.first,met:d.met}}
 }
 function bind(p){
  const user=identity();
  let installed=p.shanhai,revision=state(installed).seq,busy=false,conflict=false;
  const active=()=>!busy&&!conflict&&p===PROFILE&&installed===p.shanhai&&identity()===user&&
   window.__wssCanWrite81?.()!==false&&!window.Credit89?.stale;
  function accountChanged(){
   conflict=true;throw Error('存档或余额已在其他页面变化。请刷新后重试。')
  }
  function write(book,request=null){
   if(!active())throw Error('存档或账号已变化，请刷新后重试。');
   const m=state(book);
   if(m.seq!==revision||state(installed).seq!==revision)return accountChanged();
   busy=true;
   try{
    let patch={},receipt,next,d;
    if(request){
     const saved=JSON.parse(localStorage.getItem(key)||'null');
     if(!sameAccountData(saved,p))return accountChanged();
     if(request.type==='win'){
      const r=request.run,info=book.history[0];
      if(!info?.won||info.delivery||info.seed!==r.seed||info.mode!==r.mode||info.score!==r.score||
          r!==book.run&&r!==book.dailyVoyage)throw Error('这份航程已经结算或不是当前航程。');
      d=prize(m,r)
     }else{
      d=offer(m,wallet(p),request.type,request.n);
      if(!d||request.seq!==m.seq||request.have!==d.have)throw Error('余额或订单已变化，请重新确认。')
     }
     if(!d||d.error)throw Error(d?.error||'此局不能结算。');
     ({patch,receipt}=resources(p,d));
     next=advance(m,d,receipt)
    }
    const stored=structuredClone(book);
    if(next)stored.trade=structuredClone(next);
    if(d?.type==='win')stored.history[0].delivery=structuredClone(receipt);
    patch.shanhai=stored;
    let ok=false;
    try{ok=window.W81.persist(patch,!request)}catch{ok=p.shanhai===stored}
    if(!ok)throw Error('写入失败，请检查存储空间。');
    installed=stored;
    if(next){revision=next.seq;book.trade=next}
    if(d?.type==='win')book.history[0].delivery=receipt;
    try{window.__wssScheduleAccountSync?.()}catch{}
    return receipt||true
   }finally{busy=false}
  }
  function changed(e){
   if(e.key!==key||p!==PROFILE)return;
   try{
    if(!e.newValue||!sameAccountData(JSON.parse(e.newValue),p))conflict=true
   }catch{conflict=true}
  }
  return {active,write,changed,balance(){return active()?wallet(p):null}}
 }
 S.trade={units,plans,goods,orders,board,planId,name,allowed,apply,state,offer,prize,advance,bind}
})(globalThis.ShanhaiLib);
