
/* 两卷使用相同的开季战局和随机游标，合卷前禁止产生任何主档奖励。 */
(() => {
'use strict';
const R=ShanRule113, {sites}=ShanMap113;
const lines=[['绯火','首次攻城免军令'],['青策','首次建造或研究免军令']];
const tactics=[
 ['桃','休养','所选己城补 8 兵','起始拥有'],
 ['杀','奇袭','邻接我方的敌城减 6 兵，最低留 1 兵','起始拥有'],
 ['闪','移营','所选己城与最强的另一座己城互换驻军','化解一次裂隙'],
 ['南蛮入侵','袭边','相邻的所有敌城各减 5 兵','同一季两线都攻下新城'],
 ['无中生有','筹谋','军银、军粮各得 55','保留一条建造或研究至少两次的线'],
 ['五谷丰登','济民','所有己城补 3 兵，另得 30 粮','保留一条拥有至少两份通商和约的线'],
 ['顺手牵羊','劝降','支付 45 银收服邻接己方且兵力 ≤16 的中立城','从另一卷带回一城'],
 ['万箭齐发','破关','相邻敌城均减一级城防、损失四分之一驻军','任一剧本同时统领三座州都并合卷'],
 ['借刀杀人','驱虎','让有两座我方邻城的敌军半数倒戈至邻近己城','累计化解 5 道裂隙'],
 ['桃园结义','同袍','所选己城及相邻己城各补 10 兵，军令 +1','任一剧本定鼎九州']
];
const need=(c,msg)=>{if(!c)throw Error(msg)};
const delta=(a,b)=>R.ours(a).filter(t=>!R.held(b,t.id)).map(t=>t.id);
const freshLine=base=>({...structuredClone(base),gift:false,card:-1});
function split(base){
 const a=freshLine(base),b=freshLine(base);

 return {base,lines:[a,b],active:0};
}
function free(camp,kind){
 const s=camp.lines[camp.active];
 return !s.gift&&kind===camp.active;
}
function withGift(camp,kind,execute){
 const s=camp.lines[camp.active],use=free(camp,kind);
 if(use){s.orders++;s.gift=true}
 try{return execute()}catch(e){if(use){s.orders--;s.gift=false}throw e}
}
function legal(s,id){
 return s.cities[id].owner!==s.player&&!s.pacts[s.cities[id].owner];
}
function aim(s,id,i){
 const own=R.held(s,id),c=s.cities[id];
 const adj=sites[id].links, rivals=adj.filter(j=>legal(s,j)),friends=adj.filter(j=>R.held(s,j));
 if([1,6,8].includes(i)){
  if(!legal(s,id)||!friends.length)return '请先在地图上点选与我方接壤的敌城或中立城，盟城不可选';
  if(i===1&&c.troops<=1)return '目标城只剩一兵';
  if(i===6&&(c.owner!==-1||c.troops>16||s.silver<45))return '需要 45 银，目标须为驻军不超过 16 的中立城';
  if(i===8&&(friends.length<2||c.troops<2||friends.every(j=>s.cities[j].troops===99)))return '需两座相邻己城、驻军空位与至少 2 名敌兵';
 }else if(!own)return '请先选择一座己城';
 else if(i===0&&c.troops===99)return '该城兵力已满';
 else if(i===2&&R.ours(s).length<2)return '至少需要两座城';
 else if([3,7].includes(i)&&!rivals.length)return '所选城须与敌城或中立城相邻';
 return '';
}
function use(s,id,i,unlocked){
 need(s.card===-1,'每卷每季只能打出一张将牌');
 need(unlocked.includes(i)&&tactics[i],'尚未收录此牌');
 const reason=aim(s,id,i);need(!reason,reason);
 const c=s.cities[id],adj=sites[id].links,add=(j,n)=>s.cities[j].troops=Math.min(99,s.cities[j].troops+n);
 const rivals=adj.filter(j=>legal(s,j)),friends=adj.filter(j=>R.held(s,j));
 switch(i){
 case 0:add(id,8);break;
 case 1:c.troops=Math.max(1,c.troops-6);break;
 case 2:{
  const k=R.ours(s).filter(t=>t.id!==id).sort((a,b)=>s.cities[b.id].troops-s.cities[a.id].troops)[0].id;
  [s.cities[k].troops,c.troops]=[c.troops,s.cities[k].troops];break;
 }
 case 3:for(const j of rivals)s.cities[j].troops=Math.max(1,s.cities[j].troops-5);break;
 case 4:s.silver+=55;s.food+=55;break;
 case 5:for(const t of R.ours(s))add(t.id,3);s.food+=30;break;
 case 6:c.owner=s.player;c.joined=s.turn;s.silver-=45;s.focus=id;break;
 case 7:for(const j of rivals){const v=s.cities[j];v.wall=Math.max(0,v.wall-1);v.troops=Math.ceil(v.troops*.75)}break;
 case 8:{
  const j=friends.sort((a,b)=>s.cities[a].troops-s.cities[b].troops)[0];
  const n=Math.min(99-s.cities[j].troops,Math.floor(c.troops/2));c.troops-=n;add(j,n);break;
 }
 case 9:for(const j of [id,...friends])add(j,10);s.orders++;break;
 }
 s.silver=Math.min(99999,s.silver);s.food=Math.min(99999,s.food);s.card=i;s.log.unshift(R.date(s)+'　'+sites[id].name+' · '+tactics[i][0]);s.log.length=Math.min(60,s.log.length);
}
// 裂隙只随一次真实合卷结算；两卷中可分别派兵处理，也可选择放弃。
function forecast(camp,heroes){
 return camp.lines.map(line=>{
  const s=structuredClone(line);
  if(s.edict!=null&&camp.answer!=null)R.resolve(s,camp.answer);
  const news=R.next(s,heroes),notes=[];
  let seals=0;
  s.rifts=(s.rifts||[]).filter(r=>{
   if(!R.held(s,r.id)){notes.push(sites[r.id].name+'失守，裂隙消散');return false}
   if(s.turn<r.due)return true;
   const c=s.cities[r.id],name=sites[r.id].name;
   if(c.troops>=r.need){
    c.troops-=Math.floor(r.need/3);s.silver+=90;s.food+=60;seals++;
    notes.push(name+'镇守成功，获 90 银、60 粮');
   }else{
    c.owner=-1;c.troops=r.need-c.troops;notes.push(name+'未守住裂隙，转为中立');
   }
   return false;
  });
  if(!R.held(s,s.focus))s.focus=R.ours(s)[0]?.id??-1;
  s.orders=R.ours(s).length?ShanWorld113.income(s).orders:0;
  s.silver=Math.min(99999,s.silver);s.food=Math.min(99999,s.food);s.log.unshift(...notes);s.log=s.log.slice(0,60);
  return {s,news:notes.concat(news),seals,won:delta(line,camp.base)};
 });
}
// 可以带回一座新城，或者一项新研习的技术。不能把已经丢失的旧城再复制回来。
function echoes(camp,pair,index){
 const saved=pair[index].s,other=pair[1-index].s;
 if(!R.ours(saved).length||R.ours(saved).length===63)return [];
 const result=[];
 for(const j of pair[1-index].won){
  if(R.held(saved,j)||!R.held(other,j)||saved.pacts[saved.cities[j].owner])continue;
  result.push({label:'截取 · '+sites[j].name,id:j,need:22+Math.min(20,Math.floor(saved.turn/3)*2),city:true});
 }
 const focus=saved.focus;
 if(!saved.rifts.some(r=>r.id===focus)){
  other.tech.forEach((v,k)=>{
   if(v>saved.tech[k]&&v>camp.base.tech[k])result.push({label:R.tech[k][0]+' +1',id:focus,need:28,k});
  });
 }
 return result;
}
function bind(book,slot,keep,take,heroes,today){
 const camp=book.slots[slot];need(!camp.base.ended,"本卷已结束");const pair=forecast(camp,heroes);
 need(pair[keep],'无效史线');
 const {s,seals,news}=pair[keep],echo=echoes(camp,pair,keep)[take];
 const old=camp.base,newCards=[];
 if(take>=0){
  need(echo,'此项战果已经无效');
  const {id,need:force}=echo;
  if(echo.city){
   s.cities[id]={...pair[1-keep].s.cities[id],troops:Math.min(12,pair[1-keep].s.cities[id].troops)};
  }else s.tech[echo.k]++;
  s.rifts.push({id,need:force,due:s.turn+2});
  const msg=echo.label+'，'+sites[id].name+'两季后需 '+force+' 兵镇守';
  s.log.unshift(msg);news.unshift(msg);
 }
 const rebound=revenants(camp,s,camp.lines[1-keep],echo);
 news.unshift(...rebound);s.log.unshift(...rebound);
 book.seals=(book.seals||0)+seals;
 function unlock(i,ok){
  if(!ok||book.cards.includes(i))return;
  book.cards.push(i);newCards.push(tactics[i][0]);
 }
 unlock(2,book.seals>0);unlock(3,pair.every(p=>p.won.length>0));
 unlock(4,s.built-old.built>=2);unlock(5,camp.lines[keep].pacts.filter(x=>x>0).length>=2);
 unlock(6,echo?.city);unlock(7,R.caps(s)>=3);unlock(8,book.seals>=5);
 const award=R.awards(book,s,today,s.wins>old.wins);
 unlock(9,s.crowned);
 if(newCards.length)news.unshift('解锁将牌 · '+newCards.join('、'));
 s.log=s.log.slice(0,60);s.orders=R.ours(s).length?ShanWorld113.income(s).orders:0;
 s.ended=s.focus===-1||R.ours(s).length===63;
 if(s.ended)s.edict=null;
 finishRace(book,s,seals,award,news);
 if(!s.ended){
  const combo=pairEffect(camp,s);
  if(combo){news.unshift(combo);s.log=[combo,...s.log].slice(0,60)}
 }
 book.slots[slot]=split(s);
 return {news,newCards,award,crowned:!old.crowned&&s.crowned};
}

// 同周固定开局；记录的是本人最佳一局的八个季末快照，而不是排行榜。
function week(now=new Date()){
 const id=Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86400000+3)/7);
 const seed=1+((Math.imul(id,2654435761)>>>0)%2147483646);
 const player=id%9,scenario=Math.floor(id/3)%3;
 const start=new Date((id*7-3)*86400000);
 return {id,seed,player,scenario,label:(start.getUTCMonth()+1)+'月'+start.getUTCDate()+'日周局'};
}
function race(s,id){
 s.race={id,track:[],sealed:0};return split(s);
}
function points(s){
 if(!R.ours(s).length)return 0;
 return 100*R.ours(s).length+100*R.caps(s)+80*s.race.sealed+15*s.tech.reduce((a,b)=>a+b,0)+50*s.pacts.filter(x=>x>0).length;
}
function finishRace(book,s,seals,award,news){
 const a=s.race;if(!a)return;
 a.sealed+=seals;
 const score=points(s);
 a.track.push({score,land:R.ours(s).length,caps:R.caps(s)});
 if(s.turn<=8&&!s.ended)return;
 s.ended=true;s.edict=null;
 const records=book.records||(book.records={});
 if(!records[a.id]||records[a.id].score<score){
  records[a.id]={track:a.track,score};
  news.unshift('八季定局 · 刷新个人纪录');
 }
 const key='race-'+a.id;
 if(score>=1400&&!book.medals[key]){
  book.medals[key]=true;award.gold+=300;award.rep+=60;award.pick+=1;award.titles.push('八季定局');
 }
}
// 周局中另一条史线的落败敌军会带着记忆归来。可选择截取该城，承担裂隙。
function revenants(camp,s,other,echo){
 if(!s.race)return [];
 const notes=[];
 for(const id of delta(other,camp.base)){
  if(R.held(s,id)||id===echo?.id)continue;
  const c=s.cities[id];
  c.wall=Math.min(3,c.wall+1);c.troops=Math.min(99,c.troops+8);
  notes.push(sites[id].name+'异军回潮，驻军 +8、城防 +1（不超过上限）');
 }
 return notes;
}
// 相同点数牌不能共鸣。配搭分成三类，改变守隙、机动与城防。
function pairBonus(camp){
 const [x,y]=camp.lines.map(v=>v.card);
 if(x<0||y<0||x===y)return null;
 const attack=i=>[1,3,7,8].includes(i);
 if(attack(x)&&attack(y))return ['双锋','所有接壤敌城减 3 兵'];
 if(attack(x)!==attack(y))return ['奇正','下季两卷各多 1 令'];
 return ['固本','裂隙所需驻军降低 6，最低 10'];
}
function pairEffect(camp,s){
 const bonus=pairBonus(camp);
 if(!bonus||!R.ours(s).length)return '';
 if(bonus[0]==='奇正')s.orders++;
 else if(bonus[0]==='固本'){
  for(const r of s.rifts)r.need=Math.max(10,r.need-6);
 }else{
  for(const t of sites)if(legal(s,t.id)&&t.links.some(j=>R.held(s,j))){
   const c=s.cities[t.id];c.troops=Math.max(1,c.troops-3);
  }
 }
 return bonus.join(' · ');
}

globalThis.ShanTime113={week,race,points,pairBonus,lines,tactics,split,free,withGift,aim,use,forecast,echoes,bind};
})();

