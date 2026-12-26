/* 鹤刃行按账号保存，成功写入后交给现有加密云档。访客独立。 */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./crane-core.js'));
  else root.CraneVault=factory(root.CraneCombat);
})(globalThis,function(C){
'use strict';
const numbers=['kills','parries','evades','links','echoes','swaps','breaks','seals','mirrorBreaks','arts','noHit'];
const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
const select=(a,n)=>Number.isInteger(n)&&a[n]?n:0;
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('');
const key=user=>'wss_edge_v1_'+(user?'user:'+encodeURIComponent(user):'guest');
const dayscore=(s)=>s.mode===1?String(s.seed):'';
const ranks=(s)=>s.mode+'-'+s.weapon+'-'+s.diff;
const stamp=s=>({mode:s.mode,w:s.weapon,d:s.diff,stage:s.cleared,score:C.score(s),time:s.elapsed,seed:s.seed,win:s.phase==='won',date:day()});
const cleanClip=c=>C.validClip(c)?{v:1,w:c.w,path:c.path.map(a=>a.slice()),moves:c.moves.map(a=>a.slice())}:null;
function blank(){
  return {version:1,tick:0,weapon:0,diff:0,simple:true,mode:0,seal:0,sound:true,hints:true,still:false,lesson:false,
    tally:{},best:{},recent:[],wins:[0,0,0,0,0],visits:0,tower:0,peak:0,library:[],deck:[],rival:0,nextId:1,
    run:null,last:null,daily:null,setList:[],pages:[],conquests:0,wonHard:false};
}
const seals=d=>[true,d.tally.links>=5,d.tally.swaps>=5,d.conquests>0];
const total=a=>a.reduce((v,n)=>v+n,0);
const TITLES=[
  ['初露锋芒','通过试刃教学',d=>d.lesson?1:0,1],
  ['三招成卷','在影谱阁收录 3 份连招',d=>d.library.length,3],
  ['双鹤同鸣','累计与影子打出 5 次合璧，解锁同袍印',d=>d.tally.links,5],
  ['移形换影','累计成功易位 5 次，解锁移星印',d=>d.tally.swaps,5],
  ['以彼之道','累计弹反敌影 10 次',d=>d.tally.mirrorBreaks,10],
  ['秋毫之间','累计成功招架 100 次',d=>d.tally.parries,100],
  ['风过无痕','累计 30 阵毫发无伤',d=>d.tally.noHit,30],
  ['重开长明','击败烬侯，解锁赤心印',d=>d.conquests,1],
  ['百兵通晓','刀、枪、弓各通关一次三关或连战',d=>d.wins.slice(0,3).filter(Boolean).length,3],
  ['四象合鸣','激活过四种武诀组合',d=>d.setList.length,4],
  ['万卷归宗','习得所有武诀',d=>d.pages.length,24],
  ['破镜而出','问影塔单次突破 12 层',d=>d.tower,12],
  ['雪尽天明','在修罗或更高难度下通关',d=>d.wonHard?1:0,1],
  ['执灯人','累计击碎 9 枚护印',d=>d.tally.seals,9],
  ['战无止境','闯关、每日或连战通关 10 次',d=>total(d.wins),10]
];
function medals(d){return TITLES.map(([name,desc,fn,goal])=>{
  const n=count(fn(d));return {name,desc,goal,n,won:n>=goal};
})}
function current(d){return d.deck.map(id=>d.library.find(c=>c.id===id)?.clip).filter(Boolean)}
function cleanStamp(a){
  if(!a||!C.WEAPONS[a.w]||!C.MODES[a.mode]||!C.DIFFICULTY[a.d])return null;
  return {mode:select(C.MODES,a.mode),w:select(C.WEAPONS,a.w),d:select(C.DIFFICULTY,a.d),
    stage:count(a.stage),score:count(a.score),time:count(a.time),seed:count(a.seed),win:a.win===true,
    date:/^\d{8}$/.test(a.date)?a.date:''};
}
function normalize(x){
  if(!x||x.version!==1)throw Error('存档不是当前版本，已保留原件');
  const d=blank();
  d.tick=count(x.tick);d.weapon=select(C.WEAPONS,x.weapon);d.mode=select(C.MODES,x.mode);d.diff=select(C.DIFFICULTY,x.diff);
  for(const k of ['lesson','sound','hints','still','simple','wonHard'])if(typeof x[k]==='boolean')d[k]=x[k];
  for(const k of ['tower','peak','visits','conquests'])d[k]=count(x[k]);
  for(const k of numbers)d.tally[k]=count(x.tally?.[k]);
  d.wins=d.wins.map((v,i)=>count(x.wins?.[i]));
  d.pages=C.BOOKS.filter(b=>x.pages?.includes(b.id)).map(b=>b.id);
  d.setList=C.SETS.flatMap((_,k)=>x.setList?.includes(k)?[k]:[]);
  d.seal=seals(d)[x.seal]?select(C.SEALS,x.seal):0;
  d.recent=(Array.isArray(x.recent)?x.recent:[]).slice(0,10).map(cleanStamp).filter(Boolean);
  for(const [k,b] of Object.entries(x.best||{}))if(/^[0-3]-[0-4]-[0-3]$/.test(k)&&cleanStamp(b))d.best[k]=cleanStamp(b);
  d.daily=cleanStamp(x.daily);
  if(Array.isArray(x.library))for(const c of x.library.slice(0,12)){
    if(c&&count(c.id)&&C.validClip(c.clip)&&!d.library.some(r=>r.id===c.id)){
      d.library.push({id:c.id,clip:cleanClip(c.clip),external:!!c.external});
    }
  }
  const own=id=>d.library.some(c=>c.id===id);
  d.nextId=Math.max(count(x.nextId),1,...d.library.map(c=>c.id+1));
  d.deck=Array.isArray(x.deck)?Array.from(new Set(x.deck.filter(own))).slice(0,3):[];
  d.rival=own(x.rival)?x.rival:0;
  d.last=cleanClip(x.last);
  if(C.validRun(x.run))d.run=x.run;
  return d;
}
function tally(d,s){
  if(s.practice)return;
  const marks=s.savedStats||(s.savedStats={});
  for(const k of numbers){
    d.tally[k]=count(d.tally[k])+Math.max(0,count(s.stats[k])-count(marks[k]));
    marks[k]=count(s.stats[k]);
  }
  d.peak=Math.max(d.peak,s.stats.streak);
  if(s.mode===3)d.tower=Math.max(d.tower,s.cleared);
  for(const k of s.books)if(!d.pages.includes(k))d.pages.push(k);
  for(let i=0;i<4;i++)if(C.pair(s,i)&&!d.setList.includes(i))d.setList.push(i);
  if(C.validClip(s.highlight))d.last=cleanClip(s.highlight);
}
function finish(d,s){
  if(s.practice||s.recorded||!['lost','won'].includes(s.phase))return;
  tally(d,s);s.recorded=true;
  const a=stamp(s);
  if(a.win){d.wins[s.weapon]++;if(s.diff>=2)d.wonHard=true;d.conquests++}
  const k=ranks(s),b=d.best[k];
  if(!b||a.stage>b.stage||a.stage===b.stage&&a.score>b.score)d.best[k]=a;
  if(s.mode===1&&(!d.daily||dayscore(s)!==String(d.daily.seed)||a.score>d.daily.score))d.daily=a;
  d.recent.unshift(a);d.recent.length=Math.min(10,d.recent.length);d.run=null;
}
function add(d,clip,external=false){
  const c=cleanClip(clip);if(!c)throw Error('这段影谱没有完整招式');
  const prior=d.library.find(r=>JSON.stringify(r.clip)===JSON.stringify(c));
  if(prior)return prior.id;
  if(d.library.length>=12)throw Error('影谱阁已满，请先移出一份');
  const n=d.nextId++;d.library.unshift({id:n,clip:c,external});
  if(!external&&d.deck.length<3)d.deck.push(n);
  return n;
}
function remove(d,id){
  d.library=d.library.filter(c=>c.id!==id);
  d.deck=d.deck.filter(n=>n!==id);
  if(id===d.rival)d.rival=0;
}
// Exchange only strictly bounded numeric input. No player/account data crosses this boundary.
function encode(clip){
  const c=cleanClip(clip);
  if(!c)throw Error('不能导出无效影谱');
  return 'HE1-'+btoa(JSON.stringify(c));
}
function decode(str){
  try{
    if(typeof str!=='string'||str.length>7200)throw Error();
    const data=str.replace(/\s+/g,'');
    if(!/^HE1-[A-Za-z0-9+\/]+={0,2}$/.test(data))throw Error();
    const c=cleanClip(JSON.parse(atob(data.slice(4))));
    if(c)return c;
  }catch{}
  throw Error('影谱码不完整，请复制从 HE1- 开始的整段文字');
}
function open(storage,user){
  const k=key(user);let prev,warning='';
  let d=blank();
  try{prev=storage.getItem(k);if(prev!==null)d=normalize(JSON.parse(prev))}
  catch{warning='无法读取本机档，本次只在内存中游玩。原记录已保留。'}
  function write(){
    if(warning)return warning;
    try{
      if(storage.getItem(k)!==prev){
        warning='另一个窗口已更改记录。本次暂停写入，请返回封面后重新打开。';return warning;
      }
      d.tick++;
      const data=JSON.stringify(d,(k,v)=>k==='events'?[]:v);
      storage.setItem(k,data);prev=data;
      if(user&&typeof window!=='undefined')window.WssSide119?.saved(k);
      return '';
    }catch{return '未能写入本机档，请检查浏览器存储空间。'}
  }
  return {d,k,write,get warning(){return warning}};
}
return {day,key,blank,seals,medals,current,normalize,tally,finish,add,remove,encode,decode,open};
});
