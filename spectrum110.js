/* 千将纪 · 百工绘牌 · painterly 4×4 cel sequences. All combat state remains in the caller. */
const TablePaint110=(()=>{
 'use strict';
 const pi=Math.PI,TAU=2*pi,unit=t=>Math.max(0,Math.min(1,t)),mix=(x,y,t)=>x+(y-x)*t;
 const kindList='strike pierce dodge guard break frost burn shock heal rescue danger mirror counter skill charge dragon void equip judge venom wine volley bloom water peach array era thunder shade engine strat blessing'.split(' ');
 const captions='刀光 贯甲 闪避 护盾 破甲 霜冻 灼烧 感电 治疗 救援 危机 镜像 反制 英魂 蓄能 巨龙 坍塌 装备 判定 毒雾 饮酒 箭雨 爆焰 洪流 仙桃 战阵 时代 雷刃 暗蚀 机关 破局 鹤引'.split(' ');
 const index=Object.fromEntries(kindList.map((s,i)=>[s,50+i]));
 const tint='ffd8a8 fff1a2 75ffea 64e8ee ff9969 82efff ff672f ffce45 67ffd5 ffd395 ff415a e799ff 8296ff ffd97b aefbff ffad51 cb81ff ffb559 ebb2ff 98f356 ff875f ffffad ff7254 69cfff ff95b5 ffb373 ffe498 5eaeff c392ff 80ffb8 e2dac0 ffdcb5'.split(' ');
 const tables=["烁羽松月", "双狮朱印", "月下同归", "剑阁听雨", "丹顶连理", "凤鸣丹霄", "日曜金乡", "华灯望阙", "玉阶流翠", "天街万灯", "风过海棠", "满池飞翠", "绯云流霞", "银釉霜台", "窑火复生", "雨落新篁", "墨林两扇", "银杏双扇", "九叠青山", "燕剪桃溪", "杏黄飞檐", "玫瑰轮舞", "孔雀蓝翎", "琉璃孤星", "九色锦宫", "冷月霜港", "寒彗破晓", "晨星金沙", "双星冰河", "星环天阙", "赤铜余晖", "齿轮双生", "机枢夜市", "三相焰心", "时轮王座", "青龙行夜", "赤鳞断刃", "玄翼无昼", "紫霆深渊", "九方炎印", "潮音万里", "银鳞入梦", "彩雨晴岚", "丹浪重山", "深海沉舟", "霓虹刀界", "磁暴之城", "银甲星环", "红莲竞技", "星辉加冕"];
 const inStock=new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,81]);
 const tableIds=new Set([0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47,48,49]);
 const narrow=matchMedia('(max-width:929px)');
 const sprites=new Map(),focus=new WeakMap(),unavailable=new Map();
 addEventListener('online',()=>unavailable.clear());
 const byId=id=>document.getElementById(id);
 const reduced=()=>document.hidden||WssMotion.reduced()||window.__WSS_PARTICLES===false;
 const idOf=k=>typeof k==='number'?k:index[k];
 const color=k=>'#'+(tint[idOf(k)-50]||'ffd87b');
 // Decode a WebP blob off the animation path. Creating a bitmap from an
 // HTMLImageElement forces a second synchronous decode on some renderers.
 // Each in-flight job retains its own sheet even if it leaves the LRU.
 function prepare(a,url){
   a.pending135=true;
   const fallback=()=>{
     a.src=url;
     if(a.decode)a.decode().catch(()=>{}).then(()=>{a.pending135=false});
     else a.pending135=false
   };
   if(location.protocol==='file:'||!window.createImageBitmap||!window.fetch)return fallback();
   fetch(url).then(res=>{
     if(!res.ok)throw Error('image');
     return res.blob()
   }).then(blob=>createImageBitmap(blob)).then(bitmap=>{
     a.bitmap135=bitmap;a.pending135=false
   },fallback)
 }
 function image(k){
   const n=idOf(k);if(!inStock.has(n)||(unavailable.get(n)||0)>performance.now())return;
   let a=sprites.get(n);
   if(!a){
     a=new Image();a.decoding='async';prepare(a,'ink/cel110-'+n+'.webp');
     a.addEventListener('error',()=>{if(sprites.get(n)===a)sprites.delete(n);unavailable.set(n,performance.now()+20000)},{once:true})
   }else sprites.delete(n);
   sprites.set(n,a);
   // Do not evict sheets in the middle of a multi-target attack.
   while(sprites.size>(narrow.matches?10:14))sprites.delete(sprites.keys().next().value);
   return a
 }
 function warm(kind){
   if(!reduced()&&!WssMotion.eco())return image(kind)
 }
 function frame(ctx,k,u,d,x=0,y=0,alpha=1,img=null){
   if(u<0||u>=1||reduced()||WssMotion.eco())return false;
   const sheet=img||image(k);if(!sheet||sheet.pending135)return false;
   const a=sheet.bitmap135||sheet;if(!a.width)return false;
   const f=Math.min(15,Math.floor(u*16)),w=a.width/4,h=a.height/4;
   const mag=.78+.22*(1-Math.pow(1-unit(3*u),3));
   d*=mag;
   ctx.save();ctx.globalAlpha*=alpha*unit(u*19)*unit((1-u)*7);
   ctx.drawImage(a,w*(f%4)+.5,h*(f>>2)+.5,w-1,h-1,x-d/2,y-d/2,d,d);
   ctx.restore();return true
 }
 function hit(ctx,k,u,weight=1,sheet=null){
   if(!index[k]||reduced()||WssMotion.eco())return false;
   const n=idOf(k),glow=color(k),d=(k==='dragon'||k==='void'?212:174)+Math.min(3,weight)*6;
   const img=sheet||image(k);
   if(img?.pending135||!(img?.bitmap135||img?.naturalWidth))return false;
   const v=Math.sin(u*pi);
   ctx.save();
   const alpha=unit(v*1.32);
   ctx.globalAlpha=alpha;
   const step=['guard','counter','strike','pierce','charge','judge','array','break','rescue','void'].includes(k);
   if(step){
    const r=31+63*(1-Math.pow(1-u,3));
    ctx.save();ctx.rotate((k==='void'?-2:1)*u);ctx.lineCap='round';
    for(let j=0;j<3;j++){
      ctx.rotate(TAU/3);ctx.strokeStyle=glow;ctx.lineWidth=1.3;
      ctx.globalAlpha=alpha*.68;
      ctx.beginPath();ctx.arc(0,0,r,.12,1.34);ctx.stroke();
      ctx.lineWidth=.68;ctx.beginPath();ctx.arc(0,0,r-4,.35,1.02);ctx.stroke();
      ctx.fillStyle='#ffe5b0';ctx.fillRect(r-1,-2,3,4)
    }
    ctx.restore()
   }
   ctx.globalAlpha=1;
   ctx.save();
   if(['heal','rescue','charge','blessing'].includes(k))ctx.translate(0,14-20*u);
   if(k==='dodge')ctx.translate(-12+22*u,0);
   frame(ctx,n,u,d,0,0,1,img);ctx.restore();
   if(weight>1||step){
     ctx.globalAlpha=.78*v;ctx.lineWidth=1.65;ctx.strokeStyle=glow;
     const v0=Math.pow(1-u,2);
     for(let j=0;j<10;j++){
       const a=j*2.3999+.6*u,r=(1-v0)*(63+j%4*11),l=6+11*v0;
       const x=Math.cos(a),y=Math.sin(a);
       ctx.beginPath();ctx.moveTo(x*r,y*r+14*u*u);ctx.lineTo(x*(r+l),y*(r+l)+14*u*u);ctx.stroke()
     }
   }
   ctx.restore();return true
 }
 function artFor(id){
   switch(id){
     case 'slash':case 'duel':case 'borrow_sword':case 'echo_knife':return 'strike';
     case 'fire_slash':case 'fire_attack':case 'burn_camps':case 'oil_flask':return 'burn';
     case 'ice_slash':case 'frostbite':case 'ice_pick':return 'frost';
     case 'thunder_slash':return 'thunder';
     case 'storm_rod':case 'lightning':return 'shock';
     case 'shadow_slash':case 'nightmare':case 'crows':return 'shade';
     case 'poison_slash':case 'plague':case 'locusts':return 'venom';
     case 'dodge':case 'spirit_dodge':case 'flee_best':return 'dodge';
     case 'peach':case 'immortal_peach':case 'peach_garden':case 'plum_peach':return 'peach';
     case 'shield':case 'iron_shield':case 'encamp':return 'guard';
     case 'salve':case 'salt':case 'field_ration':case 'field_kit':return 'heal';
     case 'elixir':case 'turn_tide':return 'rescue';
     case 'strong_wine':case 'wine':return 'wine';
     case 'nullify':case 'mirror_wall':return 'counter';
     case 'charge_talisman':case 'draw_two':case 'forge_scroll':return 'charge';
     case 'dragon_descent':case 'twin_dragon':return 'dragon';
     case 'nine_yin':return 'mirror';
     case 'sun_blessing':return 'blessing';
     case 'pierce_arrow':case 'charge':return 'pierce';
     case 'armor_breaker':case 'dismantle':case 'shatter':case 'earthquake':return 'break';
     case 'volley_arrow':case 'archery':case 'borrow_arrows':return 'volley';
     case 'flood_seven':case 'muddy_water':case 'fish_hook':case 'rain_gong':return 'water';
     case 'skyfire':case 'ash_burst':case 'meteor':case 'scorch':case 'drought':return 'bloom';
     case 'flip_seal':case 'compass':case 'odd_even':case 'weigh':return 'judge';
     case 'iron_chain':case 'seal_wax':case 'snatch':case 'beacon':case 'paper_kite':return 'engine';
     case 'beauty_trap':case 'feign_mad':case 'cicada_shell':case 'deceive_sky':return 'mirror';
     case 'barbarians':case 'startle_snake':case 'drum':case 'blockade':return 'danger';
     case 'quicksand':case 'dark':return 'void'
   }
   const d=CARD_MAP[id];
   return d?.cat==='equip'?'equip':d?.cat==='era'?'era':d?.cat==='delayed'?'judge':d?.cat==='tactic'?'array':d?.cat==='trick'?'strat':'skill'
 }
 function table(id){
   return tableIds.has(id)?'ink/mat110-'+id+'.webp':'ink/table110.webp'
 }
 function equip(root,skin){
   if(!root)return;
   const n=skin?.id??-1;
   if(root.dataset.mat110===String(n))return;
   root.dataset.mat110=String(n);
   root.style.setProperty('--mat110','url('+table(n)+')');
   if(n>=0)warm(n)
 }
 function launch(actor,target,def,badge){
   if(!actor||!def||/弃|^拆/.test(badge)||reduced())return;
   const k=artFor(def.id);
   warm(k);
   // This sigil belongs to the caster. Damage and defence only appear on a confirmed target.
   const utility=['peach','wine','engine','array','strat','blessing','era','charge'];
   if(utility.includes(k)&&!WssMotion.eco()){
     WssMotion.impact(actor.idx,k,k==='era'||k==='array'?2:1,112)
   }
   if(!['响应','救援','自救'].includes(badge)){
     focus.set(actor,{time:performance.now(),k,target:target?.idx,game:G})
   }
 }
 function type(src,target,dmgType,fallback){
   if(src?.isDragon)return 'dragon';
   const f=src&&focus.get(src);
   if(f&&G===f.game&&performance.now()-f.time<2300&&(f.target==null||f.target===target?.idx)
        &&['venom','shade','thunder','shock','burn','bloom','water','frost','pierce','volley'].includes(f.k))return f.k;
   return ({fire:'burn',burn:'burn',poison:'venom',lightning:'shock',shock:'shock',ice:'frost',frost:'frost',bomb:'bloom',water:'water',void:'void',pierce:'pierce'})[dmgType]||fallback
 }
 // Curved two-tone projectile between the actual attacker and defender. Stop on match changes.
 const links=[],stamp=new WeakMap(),pool136=Motion136.surfaces(1);
 Motion136.onClear(why=>{clear();if(why==='hide'||why==='page'){sprites.clear();unavailable.clear()}});
 let raf=0,layer=null;
 // All projectiles in a volley share a compositing layer. Coordinates are in viewport pixels.
 function projectileLayer(){
   if(layer?.el.isConnected)return layer;
   const board=document.getElementById("battle-screen")?.getBoundingClientRect();
   const x=board?.width?Math.max(0,Math.floor(board.left)-54):0,w=board?.width?Math.min(innerWidth-x,Math.ceil(board.width)+108):innerWidth,h=innerHeight;
   if(!w||!h)return;
   const trailPixels136=1560000;
   const r=Math.min(1.35,devicePixelRatio||1,Math.sqrt(trailPixels136/(w*h)));
   const el=pool136.take();
   Motion136.fit(el,Math.ceil(w*r),Math.ceil(h*r));
   el.className='line110 w66-float';el.setAttribute('aria-hidden','true');
   Object.assign(el.style,{left:x+'px',top:'0',width:w+'px',height:h+'px'});
   const ctx=el.getContext('2d',{alpha:true});
   if(!ctx)return;
   WssMotion.overlay().append(el);
   return layer={el,ctx,x,w,h,r,last:0}
 }
 function trail(src,target,kind,a,b,delay=0){
   if(!src||!target||reduced()||WssMotion.eco()||!a||!b||a.edge||b.edge)return false;
   const d=Math.hypot(b.x-a.x,b.y-a.y);
   if(d<62)return false;
   const now=performance.now(),key=stamp.get(target);
   if(key&&now-key.t<65&&key.src===src&&key.kind===kind)return true;
   stamp.set(target,{src,t:now,kind});
   const nx=(a.y-b.y)/d,ny=(b.x-a.x)/d;
   const lift=Math.max(20,Math.min(innerHeight*.081,d*.12)),k=kind;
   const surface=projectileLayer();if(!surface)return false;
   const {ctx,r}=surface;
   const sign=a.x<b.x?1:-1;
   const point=(u,z=0)=>{
     let amp=(k==='pierce'||k==='volley'?.22:k==='shock'||k==='thunder'?.42:.92)*lift*sign;
     const t=unit(u),s=Math.sin(pi*t),arc=s*(amp+z);
     return {x:mix(a.x,b.x,t)+nx*arc,y:mix(a.y,b.y,t)+ny*arc}
   };
   const duration=k==='strike'?254:k==='pierce'?213:k==='water'||k==='dragon'?367:295;
   const glow=color(k);
   const bolt=k==='thunder'||k==='shock';
   function paint(u){
     const v=unit(u*1.24),v0=Math.max(0,u*1.24-.49),head=point(v),base=point(v0);
     ctx.setTransform(r,0,0,r,-r*surface.x,0);
     ctx.globalAlpha=unit((1-u)*5);ctx.lineCap='round';ctx.lineJoin='round';
     const g=ctx.createLinearGradient(base.x,base.y,head.x+.001,head.y+.001);
     g.addColorStop(0,glow+'00');g.addColorStop(.6,glow+'ac');g.addColorStop(1,'#fffdee');
     for(let line=(links.length>4||Motion136.tier()<2)?0:-1;line<=((links.length>4||Motion136.tier()<2)?0:1);line++){
       ctx.beginPath();
       for(let i=0;i<=14;i++){
         const t=i/14,spread=(k==='volley'?27:14)*line*Math.sin(t*pi);
         const p=point(mix(v0,v,t),spread*Math.sin((t+2*u)*4)+(bolt?10*Math.cos(38*t+u*40):0));
         if(!i)ctx.moveTo(p.x,p.y);else ctx.lineTo(p.x,p.y)
       }
       ctx.strokeStyle=g;
       if(line===0){ctx.save();ctx.globalAlpha*=.24;ctx.lineWidth=13;ctx.stroke();ctx.restore()}
       ctx.lineWidth=line===0?3.7:1.5;ctx.stroke()
     }
     for(let i=0;i<10;i++){
       const t=i/10,p=point(mix(v0,v,t),Math.sin(u*13+i*3.35)*(20-i));
       ctx.fillStyle=i%3===0?'#fff6bb':glow;
       ctx.beginPath();ctx.arc(p.x,p.y,1.1+t*1.7,0,TAU);ctx.fill()
     }
     const tail=point(v-.02);
     ctx.translate(head.x,head.y);ctx.rotate(Math.atan2(head.y-tail.y,head.x-tail.x));
     const shape=k==='frost'||k==='pierce'||k==='volley';
     ctx.fillStyle=glow;ctx.beginPath();ctx.moveTo(16,0);ctx.lineTo(-13,-8);ctx.lineTo(-7,0);ctx.lineTo(-13,8);ctx.closePath();ctx.fill();
     ctx.fillStyle='white';ctx.beginPath();
     ctx.ellipse(0,0,shape?17:9,shape?2.4:4,0,0,TAU);ctx.fill()
   }
   if(links.length>=(Motion136.tier()<2?10:18))links.shift();
   links.push({game:G,surface,paint,start:now+Math.min(140,delay),duration});
   if(!raf)raf=Motion136.frame(step);
   return true
 }
 function step(now){
   raf=0;
   if(!layer?.el.isConnected||!G||G.over||reduced()||WssMotion.eco()||!document.body.classList.contains('wss-in-battle'))return clear();
   if(now-layer.last<(links.length>3?12:7)){raf=Motion136.frame(step);return}
   layer.last=now;
   const {ctx,el}=layer;
   ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,el.width,el.height);
   let kept=0;
   for(const l of links){
     const t=(now-l.start)/l.duration;
     if(t>=1||l.game!==G||l.surface!==layer)continue;
     if(t>=0)l.paint(t);
     links[kept++]=l
   }
   links.length=kept;
   if(kept)raf=Motion136.frame(step);else clear()
 }
 function clear(){
   if(raf)Motion136.cancel(raf);raf=0;
   if(layer)pool136.give(layer.el);layer=null;links.length=0
 }
 addEventListener('wss-match',clear);addEventListener('resize',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear()});
 return {prepare,equip,frame,hit,warm,trail,launch,type,artFor,table,tables,caption:k=>captions[idOf(k)-50]||'战技',color}
})();

// 只读预览。允许查看未解锁的画面，领取、购买与装备沿用扑克馆。
const PaintSalon110=(()=>{
 'use strict';
 let ui=null,room=null,deck=null,badge=null,skinNo=0,cardId='slash',pool=[],serial=0;
 const safe=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
 const current=()=>PokerWardrobe.collection[skinNo];
 const chosen=()=>PokerWardrobe.wardrobe(PROFILE?.pavilion67||{});
 const node=s=>ui.querySelector(s);
 const inDeck=()=>pool.includes(cardId)?pool.indexOf(cardId):0;
 const circ=(n,count)=>(n%count+count)%count;
 const p2=n=>String(n+1).padStart(2,'0');
 function setPool(list){pool=list.map(d=>d.id)}
 function init(){
   if(ui)return;
   ui=document.createElement('dialog');ui.id='cinema110';ui.setAttribute('aria-labelledby','title110');
   ui.innerHTML='<header><div><small>百工绘牌</small><strong id="title110">卡牌试演场</strong></div><button type="button" data-act="close" aria-label="关闭试演场">关闭 ×</button></header>'+
    '<div class="row110"><section class="demo110" aria-label="牌桌演示">'+
    '<div class="mat110"><button type="button" class="demoPile110" data-act="draw" aria-label="从牌堆摸牌"></button><div class="center110"><strong></strong><span></span></div>'+
    '<button type="button" data-act="drop" class="dust110" aria-label="演示弃牌"><i></i><em>弃牌</em></button>'+
    '<div class="tableCard110"></div><div class="filmLabel110" role="status"></div></div>'+
    '<div class="matSwitch110"><button type="button" data-act="prev" aria-label="上一款卡背">‹</button><div><b></b><small></small></div><button type="button" data-act="next" aria-label="下一款卡背">›</button></div>'+
    '<div class="showBar110"><button type="button" data-act="draw">摸牌</button><button type="button" data-act="play">出牌</button><button type="button" data-act="drop">弃牌</button><button type="button" data-act="all">连续试播</button></div>'+
    '</section><aside><div class="sheet110"></div><div class="intro110"><div><em></em><small></small></div><h3></h3><p></p></div>'+
    '<nav><button type="button" data-act="back">上一张</button><span></span><button type="button" data-act="forward">下一张</button></nav></aside></div>';
   document.body.append(ui);
   room=node('.mat110');deck=node('.demoPile110');badge=node('.filmLabel110');
   ui.addEventListener('close',()=>{serial++;CardShow.stop(room)});
   ui.addEventListener('click',e=>{
     const button=e.target.closest('button[data-act]');if(!button)return;
     const act=button.dataset.act;
     if(act==='close')ui.close();
     else if(act==='prev'||act==='next'){
       skinNo=circ(skinNo+(act==='prev'?-1:1),50);view('play')
     }else if(act==='back'||act==='forward'){
       if(pool.length)cardId=pool[circ(inDeck()+(act==='back'?-1:1),pool.length)];
       view('play')
     }else run(act)
   });
   ui.addEventListener('keydown',e=>{
     if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
       e.preventDefault();node('[data-act="'+(e.key==='ArrowLeft'?'back':'forward')+'"]').click()
     }
   })
 }
 function view(action){
   serial++;CardShow.stop(room);
   const skin=current(),def=CARD_MAP[cardId],effect=TablePaint110.artFor(cardId);
   const state=chosen(),cat=CAT_MAP[def.cat],isOwned=state.owned.has(skin.id);
   const preview=TablePaint110.table(skinNo);
    ui.dataset.brush=String(skinNo);
   room.style.setProperty('--mat110','url('+preview+')');
   deck.innerHTML=PokerWardrobe.backHtml(skin)+'<em>牌堆</em>';
   node('.center110 strong').textContent=TablePaint110.tables[skinNo];
   node('.center110 span').textContent=skin.series+'  /  '+p2(skinNo);
   node('.matSwitch110 b').textContent=CardShow.description(skin);
   node('.matSwitch110 small').textContent=(isOwned?(state.back===skin.id?'当前卡背':'已拥有'):'仅试览')+'  ·  '+p2(skinNo)+' / 50';
   node('.intro110 h3').textContent=def.name;
   node('.intro110 em').textContent=cat?.name||'战斗牌';
   node('.intro110 p').textContent=def.desc;
   node('.intro110 small').textContent='特效 · '+TablePaint110.caption(effect);
   node('.sheet110').style.cssText=CardShow.faceArt(cardId);
   node('.tableCard110').innerHTML='<i class="print110" style="'+CardShow.faceArt(cardId)+'"></i><b>'+safe(def.name)+'</b>';
   node('aside nav span').textContent=(inDeck()+1)+' / '+pool.length;
   const off=CardShow.disabled(skin);
   for(const e of ui.querySelectorAll('.showBar110 button,.demoPile110,.dust110'))e.disabled=off;
   badge.textContent=off?'当前画面设置已关闭特效':'';
   if(off)return;
   TablePaint110.warm(skin.id);TablePaint110.warm(effect);
   const ref=serial;
   Motion136.frame(()=>{if(serial===ref&&ui.open)run(action)})
 }
 function run(what){
   const skin=current();
   if(CardShow.disabled(skin)||!ui.open)return;
   CardShow.stop(room);
   const d=CARD_MAP[cardId],k=TablePaint110.artFor(cardId),stub=node('.tableCard110');
   const box=room.getBoundingClientRect();
   const xy=el=>{const a=el.getBoundingClientRect();return {x:a.left-box.left+a.width/2,y:a.top-box.top+a.height/2}};
   const home=xy(deck),hand=xy(stub),bin=xy(node('.dust110'));
   const center={x:box.width*.49,y:box.height*.4};
   const face={id:cardId,suit:'♥',value:'A',name:d.name,red:true};
   const one={kind:'draw',from:home,to:hand,delay:0,big:true,duration:525,caption:'摸牌'};
   const two={kind:'play',from:hand,to:center,delay:0,big:true,duration:620,after:771,caption:'出牌 · '+d.name,face};
   const three={kind:'drop',from:hand,to:bin,delay:0,big:true,duration:494,after:602,caption:'弃牌'};
   const spell={kind:'result',from:center,to:center,big:true,celebrate:true,delay:1180,duration:110,after:716,spell:k};
   const moves=what==='draw'?[one]:what==='play'?[two,spell]:what==='drop'?[three]:
     [one,{...two,delay:850},{...spell,delay:2030},{...three,from:center,delay:2870}];
   const caption={play:'出牌 · '+d.name,draw:'摸牌 · '+skin.name,drop:'弃牌 · '+skin.name,all:'摸牌  /  出牌  /  弃牌'};
   badge.textContent=caption[what]||caption.all;
   for(const el of ui.querySelectorAll('.showBar110 button'))el.setAttribute('aria-pressed',String(el.dataset.act===what));
   CardShow.animate(room,skin,moves)
 }
 function open(id,n){
   if(!CARD_MAP[id])return;
   if(!pool.includes(id))setPool(CARD_DEFS);
   init();
   cardId=id;skinNo=Number.isInteger(n)&&PokerWardrobe.collection[n]?n:chosen().back;
   if(!ui.open)ui.showModal();
   view('all')
 }
 document.addEventListener('click',e=>{
    const btn=e.target.closest?.('[data-illustration110],[data-salon110]');if(!btn)return;
    if(btn.dataset.illustration110)open(btn.dataset.illustration110);
    else open('fire_slash',Number(btn.dataset.salon110))
 });
 return {setPool,open}
})();
