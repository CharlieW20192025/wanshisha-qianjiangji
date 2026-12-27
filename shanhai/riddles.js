/* 逆潮残局 · 将航海志中真实发生过的回合做成可重试的战术题。*/
'use strict';
(function(S){
 const R=S.retake,C=S.chronicle;
 S.challenges=function(ui,actions){
  const {row,btn,esc,tag,box,crew,monster,tell,root,image}=ui;
  const {B,headline,details,show,leave,canOpen}=actions;
  const P=(a,label,style='',disabled=false,hint='')=>B('puzzle:'+a,label,style,disabled,hint);
  let pages=0,filter=-1,mode='',previous=null,ctx=null,request=0,runId=-1,job=null;
  const stars=(idx,b=ui.book)=>Number(b.problems?.[R.cases[idx].key])||0;
  const count=b=>R.cases.reduce((n,_,i)=>n+Number(stars(i,b)>0),0);
  function library(){
   const options=[[-1,'全部题目'],[-2,'未解开'],[-3,'未满三星'],...S.heroes.map((h,i)=>[i,h.name])];
   const choice='<select aria-label="残局范围" data-dock="caseList">'+options.map(([n,t])=>'<option value="'+n+'" '+(n===filter?'selected':'')+'>'+t+'</option>').join('')+'</select>';
   const day=String(S.today()),d=Math.floor(Date.UTC(+day.slice(0,4),+day.slice(4,6)-1,+day.slice(6,8))/86400000)%R.cases.length;
   const game=R.cases[d];
   const eligible=R.cases.map((v,i)=>i).filter(i=>filter===-1||filter===-2&&!stars(i)||filter===-3&&stars(i)<3||R.cases[i].hero===filter);
   pages=Math.max(0,Math.min(Math.ceil(eligible.length/6)-1,pages));
   const file=(d,i)=>P('pick:'+i,monster(d.foe)+'<span><small>第 '+(i+1)+' 题　'+S.heroes[d.hero].name+'　'+d.goal.size+' 步</small>'+
    '<b>'+S.foes[d.foe].name+'</b><small>'+R.names[d.goal.kind]+' · '+(stars(i)?'★'.repeat(stars(i)):'待解')+'</small></span>','riddle'+(stars(i)?' done':''));
   const history=C.archive(ui.book).find(v=>R.available(v.tape));
   return '<div class="puzzleTitle" style="--sky:'+esc(image('sea'+game.sea))+'"><div><small>今日残局　·　第 '+(d+1)+' 题</small><h3>'+R.names[game.goal.kind]+'</h3><span>'+S.heroes[game.hero].name+' 对阵 '+S.foes[game.foe].name+'</span></div>'+P('pick:'+d,'挑战　›','prime')+'</div>'+
    '<div class="problemFilter">'+choice+'<span>已解 '+count(ui.book)+' / '+R.cases.length+'</span>'+(history?P('personal','我的上一局'):'')+'</div>'+
    '<div class="puzzleRows">'+(eligible.slice(pages*6,pages*6+6).map(i=>file(R.cases[i],i)).join('')||'<p>这些题目都已完成。</p>')+'</div>'+
    (eligible.length>6?row(P('page:-1','上页','',pages===0),tag((pages+1)+' / '+Math.ceil(eligible.length/6)),P('page:1','下页','',(pages+1)*6>=eligible.length)):'')+
    '<p class="riddleNotes">题目取自对局记录。每题都有验证过的解法，达成目标即可过关。你也可以在战绩详情里试着改写自己的一回合。</p>'
  }
  function reset(){
   request++;if(job)clearTimeout(job);
   mode='';ctx=null;previous=null;job=null;runId=-1
  }
  function exit(){
   const p=previous;reset();
   if(!p)return;
   leave(p)
  }
  function start(tape,id=-1,keep=false){
   if(!keep)previous=canOpen();
   const ticket=++request;
   runId=id;mode='pending';ctx=null;
   const gen=id===-1?R.find(tape):R.selected(R.cases[id]);
   show('puzzle');
   const advance=()=>{
    if(!ui.open||ticket!==request)return;
    try{
     let step;const until=performance.now()+7;
     do{step=gen.next()}while(!step.done&&performance.now()<until);
     if(!step.done){job=setTimeout(advance,0);return}
     if(!step.value){mode='empty';show('puzzle');return}
     const lesson=step.value;
     ctx={lesson,tries:1,undo:0,hints:0,stack:[],line:[],result:null};
     restart(false)
    }catch(err){
     mode='error';show('puzzle')
    }
   };
   job=setTimeout(advance,10)
  }
  function restart(repeat=true){
   if(repeat)ctx.tries++;
   ctx.stack=[];ctx.line=[];ctx.result=null;
   mode='play';
   const r=structuredClone(ctx.lesson.r);
   r.testBranch=true;delete r.tape;
   ui.enter(r,repeat?'':'dock')
  }
  function reverse(){
   if(!ctx?.stack.length)return;
   ctx.result=null;ctx.undo++;
   const v=ctx.stack.pop();ctx.line.length=v.idx;
   mode='play';ui.enter(v.r,'')
  }
  const info=(r=ui.run)=>R.measure(r,ctx.lesson.start,ctx.line);
  function before(r,a,i,j){
   if(mode!=='play')return null;
   if(a==='target'||a==='left')return {step:[a,i,j]};
   return {step:[a,i,j],state:{r:structuredClone(r),idx:ctx.line.length}}
  }
  function limits(){
   if(mode!=='play')return null;
   const g=ctx.lesson.goal,x=info();
   return {moves:g.size-x.size,potions:g.spent-x.spent,compass:g.used-x.used}
  }
  function outlook(){
   if(mode!=='play')return '';
   const g=ctx.lesson.goal,n=limits(),q=structuredClone(ui.run);
   // 与按下“结束回合”走同一条结算路径，包含毒、寄潮、反击和结算回血。
   if(!C.tryAct(q,['end']))return '';
   const x=info(q),pass=R.meets(g,x);
   const goal=(g.clear?'胜利':g.kind==='save'?'生存':'敌≤'+g.foe)+'　命≥'+g.hp+'　余药 '+n.potions+'　罗盘 '+n.compass;
   const result=!x.live?'阵亡':(x.clear?'胜利':'敌 '+x.foe)+'　命 '+x.hp;
   const call=pass?'结束即可达成':n.moves?'结束预演':'未达成，可撤步';
   return '<span class="caseLive">'+goal+'</span><span class="'+(pass?'pred':'warn')+'">'+call+'　'+result+'</span>'
  }
  function allow(a,i,j){
   if(!mode)return true;
   if(mode!=='play')return false;
   const g=ctx.lesson.goal,x=info();
   if(a==='target'||a==='left'||a==='end')return true;
   if(a==='discard'){tell('残局中无需弃药。');return false}
   const block=x.size>=g.size?'行动数已满，请收势或撤步。':a==='potion'&&x.spent>=g.spent?'本题剩余药品次数为 0。':(a==='clock'||a==='steal'&&i===0)&&x.used>=g.used?'本题剩余罗盘次数为 0。':'';
   if(block){tell(block);return false}
   return true
  }
  function accepted(r,item){
   if(!item)return false;
   if(item.state)ctx.stack.push(item.state);
   if(item.step[0]!=='target'&&item.step[0]!=='left')ctx.line.push(item.step);
   if(item.step[0]!=='end'&&r.b)return false;
   mode='end';
   const actual=info(r),pass=R.meets(ctx.lesson.goal,actual);
   const star=pass?1+Number(ctx.hints===0)+Number(ctx.tries===1&&ctx.undo===0):0;
   ctx.result={pass,actual,star};
   if(pass&&runId!==-1&&star>stars(runId)){
    const map=ui.book.problems??={};
    map[R.cases[runId].key]=star;ui.save()
   }
   show('puzzle');return true
  }
  function bar(){
   if(!ctx||mode!=='play')return '<header class="movieBar">'+P('exit','‹ 返回')+'</header>';
   const g=ctx.lesson.goal,x=info();
   return '<header class="movieBar tacticalBar">'+P('exit','‹ 残局')+P('brief',R.names[g.kind]+'　'+x.size+'/'+g.size,'prime')+
    '<small>'+esc(R.goalText(g))+'</small>'+P('undo','撤步','',!ctx.stack.length)+P('reset','重置')+P('hint','提示')+'</header>'
  }
  function popup(){
   if(mode==='pending')return box('逆潮残局',headline('取自这一局','推演其他走法','正在核对原回合与参考路线。')+'<progress aria-label="正在推演"></progress>'+row(P('exit','取消')),'smallbox');
   if(mode==='empty'||mode==='error')return box('逆潮残局','<p>'+(mode==='empty'?'在本次试算范围内没有找到能够明显改善结局的一回合路线。你仍可逐步回放，自己试试另一种打法。':'未能还原这一回合。请使用同一版本的航迹。')+'</p>'+row(P('exit','返回','prime')),'smallbox');
   const l=ctx.lesson,g=l.goal,r=l.r,z=ctx.result;
   const title=runId<0?'航迹残局':'第 '+(runId+1)+' 题';
   const list=v=>'<ol class="solveLine">'+v.map(s=>'<li>'+esc(s)+'</li>').join('')+'</ol>';
   const next=ctx.hints<l.solution.length;
   const intro='<div class="puzzleTitle" style="--sky:'+esc(image('sea'+r.sea))+'">'+crew(r.hero)+'<div><small>'+S.seas[r.sea].name+'　·　第 '+r.b.turn+' 回合</small><h3>'+R.names[g.kind]+'</h3><span>'+S.heroes[r.hero].name+'　对　'+S.alive(r).map(e=>S.foes[e.id].name).join('、')+'</span></div></div>';
   const target='<div class="caseGoal"><b>'+R.goalText(g)+'</b><p>'+R.budget(g)+'</p></div>';
   const outcome=z?'<div class="caseResult '+(z.pass?'solved':'')+'"><strong>'+(z.pass?'改写成功'+(runId>=0?'　'+'★'.repeat(z.star):''):'尚未达成')+'</strong><p>本次　'+R.measureText(z.actual)+'</p></div>':'';
   const help=ctx.hints?'<div class="caseHint"><b>参考路线　'+ctx.hints+' / '+l.solution.length+'</b>'+list(l.solution.slice(0,ctx.hints))+
    (!next?'<small>参考结果　'+R.measureText(l.expected)+'</small>':'')+'</div>':'';
   const original=details('原局走法　·　'+R.measureText(l.prior),list(l.previous));
   const hints=row(next?P('hint',ctx.hints?'下一步提示':'给个提示'):'',next?P('reveal','查看解法'):'');
   const note='出牌、搭档、药品、拨针和拆招等都算一次行动。锁定目标、移动手牌和结束回合不计。战斗结束或下一回合开始时结算。';
   const fixed='本题沿用原局的手牌、牌序和敌人意图，可尝试不同解法。挑战不会改变航程或发放货币。';
   const braces=runId>=0?'解开得一星，不看提示和解法再得一星，首次尝试且不撤步另得一星。重进题目可以再挑战。':'';
   return box('逆潮残局　·　'+title,intro+outcome+target+
    (!z?'<p class="riddleNotes">'+note+'</p>':'')+original+help+hints+details('挑战规则',fixed+braces+(z?note:''))+
    '<div class="dockBottom">'+row(P('exit','返回'),ctx.stack.length?P('undo','撤步'):'',z?P('reset','再试一次',z.pass?'':'prime'):P('go',ctx.stack.length?'继续挑战':'开始挑战','prime'),
    z?.pass&&runId>=0&&runId+1<R.cases.length?P('pick:'+(runId+1),'下一题','prime'):'')+'</div>','dockWindow riddleBox')
  }
  function act(key,value,tape){
   if(key==='page'){pages=Math.max(0,pages+value);ui.render();return}
   if(key==='personal'){
    const v=C.archive(ui.book).find(t=>R.available(t.tape));
    if(v)start(v.tape);return
   }
   if(key==='pick'&&R.cases[value]){start(null,value,!!previous);return}
   if(key==='find'&&R.available(tape)){start(tape);return}
   if(key==='exit'){exit();return}
   if(!ctx)return;
   if(key==='reset'){restart();return}
   if(key==='undo'){reverse();return}
   if(key==='go'){ui.panel('');return}
   if(key==='brief'){show('puzzle');return}
   if(key==='reveal'||key==='hint'){
    ctx.hints=key==='reveal'?ctx.lesson.solution.length:Math.min(ctx.hints+1,ctx.lesson.solution.length);
    show('puzzle');root.querySelector('.caseHint')?.scrollIntoView({block:'nearest',behavior:'instant'})
   }
  }
  function close(){
   if(!mode)return false;
   if(!ui.modal||ui.modal==='dock'&&mode!=='play'){exit();return true}
   return false
  }
  return {library,count,act,reset,exit,close,limits,outlook,allow,before,accepted,popup,bar,
   select(n){filter=n;pages=0;ui.render()},
   get active(){return !!mode},get name(){return mode+'-'+pages+'-'+filter}}
 }
})(globalThis.ShanhaiLib);
