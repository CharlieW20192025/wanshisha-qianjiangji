/* 两卷新局的序章、临阵指令、战役目标与图鉴。 */
const SagaView129=(()=>{
  'use strict';
  const S=Saga129,$=id=>document.getElementById(id);
  let box,context,screen='',level=0,prev='';
  const num=['零','一','二','三','四','五','六','七','八'];
  const text=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const tag=c=>'<i class="'+(c==='朱'?'verm':'ebony')+'">'+c+'</i>';
  const line=(seq,n=0)=>'<span class="s129-glyphs">'+Array.from(seq||'',(c,i)=>'<span class="'+(i<n?'lit':i===n?'due':'')+'">'+tag(c)+'</span>').join('')+'</span>';
  // One scene per payable card. The in-game gallery covers even unusually large hands.
  let overflowArt;
  function burnArt129(i){
    if(i<50)return 'ink/mat110-'+i+'.webp';
    if(i<90)return 'ink/realms/vol'+String(i-49).padStart(2,'0')+'.webp';
    overflowArt??=Array.from(new Set(Object.values(HERO_PORTRAITS))).filter(u=>typeof u==='string'&&/^(\.\/)?portraits\/[\w-]+\.webp$/.test(u));
    return overflowArt[i-90];
  }
  const btn=(id,name,extra='',cls='',off='',art='')=>'<button type="button" data-no-art data-s129="'+text(id)+'"'+(art?' style="--v129:url('+text(art)+')"':'')+' class="'+cls+'"'+(/^(level|route|gate)/.test(id)?' aria-pressed="'+(cls==='chosen')+'"':'')+(off?' disabled':'')+'><b>'+name+'</b>'+(extra?'<small>'+extra+'</small>':'')+(off?'<em>'+text(off)+'</em>':'')+'</button>';
  const emblem=tome=>'<span class="s129-crest '+(tome?'quill':'beast')+'" aria-hidden="true"></span>';
  const top=(mode,kicker,title,by,exit='close')=>'<div class="s129-head">'+emblem(mode==='tome')+'<div><small>'+kicker+'</small><h2 id="saga-title129">'+title+'</h2><p>'+by+'</p></div>'+btn(exit,exit==='quit'?'退出':exit==='return'?'返回':'关闭','','s129-back')+'</div>';
  const hint=(a,b)=>'<div class="s129-note"><strong>'+a+'</strong><span>'+b+'</span></div>';
  const title=(v,x='')=>'<h3>'+v+'<small>'+x+'</small></h3>';
  const stars=(m,i)=>'★'.repeat(Math.min(3,Math.max(0,Number(PROFILE?.saga129?.[m+i])||0)))||'未通关';
  const board=(g)=>g.players.filter(p=>!p.isDragon).map(p=>{
    const face=p.hero.id===-129?emblem(false):'<img class="wss-portrait-img object-cover object-top" alt="" data-wss-hero-id="'+p.hero.id+'" src="'+text(getHeroPortrait(p.hero))+'">';
    return '<div class="'+(S.guard(p)?'friend':'enemy')+'">'+face+'<span><small>'+(p.idx===0?'你':S.guard(p)?'友方':p.role)+'</small>'+text(getHeroDisplayName(p))+'</span></div>';
  }).join('');
  function modal(mode,what,html,retain=false){
    if(!box){
      box=document.createElement('dialog');box.id='saga-panel129';box.setAttribute('aria-labelledby','saga-title129');document.body.append(box);
      box.addEventListener('click',interact);
      box.addEventListener('cancel',e=>{e.preventDefault();back()});
      box.addEventListener('keydown',e=>{if(e.key!=='Escape')e.stopPropagation()});
    }
    const y=retain?box.scrollTop:0;
    box.dataset.rite=mode;screen=what;
    if(!box.open||box.innerHTML!==html){
      const k=retain&&document.activeElement?.dataset?.s129;
      box.innerHTML=html;
      if(!box.open)box.showModal();
      if(k)Array.from(box.querySelectorAll('button')).find(b=>b.dataset.s129===k)?.focus({preventScroll:true});
      box.scrollTop=y;
    }
  }
  function close(){screen='';context=null;box?.close()}
  function back(){
    if(screen==='opening'||screen==='camp')return quit();
    if(screen==='quit')return context?.saga129?.next?camp():opening(true);
    if(screen==='guide'&&context&&G===context){
      if(context.saga129.next)return camp();
      return context.saga129.ready?inspect():opening(true);
    }
    close();
  }
  function quit(){
    if(!context||G!==context)return close();
    modal(G.mode,'quit',top(G.mode,'返城','离开战役','本局进度将结束，不发放通关奖励。','return')+
      '<div class="s129-pad"><div class="s129-pair">'+btn('return','继续战役')+btn('leave','退出本局')+'</div></div>');
  }
  function report(s){
    if(s.tome)return [
      '每卷限八轮，留意同伴留下的最后一笔。',
      '每卷限七轮。墨池有五墨时，守卷者每轮可夺一墨化甲。',
      '每卷限六轮。从第二轮起天律反转，三墨即可能被夺。'
    ][s.level];
    return ['三印封岁。年兽四十五血，四响起步，盛怒后加一响。','四印封岁，年兽五十九血。指派守门人挡扑门。用同花色牌清除岁签，盛怒时两枚。','五印封岁，年兽七十五血。扑门加重，首击加伤，盛怒时最多三签六响。'][s.level];
  }
  function page(x,i,used=false){
    return '<div class="s129-page'+(used?' spent':'')+'"><span>'+line(S.trails[x.t][0],used?2:-1)+'<b>'+S.pageName(x)+'</b></span><small>'+S.pageText(x)+(used?' · 本回合已触发':'')+'</small></div>';
  }
  function opening(retain=false){
    const g=context=G,s=g.saga129,t=s.tome;
    if(!retain)level=s.level;
    const rank=Object.assign({},s,{level});
    const lower=t?['执卷主将存活，击败两名守卷者。选一页入卷，天律同时惠及敌我。','敌方每轮开始补甲。与同伴共用墨池，沿用上一卷的残页。','敌方每轮多摸一牌、得一谋略。守住主将，击败最后一对守卷者。'][s.stage-1]:'保住主将和灯火。击败赤祟，或按顺序打出指定颜色，破招集印。';
    const legend=t?'你与一名同伴 · 连闯三卷':'三名守岁人 · 双线胜利';
    const badge=s.stage>1?'第'+num[s.stage]+'卷　'+S.tiers[level]:'主牌局　✦　'+legend;
    let html=top(g.mode,badge,t?S.chapters[s.stage-1]:'今夜守岁',lower,'quit')+'<div class="s129-pad">';
    if(s.stage===1){
      html+=title('择难度','每档单独记星')+'<div class="s129-tiers">'+S.tiers.map((n,i)=>btn('level'+i,n,stars(g.mode,i),i===level?'chosen':'')).join('')+'</div>';
    }
    html+='<p class="s129-rank">'+report(rank)+'</p>';
    if(t&&s.stage>1)html+=hint('前卷遗墨 '+s.ink,s.pages.map(S.pageName).join('　·　'));
    html+=title(t?'择一页开卷':'择一职出战',btn('guide','玩法详解','','link129'));
    html+='<div class="s129-choose">'+(t?s.choices.map((x,i)=>btn('pick'+i,line(S.trails[x.t][0],-1)+S.pageName(x),S.pageText(x)+'<span class="s129-line">'+tag(x.color)+' 天律 · '+S.laws[x.law][0]+'<br>'+S.laws[x.law][1]+'</span>','v'+i)).join(''):
      S.kits.map((k,i)=>btn('pick'+i,k[0],k[1],'v'+i)).join(''))+'</div>';
    html+='<div class="s129-party">'+board(g)+'</div><p class="s129-foot">'+(t?'朱为红牌，玄为黑牌。顺序相连即触发，每页每人每回合一次。':'每道谱你须接至少一响。点守岁令可擂鼓、燃符、护灯或借火。')+'</p></div>';
    modal(g.mode,'opening',html,retain);
  }
  function camp(){
    const g=context=G,s=g.saga129;
    modal(g.mode,'camp',top('tome','天书乱斗 · 第'+num[s.stage]+'卷已破','携卷再行',S.chapters[s.stage-1]+' · 本卷 '+g.round+' 轮 · 累计缀页 '+s.hits+' 次','quit')+
      '<div class="s129-pad">'+title('携带至下卷','余墨 '+s.ink+' / 8')+s.pages.map(x=>page(x)).join('')+
      '<p class="s129-rank">同伴归队，双方重新发牌并恢复体力。下一卷重新选一页，改写天律。三卷合并结算。</p>'+
      btn('next','启程 · '+S.chapters[s.stage],'第 '+(s.stage+1)+' 卷　／　三卷','go129')+'</div>');
  }
  function forecast(s){
    const a=S.storms[s.intent],names=s.victims.filter(i=>G.players[i].alive).map(i=>text(getHeroDisplayName(G.players[i])));
    const aim=[0,1,3].includes(s.intent)?names[0]:s.intent===4?names.slice(0,2).join('、'):s.intent===2?'全体守岁人':'全场';
    return '<div class="s129-storm"><strong>'+a[0]+'　›　'+aim+'</strong><p>'+a[2]+(s.fury===2?'，盛怒再熄一灯':'')+(s.level&&s.rage?'，连击再熄一灯':'')+(s.level?'。失手后下次攻击增伤 '+s.level:'')+'。</p>'+(s.wards.length?'<p class="s129-ward">岁签 '+s.wards.join('　')+' · 同花色出牌或燃符，不清另熄 '+(s.wards.length+s.level)+' 灯</p>':'')+'<div>'+line(s.pattern,s.charge)+'<b>'+(S.need(s)?'下一响 · '+S.need(s):'已破招')+'</b></div></div>';
  }
  function wall(s,p){
    if(!s.level)return '';
    const current=S.gatekeeper(s);
    return '<div class="s129-door"><strong>扑门 '+S.bite(s)+' 伤 · 指派一人挡在城前</strong><div class="s129-pickets">'+G.players.slice(0,3).map(a=>btn('gate'+a.idx,a.idx===0?'我来守':text(getHeroDisplayName(a)),a.alive?'血 '+a.hp+'　甲 '+a.shield:'已阵亡',a===current?'chosen':'',a.alive?Action67.current(p)?'':'等待出牌':'离场')).join('')+'</div></div>';
  }
  function inspect(retain=false){
    const g=context=G,s=g?.saga129;
    if(!s?.ready||g.over)return close();
    const p=g.players[getHumanViewIdx()],t=s.tome;
    let html=top(g.mode,S.names[g.mode]+'　／　'+S.tiers[s.level],t?'天书令':'守岁令',t?'第 '+s.stage+' 卷 · '+S.chapters[s.stage-1]+'　余墨 '+s.ink+'/8':'灯火 '+s.lamp+'/8　封印 '+s.seals+'/'+S.goal(s)+'　'+S.kits[s.kit][0])+'<div class="s129-pad">';
    if(t){
      html+=hint(tag(s.color)+' 天律 · '+S.laws[s.law][0],'敌我双方'+S.laws[s.law][1])+
        '<div class="s129-book">'+s.pages.map((x,i)=>page(x,i,!!(p.read129&(1<<i)))).join('')+'</div>'+
        '<p class="s129-rank">上一笔 '+(s.last?tag(s.last):'尚未落笔')+'　·　每人每页每回合一次，触发得一墨。余 '+Math.max(0,S.cap(s)-s.round)+' 轮后卷尽。</p>';
    }else{
      html+=forecast(s)+
        '<div class="s129-pair">'+btn('route0','封岁 · 蓄印','破招得一印，全队摸牌，减伤。',!s.pursuit?'chosen':'',Action67.current(p)?'':'回合内可切换')+
        btn('route1','追击 · 破鳞','破招弃印机会，破甲四、后三击 +2。',s.pursuit?'chosen':'',Action67.current(p)?'':'回合内可切换')+'</div>'+wall(s,p)+'<p class="s129-rank">'+(s.humans?'主将已接响':'主将须接一响')+' · 还可出牌接 '+Math.max(0,S.limit(s,p)-(p.sparks129||0))+' 响　·　'+(s.rescued?'回灯已用':'濒死留三灯可续命一次')+(s.exposed?'　·　追击剩 '+s.exposed+' 击':'　·　岁鳞 '+s.scales)+'</p>';
    }
    let artIndex=0;
    html+=title('出牌阶段任选一令',btn('guide','玩法详解','','link129'))+
      '<div class="s129-orders">'+S.actions(p).map(x=>btn('use:'+x.key,text(x.name),text(x.desc),'',x.reason,x.key.startsWith('burn')?burnArt129(artIndex++):'')).join('')+'</div></div>';
    modal(g.mode,'inspect',html,retain);
  }
  function guide(mode){
    const t=mode==='tome';
    const html=top(mode,'主牌局　／　玩法图鉴',S.names[mode],t?'两人执卷，三次改写战局。':'三人护城，一场可以不靠击杀获胜的守岁战。',context?'return':'close')+
      '<div class="s129-pad s129-help">'+(t?
        hint('一　选卷','每卷与同伴击败两名守卷者，主将阵亡或超过轮限即告失败。同伴下卷归队。血量、装备和手牌重置，墨与残页保留。第二卷敌人从第二轮开始补甲，第三卷改为补牌和谋略。')+
        hint('二　接笔','红桃、方片是朱，黑桃、梅花是玄。主动出牌或添笔才落笔。比如残页写「朱玄」，同伴留下一笔朱，你再打黑牌就能接上。敌方不能断笔。每页每名执卷者每回合最多触发一次，各得一墨，最多存八墨。')+
        hint('三　改律','本卷天律双方共享，每人每回合首次打出对应颜色即生效。可用两墨倒转颜色阻击守卷者，也可用一墨添笔、三墨补血或断章攻敌。点天书令，每个出牌阶段任选一次。')+
        title('残页谱','六种笔序 × 六种效果')+
        '<p>'+S.trails.map(x=>line(x[0],-1)).join('　')+'</p>'+
        '<div class="s129-book">'+S.trails.map((_,i)=>page({v:i,t:i},i)).join('')+'</div>'+
        hint('评星','通关得一星。全程缀页至少六次、九轮内打通三卷，各得一星。'):
        hint('一　看招','保住主将与至少一灯。年兽在正常回合开始时结算预告。目标按预告时累计出牌数排序，同分优先低血量。每两次攻势，或体力跌至三分之二、三分之一，提升怒阶。末段失手多熄一灯。')+
        hint('二　接响','主动打出红牌接朱、黑牌接玄。每道谱必须由主将至少接一响，队友可以帮接其余部分。每名守岁人每道谱可出牌接一响，颜色不合不会断。另可用守岁令擂鼓、燃符、护灯或借火，每个出牌阶段一次。濒死求援失败且有至少三灯时，自动耗两灯救主将一次。')+
        hint('三　破招','接满后年兽大招失效，它仍可正常出牌。出牌阶段可随时选择破招路线，不消耗守岁令。封岁得一印，全队各摸一牌，年兽前两击各减伤一，末段只减第一击。追击不加印，击碎四甲并移除岁鳞，接下来三击各增伤二。集齐三、四、五印，或击败年兽，均可获胜。')+
        hint('四　岁鳞','初照、惊变、天劫每轮分别有二、三、四层岁鳞，每层抵消一击中的两点伤害。后两档连续失手多熄一灯，年兽下一击分别增伤一、二。天劫每轮首击额外加一伤，失手还令年兽摸一张牌并加两甲。')+
        hint('五　扑门','惊变和天劫中，年兽在行动前会先扑向城门，分别造成两点或三点伤害，盛怒阶段再加一点。点一名守门人分担危险，护灯还可降低一点扑门伤害。更换守门人和破招路线都不消耗指令。')+
        hint('六　岁签','惊变与天劫开局有五灯，每轮分别出现一枚、两枚岁签。盛怒时惊变增为两枚，天劫若全员存活则增为三枚。任一守岁人主动打出同花色牌或燃符即可清除。年兽行动时若有未清的签，不论是否破招，额外熄灭剩余签数加难度值（惊变一、天劫二）的灯，先于破招结算。')+
        title('年兽六式','六式出尽后重排')+S.storms.map(a=>hint(a[0]+' '+line(a[1],-1),a[2]+'。')).join('')+
        hint('评星','获胜得一星。至少保留四灯、未消耗回灯续命，各得一星。'))+
      '<p class="s129-foot">同队不能互相伤害，可出桃相救。额外回合不会推进卷限或结算年兽预告。自定义牌堆可游玩，不刷新星级纪录。</p></div>';
    modal(mode,'guide',html);
  }
  function interact(e){
    const k=e.target.closest('[data-s129]')?.dataset.s129;
    if(!k)return;
    if(k==='close'||k==='return')return back();
    if(k==='guide')return guide(box.dataset.rite);
    if(!context||context!==G)return close();
    if(k==='quit')return quit();
    if(k==='leave'){close();$('btn-quit-match').click();return}
    if(k==='next')return S.next();
    if(G.onlineGuest){
      close();
      if(k.startsWith('gate'))return WssRoom.act('gate',Number(k.slice(4)));
      if(k.startsWith('route'))return WssRoom.act('route',k==='route1');
      if(k.startsWith('use:'))return WssRoom.act('saga',k.slice(4));
      return;
    }
    if(k.startsWith('gate')){if(S.assign(G.players[0],Number(k.slice(4))))render(G);return}
    if(k.startsWith('route')){if(S.stance(G.players[0],k==='route1'))render(G);return}
    if(k.startsWith('level')){level=+k[5];return opening(true)}
    if(k.startsWith('pick'))return S.choose(level,Number(k.slice(4)));
    if(k.startsWith('use:')){
      const p=G.players[0];
      if(!Action67.current(p)||Action67.busy(p)||p.act129)return;
      close();Action67.run(p,S.use,k.slice(4));
    }
  }
  function place(){
    const bar=$('saga-bar129'),table=$('battle-screen'),phone=$('phone-status');
    if(!bar||!table)return;
    if(phone){if(bar.parentElement!==table)table.append(bar)}
    else if(bar.parentElement===table)$('c70-status').after(bar);
  }
  function render(g){
    const s=g?.saga129,bar=$('saga-bar129'),table=$('battle-screen');
    if(!bar||!table)return;
    if(!s||g.over){
      if(table.dataset.saga)$('table-play-zone')?.querySelector('.s129-echo')?.remove();
      bar.hidden=true;delete table.dataset.saga;prev='';
      if(context&&context!==g)close();
      return;
    }
    if(!s.ready){bar.hidden=true;delete table.dataset.saga;prev='';return}
    place();
    const p=g.players[getHumanViewIdx()],t=s.tome;
    table.dataset.saga=g.mode;bar.hidden=false;
    const ready=Action67.current(p)&&!p.act129,body=t?
      '<strong>卷'+num[s.stage]+' · '+s.round+'/'+S.cap(s)+'轮</strong><span>墨 '+s.ink+'</span><span>'+tag(s.color)+S.laws[s.law][0]+'</span><span class="s129-run">'+(s.last?'末笔 '+tag(s.last):'待落笔')+'</span>':
      '<strong>灯'+s.lamp+' · 印'+s.seals+'/'+S.goal(s)+'</strong><span>'+S.storms[s.intent][0]+'</span>'+line(s.pattern,s.charge)+(s.wards.length?'<span class="s129-ward">'+s.wards.join('')+'</span>':'');
    const html=body+'<b>'+(t?'天书令':s.pursuit?'追击令':'守岁令')+(ready?' ✦':' ›')+'</b>';
    if(prev!==html){bar.innerHTML=html;prev=html}
    if(s.flash){
      const mark=s.flash;s.flash='';
      if(!PROFILE?.lowFx&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&table.offsetWidth){
        const zone=$('table-play-zone');
        zone.querySelector('.s129-echo')?.remove();
        const echo=document.createElement('span');
        echo.className='s129-echo';echo.textContent=mark;echo.setAttribute('aria-hidden','true');
        echo.addEventListener('animationend',()=>echo.remove(),{once:true});
        zone.append(echo);
      }
    }
    bar.classList.toggle('s129-on',ready);
    const row=$('opponents-row');
    if(row){
      const target=t?'':s.victims.filter(i=>g.players[i].alive).map(i=>i===0?'你':getHeroDisplayName(g.players[i]));
      const aim=t?'':s.intent===2?'全队':s.intent===5?'全场':target.slice(0,s.intent===4?2:1).join('、');
      const note=t?'卷'+num[s.stage]+' · '+S.chapters[s.stage-1]+'\n'+s.pages.map((x,i)=>S.trails[x.t][0]+'  '+S.pageName(x).split('·')[1]+(p.read129&(1<<i)?' ✓':'')).join('\n')+'\n天律　'+s.color+' · '+S.laws[s.law][0]:
        S.storms[s.intent][0]+'　›　'+aim+'\n'+(S.need(s)?'接 '+S.need(s)+' 牌　'+s.charge+' / '+s.pattern.length:'爆竹齐鸣 · 已破招')+
        '\n'+(s.exposed?'追击 '+s.exposed+' 次':'岁鳞 '+s.scales+' 层')+'　'+(s.pursuit?'追击':'封岁')+'\n'+(S.need(s)?'失守熄 '+((s.intent===0?2:1)+Number(s.fury===2)+Number(s.rage>0&&s.level>0))+' 灯':'下轮'+(s.pursuit?'破甲':'加印'))+(s.wards.length?'\n岁签 '+s.wards.join(' ')+'　−'+(s.wards.length+s.level)+'灯':'')+(s.level?'\n扑门 '+S.bite(s)+' · '+(S.gatekeeper(s)?.idx===0?'你':S.gatekeeper(s)?.hero.n.slice(0,5)||'守岁人'):'');
      if(row.dataset.sagaNote!==note)row.dataset.sagaNote=note;
      if(g.players.some(x=>x.isDragon&&x.alive))delete row.dataset.sagaNote;
    }
    bar.title=t?'朱为红牌，玄为黑牌。点击查看残页与行动。':S.storms[s.intent][2]+'。点击接响或护灯。';
    if(screen==='inspect'&&context===g&&box?.open)inspect(true);
  }
  function prompt(p,c,playable){
    const s=G.saga129;
    if(!s.ready||!playable||!Action67.current(p))return '';
    const h=S.hue(c),combo=(p.trace129||'')+h;
    let v='';
    if(s.tome){
      if(s.pages.some((x,i)=>!(p.read129&(1<<i))&&combo.endsWith(S.trails[x.t][0])))v='缀页';
      else if(!p.law129&&s.color===h)v='天律';
    }else if(h===S.need(s)&&(p.sparks129||0)<S.limit(s,p))v='接响';
    if(!s.tome&&s.wards.includes(c.suit))v=v?'响·签':'清签';
    return v?'<span class="s129-tip">'+v+'</span>':'';
  }
  function attach(){
    window.addEventListener('resize',()=>{if(G?.saga129)(globalThis.Motion136?.frame||requestAnimationFrame)(place)});
    $('saga-bar129').addEventListener('click',()=>inspect());
    document.querySelectorAll('[data-saga-quick]').forEach(b=>b.addEventListener('click',()=>{
      const m=b.dataset.sagaQuick;
      if(!S.active(m)||G&&!G.over&&!$('battle-screen').classList.contains('hidden'))return;
      document.querySelector('#mode-selector [data-mode="'+m+'"]').click();
      $('btn-stage-quick-match').click();
    }));
    window.addEventListener('click',e=>{
      const hit=e.target.closest?.('[data-saga-guide],[data-zoom-hero="-129"]');
      if(!hit)return;
      const zoom=!!hit.dataset.zoomHero,mode=hit.dataset.sagaGuide||(zoom?G?.mode:lobbyMode);
      if(!S.active(mode))return;
      // Let the battle's seat handler resolve aimed cards and skills, just like other portraits.
      if(zoom&&!hit.matches('button')&&hit.closest('.opp-plate.seat-targetable'))return;
      e.preventDefault();e.stopImmediatePropagation();
      if(zoom&&G?.saga129?.ready&&!G.over)return inspect();
      context=null;guide(mode);
    },true);
    window.addEventListener('wss-match',()=>{if(context)close()});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});else attach();
  return {opening,inspect,guide,camp,close,render,prompt};
})();
