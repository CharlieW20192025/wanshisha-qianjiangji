/* 鹤刃行按账号保存，成功写入后交给现有加密云档。访客独立。 */
(function(root,factory){
  'use strict';
  if(typeof module==='object'&&module.exports)module.exports=factory(require('./crane-core.js'));
  else root.CraneVault=factory(root.CraneCombat);
})(globalThis,function(C){
'use strict';
const M=typeof module==='object'&&module.exports?require('./crane-smith.js'):globalThis.CraneSmith;
const numbers=['kills','parries','evades','links','echoes','swaps','breaks','seals','mirrorBreaks','arts','noHit','dispelled'];
const count=n=>Number.isSafeInteger(n)&&n>0?n:0;
const select=(a,n)=>Number.isInteger(n)&&a[n]?n:0;
const day=(d=new Date())=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('');
const key=user=>'wss_edge_v1_'+(user?'user:'+encodeURIComponent(user):'guest');
const dayscore=(s)=>s.mode===1?String(s.seed):'';
const ranks=(s)=>s.mode+'-'+s.weapon+'-'+s.diff;
const stamp=s=>({mode:s.mode,w:s.weapon,d:s.diff,stage:s.cleared,score:C.score(s),time:s.elapsed,seed:s.seed,win:s.phase==='won',retired:!!s.retired,date:day()});
const cleanClip=c=>C.validClip(c)?{v:1,w:c.w,path:c.path.map(a=>a.slice()),moves:c.moves.map(a=>a.slice())}:null;
// 行囊只保存已取得的品阶与配装，战斗使用开局快照。
const stats127=['气血','伤害','减伤','初气','破势','身法'],slots127=['衣','刃','腕','坠','冠','履'];
const clans127=['青岚','烬羽','玄岩','鸣泉','碎玉','逐风','金乌','霜月','雷泽','流霞'];
const old127=clans127.slice();
for(const prefix of ['凛冬','炎阳','玉衡','孤月','寒山','鸣雷','流火','沧海','天命'])for(const name of old127)clans127.push(prefix+name);
const names133=clans127.slice(),titles133='星河 云海 昆仑 天枢 雪岭 龙渊 朱雀 白虎 青龙 玄武 拂晓 暮川 浮光 无垢 霓虹 星垂 明镜 赤霄 夜雨 天火 九歌 北冥 金陵 风雷 百川 望舒 灵犀 瑶池 东华 破晓 锦鳞 长安 烛照 幽荧 归墟 太初 蓬莱 长风 天阙 玉京 龙门 紫微 凤鸣 逐日 白泽 麒麟 天机 苍穹 太虚'.split(' ');
for(const t of titles133)for(const n of names133)clans127.push(t+'·'+n);
const quality=['凡品','精良','稀有','史诗','传说'],rates=[60,25,10,4,1],tier=id=>Math.floor(id/6000);
function roll133(g){
 const v=Math.random()*100,q=v<60?0:v<85?1:v<95?2:v<99?3:4;
 const base=q*6000,start=Math.floor(Math.random()*6000);
 for(let i=0;i<6000;i++){
  const id=base+(start+i)%6000;
  if(!(g.rank[id]>=10))return id
 }
 return -1
}
const cap127=[600,600,300,250,600,250],unit127=[3,1,1,3,2,1];
const vec127=(a,n,limit)=>Array.from({length:n},(_,i)=>Math.min(limit,count(a?.[i])));
function growth127(x={}){
 x=x||{};
 const xp=Math.min(count(x.xp),10000000),rank={};
 for(const id of Object.keys(x.rank||{})){
   const n=count(x.rank[id]);
   if(n&&Number.isInteger(+id)&&+id>=0&&+id<30000&&String(+id)===id)rank[id]=Math.min(n,10)
 }
 let left=Math.min(2600,6+xp);
 const pts=vec127(x.pts,6,600).map((v,i)=>{let n=Math.min(left,v,cap127[i]);left-=n;return n});
 const wear=Array.from({length:6},(_,i)=>{let j=x.wear?.[i];return Number.isInteger(j)&&j>=0&&j<30000&&j%6===i&&rank[j]?j:-1});
 return {job:Math.min(15,count(x.job)),xp,rank,pts,wear,progress:vec127(x.progress,10,1000000),enabled:x.enabled!==false,auto:x.auto!==false}
}
function build127(g,mask=0){
 const v=g.pts.slice(),sets={};
 for(const j of g.wear)if(j>=0){
  const k=Math.floor(j/6),r=g.rank[j];sets[k]=(sets[k]||0)+1;
  v[j%6]+=r+2*tier(j);v[k%6]+=Math.ceil(r/2);const m=Math.floor(k/10);if(m)v[(k+m+1)%6]+=1+m%3
 }
 Object.keys(sets).forEach(key=>{const k=+key,n=sets[key];for(let t=1;t<=n/2;t++)v[(k+t-1+Math.floor(k/10))%6]+=t*3});
 return {v:v.map((n,i)=>Math.min([810,270,78,230,540,70][i],Math.round((Math.min(n,[60,60,30,25,60,25][i])+Math.max(0,n-[60,60,30,25,60,25][i])/[3,3,7,6,3,7][i])*unit127[i]))),sets,mask}
}
function equip127(d,s,mask=0){
 if(s.practice||s.spar121||s.mode===1||s.road?.kind===1||s.build127||!d.growth.enabled)return;
 const b=s.build127=build127(d.growth,mask&63);b.job=d.growth.job;
 s.p.hp+=b.v[0];s.p.max+=b.v[0];s.p.qi=Math.min(100,s.p.qi+b.v[3]);
 if(!b.mask)C.Smith.depart(d,s);
}
const goals127=[
 ['斩敌','kills',10],['招架','parries',3],['极闪','evades',3],['合璧','links',2],['易位','swaps',2],
 ['破势','breaks',3],['绝技','arts',3],['无伤过阵','noHit',1],['通阵','cleared',2],['原始属性出战','raw',1]
];
const level127=(v,i)=>{let n=0;while(n<10&&v>=goals127[i][2]*(n+1)*(n+2)/2)n++;return n};
function earn127(d,s){
 let medals=0;
 goals127.forEach(([name,key],i)=>{
  const old=d.growth.progress[i],inc=key==='raw'?Number(!s.build127):key==='cleared'?count(s.cleared):count(s.stats[key]);
  const now=d.growth.progress[i]=Math.min(1000000,old+inc);
  medals+=level127(now,i)-level127(old,i)
 });
 const g=d.growth,win=s.phase==='won',gain=medals*2+(win?6:1)+Math.min(6,Math.floor(s.cleared/2))+ (win?s.diff:0);
 g.xp=Math.min(10000000,g.xp+gain);
 if(g.auto)for(let i=0;i<gain&&total(g.pts)<2600;i++){
  let k=total(g.pts)%6;while(g.pts[k]>=cap127[k])k=(k+1)%6;g.pts[k]++
 }
 const loot=[];
 for(let i=0;i<(win?4:1)+medals;i++){
  const j=roll133(g);
  if(j<0)continue;
  g.rank[j]=(g.rank[j]||0)+1;loot.push(j);
  if(g.wear[j%6]<0)g.wear[j%6]=j
 }
 s.reward127={gain,loot,medals}
}
const Forge={quality,rates,tier,roll133,goals:goals127,level:level127,stats:stats127,slots:slots127,clans:clans127,caps:cap127,units:unit127,build:build127,equip:equip127,clean:growth127};

function blank(){
  return {smith:M.fresh(),journal:C.Road.journal(),growth:growth127({pts:[1,1,1,1,1,1]}),version:1,tick:0,weapon:0,diff:1,simple:true,mode:4,seal:0,sound:true,hints:true,still:false,lesson:false,
    tally:{},best:{},recent:[],wins:C.WEAPONS.map(()=>0),visits:0,tower:0,peak:0,library:[],deck:[],rival:0,nextId:1,
    run:null,journeys:{},endless:0,tidal:{rescue:0,raid:0,flawless:0},last:null,daily:null,setList:[],pages:[],conquests:0,wonHard:false};
}
const seals=d=>[true,d.tally.links>=5,d.tally.swaps>=5,d.conquests>0];
const total=a=>a.reduce((v,n)=>v+n,0);
const popcount=v=>v.toString(2).split('1').length-1;
const TITLES=[
  ['初露锋芒','通过试刃教学',d=>d.lesson?1:0,1],
  ['三招成卷','在影谱阁收录 3 份连招',d=>d.library.length,3],
  ['双鹤同鸣','累计与影子打出 5 次合璧，解锁同袍印',d=>d.tally.links,5],
  ['移形换影','累计成功易位 5 次，解锁移星印',d=>d.tally.swaps,5],
  ['以彼之道','累计弹反敌影 10 次',d=>d.tally.mirrorBreaks,10],
  ['秋毫之间','累计成功招架 100 次',d=>d.tally.parries,100],
  ['风过无痕','累计 30 阵毫发无伤',d=>d.tally.noHit,30],
  ['重开长明','通过任一有限闯关或连战，解锁赤心印',d=>d.conquests,1],
  ['百兵通晓','刀、枪、弓各通关一次闯关或连战',d=>d.wins.slice(0,3).filter(Boolean).length,3],
  ['四象合鸣','激活过四种武诀组合',d=>d.setList.length,4],
  ['万卷归宗','习得所有武诀',d=>d.pages.length,24],
  ['破镜而出','问影塔单次突破 12 层',d=>d.tower,12],
  ['雪尽天明','在修罗或更高难度下通关',d=>d.wonHard?1:0,1],
  ['执灯人','累计击碎 9 枚护印',d=>d.tally.seals,9],
  ['战无止境','闯关、每日或连战通关 10 次',d=>total(d.wins),10],
  ['千山踏遍','逐关闯关打通六关十八阵',d=>Object.values(d.best).some(r=>r.mode===4&&r.win)?1:0,1],
  ['六将归寂','连战六将击败司夜人',d=>Object.values(d.best).some(r=>r.mode===5&&r.win)?1:0,1],
  ['再渡烟汀','无尽模式突破第十九层',d=>d.endless,19],
  ['不动如山','在无尽模式中以招架化解十次余威',d=>d.tally.dispelled||0,10],
  ['十二渡','逆潮远征中踏过十二章',d=>popcount(d.tidal.rescue|d.tidal.raid),12],
  ['两岸俱明','集齐十二章的救渡和断援印记',d=>popcount(d.tidal.rescue)+popcount(d.tidal.raid),24],
  ['潮头行者','远征中无伤击败不同章节的守将',d=>popcount(d.tidal.flawless),12]
];
function medals(d){return TITLES.map(([name,desc,fn,goal])=>{
  const n=count(fn(d));return {name,desc,goal,n,won:n>=goal};
})}
function current(d){return d.deck.map(id=>d.library.find(c=>c.id===id)?.clip).filter(Boolean)}
function cleanStamp(a){
  if(!a||!C.WEAPONS[a.w]||!C.MODES[a.mode]||!C.DIFFICULTY[a.d])return null;
  return {mode:select(C.MODES,a.mode),w:select(C.WEAPONS,a.w),d:select(C.DIFFICULTY,a.d),
    stage:count(a.stage),score:count(a.score),time:count(a.time),seed:count(a.seed),win:a.win===true,retired:(a.mode===6||a.mode===7)&&a.retired===true,
    date:/^\d{8}$/.test(a.date)?a.date:''};
}
function normalize(x){
  if(!x||x.version!==1)throw Error('存档不是当前版本，已保留原件');
  const d=blank();
  d.smith=M.norm(x.smith);
  if(x.growth)d.growth=growth127(x.growth);d.tick=count(x.tick);d.weapon=select(C.WEAPONS,x.weapon);d.mode=select(C.MODES,x.mode);d.diff=select(C.DIFFICULTY,x.diff);
  for(const k of ['lesson','sound','hints','still','simple','wonHard'])if(typeof x[k]==='boolean')d[k]=x[k];
  for(const k of ['tower','endless','peak','visits','conquests'])d[k]=count(x[k]);
  for(const k of numbers)d.tally[k]=count(x.tally?.[k]);
  d.wins=d.wins.map((v,i)=>count(x.wins?.[i]));
  d.pages=C.BOOKS.filter(b=>x.pages?.includes(b.id)).map(b=>b.id);
  d.setList=C.SETS.flatMap((_,k)=>x.setList?.includes(k)?[k]:[]);
  d.seal=seals(d)[x.seal]?select(C.SEALS,x.seal):0;
  d.recent=(Array.isArray(x.recent)?x.recent:[]).slice(0,10).map(cleanStamp).filter(Boolean);
  for(const [k,b] of Object.entries(x.best||{}))if(/^[0-7]-(?:[0-9]|1[01])-[0-3]$/.test(k)&&cleanStamp(b))d.best[k]=cleanStamp(b);
  d.daily=cleanStamp(x.daily);
  for(const k of Object.keys(d.tidal))d.tidal[k]=count(x.tidal?.[k])&4095;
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
  if(!x.run?.road&&C.validRun(x.run))d.run=x.run;
  // Keep the pre-existing short-run and campaign saves in place. A cleared
  // journey retains a dated null so an older device cannot resurrect it.
  for(const mode of [4,5,6,7]){
    const slot=x.journeys?.[mode];
    if(!slot)continue;
    const run=slot.run?.mode===mode&&C.validRun(slot.run)?slot.run:null;
    d.journeys[mode]={at:count(slot.at),rev:count(slot.rev),run};
    if(mode===6&&run)d.endless=Math.max(d.endless,run.cleared);
  }
  if(!x.journeys)d.mode=d.run?.mode??(d.mode||4);
  d.journal=C.Road.journal(x.journal,C.validRun);
  return d;
}
function tally(d,s){
  if(s.practice||s.spar121||s.build127?.mask)return;
  if(s.mode===7){
    const v=s.road.voyage;
    for(let i=0;i<12;i++)if(v.clears&(1<<i))d.tidal[v.routes[i]?'raid':'rescue']|=1<<i;
    d.tidal.flawless|=v.flawless;
  }
  const marks=s.savedStats||(s.savedStats={});
  for(const k of numbers){
    d.tally[k]=count(d.tally[k])+Math.max(0,count(s.stats[k])-count(marks[k]));
    marks[k]=count(s.stats[k]);
  }
  d.peak=Math.max(d.peak,s.stats.streak);
  if(s.mode===3)d.tower=Math.max(d.tower,s.cleared);
  if(s.mode===6)d.endless=Math.max(d.endless,s.cleared);
  for(const k of s.books)if(!d.pages.includes(k))d.pages.push(k);
  for(let i=0;i<4;i++)if(C.pair(s,i)&&!d.setList.includes(i))d.setList.push(i);
  if(C.validClip(s.highlight))d.last=cleanClip(s.highlight);
}
function touchJournal(d){
  const j=d.journal;
  j.updated=Math.max(Date.now(),(j.updated||0)+1);
  j.sequence=Math.min(1e9,(j.sequence||0)+1);
}
function saved(d,mode=d.mode){
  if(C.expedition(mode))return d.journeys[mode]?.run||null;
  return d.run?.mode===mode?d.run:null;
}
function updateSlot(d,mode,run){
  const before=d.journeys[mode];
  d.journeys[mode]={at:Math.max(Date.now(),(before?.at||0)+1),rev:(before?.rev||0)+1,run};
}
function hold(d,s){
  if(!s||s.practice||s.spar121||s.build127?.mask||!['pick','fight'].includes(s.phase))return;
  tally(d,s);
  if(C.expedition(s.mode))updateSlot(d,s.mode,s);
  else if(s.road){d.journal.run=s;touchJournal(d)}
  else d.run=s;
}
function finish(d,s){
  if(s.practice||s.spar121||s.recorded||!['lost','won'].includes(s.phase))return;
  if(s.road&&!C.expedition(s.mode)){
    s.recorded=true;
    if(!s.build127?.mask){
      tally(d,s);
      if(s.phase==='won'||s.cleared)earn127(d,s);
      s.found=M.reward(d.smith,s);
      C.Road.award(d.journal,s,C.score(s));
      touchJournal(d);
    }else s.road.result={assisted:true,score:C.score(s),won:s.phase==='won'};
    return;
  }
  if(s.build127?.mask)return; tally(d,s);s.recorded=true;earn127(d,s);
  s.found=M.reward(d.smith,s);
  const a=stamp(s);
  if(a.win){d.wins[s.weapon]++;if(s.diff>=2)d.wonHard=true;d.conquests++}
  const k=ranks(s),b=d.best[k];
  if(!b||a.stage>b.stage||a.stage===b.stage&&a.score>b.score)d.best[k]=a;
  if(s.mode===1&&(!d.daily||dayscore(s)!==String(d.daily.seed)||a.score>d.daily.score))d.daily=a;
  d.recent.unshift(a);d.recent.length=Math.min(10,d.recent.length);
  if(C.expedition(s.mode))updateSlot(d,s.mode,null);
  else d.run=null;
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
return {Smith:M,touchJournal,Forge,day,key,blank,seals,medals,current,normalize,tally,saved,hold,finish,add,remove,encode,decode,open};
});
