/* 山海劫 · 敌阵军师。观察公示战况，合算队友行动和下一轮的进攻窗口。
 * 不传手牌、牌库次序、药囊、随机状态或玩家未提交的选择。选招在回合开始锁定。
 */
'use strict';
(function(S){
 const {min,max,round}=Math;
 const every=(a,f)=>a.reduce((s,x)=>s+f(x),0);
 const has=(a,k)=>a.some(z=>z.effect===k);
 const stable=(x,t)=>Math.round((x*.52+t*.48)*10)/10;
 // 只记上一轮已发生的打法，避免由卡组类型反推手牌。
 function observe(r){
  const b=r.b,p=b.p,u=b.types,enemies=S.alive(r),m=b.read||{};
  S.admiral?.observe(r);
  b.read={
   guard:stable(m.guard??5,min(26,max(0,p.armor-(b.carryArmor||0))+2*p.vanish)),
   attack:stable(m.attack??1.5,u.锋),utility:stable(m.utility??1,u.术),
   poison:stable(m.poison||0,max(0,...enemies.map(e=>e.poison))),
   marks:stable(m.marks||0,max(0,...enemies.map(e=>e.mark))),
   pain:stable(m.pain??14,min(56,max(0,r.stat.damage-(b.damageAtStart??r.stat.damage)))),
   tempo:stable(m.tempo??3,min(9,b.played)),uses:stable(m.uses||0,+b.help),
   delay:stable(m.delay||0,+b.queued),turn:b.turn
  };
  if(r.storm===1){
   b.read.reckless=u.锋>=2&&!u.御;
   b.read.marked=enemies.filter(e=>e.startLife-e.hp>=10).sort((a,c)=>(c.startLife-c.hp)-(a.startLife-a.hp))[0]?.i??-1
  }
 }
 function archetype(m){
  const v=m.moves;
  if(has(v,'群疗')||has(v,'群甲'))return '护阵';
  if(has(v,'群强')||has(v,'援'))return '号令';
  if(has(v,'毒')||has(v,'蚀')||has(v,'溺'))return '蚀骨';
  if(v.some(x=>['阻','破','惧','噤','迷','断','冰','摧','散','蝶'].includes(x.effect)))return '破局';
  if(has(v,'强')||v.some(x=>x.hits>=3))return '连击';
  if(has(v,'刺')||has(v,'净疗')||has(v,'饮')||v.some(x=>x.guard>=6))return '磐石';
  return '突袭'
 }
 const traits=S.foes.map(archetype);
 const names={强:'蓄力',群强:'催阵',群疗:'合疗',群甲:'联防',净疗:'自救',援:'增援',阻:'截气',迷:'断招',弱:'卸力',惧:'破势',破:'拆甲',冰:'封锋',断刃:'折锋',毒:'耗血',蚀:'反毒',摧:'拆机',蝶:'噬蝶',散:'乱阵',耀:'化星',隐:'设障',刺:'反击',断:'拆招',噤:'断印',饮:'汲取',烧:'埋火',篡:'乱堆',溺:'投瘴',锚:'沉锚',逆:'逆潮',掠:'掠财',焦:'断牌'};
 const lastSeen=(e,idx)=>e.recent?.indexOf(idx)??-1;
 function snapshot(r){
  const b=r.b,p=b.p;
  return {
   round:b.turn,diff:S.rank(r),hp:r.hp,max:r.max,armor:p.armor,ward:p.ward,thorns:p.thorns+p.parry,
   soft:p.open,weak:p.weak,poison:p.poison,regen:p.regen,dex:p.dex,force:p.str,
   soldiers:p.soldier,butterflies:p.butterfly,gear:p.forge,stars:p.arrow,
   link:b.link,seals:b.combo.length,focus:p.focus,vanish:p.vanish,
   thunder:S.tideHit(r),coin:r.gold,read:{...b.read},tide:b.high,formation:b.front,
   deflect:3*S.owns(r,20),available:b.enemies.length<7,signals:S.admiral?.signals(r),team:S.alive(r).map(e=>{
    const m=S.foes[e.id],size=m.moves.length,start=e.step%size;
    const options=[];
    for(let offset=0;offset<size;offset++){
     const idx=(start+offset)%size;
     const a=S.intent(r,e,offset);
     if(offset&&(e.skip||e.summoned||e.forceNext))break;
     const seen=lastSeen(e,idx);
     // 硬冷却。重复同招、连续叠加群体控制和无限呼援都没有策略空间。
     if(seen===0&&size>1&&!e.forceNext&&!e.skip&&!e.summoned)continue;
     options.push({...a,offset,idx,seen,step:e.step+offset,total:a.dmg*a.hits})
    }
    return {i:e.i,id:e.id,hp:e.hp,max:e.max,armor:e.armor,str:e.str,ward:e.ward,poison:e.poison,
     formation:S.admiral?.roster(r,e,m),
     thorns:e.thorns,open:e.open,weak:e.weak,mark:e.mark,role:traits[e.id],boss:m.rank==='首领',
     prime:m.rank!=='寻常',phase:!!e.phase,options,peak:max(...options.map(z=>z.total),0),
     combo:max(...m.moves.map(z=>z.hits)),size,attackAvg:every(m.moves,z=>z.hits)/size,
     canCleanse:has(m.moves,'净疗'),summons:b.enemies.filter(u=>u.minion&&u.hp).length
    }
   })
  }
 }
 // 下一轮的威胁不是单看本轮最大伤害。净化、拆机、护卫、蓄力和攻击窗口一起估价。
 function evaluate(v,e,a,t){
  if(a.skip)return {a,value:0,label:'停招',why:'本轮无法行动。'};
  const f=a.effect,n=a.n,mem=v.read;
  const ample=e.hp/e.max>.57,alive=max(0,e.hp-e.poison),rest=e.max-e.hp;
  const need=v.armor+mem.guard,pressure=mem.pain,willLast=alive+e.armor>=pressure*.85||t.count>1;
  const last=v.hp<=max(10,t.burst*.73),hurtHero=v.hp/v.max<.45;
  const wardRate=v.ward?.22:1;
  const status=min(1,.48+.08*mem.tempo+.035*pressure);
  let value=0,label=names[f]||(a.hits>=2?'连攻':a.guard?'稳守':'强攻');
  let why=a.hits>=2?'借多次出手放大力量加成。':a.guard?'攻击同时为下一轮留甲。':'用这一击施压，逼出防守。';
  // 攻击贡献在合并阶段计算，避免把同一份护甲在多人之间重复扣除。
  const shield=n=>min(n,max(2,pressure-e.armor*.22))*(e.hp<pressure||e.open?1.06:.72);
  value+=shield(a.guard);
  if(a.hits){
   const punish=max(0,a.hits*v.thorns-a.guard);
   value-=punish*(punish>=alive?1.52:.87);
   if(punish>0&&a.hits===1)why='你有反刺，减少出手段数来降低反伤。';
   if(a.hits>1&&e.str>0)why='已有力量，多段攻击能让每一段都受益。';
   if(last&&a.total>=v.hp+v.armor){label='抢攻';why='你的生命已低，瞄准本轮的击破机会。'}
  }
  if(f)switch(f){
   case '强':case '群强':{
    const power=f==='强'?max(1.18,e.attackAvg):t.volume;
    value+=power*n*(willLast?2.33:1.0)*(e.str>4?.44:1);
    why=f==='群强'?'队伍还有 '+t.count+' 人，趁机给后续连击蓄力。':'预计战斗还会持续，先提高每段攻击。';break
   }
   case '群疗':
    value+=every(v.team,x=>min(n,x.max-x.hp)*(x.hp<pressure?1.48:1.03));
    if(!t.injured)value-=12;
    why=t.injured?'我方已有 '+t.injured+' 人受伤，试图保住下一轮战力。':'预先准备治疗接下来的伤势。';break;
   case '群甲':
    value+=min(n*t.count,pressure*1.2)*(t.injured?.95:.74);
    why='分摊队友承受的压力，准备挡住下一轮攻势。';break;
   case '净疗':{
    value+=min(rest,n)*1.03+min(17,e.poison*2.1)+e.open*3+e.weak*2;
    if(!e.open&&!e.weak&&!e.poison&&!rest)value-=15;
    why=e.poison?'有 '+e.poison+' 层中毒，优先清毒止损。':'解除虚弱、破绽并回复已损生命。';break
   }
   case '毒':
    value+=min(12,n*(1.88+min(.72,need/20)))*wardRate;
    why=need>=9?'你倾向叠甲，毒能绕过护甲。':'留下持续的穿甲压力。';break;
   case '蚀':value+=min(e.poison,n)*(2.1+wardRate*1.5);
    why=e.poison?'转移身上的毒，同时威胁你的生命。':'试探你的施毒。';break;
   case '饮':value+=min(n,rest,max(0,a.total-need*.48))*(hurtHero?.87:1.33);why='用造成的生命损失补回自身伤势。';break;
   case '援':
    value+=v.available&&t.count<3?max(4,13-4*e.summons):-9;
    why='阵中尚有空位，召来随从分担火力。';break;
   case '刺':value+=min(max(0,4-e.thorns),n)*min(8,2.9+1.4*mem.attack);why=mem.attack>1.2?'你频繁进攻，反刺能惩罚多段攻击。':'以反刺限制多段攻击。';break;
   case '弱':case '断刃':
    value+=wardRate*min(12,(pressure*.22+v.force*.55)*min(2,n)*(v.weak?.55:1))+(f==='断刃'?v.focus:0);
    why='压低你下一轮的攻击伤害。';break;
   case '惧':
    value+=wardRate*min(13,.29*n*t.burst)*(v.soft>.5?.6:1);
    why='为下一轮的集火打开破绽。';break;
   case '隐':
    value+=max(0,min(3-e.ward,n))*min(8,1.3+mem.poison+mem.marks*.95);
    why='储备净障，对抗施毒和星痕。';break;
   case '冰':value+=n*min(6,1.6+mem.attack*1.5);why='增加下一张锋牌的负担。';break;
   case '阻':value+=wardRate*n*(mem.tempo>3?6.5:5.5);why='压缩你的气力，打断连续出牌。';break;
   case '迷':value+=wardRate*n*(mem.tempo>4?4.3:3.4);why='限制起手选择，削弱连招。';break;
   case '破':why=t.count>1?'攻击前先剥掉护甲，给后续队友开路。':'先拆除护甲，再尝试造成伤害。';break;
   case '摧':value+=min(n,v.gear)*3.55;why=v.gear?'你的机巧正在自动输出，先拆机。':'攻击并压制可能入场的机巧。';break;
   case '散':value+=min(v.soldiers,n)*3.32;why=v.soldiers?'削弱军阵，降低每轮兵力收益。':'打乱锋阵。';break;
   case '蝶':value+=min(rest,3*min(n,v.butterflies))+min(v.butterflies,n)*2.4;why=v.butterflies?'吞噬梦蝶来回复，并削弱唤醒。':'试图截获新生的梦蝶。';break;
   case '断':value+=min(n,v.link)*(v.link>=4?2.8:1.25);why='延后双星合击，阻止支援。';break;
   case '噤':value+=min(n,v.seals)*(v.seals===2?3:1.8);why='抹去船印，干扰你的下一次船令。';break;
   case '耀':value+=shield(e.mark*n)+1.2*e.mark;why='将我方星痕变作护甲，遏制追击。';break;
   case '掠':value+=min(v.coin,n)*.16;why='掠取财物，迫使你改变集火目标。';break;
   case '逆':value+=shield(n);why='换潮并在下一轮防守。';break;
   case '溺':case '烧':case '锚':case '篡':case '焦':
    value+=min(8,n*(f==='溺'?4.5:f==='烧'?3.3:2.42))*status;why='干扰抽牌，让你更难拼出连招。';break
  }
  if(!a.total&&v.thorns>=2)value+=min(v.thorns,4);
  if(!a.total&&!willLast)value*=.64;
  if(e.role==='护阵'&&['群甲','群疗','净疗'].includes(f)&&t.injured)value+=2.25;
  if(e.role==='号令'&&f==='群强'&&t.count>1)value+=2;
  if(e.role==='破局'&&f&&value>0)value+=.7;
  if(e.role==='连击'&&a.hits>=2&&v.thorns===0)value+=.8;
  if(e.role==='蚀骨'&&f==='毒'&&need>6&&!v.ward)value+=1.5;
  if(e.boss&&e.phase&&a.total>0)value+=min(3,a.total*.12);
  if(a.seen===1)value-=e.size>=4?3:1.55;
  if(a.seen===2)value-=.75;
  if(!a.offset)value+=.6;
  return {a,value,label,why}
 }
 // 用三种公开打法推演同一轮。先消耗共同护甲，再计生命损失、反刺、破甲的出手顺序与下轮攻势。
 function exchange(v,choices,armor,extraThorns,vanish){
  let lost=0,drops=0,vents=0,first=v.deflect;
  for(let index=0;index<choices.length;index++){
   const {a}=choices[index];if(a.skip)continue;
   const m=v.team[index];
   let hp=m.hp-m.poison,guard=a.guard;
   if(hp<=0)continue;
   if(a.effect==='破'){const z=min(armor,a.n);armor-=z;vents+=z}
   for(let n=0;n<a.hits&&hp>0;n++){
    let damage=max(0,a.dmg-first);first=0;
    if(damage&&vanish>0){vanish--;damage=0}
    const deal=max(0,damage-armor);
    armor=max(0,armor-damage);lost+=deal;
    const reply=v.thorns+extraThorns;
    hp-=max(0,reply-guard);guard=max(0,guard-reply)
   }
   if(hp<=0)drops++;
  }
  return {lost,drops,vents}
 }
 function enumerate(v){
  const count=v.team.length,m=v.read;
  if(!count)return [];
  const burst=every(v.team,x=>x.peak);
  const t={count,burst,injured:v.team.filter(x=>x.hp<x.max).length,volume:every(v.team,x=>max(1,x.attackAvg))};
  const menus=v.team.map(e=>e.options.map(a=>evaluate(v,e,a,t)));
  const typical=max(0,min(22,m.guard+v.dex*.55)),current=v.armor+(v.formation?0:v.soldiers);
  const caution=min(.55,typical/35+(v.hp/v.max<.37?.22:.06));
  const baseline=max(1,v.hp+min(v.max-v.hp,v.regen)-v.poison-v.thunder);
  const lines=[],path=[];
  function examine(){
   let value=0,offense=0,guardCount=0,setup=0,sustain=0,shut=0,swift=0,venom=0,breach=0;
   for(const x of path){
    value+=x.value;
    const a=x.a;
    if(a.skip)continue;
    offense+=a.total;
    if(a.total)swift++;
    if(a.effect==='群甲')guardCount++;
    if(a.effect==='群强')setup++;
    if(a.effect==='群疗')sustain++;
    if(a.effect==='迷'||a.effect==='阻'||a.effect==='冰')shut+=a.n;
    if(a.effect==='毒')venom+=a.n;
    if(a.effect==='破')breach+=a.n
   }
   const open=exchange(v,path,current,0,v.vanish);
   const mid=exchange(v,path,current+round(typical),0,v.vanish);
   const wall=exchange(v,path,current+round(typical*1.45+3),0,v.vanish);
   const expected=open.lost*(.48-caution*.55)+mid.lost*.42+wall.lost*(.10+caution*.55);
   const reserve=max(0,burst-offense)+offense*.46;
   let strength=value+expected*.75+min(offense,current+typical)*.34+mid.vents*.28;
   // 能保证击破时优先。否则选择下一轮能利用的增益与破绽。
   const lethal=wall.lost>=baseline?3:mid.lost>=baseline?2:open.lost>=baseline?1:0;
   strength+=lethal===3?38:lethal===2?19:lethal===1?8:0;
   strength-=mid.drops*(lethal>=2?2:9);
   if(breach&&swift>1)strength+=min(3,mid.vents*.48);
   if(swift===count&&count>1&&expected>4)strength+=min(3,count*1.1);
   if(!swift&&count>1)strength-=count*1.9;
   if(guardCount>1)strength-=6*(guardCount-1);
   if(setup>1)strength-=5*(setup-1);
   if(sustain>1)strength-=7*(sustain-1);
   if(shut>2)strength-=min(12,(shut-2)*3);
   if(venom>5)strength-=venom-5;
   strength+=min(reserve*.08,3)*(setup+Number(path.some(x=>x.a.effect==='惧')));
   if(v.diff===0)strength-=offense*.1;
   lines.push({score:strength,open:open.lost,likely:mid.lost,brace:wall.lost,lethal,swift,line:path.slice()})
  }
  function walk(y){
   if(y===menus.length)return examine();
   for(const item of menus[y]){path.push(item);walk(y+1);path.pop()}
  }
  walk(0);
  lines.sort((a,b)=>b.score-a.score);
  return lines
 }
 function choose(v){
  const lines=enumerate(v);
  const brief=S.admiral?.rank(v,lines);
  const best=lines[0];
  if(!best)return {line:[],examined:0,proof:[]};
  const proof=lines.slice(0,3).map(x=>({steps:x.line.map(z=>z.a.idx),score:+x.score.toFixed(2),loss:[x.open,x.likely,x.brace]}));
  const line=best.line.map(({a,label,why},i)=>{
   if(best.lethal>=2&&a.total>0){label='抢攻';why='按近期护甲量估算，有机会在本轮击破你。'}
   else if(best.swift>1&&a.total){
    if(a.effect==='破'&&best.line.slice(i+1).some(z=>z.a.total)){label='先破甲';why='先拆护甲，给后出手的队友创造机会。'}
    else if(!a.effect){label='集火';why='与另外 '+(best.swift-1)+' 名同伴合力突破防守。'}
   }
   return {step:a.step,label,why,role:v.team[i].role}
  });
  return {line,examined:lines.length,proof,brief}
 }
 function plan(r){
  const b=r.b,team=S.alive(r);
  b.startItems=b.itemsUsed;
  if(b.turn===1||!b.read){
   for(const e of team)e.thought={role:traits[e.id],label:'起手',why:'使用海图上已公开的起手招式。'};
   S.admiral?.lock(r);
   return
  }
  const job=choose(snapshot(r));
  b.examined=job.examined;
  b.brief=job.brief;
  for(const [i,z] of job.line.entries()){
   const e=team[i];
   if(e.forceNext){e.forceNext=false;e.thought={role:z.role,label:'变招',why:'首领形态改变，按变招效果强制行动。'};continue}
   e.step=z.step;
   e.thought={role:z.role,label:z.label,why:z.why}
  }
  S.admiral?.lock(r);
 }
 function remember(e,step){
  const a=e.recent??=[];
  a.unshift(step%S.foes[e.id].moves.length);a.length=min(3,a.length)
 }
 function displace(e,why){
  e.step++;e.thought={role:traits[e.id],label:'改招',why}
 }
 // 海域首领记得航线上公开发生的战法。近期证据权重更高，只设伏已反复出现的打法。
 const traps=[
  ['折锋','出 3 张锋','敌方为全队加 7 甲','guard',b=>b.types.锋,3],
  ['攻城','出 2 张御','下轮虚弱 1 轮','weak',b=>b.types.御,2],
  ['乱符','出 2 张术','下轮少抽 1 张','strain',b=>b.types.术,2],
  ['截风','出 2 张牌面零费牌','弃堆加入 1 张朽锚','junk',b=>b.freeCount||0,2],
  ['压阵','合计消耗 4 气','牵制下一张锋牌，多耗 1 气','ice',b=>b.spent,4],
  ['牵星','呼叫搭档','扣除 2 点默契，施策者得 5 甲','support',b=>+b.help,1],
  ['封航','寄潮','使我方中毒 2 层','poison',b=>+b.queued,1],
  ['迟月','打到第 5 张牌','敌方下轮获得 2 力量','surge',b=>b.played,5],
  ['碎印','发动 2 次船令','下轮少 1 气','air',b=>b.signals,2],
  ['伏兵','本轮焚牌 2 张','向弃堆加入 1 张烧痕','scar',b=>b.burns,2]
 ];
 function monitor(r){
  const b=r.b,v=r.tells||{rounds:0,counts:[],recent:[]};
  const t={rounds:v.rounds+1,counts:[],recent:[]};
  for(let i=0;i<traps.length;i++){
   const [, , , ,read,n]=traps[i],used=+(read(b)>=n);
   t.counts[i]=(v.counts[i]||0)+used;
   t.recent[i]=round(((v.recent[i]||0)*.68+used*.32)*1000)/1000
  }
  r.tells=t
 }
 function trapInfo(b){
  const z=b.ambush;if(!z)return null;
  const [name,cond,effect,key,read,n]=traps[z.id],count=read(b),source=b.enemies[z.i];
  const cancelled=!source?.hp||source.skip||source.seal||source.summoned;
  return {name,cond,effect,key,count,n,source,z,cancelled:!!cancelled,active:!cancelled&&count>=n}
 }
 function prepare(r){
  const b=r.b,t=r.tells;b.ambush=null;
  if(r.hunt&&S.pursuit.trap(r))return;
  const tier=S.rank(r);
  if(!t?.rounds||tier<2||!b.hard||b.turn%2||tier===2&&b.turn>2||b.kind==='elite'&&(tier<5||tier<8&&b.turn>2))return;
  const source=S.alive(r).find(e=>S.foes[e.id].rank!=='寻常'&&!e.summoned&&!e.skip);
  if(!source)return;
  const scores=[];
  for(const [id] of traps.entries()){
   if(t.counts[id]<1||b.lastTrap===id)continue;
   const lifetime=t.counts[id]/t.rounds,recent=t.recent[id];
   const affinity=source.id%traps.length===id?.14:0;
   scores.push({id,score:lifetime*.38+recent*.62+affinity+(S.admiral?.ambush(r,id)||0)})
  }
  scores.sort((a,b)=>b.score-a.score);
  const best=scores[0];
  if(best&&best.score>=.18){
   const id=best.id;b.lastTrap=id;
   b.ambush={id,i:source.i,cases:t.counts[id],rounds:t.rounds};
   S.note(r,S.foes[source.id].name+'设伏 · '+traps[id][0]+'，当心'+traps[id][1]+'。')
  }
 }
 function resolve(r,queue,prevented){
  const b=r.b,z=trapInfo(b);if(!z)return;
  if(r.hp>0)S.admiral?.feedback(r,z.z.id,!!(z.active&&z.source.hp&&!prevented));
  if(!z.active||!z.source.hp||r.hp<=0||prevented){
   if(r.hp>0){
    r.stat.outread=(r.stat.outread||0)+1;
    S.note(r,'化解「'+z.name+'」 · '+(z.cancelled||prevented?'施策者被阻止':'改变了出牌节奏'))
   }
   return
  }
  switch(z.key){
   case 'guard':for(const e of S.alive(r))e.armor+=7;break;
   case 'support':b.link=max(0,b.link-2);z.source.armor+=5;break;
   case 'junk':case 'scar':b.dis.push({id:z.key==='junk'?193:194});break;
   case 'poison':queue.push(['poison',2]);break;
   case 'surge':z.source.ambushGain=2;z.source.str+=2;break;
   case 'ice':b.p.ice=min(2,b.p.ice+1);break;
   default:queue.push([z.key,1])
  }
  r.stat.snared=(r.stat.snared||0)+1;
  S.note(r,'中伏「'+z.name+'」 · '+z.effect)
 }
 S.commander={traps,monitor,trapInfo,prepare,resolve,observe,snapshot,enumerate,choose,plan,remember,displace,traits};
})(globalThis.ShanhaiLib);
