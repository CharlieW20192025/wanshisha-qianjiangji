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
function recordWin(k,result){
 if(!Object.hasOwn(halls,k)||result?.win!==true||result.owner!==actor()||window.__wssCanWrite81?.()===false||Credit89.stale)return '';
 const q=WssJourney.state(),day=q.day;
 if(day.date!==today())return '';
 const key='arc104_'+k,first=!day.counts[key],s=read(),id=s.active;
 let next=s,notice=[];
 if(first)notice.push(halls[k][0]+'日常达成');
 if(k==='sky'){
  if(!valid(result.mode)||!same()||$('#sky').hidden||selected!==result.mode)return '';
  if(!first&&(flags(s,result.mode)&SKY))return '本关已通关 · 练习不重复发奖';
  next=mutate(s,result.mode,flags(s,result.mode)|SKY)
 }else if(id){
  const r=route(id),mask=flags(s,id),st=status(r,mask);
  const item=r.tasks.find(t=>t.group===st.current&&!(mask&t.bit)&&k===t.hall&&(t.mode===null||(t.mode===result.mode&&!(k==='star'&&result.endless))));
  if(item&&!st.paid){
   const now=mask|item.bit,after=status(r,now);
   next=mutate(s,id,now);
   notice.push('超级活动 '+pad(id)+' · '+(after.ready?'可领奖':after.won+'/'+r.need))
  }
 }
 const patch={};
 const earned=window.Wishes?.fight(patch,k,result);
 if(earned)notice.push(earned);
 if(!first&&s===next&&!earned)return '';
 if(s!==next)patch.arc104=next;
 if(k==='sky'&&!(flags(s,result.mode)&SKY))patch.yuanbao=(PROFILE.yuanbao||0)+60;
 if(first){
  const jq={...q,day:{...day,counts:{...day.counts,[key]:1}}};
  WssJourney.arcScore(jq);patch.journey67=jq
 }
 if(!W81.persist(patch,true))return '活动进度未保存，请检查存储与账号';
 WssJourney.refresh();refresh();window.Wishes?.refresh();
 return notice.join('　')
}
function consolation(k,result){
 if(!['main','trial','crane','ink','tide','star'].includes(k)||result?.win!==false||result.owner!==actor())return '';
 const patch={},msg=window.Wishes?.fight(patch,k,result);
 if(!msg)return '';
 if(!W81.persist(patch,true))return '惜败进度未保存，请检查存储与账号';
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
  open(n<=N?n:1);puzzle();return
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
 if(tab)tab.textContent='超级活动'+(id&&txt.endsWith('可领')?' · 可领':' · 10000')
}


let dlg,root,owner,slot,selected=1,mode='all',kind='',query='',page=0,subset=[],ticket=0,token=0;
const $=s=>root.querySelector(s),pageSize=8;
const same=()=>dlg?.open&&owner===PROFILE&&slot===actor();
const act=(action,txt,cls='',off=false)=>`<button class="${cls}" data-op="${action}" ${off?'disabled':''}>${txt}</button>`;
const art=k=>'url(ink/'+halls[k][2]+'.webp)';
function mount(){
 dlg=document.createElement('dialog');dlg.id='arc104';dlg.setAttribute('aria-label','超级活动 · 万境星途');
 dlg.style.cssText='margin:auto;padding:0;border:0;width:min(1240px,98vw);height:min(850px,96dvh);max-width:100vw;max-height:100dvh;background:#061524;color:#edf6ff;border-radius:13px;box-shadow:0 24px 90px #000b;overflow:hidden';
 document.body.append(dlg);
 // Shadow tree keeps the old lobby and combat typography out of this panel.

 const host=document.createElement('div');host.style.height='100%';dlg.append(host);
 root=host.attachShadow({mode:'open'});
 root.innerHTML=`<style>*{box-sizing:border-box;scrollbar-width:thin;scrollbar-color:#9a8962 #061829}
[hidden]{display:none!important}
main{height:100%;display:grid;grid-template-rows:auto minmax(0,1fr);color:#e4f2fc;background:linear-gradient(112deg,#081729ed,#071425d9),url(ink/bg_winter.webp) center/cover;font:14px/1.5 'Microsoft YaHei','PingFang SC',system-ui,sans-serif;border:1px solid #b99d61;border-radius:12px;overflow:hidden}
button,select,input{font:inherit;border:1px solid #44576a;border-radius:6px;padding:7px 12px;background:#13283c;color:inherit;cursor:pointer;min-width:0;touch-action:manipulation}
input{cursor:text;user-select:text}
button:hover:enabled,button.on,.gold{color:#ffe8ad;border-color:#e6c27a;background:linear-gradient(122deg,#62432185,#34281890)}
button:focus-visible,input:focus-visible,select:focus-visible{outline:2px solid #8de6ee;outline-offset:-2px}
button:disabled{opacity:.64;cursor:default}
header,nav,.tabs,.pager,.find,.dock,.skytop,.step,#cards button,.mission button{display:flex;align-items:center;gap:10px}
header,.skytop{padding:12px 20px;background:linear-gradient(112deg,#173349d9,#0a1a2ce6);border-bottom:1px solid #b2976059}
header strong,h2{font-family:'STKaiti','KaiTi',serif;font-size:24px;color:#fff1cd;letter-spacing:.09em}
nav{margin-left:auto}
nav button{white-space:nowrap;color:#ebdeb9}
.compass{display:grid;place-items:center;color:#ffe097;font-size:27px;border-radius:50%;width:42px;height:42px;line-height:1;box-shadow:0 0 0 1px #ceaa5b,inset 0 0 0 3px #122b41,inset 0 0 0 4px #c5a265;background:radial-gradient(#438483,#0c1828)}
#total{margin-left:18px;color:#a7d7df;font-size:13px}
section{display:grid;min-height:0;grid-template-columns:clamp(290px,31%,394px) minmax(0,1fr)}
aside{padding:14px;display:grid;grid-template-rows:auto auto minmax(0,1fr) auto;gap:12px;min-height:0;background:#020c16a1;border-right:1px solid #52667980}
.find input{flex:1;width:100%;background:#091828}
.find select{width:38%;padding-inline:5px}
.tabs{gap:2px;justify-content:space-between}
.tabs button{flex:auto;padding:5px 1px;font-size:12px;background:transparent;border-color:transparent;color:#aebed0}
.tabs button.on{color:#f7de9a;border-bottom-color:#e4c181;background:#ffc5590d}
#cards,#detail{overflow-y:auto;min-width:0;overscroll-behavior:contain}
#cards button,.mission button{width:100%;text-align:left;padding:7px;line-height:1.45;background:#10243988;border-color:#253c54}
#cards button{margin-bottom:6px}
#cards .on{background:linear-gradient(100deg,#74542d69,#213041);border-color:#d7b476;box-shadow:inset 3px 0 #ffdb80}
i{flex:none;display:block;width:56px;height:53px;border-radius:4px;background:center/cover;box-shadow:inset 0 0 0 1px #decc9c40}
b,small{display:block}small,.help{font-size:12px;color:#abc1d3}
em{font-style:normal;color:#89e7da;font-size:12px;white-space:nowrap;margin-left:auto}
.pager{justify-content:space-between;font-size:12px;border-top:1px solid #34526d90;padding-top:8px}
#page{width:58px;text-align:center;padding:5px}
.hero{padding:clamp(18px,3vw,42px);min-height:clamp(176px,28dvh,270px);background:linear-gradient(90deg,#020d1cef,#07142875 65%,transparent),linear-gradient(0deg,#071627bb,transparent 65%),var(--art) center/cover;box-shadow:inset 0 -1px #b79b617a}
.hero small{display:inline;font-size:13px;color:#ffdc99;letter-spacing:.1em}
h2{font-size:clamp(28px,3.1vw,48px);line-height:1.25;margin:18px 0 12px;text-shadow:0 3px 14px #010317}
p{margin:6px 0}
.hero p{color:#e9f4ff;text-shadow:0 2px 4px #000}
.hero b{display:inline;color:#91f2db}
.rewards{color:#ffda93;margin-top:15px;font-weight:700}
.dock{position:sticky;top:0;z-index:1;justify-content:space-between;background:linear-gradient(115deg,#173443,#13243a);padding:12px 4%;border-bottom:1px solid #3d566a}
.dock b{font-size:16px;color:#98f0d5}
.gold,.gold:hover:enabled{font-weight:bold;min-width:26%;color:#35220c;background:linear-gradient(105deg,#fff1ba,#efbe6a);padding:10px 14px}
.mission{padding:4px 4% 18px}
.step{margin:15px 0 9px;color:#fee7b0}
.step b{color:#70d9c6;letter-spacing:.06em}
hr{flex:1;border:0;border-top:1px solid #98afc04f}
.choices{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,270px),1fr));gap:8px}
.choices button{background:linear-gradient(100deg,#24466690,#122941a6);border-color:#526c83}
.choices button.passed{opacity:1;border-color:#338272}
.mission .puzzle{padding:12px;margin:16px 0 10px;background:linear-gradient(90deg,#172d49, #251d42a8),url(ink/orbit95.webp) center 30%/cover;border-color:#977dba}
.puzzle span{width:55px;font-size:32px;text-align:center;color:#ffde99}
#sky{grid-template-columns:1fr;grid-template-rows:auto minmax(0,1fr)}
.skytop{padding:6px 16px}
#skystate{margin-left:auto;color:#f1d092}
#puzzle{min-height:0;overflow:auto}
output{position:absolute;bottom:9%;left:50%;transform:translateX(-50%);border:1px solid #c7a56b;border-radius:9px;color:#ffedbf;background:#102033;box-shadow:0 6px 26px #000a;padding:14px 22px;width:max-content;max-width:95%;pointer-events:none;z-index:4}
.browseBtn{display:none}
@media(max-width:965px){aside{padding:9px;gap:7px}header{padding:7px 12px}#total{display:block;margin:0;font-size:11px}.hero{min-height:0;padding:16px}.hero h2{margin:10px 0}.mission{padding-inline:12px}.dock{padding:8px 13px}}
@media(max-width:720px),(max-height:495px){
 section:not(#sky){grid-template-columns:minmax(0,1fr);grid-template-rows:100%}
 section:not(.browse) aside,section.browse article{display:none}
 .browseBtn{display:inline;font-size:12px;padding:6px 9px;margin-right:4px;background:#081724a8}
 .compass{display:none}
 header{padding:7px;gap:3px}
 header strong{font-size:17px;letter-spacing:0}
 nav{gap:4px}nav button{padding:7px;font-size:12px}
 #total{font-size:10px}
 .hero small{font-size:11px;letter-spacing:0}
 .hero{padding:11px 14px}
 h2{font-size:26px}
 .rewards{font-size:13px;margin-top:6px}
 .dock small{font-size:11px}
 .gold{font-size:13px;padding:8px}
 .mission button{font-size:13px}
 .choices{gap:5px}
 i{height:46px;width:49px}
 .hero p,.step{font-size:13px}
 .skytop{padding:4px 8px;font-size:12px;gap:5px}
 .skytop button{padding:6px}
}
@media(max-height:495px){
 header{padding:3px 11px}#total{display:inline;margin-left:11px}
 .hero{padding:8px 14px}.hero h2{display:inline;margin-right:12px;font-size:22px}
 .hero p,.rewards{display:inline-block;font-size:12px;margin:3px 0}
 .dock{position:static;padding:4px 12px}
 .dock b,.dock small{display:inline;margin-right:6px}
 .step{margin:6px 0}
 #cards{display:grid;grid-template-columns:1fr 1fr;gap:0 7px;align-content:start}
 main:has(#sky:not([hidden])) header{display:none}
 main:has(#sky:not([hidden])){grid-template-rows:minmax(0,1fr)}
}
@media(max-width:370px){nav button{font-size:11px;padding:7px 4px}.dock small{font-size:10px}.dock .gold{white-space:nowrap}}

</style>
 <main><header><div class="compass">✦</div><div><strong>万境星途</strong><span id="total"></span></div>
 <nav>${act('tracked','追踪中')}${act('daily','每日任务')}${act('close','关闭 ×')}</nav></header>
 <section><aside>
 <div class="find"><input id="query" type="search" placeholder="活动编号或名称" aria-label="查找活动"><select aria-label="选择场馆" id="hall"><option value="">全部场馆</option>${ids.filter(x=>x!=='sky').map(k=>'<option value="'+k+'">'+halls[k][0]+'</option>').join('')}</select></div>
 <div class="tabs">${[['all','全部'],['ongoing','进行中'],['ready','可领'],['paid','已领取'],['new','未完成']].map(([k,x])=>act('tab '+k,x)).join('')}</div>
 <div id="cards"></div><div class="pager">${act('prev','上一页')}<label><input id="page" type="number" min="1" aria-label="跳转页码"><span id="pages"></span></label>${act('next','下一页')}</div>
 </aside><article id="detail"></article></section>
 <section hidden id="sky"><div class="skytop">${act('back','‹ 返回活动')}<strong id="skytitle"></strong><span id="skystate"></span></div><div id="puzzle"></div></section>
 <output hidden></output></main>`;
 root.addEventListener('click',e=>{
  const b=e.target.closest('button[data-op]');if(!b||b.disabled)return;
  if(!same()){reset();return}
  const [op,v]=b.dataset.op.split(' ');
  if(op==='close')return dlg.close();
  if(op==='back'){home();return}
  if(op==='browse')return $('section').classList.add('browse');
  if(op==='daily'){dlg.close();document.getElementById('btn-close-calendar')?.click();WssJourney.show("day",true);return}
  if(op==='tracked')return select(read().active||selected,true);
  if(op==='tab'){mode=v;filter();return}
  if(op==='prev'||op==='next'){goto(page+(op==='next'?1:-1));return}
  if(op==='select')return select(+v,false);
  if(op==='sky')return puzzle();
  if(op==='claim')return claim();
  if(op==='track')return track();
  if(op==='go'){
   const r=route(selected),s=read(),st=status(r,flags(s,selected)),t=r.tasks[+v];
   if(!t||t.group!==st.current||st.paid)return;
   if(track())play(t)
  }
 });
 $('#query').oninput=e=>{query=e.target.value.trim().toLowerCase();filter()};
 $('#hall').onchange=e=>{kind=e.target.value;filter()};
 $('#page').onchange=e=>goto(Number(e.target.value)-1);
 $('#page').onkeydown=e=>{if(e.key==='Enter'){goto(+e.target.value-1);e.target.blur()}};
 dlg.addEventListener('close',()=>{token++;$('#puzzle').replaceChildren()});
 dlg.addEventListener('cancel',e=>{if(!$('#sky').hidden){e.preventDefault();home()}})
}
function tell(msg){
 const out=$('output');out.hidden=false;out.textContent=msg;clearTimeout(ticket);ticket=setTimeout(()=>out.hidden=true,2400)
}
function home(){
 token++;$('#sky').hidden=true;$('section').hidden=false;$('#puzzle').replaceChildren();$('section').classList.remove('browse');filter(selected)
}
function select(id,clear){
 if(!valid(id))return;
 selected=id;
 if(clear){mode='all';query=kind=$('#query').value=$('#hall').value='';home()}
 else{draw();$('section').classList.remove('browse')}
 $('#detail').scrollTop=0
}
function open(id){
 if(!dlg)mount();
 owner=PROFILE;slot=actor();dlg.showModal();$('output').hidden=true;
 const s=read();
 select(valid(id)?id:s.active||1,true)
}
function reset(){if(dlg?.open)dlg.close();slot=null;owner=null;selected=1;refresh()}
function filter(seek=0){
 const s=read();subset=[];
 const number=/^#?\d+$/.test(query)?+query.replace('#',''):null;
 for(let id=1;id<=N;id++){
  if(number!==null&&id!==number)continue;
  const mask=flags(s,id),paid=!!(mask&PAID);
  if(mode==='paid'&&!paid||mode==='new'&&paid||mode==='ongoing'&&(paid||!mask&&s.active!==id)||mode==='ready'&&(paid||!mask))continue;
  if(kind||query&&number===null||mode==='ready'){
   const r=route(id);
   if(kind&&!r.tasks.some(t=>t.hall===kind))continue;
   if(query&&number===null&&!(r.title+r.chapter[0]+r.chapter[2]).includes(query))continue;
   if(mode==='ready'&&!status(r,mask).ready)continue
  }
  subset.push(id)
 }
 const at=subset.indexOf(seek);
 goto(at<0?0:Math.floor(at/pageSize),at>=0?seek:0);
 if(!seek)$('section').classList.add('browse')
}
function goto(n,seek=0){
 const pages=Math.max(1,Math.ceil(subset.length/pageSize));
 page=Math.max(0,Math.min(Math.trunc(n)||0,pages-1));selected=seek||subset[page*pageSize]||0;
 $('#page').max=pages;$('#page').value=page+1;$('#pages').textContent=' / '+pages;
 $('[data-op=prev]').disabled=!page;$('[data-op=next]').disabled=page+1>=pages;
 $('#cards').scrollTop=0;$('#detail').scrollTop=0;draw()
}
function draw(){
 const s=read();
 $('#total').textContent='超级活动　'+Object.values(s.flags).filter(m=>m&PAID).length+' / 10,000';
 $('[data-op=tracked]').textContent=s.active?'追踪 '+pad(s.active):'当前活动';
 root.querySelectorAll('.tabs button').forEach(b=>b.classList.toggle('on',b.dataset.op==='tab '+mode));
 $('#cards').innerHTML=subset.slice(page*pageSize,page*pageSize+pageSize).map(id=>{
  const r=route(id),[name,k]=r.chapter,st=status(r,flags(s,id));
  return act('select '+id,`<i style="background-image:${art(k)}"></i><div><small>＃${pad(id)}　${name}</small><b>${r.title}</b></div><em>${st.paid?'已领':st.ready?'可领':s.active===id?'追踪':st.won+'/'+r.need}</em>`,id===selected?'on':'')
 }).join('')||'<p>没有符合条件的活动。</p>';
 const d=$('#detail');
 if(!selected){d.innerHTML='<p>换一个场馆或筛选条件试试。</p>';return}
 const r=route(selected),mask=flags(s,selected),st=status(r,mask),[name,k,rule,tip]=r.chapter;
 d.innerHTML=`<div class="hero" style="--art:${art(k)}">
 <div>${act('browse','‹ 活动库','browseBtn')} <small>超级活动　/　${pad(selected)}　　${name}</small></div>
 <h2>${r.title}</h2><p><b>${rule}</b>　${tip}</p>
 <div class="rewards">元宝 ＋${r.gold}　·　活动积分 ＋${r.points}　·　心愿与备战各 ＋${r.need*4}</div>
 </div>
 <div class="dock"><div><b>${st.paid?'已领取':st.ready?'全部达成':'进度 '+st.won+' / '+r.need}</b><small>${st.paid?'可继续挑战星轨':'只记录追踪后的胜局，切换保留进度'}</small></div>
 ${st.ready?act('claim',st.paid?'已领取':'领取奖励','gold',st.paid):act('track',s.active===selected?'正在追踪':'追踪活动','gold',s.active===selected)}</div>
 <div class="mission">${r.groups.map((g,i)=>{
  const done=i<st.current,lock=i>st.current;
  return `<div class="step"><b>${pad(i+1,2)}</b>${done?'已达成':lock?'前一幕完成后开放':g.need===1&&g.end-g.first===1?'赢得本场':'任选 '+g.need+' 项，各胜一次'}<hr></div><div class="choices">${r.tasks.slice(g.first,g.end).map((t,j)=>{
   const win=mask&t.bit;
   return act('go '+(g.first+j),`<i style="background-image:${art(t.hall)}"></i><div><b>${halls[t.hall][0]}</b><small>${label(t)}</small></div><em>${win?'✓':lock?'锁定':done?'—':'前往 ›'}</em>`,win?'passed':'',!!(win||lock||done))
  }).join('')}</div>`
 }).join('')}
 ${act('sky',`<span>✧</span><div><b>星轨解谜　${pad(selected)}</b><small>${st.star?'已接通 · 可重玩':'可独立挑战 · 首通另得 60 元宝'}</small></div><em>${st.star?'重玩':'解谜'} ›</em>`,'puzzle')}
 <p class="help">点「前往」自动追踪本活动。回到万史历可查看进度。首胜日常另在征程录领取。</p></div>`
}
function track(){
 const s=read();if(s.active===selected)return true;
 if(!valid(selected)||!same())return false;
 if(!W81.persist({arc104:{...s,active:selected}})){tell('追踪失败，请检查账号与本地存储');return false}
 refresh();draw();return true
}
function claim(){
 const id=selected,s=read(),mask=flags(s,id),r=route(id),st=status(r,mask);
 if(!same()||!st.ready||st.paid)return;
 const v=mutate(s,id,mask|PAID),e=PROFILE.events||{points:200};
 if(v.active===id)v.active=0;
 const patch={arc104:v,events:{...e,points:(Number(e.points)||0)+r.points},yuanbao:(PROFILE.yuanbao||0)+r.gold};
 const msg=Wishes.advance(patch,'超级活动 '+pad(id),r.need*4,r.need*4);
 if(!W81.persist(patch))return tell('保存失败，奖励仍可领取');
 refresh();filter(id);tell('奖励已入账　元宝 +'+r.gold+'　活动积分 +'+r.points+'　'+msg)
}
function puzzle(){
 if(!valid(selected))return;
 const id=selected,n=++token;
 $('section').hidden=true;$('#sky').hidden=false;
 $('#skytitle').textContent='星轨 '+pad(id);
 $('#skystate').textContent=flags(read(),id)&SKY?(!WssJourney.state().day.counts.arc104_sky?'已通关 · 可完成今日首胜':'已通关 · 练习不重复发奖'):'首通 ＋60 元宝';
 Sky104.mount($('#puzzle'),id,()=>{
  if(n!==token||!same())return;
  const first=!(flags(read(),id)&SKY);
  const msg=report('sky',{mode:id,owner:slot,win:true});
  $('#skystate').textContent=flags(read(),id)&SKY?(first?'星轨接通 · 元宝 +60':'已接通'):'未能保存，请重试';
  if(msg)tell(msg)
 })
}
document.getElementById('arc104-open').onclick=()=>{document.getElementById('btn-close-calendar')?.click();open()};
document.addEventListener('DOMContentLoaded',refresh);
return {open,reset,merge,daily,consolation,report:(k,r)=>k==='sky'?'':report(k,r),refresh,route,status,play,total:N}
})();
