/* 山海劫 · 千相异禀
 * 每种异禀是一个唯一的双效果组合，条目和编号见 omen-roll.js。
 * 敌人只看场上公开信息。玩家收轮时锁定条件，存活到交接时才觉醒。
 * 与玩家牌堆、掉落、敌人出招使用不同的随机分支。所有可变值只写入该敌人的标量字段。
 */
'use strict';
(function(S){
// 条件、可行应对、公开场面判定。动作均在本轮内统计，不检查牌名或未抽出的卡。
const tests=[
 ['第 2 轮或之后','首轮集中输出，第二轮可用封招压住。',b=>b.turn>=2],
 ['第 3 轮或之后','前两轮是安全窗口，优先解决它。',b=>b.turn>=3],
 ['当前为奇数轮','奇数轮先封招，偶数轮放心展开。',b=>b.turn%2===1],
 ['当前为偶数轮','在偶数轮到来前集火，或留一张封招。',b=>b.turn%2===0],
 ['当前涨潮','本轮结束前主动退潮。',b=>b.high],
 ['当前退潮','本轮结束前主动涨潮。',b=>!b.high],
 ['你打出至少 2 张锋牌','第二张锋可改寄潮，或改用毒与机巧。',b=>b.types.锋>=2],
 ['你打出至少 2 张御牌','用一次高甲或虚弱替代第二张御。',b=>b.types.御>=2],
 ['你打出至少 2 张术牌','将第二张术寄往下一轮。',b=>b.types.术>=2],
 ['你打出至少 4 张牌','前三张安全，在第四张前判断能否击破。',b=>b.played>=4],
 ['你只打出 2 张牌或更少','打出第三张牌，低耗辅助也计数。',b=>b.played<=2],
 ['你打出过零费牌','优先打有原始费用的牌，临时折扣不算零费。',b=>b.freeCount>0],
 ['你打出原费至少 2 的锋牌','改用轻击或持续伤害。',b=>b.heavy],
 ['你动用过双星支援','留住默契，等能击破时再交支援。',b=>b.help],
 ['你发动过船令','看清船印，第三印尽量留作击破。',b=>b.signals>0],
 ['你额外抽过牌','常规起手安全，本轮少用过牌效果。',b=>b.extra>0],
 ['你焚去过牌','本轮先用可循环的牌。',b=>b.burns>0],
 ['你打出过锋、御、术三种牌','将其中一种寄潮或留到下轮。',b=>b.types.锋&&b.types.御&&b.types.术],
 ['你没有打出锋牌','哪怕一次轻击也能阻止。',b=>!b.types.锋],
 ['你没有打出御牌','打一张御牌即可拦下。',b=>!b.types.御],
 ['你没有打出术牌','补一张低费术牌。',b=>!b.types.术],
 ['你还剩至少 1 气','把余气用于防守或寄潮。',b=>b.qi>=1],
 ['你耗尽了气','留下一气可压住它。',b=>b.qi===0],
 ['你有至少 9 点护甲','避免溢出护甲，改用虚弱、闪避。',b=>b.p.armor>=9],
 ['你没有护甲','护甲留 1 点也有效。',b=>!b.p.armor],
 ['你积了至少 3 默契','在收轮前发动一次支援。',b=>b.link>=3],
 ['你刚好留着两枚船印','补齐第三枚，或用耗印牌。',b=>b.combo.length===2],
 ['你身上有毒、虚弱或破绽','收轮前净化自身，或借力反制。',b=>b.p.poison+b.p.weak+b.p.open>0],
 ['本轮已损失生命','避免自伤和撞反刺，用甲接住伤害。',b=>b.hurt>0],
 ['本轮已造成至少 16 点伤害','分批输出，或越过门槛直接击破。',(b,e,r)=>r.stat.damage-b.damageAtStart>=16],
 ['它的生命不高于一半','把越过半血的攻击与收尾连在一轮。',(b,e)=>2*e.hp<=e.max],
 ['它的生命还高于一半','收轮前把它打入半血。',(b,e)=>2*e.hp>e.max],
 ['它仍有护甲','剥掉最后一层甲再收轮。',(b,e)=>e.armor>0],
 ['它已没有护甲','留意破甲时机，留甲时可穿甲。',(b,e)=>!e.armor],
 ['它带有星痕或中毒','及时引爆星痕、抽毒，或改用直伤。',(b,e)=>e.mark+e.poison>0],
 ['它带有虚弱或破绽','不要过早挂上减益，留到斩杀轮。',(b,e)=>e.weak+e.open>0],
 ['它没有毒、星痕、虚弱或破绽','给它施加任一对应减益。',(b,e)=>!(e.mark+e.poison+e.weak+e.open)],
 ['它是场上最后一名敌人','群战时优先解决，单挑时可封招。',(b,me)=>!b.enemies.some(x=>x!==me&&x.hp>0)],
 ['你本轮花费至少 3 气','尽量利用低费牌与减费。',b=>b.spent>=3],
 ['本轮你没有额外抽牌','常规起手不算，再抽一张即可。',b=>!b.extra]
];
const add=(e,n)=>{e.armor+=n};
const mend=(e,n)=>{const k=Math.min(e.max-e.hp,n);e.hp+=k;return n-k};
const surge=(e,n)=>{e.str+=n;e.omenMight=(e.omenMight||0)+n};
const thorn=e=>{e.thorns++;e.omenNeedle=(e.omenNeedle||0)+1};
const weakest=r=>S.alive(r).reduce((a,b)=>a.hp*b.max<=b.hp*a.max?a:b);
const team=(r,fn)=>{for(const x of S.alive(r))fn(x)};
const cleanse=e=>{e.weak=e.open=e.poison=e.mark=0};
const caveat='每敌每轮最多觉醒一种，每种每战一次。收轮看条件，行动后仍存活才生效。封招、中止行动或拨针改招可阻止本轮觉醒。';
// 名称词首、词尾、效果描述、威胁级别、结算。单次负面照常受你的净障抵消。
const gifts=[
 ['玄岩','重铠','获得 5 甲',0,(e)=>add(e,5)],
 ['古木','生息','生命上限和当前生命各加 3',0,(e)=>{e.max+=3;e.hp+=3}],
 ['甘泉','回春','回复 5 生命，溢出转护甲',0,(e)=>add(e,mend(e,5))],
 ['荆棘','刺衣','下轮反刺加 1',1,(e)=>thorn(e)],
 ['虎啸','战意','本战力量加 1',2,(e)=>e.str++],
 ['琉璃','净障','获得 1 层净障，抵挡一次负面',0,(e)=>e.ward++],
 ['霁月','洗尘','清除毒、破绽、虚弱和星痕，获得 2 甲',1,(e)=>{cleanse(e);add(e,2)}],
 ['碧蝎','毒吻','给你 2 层毒',2,(e,r,h)=>h.debuff(r,'poison',2)],
 ['昏鸦','衰羽','使你虚弱 1 轮',1,(e,r,h)=>h.debuff(r,'weak',1)],
 ['裂帛','露隙','给你破绽 1 轮',2,(e,r,h)=>h.debuff(r,'open',1)],
 ['寒江','凝锋','你的下一张锋牌多耗 1 气',2,(e,r,h)=>h.debuff(r,'ice',1)],
 ['赤砂','余烬','往你的弃牌堆放 1 张烧痕',1,(e,r,h)=>h.junk(r,194,1)],
 ['沉舟','锈锚','往你的弃牌堆放 1 张朽锚',1,(e,r,h)=>h.junk(r,193,1)],
 ['迷雾','遮目','使你下轮少抽 1 张',2,(e,r,h)=>h.debuff(r,'strain',1)],
 ['连山','城垒','敌方全体获得 2 甲',0,(e,r)=>team(r,x=>add(x,2))],
 ['青囊','疗伤','敌方血量比例最低者回复 4，溢出转甲',0,(e,r)=>{const a=weakest(r);add(a,mend(a,4))}],
 ['孤狼','奋起','敌方血量比例最低者下轮力量加 2',1,(e,r)=>surge(weakest(r),2)],
 ['长生','还魂','之后 3 次收轮各回复 2 生命',1,e=>e.omenRegen=(e.omenRegen||0)+3],
 ['素莲','庇佑','敌方全体清除虚弱和破绽，获得 1 甲',0,(e,r)=>team(r,x=>{x.weak=x.open=0;add(x,1)})],
 ['惊雷','蓄电','下次攻击每击多 2 点基础伤害',1,e=>e.spark=(e.spark||0)+2],
 ['夜枭','窃印','抹去最后一枚船印，没有船印则获 3 甲',1,(e,r)=>{if(r.b.combo.length)r.b.combo.pop();else add(e,3)}],
 ['暗流','汲力','夺走 1 默契换 4 甲，默契不足只得 2 甲',1,(e,r)=>{if(r.b.link){r.b.link--;add(e,4)}else add(e,2)}],
 ['擂鼓','振军','敌方全体下轮力量加 1',2,(e,r)=>team(r,x=>surge(x,1))],
 ['灵蛇','换鳞','消去自身至多 3 层毒，每层换 2 甲，另得 2 甲',0,e=>{const n=Math.min(3,e.poison);e.poison-=n;add(e,2+2*n)}],
 ['落星','碎芒','清空自身星痕，回复 2 生命，每层星痕再回 1',0,e=>{mend(e,2+e.mark);e.mark=0}],
 ['海岳','守势','从下轮起连续 2 轮各得 3 甲',1,e=>{add(e,3);e.omenShell=(e.omenShell||0)+1}],
 ['百炼','硬骨','生命在半数以下得 7 甲，否则得 3 甲',0,e=>add(e,e.hp*2<e.max?7:3)],
 ['苍鹰','凌空','涨潮时得 1 净障，退潮时得 4 甲',0,(e,r)=>{if(r.b.high)e.ward++;else add(e,4)}],
 ['流火','浴焰','每有一名存活敌人回复 2 生命，溢出转甲',0,(e,r)=>add(e,mend(e,S.alive(r).length*2))],
 ['月蚀','伏兵','往你的弃牌堆放 1 张瘴气',1,(e,r,h)=>h.junk(r,195,1)]
];

// 反应类异禀在下一个玩家回合监视一次。出牌完毕才响应，不偷改已经预告的攻击数字。
const replies=[
 ['影卫','截刃','你打出锋牌后，它获得 4 甲',0,(b,t)=>t==='锋',e=>add(e,4)],
 ['墨盾','拦江','你打出御牌后，它获得 5 甲',0,(b,t)=>t==='御',e=>add(e,5)],
 ['禁咒','回响','你打出术牌后，它获得 1 层净障',0,(b,t)=>t==='术',e=>e.ward++],
 ['血鸢','饮血','你打出第 2 张锋牌后，它回复 5 生命',0,(b,t)=>t==='锋'&&b.types.锋===2,e=>mend(e,5)],
 ['兽王','振鬣','你打出第 3 张牌后，敌方全体获得 2 甲',0,b=>b.played===3,(e,r)=>team(r,x=>add(x,2))],
 ['匿锋','折光','你打出原费为 0 的牌后，它获得 5 甲',0,b=>b.freeCount>0,e=>add(e,5)],
 ['蟹钳','碎镜','你打出原费至少 2 的锋牌后，它清除四种减益并得 1 甲',1,b=>b.heavy,e=>{cleanse(e);add(e,1)}],
 ['藤棘','倒钩','你发出船令后，它本轮反刺加 1',1,b=>b.signals>0,e=>thorn(e)],
 ['鲲鹏','展翅','你额外抽牌并结算一张牌后，它获得 4 甲',0,b=>b.extra>0,e=>add(e,4)],
 ['冥灯','烛影','你焚去牌后，它回复 5 生命，溢出转甲',0,b=>b.burns>0,e=>add(e,mend(e,5))],
 ['弄潮','高浪','涨潮时你出牌后，它获得 4 甲',0,b=>b.high,e=>add(e,4)],
 ['沙洲','露礁','退潮时你出牌后，它获得 1 净障',0,b=>!b.high,e=>e.ward++],
 ['空城','伏甲','你耗尽气后，它回复 4 生命',0,b=>!b.qi,e=>mend(e,4)],
 ['沉钟','鸣沙','你出牌后仍有至少 2 气时，它获得 3 甲',0,b=>b.qi>=2,e=>add(e,3)],
 ['逐风','逐电','你本轮花满 3 气后，它获得 1 净障',0,b=>b.spent>=3,e=>e.ward++],
 ['玉璧','照影','你有至少 6 甲时，它获得你护甲的一半，至多 6',1,b=>b.p.armor>=6,(e,r)=>add(e,Math.min(6,Math.floor(r.b.p.armor/2)))],
 ['斜阳','孤照','你没有甲时，它回复 3 生命并得 1 甲',0,b=>!b.p.armor,e=>{mend(e,3);add(e,1)}],
 ['鸣蝉','脱壳','它有毒或星痕时，消去各 2 层，获得 2 甲',1,(b,t,e)=>e.poison+e.mark>0,e=>{e.poison=Math.max(0,e.poison-2);e.mark=Math.max(0,e.mark-2);add(e,2)}],
 ['烛龙','护心','它生命不高于一半时，立即获得 6 甲',0,(b,t,e)=>e.hp*2<=e.max,e=>add(e,6)],
 ['旗海','列阵','你使用支援又出牌后，它获得 4 甲与 1 净障',1,b=>b.help,e=>{add(e,4);e.ward++}]
];
const effects=gifts.concat(replies);
const names=['守','险','凶','劫','绝'];
const stormRange=[
 [35,100,100],[52,100,116],[70,115,132],[86,130,152],[100,150,180],
 [119,170,200],[140,193,228],[165,219,260],[200,250,302],[230,300,360]
];
const range=[[230,300,360],[245,318,380],[260,335,400],[280,354,420],[300,375,440],
 [320,397,465],[340,420,490],[360,445,515],[380,470,540],[400,500,575]];
const stormPressure=[1,1,1,2,2,2,3,3,4,4],pressure=range.map(()=>4);
const chance=(d,k,legacy=false)=>(legacy?stormRange:range)[d][k==='boss'?2:k==='elite'?1:0];
function explain(d,legacy=false){
 const odds=k=>{const q=chance(d,k,legacy),n=Math.floor(q/100),p=q%100;return (n?n+' 种':'')+(p?(n?'，另有 ':'')+p+'% 概率'+(n?'再得':'获得')+' 1 种':'')};
 return '普通敌人'+odds('battle')+'。精英'+odds('elite')+'。首领'+odds('boss')+'。'
}
// 图号、地点、阶数和席位相同即得相同结果；阶数影响池子上限及名额。
function load(rows){
 const catalog=rows.map(([name,t,a,c],id)=>{
  const p=effects[a],q=effects[c],test=tests[t],grade=p[3]+q[3];
  const words=i=>i<gifts.length?effects[i][2]:'下轮出牌后，限一次，'+effects[i][2];
  return {id,name,t,a,c,grade,rank:names[grade],when:test[0],hint:test[1],first:words(a),second:words(c)}
 });
 const pools=stormPressure.map(limit=>catalog.filter(x=>x.grade<=limit));
 function roll(r,id,i=0,node=r.node){
  if(r.storm!==1)return [];
  const d=r.diff,rank=S.foes[id].rank,k=rank==='首领'?'boss':rank==='精英'?'elite':'battle';
  const cr=S.branch(node?.seed??r.seed,1613+id,31*i+503*r.act+17*r.sea);
  const pct=chance(d,k,!r.gale),n=Math.floor(pct/100)+ +(S.int(cr,100)<pct%100);
  const out=[],used=new Set();
  for(let j=0;j<n;j++){
   // 先抽一项，若与该怪已有触发条件或招式重复，再从下一项起顺序找。
   const pool=pools[r.gale?9:d],start=S.int(cr,pool.length);
   for(let k=0;k<pool.length;k++){
    const v=pool[(start+k)%pool.length];
    if(used.has(100+v.t)||used.has(v.a)||used.has(v.c))continue;
    out.push(v.id);used.add(100+v.t);used.add(v.a);used.add(v.c);break
   }
  }
  return out
 }
 function assign(r,e){
  const ids=roll(r,e.id,e.i);
  if(!ids.length)return;
  e.omens=ids;e.awake=0;
  if(r.seen)for(const id of ids)S.track(r.seen.omens??=[],id)
 }
 function prevented(e){return e.skip||e.summoned||e.seal||e.omenStep!==e.step}
 function pending(r,e){
  if(!e.omens||!e.hp||prevented(e))return -1;
  for(let i=0;i<e.omens.length;i++){
   const d=catalog[e.omens[i]];
   if(!(e.awake&(1<<i))&&tests[d.t][2](r.b,e,r))return i
  }
  return -1
 }
 function states(r,e){
  if(!e.omens)return [];
  const at=pending(r,e);
  return e.omens.map((id,i)=>{
   const d=catalog[id],done=!!(e.awake&(1<<i)),met=!!tests[d.t][2](r.b,e,r);
   const state=done?'已觉醒':at===i?'本轮将觉醒':prevented(e)?'本轮已封':met?'下轮再判':'未满足';
   return {d,state,done,active:at===i}
  })
 }
 function read(b,e){
  const out=[];
  if(e.omenRegen)out.push(['再生',e.omenRegen+' 轮','每轮交接时回复 2 生命。']);
  if(e.omenShell)out.push(['连甲',e.omenShell+' 轮','接下来每次轮换再得 3 甲。']);
  if(e.reply)for(let i=0;i<replies.length;i++)if(e.reply&(1<<i))out.push([replies[i][1],'本轮一次','每次出牌后检查。'+replies[i][2]+'。']);
  return out
 }
 function react(r,t,h){
  for(const e of r.b.enemies){
   if(!e.hp||!e.reply||e.seal||e.skip)continue;
   for(let i=0;i<replies.length;i++){
    const z=replies[i];
    if(!(e.reply&(1<<i))||!z[4](r.b,t,e))continue;
    e.reply&=~(1<<i);z[5](e,r);
    h.fx(r,'word',e.i,z[1]);
    S.note(r,S.foes[e.id].name+' · '+z[1]+'，'+z[2]+'。')
   }
  }
 }
 function close(r){
  // 锁住候选。行动改变血量、潮汐和招式序号不会倒过来改判。
  for(const e of r.b.enemies){
   if(e.omens&&e.hp)e.due=pending(r,e);
   if(e.reply)e.reply=0
  }
 }
 function open(r){
  for(const e of r.b.enemies)if(e.omens)e.omenStep=e.step
 }
 function expire(e){
  if(e.omenMight){e.str-=e.omenMight;e.omenMight=0}
  if(e.omenNeedle){e.thorns=Math.max(0,e.thorns-e.omenNeedle);e.omenNeedle=0}
  if(e.omenRegen){mend(e,2);e.omenRegen--}
  if(e.omenShell){add(e,3);e.omenShell--}
 }
 function grant(r,e,id,h){
  const d=catalog[id];
  for(const n of [d.a,d.c]){
   if(n<gifts.length)gifts[n][4](e,r,h);
   else e.reply=(e.reply||0)|(1<<(n-gifts.length))
  }
 }
 function resolve(r,h){
  const team=S.alive(r);
  for(const e of team)expire(e);
  for(const e of team){
   if(!(e.due>=0)||!r.hp||!e.hp)continue;
   const i=e.due,id=e.omens[i],d=catalog[id];
   e.awake|=1<<i;e.due=-1;
   grant(r,e,id,h);h.fx(r,'word',e.i,d.name);
   S.note(r,S.foes[e.id].name+'觉醒「'+d.name+'」 · '+d.first+'。'+d.second+'。')
  }
 }
 S.omens={roll,assign,pending,states,read,react,close,open,resolve,grant,tests,effects,catalog,caveat,chance,explain,pressure,range,gifts,replies}
}
S.bindOmens=load
})(globalThis.ShanhaiLib);
