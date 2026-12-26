/* 首映礼。观看区间用毫秒保存。两版《第十二响》分开累计、共用一份奖励。 */
window.PvGifts90=(()=>{
'use strict';
const labels={intro:'鹤引三境',epic:'第十二响'};
const award=1;
let record,timer;
function message(title,sub,action,preview=false){
 const node=document.createElement('aside'),line=document.createElement('strong');
 document.getElementById('filmReward90')?.remove();
 node.id='filmReward90';if(preview)node.dataset.preview='1';node.setAttribute('role','status');line.textContent=title;
 node.append(line,document.createTextNode(sub));
 if(action){
  const button=document.createElement('button');button.type='button';button.textContent='继续补看';
  button.onclick=e=>{e.stopPropagation();node.remove();action()};node.append(button)
 }
 const screen=document.querySelector('#show89[open],#screen109[open]');
 (screen||document.body).append(node);
 clearTimeout(timer);timer=setTimeout(()=>node.remove(),action?5600:3450)
}
function merge(ranges,start,end,duration){
 if(!Number.isFinite(start)||!Number.isFinite(end))return ranges;
 let a=Math.max(0,Math.round(start*1000)),b=Math.min(duration,Math.round(end*1000));
 if(a>=b)return ranges;
 let left=0;
 while(left<ranges.length&&ranges[left][1]<a-2)left++;
 let right=left;
 while(right<ranges.length&&ranges[right][0]<=b+2){
  a=Math.min(a,ranges[right][0]);b=Math.max(b,ranges[right][1]);right++
 }
 if(right-left===1&&a===ranges[left][0]&&b===ranges[left][1])return ranges;
 return [...ranges.slice(0,left),[a,b],...ranges.slice(right)]
}
const owned=r=>r&&r.owner===PROFILE&&r.user===window.__WSS_CURRENT_USER&&!PROFILE.pvGifts90?.[r.id]?.claimed;
function flush(force=false){
 const r=record;
 if(!owned(r)||!r.changed)return;
 const complete=r.ranges.length===1&&r.ranges[0][0]<=30&&r.ranges[0][1]>=r.duration-30;
 if(!complete&&!force&&performance.now()-r.saved<5000)return;
 r.saved=performance.now();
 try{
  if(!Credit89.check())throw Error();
  const disk=JSON.parse(localStorage.getItem('wanshisha_profile_v3')||'{}');
  if(JSON.stringify(disk.pvGifts90)!==JSON.stringify(PROFILE.pvGifts90)||(disk.diamonds||0)!==(PROFILE.diamonds||0))throw Error();
  const entry=complete?{claimed:getTodayKey(),edition:r.version}:{...PROFILE.pvGifts90?.[r.id],[r.version]:r.ranges};
  const patch={pvGifts90:{...PROFILE.pvGifts90,[r.id]:entry}};
  if(complete){
   patch.diamonds=(PROFILE.diamonds||0)+award;patch.source81='首映礼 · '+labels[r.id]
  }
  if(!W81.persist(patch,!complete))throw Error();
  r.changed=false;
  if(complete){
   record=null;
   message('首映礼　钻石 +'+award,'《'+labels[r.id]+'》已完整观看')
  }
 }catch{
  if(!r.warned||complete){message('首映礼尚未保存','请检查当前存档并刷新后重试');r.warned=true}
 }
}
function finish(){
 flush(true);record=null;
 const note=document.getElementById('filmReward90');
 if(note?.dataset.preview)note.remove();
 else if(note?.closest('dialog'))document.body.append(note)
}
function begin(id,version,seconds,seek){
 finish();
 if(PROFILE.pvGifts90?.[id]?.claimed||!Number.isFinite(seconds)||seconds<=0)return;
 const duration=Math.round(seconds*1000);
 const r=record={owner:PROFILE,user:window.__WSS_CURRENT_USER,id,version,duration,saved:performance.now(),ranges:[]};
 const saved=PROFILE.pvGifts90?.[id]?.[version];
 if(Array.isArray(saved))for(const pair of saved)if(Array.isArray(pair))r.ranges=merge(r.ranges,pair[0]/1000,pair[1]/1000,duration);
 // Offsets are in source frames. Keep coverage of unchanged content only.
 if(!saved&&id==='epic'&&version==='ink6'){
  const old=PROFILE.pvGifts90?.epic?.cut1;
  if(Array.isArray(old))for(const pair of old){
   if(!Array.isArray(pair))continue;
   for(const [lo,hi,offset] of [[0,2683,0],[2683,18980,1188],[19896,21283,1604]]){
    const start=Math.max(pair[0],Math.round(lo*1000/60)),end=Math.min(pair[1],Math.round(hi*1000/60));
    if(end>start)r.ranges=merge(r.ranges,start/1000+offset/60,end/1000+offset/60,duration)
   }
  }
 }
 const first=r.ranges[0],gap=first&&first[0]<=30?first[1]/1000:0;
 message('首映礼　钻石 +'+award,r.ranges.length?'补齐未看过的片段即可领取':'首次完整观看后自动到账',
  gap>1?()=>{if(owned(r)&&r===record)seek(Math.max(0,gap-.3))}:null,true)
}
// 只从正常播放的相邻渲染时刻计入，seek、选章、逐格、缓冲和暂停均不调用。
function advance(from,to){
 const r=record;
 if(!owned(r)||r.id!=='epic'||document.hidden||to-from>.351||to<=from||r.ranges[0]?.[0]===0&&to*1000<=r.ranges[0][1])return;
 const next=merge(r.ranges,from,to,r.duration);
 if(next!==r.ranges){r.ranges=next;r.changed=true;flush()}
}
function bind(film,id='intro'){
 // A decoder may send late events after a source switch. Only the session
 // that opened the reward may save its ranges or close the record.
 const controller=new AbortController(),options={signal:controller.signal};
 let session=null;
 const beginMovie=()=>{
  begin(id,'meridian1',film.duration,t=>{if(session===record&&film.isConnected)film.currentTime=t});
  session=record
 };
 const read=()=>{
  if(!session||session!==record||!owned(session)||session.id!==id)return;
  const r=session,played=film.played;
  for(let j=0;j<played.length;j++){
   const next=merge(r.ranges,played.start(j),played.end(j),r.duration);
   if(next!==r.ranges){r.ranges=next;r.changed=true}
  }
  flush()
 };
 film.addEventListener('loadedmetadata',beginMovie,options);
 for(const type of ['timeupdate','seeked','pause','ended'])film.addEventListener(type,read,options);
 function store(){if(session&&session===record){read();flush(true)}}
 window.addEventListener('pagehide',store,options);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)store()},options);
 return ()=>{
  if(film.id!=='pv-film')controller.abort();
  if(session&&session===record){read();finish()}
  session=null
 }
}
return {bind,begin,advance,finish}
})();
