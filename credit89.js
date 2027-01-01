/* 凌霄金库 · 仅本地游戏资产。额度以千分之一为单位，余时为毫秒。 */
window.Credit89=(()=>{
'use strict';
const config={
 rates:{round:100,tide:60,tower:60,ink:60,edge:60,shan:60,sea:60,chase:40,relay:40,garden:40,
        festival:40,arcade:40,sky:40,ferry:40,voyage:40,poker:30,idle:20},secondsPerSeat:60,cap:360,
 fees:{sign:[6,18],draw:[12,36],vip:[12,36],svip:[0,60],pokerV:[4,12],pokerS:[8,24]},
 gold:[[6,60000],[30,330000],[68,800000],[128,1600000],[328,4500000],[648,10000000]],
 gems:[[68,1],[128,2],[198,3],[328,5],[648,10]]
};
const fmt=n=>(n/1000).toFixed(3),num=n=>Number(n||0).toLocaleString('zh-CN'),who=()=>String(window.__WSS_CURRENT_USER||'local');
const fresh=()=>({issued:false,number:'',balance:0,pending:0,remainders:{},earned:{},skins:[],skin:0,first:{},ledger:[],revision:0});
const read=()=>PROFILE.credit89||fresh(),copy=()=>structuredClone(read());
// 新扣款按本机累计，独立于只显示 80 条的账单。设备标识不随账号迁移。
let writer139;
function device139(){
 if(writer139)return writer139;
 const key='wss_wallet_writer139';
 try{
  const old=localStorage.getItem(key);
  if(/^[0-9a-f]{32}$/.test(old))return writer139=old;
  writer139=salt();localStorage.setItem(key,writer139)
 }catch{writer139??=salt()}
 return writer139
}
function trace(c,label,amount=0,order){
 const entry={label,amount,after:c.balance,time:Date.now()};
 if(amount<0){
  const id=device139(),writers=c.paid139={...c.paid139};
  const row=writers[id]={spent:0,diamonds:0,yuanbao:0,...writers[id]};
  row.spent-=amount;
  if(order?.type==='gold')row.yuanbao+=order.qty;
  if(order?.type==='gems'){
   row.diamonds+=order.qty;
   if(order.bonus)c.bonus139={...c.bonus139,[order.month+'/'+order.i]:order.bonus}
  }
  entry.tx139=id+':'+row.spent
 }
 // A pre-update payment is still evidence when it falls off the visible ledger.
 const tail=c.ledger[79];
 if(tail?.amount<0&&!tail.tx139){
  const key=JSON.stringify([tail.time,tail.label,tail.amount,tail.after]);
  c.legacy139={...c.legacy139,[key]:-tail.amount}
 }
 c.revision++;c.ledger=[entry,...c.ledger].slice(0,80);return c
}
function reward(patch,amount,title){
 const c=patch.credit89||copy();c[c.issued?'balance':'pending']+=amount;
 patch.credit89=trace(c,title+(c.issued?'':' · 待开卡'),amount)
}
const fee=(key,n)=>config.fees[key][n===7?0:1];
function split(gap){
 const [price,count]=config.gold.filter(a=>a[1]<=gap).pop()||config.gold[0];
 return {top:Math.ceil(gap*price*1000/count),price,count}
}
function quote(o){
 if(!o?.p)return {error:'当前没有可购买的方案。'};
 if(o.end>=Club82.today()+config.cap)return {error:'本次续费将超过 360 天，未扣款。请在剩余期限缩短后再试。'};
 const key=o.p.key,base=1000*fee(key,o.days);
 if(!['sign','draw'].includes(key)){
  const g=Court821.gate(key,o.days),balance=DiamondShop.balance();
  if(!g||!o.gem||g.gems!==o.cost)return {error:'会籍方案已变更，请重新选择。'};
  if(!g.ok)return {error:g.text+'。满足后可购买。'};
  if(balance<g.gems)return {error:'钻石不足，还差 '+(g.gems-balance)+' 钻。钻石不能补差。'};
  return {label:o.label,key,days:o.days,end:o.end,cost:g.gems,gems:g.gems,after:balance-g.gems,base,total:base}
 }
 const gap=Math.max(0,o.cost-PROFILE.yuanbao);
 const parts=split(gap);
 return {label:o.label,key,days:o.days,end:o.end,cost:o.cost,gold:o.cost-gap,gems:0,base,gap,...parts,total:base+parts.top}
}
// 记录新订阅尚未用完的区间。合并两个独立账号时，副账号剩余天数排在主账号之后。
function terms(a,d,shift=0){
 const out=[];
 let start=d;
 for(const t of Array.isArray(a.termsGem)?a.termsGem:[]){
  if(!t||![7,30].includes(t.days)||!Number.isSafeInteger(t.gems)||t.gems<1||
     !Number.isSafeInteger(t.first)||!Number.isSafeInteger(t.last)||t.last-t.first>=t.days)continue;
  const first=Math.max(start,t.first),last=Math.min(a.end,t.last);
  if(last<first)continue;
  out.push({...t,first:first+shift,last:last+shift});start=last+1
 }
 return out
}
function recordTerm(a,o,d){
 a.termsGem=[...terms({...a,end:a.end-o.days},d),{first:a.end-o.days+1,last:a.end,days:o.days,gems:o.cost}]
}
function refund(club,d,plans){
 const rows=[];let gold=0,gems=0,credit=0;
 for(const p of plans){
  const a=club[p.key],extra=a?.end-d+1-config.cap;
  if(!Number.isSafeInteger(extra)||extra<=0||a.start>d)continue;
  // 7 天和 30 天以 210 为公分母，按超出的实付天数折算。旧档没有明细的部分沿用旧月费。
  const end=d+config.cap-1,keep={...a,end};
  let legacy=extra,units=0,fees=0;
  for(const t of terms(a,d)){
   const count=Math.max(0,t.last-Math.max(end,t.first-1));
   legacy-=count;units+=count*t.gems*(210/t.days);fees+=count*fee(p.key,t.days)*(210/t.days)
  }
  const monthly=({vip:1244400,svip:0,pokerV:144400,pokerS:294400})[p.key]??p.price[1];
  if(p.key==='svip')units+=legacy*7;
  fees+=fee(p.key,30)*legacy*7;
  const g=Math.round(legacy*monthly/30),j=Math.floor(units/210);
  const k=Math.round((fees+config.gems[0][0]*(units%210))*1000/210);
  rows.push(p.name+' 超出 '+extra+' 天，退 '+[g&&num(g)+' 元宝',j&&j+' 钻石',fmt(k)+' 额度'].filter(Boolean).join('、'));
  gold+=g;gems+=j;credit+=k;
  if(a.termsGem)keep.termsGem=terms(keep,d);
  club[p.key]=keep;
 }
 return rows.length?{gold,gems,credit,text:rows.join('\n')+'\n钻石会籍按订单剩余天数折退，旧档按原月价折退。不足整钻部分按每钻 '+config.gems[0][0]+' 额度返还。已保留每项 360 天权益。'}:null
}
function migrate(){
 if(PROFILE.settled89)return true;
 const club82={...PROFILE.club82},r=refund(club82,Club82.today(),Club82.plans);
 if(!r)return true;
 return W81.persist({club82,settled89:{...r,date:getTodayKey()}},true)
}
function letters(){
 const r=PROFILE.settled89;
 return [...(r?[{...r,id:'refund89',from:'赤坂 朔',title:'会籍超期退款',season:'winter'}]:[]),
 {id:'comp89',title:'V89 凌霄补偿',date:'2026-12-24',from:'赤坂 朔',season:'winter',comp:true,items:{[Club82.id]:1280,...Draw89.pack(1280,1280,1280)},credit:288000,text:'凌霄金库开卷，奉上 RTX 5070、5070 Ti、5080、5090 各 1,280 张和 288.000 游戏额度。未开卡时额度暂存，免费开卡后自动入账。'},
 {id:'update89',title:'V89 凌霄金库与百兵谱',date:'2026-12-24',from:'赤坂 朔',season:'spring',text:'封面点「第十二响」观看 24 章动态漫画，轻点画面可选章，也可前进或后退 5 秒。「双城追逐」开放四条赛道，跃起、滑行，攒满四枚星印发动合击。鹤影潮生追加转向与收招动作，每局最多用三张复活卡。\n\n在凌霄百宝箱进入 VIP 中心，免费申领虚拟卡。每项会籍最长 360 天，历史超期退款另信送达。平台不涉及真实支付。\n\n每日六项全达成可领 0.580 额度。全新三档显卡与独立奖池上线，抽卡不再限次，元宝直购英雄与招募道具分别调至原价 1,000 倍、10 倍。出将后至臻概率为 0.05%。鹤影潮生新增 500 种武器，满栏可以放弃更换。横屏、掌印与教学同步更新。'}]
}
const hex=a=>Array.from(a,n=>n.toString(16).padStart(2,'0')).join('');
const salt=()=>hex(crypto.getRandomValues(new Uint8Array(16)));
async function digest(pin,s){
 const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(pin),'PBKDF2',false,['deriveBits']);
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:e.encode(s),iterations:210000},k,256)))
}
function random(){return Array.from(crypto.getRandomValues(new Uint16Array(4)),n=>String(n%10000).padStart(4,'0')).join('')}
function charge(type,i,c=read()){
 const [cost,qty]=config[type][i],month=getTodayKey().slice(0,7);
 const bonus=type==='gems'&&c.first?.[i]!==month?qty:0;
 return {label:(type==='gems'?'钻石':'元宝')+' × '+num(qty+bonus),type,i,month,bonus,qty,total:cost*1000}
}
// 同一存档的其他窗口发生金库变更时，旧页面不再提交过期订单。
let stale=false;
const current=()=>!stale&&window.__wssCanWrite81?.()!==false;
function check(){
 if(!current())return false;
 try{const saved=JSON.parse(localStorage.getItem('wanshisha_profile_v3')||'{}');return (saved.credit89?.revision||0)===(read().revision||0)}
 catch{return false}
}
window.addEventListener('storage',e=>{
 if(e.key!=='wanshisha_profile_v3'||!e.newValue)return;
 try{const v=JSON.parse(e.newValue);if(window.Wishes&&!Wishes.matches(v)){
  if(!stale&&typeof showToast==='function')showToast('其他页面已更新存档，请刷新此页后继续');
  stale=true
 }else if((v.credit89?.revision||0)!==(read().revision||0))stale=true}catch{}
});
// 额度均为游戏内数值。所有计时入口共用同一个前台时钟。
const labels={
 round:'常规牌局 · 按轮折算',tide:'鹤影潮生',tower:'星际塔防 · 经典与裂星远征',ink:'一纸风云',
 edge:'鹤刃行',shan:'万史山河',sea:'山海劫 · 卡组远征',chase:'双城追逐',relay:'追鹤令',garden:'双人游园',
 festival:'万史历挑战',arcade:'千戏馆',sky:'星轨联灯',ferry:'十六渡 · 归信',voyage:'十六港航行',
 poker:'扑克馆',idle:'前台在线'
};
const probes=new Map(),available=new Set(['round','idle']);
function watch(keys,test){
 if(typeof test!=='function')return;
 for(const k of keys.split(' '))if(Object.hasOwn(config.rates,k))available.add(k);
 probes.set(keys,test)
}
let epoch=0,active=false,last=0,previous='',timer,owner,slot,release,front=false;
const waiting=new Map();
const ourSlot=()=>owner===PROFILE&&slot===who();
function battle(){
 return typeof G!=='undefined'&&G&&document.getElementById('battle-screen')?.classList.contains('hidden')===false
}
function mode(){
 if(!front||document.hidden||!read().issued||PROFILE.adminMode||!current()||window.Lab89?.testing||window.testWave89?.())return '';
 if(battle())return '';
 // null 表示未在该玩法；空串表示正在暂停、结算或演练，不领在线额度。
 for(const test of probes.values()){
  const key=test();
  if(key!=null)return key!=='round'&&Object.hasOwn(config.rates,key)?key:''
 }
 return 'idle'
}
// 每 60,000 个「毫秒 × 千分额度/分」记 0.001。跨玩法共用整数余数。
// 旧存档不足一分钟的时间尚未结算。首次记时或合并时折入一次，原时长仍用于展示。
function carry(c){
 if(Number.isSafeInteger(c.timeFraction)&&c.timeFraction>=0&&c.timeFraction<60000)return c.timeFraction;
 let value=0;
 for(const [k,ms] of Object.entries(c.remainders||{})){
  if(Object.hasOwn(config.rates,k)&&Number.isSafeInteger(ms)&&ms>0)value+=ms*config.rates[k]
 }
 return value
}
function post(c,value){
 const add=Math.floor(value/60000),field=c.issued?'balance':'pending';
 c.timeFraction=value%60000;
 if(add)c[field]=(c[field]||0)+add;
 return add
}
function mergeTime(c,x,y){
 for(const [k,t] of Object.entries(c.remainders)){
  if(t<60000||!Object.hasOwn(config.rates,k))continue;
  c.earned[k]=(c.earned[k]||0)+Math.floor(t/60000);c.remainders[k]=t%60000
 }
 post(c,carry(x)+carry(y))
}
function accrue(c,key,ms){
 if(!Object.hasOwn(config.rates,key)||!Number.isSafeInteger(ms)||ms<=0)return 0;
 const value=carry(c)+ms*config.rates[key];
 c.remainders??={};c.earned??={};
 const t=(c.remainders[key]||0)+ms;
 c.remainders[key]=t%60000;
 if(t>=60000)c.earned[key]=(c.earned[key]||0)+Math.floor(t/60000);
 return post(c,value)
}
function stage(key,ms){
 if(key&&ms>0)waiting.set(key,(waiting.get(key)||0)+ms)
}
function flush(){
 if(!waiting.size||!ourSlot()||!current()||!read().issued||!check())return;
 const c=copy();let added=0;
 for(const [k,ms] of waiting)added+=accrue(c,k,ms);
 c.revision=(c.revision||0)+1;
 if(!W81.persist({credit89:c},true))return;
 waiting.clear();
 if(added)window.Vault89?.hud()
}
function sample(force=false){
 const t=Math.floor(performance.now());
 if(!ourSlot()){
  owner=PROFILE;slot=who();waiting.clear();previous='';last=t
 }
 const key=mode(),elapsed=t-last;
 if(previous&&elapsed>0&&elapsed<5000)stage(previous,elapsed);
 const changed=key!==previous;
 last=t;previous=key;
 if(force||changed||(waiting.get(key)||0)>=10000)flush();
 if(changed||force)window.Vault89?.tick?.()
}
function clock(){
 const c=read(),key=ourSlot()?previous:'',rows=[];
 for(const k of Object.keys(labels)){
  const ms=(c.earned?.[k]||0)*60000+(c.remainders?.[k]||0)+(ourSlot()?waiting.get(k)||0:0);
  if(available.has(k)||ms)rows.push({key:k,name:labels[k],rate:config.rates[k],ms})
 }
 return {key,issued:c.issued,rows}
}
function stop(){
 epoch++;
 if(active)sample(true);
 front=false;active=false;previous='';clearInterval(timer);release?.();release=null
}
function start(){
 if(active||document.hidden||!read().issued||stale)return;
 active=true;const serial=++epoch,id=who();
 const take=()=>{
  if(serial!==epoch||front||!active||document.hidden||id!==who())return;
  front=true;sample();timer=setInterval(()=>{sample();window.Vault89?.tick?.()},1000)
 };
 if(!navigator.locks){take();return}
 navigator.locks.request('wss-credit89-'+id,{ifAvailable:true},lock=>{
  if(serial!==epoch||!active||document.hidden||id!==who())return;
  if(!lock){active=false;setTimeout(()=>{if(epoch===serial)start()},2000);return}
  take();return new Promise(res=>release=res)
 }).catch(()=>{if(active)take()})
}
function reset(){
 stop();owner=PROFILE;slot=who();stale=false;last=Math.floor(performance.now());start()
}
// 点击切场或按键暂停后即刻切换，非交互结算另有 1 秒兜底。
let due=false;
function sync(){
 if(!front||due)return;
 due=true;setTimeout(()=>{due=false;if(front)sample()},0)
}
document.addEventListener('click',sync,true);
document.addEventListener('keydown',e=>{if(!e.repeat)sync()},true);
document.addEventListener('close',sync,true);
document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
window.addEventListener('pagehide',stop);window.addEventListener('pageshow',start);
function round(g){
 if(!g||g.isTutorial||g.lab112||g.over||PROFILE.adminMode||document.hidden||!front||!ourSlot()||!read().issued||!current()||g.creditRound89===g.round||g.creditOwner89!==who()||window.Lab89?.testing)return;
 g.creditRound89=g.round;
 const seats=g.players.filter(x=>x.alive&&!x.isDragon).length;
 stage('round',config.secondsPerSeat*1000*(g.seats89??seats));g.seats89=seats;flush()
}
return {config,read,copy,fresh,fmt,num,who,check,fee,quote,terms,recordTerm,refund,migrate,letters,reward,trace,random,digest,salt,charge,start,reset,sample,round,accrue,mode,watch,clock,mergeTime,sync,get stale(){return stale}}
})();
