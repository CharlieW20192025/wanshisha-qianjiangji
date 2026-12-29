/* 山海劫 · Shadow DOM 隔离主界面。宿主版用当前 PROFILE，独立版使用独立存档。 */
'use strict';
(function(S){
const A=new URL('.',document.currentScript.src).href,standalone=document.body.hasAttribute('data-solo');
const {heroes,cards,items,relics,seas,foes,events,trials,chants,duo,talents,modes,winds}=S;
const dlg=document.createElement('dialog');dlg.id='seaGate';dlg.setAttribute('aria-label','山海劫 · 万界狂想曲');document.body.append(dlg);
const host=document.createElement('div');dlg.append(host);
const styleVersion=encodeURIComponent(new URL(document.currentScript.src).searchParams.get('v')||'qf8');
const root=host.attachShadow({mode:'open'});root.innerHTML=(window.WssLetter?.shadow||'')+['sea','tides','hub','watch','fit','voyages'].map(name=>'<link rel="stylesheet" href="'+A+name+'.css?v='+styleVersion+'">').join('')+'<main></main><div id="toast" role="status"></div>';
const main=root.querySelector('main'),$=q=>root.querySelector(q),$$=q=>Array.from(root.querySelectorAll(q));
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// 按钮用原有万境画集。操作决定取图，切换状态、重开窗口和重放时不重抽，也不消耗航程随机数。
const ownArt=/(?:^|\s)(?:unit|partners|watchFigure|area|card)(?:\s|$)/;
const leaves={
 resume:'a0',new:'b2',daily:'d3','fort:open':'e2',trials:'c2','dock:setup':'h0','dock:journal:cases':'f2','dock:party':'b1',
 lab:'e1',archive:'g1',honors:'g0',history:'f3','trade:plan':'d2',help:'c0',settings:'b3',exit:'a1',
 deck:'a0',bag:'b2',log:'h2',home:'f2',brand:'e1',startDeck:'c2',sail:'d1',reroll:'c1',
 'do:end':'b1','do:play':'h3',handInfo:'c0',cancel:'g0','pile:draw':'f3','pile:dis':'a2','pile:ashes':'d2',
 'trade:goods':'e0','trade:orders':'a3','trade:log':'g2',close:'h3'
};
function plate(action,cl){
 if(ownArt.test(cl))return '';
 let cell=Object.hasOwn(leaves,action)?leaves[action]:null;
 if(!cell){
  let h=0;
  for(let i=0;i<action.length;i++)h=(h*31+action.charCodeAt(i))|0;
  cell='abcdefgh'[h&7]+((h>>>3)&3)
 }
 return 'data-plate="'+cell+'" '
}
const btn=(action,body,cl='',disabled=false,title='')=>'<button type="button" class="'+cl+'" data-a="'+action+'" data-no-art '+plate(action,cl)+(disabled?'disabled ':'')+(title?'data-ink-note="'+esc(title)+'" aria-label="'+esc(title)+'"':'')+'>'+body+'</button>';
const tag=(s,cl='')=>'<span class="tag '+cl+'">'+s+'</span>';
const row=(...s)=>'<div class="row">'+s.join('')+'</div>';
const head=(small,title,sub='')=>'<div class="heading"><small>'+small+'</small><h2>'+title+'</h2>'+(sub?'<p>'+sub+'</p>':'')+'</div>';
const image=id=>'url("'+A+'art/'+id+'.webp")';
const art=(id,n,k,cl='')=>'<i aria-hidden="true" class="art '+cl+'" style="background-image:url(&quot;'+A+'art/'+id+'.webp&quot;);background-size:'+(100*k)+'% '+(100*k)+'%;background-position:'+(n%k/(k-1)*100)+'% '+(Math.floor(n/k)/(k-1)*100)+'%"></i>';
const obj=(id,cl='')=>art('treasure'+Math.floor(id/16),id%16,4,'obj '+cl);
const tile=id=>cards[id].core||cards[id].bane?cards[id].art:1000+id-192;
const sheet=k=>(k<192?'card':'leaf')+Math.floor(k/16);
const pic=id=>{const k=tile(id);return art(sheet(k),k%16,4,'pic')};
let waitingFor=null;
function warmHand(b){
 const host=window.Motion136;
 if(!host?.until||!host.texture||waitingFor===b||document.hidden)return;
 waitingFor=b;
 host.until(()=>{
  if(waitingFor!==b)return;
  waitingFor=null;
  if(r?.b!==b||view!=='run'||modal||document.hidden)return;
  const used=new Set(b.hand.map(c=>sheet(tile(c.id))));
  const limit=used.size+2;
  for(const c of b.draw.slice(-5).reverse()){
   const name=sheet(tile(c.id));if(used.has(name))continue;
   host.texture(A+'art/'+name+'.webp');used.add(name);if(used.size>=limit)break
  }
 },460)
}
const face=id=>art('face'+Math.floor(id/4),id%4,2,'cameo');
const crew=id=>(id>=12?art('lady'+(id-12),0,2,'sprite'):art('crew'+(1+Math.floor(id/4)),id%4,2,'sprite')).replace('<i ','<i data-cast="h'+id+'" ');
// 印兽拥有独立画面。同源关系只用于图鉴跳转。
function sigilPortrait(id,seal){
 const {atlas,cell}=S.motion.plate(id);
 return '<i aria-hidden="true" class="art sprite runeborn vessel '+(seal?.due?seal.met||seal.halted?'runebroken':'runelit':'')+'">'+art('shoal'+atlas,cell,4,'runeBody'+(atlas===20&&cell===13?' outerFins':''))+'</i>'
}
// 收势前始终显示本轮威胁。详情、长按和试招台共用同一份术谱。
const magic=S.sorcery;
function artSearch(d){
 const a=magic.arts[d.artId];
 return a?[a.name,a.desc,...a.rot.map(i=>magic.bans[i].desc)].join(' '):''
}
function artNote(a,z,run=r){
 if(!a)return '';
 const d=foes[a.actor],closed=z?.off;
 const cost=z?4+Math.floor(run.diff/2):null;
 const actor=z?foes[z.caster.id]:d;
 return '<div class="ritualNote '+(closed?'quelled':'')+'" style="--sigil-bg:url(&quot;'+A+'art/sea'+a.area+'.webp&quot;)">'+
 '<b>'+(closed?'已中断':!z?'本命术':z.pure?'吟唱 · 本轮不出原招':'附术 · 仍会出原招')+'　'+a.name+'</b>'+
 (z&&magic.ambush(run,z.caster)?'<small>迎头阵 · 每击额外增加 '+magic.ambush(run,z.caster)+' 点基础伤害，已计入预报。打出两种牌型或改招可解。</small>':'')+
 '<strong>'+actor.name+'　·　'+a.desc+'</strong>'+
 a.rot.map(i=>'<small>污染 · '+magic.bans[i].name+'　'+magic.bans[i].desc+'。</small>').join('')+
 (closed?'':'<small>封存一张'+a.key+'牌截咒，免耗气'+(cost?'，得 '+cost+' 甲':'')+'。其他非劫厄牌需 1 气，无法获得护甲。封存牌在'+(z?'第 '+(run.b.turn+2)+' 轮':'两轮后')+'回到弃牌堆。</small>')+'</div>'
}
function artNow(run,e){
 const z=run?.surge&&run.b&&magic.current(run,e);
 return z?artNote(z.art,z,run):''
}
function hexList(b){return Object.keys(magic.tags).filter(k=>b.hexes?.[k]).map(k=>magic.tags[k])}
function waters(b){
 if(!r.surge)return '';
 return '<div class="siltLedger"><b>污染 '+magic.load(b)+' / '+S.level(r).limit+'　·　封存 '+(b.bound?.length||0)+'</b>'+
 (b.bound||[]).map(x=>'<small>'+esc(S.label(x.c))+'　·　第 '+x.until+' 轮回弃牌堆</small>').join('')+
 hexList(b).map(line=>'<small>'+line+'</small>').join('')+
 b.hand.filter(magic.residue).map(c=>'<small>「'+esc(S.label(c))+'」'+cardWords(c,true)+'</small>').join('')+'</div>'
}
function artRule(){
 const n=6+r.diff;
 return '<p><b>借力</b>　用两种不同类型的牌各实付气力，最后手动出御，本轮不支援。收势得 '+n+' 甲，完全格挡时逐击反弹，合计上限 '+(3*n)+' 点。</p>'+
 '<p><b>回澜</b>　用指定牌型截咒，同轮再达成借力、破印或逆击之一。收势另得 '+(5+r.diff)+' 甲，对施术者造成其生命上限 12% 的穿甲伤害，最多 72 点，每轮一次。</p>'
}
function ritualPage(b){
 const z=magic.current(r);
 return box('咒潮 · 第 '+b.turn+' 轮',artNow(r)+
 (z&&!z.off?'<p>点下方的手牌立即封存。它不能用来出牌、寄潮或凑船令。截咒只打断法术，拨针、封招、眩晕或击破施术者也能阻止法术。</p><div class="interruptGrid">'+
 b.hand.map((c,i)=>{
  const p=magic.payment(r,i);
  if(!p)return '';
  return btn('do:interrupt:'+i,'<b>'+cards[c.id].type+' · '+esc(S.label(c))+'</b><small>'+(p.exact?'截咒 · 0 气，得 '+p.armor+' 甲':'截咒 · 花 1 气')+'</small>',p.exact?'exactBreak':'',b.qi<p.cost||dock.tasks.limits()?.moves===0)
 }).join('')+'</div>':'')+waters(b)+artRule()+
 '<p>污染只在这场战斗生效。收势时仍在手牌中才会判定。避开条件会自动消散，也可花 1 气净除并补抽。</p>'+row(btn('close','返回战场','prime')),'smallbox ritualPage')
}
function novaNotes(hero){
 const {name,goal,desc,cost,need}=S.ultimates[hero];
 return '<div class="novaNotes"><b>绝技 · '+name+'　'+cost+' 气</b><small>'+goal+' '+need+' 次后可用 · 每战一次 · 占本轮备式</small>'+desc+'</div>'
}
function novaButton(b){
 const state=S.technique(r);if(!state)return '';
 const {d,why,count}=state;
 const reason=why||(dock.tasks.limits()?.moves===0?'行动次数用尽':'');
 const q=!reason&&S.preview(r,'surpass');
 const pieces=[];
 if(q){
  if(q.hp<=0)pieces.push('此招将阵亡');
  else if(q.won)pieces.push('可取胜');
  q.damage.forEach((v,i)=>{if(v>0)pieces.push(foes[b.enemies[i].id].name+' −'+v+' 生命')});
  if(q.shield)pieces.push('护甲 '+(q.shield>0?'+':'')+q.shield);
  if(q.loss<0)pieces.push('回复 '+(-q.loss)+' 生命');
  if(q.loss>0)pieces.push('损失 '+q.loss+' 生命');
  if(q.battle.hand.length>b.hand.length)pieces.push('手牌 +'+(q.battle.hand.length-b.hand.length))
 }
 const hint=reason||(pieces.length?'预计 '+pieces.join(' · ')+'　':'')+'点击施展 ›';
 return btn('do:surpass',face(r.hero)+'<span><b>绝技 · '+d.name+'　'+d.cost+' 气</b><small>'+d.goal+' '+count+' / '+d.need+' 次　每战限一次</small>'+
  '<span class="notes">'+Array.from({length:d.need},(_,j)=>'<i class="'+(j<count?'on':'')+'"></i>').join('')+'</span>'+
  '<small>'+d.desc+'</small><small>'+hint+'</small></span>','reserveCast surpass',!q)
}
function reserveButton(b){
 const nova=S.technique(r),ready=nova&&!nova.why;
 return btn('forms',b.formUsed!=null?'已备':ready?'绝技':'备式','spellAction reserveBtn'+(ready?' burning':''),false,nova?nova.d.name+' · '+(nova.why||'可施展')+'　查看绝技与三式':'查看备式')
}
function reservePage(b){
 const used=b.formUsed!=null;
 return box('绝技与备式','<p>每轮选一。绝技不计为出牌。三式计入牌序、破印和船令，连用同一式多花 1 气。</p>'+
 '<p>当前目标　'+foes[S.target(r).id].name+'　·　余 '+b.qi+' 气'+(used?'　·　本轮已用'+(b.formUsed===3?S.ultimates[r.hero].name:S.label(magic.forms[b.formUsed])):'')+'</p>'+
 '<div class="formList">'+novaButton(b)+magic.forms.map((c,i)=>{
  const ok=magic.canForm(r,i)&&dock.tasks.limits()?.moves!==0;
  const price=S.playCost(r,c),d=cards[c.id];
  const q=ok?S.preview(r,'reserve',i):null;
  const forecast=q?(q.won?'可取胜':q.hp<=0?'此招将阵亡':q.damage.some(n=>n>0)?'预计造成 '+q.damage.reduce((s,n)=>s+Math.max(0,n),0)+' 点生命伤害':'预计护甲 +'+q.shield):used?'本轮已用':b.played>=S.handLimit(r)?'本轮已达上限':'气力不足';
  return btn('do:reserve:'+i,pic(c.id)+'<span><b>'+d.type+' · '+d.name+'　'+price+' 气'+(b.lastForm===i?'（连用 +1）':'')+'</b><small>'+cardWords(c,true)+'</small><small>'+forecast+'</small></span>','reserveCast',!ok)
 }).join('')+'</div>'+artRule()+row(btn('close','返回战场','prime')),'smallbox reserveMenu')
}
function maneuver(b,c,budget){
 if(!r.surge)return '';
 const z=magic.current(r),p=c&&magic.payment(r,selected),cant=budget?.moves===0;
 if(p)return btn('do:interrupt:'+selected,p.exact?'截咒 +'+p.armor+'甲':'截咒 1气','spellAction '+(p.exact?'exactBreak':''),cant||p.cost>b.qi);
 if(c)return '';
 const active=z&&!z.off,hex=hexList(b),load=magic.load(b);
 if(!z&&!load&&!hex.length&&!b.bound?.length)return '';
 return btn('ritual',active?z.art.key+'截 · '+z.art.name+' ›':z?.broken?'已截咒 ›':hex.length?'禁制 '+hex.length+' ›':load?'污染 '+load+' ›':'封存 ›','spellAction '+(active?'casting':''))
}

function sealWords(d,z){
 if(!d.sigil)return '';
 const a=d.sigil;
 return '<div class="sigilNote '+(z?.due?z.met||z.halted?'wonSeal':'dueSeal':'')+'"><b>'+a.title+'　'+(z?.state||'偶数轮起印')+'</b>'+
  '<small>收势前　'+a.rule+'。</small><small>失手时　'+a.desc+'。</small>'+
  '<small>破印得 7 甲，并造成 '+(z?z.n+' 点':'其生命上限 10%（最多 36 点）的')+'穿甲伤害。封招、眩晕或改招也可阻止咒印。</small></div>'
}
// 观潮台复用实战的镜头和计时。仅重复播放表现层，不启动战斗或写入存档。
let reel=null;
function stagePanel(){
 const {hero,foe,mode,rate,cycle}=reel,h=heroes[hero],d=foes[foe];
 const options=(list,current)=>list.map((v,i)=>'<option value="'+i+'"'+(i===current?' selected':'')+'>'+(i+1)+'　'+esc(v.name)+'</option>').join('');
 const choose=(k,who,copy,art,inner)=>'<div class="choiceFilm '+k+'">'+btn('browse:'+k+':-1','‹','stepFilm',false,'上一位')+
  '<label>'+art+'<span><small>'+copy+'</small><b>'+esc(who.name)+' ﹀</b></span><select data-film="'+k+'" aria-label="选择'+(k==='hero'?'船长':'敌人')+'">'+inner+'</select></label>'+btn('browse:'+k+':1','›','stepFilm',false,'下一位')+'</div>';
 const group=['敌袭','敌术','出锋','架御','施术','绝技','反击','待机'];
 return '<div class="veil"><article class="modal seaReel" style="--silk:'+h.color+';--view:url(&quot;'+A+'art/'+(d.secret?'mirrorsea':'sea'+d.area)+'.webp&quot;)">'+
  '<div class="reelTitle"><strong>观潮台</strong><small>第 '+(d.area+1)+' 境　 ·　 '+(d.secret?'镜海':seas[d.area].name)+'</small>'+btn('close','返回　×','filmClose')+'</div>'+
  '<div class="bill">'+choose('hero',h,h.title,face(hero),options(heroes,hero))+ '<span class="crossFilm">交锋</span>'+choose('foe',d,d.rank,monster(foe),options(foes,foe))+'</div>'+
  '<div class="practiceDeck" data-hero="'+hero+'" data-foe="'+foe+'">'+backdrop(d.secret?24:d.area)+'<div class="u-1">'+crew(hero)+'</div><div class="u0">'+monster(foe)+'</div></div>'+
  '<div class="reelBottom"><div class="filmActions">'+[2,3,4,5,6,0,1,7].map(i=>btn('filmAct:'+i,group[i],i===mode?'on':'',false,i===5?S.ultimates[hero].name:i===4?h.skill:group[i])).join('')+'</div>'+
  '<div class="filmBar">'+btn('filmPlay','暂停','filmPlay')+'<input class="filmTime" type="range" min="0" max="1000" step="1" value="0" aria-label="拖动查看招式动作"><output class="filmWord">入场</output>'+
  btn('filmRate',rate===1?'常速':'慢放','filmRate')+btn('filmLoop',cycle?'连演':'单招','filmLoop')+'</div></div></article></div>'
}
const filmModes=[2,0,3,1,4,6,5];
function launchReel(position=0,paused=false){
 const el=$('.seaReel'),state=reel;
 if(!state||modal!=='seaShow'||!el)return;
 clearTimeout(state.wait);S.motion.stop();S.motion.breathing.leave();state.player=null;
 const key=++state.key,valid=()=>state===reel&&state.key===key&&el.isConnected&&modal==='seaShow'&&dlg.open;
 const play=$('.filmPlay'),label=$('.filmWord'),bar=$('.filmTime');
 const tag=()=>{if(valid())play.textContent=state.paused?'播放':'暂停'};
 state.position=position;state.paused=paused;tag();
 bar.value=position*1000;label.textContent='入场';
 for(const b of el.querySelectorAll('.filmActions button'))b.classList.toggle('on',b.dataset.a==='filmAct:'+state.mode);
 const current=()=>state.position;
 function next(){
  if(!state.cycle){state.paused=true;tag();return}
  state.wait=setTimeout(()=>{
   if(!valid()||state.paused)return;
   if(state.mode!==7)state.mode=filmModes[(filmModes.indexOf(state.mode)+1)%filmModes.length];launchReel()
  },260)
 }
 const update=(t,finished)=>{
  if(!valid())return;
  state.position=t;bar.value=Math.round(t*1000);
  const phase=state.mode===7?(t<.38?'起势':t<.68?'回身':'调息'):t<.13?'起势':t<.39?'蓄力':t<.57?state.mode===3?'格挡':state.mode===6?'招架':'出手':t<.77?state.mode===6?'反击':'余势':'收招';
  if(label.textContent!==phase)label.textContent=phase;
  if(finished)next()
 };
 if(state.mode===7){
  state.player=S.motion.breathing.theater({update,rate:state.rate,paused:state.paused,position});
  if(!state.player){label.textContent='已停止';state.paused=true;tag()}
  return
 }
 const loading=S.motion.warmFilm(A,state.hero,[{id:state.foe,hp:1}]);
 Promise.race([Promise.all(loading),new Promise(resolve=>setTimeout(resolve,1350))]).then(()=>{
  if(!valid())return;
  state.player=S.motion.preview(main,A,state.hero,state.foe,state.mode,{update,rate:state.rate,paused:state.paused,position:current()});
  if(!state.player){state.paused=true;label.textContent='已停止';tag()}
 })
}
function clearReel(){
 if(reel){clearTimeout(reel.wait);reel.key++;reel=null;S.motion.stop()}
}
function reelCommand(a,i,k,j){
 if(a==='onDeck'){
  const el=$('.practiceDeck');
  if(!bk.options.fx||S.motion.reduced()){tell('请先开启动效，并检查系统的减少动态效果选项');return}
  reel={from:modal,hero:el?+el.dataset.hero:20,foe:modal==='beast'&&el?+el.dataset.foe:240,
   rate:1,cycle:true,mode:7,position:0,key:0,paused:false};
  modal='seaShow';render();return
 }
 if(!reel||modal!=='seaShow')return;
 const q=reel;
 if(a==='browse'){
  const n=k==='hero'?heroes.length:foes.length;
  q[k]=(q[k]+j+n)%n;render()
 }else if(a==='filmAct'){
  q.mode=i;launchReel()
 }else if(a==='filmRate'){
  q.rate=q.rate===1?.55:1;$('.filmRate').textContent=q.rate===1?'常速':'慢放';
  if(q.player)q.player.rate(q.rate)
 }else if(a==='filmLoop'){
  q.cycle=!q.cycle;$('.filmLoop').textContent=q.cycle?'连演':'单招';
  if(!q.cycle&&q.position>=1){clearTimeout(q.wait);q.paused=true;$('.filmPlay').textContent='播放'}
  else if(q.cycle&&q.paused)launchReel(q.position===1?0:q.position)
 }else if(a==='filmPlay'){
  clearTimeout(q.wait);q.paused=!q.paused;
  if(!q.paused&&q.position===1)return launchReel();
  $('.filmPlay').textContent=q.paused?'播放':'暂停';
  if(q.player)q.player.pause(q.paused);
  else if(!q.paused)launchReel(q.position)
 }
}
root.addEventListener('input',e=>{
 if(!reel||modal!=='seaShow'||!e.target.matches('.filmTime'))return;
 clearTimeout(reel.wait);reel.paused=true;reel.position=e.target.valueAsNumber/1000;
 $('.filmPlay').textContent='播放';
 reel.player?.seek(reel.position)
});
root.addEventListener('change',e=>{
 const k=e.target.dataset.film;
 if(!reel||modal!=='seaShow'||!['hero','foe'].includes(k))return;
 reel[k]=+e.target.value;render()
});
let resizeFilm;
function resetFilm(){
 clearTimeout(resizeFilm);
 if(reel&&modal==='seaShow'&&dlg.open&&!document.hidden){
  const q=reel;resizeFilm=setTimeout(()=>{if(q===reel&&!S.motion.reduced())launchReel(q.position,q.paused)},100)
 }
}
addEventListener('resize',resetFilm,{passive:true});
document.addEventListener('visibilitychange',resetFilm);
window.matchMedia?.('(prefers-reduced-motion: reduce)')?.addEventListener?.('change',resetFilm);
window.Motion136?.onClear?.(reason=>{if(reason==='prefs')resetFilm()});
function audition(hero,id,pilot){
 const foe=foes[id],picture=foe.sigil?.art??id;
 const family=pilot?[]:foes.filter(f=>(f.sigil?.art??f.id)===picture);
 const other=family.length>1?family[(1+family.indexOf(foe))%family.length]:null;
 const style=pilot?heroes[hero].skill:foe.sigil?.title||foe.rank;
 const action=(n,name)=>btn('take:'+n,name,'',!bk.options.fx||S.motion.reduced());
 return '<div class="practiceDeck" data-hero="'+hero+'" data-foe="'+id+'" style="--view:url(&quot;'+A+'art/sea'+foe.area+'.webp&quot;)"><div class="u-1">'+crew(hero)+'</div><div class="u0">'+monster(id)+'</div></div>'+
 '<div class="takeButtons">'+(pilot?action(2,'攻击')+action(3,'格挡')+action(4,'施法 · '+style)+action(5,'绝技 · '+S.ultimates[hero].name):action(0,'看攻击')+action(1,'看招式')+(other?btn('compare:'+other.id,'同源 · '+other.name+' ›'):''))+btn('onDeck','观潮台　›','enterReel',!bk.options.fx||S.motion.reduced())+'</div>'+
 (!bk.options.fx||S.motion.reduced()?'<small>动效已关闭，开启游戏动画并关闭系统减少动态效果后可观招。</small>':'')
}
function beastPage(d){
 const moves=d.moves.map((a,i)=>'<p><b>第 '+(i+1)+' 式</b>　'+[a.attack?S.hitWords(a.attack,a.hits):'',a.guard?'获得 '+a.guard+' 甲':'',S.moveExplain(a)].filter(Boolean).join('　')+'</p>').join('');
 return box(d.name,'<div class="omenPage previewPage"><div class="omenHero" style="--land:url(&quot;'+A+'art/sea'+d.area+'.webp&quot;)">'+monster(d.id)+
  '<div><small>'+(d.secret?'镜海':seas[d.area].name)+' · '+d.rank+' · 基础生命 '+d.hp+'</small><h3>'+d.name+'</h3></div></div>'+
  audition(cfg.hero,d.id,false)+sealWords(d)+artNote(magic.arts[d.artId])+(d.phase?'<p>'+d.phase+'</p>':'')+'<small>这里列出基础招式。实战会计入难度、航程和临时状态。</small>'+moves+'</div>'+row(btn('close','‹ 返回敌谱','prime')),'smallbox practiceModal')
}
const monster=(id,pose=0,seal)=>(foes[id]?.sigil?sigilPortrait(id,seal):id===240?'<i class="art sprite regent" style="background-image:url(&quot;'+A+'art/regent'+pose+'.webp&quot;)"></i>':art('foe'+Math.floor(id/4),id%4,2,'sprite')).replace('<i ','<i data-cast="e'+id+'" ');
const customs=[null,null];
const companion=(i,attack=false)=>customs[i]?'<i class="mate custom" style="background-image:url('+customs[i]+')"></i>':'<i data-cast="m'+i+'" class="mate m'+i+(attack?' shot':'')+'" aria-hidden="true"></i>';
const pair=(i,active=false)=>'<span class="mateBox">'+companion(i,active)+'</span>';
let owner,bk,r,view='home',modal='',tab='cards',query='',page=0,filter=-1,focused=null,selected=-1,craft='',ix=-1,iy=-1,chartPage=0,toastTimer,lock=false,voice,booted=false;
const cfg={supply:0,school:-1,mode:0,diff:0,hero:0,sail:0,trial:0,memoryMode:0,memoryId:0,seed:0};
const seed=()=>Math.floor(Math.random()*899999)+100000;
const key='shanhai_standalone_v1';
if(!standalone)window.Credit89?.watch?.('sea',()=>{
 if(!dlg.open||view!=='run'||!r||dock.spectator())return null;
 return owner===PROFILE&&r.screen!=='result'&&!['trade','settings','help','guide','history','confirm','abandon','partners','charts','rules','log'].includes(modal)?'sea':''
});
function tell(msg){const el=$('#toast');el.textContent=msg;el.classList.add('shown');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('shown'),2600)}
let account=null,saveWarning='';
function writable(){return standalone||!!account?.active()}
function save(request=null){
 saveWarning='';
 try{
  if(!writable())throw Error('账号或存档已切换，请刷新后继续。');
  if(!standalone)return account.write(bk,request);
  localStorage.setItem(key,JSON.stringify(bk));return true
 }catch(err){
  saveWarning=err?.message&&/[\u4e00-\u9fa5]/.test(err.message)&&err.message.length<70?err.message:'存档未能写入，请检查可用空间。';
  tell(saveWarning);return false
 }
}
if(!standalone)window.addEventListener('storage',e=>{if(dlg.open)account?.changed(e)});
function open(){
 if(dlg.open)return;
 owner=standalone?null:PROFILE;let stored;
 account=standalone?null:S.trade.bind(owner);saveWarning='';
 try{stored=standalone?JSON.parse(localStorage.getItem(key)):structuredClone(owner.shanhai)}catch{}
 dock.reset();watch.reset();exchange.reset();cfg.supply=0;cfg.sail=0;delete cfg.flagName;
 bk=S.upgradeBook(stored);r=bk.run;historySteps=[];labPicking=false;
 cfg.seed=seed();cfg.hero=r?.hero||0;cfg.diff=r&&![3,4].includes(r.mode)?r.diff:0;cfg.memoryMode=0;cfg.memoryId=0;cfg.school=-1;view='home';modal='';selected=-1;
 if(!standalone&&typeof ALL_HEROES!=='undefined'){
  const h=ALL_HEROES.find(x=>x.id===owner.showcaseHeroId&&owner.unlockedIds.includes(x.id));
  if(h){cfg.sail=Math.abs(+h.id||0)%6;cfg.flagName=h.n}
 }
 dlg.showModal();render();booted=true;
 // WebView may synchronously start the audio device. Keep that off the first attack.
 (window.Motion136?.until||setTimeout)(()=>{
  if(!dlg.open||voice||!bk?.options.sound||window.__WSS_MUTE===true)return;
  try{voice=typeof audioCtx!=='undefined'&&audioCtx?.state==='running'?audioCtx:new AudioContext()}catch{}
 })
}
function launch(){
 if(!writable())return tell('账号状态有变化，请退出并重进。');
 const receipt=bk.memories[cfg.memoryId];
 const old=bk.run,seen=structuredClone(bk.seen);
 r=bk.run=S.chronicle.begin({...cfg,supply:exchange.start(),memory:cfg.memoryMode?receipt?.list:null});
 S.record(bk,r);
 if(!save()){r=bk.run=old;bk.seen=seen;modal='';render();return}
 view='run';selected=-1;modal='';render()
}
function tone(kind){
 if(!bk.options.sound||window.__WSS_MUTE===true)return;
 try{
  if(!voice||voice.state==='closed')voice=new AudioContext();if(voice.state==='suspended')voice.resume();
  const t=voice.currentTime,o=voice.createOscillator(),g=voice.createGain(),h=kind==='attack',big=kind==='win';
  o.type=h?'triangle':'sine';o.frequency.setValueAtTime(h?350:big?390:490,t);o.frequency.exponentialRampToValueAtTime(h?55:big?840:350,t+(big?.26:.08));
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(h?.08:.035,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+(big?.45:.14));o.connect(g).connect(voice.destination);o.start(t);o.stop(t+.5)
 }catch{}
}
const huntView=S.pursuitView({btn,box,row,tag,esc,monster});
const dock=S.dock({A,root,btn,tag,row,box,card,crew,monster,obj,pic,image,tell,esc,
 get run(){return r},get book(){return bk},get cfg(){return cfg},
 get view(){return view},get modal(){return modal},get open(){return dlg.open},
 seed,save,writable,render,command,
 delivery:entry=>entry.delivery?exchange.receipt(entry.delivery):'',huntResult:h=>huntView.result(h),
 panel(name){modal=name;render()},
 daily(){r=bk.run;view='setup';modal='';cfg.mode=3;render()},
 setup(p){r=bk.run;Object.assign(cfg,{supply:0},p);view='setup';modal='';render()},
 enter(state,name){r=state;view='run';modal=name;selected=-1;render()},
 restore(){r=bk.run;view='home';modal='';selected=-1;render()},
 returnTo(state,location,name){r=state;view=location;modal=name;selected=-1;render()}
});
const watch=S.seaWatch({root,row,btn,box,esc,tag,pic,monster,crew,image,art,meter,tell,save,tone,writable,effects:enemyEffects,
 statusWords:()=>statusWords,get book(){return bk},active:()=>view==='fort'&&dlg.open,
 draw(popup){view='fort';modal=popup?'fort':'';selected=-1;render()},
 leave(lab){view='home';r=bk.run;modal=lab?'lab':'';selected=-1;render()}
});
const exchange=S.tradeView({btn,box,row,tag,esc,crew,card,obj,save,render,tell,
 get account(){return account},get cfg(){return cfg},get reason(){return saveWarning},get book(){return bk},
 get run(){return r},get modal(){return modal},get view(){return view},
 spectator:()=>dock.spectator()||!!dock.film,panel(name){modal=name;render()}
});
function command(a,i,j,from){
 if(!dock.actionGuard(a,i,j,from))return;
 if(!writable()){tell('账号状态有变化，请退出并重进。');return}
 const old=r.b,screen=r.screen,problem=dock.tasks.before(r,a,i,j);
 const snapshot=r.practice&&a!=='target'?structuredClone(r):null;
 const rollback=a==='ending'&&r.screen==='ending'&&!r.testBranch&&!r.practice&&!r.charter?structuredClone(bk):null;
 const actionFX=bk.options.fx&&old&&S.motion?S.motion.before(main,r,a,i,j):null;
 if(!S.act(r,a,i,j)){tell('当前条件不满足');return}
 if(problem&&dock.tasks.accepted(r,problem)){selected=-1;return}
 if(snapshot){historySteps.push(snapshot);if(historySteps.length>48)historySteps.shift()}
 if(a==='target'||a==='equip'||a==='left'){
  if(a==='left'){selected=0;modal=''}
  if(a==='equip')modal='bag';
  if(!r.practice&&!r.testBranch)save();render();dock.after(r,a,i,j);return
 }
 if(a!=='discard'&&!(a==='hunt'&&modal==='hunt'&&r.screen==='map')&&!(from!=null&&modal==='dock'&&['crew','connect'].includes(dock.activePane)&&r.screen!=='result'))modal='';
 const paid=S.record(bk,r);
 if(!r.practice&&!r.testBranch){
  const ok=save(!standalone&&paid?{type:'win',run:r}:null);
  if(!ok&&rollback){
   const slot=r===bk.dailyVoyage?'dailyVoyage':'run';
   bk=rollback;r=bk[slot];modal='';selected=-1;render();
   return tell('结算未完成，未发奖。'+saveWarning)
  }
 }
 selected=-1;render();dock.after(r,a,i,j);
 if(a==='go'){
  const h=r.hunt,flag=h&&h.results.at(-1)?.row===r.route.length-1?h.last:'';
  if(flag||r.litNote)tell([flag,r.litNote].filter(Boolean).join('　'))
 }
 if(a==='pin'&&r.pin)$('#toast').textContent='已标记第 '+(r.pin[0]+1)+' 站。';
 if(r.screen==='fight'&&old&&bk.options.fx&&!S.motion?.reduced())animate(old.fx,a==='aim'?'play':a);
 if(actionFX){quietUntil=performance.now()+560;S.motion.run(main,A,actionFX,old.fx,r.screen==='loot')}
 if(screen==='fight'&&r.screen==='loot')tone('win');else tone(a==='play'||a==='aim'||a==='assist'?'attack':'tap')
}
const cardWords=(c,full=false)=>S.desc(c,full,view==='run'?r:null);
function card(c,action='',cl='',price=null){
 const d=cards[c.id],body='<span class="artwork">'+pic(c.id)+(c.link?pic(c.link.id):'')+'</span><em>'+ (d.bane?'净1':d.type==='劫'?'禁':price??S.cost(c))+'</em><small>'+d.type+'</small><strong>'+esc(S.label(c))+'</strong><span class="desc">'+cardWords(c)+'</span>';
 const cls='card sea-drag-card t'+d.type+' '+(d.bane?'cursed ':'')+cl+(c.up?' plus':'')+(c.link?' merged':'')+(d.rarity==='传说'?' rare':d.rarity==='珍奇'?' precious':'')+(cardWords(c).length>29?' long':'');
 return action?btn(action,body,cls,false,S.label(c)+'　'+cardWords(c,true)):'<div class="'+cls+'" data-ink-note="'+esc(cardWords(c,true))+'">'+body+'</div>'
}
function relicBox(id,action='',suffix=''){
 const d=relics[id];return btn(action,obj(id)+'<b>'+d.name+'</b><span>'+d.desc+'</span>'+suffix,'treasure',!action)
}
function nav(){
 if(view==='run'&&(dock.film||r?.testBranch))return dock.playbackBar();
 if(view==='run'&&r?.practice)return '<header class="testHeader"><div class="row">'+btn('labQuit','‹ 试招台','brand')+tag('演练 · '+S.windName(r),'aqua')+tag('罗盘 '+r.compass)+'</div><div class="row">'+btn('labUndo','撤步 '+historySteps.length,'',!historySteps.length)+btn('labBegin','重开')+btn('deck','牌组')+btn('bag','行囊')+btn('log','战报')+'</div></header>';
 return '<header><div class="row">'+btn('home','‹ 山海劫','brand')+(view==='run'?'<span class="metrics"><b class="hp">♥ '+r.hp+'/'+r.max+'</b><b class="gold">钱 '+r.gold+'</b><b class="aqua">罗盘 '+r.compass+'</b></span>':'')+'</div><div class="row">'+(view==='run'?btn('deck','牌组 '+r.deck.length)+btn('bag','行囊')+btn('log','战报'):'')+(view==='run'&&r?.fleet?dock.crewButton(r):btn('help','玩法'))+(dock.guest?'':btn('settings','设置'))+btn('exit',standalone?'主页':'大厅','exit')+'</div></header>'
}
function home(){
 const resume=r&&r.screen!=='result';
 return '<section class="home"><div class="masthead"><span class="insignia">'+(dock.badge()||'万界狂想曲　·　千帆卷')+'</span><h1>山海劫<i>千<br>帆</i></h1><div class="line"><i></i> 以牌为舟　以身改命 <i></i></div><div class="homebuttons">'+(resume?btn('resume','继续航行　›<small>'+(r.surge?'咒潮 · ':r.gale?'破印 · ':'旧航 · ')+heroes[r.hero].name+' · '+modes[r.mode][0]+' · 第 '+(r.act+1)+' 章</small>','prime resume'):'')+btn('new',resume?'另启新航 · 破印':'启程 · 破印　›',resume?'':'prime')+row(btn('daily','今日同航'),btn('fort:open','镇海司'+(bk.postage?'<i class="dotLive"></i>':''),'watchBtn'),btn('trials','百劫令 '+bk.seen.trials.length+'/100'))+dock.menu()+row(btn('lab','试招台','labLink'),btn('archive','图鉴'),btn('honors','功簿'),btn('history','航海志'))+'</div></div><div class="topright">'+(standalone?'':btn('trade:plan','通商行','tradeBtn tradeGate'))+btn('onDeck','观潮台','filmEnter',false,'自由搭配船长与敌人，慢放观招')+btn('help','玩法')+btn('settings','设置')+(standalone?'':btn('exit','返回大厅'))+'</div><div class="homefoot">已渡 '+bk.seen.seas.length+' / 24 境　 ·　 结局 '+bk.seen.ends.length+' / '+S.endings.length+'　 ·　 最佳 '+bk.best+'</div></section>'
}
function setup(){
 const daily=cfg.mode===3,trial=cfg.mode===4?trials[cfg.trial]:null;
 const hero=daily?S.pilotDay(S.today()):cfg.hero,h=heroes[hero],diff=daily?3:trial?.diff??cfg.diff,ladder=trial?S.galeWinds:winds;
 return '<section class="setup scroll"><div class="leader"><div class="heroart">'+btn('perform:'+hero,face(hero)+crew(hero)+'<span>观招 ›</span>','sitting')+'</div><div>'+head(h.title+'　·　生命 '+h.hp,h.name,'「'+h.line+'」')+'<p><b>'+h.skill+'　</b>'+h.passive+'</p><small>'+h.tip+'</small><div class="heroThread"><b>家书 · '+S.stories[hero][0]+'</b><small>'+S.hint[S.letterId(hero)]+'</small></div></div></div><div class="panel helm">'+
 '<div class="choices">'+heroes.map((v,i)=>btn('hero:'+i,face(i)+'<span>'+v.name+'</span>',hero===i?'on':'',daily)).join('')+'</div>'+
 '<div class="tabs">'+modes.map((v,i)=>btn('mode:'+i,v[0],cfg.mode===i?'on':'')).join('')+'</div><p>'+modes[cfg.mode][2]+'</p>'+
 (trial?btn('trials','第 '+(trial.id+1)+' 令 · '+trial.name+'　更换 ›')+'<p>'+trial.goal+'并击败首领。'+trial.rules.map(k=>S.rules[k][1]).join('')+'</p>':'')+
 (daily?'<p>'+S.today()+'　海况 · '+S.rules[S.today()%16][1]+`</p>`+btn('dock:journal:board','查看同图榜 ›'):'')+
 '<div class="windBlock"><div class="windHeader"><b>难度　'+(diff+1)+' / 10　'+winds[diff][0]+'</b><span>'+(trial||daily?'本航固定难度':'亮印代表此人已通关')+'</span></div><div class="windLadder">'+
 ladder.map((w,i)=>btn('wind:'+i,'<em>'+String(i+1).padStart(2,'0')+'</em>'+w[0]+(bk.seen.seals.includes(hero*10+i)?'<i>◆</i>':''),(i===diff?'on ':'')+'wind'+i,!!trial||daily,'第 '+(i+1)+' 阶 '+w[0]+' · '+w[1]).replace('<button ','<button aria-pressed="'+(i===diff)+'" ')).join('')+
 '</div><small>'+ladder[diff][1]+(trial?' 百劫令采用固定破印规则。':' '+magic.describe({diff}))+'</small><small class="omenGuide">异禀　'+S.omens.explain(diff)+'</small></div>'+
 (!daily&&!trial?'<div class="field"><label>航海图号 <input id="seed" type="number" min="1" max="4294967295" value="'+cfg.seed+'"></label>'+btn('reroll','换图')+btn('sail','船旗 · '+S.flags[cfg.sail][0]+' ›')+'</div><small>'+(cfg.flagName?'展将「'+esc(cfg.flagName)+'」推荐旗可改选。':'')+S.flags[cfg.sail][1]+'</small>'+
 '<div class="tabs school">'+btn('school:-1','本领起手',cfg.school<0?'on':'')+S.paths[hero].map((v,i)=>btn('school:'+i,v,cfg.school===i?'on':'')).join('')+'</div>'+
 (bk.memories.length?btn('memory','前尘 · '+['不携带','继承连招','挑战旧我'][cfg.memoryMode]+' ›','wide'):''):'')+
  exchange.launcher()+
 '<div class="duet">'+pair(0)+pair(1)+'<div><b>岚雀与白鹭</b><small>每轮花气打不同类牌，最多积 2 点。3 点支援，6 点合击。</small></div>'+btn('partners','同行谱')+'</div>'+
 row(btn('startDeck','初始牌组'),!daily&&!trial?btn('dock:setupFrom','自定航程'):'',btn('begin','解缆出海　›','prime'))+'</div></section>'
}
function center(title,sub,content,over='第 '+(r.act+1)+' 章　·　'+seas[r.sea].name,cls=''){
 return '<section class="scroll center '+cls+'"><div class="window">'+head(over,title,sub)+content+'</div></section>'
}
function areas(){
 return center('择海而行','海况、航线和镇海首领由本局图号决定。','<div class="areas">'+r.areas.map(k=>{
  const v=seas[k],m=S.forecast(r,k),boss=foes[m.boss];
  return btn('do:area:'+k,'<div style="background-image:url(&quot;'+A+'art/sea'+k+'.webp&quot;)"><em>'+S.forms[m.form][0]+' · '+m.count+' 站</em></div><strong>'+v.name+'</strong><p>'+v.climate+' · '+v.rule+'</p><small>镇海　'+boss.name+'</small>','area',false,boss.phase)
 }).join('')+'</div>','第 '+(r.act+1)+' 章　/　'+modes[r.mode][1]+'　 图号 '+r.seed)
}
const nodeIdx=kind=>Object.keys(S.nodes).indexOf(kind);
function challenge(){
 if(r.mode!==4)return '';
 const t=trials[r.trial];return '<p class="trial">'+t.name+' · '+t.goal+'　'+Math.min(t.n,t.stat==='variety'?r.seen.chants.length:r.stat[t.stat])+'/'+t.n+'</p>'
}
const skyName=v=>S.weather[v.sky]?.[0]||'平静';
function vowText(){return r.vow?'<p class="vow"><b>悬赏 · '+S.bounties[r.vow.id][0]+'</b>　'+S.bounties[r.vow.id][1]+'</p>':''}
function islandForest(style,N){
 const c=S.branch(style,87),ink=['#447d72','#7b956a','#788659','#548987','#6fc1a0','#da9153','#5a9085','#a7c9aa'][r.sea%8];
 let str='<defs><g id="cedar"><path d="M0 4V-24" stroke="#9e9663" stroke-width="2"/><path d="M0 -32l-6 13 3 -1 -6 9 4 -2 -7 10 10 -2 11 2 -5 -9 5 1 -6 -9 3 1Z" fill="'+ink+'" stroke="#173f3b" stroke-width=".65"/></g>'+
 '<g id="surf"><path d="M-18 2Q-10 3 0 -2Q8 2 18 0M-8 5Q-3 4 0 2Q5 4 11 3" stroke="#8dd9df" stroke-width="1.2" fill="none"/></g></defs>';
 for(let i=0;i<5*N;i++){
  const x=S.int(c,900),y=S.int(c,N*100),scale=S.random(c)*.75+.35;
  str+='<use href="#surf" opacity=".18" transform="translate('+x+' '+y+') scale('+scale.toFixed(2)+')"/>'
 }
 for(let i=0;i<N+3;i++){
  const x=S.int(c,900),y=S.int(c,N*100),width=S.roll(c,45,123),d=S.roll(c,14,34),num=r.chart?.form===2?S.roll(c,6,12):S.roll(c,2,7);
  let coast='';
  for(let j=0;j<17;j++){
   const t=2*Math.PI*j/17,ratio=.8+S.random(c)*.4;
   coast+=(j?'L':'M')+Math.round(width*Math.cos(t)*ratio)+' '+Math.round(d*Math.sin(t)*ratio)
  }
  str+='<g transform="translate('+x+' '+y+')" opacity=".64"><path d="'+coast+'Z" stroke="#578979" fill="#1c494a" stroke-width="3"/><path d="'+coast+'Z" stroke="#6a9e84" fill="none" stroke-width="1" transform="scale(1.14 1.18)"/>';
  for(let k=0;k<num;k++)str+='<use href="#cedar" transform="translate('+S.roll(c,-width*.64|0,width*.64|0)+' '+S.roll(c,-d+3,d-5)+') scale('+(S.random(c)*.72+.61).toFixed(2)+')"/>';
  str+='</g>'
 }
 return '<svg class="groves" viewBox="0 0 900 '+(100*N)+'" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+str+'</svg>'
}
function relayList(){
 const pairs=r.chart?.pairs;if(!pairs?.length)return '';
 return '<div class="starLog"><b>星路　·　同字两站连成</b>'+pairs.map(v=>{
  const [name,title,rule]=S.beacons[v.id],taken=r.route[v.from[0]]===v.from[1],past=r.route.length>v.from[0];
  const lost=!v.lit&&((past&&!taken)||r.route.length>v.to[0]||(r.screen==='map'&&!S.trace(r,...(taken?v.to:v.from))));
  return '<p class="'+(lost?'abandoned':v.lit?'collected':'')+'"><b>'+name+'</b>　'+title+'　'+(v.lit?'已点亮':lost?'已错过':(taken?'已取':(v.from[0]+1)+' 站')+' → '+(v.to[0]+1)+' 站')+'<small>'+rule+'</small></p>'
 }).join('')+'</div>'
}
function chartNote(){
 const {roots,form,cross}=r.chart||{};
 if(form===2&&roots)return roots+' 片独立树林，倒数第二站才会合流。';
 if(form===1&&cross!=null)return '神木的枝条在第 '+(cross+1)+' 站前各自生长。';
 if(form===3&&cross!=null)return '第 '+(cross+1)+' 站是必经峡口，之后重新分流。';
 if(form===4&&cross!=null)return '双岸分流，过第 '+(cross+1)+' 站有桥横渡。';
 return S.forms[form]?.[1]||'本章保留原有航线。'
}
function pointRoute(j,i){
 if(!r||r.screen!=='map'||view!=='run')return;
 const board=$('.atlasMap');if(!board)return;
 const marked=j!=null&&S.trace(r,j,i);
 board.classList.toggle('isCharted',!!marked);
 const label=board.querySelector('.routeLabel');
 if(label)label.textContent=marked?'经 '+(j+1)+' 站 · '+marked.count+' 条':'';
 if(!marked)return;
 for(const el of board.querySelectorAll('[data-xy]')){
  const [y,k,to]=el.dataset.xy.split('-').map(Number);
  el.classList.toggle('onPath',!!marked.reach[y][k]&&(to==null||!!marked.reach[y+1]?.[to]));
  el.classList.toggle('aimedPort',y===j&&k===i)
 }
}
const mapDot=t=>t?.closest?.('button.port[data-xy]');
function previewPath(t){
 const el=mapDot(t);if(!el||modal)return;
 pointRoute(...el.dataset.xy.split('-').map(Number))
}
function restorePath(e){
 if(mapDot(e.target)&&!mapDot(e.relatedTarget))pointRoute(...(r?.pin||[]))
}
root.addEventListener('pointerover',e=>{if(e.pointerType==='mouse'&&!e.buttons&&mapDot(e.target)!==mapDot(e.relatedTarget))previewPath(e.target)});
root.addEventListener('pointerout',restorePath);
root.addEventListener('focusin',e=>{if(e.target.matches?.(':focus-visible'))previewPath(e.target)});
root.addEventListener('focusout',restorePath);
function map(){
 const sea=seas[r.sea],y=r.row,n=r.map.length,fmt=r.chart?S.forms[r.chart.form]:['旧航图','本章保留原有航线。'];
 const boss=foes[r.map.at(-1)[0].team[0]],paths=S.routes(r),left=paths[y].reduce((t,v,i)=>t+(S.reachable(r,i)?v:0),0);
 const geo=S.branch(r.chart?.style||r.seed,94),live=S.wayCounts(r);
 const xy=r.map.map((line,j)=>line.map((v,i)=>[Math.round(1000*(i+.5+(line.length===1?0:(S.random(geo)-.5)*(line.length===5?.14:.26)))/line.length),50+j*100]));
 let lines='',grid='';
 for(const [j,line] of r.map.entries()){
  const past=j<y,present=j===y;
  const ports=line.map((v,i)=>{
   const reach=present&&S.reachable(r,i),passed=past&&r.route[j]===i,[x,sy]=xy[j][i];
   for(const k of S.exits(r,j,i)){
    const [dx,dy]=xy[j+1][k],pass=j<y-1&&r.route[j]===i&&r.route[j+1]===k,now=j===y-1&&r.route[j]===i;
    const bend=(i+k)%2?13:-13;
    lines+='<path data-xy="'+j+'-'+i+'-'+k+'" d="M'+x+' '+sy+' C'+(x+bend)+' '+(sy+52)+' '+(dx-bend)+' '+(dy-52)+' '+dx+' '+dy+'" class="'+(pass?'done':now?'next':reach?'ahead':'')+'"/>'
   }
   const desc=S.nodes[v.kind],caption=(j+1)+' · '+desc[0]+'　'+desc[1]+huntView.badge(r,j,i,true)+(v.team.length?'　'+v.team.map(id=>foes[id].name).join('、')+' · '+skyName(v):'');
   const icon=v.kind==='rift'?92:v.kind==='contract'?95:80+nodeIdx(v.kind);
   const label=v.kind==='boss'?boss.name:desc[0],pair=S.beaconAt(r,j,i);
   const rune=pair?'<em class="constellation hue'+pair.id+(pair.lit?' ignited':'')+'">'+S.beacons[pair.id][0]+'</em>':'';
   return btn('port:'+j+':'+i,obj(icon)+'<span>'+(v.hunter!=null?'宿敌':label)+'</span>'+rune+huntView.badge(r,j,i)+(v.sky>=0?'<i class="weatherPip"></i>':''),
    'port '+(reach?'reach ':'')+(passed?'passed ':'')+(!passed&&!live[j][i]?'ghostPort ':'')+v.kind,false,caption+(pair?' · 星路 '+S.beacons[pair.id][1]:'')+(live[j][i]?'':' · 已过或此路不通'))
    .replace('<button ','<button data-xy="'+j+'-'+i+'" style="left:'+x/10+'%" ')
  }).join('');
  grid+='<div class="trailRow '+(present?'here ':'')+(past?'traveled ':'')+'w'+line.length+'"><b>'+String(j+1).padStart(2,'0')+'</b><div class="waypoints">'+ports+'</div>'+
  (line.length>1?btn('do:rotate:'+j,'↻','rotate',past||!r.compass,'花 1 罗盘，轮换第 '+(j+1)+' 站内容'):'<i></i>')+'</div>'
 }
 const count=left>999?left.toLocaleString('zh-CN'):left;
 return '<section class="voyageChart"><aside class="logbook scroll">'+head(modes[r.mode][0]+'　·　第 '+(r.act+1)+' 章 / '+modes[r.mode][1],sea.name)+
 '<div class="geoName">'+fmt[0]+'　<b>'+count+'</b> 条余路</div><small>'+chartNote()+'</small>'+
 '<p><b>'+sea.climate+'</b>　'+sea.rule+'</p>'+challenge()+vowText()+
 '<div class="bossLine">'+monster(boss.id)+'<div><small>本海镇守</small><strong>'+boss.name+'</strong><small>'+boss.phase+'</small></div></div>'+
 '<p class="story">'+esc(r.banner||r.log.at(-1))+'</p><small class="guideSea">点远处站点可标路线。沿途连上两个相同的星路印，立即获得对应奖励。</small>'+
 '<div class="row">'+btn('bag','奇珍架 '+(r.equip?.length||0)+'/'+S.slots(r))+btn('rules','星路 '+(r.stat.lines||0)+' · 海况')+btn('archive','图鉴')+'</div></aside>'+
 '<article class="atlasMap" style="--land:url(&quot;'+A+'art/atlas'+(r.chart?.form||0)+'.webp&quot;)"><div class="mapKey"><span>第 <b>'+(y+1)+'</b> / '+n+' 站</span><span class="routeDefault">'+fmt[0]+' · '+count+' 条</span><span class="routeLabel"></span>'+(r.pin?btn('do:pin:-1','取消标记','unpin'):'<span>罗盘 <b>'+r.compass+'</b>　↻ 换位</span>')+'</div>'+
 huntView.strip(r)+
 '<div class="chartScroll scroll"><div class="trailMap" style="--rows:'+n+'">'+islandForest(r.chart?.style||r.seed,n)+
 '<svg class="links" viewBox="0 0 1000 '+(100*n)+'" preserveAspectRatio="none" aria-hidden="true">'+lines+'</svg>'+grid+'</div></div></article></section>'
}
function portInfo(){
 const [j,i]=focused,v=r.map[j][i],trace=S.trace(r,j,i),pair=S.beaconAt(r,j,i),pin=r.pin?.[0]===j&&r.pin?.[1]===i,active=r.row===j&&S.reachable(r,i),paths=S.routes(r),weather=S.weather[v.sky];
 const march=v.team.length?structuredClone(r):null;
 if(march){march.node=march.map[j][i];march.row=j;march.place=v.kind;S.combat(march,march.node.team,v.kind)}
 const data=v.team.map((id,k)=>{
  const d=foes[id],t=S.specimen({...r,row:j},id,v.kind,v.team.length,k,v.variation?.[k]),trait=S.traits[t.trait];
  const foe=march.b?.enemies[k],move=foe&&S.intent(march,foe);
  return '<div class="portFoe">'+monster(id)+'<div><strong>'+d.name+'</strong><small>'+d.rank+'　·　生命 '+t.max+'　·　攻修正 '+(t.edge>0?'+':'')+t.edge+'</small>'+
   sealWords(d)+(foe?artNow(march,foe):'')+'<small>起手预估 · '+(move?esc(move.text):'入场前被击破')+'</small>'+
   (trait?'<small><b>'+trait[0]+'</b>　'+trait[1]+'</small>':'')+(d.phase?'<small>'+d.phase+'</small>':'')+omenList(foe?.omens)+'</div></div>'
 }).join('');
 return box('第 '+(j+1)+' 站 · '+S.nodes[v.kind][0],
  huntView.hint(r,j,i)+
  (v.hunter!=null?'<div class="skyNotice">宿敌 · '+S.foes[v.hunter].name+'　已击退 '+(r.enemyTrail?.wins||0)+' 次</div>':'')+
  '<p>'+S.nodes[v.kind][1]+'</p>'+
  (v.kind==='contract'&&r.vow?'<p>已有悬赏，此站改领 18 钱与 1 罗盘。</p>':'')+
  (march?.b?.enemies.some(x=>x.omens)?'<small class="omenGuide">'+S.omens.caveat+'</small>':'')+
  (weather?'<p class="skyNotice"><b>'+weather[0]+'</b>　'+weather[1]+'</p>':'')+
  (v.kind==='event'?'<b>'+events[v.event].name+'</b>':v.kind==='shop'?tag('今日价格 '+(v.price||100)+'%'):'')+data+
  (pair?'<div class="starNotice"><b>星路 · '+S.beacons[pair.id][1]+'</b>　第 '+(pair.from[0]+1)+' 站 → '+(pair.to[0]+1)+' 站'+
  (pair.lit?'　已点亮':r.route.length>pair.from[0]?r.route[pair.from[0]]===pair.from[1]?'　已得前印':'　已错过前印':'　走过两印生效')+'<small>'+S.beacons[pair.id][2]+'</small></div>':'')+
  '<p>'+(trace?'经本站有 '+trace.count+' 条路线可达首领。':j<r.row?'已经驶过此站。':'现在的分支到不了此站。换位可把整排内容右移一格。')+'</p>'+
  row(btn('close','返回海图'),pin?btn('do:pin:-1','取消标记'):trace?btn('do:pin:'+j+':'+i,'标记路线'): ' ',active?btn('do:go:'+i,'前往　›','prime'):''),'smallbox')
}
const titleList=[
 ['榜上客','带赏金归港'],['渡隙人','穿过一次潮隙'],['无尘','三场战斗无伤'],['同心锻','本局合契两次'],
 ['十色音','触发八种船令'],['破镜人','化解旧影三次'],['山海行者','踏遍二十四海'],['长征客','渡过十二劫'],
 ['天劫掌舵','天劫难度至少四章'],['狩猎者','击破四支精英'],['独行','全程不求援'],['素心','全程不用药']
];
function milestones(){
 const seen=bk.seen;
 return box('远航功簿',row(tag('通关 '+bk.clears),tag('镇海 '+seen.bosses.length+'/'+foes.filter(d=>d.rank==='首领').length),tag('流派 '+seen.styles.length+'/'+heroes.length*4),tag('功名 '+seen.titles.length+'/12'),tag('难度印 '+seen.seals.length+'/'+heroes.length*10),tag('星路 '+seen.beacons.length+'/10'),tag('偷师 '+seen.lessons.length+'/12'))+
 '<p>每位领航人有四枚流派印和十枚难度印。用指定起手或难度通关即可点亮。功名也需通关，同一航次可以取得多项。</p><div class="honors">'+
 heroes.map((v,i)=>'<div>'+crew(i)+'<b>'+v.name+'</b><div>'+S.paths[i].map((name,j)=>tag(name,seen.styles.includes(i*4+j)?'lit':'')).join('')+'<br>'+winds.map(([name],j)=>tag(name,seen.seals.includes(i*10+j)?'lit':'')).join('')+'</div></div>').join('')+
 '</div><h3>十二式 · 拆招后偷师点亮</h3><div class="collection">'+S.techniques.map(([n,d],i)=>'<div class="entry">'+tag(seen.lessons.includes(i)?'已习得':'未习得',seen.lessons.includes(i)?'lit':'')+'<div><b>'+n+'</b><small>'+d+'</small></div></div>').join('')+'</div><h3>十二功名</h3><div class="collection">'+titleList.map(([n,d],i)=>'<div class="entry">'+tag(seen.titles.includes(i)?'已达成':'未达成',seen.titles.includes(i)?'lit':'')+'<div><b>'+n+'</b><small>'+d+'</small></div></div>').join('')+'</div>')
}
function gloss(c){
 const d=cardWords(c);
 return '<div class="gloss">'+Object.entries(S.keywords).filter(([k])=>d.includes(k)).map(([k,v])=>'<p><b>'+k+'</b>　'+v+'</p>').join('')+'</div>'
}
function inventory(){
 const active=r.equip||[],sum=S.slots(r);
 const chosen=r.relics.slice().sort((a,b)=>+S.owns(r,b)-S.owns(r,a));
 return box('随船行囊','<p>药品　'+r.bag.length+' / '+S.capacity(r)+'</p>'+row(...r.bag.map((id,i)=>btn('medicine:'+i,obj(64+id)+items[id].name)))+
 '<h3>奇珍架　'+active.length+' / '+sum+'　·　共 '+r.relics.length+' 件</h3>'+
 '<p>'+(r.b?'战斗中锁定奇珍，战后可更换。':'战斗奇珍装上后生效。第 5 和第 13 章各添 1 格。航务类奇珍不占格。')+'</p>'+
 '<div class="collection">'+chosen.map(id=>{
  const free=S.freeRelic(id),on=!!S.owns(r,id);
  return '<div class="entry '+(on?'worn':'')+'">'+obj(id)+'<div><b>'+relics[id].name+'</b><small>'+relics[id].desc+'</small>'+
  (free?tag('航务'):r.b?tag(on?'生效中':'未装备'):btn(on||active.length<sum?'do:equip:'+id:'replace:'+id,on?'卸下':active.length<sum?'装上':'替换…',on?'on':''))+'</div></div>'
 }).join('')+'</div>')
}
function badgeLine(b){
 const p=b.p,h=r.hero;
 let tags=[h===8||b.surged||b.fixed?(b.high?'涨潮':'退潮')+(b.fixed?' · 定潮':''):'',p.chip||h===9?'筹码 '+p.chip:'',p.debt?'欠据 '+p.debt:'',p.soldier||h===10?(b.front?'锋阵 ':'守阵 ')+p.soldier:'',h===11||p.butterfly?'梦蝶 '+p.butterfly:'',b.powers.length?'阵法 '+b.powers.length:''];
 if(h>=16){
  const tied=b.threadRound===b.turn&&b.enemies[b.threadMark];
  const cue=h===16?b.beatDone===b.turn?'已合拍':b.beatTurn===b.turn&&b.beatCost?'再付 '+b.beatCost+' 气':'同费连拍':
   h===17?!tied?'出术系线':!tied.hp?'线已断':(b.pulled?'已牵':'出御牵')+' · '+foes[tied.id].name:
   h===18?b.spearTurn===b.turn?'已穿云':p.armor?'重锋横扫':'重锋得甲':
   h===19?'炮弹 '+(b.powder||0)+' / 2':
   h===20?b.hookTurn!==b.turn?'出锋挂钩':b.reeled?'已收钩':'钩 · '+foes[b.enemies[b.hook].id].name:
   h===21?'旧影 '+(b.mirrorOpen===b.turn?b.reflected?'已映':b.oldGlass||'无':b.mirrorOpen===b.turn-1?b.glass:'无')+' · 新影 '+(b.mirrorOpen===b.turn?b.glass:'待出'):
   h===22?'潜流 '+(b.wake||0)+' / 3'+(b.submerged===b.turn?' · 已蓄':''):
   (b.folded?'收伞 · 出锋':'开伞 · 出御')+(b.rainTurn===b.turn?'（下轮）':'');
  tags.unshift(cue)
 }else if(h>=12){
  const current=b.songTurn===b.turn,seq=current?b.songChain:'',last=seq.slice(-1);
  const cue=h===12?(last==='御'?'接锋':'御 → 锋'):h===13?(last==='锋'?'再出锋':'锋 → 锋'):h===14?'缺 '+[...'锋御术'].filter(k=>!seq.includes(k)).join(''):(last==='术'?'接锋或御':'术起手');
  tags.unshift(heroes[h].skill+' · '+(current&&b.sung?'已触发':cue))
 }
 return tags.filter(Boolean).map(v=>tag(v,'special')).join('')
}
function playerInfo(){
 const b=r.b,p=b.p,h=heroes[r.hero];
 const active=Object.entries(statusWords).filter(([key])=>p[key]>0);
 return box(h.name+' · '+h.title,'<p>'+h.passive+'</p>'+meter(r.hp,r.max,p.armor)+row(badgeLine(b))+waters(b)+
 threadText()+(r.surge?novaNotes(r.hero):'')+'<p>当前'+(b.high?'涨潮':'退潮')+'，下轮'+(!!b.fixed===b.high?'涨潮':'退潮')+'。'+(b.front?'锋阵':'守阵')+'收势提供 '+p.soldier+(b.front?' 直伤。':' 甲。')+'</p>'+
 '<p>筹码 '+p.chip+'/7　欠据 '+p.debt+'　军卒 '+p.soldier+'/5　梦蝶 '+p.butterfly+'/6</p>'+
 '<div class="gloss">'+active.map(([key,name])=>'<p><b>'+name+' '+p[key]+'</b>　'+(S.keywords[name]||statusTips[key]||'')+'</p>').join('')+'</div>'+
 (b.powers.length?'<h3>已布阵法</h3>'+b.powers.map(z=>'<p><b>'+z.name+'</b>　'+z.desc+(z.ready>b.turn?'　· 本轮已触发':'')+'</p>').join(''):'')+
 (S.weather[b.sky]?'<h3>天候 · '+skyName(b)+'</h3><p>'+S.weather[b.sky][1]+'</p>':'')+vowText()+row(btn('bag','行囊'),btn('help','规则说明')),'smallbox')
}
const statusTips={str:'增加每张牌首段攻击，后续段衰减。',poison:'每轮收势穿甲扣血后减1。',parry:'本轮挨打时反击。',echo:'接下来的锋牌重复结算。',storm:'收势时全体直伤。',barrier:'每轮起手获得护甲。',blood:'每轮开始损血1并增加相应力量。',charge:'下轮多获得气力。',reserve:'下轮多抽牌。',focus:'下张锋牌首击增伤。',flow:'本战每轮多抽。',discount:'下一张牌减少气力消耗。',ice:'下一张锋牌额外费用。',strain:'下一轮起手少抽牌。',air:'下一轮气力减少。',vanish:'本轮抵消下一段敌方攻击。',shield:'下轮起手额外护甲。',feint:'本轮力量加成。',brace:'本轮坚守加成。',harden:'下轮临时力量。',oil:'临时机巧在收势后移除。',turret:'本轮齐射时额外造成群体直伤。',rally:'下轮起手额外招兵。',cocoon:'下轮增加梦蝶。',brew:'下轮给全敌施毒。',arrow:'下轮给最高血敌人星痕。',interest:'下轮返回筹码。',fade:'收势时失去护甲。'};
function crossroads(p){
 if(p==='rift')return center('潮隙 · 借一条未来','从另一位领航人的行囊带走一张已镶嵌的牌，损失 '+r.echoToll+' 生命。也可以改变下一站。',plainCardSet(r.refraction,'mirror')+
 btn('do:forecast','改写下一站 · 罗盘 +1','prime')+'<p>下一排战斗的敌人初始生命与攻击修正降低，改成有利天候。第一名敌人带赏金。</p>');
 if(p==='contract')return center('悬赏 · 接下战书','只限下一场战斗。成功赢得额外赏钱和报酬，失败没有额外惩罚。','<div class="widechoices">'+
 r.brief.map((v,i)=>btn('do:vow:'+i,'<b>'+S.bounties[v.id][0]+'</b><span>'+S.bounties[v.id][1]+'</span><span class="gold">'+v.gold+' 钱 · '+({relic:'奇珍一件',max:'生命上限 +4',upgrade:'随机精炼'})[v.reward]+'</span>','treasure')).join('')+'</div>'+btn('do:pass','只领路费 · 15 钱'))
}
function plainCardSet(cs,prefix,extra=''){return '<div class="cards">'+cs.map((c,i)=>card(c,prefix?prefix+':'+i:'')).join('')+'</div>'+extra}
function threadText(){
 const [title,goal,n]=S.stories[r.hero],done=r.stat.thread||0;
 return '<div class="questStrip"><b>家书 · '+title+'</b><span>'+goal+'　'+Math.min(done,n)+' / '+n+'</span><progress value="'+Math.min(done,n)+'" max="'+n+'"></progress><small>'+(done>=n?'已完成，通关时可以选择专属结局。':'在本局完成并通关可解锁专属结局。')+'</small></div>'
}
function rewards(){
 const l=r.loot,full=l.item!=null&&r.bag.length>=S.capacity(r);
 return center(r.place==='fleet'?'萍水相逢':l.loss===0?'无伤破阵':'战利品',l.turns?l.turns+' 回合　·　失血 '+l.loss+'　·　获得 '+l.gold+' 钱'+(l.healed?'　·　回复 '+l.healed:''):'选一张外派牌带上船。',(r.lesson?'<p class="aqua">招匣 · '+S.techniques[r.lesson.technique][0]+'　下场可用</p>':'')+(l.bonus?'<p class="aqua">'+l.bonus+'</p>':'')+plainCardSet(l.choices,'reward')+
 (l.item!=null?row(obj(64+l.item),'<span>'+items[l.item].name+' · '+(full?'药袋已满': '离开时自动收入')+'</span>',full?btn('bag','整理药袋'):btn('do:bottle','先收药')):'')+
 threadText()+row(btn('do:pick:-1','跳过选牌'+(S.owns(r,47)?' · +22钱':'')),tag('选 1 张加入牌组','gold')))
}
function market(){
 return center('云帆行商','货物仅在本站出售。离开后不会回头。','<div class="store">'+r.stock.map((s,i)=>{
  const d=s.c?cards[s.c.id]:s.item!=null?items[s.item]:relics[s.relic];
  return btn('goods:'+i,(s.c?pic(s.c.id):obj(s.item!=null?64+s.item:s.relic))+'<div><b>'+esc(s.c?S.label(s.c):d.name)+'</b><small>'+(s.c?cardWords(s.c):d.desc)+'</small></div><em>'+(s.sold?'售罄':s.price+' 钱')+'</em>',s.c?'offer sea-drag-card':'offer',s.sold)
 }).join('')+'</div>'+row(btn('craft:remove','删牌'),btn('craft:up','精炼'),btn('craft:fuse','合契'),tag(r.usedService?'已用服务':'任选一次 · '+S.tradeCost(r,45)+' 钱'),btn('do:leave','离开　›','prime')))
}
function camp(){
 const rest=r.screen==='rest';
 return center(rest?'围炉夜话':'千锤百炼','只能选择一项。合契保留两张牌的效果与刻印，先选的牌决定牌色。','<div class="widechoices">'+
 (rest?btn('do:heal',obj(83)+'<b>休整</b><span>'+(S.hazard(r,5)?'海况禁止疗伤':'回复 '+(Math.ceil(r.max*.35)+10*S.owns(r,33))+' 生命')+'</span>','treasure',S.hazard(r,5)||r.hp===r.max):'')+
 ['fuse','up','gem','remove','copy'].map((k,i)=>btn('craft:'+k,obj([12,38,8,56,62][i])+'<b>'+S.services[k]+'</b><span>'+['两牌合一，费用之和减一，上限 3 气。','提升一张牌的效果或降低费用。','自选一道刻印，永久附在本局的一张牌上。','从本局牌组移除一张牌，可删劫厄。','复制一张牌，保留精炼与刻印。'][i]+'</span>','treasure')).join('')+'</div>'+btn('do:leave','探路 · 罗盘 +1'))
}
function other(){
 const p=r.screen;
 if(p==='draft')return dock.draft(r);
 if(p==='practiceEnd')return center(r.won?'演练获胜':'演练结束','本局不计入正式航海志。',row(tag('回合 '+r.stat.turns),tag('伤害 '+r.stat.damage),tag('出牌 '+r.stat.plays))+row(btn('labQuit','修改阵容'),btn('labUndo','撤步重试','',!historySteps.length),btn('labBegin','再来一局','prime')),'试招台');
 if(p==='rift'||p==='contract')return crossroads(p);
 if(p==='area')return areas();
 if(p==='map')return map();
 if(p==='loot')return rewards();
 if(p==='shop')return market();
 if(p==='rest'||p==='forge')return camp();
 if(p==='gift'||p==='treasure')return center(p==='gift'?'开航赠礼':'海中藏珍','战斗奇珍需装上奇珍架，可在行囊换装。','<div class="widechoices">'+r.offers.map((id,j)=>relicBox(id,'do:take:'+j)).join('')+'</div>'+btn('do:take:-1','折成 35 钱'),p==='gift'?heroes[r.hero].name+' · '+modes[r.mode][0]+' · '+winds[r.diff][0]:'第 '+(r.act+1)+' 章 · '+seas[r.sea].name);
 if(p==='shrine')return center('以血为契','选择一张传说牌，失去 7 生命。也可放弃赐牌祈福。',plainCardSet(r.sacred,'blood')+btn('do:bless','祈福 · 回复 12 生命','prime'));
 if(p==='event'){
  const e=events[r.event];return center(e.name,e.body,'<div class="widechoices">'+e.options.map(([a,b,c],i)=>btn('do:option:'+i,'<b>'+a+'</b><span>'+S.explain(b)+'</span>'+(c?'<small>会收到回信</small>':''),'treasure',!S.canApply(r,b))).join('')+'</div>')
 }
 if(p==='chapter')return center('潮平之后',seas[r.sea].outro+' 已回复 '+S.level(r).heal+'% 最大生命。',(r.fleet?row(btn('dock:team','同舟 · 更换号令')):'')+'<div class="widechoices">'+r.training.map(i=>btn('do:train:'+i,'<b>'+S.training(r)[i][0]+'</b><span>'+S.training(r)[i][1]+'</span>','treasure')).join('')+'</div>'+row(btn('do:train:-1',r.max>=heroes[r.hero].hp+36?'船体已满 · 回 4 生命':'加固船体 · 上限与生命 +4'),btn('do:train:-2','入坞检修 · 48 钱 回 '+Math.ceil(r.max*.24)+' 生命','',r.gold<48||r.hp>=r.max||!!S.hazard(r,5)))+'<p>每章限选一项。检修消耗局内钱币并放弃本章传承。</p>');
 if(p==='ending')return center('最后一笔','在航海志里写下属于你的结尾。',mirrorInvitation()+'<div class="widechoices">'+r.ends.map(i=>btn('do:ending:'+i,'<b>'+S.endings[i][0]+(bk.seen.ends.includes(i)?'　◆':'　新')+'</b><span>'+S.endings[i][1]+'</span>','treasure')).join('')+'</div>');
 if(p==='result')return center(r.won?S.endings[r.end][0]:r.reason==='主动返航'?'收帆返港':'航迹未尽',r.won?S.endings[r.end][1]:(r.reason==='主动返航'?'旅程止步于此。':'止于 '+esc(r.reason)+'。这次打出的连招可以带进下一次旅程。'),
 row(tag('得分 '+r.score,'gold'),tag('战胜 '+r.stat.battles+' 队'),tag('船令 '+r.stat.chants),tag('合契 '+r.stat.fused),tag('合击 '+r.stat.joint),tag('化解设伏 '+r.stat.outread),tag('星路 '+r.stat.lines),tag('反读 '+(r.stat.feints||0)))+
  exchange.result(r)+huntView.result(r.hunt)+
 (r.testBranch?row(btn('dock:stop','结束推演','prime')):r.charter?'<p>'+S.harbor.title(r)+' · 独立战绩，不发元宝。</p>':r.memories.length?'<p>已自动记录一段连招。也可另选一段，在下一航继承或迎战。</p>'+btn('seal','选择传承连招'):'')+
 (r.testBranch||dock.film?'':dock.guest?row(btn('dock:leave','离开房间','prime')):row(btn('history','航海志'),dock.caseLink(r),btn('retry','原图重航'),r.won&&r.diff<9&&![3,4].includes(r.mode)?btn('ascend','挑战第 '+(r.diff+2)+' 阶 · '+winds[r.diff+1][0],'prime'):'',btn('new','新航程　›'))),'第 '+(r.diff+1)+' 阶 · '+winds[r.diff][0]+'　图号　'+r.seed);
 return ''
}
const statusWords={str:'力',dex:'坚守',weak:'虚弱',open:'破绽',poison:'毒',mark:'星痕',forge:'机巧',thorns:'反刺',regen:'回春',ward:'净障',parry:'反击',echo:'复刻',storm:'风暴',barrier:'壁垒',blood:'血誓',charge:'蓄气',reserve:'蓄牌',focus:'蓄锋',flow:'流转',discount:'减费',ice:'冻锋',air:'封气',strain:'失抽',vanish:'闪避',shield:'预盾',feint:'临力',brace:'临守',harden:'蓄势',oil:'临机',turret:'炮阵',rally:'募兵',cocoon:'结茧',brew:'酿毒',arrow:'寻星',interest:'返筹',fade:'碎甲'};
// 敌情卡使用和结算相同的意图数据。悬停、轻触、键盘均可读，查看不掷随机数。
function enemyEffects(e,battle=r.b){
 const a=[],add=(bad,name,duration,desc)=>a.push({bad,name,duration,desc});
 const count=(n,end='轮')=>n+end+(e.lock?' · 冻结一次':'');
 if(battle.lineGuard?.i===e.i)add(false,'护阵','本轮','开战护卫或上轮损血最多且至少 10 点，本轮起手额外获得 '+battle.lineGuard.n+' 甲，已计入护甲。');
 if(battle===r?.b&&battle.pounce?.i===e.i){const z=S.pursuitHit(r);if(z)add(false,z.broken?'追击已破':'追击 +'+z.n,'本轮','上轮连打至少两张锋而没有御。出一张御牌、封招或拨针可化解追击。')}
 if(e.soul===1)add(false,'还魂','本战一次','受到致死伤害，以 8 生命复苏。');
 if(e.feast)add(false,'血宴','下次攻击','按这一招造成的实际失血治疗自己，最多 10 点。');
 if(e.veil)add(false,'蜃壁','本轮一次','首次非穿甲伤害减 6 点。');
 if(e.armor)add(false,'护甲 '+e.armor,'至行动前','抵挡普通伤害，穿甲和中毒可越过。');
 if(e.str)add(e.str<0,'力量 '+(e.str>0?'+':'')+e.str,e.omenMight?'其中 '+e.omenMight+' 点仅本轮':'本战','每段攻击'+(e.str>0?'增加':'减少')+Math.abs(e.str)+' 点基础伤害。');
 if(e.thorns)add(false,'反刺 '+e.thorns,e.omenNeedle?'其中 '+e.omenNeedle+' 点仅本轮':e.trait===1&&battle.turn===1?'本轮 1 点，其余常驻':'本战','每次被攻击反伤 '+e.thorns+' 点，直伤、毒和机巧不触发。');
 if(e.ward)add(false,'净障 '+e.ward,e.ward+' 次','抵消下一次中毒、星痕、虚弱或破绽。');
 if(e.weak)add(true,'虚弱 '+e.weak,count(e.weak),'攻击伤害 −25%。');
 if(e.open)add(true,'破绽 '+e.open,count(e.open),'受到攻击伤害 +35%。');
 if(e.poison)add(true,'中毒 '+e.poison,count(e.poison),'本轮行动前损失 '+e.poison+' 生命，无视护甲，之后减少 '+(Number(!e.lock)+(e.decay||0))+' 层。');
 if(e.mark)add(true,'星痕 '+e.mark,count(e.mark),'每张牌对其首击增伤 '+e.mark+'，后续段加成降低。');
 if(e.skip||e.summoned)add(true,e.summoned?'刚入场':'行动中止','本轮',e.summoned?'尚不能行动。':'跳过这次行动。');
 if(e.lock)add(true,'封存','本轮','虚弱、破绽、星痕与毒不会自然衰退。');
 if(e.seal)add(true,'封招','本轮','意图附效被封住，攻击和护甲仍可结算。');
 if(e.cut)add(true,'卸力 '+e.cut,'本轮','每段攻击减 '+e.cut+' 点。');
 if(e.bait)add(false,'激怒 '+e.bait,'本轮','每段攻击增加 '+e.bait+' 点。');
 if(e.chill)add(true,'寒意 '+e.chill,'下次攻击','下次攻击的每段减少 '+e.chill+' 点。');
 if(e.spark)add(false,'蓄雷 +'+e.spark,'下次攻击','每段攻击提高 '+e.spark+' 点。');
 for(const z of S.omens.read(battle,e))add(false,...z);
 if(e.riposte)add(true,'反制 '+e.riposte,'本轮','完全格挡其一段攻击后反击。');
 if(e.decay)add(false,'散毒 '+e.decay,'本轮','结算毒后额外失去 '+e.decay+' 层毒。');
 if(e.regrow)add(false,'回光 '+e.regrow,e.regrow+' 次','每次正常出手后回复 2 点生命。');
 if(e.stolen)add(false,'掠财 '+e.stolen,'击破追回','已夺走 '+e.stolen+' 钱，击破时归还。');
 if(e.trait===5&&!e.reacted)add(false,'战意','本轮首次','首次受非穿甲伤害后加 1 护甲。');
 if(e.mark&&battle.trail)add(true,'留痕','本轮','本轮末星痕不自然减少。');
 if(battle.aim===e.i&&battle.p.forge)add(true,'机巧锁定','本轮','本轮机巧齐射优先攻击该目标。');
 const spike=(battle.pikes||[]).filter(x=>x[0]===e.i).reduce((sum,x)=>sum+x[1],0);
 if(spike)add(true,'伏击 '+spike,'下轮开始','下一轮受到 '+spike+' 穿甲直伤。');
 return a
}
function ambushLabel(b,action=false){
 const t=S.commander.trapInfo(b);
 if(!t)return '';
 const text=(t.cancelled?'已化解':t.active?'将中计':t.name)+'　'+t.cond+'　'+t.count+'/'+t.n;
 if(action)return btn('scheme','<b>设伏 · '+text+'</b><span>　'+(t.cancelled?'':'收势后'+t.effect)+'</span><i> ›</i>','orderBar '+(t.cancelled?'resolved':t.active?'activeOrder':''),false,'查看设伏 · '+t.cond+'时，'+t.effect);
 return '<p class="skyNotice"><b>设伏 · '+text+'</b><small>若未化解，敌人行动后'+t.effect+'。</small></p>'
}
function scheme(b){
 const t=S.commander.trapInfo(b);if(!t)return box('敌方设伏','本轮没有埋伏。','smallbox');
 return box(foes[t.source.id].name+' · '+t.name,ambushLabel(b)+
 (t.z.order?'<p>宿敌在猎航中夺得调令，第一轮就会设伏。留意触发条件。</p>':'<p>这次航程已结束的 '+t.z.rounds+' 个回合中，你有 '+t.z.cases+' 次采用这套打法。它据此提前布置了反制。</p>')+
 '<p>放慢出牌节奏，或在收势前击破、封招、眩晕施策者即可避开。寄潮在兑现时也算出牌。也可以顶住代价，在本轮打出爆发。</p>'+
 '<p>'+(r.storm?'所有难度下，首领与精英都能设伏。':'')+'敌人只记得已公开的行动，同一套计策不会连续使用。</p>'+
 row(tag('已化解 '+(r.stat.outread||0)),tag('已中伏 '+(r.stat.snared||0)))+
 row(btn('inspect:'+t.source.i,'查看敌情'),btn('close','回到战场','prime')),'smallbox')
}
function adviceFor(e,a){
 if(e.summoned||e.skip)return '本轮不会行动，可转用攻击或铺设阵法。';
 if(e.poison>=e.hp)return '按当前状态，行动前的毒足以击破它。';
 if(a.sealed)return '附效已封，仍需防备攻击和护甲。';
 if(a.effect==='破')return '攻击前先拆 '+a.n+' 甲，留出余量或改掉此招。';
 if(a.effect==='群疗'||a.effect==='群甲'||a.effect==='群强')return '封招、眩晕或优先击破这名支援者，可打断全队收益。';
 if(a.effect==='净疗'&&e.poison)return '毒先结算。若未能击破，下一次中毒会被清掉。';
 if(a.effect==='毒'||a.effect==='弱'||a.effect==='惧'||a.effect==='阻'||a.effect==='迷')return '净障可以抵消负面。只叠护甲挡不住这个附效。';
 if(a.effect==='援')return '击破或封招，阻止敌方召来随从。';
 if(a.effect==='刺'||e.thorns)return '用机巧、毒或直伤进攻，避免多段反刺。';
 if(a.hits>1)return '虚弱、卸力和单段限伤能同时压低多段攻击。';
 if(a.dmg>=12)return '重击适合用闪避、眩晕或罗盘拨针反制。';
 if(a.attack)return '用护甲消化这一击，留意队友的下一段攻击。';
 return '留意附效，可用封招或罗盘干预。'
}
function councilPanel(b){
 const z=b.brief,w=S.admiral.wager(b);
 if(!z)return box('敌阵 · 潮鉴','<p>按海图公开的起手行动。第二回合起，敌方将评估你的打法。</p>');
 const orders=S.admiral.order(r);
 const lines=orders.map((e,i)=>'<div class="leadOrder">'+monster(e.id)+'<div><small>第 '+(i+1)+' 位　'+foes[e.id].name+'</small><b>'+esc(S.intent(r,e).text)+'</b></div></div>').join('');
 const bars=z.responses.map((item,i)=>'<div class="readRow '+(i===z.dominant?'readPeak':'')+'"><span>'+S.admiral.tree[i]+'</span><i><u style="width:'+item[0]+'%"></u></i><em>'+item[0]+'%</em><b>'+Math.max(0,item[1])+'</b><b>'+Math.max(0,item[2])+'</b></div>').join('');
 const challenge=w?'<div class="readBet"><h3>反读 · '+w.name+'</h3><p>'+w.rule+'</p><small>每战限一次。先付 2 默契，达成条件后收回，并在下轮多得 1 气。收势时结算。</small>'+row(w.active?tag(w.met?'当前满足，注意保持':'尚未满足',w.met?'aqua':'warn'):btn('do:wager',w.reason||'立约　−2 默契','prime',!!w.reason))+'</div>':'';
 return box('潮鉴 · 敌阵推演','<div class="council"><div class="readHero"><small>本航观察 '+z.rounds+' 回合　·　相似压力出现 '+z.paired+' 次</small><h3>敌方预判你会「'+S.admiral.tree[z.dominant]+'」</h3><p>'+z.notes.map(esc).join('')+'</p></div>'+
 '<div class="leadOrders">'+lines+'</div>'+challenge+
 '<div class="readRow"><small>应对</small><small>推演权重</small><span></span><small>本轮</small><small>下轮</small></div>'+bars+
 '<small>本轮与下轮是敌方在亮招时估计的伤害，实际损失请看战场预演。只参考已发生的行动和公开状态，不会读取手牌、药囊或牌序。权重经过取整。</small>'+
 '<p>本轮比较 '+z.examined+' 套组合。意图锁定后，敌方不会因你选了哪张牌而临时换招。你仍可用罗盘拨针、封招或触发变身。</p>'+row(btn('inspect:'+b.target,'敌情手册'),btn('close','返回战场','prime'))+'</div>','scoutDialog mindDialog')
}
function planInfo(e,a,mini){
 const t=e.thought,forced=e.skip||e.summoned;
 const title=(t?.role||S.commander.traits[e.id])+'　·　'+(forced?'停招':t?.label||'起手');
 const text=forced?'本轮跳过行动。':t?.why||'本轮使用已公示的原有招式。';
 const b=r.b,z=b.brief,seat=S.admiral.order(r).findIndex(x=>x.i===e.i);
 return '<div class="battlePlan"><b>'+title+'</b>　'+esc(text)+
 (z&&!mini?btn('mind','第 '+(seat+1)+' 位行动　·　预判你会'+S.admiral.tree[z.dominant]+'　<span>反读 ›</span>','readLink'):'')+
 (!mini?'<small><b>应对</b>　'+adviceFor(e,a)+'</small>':'')+'</div>'
}
function repertoire(e){
 const data=foes[e.id],list=data.moves,active=e.step%list.length;
 return '<details class="maneuvers"><summary>全部招式 · '+list.length+'　／　出招规则</summary>'+
 '<small>第一轮按海图行动，之后根据已发生的战况和队友招式重新判断。敌人不看手牌和抽牌顺序。意图亮出后，只有改招、变招或状态变化能影响它。</small>'+
 list.map((v,k)=>{
  const a=S.intent(r,e,(k-active+list.length)%list.length);
  return '<div class="'+(k===active?'thisMove':'')+'"><b>'+(k+1)+'　'+a.text+'</b><small>'+(a.skip?'本轮不会行动':a.effect?S.moveExplain(a,e):a.hits?'攻击 '+a.hits+' 段。':'')+'</small></div>'
 }).join('')+'<small>这里按当前状态估算。拨针后按列表顺序换到下一招。</small></details>'
}
// 结算预报复用正式战斗规则，同一次画面内共享，重绘立即丢弃。
let endReading=null;
function reading(){return endReading??=S.incomingForecast(r)}
function strikeLine(e){
 const z=reading()?.units[e.i];
 if(!z)return '现在结束，轮到它之前战局已改变，它不会出手。';
 if(z.a.skip)return '本轮不会行动。';
 if(!z.a.hits)return '本招没有直接攻击。';
 return ['现在结束',z.cut?'先拆 '+z.cut+' 甲':'',z.reduced?'减免 '+z.reduced+' 点':'',z.dodged?'闪避 '+z.dodged+' 点':'',
  z.hits<z.a.hits?'只打出 '+z.hits+' 次':'','护甲挡 '+z.blocked+' 点','这招扣 '+z.lost+' 生命'].filter(Boolean).join('，')+'。'
}
function pressLine(z){
 return (z.broken?'这次施压已被化解。':'每击基础伤害增加 '+z.n+' 点，已计入意图。'+z.rule+'可化解。')+(r.gale?'按顺序出牌且对手仍存活，收势时得 9 甲，反击 '+Math.min(48,Math.ceil(z.source.max*.14))+' 点穿甲伤害。':'')
}
function pressBox(){
 const z=S.pressure(r);
 if(!z)return box('敌阵','本轮没有施压。');
 return box(foes[z.source.id].name+' · '+z.name,'<div class="lessonCard">'+monster(z.source.id)+'<div><small>敌方预判你会'+S.admiral.tree[z.kind]+'</small><h3>'+S.intent(r,z.source).text+'</h3><p>'+pressLine(z)+'</p></div></div>'+
 '<p>第三轮起，敌人可在奇数轮针对你的打法加压。只影响亮招时的那一招。你还可以拨针改招，或在行动前封招、眩晕、击破施策者。</p>'+
 '<p>'+strikeLine(z.source)+'</p>'+row(btn('inspect:'+z.i,'查看敌情'),btn('close','回到战场','prime')),'smallbox')
}
const runeNo=d=>String(d.id+1).padStart(4,'0');
function omenIcon(d){
 const sheet='treasure'+Math.floor((d.a+d.c*5)%96/16);
 return '<span class="omenSigil grade'+d.grade+'">'+art(sheet,(d.a+d.c*5)%16,4,'obj')+'<i>'+d.rank+'</i></span>'
}
function omenList(ids,enemy=null){
 if(!ids?.length)return '';
 const states=enemy?S.omens.states(r,enemy):[];
 return '<div class="omenRoll">'+ids.map((id,i)=>{
  const d=S.omens.catalog[id],status=states[i];
  return '<div class="omenLine'+(status?.active?' waking':status?.done?' spent':'')+'" data-ink-omen="'+id+'" tabindex="0">'+
    omenIcon(d)+'<div><b>'+d.name+'</b><em>'+(status?.state||'异禀 · '+runeNo(d))+'</em>'+
    '<small>收轮条件　'+d.when+'</small><small>'+d.first+'。'+d.second+'。</small>'+
    (status&&!status.done?'<small class="breakSign">应对　'+d.hint+'</small>':'')+'</div></div>'
 }).join('')+'</div>'
}
function omenMark(e){
 if(!e.omens)return '';
 const next=S.omens.pending(r,e),left=e.omens.reduce((n,_,i)=>n+ +!(e.awake&(1<<i)),0);
 return '<i class="omenCue '+(next>=0?'waking':!left?'spent':'')+'">'+(next>=0?'醒':'禀')+(left||'✓')+'</i>'
}
function omenPage(){
 const d=S.omens.catalog[focused];
 return box(d.name,'<div class="omenPage"><div class="omenHero" style="--land:url(&quot;'+A+'art/sea'+(d.t%24)+'.webp&quot;)">'+omenIcon(d)+
 '<div><small>千相异禀　·　'+runeNo(d)+'　'+(bk.seen.omens?.includes(d.id)?'已遭遇':'未遭遇')+'</small><h3>'+d.name+'</h3></div></div>'+
 '<p><b>收轮条件</b>　'+d.when+'。</p><p><b>觉醒后</b>　'+d.first+'。'+d.second+'。</p>'+
 '<p><b>应对</b>　'+d.hint+'</p><small>'+S.omens.caveat+'</small></div>'+
 row(btn('close','‹ 返回千相录','prime')),'smallbox')
}
function intel(e,mini=false){
 const d=foes[e.id],a=S.intent(r,e),p=r.b.p,active=enemyEffects(e);
 const next=[1,2].map(t=>S.intent(r,e,t).text).join(' → ');
 const col=(bad,title)=>'<section class="'+(bad?'curseList':'boonList')+'"><strong>'+title+'</strong>'+
 (active.filter(z=>z.bad===bad).map(z=>'<div><b>'+z.name+'</b><em>'+z.duration+'</em><small>'+z.desc+'</small></div>').join('')||'<small>暂无</small>')+'</section>';
 const trait=S.traits[e.trait],order=d.handicap||'';
 return '<div class="intel '+(mini?'short':'')+'"><div class="intelHead">'+monster(e.id)+'<div><small>'+(d.secret?'镜海':seas[d.area].name)+'　·　'+d.rank+(e.i===r.b.target?'　/　已锁定':'')+'</small><h3>'+d.name+'</h3>'+meter(e.hp,e.max,e.armor)+'</div></div>'+
 '<div class="intelGrid"><span>生命 <b>'+e.hp+'/'+e.max+'</b></span><span>护甲 <b>'+e.armor+'</b></span><span>力量 <b>'+((e.str||0)>0?'+':'')+(e.str||0)+'</b></span><span>反刺 <b>'+e.thorns+'</b></span></div>'+
 artNow(r,e)+sealWords(d,S.sealState(r,e))+'<div class="tellMove"><small>本轮意图</small><b>'+esc(a.text)+'</b>'+'<small>'+strikeLine(e)+'</small>'+
 (a.formula&&!a.skip?'<small>'+esc(a.formula)+'</small>':'')+
 (S.pressure(r)?.i===e.i?'<small>'+pressLine(S.pressure(r))+'</small>':'')+
  (a.effect&&!a.skip?'<small>'+esc(S.moveExplain(a,e))+'</small>':'')+'</div>'+
 (e.omens?omenList(e.omens,e)+'<small class="omenGuide">'+S.omens.caveat+'</small>':'')+
 '<div class="intelEffects">'+col(false,'增益')+col(true,'减益')+'</div>'+
 (!mini&&r.b.ambush?.i===e.i?ambushLabel(r.b):'')+planInfo(e,a,mini)+
 (trait?'<p><b>异质 · '+trait[0]+'</b>　'+trait[1]+'</p>':'')+
 (order?'<p><b>天性</b>　'+order+'</p>':'')+
 (d.rank==='首领'?'<p><b>'+(e.phase?'已变招':'变招')+'</b>　'+(d.phase||seas[d.area].phase)+'</p>':'')+
 '<div class="nextStrike">拨针顺序　'+next+'<small>显示护甲抵消前的伤害。敌方下一轮会重新选招。</small></div>'+
 (!mini?'<p>个体体力 '+(e.life||100)+'%　基础攻修正 '+(e.edge||0)+'　招式 '+(1+e.step%d.moves.length)+' / '+d.moves.length+'</p>'+repertoire(e):'')+'</div>'
}
let quietUntil=0;
function hideScout(){window.WssInkTips?.hide(root)}
window.WssInkTips?.register(root,S.voyageGuide({
 get run(){return r},get book(){return bk},get view(){return view},get modal(){return modal},cfg,
 get selected(){return selected},get focus(){return focused},enemyEffects,adviceFor,reading,strikeLine,pressLine,statusWords,skyName,
 ready:()=>!drag?.ghost,quiet:()=>quietUntil,
 held(){tapCandidate=null;if(drag&&!drag.ghost)drag=null}
}));
function inspectModal(){
 const e=S.target(r,focused),list=S.alive(r);
 return box('敌情手册','<div class="scoutTabs">'+list.map(x=>btn('inspect:'+x.i,foes[x.id].name,x===e?'on':'')).join('')+'</div>'+intel(e)+
 '<div class="row">'+btn('close','返回战场')+btn('lock:'+e.i,r.b.target===e.i?'已锁定 · 返回':'锁定并返回','prime')+'</div>','scoutDialog')
}
function statuses(x){
 const enemy=x.i!=null;
 if(enemy){
  const entries=enemyEffects(x).filter(k=>!k.name.startsWith('护甲')).sort((a,b)=>Number(b.bad)-Number(a.bad));
  return entries.slice(0,3).map(k=>tag(k.name.replace(' ','').replace('力量','力').replace('中毒','毒'),k.bad?'bad':'')).join('')+(entries.length>3?tag('+'+(entries.length-3)):'')
 }
 return Object.entries(statusWords).filter(([k])=>x[k]>0).map(([k,name])=>tag(name+x[k],['weak','open','poison','ice','air','strain','fade'].includes(k)?'bad':'')).join('')
}
// 两条方案仅活在当前弹窗里，不能跨回合或账号复用。
let rehearsal=null;
const planHP=x=>x.won?'可取胜':x.after<=0?'会倒下':'余 '+x.after+' 血';
function lens(future){
 if(dock.tasks.active)return '';
 const hp=future?future.ending?.hp??future.hp:reading()?.hp??r.hp;
 const won=future?future.won||future.ending?.won:reading()?.won;
 const word=won?'可取胜':hp<=0?'会倒下':'余 '+hp+' 血';
 return btn('weigh','<b>推演</b><span><em class="lensMode">'+(future?'打出再收势':'现在收势')+' · </em>'+word+'</span><i>›</i>','lineLens'+(!won&&hp<=0?' redAlert':''),false,
 '试排手牌顺序 · '+(future?'打出这张再结束回合':'现在结束回合')+'，'+word)
}
function trialPanel(){
 const state=rehearsal,index=state.active,lines=state.lines;
 const plan=lines.map(m=>S.rehearse(r,m)),now=plan[index],actions=lines[index];
 if(!now)return box('战况已更新',btn('close','回到战场'),'smallbox');
 const current=now.foes.find(x=>x.i===state.to&&x.hp>0)||now.foes.find(x=>x.i===now.target);
 const full=actions.length>=6,empty=!actions.length;
 const health=reading(),change=now.after-health.hp;
 const direction=now.won?'击破敌阵':now.after<=0?'本轮将倒下':!change?'生命不变':change>0?'多留 '+change+' 生命':'多失 '+-change+' 生命';
 const sheet=(i,c)=>btn('sketch:choose:'+i,'<b>'+['甲','乙'][i]+' 案</b><small>'+c.summary.length+' 步</small><strong>'+planHP(c)+'</strong>',i===index?'selectedLine':'',false,'切换到'+['甲','乙'][i]+'案，比较不同牌序');
 const targets=now.foes.map(e=>btn('sketch:aim:'+e.i,
  '<b>'+esc(foes[e.id].name)+'</b><small>'+(e.hp>0?e.hp+' 血'+(e.armor?' · '+e.armor+' 甲':''):'已击破')+'</small>',
  e.i===current?.i?'aimed':'',!e.hp,'试排下一张手牌时锁定'+foes[e.id].name)).join('');
 const move=(m,i)=>{
  const aimed=m.kind==='aim'&&m.targetId!=null?esc(foes[m.targetId].name):m.kind==='interrupt'?'截咒':'备式';
  const gain=[m.damage?'伤 '+m.damage:'',m.shield?'甲 '+(m.shield>0?'+':'')+m.shield:''].filter(Boolean).join('　');
  return '<li><i>'+(i+1)+'</i>'+pic(m.id)+'<span><b>'+(m.kind==='interrupt'?'封存 ':'')+esc(m.name)+'</b><small>'+aimed+'</small></span><em>'+(gain||'气 '+(m.paid>0?'−':m.paid<0?'+':'')+Math.abs(m.paid))+'</em>'+
  (i?btn('sketch:up:'+i,'↑','jump',false,'与上一步交换顺序'):'')+btn('sketch:cut:'+i,'×','jump',false,'撤去这一步')+'</li>'
 };
 const tile=(c,form=false)=>{
  const cost=c.cost,hand=now.active&&!full;
  const effect=form?'备式 · ':cards[c.id].bane?'净除 · ':'';
  const why=form?c.ok?'':'本轮无法使用':c.why;
  const play=btn('sketch:'+(form?'reserve':'add')+':'+c.i,pic(c.id)+'<span><b>'+effect+esc(c.name)+'</b><small>'+(why||esc(c.text))+'</small></span><em>'+cost+'</em>','lineCard',!hand||!!why,c.name+' · '+cost+' 气。'+(why||c.text));
  const stop=c.payment;
  return '<div>'+play+(stop?btn('sketch:counter:'+c.i,stop.exact?'截咒 +'+stop.armor+' 甲':'截咒 1 气','lineBreak'+(stop.exact?' exactBreak':''),!hand||stop.cost>now.qi,'封存这张牌两轮以阻止附术。'+(stop.exact?'免费并获得 '+stop.armor+' 护甲。':'花 1 气。')):'')+'</div>'
 };
 const lock=now.ritual;
 const label=now.won?'此方案可以击破敌阵。':!now.active?'战斗在这一步结束。':full?'已排满六步，可交换顺序或撤步。':'只使用当前可见手牌。新抽的牌留到实战查看。';
 const first=now.summary[0],verb=first?.kind==='interrupt'?'截咒':'打出';
 return box('观势 · 推演','<div class="trialPaper"><div class="trialTabs">'+sheet(0,plan[0])+sheet(1,plan[1])+
  btn('sketch:copy','复制到'+(index?'甲':'乙')+'案','copyLine',empty,'把当前牌序复制到另一案，并切换过去调整')+'</div>'+
  '<div class="trialDelta"><span>直接收势　'+(health.won?'可取胜':'余 '+Math.max(0,health.hp)+' 血')+'</span><strong class="'+(now.won||change>=0&&now.after>0?'aqua':'warn')+'">'+direction+'</strong><span>伤敌 '+now.damage+'　余 '+now.qi+' 气　甲 '+now.armor+'</span></div>'+
  '<div class="trialBoards"><section><div class="trialHead"><b>出牌顺序</b>'+btn('sketch:undo','撤步','',empty)+btn('sketch:clear','清空','',empty)+'</div>'+
  '<ol class="trialSteps">'+(empty?'<li class="emptyLine">点选手牌或备式，试排最多六步。<br>推演不会消耗气力和卡牌。</li>':now.summary.map(move).join(''))+'</ol>'+
  '<small class="paperHint">'+label+'</small></section>'+
  '<section><div class="trialTargets">'+targets+'</div>'+
  (lock?'<small class="ritualLine">'+esc(lock.name)+' · 封存「'+lock.key+'」免费截咒</small>':'')+
  (now.hand.length?'<div class="trialHand">'+now.hand.map(c=>tile(c)).join('')+'</div>':'')+
  (now.forms.length?'<small class="formHint">备式随当前锁定目标，三式选一</small><div class="trialHand">'+now.forms.map(c=>tile(c,true)).join('')+'</div>':'')+
  (!now.hand.length&&!now.forms.length?'<p>'+label+'</p>':'')+'</section></div>'+
  '<div class="trialFoot">'+btn('close','返回战场')+btn('sketch:commit',first?'仅执行第一步 · '+verb+'「'+esc(first.name)+'」':'仅执行第一步','prime',!first)+'</div></div>','planStudio')
}
function sketch(a,k,i){
 if(!r?.b||r.screen!=='fight'||dock.tasks.active)return;
 if(a==='weigh'){
  const line=selected>=0&&!S.blocked(r,selected)?[{kind:'aim',i:selected,to:S.target(r).i}]:[];
  rehearsal={b:r.b,turn:r.b.turn,active:0,lines:[line,[]],to:S.target(r).i,first:r.b.hand.slice()};
  modal='planStudio';render();return
 }
 const v=rehearsal;
 if(!v||modal!=='planStudio')return;
 if(v.b!==r.b||v.turn!==r.b.turn||v.first.length!==r.b.hand.length||v.first.some((c,n)=>r.b.hand[n]!==c)){
  modal='';rehearsal=null;render();return tell('战况已改变，请重新推演')
 }
 const line=v.lines[v.active].slice(),now=S.rehearse(r,line);
 if(!now)return;
 if(k==='commit'){
  const first=line[0];if(!first)return;
  return command(first.kind,first.i,first.to)
 }
 if(k==='choose'||k==='copy'){
  if(k==='copy'){v.lines[1-v.active]=line;v.active=1-v.active}
  else if(i===0||i===1)v.active=i;
  v.to=S.rehearse(r,v.lines[v.active]).target
 }else if(k==='aim'){
  if(now.foes.some(e=>e.i===i&&e.hp>0))v.to=i
 }else{
  const to=now.foes.some(e=>e.i===v.to&&e.hp>0)?v.to:now.target;
  if(k==='clear')line.length=0;
  else if(k==='undo')line.pop();
  else if(k==='cut'&&line[i])line.splice(i,1);
  else if(k==='up'&&i>0&&line[i])[line[i-1],line[i]]=[line[i],line[i-1]];
  else if(k==='add')line.push({kind:'aim',i,to});
  else if(k==='counter')line.push({kind:'interrupt',i});
  else if(k==='reserve')line.push({kind:'reserve',i});
  else return;
  const next=S.rehearse(r,line);
  if(!next)return tell('后续步骤的气力或目标已不符合条件，请先撤回后续步骤。');
  v.lines[v.active]=line;
  if(!next.foes.some(e=>e.i===v.to&&e.hp>0))v.to=next.target
 }
 render()
}

function meter(hp,max,shield,to=hp){
 const lo=Math.max(0,Math.min(hp,to)),hi=Math.min(max,Math.max(hp,to)),changed=hp!==to;
 const projected=changed?'<i class="ebbLine'+(hp<to?' riseLine':'')+'" style="left:'+100*lo/max+'%;width:'+100*(hi-lo)/max+'%"></i>':'';
 const value=changed?hp+' → '+Math.max(0,to):hp+' / '+max;
 return '<span class="meter'+(changed?' planned':'')+'"><i style="width:'+Math.max(0,100*hp/max)+'%"></i>'+projected+'<b>'+value+'</b>'+(shield?'<em>甲 '+shield+'</em>':'')+'</span>'
}
function tips(b,preview){
 if(selected>=0&&b.hand[selected]){
  const c=b.hand[selected],k=S.chant(b.combo.concat(cards[c.id].type));
  const p=preview;
  if(cards[c.id].bane)return '<span><b>污染 · '+S.label(c)+'</b>　'+cardWords(c)+'</span><span class="pred">'+(p?'净除后补抽 1 张。':'净除需要 1 气。')+'</span>';
  const z=p&&S.commander.trapInfo(p.battle),on=z?.active&&!S.commander.trapInfo(b)?.active&&!p.won;
  return '<span><b>'+esc(S.label(c))+'　</b>'+(S.fatigue(r,c)?'〔回收加费 '+S.fatigue(r,c)+'〕':'')+cardWords(c)+'</span><span class="pred">'+(p?(p.won?'此牌可结束战斗':p.hp===0?'警告 · 打出后阵亡':[...p.damage.map((d,i)=>d>0?foes[b.enemies[i].id].name+' −'+d:''),p.charge>b.link?'默契 +'+(p.charge-b.link):'',p.shield?'护甲 '+(p.shield>=0?'+':'')+p.shield:'',p.loss?'生命 '+(p.loss>0?'−':'+')+Math.abs(p.loss):''].filter(Boolean).join('　')):S.blocked(r,selected))+(chants[k]?'　触发 '+chants[k][0]:'')+(p?.battle.ready&&!b.ready?'　拆招成功':'')+(p?.battle.answered&&!b.answered?'　照破镜咒':'')+(on?'　将中「'+z.name+'」':'')+'</span>'
 }
 if(dock.tasks.active)return dock.tasks.outlook();
 const q=reading();
 const w=S.admiral.wager(b);
 const loss=q?.loss||0;
 const chase=S.pursuitHit(r);
 const basic=(r.surge&&magic.ready(r)?'回澜 · ':r.gale&&S.braceReady(b)?'借力 · ':'')+(loss>0?'结束预计失去 '+loss+' 生命':'结束预计不失血');
 if(q?.hp>0&&chase&&!chase.broken&&!q?.won)return '<span class="warn">'+basic+'</span><span>追击每击加 '+chase.n+'，出一张御牌可破。</span>';
 const msg=q?.won?'回合末可取胜':q?.hp<=0?'结束将阵亡，尝试减伤或抢先击破':basic;
 const seal=r.gale&&S.sealState(r,S.target(r));
 const z=r.surge&&magic.current(r);
 const status=r.surge?hexList(b).join('　'):'';
 if(r.surge&&b.opening&&magic.ambush(r,b.enemies[b.opening.i])&&!q?.won)return '<span class="warn">'+msg+'</span><span>迎头阵 · 出两类牌破加伤，备式也算。</span>';
 if(status)return '<span class="warn">'+msg+'</span><span>'+status+'</span>';
 if(seal?.due)return '<span class="'+(loss>0?'warn':'pred')+'">'+msg+'</span><span>'+seal.state+' · '+seal.rule+'</span>';
 if(z&&!z.off)return '<span class="'+(loss>0?'warn':'pred')+'">'+msg+'</span><span>'+z.art.desc+' 选'+z.art.key+'牌免费截咒。</span>';
 return '<span class="'+(loss>0?'warn':'pred')+'">'+msg+'</span><span>'+(w?.active?'<b>反读 · '+(w.met?'已满足':'进行中')+'</b>　'+w.rule:bk.options.guide?(b.qi===0?'可打零费牌，或把牌寄给未来回合。':b.enemies.length>1?'悬停或长按看敌情，拖牌到敌人出牌。':b.turn===1?'悬停或长按敌人看状态。点牌预演，再点一次出牌。':b.link>=3?'默契可用，点搭档支援。':b.combo.length===2?'再出一张就能触发船令。':'气力每轮补满，未打出的牌通常会弃掉。'):esc(r.log.at(-1)))+'</span>'
}
function trailGlyphs(b){
 const count=b.ready?b.order.length:S.pattern(b.order,b.notes);
 return Array.from(b.order,(t,i)=>'<i class="glyph t'+t+(i<count?' lit':i===count?' next':'')+'">'+t+'</i>').join('')
}
function tacticsLine(b){
 const z=S.pressure(r),m=b.mirror;
 const ambush=z?btn('pressure','<b>'+z.name+' · '+(z.broken?'已破':z.short+'可破')+'</b><span>　'+(z.broken?r.gale&&z.done===2&&z.source.hp?'收势逆击':'恢复原招':'每击基础伤害 +'+z.n)+'</span><i> ›</i>','orderBar '+(z.broken?'resolved':'activeOrder')):ambushLabel(b,true);
 const use=r.lesson&&!b.usedLesson,name=use?S.techniques[r.lesson.technique][0]:'';
 let line='';
 if(m)line='<b>'+(b.answered?'照破':b.enemies[0].skip?'中止':'出「'+m.need+'」')+'</b><span class="mirrorNote">'+esc(m.name)+' · </span>'+(b.answered?'护甲 +4':m.text);
 else if(b.order&&!b.decided)line='<b>'+(b.ready?'拆招成功':'拆招')+'</b>'+trailGlyphs(b)+(b.ready?'<b>选战术</b>':'');
 const scroll=line||use?btn('counter',line+(use?'<em>招匣 <span>'+name+'</span></em>':'')+' ›','orderBar rhythms'+(b.ready&&!b.decided||use?' primed':'')+(b.answered?' resolved':'')):'';
 return scroll?'<div class="tacticsLine">'+scroll+ambush+'</div>':ambush
}
function counterBox(b){
 const pick=b.order?S.syllabus(b.enemies[0].id):null,m=b.mirror,cur=r.lesson,t=cur?S.techniques[cur.technique]:null;
 const rowFor=(id,z)=>'<div class="lessonCard">'+monster(id)+'<div><small>'+foes[id].name+'</small><h3>'+z[0]+'</h3><p>'+z[1]+'</p></div></div>';
 const who=b.enemies[0];
 const ready=b.ready&&!b.decided;
 return box(m?'镜海 · 逆读':'逆鳞 · 拆招',
 (cur?'<h3>招匣 · 仅存一式</h3>'+rowFor(cur.id,t)+row(btn('do:steal:2',b.usedLesson?'本战已施展过':'对 '+foes[S.target(r).id].name+' 施展 · 免气','prime',b.usedLesson))+
 '<p>用后消失，每场战斗至多施展一次。未使用可以留给下场。</p>':'')+
 (m?'<h3>鉴渊天子正在映照你的连招</h3>'+plainCardSet(r.reflected,'')+
 '<p>此轮镜中是「'+esc(m.name)+'」。'+(b.answered?'你已照破镜咒。':'在回合结束前打出任一'+m.need+'牌即可抵消，并获得 4 甲。否则敌人行动前'+m.text+'。')+'</p><p>御克锋，术克御，锋克术。三张牌每三轮循环一次，半血变招后改为反向。眩晕也能阻断这一轮的镜咒。</p>':'')+
 (pick?'<h3>'+foes[pick.id].name+' · '+(b.decided?'本战已拆招':ready?'已命中招式':'按顺序出牌')+'</h3><div class="pattern">'+trailGlyphs(b)+'</div>'+
 '<p>连续打出对应类型，可以跨回合。寄潮兑现时可代替任意一格。打错时，末尾仍符合开头的牌会保留。合契看主牌。</p>'+
 rowFor(pick.id,S.techniques[pick.technique])+
 (b.decided?'':row(btn('do:steal:0','截招 · 1 罗盘','',!ready||!r.compass||dock.tasks.limits()?.compass===0||!who.hp||who.skip||who.summoned),btn('do:steal:1',cur?'替换招匣':'偷师 · 存入招匣','prime',!ready))+
 '<p>每战一次。截招让首敌本轮停手。偷师可立即施展或留到以后。若胜利时已拆招且招匣为空，会自动收入。</p>'):'')+
 row(btn('close','返回战场')),'counterDialog')
}
function mirrorInvitation(){
 if(S.modes[r.mode][1]<4)return '';
 if(r.reflection)return '<p class="mirrorResult">'+(r.reflection==='won'?'镜海已破 · 额外 1200 分，可选「镜外有海」':'镜海已闭 · 原有结局与奖励完整保留')+'</p>';
 return '<div class="mirrorDoor">'+monster(240)+'<div><small>可选终战 · 仅一次</small><h3>鉴渊天子</h3><p>它会映照你这一趟打出的连招。满血入镜，战败保留原有结局。</p></div>'+btn('reflected','探入镜海　›','prime')+'</div>'
}

function backdrop(i) {
 // Anchors are fractions of the original painting with no extra downloads.
 const distance=[36,40,36,38,39,39,29,31,35,30,41,38,40,40,36,35,35,35,41,40,45,41,40,31,40][i]??40;
 const tread=[73,79,76,81,81,79,76,80,74,77,81,78,80,72,77,79,76,81,80,78,76,79,82,81,77][i]??80;
 return '<i aria-hidden="true" class="horizonLayers" data-sky="'+i+'" style="--distance:'+distance+'%;--tread:'+tread+'%"><canvas class="windTea" width="1" height="1"></canvas></i>'
}
function fight(){
 const b=r.b,p=b.p,t=S.target(r),foe=S.alive(r),hero=heroes[r.hero],selectedCard=b.hand[selected],shade=S.ghost(r);
 const peek=selectedCard&&!S.blocked(r,selected)?S.preview(r,'play',selected,undefined,true):null;
 const enemies=foe.map(e=>{
  const a=S.intent(r,e),data=foes[e.id],z=S.sealState(r,e);
  return btn('do:target:'+e.i,'<span class="intention '+(a.dmg?'danger':'')+'">'+(b.turn>1&&e.thought&&!a.skip?'<small class="aiMark">'+(b.brief&&foe.length>1?(S.admiral.order(r).findIndex(u=>u.i===e.i)+1)+' · ':'')+e.thought.label+'</small>':'')+a.short+'</span>'+monster(e.id,e.phase?3:a.dmg?1:2,z)+'<span class="unitName">'+(t===e?'◆ ':'')+data.name+(z?.due?'<i class="sealDot '+(z.met||z.halted?'cleared':'')+'">'+(z.met?'破':z.halted?'封':'印')+'</i>':'')+omenMark(e)+'<i class="eye">ⓘ</i></span>'+meter(e.hp,e.max,e.armor,peek?.battle.enemies[e.i]?.hp)+'<span class="statuses">'+statuses(e)+'</span>','unit enemy u'+e.i+(t===e?' target':'')+(data.rank==='首领'?' giant':''),false).replace('<button ','<button aria-haspopup="dialog" aria-label="'+data.name+'，'+(z?z.state+'，'+z.rule+'。':'')+a.text+(e.omens?'，异禀'+e.omens.length+'种':'')+'，查看属性与增减益" ')
 }).join('');
 const slots=[1,2].map(wait=>{
  const pending=b.pending.find(x=>x.turn===b.turn+wait);
  return btn('do:delay:'+selected+':'+wait,(pending?'↠ '+esc(S.label(pending.c)):'寄潮 +'+wait)+'<small>'+(pending?'第 '+pending.turn+' 回合':selectedCard?S.playCost(r,selectedCard,wait)+' 气':'减 '+wait+' 气')+'</small>','delay',!!pending||!!S.blocked(r,selected,wait))
 }).join('');
 const budget=dock.tasks.limits(),ready=selectedCard&&!S.blocked(r,selected)&&budget?.moves!==0;
 return '<section class="fight"><div class="battleTop">'+btn('rules','<span class="climate">'+(r.berth?'镜海':seas[r.sea].name)+' · </span>'+b.turn+' 回合'+(S.weather[b.sky]?' · '+skyName(b):'')+(r.vow?' · 悬赏':''),'condition')+
 btn('inspect:'+t.i,b.brief&&!b.bet&&b.link>=2&&!b.played?'敌情·反读':'敌情　›')+btn('do:clock','拨针 <span>→ '+S.intent(r,t,1).short+'</span>','clockCmd',!r.compass||budget?.moves===0||budget?.compass===0||b.shift||!!t.skip||t.summoned,'花 1 罗盘让目标跳到下一招')+
 (r.memoryMode===1?btn('do:echo','继承连招','',b.inherited||b.hand.length>7):shade?tag('旧我 · '+(shade.broken?'已化解':'打'+shade.type+'挡 '+shade.n+' 伤'),'warn'):'')+
 (S.tideHit(r)?tag('雷击 '+S.tideHit(r),'warn'):'')+
 lens(peek)+'<span class="spacer"></span>'+r.bag.map((id,i)=>btn('medicine:'+i,obj(64+id),'potion',false,items[id].name+' · '+items[id].desc)).join('')+
 (r.bag.length?btn('bag','药 '+r.bag.length,'pharmacy'):'')+
 '</div>'+tacticsLine(b)+'<div class="stage">'+backdrop(r.berth||r.practice&&r.reflected?24:r.sea)+'<div class="allies">'+(r.fleet?dock.combatLink(r):btn('partners',pair(0)+pair(1),'partners'))+
 btn('status','<span class="resources">'+badgeLine(b)+'</span>'+crew(r.hero)+'<span class="unitName">'+hero.name+'</span>'+meter(r.hp,r.max,p.armor,peek?.hp)+'<span class="statuses">'+statuses(p)+'</span>','unit player u-1')+
 '</div><div class="foes count'+foe.length+'">'+enemies+'</div></div>'+
 '<div class="tools">'+btn('chants','船令　'+[0,1,2].map(j=>'<i class="dot t'+(b.combo[j]||'')+'">'+(b.combo[j]||'◇')+'</i>').join(''),'seal')+
 '<div class="support"><b>默契 '+b.link+'/6</b>'+S.partners(r).map(([n,s,d],i)=>btn('do:assist:'+i,s+' '+(i===2?6:3),'aid',budget?.moves===0||b.hexes?.alone||b.help||b.link<(i===2?6:3),n+' · '+d)).join('')+'</div>'+
 slots+'</div><div class="advice"><div>'+tips(b,peek)+'</div>'+(r.surge&&!selectedCard?reserveButton(b):'')+maneuver(b,selectedCard,budget)+(selectedCard?btn('handInfo','详解')+btn('cancel','收起')+btn('do:play:'+selected,(cards[selectedCard.id].bane?'净除 ':'打出　')+S.playCost(r,selectedCard)+' 气','prime play',!ready):'')+'</div>'+
 '<div class="deckline"><div class="gauge"><div class="energy">'+b.qi+'<small>气 / '+b.cap+'</small></div>'+btn('pile:draw','抽 '+b.draw.length)+'</div>'+
 '<div class="hand" style="--n:'+Math.max(b.hand.length,5)+'">'+b.hand.map((c,i)=>card(c,'hand:'+i,(selected===i?'active ':'')+(r.surge&&magic.payment(r,i)?.exact?'counterKey ':'')+(S.blocked(r,i)?'tired':''),S.playCost(r,c))).join('')+'</div>'+
 '<div class="turn">'+btn('pile:dis','弃 '+b.dis.length)+btn('pile:ashes','焚 '+b.ashes.length)+btn('do:end',budget?.moves===0?'收势结算':'结束回合','prime end')+'</div></div></section>'
}
function animate(events,a){
 const list=new Map();
 for(const e of events){
  if(e.type==='duo'){
   const el=$('.partners');if(el){el.innerHTML=pair(0,e.index!==1)+pair(1,e.index!==0);setTimeout(()=>{if(el.isConnected)el.innerHTML=pair(0)+pair(1)},650)}
  }
  if(e.type==='hit'||e.type==='heal'||e.type==='block'||e.type==='shield'){
   const k=e.index+e.type,old=list.get(k);
   list.set(k,{...e,n:e.n+(old?.n||0)})
  }
  if(['duo','word','chant'].includes(e.type)&&!(a==='surpass'&&e.n===S.ultimates[r.hero].name))tell(e.n)
 }

 let offset={};
 for(const e of list.values()){
  const el=$('.u'+e.index);if(!el)continue;
  const hit=e.type==='hit',v=document.createElement('strong');v.className='floater '+e.type;v.textContent=(hit?'−':e.type==='block'?'挡':'+')+e.n;
  v.style.animationDelay=a==='surpass'?'.4s':a==='end'||a==='play'||a==='reserve'?'.28s':'.05s';v.style.animationFillMode='both';
  v.style.top=(31+13*(offset[e.index]||0))+'%';offset[e.index]=(offset[e.index]||0)+1;
  el.append(v);setTimeout(()=>v.remove(),1050);
  if(hit&&!['play','reserve','end','surpass'].includes(a)){
   const slash=document.createElement('i');slash.className='slash';slash.style.animationDelay='.28s';el.append(slash);setTimeout(()=>slash.remove(),610)
  }
 }
}
function box(title,content,cl=''){
 return '<div class="veil"><article class="modal '+cl+'"><div class="bar"><h2>'+title+'</h2>'+btn('close','×','x',false,'关闭')+'</div><div class="inside scroll">'+content+'</div></article></div>'
}
function question(title,txt,action,ok='确定'){
 return box(title,'<p>'+txt+'</p>'+row(btn('close','取消'),btn(action,ok,'prime')),'smallbox')
}
function craftPage(){
 const c=r.deck[ix],d=r.deck[iy],price=r.screen==='shop'?S.tradeCost(r,45):0;
 const ok=S.canCraft(r,craft,ix,iy)&&(!price||!r.usedService&&r.gold>=price);
 const out=c&&ok?craft==='fuse'?{...c,link:d}:craft==='up'?{...c,up:true}:craft==='gem'?{...c,g:iy}:c:null;
 return box(S.services[craft]+'牌组'+(price?' · '+price+' 钱':''),
 '<p>'+(craft==='fuse'?'先选主牌，再选副牌。费用相加减一，最多 3 气。两牌依序结算，任一有焚去则整张焚去。':craft==='gem'?'选择卡牌与刻印，每张牌只能镶嵌一次。':'选择要'+S.services[craft]+'的牌。')+'</p>'+
 (craft==='gem'?row(...r.runes.map(i=>btn('gem:'+i,S.glyphs[i].join(' · '),iy===i?'on':''))):'')+
 '<div class="craftList">'+r.deck.map((v,k)=>{
  const invalid=craft==='gem'?v.g!=null||!S.collectable(v):craft==='fuse'?!!v.link||!S.collectable(v):!S.canCraft(r,craft,k);
  return btn('choose:'+k,pic(v.id)+'<span>'+(ix===k?'① ':iy===k&&craft==='fuse'?'② ':'')+S.label(v)+'<small>'+S.cost(v)+' 气 · '+cardWords(v)+'</small></span>','sea-drag-card '+(ix===k||iy===k&&craft==='fuse'?'on':''),invalid)
 }).join('')+'</div><div class="sticky">'+(out?'<span><b>'+esc(S.label(out))+'</b>　'+S.cost(out)+' 气 · '+cardWords(out)+'</span>':'<small>选择可用的卡牌'+(price&&r.gold<price?' · 钱不足':'')+'</small>')+btn('confirmCraft','确认'+S.services[craft],'prime',!ok)+'</div>')
}
// 试招只使用独立战斗对象。撤步快照仅放在内存里，离开即释放。
let historySteps=[],labPicking=false,labIndex=-1;
const cardSort={type:'',cost:'',rarity:'',unseen:false};
const lookup=new Map();
function matchCard(v){
 if(cardSort.unseen&&bk.seen.cards.includes(v.id))return false;
 if(cardSort.type&&v.type!==cardSort.type||cardSort.rarity&&v.rarity!==cardSort.rarity)return false;
 if(cardSort.cost!==''&&Math.min(3,v.cost)!==+cardSort.cost)return false;
 return true
}
function corpus(v){
 if(!lookup.has(v.id))lookup.set(v.id,[v.style,v.rarity,v.type,S.pools[v.pool],heroes[v.owner]?.name||'公共',cardWords(v),cardWords({id:v.id,up:true})].join(' '));
 return lookup.get(v.id)
}
function filters(){
 return '<div class="libraryFilter">'+[['type','牌型',['锋','御','术']],['cost','气耗',['0','1','2','3']],['rarity','品级',['基础','寻常','珍奇','传说']]].map(([key,name,labels])=>'<select aria-label="'+name+'" data-filter="'+key+'"><option value="">全部'+name+'</option>'+labels.map(u=>'<option value="'+u+'" '+(u===cardSort[key]?'selected':'')+'>'+u+(key==='cost'?u==='3'?' 气以上':' 气':'')+'</option>').join('')+'</select>').join('')+btn('missing','未获得',cardSort.unseen?'on':'')+btn('clearSearch','重置')+'</div>'
}
function labHub(){
 const v=bk.lab,deck=S.tryDeck(v),cardsN=v.cards.length;
 const option=(key,list)=>'<select aria-label="'+({hero:'领航人',stage:'敌方进度',diff:'难度'})[key]+'" data-lab="'+key+'">'+list.map((n,i)=>'<option value="'+i+'" '+(v[key]===i?'selected':'')+'>'+n+'</option>').join('')+'</select>';
 const group=v.team.map((id,i)=>'<div class="labUnit">'+btn('swapEnemy:'+i,monster(id)+'<strong>'+foes[id].name+'</strong><small>'+(i===0?'主敌':'随从')+' · 替换</small>')+(i?btn('removeUnit:'+i,'撤下'):'')+'</div>').join('');
 const avg=(deck.reduce((a,c)=>a+S.cost(c),0)/deck.length).toFixed(1);
 return box('试招台 · 自选对局',
 '<p class="labHint">可随时撤步重试。这里只保存阵容和牌表，正式航程、图鉴与奖励不受影响。</p>'+
 '<div class="labFields">'+option('hero',heroes.map(h=>h.name))+option('diff',winds.map((w,i)=>(i+1)+' · '+w[0]))+option('stage',['初航','远航','深海'])+btn('labSeed','换图号 '+v.seed)+'</div>'+
 '<div class="labEnemies">'+group+(v.team.length<3?btn('swapEnemy:'+v.team.length,'＋ 增援','addFoe'):'')+'</div>'+
 '<div class="labSummary"><b>自选 '+cardsN+' / 18</b>　'+['锋','御','术'].map(t=>tag(t+' '+deck.filter(c=>cards[c.id].type===t).length)).join('')+tag('均耗 '+avg)+'</div>'+
 '<div class="labDeck">'+deck.map((c,i)=>btn('removeLab:'+i,pic(c.id)+'<span>'+esc(S.label(c))+'</span><small>'+(i<cardsN?'×':'补')+'</small>','',i>=cardsN)).join('')+'</div>'+
 '<p>不足 10 张会用起始牌补齐。点自选牌可移除。主敌决定海域、战斗类型和拆招条件。</p>'+
 '<div class="labAction">'+row(btn('labClean','清空', '',!cardsN),btn('labCopy','取航程牌组','',!bk.run),btn('labCards','＋ 加牌','',cardsN>=18),btn('fort:practice','守关'),btn('labBegin','开战　›','prime'))+'</div>','labHub')
}
function finishPractice(){
 historySteps=[];r=bk.run;modal='lab';view='home';selected=-1;labPicking=false
}
function openPicker(kind,index){
 labPicking=true;labIndex=index;tab=kind;filter=-1;query='';page=0;
 Object.assign(cardSort,{type:'',cost:'',rarity:'',unseen:false});modal='archive'
}
function labAction(a,i,j){
 if(a==='lab'){labPicking=false;modal='lab'}
 else if(a==='labCards')openPicker('cards',-1);
 else if(a==='swapEnemy')openPicker('foes',i);
 else if(a==='removeUnit'){if(i>0)bk.lab.team.splice(i,1)}
 else if(a==='labFoe'){bk.lab.team[labIndex]=i;modal='lab';labPicking=false}
 else if(a==='addLab'){
  if(bk.lab.cards.length>=18)return tell('试招牌表已满，请先移除一张。');
  if(S.collectable(i))bk.lab.cards.push({id:i,up:j===1});
  modal=labPicking&&bk.lab.cards.length<18?'archive':'lab';labPicking=modal==='archive'
 }
 else if(a==='labSeed')bk.lab.seed=seed();
 else if(a==='labClean')bk.lab.cards=[];
 else if(a==='labCopy'){
  if(!bk.run)return;
  bk.lab.cards=bk.run.deck.filter(S.collectable).slice(0,18).map(c=>({id:c.id,up:!!c.up}));
  bk.lab.hero=bk.run.hero
 }
 else if(a==='removeLab')bk.lab.cards.splice(i,1);
 else if(a==='labBegin'){
  save();historySteps=[];r=S.drill(bk.lab);modal='';selected=-1;view='run';labPicking=false;render();return
 }
 else if(a==='labUndo'){
  if(!historySteps.length||!r.practice)return;
  r=historySteps.pop();modal='';selected=-1;render();return
 }
 else if(a==='labQuit'){finishPractice();render();return}
 if(!['labCards','swapEnemy','lab'].includes(a))save();
 render();
 if(a==='addLab'&&modal==='archive')tell('已加入 '+cards[i].name+' · '+bk.lab.cards.length+' / 18')
}
function archive(){
 const sections={cards:'卡牌',foes:'敌谱',omens:'千相异禀',relics:'奇珍',seas:'海图',pairs:'合契',events:'异闻',ends:'结局'};
 let list=tab==='cards'?S.coreCards():tab==='omens'?S.omens.catalog:tab==='foes'?[...foes.slice(241),...foes.slice(0,241)]:tab==='relics'?relics:tab==='seas'?seas:tab==='events'?events:tab==='pairs'?bk.seen.pairs.map(id=>({id,name:cards[Math.floor(id/1024)]?.name+'·'+cards[id%1024]?.name})):S.endings.map(([name,story],id)=>({id,name,story}));
 const seen=tab==='cards'?bk.seen[tab].filter(S.collectable):bk.seen[tab],total=list.length;
 list=list.filter(v=>(tab!=='cards'||matchCard(v))&&(filter<0||tab!=='cards'||v.pool===filter)&&(!query||(v.name+' '+(tab==='cards'?corpus(v):tab==='omens'?[runeNo(v),v.when,v.first,v.second,v.hint].join(' '):tab==='relics'?v.desc:tab==='foes'?(v.secret?'镜海':seas[v.area].name)+' '+v.rank+' '+(v.sigil?['咒印',v.sigil.title,v.sigil.desc,v.sigil.rule,artSearch(v)].join(' '):''):tab==='events'?seas[v.sea]?.name||'四海':'')).includes(query)));
 const pages=Math.max(1,Math.ceil(list.length/12));page=Math.max(0,Math.min(pages-1,page));
 return box((labPicking?'试招选取　':'万象图鉴　')+seen.length+' / '+total,
 (labPicking?row(btn('lab','← 返回试招台','prime'),tag(tab==='cards'?'牌表 '+bk.lab.cards.length+'/18':'选择第 '+(labIndex+1)+' 名敌人')):
 '<div class="tabs">'+Object.keys(sections).map(k=>btn('arch:'+k,sections[k],k===tab?'on':'')).join('')+'</div>')+(tab==='cards'?filters():'')+
 row('<input type="search" id="query" placeholder="搜索名称或效果" value="'+esc(query)+'">',btn('search','查找'),tab==='cards'?'<select id="pool"><option value="-1">所有流派</option>'+S.pools.map((p,i)=>'<option value="'+i+'" '+(filter===i?'selected':'')+'>'+p+'</option>').join('')+'</select>':'',btn('pg:-1','‹','',page===0),tag((page+1)+' / '+pages),btn('pg:1','›','',page===pages-1))+
 '<div class="'+(tab==='cards'?'cards':'collection')+'">'+list.slice(page*12,page*12+12).map(d=>{
  const k=d.id,has=seen.includes(k);
  if(tab==='cards')return card(d,'study:'+k,has?'known':'');
  if(tab==='omens')return btn('omen:'+k,omenIcon(d)+'<div><b>'+(has?'◆ ':'')+d.name+'</b><small>第 '+runeNo(d)+' 号 · '+d.when+'</small></div>','omenEntry');
  if(labPicking&&tab==='foes')return btn('labFoe:'+k,monster(k)+'<div><strong>'+d.name+'</strong><small>'+(d.secret?'镜海':seas[d.area].name)+' · '+d.rank+' · '+d.moves.length+' 式</small></div>','entry');
  if(tab==='foes')return btn('beast:'+k,monster(k)+'<div><b>'+(has?'◆ ':'')+d.name+'</b><small>'+(d.secret?'镜海':seas[d.area].name)+' · '+d.rank+' · '+(d.sigil?d.sigil.title+' · '+magic.arts[d.artId].name:d.moves.length+' 式')+'</small></div>','entry');
  if(tab==='pairs')return card({id:Math.floor(k/1024),link:{id:k%1024}});
  return '<div class="entry">'+(tab==='relics'?obj(k):tab==='foes'?monster(k):tab==='seas'?monster(S.regional(k,'首领')[0]):'')+'<div><b>'+(has?'◆ ':'')+(tab==='ends'&&!has?'待解锁':d.name)+'</b><small>'+
   (tab==='foes'?(d.secret?'镜海':seas[d.area].name)+' · '+d.rank+' · '+d.moves.length+' 式'+(d.rank==='首领'?' · '+d.phase:''):tab==='relics'?d.desc:tab==='seas'?d.rule:tab==='events'?(seas[d.sea]?.name||'四海')+' · '+(has?d.body:'未曾遇见'):has?d.story:S.hint[k])+'</small></div></div>'
 }).join('')+(list.length?'':'<p>暂无记录。合契后会留下配方。</p>')+'</div>')
}
function partners(){
 const ctx=view==='run'?r:null,duo=S.partners(ctx),talents=S.training(ctx);
 return box('双星同行','<p>'+S.linkRule(ctx)+'上限 6。3 点支援，6 点合击。每回合只能支援一次。通过章节可学新搭档技。</p>'+(ctx?.surge?artRule():!ctx||ctx.gale?'<p><b>借力</b>　当轮已用两类付费牌积累默契，最后手动打出御牌且没用支援，收势时获得 6 甲。每次用甲完全挡下攻击时，向来袭者反弹等量穿甲伤害，每轮合计最多 18 点。</p>':'')+'<div class="companions">'+[0,1].map(i=>'<div>'+pair(i,true)+'<h3>'+duo[i][0]+' · '+duo[i][1]+'</h3><p>'+duo[i][2]+'</p><label class="file" data-plate="e3">导入个人立绘<input data-import="'+i+'" type="file" accept="image/png,image/webp,image/jpeg"></label>'+btn('resetPic:'+i,'还原')+'</div>').join('')+'</div><p>合击 · '+duo[2][2]+'</p><small>自选立绘仅存于此设备，建议使用透明背景的 PNG 或 WebP。</small>'+row(...(r?.talents||[]).map(i=>tag(talents[i].join(' · ')))))
}
function pop(){
 if(!modal)return '';
 if(modal==='planStudio')return trialPanel();
 if(modal==='seaShow')return stagePanel();
 if(modal==='fort')return watch.panel();
 if(modal==='trade')return exchange.panel();
 const b=r?.b;
 if(modal==='dock')return dock.popup();
 if(modal==='mind')return councilPanel(b);
 if(modal==='counter')return counterBox(b);
 if(modal==='reflected')return box('镜海 · 鉴渊天子','<p>镜中将依次出现这三张牌。出御挡锋、出术绕御、出锋截术，成功还会获得 4 甲。半血后，镜中次序反转。</p>'+plainCardSet(S.reprise(r),'')+'<p>满血入战，至少有两枚罗盘。保留最后海域的气候，不带前尘回响。战败仍可选择原结局，战胜额外 1200 分并开启「镜外有海」。</p>'+row(btn('close','返回'),btn('do:reflection','应战 · 仅一次','prime')));
 if(modal==='scheme')return scheme(b);
 if(modal==='pressure')return pressBox();
 if(modal==='lab')return labHub();
 if(modal==='perform'){
  const h=heroes[focused];
  return box(h.name+'　·　'+h.title,'<div class="pilotPreview"><div>'+audition(h.id,0,true)+'</div><div class="pilotWords"><p><b>'+h.skill+'</b>　'+h.passive+'</p>'+novaNotes(h.id)+row(btn('close','返回选人','prime'))+'</div></div>','smallbox practiceModal pilotModal')
 }
 if(modal==='archive')return archive();
 if(modal==='beast')return beastPage(foes[focused]);
 if(modal==='omen')return omenPage();
 if(modal==='partners')return partners();
 if(modal==='craft')return craftPage();
 if(modal==='confirm')return question('另启新航','现有航程将结束，已收集的图鉴和历次航海志保留。','launch','开始新航程');
 if(modal==='abandon'&&r?.berth)return question('离开镜海','结束加赛，保留原有结局。不能再次应战。','do:quit','离开镜海');
 if(modal==='abandon')return question('结束本局','将记为一次主动返航，无法继续本局。','do:quit','结束本局');
 if(modal==='trials')return box('百劫令 · '+bk.seen.trials.length+' / 100',
 row(btn('chart:-1','上卷','',chartPage===0),tag('第 '+(chartPage+1)+' / 10 卷'),btn('chart:1','下卷','',chartPage===9))+'<div class="collection">'+trials.slice(chartPage*10,chartPage*10+10).map(t=>btn('trial:'+t.id,'<b>'+(bk.seen.trials.includes(t.id)?'◆ ':'')+(t.id+1)+' · '+t.name+'</b><small>'+t.goal+'并击破首领。</small><small>'+t.rules.map(i=>S.rules[i][0]).join(' / ')+' · '+winds[t.diff][0]+'</small>','trialCard')).join('')+'</div>');
 if(modal==='hunt'&&r?.hunt&&r.screen==='map')return huntView.panel(r);
 if(modal==='port')return portInfo();
 if(modal==='honors')return milestones();
 if(modal==='mirror'){
  const c=r.refraction[focused];
  return box('潮隙 · '+S.label(c),plainCardSet([c])+gloss(c)+row(btn('close','返回'),btn('do:mirror:'+focused,'损失 '+r.echoToll+' 生命换取','prime',r.hp<=r.echoToll)),'smallbox cardPanel')
 }
 if(modal==='forms'&&b&&r.surge)return reservePage(b);
 if(modal==='ritual'&&b&&r.surge)return ritualPage(b);
 if(modal==='handInfo'){
  const c=b.hand[selected],v=cards[c.id];
  return box(S.label(c),' <p>'+v.style+' · '+v.rarity+' · 实付 '+S.playCost(r,c)+' 气</p>'+(r.surge&&magic.payment(r,selected)?artNow(r):'')+(S.fatigue(r,c)?'<p>本轮同一张牌已打出 '+c.visits+' 次，回收费用 +'+S.fatigue(r,c)+'。下轮清零。</p>':'')+'<div class="cards">'+card(c,'','',S.playCost(r,c))+'</div>'+'<p>'+cardWords(c,true)+'</p>'+gloss(c)+row(btn('do:left:'+selected,'移到最左','',selected<=0),btn('close','返回战场','prime')),'smallbox cardPanel')
 }
 if(modal==='deck'||modal==='pile'||modal==='startDeck'){
  const pile=modal==='deck'?r.deck:modal==='startDeck'?S.newRun(cfg).deck:b[focused],cs=focused==='draw'&&modal==='pile'?pile.slice().sort((a,b)=>a.id-b.id):pile;
  return box((modal==='deck'?'航行牌组':modal==='startDeck'?'初始牌组':({draw:'抽牌堆 · 顺序隐藏',dis:'弃牌堆',ashes:'焚牌堆'})[focused])+'　'+cs.length,cs.length?plainCardSet(cs):'<p>暂无卡牌</p>')
 }
 if(modal==='bag')return inventory();
 if(modal==='replace')return box('装上'+relics[focused].name,'<p>请选择卸下哪一件。行囊保留原物，战斗外可以随时换回。</p><div class="collection">'+r.equip.map(id=>relicBox(id,'do:equip:'+focused+':'+id)).join('')+'</div>')
 if(modal==='medicine'){
  const d=items[r.bag[focused]],budget=dock.tasks.limits();return box(d.name,row(obj(64+d.id),d.desc)+row(b?btn('do:potion:'+focused,b.hexes?.flask?'本轮禁用':'使用','prime',b.hexes?.flask||budget?.moves===0||budget?.potions===0):'',budget?'':btn('drop:'+focused,'丢弃'),btn('bag','返回行囊')),'smallbox')
 }
 if(modal==='drop')return question('丢弃药品',items[r.bag[focused]].name+' 将从行囊中移除。','do:discard:'+focused,'丢弃');
 if(modal==='goods'){
  const s=r.stock[focused],d=s.item!=null?items[s.item]:relics[s.relic],full=s.item!=null&&r.bag.length>=S.capacity(r);
  return box('确认购买',(s.c?plainCardSet([s.c]):row(obj(s.item!=null?s.item+64:s.relic),d.name+' · '+d.desc))+row(btn('close','返回'),btn('do:buy:'+focused,full?'药袋已满':s.price+' 钱 · 购买','prime',full||s.price>r.gold)),'smallbox')
 }
 if(modal==='reward'||modal==='blood'||modal==='study'){
  const c=modal==='study'?{id:focused}:modal==='reward'?r.loot.choices[focused]:r.sacred[focused];
  return box(S.label(c)+' · '+cards[c.id].rarity,'<p>'+S.pools[cards[c.id].pool]+' · '+cards[c.id].style+' · '+(c.up?'已精炼':'原牌与精炼效果')+'</p>'+plainCardSet(c.up?[c]:[c,{...c,up:true}])+'<p>'+cardWords(c,true)+'</p>'+gloss(c)+row(btn('close','返回'),modal==='study'?btn('addLab:'+c.id+':0','试招 + 原牌','',bk.lab.cards.length>=18)+btn('addLab:'+c.id+':1','试招 + 精炼','prime',bk.lab.cards.length>=18):btn('do:'+(modal==='blood'?'blood':'pick')+':'+focused,modal==='blood'?'失去 7 生命换取':'加入牌组','prime',modal==='blood'&&r.hp<=7)),'smallbox cardPanel')
 }
 if(modal==='seal'||modal==='memory'){
  const list=modal==='seal'?r.memories:bk.memories;
  return box('前尘回响','<p>从实战中连续打出的三张牌。继承可以每战将它们加入手中一次，用后焚去。迎战时，前三轮依次打出对应牌色可以化解旧我攻击。</p>'+(modal==='memory'?btn('mem:0:0','不携带'):'')+list.map((m,i)=>'<div class="record">'+esc(m.signature)+row(modal==='seal'?btn('inscribe:'+i,'记录此招'):btn('mem:1:'+i,'继承')+btn('mem:2:'+i,'迎战旧我'))+'</div>').join(''))
 }
 if(modal==='log')return box('航海战报',r.log.slice().reverse().map(s=>'<p>'+esc(s)+'</p>').join(''));
 if(modal==='rules')return box('星路与海况','<p><b>'+S.windName(r)+'</b>　'+(r.storm?(r.surge?winds:r.gale?S.galeWinds:S.stormWinds)[r.diff][1]+(r.surge?magic.describe(r)+artRule()+(b?waters(b):''):'')+'</p><p>千相异禀　'+S.omens.explain(r.diff,!r.gale)+S.omens.caveat+'</p><p>护阵　多敌开战时，生命最高者披甲。之后每轮，上一轮损血最多且至少损失 10 点的敌人披甲。追击　你一轮打出至少两张锋而没有御，下一轮敌人可能追击，打出御牌即可化解。':'旧航次按启航时的强度继续。')+'</p>'+(r.charter?'<p>自定 · '+S.harbor.tags(r.charter).join(' · ')+'</p>':'')+challenge()+vowText()+threadText()+relayList()+'<p>'+chartNote()+'</p>'+(S.weather[b?.sky]?'<p><b>天候 · '+skyName(b)+'</b>　'+S.weather[b.sky][1]+'</p>':'')+'<p>海图沿金色航线逐站前进。带青点的战斗有特殊天候，点站点查看敌人的个体属性。悬停或点站点可查路线。点「标记路线」随时追踪；↻ 花 1 罗盘轮换该行内容，星印与连线固定。敌人个体生命在 91% 至 110% 间浮动，异质另计。招式基础攻击达到 5 时每段有 −1 至 +1 波动，意图显示已掷出的结果。</p>'+'<p>'+seas[r.sea].rule+'</p><p>'+S.flags[r.sail].join(' · ')+'</p>'+r.rules.map(k=>'<p>'+S.rules[k].join(' · ')+'</p>').join('')+'<p>图号 '+r.seed+'　'+r.stat.battles+' 胜　'+r.stat.joint+' 次合击</p>');
 if(modal==='status')return playerInfo();
 if(modal==='inspect')return inspectModal()
 if(modal==='chants')return box('十式船令','<p>每三张牌发动一次，顺序不限，跨回合积累。</p>'+Object.entries(chants).map(([k,[n,d]])=>'<p><b>'+k+' · '+n+'</b>　'+d+'</p>').join(''));
 if(modal==='settings')return box('设置',row(...Object.entries({sound:'音效',fx:'特效',guide:'提示'}).map(([k,n])=>btn('toggle:'+k,n+(bk.options[k]?' 开':' 关'),bk.options[k]?'on':'')))+'<p>出牌和选路后自动保存。'+(standalone?'独立试玩档。':'随当前游戏账号保存。')+'</p>'+row(!standalone&&view==='run'&&!r?.charter&&!r?.practice&&!dock.spectator()?btn('trade:orders','今日商单','tradeBtn'):'',btn('partners','搭档立绘'),r?.tape&&!r.tape.full&&!r.testBranch&&view==='run'?btn('dock:current','分享航迹'):'',view==='run'&&r&&!r.practice&&r.screen!=='result'?btn('abandon','放弃本局'):'',btn('exit','保存并返回')),'smallbox');
 return box('行舟指南',(standalone?'<p>独立试玩档与万史杀主账号分开。需要通商时，从万史杀大厅进入山海劫。</p>':'<h3>通商行</h3><p>从首页或开航设置进入。正规通关获得元宝、声望、经验和航印，首胜军令直接放进主账号的行囊。补给永久解锁，可自由装卸。今日同航与百劫令禁用补给。</p>')+'<h3>船长绝技</h3><p>出航前在试招中查看蓄势条件。战斗时点「备式」查看进度和实际效果预估。蓄满后，花气施展或留到下轮。绝技与备式每轮只能选一，每战限用一次绝技。</p><h3>咒潮 · 528 式</h3><p>开新航时生效。每轮可从备式中主动打一张锋、御或术，补足牌型。敌方会吟唱或在原招后附术。点战场上的法术名，或选一张手牌截咒。看清哪种牌免费，再决定是封存它、拿来防守还是留气净除污染。污染只影响当前战斗，收势时仍在手中才会发作。详情可在敌谱搜索招名或污染牌名。旧航迹和百劫令保留原规则。</p><h3>猎航</h3><p>自定航程和同舟可开启。每海前三个岔口，宿敌会预判你的路线并派兵。点军情可以探旗或反伏。夺旗更多的一方能改变首领的第一招。</p><h3>镇海司</h3><p>在首页反过来指挥怪物，挑战 24 海的 72 关。在试招台选「守关」可以自选阵容。选招、换序、设伏后点下令，战报会对照军师在同一局面的选择。</p><h3>同舟与自定航程</h3><p>首页可选择同舟或自定航程，独立保存。两至四席共用一副旗舰牌组与生命，按回合轮流掌舵。其他席位先发号令，舵手打出同类牌可呼应。打开「航海志」可回看和接手新航程。</p><h3>逆潮残局</h3><p>首页可直接练习 144 道一回合挑战。在战绩详情或单人航程结算后选择「逆转一回合」，将已发生的战局变为个人挑战。关卡沿用原局牌序，可撤步、看提示或换个解法。</p><h3>反读敌阵</h3><p>第二回合起，从敌情手册进入反读。敌人结合这趟航程里的公开战况，预判你的应对。可以支付 2 默契立约，达成条件后收回，并在下一回合多得 1 气。</p><h3>破印与借力</h3><p>24 片海域新增 528 名印兽。每逢偶数轮，点敌人看破印条件。收势时达成可获 7 甲，并造成其生命上限 10% 的穿甲伤害，最多 36 点。失手时，仍存活的印兽在行动后发动咒印。若本轮花气打过两类牌，最后一张手动牌为御且没用支援，收势得 6 甲，用甲完全挡下的攻击会反弹，合计最多 18 点。</p><h3>从第一战开始</h3><p>初航可选一叶舟 · 惊涛。第一阶的攻血已超过旧版无归。每阶都有施压与设伏。按施压提示依次出牌，收势时可获得 9 甲并反击。悬停或长按敌人查看本轮伤害、护甲抵挡与增减益，点敌人可展开敌情并锁定目标。点手牌看结算，再点一次出牌。也可拖到敌人身上。每回合通常 3 气，抽 5 张，手牌上限 10。结束后丢弃非留手牌，抽空时重洗弃牌。焚牌本战不再洗回。</p><p>敌人头顶显示本轮行动。甲挡伤，通常下轮清空。每张牌对同一敌人首击完整享受力量、星痕、蓄锋。后续段获得力量与星痕之和的一半，最多 2 点。坚守提高牌给的甲。虚弱降低攻击 25%，破绽使受击提高 35%。毒在轮末穿甲扣血，回春回复生命，二者与星痕每轮减一。机巧每点在轮末贡献 1 伤，打向一个随机敌人。反刺按攻击段反击。</p><h3>逆鳞与镜海</h3><p>精英和首领会亮出招谱。按顺序连续打出对应牌型，跨回合有效，寄潮兑现时可代替任意一格。点招谱，选择花一枚罗盘让首敌停手，或偷师存入招匣。每场可免费施展一次已存的招，用后消失。四章以上通关后可以额外挑战镜海，失败仍然保留本局结局。</p><h3>改写下一轮</h3><p>选牌后点寄潮，提前支付减免后的费用。延后一或两轮会减少一或两气，开局自动打出，原目标死亡会改打存活敌人。每轮限寄一张。拨针花一个罗盘迫使敌人换下一招，与海图转向共用。同一张实体牌反复回手，从本轮第三次打出起，每次多花 1 气，最多多花 4 气。不同副本分别计算，寄潮和复刻免加费。每轮最多出 24 张。</p><p>每三张触发船令。'+S.linkRule(view==='run'?r:null)+'点花火打群体、掩护挡伤，或攒满六点合击。通过营火、铸坊、行商合并两张牌，按先后顺序生效。</p><p>点手牌的「详解」可读术语和移牌，把目标放在最左端。战斗奇珍需要在行囊中装备，最多同时 6 至 8 件。生命上限最高比初始多 36。首领之后可选传承，失败重组牌组。每轮首张合契牌减 1 气，后续合契牌按原价，最高 4 气。完成家书、星路或悬赏，可以解锁不同结局，共 22 种。数字键选牌，回车打出，空格结束，Esc 返回。</p>'+row(btn('chants','船令列表'),btn('partners','双星同行')))
}
let paintedFight;
function render(){
 if(modal!=='planStudio')rehearsal=null;
 hideScout();endReading=null;clearTimeout(toastTimer);$('#toast').classList.remove('shown');
 const setupTop=view==='setup'?$('.setup')?.scrollTop||0:0;
 const helmTop=view==='setup'?$('.setup .helm')?.scrollTop||0:0;
 const context=[view,modal,tab,page,modal==='trade'?exchange.page:modal==='dock'?dock.activePane:view==='fort'?watch.key:'',chartPage,craft,query].join('/');
 const fortScroll=view==='fort'&&main.dataset.screen===context?$('.watchPlan,.watchMap,.watchPaper')?.scrollTop||0:0;
 const dialogTop=modal&&main.dataset.screen===context?$('.modal .inside')?.scrollTop||0:0;
 main.dataset.screen=context;
 const chartX=view==='run'&&r.screen==='map'&&main.dataset.ship===r.act+'-'+r.row?$('.chartScroll')?.scrollTop:null;
 main.dataset.ship=view==='run'&&r.screen==='map'?r.act+'-'+r.row:'';
 const combat=view==='run'&&r.screen==='fight';
 const handX=combat?$('.hand')?.scrollLeft||0:0;
 const bg=view==='fort'?watch.scene:view==='home'||view==='setup'?'horizon':r.berth||r.practice&&r.reflected||r.screen==='ending'&&r.reflection?'mirrorsea':'sea'+r.sea;
 main.className=view+(dock.film?' viewing':'')+(view==='run'&&r?.fleet?' modeCrew':'')+(combat?' combat'+(r.sea>=12?' far':''):'')+(!bk.options.fx?' still':'');
 main.style.setProperty('--bg',image(bg));
 const content=view==='fort'?watch.render():view==='home'?home():nav()+(view==='setup'?setup():combat?fight():other());
 const overlay=pop();
 // Opening, paging and dismissing enemy / reserve details must leave the
 // underlying hand, decoded monsters and any running movement in place.
 if(combat&&content===paintedFight&&main.querySelector('.fight')){
  main.querySelector(':scope > .veil')?.remove();
  if(overlay)main.insertAdjacentHTML('beforeend',overlay)
 }else main.innerHTML=content+overlay;
 paintedFight=combat?content:null;
 S.motion?.sync(main);
 S.motion?.breathing?.bind(main,A,combat?r:null,bk.options.fx,modal);
 if(setupTop&&$('.setup'))$('.setup').scrollTop=setupTop;
 if(helmTop&&$('.setup .helm'))$('.setup .helm').scrollTop=helmTop;
 if(fortScroll){const el=$('.watchPlan,.watchMap,.watchPaper');if(el)el.scrollTop=fortScroll}
 if(dialogTop&&$('.modal .inside'))$('.modal .inside').scrollTop=dialogTop;
 if(combat){
  if(bk.options.fx)S.motion?.warm(A,r.hero,r.b);
  if(!modal)warmHand(r.b);
  const h=$('.hand');
  if(h){
   if(handX)h.scrollLeft=handX;
   const c=selected<0?null:h.querySelector('[data-a="hand:'+selected+'"]');
   if(c){const a=c.getBoundingClientRect(),b=h.getBoundingClientRect();if(a.left<b.left)h.scrollLeft+=a.left-b.left-4;else if(a.right>b.right)h.scrollLeft+=a.right-b.right+4}
  }
 }
 // Selecting another card, opening a tooltip or refreshing counters is not navigation.
 if(bk.options.fx&&(view==='setup'||modal==='lab'||modal==='beast'))S.motion?.warm(A,modal==='lab'?bk.lab.hero:modal==='perform'?focused:cfg.hero);
 const stage=$('.practiceDeck');
 if(stage&&bk.options.fx)S.motion?.warmFilm(A,+stage.dataset.hero,[{id:+stage.dataset.foe,hp:1}]);
 const sceneKey=[view,view==='run'?r.screen:'',modal,modal==='archive'?tab:modal==='trade'?exchange.page:modal==='dock'?dock.activePane:view==='fort'?watch.key:''].join('/');
 const pageEl=modal?$('.modal'):combat?$('.fight'):main.querySelector('section')||main;
 window.Folio89?.route(dlg,sceneKey,pageEl,'sea',combat&&!modal||view==='fort'&&!!watch.beat,!bk.options.fx);
 if(view==='fort'&&bk.options.fx&&watch.beat)S.motion?.replay(main,A,watch.beat);
 if(modal==='seaShow')launchReel(reel.paused?reel.position:0,reel.paused);
 if(saveWarning)tell(saveWarning)
 if(view==='run'&&r.screen==='map'){
  if(r.pin)pointRoute(...r.pin);
  const sc=$('.chartScroll'),current=$('.trailRow.here');
  if(sc&&current)sc.scrollTop=chartX??Math.max(0,current.offsetTop-sc.clientHeight*.35)
 }
}
function close(){if(modal==='seaShow'){modal=reel.from;clearReel();render();return}if(modal==='trade'&&exchange.close())return;if(view==='fort')return watch.back();if(dock.close())return;if(modal==='study'||modal==='omen'||modal==='beast'){modal='archive';render();return}if(labPicking&&modal==='archive'){labPicking=false;modal='lab';render();return}if(modal)modal='';else if(r?.practice)finishPractice();else if(selected>=0)selected=-1;else if(view!=='home')view='home';else if(!standalone){dlg.close();return}render()}
function handle(s){
 if(s.startsWith('trade:'))return exchange.handle(s);
 if(s.startsWith('fort:'))return watch.handle(s);
 if(view==='fort'){if(s==='close')watch.back();return}
 if(dock.handle(s))return;
 const [a,k,v]=s.split(':'),i=Number(k),j=Number(v);
 if(a.startsWith('lab')||['removeLab','removeUnit','swapEnemy','addLab'].includes(a))return labAction(a,i,j);
 if(a==='do'){
  if(k==='discard')modal='bag';
  return command(k,j,Number(s.split(':')[3]))
 }
 switch(a){
 case 'weigh':case 'sketch':return sketch(a,k,j);
 case 'onDeck':case 'browse':case 'filmPlay':case 'filmAct':case 'filmLoop':case 'filmRate':return reelCommand(a,i,k,j);
 case 'take':{
  const el=$('.practiceDeck');if(el&&bk.options.fx)S.motion.preview(main,A,+el.dataset.hero,+el.dataset.foe,i);return
 }
 case 'compare':S.motion.stop();focused=i;render();return;
 case 'close':return close();
 case 'lock':modal='';return command('target',i);
 case 'inspect':focused=Number.isInteger(i)?i:r.b.target;modal='inspect';break;
 case 'exit':if(!standalone){dlg.close();return}modal='';view='home';break;
 case 'home':modal='';view='home';break;
 case 'resume':view='run';selected=-1;break;
 case 'new':view='setup';cfg.seed=seed();if([3,4].includes(cfg.mode))cfg.mode=0;break;
 case 'daily':view='setup';cfg.mode=3;break;
 case 'school':cfg.school=i;break;
 case 'hero':case 'mode':case 'sail':case 'wind':
  if(a==='sail')cfg.sail=(cfg.sail+1)%6;else cfg[a==='wind'?'diff':a]=i;
  if(a==='mode'&&i===4)modal='trials';break;
 case 'trial':cfg.trial=i;cfg.mode=4;view='setup';modal='';break;
 case 'chart':chartPage+=i;break;
 case 'reroll':cfg.seed=seed();break;
 case 'begin':if(bk.run&&bk.run.screen!=='result')modal='confirm';else return launch();break;
 case 'launch':return launch();
 case 'ascend':case 'retry':case 'replay':{
  const {seed,hero,diff,mode,trial,sail,school=-1}=a==='replay'?bk.history[i]:r;
  Object.assign(cfg,{seed,hero,diff:a==='ascend'?Math.min(9,diff+1):diff,mode,trial,sail,school,memoryMode:0});modal='';view='setup';break
 }
 case 'pursuit':if(r?.hunt&&r.screen==='map')modal='hunt';break;
 case 'port':focused=[i,j];modal='port';break;
 case 'hand':if(selected===i&&!S.blocked(r,i))return command('play',i);selected=i;break;
 case 'cancel':selected=-1;break;
 case 'toggle':bk.options[k]=!bk.options[k];save();break;
 case 'craft':if(r.screen==='shop'&&(r.usedService||r.gold<S.tradeCost(r,45)))return tell('本次服务已使用或钱不足');craft=k;ix=iy=-1;modal='craft';break;
 case 'choose':if(craft==='fuse'&&ix>=0&&i!==ix&&iy<0)iy=i;else{ix=i;if(craft==='fuse')iy=-1}break;
 case 'gem':iy=i;break;
 case 'confirmCraft':return command('craft',craft,[ix,iy]);
 case 'missing':cardSort.unseen=!cardSort.unseen;page=0;break;
 case 'clearSearch':Object.assign(cardSort,{type:'',cost:'',rarity:'',unseen:false});query='';filter=-1;page=0;break;
 case 'arch':tab=k;query='';filter=-1;page=0;break;
 case 'pg':page+=i;break;
 case 'search':query=$('#query').value.trim();page=0;break;
 case 'mem':cfg.memoryMode=i;cfg.memoryId=j;modal='';break;
 case 'inscribe':S.remember(bk,r.memories[i]);save();modal='';render();tell('连招已记入前尘');return;
 case 'resetPic':customs[i]=null;try{localStorage.removeItem(key+'pic'+i)}catch{}break;
 default:modal=a;focused=a==='pile'?k:i
 }
 render()
}
let drag=null,ignore=0,lastTap='',tapCandidate=null;
// 部分触屏在刚结束滑动后只派发指针事件，不补发 click。
// 战场只接管落在原按钮上的轻点，滑动、长按、换手或重绘都取消。下一次独立按下立即解除防重。
root.addEventListener('pointerdown',e=>{
 lastTap=e.pointerType||'';ignore=0;tapCandidate=null;
 if(!e.isPrimary||e.button!==0||!['touch','pen'].includes(lastTap)||view!=='run'||r?.screen!=='fight'||modal)return;
 const src=e.target.closest('button[data-a]:enabled');if(!src)return;
 tapCandidate={id:e.pointerId,src,x:e.clientX,y:e.clientY,scroll:src.parentElement.scrollLeft,at:e.timeStamp}
},true);
root.addEventListener('pointermove',e=>{
 const t=tapCandidate;if(t&&(e.pointerId!==t.id||Math.hypot(t.x-e.clientX,t.y-e.clientY)>10))tapCandidate=null
},true);
root.addEventListener('pointercancel',()=>{tapCandidate=null},true);
root.addEventListener('contextmenu',()=>{tapCandidate=null},true);
root.addEventListener('pointerup',e=>{
 const t=tapCandidate;tapCandidate=null;
 if(window.WssInkTips?.held(e)||!t||t.id!==e.pointerId||!t.src.isConnected||modal||drag?.ghost||Math.hypot(t.x-e.clientX,t.y-e.clientY)>10||Math.abs(t.src.parentElement.scrollLeft-t.scroll)>3)return;
 if(e.timeStamp-t.at>680||root.elementFromPoint(e.clientX,e.clientY)?.closest('button[data-a]:enabled')!==t.src)return;
 drag=null;ignore=Date.now()+400;
 if(t.src.matches('.enemy'))handle('inspect:'+t.src.dataset.a.split(':')[2]);
 else handle(t.src.dataset.a)
},true);
root.addEventListener('click',e=>{
 // 轻点或拖出手牌可能在新弹窗出现后补发 click。遮罩与按钮要一起去重。
 if(e.detail!==0&&Date.now()<=ignore){e.preventDefault();return}
 const button=e.target.closest('button[data-a]');
 if(button&&!button.disabled){
  if(button.matches('.enemy')&&(lastTap==='touch'||lastTap==='pen'||e.pointerType==='touch'||e.pointerType==='pen'||e.detail===0||e.target.closest('.statuses,.intention,.meter,.unitName')||r?.b?.target===+button.dataset.a.split(':')[2])){
   return handle('inspect:'+button.dataset.a.split(':')[2])
  }
  handle(button.dataset.a)
 }
 else if(e.target.classList.contains('veil'))close()
});
if(!standalone&&typeof CardDrag!=='undefined'){
 const {bind,zone}=CardDrag;
 bind('.sea-drag-card',source=>{
   const a=source.dataset.a||'',i=+a.split(':')[1],zones=[];
   const skin=bk?.options.fx===false?null:undefined;
   if(!a.startsWith('hand:')){
     const preview=!source.disabled&&/^(study|blood|reward|choose|goods):/.test(a);
     const note=a.startsWith('choose:')?'选牌':'查看';
     if(preview){
       const y=source.getBoundingClientRect().top>innerHeight/2?10:innerHeight-63;
       const sticky=a.startsWith('choose:')&&$('.sticky');
       zones.push(sticky?zone(sticky,'松手'+note,()=>handle(a),note):
         zone(main,'松手'+note,()=>handle(a),note,new DOMRect(innerWidth*.22,y,innerWidth*.56,52)))
     }
     return {zones,skin,hint:preview?'拖到提示区'+note:'查看牌面 · 松手归位'}
   }
   const game=r,b=r?.b,card=b?.hand[i];
   if(!card||modal||view!=='run'||r.screen!=='fight')return;
   const valid=()=>!modal&&view==='run'&&game===r&&r.screen==='fight'&&r.b===b&&b.hand[i]===card&&writable();
   const reason=S.blocked(r,i),label=S.label(card);
   function play(j){
     if(!valid()||S.blocked(r,i))return false;
     if(j!=null)return command('aim',i,j);
     command('play',i)
   }
   for(const enemy of $$('.fight .enemy')){
     const j=+enemy.dataset.a.split(':')[2];
     zones.push(zone(enemy,reason||'松手对'+foes[b.enemies[j].id].name+'出牌',reason?null:()=>play(j)))
   }
   for(const slot of $$('.fight .delay')){
     const wait=+slot.dataset.a.split(':')[3],why=S.blocked(r,i,wait);
     zones.push({...zone(slot,why||'寄潮 · '+wait+' 回合后打出',why?null:()=>{
       if(!valid()||S.blocked(r,i,wait))return false;
       command('delay',i,wait)
     }),geometric:true})
   }
   for(const el of [$('.fight .stage'),$('.fight .play')])
     zones.push({...zone(el,reason||'松手打出 · '+label,reason?null:()=>play()),quiet:true});
   return {zones,skin,hint:reason||'拖向敌人或寄潮位',valid}
 });
}else{
// 独立版共享同一套目标与寄潮规则；横向滑动保留给手牌滚动。
function cancelDrag(){
 if(!drag)return;
 drag.ghost?.remove();drag.path?.remove();drag.over?.classList.remove('seaDrop','blockedDrop');
 if(drag.src?.hasPointerCapture?.(drag.id))drag.src.releasePointerCapture(drag.id);
 drag=null
}
function landing(e){
 const el=root.elementFromPoint(e.clientX,e.clientY);
 return el?.closest('.enemy,.delay,.player,.play')||null
}
root.addEventListener('pointerdown',e=>{
 if(modal||!e.isPrimary||e.button!==0||view!=='run'||r?.screen!=='fight')return;
 const el=e.target.closest('[data-a^="hand:"]');if(!el)return;
 const i=Number(el.dataset.a.split(':')[1]);
 drag={i,id:e.pointerId,src:el,x:e.clientX,y:e.clientY,card:r.b.hand[i],battle:r.b}
});
root.addEventListener('pointermove',e=>{
 const d=drag;if(!d||d.id!==e.pointerId)return;
 if(!d.src.isConnected||modal||r?.b!==d.battle)return cancelDrag();
 const dy=d.y-e.clientY,dx=e.clientX-d.x;
 if(!d.ghost){
  if(dy<11||dy<Math.abs(dx)*.67)return;
  d.src.setPointerCapture?.(d.id);
  const ghost=document.createElement('div');
  ghost.className='guideDrag';main.appendChild(ghost);d.ghost=ghost;
  const path=document.createElementNS('http://www.w3.org/2000/svg','svg');
  path.setAttribute('class','seaThread');path.innerHTML='<path fill="none"/><circle r="7"/>';main.appendChild(path);d.path=path;
  hideScout()
 }
 const hover=landing(e);
 if(d.over!==hover)d.over?.classList.remove('seaDrop','blockedDrop');
 d.over=hover;
 const el=d.ghost,frame=main.getBoundingClientRect(),x=e.clientX-frame.left,y=e.clientY-frame.top;
 const wait=hover?.matches('.delay')?Number(hover.dataset.a.split(':')[3]):0;
 const idx=hover?.matches('.enemy')?Number(hover.dataset.a.split(':')[2]):r.b.target;
 const err=S.blocked(r,d.i,wait);
 if(hover)hover.classList.add(err?'blockedDrop':'seaDrop');
 el.textContent=err||(!hover?'松手取消':wait?'寄潮 · '+wait+' 轮后':S.label(d.card)+' → '+foes[r.b.enemies[idx].id].name);
 el.style.left=Math.max(4,Math.min(frame.width-el.offsetWidth-4,x-el.offsetWidth/2))+'px';el.style.top=Math.max(2,y-el.offsetHeight-25)+'px';
 const sx=d.x-frame.left,sy=d.y-frame.top;
 d.path.firstElementChild.setAttribute('d','M'+sx+' '+sy+' Q'+sx+' '+(y+18)+' '+x+' '+y);
 d.path.lastElementChild.setAttribute('cx',x);d.path.lastElementChild.setAttribute('cy',y)
});
root.addEventListener('pointercancel',cancelDrag);window.addEventListener('blur',cancelDrag);
root.addEventListener('pointerup',e=>{
 const d=drag;if(!d||e.pointerId!==d.id)return;
 const over=landing(e),moved=d.y-e.clientY>=28;
 if(d.ghost||moved)ignore=Date.now()+360;
 cancelDrag();
 if(!moved||!over||modal||view!=='run'||r?.screen!=='fight'||r.b!==d.battle||r.b.hand[d.i]!==d.card||!writable())return;
 const wait=over.matches('.delay')?Number(over.dataset.a.split(':')[3]):0,err=S.blocked(r,d.i,wait);
 if(err)return tell(err);
 if(wait)return command('delay',d.i,wait);
 if(over.matches('.enemy'))return command('aim',d.i,Number(over.dataset.a.split(':')[2]));
 command('play',d.i)
});
}
root.addEventListener('input',e=>{dock.input(e.target);if(e.target.id==='seed')cfg.seed=+e.target.value||1});
root.addEventListener('change',e=>{
 if(dock.field(e.target))return;
 if(e.target.dataset.lab){bk.lab[e.target.dataset.lab]=+e.target.value;save();render();return}
 if(e.target.dataset.filter){cardSort[e.target.dataset.filter]=e.target.value;query=$('#query')?.value.trim()||'';page=0;render();return}
 if(e.target.id==='pool'){filter=+e.target.value;page=0;render()}
 if(e.target.dataset.import!=null){
  const f=e.target.files?.[0],i=+e.target.dataset.import;if(!f)return;
  if(!/^image\/(png|webp|jpeg)$/.test(f.type)||f.size>1400000)return tell('请选择 1.4 MB 以内的 PNG、JPG 或 WebP。');
  const rd=new FileReader();rd.onload=()=>{const img=new Image();img.onload=()=>{customs[i]=rd.result;try{localStorage.setItem(key+'pic'+i,rd.result)}catch{tell('空间不足，本次临时使用')}render()};img.onerror=()=>tell('图片无法读取');img.src=rd.result};rd.readAsDataURL(f)
 }
});
for(let i=0;i<2;i++)try{const t=localStorage.getItem(key+'pic'+i);if(/^data:image\/(png|webp|jpeg);base64,[A-Za-z0-9+/=]+$/.test(t))customs[i]=t}catch{}
dlg.addEventListener('cancel',e=>{e.preventDefault();close()});
dlg.addEventListener('keydown',e=>{
 e.stopPropagation();
 if(e.repeat||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
 if((e.key==='Enter'||e.key===' ')&&root.activeElement?.matches('button,select'))return;
 if(root.activeElement?.matches('input,textarea')){if(e.key==='Enter'&&root.activeElement.id==='query')handle('search');return}
 if(view!=='run'||modal||r.screen!=='fight')return;
 const n=+e.key-1;
 if(Number.isInteger(n)&&n>=0&&r.b.hand[n])handle('hand:'+n);
 else if(e.key===' '){e.preventDefault();command('end')}
 else if(e.key==='Enter'&&selected>=0){e.preventDefault();command('play',selected)}
});
dlg.addEventListener('close',()=>{if(dlg.open)return;clearReel();rehearsal=null;S.motion?.stop();S.motion?.breathing?.clear();dock.reset();watch.reset();exchange.reset();account=null;owner=null});
const gate=document.getElementById('gate-shanhai');
gate?.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();open()});
window.Shanhai={open};
if(standalone)open()
})(globalThis.ShanhaiLib);
