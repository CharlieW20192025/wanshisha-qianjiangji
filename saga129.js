/* 天书守岁 · 主牌桌双战役 */
const Saga129=(()=>{
  'use strict';
  const names={tome:'天书乱斗',nian:'年兽讨伐'};
  const active=m=>m==='tome'||m==='nian';
  const tiers=['初照','惊变','天劫'], chapters=['云台问卷','墨海争渡','天门终章'];
  const trails=[
    ['朱','朱笔'],['玄','玄书'],['朱玄','日蚀'],['玄朱','破晓'],['朱朱','燎原'],['玄玄','夜潮']
  ];
  const verbs=[
    ['垒城','为最危急的友方加护甲'],['开卷','自己摸牌'],['追锋','本回合下一击增伤，并多出一次杀'],
    ['裂阵','每名对手失去护甲，破甲不足时你获得谋略'],['回春','救治体力最少的友方，溢出转护甲'],['飞白','摸一张牌，获得谋略并无视一格距离']
  ];
  const laws=[
    ['云梯','首张同色牌令自己摸一张牌'],
    ['镇山','首张同色牌令自己加两点护甲'],
    ['惊蛰','首张同色牌令本回合下一击伤害加一']
  ];
  const storms=[
    ['吞灯','朱玄朱','吞去两盏灯，夺走出牌最多者一张手牌'],
    ['裂瓦','玄朱朱','熄一灯，击碎受威胁者两甲，再造成两点伤害'],
    ['火雨','朱朱玄','熄一灯，对每名守岁人造成一点火焰伤害'],
    ['踏雪','玄玄朱','熄一灯，对受威胁者造成两点寒冰伤害，年兽加两甲'],
    ['惊雷','朱玄玄','熄一灯，对受威胁者及另一名守岁人各造成一点雷电伤害'],
    ['噬岁','玄朱玄','熄一灯，年兽回复三点体力，每名守岁人失去一点谋略']
  ];
  const kits=[
    ['花火司','每轮你可凭出牌接两响。首次擂鼓免费。'],
    ['掌灯使','开局多两灯。每次完成封印，额外修一灯。'],
    ['破阵将','借火多造成两点伤害。每次破招减年兽三甲，默认发起追击。']
  ];
  const colors=['朱','玄'], who=p=>getHeroDisplayName(p);
  const hue=c=>c?.color==='red'||c?.suit==='♥'||c?.suit==='♦'?'朱':'玄';
  const ally=(a,b)=>!!(a&&b&&!a.isDragon&&!b.isDragon&&a.role===b.role);
  const guard=p=>ally(p,G.players[0]);
  const team=side=>G.players.filter(p=>p.alive&&!p.isDragon&&guard(p)===side);
  const weak=side=>team(side).sort((a,b)=>a.hp-b.hp||a.shield-b.shield||a.idx-b.idx)[0];
  const armour=(p,n)=>{if(p?.alive)p.shield=Math.max(0,Math.min(p.maxShield??p.maxHp,p.shield+n))};
  const light=(s,n)=>{s.lamp=Math.max(0,Math.min(8,s.lamp+n))};
  const ink=(s,n)=>{s.ink=Math.max(0,Math.min(8,s.ink+n))};
  const cue=(p,t,c='text-amber-200')=>{if(p)spawnFloat(p.idx,t,c);addLog((p?'【'+who(p)+'】':'')+t,c)};
  function roster(hero,mode,opts){
    const old=opts.sagaCarry, buddy=old?.buddy;
    const pool=shuffle(ALL_HEROES.filter(x=>x.id!==hero.id&&x.id!==buddy&&!old?.seen.includes(x.id)));
    const make=(i,h,r,bonus=0)=>makePlayerObj(i,i===0,h,r,true,null,h.hp+bonus);
    if(mode==='tome')return [
      make(0,hero,'执卷者',1),make(1,pool[0],'守卷者'),
      make(2,ALL_HEROES.find(x=>x.id===buddy)||pool[2],'执卷者'),make(3,pool[1],'守卷者')
    ];
    const h={id:-129,n:'岁兽·赤祟',t:'祸斗噬岁',hp:32,a:'titan',f:ALL_HEROES[0].f,q:'mythic',s:[],sk:[],relief:0,customPortraitUrl:'festival/beasts.webp'};
    const beast=make(3,h,'年兽');
    beast.isBoss=true;beast.shield=4;
    return [make(0,hero,'守岁人',1),make(1,pool[0],'守岁人'),make(2,pool[1],'守岁人'),beast];
  }
  function init(g){
    const c=g.extraOpts.sagaCarry;
    const s=g.saga129={
      tome:g.mode==='tome',stage:c?.stage||1,level:c?.level??0,round:0,ready:false,
      ink:c?.ink??2,pages:c?.pages||[],hits:c?.hits||0,seen:c?.seen||[],prior:c?.prior||{round:0,dmg:0,kills:0},
      lamp:6,seals:0,attacks:0,block:0,charge:0,kit:0,route:'',bag:[],rescued:false,
      pursuit:false,scales:0,rage:0,retaliations:0,
      humans:0,orders:c?.orders||0
    };
    if(s.tome){
      s.seen.push(g.players[1].hero.id,g.players[3].hero.id);
      const onHand=s.pages.map(x=>x.v), variants=shuffle(verbs.map((_,i)=>i).filter(i=>!onHand.includes(i)));
      const glyphs=[shuffle([0,1])[0],...shuffle([2,3,4,5]).slice(0,2)];
      s.choices=shuffle([0,1,2]).map((law,i)=>({law,v:variants[i],t:glyphs[i],color:shuffle(colors.slice())[0]}));
    }
  }
  const cap=s=>[8,7,6][s.level];
  const goal=s=>3+s.level;
  const phase=(s,b=G.players[3])=>Math.min(2,Math.max(Math.floor(s.attacks/2),b.hp*3<=b.maxHp?2:b.hp*3<=2*b.maxHp?1:0));
  const need=s=>s.pattern?.[s.charge];
  const limit=(s,p)=>p.idx===0&&(s.kit===0||team(true).length===1)?2:1;
  function forecast(s){
    const b=G.players[3],stage=s.fury=Math.max(s.fury||0,phase(s,b));
    if(!s.bag.length){
      s.bag=shuffle(storms.map((_,i)=>i));
      if(s.bag[0]===s.intent)s.bag.push(s.bag.shift());
    }
    s.intent=s.bag.shift();
    const order=team(true).sort((a,b)=>(b.play85||0)-(a.play85||0)||a.hp-b.hp||a.idx-b.idx);
    s.victims=order.map(p=>p.idx);
    s.gate=s.victims[0];s.bulwark=0;
    s.pattern=storms[s.intent][1];
    const extra=[1,1,2][s.level]+Number(stage>=(s.level===1?1:2));
    const cap=team(true).length*2+Number(s.kit===0);
    const more=(s.pattern[0]==='玄'?'朱':'玄')+s.pattern[1]+s.pattern[0];
    s.pattern=(s.pattern+more.slice(0,extra)).slice(0,Math.max(3,cap));
    s.charge=0;s.humans=0;s.chime=[];
    s.danger=s.level===2?1:0;
    const red=shuffle(['♥','♦']),black=shuffle(['♠','♣']);
    s.wards=s.level===0?[]:s.level===1&&stage!==2?[shuffle([red[0],black[0]])[0]]:[red[0],black[0]];
    if(s.level===2&&stage===2&&team(true).length===3)s.wards.push(shuffle([red[1],black[1]])[0]);
    s.scales=s.exposed?0:2+s.level;
    for(const p of team(true))p.sparks129=0;
    cue(null,'年兽蓄势 · '+storms[s.intent][0]+'　爆竹谱 '+s.pattern,'text-orange-200');
  }
  function choose(level,id){
    const g=G,s=g?.saga129;
    if(!s||s.ready||g.over||!tiers[level]||!Number.isInteger(level)||!Number.isInteger(id)||id<0||id>2)return false;
    if(s.stage===1)s.level=level;
    const d=s.level;
    if(s.tome){
      const page=s.choices[id];s.pages.push(page);s.law=page.law;s.color=page.color;
      for(const p of team(false)){
        const extra=d+s.stage-1;
        p.hp+=extra;p.maxHp+=extra;armour(p,extra);
        if(d>0)drawCards(p,d);
      }
      cue(null,chapters[s.stage-1]+' · 收录「'+pageName(page)+'」 · 天律「'+laws[s.law][0]+'」'+s.color+'色生效');
    }else{
      const b=g.players[3];s.kit=id;s.free=id===0;
      s.pursuit=id===2;
      b.hp=b.maxHp=[45,59,75][d];b.shield=5+3*d;
      s.lamp=d?5:6;
      if(id===1)light(s,2);
      cue(null,'点灯守岁 · '+tiers[d]+' · '+kits[id][0]+'，守住灯火，集齐 '+goal(s)+' 枚封印或击败年兽');
      forecast(s);
    }
    s.ready=true;
    SagaView129.close();renderAllBattle();runTurnStart();return true;
  }
  const pageName=x=>trails[x.t][1]+'·'+verbs[x.v][0];
  const power=x=>trails[x.t][0].length;
  const pageText=x=>['最危急友方 +N 甲','自己摸 N 张牌','本回合下一击 +N，杀次数 +1','全敌 −N 甲，甲不足时每人返 1 谋略','最弱友方回 N 血，超出转甲','摸 1 张牌、得 N 谋略，距离 −1'][x.v].replace('N',power(x));
  function write(p,s,c){
    p.trace129=((p.trace129||'')+c).slice(-2);
    if(!p.law129&&c===s.color){
      p.law129=true;
      if(s.law===0)drawCards(p,1);
      if(s.law===1)armour(p,2);
      if(s.law===2)p.edge129=(p.edge129||0)+1;
      cue(p,'天律 · '+laws[s.law][0],'text-cyan-200');
    }
    if(!guard(p))return;
    s.last=c;
    s.pages.forEach((x,i)=>{
      if((p.read129||0)&(1<<i)||!p.trace129.endsWith(trails[x.t][0]))return;
      p.read129=(p.read129||0)|(1<<i);s.hits++;ink(s,1);
      const a=weak(true),k=power(x);
      switch(x.v){
        case 0:armour(a,k);break;
        case 1:drawCards(p,k);break;
        case 2:p.edge129=(p.edge129||0)+k;p.slash129=(p.slash129||0)+1;break;
        case 3:for(const e of team(false)){if(e.shield<k)addStrat(p,1);armour(e,-k)}break;
        case 4:if(a)healPlayerWithOverflow(a,k,true,p);break;
        case 5:drawCards(p,1);addStrat(p,k);p.range129=1;break;
      }
      s.flash=pageName(x);
      cue(p,'缀页 · '+pageName(x)+'　墨 +1','text-teal-200');
    });
  }
  function spark(s,p,how){
    if(!need(s)||p.idx!==0&&!s.humans&&s.charge>=s.pattern.length-1)return;
    const c=need(s);s.charge++;s.chime.push([p.idx,c,how]);
    if(p.idx===0)s.humans++;
    if(!need(s))s.flash='爆竹齐鸣';
    cue(p,how+' · '+c+' '+s.charge+'/'+s.pattern.length+(!need(s)?'　破招就绪！':''),'text-yellow-200');
  }
  function wardSuit(s,p,c){
    if(!s.wards?.includes(c.suit))return;
    s.wards.splice(s.wards.indexOf(c.suit),1);
    cue(p,'祓祟 · '+c.suit+(s.wards.length?'':'　岁签已清'),'text-emerald-200');
  }
  function card(p,c){
    const s=G.saga129;
    if(!s.ready||!Action67.current(p)||p.isDragon)return;
    if(s.tome)write(p,s,hue(c));
    else if(guard(p)){
      wardSuit(s,p,c);
      if(hue(c)===need(s)&&(p.sparks129||0)<limit(s,p)&&(p.idx===0||s.humans||s.charge<s.pattern.length-1)){
        p.sparks129=(p.sparks129||0)+1;spark(s,p,'接响');
      }
    }
  }
  function bonus(p,c){
    const s=G.saga129,h=hue(c);
    if(!s.ready||p.isDragon)return 0;
    if(!s.tome)return guard(p)?(need(s)===h&&(p.sparks129||0)<limit(s,p)?16:0)+(s.wards.includes(c.suit)?9:0):0;
    const chain=(p.trace129||'')+h;
    return (s.color===h&&!p.law129?7:0)+(guard(p)?s.pages.reduce((v,x,i)=>v+((p.read129&(1<<i))?0:chain.endsWith(trails[x.t][0])?12:trails[x.t][0][0]===h?3:0),0):0);
  }
  function damage(a,b,d){
    if(!a||a===b||a.isDragon||b.isDragon||d<=0)return d;
    const s=G.saga129;
    if(a.edge129&&G.players[G.turnIdx]===a){d+=a.edge129;a.edge129=0}
    if(!s.tome&&a.isBoss&&s.danger>0&&guard(b)&&G.phase==='play'){s.danger--;d++;cue(a,'天劫 · 凶牙 +1','text-orange-200')}
    if(!s.tome&&a.isBoss&&s.block>0&&guard(b)){s.block--;d=Math.max(0,d-1);cue(b,'镇祟 · 抵消一点伤害','text-emerald-200')}
    if(!s.tome&&b.isBoss){
      if(s.exposed){d+=2;s.exposed--;cue(b,'追击 · 伤害 +2')}
      else if(s.scales>0){
        s.scales--;d=Math.max(0,d-2);cue(b,'岁鳞 · 减伤二，余 '+s.scales,'text-sky-200');
      }
    }
    return d;
  }
  function lastLight(p){
    const s=G.saga129;
    if(s.tome||p.idx!==0||s.lamp<3||s.rescued||G.over)return false;
    s.rescued=true;light(s,-2);p.hp=Math.min(2,p.maxHp);armour(p,1);
    cue(p,'回灯续命 · 耗两灯，恢复至两血并得一甲','text-emerald-200');return true;
  }
  function gatekeeper(s){
    const a=G.players[s.gate];
    return a?.alive&&guard(a)?a:team(true)[0];
  }
  function assign(p,idx){
    const s=G?.saga129,a=G?.players?.[idx];
    if(!s?.ready||s.tome||!s.level||!p?.isHuman||!guard(p)||!Action67.current(p)||Action67.busy(p)||!a?.alive||!guard(a))return false;
    s.gate=a.idx;return true;
  }
  const bite=s=>s.level?Math.max(0,s.level+1+Number(s.fury===2)-s.bulwark):0;
  function stance(p,pursuit){
    const s=G?.saga129;
    if(!s?.ready||s.tome||!p?.isHuman||!guard(p)||!Action67.current(p)||Action67.busy(p))return false;
    s.pursuit=!!pursuit;return true;
  }
  const drumCost=(s,p)=>p.idx===0&&s.free?0:2;
  function actions(p){
    const s=G?.saga129;
    if(!s?.ready||!p||!guard(p))return [];
    const lock=!Action67.current(p)?'等待出牌阶段':p.act129?'本回合已用':'';
    const list=[];
    const row=(key,name,desc,reason='')=>list.push({key,name,desc,reason:lock||reason});
    if(s.tome){
      const cost=n=>s.ink<n?'墨不足':'';
      colors.forEach((c,i)=>row('pen'+i,'添笔·'+c,'花 1 墨，补一色，可触发天律与残页',cost(1)));
      row('flip','倒转天律','花 2 墨，天律改为'+(s.color==='朱'?'玄':'朱')+'，自己得一甲并摸一牌',cost(2));
      row('ward','补残卷','花 3 墨，最弱友方回两血并摸一牌',cost(3));
      for(const e of team(false))row('cut'+e.idx,'断章 · '+who(e),'花 3 墨，无视距离造成两点伤害',cost(3));
    }else{
      const c=need(s), same=p.hand.filter(x=>hue(x)===c||s.wards.includes(x.suit)), pay=drumCost(s,p);
      row('drum','擂鼓',pay?'花 2 谋略，接下一响':'花火司首鼓免费，接下一响',!c?'已接满':p.strat<pay?'谋略不足':'');
      row('torch','护灯','花 2 谋略，修一灯、最弱友方加一甲'+(s.level?'，扑门减一':''),s.lamp>=8&&!bite(s)?'灯已满':p.strat<2?'谋略不足':'');
      row('borrow','借火','耗一灯，对年兽造成 '+(s.kit===2?5:3)+' 点火焰伤害',s.lamp<=1?'保留最后一灯':'');
      if(!same.length)row('burn','燃符','弃一张对应颜色手牌，接下一响',!c?'已接满':'没有'+c+'牌');
      for(const x of same)row('burn:'+x.uid,'燃符 · '+x.suit+(x.rank??x.num??'')+' '+CARD_MAP[x.id].name,'弃牌'+(hue(x)===c?'接一响':'')+(s.wards.includes(x.suit)?'，清除岁签 '+x.suit:''));
    }
    return list;
  }
  async function use(p,id){
    const g=G,s=g?.saga129;
    if(!s?.ready||!Action67.current(p)||p.act129||!guard(p))return false;
    const item=actions(p).find(x=>x.key===id);
    if(!item||item.reason)return false;
    p.act129=true;s.orders++;
    if(p.idx===0)g.selectedCardUid=g.pendingSkill=g.pendingTactic=null;
    cue(p,item.name);
    if(id==='pen0'||id==='pen1'){ink(s,-1);write(p,s,colors[+id[3]])}
    else if(id==='flip'){ink(s,-2);s.color=s.color==='朱'?'玄':'朱';armour(p,1);drawCards(p,1)}
    else if(id==='ward'){ink(s,-3);const a=weak(true);healPlayerWithOverflow(a,2,true,p);drawCards(a,1)}
    else if(id.startsWith('cut')){ink(s,-3);await dealDamage(p,g.players[Number(id.slice(3))],2,'normal')}
    else if(id==='drum'){p.strat-=drumCost(s,p);if(p.idx===0)s.free=false;spark(s,p,'擂鼓')}
    else if(id==='torch'){p.strat-=2;light(s,1);armour(weak(true),1);s.bulwark++}
    else if(id==='borrow'){light(s,-1);await dealDamage(p,g.players[3],s.kit===2?5:3,'fire')}
    else if(id.startsWith('burn:')){
      const c=p.hand.find(x=>'burn:'+x.uid===id);
      g.discard.push(removeCardFromHand(p,c.uid));wardSuit(s,p,c);if(hue(c)===need(s))spark(s,p,'燃符');
    }
    if(G===g&&!g.over){checkWinCondition();renderAllBattle()}
    return true;
  }
  async function ai(p,late){
    const s=G.saga129;
    if(!s?.ready||!Action67.current(p)||p.isDragon||p.act129)return;
    if(!guard(p)){
      if(s.tome&&!late&&s.level&&s.ink>=(s.level===2?3:5)&&!s.blotted){
        s.blotted=true;ink(s,-1);armour(p,1);cue(p,'泼墨 · 夺一墨化甲','text-orange-200');
      }
      return;
    }
    const ask=k=>Action67.run(p,use,k);
    if(s.tome){
      const a=weak(true),e=weak(false);
      if(!e)return;
      if(a.hp<=2&&a.hp<a.maxHp&&s.ink>=3)return ask('ward');
      if(s.ink>=3&&(e.hp+e.shield<=2||s.ink>=6||s.round>=cap(s)))return ask('cut'+e.idx);
      if(late&&s.ink>0){
        const points=colors.map(c=>bonus(p,{color:c==='朱'?'red':'black'}));
        if(Math.max(...points)>=12)return ask('pen'+Number(points[1]>points[0]));
      }
    }else{
      const b=G.players[3];
      if(p.idx===0&&s.level&&!late){
        const best=team(true).sort((a,b)=>b.hp+b.shield-a.hp-a.shield)[0];
        if(best)s.gate=best.idx;
      }
      if(s.lamp>1&&b.hp+b.shield<=(s.kit===2?5:3))return ask('borrow');
      if(late&&s.wards.length){
        const sigil=p.hand.find(x=>s.wards.includes(x.suit)&&BattleAI.keep(p,x)<11&&(!need(s)||hue(x)===need(s)));
        if(sigil)return ask('burn:'+sigil.uid);
      }
      if(need(s)){
        const candidates=p.hand.filter(x=>hue(x)===need(s));
        if(!late&&candidates.some(c=>!blocked96(p,CARD_MAP[c.id]))&&s.pattern.length-s.charge<=2*(3-p.idx)-1)return;
        if(p.strat>=drumCost(s,p)&&(p.idx===0||s.humans||s.charge<s.pattern.length-1))return ask('drum');
        const c=candidates.length&&BattleAI.spare(p,candidates);
        if(c&&BattleAI.keep(p,c)<10&&(p.idx===0||s.humans||s.charge<s.pattern.length-1))return ask('burn:'+c.uid);
      }
      if(s.lamp<=(s.pursuit?3:5)&&p.strat>=2)return ask('torch');
      if(!need(s)&&s.lamp>3&&s.pursuit)return ask('borrow');
    }
  }
  async function roar(g,s,b){
    const live=()=>G===g&&!g.over&&b.alive;
    const victims=s.victims.map(i=>g.players[i]).filter(p=>p.alive);
    const target=victims[0],breaks=!need(s)&&s.humans>0;
    if(!target)return result();
    s.attacks++;s.exposed=0;s.block=0;
    if(bite(s)){
      const sentry=gatekeeper(s);
      if(sentry){
        cue(b,'扑门 · '+who(sentry)+' 挡在城前','text-orange-200');
        await dealDamage(b,sentry,bite(s),'normal');
        if(!live())return;
      }
    }
    if(s.wards.length){
      const penalty=s.wards.length+s.level;
      light(s,-penalty);cue(b,'岁签 '+s.wards.join(' ')+' 未清 · 熄灭 '+penalty+' 灯','text-red-300');
      if(!s.lamp)return result();
    }
    if(breaks){
      s.rage=0;
      if(s.kit===2)armour(b,-3);
      if(s.pursuit){
        s.flash='追击破鳞';s.retaliations++;s.exposed=3;armour(b,-4);
        cue(b,'爆竹追击 · 岁鳞尽破，接下来三击各增伤二','text-orange-200');
      }else{
        s.flash='封印成 · '+(s.seals+1)+' / '+goal(s);s.seals++;s.block=s.fury===2?1:2;
        cue(b,'爆竹齐鸣 · 封印 '+s.seals+'/'+goal(s),'text-emerald-200');
        if(s.kit===1)light(s,1);
        for(const p of team(true))drawCards(p,1);
        if(s.seals>=goal(s))return result();
      }
    }else{
      s.rage++;s.flash='年兽 · '+storms[s.intent][0];
      const drain=(s.intent===0?2:1)+(s.fury===2?1:0)+(s.rage>=2&&s.level>=1?1:0);
      light(s,-drain);
      cue(b,storms[s.intent][0]+' · 熄灭 '+drain+' 灯','text-red-300');
      if(!s.lamp)return result();
      if(s.level>0&&target){b.edge129=s.level;cue(b,'凶威 · 下一击增伤 '+s.level)}
      const hit=async(p,n,t)=>{if(live()&&p?.alive)await dealDamage(b,p,n,t)};
      switch(s.intent){
        case 0:if(target.hand.length)b.hand.push(target.hand.pop());break;
        case 1:armour(target,-2);await hit(target,2,'normal');break;
        case 2:for(const p of victims)await hit(p,1,'fire');break;
        case 3:armour(b,2);await hit(target,2,'ice');break;
        case 4:for(const p of victims.slice(0,2))await hit(p,1,'thunder');break;
        case 5:b.hp=Math.min(b.maxHp,b.hp+3);for(const p of victims)p.strat=Math.max(0,p.strat-1);break;
      }
    }
    if(!live())return;
    if(s.level===2&&!breaks){drawCards(b,1);armour(b,2);cue(b,'劫火 · 摸一牌，加两甲')}
    forecast(s);
    renderAllBattle();
    await TurnWait.delay(450);
  }
  async function turn(p,extra){
    const g=G,s=g.saga129;
    p.act129=p.law129=false;p.read129=p.edge129=p.range129=p.slash129=0;p.trace129='';
    if(!s.ready||p.isDragon)return;
    if(s.tome){
      if(guard(p))p.trace129=s.last||'';
      if(p.idx===0&&!extra){
        s.blotted=false;s.round++;
        if(s.round>cap(s))return finishMatch(false,'卷尽墨枯 · 守卷者撑过了 '+cap(s)+' 轮');
        if(s.level===2&&s.round>1){
          s.color=s.color==='朱'?'玄':'朱';cue(null,'天劫易色 · 本轮天律改为'+s.color);
        }
        if(s.stage===2&&s.round>1)for(const e of team(false))armour(e,1);
        if(s.stage===3&&s.round>1)for(const e of team(false)){drawCards(e,1);addStrat(e,1)}
      }
    }else if(p.isBoss&&!extra)await roar(g,s,p);
  }
  function result(){
    const g=G,s=g.saga129;
    if(g.over||!s.ready)return;
    if(!g.players[0].alive)return finishMatch(false,s.tome?'执卷主将阵亡 · 天书散落':'主将阵亡 · 守岁失利');
    if(!s.tome){
      if(s.lamp<=0)return finishMatch(false,'灯尽城破 · 守岁失利');
      if(!g.players[3].alive||s.seals>=goal(s)){
        s.route=g.players[3].alive?'封岁':'斩兽';
        return finishMatch(true,s.route==='封岁'?'封岁大吉 · 爆竹镇祟':'斩兽迎春 · 灯火长明');
      }
      return;
    }
    if(team(false).length)return;
    if(s.stage===3)return finishMatch(true,'天书归一 · 三卷尽破');
    g.over=true;TurnWait.cancel();Blessing891.finish();window.phoneBoard?.close();
    document.getElementById('review112')?.close();
    document.body.classList.remove('wss-dying-active');
    s.next=true;renderAllBattle();SagaView129.camp();
  }
  function next(){
    const g=G,s=g?.saga129;
    if(!s?.next||!g.over||s.stage>=3)return;
    s.next=false;
    const h=g.players[0],prior={round:s.prior.round+g.round,dmg:s.prior.dmg+(h.dmgDealt||0),kills:s.prior.kills+(g.humanKills||h.killsCount||0)};
    const sagaCarry={level:s.level,stage:s.stage+1,ink:s.ink,pages:s.pages,hits:s.hits,seen:s.seen,prior,buddy:g.players[2].hero.id,orders:s.orders};
    SagaView129.close();
    startMatch(h.hero.id,'tome',{...(g.isOnlineMatch?g.extraOpts:{}),sagaCarry});
    if(G===g){s.next=true;SagaView129.camp()}
  }
  function total(g){
    const s=g.saga129,p=g.players[0];
    if(s.counted)return;
    s.counted=true;g.round+=s.prior.round;
    p.dmgDealt=(p.dmgDealt||0)+s.prior.dmg;g.humanKills=(g.humanKills||p.killsCount||0)+s.prior.kills;
    SagaView129.close();
  }
  function record(won){
    const s=G.saga129;
    if(G.journeySurrender||!s.ready)return '';
    const score=won?1+Number(s.tome?s.hits>=6:s.lamp>=4)+Number(s.tome?G.round<=9:!s.rescued):0;
    const label=s.tome?'第 '+s.stage+' 卷 · 缀页 '+s.hits+' 次':'灯火 '+s.lamp+' · 封印 '+s.seals+'/'+goal(s);
    let extra='';
    if(won&&!G.custom81){
      const k=G.mode+s.level;
      const book=PROFILE.saga129??={};
      if(score>(book[k]||0)){book[k]=score;extra=' · 新纪录'}
      if(!s.tome)book[s.route+s.level]=1;
    }
    return '<div class="battle821">'+names[G.mode]+' · '+tiers[s.level]+' · '+label+(won?'　'+'★'.repeat(score)+extra:'')+'</div>';
  }
  return {names,active,tiers,chapters,trails,laws,storms,kits,roster,init,choose,ally,guard,weak,hue,need,cap,goal,limit,pageName,pageText,actions,use,stance,bite,gatekeeper,assign,ai,bonus,damage,card,lastLight,turn,result,next,total,record};
})();
