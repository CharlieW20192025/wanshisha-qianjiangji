/* 万史历 | 山河行旅。只继承活动编号，不缓存任何玩家对象或奖励报价。 */
window.Atlas110=(()=>{
'use strict';
const V=Voyage110,el=id=>document.getElementById(id),num=(n,w=2)=>String(n).padStart(w,'0');
const entity=t=>String(t??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const scene=n=>'ink/scene92-'+n+'.webp',thumb=n=>'ink/scene92-'+n+'-s.webp';
const art=(n,tag='view')=>'--'+tag+':url("'+scene(n)+'"),url("'+thumb(n)+'")';
const img=(n,more='')=>`<picture class="painting110 ${more}" aria-hidden="true" style="background-image:url('${thumb(n)}')"><img src="${scene(n)}" alt="" draggable="false" decoding="async" onerror="this.hidden=true"></picture>`;
const badge=(label,icon='seal')=>`<span class="ticket110">${glyph(icon)}${label}</span>`;
const action=(val,html,cls='',off=false,extra='')=>`<button type="button" data-trip="${val}" class="${cls}" ${off?'disabled':''} ${extra}>${html}</button>`;
const titleName=['古道运粮','守关试炼','商船入市','残卷归真','三军布阵','流光灯阵','宝鉴寻双','夜巡断案','论史识人','连擂争锋','四时节令','三关接力'];
const typeImage=[44,20,71,64,46,2,31,36,65,29,38,34];
const hallName={star:'星际塔防',tide:'鹤影潮生',poker:'扑克馆',trial:'十境战局',crane:'鹤引三境',ink:'一纸风云',arcade:'千戏馆',festival:'万史历',relay:'追鹤令',chase:'双城追逐',main:'常规战场',sky:'星轨联灯'};
const hallScene={star:34,tide:21,poker:66,trial:8,crane:0,ink:46,arcade:67,festival:2,relay:27,chase:53,main:25,sky:33};
const house=t=>t.hall==='festival'?titleName[WSS_EVENTS.getById(t.mode).kind]:t.hall==='arcade'?Arcade91.stageName(t.mode).split(' · ')[0]:hallName[t.hall];
const short=t=>t.hall==='festival'?WSS_EVENTS.getById(t.mode).actionLabel:t.hall==='arcade'?Arcade91.stageName(t.mode):hallName[t.hall];
const cardScene=ev=>ev.kind===1||ev.kind===9?[20,26,23,29,19,24][ev.edition]:ev.kind===7?[36,63,67,71,54,52][ev.edition]:ev.kind===5||ev.kind===6?[2,4,18,27,62,31][ev.edition]:ev.kind===10?[5,16,1,17,38,37][ev.edition]:ev.kind===8||ev.kind===3?[64,65,68,66,35,30][ev.edition]:V.ports[ev.land][3];
let api,pane='',timer=0,mounted=false,boat=null,selectedPort=0,liveHash='',bookOpen=false;
const currentPlayer=()=>String(window.__WSS_CURRENT_USER||'guest');
window.Credit89?.watch?.('voyage',()=>{
 if(!boat||el('wss-calendar-modal').classList.contains('hidden')||el('sailing110').hidden)return null;
 return boat.owner===PROFILE&&boat.who===currentPlayer()&&!boat.guide&&!boat.finished89?'voyage':''
});
const state=()=>PROFILE.voyage110||{};
const nowDay=()=>getTodayKey();
const ready=()=>window.__wssCanWrite81?.()!==false&&!Credit89.stale;
function commit(patch,defer=false){
 if(!ready())return false;
 try{
  const rev=PROFILE.eventWrite110||'';
  const prev=localStorage.getItem('wanshisha_profile_v3');
  if(prev&&(JSON.parse(prev).eventWrite110||'')!==rev)return false;
  patch.eventWrite110=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,10);
  return W81.persist(patch,defer)
 }catch{return false}
}
function failure(){
 showToast('进度未保存。请检查存储空间，若其他窗口已更新存档，请重新进入。')
}
function sync(){
 api?.sync();
 WssJourney.refresh();window.SuperArc?.refresh();window.League95?.refresh();
 if(api&&pane==='home'&&!el('wss-calendar-modal').classList.contains('hidden')&&!boat)home()
}
function current(v=state()){
 const date=nowDay(),d=v.today;
 return d?.date===date?d:{date,picks:[],won:0}
}
function merge(x={},y={}){
 const a=x.today||{},b=y.today||{};
 const today=a.date===b.date?((a.won||0)>(b.won||0)||!b.won&&a.picks?.length>=b.picks?.length?a:b):a.date&&(!b.date||a.date>b.date)?a:b;
 function scores(k,choose){
  const m={...x[k]};
  for(const [id,n]of Object.entries(y[k]||{}))m[id]=m[id]?choose(m[id],n):n;
  return m
 }
 return {...y,...x,today:today.date?today:undefined,best:scores('best',Math.max),skyBest:scores('skyBest',Math.min),runs:{...y.runs,...x.runs},skies:{...y.skies,...x.skies},pins:[...new Set([...(x.pins||[]),...(y.pins||[])])].slice(0,60)}
}
// One verified victory can complete only the current stop, even if the task also matches the next one.
function plan(k,r,patch){
 if(r?.win!==true||r.owner!==currentPlayer())return '';
 const trophy=window.Ferry110?.record(patch,k)||'';
 const v=patch.voyage110||state(),d=current(v);
 if(d.picks.length>=2||v.today?.date>d.date)return trophy;
 const a=V.makeRoute(d.date).legs[d.picks.length],pick=a.findIndex(t=>t.hall===k&&(t.mode===null||t.mode===r.mode));
 if(pick<0)return trophy;
 patch.voyage110={...v,today:{...d,picks:[...d.picks,pick]}};
 return [trophy,'行旅第'+(d.picks.length+1)+'站 · 获得'+V.perks[a[pick].perk][0]].filter(Boolean).join('　')
}
function update(s,defer=true){return commit({voyage110:s},defer)}
function saveSky(id,moves){
 const s=state(),skies={...s.skies};
 if(moves.length)skies[id]=moves;else delete skies[id];
 return update({...s,skies})
}
function starDone(patch,id,n){
 const s=patch.voyage110||state(),skies={...s.skies};
 delete skies[id];
 patch.voyage110={...s,skies,skyBest:{...s.skyBest,[id]:Math.min(n,s.skyBest?.[id]||n)}}
}
function pin(id){
 const v=state(),pins=v.pins||[],has=pins.includes(id);
 if(!has&&pins.length>=60)return '已收藏 60 条路线，请先移除一条';
 if(!update({...v,pins:has?pins.filter(x=>x!==id):[id,...pins]}))return '收藏未保存，请检查账号与本地存储';
 return has?'已取消收藏':'已加入收藏'
}
function gear(route,d){return d.picks.map((p,i)=>route.legs[i][p].perk)}
function voyageInfo(key){
 const date=nowDay(),d=current(),r=V.makeRoute(date);
 if(key==='today'){
  if(d.picks.length!==2||state().today?.date>date)return null;
  return {key:'d'+date,land:r.land,seed:r.seed,gear:gear(r,d),daily:true,title:'今日行旅'}
 }
 if(/^a\d{1,5}$/.test(key)){
  const id=+key.slice(1);if(id<1||id>10000)return null;
  const arc=SuperArc.route(id),st=SuperArc.status(arc,PROFILE.arc104?.flags?.[id]||0);
  return {key,land:(id*7+5)%16,seed:id,gear:[...(st.star?[1]:[]),...(st.won?[0]:[])],title:'万境星途 · '+num(id,5),arc:id}
 }
 if(/^v\d{1,2}$/.test(key)&&+key.slice(1)<16){
  const land=+key.slice(1);return {key,land,seed:25000+land,gear:[],title:'十六渡 · 自由航行'}
 }
}
function startBoat(key){
 const info=voyageInfo(key);
 if(!info)return failure();
 let moves=state().runs?.[info.key]||[];
 const game=V.trip(info.seed,info.gear);
 if(!V.replay(game,moves))moves=[];
 boat={...info,owner:PROFILE,who:currentPlayer(),game,moves,anchor:false,guide:false,record:'',pick:2};
 el('wss-calendar-modal').classList.add('sailing110');
 const panel=el('sailing110');
 panel.hidden=false;panel.scrollTop=0;
 river()
}
function leaveBoat(reopen=true){
 const arc=boat?.arc;
 boat=null;el('wss-calendar-modal').classList.remove('sailing110');
 const panel=el('sailing110');panel.hidden=true;panel.replaceChildren();
 if(!reopen)return;
 if(arc){close();SuperArc.open(arc)}
 else if(bookOpen)book();else home()
}
function steer(op,arg){
 const b=boat;
 if(!b)return;
 if(b.owner!==PROFILE||b.who!==currentPlayer()||b.daily&&b.key!=='d'+nowDay()){
  leaveBoat(false);api.switch('home');return showToast('日期或账号已更新，请重新选择航线。')
 }
 if(op==='guide'){b.guide=!b.guide;river();return}
 const z=V.replay(b.game,b.moves);
 if(op==='anchor'){if(z.anchor&&!z.end){b.anchor=!b.anchor;river()}return}
 let moves;
 if(op==='reset')moves=[];
 else if(op==='undo'&&b.moves.length&&!z.won)moves=b.moves.slice(0,-1);
 else if(op==='step'&&!z.end&&Number.isInteger(arg)&&arg>=0&&arg<5){
  const n=arg+(b.anchor?5:0);
  if(!V.step(b.game,z,n))return;
  moves=[...b.moves,n]
 }else return;
 const next=V.replay(b.game,moves);if(!next)return;
 const v=state(),runs={...v.runs},best={...v.best},today=current(v);
 let record='';
 for(const k of Object.keys(runs))if(k[0]==='d'&&k!=='d'+today.date)delete runs[k];
 if(moves.length&&!next.won)runs[b.key]=moves;else delete runs[b.key];
 const patch={voyage110:{...v,runs,best}};
 if(next.won){
  const key=b.daily?'s'+b.land:b.key,first=!best[key];
  best[key]=Math.max(best[key]||0,next.stars);
  const prize=b.daily?!today.won:first;
  if(b.daily)patch.voyage110.today={...today,won:Math.max(today.won||0,next.stars)};
  if(prize){
   const yu=b.daily?180:b.arc?30:60,pts=b.daily?60:b.arc?0:12;
   patch.yuanbao=(PROFILE.yuanbao||0)+yu;
   if(pts){const e=api.state();patch.events={...e,points:e.points+pts}}
   record=(b.daily?'今日行旅':'首航')+'　元宝 +'+yu+(pts?'　积分 +'+pts:'')
  }else record=next.stars>(v.best?.[key]||0)?'刷新最佳航绩':'复航完成 · 奖励已领'
 }
 if(!commit(patch,!next.won))return failIn(el('sailing110'));
 b.moves=moves;b.anchor=false;b.record=record;b.guide=false;
 river(op==='step'?z:null);
 if(next.end)sound(next.won?'win':'cancel');
 sync()
}
function sound(k){
 try{if(typeof playSfx==='function')playSfx(k)}catch{}
}
function motion(){
 return !matchMedia('(prefers-reduced-motion: reduce)').matches&&!WssMotion.eco()&&!WssMotion.reduced()
}
function failIn(root){
 const alert=root.querySelector('[data-error110]');if(!alert)return failure();
 alert.hidden=false;alert.textContent='这一步没有保存。请检查剩余空间或其他窗口的存档，再重试。'
}

const symbols={
 seal:'M12 2 22 12 12 22 2 12ZM5 12h14M12 5v14M8 8l8 8m0-8-8 8',
 map:'M2 6l6-3 8 3 6-3v15l-6 3-8-3-6 3zM8 3v15M16 6v15',
 boat:'M2 16q10 4 20 0l-4 5H6zM12 3v13M14 4q4 3 5 10h-5zM10 6q-3 5-6 7h6z',
 clock:'M12 2a10 10 0 1 1 0 20 10 10 0 1 1 0-20Zm0 4v6l4 2',
 medal:'M9 15 6 22l6-3 6 3-3-7M12 2a7 7 0 1 1 0 14 7 7 0 1 1 0-14Zm0 3 1 3 3 1-3 1-1 3-1-3-3-1 3-1z',
 arrow:'M4 12h16M14 6l6 6-6 6',
 back:'M20 12H4M10 6l-6 6 6 6',
 close:'M5 5l14 14M5 19 19 5',
 book:'M12 6Q7 2 2 4v15q6-2 10 2 4-4 10-2V4Q17 2 12 6v15M5 9l4 1m6 0 4-1M5 12l4 1m6 0 4-1',
 compass:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0ZM17 7l-3 7-7 3 3-7zM12 1v4m0 14v4M1 12h4m14 0h4',
 sail:'M10 2v17H3L10 7M13 4q7 5 8 13h-8ZM2 22h20',
 hull:'M12 2 3 6q0 12 9 16 9-4 9-16ZM12 5v13M7 9l5-3 5 3',
 lamp:'M8 3h8M8 17h8M12 17v5M10 20v2m4-2v2M17 5H7Q1 10 7 15h10q6-5 0-10zM10 5q-3 5 0 10M14 5q3 5 0 10M12 1v2',
 anchor:'M12 7a2.5 2.5 0 1 1 0-5 2.5 2.5 0 1 1 0 5Zm0 0v14M7 10h10M2 14q10 14 20 0M2 18v-4l4 1m12 0 4-1v4',
 star:'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6Z',
 money:'M2 8q2 14 10 12 8 2 10-12Q12 16 2 8ZM7 10a5 5 0 1 1 10 0M5 14q7 4 14 0',
 check:'M3 12l6 6L21 5',
 undo:'M3 11h11a6 6 0 0 1 0 12H9M9 5l-6 6 6 6',
 refresh:'M20 10A8 8 0 1 0 19 16M20 4v6h-6',
 case:'M4 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0ZM16 15l6 6M8 10h6m-3-3v6',
 clue:'M6 3h13v17H5M6 3a2 2 0 0 0-2 2v15q1 3 3 0V5Q7 3 6 3m4 5h6m-6 3h6m-6 3h4',
 flag:'M5 22V2q7 5 15 1l-4 5 4 4q-9 4-15 0',
 lock:'M6 9h12v12H6zM8 9V6a4 4 0 1 1 8 0v3m-4 4v4',
 leaf:'M4 20Q8 10 17 7M6 16Q1 4 21 3 20 21 6 16Z',
 bow:'M4 20 20 4m-5 1 5-1-1 5M4 4q16 0 16 16L4 4Zm0 0v16h16',
 troop:'M5 21v-4L12 2l7 15v4H5Zm-3-5h20M12 9v7',
 sword:'M4 21 16 9l5-7-7 4L3 18m2-6 7 7m6-7-7 7M3 2l7 4m5 6 6 6-3 3-6-6M3 2l5 7',
 list:'M8 6h13M8 12h13M8 18h13M3 6h1m-1 6h1m-1 6h1',
 fire:'M12 2Q22 11 19 17a8 8 0 1 1-14-8q0 4 3 4 4-4 4-11ZM12 12q6 8 0 9-6-2 0-9Z',
 heart:'M12 21 3 12Q-2 4 6 3q4 0 6 4 2-4 6-4 8 1 3 9Z',
 wind:'M3 7h10q5 0 4-3-2-4-5 0M1 12h18q5 0 3-4-1-2-3 0M4 17h10q5 1 2 4-2 2-4-1',
 up:'M4 14 12 6l8 8M7 18l5-5 5 5',
 point:'M5 8h14l2 4-9 9-9-9zM5 8l4-5h6l4 5m-10-5 3 17 3-17'
};
function glyph(k){
 return `<svg class="mark110" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="${symbols[k]||symbols.star}"/></svg>`
}
function stars(n){
 return `<span class="stars110" aria-label="${n} 星">${[1,2,3].map(x=>`<i class="${x<=n?'lit110':''}">${glyph('star')}</i>`).join('')}</span>`
}
function insignia(k){
 return `<span class="emblem110">${glyph(k)}</span>`
}
function scores(v=state()){
 const b=v.best||{},out=V.ports.map((p,i)=>Math.max(b['v'+i]||0,b['s'+i]||0));
 return {out,count:out.filter(Boolean).length,stars:out.reduce((x,y)=>x+y,0)}
}
function todayTasks(){
 const live=WSS_EVENTS.getActiveRotation(),e=api.state();
 const ready=live.filter(ev=>ev.missions.some(m=>(e.progress[ev.cycleKey]||0)>=m.target&&!e.claimed[ev.cycleKey+'_m'+m.step]));
 const recent=live.find(ev=>e.expeditions?.runs?.['l'+ev.cycleKey]);
 return {ready,recent,live}
}
function path110(active,won){
 const stops=['启程','整备','渡江'];
 return `<div class="trail110" aria-label="今日路线"><svg aria-hidden="true" viewBox="0 0 500 100" preserveAspectRatio="none">
 <path d="M30 65 Q139 -3 250 39T470 20" fill="none" stroke="#2118188c" stroke-width="6"/>
 <path d="M30 65 Q139 -3 250 39T470 20" fill="none" stroke="#fff2ba" stroke-width="2.3" stroke-dasharray="6 6"/>
 </svg>${stops.map((t,i)=>`<span class="stop110 ${i<active||won?'arrived110':i===active?'now110':''}">${insignia(i<active||won?'check':['flag','hull','boat'][i])}<b>${t}</b></span>`).join('')}</div>`
}
function sceneCode(d){return d.won?'渡江归来':d.picks.length===2?'今日行旅 · 渡江':d.picks.length?'今日行旅 · 整备':'今日行旅 · 启程'}
function home(){
 const root=el('cal-pane-home');if(!root)return;
 const d=current(),r=V.makeRoute(d.date),n=d.picks.length,v=state(),p=V.ports[r.land],{ready,recent}=todayTasks();
 const rewards=gear(r,d).map(k=>badge(V.perks[k][0],V.perks[k][2])).join('');
 const next=r.legs[n],stats=scores(v),board=V.trip(r.seed,gear(r,d)),resume=v.runs?.['d'+d.date]?.length;
 const s=PROFILE.arc104||{},track=s.active,route=track&&SuperArc.route(track),t=track&&SuperArc.status(route,s.flags?.[track]||0);
 const sp=el('btn-cal-tab-events');sp.dataset.alert=ready.length||'';
 const undone=Object.entries(api.state().expeditions?.runs||{}).filter(([id,x])=>id.startsWith('a')&&x.stage&&!x.stage.out).sort((a,b)=>(b[1].seen||0)-(a[1].seen||0))[0];
 const a=ready[0]||recent;
 const nextReward=d.won?'今日奖励已入账':'渡江成功得 180 元宝和 60 积分';
 const story=Ferry110.report(),wall=Ferry110.wallpaper();
 const msg=story.n===16?'十六封回信都已送达。再走一程，补齐未读的故事。':story.n?'下一渡 · '+story.next:'一只金纸舟，捎来十六年前没能送达的家书。';
 root.innerHTML=`<div class="home110">
 <div class="vista110 flagship110" data-art="${wall}">
  ${Ferry110.photo(wall,'painting110')}<div class="mist110"></div>
  <div class="journeyTitle110">
   <div class="rubric110"><i>剧情战役</i>${story.n} / 16 渡 <s></s> ${glyph('star')} ${story.stars} / 48</div>
   <h2>十六渡<span>归信</span></h2>
   <p>${msg}</p>
   <div class="entry110">
    ${action('story map',(story.n?'继续行程':'展开舆图')+glyph('arrow'),'primary110')}
    ${action('story weekly','周挑战','','','aria-label="十六渡周挑战"')}
    ${action('story album','信笺集'+(story.ready?'<i></i>':''))}
   </div>
  </div>
  ${path110(n,d.won)}
  ${action('book',glyph('book')+' 十六港 · 自由航行　'+stats.count+'/16','openBook110')}
 </div>
 <div class="dock110">
  <div class="journeySteps110"><div class="journeyHead110">
   <h3>${sceneCode(d)}</h3>
   <span class="dailyDesc110">${n<2?'两选一 · ':''}${d.won?stars(d.won):nextReward}</span>
   <div>${rewards}</div>
  </div>
  ${n<2?`<div class="tripCards110">${next.map((t,k)=>{
   const e=t.hall==='festival'?api.byId(t.mode):null;
   const head=e?e.theme:hallName[t.hall],name=e?titleName[e.kind]:t.hall==='arcade'?Arcade91.stageName(t.mode):t.hall==='sky'?'接通星轨':hallName[t.hall];
   const perk=V.perks[t.perk],desc=t.hall==='sky'?'转动星石，点亮所有轨道':t.hall==='arcade'?'在限步内完成目标棋盘':e?api.brief(e):SuperArc.label(t);
   return action('leg '+n+' '+k,`${img(e?cardScene(e):hallScene[t.hall])}<div class="legCopy110"><small>${head}${t.mode?'　#'+t.mode:' · 任一胜局'}</small><strong>${name}</strong><span>${desc}</span></div><span class="gear110">${glyph(perk[2])} <b>${perk[0]}</b>${perk[1]}${glyph('arrow')}</span>`,'leg110')
  }).join('')}</div>`:action('boat today',`${img(3)}<div class="legCopy110"><small>${V.winds[board.wind][0]} · ${board.len} 段水路</small><strong>${d.won?'再渡一程':resume?'续航 · 第 '+(resume+1)+' 段':'扬帆出发'}</strong><span>抵达终点并收集 ${board.goal} 盏河灯</span></div><span class="pilot110">进入航道 ${glyph('arrow')}</span>`,'leg110 harbor110')}
  </div>
  <div class="side110">
   ${action(a?'live '+a.slotKey:'tab events',`${glyph('clock')}<span><b>${ready.length?'限时奖励可领':a?'继续限时挑战':'八场轮换'}</b><small>${a?titleName[a.kind]+' · '+a.theme:'每日、周常与节气大典'}</small></span>${glyph('arrow')}`,ready.length?'has110':'')}
   ${action(undone?'resume '+undone[0].slice(1):'tab archive',`${glyph('map')}<span><b>${undone?'续玩第 '+undone[0].slice(1)+' 场':'千卷活动库'}</b><small>${undone?short({hall:'festival',mode:+undone[0].slice(1)}):'首通 '+Object.keys(api.state().expeditions?.cleared||{}).length+' / 1,152'}</small></span>${glyph('arrow')}`)}
   ${action('arc',`${glyph('compass')}<span><b>${track?'星途 · '+(t.ready?'可领奖':t.won+' / '+route.need):'万境星途'}</b><small>${track?route.title:'10,000 条跨馆路线'}</small></span>${glyph('arrow')}`)}
  </div>
 </div></div>`;
 root.dataset.day=d.date;
 root.scrollTop=0
}
function book(){
 bookOpen=true;
 const {out,count,stars:n}=scores(),root=el('cal-pane-home');
 root.innerHTML=`<div class="ledger110">
 <div class="ledgerTop110">${action('home',glyph('back')+' 今日行旅')}<div><h2>十六港 · 自由航行</h2><p>每处可直接开船。今日行旅或自由航行抵岸后收录，保留最高星。</p></div><span>${count} / 16 渡　${glyph('star')} ${n} / 48</span></div>
 <div class="ports110">${V.ports.map((a,i)=>{
  const b=V.trip(25000+i);
  return action('boat v'+i,`${img(a[3])}<small>${a[0]} · ${V.winds[b.wind][0]}　${num(i+1)}</small><strong>${a[1]}</strong><span>${stars(out[i])}${state().runs?.['v'+i]?.length?'续航':state().best?.['v'+i]?'再航':'首航 +60 元宝'}</span>`,out[i]?'inked110':'')
 }).join('')}</div></div>`;
 root.scrollTop=0
}

const fleetGrid={'!':0,'#':1,'*':2,'+':3,s:4,o:5,L:7,R:7};
function fleet(i,extra=''){
 const x=[0,50,100][i%3],y=[0,47,99][Math.floor(i/3)];
 return `<i aria-hidden="true" class="fleet110 ${extra}" style="background-position:${x}% ${y}%"></i>`
}
const junk=()=>fleet(6,'junk110');
const riverIcon=t=>t==='.'?'<svg viewBox="0 0 44 44" aria-hidden="true" class="cargo110"><path d="M5 27q10-5 17-1t17-2m-24 8 13-1" stroke="#b0ffff" fill="none" opacity=".7"/></svg>':
 `<span aria-hidden="true" class="cargo110 freight110">${fleet(fleetGrid[t],t==='L'?'west110':'')}${t==='R'||t==='L'?'<b class="arrow110">'+(t==='L'?'←':'→')+'</b>':''}</span>`;
function guide(game){
 return `<section class="chart110"><h3>行船图解</h3><p>从下往上看，每次选金边一行的落点。走直线或移一格不耗帆，跨两道自动用一面帆。横流只改变停靠位置，不触发相邻格。</p>
 <div>${[...new Set(game.deck.join(''))].filter(c=>c!=='.').map(t=>`<span>${riverIcon(t)}<b>${V.tiles[t][0]}</b>${V.tiles[t][1]}</span>`).join('')}</div>
 <p>先点下锚，再选择险格，可免除当段损伤或横流。船体归零即失败，可以撤回。</p><p>抵岸且集够河灯得 1 星，多收一盏、全程无伤各加 1 星。受损后修复仍算受伤。</p>
 ${action('guide','返回水面','primary110')}</section>`
}
function river(prev){
 const b=boat,{game:g,moves,land}=b,s=V.replay(g,moves),port=V.ports[land],wind=V.winds[g.wind],panel=el('sailing110');
 b.finished89=!!s.end;
 const visible=6,cells=[],round=s.y,bar=(name,n,ic)=>`<span>${glyph(ic)}${name} <b>${n}</b></span>`;
 for(let j=visible-1;j>=0;j--){
  const row=g.deck[round+j];
  if(!row){cells.push(`<div class="far110 ${round+j===g.len?'finish110':''}">${round+j===g.len?port[0]+'　·　终点':''}</div>`);continue}
  const strip=Array.from(row,(c,i)=>{
   const legal=!j&&!s.end&&V.step(g,s,i+(b.anchor?5:0)),jump=Math.abs(i-s.lane)===2,d=V.tiles[c];
   const mark=c==='!'||c==='#'?'danger110':c==='*'||c==='o'?'lamp110':'';
   const copy=`${riverIcon(c)}${legal?'<small>'+(b.anchor?'锚':jump?'帆':'')+(i+1)+'</small>':''}`;
   const txt=V.dirs[i]+'道 · '+d[0]+'，'+(legal?legal.note:d[1]);
   return j?`<span class="${mark}" title="${txt}">${copy}</span>`:action('step '+i,copy,mark,!legal,`aria-label="${txt}" title="${txt}"`)
  }).join('');
  cells.push(`<div class="waterRow110 ${j?'ahead110':'prompt110'}" data-slice="${round+j}">${strip}</div>`)
 }
 const controls=`<div class="wheel110">${action('undo',glyph('undo')+'撤回','',!moves.length||s.won)}${action('anchor',fleet(8,'smallAnchor110')+(b.anchor?'取消锚':'下锚')+' '+s.anchor,b.anchor?'primary110':'',!s.anchor||s.end||!Array.from(g.deck[s.y]||'').some((_,i)=>!!V.step(g,s,i+5)))}${action('reset',glyph('refresh')+'重航')}</div>`;
 const grade=`<div class="report110 ${s.won?'won110':''}">${insignia(s.won?'boat':'wind')}<h2>${s.won?'平安抵岸':s.hp<=0?'船体破损':'河灯不足'}</h2>
   ${stars(s.stars)}<p>已收 ${s.lights} / ${g.goal} 盏 · 船体受损 ${s.hits} 点</p>
   <strong>${s.won?b.record:s.hp<=0?'下锚可挡住漩涡，或升帆跨越险区。':'再收 '+(g.goal-s.lights)+' 盏即可过关，可以撤回。'}</strong>
   <div>${s.won?action('reset','再次挑战'):action('undo','撤回一步')}${action(s.won?'bank':'reset',s.won?(b.arc?'返回星途':b.daily?'回到行旅':'回到图鉴'):'重航','primary110')}</div>
   ${s.won&&!b.arc?action(b.daily?'book':'boat v'+((land+1)%16),b.daily?'打开十六港 · 自由航行 ›':'下一渡 · '+V.ports[(land+1)%16][0]+' ›','link110'):''}</div>`;
 const note=b.anchor?'已备锚，选择亮起的险格。':s.note||'点金边一行，选择落点';
 panel.innerHTML=`${img(port[3])}<header class="voyageBar110">${action('bank',glyph('back')+(b.arc?'星途':b.daily?'行旅':'图鉴'))}<span>${b.title}　·　${port[0]}</span>${action('guide',glyph('book')+' 图解')}${action('close',glyph('close'),'iconBtn110',false,'aria-label="关闭活动"')}</header>
 <div class="pilotBox110">
  <div class="channel110">
   <div class="bay110">${img(port[3])}<span>第 ${num(Math.min(g.len,s.y+1))} / ${g.len} 段</span></div>
   <div class="surface110"><div class="wash110"></div>${cells.join('')}<div class="vessel110" style="--lane:${s.lane}">${junk()}</div></div>
   ${s.end?grade:''}
  </div>
  <aside>
   <div class="navText110"><div class="rubric110"><i>${wind[0]}</i> 飞舟渡险</div><h2>${port[1]}</h2>
     <p>${wind[1]}</p><p>抵岸前收齐 <b>${g.goal} 盏河灯</b>，保住船体。金边一行是下一步，点击落点前进。</p></div>
   <div class="hold110">${bar('灯',s.lights+'/'+g.goal,'lamp')}${bar('船体',Math.max(0,s.hp)+'/'+s.max,'hull')}${bar('帆',s.sail,'sail')}</div>
   <div class="notice110" role="status">${entity(note)}</div>
   <div class="sailingTips110"><p>平移一格或直行不耗帆。跨两道用一面帆，先下锚可抵消一次危险。</p><span>${s.hits?'已受损 '+s.hits+' 点':'无伤航行'}　·　多收一盏加一星</span></div>
   ${controls}<span hidden data-error110></span>
  </aside>
 </div>${b.guide?guide(g):''}`;
 if(prev&&motion()){
  const ship=panel.querySelector('.vessel110 .fleet110'),row=panel.querySelector('.waterRow110');
  const w=panel.querySelector('.surface110').clientWidth/5,x=moves.at(-1)%5,h=row?.offsetHeight||46;
  ship.animate([{transform:'translate('+((prev.lane-s.lane)*w)+'px,0)'},{transform:'translate('+((x-s.lane)*w)+'px,-10px) rotate('+Math.sign(x-prev.lane)*7+'deg)',offset:.65},{transform:'none'}],{duration:405,easing:'cubic-bezier(.22,.63,.29,1)'});
  for(const it of panel.querySelectorAll('.waterRow110,.finish110'))it.animate([{transform:'translateY(-'+h+'px)'},{transform:'translateY(0)'}],{duration:285,easing:'ease-out'})
 }
}

function close(){
 if(boat)leaveBoat(false);
 el('btn-close-calendar').click()
}
function reset(){
 window.Ferry110?.reset();
 if(!mounted)return;
 clearTimeout(timer);
 if(boat)leaveBoat(false);
 bookOpen=false;pane='';
 api.clear();
}
function switchPane(name){
 pane=name;bookOpen=false;if(boat)leaveBoat(false);
 const modal=el('wss-calendar-modal');
 modal.classList.toggle('eco110',!motion());
 modal.dataset.pane=name;
 for(const t of modal.querySelectorAll('.cal-main-tab'))t.setAttribute('aria-selected',String(t.id==='btn-cal-tab-'+name));
 if(name==='home')home();
 const {ready}=todayTasks();el('btn-cal-tab-events').dataset.alert=ready.length||'';
 const sign=el('btn-cal-tab-calendar');
 sign.dataset.alert=api.state().signedDays?.[nowDay()]?'':'1';
 api.sync();
 clearTimeout(timer);
 liveHash=WSS_EVENTS.getActiveRotation().map(x=>x.cycleKey).join();
 timer=setTimeout(tick,1000)
}
function tick(){
 clearTimeout(timer);
 const modal=el('wss-calendar-modal');
 if(modal.classList.contains('hidden')||!pane)return;
 if(document.hidden)return;
 const active=api.current();
 if((pane==='events'||pane==='home'||active?.ev.cycleKey)&&!boat){
  const clock=Date.now(),key=WSS_EVENTS.getActiveRotation().map(x=>x.cycleKey).join();
  if(key!==liveHash){
   liveHash=key;
   if(active?.ev.cycleKey&&!api.valid(active.ev))return api.expire();
   if(pane==='events'&&!active)api.live();
   if(pane==='home'&&!bookOpen&&!active)home()
  }
  for(const t of modal.querySelectorAll('[data-clock110]')){
   const label=api.countdown(+t.dataset.clock110-clock);
   if(t.textContent!==label)t.textContent=label
  }
  if(pane==='home'&&!active&&!bookOpen&&el('cal-pane-home').dataset.day!==nowDay())home()
 }
 timer=setTimeout(tick,1005-Date.now()%1000)
}
function init(ctx){
 if(mounted)return;
 api=ctx;mounted=true;
 const modal=el('wss-calendar-modal');
 modal.addEventListener('click',e=>{
  const a=e.target.closest('button[data-trip]');if(!a||a.disabled||!modal.contains(a)||modal.classList.contains('hidden'))return;
  const [op,x,y]=a.dataset.trip.split(' ');
  if(op==='close')return close();
  if(op==='bank')return leaveBoat();
  if(op==='boat'){startBoat(x);return}
  if(boat)return steer(op,+x);
  if(op==='home')return api.switch('home');
  if(op==='book')return book();
  if(op==='tab')return api.switch(x);
  if(op==='arc'){close();return SuperArc.open()}
   if(op==='story'){close();return Ferry110.open(x)}
  if(op==='resume')return WSS_EVENTS.openStage(+x);
  if(op==='live')return api.focusLive(x);
  if(op==='leg'){
   const d=current(),r=V.makeRoute(d.date);
   if(el('cal-pane-home').dataset.day!==d.date||d.picks.length!==+x)return home();
   const task=r.legs[x]?.[y];if(!task)return;
   close();SuperArc.play(task)
  }
 });
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(timer);else tick()});
 document.addEventListener('keydown',e=>{
  if(!boat||modal.classList.contains('hidden')||e.altKey||e.metaKey||e.ctrlKey||e.repeat||document.querySelector('dialog[open]'))return;
  const n=['Digit1','Digit2','Digit3','Digit4','Digit5'].indexOf(e.code);
  if(n>=0&&!boat.guide){e.preventDefault();steer('step',n)}
  if(e.key==='Escape'){e.preventDefault();if(boat.guide)steer('guide');else leaveBoat()}
 });
 el('btn-close-calendar').addEventListener('click',()=>{clearTimeout(timer);if(boat)leaveBoat(false)});
}
function openTrip(id){
 if(!Number.isInteger(id)||id<1||id>10000)return;
 openWssCalendar('home');startBoat('a'+id)
}

return {init,plan,commit,merge,sync,saveSky,starDone,pin,switchPane,state,openTrip,reset,short,house,hallName,hallScene,glyph,scene,thumb,stars,sound,failIn,motion,img,cardScene,titleName};
})();
