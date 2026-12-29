/* 镇海司 · 独立的守关进度，只写入图号、已提交的布阵和每关最高印记。 */
'use strict';
(function(S){
 const G=S.garrison,{min,max}=Math;
 S.seaWatch=function(ui){
  const {root,row,btn,box,esc,tag,pic,monster,crew,image,art,meter,effects,tell,save,tone}=ui;
  const B=(name,body,cl='',off=false,title='')=>btn('fort:'+name,body,cl,off,title);
  const name=i=>S.foes[i].name;
  const keys=['锋','御','术'];
  let sheet=0,t,r,m,p,guess='',mode='',pane='',index=0,frame=0,job=null,token=0,advised=false;
  let journal=[],movie=null,beforeLab=false;
  const bk=()=>ui.book;
  const state=()=>bk().postage;
  const stars=key=>max(0,min(3,+bk().watchSeals?.[key]||0));
  const seals=n=>'<span class="seals" aria-label="'+n+' 枚印记">'+'◆'.repeat(n)+'<em>'+'◇'.repeat(3-n)+'</em></span>';
  const count=()=>Array.from({length:72},(_,i)=>stars(i));
  const show=(dialog='')=>{pane=dialog;ui.draw(!!dialog)};
  function clearTimer(){token++;clearTimeout(job);job=null}
  function reset(){
   clearTimer();mode=pane='';index=frame=sheet=0;movie=m=p=r=t=null;guess='';advised=beforeLab=false;journal=[]
  }
  function menu(){
   clearTimer();mode='map';beforeLab=false;movie=t=m=r=p=null;journal=[];guess='';show()
  }
  function choose(key,fromLab=false){
   beforeLab=fromLab;
   t=fromLab?G.sandbox(bk().lab):G.scenario(key);
   if(!fromLab)sheet=Math.floor(t.sea/6);
   mode='map';show('preview')
  }
  function ready(){
   m=G.menu(r);p=structuredClone(m.base);guess='';advised=false;mode='plan';movie=null;frame=0
  }
  function saveSteps(review=false){
   bk().postage={v:1,key:t.key,custom:t.key===-1?t.cfg:undefined,review,
    road:journal.map(h=>({p:h.p,guess:h.guess,advised:h.advised}))};
   save()
  }
  function begin(){
   if(!ui.writable()||!t)return;
   clearTimer();r=G.launch(t);journal=[];beforeLab=false;ready();saveSteps();show()
  }
  function home(lab=false){reset();ui.leave(lab)}
  function back(){
   if(pane){
    if(pane==='preview'&&beforeLab)return home(true);
    show();return
   }
   if(mode==='map')home();
   else if(mode==='film')endFilm();
   else if(mode==='thinking')return;
   else menu()
  }
  function broken(){
   clearTimer();menu();tell('这份守关记录无法按当前规则重演，请另选一关。')
  }
  // 一次只计算几个短动作，留给界面绘制与取消。恢复存档也从起点重演。
  function processTurns(iterator,done){
   clearTimer();const turn=token;
   function next(){
    if(turn!==token||!ui.active())return;
    try{
     const start=performance.now();
     do{
      const q=iterator.next();
      if(q.done){done(q.value);return}
     }while(performance.now()-start<10);
     job=setTimeout(next,0)
    }catch(err){console.warn('守关演练中断',err);broken()}
   }
   job=setTimeout(next,12)
  }
  function add(out,choice){
   const h={turn:m.turn,p:structuredClone(choice.p),guess:keys.includes(choice.guess)?choice.guess:'',advised:!!choice.advised,
    recap:out.recap,other:out.other,equal:out.equal,status:out.status,
    line:out.list.map(({text,id,kind,type,target,response})=>({text,id,kind,type,target,response})),
    lead:out.start.crew.map(e=>e.id),notes:m.notes,examined:m.examined};
   journal.push(h);r=out.v;
   return h
  }
  function resume(){
   const data=state();
   if(!data||data.v!==1||!Array.isArray(data.road)||data.road.length>18)return broken();
   try{
    t=data.key===-1?G.sandbox(data.custom):G.scenario(data.key);
    if(t.key>=0)sheet=Math.floor(t.sea/6);
    mode='thinking';r=G.launch(t);journal=[];beforeLab=false;show();
    processTurns((function*(){
     for(const v of data.road){
      if(!r.b||journal.at(-1)?.status||!v?.p)throw Error('守关记录不完整');
      m=G.menu(r);
      if(!G.legal(m,v.p))throw Error('布阵记录与当前守军不符');
      add(yield* G.compare(t,r,m,v.p,false),v)
     }
    })(),()=>{
      if(journal.at(-1)?.status)throw Error('本次守关已经结束');
      if(journal.length&&data.review)mode='report';else ready();show()
    })
   }catch{broken()}
  }
  function order(){
   if(!ui.writable()||!G.legal(m,p))return;
   const choice={p,guess,advised};
   mode='thinking';show();tone('tap');
   processTurns(G.compare(t,r,m,p),out=>{
    if(!ui.writable()){menu();tell('当前存档已切换，守关结果未写入。');return}
    const h=add(out,choice);
    if(h.status){
     delete bk().postage;
     const score=G.record(t,journal);
     if(h.status>0&&t.key>=0){
      const map=bk().watchSeals??={};
      map[t.key]=max(stars(t.key),score.stars)
     }
     save()
    }else saveSteps(true);
    movie={start:out.start,list:out.list.flatMap(x=>x.beats?.length?[...x.beats,x]:[x])};mode='film';frame=-1;
    if(!bk().options.fx||S.motion?.reduced())endFilm();else play()
   })
  }
  function play(){
   clearTimer();const turn=token;
   const tick=()=>{
    if(turn!==token||!ui.active()||mode!=='film')return;
    if(++frame>=movie.list.length)return endFilm();
    const x=movie.list[frame];
    tone(x.kind==='guard'&&!x.stop||x.type==='锋'?'attack':'tap');show();
    job=setTimeout(tick,x.kind==='end'?700:x.kind==='guard'?645:495)
   };
   tick()
  }
  function endFilm(){
   clearTimer();movie=null;mode='report';frame=0;
   if(journal.at(-1)?.status>0)tone('win');show()
  }
  const tab=(k,label,chosen)=>B(k,label,chosen?'on':'');
  const zone=()=>S.seas[t.sea];
  function top(left,center,right){
   return '<header class="watchTop"><div>'+left+'</div><strong>'+center+'</strong><div>'+right+'</div></header>'
  }
  function atlas(){
   const a=count(),prior=state();
   const line=(i)=>{
    const sea=S.seas[i];
    return '<div class="rampart"><div class="watchCoast" style="--sea:'+esc(image('sea'+i))+'"><small>第 '+(i+1)+' 海</small><b>'+sea.name+'</b></div>'+
     [0,1,2].map(k=>{
      const j=i*3+k,d=G.scenario(j),f=d.cfg.team[0];
      return B('pick:'+j,monster(f)+'<span><small>'+G.names[k]+'</small><b>'+name(f)+'</b>'+seals(a[j])+'</span>','outpost'+(a[j]?' passed':''))
     }).join('')+'</div>'
   };
   return top(B('home','‹ 山海劫','brand'),'镇海司　·　'+a.filter(Boolean).length+' / 72',B('rules','守关法'))+
    '<section class="watchMap scroll"><div class="watchCover"><div><small>镇守二十四海　·　'+a.reduce((x,y)=>x+y,0)+' / 216 印</small>'+
    '<h2>镇海司</h2><p>这次由你指挥守军。<br>排好出手次序，拦下领航人。</p><div>'+
    (prior?B('resume','继续守关　›','prime'):'')+B('lab','自选阵容')+'</div></div></div>'+
    '<div class="watchIndex">'+[0,1,2,3].map(i=>tab('page:'+i,(6*i+1)+' — '+(6*i+6)+' 海',i===sheet)).join('')+'</div>'+
    '<div class="posts">'+Array.from({length:6},(_,i)=>line(i+sheet*6)).join('')+'</div></section>'
  }
  const portrait=(e,hero=false,pose='')=>hero?((e.id>=12?art('lady'+(e.id-12),Math.max(0,['crew','guard','strike','spell'].indexOf(pose)),2,'sprite'):pose?art(pose+(1+Math.floor(e.id/4)),e.id%4,2,'sprite'):crew(e.id))).replace(/^<i (?!data-cast)/,'<i data-cast="h'+e.id+'" '):monster(e.id,e.phase?3:0);
  const health=e=>meter(e.hp,e.max,e.armor);
  const tokenList=(a,cl='')=>'<div class="watchMarks '+cl+'">'+a.join('')+'</div>';
  const signed=n=>n<0?'+'+(-n):n>0?'−'+n:'0';

  function planTop(){
   const status=journal.at(-1)?.recap;
   return top(B('map','‹ 守关图'),zone().name+'　·　'+G.names[t.kind]+'　'+m.turn+' / '+t.limit,
    B('log','战报','',!status)+B('rules','规则'))+
    '<div class="watchTarget"><b>'+G.objective(t)+'</b><span>'+esc(zone().rule)+'</span></div>'
  }
  function field(){
   const snapshot=G.roster(r,r.b),b=r.b;
   const h=snapshot.hero,hin=S.heroes[h.id];
   const post=G.order(m,p).map(({i,u,a},n)=>{
    const e=b.enemies[i],bits=effects(e,b).filter(x=>!x.name.startsWith('护甲'));
    return B('read:'+i,'<span class="will">'+(n+1)+' · '+esc(a.text)+'</span>'+portrait(snapshot.crew[i])+'<b>'+name(u.id)+' ⓘ</b>'+
     health(e)+tokenList(bits.slice(0,3).map(x=>tag(esc(x.name),x.bad?'warn':'aqua')))+(bits.length>3?'<small class="moreBits">+'+(bits.length-3)+'</small>':''),
     'watchFigure ally',false,name(u.id)+'，查看状态与招式')
   }).join('');
   return '<div class="watchField count'+m.team.length+'">'+B('foe','<span class="will">领航人 · '+b.qi+' 气</span>'+crew(h.id)+'<b>'+hin.name+' ⓘ</b>'+health(h)+
    tokenList([tag('牌 '+b.hand.length),tag('罗盘 '+r.compass),tag('默契 '+b.link,'clueLink')])+'<small class="watchClue">'+(journal.length?'近几轮首牌　'+journal.slice(-4).map(x=>x.recap.first||'空').join(' · '):'本领 · '+hin.skill)+'</small>','watchFigure ship',false,'查看对手的公开状态')+
    '<div class="watchVersus">迎战</div><div class="watchCompany">'+post+'</div></div>'
  }
  function orders(){
   return '<div class="watchOrders size'+p.seq.length+'">'+G.order(m,p).map(({u,i,a,k},n)=>{
    const moves=u.options.slice().sort((a,b)=>a.idx-b.idx);
    const lock=moves.length===1&&u.size>1;
    const parts=moves.map(d=>B('move:'+k+':'+d.step,'<em>'+(d.idx+1)+'</em>'+esc(d.text),
     'watchMove'+(a.step===d.step?' chosen':''),false,name(u.id)+' · '+d.text)).join('');
    const sort=B('before:'+n,'‹','shift',n===0,'提前 '+name(u.id)+' 的出手顺序')+
     B('after:'+n,'›','shift',n===p.seq.length-1,'推后 '+name(u.id)+' 的出手顺序');
    return '<div class="watchOrder"><div class="headOrder">'+B('read:'+i,(n+1)+'　'+name(u.id),'who')+(p.seq.length>1?sort:'')+'</div>'+
     '<div class="moves">'+parts+'</div>'+(lock?'<small>本轮锁定</small>':'')+'</div>'
   }).join('')+'</div>'
  }
  const trapName=id=>S.commander.traps[id]?.[0]||'无';
  function bottom(){
   const ambush=m.traps.length?B('snare','伏 · '+trapName(p.trap),'watchTrap'):'';
   return '<div class="watchFoot"><div class="watchCall"><b>猜首牌</b>'+keys.map((v,i)=>tab('guess:'+i,v,guess===v)).join('')+'</div><div>'+
    ambush+B('help',advised?'再问计':'问计','watchAid')+B('send','下令　›','prime')+'</div></div>'
  }
  function plan(){return planTop()+'<section class="watchPlan scroll">'+field()+orders()+'</section>'+bottom()}
  function film(){
   const a=movie.list[frame],state=a.state,was=frame?movie.list[frame-1].state:movie.start;
   const hero=state.hero,back=a.kind==='end',attack=a.kind==='guard';
   const showUnit=(e,past,ship)=>{
    const prev=past?.hp??e.hp,delta=prev-e.hp;
    const pose=!ship?'':attack?'guard':back?'':a.type==='锋'?'strike':a.type==='御'?'guard':'spell';
    const moving=ship?!back&&!attack:attack&&e.i===a.actor&&!a.stop;
    return '<div class="watchFigure fighting u'+(ship?-1:e.i)+' '+(ship?'ship':'ally')+(moving?' acting':'')+(delta>0?' tookHit':'')+(e.hp?'':' gone')+'">'+
     (delta?'<strong class="lossFloat '+(delta<0?'aqua':'warn')+'">'+signed(delta)+'</strong>':'')+
     portrait(e,ship,pose)+'<b>'+(ship?S.heroes[e.id].name:name(e.id))+'</b>'+health(e)+'</div>'
   };
   const posts=state.crew.filter(e=>e.hp||was.crew[e.i]?.hp)
    .sort((a,b)=>{const k=x=>p.seq.includes(x.i)?p.seq.indexOf(x.i):p.seq.length+x.i;return k(a)-k(b)}).slice(0,3);
   const aim=was.crew[a.target];
   return top('','第 '+m.turn+' 轮　·　'+(frame+1)+' / '+movie.list.length,B('skip','看战报 ›'))+
    '<div class="watchFilm"><div class="watchField count'+posts.length+'">'+showUnit(hero,was.hero,true)+
    '<div class="watchCompany">'+posts.map(e=>showUnit(e,was.crew[e.i],false)).join('')+'</div></div>'+
    '<div class="watchPlay">'+(a.id!=null?pic(a.id):'')+'<div><small>'+(back?'本轮结算':attack?'守军 · '+name(a.who):S.heroes[hero.id].name+' · '+(a.type||'变招'))+'</small>'+
    '<strong>'+esc(back?'守军行动':a.text)+'</strong>'+(back?'<p>'+a.response.map(e=>name(e.id)+' '+e.text).join('　')+'</p>':attack?
     '<small>'+(a.stop?'本次未能行动':(a.blocked?'破甲 '+a.blocked+'　':'')+(a.hit?'对方生命 '+signed(a.hit):'对方未损血'))+'</small>':
     aim?'<small>锁定 '+name(aim.id)+'</small>':'')+'</div></div></div>'
  }
  function comparison(h){
   const diagram=(x,label)=>'<div><strong>'+label+'</strong>'+
    '<div class="watchNumbers"><span>来敌生命 <b>'+x.hp+'</b></span><span>我军总生命 <b>'+x.guard+'</b></span></div>'+
    x.position.map(([id,a],u)=>'<div class="compareUnit">'+monster(id)+'<div><small>'+(u+1)+' · '+name(id)+'</small>'+esc(a)+'</div></div>').join('')+
    (x.trap>=0?'<small>设伏 · '+trapName(x.trap)+(x.snared?'　命中':'　未中')+'</small>':'')+'</div>';
   const a=h.recap,b=h.other;
   const explain=(v,k)=>v?'比军师'+(v>0?'多':'少')+k+' '+Math.abs(v):k+'持平';
   return '<div class="watchCompare">'+diagram(a,'你的布阵')+diagram(b,'潮鉴军师')+'</div>'+
    '<p class="watchDiff">'+(h.equal?'本轮和军师的布阵一致。':explain(b.hp-a.hp,'削减对方生命')+'，'+explain(a.guard-b.guard,'保留守军生命')+'。')+'</p>'+
    '<small>从本轮相同起点分开推演。闯关方会根据各自的意图选牌。数字为结算后生命，包含回血、增援与新一轮的起手效果。</small>'
  }
  function lineList(h){
   const parts=h.line.filter(a=>a.kind!=='end').map(a=>{
    const f=h.lead[a.target];
    return '<span>'+(a.id!=null?pic(a.id):'')+'<span>'+esc(a.text)+(f!=null?'<small>锁定 '+name(f)+'</small>':'')+'</span></span>'
   }).join('');
   const moves=h.line.at(-1)?.response;
   const reply=moves?.length?moves.map(x=>'<li>'+name(x.id)+'　'+esc(x.text)+(x.stop?'':(x.blocked?'　削甲 '+x.blocked:'')+(x.hit?'　生命 '+signed(x.hit):''))+'</li>').join(''):'<li>守军未能出手</li>';
   return '<div class="watchSteps">'+parts+'</div><div class="watchAnswer"><b>实际行动</b><ol>'+reply+'</ol></div>'
  }
  function readout(h){
   return '<div class="watchRead">'+comparison(h)+
    '<h3>领航人的应对</h3><small>首牌 '+(h.recap.first||'未打出')+'　·　'+(!h.guess?'未预判':h.guess===h.recap.first?'猜中':'你猜了「'+h.guess+'」')+
    '　·　军师比较 '+h.examined+' 种布阵</small>'+lineList(h)+'</div>'
  }
  function report(){
   const h=journal.at(-1),z=G.record(t,journal),over=!!h.status;
   const name=over?(z.pass?'镇守成功':'防线失守'):'第 '+h.turn+' 轮 · 交锋战报';
   const prompt=over?(z.pass?(t.key>=0?seals(z.stars)+'　':'')+(!z.clean?'已问计':'独立布阵')+'　猜中 '+z.hits+' 次':'试试改招、调整顺序或向军师问计。'):'敌我生命将在下一轮延续。';
   const actions=!over?B('next','下一轮　›','prime'):B('repeat','再守一次',z.pass&&t.key>=0&&t.key<71?'':'prime')+
    (z.pass&&t.key>=0&&t.key<71?B('pick:'+(t.key+1),'下一关　›','prime'):'');
   return top(B('map','‹ 守关图'),zone().name+' · '+G.names[t.kind],B('log','全战报'))+
    '<div class="watchPaper scroll"><section><h2>'+name+'</h2><p>'+prompt+'</p><small>'+G.objective(t)+'</small>'+
    readout(h)+'</section></div><div class="watchFoot reportFoot">'+B('map','返回选关')+actions+'</div>'
  }
  function render(){
   if(mode==='map')return atlas();
   if(mode==='plan')return plan();
   if(mode==='film')return film();
   if(mode==='report')return report();
   return '<section class="watchThinking"><h2>两军推演中</h2><progress aria-label="正在计算守关回合"></progress></section>'
  }

  const movesText=(a,e)=>S.moveExplain(a,e).replace(/所有敌人|每个存活敌人|每个敌人/g,'存活守军').replace(/你/g,'领航人').replace('3 敌','3 名守军');
  function panel(){
   const win=(label,body)=>box(label,body,'dockWindow watchPop');
   const ok=row(btn('close','知道了','prime'));
   if(pane==='rules')return win('镇海司 · 守关法',
    '<div class="postRule"><h3>守在海的另一边</h3><p>你统领青色生命条的守军。先看胜利条件，给每名守军选择一招，用 ‹ › 调整出手顺序。点角色能查状态和招式。相同招式通常不能连续用，半血变招、刚入场或被中止时可能锁定。</p>'+
    '<h3>领航人会先应对</h3><p>点「下令」锁定。领航人先用自己的手牌、默契、道具与罗盘应战，然后存活的守军按顺序还击。对手可拨针改招、拆招，或触发首领变身。预测首牌只统计本轮主动打出的第一张牌。</p>'+
    '<h3>设伏与战报</h3><p>精英或首领在偶数轮可选择一条伏计。领航人采取对应行动，且设伏者仍能行动时才触发。战报比较你和军师在同一起点各自的结果。问计会直接填入军师的布阵，你仍可修改。</p>'+
    '<h3>三枚守印</h3><p>通过得一印，至少猜中一次首牌再得一印，全程不问计再得一印。每关只记最高印记，可反复挑战。试招台的自由布阵不计印。守关独立存档，下令结算后自动保存，不影响远航和奖励。</p></div>'+ok);
   if(pane==='preview'){
    const d=t.cfg,hero=S.heroes[d.hero];
    const portraits=d.team.map((id,n)=>'<span>'+monster(id)+'<small>'+(n===0?'主将':'守军')+' · '+name(id)+'</small></span>').join('');
    return win(zone().name+' · '+G.names[t.kind],
     '<div class="watchIntro" style="--sea:'+esc(image('sea'+t.sea))+'"><div class="invader"><span>'+crew(d.hero)+'<small>来敌 · '+hero.name+'</small></span></div><div>'+portraits+'</div></div>'+
     '<div class="postRule"><h3>'+G.objective(t)+'</h3><p>'+G.conditions[t.kind]+'。你控制守军，为每名成员选择一招，再下令。领航人会先出牌。</p>'+
     '<small>海况 · '+zone().climate+'　'+zone().rule+'</small><small>对手 · '+hero.name+'　生命 '+t.hp+'　'+(t.school>=0?S.paths[d.hero][t.school]:'试招牌组')+'</small><p>'+hero.passive+'</p></div>'+
     (state()?'<p class="warn">开战会替换上一次未完成的守关进度。其他航程保留。</p>':'')+
     row(btn('close','返回'),B('begin','开始守关','prime')))
   }
   if(pane==='log'){
    const h=journal[index];
    return win('镇海战报 · 第 '+h.turn+' 轮',row(B('log:'+(index-1),'‹ 上一轮','',index===0),tag((index+1)+' / '+journal.length),B('log:'+(index+1),'下一轮 ›','',index===journal.length-1))+readout(h)+row(btn('close','返回','prime')))
   }
   if(pane==='foe'){
    const h=S.heroes[r.hero],b=r.b,publicState=Object.entries(ui.statusWords()).filter(([k])=>b.p[k]>0);
    return win('闯关方 · '+h.name,'<div class="postRule"><h3>'+h.skill+'</h3><p>'+h.passive+'</p><p>生命 '+r.hp+' / '+r.max+'　甲 '+b.p.armor+'　气 '+b.qi+'　默契 '+b.link+'　罗盘 '+r.compass+'</p>'+
     '<small>手牌 '+b.hand.length+'　抽牌堆 '+b.draw.length+'　弃牌堆 '+b.dis.length+'　寄潮 '+b.pending.length+'</small>'+
     row(...publicState.map(([k,label])=>tag(label+' '+b.p[k])))+
     '<h3>已知情报</h3><p>'+zone().rule+'</p><p>已经看到的首牌　'+(journal.map(h=>h.recap.first||'空').join(' · ')||'暂无')+'</p>'+
     '<small>对手的手牌、牌序和药品内容不会传给军师。领航人能看到你下达的意图。</small></div>'+ok)
   }
   if(pane==='read'){
    const e=r.b.enemies[index],k=m.team.findIndex(x=>x.i===index),unit=m.team[k],a=effects(e,r.b);
    const info=a.map(v=>'<p><b class="'+(v.bad?'warn':'aqua')+'">'+esc(v.name)+'</b>　'+esc(v.duration)+'<small>'+esc(v.desc)+'</small></p>').join('');
    const moves=unit.options.map(d=>'<p><b>'+(p.steps[k]===d.step?'◆ ':'')+(d.idx+1)+' · '+esc(d.text)+'</b><small>'+esc(movesText(d,e))+'</small>'+
     (d.formula?'<small>'+esc(d.formula)+'</small>':'')+'</p>').join('');
    return win(name(e.id)+' · '+unit.role,'<div class="postRule"><h3>生命 '+e.hp+' / '+e.max+'　护甲 '+e.armor+'</h3>'+
     (info||'<p>暂无增益和减益。</p>')+'<h3>本轮可用</h3>'+moves+
     (e.recent?.length?'<small>上轮招式 '+(e.recent[0]+1)+' 进入冷却。</small>':'')+
     (S.foes[e.id].rank==='首领'?'<p>半血变招　'+esc(S.foes[e.id].phase||zone().phase)+'</p>':'')+'</div>'+ok)
   }
   if(pane==='snare'){
    const c=r.b.enemies[m.source];
    return win('设伏 · '+name(c.id),'<p>当对手符合条件，且设伏者仍能行动时生效。</p><div class="watchTraps">'+m.traps.map(id=>{
     const [n,cond,effect]=S.commander.traps[id];
     return B('chooseTrap:'+id,'<b>'+n+'</b>　对手'+cond+'<small>'+effect.replace('敌方','守军').replace('我方','领航人')+'</small>',p.trap===id?'on':'')
    }).join('')+'</div>')
   }
   if(pane==='help')return win('向潮鉴军师问计','<p>按公开信息计算本轮招式、次序和设伏。采纳后仍可改动，这次守关将无法获得「独立布阵」印记。</p>'+
    row(btn('close','自己来'),B('advice','采用布阵','prime')))
   return ''
  }
  function handle(s){
   const [,a,x,y]=s.split(':'),i=Number(x),j=Number(y);
   if(!ui.writable()){tell('账号已切换，请重新进入。');return}
   if(a==='open'){reset();menu();return}
   if(a==='practice'){reset();choose(-1,true);return}
   if(a==='skip'&&mode==='film')return endFilm();
   if(mode==='thinking'||mode==='film')return;
   if(a==='home'||a==='lab')return home(a==='lab');
   if(a==='map')return menu();
   if(a==='rules')return show('rules');
   if(a==='log'&&journal.length){index=journal[i]?i:journal.length-1;return show('log')}
   if(a==='resume'&&mode==='map')return resume();
   if(a==='pick'&&Number.isInteger(i)&&i>=0&&i<72)return choose(i);
   if(a==='page'&&Number.isInteger(i)&&i>=0&&i<=3){sheet=i;return show()}
   if((a==='begin'&&pane==='preview')||(a==='repeat'&&mode==='report'))return begin();
   if(a==='next'&&mode==='report'&&!journal.at(-1).status){ready();saveSteps();return show()}
   if(mode!=='plan')return;
   if(a==='move'&&m.team[i]?.options.some(c=>c.step===j))p.steps[i]=j;
   else if(a==='guess'&&keys[i])guess=guess===keys[i]?'':keys[i];
   else if(a==='before'||a==='after'){
    const k=i+(a==='before'?-1:1);
    if(p.seq[i]!=null&&p.seq[k]!=null)[p.seq[i],p.seq[k]]=[p.seq[k],p.seq[i]]
   }else if(a==='send')return order();
   else if((a==='snare'&&m.traps.length)||a==='help'||a==='foe')return show(a);
   else if(a==='read'&&m.team.some(e=>e.i===i)){index=i;return show('read')}
   else if(a==='chooseTrap'&&m.traps.includes(i))p.trap=i;
   else if(a==='advice'&&pane==='help'){p=structuredClone(m.adviser);advised=true;show();tell('已采纳军师布阵，仍可更改。');return}
   else return;
   show()
  }
  return {handle,render,panel,reset,back,
   get beat(){return mode==='film'&&movie&&frame>=0?{action:movie.list[frame],prev:frame?movie.list[frame-1].state:movie.start}:null},
   get scene(){return mode==='map'||!t?'garrison':'sea'+t.sea},
   get key(){return mode+'-'+pane+'-'+sheet+'-'+(m?.turn||0)+'-'+(pane==='log'?index:'')}
  }
 }
})(globalThis.ShanhaiLib);
