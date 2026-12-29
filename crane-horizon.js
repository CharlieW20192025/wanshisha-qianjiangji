/* 《鹤刃行》千里燃灯 · map, mission briefing, field journal and challenge editor.
 * Uses the parent game's account, input layer, art cache and battle screen.
 * No network requests or another account system are needed for solo play. */
(function(){
'use strict';
const C=window.CraneCombat,V=window.CraneView,S=window.CraneVault,R=C.Road;
const {REGIONS,MISSIONS,CAPTAINS,LORDS,OBJECTIVES,WEATHERS,LAWS,RUNES,GIFTS,SIGN}=R;
const PAGES=[
 ['一册残票','缺角从来不是作废的标记。岸上的亲人留一角，等船回来再把两张纸拼好。'],
 ['第二壶茶','笛声带走的是路，留下的是习惯。哪怕忘了来客叫什么，茶博士依旧记得他爱喝冷茶。'],
 ['金砂账本','最后一笔从未入账。砂王把自己守过的城写在背面，偷偷替一个小孩子付了归程。'],
 ['碎镜之歌','湖面封冻的前夜，那个铸镜人来过。她用一枚发簪，换了一条去火城的船。'],
 ['钟腹拓片','半声钟响后有一小段静默。铸镜人藏在这段空白里，等一个人松开锤柄。'],
 ['渡工的信','“等我把人都送到，换你给我掌一次灯。船上还空着一个位子，不要把它让给月亮。”']
];
const endings=[
 ['空舟','水路重新通了，每一张有名的船票都找到了归宿。渡工的那盏灯还空着，缺角的票根散在六地的岔路。','走完三十六关，找回最后的名字。'],
 ['万家灯','你拼起三十六张旧票。每一处缺角都留下了一点墨痕，合在一起，便是渡工年轻时的名字。你接过船篙，让他坐到那个空了很久的位置。','“下一站，到家了。”']
];
const pins=[[17,77],[21,47],[33,23],[62,25],[75,63],[88,14]];
const recordTime=(n,format)=>n?format(n):'—';
const I=(i,mode='item',cl='')=>'<canvas width="256" height="256" class="hr-art '+cl+'" data-hr-art="'+mode+'" data-id="'+i+'" aria-hidden="true"></canvas>';
const stars=v=>'<span class="hr-stars" aria-label="'+v+' 盏灯">'+[1,2,3].map(i=>'<i class="'+(i<=v?'lit':'')+'"></i>').join('')+'</span>';
const strip=(steps,n=-1)=>'<div class="hr-strip">'+[...steps].map((k,i)=>'<span class="'+(i===n?'current':n>=0&&i<n?'past':'')+'" title="'+OBJECTIVES[k][0]+'">'+OBJECTIVES[k][0]+'</span>').join('')+'</div>';
const asset=k=>'url("'+(window.CraneAssets?window.CraneAssets[k]:'ink/crane-edge/'+k+'.webp')+'")';
const attr=k=>'style="--scene:'+asset(k).replaceAll('"','&quot;')+'"';
const line=(a,b,c='')=>'<div class="hr-line '+c+'"><span>'+a+'</span><b>'+b+'</b></div>';
const counts=(j,k)=>MISSIONS.slice(k*6,k*6+6).filter(m=>R.beaten(j,m.id)).length;
function roster(j,k){
  return k===0||R.beaten(j,k*6);
}
window.CraneHorizon=function(host){
  const {page,btn,opt,confirmBox,toast,home,persist,launch,time,sc,keyName,preview,saveFight,fight,stats}=host;
  const data=()=>host.d(),journal=()=>data().journal,query=s=>host.root().querySelector(s);
  let area=0,id=0,config=null,index=0,archive=0,selected=0,prev=null,epoch=0,edit=null;
  const act=(k,t,cl='',args='')=>btn('hr-'+k,t,cl,args);
  const top=(caption,tail='',subtitle='')=>'<div class="hr-top">'+btn('back','‹ 返回','quiet back')+
    '<div><h2>'+caption+'</h2>'+(subtitle?'<small>'+subtitle+'</small>':'')+'</div><div class="hr-tools">'+tail+'</div></div>';
  async function draw(){
    const n=++epoch,canvases=[...host.root().querySelectorAll('[data-hr-art]')];
    if(!canvases.length)return;
    const needs=new Set();
    for(const el of canvases){
      const i=+el.dataset.id,mode=el.dataset.hrArt;
      needs.add(mode==='enemy'?V.sheets[Math.floor(i/3)]:mode==='hero'?C.WEAPONS[i].id:'lampworks');
    }
    try{
      const assets=await V.preload([...needs]);
      if(n!==epoch)return;
      for(const el of canvases)if(el.isConnected)V.portrait(el,assets,+el.dataset.id,el.dataset.hrArt);
    }catch(e){if(n===epoch)toast(e.message)}
  }
  function show(name,html,back=home,keep=false,over=false){
    const scroll=keep?(query('.hr-scroll')?.scrollTop||0):0;
    page(name,html,back,over);
    const el=query('.hr-scroll');if(el&&scroll)el.scrollTop=scroll;
    draw();
  }
  function gate(){
    const j=journal(),run=j.run,num=R.count(j);
    return '<div class="hr-gates'+(run?' withRun':'')+'">'+act('map',
      '<i class="hr-lantern"></i><span><strong>千里燃灯</strong><small>长篇战役　'+num+' / 36 关</small></span><b>›</b>','hr-gate')+
      (run?act('resume','<span>战役续行<small>第 '+(run.cleared+1)+' 节</small></span>','hr-goOn','title="'+R.title(run.road)+'"'):'')+
      act('side','<span>江湖试炼<small>守夜 · 自制战帖</small></span>','hr-goOn')+'</div>';
  }
  function map(start){
    const j=journal();
    if(Number.isInteger(start)){id=start;area=Math.floor(start/6)}
    else if(start===true){
      id=j.run&&!j.run.road.kind?j.run.road.id:R.next(j);
      area=Math.floor(id/6);
    }
    const region=REGIONS[area],unlocked=R.open(j,area*6),m=MISSIONS[id],enter=R.open(j,id);
    const path='M17 77 Q 26 66 21 47 Q 18 27 33 23 Q 49 14 62 25 Q 78 35 75 63 Q 91 49 88 14';
    const chart='<div class="hr-atlas"><div class="hr-cartography"><svg aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">'+
      '<path d="'+path+'" stroke="#0a1c2d" stroke-width=".7"/><path d="'+path+'" stroke="#ffe4a2" stroke-width=".34" stroke-dasharray=".7 .6"/></svg>'+
      REGIONS.map((g,n)=>{
        const complete=R.beaten(j,n*6+5),ok=R.open(j,n*6);
        return act('region:'+n,'<span>'+SIGN[n+1]+'</span><b>'+g.name+'</b>','hr-pin'+(area===n?' on':'')+(complete?' done':!ok?' locked':''),
          'aria-pressed="'+(area===n)+'" style="left:'+pins[n][0]+'%;top:'+pins[n][1]+'%"');
      }).join('')+'</div>'+
      '<div class="hr-legend"><strong>第'+SIGN[area+1]+'章　'+region.name+'</strong><span>'+counts(j,area)+' / 6 关　·　'+R.chapterStars(j,area)+' / 18 灯</span><p>'+(R.beaten(j,area*6+5)?region.closure:region.opening)+'</p></div></div>';
    const rows=MISSIONS.slice(area*6,area*6+6).map(v=>{
      const ok=R.open(j,v.id);
      return act('mission:'+v.id,'<em>'+('0'+(v.node+1))+'</em><span>'+v.name+'</span>'+
        '<small>'+(v.node===1||v.node===2?'岔路':v.node===5?'守将':v.steps.length+' 节')+'</small>'+
        (ok?stars(R.rank(j,v.id)):'<small>未至</small>'),'hr-stop'+(v.id===id?' on':'')+(ok?'':' locked'),'aria-pressed="'+(v.id===id)+'"');
    }).join('');
    const requirement=!unlocked?'先过第'+SIGN[area]+'章守将。':m.node===3?'左右岔路任选其一，便可抵达。':m.node===2?'先过本章第一关。':'先过上一关。';
    const caption=enter?m.story:requirement;
    const chief=LORDS[area],style=C.Tactics.PLANS[area];
    const mentor='<div class="hr-mentor">'+I(area+6,'enemy')+'<div><small>'+chief[0]+' · '+style[0]+'</small><b>'+style[1]+'</b></div>'+
      act('mentor:'+(area+6),'专练变阵 ›','secondary','aria-label="专练'+chief[0]+style[0]+'"')+'</div>';
    const resume=j.run?act('resume','<b>续行</b> '+R.title(j.run.road),'hr-resume'):'';
    show('hrMap',top('千里燃灯',act('book','行旅录')+act('side','试炼')+act('learn','玩法'),R.count(j)+' / 36 关　'+R.lights(j)+' / 108 灯')+
      '<div class="hr-columns">'+chart+'<div class="hr-itin"><div class="hr-scroll"><div class="hr-arrivals">'+rows+'</div>'+
      '<div class="hr-note"><p>'+caption+'</p>'+strip(m.steps)+
      ([1,2].includes(m.node)?'<small>岔路可回头。通关后本章守将战'+(m.node===1?'首次转式时影子会出战':'多一次续命')+'。</small>':'')+mentor+'</div></div>'+
      '<div class="hr-cta">'+resume+act('brief',enter?(R.beaten(j,id)?'再访':'前往')+' · '+m.name+' ›':'尚未解锁','go',enter?'data-focus':'disabled')+'</div></div></div>',home,false);
  }
  function stage(m){
    const r=m||config, kind=r.kind||0;
    return kind===3?'六将轮战':REGIONS[r.area].name;
  }
  function beginBrief(r,back){
    config={...r,kind:r.kind||0,law:r.kind?r.law:journal().law};
    prev=back||(()=>map());
    brief();
  }
  const tactics=C.Tactics,terrainText='走出红色斜纹，清空脚下的地险条。招架只能挡住来招。';
  function tacticsBrief(a,boss,detail=false){
    const x=tactics.PLANS[a],pair=tactics.PAIRS[a-2],v=tactics.GUARD[a-2];
    const note=boss?'<h4>变阵 · '+x[0]+'</h4><p>'+x[2]+'</p>':'';
    const relay=boss&&detail?'<p><b>夺式</b>　解开变阵，下一次转式可借势破阵。残留的敌印能踏碎或招架。先留灯，再走到印的另一侧收线，也能夺回招式。</p>':'';
    if(!pair)return note+relay;
    const tag=boss?'<p><b>截援 · '+v[1]+'</b>　远距接连命中可能招来'+v[1]+'。踩援旗、灯线切旗或贴近击中守将可拦下。'+(detail?v[3]+'。':'')+'</p>':
      '<p><b>合击 · '+pair[0]+'</b>　'+pair[2]+'架住第一击、打破一人架势，或收灯切过连线，能截断合击。</p>';
    return note+tag+relay+(boss?'<p>'+terrainText+'</p>':'');
  }
  function review(s){
    const a=s.stats,q=s.road.room;
    let text=[];
    if(a.formations)text.push('拆招 '+(a.unraveled||0)+' / '+a.formations+'　其中解阵 '+(a.solved||0));
    if(a.pairs)text.push('打断合击 '+(a.splitPairs||0)+' / '+a.pairs);
    if(a.alarms)text.push('截援 '+(a.denied||0)+' / '+a.alarms);
    if(a.borrowed)text.push('借势 '+a.borrowed+' 次');
    if(a.reclaimed)text.push('灯线夺式 '+a.reclaimed+' 次');
    if(a.scorched)text.push('地险受击 '+a.scorched);
    if(!text.length)return '';
    const tip=s.phase==='won'?'':tactics.FLOORS.includes(s.cause)&&s.cause?terrainText:q.relay&&!q.relay.good?
      '余阵能踩碎，也能满条架散。先留灯再穿过敌印收线，可以夺回招式。':q.plan?.pair?
      '趁两人连线时收灯切断，或抢先打破一人架势。':q.m==='k'?tactics.PLANS[s.road.area][2]:'';
    return '<p class="hr-review">'+text.join('　')+'</p>'+(tip?'<p class="hr-bless">'+tip+'</p>':'');
  }
  function brief(keep=false){
    const d=data(),j=journal(),r=config,m=MISSIONS[r.id],kind=r.kind,a=r.area,night=kind===1,
      diff=night?1:kind===2?r.diff:d.diff,lord=r.steps.includes('k'),unit=lord?a+6:r.rival,
      foe=lord?LORDS[a]:CAPTAINS[unit],region=REGIONS[a],w=C.WEAPONS[d.weapon];
    const first=OBJECTIVES[r.steps[0]],role=night?'原始属性':d.growth.enabled?C.JOBS129[d.growth.job][0]:'原始属性';
    const heroTiles=C.WEAPONS.map((v,i)=>act('weapon:'+i,I(i,'hero')+'<b>'+v.name+'</b>','hr-load'+(d.weapon===i?' on':''),'aria-pressed="'+(d.weapon===i)+'"')).join('');
    const links=R.bonus(j,r.id);
    const story=kind?['','每周一换题。八节固定阵容与武诀，沿用侠客难度。只看临场操作，关闭属性成长、职业与影谱牌组。','用同一张战帖重开，敌军与武诀顺序相同。配装与武器自由选择。','一套构筑，连过六位守将。每战结束可选一份武诀或灯诀。'][kind]:m.story;
    const bonuses=links?'<div class="hr-bless">'+(links&1?'已获引路图 · 首次转式唤影助战　':'')+(links&2?'已取还魂灯 · 续命 +1':'')+'</div>':'';
    const digest='<div class="hr-illustr" '+attr(region.art)+'>'+I(unit,'enemy')+
      '<div><small>'+stage(r)+'　·　'+r.steps.length+' 节</small><h3>'+R.title(r)+'</h3><p>'+story+'</p></div></div>'+
      '<div class="hr-intel">'+strip(r.steps)+bonuses+
      '<h4>首节 · '+first[0]+'</h4><p>'+first[1]+'</p><h4>'+(lord?'守将':'敌情')+' · '+foe[0]+'</h4><p>'+foe[foe.length-1]+'</p>'+
      (night?'':kind===3?'<p>守将会在交手中变阵。'+terrainText+'</p>':lord?tacticsBrief(a,true):/[bq]/.test(r.steps)?tacticsBrief(a,false):'')+
      (kind===3?'':'<p><b>天险 · '+WEATHERS[a][0]+'</b>　'+WEATHERS[a][1]+'</p>')+
      (!kind?'<div class="hr-medals">'+stars(R.rank(j,r.id))+' 通关 · '+time(R.allowance(r)*60)+' 内 · 不续命且受击不超过 '+R.hitLimit(r)+' 次</div>':'')+'</div>';
    const options=
      '<div class="hr-kit"><div class="hr-weapons">'+heroTiles+'</div><p><b>'+w.name+'　</b>'+w.kind+'　'+w.note+'</p>'+
      '<div class="hr-ranks">'+C.DIFFICULTY.map((v,i)=>act('diff:'+i,v.name,diff===i?'on':'',night||kind===2?'disabled':'')).join('')+'</div>'+
      '<div class="sm-ready">'+act('armory','万锻阁 · '+host.forge.brief(d,night),'secondary',night?'disabled':'')+act('depth','百劫难度 ›','quiet',night?'disabled':'')+'</div><div class="hr-options">'+act('mod:rune',I(j.rune+8)+'<span>灯心<b>'+RUNES[j.rune][0]+'</b></span>')+
      act('mod:law',I(15)+'<span>天律<b>'+LAWS[r.law][0]+'</b></span>','',kind?'disabled':'')+
      act('mod:job',I(7)+'<span>职业<b>'+role+'</b></span>','',night?'disabled':'')+'</div>'+
      '<div class="hr-explain"><p><b>系灯 '+keyName('KeyF')+'</b>　留灯后走位，再按一次，收线削势并弹回沿线飞矢。</p>'+
      '<p><b>'+RUNES[j.rune][0]+'</b>　'+RUNES[j.rune][1]+'</p>'+
      (r.law?'<p><b>'+LAWS[r.law][0]+'</b>　'+LAWS[r.law][1]+'</p>':'')+
      '<p>头顶横条亮出「架」时按 '+keyName('KeyK')+' 或右键。守将身侧出现青印，抢踩能打断后招。</p></div></div>';
    show('hrBrief',top(R.title(r),act('learn','操作')+act('mod:seal','影印 · '+C.SEALS[night?0:d.seal][0],'',night?'disabled':''),'行前整备')+
      '<div class="hr-columns"><div class="hr-scroll hr-story">'+digest+'</div><div class="hr-itin"><div class="hr-scroll">'+options+'</div>'+
      '<div class="hr-cta">'+act('simple',d.simple?'简易连攻 ✓':'逐次出招')+act('start','提灯出发 ›','go','data-focus')+'</div></div></div>',prev,keep);
  }

  let panel='',modalBack=null,sideBack=()=>map(),recordBack=()=>map();
  function fieldManual(from){
    modalBack=from||(()=>map());
    const help=[
      [0,'留灯 · 收线','按 '+keyName('KeyF')+' 或点「灯」留灯，走位后再按。沿途削势、斩锁、反矢。七秒后会自动收回。命中越长的灯线，威力越强。'],
      [3,'穿钱 · 双生阵','隔着铜钱留出至少半步，走到钱的另一侧，看到「可收线」再按灯。双生阵要在一圈留灯，再去站另一圈。'],
      [4,'亮条 · 招架','横条蓄满、亮出「架」时，按 '+keyName('KeyK')+' 或右键。红招和弹幕同样能架。亮紫纹「避」时走开或闪身。蓝色「守」表示已防御，灰色「候」表示还在冷却。'],
      [5,'守将 · 变阵','在章节图上点「专练变阵」，四次机会破两阵。实战中解阵能借势进入转式。架住阵物来招能回气蓄墨。要打断后招，还得按提示拆阵。'],
      [6,'地险 · 余阵','敌人头顶的金条看招架，自己脚下的红条看地险。'+terrainText+' 守将隐去后，踩碎余阵可止招。若想夺式，先留灯，再穿过敌印收线。'],
      [2,'合击 · 截援','第三章起，连线的敌人会合击。架住首击或用灯线切断连线。远距连射还可能惊动亲卫，趁援旗落地时踩旗、收线或近击守将。'],
      [7,'贴身 · 破绽','守将攻后会在背侧露出青色「破」印。抢到印中可截断后手。久站射击招来封天环，同向绕射提防截风索。进青圈躲避，踩红旗或用灯线穿旗均可拆阵。'],
      [1,'分路 · 续战','每章先过第一关，再选一条岔路。两条都清可同时获得守将战援助。每节存进度，暂停后可保存离开。经典九阵另有续战位。'],
      [14,'武诀 · 灯诀','节间选一份强化，也能弃选回血。接受悬赏会加敌或强化首领，胜后额外回血并获得重抽。初行可无限重试，其他难度的重试次数有限。']
    ];
    show('hrPage',top('行旅要诀')+'<div class="hr-scroll hr-paper"><div class="hr-tips">'+help.map(([i,title,tip])=>'<article>'+I(i)+'<div><h3>'+title+'</h3><p>'+tip+'</p></div></article>').join('')+
      '</div><h3>十五种关卡目标</h3><div class="hr-tips">'+Object.values(OBJECTIVES).map(([n,tip,k])=>'<article><b class="hr-type">'+k+'</b><div><h4>'+n+'</h4><p>'+tip+'</p></div></article>').join('')+'</div></div>',modalBack);
  }
  function mod(k){
    panel=k;
    const j=journal(),d=data();
    const [caption,list,on]={
      rune:['选取灯心',RUNES,j.rune],law:['选择天律',LAWS,config.law],
      job:['行旅职业',C.JOBS129,d.growth.job],seal:['随身影印',C.SEALS,d.seal]
    }[k];
    const picks=list.map(([name,info,unlock],i)=>{
      const lock=k==='rune'&&!roster(j,i)?'通关「'+MISSIONS[i*6].name+'」开启':k==='seal'&&!S.seals(d)[i]?unlock:'';
      return act('take:'+i,(k==='rune'?I(i+8):'<em class="hr-type">'+name.slice(0,1)+'</em>')+
        '<span><strong>'+name+(on===i?'　✓':'')+'</strong><small>'+info+'</small>'+(lock?'<small>'+lock+'</small>':'')+'</span>',(on===i?'on ':'')+(lock?'locked':''),lock?'disabled':'');
    }).join('');
    show('hrPage',top(caption,k==='job'?act('raw',d.growth.enabled?'成长已开':'原始属性'):'')+
      '<div class="hr-scroll hr-paper">'+(k==='job'?'<p>选取职业将同步开启成长属性。配装沿用万锻阁与修行阁，原始属性与八更守夜不启用职业。</p>':'')+'<div class="hr-select">'+picks+'</div></div>',()=>brief());
  }
  function take(i){
    const j=journal(),d=data();
    if(panel==='rune'&&RUNES[i]&&roster(j,i))j.rune=i;
    if(panel==='law'&&!config.kind&&LAWS[i])config.law=j.law=i;
    if(panel==='job'&&C.JOBS129[i]&&config.kind!==1){d.growth.enabled=true;d.growth.job=i}
    if(panel==='seal'&&S.seals(d)[i]&&config.kind!==1)d.seal=i;
    persist();brief();
  }
  function side(){
    const j=journal(),w=R.weekly(),duel=R.beaten(j,35);
    const opts=[
      ['night','八更守夜','每周一轮换 · 固定侠客难度','本周途经'+REGIONS[w.area].name+'，天律「'+LAWS[w.law][0]+'」。同一周固定敌军、路线、武诀与基础属性。',j.week===w.week&&j.night?'本周最高 '+sc(j.night)+' 分　最快 '+time(j.nightTime):'本周尚未完成',w.area,'开始守夜'],
      ['edit','自制战帖','三至八节 · 一码分享','选一张地图，排入任意目标，指定对手和规则。把战帖码发给朋友，离线也能复现这一路。',j.edit,1,'编排战帖'],
      ['trial','渡劫六将','一身行装 · 六场决战','六位守将各有三式。如何分配武诀、灯诀、回复与悬赏，由你一路决定。',duel?'当前难度最快 '+recordTime(j.best[data().diff],time):'通关「天镜归河」解锁',5,duel?'迎战六将':'未解锁']
    ];
    show('hrPage',top('江湖试炼',act('sparIndex','敌谱对练')+btn('home','主界面'))+'<div class="hr-scroll hr-trials">'+opts.map(([k,n,sub,t,rec,a,cta])=>
      '<article '+attr(REGIONS[a].art)+'><div class="hr-trialArt">'+I(a+6,'enemy')+'</div><small>'+sub+'</small><h3>'+n+'</h3><p>'+t+'</p><strong>'+rec+'</strong>'+act(k,cta,'go',k==='trial'&&!duel?'disabled':'')+'</article>').join('')+'</div>',sideBack);
  }
  function editor(reset=false){
    if(reset||!edit)edit=R.decode(journal().edit);
    const d=edit;
    const select=(k,title,list,n)=>'<label>'+title+'<select data-hr-edit="'+k+'">'+list.map((v,i)=>'<option value="'+i+'" '+(n===i?'selected':'')+'>'+v+'</option>').join('')+'</select></label>';
    const fields=select('area','战场',REGIONS.map(r=>r.name),d.area)+select('rival','先锋',CAPTAINS.map(r=>r[0]),d.rival)+
      select('diff','难度',C.DIFFICULTY.map(v=>v.name),d.diff)+select('law','天律',LAWS.map(v=>v[0]),d.law);
    const ready=d.steps.length>=3;
    const inputs='<div class="hr-forms">'+fields+'</div><p>'+LAWS[d.law][1]+'</p><div class="hr-design">'+Object.entries(OBJECTIVES).map(([k,v])=>
      act('append:'+k,'<b>'+v[0]+'</b>','',d.steps.length>=8||d.steps.endsWith('k')||k==='k'&&d.steps.length<2?'disabled':'title="'+v[1]+'"')).join('')+'</div>';
    const row='<div class="hr-route">'+[...d.steps].map((k,i)=>act('remove:'+i,(i+1)+' '+OBJECTIVES[k][0]+' ×')).join('')+(d.steps?'':'<p>点选目标开始编排</p>')+'</div>';
    show('hrPage',top('自制战帖',act('blank','清空路线')+act('random','随机一帖'))+'<div class="hr-scroll hr-paper">'+inputs+
      line('按顺序添加，点已选目标可移除。决战只能放在最后。',d.steps.length+' / 8')+row+
      '<div class="hr-codes"><label>战帖码<input id="hr-code" spellcheck="false" maxlength="32" placeholder="HR-0000-LFBK" value="'+(ready?R.code(d):'')+'"></label>'+act('copy','复制')+act('read','读入战帖')+'</div></div>'+
      '<div class="hr-cta"><span>'+REGIONS[d.area].name+'　·　'+(d.steps.endsWith('k')?LORDS[d.area][0]:CAPTAINS[d.rival][0])+'</span>'+act('custom',ready?'按此出战':'至少三节','go',ready?'':'disabled')+'</div>',side,!reset);
    for(const el of host.root().querySelectorAll('[data-hr-edit]'))el.addEventListener('change',()=>{
      edit[el.dataset.hrEdit]=+el.value;editor();
    });
  }
  let lesson=null;
  const adversary=i=>i>=6?LORDS[i-6]:CAPTAINS[i];
  function sparBoard(keep=false){
    const d=lesson,a=adversary(d.foe),boss=d.foe>=6;
    const heroes=C.WEAPONS.map((w,i)=>act('arm:'+i,I(i,'hero')+'<b>'+w.name+'</b>','hr-load'+(d.weapon===i?' on':''),'aria-pressed="'+(d.weapon===i)+'"')).join('');
    const row=(key,items,current)=>items.map((v,n)=>act(key+':'+n,v,current===n?'on':'','aria-pressed="'+(current===n)+'"')).join('');
    const plan=tactics.PLANS[d.foe%6],training=d.focus===7;
    const counter=boss?'<h4>实战与拆招</h4><div class="hr-drills">'+row('focus',['实战轮换',...R.COUNTERS.map(v=>v[0]),'专练 · '+plan[0]],d.focus+1)+'</div>':'';
    const tip=training?'四试破两阵 · '+plan[2]+(d.foe>=8?' '+terrainText:''):d.focus>=0?R.COUNTERS[d.focus][1]+' 保持距离就会反复出这一招，贴身时恢复普通招式。':a.at(-1);
    show('hrPage',top('敌谱对练',act('foe:'+d.foe,'换对手'))+
      '<div class="hr-scroll hr-paper"><div class="hr-coach"><div><div class="hr-illustr" '+attr(REGIONS[d.foe%6].art)+'>'+I(d.foe,'enemy')+
      '<div><small>'+REGIONS[d.foe%6].name+' · '+(boss?'守将':'先锋')+'</small><h3>'+a[0]+'</h3><p>'+a.slice(1,-1).join(' · ')+'</p></div></div>'+
      '<p class="hr-bless">'+tip+'</p><p>横条蓄满时按 '+keyName('KeyK')+'、右键或「架」。'+(training?'每试回满气血与闪身，仅按破阵次数判胜。':boss?'绕到守将身侧踩青印，能截断后手。':'挡下首招，趁对手收势时出手。')+'</p></div>'+
      '<div><div class="hr-weapons">'+heroes+'</div><div class="hr-ranks">'+row('rank',C.DIFFICULTY.map(x=>x.name),d.diff)+'</div>'+
      '<div class="hr-drills">'+row('gap',['近身起手','远距起手'],+d.far)+'</div>'+counter+
      '<p>使用基础装备和初始灯心，沿用当前操作方式。对练不计战绩，两个续战位都保留。</p></div></div></div>'+
      '<div class="hr-cta"><span>'+a[0]+'　·　'+C.WEAPONS[d.weapon].name+'</span>'+act('drill','开始对练 ›','go','data-focus')+'</div>',
      d.fromMap?()=>map(id):()=>record(1,d.foe),keep);
  }
  function sparEnd(s){
    const d=s.spar121,i=d.roadSkin,a=adversary(i),z=d.last;
    const reply=R.COUNTERS.find(v=>v[0]===z?.name)||R.COUNTERS[d.focus];
    const why=z?'上次受击　'+z.name+'　−'+z.hp+' 气血':'本次无伤';
    const tip=d.focus===7?tactics.PLANS[i-6][2]:z?.floor?terrainText:reply?reply[1]:z?.projectile?'飞矢按抵达时间亮条。准星对准敌人，满条时架回去。':a.at(-1);
    show('end','<article class="hr-end" '+attr(REGIONS[i%6].art)+'><div class="hr-scroll">'+
      '<small>对练 · '+a[0]+'　'+C.WEAPONS[s.weapon].name+' · '+C.DIFFICULTY[s.diff].name+'</small><h2>'+(s.phase==='won'?'切磋得胜':'再拆一招')+'</h2>'+
      '<strong>'+time(s.elapsed)+'　受击 '+s.roomHits+' 次　招架 '+s.stats.parries+' 次　踏破青印 '+(s.stats.flanks||0)+' 次</strong>'+
      (d.focus===7?'<p>已破 '+(s.stats.solved||0)+' 阵　用去 '+(d.tried||0)+' / 4 试</p>':review(s))+
      '<p>'+why+'</p><p class="hr-bless">'+tip+'</p><p>'+(d.names.length?'见招　'+d.names.join('、'):'对手尚未出招')+'</p>'+
      '</div><div class="hr-bottom">'+act('foe:'+i,'换对手')+act('setup','换打法')+act('drill','再练一次','go','data-focus')+'</div></article>',()=>sparBoard());
  }
  function record(tab=0,i=0){
    const j=journal();archive=tab;selected=i;
    let body='';
    if(tab===0){
      const counts=[
        ['通关',R.count(j)+' / 36'],['点灯',R.lights(j)+' / 108'],['收线命中',sc(j.lineHits)],['灯线回矢',sc(j.returnShots)],
        ['护舟',sc(j.rescues)],['战役与试炼胜场',sc(j.wins)]
      ];
      const storage=window.CraneTravel?'<div class="hr-transfer"><div><b>旅历备份</b><p>带走通关、战绩、修行、装备与影谱。未完的两局仍在原浏览器续战。</p></div>'+act('export','导出旅历')+act('import','合并旅历')+'</div>':'';
      body=storage+'<div class="hr-totals">'+counts.map(([k,v])=>'<div><b>'+v+'</b><small>'+k+'</small></div>').join('')+'</div>'+
        REGIONS.map((z,a)=>'<section class="hr-summary"><h3>'+z.name+'　<small>'+R.chapterStars(j,a)+' / 18 灯</small></h3>'+
        MISSIONS.slice(a*6,a*6+6).map(m=>{
          const level=j.ascents[m.id],bits=j.oaths[m.id];
          return act('locate:'+m.id,'<b>'+m.name+'</b>'+stars(R.rank(j,m.id))+'<span>'+(level?C.DIFFICULTY[level-1].name:'—')+'</span><span>'+
            recordTime(j.times[m.id],time)+'</span><span>'+sc(j.scores[m.id])+' 分</span><small>天律 '+bits.toString(2).replaceAll('0','').length+'/6</small>');
        }).join('')+'</section>').join('');
    }else if(tab===1){
      const all=[...CAPTAINS,...LORDS],a=all[i],boss=i>=6;
      const marks=all.map((e,k)=>act('foe:'+k,I(k,'enemy')+'<span>'+e[0]+'</span>',(j.seen&1<<k?'met ':'')+(k===i?'on':''))).join('');
      body='<div class="hr-index"><div class="hr-portraits">'+marks+'</div><article>'+I(i,'enemy','hr-plate')+'<small>'+REGIONS[i%6].name+' · '+(boss?'守将':'先锋')+(j.seen&1<<i?'　已交手':'　未交手')+'</small><h3>'+a[0]+'</h3><p><b>'+a.slice(1,-1).join(' · ')+'</b></p><p>'+a.at(-1)+'</p>'+
        (boss?'<p>转式破阵　'+R.seals[i-6].map(m=>OBJECTIVES[m][0]).join(' → ')+'</p>'+tacticsBrief(i-6,true,true):tacticsBrief(i,false))+'</article></div>'+
        '<h3>守将应对远攻的七种变招</h3><div class="hr-tips">'+R.COUNTERS.map(([n,t])=>'<article><div><h4>'+n+'</h4><p>'+t+'</p></div></article>').join('')+'</div>';
    }else{
      body='<p>同章累计点亮十二盏灯，可读到一页佚闻。三项成绩可以分次达成。</p><div class="hr-tips">'+PAGES.map(([name,story],a)=>
        '<article>'+I(a+8)+'<div><h4>'+name+'</h4><p>'+(j.pages&1<<a?story:REGIONS[a].name+' · '+R.chapterStars(j,a)+' / 12 灯')+'</p></div></article>').join('')+'</div>'+
        '<h3>终卷</h3>'+endings.map(([n,t,last],k)=>'<article class="hr-tale"><h4>'+n+'</h4><p>'+(j.ending&1<<k?t+' '+last:k?'三十六关全通后可读。':'送最后一盏灯到天阙台。')+'</p></article>').join('');
    }
    show('hrPage',top('行旅录',['战绩','敌谱','佚闻'].map((n,k)=>act('tab:'+k,n,k===tab?'on':'')).join(''))+
      '<div class="hr-scroll hr-paper">'+body+'</div>'+(tab===1?'<div class="hr-cta hr-spar-actions"><span>对练保留续战</span>'+(i>=6?act('scheme:'+i,'专练变阵','secondary'):'')+act('practice:'+i,'对练 · '+adversary(i)[0]+' ›','go')+'</div>':''),recordBack,tab===1);
  }

  // Keep the map, illustrations and all focused buttons alive while browsing.
  // Only the first opening is a page change, handled by the host transition.
  function voyage(back=home){
    const d=data(),v=d.tidal,saved=S.saved(d,7);
    const flags=(i)=>[['rescue','渡'],['raid','断'],['flawless','无伤']].filter(([k])=>v[k]&(1<<i)).map(([,t])=>t).join(' · ');
    const start=saved?Math.floor(saved.cleared/4):0;
    const cards=R.TIDES.map((c,i)=>opt('hr-atlas:'+i,
      '<small>'+String(i+1).padStart(2,'0')+'</small><strong>'+c.name+'</strong>'+
      '<em>'+(flags(i)||c.lord)+'</em>',i===start,'tidePort tideArea'+c.area,'data-ink-ignore aria-label="第'+SIGN[i+1]+'章 '+c.name+'　'+(flags(i)||c.lord)+'"'));
    const score=['rescue','raid','flawless'].map(k=>(v[k].toString(2).match(/1/g)||[]).length);
    const tools=btn('loadout','兵器与难度','secondary')+(saved?btn('resume','续战 · '+(saved.cleared+1)+'/48','go'):'')+
      act('sail',saved?'从头出发':'启程 · 断缆津',saved?'secondary':'go','data-focus');
    show('hrPage',top('逆潮远征','<span class="tideTotals">航印 '+(score[0]+score[1])+'/24　无伤 '+score[2]+'/12</span>','十二章 · 四十八战')+
      '<div class="hr-scroll tideBook"><div class="tideCoast"><div class="tideStory">'+I(6,'enemy','tideActor')+
      '<div><small class="tideNo"></small><h3 class="tideName"></h3><p class="tideWord"></p></div></div>'+
      '<div class="tideStages"><div class="tideHead"><b>去程</b><span>点选渡口查看守将和岔路</span></div>'+
      '<div class="tideRow">'+cards.slice(0,6).join('')+
      '</div><div class="tideHead"><b>归途</b><span>夜巡执印，招式与来路不同</span></div><div class="tideRow">'+
      cards.slice(6).join('')+
      '</div></div></div><div class="tideNotes">'+
      '<div class="tideLegend"><strong class="tideLord"></strong><p class="tideTip"></p><p class="tideMobileText"></p></div>'+
      '<div class="tideBranches"><b>救渡</b><span class="tideRescue"></span><p>续灯 +1，最多三盏。回复四分之一气血，守将保留援军。</p></div>'+
      '<div class="tideBranches"><b>断援</b><span class="tideRaid"></span><p>切断援军，满气满墨进入决战，守将初始架势降至 44%。</p></div>'+
      '<div><p class="tidePatrol"></p></div><p>首战后择路，第三、六、九章过关各选一枚舟印。战败可消耗续灯重试。紫纹「避」须离开或闪身，青印可踩破或收灯截断。涨潮时在青印内站稳。</p><p class="tideLoot">第 24 战后结算必出珍器，通关共掉落 16 件装备。</p></div></div>'+
      '<div class="hr-bottom tideBegin"><span>'+C.WEAPONS[d.weapon].name+' · '+C.DIFFICULTY[d.diff].name+'　起始续灯 '+(d.diff>=2?1:2)+'</span>'+tools+'</div>',back);
    atlas(start);
  }
  function atlas(i){
    const c=R.TIDES[i],frame=query('.tideStory');
    if(!c||!frame||frame.dataset.id===String(i))return;
    const prev=query('.tidePort.on'),next=query('[data-a="hr-atlas:'+i+'"]');
    if(prev!==next){
      prev?.classList.remove('on');prev?.setAttribute('aria-pressed','false');
      next.classList.add('on');next.setAttribute('aria-pressed','true');
    }
    frame.dataset.id=i;
    frame.style.setProperty('--scene',asset(REGIONS[c.area].art));
    const art=frame.querySelector('.tideActor');
    art.dataset.id=6+c.area;
    const names=a=>Array.from(a,m=>OBJECTIVES[m][0]).join(' → ');
    const set=(k,value)=>{query('.tide'+k).textContent=value};
    set('No','第'+SIGN[i+1]+'章　·　'+(i>5?'归途':'去程')+'　首战 '+OBJECTIVES[c.entry][0]);
    set('Name',c.name);set('Word',c.text);set('MobileText',c.text);set('Lord',c.lord+' · '+c.art);
    const guard=R.PATROLS[R.patrolAt(i)];
    set('Tip',c.hint+'。');set('Patrol',guard[0]+'　'+guard[3]);set('Rescue',names(c.rescue));set('Raid',names(c.raid));
    draw();
  }
  function forkCards(s,L){
    if(R.isTideSeal(s)){
      const k=s.cleared/12-1;
      return '<div class="tideForks" role="group" aria-label="选一枚舟印，随本次武诀生效">'+
        R.SIGILS[k].map(([name,how,what,detail],i)=>opt('tide-seal:'+i,'<strong>'+name+'</strong><span>'+how+
          '</span><small>'+what+'</small>',i===R.sealAt(s,k),'tideFork tideArea'+(k*2+i),'data-ink-ignore aria-label="'+name+'。'+detail+'"')).join('')+'</div>';
    }
    if(!R.isTideFork(s))return '';
    const ch=R.TIDES[L.rank],v=s.road.voyage,id=v.routes[L.rank];
    const route=(i,head,desc)=>opt('tide-fork:'+i,'<strong>'+head+'</strong><span>'+
      [...(i?ch.raid:ch.rescue)].map(t=>OBJECTIVES[t][0]).join(' → ')+'</span><small>'+desc+'</small>',i===id,'tideFork tideArea'+(i?4:0),'data-ink-ignore');
    return '<div class="tideForks" role="group" aria-label="择路，选择武诀后出发">'+
      route(0,'救渡',(v.flames<3?'续灯+1':'重抽+1')+'　血+25%　有援军')+
      route(1,'断援','满气满墨　削势　无援军')+'</div>';
  }
  function previewFork(s){
    const L=R.leg(7,s.cleared),m=s.road.steps[s.cleared];
    const el=query('.tidePreview');
    if(!el)return;
    el.querySelector('b').textContent='下一战 · '+legName(s,L)+'　'+OBJECTIVES[m][0];
    el.querySelector('p').textContent=OBJECTIVES[m][1];
  }

  function fivePath(s){
    const here=s.cleared+1,first=here-s.cleared%5;
    return '<div class="sixPath fivePath" aria-label="无尽五层进度">'+Array.from({length:5},(_,i)=>{
      const n=first+i,P=R.leg(6,n-1);
      const label=P.surge?(P.boss?'首领强化':'大幅强化'):P.boss?LORDS[P.area][0]:P.part?'后阵':'前阵';
      const cls=(n<here?'past':n===here?'here':'')+(P.surge?' surge':'');
      return '<span class="'+cls+'"'+(n===here?' aria-current="step"':'')+' aria-label="第 '+n+' 层 '+label+'"><i>'+n+'</i>'+label+'</span>';
    }).join('')+'</div>';
  }
  function pathStrip(s,L){
    if(s.mode===7){
      const first=L.rank<6?0:6;
      return '<div class="sixPath" aria-label="远征章节">'+R.TIDES.slice(first,first+6).map(c=>
        '<span class="'+(c.rank<L.rank?'past':c.rank===L.rank?'here':'')+'"'+(c.rank===L.rank?' aria-current="step"':'')+'><i>'+
        (c.rank<L.rank?'✓':(c.rank+1))+'</i>'+c.name+'</span>').join('')+'</div>';
    }
    if(s.mode===6&&L.tier!=null)return fivePath(s);
    const current=L.area;
    return '<div class="sixPath" aria-label="六将进度">'+LORDS.map(([name],i)=>
      '<span class="'+(i<current?'past':i===current?'here':'')+'"'+(i===current?' aria-current="step"':'')+'><i>'+
      (i<current?'✓':SIGN[i+1])+'</i>'+name+'</span>').join('')+'</div>';
  }
  function legName(s,L){
    if(s.mode===7)return R.TIDES[L.rank].name+' · '+(L.turn+1)+'/4';
    if(s.mode===5)return '第 '+(s.cleared+1)+' / 6 将';
    const part=['前阵','后阵','首领'][L.part];
    return (s.mode===6?'第 '+(s.cleared+1)+' 层':'第 '+(L.rank+1)+' / 6 关')+' · '+part;
  }
  function forecast(L){
    if(L.turn!=null){
      const c=R.TIDES[L.rank];
      return L.boss?c.lord+' · '+c.art+'。'+c.hint+'。踩青印或收线可破潮令。':'紫色「避」要走开或闪身，见到「架」仍可招架。';
    }
    const boss=LORDS[L.area],hint=L.boss?boss[4]:L.part?'后阵由'+CAPTAINS[L.rival][0]+'领兵，先破阵主再清余敌。':'击破'+CAPTAINS[L.area][0]+'率领的前阵。';
    const surge=L.surge?'<strong class="riseNotice">大幅强化 · 本层增幅为平时的 6 倍</strong>　':'';
    return surge+hint+(L.echo<0?'':'　余威「'+WEATHERS[L.echo][0]+'」出现时，架住敌招可消解。');
  }
  function pick(s,risk){
    const r=s.road,p=s.p,L=r.kind===4?R.leg(s.mode,s.cleared):null;
    const step=r.steps[L?s.cleared%r.steps.length:s.cleared],info=OBJECTIVES[step],cards=s.choices.map((n,i)=>{
      const book=n>=0,entry=book?C.BOOKS[n]:GIFTS[-n-2],set=book?C.SETS[entry.set]:null;
      const img=book?host.ico(8+entry.set):I([0,1,15,5,2,4,9,13,14,6][-n-2]);
      return btn('choose:'+n,'<small><kbd>'+keyName('Digit'+(i+1))+'</kbd> '+(book?set.name+'武诀':'灯诀')+'</small><span class="crest133">'+img+'</span><strong>'+(book?entry.name:entry[0])+'</strong><p>'+(book?entry.text:entry[1])+'</p>'+
        '<em>'+(book?preview(n):RUNES[r.rune][0]+' · 系灯')+'</em>','hr-reward','data-ink-ignore data-school="'+(book?entry.set:4)+'" style="--ink:'+(book?set.ink:'#fae187')+'"');
    }).join('');
    const tools=btn('reroll','重抽 '+s.rolls,'',s.rolls?'':'disabled')+btn('choose:-1',p.hp===p.max?'气血已满':'弃选回血 '+Math.min(p.max-p.hp,Math.max(60,Math.ceil(p.max*.4))),'',p.hp<p.max?'':'disabled')+
      btn('cut','截取影谱')+btn('leave',s.build127?.mask?'退出秘籍局':'保存离开')+
      (s.mode===7&&!s.build127?.mask?btn('retire','收舟结算','secondary'):s.mode===6&&!s.build127?.mask?btn('retire','收刀结算','secondary'):'');
    const tide=s.mode===7,ch=tide?R.TIDES[L.rank]:null;
    const next=tide?legName(s,L)+'　'+(L.boss?ch.lord:info[0]):L?legName(s,L)+'　'+(L.boss?LORDS[L.area][0]:REGIONS[L.area].name):info[0];
    const prompt='<div class="hr-next'+(L?.surge?' riseNext':'')+'"><div'+(tide?' class="tidePreview"':'')+'><b>'+(L?'下一战 · ':'下一节 · ')+next+'</b><p>'+(tide&&!L.boss?info[1]:L?forecast(L):info[1])+'</p></div>'+
      (s.draft===1?opt('risk',risk?'✓ 接下悬赏':'加签悬赏',risk,'','title="敌军增援，胜后加 25 血、重抽一次"'):'')+'</div>';
    const deck=s.books.map(n=>C.BOOKS[n].name).concat(r.gifts.map(n=>GIFTS[n][0]));
    if(tide)R.SIGILS.forEach((pair,i)=>{
      const active=pair[R.sealAt(s,i)];
      if(active&&(!R.isTideSeal(s)||i!==s.cleared/12-1))deck.push(active[0]);
    });
    const head=R.isTideSeal(s)?'择印 · 选诀':R.isTideFork(s)?'择路 · 选诀':s.mode===5?'连取两次 · '+(s.draft===2?'其一':'其二'):L?.surge?'强敌将至':'择一携行';
    const progress=tide?s.cleared+'/48 阵 · 续灯 '+r.voyage.flames:s.mode===6?'已过 '+s.cleared+' 层 · 斩 '+L.rank+' 将':s.cleared+' / '+r.steps.length+(s.mode===5?' 将':L?' 阵':' 节');
    const wager=s.draft!==1?'选好第一份后，仍可再选一份。':'悬赏'+(step==='k'&&!L?'强化守将并增加一位先锋':'增加一名敌人')+'，胜后额外回复 25 血、重抽 +1。';
    show('pick','<div class="hr-camp'+(L?' journeyCamp':'')+'"><div class="hr-campTop"><h2>'+head+'</h2><div class="trail133"><b>'+R.title(r)+'</b><span>'+progress+'</span><span class="health133">气血 '+p.hp+' / '+p.max+'</span></div></div>'+
      '<div class="hr-scroll">'+(L?pathStrip(s,L):'')+(tide?forkCards(s,L):'')+'<div class="hr-rewards">'+cards+'</div>'+prompt+'<small class="hr-risk">'+wager+'</small>'+
      (R.isTideSeal(s)?'<p class="hr-deck tideSealHint">舟印随武诀生效，保留至本次远征结束。</p>':'')+
      (deck.length?'<p class="hr-deck">已携　'+deck.join(' · ')+(s.books.length===8?'　新武诀将替换 '+C.BOOKS[s.books[0]].name:'')+'</p>':'')+'</div>'+
      '<div class="hr-bottom">'+tools+'</div></div>',host.leave,false,true);
  }
  function hint(s){
    const r=s.road,q=r.room;
    if(s.spar121?.focus===7)return '<p class="hr-bless">四试破两阵　'+(s.stats.solved||0)+' / 2</p>'+'<p>'+tactics.PLANS[r.area][2]+'</p>'+(r.area>=2?'<p>'+terrainText+'</p>':'');
    const current=q.relay?'<p class="hr-bless">'+tactics.objective(s)+'　'+(q.relay.good?'借来的招式只在本次转式生效。':'走进敌印或架住它的攻击即可消除。留灯后移到印的另一侧收线，可夺回招式。')+'</p>':q.plan?tacticsBrief(r.area,!q.plan.pair):q.call?tacticsBrief(r.area,true):'';
    if(s.spar121)return current+'<p class="hr-bless">对练 · '+adversary(s.spar121.roadSkin)[0]+'　'+(R.COUNTERS[s.spar121.focus]?.[1]||adversary(s.spar121.roadSkin).at(-1))+'</p><p>对练不会替换正式续战。</p>';
    if(q.leg){
      const L=q.leg;
      if(s.mode===7){
        const c=R.TIDES[L.rank],v=r.voyage,patrol=R.PATROLS[R.patrolAt(L.rank)];
        return pathStrip(s,L)+'<p class="hr-bless">'+legName(s,L)+'　'+OBJECTIVES[q.m][0]+' · 续灯 '+v.flames+' 盏</p>'+
          '<p>'+c.text+'</p><p>'+(L.boss?forecast(L):OBJECTIVES[q.m][1])+'</p>'+current+
          '<p>本章巡军 · '+patrol[0]+'　'+patrol[3]+'</p>'+
          R.SIGILS.map((pair,i)=>pair[R.sealAt(s,i)]).filter(Boolean).map(item=>'<p><b>舟印 · '+item[0]+'</b>　'+item[3]+'</p>').join('')+
          '<p>紫纹亮「避」时离开或闪身。抢滩时踩住青印片刻，留灯、影子或收线穿印也能完成。未守住会被涨潮击伤。</p>'+
          (L.turn?'<p>此章已选'+(v.routes[L.rank]?'断援':'救渡')+'。</p>':'<p>本阵过后可选救渡或断援。</p>')+
          (r.gifts.length?'<p>灯诀　'+r.gifts.map(i=>GIFTS[i][0]).join(' · ')+'</p>':'');
      }
      return pathStrip(s,L)+'<p class="hr-bless">'+legName(s,L)+'　'+REGIONS[L.area].name+' · '+LORDS[L.area][0]+'</p>'+
        current+'<p>'+forecast(L)+'</p><p>敌方伤害 +'+Math.round((L.damage-1)*100)+'% · 同档起始强度为基准。'+
        (L.echo>=0?WEATHERS[L.echo][1]:'')+'</p>'+
        (L.tier!=null?'<p class="hr-bless">已强化 '+L.tier+' 次 · 下次在第 '+(5*(L.tier+1))+' 层。敌方伤害平时每层增加 2 个百分点，每逢第五层增加 12 个百分点，提升会保留。</p>':'')+
        '<p>系灯 · '+RUNES[r.rune][1]+'</p>'+
        (r.gifts.length?'<p>灯诀　'+r.gifts.map(i=>GIFTS[i][0]).join(' · ')+'</p>':'');
    }
    return '<p class="hr-bless">第 '+(s.cleared+1)+' / '+r.steps.length+' 节　'+OBJECTIVES[q.m][0]+' · '+OBJECTIVES[q.m][1]+'</p>'+
      current+strip(r.steps,s.cleared)+'<p>灯心「'+RUNES[r.rune][0]+'」　'+RUNES[r.rune][1]+'　'+LAWS[r.law][1]+'</p>'+
      (r.gifts.length?'<p>灯诀　'+r.gifts.map(i=>GIFTS[i][0]).join(' · ')+'</p>':'');
  }
  function turn(s){
    const r=s.road;
    const out=r.kind?()=>side():()=>map(r.id);
    const again=()=>{
      const cfg=r.kind===1?R.weekly(r.week):r.kind===2?R.decode(R.code(r)):r.kind===3?R.trial():MISSIONS[r.id];
      config={...cfg,kind:r.kind,law:r.law};prev=out;
      start(s.seed);
    };
    return {again,out};
  }
  function end(s,settle=false){
    const r=s.road,j=journal(),won=s.phase==='won',retry=!won&&!s.recorded&&R.retries(s)>0&&!settle;
    if(!retry&&!s.recorded){S.finish(data(),s);persist()}
    const result=r.result||{},rec=s.reward127,bonus=[];
    if(rec){bonus.push('修行 +'+rec.gain);if(rec.loot?.length)bonus.push('获得装备 '+rec.loot.length+' 件')}
    if(result.newStars)bonus.push('新点亮 '+result.newStars+' 盏灯');
    if(result.record)bonus.push('刷新纪录');
    if(result.newPage)bonus.push('佚闻 · '+PAGES[r.area][0]);
    if(result.opened>0)bonus.push('解锁灯心「'+RUNES[result.opened][0]+'」');
    if(result.challenge)bonus.push('天律「'+LAWS[r.law][0]+'」已成');
    if(result.unlocked)bonus.push('解锁「渡劫六将」');
    const info=won?!r.kind?MISSIONS[r.id].after:r.kind===1?'八更已过，天边初明。每周一更换一个八节挑战。':r.kind===2?'战帖已破。战帖码 '+R.code(r):'六将无一拦得住归舟。':
      '止于「'+OBJECTIVES[r.room.m][0]+'」，最后一击来自「'+(s.cause||'敌阵')+'」。'+OBJECTIVES[r.room.m][1];
    const lore=result.lore?endings[result.lore-1]:null,more=won&&!r.kind&&!result.assisted&&R.count(j)<36;
    const next=more?R.next(j,r.id):-1;
    const options=retry?act('give','结算退回')+act('retry','重试本节 · '+(s.diff===0?'不限次数':'余 '+R.retries(s)+' 次'),'go','data-focus'):
      act('return',r.kind?'返回试炼':'返回地图')+act('again','再战一局',more?'':'go')+(more?act('next:'+next,'继续 · '+MISSIONS[next].name+' ›','go','data-focus'):'');
    const accomplishments=won&&!r.kind&&!result.assisted?'<div class="hr-checks">'+['走完本关','限时 '+time(R.allowance(r)*60),'不续命 · 受击 ≤ '+R.hitLimit(r)].map((a,i)=>'<span class="'+(result.mask&1<<i?'yes':'')+'">'+(result.mask&1<<i?'◆ ':'◇ ')+a+'</span>').join('')+'</div>':'';
    show('end','<article class="hr-end" '+attr(REGIONS[r.area].art)+'><div class="hr-scroll"><small>'+R.title(r)+' · '+s.cleared+' / '+r.steps.length+' 节　'+C.WEAPONS[s.weapon].name+'</small>'+
      '<h2>'+(won?result.chapter?'一章落定':'灯火未央':retry?'折戟此地':'行路暂歇')+'</h2><strong>'+time(s.elapsed)+'　'+sc(C.score(s))+' 分　受击 '+r.hits+' 次</strong>'+
      '<p>'+info+'</p>'+accomplishments+review(s)+(retry?'<p class="hr-bless">保留已有武诀与灯诀，满血从本节起点重来。用时与受击继续累计。</p>':'')+
      (lore?'<div class="hr-tale"><h3>终卷 · '+lore[0]+'</h3><p>'+lore[1]+'</p><p>'+lore[2]+'</p></div>':'')+
      host.forge.spoils(s)+host.forge.runText(s)+(result.assisted?'<p>演练局 · 不记录成绩</p>':'<p class="hr-bless">'+bonus.join('　')+'</p>')+stats(s)+
      '<p>收线 '+r.lines+' 次　命中 '+r.lineHits+' 人次　灯线回矢 '+r.returnShots+'　踏破青印 '+(s.stats.flanks||0)+'</p>'+
      '</div><div class="hr-bottom">'+(!retry?btn('cut','截取影谱'):'')+options+'</div></article>',retry?()=>end(s,true):turn(s).out);
  }
  function start(seed=0){
    const d=data(),j=journal(),r=config;
    const args={kind:r.kind,id:r.id,week:r.week,code:r.kind===2?R.code(r):'',law:r.law,rune:j.rune,seed:seed||undefined,
      weapon:d.weapon,diff:d.diff,deck:r.kind===1?[]:S.current(d),seal:r.kind===1?0:d.seal};
    const begin=()=>launch('road',false,0,args);
    if(j.run)return confirmBox('替换战役续行？','「'+R.title(j.run.road)+'」的战役进度会被新局替换。经典九阵的续战、已得灯火和行旅记录都会保留。',begin,()=>brief(),'重新出发');
    begin();
  }
  function dispatch(a,t,s,screen){
    const i=Number(t),j=journal(),d=data();
    switch(a.slice(3)){
      case 'atlas':return atlas(i);
      case 'sail':if(d.mode===7&&query('.tideStory'))return launch();return;
      case 'map':return map(true);
      case 'region':area=i;id=(MISSIONS.find(v=>v.area===i&&R.open(j,v.id)&&!R.beaten(j,v.id))?.id??i*6);return map();
      case 'mission':return map(i);
      case 'brief':return beginBrief(MISSIONS[id]);
      case 'armory':case 'depth':return host.forge.open(a==='hr-depth'?5:0,()=>brief());
      case 'weapon':d.weapon=i;persist();return brief(true);
      case 'diff':d.diff=i;persist();return brief(true);
      case 'mod':return mod(t);
      case 'take':return take(i);
      case 'raw':d.growth.enabled=!d.growth.enabled;persist();return mod('job');
      case 'simple':d.simple=!d.simple;persist();return brief(true);
      case 'start':return start();
      case 'resume':return launch('road',true);
      case 'learn':return fieldManual(screen==='hrBrief'?()=>brief():()=>map());
      case 'side':sideBack=screen==='home'?home:()=>map();return side();
      case 'trial':if(R.beaten(j,35))return beginBrief(R.trial(),side);return;
      case 'night':return beginBrief(R.weekly(),side);
      case 'edit':return editor(true);
      case 'append':if(OBJECTIVES[t]&&edit.steps.length<8&&!edit.steps.endsWith('k'))edit.steps+=t;return editor();
      case 'remove':edit.steps=edit.steps.slice(0,i)+edit.steps.slice(i+1);return editor();
      case 'blank':edit.steps='';return editor();
      case 'random':{
        const rand=n=>Math.floor(Math.random()*n);
        edit.area=rand(6);edit.rival=rand(6);edit.law=rand(7);
        const pool=[...R.TASKS];edit.steps=Array.from({length:4+rand(4)},()=>pool.splice(rand(pool.length),1)[0]).join('')+'k';
        return editor();
      }
      case 'read':{
        const spec=R.decode(query('#hr-code').value);
        if(!spec)return toast('战帖码无效。请复制完整的 HR- 开头战帖码。');
        edit=spec;j.edit=R.code(edit);persist();editor();return toast('已载入战帖');
      }
      case 'copy':{
        if(!R.decode(R.code(edit)))return toast('请先选满三节，守将只能放在末节。');
        const box=query('#hr-code');box.value=j.edit=R.code(edit);persist();box.focus();box.select();
        try{if(document.execCommand('copy'))return toast('已复制战帖码')}catch{}
        return toast('已选中战帖码，请复制');
      }
      case 'custom':{
        const spec=R.decode(R.code(edit));if(!spec)return toast('战帖至少三节，守将只能放在末节。');
        j.edit=R.code(edit);persist();return beginBrief(spec,()=>editor());
      }
      case 'export':return window.CraneTravel?.download(d);
      case 'import':{
        const now=epoch;
        return window.CraneTravel?.receive(d,confirmBox,persist,()=>record(),toast,()=>data()===d&&epoch===now&&!!query('.hr-transfer'));
      }
      case 'book':recordBack=()=>map();return record();
      case 'sparIndex':recordBack=side;return record(1,6);
      case 'mentor':case 'scheme':
        if(a==='hr-mentor')recordBack=()=>map(id);
        lesson={foe:i,weapon:d.weapon,diff:d.diff,far:false,focus:7,fromMap:a==='hr-mentor'};
        return sparBoard();
      case 'practice':
        lesson={foe:i,weapon:lesson?.weapon??d.weapon,diff:lesson?.diff??d.diff,far:lesson?.far??[2,3,4,8,9,10].includes(d.weapon),focus:-1};
        return sparBoard();
      case 'arm':lesson.weapon=i;return sparBoard(true);
      case 'gap':lesson.far=!!i;return sparBoard(true);
      case 'rank':lesson.diff=i;return sparBoard(true);
      case 'focus':lesson.focus=i-1;if(i)lesson.far=i<8;return sparBoard(true);
      case 'setup':return sparBoard();
      case 'drill':return launch('roadSpar',false,0,{...lesson});
      case 'tab':return record(i);
      case 'foe':return record(1,i);
      case 'locate':return map(i);
      case 'give':return end(s,true);
      case 'retry':if(R.retry(s)){saveFight();return fight(true)}return;
      case 'next':id=i;area=Math.floor(i/6);return beginBrief(MISSIONS[i]);
      case 'return':return turn(s).out();
      case 'again':return turn(s).again();
    }
  }
  return {map,side,gate,pick,end,hint,asset,legName,forecast,dispatch,draw,stage,sparEnd,voyage,previewFork};
};
})();
