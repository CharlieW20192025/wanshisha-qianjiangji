/* 山海劫 · 确定性战斗。一次指令完成后才允许结算或保存，无计时器参与规则。 */
'use strict';
(function(S){
const {cards,foes,items,heroes,chants,flag,value,label,cost,winds,seas}=S;
const clip=(n,max)=>Math.min(max,Math.max(0,Math.floor(n)));
const owns=(r,id)=>r.relics.includes(id)?1:0;
const hazard=(r,id)=>r.rules.includes(id)?1:0;
function random(r){
 let t=r.rng=(r.rng+0x6D2B79F5)>>>0;
 t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);
 return ((t^t>>>14)>>>0)/4294967296
}
const int=(r,n)=>Math.floor(random(r)*n);
function shuffle(r,v){
 const a=v.slice();
 for(let i=a.length-1;i>0;i--){const j=int(r,i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
function track(a,id){if(!a.includes(id))a.push(id)}
function note(r,s){r.log.push(s);if(r.log.length>36)r.log.shift()}
function fx(r,type,index,n){if(r.b.fx.length<48)r.b.fx.push({type,index,n})}
function heal(r,n){
 if(r.hp<=0||n<=0)return;
 const amt=Math.min(n,r.max-r.hp);r.hp+=amt;
 if(amt&&r.b)fx(r,'heal',-1,amt)
}
function lose(r,n){
 if(r.hp<=0||n<=0)return;
 const b=r.b,p=b.p;
 n=Math.min(r.hp,n);r.hp-=n;b.loss+=n;b.scars++;b.hurt++;
 fx(r,'hit',-1,n);
 if(r.hero===4&&b.hurt<=2)p.str++;
 if(owns(r,19)&&b.scars===1)p.str+=2;
 if(r.hp===0&&owns(r,32)&&!r.revived){
  r.revived=true;r.hp=Math.min(r.max,25);fx(r,'heal',-1,r.hp);note(r,'返魂香复苏。')
 }
}
function guard(r,n,card=false){
 if(n<=0)return;
 const p=r.b.p,v=n+(card?p.dex:0);
 p.armor+=v;fx(r,'shield',-1,v)
}
function debuff(r,key,n){
 const p=r.b.p;
 if(p.ward){p.ward--;note(r,'净障抵消了一次负面。')}
 else p[key]+=n
}
function junk(r,id,n){
 for(let i=0;i<n;i++)r.b.dis.push({id});
 note(r,'弃牌堆加入 '+n+' 张'+cards[id].name)
}
function fillHand(r,c){
 if(r.b.hand.length>=10){r.b.dis.push(c);return false}
 r.b.hand.push(c);return true
}
function draw(r,n,opening=false){
 const b=r.b;
 for(let i=0;i<n&&b.hand.length<10;i++){
  if(!b.draw.length){
   if(!b.dis.length)return;
   b.draw=shuffle(r,b.dis);b.dis=[];b.shuffles++;b.qi+=owns(r,26);
   note(r,'弃牌洗回牌堆'+(owns(r,26)?' · 回 1 气':''))
  }
  fillHand(r,b.draw.pop());
  if(!opening&&++b.extra===1&&r.hero===3){b.qi++;fx(r,'word',-1,'余音 +1气')}
 }
}
const alive=r=>r.b.enemies.filter(e=>e.hp>0);
const target=(r,k=r.b.target)=>r.b.enemies.find(x=>x.i===k&&x.hp>0)||alive(r)[0];
function setTarget(r,k){const e=target(r,k);r.b.target=e?e.i:-1;return e}
function enemy(r,id,hpScale=1,powerScale=1,summoned=false){
 const b=r.b,m=foes[id],area=r.sea,h=(i)=>hazard(r,i);
 const peak=m.rank!=='寻常'&&r.diff>=2?1.08:1;
 const max=Math.max(1,Math.round(m.hp*hpScale*winds[r.diff][2]*peak*(1+.57*r.depth+.07*r.depth*r.depth)*(id>=48?1.24:1.07)));
 const atk=powerScale*winds[r.diff][3]*peak*(1+.31*r.depth+.025*r.depth*r.depth);
 const e={id,i:b.enemies.length,max,hp:max,atk,step:0,armor:h(0)*9+(area===3?4:0),str:+(area===8)+2*(area===9)+h(3)*2,open:owns(r,43),weak:+(r.sail===5),poison:3*owns(r,9)+3*(area===5)+4*h(4),mark:2*owns(r,8),skip:0,thorns:h(13),phase:false,summoned};
 b.enemies.push(e);track(r.seen.foes,id);
 return e
}
function phase(r,e){
 if(e.id<48||e.phase)return;
 const id=e.id-48;
 if(id===9?e.hp>0:e.hp<=0||e.hp*2>e.max)return;
 e.phase=true;
 switch(id){
  case 0:case 8:enemy(r,id===0?2:32,.6,.65,true);e.armor+=id===0?6:8;break;
  case 1:e.armor+=12;e.poison=0;break;
  case 2:junk(r,194,2);e.str+=2;break;
  case 3:e.armor+=18;e.thorns+=2;break;
  case 4:debuff(r,'weak',2);e.armor+=10;break;
  case 5:debuff(r,'poison',5);e.poison=0;break;
  case 6:debuff(r,'open',2);e.str+=2;break;
  case 7:for(const a of alive(r))a.str+=3;break;
  case 9:e.hp=Math.ceil(e.max*.3);e.str+=2;break;
  case 10:e.armor+=25;e.weak=e.open=e.poison=0;break;
  case 11:e.weak=e.open=e.poison=0;junk(r,193,1);e.str+=3;break
 }
 fx(r,'word',e.i,'变招');note(r,foes[e.id].name+'变招 · '+seas[id].phase)
}
function damage(r,e,n,pierce=false){
 if(!e||e.hp<=0||n<=0||r.hp<=0)return 0;
 n=Math.floor(n);
 const stop=pierce?0:Math.min(n,e.armor);e.armor-=stop;
 const loss=Math.min(e.hp,n-stop);e.hp-=loss;r.stat.damage+=loss;
 fx(r,loss?'hit':'block',e.i,loss||stop);
 phase(r,e);
 if(e.hp<=0){r.stat.kills++;note(r,'击破 '+foes[e.id].name);if(owns(r,51))guard(r,5)}
 return loss
}
function wave(r,n){for(const e of alive(r))damage(r,e,n)}
function hit(r,e,n,pierce=false){
 if(!e||e.hp<=0||n<=0||r.hp<=0)return 0;
 const b=r.b,p=b.p,t=e.thorns;
 const base=n+p.str+e.mark+b.boost;
 const v=Math.floor(base*(e.open>0?1.5:1)*(p.weak>0?.75:1));
 const dealt=damage(r,e,v,pierce);
 if(t)receive(r,t,false);
 return dealt
}
function receive(r,n,attack=true){
 const p=r.b.p;
 const stop=Math.min(n,p.armor);p.armor-=stop;
 if(stop)fx(r,'block',-1,stop);
 lose(r,n-stop)
}
function drone(r,times,automatic=false){
 const b=r.b;
 if(!b.p.forge)return;
 for(let i=0;i<times;i++){
  const list=alive(r);if(!list.length)break;
  damage(r,list[int(r,list.length)],2*b.p.forge+(automatic?3*owns(r,31):0))
 }
}
function venom(r,e,n){
 if(!e||!e.hp)return;
 e.poison=Math.min(999,e.poison+n+(r.hero===2?1:0)+2*owns(r,24));
 if(r.hero===2&&!r.b.herb){r.b.herb=true;guard(r,4)}
}
function burn(r,c){
 const b=r.b;
 b.ashes.push(c);b.burns++;r.stat.burned++;
 if(r.hero===7&&b.burns<=2){draw(r,1);wave(r,3)}
 if(owns(r,23)&&b.burns===1)guard(r,5)
}
function op(r,key,n,e){
 const b=r.b,p=b.p;
 switch(key){
  case 'hit':hit(r,e,n);break;
  case 'twice':case 'triple':case 'five':for(let j=0;j<({twice:2,triple:3,five:5})[key];j++)hit(r,e,n);break;
  case 'all':case 'pair':for(let j=0;j<(key==='all'?1:2);j++)for(const a of alive(r))hit(r,a,n);break;
  case 'pierce':hit(r,e,n,true);break;
  case 'leech':heal(r,hit(r,e,n));break;
  case 'armor':guard(r,n,true);break;
  case 'draw':draw(r,n);break;
  case 'qi':b.qi+=n;break;
  case 'hurt':lose(r,n);break;
  case 'heal':heal(r,n);break;
  case 'strength':p.str+=n;break;
  case 'dex':case 'regen':case 'thorns':case 'forge':case 'charge':case 'reserve':case 'echo':case 'barrier':case 'flow':case 'storm':case 'blood':case 'discount':case 'parry':case 'focus':p[key]+=n;break;
  case 'weak':case 'open':case 'mark':if(e)e[key]+=n;break;
  case 'slow':for(const a of alive(r))a.weak+=n;break;
  case 'expose':for(const a of alive(r))a.open+=n;break;
  case 'sky':for(const a of alive(r))a.mark+=n;break;
  case 'poison':venom(r,e,n);break;
  case 'venom':for(const a of alive(r))venom(r,a,n);break;
  case 'repair':p.poison=p.weak=p.open=0;break;
  case 'keep':p.keep=true;break;
  case 'bash':hit(r,e,Math.floor(p.armor*n/100));break;
  case 'spent':hit(r,e,b.played*n);break;
  case 'rush':for(let j=1;j<b.types.锋;j++)hit(r,e,n);break;
  case 'low':if(r.hp*2<=r.max)hit(r,e,n);break;
  case 'shred':if(e)e.armor=0;break;
  case 'rage':hit(r,e,b.scars*n);break;
  case 'fury':hit(r,e,Math.floor((r.max-r.hp)/5)*n);break;
  case 'siphon':if(e?.poison)heal(r,hit(r,e,n));break;
  case 'sprout':if(e)hit(r,e,e.poison*n);break;
  case 'double':if(e)e.poison=Math.min(999,e.poison*2);break;
  case 'burst':if(e)for(let i=0;i<n;i++)damage(r,e,e.poison,true);break;
  case 'drone':drone(r,n);break;
  case 'salvage':wave(r,p.forge*n);p.forge=0;break;
  case 'stars':if(e)hit(r,e,e.mark*n);break;
  case 'detonate':if(e){const a=e.mark;e.mark=0;hit(r,e,a*n,true)}break;
  case 'recall':for(let j=0;j<n&&b.dis.length&&b.hand.length<10;j++)fillHand(r,b.dis.pop());break;
  case 'seek':{
   const k=b.draw.findLastIndex(v=>cards[v.id].type==='锋');
   if(k>=0)fillHand(r,b.draw.splice(k,1)[0]);break
  }
  case 'toss':{const tossed=b.hand.splice(0,n);b.dis.push(...tossed);draw(r,tossed.length);break}
  case 'purge':for(const c of b.hand.splice(0,n))burn(r,c);break;
  case 'ash':hit(r,e,b.ashes.length*n);break;
  case 'after':guard(r,b.ashes.length*n,true);break;
  case 'blade':for(let j=0;j<n;j++)fillHand(r,{id:192});break;
  case 'drawhit':hit(r,e,b.extra*n);break;
  case 'empty':if(b.hand.length<=2)b.qi+=n;break;
  case 'stun':if(e)e.skip=1;break;
  case 'gift':b.gift+=n;break;
  case 'clamp':p.clamp=Math.min(p.clamp,n);break;
  case 'fire':damage(r,e,n);break;
  case 'blast':wave(r,n);break;
  case 'exhaust':case 'retain':case 'first':break;
  default:throw Error('未知牌效 '+key)
 }
}
function castGlyph(r,g,e){
 switch(g){
  case 1:guard(r,4);break;
  case 2:draw(r,1);break;
  case 3:venom(r,e,2);break;
  case 5:op(r,'sky',1);break;
  case 7:r.b.p.forge++;break
 }
}
function chant(r){
 const b=r.b,p=b.p,key=S.chant(b.combo),e=target(r);
 b.last=key;b.combo=[];r.stat.chants++;
 track(r.seen.chants,key);
 switch(key){
  case '锋锋锋':wave(r,10);break;
  case '御御御':guard(r,14);p.keep=true;break;
  case '术术术':b.qi+=2;draw(r,2);break;
  case '锋锋御':wave(r,5);guard(r,5);break;
  case '锋锋术':damage(r,e,8);if(e)e.mark+=2;break;
  case '锋御御':guard(r,8);p.thorns++;break;
  case '御御术':guard(r,7);p.charge++;break;
  case '锋术术':op(r,'venom',4);break;
  case '御术术':guard(r,5);draw(r,2);break;
  case '锋御术':wave(r,5);guard(r,5);b.qi++;break
 }
 if(r.sea===11||owns(r,27))wave(r,4*(r.sea===11)+3*owns(r,27));
 if(owns(r,28))guard(r,4);
 fx(r,'chant',-1,chants[key][0]);note(r,'船令「'+chants[key][0]+'」'+chants[key][1])
}
const cardType=c=>cards[c.id].type;
function ghost(r){
 const b=r.b;
 if(r.memoryMode!==2||!r.memory?.length||b.turn>3)return null;
 const c=r.memory[b.turn-1];
 return {type:cardType(c),name:label(c),n:4+cost(c)*2,broken:b.broken}
}
function cast(r,c,delayed=false){
 const b=r.b,p=b.p,t=cardType(c),e=target(r);
 const blade=t==='锋',def=t==='御',flair=t==='术',v=++b.types[t];
 b.played++;r.stat.plays++;b.link=Math.min(6,b.link+1);
 b.last3.push(c);if(b.last3.length>3)b.last3.shift();
 if(!c.memory&&b.last3.length===3&&!b.last3.some(x=>x.memory)){
  const list=b.last3.map(x=>({...x}));
  const score=list.reduce((s,x)=>s+cost(x)+(x.up?1:0)+(x.link?2:0),0);
  const signature=list.map(label).join('/');
  if(!r.memories.some(m=>m.signature===signature)){
   r.memories.push({score,signature,list});
   if(r.memories.length>10){const old=r.memories.slice(0,9).sort((x,y)=>x.score-y.score)[0];r.memories.splice(r.memories.indexOf(old),1)}
  }
 }
 const shade=ghost(r);
 if(shade&&!shade.broken&&shade.type===t){
  b.broken=true;b.parried++;guard(r,3);fx(r,'word',-1,'破影');r.stat.parried++;
  if(b.parried===3){b.gift+=18;p.str++;note(r,'三次破影 · 本战力量 +1，战利品 +18 钱')}
 }
 const heavy=blade&&cost(c)>=2&&!b.heavy;
 if(heavy)b.heavy=true;
 const extra=(blade?p.focus:0)+3*(blade&&v===1)*owns(r,13)+6*heavy*owns(r,59);
 if(blade)p.focus=0;
 if(blade&&v===1&&owns(r,25)&&e)e.mark+=2;
 if(def&&v===1)guard(r,4*owns(r,14)+3*(r.sea===1));
 if(flair&&v===1&&r.sea===6)op(r,'sky',2);
 if(flair&&v===1&&owns(r,15)||blade&&v===2&&owns(r,48))draw(r,1);
 if(def&&v===2&&owns(r,49)||flair&&v===2&&owns(r,50))b.qi++;
 if(cost(c)===0&&!b.free){b.free=true;if(owns(r,54))guard(r,3)}
 const repeats=blade?1+(p.echo>0)+(!b.fired?owns(r,30)+(r.sea===8):0):1;
 if(blade){if(p.echo)p.echo--;b.fired=true}
 for(let rep=0;rep<repeats&&r.hp>0;rep++){
  for(const part of S.parts(c)){
   const aim=target(r);
   b.boost=extra+(part.g===0?2:0)+(part.id===192?4*owns(r,22):0);
   if(!rep)castGlyph(r,part.g,aim);
   for(const o of cards[part.id].ops){if(r.hp<=0)break;op(r,o[0],value(part,o),aim)}
  }
 }
 b.boost=0;
 if(c.memory||flag(c,'exhaust'))burn(r,c);else b.dis.push(c);
 if(r.hero===0&&blade&&v===3){damage(r,target(r),7);draw(r,1)}
 if(b.played===1&&hazard(r,6))lose(r,1);
 if(b.played===3&&owns(r,18))wave(r,5);
 note(r,(delayed?'寄潮兑现 · ':'')+label(c)+(repeats>1?' ×'+repeats:''));
 b.combo.push(t);if(b.combo.length===3)chant(r);
 setTarget(r,b.target)
}
const moves={弱:'虚弱',毒:'中毒',惧:'破绽',锚:'朽锚',烧:'烧痕',强:'力量',群强:'全体力量',群疗:'全体治疗',净疗:'净化回血',群甲:'全体加甲'};
function intent(r,e,offset=0){
 const p=r.b.p,m=foes[e.id].moves,a=m[(e.step+offset)%m.length];
 const n=a.attack?Math.min(p.clamp,Math.max(1,Math.floor((Math.round(a.attack*e.atk)+e.str)*(e.weak>0?.75:1)*(p.open>0?1.5:1)))):0;
 const skip=e.skip>0&&!offset||e.summoned&&!offset;
 const text=[n?'攻 '+n+(a.hits>1?'×'+a.hits:''):'',a.guard?'甲 '+a.guard:'',a.effect?moves[a.effect]+' '+a.n:''].filter(Boolean).join(' · ');
 return {...a,dmg:skip?0:n,skip,text:skip?(e.summoned?'刚入场':'行动中止'):text}
}
function foeAct(r,e,a,queue){
 if(e.hp<=0||r.hp<=0)return;
 const b=r.b,p=b.p;
 if(e.summoned){e.summoned=false;return}
 if(e.skip){e.skip--;e.step++;return}
 e.step++;e.armor+=a.guard;
 for(let i=0;i<a.hits&&e.hp&&r.hp;i++){
  const v= Math.max(0,a.dmg-(!b.deflected?3*owns(r,20):0));
  b.deflected=true;receive(r,v);
  if(p.thorns+p.parry)damage(r,e,p.thorns+p.parry)
 }
 if(!e.hp||!r.hp)return;
 const n=a.n;
 switch(a.effect){
  case '弱':queue.push(['weak',n]);break;
  case '惧':queue.push(['open',n]);break;
  case '毒':queue.push(['poison',n]);break;
  case '锚':junk(r,193,n);break;
  case '烧':junk(r,194,n);break;
  case '强':e.str+=n;break;
  case '群强':for(const x of alive(r))x.str+=n;break;
  case '群甲':for(const x of alive(r))x.armor+=n;break;
  case '群疗':for(const x of alive(r))x.hp=Math.min(x.max,x.hp+n);break;
  case '净疗':e.weak=e.open=e.poison=0;e.hp=Math.min(e.max,e.hp+n);break
 }
 note(r,foes[e.id].name+' · '+a.text)
}
function tideHit(r){
 return (r.sea===7&&r.b.turn%3===0?6:0)+(hazard(r,8)&&r.b.turn%2===0?5:0)
}
function finish(r){
 const b=r.b;
 if(r.hp<=0){S.gameOver(r,false,foes[alive(r)[0]?.id]?.name||'潮劫');return true}
 if(!alive(r).length){S.victory(r,b);return true}
 setTarget(r,b.target);
 return false
}
function advance(r){
 const b=r.b,p=b.p;
 b.turn++;r.stat.turns++;
 const first=b.turn===1;
 Object.assign(b,{types:{锋:0,御:0,术:0},played:0,extra:0,hurt:0,herb:false,heavy:false,burns:0,broken:false,free:false,deflected:false,queued:false,shift:false,help:false});
 if(!first&&!p.keep)p.armor=Math.min(p.armor,(r.hero===1?7:0)+6*owns(r,17)+5*(r.sea===4));
 p.keep=false;p.clamp=999;p.parry=0;
 const cap=3+owns(r,60)+(first?owns(r,3)+(r.sea===0)+(r.sail===2)+owns(r,41)*b.hard-owns(r,62)-hazard(r,2):0);
 b.cap=cap;b.qi=cap+p.charge+(owns(r,16)?Math.min(2,b.qi):0);p.charge=0;
 if(!first&&p.blood){lose(r,1);p.str+=p.blood}
 if(b.turn===3&&owns(r,44))p.str+=2;
 guard(r,p.barrier+6*owns(r,63));
 if(r.hero===6){const aim=alive(r).sort((a,c)=>c.hp-a.hp)[0];if(aim)aim.mark+=2}
 for(const e of alive(r)){
  e.armor+=3*(r.sea===4)+4*(r.sea===10)+5*hazard(r,10);
  if(b.turn%3===0)e.str+=hazard(r,14)*2;
  if(b.turn>9)e.str+=1;
 }
 draw(r,5+p.flow+p.reserve+(first?2*owns(r,4)+(r.sail===2)+2*(r.sea===10):0)+owns(r,45)*(b.turn%2===0)-hazard(r,9),true);
 p.reserve=0;
 if(first&&owns(r,11))op(r,'blade',2);
 if(owns(r,56)&&b.turn%3===0)wave(r,8);
 if(finish(r))return;
 const ready=b.pending.filter(v=>v.turn<=b.turn);
 b.pending=b.pending.filter(v=>v.turn>b.turn);
 for(const parcel of ready){
  setTarget(r,parcel.target);
  cast(r,parcel.c,true);if(r.talents.includes(4))b.qi++;
  if(finish(r))return
 }
 note(r,'第 '+b.turn+' 回合 · '+b.qi+' 气')
}
function endRound(r){
 const b=r.b,p=b.p,queue=[],shade=ghost(r);
 const oldHp=r.hp;
 for(const c of b.hand){const o=cards[c.id].ops.find(o=>o[0]==='rust');if(o)lose(r,value(c,o))}
 b.dis.push(...b.hand.filter(c=>!flag(c,'retain')));b.hand=b.hand.filter(c=>flag(c,'retain'));
 if(!p.armor&&owns(r,52))guard(r,5);
 if(p.regen){heal(r,p.regen);p.regen--}
 if(p.poison){lose(r,p.poison);p.poison--}
 if(shade&&!shade.broken){receive(r,shade.n);note(r,'旧我 · '+shade.name+' 攻 '+shade.n)}
 if(p.storm)wave(r,p.storm);
 drone(r,1,true);
 const thunder=tideHit(r);
 if(thunder){wave(r,thunder);receive(r,thunder);note(r,'雷击 · '+thunder)}
 for(const e of alive(r)){
  if(e.poison){const n=e.poison;e.poison--;damage(r,e,n,true)}
 }
 if(finish(r))return;
 for(const e of alive(r))e.armor=0;
 const order=alive(r).map(e=>[e,intent(r,e)]);
 for(const [e,action] of order){
  foeAct(r,e,action,queue);
  if(!r.hp)break
 }
 for(const e of alive(r)){
  e.weak=Math.max(0,e.weak-1);e.open=Math.max(0,e.open-1);e.mark=Math.max(0,e.mark-1);
  // 回合末反刺触发的增援，须在下一次行动前进入可攻击状态。
  e.summoned=false
 }
 p.weak=Math.max(0,p.weak-1);p.open=Math.max(0,p.open-1);
 if(b.turn===1)p.str-=2*owns(r,29);
 for(const [key,n] of queue)debuff(r,key,n);
 b.lastLoss=oldHp-r.hp;
 if(!finish(r))advance(r)
}
function combat(r,ids,kind){
 const hard=+(kind!=='battle'),p={str:owns(r,1)+2*owns(r,29)+2*(r.sea===9)+(r.sail===0),dex:owns(r,2),weak:0,open:0,poison:0,armor:9*owns(r,0)+7*(r.sail===1)+5*(r.hero===1)+7*hard*owns(r,40),thorns:3*owns(r,10),regen:3*owns(r,21),forge:2*owns(r,12)+2*(r.hero===5)+(r.sea===3),ward:2*owns(r,57),charge:0,reserve:0,keep:false,echo:0,barrier:0,flow:owns(r,62),storm:0,blood:0,discount:0,parry:0,focus:0,clamp:999};
 const b=r.b={kind,hard,p,fx:[],enemies:[],turn:0,qi:0,target:0,hand:[],draw:shuffle(r,r.deck).sort((a,c)=>+flag(a,'first')-flag(c,'first')),dis:[],ashes:[],loss:0,scars:0,hurt:0,shuffles:0,link:r.talents.includes(3)?2:0,pending:[],combo:owns(r,58)?['锋']:[],last3:[],gift:0,boost:0,itemsUsed:0,parried:0};
 r.screen='fight';
 const group=ids.length;
 for(const [i,id] of ids.entries())enemy(r,id,hard?i===0?1:.59:[1,1,.77,.66][group],hard?i===0?1:.63:[1,1,.78,.64][group]);
 if(hazard(r,15)&&hard&&group===1)enemy(r,4*r.sea+1,.6,.6);
 if(hazard(r,4)||r.sea===5)debuff(r,'poison',4*hazard(r,4)+3*(r.sea===5));
 if(owns(r,61)||hazard(r,12))debuff(r,'weak',owns(r,61)+hazard(r,12));
 if(hazard(r,1))junk(r,194,2);
 if(owns(r,60)||r.diff===3||r.sea===11)junk(r,193,2*owns(r,60)+(r.diff===3)+(r.sea===11));
 if(owns(r,63))lose(r,3);
 note(r,b.enemies.map(e=>foes[e.id].name).join('、')+' 来袭。');
 advance(r)
}
const talents=[['焰火连珠','火铳追加一次 5 点群攻。'],['听弦辨位','护卫多给 5 甲，并净除负面。'],['双璧','合击额外抽 2 张，回 1 气。'],['并肩','开战自带 2 点默契。'],['潮生','打出寄潮牌时额外回 1 气。'],['万象','拨针改招后抽 2 张并获得 4 甲。']];
const duo=[['岚雀','花火','群攻 7，目标再受 4 伤害。'],['白鹭','掩护','获得 7 甲，目标星痕 +2。'],['双星','合击','群攻 14，护甲 +8，目标破绽 +2。']];
function assist(r,i){
 const b=r.b,e=target(r);
 b.link-=i===2?6:3;b.help=true;r.stat.help++;
 if(i===0){
  wave(r,7);damage(r,e,4);if(r.talents.includes(0))wave(r,5)
 }else if(i===1){
  guard(r,7);e.mark+=2;if(r.talents.includes(1)){guard(r,5);op(r,'repair',1)}
 }else{
  wave(r,14);guard(r,8);e.open+=2;r.stat.joint++;
  if(r.talents.includes(2)){draw(r,2);b.qi++}
 }
 fx(r,'duo',i,duo[i][1]);note(r,duo[i][0]+' · '+duo[i][1])
}
const handLimit=r=>hazard(r,7)?5:24;
function playCost(r,c,delay=0){return cost(c,r.b.p.discount+delay)}
function blocked(r,i,delay=0){
 const b=r.b,c=b.hand[i];if(!c)return '请选择手牌';
 if(flag(c,'bad'))return '劫厄无法打出';
 if(delay){
  if(![1,2].includes(delay))return '无效回合';
  if(b.queued)return '每回合只能寄一张';
  if(b.pending.length>=2||b.pending.some(v=>v.turn===b.turn+delay))return '这个潮位已经占用'
 }else if(b.played>=handLimit(r))return '本回合出牌已达上限';
 if(b.qi<playCost(r,c,delay))return '气力不足';
 return ''
}
function fightAction(r,action,i,j){
 const b=r.b;if(!b||r.screen!=='fight')return false;
 if(action==='target'){
  if(!(b.enemies[i]?.hp>0))return false;
  b.target=i;return true
 }
 b.fx=[];
 if(action==='play'||action==='delay'){
  const wait=action==='delay'?j:0;
  if(action==='delay'&&![1,2].includes(wait)||blocked(r,i,wait))return false;
  const c=b.hand.splice(i,1)[0];
  b.qi-=playCost(r,c,wait);b.p.discount=0;
  if(wait){
   b.queued=true;b.pending.push({turn:b.turn+wait,c,target:b.target});r.stat.future++;
   note(r,'寄潮 · '+label(c)+' 将在第 '+(b.turn+wait)+' 回合打出')
  }else cast(r,c)
 }else if(action==='assist'){
  if(b.help||!duo[i]||b.link<(i===2?6:3))return false;
  assist(r,i)
 }else if(action==='clock'){
  if(r.compass<1||b.shift||target(r).skip||target(r).summoned)return false;
  b.shift=true;r.compass--;target(r).step++;r.stat.shift++;
  if(r.talents.includes(5)){draw(r,2);guard(r,4)}
  note(r,'消耗 1 罗盘 · '+foes[target(r).id].name+' 改招')
 }else if(action==='echo'){
  if(r.memoryMode!==1||!r.memory?.length||b.inherited||b.hand.length>7)return false;
  b.inherited=true;for(const c of r.memory)fillHand(r,{...c,memory:1});
  note(r,'回响 · 取回上次航行的三张牌，用后焚去')
 }else if(action==='potion'){
  const item=items[r.bag[i]];if(!item)return false;
  r.bag.splice(i,1);op(r,item.op,item.n,target(r));
  if(item.op==='repair')heal(r,6);
  if(owns(r,46))heal(r,4);
  if(owns(r,55)&&b.itemsUsed===0)draw(r,2);
  b.itemsUsed++;r.stat.potions++;note(r,'使用 '+item.name)
 }else if(action==='end'){
  endRound(r);return true
 }else return false;
 finish(r);return true
}
// 演算永远在副本上进行，包括随机序列、半血变招、牌堆和奖励。
function preview(r,action,i,j){
 const q=structuredClone(r),b=q.b;
 if(!fightAction(q,action,i,j))return null;
 return {battle:b,hp:q.hp,round:b.turn,screen:q.screen,won:q.screen!=='fight'&&q.hp>0,damage:b.enemies.map((x,k)=>(r.b.enemies[k]?.hp||0)-x.hp),loss:r.hp-q.hp,shield:b.p.armor-r.b.p.armor,energy:b.qi-r.b.qi,charge:b.link,combo:b.combo}
}
Object.assign(S,{clip,owns,hazard,random,int,shuffle,track,note,heal,alive,target,intent,tideHit,ghost,combat,fightAction,handLimit,blocked,playCost,preview,talents,duo});
})(globalThis.ShanhaiLib);
