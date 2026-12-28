/* Fixed-camera animator's desk, shared by the game and offline source edition. */
window.actingGallery89=(()=>{
 'use strict';
 const A=window.Cels89,rows=A.cuts.flatMap((list,j)=>list.filter(([id])=>A.sheets[id]?.[2].length).map(([id,a,b])=>({j,id,a,b})));
 function open(chapter=0,second=0,onReturn){
  if(!rows.length||document.getElementById('album891'))return;
  const el=document.createElement('dialog');
  el.id='album891';el.setAttribute('aria-label','千姿入画');
  const btn=(k,t)=>'<button type="button" data-cel="'+k+'">'+t+'</button>';
  el.innerHTML='<div class="desk891"><header><b>千姿入画</b><small>'+A.count.toLocaleString()+' 格 · '+new Set(rows.map(r=>A.sheets[r.id][0])).size+' 人</small>'+btn('close',onReturn?'返回':'合卷')+'</header><main><canvas width="640" height="480"></canvas><output></output></main><section><select aria-label="角色"></select><select aria-label="动作"></select></section><footer>'+btn('prev','上一格')+btn('play','暂停')+btn('next','下一格')+(onReturn?btn('jump','看此段'):'')+'</footer></div>';
  document.body.append(el);
  const [role,action]=el.querySelectorAll('select'),canvas=el.querySelector('canvas'),ctx=canvas.getContext('2d'),out=el.querySelector('output'),play=el.querySelector('[data-cel=play]');
  const options=(select,list)=>select.replaceChildren(...list.map(([n,i])=>new Option(n,i)));
  options(role,[...new Set(rows.map(r=>A.sheets[r.id][0]))].map(x=>[x,x]));
  let row=rows.find(r=>r.j===chapter&&r.a<=second&&second<r.b)||rows.find(r=>r.j===chapter)||rows[0];
  let playing=true,timer=0,frame=0,t0=0,length=0,point=null;
  function draw(){
   ctx.clearRect(0,0,640,480);
   const r=row;
   if(!A.get(r.id)){
    A.miss.delete(r.id);out.textContent='展卷中…';
    A.load(r.id).then(ok=>{
     if(r!==row||!el.open)return;
     if(ok){t0=performance.now();draw()}else out.textContent='画稿载入失败'
    });return
   }
   A.paint(ctx,r.id,frame,320,475,456);
   out.textContent='第 '+(r.j+1)+' 幕　'+(frame+1)+' / '+length
  }
  function set(r){
   row=r;length=A.sheets[r.id][2].length;t0=performance.now();frame=0;
   role.value=A.sheets[r.id][0];
   options(action,rows.filter(v=>A.sheets[v.id][0]===role.value).map(v=>[A.sheets[v.id][1]+' · '+(v.j+1)+' 幕',v.id]));
   action.value=r.id;draw()
  }
  function tick(now){
   timer=(globalThis.Motion136?.frame||requestAnimationFrame)(tick);
   if(!playing||document.hidden||!A.get(row.id))return;
   const delay=frame===length-1?600:Math.max(58,(row.b-row.a)*1000/length);
   if(now-t0>=delay){frame=(frame+1)%length;t0=now;draw()}
  }
  function command(cmd){
   if(cmd==='close'||cmd==='jump'){
    if(cmd==='jump')point=row.j*12+row.a;
    el.close();return
   }
   if(cmd==='play')playing=!playing;
   else{playing=false;frame=(frame+(cmd==='prev'?-1:1)+length)%length;draw()}
   play.textContent=playing?'暂停':'播放';t0=performance.now()
  }
  el.onclose=()=>{(globalThis.Motion136?.cancel||cancelAnimationFrame)(timer);el.remove();onReturn?.(point)};
  el.onclick=e=>{const k=e.target.dataset.cel;if(k)command(k)};
  role.onchange=()=>set(rows.find(r=>A.sheets[r.id][0]===role.value));
  action.onchange=()=>set(rows.find(r=>r.id===+action.value));
  el.onkeydown=e=>{
   e.stopPropagation();if(e.target.tagName==='SELECT')return;
   const cmd=({ArrowLeft:'prev',ArrowRight:'next',Space:'play'})[e.code];
   if(cmd){e.preventDefault();command(cmd)}
  };
  el.showModal();set(row);timer=(globalThis.Motion136?.frame||requestAnimationFrame)(tick)
 }
 return {open}
})();