/* Cosmetic routes. The renderer only receives public card faces. */
const CardShow = (() => {
  const tau = Math.PI * 2;
  const family = [
    {motif:'feather',arc:55,spin:-38,beats:2,trail:3,color:'#ffd6a3'},
    {motif:'flame',arc:38,spin:27,beats:3,trail:4,color:'#ffac50'},
    {motif:'petal',arc:34,spin:-21,beats:1,trail:2,color:'#b8eaff'},
    {motif:'leaf',arc:62,spin:20,beats:2,trail:3,color:'#a5ffc1'},
    {motif:'gem',arc:27,spin:-29,beats:1,trail:2,color:'#ffb38d'},
    {motif:'ice',arc:43,spin:-46,beats:3,trail:3,color:'#93eaff'},
    {motif:'gear',arc:32,spin:73,beats:2,trail:3,color:'#ffe399'},
    {motif:'claw',arc:76,spin:37,beats:2,trail:4,color:'#f9a1ff'},
    {motif:'wave',arc:47,spin:-27,beats:4,trail:3,color:'#81ffdf'},
    {motif:'bolt',arc:57,spin:53,beats:3,trail:4,color:'#77fff0'}
  ];
  const form = [
    {deal:'arc',play:'skim',draw:'bounce',drop:'hook',seconds:374,burst:'ring',color:'#ffe4aa'},
    {deal:'slash',play:'cut',draw:'hook',drop:'slash',seconds:304,burst:'split',color:'#ff7eb9'},
    {deal:'roll',play:'hook',draw:'arc',drop:'roll',seconds:426,burst:'rays',color:'#bdfbff'},
    {deal:'ribbon',play:'roll',draw:'ribbon',drop:'skim',seconds:470,burst:'weave',color:'#fff099'},
    {deal:'bounce',play:'ribbon',draw:'slash',drop:'bounce',seconds:392,burst:'star',color:'#f4ceff'}
  ];
  const titles = ['飞弧 · 环印','折光 · 崩片','翻卷 · 放射','回旋 · 双纹','跃落 · 星芒'];
  const clamp=(value,lo,hi)=>Math.max(lo,Math.min(hi,value));
  const mix=(a,b,t)=>a+(b-a)*t;
  const center=(node,root)=>{
    if(!node)return null;
    const box=node.getBoundingClientRect(),area=root.getBoundingClientRect();
    if(!box.width||!box.height||box.bottom<area.top||box.top>area.bottom)return null;
    return {x:clamp(box.left+box.width/2-area.left,16,area.width-16),y:clamp(box.top+box.height/2-area.top,16,area.height-16)};
  };
  function profile(skin){
    if(skin.id===0)return {brand:{...family[0],arc:21,spin:-12,trail:1},motion:{...form[0],seconds:295},skin};
    return {brand:family[skin.family],motion:form[skin.form],skin};
  }
  function description(skin){
    return skin.id===0?'鹤羽金笺 · 轻金羽光':skin.series+' · '+titles[skin.form];
  }
  function chosen(){
    const state=PokerWardrobe.wardrobe(PROFILE?.pavilion67||{});
    return state.crossMode?PokerWardrobe.collection[state.back]:null;
  }
  function disabled(skin){
    return !skin||document.hidden||WssMotion.reduced()||window.__WSS_PARTICLES===false;
  }
  let atlas;
  function texture(){
    if(!atlas){atlas=new Image();atlas.src='poker-art/crests.webp';}
    return atlas;
  }
  function position(job,t){
    const {from,to,route,brand,unit,seed}=job;
    const dx=to.x-from.x,dy=to.y-from.y,length=Math.hypot(dx,dy)||1;
    const dir=seed%2?1:-1;
    const arc=Math.min(length*.38,brand.arc*unit), peak=Math.sin(Math.PI*t);
    let progress=t, side=0,lift=0,twist=0;
    if(route==='arc'){progress=1-(1-t)**1.45; lift=-arc*peak;side=dir*arc*.32*peak}
    if(route==='slash'){progress=t**.65;side=dir*arc*(t<.32?t/.32:(1-t)/.68)*.75;lift=-arc*peak*.28}
    if(route==='roll'){side=dir*arc*.62*peak*Math.cos(t*tau);lift=-arc*peak*.72;twist=tau*t*t*(3-2*t)}
    if(route==='ribbon'){side=dir*arc*.75*peak*Math.sin(t*brand.beats*Math.PI);lift=-arc*.35*peak;twist=peak*.45}
    if(route==='bounce'){progress=1-(1-t)**1.55;lift=-arc*1.3*Math.sin(Math.PI*Math.min(t/.77,1));if(t>.77)lift=-arc*.18*Math.sin((t-.77)/.23*Math.PI)}
    if(route==='cut'){progress=t**1.65;side=dir*arc*.28*peak;lift=-arc*.28*(1-t)*Math.sin(t*Math.PI)}
    if(route==='hook'){side=dir*arc*peak*(.95-t);lift=arc*peak*(-.08+.32*Math.tanh((t-.56)*9))}
    if(route==='skim'){progress=t**.86;side=dir*arc*.21*peak;lift=-arc*peak*.15}
    return {x:mix(from.x,to.x,progress)-dy/length*side,y:mix(from.y,to.y,progress)+dx/length*side+lift,
      angle:brand.spin/180*Math.PI*peak*dir+twist};
  }
  function poly(ctx,n,r,inner=1){
    ctx.beginPath();
    for(let i=0;i<n;i++){
      const a=i/n*tau-Math.PI/2,d=r*(i%2?inner:1),x=Math.cos(a)*d,y=Math.sin(a)*d;
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    }
    ctx.closePath();
  }
  function motif(ctx,kind,r){
    if(kind==='gem'){poly(ctx,4,r);ctx.fill();return}
    if(kind==='ice'){poly(ctx,12,r,.27);ctx.fill();return}
    if(kind==='gear'){poly(ctx,16,r,.73);ctx.stroke();return}
    ctx.beginPath();
    if(kind==='feather'){ctx.moveTo(-r,r*.65);ctx.quadraticCurveTo(-r*.33,-r,r,-r*.68);ctx.quadraticCurveTo(r*.64,r*.46,-r,r*.65)}
    if(kind==='flame'){ctx.moveTo(0,-r);ctx.bezierCurveTo(r*1.45,0,r*.55,r,0,r);ctx.bezierCurveTo(-r*.8,r,-r,0,0,-r);ctx.fill();return}
    if(kind==='petal'){ctx.ellipse(0,0,r*.7,r*.38,0,0,tau);ctx.fill();return}
    if(kind==='leaf'){ctx.moveTo(-r,r*.35);ctx.quadraticCurveTo(-.1*r,-r,r,-.45*r);ctx.quadraticCurveTo(r*.32,r,-r,r*.35);ctx.fill();return}
    if(kind==='claw'){for(let y=-1;y<=1;y++){ctx.moveTo(-r,(-.18+y*.4)*r);ctx.quadraticCurveTo(0,(-.57+y*.36)*r,r,y*.32*r)}ctx.stroke();return}
    if(kind==='wave'){ctx.moveTo(-r,0);ctx.bezierCurveTo(-r*.2,-r,r*.24,r,r,0);ctx.moveTo(-r,r*.35);ctx.bezierCurveTo(-r*.15,-r*.7,r*.24,r*1.3,r,r*.35);ctx.stroke();return}
    if(kind==='bolt'){ctx.moveTo(-r,0);ctx.lineTo(.23*r,-r*.75);ctx.lineTo(-.17*r,.23*r);ctx.lineTo(r,.16*r);ctx.lineTo(-.25*r,r*.75);ctx.lineTo(.09*r,.02*r);ctx.closePath();ctx.fill();return}
    ctx.stroke();
  }
  function burst(ctx,job,age,mode){
    if(age<0||age>1)return;
    const {to,brand,motion,skin,unit,seed}=job;
    const radius=(8+age*(job.celebrate?60:35))*unit;
    ctx.save();
    ctx.translate(to.x,to.y);ctx.rotate(seed*.39+age*.48);
    ctx.lineWidth=Math.max(1,2*unit*(1-age));
    ctx.strokeStyle=brand.color;ctx.fillStyle=skin.ink;ctx.globalAlpha=(1-age)*.86;
    if(mode!=='eco'&&job.foil){
      ctx.save();ctx.lineWidth=1.4;
      ctx.strokeStyle=ctx.fillStyle=['','#75ffe4','#ff758e','#d9aaff'][job.foil];
      if(job.foil===1){
        for(let j=0;j<7;j++){
          ctx.beginPath();ctx.arc(Math.sin(j*91)*radius*1.14,Math.cos(j*91)*radius-12*age,1.2+j%3,0,tau);ctx.fill();
        }
      }else if(job.foil===2){
        ctx.rotate(-age*.48-seed*.39-.2);const r=(12+19*(1-(1-age)**4))*unit;
        ctx.strokeRect(-r,-r,2*r,2*r);ctx.strokeRect(-r+3,-r+3,2*r-6,2*r-6);
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+r*1.3+'px serif';ctx.fillText('印',0,1)
      }else{
        for(let j=0;j<2;j++){
          ctx.rotate(1.45);ctx.strokeStyle=ctx.fillStyle=j?'#ffd884':'#c9a2ff';
          ctx.beginPath();ctx.ellipse(0,0,radius*1.38,radius*.48,0,0,tau);ctx.stroke();
          ctx.save();ctx.translate(Math.cos(age*tau)*radius*1.38,Math.sin(age*tau)*radius*.48);
          poly(ctx,4,6*unit,.32);ctx.fill();ctx.restore();
        }
      }
      ctx.restore();
    }
    if(!skin.id){
      ctx.globalAlpha*=.78;ctx.beginPath();ctx.arc(0,0,radius*.68,-1.4,2.1);ctx.stroke();
      ctx.translate(-radius*.47,radius*.49);motif(ctx,'feather',5*unit);ctx.restore();return;
    }
    if(mode!=='eco'){
      ctx.save();ctx.rotate(-age*1.8);
      for(let j=0;j<3+skin.form;j++){
        ctx.rotate(tau/(3+skin.form));ctx.lineWidth=(j%2?1:2)*unit;
        ctx.strokeStyle=j%2?skin.foil:skin.ink;
        ctx.beginPath();ctx.arc(0,0,radius*.85,.1,3.3/(3+skin.form));ctx.stroke();
      }
      ctx.restore()
    }
    if(motion.burst==='ring'||motion.burst==='weave'){
      for(let i=0;i<(motion.burst==='weave'?2:1);i++){
        ctx.beginPath();ctx.ellipse(0,0,radius,radius*(.43+i*.34),i*1.2,0,tau);ctx.stroke();
      }
    }else if(motion.burst==='star'||motion.burst==='split'){
      poly(ctx,motion.burst==='star'?10:6,radius,.49);ctx.stroke();
    }else{
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const a=i*tau/8;
        ctx.moveTo(radius*.49*Math.cos(a),radius*.49*Math.sin(a));
        ctx.lineTo(radius*Math.cos(a),radius*Math.sin(a));
      }
      ctx.stroke();
    }
    const count=mode==='eco'?3:mode==='mobile'?6:job.celebrate?14:10;
    for(let i=0;i<count;i++){
      const a=i*tau/count+(i%2?.12:0),rad=radius*(1.06+(i%3)*.17);
      ctx.save();ctx.translate(Math.cos(a)*rad,Math.sin(a)*rad);
      ctx.rotate(a+age*2);ctx.fillStyle=i%2?skin.ink:motion.color;ctx.strokeStyle=i%2?brand.color:motion.color;
      motif(ctx,brand.motif,(4+i%3)*unit);ctx.restore();
    }
    ctx.restore();
  }
  function card(ctx,job,p,t,img){
    const {skin,brand,motion,unit}=job;
    const h=(job.big?75:53)*unit,width=h*.7;
    const flip=job.face?(t<.64?1:Math.max(.12,Math.abs(Math.cos((t-.64)/.30*Math.PI)))):1;
    const showFace=!!job.face&&t>=.79;
    ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle);
    ctx.scale(flip*(.82+.18*t),.78+.22*t);
    ctx.globalAlpha=Math.min(1,.62+t*3)*(t>.9?1-(t-.9)*6.8:1);
    ctx.fillStyle=showFace?'#fff0cc':skin.ground;ctx.strokeStyle=motion.color;ctx.lineWidth=1.5;
    ctx.beginPath();if(ctx.roundRect)ctx.roundRect(-width/2,-h/2,width,h,4);else ctx.rect(-width/2,-h/2,width,h);
    ctx.fill();ctx.stroke();
    if(!showFace){
      ctx.save();ctx.clip();ctx.strokeStyle=skin.foil;ctx.lineWidth=.85;
      ctx.strokeRect(-width*.41,-h*.44,width*.82,h*.88);
      ctx.translate(width*(t*2.2-.93),0);ctx.rotate(.36);
      ctx.fillStyle=skin.id?'#fff9d556':'#fff4bf33';ctx.fillRect(-width*.16,-h,width*.32,h*2);ctx.restore()
    }
    if(showFace){
      ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle=job.face.red?'#a41643':'#13243d';
      ctx.font='bold '+Math.max(11,15*unit)+'px Georgia,serif';ctx.fillText(job.face.value,0,-h*.17,width-4);
      ctx.font='bold '+Math.max(13,20*unit)+'px Georgia,serif';ctx.fillText(job.face.suit,0,h*.22,width-4);
    }else if(img.complete&&img.naturalWidth){
      const w=img.naturalWidth/5,y=img.naturalHeight/2;
      ctx.save();ctx.beginPath();ctx.ellipse(0,0,width*.41,h*.38,0,0,tau);ctx.clip();
      ctx.drawImage(img,(skin.family%5)*w,(skin.family>=5?1:0)*y,w,y,-width*.47,-h*.40,width*.94,h*.80);ctx.restore();
    }else{
      ctx.fillStyle=skin.ink;ctx.strokeStyle=brand.color;motif(ctx,brand.motif,10*unit);
    }
    ctx.restore();
  }
  function tail(ctx,job,t,mode){
    if(!job.skin.id){
      const p=position(job,Math.max(0,t-.125)),end=position(job,t);
      ctx.save();ctx.globalAlpha=.5;ctx.lineWidth=1.4*job.unit;ctx.strokeStyle='#ffdf9d';ctx.beginPath();
      ctx.moveTo(p.x,p.y);ctx.lineTo(end.x,end.y);ctx.stroke();ctx.restore();return;
    }
    const count=mode==='eco'?1:job.brand.trail+job.skin.form;
    if(mode!=='eco'&&t>.06){
      const end=position(job,t),start=position(job,Math.max(0,t-.25));
      ctx.save();ctx.translate(start.x,start.y);ctx.rotate(Math.atan2(end.y-start.y,end.x-start.x));
      const len=Math.hypot(end.x-start.x,end.y-start.y);
      ctx.fillStyle=job.skin.foil;ctx.globalAlpha=.55;
      for(let i=0;i<2+job.skin.form;i++){
        const side=i%2?1:-1,offset=side*(5+2*i)*job.unit;
        ctx.beginPath();ctx.moveTo(len,0);ctx.quadraticCurveTo(len*.5,offset*1.5,len*i*.085,offset);
        ctx.quadraticCurveTo(len*.55,offset*1.1,len,0);ctx.fill()
      }
      ctx.restore();
      const samples=[];
      for(let i=0;i<=count;i++)samples.push(position(job,Math.max(0,t-i*.035)));
      for(let i=samples.length-1;i>0;i--){
        const start=samples[i],end=samples[i-1],heat=1-i/samples.length;
        ctx.save();ctx.globalAlpha=heat*.67;ctx.lineCap='round';
        ctx.beginPath();ctx.moveTo(start.x,start.y);ctx.lineTo(end.x,end.y);
        ctx.strokeStyle=job.skin.ink;ctx.lineWidth=(6.8+heat*3)*job.unit;ctx.stroke();
        ctx.strokeStyle=job.motion.color;ctx.lineWidth=(1+heat*2.4)*job.unit;ctx.stroke();ctx.restore();
      }
    }
    for(let i=count;i>0;i--){
      const a=t-i*.040;if(a<0)continue;
      const p=position(job,a);
      ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.angle+i*.19);
      ctx.globalAlpha=(1-i/(count+1))*.66;ctx.lineWidth=1.55;
      ctx.fillStyle=i%2?job.brand.color:job.skin.ink;ctx.strokeStyle=i%2?job.motion.color:job.skin.ink;
      motif(ctx,job.brand.motif,(4.3+job.skin.form*.45+i%2*1.7)*job.unit);ctx.restore();
    }
  }
  const active=new WeakMap();
  function stop(root){
    const old=active.get(root);if(!old)return;
    cancelAnimationFrame(old.frame);old.canvas.remove();active.delete(root);
  }
  function animate(root,skin,moves){
    if(disabled(skin)||!moves.length||!root?.isConnected)return;
    const area=root.getBoundingClientRect();
    if(area.width<1||area.height<1)return;
    stop(root);
    const eco=WssMotion.eco(),mobile=area.width<840||matchMedia('(pointer:coarse)').matches;
    const mode=eco?'eco':mobile?'mobile':'large';
    const ratio=Math.min(devicePixelRatio||1,eco?1:2,Math.sqrt((eco?2000000:mobile?2500000:8294400)/(area.width*area.height)));
    const canvas=document.createElement('canvas');
    canvas.className='p79-card-motion';canvas.dataset.motionSkin=skin.id;
    canvas.dataset.motionEvents=moves.map(move=>move.kind).join(' ');
    canvas.setAttribute('aria-hidden','true');
    canvas.width=Math.max(1,Math.round(area.width*ratio));canvas.height=Math.max(1,Math.round(area.height*ratio));
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    const {brand,motion}=profile(skin),unit=mode==='large'?1:.79;
    const max=mode==='large'?12:mode==='mobile'?8:4;
    if(root.id==='battle-screen')moves.sort((a,b)=>Number(b.kind==='play')-Number(a.kind==='play'));
    const visible=moves.length>max&&moves.at(-1).celebrate?
      moves.slice(0,max-1).concat(moves.at(-1)):moves.slice(0,max);
    const jobs=visible.map((move,i)=>{
      const duration=move.celebrate?210:(motion.seconds+skin.family*4)*(mode==='eco'?.72:1);
      const accent=move.kind==='return'?'drop':move.kind;
      return {...move,foil:move.foil??window.W81?.foil()??0,brand,motion,skin,unit,seed:skin.id+i,route:motion[accent]||motion.play,
        delay:Math.min(268,(mode==='large'?44:37)*i),duration};
    });
    const img=texture(),started=performance.now();
    const total=Math.max(...jobs.map(j=>j.delay+j.duration+(mode==='eco'?175:315)));
    const state={canvas,frame:0};active.set(root,state);root.append(canvas);
    const budget=mode==='eco'?31:15;
    let last=-100;
    function paint(now){
      if(!canvas.isConnected||disabled(skin)||now-started>total+35){
        if(active.get(root)===state)stop(root);
        return;
      }
      if(now-last>=budget){
        last=now;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
        ctx.setTransform(ratio,0,0,ratio,0,0);
        for(const job of jobs){
          const age=now-started-job.delay;if(age<0)continue;
          const t=age/job.duration;
          if(t<1&&!job.celebrate){tail(ctx,job,t,mode);card(ctx,job,position(job,t),t,img)}
          burst(ctx,job,(age-job.duration)/(mode==='eco'?175:315),mode);
        }
      }
      state.frame=requestAnimationFrame(paint);
    }
    state.frame=requestAnimationFrame(paint);
  }
  function tableCoordinates(root){
    const playfield=root.querySelector('.p78-playfield');
    const table=center(root.querySelector('.p67mat'),root)||{x:root.clientWidth/2,y:root.clientHeight*.45};
    const deck=center(root.querySelector('.p78-back-sample'),root)||{x:table.x-30,y:table.y-18};
    const hand=center(root.querySelector('.p78-hand'),root)||center(root.querySelector('[data-seat="1"]'),root)||table;
    const seats=[hand,...Array.from(root.querySelectorAll('.p67op [data-seat]'),node=>center(node,root))];
    const cards=new Map(Array.from(root.querySelectorAll('[data-fx-card]'),node=>[Number(node.dataset.fxCard),center(node,root)]));
    const piles=Array.from(root.querySelectorAll('.p67piles>div'),node=>center(node,root));
    return {table,deck,hand,seats,cards,piles,playfield};
  }
  function snapshot(root,s,selection=[]){
    const xy=tableCoordinates(root);
    return {xy,hands:s.h.map(hand=>hand.slice()),board:s.board.slice(),deck:s.d.length,
      piles:(s.piles||[]).map(p=>p.slice()),extra:(s.extra||[]).slice(),done:s.done,selection:selection.slice()};
  }
  function open(root,skin,s){
    if(disabled(skin))return;
    const {table,deck,hand,seats,piles}=tableCoordinates(root);
    const large=root.clientWidth>840;
    const realHand=Array.from(root.querySelectorAll('.p78-hand .p78-card')).filter(card=>center(card,root));
    const moves=[];
    if(piles.length){
      for(const to of piles.slice(0,large?8:4))if(to)moves.push({kind:'deal',from:deck,to});
    }else{
      for(let round=0;round<(large?3:2);round++){
        for(const [index,seat] of seats.entries()){
          if(!s.h[index]?.length)continue;
          const to=seat||table;
          const dest=realHand[Math.min(round*2,realHand.length-1)];
          moves.push({kind:'deal',from:deck,to:index===0&&dest?center(dest,root)||hand:to});
        }
      }
    }
    if(s.board.length)moves.push({kind:'deal',from:deck,to:table});
    animate(root,skin,moves);
  }
  const moved=(old,next)=>old.filter(card=>!next.includes(card));
  function deduce(root,s,before,command,face){
    const moves=[],after=tableCoordinates(root),{table,deck,hand,seats,cards,piles}=after;
    const fromSeat=i=>before.xy.seats[i]||before.xy.table;
    const goal=i=>seats[i]||table;
    const fromCard=c=>before.xy.cards.get(c)||before.xy.hand;
    const inBoard=moved(s.board,before.board);
    const add=(kind,from,to,shown)=>moves.push({kind,from,to,face:shown?face(shown[0]):undefined,big:kind==='play'||kind==='draw'});
    const notes=s.visualMoves||[];
    const traced=new Set();
    for(const move of notes){
      if(move.kind==='play'){
        const laid=move.cards.slice(0,2);
        for(const c of laid){traced.add(c);add('play',move.seat===0?fromCard(c):fromSeat(move.seat),table,[c])}
      }else if(move.kind==='draw'){add('draw',deck,goal(move.seat))}
      else if(move.kind==='return'){add('return',table,goal(move.seat))}
    }
    if(before.piles.length||s.piles){
      const destination=command.match(/^至(\d+)$/);
      if(destination&&before.selection.length)add('play',fromCard(before.selection[0]),piles[Number(destination[1])-1]||table,[before.selection[0]]);
      else if(/收牌|暂存/.test(command)&&before.selection.length)add(command==='收牌'?'drop':'return',fromCard(before.selection[0]),table);
      else if(/翻牌|发一排/.test(command))for(const target of (command==='发一排'?piles.slice(0,4):[hand]))if(target)add('deal',deck,target);
      else if(command==='撤销')add('return',table,hand);
    }else{
      const played=inBoard.filter(c=>!traced.has(c));
      for(const c of played.slice(0,4)){
        const which=before.hands.findIndex(a=>a.includes(c));
        if(/翻开|翻牌|翻底/.test(command))add('draw',which===0?fromCard(c):deck,table,[c]);
        else if(which<0)add('deal',deck,table,[c]);
        else add('play',which===0?fromCard(c):fromSeat(which),table,[c]);
      }
      const selected=before.selection.filter(c=>!s.h[0]?.includes(c)&&!traced.has(c)&&!played.includes(c));
      for(const c of selected.slice(0,2))add(/弃|换|消去/.test(command)?'drop':'play',fromCard(c),table);
      for(const [i,cardsAfter] of s.h.entries()){
        const gained=moved(cardsAfter,before.hands[i]||[]);
        if(!gained.length||notes.some(move=>move.kind==='draw'&&move.seat===i))continue;
        const knownSource=before.hands.findIndex((h,j)=>j!==i&&gained.some(c=>h.includes(c)));
        add('draw',knownSource<0?deck:fromSeat(knownSource),goal(i));
      }
      if(!moves.length&&before.deck>s.d.length)add('draw',deck,hand);
    }
    if(!moves.length&&/弃牌|过牌|跳过|不叫|停牌/.test(command))add('drop',hand,table);
    if(!before.done&&s.done)moves.push({kind:'result',from:table,to:table,celebrate:true});
    return moves;
  }
  function afterAction(root,skin,s,before,command,face){
    if(!before||disabled(skin))return;
    animate(root,skin,deduce(root,s,before,command,face));
  }
  function showcase(root,skin){
    if(disabled(skin))return;
    const group=root.querySelector('.p78-preview');
    const a=center(group?.lastElementChild,root),b=center(group?.firstElementChild,root);
    if(!a||!b)return;
    const wide={x:clamp(b.x-46,22,root.clientWidth-22),y:clamp(b.y+60,22,root.clientHeight-22)};
    animate(root,skin,[{kind:'deal',from:a,to:wide},
      {kind:'play',from:wide,to:b,face:{value:'A',suit:'♠',red:false},big:true}]);
  }

  // Ordinary matches share the equipped cover. Compare zones only, never read a private face for a visual.
  let lastBattle=null,battleBatch=null,battleFrame=0;
  function battleLandscape(root){
    const cursor=center(root.querySelector('#table-played-cards .tp-latest'),root)||center(root.querySelector('#table-played-cards'),root)||
      center(root.querySelector('#battle-table-zone'),root)||{x:root.clientWidth/2,y:root.clientHeight*.42};
    const deck=center(root.querySelector('#battle-deck-cover'),root)||center(root.querySelector('#phone-menu'),root)||{x:26,y:cursor.y};
    const discard=center(root.querySelector('#discard-count-badge'),root)||cursor;
    const hand=center(root.querySelector('#player-hand'),root)||cursor;
    const me=getHumanViewIdx();
    return {cursor,deck,discard,hand,me};
  }
  const owns=(tag,index)=>tag===String(index);
  function zoneSpot(root,tag,xy){
    if(tag==='deck')return xy.deck;
    if(tag==='discard')return xy.discard;
    if(!tag||tag==='table')return xy.cursor;
    if(owns(tag.split(':')[0],xy.me)&&!tag.includes(':'))return xy.hand;
    const seat=root.querySelector('[data-seat-idx="'+tag.split(':')[0]+'"]');
    return center(seat,root)||xy.cursor;
  }
  function battleZones(game){
    const map=new Map();
    for(const card of Array.isArray(game.deck)?game.deck:[])if(card?.uid!=null)map.set(card.uid,'deck');
    for(const card of Array.isArray(game.discard)?game.discard:[])if(card?.uid!=null)map.set(card.uid,'discard');
    for(const p of game.players){
      for(const c of Object.values(p.equips||{}))if(c)map.set(c.uid,p.idx+':equip');
      for(const c of p.delayed||[])if(c)map.set(c.uid,p.idx+':judge');
      for(const card of p.hand)if(card?.uid!=null)map.set(card.uid,String(p.idx));
    }
    return map;
  }
  function battle(game){
    const skin=chosen(),root=document.getElementById('battle-screen');
    if(!game||!root||root.classList.contains('hidden')||disabled(skin)){lastBattle=null;return}
    const current=battleZones(game);
    const prior=lastBattle?.game===game&&lastBattle.skin===skin.id?lastBattle:null;
    const previous=prior?.zones;
    lastBattle={game,skin:skin.id,zones:current,discard:game.discard?.length||0};
    const changed=[];
    const addition=!!previous;
    for(const [uid,to] of current){
      const from=previous?.get(uid);
      if(from===to||!addition&&['deck','discard'].includes(to))continue;
      if(addition&&!from&&to==='deck')continue;
      const kind=to==='discard'?'drop':to==='deck'?'return':!from||from==='deck'?addition?'draw':'deal':to.includes(':')?'play':'draw';
      if(changed.filter(m=>m.from===from&&m.to===to&&m.kind===kind).length>=2)continue;
      changed.push({from:from||(addition?'table':'deck'),to,kind});
      if(changed.length>=18)break;
    }
    if(game.onlineGuest&&prior&&lastBattle.discard>prior.discard){
      const missing=[...previous].find(([uid,tag])=>!current.has(uid)&&tag===String(getHumanViewIdx()));
      changed.push({from:missing?.[1]||'table',to:'discard',kind:'drop'});
    }
    if(!addition){const seen=new Set(),first=[],rest=[];for(const m of changed){(seen.has(m.to)?rest:first).push(m);seen.add(m.to)}changed.splice(0,changed.length,...first,...rest)}
    queueBattle(game,root,skin,changed);
  }
  function battlePlay(game,actor,card){
    const skin=chosen(),root=document.getElementById('battle-screen');
    if(!game||!root||root.classList.contains('hidden')||disabled(skin))return;
    queueBattle(game,root,skin,[{kind:'play',from:actor?String(actor.idx):'deck',to:'table',
      face:{value:String(card.rank),suit:String(card.suit),red:card.color==='red'}}]);
  }
  function queueBattle(game,root,skin,changed){
    if(!changed.length)return;
    if(battleBatch?.game!==game||battleBatch.skin.id!==skin.id)battleBatch={game,root,skin,changed:[]};
    for(const m of changed){
      if(m.kind==='play')battleBatch.changed.unshift(m);
      else if(battleBatch.changed.length<11)battleBatch.changed.push(m);
    }
    if(battleFrame)return;
    battleFrame=requestAnimationFrame(()=>{
      battleFrame=0;const batch=battleBatch;battleBatch=null;
      if(!batch||typeof G==='undefined'||G!==batch.game||batch.root.classList.contains('hidden')||disabled(batch.skin)||chosen()?.id!==batch.skin.id)return;
      const xy=battleLandscape(batch.root);
      animate(batch.root,batch.skin,batch.changed.map(move=>({kind:move.kind,
        from:zoneSpot(batch.root,move.from,xy),to:zoneSpot(batch.root,move.to,xy),face:move.face,big:move.kind==='play'})));
    });
  }
  return {animate,description,disabled,snapshot,open,afterAction,showcase,battle,battlePlay,chosen,stop};
})();
