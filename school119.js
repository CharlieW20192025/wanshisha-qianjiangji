/* 模式学堂。练习只在本页演算，正式对局由原场馆独立启动。 */
(function(root){
'use strict';
const by=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const routes={tome:'tome',nian:'nian','5p':'five','8p':'eight','3p':'brawl','1v1':'duel',guozhan:'nation',doudizhu:'landlord',boss:'boss',endless:'endless'};
const buttons={tutorial:'btn-start-tutorial',ink:'gate-ink',crane:'open-crane',edge:'gate-edge',tide:'gate-tide',sea:'gate-shanhai',league:'league95',star:'gate-star93',realm:'gate-shan113',bag:'btn-stage-bag',prison:'pr-open',account:'btn-header-account',journey:'journey-open',gallery:'btn-stage-gallery',vip:'vip89',mail:'inbox81'};
const label={tutorial:'开始实战教学',academy:'打开武将研习',drawer:'打开战前设置',poker:'前往这桌',trial:'前往此境',arcade:'挑战本场',court:'设置身份局',mode:'去点将',cover:'回到封面',garden:'去游园',chase:'去跑酷',relay:'去追鹤',cinema:'去影院',account:'查看账号',journey:'查看征程',super:'前往星途',wish:'打开心愿簿',mail:'打开邮箱'};
let data,all,route,display,card,modal,$,search,select,catalog,body,counter,foot,owner,completed=new Set(),variant=0,board,answer,selection;
function library(){
 if(all)return;
 data=WssScholar119.catalog();all=new Map(data.docs.map(c=>[c.id,c]));route=data.starters.map(k=>all.get(k)).filter(Boolean);
 for(const c of data.docs)c.find=[c.title,c.goal,c.tag,c.group,...c.steps].join(' ').toLowerCase()
}
function init(){
 if(modal)return;
 library();
 modal=document.createElement('dialog');modal.id='school119';modal.setAttribute('aria-labelledby','learnTitle119');
 modal.innerHTML='<div class="s119shell">'+
 '<div class="s119head"><button data-do="back" type="button" class="s119back">‹ 目录</button>'+
 '<div class="s119brand"><svg aria-hidden="true" viewBox="0 0 32 32"><path d="M16 9C12 6 7 5 2 6v19q8-1 14 3 6-4 14-3V6Q22 5 16 9v19M6 11l5 1M6 16l5 1M21 12l5-1M21 17l5-1"/></svg><b id="learnTitle119">模式学堂</b></div>'+
 '<div id="learnTotal119"></div><button data-do="awards" class="s119awards" aria-haspopup="dialog">奖簿</button><button type="button" data-do="close" aria-label="关闭学堂" class="s119close">×</button></div>'+
 '<div class="s119notice" role="status"></div><div class="s119main"><div class="s119nav">'+
 '<div class="s119filters"><label><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="6"/><path d="M13 13l5 5"/></svg><input type="search" id="learnSearch119" aria-label="搜索教程" placeholder="搜玩法、目标或操作" maxlength="60" autocomplete="off"></label>'+
 '<select aria-label="课程分类" id="learnGroup119"><option value="">全部课程 · '+all.size+'</option><option value="path">新手路线 · '+route.length+'</option><option value="todo">尚未完成</option><option value="done">已完成</option>'+
 [...data.groups].map(([k,n])=>'<option value="'+k+'">'+k+' · '+n+'</option>').join('')+'</select>'+
 '<div class="s119chips"><button data-do="path">新手路线</button><button data-do="todo">未完成</button><button data-do="all">全部</button></div></div>'+
 '<div id="learnRows119" role="navigation" aria-label="课程目录"></div></div>'+
 '<div class="s119lesson"><div id="learnBody119" tabindex="-1"></div><div id="learnFoot119"></div></div></div></div>';
 document.body.append(modal);$=s=>modal.querySelector(s);search=$('#learnSearch119');select=$('#learnGroup119');catalog=$('#learnRows119');body=$('#learnBody119');counter=$('#learnTotal119');foot=$('#learnFoot119');
 search.oninput=()=>filter();select.onchange=()=>{search.value='';filter()};
 modal.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape'&&!search.value){e.preventDefault();close()}};
 modal.oncancel=e=>{e.preventDefault();close()};
 modal.onclick=click;
 modal.onchange=e=>{if(e.target.id==='learnVariant119'){variant=+e.target.value;grid();$('#learnVariant119').focus({preventScroll:true})}};
 modal.addEventListener('close',()=>{if(!modal.open){board=null;body.replaceChildren();catalog.replaceChildren()}});
}
function restore(){
 owner=root.__WSS_CURRENT_USER||'';
 completed=new Set(Array.isArray(PROFILE.school119)?PROFILE.school119:[]);
 count()
}
function count(){
 const n=[...completed].filter(k=>all.has(k)).length;
 counter.innerHTML='<b>'+n+'</b> / '+all.size+' 已练习<progress aria-label="学堂进度" max="'+all.size+'" value="'+n+'"></progress>'
}
const searchCache120=new WeakMap(),fold120=s=>s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]+/gu,'').normalize('NFC');
function matches120(c,q){
 if(!q||c.find.includes(q))return true;
 const tr=root.Locale97;if(!tr||tr.language==='zh-CN')return false;
 let saved=searchCache120.get(c);
 if(saved?.lang!==tr.language){
  saved={lang:tr.language,text:fold120([c.title,c.goal,c.group,c.tag,...c.steps].map(x=>tr.text(x)).join(' '))};
  searchCache120.set(c,saved)
 }
 return saved.text.includes(fold120(q))
}
function listed(){
 const group=select.value,q=search.value.trim().toLowerCase();
 return (group==='path'?route:data.docs).filter(c=>(!group||group==='path'||c.group===group||group==='todo'&&!completed.has(c.id)||group==='done'&&completed.has(c.id))&&matches120(c,q))
}
function list(scroll=false){
 const prev=catalog.scrollTop;
 catalog.innerHTML=display.map((c,i)=>'<button class="s119row" data-doc="'+c.id+'" aria-current="'+(c===card)+'">'+
 '<img alt="" loading="lazy" decoding="async" src="'+c.art+'"><span><small>'+(select.value==='path'?('第 '+(i+1)+' 步 · '):'')+esc(c.tag||c.group)+'</small><b>'+esc(c.title)+'</b></span><i data-complete="'+(completed.has(c.id)?'yes':'no')+'" aria-label="'+(completed.has(c.id)?'已完成':'未完成')+'">'+(completed.has(c.id)?'✓':'›')+'</i></button>').join('')||
 '<div class="s119empty">'+(search.value?'没有匹配的课程':select.value==='todo'?'已练完全部课程':'这里还没有课程')+'<button data-do="all">查看全部</button></div>';
 for(const b of modal.querySelectorAll('.s119chips button'))b.setAttribute('aria-pressed',String(select.value===(b.dataset.do==='all'?'':b.dataset.do)));
 catalog.scrollTop=prev;
 if(scroll)reveal()
}
function reveal(){
 const active=$('.s119row[aria-current=true]');if(!active)return;
 const r=active.getBoundingClientRect(),s=catalog.getBoundingClientRect();
 if(r.top<s.top||r.bottom>s.bottom)catalog.scrollTop+=r.top-s.top-10
}
function filter(id){
 display=listed();const want=id?all.get(id):null;
 card=want&&display.includes(want)?want:display[0];catalog.scrollTop=0;list(true);lesson()
}
function mark(){
 if((root.__WSS_CURRENT_USER||'')!==owner){close();return ''}
 const patch={},grids=Array.isArray(PROFILE.schoolGrids119)?PROFILE.schoolGrids119:[],v=card.grid+':'+variant;
 if(!completed.has(card.id))patch.school119=[...new Set([...(Array.isArray(PROFILE.school119)?PROFILE.school119:[]),card.id])];
 if(card.grid!=null&&!grids.includes(v))patch.schoolGrids119=[...grids,v];
 const r=WssScholar119.settle(patch);
 if(!r.ok)return ' '+r.note;
 completed.add(card.id);count();const marker=$('.s119row[aria-current=true] i');if(marker){marker.textContent='✓';marker.dataset.complete='yes';marker.setAttribute('aria-label','已完成')}prize();
 return r.note?' '+r.note:' 已完成过本课，首通奖励已发放。'
}
function prize(){
 const el=$('.s119prize');if(!el||!card)return;
 const taken=PROFILE.schoolPaid119||[],main=taken.includes('lesson:'+card.id),grid=card.grid!=null,extra=grid&&!taken.includes('grid:'+card.grid+':'+variant);
 el.classList.toggle('paid',main&&!extra);
 el.textContent=(main?'✓ 本课已领奖':'首通　8,888 元宝 · 88 声望 · 点将卡 ×1 · 换将卡 ×2 · RTX 5090 ×5')+
   (extra?'　赛制首解另得 888 元宝和 RTX 5090 ×1':grid?'　✓ 本赛制已领奖':'')
}
function ledger(note=''){
 const S=WssScholar119,paid=new Set(PROFILE.schoolPaid119||[]),done=completed;
 const guest=S.guestId();
 const n=(key)=>[...paid].filter(k=>k.startsWith(key+':')).length;
 const section=(key,title,count,goal,kind='book')=>'<div class="s119award"><span><b>'+title+'</b><small>'+S.label(S.prize(key))+'</small></span><strong class="'+(paid.has(key)?'s119paid':'')+'">'+(paid.has(key)?'✓ 已到账':count+' / '+goal)+'</strong></div>';
 const group=[...data.groups].map(([k,t])=>section('book:'+k,k+' · 全通',data.docs.filter(d=>d.group===k&&done.has(d.id)).length,t)).join('');
 const banner='<div class="s119bounty"><small>累计到账　·　每项奖励限领一次</small><p>'+esc(S.label(S.total([...paid]))||'完成第一课，赢得首通礼')+'</p></div>';
 let panel=by('learnAwards119');
 if(!panel){
  panel=document.createElement('dialog');panel.id='learnAwards119';panel.setAttribute('aria-labelledby','s119awardTitle');modal.append(panel);
  panel.onkeydown=e=>e.stopPropagation()
 }
 panel.innerHTML='<div class="s119head"><b id="s119awardTitle">学堂奖簿</b><button data-do="dismiss" class="s119close" aria-label="关闭奖簿">×</button></div><div class="s119rewards">'+banner+
 (guest?'<aside class="s119guest"><b>访客试刃 · 首通待领</b><p>本机访客已通过试刃教学，可领到一个账号。只领首通礼，访客战局留在本机。</p><button data-guest="'+guest+'" type="button">领到当前账号 · 尾号 '+guest.slice(-4)+'</button></aside>':'')+
 (note?'<div class="s119result" role="status" data-ok="true">'+esc(note)+'</div>':'')+
 '<h4>首通与结业</h4><p>每课首通得 '+S.label(S.prize('lesson:first'))+'。答对即入账，复习不限次数。千戏馆每个赛制首解另有 '+S.label(S.prize('grid:0:0'))+'，已解 '+n('grid')+' / 1,000。</p>'+
 section('path','新手路线',route.filter(c=>done.has(c.id)).length,route.length)+
 section('master','全课毕业',data.docs.filter(c=>done.has(c.id)).length,all.size)+
 '<h4>实战与研习</h4><p>新手学堂、武将研习、实战手册和收银台演练每题也享有首通礼。旧档已通关的内容，进入模式学堂时自动补发。</p>'+
 section('special:tutorial','16 步实战',+!!PROFILE.tutorialClearedV51,1)+section('special:edge','鹤刃行 · 试刃',+!!(PROFILE.modes119?.edge?.lesson||PROFILE.guestEdge119),1)+
 section('book:新手学堂','新手学堂 · 全章',n('guide'),17)+section('book:武将研习','武将研习 · 前20题',[...paid].filter(k=>/^lab:(?:[0-9]|1[0-9])$/.test(k)).length,20)+'<p>双骑与锦囊 · 另有8份首通礼，已领 '+[...paid].filter(k=>/^lab:2[0-7]$/.test(k)).length+' / 8</p>'+
 section('book:实战手册','实战手册 · 规则题',n('quiz'),16)+section('book:收银演练','收银演练 · 第 7、8 章',n('demo'),2)+
 '<div class="s119old">'+[['quiz','手册练习'],['checkout','收银演练'],['tutorial','实战教学'],['edge','试刃教学'],['guide','新手学堂'],['academy','武将研习']].map(([k,v])=>'<button data-old="'+k+'">'+v+' ›</button>').join('')+'</div>'+
 '<h4>分类通关</h4>'+group+'</div>';
 if(!panel.open)panel.showModal();
 if(note)panel.querySelector('.s119rewards').scrollTop=0
}
function footer(){
 const pos=display.indexOf(card),end=pos===display.length-1,kind=card.target.split(':')[0];
 foot.innerHTML='<button data-do="prev" aria-label="上一课" '+(pos<=0?'disabled':'')+'>‹<span> 上一课</span></button>'+
 '<button data-do="'+(end?'back':'next')+'">'+(end?'回目录':'下一课 ›')+'</button>'+
 '<button class="s119enter" data-do="enter">'+(label[kind]||'前往玩法')+'　→</button>'
}
function lesson(){
 variant=0;board=null;answer='';selection=null;
 body.scrollTop=0;
 if(!card){body.innerHTML='<div class="s119empty">请从目录选择课程</div>';foot.replaceChildren();return}
 let isGrid=card.grid!=null;body.className=isGrid?'s119isGrid':'';
 const title=esc(card.title),tag=esc(card.tag||card.group),done=completed.has(card.id);
 body.innerHTML='<div class="s119hero" style="--ink:url(&quot;'+card.art+'&quot;)">'+
 '<div class="s119rubric">'+tag+' <span> / </span> '+(isGrid?'一步演练':'情境练习')+(done?'　✓ 已完成':'')+'</div>'+
 '<h2>'+title+'</h2><p>'+esc(card.goal)+'</p><div class="s119prize"></div></div>'+
 '<div class="s119work"><div class="s119steps">'+(isGrid?'':card.steps.map((s,i)=>'<div><i>0'+(i+1)+'</i><p>'+esc(s)+'</p></div>').join(''))+'</div>'+
 '<div class="s119quiz" id="learnQuiz119"></div></div>';
 if(isGrid)grid();
 else{
  const answers=Math.random()<.5?[card.no,card.yes]:[card.yes,card.no];answer=answers.indexOf(card.yes);
  $('#learnQuiz119').innerHTML='<div class="s119q"><small>试一试</small><b>'+esc(card.ask)+'</b></div><div class="s119choices">'+
   answers.map((s,i)=>'<button type="button" data-answer="'+i+'"><i>'+(i?'乙':'甲')+'</i>'+esc(s)+'</button>').join('')+
   '</div><div class="s119result" role="status"></div>'
 }
 prize();footer()
}
function status(ok,text){
 const r=$('.s119result');if(!r)return;
 r.dataset.ok=String(ok);r.textContent=text;
 const lower=r.getBoundingClientRect().bottom-body.getBoundingClientRect().bottom;
 if(lower>0)body.scrollTop+=lower+10
}
function choose(i){
 if(!card||card.grid!=null)return;
 const good=i===answer;
 for(const el of modal.querySelectorAll('[data-answer]'))el.dataset.state=(+el.dataset.answer===i?(good?'ok':'no'):'');
 const note=good?mark():'';
 status(good,(good?'答对了。':'再试一次。')+card.why+note)
}
function grid(){
 board=Arcade91.practice119(card.grid,variant);selection=null;prize();
 const v=board,markFirst=variant%5===3||variant>=15;
 let extra=markFirst?(card.grid===13&&variant%5===3?'先加一，清列后落点保留 1。':'落点先加一。'):'';
 $('.s119steps').innerHTML='<div class="s119variant"><label for="learnVariant119">切换赛制</label><select id="learnVariant119">'+v.variants.map((n,i)=>'<option value="'+i+'" '+(i===variant?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select></div>'+
 '<p>'+extra+esc(v.rule)+'。数字在 0 到 3 之间循环。</p><p><b>正式赛制　</b>'+esc(v.aim)+'。</p><p>点左盘的一格，让它一步变成右盘。每次尝试都从原盘开始。</p>';
 const tile=(v,i,play)=>{const t=play?'button':'span';return '<'+t+' class="s119stone" data-v="'+v+'" '+(play?'data-tile="'+i+'"':'')+' aria-label="第 '+(1+(i>>2))+' 行第 '+(i%4+1)+' 列，数字 '+v+'">'+v+'</'+t+'>'};
 const deck=(arr,play)=>'<div><h4>'+(play?'试走':'目标')+'</h4><div class="s119grid">'+arr.map((n,i)=>tile(n,i,play)).join('')+'</div></div>';
 $('#learnQuiz119').innerHTML='<div class="s119boards">'+deck(v.board,true)+deck(v.goal,false)+'</div>'+
 '<div class="s119tools"><button data-do="hint">提示一步</button><button data-do="reset">还原</button></div><div class="s119result" role="status"></div>'
}
function tileClick(i){
 const v=board;if(!v)return;
 const ok=v.fits.includes(i),post=v.outcomes[i]||v.board;
 selection=i;
 modal.querySelectorAll('[data-tile]').forEach((b,k)=>{
  b.dataset.v=post[k];b.textContent=post[k];b.setAttribute('aria-label','第 '+(1+(k>>2))+' 行第 '+(k%4+1)+' 列，数字 '+post[k]);
  b.classList.remove('s119hint');b.dataset.state=k===i?(ok?'ok':'no'):'';
  b.classList.toggle('s119changed',post[k]!==v.board[k])
 });
 const delta=post.filter((n,k)=>v.goal[k]!==n).length;
 const note=ok?mark():'';
 status(ok,ok?'和目标一致！'+(v.fits.length>1?'共有 '+v.fits.length+' 个可行落点。':'')+note:(!v.outcomes[i]?'这一步没有变化。':'还差 '+delta+' 格。')+'换一格，从原盘再试。')
}
function jump(c,m){
 const [key,value]=c.target.split(':');
 const tap=id=>{const el=by(id);if(!el||el.disabled)return false;el.click();return true};
 root.closeWssBattleDrawer?.();
 by('wss-toolbox-pop')?.classList.add('hidden');
 if(key==='tab'){switchTab(value);return true}
 if(key==='poker'||key==='trial')return !!root.ArcPavilion(value);
 if(key==='arcade')return Arcade91.openStage(1+20*c.grid+m);
 if(key==='cal'){root.openWssCalendar(value);return true}
 if(key==='super'){SuperArc.open();return true}
 if(key==='wish'){Wishes.open();return true}
 if(key==='quiz'){switchTab('rules');by('atlas')?.querySelector('[data-go="practice"]')?.click();by('atlas')?.scrollIntoView({block:'start'});return true}
 if(key==='checkout'){
  document.querySelector('[data-guide89]')?.click();
  by('guide89')?.querySelector('[data-g89="lesson:'+(PROFILE.checkout119?.includes(0)?7:6)+'"]')?.click();
  return !!by('guide89')?.open
 }
 if(key==='guide')return !!(document.querySelector('[data-guide89]')?.click()||by('guide89')?.open);
 if(key==='academy'){Academy112.open();return true}
 if(['cover','garden','cinema','chase','relay'].includes(key)){
   tap('btn-back-to-title');
   if(key==='garden')LanternGarden.open();
   else if(key==='cinema')return tap('premiere109');
   else if(key!=='cover')LanternPlay.open(key);
   return true
 }
 if(key==='drawer'||key==='mode'||key==='court'){
  switchTab('play');
  if(key==='court'){
   document.querySelector('#btn-open-battle-drawer .c70-launch').click();
   const b=document.querySelector('#c70-config [data-choice="b'+value+'"]');b?.click();return !!b
  }
  root.openWssBattleDrawer();
  if(key==='mode'){
   const b=document.querySelector('#mode-selector [data-mode="'+value+'"]');b?.click();return !!b
  }
  return true
 }
 return tap(buttons[key])
}
function close(){by('learnAwards119')?.close();if(modal?.open)modal.close()}
function open(id='',from){
 init();const bonus=WssScholar119.settle({},true);restore();select.value=search.value='';
 if(id==='current')id=routes[lobbyMode]||'draft';
 if(!id||!all.has(id))id=(route.find(c=>!completed.has(c.id))||route[0]).id;
 modal.dataset.view='detail';filter(id);
 if(!modal.open)modal.showModal();
 reveal();body.focus({preventScroll:true});$('.s119notice').textContent=bonus.note
}
function click(e){
 const el=e.target.closest('button');if(!el||el.disabled)return;
 const d=el.dataset,a=d.do;
 if(a==='awards')return ledger();
 if(d.guest){
  if(!owner||owner!==root.__WSS_CURRENT_USER)return close();
  el.disabled=true;
  WssScholar119.claimGuest(d.guest).then(r=>{
   if(!modal.open||owner!==root.__WSS_CURRENT_USER||!el.isConnected)return;
   if(by('learnAwards119')?.open)ledger(r.note)
  });
  return
 }
 if(a==='dismiss')return by('learnAwards119').close();
 if(d.old){close();jump({target:d.old},0);return}
 if(d.doc){
  card=all.get(d.doc);modal.dataset.view='detail';$('.s119row[aria-current=true]')?.setAttribute('aria-current','false');el.setAttribute('aria-current','true');
  lesson();body.focus({preventScroll:true});return
 }
 if(d.answer!=null)return choose(+d.answer);
 if(d.tile!=null)return tileClick(+d.tile);
 if(a==='hint'&&board){
  if(selection!==null)grid();
  const i=board.fits[0];$('[data-tile="'+i+'"]').classList.add('s119hint');
  status(true,'留意第 '+(1+(i>>2))+' 行，第 '+(i%4+1)+' 列。');return
 }
 if(a==='reset')return grid();
 if(a==='close')return close();
 if(a==='back'){
  modal.dataset.view='catalog';
  const wanted=card?.id;filter(wanted);reveal();
  if(!matchMedia('(max-width:700px),(max-height:480px)').matches)search.focus({preventScroll:true});
  return
 }
 if(a==='path'||a==='todo'||a==='all'){search.value='';select.value=a==='all'?'':a;filter();return}
 if(a==='next'||a==='prev'){
  const next=display[display.indexOf(card)+(a==='next'?1:-1)];
  if(next){const row=[...catalog.children].find(x=>x.dataset.doc===next.id);row?.click();reveal()}return
 }
 if(a==='enter'){
  const c=card,m=variant;close();
  if(!jump(c,m)){open(c.id);status(false,'入口正在准备，请稍后再试。')}
 }
}
document.addEventListener('click',e=>{
 const b=e.target.closest?.('[data-school119]');if(!b)return;
 e.preventDefault();e.stopPropagation();by('wss-toolbox-pop')?.classList.add('hidden');open(b.dataset.school119,b)
},true);
root.addEventListener('wss-cloud-applied',()=>{
 if(!modal?.open)return;
 if((root.__WSS_CURRENT_USER||'')!==owner)return close();
 restore();list();prize();
 if(by('learnAwards119')?.open)ledger();
 if(WssScholar119.pending(PROFILE).length)setTimeout(()=>{if(modal.open&&owner===(root.__WSS_CURRENT_USER||'')){const result=WssScholar119.settle();if(result.note){$('.s119notice').textContent=result.note;if(by('learnAwards119')?.open)ledger()}}},0)
});
root.addEventListener('wss-language',()=>{if(modal?.open&&search.value.trim())filter(card?.id)});
root.WssSchool119=Object.freeze({open,close});
})(globalThis);
