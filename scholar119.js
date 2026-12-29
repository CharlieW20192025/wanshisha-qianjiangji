/* 学堂红包。每项奖励的编号与物品数量固定。奖簿随进度一并保存。 */
(function(root){
'use strict';
const item={gpu:10275,pick:10282,swap:10283};
const make=(gold=0,rep=0,pick=0,gpu=0,gems=0)=>({gold,rep,pick,swap:2*pick,gpu,gems});
const deals={lesson:make(8888,88,1,5),grid:make(888,0,0,1),book:make(38888,388,6,18,3),path:make(88888,888,12,38,5),master:make(888888,8888,88,188,9),special:make(68888,688,8,38,5)};
const list=a=>Array.isArray(a)?a:[];
const unique=a=>[...new Set(list(a))];
const prize=k=>{
 if(typeof k!=='string')return;
 if(k==='path'||k==='master')return deals[k];
 if(k==='special:tutorial'||k==='special:edge')return deals.special;
 if(/^grid:([0-9]|[1-4]\d):([0-9]|1\d)$/.test(k))return deals.grid;
 if(/^book:[\u4e00-\u9fff]{2,8}$/.test(k))return deals.book;
 if(/^(?:lesson:[a-zA-Z0-9_-]{1,60}|guide:(?:\d|1[0-6])|lab:(?:\d|1\d|2[0-7])|quiz:(?:\d|1[0-5])|demo:[01])$/.test(k))return deals.lesson
};
function total(keys){
 const out=make();
 for(const key of unique(keys)){
  const v=prize(key);if(!v)continue;
  for(const k of Object.keys(out))out[k]+=v[k]
 }
 return out
}
function label(v){
 return [[v.gold,'元宝'],[v.rep,'声望'],[v.gems,'钻石'],[v.pick,'点将卡'],[v.swap,'换将卡'],[v.gpu,'RTX 5090']].filter(p=>p[0]).map(([n,u])=>n.toLocaleString('zh-CN')+' '+u).join(' · ')
}
function entries(v){
 return {yuanbao:v.gold,reputation:v.rep,reputationTotalEarned:v.rep,diamonds:v.gems,[item.gpu]:v.gpu,[item.pick]:v.pick,[item.swap]:v.swap}
}
// Compare like-for-like wallets: normalize the known one-time grants before reconciling
// other changes. Distinct offline lessons both count, the same lesson never counts twice.
function reconcile(q,b,l,r){
 if(!l?.schoolPaid119?.length&&!r?.schoolPaid119?.length&&!b?.schoolPaid119?.length)return;
 const all=unique([...list(r.schoolPaid119),...list(l.schoolPaid119),...list(b?.schoolPaid119)]);
 q.schoolPaid119=all;
 const [qb,lb,rb,bb]=[all,l.schoolPaid119,r.schoolPaid119,b?.schoolPaid119].map(x=>entries(total(x)));
 const amount=(p,k)=>Number.isSafeInteger(p?.[k])?p[k]:0;
 for(const k of Object.keys(qb)){
  if(!qb[k]||lb[k]===qb[k]&&rb[k]===qb[k]&&(!b||bb[k]===qb[k]))continue;
  const bag=/^\d+$/.test(k),value=p=>amount(bag?p?.bag?.items:p,k);
  const left=value(l)-lb[k],right=value(r)-rb[k],old=value(b)-bb[k];
  const v=qb[k]+(b&&old===left?right:b&&old===right?left:Math.max(left,right));
  if(!Number.isSafeInteger(v)||v<0)throw Error('学堂奖励记录异常，请保留原档');
  if(bag)q.bag={...q.bag,items:{...q.bag?.items,[k]:v}};else q[k]=v
 }
}
let library;
function catalog(){return library||(library=WssCourses119.build())}
function earned(p){
 const {docs,groups,starters}=catalog(),done=new Set(list(p.school119)),keys=[],counts=new Map();
 for(const d of docs)if(done.has(d.id)){
  keys.push('lesson:'+d.id);counts.set(d.group,1+(counts.get(d.group)||0))
 }
 if(keys.length===docs.length)keys.push('master');
 if(starters.every(k=>done.has(k)))keys.push('path');
 for(const [k,n] of groups)if(counts.get(k)===n)keys.push('book:'+k);
 for(const k of list(p.schoolGrids119))if(prize('grid:'+k))keys.push('grid:'+k);
 for(const [name,flag,cap,title] of [['guide','guide89',17,'新手学堂'],['lab','lessons119',28,'武将研习'],['quiz','manual119',16,'实战手册'],['demo','checkout119',2,'收银演练']]){
  const a=unique(p[flag]).filter(i=>Number.isInteger(i)&&i>=0&&i<cap);
  for(const i of a)keys.push(name+':'+i);
  if(name==="lab"?a.filter(i=>i<20).length===20:a.length===cap)keys.push('book:'+title)
 }
 if(p.tutorialClearedV51===true)keys.push('special:tutorial');
 if(p.modes119?.edge?.lesson===true||p.guestEdge119===true)keys.push('special:edge');
 return unique(keys)
}
function pending(p){
 const had=new Set(list(p.schoolPaid119));return earned(p).filter(k=>!had.has(k)&&prize(k))
}
function initial(){
 const patch={};
 const u=root.__WSS_CURRENT_USER;
 if(u){
  try{
   const saved=root.WssSide119?.capture(u,PROFILE);
   if(saved?.modes119?.edge?.lesson&&!PROFILE.modes119?.edge?.lesson)patch.modes119=saved.modes119
  }catch{}
  if(!Array.isArray(PROFILE.lessons119)&&PROFILE.uid)try{
   const ids=JSON.parse(localStorage.getItem('wss_lessons112_'+PROFILE.uid)||'null');
   if(Array.isArray(ids))patch.lessons119=unique(ids).filter(n=>Number.isInteger(n)&&n>=0&&n<28)
  }catch{}
 }
 return patch
}
const failure='未能保存，本次未发奖。请检查账号或空间，再重试。';
function settle(change={},migrate=false){
 const patch={...(migrate?initial():{}),...change},keys=pending({...PROFILE,...patch});
 if(!keys.length&&!Object.keys(patch).length)return {ok:true,keys,note:''};
 if(keys.length){
  const sum=total(keys),v=entries(sum);
  if(typeof Seals86!=='undefined'&&(Seals86.id(0)!==item.pick||Seals86.id(1)!==item.swap||Club82.id!==item.gpu))throw Error('军令物品编号已变更');
  patch.schoolPaid119=unique([...list(PROFILE.schoolPaid119),...keys]);
  const loot={};
  for(const k of Object.keys(v)){
   if(!v[k])continue;
   if(/^\d+$/.test(k)){loot[k]=v[k];continue}
   patch[k]=(PROFILE[k]||0)+v[k];if(!Number.isSafeInteger(patch[k]))return {ok:false,keys:[],note:failure}
  }
  if(Object.keys(loot).length)patch.bag=Gifts813.bagWith(loot);
  if(sum.gems)patch.source81='模式学堂 · 首通奖励'
 }
 if(!W81.persist(patch))return {ok:false,keys:[],note:failure};
 if(keys.length){
  document.getElementById('stage-bag-dot')?.classList.remove('hidden');
  const head=keys.includes('master')?'全课通关':keys.includes('path')?'新手结业':keys.some(k=>k.startsWith('book:'))?'分类通关':keys.length>1&&migrate?'补发 '+keys.length+' 份':'首通';
  return {ok:true,keys,note:head+'奖励已到账　'+label(total(keys))}
 }
 return {ok:true,keys:[],note:''}
}
function notify(change={},migrate=false){
 const result=settle(change,migrate);
 if(result.note&&typeof showToast==='function')showToast(result.note);
 return result
}
// A player can start the blade lesson from the cover, before signing in.
// Claim its single reward explicitly. Never attach the guest's saves to an account.
const guestKey='wss_guest_edge_reward119';
function guestId(){
 try{
  const u=root.__WSS_CURRENT_USER;
  if(!u||list(PROFILE.schoolPaid119).includes('special:edge'))return '';
  const id=JSON.parse(localStorage.getItem('wss_accounts_v8')||'{}')[u]?.pid96;
  if(typeof id!=='string'||!/^[1-9]\d{15}$/.test(id))return '';
  const state=localStorage.getItem(guestKey);
  if(state&&state!==id)return '';
  return JSON.parse(localStorage.getItem('wss_edge_v1_guest')||'null')?.lesson===true?id:''
 }catch{return ''}
}
async function claimGuest(id){
 const declined={ok:false,note:'暂时不能领取，请核对登录的账号和奖簿。'};
 const save=()=>{
  if(!id||guestId()!==id)return declined;
  let held=false;
  try{
   localStorage.setItem(guestKey,id);
   if(localStorage.getItem(guestKey)!==id)return declined;
   held=true;
   const result=settle({guestEdge119:true});
   if(!result.ok)localStorage.removeItem(guestKey);
   else if(result.keys.includes('special:edge'))localStorage.setItem(guestKey,'paid');
   return result
  }catch{
   if(held&&!list(PROFILE.schoolPaid119).includes('special:edge')){
    try{if(localStorage.getItem(guestKey)===id)localStorage.removeItem(guestKey)}catch{}
   }
   return declined
  }
 };
 if(root.navigator?.locks?.request){
  try{return await root.navigator.locks.request(guestKey,save)}catch{return declined}
 }
 return save()
}
const api={guestId,claimGuest,total,prize,label,earned,pending,reconcile,catalog,settle,notify};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WssScholar119=api
})(globalThis);
