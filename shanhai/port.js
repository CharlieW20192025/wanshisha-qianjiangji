/* 港务 · 原创变体、局域网同舟、航迹复盘与个人功业。 */
'use strict';
(function(S){
 S.dock=function(ui){
  const {row,btn,esc,tag,box,card,crew,monster,obj,pic,image,tell,root}=ui;
  const H=S.harbor,C=S.chronicle,F=S.fleet;
  const b=()=>ui.book,run=()=>ui.run,alive=x=>x&&x.screen!=='result';
  const B=(a,txt,cls='',disabled=false,label='')=>btn('dock:'+a,txt,cls,disabled,label);
  const headline=(s,title,body='')=>'<div class="dockHead"><small>'+s+'</small><h3>'+title+'</h3>'+(body?'<p>'+body+'</p>':'')+'</div>';
  const leadName=(r,i)=>S.heroes[r.fleet.seats[i].hero].name;
  const radio=(k,opts,active,extra='')=>'<div class="radioList '+extra+'">'+opts.map(([v,txt])=>B(k+':'+v,txt,active===v?'on':'')).join('')+'</div>';
  const select=(label,k,choices,active,cl='')=>'<label class="dockSelect '+cl+'">'+label+'<select data-dock="'+k+'" aria-label="'+label+'">'+choices.map(([v,s])=>'<option value="'+v+'" '+(v===active?'selected':'')+'>'+esc(s)+'</option>').join('')+'</select></label>';
  const names=S.heroes.map(h=>[h.id,h.name]);
  const get=q=>root.querySelector(q);
  const details=(title,body,open=false)=>'<details class="dockDetail" '+(open?'open':'')+'><summary>'+title+'</summary>'+body+'</details>';
  let pane='',q=null,toss=0,section='base',chosen=0,aim=0,navigate='history',cursor=0,entry=null,code='',clipboard='',linkSeat=1,wait=false;
  let film=null,back=null,focusOp=null,speed=1,playback=null,liveId=0,source='home',seenRuns=[],selectedDay=0;
  const bridge=S.bridge.connect({
   getRun:run,available:()=>ui.open&&ui.writable()&&ui.view==='run'&&!!run()?.fleet&&!film,
   report:msg=>{if(ui.open)tell(msg)},
   onChange:()=>{if(ui.open&&ui.modal==='dock')ui.render()},
   command:(args,from)=>ui.command(...[args[0],args[1],args[2],from]),
   receive:(r,full)=>{
    if(!ui.open)return;
    if(full){selectedDay=0;chosen=bridge.me;pane='crew';ui.enter(r,'dock');tell('已加入同舟 · '+(bridge.me+1)+' 席')}
    else{
     const stay=ui.modal==='dock'&&['crew','connect'].includes(pane)&&r.screen!=='result';
     const hunt=ui.modal==='hunt'&&r.screen==='map'&&r.hunt;
     ui.enter(r,stay?'dock':hunt?'hunt':'')
    }
   }
  });
  const visitor=()=>['guest','dropped','joining'].includes(bridge.role);
  const spectator=()=>!!film||!!run()?.testBranch||visitor();
  const tasks=S.challenges(ui,{B,headline,details,show,
   canOpen(){checkWatch();return {r:run(),view:ui.view,pane,modal:ui.modal}},
   leave(p){pane=p.pane;ui.returnTo(p.r,p.view,p.modal)}
  });
  const caseLink=v=>S.retake.available(v?.tape)?B('puzzle:find','逆转一回合'):'';
  const slot=cfg=>cfg?.crew?.length?'crewVoyage':'customVoyage';
  const channel=cfg=>cfg?.custom?slot(cfg):cfg?.mode===3?'dailyVoyage':'run';
  function stop(){if(playback)clearTimeout(playback);playback=null}
  function reset(){
   tasks.reset();stop();liveId++;wait=false;bridge.reset();pane='';film=null;back=null;entry=null;clipboard='';code='';q=null;focusOp=null;source='home'
  }
  function show(k){pane=k;ui.panel('dock')}
  function home(){reset();ui.restore()}
  function menu(){
   const active=alive(b().crewVoyage),custom=alive(b().customVoyage);
   return row(B('setup','自定航程'+(custom?'<i class="dotLive"></i>':''),'designBtn'),B('journal:cases','逆潮残局','caseTab'),B('party','同舟 2–4 人'+(active?'<i class="dotLive"></i>':''),'partyBtn'))
  }
  function badge(){
   const k=b().crest;
   if(!Number.isInteger(k)||!honors()[k]?.ok)return '';
   return '<span class="crestTitle">◆ '+honors()[k].name+' ◆</span>'
  }
  function cfgPanel(){
   const h=S.heroes[q.hero],party=q.crew.length>0,hold=b()[slot(q)];
   const resume=alive(hold)?'<div class="dockResume">'+crew(hold.hero)+'<div><b>'+H.title(hold)+' · '+S.heroes[hold.hero].name+'</b><small>图号 '+hold.seed+'　·　第 '+(hold.act+1)+' 章　·　生命 '+hold.hp+'/'+hold.max+'</small></div>'+B('again','继续 ›','prime')+'</div>':'';
   const summary='<div class="dockPoster" style="--dockbg:url(&quot;'+ui.A+'art/'+(party?'horizon':'sea'+(q.seed%24))+'.webp&quot;)">'+crew(q.hero)+'<div><small>'+S.modes[q.mode][0]+'　·　'+(q.diff+1)+' '+S.winds[q.diff][0]+'</small><h3>'+h.name+'　'+(party?q.crew.length+' 人同舟':H.openings[q.open])+'</h3><small>'+q.rules.length+' 项逆风　'+q.perks.length+' 项助力　'+(q.rival<0?'自由探索':(q.hunt?'猎航 · ':'宿敌 · ')+S.foes[q.rival].name)+'</small></div></div>';
   const group=(k,opts,count)=>'<div class="choiceWall">'+opts.map(([n,d],i)=>B('select:'+k+':'+i,'<b>'+(q[k].includes(i)?'✓　':'')+n+'</b><small>'+d+'</small>',q[k].includes(i)?'on':'',q[k].length>=count&&!q[k].includes(i))).join('')+'</div>';
   const base='<div class="dockGrid">'+select('领航人','hero',names,q.hero)+select('航程','mode',H.live.map(i=>[i,S.modes[i][0]+' · '+S.modes[i][1]+' 章']),q.mode)+
    select('难度','diff',S.winds.map((v,i)=>[i,(i+1)+' '+v[0]]),q.diff)+select('船旗','sail',S.flags.map((v,i)=>[i,v[0]]),q.sail)+
    select('起手构筑','open',H.openings.map((v,i)=>[i,v]),q.open)+select('流派偏好','school',[[-1,'本领'],...S.paths[q.hero].map((v,i)=>[i,v])],q.school)+
    '<label class="dockSelect dockSeed">海图号<input id="dockSeed" inputmode="numeric" type="number" min="1" max="4294967295" value="'+q.seed+'"></label>'+B('map','换一张海图')+'</div>'+
    '<p class="featureCopy">'+(q.open===0?h.skill+' · '+h.passive:q.open===1?'每轮从锋、御、术中选 1 张，共 8 轮，含外派与传说。另带一攻一防。':'打开 18 张备选牌，自由选出 8 张。另带一攻一防。')+'　'+S.flags[q.sail][1]+'</p>';
   const foe=S.foes[q.rival];
   const hunts=b().hunters||{},marks=hunts[q.rival],cleared=Object.values(hunts).filter(v=>v.won>0).length;
   const switchHunt='<div class="huntSwitch">'+B('hunt','猎航 · '+(q.hunt?'已开启':'开启'),q.hunt?'huntBtn on':'huntBtn')+'<span>'+(
    q.hunt?'每海前三个岔口争旗，赢得调令能改变首领第一招。':'与会学习走位的宿敌争夺首领调令。未选宿敌时会按图号指定。')+'</span></div>';
   const rivals=select('追缉航线','rival',[[-1,'不开启宿敌'],...H.rivals.map(i=>[i,S.foes[i].name+' · '+S.seas[S.foes[i].area].name])],q.rival,'bigSelect')+
    '<p class="featureCopy">指定精英会在各章一条分支拦截。你可以绕行，或击退它获取额外报酬。它会记住这趟航程里的打法，换招、换特性，败退两次后有机会带随从再来。</p>'+
    '<p class="featureCopy">猎航战绩 · 已胜过 '+cleared+' / '+H.rivals.length+' 名宿敌'+(foe?'　'+foe.name+' · 夺旗 '+(marks?.flags||0)+' · 反伏 '+(marks?.tricks||0)+' · '+(marks?.best?'最高第 '+marks.best+' 阶':'尚未持令通关'):'')+'</p>'+
    (foe?'<div class="rivalPoster">'+monster(foe.id)+'<div><b>'+foe.name+'</b>'+foe.moves.map((a,i)=>'<small>招式 '+(i+1)+'　'+(a.attack?S.hitWords(a.attack,a.hits)+'　':'')+(a.guard?'甲 '+a.guard+'　':'')+S.moveExplain(a)+'</small>').join('')+'</div></div>':'');
   const partyContent=party?'<div class="roleList">'+q.crew.map((id,i)=>'<div class="roleSelect">'+crew(id)+select((i+1)+' 席'+(i===0?' · 旗舰':''),'crew'+i,names,id)+'<small>'+F.list.slice(id*3+(id>=12?12:0),id*3+(id>=12?15:3)).map(x=>x.name).join(' · ')+'</small></div>').join('')+'</div>':'';
   const crewControls=party?radio('size',[[2,'两人'],[3,'三人'],[4,'四人']],q.crew.length)+partyContent+
    '<p class="featureCopy">每回合轮换舵手，其他人各出一张号令支援或留守。共享生命与旗舰牌组，按席位各有一套号令。可以同屏轮流操作，也可开航后邀请同一局域网的伙伴。</p>'+row(B('join','我有邀请码 ›')):'';
   const tabs=[['base','配置'],['rules','逆风 '+q.rules.length+'/6'],['perks','助力 '+q.perks.length+'/4'],['rival','宿敌 · 猎航']];
   if(party)tabs.unshift(['crew','同舟']);
   const content={base,rules:group('rules',S.rules,6),perks:group('perks',H.perks,4),rival:rivals,crew:crewControls}[section]||base;
   return box(party?'同舟 · 共掌一船':'自定航程',resume+summary+radio('section',tabs,section,'dockTabs')+'<div class="dockForm">'+(section==='rival'?switchHunt:'')+content+(section==='base'||section==='crew'?switchHunt:'')+'</div>'+
    '<small>此模式另存进度，不覆盖普通航程。独立记录成绩，不发放元宝或普通难度通关印。</small>'+
    '<div class="dockBottom">'+row(B('random','随机组合'),B('saveConfig','分享配置'),B('start',party?'全员上船　›':'确认起航　›','prime'))+'</div>','dockWindow')
  }
  function configure(party,from){
   q=H.config(from||{...ui.cfg,mode:1,seed:ui.seed(),diff:4,open:party?0:1});
   if(party&&!q.crew.length)q.crew=[q.hero,(q.hero+1)%S.heroes.length];
   if(!party)q.crew=[];
   section=party?'crew':'base';show('setup')
  }
  function startNow(setup){
   if(!ui.writable())return tell('请重新进入当前账号。');
   const key=channel(setup),r=C.fresh(setup),book=b(),previous=book[key],seen=structuredClone(book.seen);
   book[key]=r;S.record(book,r);
   if(!ui.save()){book[key]=previous;book.seen=seen;return}
   chosen=0;aim=0;
   ui.enter(r,'');
  }
  function agree(setup){
   focusOp=setup;
   if(alive(b()[channel(setup)]))show('confirm');else startNow(setup)
  }
  function daily(){
   const active=b().dailyVoyage;
   if(alive(active)){show('daily');return}
   ui.daily()
  }
  function draft(r){
   const picks=r.pool.selected,open=r.charter.open===2,choices=H.choices(r);
   const buttons=choices.map((id,i)=>card({id},'do:draft:'+i,picks.includes(id)?'active chosenDraft':'')).join('');
   return '<section class="portDraft scroll">'+headline('同图同牌　·　'+picks.length+'/8',open?'开封选八':picks.length===8?'牌组就绪':'轮选 · 第 '+(picks.length+1)+' 轮',open?'点选加入，再点移除。以这 8 张牌和一攻一防组成你的牌组。':'每轮选一张，加上一攻一防，组成十张起手牌。')+
    '<div class="draftSummary">'+picks.map((id,i)=>'<span class="draftSeal">'+pic(id)+' '+S.cards[id].name+'</span>').join('')+'</div>'+
    '<div class="cards">'+buttons+'</div>'+(picks.length===8&&!open?'<div class="cards">'+picks.map(id=>card({id})).join('')+'</div>':'')+
    '<div class="dockBottom">'+row(btn('do:draftBack','撤回一张','',!picks.length),btn('do:draftDone','带上这副牌　›','prime',picks.length!==8))+'</div></section>'
  }
  function resizeCrew(n){
   q.crew=Array.from({length:n},(_,i)=>q.crew[i]??(q.hero+i)%S.heroes.length)
  }
  function crewButton(r){
   if(!r?.fleet)return '';
   const n=F.waiting(r).length;
   return B('team','同舟'+(n?' · '+n:' '+(r.fleet.lead+1)+' 席'),'crewLink')
  }
  function combatLink(r){
   const n=F.waiting(r).length,f=r.fleet;
   return B('team','<span class="teamCrowd">'+f.seats.map((s,i)=>'<i class="'+(i===f.lead?'helm':'')+'">'+crew(s.hero)+'</i>').join('')+'</span><b>'+(n?'待支援 '+n:'舵手 '+(f.lead+1)+' 席')+'</b>','partners crewInBattle',false,'查看同舟 · 支援与指令')
  }
  function crewPanel(r){
   const f=r.fleet,isFight=!!r.b,me=visitor()?bridge.me:chosen;
   if(!f.seats[me])chosen=0;
   const a=f.seats[chosen],z=F.state(r,chosen),allowed=bridge.permit(chosen)&&!film;
   const roles=f.seats.map((s,i)=>{
    const st=F.state(r,i);
    const flag=i===f.lead?'舵手':st?(st.used===99?'留守':st.used>=0?'已支援':'待支援'):r.screen==='map'&&f.votes[i]!=null?'已投票':'船员';
    return B('seat:'+i,crew(s.hero)+'<strong>'+(i+1)+' · '+leadName(r,i)+'</strong><small>'+flag+(bridge.active(i)?' · 在线':'')+'</small>',chosen===i?'on':'')
   }).join('');
   let body='';
   const deck=details('我的号令牌 · 6 张',a.deck.map(id=>'<p><b>'+F.list[id].name+'</b>　'+F.list[id].cost+' 号角　'+F.list[id].desc+'</p>').join(''));
   const sig=(c,k)=>B('send:'+k,'<small>'+c.type+'　◇ '+c.cost+'</small><strong>'+c.name+'</strong><span>'+c.desc+'</span>','signalBtn',!allowed||!F.canSignal(r,chosen,k*10+aim));
   if(isFight&&z){
    if(!r.b.enemies[aim]?.hp)aim=r.b.target;
    const order=F.waiting(r);
    const targets=radio('aim',S.alive(r).map(e=>[e.i,S.foes[e.id].name+' '+e.hp]),aim);
    body=z.lead?'<p class="featureCopy">你是本轮舵手，负责旗舰手牌。队友发令后，打出同类手牌可触发呼应。'+(order.length?'还在等待 '+order.map(i=>(i+1)+' 席').join('、')+'。':'支援已就绪。')+'</p>':
     z.used>=0?'<p class="featureCopy">'+(z.used===99?'本轮选择留守。':'已发「'+F.list[z.used].name+'」 · '+F.list[z.used].desc)+'</p>':
     headline('第 '+r.b.turn+' 回合　｜　可用 '+a.voice+' / 3 号角','选择支援目标')+targets+'<div class="signalSet">'+z.cards.map(sig).join('')+'</div>'+row(B('send:2','留守 · 存 1 号角','',!allowed));
    if(r.b.signalsAtSea?.watch.length)body+=row(...r.b.signalsAtSea.watch.map(x=>tag((x.seat+1)+' 席 · '+x.type+(r.b.signalsAtSea.combined.includes(x.seat)?' 已呼应':' 待呼应'),'aqua')))
   }else if(r.screen==='map'){
    const tally=F.winner(r);
    body='<h3>议航 · 第 '+(r.row+1)+' 站</h3><p>点路线投票，再点撤回。过半数选定的路线生效，平票时由舵手决定。</p>'+
     '<div class="ballots">'+r.map[r.row].map((v,i)=>!S.reachable(r,i)?'':B('vote:'+i,'<b>'+S.nodes[v.kind][0]+'　'+(i+1)+'</b><small>'+Object.values(f.votes).filter(x=>x===i).length+' 票'+(i===tally?' · 过半':'')+'</small>',f.votes[chosen]===i?'on':'',!allowed)).join('')+'</div>'+
     (tally>=0?row(btn('do:go:'+tally,'驶向多数路线','prime',!bridge.permit(f.lead)||!!film)):'')
   }else if(r.screen==='chapter'){
    body='<h3>换令</h3><p>每席每章可以更换 1 张通用号令。</p>'+
     (a.fitted===r.act?tag('本章已换令'):a.reserve.slice(0,2).map((id,k)=>'<div class="rigFit"><b>'+F.list[id].name+' · '+F.list[id].cost+' 号角</b><small>'+F.list[id].desc+'</small>'+row(...a.deck.slice(3).map((old,j)=>B('rig:'+(k*3+j),'替下 '+F.list[old].name,'',!allowed)))+'</div>').join(''))
   }else body='<p>本轮由第 '+(f.lead+1)+' 席操作旗舰。战斗中会轮换舵手，每位队友都可以发令。</p>';
   return box('同舟 · '+(f.lead+1)+' 席掌舵','<div class="crewTabs">'+roles+'</div>'+body+
    '<small>每轮非舵手得 1 号角，最多 3。出令后，旗舰当轮再打同类手牌可呼应。锋得 2 蓄锋，御得 2 甲，术得 1 默契。敌人生命和攻击随人数提高。</small>'+
    '<div class="dockBottom">'+row(!film&&!r.testBranch?B('net',visitor()?'网络':'邀请 / 联机'):'',B('ping','传令','',!['host','guest'].includes(bridge.role)),btn('close','回到航程','prime'))+'</div>'+deck+(!film&&!r.testBranch&&r.tape&&!r.tape.full?row(B('current','导出同舟进度')):''),'dockWindow crewWindow')
  }

  function netPanel(r){
   const host=!!r?.fleet&&!visitor()&&ui.view==='run';
   const past=bridge.role;
   const lan=bridge.lan,name=lan?'同舟房间':'同舟直连';
   const hint=lan?'<small>只在信任的局域网使用，房间中的操作以明文传送。一次性席位码 5 分钟内有效。房主保存进度。</small>':'<small>同一局域网内，用新版 Chrome 或 Edge 打开相同版本，只向可信的队友发送临时连接信息。若网络禁止设备直连，可从离线包启动「同舟房间」使用短码。</small>';
   const banner=headline(lan?'局域网　·　席位码':'局域网直连　·　无公共大厅',host?'邀请队友上船':'加入同舟');
   const lanKey=s=>'<div class="lanToken"><input readonly id="exchange" value="'+esc(s)+'" aria-label="席位码">'+B('copy','复制')+'</div>';
   if(!bridge.supported())return box('同舟',banner+'<p>当前环境不支持 WebRTC。可选择同屏轮换。</p>'+row(btn('close','返回')),'smallbox');
   const input=hint=>'<textarea class="codeField" id="linkPaste" spellcheck="false" aria-label="'+hint+'" placeholder="'+hint+'" maxlength="32000">'+esc(clipboard)+'</textarea>';
   const output=val=>'<textarea class="codeField" id="exchange" spellcheck="false" readonly aria-label="本机生成的连接码">'+esc(val)+'</textarea>'+row(B('copy','复制连接码'),B('file','保存为文件'));
   const openFile='<label class="file uploadLog">从文件读取<input type="file" hidden data-dockfile="rtc" accept=".txt,text/plain"></label>';
   if(host){
    const s=bridge.invite(linkSeat),connected=bridge.active(linkSeat);
    return box(name,banner+radio('invitee',r.fleet.seats.slice(1).map((m,k)=>[k+1,(k+2)+' 席 · '+S.heroes[m.hero].name+(bridge.active(k+1)?' 已连':'')]),linkSeat)+
     (connected?'<p>队友在线，房主可接管其他未连接的席位。离线后可重新邀请。</p>'+row(B('free','断开并接管此席')):
      lan?'<p>让队友打开同一网址，在「同舟 → 我有邀请码」输入席位码。</p><p class="lanAddress">'+esc(location.origin)+'</p>'+
      (s?lanKey(s)+row(B('free','取消邀请')):row(B('offer',wait?'准备中…':'生成席位码','prime',wait))):
      bridge.paired(linkSeat)?'<p>正在建立直连，请在两端保持页面打开。等待超过 26 秒会自动停止。</p>'+row(B('free','取消配对')):
      '<p>① 生成此席邀请码，发给队友。对方在主页选择「同舟 → 我有邀请码」。</p>'+
      (s?output(s):row(B('offer',wait?'准备中…':'生成邀请码','prime',wait)))+
      (s?'<p>② 粘贴队友生成的回应码，完成配对。</p>'+input('粘贴回应码')+row(openFile,B('answer','完成配对','prime',wait),B('free','取消邀请')):''))+
     '<div class="dockBottom">'+row(B('team','返回席位'),btn('close','继续游戏','prime'))+'</div>'+hint,'dockWindow netWindow')
   }
   if(past==='guest'||past==='dropped')return box(name,'<p>'+(past==='guest'?'已连接为第 '+(bridge.me+1)+' 席。由房主保存进度。':'连接已中断。请向房主索取新的邀请码。')+'</p>'+row(past==='guest'?B('sync','重新同步'):'',B('leave','离开房间'),btn('close','返回')),'smallbox');
   if(lan)return box(name,banner+(past==='joining'?'<p>正在接收航程…</p>'+row(B('leave','取消加入')):
    '<p>输入房主给你的 10 位席位码。</p><input id="linkPaste" maxlength="16" spellcheck="false" autocapitalize="characters" aria-label="席位码" class="lanInput" placeholder="席位码" value="'+esc(clipboard)+'">'+row(B('accept',wait?'加入中…':'加入房间','prime',wait),btn('close','返回')))+hint,'dockWindow netWindow');
   return box('同舟直连',banner+(bridge.answer?'<p>将下面的回应码交给房主，等待对方完成配对。请勿关闭当前页面。</p>'+output(bridge.answer)+row(B('leave','取消加入')):
    '<p>粘贴房主给你的邀请码，为你的席位生成回应码。</p>'+input('粘贴邀请码')+row(openFile,B('accept',wait?'准备中…':'生成回应码','prime',wait)))+hint,'dockWindow netWindow')
  }
  function honors(){
   const s=b().sailing||{},v=b().seen;
   return [
    ['启航','完成一次普通航程的结算',s.count||0,1],
    ['劫后潮生','普通航程通关',b().clears||0,1],
    ['星河千卷','发现不同卡牌',v.cards.length,150],
    ['千军一策','击败精英',s.elites||0,15],
    ['逆水行舟','成功反读',s.feints||0,5],
    ['群山回响','累计击败首领',s.bosses||0,20],
    ['同帆共济','同舟触发号令呼应',s.aid||0,12],
    ['风雪追魂','击退宿敌',s.duels||0,3],
    ['百战潮头','同舟通关',s.fleet||0,1],
    ['天涯孤客','踏遍海域',v.seas.length,24],
    ['百劫不摧','百劫令通关',v.trials.length,100],
    ['十重天外','用不同领航人通关天劫',v.seals.filter(n=>n%10===9).length,3],
    ['一手回天','解开不同的逆潮残局',tasks.count(b()),12],
    ['百战无憾','解开全部逆潮残局',tasks.count(b()),S.retake.cases.length],
    ['千里折冲','猎航夺得调令并通关，击败不同宿敌',Object.values(b().hunters||{}).filter(x=>x.won).length,3]
   ].map(([name,text,n,goal],i)=>({name,text,n,goal,ok:n>=goal,i}))
  }
  function hall(){
   const s=b().sailing,rows=honors();
   const stats=S.heroes.map((h,i)=>{
    const [n,w,score,d]=s?.heroes?.[i]||[0,0,0,0];
    return '<div class="heroRecord">'+crew(i)+'<b>'+h.name+'</b><span>'+w+' / '+n+'</span><small>'+(d?S.winds[d-1][0]:'未通关')+'　'+score+' 分</small></div>'
   }).join('');
   return headline('航海纹章　·　'+rows.filter(h=>h.ok).length+' / '+rows.length,'把战绩挂上船旗','选择达成的纹章，将它展示在标题上方。')+
    '<div class="medalList">'+rows.map(h=>B('wear:'+h.i,obj(48+h.i)+'<b>'+h.name+'</b><small>'+h.text+'　'+Math.min(h.n,h.goal)+'/'+h.goal+'</small>',b().crest===h.i?'on':'',!h.ok)).join('')+'</div>'+
    '<h3>领航人记录</h3><small>新版普通航程的通关数、总局数、最高通关档和最高分。自定与同舟另记。</small><div class="heroRecords">'+stats+'</div>'
  }
  function archiveEntry(v,i){
   const icon=v.won?'胜':'败',title=esc(v.title||S.modes[v.mode][0]);
   return '<div class="historyTile">'+crew(v.hero)+'<div class="hData"><small>'+title+'　·　'+S.windName(v)+'　·　图号 '+v.seed+'</small><b>'+S.heroes[v.hero].name+'　'+(v.won?(S.endings[v.end]?.[0]||'通关'):esc(v.reason||'返航'))+'</b><small>'+v.stat.turns+' 回合　·　'+v.stat.bosses+' 首领　·　'+v.stat.plays+' 张出牌</small></div>'+
    '<div class="hScore '+(v.won?'won':'')+'">'+icon+'<small>'+v.score+' 分</small></div><div class="hLinks">'+(v.tape?B('watch:'+i,'逐步回看','prime')+B('share:'+i,'分享'):'')+B('detail:'+i,'详情')+'</div></div>'
  }
  function journal(){
   const book=b(),tabs=radio('journal',[['history','战绩'],['cases','残局'],['board','同图榜'],['medal','功业'],['load','导入航迹']],navigate,'dockTabs');
   let body='';
   if(navigate==='cases')body=tasks.library();
   else if(navigate==='medal')body=hall();
   else if(navigate==='board'){
    const dates=[...new Set([S.today(),...book.history,...(book.visitors||[])].map(v=>typeof v==='number'?v:v.mode===3?v.seed:0).filter(Boolean))].sort((a,b)=>b-a);
    const d=dates.includes(selectedDay)?selectedDay:dates[0];
    const all=C.board(book,d);seenRuns=all;
    body=select('每日图号','day',dates.map(i=>[i,String(i)+(i===S.today()?' · 今日':'')]),d,'bigSelect')+
     '<small>按通关、得分、回合数排列。仅含本机最近战绩和你导入并验证过的好友航迹。</small>'+
     (all.length?all.map((v,i)=>'<div class="boardRank"><b>第 '+(i+1)+' 名　·　'+(v.friend?'导入':'自己')+'</b>'+archiveEntry(v,i)+'</div>').join(''):'<p>暂无同图战绩，试试今日同航。</p>')+
     row(B('journal:load','导入好友成绩'),ui.view==='home'?btn('daily','今日同航','prime'):'');
   }else if(navigate==='load'){
    body=headline('离线分享','读取航迹','粘贴航迹码或选择文本文件。航迹只含本局配置和操作，得分由本机重新结算。')+
     '<textarea class="codeField" id="tapePaste" maxlength="100096" spellcheck="false" placeholder="粘贴 '+C.version+' 航迹码" aria-label="航迹码">'+esc(clipboard)+'</textarea>'+
     row('<label class="file uploadLog">打开航迹文件<input hidden type="file" data-dockfile="log" accept=".txt,text/plain"></label>',B('load','读取航迹','prime'));
   }else{
    seenRuns=C.archive(book);
    body='<small>留存最近 24 局普通战绩、18 局自定与同舟战绩。早期存档可查看详情，新航程可逐步复盘。</small>'+
     (seenRuns.slice(cursor,cursor+6).map((v,i)=>archiveEntry(v,i+cursor)).join('')||'<p>完成一次航程，或导入好友的航迹。</p>')+
     (seenRuns.length>6?row(B('page:-6','上页','',cursor===0),tag(1+cursor/6+' / '+Math.ceil(seenRuns.length/6)),B('page:6','下页','',cursor+6>=seenRuns.length)):'')
   }
   return box('航海志',tabs+body,'dockWindow journal')
  }
  function detail(v){
   return box('航程详情',headline(esc(v.title||S.modes[v.mode][0])+'　·　'+v.seed,S.heroes[v.hero].name+'　'+v.score+' 分',S.windName(v)+'　·　'+(v.won?'到达终点':esc(v.reason||'未通关')))+
    row(...[['累计伤害',v.stat.damage],['无伤战斗',v.stat.perfect],['反读',v.stat.feints||0],['破解设伏',v.stat.outread||0],['拆招',v.stat.decoded||0],['首领',v.stat.bosses]].map(([k,n])=>tag(k+' '+n)))+
    (v.charter?'<p>'+H.tags(v.charter).join('　')+'</p>':'')+
    (v.supply?row(tag('补给 · '+S.trade.name(v.supply))):'')+ui.delivery(v)+ui.huntResult(v.pursuit)+
    (v.team?details('各席贡献',v.team.map((s,i)=>'<p>'+(i+1)+' 席 '+S.heroes[s.hero].name+'　发令 '+s.orders+'　呼应 '+s.resonated+'　换令 '+s.upgrades+'</p>').join(''),true):'')+
    '<h3>航线</h3><p>'+v.seas.map(i=>S.seas[i]?.name).join('　→　')+'</p>'+
    (v.path?details('靠岸顺序',v.path.map(k=>S.nodes[k]?.[0]||'').join(' › ')):'')+
    details('结算牌组',esc(v.cards.join(' · ')),true)+
    (v.relics?details('取得的奇珍',v.relics.map(id=>obj(id)+S.relics[id].name).join(' ')):'')+
    row(B('backLog','返回'),B('reuse','沿用配置'),caseLink(v),v.tape?B('viewLog','逐步回看','prime'):''),'dockWindow')
  }
  function sharePanel(){
   return box('分享航迹',headline('图号 '+entry.tape.start.seed,entry.tape.data?'同一局，另一种走法':'分享起手配置','仅包含本次航程的设置'+(entry.tape.data?'与已发生的操作':'')+'。不含账号、图片和本机存档。')+
    '<textarea id="exchange" class="codeField" readonly aria-label="航迹码">'+esc(code)+'</textarea>'+row(B('copy','复制航迹码'),B('file','下载文本文件','prime'))+
    '<p>对方可以在「航海志 → 导入航迹」打开。进行中的同舟航程可在其他设备继续组队。导入不会给予奖励或写入普通通关记录。</p>'+row(B('unshare','返回')),'dockWindow')
  }
  function loaded(){
   const v=entry,t=v.tape.start;
   return box('已读取航迹',headline('图号 '+v.seed+'　·　'+S.windName(v),S.heroes[v.hero].name+' · '+H.title(v),v.tape.count?v.tape.count+' 步　'+(v.screen==='result'?(v.won?'通关':'返航')+'　'+v.score+' 分':'仍在途中'):'开局配置')+
    (t.custom?'<p>'+H.tags(t).join('　')+'</p>':'')+
    row(B('reuse','沿用配置'),v.fleet&&alive(v)&&v.tape.count?B('transfer','接续同舟进度','prime'):'',caseLink(v),v.tape.count?B('viewLog','开始回放','prime'):'',v.screen==='result'&&v.mode===3?B('rank','登记同图榜'):'')+row(B('backLog','返回航海志')),'dockWindow')
  }
  function watch(t){
   checkWatch();
   const p=C.player(t);
   p.seek(p.steps.length);p.seek(0);
   stop();back={r:run(),view:ui.view,prev:pane};film=p;
   ui.enter(p.run,'')
  }
  function checkWatch(){
   if(bridge.role!=='none'||film||run()?.testBranch||run()?.practice)throw Error('请先离开当前房间或演练。')
  }
  function seek(i){
   if(!film)return;
   ui.enter(film.seek(i),'')
  }
  function tick(){
   stop();
   if(!film||film.at>=film.steps.length){ui.render();return}
   playback=setTimeout(()=>{
    if(!film||!ui.open||ui.modal){stop();return}
    seek(film.at+1);tick()
   },Math.round(960/speed));
  }
  function leaveFilm(){
   stop();film=null;const prev=back;back=null;
   if(prev){pane=prev.prev;ui.returnTo(prev.r,prev.view,'dock')}else home()
  }
  function playbackBar(){
   if(tasks.active)return tasks.bar();
   if(!film)return '<header class="movieBar">'+B('stop','‹ 结束推演')+tag('推演 · 不存档')+btn('deck','牌组')+btn('bag','行囊')+btn('log','战报')+'</header>';
   const j=film.at,n=film.steps.length;
   return '<header class="movieBar"><div>'+B('stop','‹ 复盘')+B('prev','‹','',!j,'退一步')+B('auto',playback?'暂停':'播放','',j===n)+B('next','›','',j===n,'下一步')+
    B('speed',speed+' 倍速')+B('jump',j+'/'+n)+B('takeover','接手','prime',film.run.screen==='result'||!!film.run.berth&&film.run.screen!=='fight')+'</div>'+
    '<small>'+esc(film.next())+'</small><input data-dock="seek" type="range" min="0" max="'+n+'" value="'+j+'" aria-label="复盘进度"></header>'
  }
  function jump(){
   return box('跳至回合',row(B('seek:0','开局'),B('seek:'+film.steps.length,'结尾'))+
    '<div class="chapterList">'+film.marks.map(m=>B('seek:'+m.idx,'<b>第 '+(m.act+1)+' 章　'+m.name+'</b><small>回合 '+m.turn+'　·　第 '+m.idx+' 步</small>',m.idx===film.at?'on':'')).join('')+'</div>','dockWindow')
  }

  function popup(){
   const r=run(),book=b();
   switch(pane){
    case 'puzzle':return tasks.popup();
    case 'setup':return cfgPanel();
    case 'daily':{
     const v=book.dailyVoyage;
     return box('每日航程',headline('每日单独存档','第 '+(v.act+1)+' 章 · '+S.heroes[v.hero].name,'图号 '+v.seed+'　生命 '+v.hp+'/'+v.max)+row(B('dailyAgain','续上次航线','prime'),B('dailyNew','重新配置')),'smallbox')
    }
    case 'transfer':return box('接续同舟进度','<p>将导入第 '+(entry.act+1)+' 章 · '+entry.fleet.seats.length+' 人同舟的进度。'+(alive(book.crewVoyage)?'这会替换当前同舟存档，':'')+'其他航程不受影响。队友需要重新加入。</p>'+row(B('abortTransfer','返回'),B('takeTransfer','接续并开房','prime')),'smallbox');
    case 'confirm':return box('替换此航程','<p>该模式还有未完成的航程。新航程会替换该栏进度，其他存档不受影响。</p>'+row(B('cancelStart','取消'),B('replace','替换并出海','prime')),'smallbox');
    case 'history':return journal();
    case 'detail':return detail(entry);
    case 'loaded':return loaded();
    case 'share':return sharePanel();
    case 'crew':return crewPanel(r);
    case 'jump':return jump();
    case 'connect':return netPanel(r);
    case 'ping':return box('船上传令',row(...bridge.marks.map((s,i)=>B('mark:'+i,s))),'smallbox');
    case 'quitLive':return box('离开同舟','<p>'+(visitor()?'断开直连并返回本机主页。房主仍可继续当前航程。':'队友将断线，进度保存在此设备上。')+'</p>'+row(btn('close','取消'),B('leave','离开房间','prime')),'smallbox');
    default:return ''
   }
  }
  function close(){
   if(tasks.active)return tasks.close();
   if(ui.modal==='dock'&&pane==='connect'&&bridge.role==='joining'){bridge.reset();liveId++;wait=false}
   if(!ui.modal&&film){leaveFilm();return true}
   if(!ui.modal&&(run()?.testBranch||visitor()||bridge.role==='host')){if(run()?.testBranch)leaveFilm();else show('quitLive');return true}
   if(!ui.modal&&ui.view==='run'&&run()!==b().run&&!run()?.practice){home();return true}
   return false
  }
  function assignSeat(i){
   if(visitor())chosen=bridge.me;
   else chosen=i??F.waiting(run()).find(j=>bridge.permit(j))??(bridge.permit(run().fleet.lead)?run().fleet.lead:0);
   aim=run().b?.target??0
  }
  function actionGuard(a,i,j,from){
   if(tasks.active)return tasks.allow(a,i,j);
   if(film){tell('点击「接手」即可从这里试另一条路线。');return false}
   const r=run();
   if(!r?.fleet)return true;
   const seat=F.captain(r,a,i),args=[a,i,j];
   if(a==='end'&&F.waiting(r).length){
    assignSeat();show('crew');tell('还有队友未选择号令或留守。');return false
   }
   if(a==='go'&&F.winner(r)!==-1&&F.winner(r)!==i){
    assignSeat();show('crew');tell('已有过半船员选择其他路线。');return false
   }
   if(a==='rotate'&&Object.keys(r.fleet.votes).length){tell('请先撤回本排的路线投票。');return false}
   if(from!=null)return bridge.role==='host'&&bridge.active(from)&&from===seat;
   if(!bridge.permit(seat)){
    if(bridge.role==='dropped'){show('connect');return false}
    tell('等待 '+(seat+1)+' 席 · '+leadName(r,seat)+' 操作。');return false
   }
   if(bridge.role==='guest'){
    if(!bridge.ask(r,args))tell('正在同步，或当前不能执行这一步。');
    return false
   }
   return true
  }
  function after(r,a,i,j){
   bridge.after(r,[a,i,j]);
   if(a==='signal'&&r.b&&ui.view==='run'&&ui.modal===''&&F.waiting(r).some(k=>bridge.permit(k))){
    assignSeat();show('crew')
   }
   if(a==='signal'&&r.b&&!F.waiting(r).length)tell('支援就绪，轮到 '+(r.fleet.lead+1)+' 席掌舵。');
   if(a==='end'&&r.fleet&&r.b)tell('换舵 · '+(r.fleet.lead+1)+' 席 '+leadName(r,r.fleet.lead));
   if(a==='wager'&&r.b)tell('已立反读之约 · '+S.admiral.wager(r.b).rule)
  }
  function share(t,returnTo){
   entry={tape:t};source=returnTo;code=C.share(t);show('share')
  }
  function setConfig(k,n){
   if(!q)return;
   if(k.startsWith('crew')){
    const i=Number(k.slice(4));q.crew[i]=n;if(!i)q.hero=n
   }else if(['mode','diff','sail','open','hero','school','rival'].includes(k))q[k]=n;
   if(k==='rival'&&n===-1)delete q.hunt;
   q=H.config(q);show('setup')
  }
  function field(t){
   const k=t.dataset.dock;
   if(k==='caseList'){tasks.select(+t.value);return true}
   if(k==='seek'){stop();seek(+t.value);return true}
   if(k==='day'){selectedDay=Number(t.value);show('history');return true}
   if(k){setConfig(k,+t.value);return true}
   const f=t.files?.[0];
   if(t.dataset.dockfile&&f){
    const old=pane;
    if(f.size>100096){tell('文件过大。');return true}
    f.text().then(data=>{if(pane===old&&ui.modal==='dock'){clipboard=data.trim();ui.render()}}).catch(()=>tell('无法读取文件。'));
    return true
   }
   return false
  }
  function input(t){
   if(t.id==='dockSeed'&&q)q.seed=Number(t.value);
   if(t.id==='linkPaste'||t.id==='tapePaste')clipboard=t.value
  }
  function copy(){
   const input=get('#exchange');
   input.focus();input.select();
   try{
    if(document.execCommand('copy')){tell('已复制。');return}
   }catch{}
   if(navigator.clipboard?.writeText)navigator.clipboard.writeText(input.value).then(()=>tell('已复制。'),()=>tell('连接码已选中，可手动复制。'));
   else tell('内容已选中，可手动复制。')
  }
  function download(){
   const v=get('#exchange').value;
   const file=document.createElement('a');
   file.href=URL.createObjectURL(new Blob([v],{type:'text/plain;charset=utf-8'}));
   file.download='山海劫-'+(v.startsWith('SEA.')?'同舟临时码':'航迹-'+entry.tape.start.seed)+'.txt';
   file.click();setTimeout(()=>URL.revokeObjectURL(file.href),2000)
  }
  function netCall(job){
   if(wait)return;
   const id=++liveId;
   wait=true;ui.render();
   job().then(()=>{
    if(id!==liveId)return;
    wait=false;clipboard='';
    if(ui.open&&ui.modal==='dock'&&pane==='connect')ui.render()
   }).catch(e=>{
    if(id!==liveId)return;
    wait=false;ui.render();tell(e.message?.length<54?e.message:'直连未成功，请重新交换临时码。')
   })
  }
  function act(s){
   const [,a,k,v]=s.split(':'),i=Number(k),j=Number(v),r=run(),book=b();
   switch(a){
    case 'puzzle':return tasks.act(k,j,(ui.modal==='dock'&&['detail','loaded'].includes(pane)?entry:r)?.tape);
    case 'setup':case 'party':return configure(a==='party');
    case 'setupFrom':return configure(false,ui.cfg);
    case 'hunt':if(q.hunt)delete q.hunt;else q.hunt=1;q=H.config(q);break;
    case 'map':q.seed=ui.seed();break;
    case 'size':resizeCrew(i);break;
    case 'section':section=k;break;
    case 'select':{
     const arr=q[k],at=arr.indexOf(j);
     if(at!==-1)arr.splice(at,1);else arr.push(j);q=H.config(q);break
    }
    case 'random':{
     const orig=q.crew,keep=q.hunt;
     q=H.random(ui.seed(),++toss);
     if(keep)q=H.config({...q,hunt:1});
     if(orig.length){q.crew=orig;q.crew[0]=q.hero}
     section='base';break
    }
    case 'saveConfig':return share(C.begin(H.config(q),true).tape,'setup');
    case 'again':return ui.enter(book[slot(q)],'');
    case 'dailyAgain':return ui.enter(book.dailyVoyage,'');
    case 'dailyNew':return ui.daily();
    case 'start':{
     if(!H.valid(q.seed,4294967296)||!q.seed){section='base';ui.render();return tell('图号须为 1 到 4294967295 之间的整数。')}
     return agree(C.start(q,true))
    }
    case 'replace':return startNow(focusOp);
    case 'cancelStart':if(focusOp.custom)show('setup');else ui.panel('');return;
    case 'team':assignSeat();return show('crew');
    case 'seat':chosen=i;break;
    case 'aim':aim=i;break;
    case 'send':return ui.command('signal',chosen,i===2?20:i*10+aim);
    case 'vote':return ui.command('ballot',chosen,i);
    case 'rig':return ui.command('rig',chosen,i);
    case 'join':case 'net':clipboard='';linkSeat=1;return show('connect');
    case 'invitee':linkSeat=i;clipboard='';break;
    case 'offer':return netCall(()=>bridge.offer(linkSeat));
    case 'answer':{
     const text=get('#linkPaste').value;
     return netCall(()=>bridge.complete(text))
    }
    case 'accept':{
     const text=get('#linkPaste').value;
     return netCall(()=>bridge.accept(text))
    }
    case 'free':bridge.release(linkSeat);liveId++;wait=false;clipboard='';break;
    case 'sync':bridge.refresh();return;
    case 'ping':return show('ping');
    case 'mark':ui.panel('');bridge.ping(i);return;
    case 'leave':return home();
    case 'backLog':return show('history');
    case 'journal':navigate=k;cursor=0;clipboard='';return show('history');
    case 'detail':entry=seenRuns[i];return show('detail');
    case 'page':cursor=Math.max(0,cursor+i);break;
    case 'wear':if(honors()[i].ok){book.crest=book.crest===i?null:i;ui.save()}break;
    case 'share':return share(seenRuns[i].tape,'history');
    case 'current':return share(r.tape,'current');
    case 'unshare':if(source==='current')ui.panel('');else show(source);return;
    case 'copy':return copy();
    case 'file':return download();
    case 'abortTransfer':return show('loaded');
    case 'transfer':checkWatch();if(entry?.fleet&&alive(entry)&&entry.tape?.count)show('transfer');return;
    case 'takeTransfer':{
     checkWatch();if(!ui.writable()||!entry?.fleet||!alive(entry)||!entry.tape?.count)return;
     const next=C.resume(entry.tape,true);
     if(!next.charter||!next.fleet||!alive(next))return;
     const old=book.crewVoyage;book.crewVoyage=next;
     if(!ui.save()){book.crewVoyage=old;return}
     chosen=0;aim=next.b?.target??0;pane='crew';ui.enter(next,'dock');return
    }
    case 'load':{
     const tape=C.readCode(get('#tapePaste').value);
     entry=C.resume(tape,true);
     return show('loaded')
    }
    case 'rank':{
     if(!ui.writable())return tell('请重新进入当前账号。');
     const one=C.entry(book,entry.tape);
     navigate='board';selectedDay=one.seed;ui.save();return show('history')
    }
    case 'reuse':{
     checkWatch();
     const o=entry.tape?.start||entry;
     if(o.custom){configure(!!o.crew.length,o);return}
     if(o.mode===3)return daily();
     const {hero,diff,mode,trial,sail,school=-1,seed}=o;
     ui.setup({hero,diff,mode,trial,sail,school,seed,memoryMode:0});return
    }
    case 'watch':entry=seenRuns[i];return watch(entry.tape);
    case 'viewLog':return watch(entry.tape);
    case 'jump':stop();return show('jump');
    case 'prev':stop();return seek(film.at-1);
    case 'next':stop();return seek(film.at+1);
    case 'seek':stop();return seek(i);
    case 'speed':speed=speed===4?1:speed*2;if(playback)tick();break;
    case 'auto':if(playback)stop();else tick();break;
    case 'takeover':{
     const br=film.branch();stop();film=null;ui.enter(br,'');tell('已接手 · 仅推演，不影响存档。');return
    }
    case 'stop':return leaveFilm();
    default:return
   }
   ui.render()
  }
  function handle(s){
   const [a]=s.split(':'),r=run();
   if(a==='dock'){
    try{act(s)}catch(e){console.warn('航程',e);tell(e.message?.length<48?e.message:'未能读取，请核对文件与版本。')}
    return true
   }
   if(film&&a!=='close'&&playback)stop();
   if(['home','exit'].includes(a)){
    if(tasks.active){tasks.exit();return true}
    if(film||r?.testBranch){leaveFilm();return true}
    if(bridge.role!=='none'){show('quitLive');return true}
    if(ui.view==='run'&&r!==b().run&&!r?.practice){home();return true}
   }
   if(r?.charter&&['inscribe','seal'].includes(a)){tell('自定与同舟的连招只在本局生效。');return true}
   if(spectator()&&['inscribe','seal','abandon','history','begin','launch','new','retry','ascend','replay','daily','lab','trial','partners','settings'].includes(a)){
    tell('请先离开当前房间或推演。');return true
   }
   if(bridge.role==='host'&&['new','retry','ascend','history'].includes(a)){show('quitLive');return true}
   if(a==='history'){cursor=0;navigate='history';show('history');return true}
   if(a==='daily'){daily();return true}
   if(a==='begin'&&ui.cfg.mode===3){agree(C.start(ui.cfg));return true}
   if((a==='retry'||a==='ascend')&&r?.charter){
    const copy={...r.charter};if(a==='ascend')copy.diff=Math.min(9,copy.diff+1);
    configure(!!r.fleet,copy);return true
   }
   if(['new','replay'].includes(a)&&ui.view==='run'&&r!==b().run&&!r?.practice)ui.restore();
   return false
  }
  return {tasks,caseLink,menu,crewButton,combatLink,draft,badge,popup,handle,field,input,close,actionGuard,after,reset,spectator,playbackBar,
   get film(){return !!film},get activePane(){return pane+(pane==='history'?navigate+cursor+tasks.name:pane==='setup'?section:pane==='puzzle'?tasks.name:'')},get guest(){return visitor()},get role(){return bridge.role}}
 }
})(globalThis.ShanhaiLib);
