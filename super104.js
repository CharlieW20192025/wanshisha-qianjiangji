// 万境星途。活动目录由编号计算，存档只保留每项的完成标志与当前追踪。
window.SuperArc=(()=>{
'use strict';
const halls={
 star:['星际塔防','战役通关，或无尽守过第 5 波','orbit95','gate-star93'],
 tide:['鹤影潮生','任务或闯关获胜，或无尽击破首领后结算','bg_prestige_neon','gate-tide'],
 poker:['扑克馆','在任一牌桌获胜','poker821','open-poker67'],
 trial:['十境战局','完成任一战局并获胜','bg_lol_demacia','open-trial67'],
 crane:['鹤引三境','在三境中赢得一场','pavilion85','open-crane'],
 ink:['一纸风云','在简化身份局中获胜','bg_ev_war','gate-ink'],
 arcade:['千戏馆','解开任意一局棋盘','bg_ev_quiz'],
 festival:['万史历','完成任一活动的全部分战','bg_ev_expedition'],
 relay:['追鹤令','通过一条路线，或无尽完成 10 次动作','bg_lol_ionia'],
 chase:['双城追逐','完成路线目标，或无尽坚持 90 秒','bg_lol_piltover'],
 main:['常规战场','赢得一局常规人机对战','bg_classical'],
 sky:['星轨解谜','接通任一超级活动的星轨','bg_winter']
};
const ids=Object.keys(halls),N=10000,PAID=1<<12,SKY=1<<13,bits=(1<<14)-1;
const chapters=[
 ['烽火初燃','star','双馆共战','首战在星门和潮生中选一，第二战任选一项。'],
 ['赌城夜航','poker','先声夺人','先赢下指定牌局，再向两馆之一发起挑战。'],
 ['九州行记','festival','三选二','跨越两处险境即可过关，顺序不限。'],
 ['十境破军','trial','破阵夺旗','突破指定战局，再从两路中选择援军。'],
 ['霜星堡垒','star','星门合围','通关指定塔防战役，再完成支援任务。'],
 ['沧海飞鹤','tide','三路并进','在四个场馆中拿下三场胜利。'],
 ['长街逐影','chase','夜行接力','在两条赛道中选一条，再完成一项智斗。'],
 ['墨阵藏锋','ink','双将决胜','先以身份取胜，再打通两条战线。'],
 ['机关藏星','arcade','解印远征','先解开指定棋局，再从两项远征中夺胜。'],
 ['万境会师','main','三幕决战','依次通过前锋、奇谋、决战三幕，每幕各胜一项。']
];
const lands='天河 赤壁 雁门 孤山 临安 归墟 敦煌 长乐 函谷 蓬莱'.split(' '),omens='破晓 凝霜 风起 听雨 焚沙 暮雪 回澜 落日 清夜 春雷'.split(' '),orders='先锋 伏兵 铁骑 火羽 苍龙 照影 奇策 云台 折戟 凯旋'.split(' ');
const pad=(n,l=5)=>String(n).padStart(l,'0'),valid=n=>Number.isInteger(n)&&n>0&&n<=N;
const actor=()=>String(window.__WSS_CURRENT_USER||'guest'),today=()=>getTodayKey();
const listModes=k=>k==='trial'?Trial67.list:Poker67.list;
function route(id){
 if(!valid(id))throw RangeError('未知活动');
 const i=(id-1)%10,j=(id-1-i)/10,chapter=chapters[i];
 const p=listModes('poker'),t=listModes('trial');
 const tasks=[],groups=[];
 const task=(hall,mode=null)=>({hall,mode});
 const stage=(need,...items)=>{
  const first=tasks.length;
  for(const x of items)tasks.push({...typeof x==='string'?task(x):x,bit:1<<tasks.length,group:groups.length});
  groups.push({first,end:tasks.length,need})
 };
 const a=task('arcade',1+(j*37+i*109)%1000),f=task('festival',1+((id-1)*83)%1152);
 const b=task('poker',p[(j*7+i)%p.length].id),r=task('trial',t[(j*3+i)%t.length].id);
 const s=task('star',1+(j*13+i)%48),c=task('chase',j%3+1),h=task('relay',(j+1)%3+1);
 switch(i){
  case 0:stage(1,'star','tide');stage(1,a,f,'poker');break;
  case 1:stage(1,b);stage(1,r,f);break;
  case 2:stage(2,f,a,'crane');break;
  case 3:stage(1,r);stage(1,a,'ink');break;
  case 4:stage(1,s);stage(1,f,b);break;
  case 5:stage(3,'tide','crane',f,a);break;
  case 6:stage(1,c,h);stage(1,a,b);break;
  case 7:stage(1,'ink');stage(2,'main',f,b);break;
  case 8:stage(1,a);stage(1,s,'crane');break;
  case 9:stage(1,h,c,'tide');stage(1,f,a);stage(1,'main',r,'star');break;
 }
 const z=(j+i*137)%1000;
 const need=groups.reduce((n,x)=>n+x.need,0);
 return {id,i,j,chapter,tasks,groups,need,title:lands[z%10]+omens[Math.floor(z/10)%10]+' · '+orders[Math.floor(z/100)],gold:180*need+30*i,points:20*need+5*i}
}
function label(t){
 const {hall:k,mode:m}=t;
 if(!m)return halls[k][1];
 if(k==='arcade')return '第 '+m+' 局 · '+(Arcade91.stageName?.(m)||'解开棋盘');
 if(k==='festival')return '第 '+m+' 场 · '+WSS_EVENTS.getById(m).name;
 if(k==='star')return '通过战役第 '+m+' 关';
 if(k==='relay')return '通过'+['花灯桥','机巧巷','双城夜'][m-1];
 if(k==='chase')return '完成'+['灯市飞花','雾港潜行','落日钟楼'][m-1];
 return '赢得「'+listModes(k).find(x=>x.id===m)?.name+'」'
}
function read(p=PROFILE){
 const v=p.arc104;
 return {active:valid(v?.active)?v.active:0,flags:v?.flags||{}}
}
function flags(state,id){return (state.flags[id]|0)&bits}
function status(r,mask){
 let won=0,current=r.groups.length;
 for(const [i,g] of r.groups.entries()){
  let n=0;
  for(let j=g.first;j<g.end;j++)if(mask&r.tasks[j].bit)n++;
  won+=Math.min(n,g.need);
  if(n<g.need&&current===r.groups.length)current=i
 }
 return {won,current,ready:won===r.need,paid:!!(mask&PAID),star:!!(mask&SKY)}
}
function merge(a,b){
 const x=read({arc104:a}),y=read({arc104:b}),out={active:x.active||y.active,flags:{...x.flags}};
 for(const k of Object.keys(y.flags))if(valid(+k))out.flags[k]=flags(x,k)|flags(y,k);
 return out
}
function daily(q){
 return ids.map((k,i)=>{
  const key='arc104_'+k,active=i<10?10:5,cur=Math.min(1,Number(q.day.counts[key])||0),paid=!!q.day.paid[key];
  return {art:halls[k][2],id:'d-'+key,k:key,name:halls[k][0]+' · '+(k==='sky'?'连星':'首胜'),text:halls[k][1],ic:['globe','swords','cards','sparkle'][i%4],points:active,xp:90,gold:180,cur,target:1,paid,ready:cur>=1&&!paid,extra:true}
 })
}
function mutate(s,id,mask){return {active:s.active,flags:{...s.flags,[id]:mask}}}
function planWin(k,result,patch){
 if(!Object.hasOwn(halls,k)||result?.win!==true||result.owner!==actor()||window.__wssCanWrite81?.()===false||Credit89.stale)return '';
 const q=WssJourney.state(),day=q.day;
 if(day.date!==today())return '';
 const key='arc104_'+k,first=!day.counts[key],s=read(),id=s.active;
 let next=s,notice=[];
 if(first)notice.push(halls[k][0]+'日常达成');
 if(k==='sky'){
  if(!valid(result.mode)||!same()||$('#sky').hidden||selected!==result.mode||!Number.isInteger(result.moves)||result.moves<=0)return '';
  next=mutate(s,result.mode,flags(s,result.mode)|SKY);
  Atlas110.starDone(patch,result.mode,result.moves)
 }else if(id){
  const r=route(id),mask=flags(s,id),st=status(r,mask);
  const item=r.tasks.find(t=>t.group===st.current&&!(mask&t.bit)&&k===t.hall&&(t.mode===null||(t.mode===result.mode&&!(k==='star'&&result.endless))));
  if(item&&!st.paid){
   const now=mask|item.bit,after=status(r,now);
   next=mutate(s,id,now);
   notice.push('星途 '+pad(id)+' · '+(after.ready?'可领奖':after.won+'/'+r.need))
  }
 }
 const earned=k==='sky'&&!first&&(flags(s,result.mode)&SKY)?'':window.Wishes?.fight(patch,k,result);
 if(earned)notice.push(earned);
 const wake=Atlas110.plan(k,result,patch);
 if(wake)notice.push(wake);
 if(next!==s)patch.arc104=next;
 if(k==='sky'&&!(flags(s,result.mode)&SKY))patch.yuanbao=(PROFILE.yuanbao||0)+60;
 if(first){
  const jq={...q,day:{...day,counts:{...day.counts,[key]:1}}};
  WssJourney.arcScore(jq);patch.journey67=jq
 }
 return notice.join('　')
}
function recordWin(k,result){
 const patch={},msg=planWin(k,result,patch);
 if(!Object.keys(patch).length)return '';
 if(!Atlas110.commit(patch,true))return '活动进度未保存，请检查存储与账号';
 WssJourney.refresh();refresh();window.Wishes?.refresh();return msg
}
function consolation(k,result){
 if(!['main','trial','crane','ink','tide','star'].includes(k)||result?.win!==false||result.owner!==actor())return '';
 const patch={},msg=window.Wishes?.fight(patch,k,result);
 if(!msg)return '';
 if(!Atlas110.commit(patch,true))return '惜败进度未保存，请检查存储与账号';
 window.Wishes?.refresh();toast(msg);return msg
}
function report(k,result){
 try{
  const msg=recordWin(k,result);
  if(msg&&k!=='sky')toast(msg);
  return msg
 }catch(e){console.warn('超级活动进度',e);return ''}
}
function toast(msg){
 const el=document.createElement('div');
 el.textContent=msg;el.setAttribute('role','status');
 el.style.cssText='position:fixed;z-index:2147483646;pointer-events:none;inset:auto auto max(6dvh,24px) 50%;transform:translateX(-50%);background:#0a2137f2;color:#ffe7ac;box-shadow:0 8px 40px #0009;border:1px solid #ad915b;border-radius:8px;padding:10px 16px;font:600 13px/1.45 system-ui;max-width:95vw;width:max-content;text-align:center';
 const dest=document.querySelector('dialog[open]:last-of-type')||[...document.querySelectorAll('dialog[open]')].at(-1)||document.body;
 dest.append(el);setTimeout(()=>el.remove(),3000)
}
function play(t){
 const k=t.hall,m=t.mode;
 if(k==='sky'){
  const s=read();let n=1;
  while(n<=N&&(flags(s,n)&SKY))n++;
  open(valid(m)?m:n<=N?n:1);puzzle();return
 }
 if(dlg?.open)dlg.close();
 document.getElementById('btn-close-calendar')?.click();
 if(k==='star'&&m)return window.ArcTower(m);
 if(k==='festival'&&m)return WSS_EVENTS.openStage(m);
 if(k==='arcade'&&m)return Arcade91.openStage(m);
 if(k==='arcade'||k==='festival')return openWssCalendar(k==='festival'?'archive':'arcade');
 if(k==='relay'||k==='chase')return ArcCover(k,m||undefined);
 if(k==='poker'||k==='trial'){if(m)return ArcPavilion(m)}
 switchTab('play');
 if(k==='main')return window.openWssBattleDrawer?.();
 document.getElementById(halls[k][3])?.click()
}
function refresh(){
 const el=document.getElementById('stage-cal-sub');
 if(!el)return;
 const s=read(),id=s.active,tab=document.getElementById('arc104-open');
 let txt='超级活动 · 1万';
 if(id){
  const r=route(id),st=status(r,flags(s,id));
  txt=st.ready?'超级活动可领':'星途 '+st.won+'/'+r.need
 }
 if(el.textContent!==txt)el.textContent=txt;
 if(tab){tab.textContent='万境星途';tab.dataset.alert=id&&txt.endsWith('可领')?'1':''}
}


let dlg,root,owner,slot,selected=1,mode='all',kind='',query='',page=0,subset=[],ticket=0,token=0,preview=-1,scroll=0;
const $=s=>root.querySelector(s),pageSize=8;
const same=()=>dlg?.open&&owner===PROFILE&&slot===actor();
window.Credit89?.watch?.('sky',()=>{
 if(!dlg?.open||!root||$('#sky')?.hidden)return null;
 const grid=$('.sk-deck');
 return same()&&grid&&!grid.dataset.end?'sky':''
});
const act=(action,txt,cls='',off=false,attr='')=>`<button type="button" class="${cls}" data-op="${action}" ${off?'disabled':''} ${attr}>${txt}</button>`;
const icon=s=>Atlas110.glyph(s);
const symbols={star:'hull',tide:'sail',poker:'seal',trial:'sword',crane:'leaf',ink:'clue',arcade:'lamp',festival:'map',relay:'wind',chase:'bow',main:'flag',sky:'star'};
const paint=n=>`url('ink/scene92-${n}-s.webp')`;
const artworks=[[34,12,11,22,33],[66,71,69,52,65],[40,43,62,48,41],[8,44,24,28,7],[9,26,59,57,17],[21,30,27,3,20],[55,53,54,47,46],[64,45,63,36,68],[67,31,35,32,18],[25,58,51,13,70]];
const landscape=r=>artworks[r.i][(r.j*3+Math.floor(r.j/5))%5];
const titleArt=r=>r.j%5===0?`url(ink/delta110/orrery.webp),url(ink/delta110/orrery-s.webp)`:`url(${Atlas110.scene(landscape(r))}),${paint(landscape(r))}`;
const locations=()=>['all','ongoing','ready','pins','paid','new'];
const names=['全部','续玩','可领','收藏','已领','未领'];
function mount(){
 dlg=document.createElement('dialog');dlg.id='arc104';dlg.setAttribute('aria-label','超级活动 · 万境星途');
 dlg.style.cssText='margin:auto;padding:0;border:0;width:min(1560px,100vw);height:min(1000px,100dvh);max-width:100vw;max-height:100dvh;background:#061524;color:#edf6ff;border-radius:0;box-shadow:0 24px 90px #000b;overflow:hidden';
 document.body.append(dlg);
 const host=document.createElement('div');host.style.height='100%';dlg.append(host);
 root=host.attachShadow({mode:'open'});
 root.innerHTML=(window.WssLetter?.shadow||'')+`<style>*{box-sizing:border-box;scrollbar-width:thin;scrollbar-color:#627c85 #06182936}
[hidden]{display:none!important}
main{
 --paper:#fff2d6;--gold:#ffda90;--sea:#85ebd1;--ash:#b5cada;--line:#b6d6e03d;--brush:Yun110,KaiTi,serif;--rim:#f4cd794d;
 display:grid;height:100%;grid-template-rows:auto minmax(0,1fr);background:linear-gradient(155deg,#062232ef,#081827fa),url(ink/delta110/orrery-s.webp) center/cover;
 color:#ebf5f7;font:15px/1.5 'Microsoft YaHei UI','Microsoft YaHei','PingFang SC',system-ui,sans-serif;text-align:left;overflow:hidden;
}
svg.mark110{display:inline-block;vertical-align:-.18em;width:1.25em;height:1.25em;flex-shrink:0}
button,select,input{font:inherit;border-radius:5px;border:1px solid var(--line);padding:8px 12px;display:inline-flex;gap:.4em;align-items:center;justify-content:center;color:inherit;background:#071c29bc;min-width:0;touch-action:manipulation;cursor:pointer}
input{cursor:text;user-select:text}
:focus-visible{outline:2px solid #fcd790;outline-offset:-2px}
input::placeholder{color:#99adbd}
button:disabled{cursor:default}
button:active:enabled{filter:brightness(.85)}
button.on,button.chosen{background:linear-gradient(135deg,#664625a3,#161f2b);border-color:#e7ba68;color:var(--gold)}
button.gold{color:#382415;font-weight:700;background:linear-gradient(122deg,#ffedb6,#fbcb78);box-shadow:inset 0 0 0 2px #b688456b;border:1px solid #ffe6ae}
header,nav,.mast,.skytop,.find,.pager,.pager label,.prize,.bar,.sideTitle,.foot,.rail{display:flex;align-items:center;gap:10px}
header,.skytop{padding:11px clamp(12px,2vw,30px);background:linear-gradient(115deg,#174050dd,#0a192adb 60%);border-bottom:1px solid var(--rim)}
header strong{color:var(--paper);font:29px/1.1 var(--brush);white-space:nowrap;letter-spacing:.07em}
.rose{display:grid;place-items:center;color:var(--gold);width:41px;height:41px;font-size:25px;border-radius:50%;box-shadow:0 0 0 1px #ceaa5b,inset 0 0 0 4px #122b41,inset 0 0 0 5px #c5a265;background:radial-gradient(#6eb4b373,#03141f)}
nav{margin-left:auto}
nav button{white-space:nowrap;font-size:14px;color:#ecd9aa}
nav button.close{border-radius:50%;width:36px;height:36px;margin-left:10px}
#total{margin-left:11px;color:#b2d9e1;font-size:14px}
.browseBtn{display:none}
.finder{display:grid;min-height:0;grid-template-columns:clamp(312px,28%,425px) minmax(0,1fr)}
aside{display:grid;min-height:0;grid-template-rows:auto auto minmax(0,1fr) auto;padding:clamp(10px,1.3vw,21px);gap:12px;background:#01101a70;border-right:1px solid var(--rim)}
.find input{flex:1;min-width:0}.find select{width:37%;padding-inline:6px}.find select option{background:#0a2435}
.tabs{display:flex;align-items:center;gap:2px}
.tabs button{flex:1;padding:7px 3px;background:transparent;border-color:transparent;color:var(--ash);font-size:14px}
.tabs button.on{background:linear-gradient(#caa76b14,#caa76b2e);color:var(--gold);border-color:transparent transparent #ecc587}
#cards{position:relative;overflow-y:auto;display:flex;flex-direction:column;gap:7px;padding-right:3px;overscroll-behavior:contain;scroll-padding-top:8px}
#cards button{flex:auto;display:flex;padding:5px;min-height:62px;max-height:108px;gap:10px;text-align:left;width:100%;background:#17304382}
#cards button.on{border-color:#ffdf98;background:linear-gradient(125deg,#8d6d3b4a,#17303e);box-shadow:inset 3px 0 0 #ffd384}
#cards button>i,.choices button i{display:block;flex:none;background-size:cover;background-position:center;border-radius:3px;border:1px solid #ffedba50}
#cards button>i{height:100%;min-height:47px;width:clamp(49px,4.7vw,75px);color:#ffb4a4;position:relative}
#cards i svg{position:absolute;top:2px;right:3px;color:#ffc8ab;fill:#b53538;filter:drop-shadow(0 1px 2px #12100a)}
#cards button>div,.choices button>div,.sidegames button>div{flex:1;display:grid;gap:2px}
small{font-size:13px;color:var(--ash);font-weight:400;line-height:1.44}
#cards button em{min-width:39px;text-align:center;font:normal 13px/1.5 inherit;font-style:normal;font-size:13px;color:var(--sea)}
#cards .bright em{background:#ffd786;color:#542609;border-radius:4px}
.empty{padding:24px 12px;text-align:center;display:flex;flex-direction:column;align-items:center;gap:10px;color:var(--ash)}
.empty p{margin:0}.empty>svg{color:var(--gold);font-size:44px}
.empty.big{height:100%;justify-content:center;background:linear-gradient(#041c2cbd,#0c1f32f0),url(ink/delta110/orrery.webp) center/cover}
.pager{justify-content:space-between;gap:5px}
.pager button{font-size:13px;padding:7px 9px;color:#f7e7c2}
.pager button:disabled{opacity:.45}
.pager label{font:14px/1.4 system-ui;gap:5px;color:#bad4da}
#page{width:60px;text-align:center;appearance:textfield;padding:6px 4px}
#page::-webkit-inner-spin-button,#page::-webkit-outer-spin-button{appearance:none}
article{min-width:0;min-height:0;overflow-y:auto;overscroll-behavior:contain;background:radial-gradient(ellipse at 80% 90%,#20304a56,transparent),linear-gradient(145deg,#0b2938,#091a29);display:flex;flex-direction:column}
.hero{position:relative;isolation:isolate;flex:1 0 auto;display:flex;flex-direction:column;justify-content:space-between;gap:20px;min-height:clamp(272px,39dvh,446px);padding:clamp(21px,2.4vw,40px) clamp(22px,3vw,51px) 18px;overflow:hidden}
.hero::before,.hero:after{content:'';position:absolute;inset:0;z-index:-1}
.hero:before{background-image:var(--art);background-size:cover;background-position:50% 45%}
.hero:after{background:linear-gradient(90deg,#041224df,#05152694 38%,#04152a08 82%),linear-gradient(0deg,#082332 1%,#081e2da8 19%,transparent 43%)}
.skycopy{margin-block:auto;text-shadow:0 2px 9px #000c;max-width:62%}
.folio{display:flex;align-items:center;gap:13px;letter-spacing:.15em;color:var(--gold);font-size:15px}
.folio span{font:600 13px/1.4 system-ui;letter-spacing:.13em;border-left:1px solid var(--rim);padding-left:12px;color:#d4ecff}
h2{font:clamp(36px,4.3vw,70px)/1.16 var(--brush);letter-spacing:.025em;color:var(--paper);margin:10px 0}
.hero p{margin:0;font-size:15px;line-height:1.6}
.hero p b{color:#8bffe2}
.prize{color:var(--gold);font-size:15px;gap:6px;margin-top:12px;font-weight:600}
.heart{position:absolute;right:18px;top:18px;font-size:14px;border-radius:24px;background:#06192ed1;border-color:#ecd0959e;color:var(--paper)}
.loved svg{fill:#dc6a53}
.rail{width:min(100%,735px);gap:12px}
.rail hr{height:2px;flex:1;border:0;background:repeating-linear-gradient(90deg,#edda8b 0 5px,transparent 5px 8px);box-shadow:0 0 8px #ffc95c8c}
.rail button{gap:10px;padding:5px 10px 5px 6px;text-align:left;background:#031523ca;border-color:#cab7835e;color:#efdfbd;line-height:1.6;min-width:0}
.rail button i,.finals{display:grid;place-items:center;border-radius:50%;width:36px;height:36px;color:var(--gold);background:#544b2d54;border:1px solid #d0ab6e;flex:none;position:relative}
.rail button small{display:block;color:#c7d9db;font-size:12px}
.rail .check i,.finals.ready{background:#186054;border-color:#87e2bf;color:#b5ffec}
.rail button.here{background:linear-gradient(125deg,#5f3826ef,#44301df5);border-color:#ffdf9d;color:#ffdb93}
.rail .lock i{color:#d3e5ec;background:#142434;border-color:#adcde358}
.rail .flag i{background:linear-gradient(150deg,#cb6732,#782210);color:#ffebc0;box-shadow:0 0 12px #fed38c70}
.rail .flag i:after{content:'';position:absolute;inset:-4px;border-radius:50%;border:1px dashed #ffeeb9}
main:not(.eco) .flag i:after{animation:orb110 28s linear infinite}
@keyframes orb110{to{transform:rotate(360deg)}}
.finals{display:flex;width:auto;gap:6px;border-radius:30px;background:#08192bec;padding:0 12px}
.finals b{font-size:14px}
.chapter{padding:6px clamp(22px,3vw,51px) clamp(14px,2vh,28px);display:grid;gap:10px}
.bar{justify-content:space-between;min-height:44px}
.bar>div{display:flex;align-items:baseline;gap:12px}
.bar strong{font:29px/1.3 var(--brush);color:#f8e6be}
.bar span{font-size:14px;color:var(--ash)}
.bar button{min-width:132px}
.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.choices.alone{grid-template-columns:1fr}
.choices button,.sidegames button{justify-content:flex-start;gap:13px;text-align:left;border-color:#a1bfc14d;background:linear-gradient(135deg,#163b47,#0b2939);padding:7px}
.choices button b,.sidegames button b{font-size:16px;color:#ffedc1}
.choices button em{color:var(--sea);font-style:normal;padding-right:4px}
.choices button i{width:clamp(58px,6vw,100px);height:100%;min-height:51px}
.choices button:disabled:not(.passed){background:#06162682}
.choices button:disabled:not(.passed) i{filter:saturate(.28)}
.choices button.passed{border-color:#53bdb676;background:linear-gradient(140deg,#105444,#0e3541)}
.help,.foot{font-size:13px;color:var(--ash)}
.sideTitle{border-top:1px solid var(--rim);padding-top:11px;color:#adc5d0;font-size:13px}
.sideTitle span{color:var(--gold);font-size:15px}
.sidegames{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.sidegames button{padding:13px 16px;background:linear-gradient(110deg,#0b1742ef,#0d1d39af),url(ink/delta110/orrery-s.webp) center/cover;color:#b6dcff}
.sidegames .river{background:linear-gradient(110deg,#06333ff7,#03213ca8),url(ink/scene92-3-s.webp) center/cover;color:#a8ffef}
.sidegames button i{border-radius:50%;display:grid;place-items:center;width:41px;height:41px;border:1px solid #ead4a775;font-size:23px;background:#081d35c4}
.sidegames small{color:#dfefe8}
.foot{justify-content:end}
#sky{display:grid;grid-template-rows:auto minmax(0,1fr);min-height:0}
main:has(#sky:not([hidden])) header{display:none}
main:has(#sky:not([hidden])){grid-template-rows:minmax(0,1fr)}
.skytop strong{font-size:18px;color:var(--paper)}
#skystate{margin-left:auto;color:var(--gold);font-weight:600}
#puzzle{min-height:0}
output{position:absolute;bottom:10%;left:50%;transform:translateX(-50%);border-radius:6px;pointer-events:none;text-align:center;max-width:94%;width:max-content;color:#fff0be;padding:11px 18px;background:#072530f5;border:1px solid #d9b072;box-shadow:0 8px 32px #07141cd1}
@media(hover:hover){
 button:enabled:hover{border-color:var(--gold);filter:brightness(1.14)}
 #cards button:hover{border-color:var(--gold)}
 .choices button:enabled:hover,.sidegames button:enabled:hover{box-shadow:inset 0 0 17px #adceca18}
}


@media(max-width:1190px),(max-height:735px){
 main{font-size:14px}
 header,.skytop{padding:9px 15px}header strong{font-size:26px}
 nav button{padding:7px 10px}
 .hero{min-height:245px;padding:17px 22px 11px;gap:13px}
 .hero p,.prize,.folio{font-size:14px}
 .hero h2{font-size:39px;margin:8px 0}
 .prize{margin-top:7px}
 .rail{gap:9px}
 .rail button{gap:7px;padding-right:8px}.rail button i{width:30px;height:30px}
 .finder{grid-template-columns:305px minmax(0,1fr)}
 aside{padding:10px;gap:7px}
 .tabs button{font-size:13px}
 .chapter{padding:7px 21px 14px;gap:8px}
 .choices button{padding:5px;gap:9px}
 .choices button b,.sidegames button b{font-size:14px}
 .choices button i{width:51px;min-height:45px}
 .sideTitle{padding-top:8px}
 .sidegames button{padding:9px}
 .help,.foot,small{font-size:12px}
 .bar{min-height:35px}.bar strong{font-size:25px}
}
@media(max-width:880px){
 .finder{grid-template-columns:minmax(0,1fr)}
 .finder:not(.browse) aside,.finder.browse article{display:none}
 .browseBtn{display:inline-flex}
 #total{margin:0;font-size:12px}
 .mast{flex-direction:column;align-items:start;gap:2px}
 .days{display:none}
 .finder.browse aside{width:100%;border:0;gap:10px;padding:12px 16px}
 .pager{justify-content:center;gap:25px}
 #cards{gap:9px}
 #cards button{max-height:128px}
 #cards button small{font-size:13px}
 #cards button>i{width:25%}
 #cards button b{font-size:16px}
 #cards button em{margin-right:8px}
 .hero{min-height:clamp(250px,31dvh,350px)}
 .hero h2{font-size:clamp(38px,6vw,52px)}
 .hero p{font-size:15px}
}
@media(max-width:600px){
 header,.skytop{padding:9px 11px;gap:7px}
 .rose{display:none}
 header strong{font-size:22px}
 nav{gap:6px}.mast{max-width:37%}
 nav button{font-size:12px;padding:6px 8px;min-height:35px}
 nav button[data-op=home] span{display:none}
 nav button.close{height:33px;width:33px;min-height:0;margin:0}
 .hero{min-height:clamp(226px,32dvh,302px);padding:15px 13px 8px;gap:10px}
 .hero:before{background-position:53% center}
 .hero:after{background:linear-gradient(90deg,#041224d9,#05152649 71%,transparent),linear-gradient(0deg,#092330,#061b3191 27%,transparent 71%)}
 .hero h2{font-size:clamp(29px,7.8vw,43px);letter-spacing:0;margin:11px 0}
 .heart{right:11px;top:12px;font-size:12px;padding:6px 10px}
 .skycopy{max-width:83%}
 .hero p,.folio,.prize{font-size:13px}
 .folio span{font-size:11px}
 .rail{width:100%;gap:4px}
 .rail button{flex:1;gap:4px;padding:4px 2px;justify-content:center;line-height:1.4}
 .rail button i{height:24px;width:24px;font-size:11px}
 .rail button small{font-size:10px;letter-spacing:-.03em;white-space:nowrap}
 .rail hr{flex:0 0 8px}
 .finals{padding:0 4px;gap:3px}
 .finals b{font-size:12px}
 .finals svg{display:none}
 .chapter{padding:6px 13px 14px;gap:8px}
 .choices{grid-template-columns:1fr;gap:7px}
 .choices button{padding:6px 10px 6px 6px}
 .choices button i{width:62px;min-height:43px}
 .choices button em{font-size:16px}
 .choices button b{font-size:15px}
 .bar strong{font-size:22px}
 .bar span{font-size:12px}
 .bar>div{gap:6px}
 .bar button{padding:7px 9px;min-width:84px;font-size:13px}
 .sideTitle{font-size:12px;gap:7px;align-items:baseline}
 .sideTitle span{white-space:nowrap;font-size:14px}
 .sidegames button{gap:5px;padding:10px 7px}
 .sidegames button>svg{display:none}
 .sidegames button i{width:27px;height:27px;font-size:15px}
 .sidegames button b{font-size:13px}
 .foot{justify-content:center}
 .skytop button{font-size:13px;min-height:34px;padding:6px 9px}
 .skytop strong{font-size:14px}
 #skystate{font-size:13px}
}
@media(max-width:370px){
 header{padding:8px}header strong{font-size:20px}
 nav{gap:4px}nav button{padding:6px;font-size:12px}
 .browseBtn svg,#total{display:none}
 .rail button i{display:none}.rail hr{flex-basis:5px}
 .rail button{font-size:13px}
 .skycopy{max-width:93%}
 .chapter{padding-inline:9px}
 .sidegames button i,.skytop strong{display:none}
 .sidegames{gap:5px}
 .foot{font-size:11px}
 .bar>div{flex-direction:column;line-height:1.2;gap:0}
}
@media(max-height:515px) and (min-width:540px){
 .mast{flex-direction:row;align-items:center;gap:6px}
 header,.skytop{gap:7px;padding:4px 11px}
 .rose,nav .days{display:none}
 header strong{font-size:24px}#total{font-size:12px}
 nav button,.skytop button{font-size:12px;padding:5px 10px;min-height:30px}
 .skytop strong{font-size:15px}
 nav button.close{width:30px;height:30px;min-height:0}
 .hero{flex-grow:0;min-height:139px;padding:9px 14px;gap:7px}
 .hero h2{font-size:30px;line-height:1.1;margin:5px 0}
 .hero p,.prize,.folio,.folio span{font-size:12px}
 .prize{margin:0;position:absolute;right:13px;bottom:13px;background:#062135dd;padding:6px;border-radius:5px}
 .rail{max-width:68%;gap:6px}
 .rail button{font-size:12px;line-height:1.3;padding:3px 8px}
 .rail button small{font-size:10px}
 .rail button i{width:23px;height:23px;font-size:11px}
 .rail hr{min-width:5px}
 .finals{height:29px;padding-inline:7px}
 .finals b{font-size:12px}
 .skycopy{max-width:77%}
 .heart{font-size:12px;padding:5px 9px;right:12px;top:12px}
 .chapter{padding:4px 14px 11px;gap:7px}
 .bar{min-height:28px}.bar button{padding:5px 10px;font-size:12px;min-width:100px}
 .bar strong{font-size:22px}.bar span{font-size:12px}
 .choices{grid-template-columns:repeat(2,minmax(0,1fr))}
 .choices:has(>:nth-child(3):last-child){grid-template-columns:repeat(3,minmax(0,1fr))}
 .choices button{padding:5px 8px;gap:7px}
 .choices button i{width:48px;min-height:41px}
 .finder.browse aside{padding:7px 13px;gap:5px;grid-template-columns:1fr 1fr;grid-template-rows:auto minmax(0,1fr) auto}
 #cards{grid-column:span 2;display:grid;grid-template-columns:1fr 1fr;gap:6px;grid-auto-rows:minmax(57px,1fr)}
 #cards button{min-height:56px}
 #cards button>i{min-height:42px;width:51px}
 #cards button small{font-size:11px}#cards button b{font-size:13px}
 .pager{grid-column:span 2}.find input,.find select,.tabs button,.pager button{padding:5px;font-size:13px}
}
@media(max-height:515px) and (max-width:726px) and (min-width:540px){
 .choices button i,.finals svg,.rose{display:none}
 .prize{font-size:11px;gap:1px}
 .rail{max-width:65%;gap:3px}
 .rail button{padding:4px}
 .rail button small{display:none}
 .rail button i{width:22px;height:22px}
}
/* arc132 · 只有全宽浏览列表时才适合两列。 */
.finder aside{min-width:0}
#cards button>div{min-width:0}
#cards button :is(b,small){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
@media(max-height:515px) and (min-width:881px){
 .finder aside,.finder.browse aside{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr) auto;gap:5px;padding:7px 10px}
 .finder aside #cards{grid-column:1;display:flex;gap:6px;min-width:0;min-height:0;overflow-x:hidden}
 .finder aside #cards button{flex:0 0 55px;gap:8px}
 .finder aside .pager{grid-column:1}
 .finder aside .find,.finder aside .tabs,.finder aside .pager{min-width:0;gap:4px}
 .finder aside .tabs button{padding:5px 1px;white-space:nowrap;font-size:12px}
 .find input,.find select{width:0}
 .find select{width:43%}
 .finder aside .pager button{font-size:12px;white-space:nowrap}
}
@media(max-height:515px) and (max-width:880px) and (min-width:540px){
 .finder.browse aside{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}
 .finder.browse aside #cards{grid-template-columns:repeat(2,minmax(0,1fr))}
 .find input{width:0}
 .find select{width:44%}
 .finder.browse .tabs button{padding:5px 0;white-space:nowrap;font-size:12px}
}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style>
 <main><header><div class="rose">${icon('compass')}</div><div class="mast"><strong>万境星途</strong><span id="total"></span></div>
 <nav>${act('browse',icon('list')+'<span>目录</span>','browseBtn')}${act('tracked','追踪中')}${act('home',icon('boat')+'<span>今日行旅</span>','','','aria-label="今日行旅"')}${act('daily','每日任务','days')}${act('close',icon('close'),'close',false,'aria-label="关闭万境星途"')}</nav></header>
 <section class="finder"><aside>
 <div class="find"><input id="query" type="search" maxlength="28" placeholder="编号或路线名" aria-label="查找活动"><select aria-label="选择场馆" id="hall"><option value="">全部场馆</option>${ids.filter(x=>x!=='sky').map(k=>'<option value="'+k+'">'+halls[k][0]+'</option>').join('')}</select></div>
 <div class="tabs">${locations().map((k,j)=>act('tab '+k,names[j])).join('')}</div>
 <div id="cards"></div><div class="pager">${act('prev',icon('back')+'上页')}<label><input id="page" type="number" min="1" aria-label="跳转页码"><span id="pages"></span></label>${act('next','下页'+icon('arrow'))}</div>
 </aside><article id="detail"></article></section>
 <section hidden id="sky"><div class="skytop">${act('back',icon('back')+'星途')}<strong id="skytitle"></strong><span id="skystate"></span>${act('home','行旅','returnTrip')}</div><div id="puzzle"></div></section>
 <output role="status" hidden></output></main>`;
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-op]');if(!b||b.disabled||!root.contains(b))return;
  if(!same()){reset();return}
  const [op,v]=b.dataset.op.split(' ');
  if(op==='close'){dlg.close();return}
  if(op==='home'){dlg.close();openWssCalendar('home');return}
  if(op==='back'){home();return}
  if(op==='browse'){$('section').classList.add('browse');return}
  if(op==='daily'){dlg.close();document.getElementById('btn-close-calendar')?.click();WssJourney.show("day",true);return}
  if(op==='tracked')return select(read().active||selected||1,true);
  if(op==='tab'&&locations().includes(v)){mode=v;filter();return}
  if(op==='prev'||op==='next'){goto(page+(op==='next'?1:-1));return}
  if(op==='select')return select(+v,false);
  if(op==='clear')return select(read().active||1,true);
  if(!valid(selected))return;
  if(op==='pin'){const msg=Atlas110.pin(selected);if(mode==='pins')filter(selected);else draw();tell(msg);return}
  if(op==='look'){preview=+v;const top=$('#detail').scrollTop;renderDetail();$('#detail').scrollTop=top;return}
  if(op==='sky')return puzzle();
  if(op==='river'){dlg.close();return Atlas110.openTrip(selected)}
  if(op==='claim')return claim();
  if(op==='track')return track();
  if(op==='continue'){
   const s=read();
   for(let n=0;n<N;n++){const id=(selected+n)%N+1;if(!(flags(s,id)&PAID))return select(id,true)}
   return tell('所有主线均已完成')
  }
  if(op==='go'){
   const r=route(selected),s=read(),m=flags(s,selected),st=status(r,m),t=r.tasks[+v];
   if(!t||t.group!==st.current||st.paid||m&t.bit)return;
   if(track())play(t)
  }
 });
 $('#query').oninput=e=>{if(e.isComposing)return;query=e.target.value.trim().toLowerCase();filter()};
 $('#query').oncompositionend=e=>{query=e.target.value.trim().toLowerCase();filter()};
 $('#hall').onchange=e=>{kind=e.target.value;filter()};
 $('#page').onchange=e=>goto(Number(e.target.value)-1);
 $('#page').onkeydown=e=>{if(e.key==='Enter'){goto(+e.target.value-1);e.target.blur()}};
 dlg.addEventListener('close',()=>{if(!dlg.open){token++;$('#puzzle').replaceChildren()}});
 dlg.addEventListener('cancel',e=>{if(!$('#sky').hidden){e.preventDefault();home()}else if($('section').classList.contains('browse')&&selected&&matchMedia('(max-width:880px)').matches){e.preventDefault();$('section').classList.remove('browse')}})
}
function tell(msg){
 const out=$('output');out.hidden=false;out.textContent=msg;clearTimeout(ticket);ticket=setTimeout(()=>out.hidden=true,2600)
}
function home(){
 token++;$('#sky').hidden=true;$('section').hidden=false;$('#puzzle').replaceChildren();$('section').classList.remove('browse');filter(selected)
}
function select(id,clear){
 if(!valid(id))return;
 selected=id;preview=-1;
 if(clear){mode='all';query=kind=$('#query').value=$('#hall').value='';home()}
 else{draw();$('section').classList.remove('browse')}
 $('#detail').scrollTop=0
}
function open(id){
 if(!dlg)mount();
 owner=PROFILE;slot=actor();if(!dlg.open)dlg.showModal();$('output').hidden=true;
 $('main').classList.toggle('eco',!Atlas110.motion());
 const s=read(),p=Atlas110.state().pins;
 select(valid(id)?id:s.active||p?.[0]||1,true)
}
function reset(){if(dlg?.open)dlg.close();token++;slot=null;owner=null;selected=1;refresh()}
// 只需十份场馆索引，键入标题时不再构建一万套任务。
let hallIndex;
function filter(seek=0){
 const s=read(),a=Atlas110.state();subset=[];
 const number=/^#?\d+$/.test(query)?+query.replace('#',''):null;
 const search=query.replace(/[\s·]/g,'');
 if(kind&&!hallIndex)hallIndex=chapters.map((_,i)=>new Set(route(i+1).tasks.map(t=>t.hall)));
 const list=mode==='pins'?a.pins||[]:null;
 for(let j=0;j<(list?list.length:N);j++){
  const id=list?list[j]:j+1;
  if(!valid(id)||number!==null&&id!==number)continue;
  const mask=flags(s,id),paid=!!(mask&PAID);
  if(mode==='paid'&&!paid||mode==='new'&&paid||mode==='ready'&&(paid||!mask))continue;
  if(mode==='ongoing'&&!(s.active===id||!paid&&(mask&(PAID-1))||a.skies?.[id]?.length||a.runs?.['a'+id]?.length||!paid&&(mask&SKY||a.best?.['a'+id])))continue;
  const i=(id-1)%10;
  if(kind&&!hallIndex[i].has(kind))continue;
  if(search&&number===null){
   const z=(Math.floor((id-1)/10)+i*137)%1000;
   if(!(lands[z%10]+omens[Math.floor(z/10)%10]+orders[Math.floor(z/100)]+chapters[i][0]+chapters[i][2]).includes(search))continue
  }
  if(mode==='ready'&&!status(route(id),mask).ready)continue;
  subset.push(id)
 }
 const at=subset.indexOf(seek);
 goto(at<0?0:Math.floor(at/pageSize),at>=0?seek:0);
 if(!seek||!selected)$('section').classList.add('browse')
}
function goto(n,seek=0){
 const pages=Math.max(1,Math.ceil(subset.length/pageSize));
 page=Math.max(0,Math.min(Math.trunc(n)||0,pages-1));selected=seek||subset[page*pageSize]||0;preview=-1;
 $('#page').max=pages;$('#page').value=page+1;$('#pages').textContent=' / '+pages;
 $('[data-op=prev]').disabled=!page;$('[data-op=next]').disabled=page+1>=pages;
 $('#cards').scrollTop=0;$('#detail').scrollTop=0;draw();
 const item=$('#cards button.on');if(item&&item.offsetTop+item.offsetHeight>$('#cards').clientHeight)$('#cards').scrollTop=item.offsetTop-10
}
function draw(){
 const s=read(),a=Atlas110.state(),pins=a.pins||[];
 $('#total').textContent='已领取 '+Object.values(s.flags).filter(m=>m&PAID).length+' / 10,000';
 $('[data-op=tracked]').textContent=s.active?'追踪 '+pad(s.active):'当前路线';
 root.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.op==='tab '+mode));
 $('#cards').innerHTML=subset.slice(page*pageSize,page*pageSize+pageSize).map(id=>{
  const r=route(id),[name,k]=r.chapter,st=status(r,flags(s,id));
  const doing=a.skies?.[id]?.length||a.runs?.['a'+id]?.length;
  return act('select '+id,`<i style="background-image:${paint(landscape(r))}">${pins.includes(id)?icon('heart'):''}</i><div><small>${pad(id)}　${name}</small><b>${r.title}</b></div><em>${st.paid?'已领':st.ready?'可领':s.active===id?'追踪':doing?'续玩':st.won+'/'+r.need}</em>`,(id===selected?'on ':'')+(st.ready&&!st.paid?'bright':''),false,'aria-current="'+(id===selected)+'"')
 }).join('')||`<div class="empty">${icon('compass')}<b>${mode==='pins'&&!pins.length?'尚未收藏路线':'没有匹配的路线'}</b><p>${mode==='pins'&&!pins.length?'点亮路线标题旁的心形即可收藏。':'试试其他场馆、编号或进度。'}</p>${act('clear','浏览全部')}</div>`;
 renderDetail()
}
function renderDetail(){
 const d=$('#detail');
 if(!selected){d.innerHTML=`<div class="empty big">${icon('compass')}<b>选择一条路线</b><p>可按场馆、路线名或编号查找。</p>${act('clear','回到推荐路线')}</div>`;return}
 const s=read(),a=Atlas110.state(),r=route(selected),mask=flags(s,selected),st=status(r,mask),[name,k,rule,tip]=r.chapter,active=s.active===selected;
 const pinned=a.pins?.includes(selected),key='a'+selected,stars=a.best?.[key]||0,resume=a.runs?.[key]?.length||0,skies=a.skies?.[selected]?.length||0;
 const at=preview>=0&&preview<r.groups.length?preview:Math.min(st.current,r.groups.length-1),g=r.groups[at],done=at<st.current,lock=at>st.current,n=r.groups.length;
 const pass=r.tasks.slice(g.first,g.end).filter(t=>mask&t.bit).length;
 const legend=done?'本幕已过':lock?'完成前一幕后开启':g.end-g.first===1?'取胜即可通关':'任选 '+g.need+' 项，各胜一次'+(pass?'　·　还差 '+(g.need-pass)+' 项':'');
 const fmt=m=>`<span>${m}</span>`;
 const group=(q,i)=>{
  const p=i<st.current?'check':i>st.current?'lock':'flag',t=['先锋','奇谋','决战'];
  const head=n===3?t[i]:n===1?rule:['上篇','下篇'][i];
  const state=i<st.current?'已过':i>st.current?'未开':'当前';
  return act('look '+i,`<i>${icon(p)}</i><div>${head}<small>${state} · ${q.end-q.first===1?'一战':(q.end-q.first)+' 选 '+q.need}</small></div>`,'step '+(i===at?'here ':'')+p,false,'aria-pressed="'+(i===at)+'"')
 };
 const choices=r.tasks.slice(g.first,g.end).map((t,j)=>{
  const win=mask&t.bit;
  const art=t.hall==='festival'?Atlas110.cardScene(WSS_EVENTS.getById(t.mode)):Atlas110.hallScene[t.hall];
  return act('go '+(g.first+j),`<i style="background-image:${paint(art)}"></i><div><b>${halls[t.hall][0]}</b><small>${label(t)}</small></div><em>${icon(win?'check':lock?'lock':done?'seal':'arrow')}</em>`,win?'passed':'',!!(win||lock||done||st.paid))
 }).join('');
 const sail=st.star?'云帆 +1':'联灯可多带一帆',armor=st.won?'船体 +1':'主线首胜加船体';
 const badge=st.star&&st.paid&&stars>=2;
 const voyage=Voyage110.ports[(selected*7+5)%16];
 const heroTitle=`<div class="folio">${name}<span>${pad(selected)}</span></div><h2>${r.title}</h2>`;
 const button=st.paid?act('continue','下一条'+icon('arrow'),'gold'):st.ready?act('claim','领取奖励','gold'):act('track',active?icon('check')+'追踪中':'追踪活动',active?'chosen':'gold',active);
 d.innerHTML=`<div class="hero" style="--art:${titleArt(r)}">
  ${act('pin',icon('heart')+(pinned?'已收藏':'收藏'),pinned?'heart loved':'heart',false,'aria-pressed="'+!!pinned+'"')}
  <div class="skycopy">${heroTitle}<p><b>${rule}</b>　${tip}</p>
  <div class="prize">${icon('money')} ${r.gold} 元宝　${icon('medal')} ${r.points} 积分</div></div>
  <div class="rail">${r.groups.map(group).join('<hr>')}<hr>
  <div class="finals ${st.ready?'ready':''}">${icon(badge?'medal':st.ready?'check':'seal')}<b>${badge?'满帆':st.paid?'已领':st.ready?'可领':st.won+' / '+r.need}</b></div>
  </div>
 </div>
 <div class="chapter">
  <div class="bar"><div><strong>${n===1?'本章':'第'+['一','二','三'][at]+'幕'}</strong><span>${legend}</span></div>
   ${preview!==-1&&at!==st.current&&!st.ready?act('look '+st.current,'回到当前幕','quiet'):button}</div>
  <div class="choices ${g.end-g.first===1?'alone':''}">${choices}</div>
  <div class="help">${st.paid?'主线奖励已领取，支线可独立挑战。':st.ready?'主线目标已达成，领取后可继续收集满帆印。':active?'只记录当前幕尚未完成的胜场，切换路线会保留进度。':'点场馆自动追踪并前往。切换路线保留进度。'}</div>
  <div class="sideTitle"><span>${badge?'已点亮满帆印':'支线'}</span>${badge?'主线、星轨和二星航行均已完成':'领取主奖、联灯并以二星渡江，可点亮满帆印'}</div>
  <div class="sidegames">
   ${act('sky',`<i>${icon('star')}</i><div><b>星轨联灯 ${skies?'· 续玩':st.star?'· 已通':''}</b><small>${skies?'已转 '+skies+' 步':st.star?a.skyBest?.[selected]?'最佳 '+a.skyBest[selected]+' 步':'再试一次':'首通 +60 元宝'} · ${[4,5,5,6][selected<=2000?0:selected<=5000?1:selected<=8000?2:3]} 阶</small></div>${icon('arrow')}`,'puzzle')}
   ${act('river',`<i>${icon('boat')}</i><div><b>飞舟 · ${voyage[0]}</b><small>${resume?'续航 · 第 '+(resume+1)+' 段':stars?'最佳 '+stars+' 星':'首航 +30 元宝'} </small></div>${icon('arrow')}`,'river')}
  </div>
  <div class="foot">${icon('boat')}本线渡江　${sail}　·　${armor}</div>
 </div>`
}
function track(){
 const s=read();if(s.active===selected)return true;
 if(!valid(selected)||!same())return false;
 if(!Atlas110.commit({arc104:{...s,active:selected}})){tell('追踪失败，请检查账号与本地存储');return false}
 refresh();draw();return true
}
function claim(){
 const id=selected,s=read(),mask=flags(s,id),r=route(id),st=status(r,mask);
 if(!same()||!st.ready||st.paid)return;
 const v=mutate(s,id,mask|PAID),e=PROFILE.events||{points:200};
 if(v.active===id)v.active=0;
 const patch={arc104:v,events:{...e,points:(Number(e.points)||0)+r.points},yuanbao:(PROFILE.yuanbao||0)+r.gold};
 const msg=Wishes.advance(patch,'超级活动 '+pad(id),r.need*4,r.need*4);
 if(!Atlas110.commit(patch))return tell('保存失败，奖励仍可领取');
 Atlas110.sync();filter(id);tell('奖励已入账　元宝 +'+r.gold+'　活动积分 +'+r.points+'　'+msg)
}
function puzzle(){
 if(!valid(selected)||!same())return;
 const id=selected,n=++token,atlas=Atlas110.state(),best=atlas.skyBest?.[id],sky=$('#sky');
 $('section').hidden=true;sky.hidden=false;
 $('#skytitle').textContent='星轨 '+pad(id);
 $('#skystate').textContent=flags(read(),id)&SKY?(best?'最佳 '+best+' 步':'已通关 · 练习'):'首通 ＋60 元宝';
 const openNow=()=>n===token&&same()&&id===selected&&!sky.hidden;
 Sky104.mount($('#puzzle'),id,moves=>{
  if(!openNow())return false;
  const first=!(flags(read(),id)&SKY);
  const patch={},msg=planWin('sky',{mode:id,owner:slot,win:true,moves},patch);
  if(!patch.arc104||!Atlas110.commit(patch)){
   $('#skystate').textContent='未能保存，请重试';return false
  }
  $('#skystate').textContent=first?'接通 · 元宝 +60':'最佳 '+Atlas110.state().skyBest[id]+' 步';
  Atlas110.sync();Atlas110.sound('win');
  if(msg)tell(msg);
  return true
 },{moves:atlas.skies?.[id],save:next=>openNow()&&Atlas110.saveSky(id,next)});
}
document.getElementById('arc104-open').onclick=()=>{document.getElementById('btn-close-calendar')?.click();open()};
document.addEventListener('DOMContentLoaded',refresh);
return {open,reset,merge,daily,consolation,report:(k,r)=>k==='sky'?'':report(k,r),refresh,route,status,play,label,planWin:(k,r,patch)=>['festival','arcade'].includes(k)?planWin(k,r,patch):'',total:N}
})();
