/* 航海志。只交换版本、标准化起点和合法操作序列，读档时由本地引擎恢复战局。
 * 不接收远端的页面、存档对象、脚本、成绩、奖励或人物立绘。 */
'use strict';
(function(S){
 const version='QH7',maxLength=96000,cap=24000;
 const compatible=v=>v===version||v==='QH6'||v==='QH5'||v==='QH4';
 const codes='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
 const groups=[
  ['quit','leave','pass','forecast','heal','bless','bottle','reflection','end','wager','clock','echo','draftBack','draftDone'],
  ['take','area','rotate','go','vow','mirror','option','blood','buy','pick','train','ending','target','left','play','steal','assist','potion','discard','draft'],
  ['signal','ballot','rig','delay','pin','equip']
 ];
 const specials=['remove','up','copy','gem','fuse'];
 const ops=[...groups.flat(),'craft','aim','hunt','interrupt','reserve','surpass'];
 const check=(ok,msg='航迹中的操作不适用')=>{if(!ok)throw Error(msg)};
 const valid=S.harbor.valid;
 const index=(i,n,otherwise=0)=>valid(i,n)?i:otherwise;
 function integer(x){
  if(!Number.isSafeInteger(x))x=-3;
  check(x>=-3&&x<=4092,'操作编号超出范围');
  const n=x+3;
  return n<63?codes[n]:'_'+codes[n>>6]+codes[n&63]
 }
 function action(a,i,j){
  const key=ops.indexOf(a);check(key!==-1,'无法记录的操作 '+a);
  const id=codes[key];
  if(a==='craft'){check(specials.includes(i)&&Array.isArray(j));return id+integer(specials.indexOf(i))+integer(j[0])+integer(j[1])}
  if(a==='surpass'||groups[0].includes(a))return id;
  check(Number.isSafeInteger(i));
  if(a==='hunt'||a==='interrupt'||a==='reserve'||groups[1].includes(a))return id+integer(i);
  if(a!=='equip'&&!(a==='pin'&&i===-1))check(Number.isSafeInteger(j));
  return id+integer(i)+integer(j)
 }
 function parse(data,limit=cap){
  check(typeof data==='string'&&data.length<=maxLength,'航迹太长');
  let ptr=0;const out=[];
  function read(){
   const k=codes.indexOf(data[ptr++]);check(k>=0);return k
  }
  function integer(){
   const x=read(),v=x===63?64*read()+read():x;
   check(x!==63||v>=63);
   return v===0?undefined:v-3
  }
  while(ptr<data.length){
   check(out.length<limit);
   const a=ops[read()];check(a);
   if(a==='craft'){
    const type=specials[integer()],x=integer(),y=integer();
    check(type&&valid(x,4093)&&(type!=='fuse'&&type!=='gem'||valid(y,4093)));
    out.push([a,type,[x,y]]);continue
   }
   if(a==='surpass'||groups[0].includes(a)){out.push([a]);continue}
   const i=integer();check(i!=null);
   if(a==='hunt'||a==='interrupt'||a==='reserve'||groups[1].includes(a)){out.push([a,i]);continue}
   const j=integer();check(j!=null||a==='equip'||a==='pin'&&i===-1);
   out.push([a,i,j])
  }
  return out
 }
 function append(tape,a,i,j){
  if(tape.full)return;
  const s=action(a,i,j);
  if(tape.data.length+s.length>maxLength||tape.count>=cap){tape.full=true;return}
  tape.data+=s;tape.count++
 }
 function safeCard(c,sub=false){
  check(c&&valid(c.id,S.sorcery.oldCards)&&S.cards[c.id],'不支持的前尘卡');
  const a={id:c.id};
  if(c.up)a.up=true;
  if(valid(c.g,8))a.g=c.g;
  if(c.link&&!sub)a.link=safeCard(c.link,true);
  return a
 }
 function dateOK(n){
  if(!Number.isInteger(n)||n<20260101||n>29991231)return false;
  const s=String(n),a=+s.slice(0,4),b=+s.slice(4,6),c=+s.slice(6,8);
  const d=new Date(Date.UTC(a,b-1,c));
  return d.getUTCMonth()+1===b&&d.getUTCDate()===c
 }
 function start(q={},custom=false,dailyDate,rules=version){
  if(custom)return {...S.harbor.config(q),custom:true};
  const mode=index(q.mode,S.modes.length);
  const char={mode,hero:index(q.hero,S.heroes.length),sail:index(q.sail,6),school:index(q.school,4,-1),seed:(Number(q.seed)>>>0)||1,diff:index(q.diff,10,4),trial:index(q.trial,S.trials.length),memoryMode:0};
  if(mode===3){
   if(dailyDate!=null)check(dateOK(dailyDate),'每日航线日期无效');
   char.seed=dailyDate||S.today();char.hero=S.pilotDay(char.seed);char.diff=3;char.sail=0;char.school=-1;char.trial=0
  }else if(mode===4){
   char.seed=S.trialSeed(char.trial,rules===version||rules==='QH6');char.sail=0;char.school=-1;char.diff=S.trials[char.trial].diff
  }else if([1,2].includes(q.memoryMode)&&Array.isArray(q.memory)&&q.memory.length===3){
   char.memory=q.memory.map(c=>safeCard(c));char.memoryMode=q.memoryMode
  }
  if(q.supply&&S.trade.allowed(mode)&&S.trade.planId(q.supply))char.supply=q.supply;
  return char
 }
 function fresh(setup,track=true,rules=version){
  const r=S.newRun(setup,setup.mode===3?setup.seed:undefined,rules!=='QH4',rules===version||rules==='QH6',rules===version);
  if(setup.custom)S.harbor.init(r,setup);
  if(track)r.tape={version:rules,start:structuredClone(setup),data:'',count:0};
  return r
 }
 const begin=(q,custom=false)=>fresh(start(q,custom));
 function resume(tape,withRecord=false,events){
  check(compatible(tape?.version)&&!tape.full,'航迹版本不兼容或记录已截断');
  const init=start(tape.start,!!tape.start.custom,tape.start.mode===3?tape.start.seed:null,tape.version);
  const r=fresh(init,false,tape.version);
  const list=events||parse(tape.data);
  for(const step of list)check(tryAct(r,step),'当前规则无法还原这份航迹');
  if(withRecord)r.tape={version:tape.version,start:init,data:tape.data,count:list.length};
  return r
 }
 function tryAct(r,step){
  const [a,i,j]=step;
  if(!ops.includes(a)||r.screen==='result')return false;
  if(a==='go'&&(!valid(i,r.map?.[r.row]?.length||0)||r.screen!=='map'))return false;
  if(a==='pin'&&i!==-1&&(!valid(i,r.map?.length||0)||!valid(j,r.map?.[i]?.length||0)))return false;
  if(a==='craft'&&(!specials.includes(i)||!Array.isArray(j)||!valid(j[0],r.deck.length)))return false;
  if(a==='equip'&&(!valid(i,S.relics.length)||j!=null&&!Number.isInteger(j)))return false;
  if(a==='signal'&&(!r.fleet||!S.fleet.canSignal(r,i,j)))return false;
  return S.act(r,...step)
 }
 // The compact alphabet and configuration keys are ASCII. Store neither profile data nor final scores.
 function share(tape,onlyStart=false){
  check(tape&&compatible(tape.version)&&(!tape.full||onlyStart));
  return tape.version+'.'+btoa(JSON.stringify(tape.start)).replace(/=+$/,'')+'.'+(onlyStart?'':tape.data)
 }
 function readCode(text){
  check(typeof text==='string'&&text.length<=maxLength+4096,'航迹文件过大');
  const parts=text.trim().split('.');
  check(parts.length===3&&compatible(parts[0])&&parts[1].length<4096,'请输入本版的航迹码');
  const raw=JSON.parse(atob(parts[1]));
  check(raw&&typeof raw==='object'&&!Array.isArray(raw));
  const setup=start(raw,raw.custom===true,raw.mode===3?raw.seed:null,parts[0]);
  check(JSON.stringify(raw)===JSON.stringify(setup),'起点配置不合规');
  const actions=parse(parts[2]);
  return {version:parts[0],start:setup,data:parts[2],count:actions.length}
 }
 const label={
  surpass:'绝技',reserve:'备式',interrupt:'截咒',hunt:'猎航',quit:'返港',leave:'离开',pass:'放弃悬赏',forecast:'重绘海图',heal:'休整',bless:'祈福',bottle:'收药',reflection:'进入镜海',
  end:'结束回合',wager:'反读立约',clock:'拨针',echo:'继承',draftBack:'撤回选牌',draftDone:'确定起手',take:'取珍',area:'选海',rotate:'换位',go:'靠岸',vow:'立誓',mirror:'取影',option:'事件抉择',blood:'换牌',buy:'交易',pick:'战利品',train:'过章',ending:'选择结局',target:'锁定',left:'移到最左',play:'出牌',aim:'出牌',steal:'拆招',assist:'搭档',potion:'用药',discard:'弃药',draft:'轮选',signal:'号令',ballot:'议航',rig:'换令',delay:'寄潮',pin:'标记',equip:'换装',craft:'锻造'
 };
 function explain(r,step){
  if(!step)return '航迹尾声';
  const [a,i,j]=step,b=r.b,e=b?.enemies;
  let x='';
  if(a==='play'||a==='aim'||a==='delay'){
   x=b?.hand[i]?S.label(b.hand[i]):'';
   if(a==='delay')x+=' +'+j;
   const aim=a==='aim'?j:b?.target;
   if(e?.[aim])x+=' → '+S.foes[e[aim].id].name
  }else if(a==='go')x=S.nodes[r.map[r.row][i].kind][0];
  else if(a==='area')x=S.seas[i].name;
  else if(a==='surpass')x=S.ultimates[r.hero].name;
  else if(a==='reserve')x=S.label(S.sorcery.forms[i]);
  else if(a==='interrupt')x=b?.hand[i]?S.label(b.hand[i]):'';
  else if(a==='hunt')x=i===0?'探旗':i===1?r.hunt?.lock?.reverse?'收回反伏':'布置反伏':'首领起手 · '+(r.hunt?.final?.moves?.[i-2]||'调令');
  else if(a==='target')x=S.foes[e[i].id].name;
  else if(a==='signal')x=(i+1)+' 席 · '+(j===20?'留守':S.fleet.state(r,i).cards[Math.floor(j/10)].name);
  else if(a==='craft')x=S.services[i];
  else if(a==='draft')x=S.cards[S.harbor.choices(r)[i]].name;
  else if(a==='potion'||a==='discard')x=S.items[r.bag[i]].name;
  else if(a==='pick')x=i<0?'跳过':S.label(r.loot.choices[i]);
  else if(a==='take')x=i<0?'折现':S.relics[r.offers[i]].name;
  else if(a==='assist')x=S.duo[i][1];
  else if(a==='train')x=i<0?i===-1?'强体':'进坞':S.talents[i][0];
  else if(a==='option')x=S.events[r.event].options[i][0];
  else if(a==='ending')x=S.endings[i][0];
  return label[a]+(x?' · '+x:'')
 }
 // Replays keep only a few in-memory checkpoints. Seeking or branching never touches the active voyage.
 function player(tape){
  const init=start(tape.start,!!tape.start.custom,tape.start.mode===3?tape.start.seed:null,tape.version);
  check(compatible(tape.version)&&!tape.full);
  const steps=parse(tape.data),checkpoints=new Map(),marks=[];
  let current=fresh(init,false,tape.version),at=0;
  const stride=Math.max(22,Math.ceil(steps.length/32));
  function seek(index){
   const dest=Math.max(0,Math.min(steps.length,Math.trunc(index)||0));
   if(dest<at||dest-at>stride){
    const k=Math.floor(dest/stride)*stride;
    if(checkpoints.has(k)){current=structuredClone(checkpoints.get(k));at=k}
    else if(dest<at){current=fresh(init,false,tape.version);at=0}
   }
   while(at<dest){
    const before=current.screen;
    if(before==='fight'&&(at===0||steps[at-1][0]==='end'||steps[at-1][0]==='go'||steps[at-1][0]==='reflection')&&marks.at(-1)?.idx!==at&&(!marks.length||marks.at(-1).idx<at)){
     marks.push({idx:at,act:current.act,turn:current.b.turn,name:S.foes[S.alive(current)[0].id].name})
    }
    check(tryAct(current,steps[at]),'回放在第 '+(at+1)+' 步失效');
    at++;
    if(at%stride===0&&!checkpoints.has(at))checkpoints.set(at,structuredClone(current))
   }
   return current
  }
  function branch(){
   check(current.screen!=='result','结算后无法接手');
   const r=structuredClone(current);r.testBranch=true;
   if(r.berth)r.berth.testBranch=true;
   return r
  }
  return {seek,branch,steps,tape,marks,get at(){return at},get run(){return current},next:()=>explain(current,steps[at])}
 }
 function recordInfo(r){
  const {hero,seed,mode,diff,score,won,trial,end,stat,sail,school}=r;
  return {hero,seed,mode,diff,score,won,trial,end,stat:{...stat},sail,school,at:Date.now(),cards:r.deck.map(S.label).slice(0,40),seas:r.seen.seas}
 }
 function finish(book,r,info){
  if(r.storm===1)info.storm=1;
  if(r.gale===1)info.gale=1;
  if(r.surge===1)info.surge=1;
  info.relics=r.relics.slice();info.reason=r.reason||'';info.reflection=r.reflection;
  info.path=r.path.slice();info.life=r.hp;info.max=r.max;info.title=S.harbor.title(r);
  if(r.tape&&!r.tape.full)info.tape=structuredClone(r.tape);
  if(r.charter)info.charter=structuredClone(r.charter);
  if(r.supply)info.supply=r.supply;
  if(r.hunt)S.pursuit.record(book,r,info);
  if(r.fleet)info.team=structuredClone(r.fleet.seats);
  let bytes=0;
  for(const x of [...(book.history||[]),...(book.freeHistory||[])].sort((a,b)=>b.at-a.at)){
   if(!x.tape)continue;
   bytes+=x.tape.data.length;
   if(bytes>320000)delete x.tape
  }
  const stats=book.sailing??={count:0,wins:0,cards:0,elites:0,bosses:0,feints:0,aid:0,fleet:0,duels:0,daily:0,heroes:Array.from({length:S.heroes.length},()=>[0,0,0,0]),points:0};
  const h=stats.heroes[r.hero]??=[0,0,0,0];
  if(!r.charter){
   stats.count++;stats.wins+=Number(r.won);stats.cards+=r.stat.plays;
   stats.elites+=r.stat.elites;stats.bosses+=r.stat.bosses;
   stats.feints+=r.stat.feints||0;
   if(r.mode===3)stats.daily++;
   h[0]++;h[1]+=Number(r.won);h[2]=Math.max(h[2],r.score);if(r.won)h[3]=Math.max(h[3],r.diff+1)
  }else{
   if(r.fleet){stats.aid+=r.fleet.seats.reduce((s,x)=>s+x.resonated,0);stats.fleet+=Number(r.won)}
   stats.duels+=r.enemyTrail?.wins||0
  }
 }
 function alternate(book,r){
  if(r.screen!=='result'||r.reported)return 0;
  r.reported=true;r.payout=0;
  const list=book.freeHistory??=[],entry=recordInfo(r);
  list.unshift(entry);list.length=Math.min(18,list.length);
  finish(book,r,entry);return 0
 }
 function archive(book){
  return [...(book.history||[]),...(book.freeHistory||[])].sort((a,b)=>(b.at||0)-(a.at||0))
 }
 function entry(book,tape){
  const r=resume(tape);
  check(r.screen==='result','仅可登记已结算的航程');
  check(tape.version===version,'旧航迹可回放与接手，不参加新版同图榜');
  check(!r.supply&&!r.memoryMode&&!r.charter,'通商补给、前尘继承、同舟与自定航程可复盘，不进同图榜');
  const list=book.visitors??=[];
  check(!list.some(x=>x.tape.data===tape.data&&JSON.stringify(x.tape.start)===JSON.stringify(tape.start))&&
   !book.history.some(x=>x.tape?.data===tape.data&&JSON.stringify(x.tape.start)===JSON.stringify(tape.start)),'这份航迹已经在榜上');
  const obj=recordInfo(r);obj.tape=structuredClone(tape);obj.friend=true;
  list.unshift(obj);list.length=Math.min(list.length,16);
  while(list.length>1&&list.reduce((s,x)=>s+x.tape.data.length,0)>180000)list.pop();
  return obj
 }
 function board(book,seed,mode=3){
  return [...book.history,...(book.visitors||[])].filter(x=>x.seed===seed&&x.mode===mode&&x.tape?.version===version&&!x.tape.start.supply&&!x.tape.start.memoryMode)
   .sort((a,b)=>Number(b.won)-Number(a.won)||b.score-a.score||a.stat.turns-b.stat.turns)
 }
 S.chronicle={version,compatible,cap,action,parse,append,start,begin,fresh,resume,readCode,share,tryAct,explain,player,finish,alternate,archive,entry,board}
})(globalThis.ShanhaiLib);
