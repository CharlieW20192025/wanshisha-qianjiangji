// V82.1 • 水墨招募。先将整批明细与余额一起落盘。回放层只读取已保存的结果。
const Scroll821=(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const short=()=>WssMotion.reduced()||WssMotion.eco();
  const tones=['#ffda7b','#ff998e','#ebafff','#96caff','#82f2c5','#e2d7bd','#dce5e7'];
  const pages=8,limit=1280;
  const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const pad=n=>String(n).padStart(2,'0');
  let prepared,viewer,records=[],page=0,play,raf=0;
  function prepare(){
    if(!prepared)prepared=['ink','gold','back','chest'].map(k=>{const img=new Image();img.src='ink/'+k+'821.webp';return img});
  }
  function valid(b){
    return b&&Number.isSafeInteger(b.end)&&typeof b.time==='string'&&Array.isArray(b.draws)&&
      Draw89.drawCounts.includes(b.draws.length)&&b.draws.every(a=>Array.isArray(a)&&[6,7].includes(a.length)&&a.every(Number.isSafeInteger)&&GACHA_PRIZES[a[0]]&&a[1]>0&&a[1]<Club82.id&&a[2]>0&&
        (a.length===6||a[6]>Club82.id&&a[6]<=WSS_ITEMS.TOTAL&&!!WSS_ITEMS.get(a[6])));
  }
  function batches(){
    return Array.isArray(PROFILE.scroll821)?PROFILE.scroll821.slice(0,limit).filter(valid):[];
  }
  // 各抽按奖档、道具号、数量、武将号、是否保底、抽后保底计数、可选互动道具号存储。旧批次不拆开。
  function record(draws,exp,passes=[]){
    const t=new Date();
    const b={time:getTodayKey()+' '+pad(t.getHours())+':'+pad(t.getMinutes())+':'+pad(t.getSeconds()),end:PROFILE.gachaTotal,draws};
    // 只记录本批次实际发放的凭证。旧记录及购买后的回放仍按抽取时的奖励显示。
    if(passes.length)b.prestigePass=passes.slice();
    if(exp.leveledUp)b.level=String(PROFILE.level);
    let n=draws.length;
    const keep=[b];
    for(const prev of batches()){
      n+=prev.draws.length;
      if(n>limit)break;
      keep.push(prev);
    }
    PROFILE.scroll821=keep;
    return b;
  }
  function read(b,i){
    const [k,id,n,h,hard,pity,prop]=b.draws[i],prize=GACHA_PRIZES[k],item=WSS_ITEMS.get(id);
    const hero=h?ALL_HEROES.find(x=>x.id===h):null;
    const extra=prop?WSS_ITEMS.get(prop):null;
    const pass=!!hero&&Array.isArray(b.prestigePass)&&b.prestigePass.includes(h);
    return {b,i,k,hero,pass,hard,pity,item,n,extra,color:tones[k],tier:prize.tier,serial:b.end-b.draws.length+i+1,
      gold:prize.val||0,exp:!k&&!h?1815:15,
      title:k?prize.val.toLocaleString()+' 元宝':h?(hero?.n||'武将 #'+h)+(pass?' · 凭证':''):'转 1,800 经验',
      gift:item.name+' ×'+n+(extra?' · '+extra.name+' ×1':'')};
  }
  function history(){
    if(gachaBusy||viewer&&viewer!==PROFILE)return;
    viewer=PROFILE;
    const list=batches();
    records=list.flatMap(b=>b.draws.map((_,i)=>read(b,i)).reverse());
    $('find821').value='';$('filter821').value='all';
    page=0;search();
    if(!$('win813').open)$('win813').showModal();
  }
  function search(){
    if(viewer!==PROFILE)return;
    const word=$('find821').value.toLowerCase().trim(),filter=$('filter821').value;
    const match=records.filter(r=>{
      if(filter==='hero'&&!r.hero||filter==='hard'&&!r.hard||filter==='high'&&![1,2].includes(r.k)||filter==='convert'&&r.exp<1800)return false;
      return !word||[r.b.time,r.title,r.tier,r.gift,r.item.catName,r.extra?.catName||'',r.serial,r.gold,r.hard?'保底':''].join(' ').toLowerCase().includes(word);
    });
    const total=Math.max(1,Math.ceil(match.length/pages));
    page=Math.min(total-1,Math.max(0,page));
    $('counts821').textContent='共 '+match.length+' 抽　出将 '+match.filter(x=>x.hero).length+'　保底 '+match.filter(x=>x.hard).length+'　元宝 '+match.reduce((sum,x)=>sum+x.gold,0).toLocaleString();
    const rows=$('rows821');
    rows.innerHTML=match.slice(page*pages,page*pages+pages).map(r=>
      '<button class="row821" data-batch="'+r.b.end+'" style="--tone:'+r.color+'"><span>'+
      (r.hero?portrait(r.hero):Loot822.art(r.item))+'</span><div><small>'+esc(r.b.time)+' · #'+r.serial+' · '+(r.b.draws.length>1?r.b.draws.length+' 连 · '+(r.i+1)+'/'+r.b.draws.length:'单抽')+'</small><b>'+r.tier+'　'+esc(r.title)+(r.hard?' · 保底':'')+'</b><small>'+esc(r.gift)+'　经验 +'+r.exp+'　进度 '+r.pity+'/128</small></div><i>›</i></button>').join('')
      ||'<p>'+(records.length?'没有符合条件的记录':'还没有抽奖记录，去天机阁试试吧。')+'</p>';
    rows.scrollTop=0;
    $('prev821').disabled=!page;$('next821').disabled=page>=total-1;
    $('pageNum821').textContent=(page+1)+' / '+total;
  }
  function portrait(h){return '<img alt="" src="'+esc(getHeroPortrait(h))+'">'}
  function ingot(r,stack=false){
    if(r.k===1)return '<img class="chest821" alt="" src="ink/chest821.webp">';
    const coin='<img alt="" src="ink/gold821.webp">';
    if(stack&&r.k<4)return '<span class="pile821">'+coin.repeat(r.k===2?3:2)+'</span>';
    return coin;
  }
  function face(r){
    const h=r.hero,it=r.item,noun=it.name.split('·').pop();
    const bonus=r.extra?'<span class="plus822">'+Loot822.art(r.extra)+esc(r.extra.name)+' ×1</span>':'';
    return '<span class="foil821 '+(h?'portrait821':'')+(bonus?' extra822':'')+'">'+
      (h?portrait(h):'<span class="gem821">'+Loot822.art(it)+'</span>')+
      '<em>'+(r.pass?getHeroQuality(h).short+'凭证':r.hard?'硬保底':h?getHeroQuality(h).label:r.tier)+'</em>'+
      '<span class="label822"><b>'+(r.k?ingot(r):'')+esc(r.title)+'</b>'+
      '<span class="gift822">'+(h?Loot822.art(it):'')+'<span>'+esc(noun)+' <strong>×'+r.n+'</strong></span></span>'+
      bonus+'</span></span>';
  }
  function tile(r){
    return '<button class="tile821" data-i="'+r.i+'" aria-label="翻开第 '+(r.i+1)+' 张" style="--tone:'+r.color+';--order:'+r.i+'"><span class="rotor821"><span class="reverse821"></span>'+face(r)+'</span></button>';
  }
  function detail(r){
    const h=r.hero;
    $('prize821').innerHTML='<div style="--tone:'+r.color+'">'+
      (h?portrait(h):r.k?ingot(r):'')+'<section><small>第 '+r.serial+' 抽　'+r.tier+(r.hard?' · 128 抽保底':'')+'</small><h2>'+esc(r.title)+'</h2>'+
      (h?'<p>'+esc(getHeroQuality(h).label)+' · '+esc(h.t)+' · '+(r.pass?'本次获得招募凭证。有效胜场达标后，到武将图鉴付钻招募。':'永久解锁')+'</p>':!r.k?'<p>本次没有可发放的新武将或凭证，已折为经验。</p>':'')+
      '<p>经验 +'+r.exp+'　抽后保底 '+r.pity+'/128</p>'+
      '<div>'+Loot822.art(r.item)+'<b>'+esc(r.item.name)+' ×'+r.n+'</b></div><p>'+esc(r.item.desc)+'</p>'+
      (r.extra?'<div>'+Loot822.art(r.extra)+'<b>加赠 '+esc(r.extra.name)+' ×1</b></div><p>'+esc(r.extra.desc)+'</p>':'')+'</section></div>';
    $('detail821').showModal();
  }
  // 使用五声音阶，沿用游戏音效开关和音量。连续翻牌时合并相邻发声。
  let lastTone=0;
  function bell(i,rare=false){
    if(!soundEnabled||document.hidden||!audioCtx||audioCtx.state!=='running')return;
    const now=audioCtx.currentTime;
    if(now-lastTone<.07&&!rare)return;
    lastTone=now;
    const volume=window.wssVol821?.()??.7;
    if(volume<=0)return;
    const note=[293.66,329.63,440,493.88,587.33,659.25,880][i%7];
    for(const [f,t,amp] of (rare?[[440,0,.07],[659,.08,.055],[880,.16,.045],[1174.6,.24,.032]]:[[note,0,.036],[note*2.003,0,.009]])){
      const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),at=now+t;
      osc.frequency.value=f;
      gain.gain.setValueAtTime(.0001,at);
      gain.gain.exponentialRampToValueAtTime(amp*volume+.0001,at+.015);
      gain.gain.exponentialRampToValueAtTime(.0001,at+(rare?.8:.38));
      osc.connect(gain).connect(audioCtx.destination);
      osc.start(at);osc.stop(at+.85);
    }
  }
  function stop(){
    if(!play)return;
    for(const t of play.jobs)clearTimeout(t);
    play.jobs.clear();(globalThis.Motion136?.cancel||cancelAnimationFrame)(raf);raf=0;
  }
  function later(f,ms){
    const s=play;
    const timer=setTimeout(()=>{
      s.jobs.delete(timer);
      if(play===s&&PROFILE===s.owner&&$('summon821').open)f();
    },ms);
    s.jobs.add(timer);
  }
  function bulk92(cards,replay){
    const d=document.createElement('dialog');d.id='bulk92';document.body.append(d);
    const sum=k=>cards.reduce((v,r)=>v+r[k],0),heroes=cards.filter(r=>r.hero),passes=heroes.filter(r=>r.pass).length;
    d.innerHTML=`<header><small>天机阁　/　${replay?'回看':'已入账'}　·　${cards.length} 连抽</small><h2>百将入卷</h2><div>随礼 ${sum('n')+cards.filter(r=>r.extra).length} 件　·　第 ${cards[0].serial}–${cards.at(-1).serial} 抽</div>
      <p>出将 ${heroes.length}${passes?'（含 '+passes+' 张招募凭证）':''}　·　元宝 +${sum('gold').toLocaleString()}　·　经验 +${sum('exp').toLocaleString()}</p></header>
      <section></section><footer><button>上一页</button><span></span><button>下一页</button><button>只看出将</button><button>${replay?'返回':'完成'}</button></footer>`;
    const [prev,next,filter,end]=d.querySelectorAll('footer button');
    let p=0,only=false;
    function paint(){
      const list=only?heroes:cards,n=Math.max(1,Math.ceil(list.length/8));
      prev.disabled=p===0;next.disabled=p>=n-1;filter.disabled=!heroes.length;filter.textContent=only?'看全部':'只看出将';
      const label=d.querySelector('footer span');
      if(cards.length>128&&n>1){
        let jump=label.querySelector('select');
        if(!jump||jump.options.length!==n){
          jump=document.createElement('select');jump.className='goto131';jump.setAttribute('aria-label','切换结果页');
          for(let k=0;k<n;k++)jump.add(new Option((k+1)+' / '+n,String(k)));
          jump.onchange=()=>{p=+jump.value;paint()};label.replaceChildren(jump)
        }
        jump.value=String(p)
      }else label.textContent=(p+1)+' / '+n;
      const box=d.querySelector('section');
      box.innerHTML=list.slice(p*8,p*8+8).map(r=>`<button style="--tone:${r.color}" data-idx="${r.i}"><i>${r.hero?portrait(r.hero):Loot822.art(r.item)}</i><span><b>${r.i+1} · ${esc(r.title)} ${r.hard?'保底':''}</b><small>${esc(r.gift)}</small></span></button>`).join('');
      box.scrollTop=0
    }
    d.querySelector('section').onclick=e=>{const x=e.target.closest('button');if(x)detail(cards[+x.dataset.idx])};
    prev.onclick=()=>{p--;paint()};next.onclick=()=>{p++;paint()};filter.onclick=()=>{only=!only;p=0;paint()};
    end.onclick=()=>d.close();d.onclose=()=>d.remove();paint();d.showModal()
  }
  function show(b,replay=false,skipped=false){
    if(!valid(b)||$('summon821').open)return;
    prepare();
    const dialog=$('summon821'),cards=b.draws.map((_,i)=>read(b,i)),hero=cards.some(r=>r.hero);
    if(cards.length>10)return bulk92(cards,replay);
    play={owner:PROFILE,b,cards,jobs:new Set(),replay,manual:!!PROFILE.manual821,turned:0,stage:'wash',lite:short()};
    dialog.dataset.phase='wash';
    dialog.classList.toggle('is-rare',hero);dialog.classList.toggle('lite821',play.lite);
    $('deck821').innerHTML=cards.map(tile).join('');
    $('deck821').classList.toggle('one821',cards.length===1);
    const first=cards.filter(r=>r.hero).sort((a,b)=>(_QUALITY_RANK[b.hero.q]||0)-(_QUALITY_RANK[a.hero.q]||0))[0];
    $('arrival821').innerHTML=first?'<div class="scrollArt821">'+portrait(first.hero)+'</div><div class="call821"><small>'+
      (first.pass?getHeroQuality(first.hero).short+'招募凭证':first.hard?'保底天赐':esc(getHeroQuality(first.hero).label))+'</small><b>'+esc(first.hero.n)+'</b><span>'+esc(first.hero.t)+'</span></div>':'';
    $('heading821').textContent=replay?(cards.length>1?'十连回看':'单抽回看'):cards.length===1?'单抽祈福':'十连天机';
    $('verse821').textContent=first?.pass?getHeroQuality(first.hero).short+'凭证 · 图鉴达标后付钻招募':hero?'名将降世':'山河入卷';
    $('result821').textContent=replay?'回看记录 · 不消耗 RTX 5090':'RTX 5090 −'+cards.length+'　奖品已入账';
    $('motion821').textContent=play.manual?'手动翻牌':'自动翻牌';
    $('motion821').setAttribute('aria-pressed',String(!play.manual));
    $('flip821').textContent='跳过动画';
    $('browse821').textContent=replay?'返回记录':'抽奖记录';
    dialog.showModal();
    if(!replay||play.lite){deal();if(skipped&&play.stage!=='done')all()}
    else{
      if(hero){
        later(()=>{
          if(play.stage!=='wash')return;
          dialog.classList.add('arrive821');
          bell(4,true);
        },1460);
      }
      later(deal,hero?2730:1540);
      wash(1540,hero);
    }
  }
  function deal(){
    if(!play||play.stage!=='wash')return;
    stop();
    $('wash821').width=1;
    $('summon821').classList.remove('arrive821');
    play.stage='deal';$('summon821').dataset.phase='deal';
    $('flip821').textContent='全部翻开';
    $('result821').textContent='点卡牌翻开 · 翻开后点奖品看详情';
    if(!play.manual)auto();
  }
  function auto(){
    stop();
    if(play.lite){all();return}
    let at=420;
    for(const tile of $('deck821').children)if(!tile.classList.contains('up821')){
      later(()=>turn(tile),at);at+=play.cards[+tile.dataset.i].hero?560:155;
    }
  }
  function burst(tile){
    const count=innerWidth>900?28:14;
    for(let j=0;j<count;j++){
      const a=Math.PI*2*j/count,el=document.createElement('i');
      const x=Math.cos(a)*(60+Math.random()*30),y=Math.sin(a)*(75+Math.random()*36);
      el.className='spark821';tile.append(el);
      if(!el.animate){el.remove();continue}
      const anim=el.animate([{opacity:0,transform:'scale(.4)'},{opacity:1,offset:.21},
        {opacity:0,transform:'translate('+x+'cqw,'+y+'cqw) rotate(250deg) scale(.6)'}],
        {delay:170+Math.random()*110,duration:550+Math.random()*400,easing:'ease-out'});
      anim.onfinish=anim.oncancel=()=>el.remove();
    }
  }
  function turn(tile,quiet=false){
    if(!play||play.owner!==PROFILE||tile.classList.contains('up821'))return;
    const r=play.cards[+tile.dataset.i];
    tile.classList.add('up821');
    if(r.hero||r.k===1){
      tile.classList.add('star821');
      if(!play.lite&&window.__WSS_PARTICLES!==false)burst(tile);
    }
    tile.setAttribute('aria-label',r.title+'，'+r.gift+'，查看详情');
    if(!quiet)bell(r.i,!!r.hero);
    play.turned++;
    if(play.turned===play.cards.length){
      const sum=key=>play.cards.reduce((n,x)=>n+x[key],0),heroes=play.cards.filter(x=>x.hero).length;
      const passes=play.cards.filter(x=>x.pass).length;
      $('result821').textContent=(heroes?'出将 '+heroes+(passes?'（含凭证 '+passes+'）':'')+' · ':'')+'元宝 +'+sum('gold').toLocaleString()+' · 经验 +'+sum('exp').toLocaleString()+' · 随礼 '+(sum('n')+play.cards.filter(c=>c.extra).length)+' 件'+(play.b.level?' · Lv.'+play.b.level:'');
      $('flip821').textContent=play.replay?'返回记录':'收下奖品';
      $('browse821').hidden=play.replay;
      play.stage='done';
      $('summon821').dataset.phase='done';
    }
  }
  function all(){
    if(play.stage==='wash')deal();
    if(play.stage==='done')return;
    stop();
    for(const tile of $('deck821').children)turn(tile,true);
    if(!play.lite)bell(4,play.cards.some(x=>x.hero));
  }
  function close(){
    stop();play=null;
    if($('detail821').open)$('detail821').close();
    if($('summon821').open)$('summon821').close();
    $('summon821').classList.remove('arrive821');$('arrival821').replaceChildren();
    $('deck821').replaceChildren();$('prize821').replaceChildren();
    $('wash821').width=1;$('browse821').hidden=false;
  }
  function reset(){
    $('bulk92')?.remove();
    close();viewer=null;records=[];
    $('rows821').replaceChildren();$('find821').value='';
    if($('win813').open)$('win813').close();
  }
  function busy(){return !!($('bulk92')?.open||$('summon821')?.open||$('win813')?.open)}
  window.addEventListener('DOMContentLoaded',()=>{
    $('close821').onclick=close;
    $('summon821').oncancel=e=>{e.preventDefault();close()};
    $('summon821').onclose=()=>{if(!$('summon821').open&&play)close()};
    $('motion821').onclick=()=>{
      if(!play||play.owner!==PROFILE||!W81.persist({manual821:!play.manual}))return;
      play.manual=!play.manual;
      $('motion821').textContent=play.manual?'手动翻牌':'自动翻牌';
      $('motion821').setAttribute('aria-pressed',String(!play.manual));
      if(play.stage==='deal'){if(play.manual)stop();else auto()}
    };
    $('deck821').onclick=e=>{
      const tile=e.target.closest('button');
      if(!tile||!play||play.owner!==PROFILE||play.stage==='wash')return;
      if(tile.classList.contains('up821'))detail(play.cards[+tile.dataset.i]);else turn(tile);
    };
    $('flip821').onclick=()=>{if(play){if(play.stage==='done')close();else all()}};
    $('browse821').onclick=()=>{close();history()};
    $('win813').onclose=()=>{if(!$('win813').open){viewer=null;records=[];$('rows821').replaceChildren()}};
    $('rows821').onclick=e=>{
      const b=e.target.closest('[data-batch]');if(!b||viewer!==PROFILE)return;
      const record=records.find(r=>r.b.end===+b.dataset.batch);
      if(record)show(record.b,true);
    };
    $('prev821').onclick=()=>{page--;search()};$('next821').onclick=()=>{page++;search()};
    $('find821').oninput=$('filter821').onchange=()=>{page=0;search()};
  });

  // 宣纸上的水痕由独立的多层不规则墨边组成。只动画遮罩和笔触，山河图保持静止。
  function wash(duration,rare){
    const canvas=$('wash821'),ctx=canvas.getContext('2d');
    if(!ctx)return;
    const compact=Math.min(innerWidth,innerHeight)<640;
    const scale=Math.min(devicePixelRatio||1,2,Math.sqrt((compact?920000:8294400)/(innerWidth*innerHeight)));
    const w=canvas.width=Math.round(innerWidth*scale),h=canvas.height=Math.round(innerHeight*scale);
    const m=Math.min(w,h),r=m*.296,x=w/2,y=h*.448;
    const tau=Math.PI*2,clamp=n=>Math.max(0,Math.min(1,n));
    const ease=n=>1-(1-clamp(n))**3;
    const drops=Array.from({length:compact?95:181},(_,i)=>{
      const a=i*2.39996,spd=.5+Math.random()**2*1.3;
      return [Math.cos(a)*spd,Math.sin(a)*spd,Math.random()**3*.014+.001,i%4===0];
    });
    const edge=Array.from({length:192},(_,j)=>{
      const a=j*tau/192,z=.95+.091*Math.cos(a*5)+.054*Math.sin(a*13)+Math.random()*.066;
      return [z*Math.cos(a),z*Math.sin(a)];
    });
    function bleed(rad,ink){
      ctx.beginPath();ctx.fillStyle=ink;
      for(const [a,b] of edge)ctx.lineTo(x+rad*a,y+rad*b);
      ctx.closePath();ctx.fill();
    }
    const bristles=Array.from({length:compact?24:43},(_,i)=>{
      const d=Math.random()-.5,foil=i%7===0;
      const pts=Array.from({length:108},(_,j)=>{
        const t=j/108,a=-2.16+t*6.06,press=(.065+.245*Math.sin(Math.PI*t)**.9);
        const grain=Math.abs(d)>.3?.032:.011;
        const distance=r*(1+press*d+.03*Math.cos(4*a)+grain*Math.random()+(foil?.06:0));
        return [x+distance*Math.cos(a),y+distance*Math.sin(a)];
      });
      return {pts,ink:foil?'#ffcc68bc':Math.abs(d)>.35?'#1b2734a0':'#0a1219ed',weight:foil?.0024:Math.abs(d)>.3?.004:.012};
    });
    let last=0,from=performance.now(),hit=false;
    function frame(now){
      if(!play||play.owner!==PROFILE||play.stage!=='wash')return;
      const t=(now-from)/duration;
      if(t>1)return;
      raf=(globalThis.Motion136?.frame||requestAnimationFrame)(frame);
      if(now-last<(compact&&WssMotion.eco()?30:15))return;
      last=now;
      ctx.clearRect(0,0,w,h);
      if(t<.67){
        ctx.fillStyle='#091421';ctx.fillRect(0,0,w,h);
        if(t<.2){
          const dropY=y*(-.15+1.15*(t/.2)**2);
          ctx.beginPath();ctx.ellipse(x,dropY,m*.014,m*.027,0,0,tau);ctx.fillStyle='#ffca74';ctx.fill();
          ctx.fillStyle='#e2b67477';ctx.fillRect(x-.8,0,1.6,dropY);
          return;
        }
        if(!hit){bell(0);hit=true}
        ctx.globalCompositeOperation='destination-out';
        const spread=clamp((t-.2)/.46)**1.28*Math.hypot(w,h)*.82;
        for(let j=0;j<5;j++)bleed(spread*(1.23-j*.071),'#0007');
        bleed(spread*.9,'black');
        ctx.globalCompositeOperation='source-over';
      }
      const p=clamp((t-.3)/.56),end=Math.floor(ease(p)*107);
      ctx.globalAlpha=clamp((1-t)*7);
      for(const b of bristles){
        ctx.beginPath();ctx.strokeStyle=b.ink;ctx.lineWidth=m*b.weight;
        for(let j=0;j<=end;j++)ctx.lineTo(...b.pts[j]);
        ctx.stroke();
      }
      const burst=ease((t-.2)/.6);
      for(const [vx,vy,size,foil] of drops){
        const dx=r*vx*burst*1.34,dy=r*(vy*burst*1.31+.12*t*t);
        if(Math.hypot(dx,dy)<r*.83)continue;
        ctx.fillStyle=foil||rare&&size<.005?'#ffcf63':'#091425c7';
        ctx.beginPath();ctx.arc(x+dx,y+dy,m*size*(1-t*.65),0,tau);ctx.fill();
      }
      ctx.globalAlpha=1;
    }
    frame(from);
  }
  return {prepare,record,valid,show,history,reset,busy};
})();

// 寰宇绝品 · 2177
