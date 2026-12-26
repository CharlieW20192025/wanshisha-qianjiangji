/* 双城灯会 | local keepsakes, art and sound shared by the foyer and the two challenges. */
window.LanternKit=(()=>{
'use strict';
const R=window.LanternRules,$=id=>document.getElementById(id);
const clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),num=(x,hi=99999999)=>clamp(Math.floor(Number(x)||0),0,hi);
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const lean=()=>!!window.__WSS_PERF_ECO||document.documentElement.classList.contains('w66-dry');
const profile=()=>String(window.__WSS_CURRENT_USER||'guest');
const entry=()=>window.__WSS_CURRENT_USER&&window.WssSide119?WssSide119.keys(profile()).lantern:'wss_lantern1_'+encodeURIComponent(profile());
const oldKey=()=>window.__WSS_CURRENT_USER&&window.WssSide119?WssSide119.keys(profile()).chase:'wss_chase89_'+(window.__WSS_CURRENT_USER||'local');
const records=()=>read(oldKey());
const memory=new Map();
function read(key){
 let obj;
 try{obj=JSON.parse(localStorage.getItem(key))}catch{}
 return memory.get(key)||(obj&&typeof obj==='object'&&!Array.isArray(obj)?obj:{})
}
function store(key,obj){
 if(window.__WSS_CURRENT_USER&&window.__wssCanWrite81?.()===false)return false;
 try{localStorage.setItem(key,JSON.stringify(obj));memory.delete(key);window.WssSide119?.saved(key);return true}
 catch{memory.set(key,obj);return false}
}
const vec=(arr,n,hi)=>Array.from({length:n},(_,i)=>num(Array.isArray(arr)?arr[i]:0,hi));
const tricks=['摸摸头','轻点出招','连点庆祝','蓄力绽放','抛向空中','左右击掌','双人合击','递出将牌','揉揉头发','拖到一起','送上点心','回应心愿','招呼灵兽','送出纪念物','游园初胜','变换招式'];
const presentNames=['玉兔糕','桂花茶','糖葫芦','小纸鹤'];
const poses=['招呼','奔跑','出招','闪身','受击','绝技','侧卧','庆祝','秘技','凌空','格挡','流辉'];
const labels=['碰头','相识','同游','默契','知己','无间'];
const levels=[0,6,16,32,55,90];
const lv=x=>Math.max(0,levels.filter(z=>x>=z).length-1);
let loaded='',data;
function book(){
 const key=entry();if(key===loaded)return data;
 loaded=key;
 const a=read(key);
 const w=R.raceOptions(a.race||{});
 data={
  bond:vec(a.bond,2,9999),found:vec(a.found,tricks.length,1),gifts:vec(a.gifts,4,9999),boss:vec(a.boss,4,9999),
  relics:vec(a.relics,4,1),relay:vec(a.relay,4),relayWins:vec(a.relayWins,4,9999),garden:vec(a.garden,3),medals:vec(a.medals,3,3),
  wins:vec(a.wins,4,9999),routes:vec(a.routes,8,1),races:num(a.races),games:num(a.games),skin:num(a.skin,4),
  pet:num(a.pet,3),hero:vec(a.hero??[1,0],2,19),mode:num(a.mode,3),race:w,
  stamp:a.stamp&&typeof a.stamp==='object'?a.stamp:{},touch:num(a.touch),wish:vec(a.wish,2,3),
  daily:typeof a.daily==='string'?a.daily:'',quiet:!!a.quiet,help:vec(a.help,5,1),sound:a.sound!==false,
  dailyBest:num(a.dailyBest),showHints:a.showHints!==false,guestView:!!a.guestView
 };
 if(data.hero[0]===data.hero[1])data.hero=[1,0];
 return data
}
const commit=()=>loaded===entry()&&store(loaded,data);
const roster=()=>book().hero;
const name=i=>WSSMotion84.names[roster()[i]];
const tone=i=>WSSMotion84.tones[roster()[i]];
const active=()=>!book().quiet;
function petOpen(i,b=book()){
 return i===0||b.boss[i]||b.relayWins[i]||b.medals[i-1]||b.wins[i]
}
function bond(i,amt=1,task=-1){
 const b=book();if(task>=0)b.found[task]=1;
 for(let j=0;j<2;j++)if(j===i||i===2)b.bond[j]=Math.min(9999,b.bond[j]+amt);
 b.touch++;commit()
}
function date(){
 const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()
}
function daily(){
 let n=0;for(const k of date())n=(n*53+k.charCodeAt(0))%999983;
 const r=R.rng(n);
 return {seed:n+1,track:Math.floor(r()*4),hero:Math.floor(r()*2),goal:Math.floor(r()*4),charm:Math.floor(r()*4),heat:1}
}
function earn(s,owner,isDaily=false){
 if(!s.done||s.paid||profile()!==owner)return null;
 s.paid=true;
 const b=book(),i=s.opts.track,q=s.type==='chase',old=records();
 const k=R.stamp(s.opts),best=q?num(old[k]?.score):b.relay[i],oldPet=!!petOpen(i),oldRel=b.relics[i];
 let saved=true;
 if(q){
  const prev=old[k]||{};
  old[k]={...prev,score:Math.max(best,s.score),won:!!prev.won||s.win};
  saved=store(oldKey(),old);
  b.races++;
  if(s.win)b.wins[i]++;
  for(const j of s.deaths){b.boss[j]++;b.relics[j]=1}
  for(const a of s.decisions){
   const j=R.routes.findIndex(r=>r.top===a||r.low===a);
   if(j>=0)b.routes[j*2+(R.routes[j].low===a?1:0)]=1
  }
  if(isDaily&&s.opts.seed===daily().seed&&s.win){
   b.dailyBest=Math.max(b.daily===date()?b.dailyBest:0,s.score);b.daily=date()
  }
 }else{
  b.relay[i]=Math.max(b.relay[i],s.score);
  if(s.win)b.relayWins[i]++;
  // A legacy relay score belongs to this device. It is only displayed separately and is never credited as a win.
  if(!window.__WSS_CURRENT_USER){
   const oldRelay=read('wss-relay93');oldRelay[i]=Math.max(num(oldRelay[i]),s.score);saved=store('wss-relay93',oldRelay)
  }
 }
 if(s.win||s.hits>=5)for(let j=0;j<2;j++)b.bond[j]=Math.min(9999,b.bond[j]+(s.win?3:1));
 saved=commit()&&saved;
 const suffix=profile()+'_'+s.type;
 if(!s.sealed&&s.actions.length>0){
  const replay={opts:s.opts,actions:s.actions,step:s.step,score:s.score,created:Date.now()};
  if(JSON.stringify(replay).length<100000)store('wss_lantern_replay1_'+suffix,replay)
 }
 if(s.win){
  try{window.SuperArc?.report(s.type,{win:true,owner,mode:i+1,score:s.score,combo:s.best,seconds:Math.floor(s.t)})}
  catch(e){console.warn('灯会活动记录失败',e)}
 }
 return {best,saved,pet:!oldPet&&!!petOpen(i),relic:!oldRel&&b.relics[i]}
}
const iconPaths={
 up:'M4 13l8-8 8 8M12 5v15M4 20l3-3m13 3-3-3',
 down:'M4 11l8 8 8-8M12 19V4M4 4l3 3m13-3-3 3',
 swap:'M2 8h18l-5-5M22 16H4l5 5M7 8l-3 3m13 5 3-3',
 power:'M13 2 4 14h7l-1 8 10-13h-8z',
 home:'M4 10v10h6v-6h4v6h6V10M2 11 12 3l10 8',
 back:'M14.5 4.5 7 12l7.5 7.5',
 next:'M9 4.5 16.5 12 9 19.5',
 close:'M5 5l14 14M5 19 19 5',
 pause:'M8 5v14M16 5v14',
 play:'M7 4v16l12-8z',
 photo:'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
 star:'M12 2l3.1 6.1 6.7 1-4.9 4.8 1.2 6.8-6.1-3.2-6.1 3.2L7 14 2.2 9.1l6.7-1z',
 aim:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6M12 11v2',
 chart:'M12 4v16m0-16Q6 1 2 4v16q4-3 10 0 6-3 10 0V4q-4-3-10 0M5 8h4m-4 4h4m6-4h4m-4 4h4',
 map:'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
 heart:'M12 21C-2 12 1 3 7 3q3 0 5 3 2-3 5-3c6 0 9 9-5 18Z',
 gift:'M2 9h20v4H2zM4 13v8h16v-8M12 9v12m0-12C1 8 6-3 12 9c6-12 11-1 0 0',
 replay:'M4 5v6h6M4 11a8.2 8.2 0 1 1 1.7 6M11 9v6l5-3z',
 mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14',
 check:'M4 12l6 6L20 6',
 save:'M12 2v14m-6-6 6 6 6-6M3 16v5h18v-5',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M9 9a3 3 0 1 1 4.5 2.6Q12 12.3 12 14m0 3v.1',
 time:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 6v6l4 2',
 dice:'M4 3h16l1 1v16l-1 1H4l-1-1V4zM8 8h.1m3.9 4h.1m3.9 4h.1M8 16h.1M16 8h.1',
 game:'M8 6h8q4 0 5 5l1 6q-1 5-7-1H9q-6 6-7 1l1-6q1-5 5-5M6 11h4M8 9v4m7-1h.1m2.9-2h.1',
 leaf:'M20 3C18 6 2 1 4 14q.1 6 8 5Q21 18 20 3ZM2 22Q8 13 15 10',
 alarm:'M4 4 2 7m18-3 2 3M20 13a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 9v4l4 2',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 4v3'
};
function icon(n){return '<svg class="lfIcon" aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(n==='pause'?4:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+(iconPaths[n]||iconPaths.star)+'"/></svg>'}
function token(n,cl='',sheet='gifts',cnt=4){
 return '<i aria-hidden="true" class="lfToken '+cl+'" style="background-image:url(festival/'+sheet+'.webp);background-size:'+cnt*100+'% '+cnt*100+'%;background-position:'+(n%cnt*100/(cnt-1))+'% '+(Math.floor(n/cnt)*100/(cnt-1))+'%"></i>'
}
function button(cmd,html,cl='',attr=''){return '<button type="button" data-scene="'+cmd+'" class="'+cl+'" '+attr+'>'+html+'</button>'}
function ib(cmd,svg,label,cl=''){return button(cmd,icon(svg),cl+' lfSquare','aria-label="'+label+'" title="'+label+'"')}
const images=new Map();
function image(path){
 if(!images.has(path)){
  const p=new Image();p.decoding='async';p.src=path;images.set(path,p)
 }
 return images.get(path)
}
const art=id=>image('festival/'+id+'.webp');
function preload(type,track=0){
 const group=type==='cover'?['gifts']:type==='garden'?['terrace','fair','gifts']:['gifts','traps','platform','beasts',R.routes[track].art];
 if(type!=='garden'&&type!=='cover')for(const id of Object.keys(window.InkFrames89||{}))image('ink/'+id+'.webp');
 return group.map(art)
}
// Short reactive sound effects on the same AudioContext and mute/volume controls as the game.
let noise=null,lastSound={};
function sfx(kind,weight=1){
 if(!book().sound||document.hidden||typeof soundEnabled!=='undefined'&&!soundEnabled)return;
 const gain=(window.wssVol821?.()??.65)*weight;
 if(gain<=0)return;
 try{
  if(typeof initAudio!=='function')return;
  initAudio();const ac=audioCtx;if(!ac||ac.state!=='running')return;
  const t=ac.currentTime;
  if(t-(lastSound[kind]??-1)<(kind==='star'?.092:.048))return;
  lastSound[kind]=t;
  function envelope(node,vol,len){
   const g=ac.createGain();g.gain.setValueAtTime(.00001,t);
   g.gain.exponentialRampToValueAtTime(Math.max(.00002,gain*vol),t+.008);
   g.gain.exponentialRampToValueAtTime(.00001,t+len);node.connect(g);g.connect(ac.destination)
  }
  function sweep(a,b,len,vol,wave='sine'){
   const o=ac.createOscillator();o.type=wave;
   o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len*.79);
   envelope(o,vol,len);o.start(t);o.stop(t+len+.01)
  }
  function swish(a,b,len,vol){
   if(!noise){noise=ac.createBuffer(1,Math.ceil(ac.sampleRate*.94),ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
   const o=ac.createBufferSource(),f=ac.createBiquadFilter();o.buffer=noise;
   f.type='bandpass';f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+len*.8);
   f.Q.value=1.45;o.connect(f);envelope(f,vol,len);o.start(t);o.stop(t+len+.005)
  }
  switch(kind){
   case 'jump':case 'boost':sweep(kind==='boost'?530:275,kind==='boost'?1450:840,.24,.045);swish(470,4800,.22,.15);break;
   case 'dive':case 'slide':swish(2600,450,.32,.2);break;
   case 'land':sweep(112,56,.07,.052);break;
   case 'shot':sweep(880,120,.19,.051,'triangle');swish(7600,380,.19,.32);break;
   case 'guard':case 'swap':swish(250,7200,.42,.35);sweep(160,925,.33,.08,'triangle');break;
   case 'miss':case 'lost':sweep(161,33,.26,.18,'triangle');swish(3180,140,.31,.34);break;
   case 'star':sweep(1220,1770,.14,.018);break;
   case 'pet':sweep(605,990,.12,.048);sweep(1213,1800,.09,.012);break;
   case 'power':case 'boss':case 'victory':case 'won':
    swish(5700,130,.82,.42);sweep(213,46,.59,.21,'triangle');sweep(552,89,.51,.045);
    if(kind!=='boss'){sweep(903,896,.66,.038);sweep(2070,2087,.58,.02)}break;
   case 'good':case 'lock':sweep(460,285,.089,.062,'triangle');sweep(1070,1061,.26,.04);break;
   case 'perfect':case 'perk':case 'fork':case 'charged':sweep(1002,999,.44,.05);sweep(2280,2284,.36,.025);break;
   default:sweep(691,281,.12,.049,'triangle')
  }
 }catch{}
}
return {resetAccount(){loaded="";data=undefined;memory.delete(entry());memory.delete(oldKey())},$,R,clamp,num,reduced,lean,read,store,profile,records,book,commit,roster,name,tone,poseNames:poses,active,petOpen,bond,earn,
 lv,levels,labels,tricks,presentNames,icon,token,button,ib,image,art,preload,sfx,date,daily}
})();
