/* 万史山河 · 玩家军政。所有命令仅修改待提交的战册副本，结算与战册由宿主一次写入。 */
(() => {
'use strict';
const M=ShanMap113, {sites,nations}=M;
const scenarios=[
 ['九州初定','九国各据三城。先取无主之地，联商积粮，再图中原。','ink821'],
 ['孤城崛起','独守州都，八方强敌各据四城。带精兵突出重围。','bg_ev_expedition'],
 ['群雄割据','六十三城各有其主。邻国结盟互保，突破合围。','bg_ev_war']
];
const ranks=['休养','逐鹿','霸业'], posts=['统帅','军师','太守'];
const tech=[
 ['水利','粮食产量每级 +15%'],['商道','城税每级 +15%'],['军府','每季多 1 道令'],
 ['兵法','出征战力每级 +6%'],['守御','守城战力每级 +8%'],['军屯','有营城池每季多补 1 兵']
];
const buildings={
 farm:['农田','每季产粮 +6'], market:['市集','每季税银 +5'],camp:['兵营','每季补兵 +1'],wall:['城垣','守城战力 +12%']
};
const milestones=[
 ['初战告捷','赢下首场攻城',s=>s.wins>=1,100,20,0,1],
 ['百业初兴','建造或研究共 5 次',s=>s.built>=5,150,30,1,0],
 ['一州之主','同时控制同一州的七城',s=>nations.some((_,i)=>s.cities.slice(7*i,7*i+7).every(c=>c.owner===s.player)),240,50,1,2],
 ['坐镇三都','同时控制三座州都',s=>caps(s)>=3,400,75,2,2],
 ['威震四方','同时控制二十一城',s=>ours(s).length>=21,560,90,2,4],
 ['定鼎九州','同时控制六座州都与三十二城',s=>s.crowned,1000,180,3,5],
 ['山河一统','同时控制全部六十三城',s=>ours(s).length===63,2000,320,6,10]
];
// 一季最多一次借调，不换取可以直接提现的货币。
const supplies=[
 ['调运辎重','军银 +80，军粮 +80',50,0],
 ['点将驰援','所选城驻军 +18，军令 +1',0,1]
];
const events=[
 ['粮船搁浅','商船卡在浅滩，趁涨潮拆船，还是连船带货一起打捞？','拆船换银',55,0,'雇人捞粮',-30,130],
 ['关外来骑','一支流骑带着家眷叩关，愿以战马换口粮。','养马备战',0,-36,14,'开市易马',60,0],
 ['驿道雪阻','北方驿站积雪没膝，百姓愿意领路。','绕行采买',0,65,'重开古道',-35,0,0,2],
 ['故城遗策','旧库里有一批竹简，抄完兵书正好开春。','招收书吏',-40,0,0,2,'拓印出售',55,0],
 ['江心夜火','烽燧一亮，渡头的渔民已经自发结队。','编练水师',0,0,9,'保住渔获',0,85],
 ['朔风南下','边市送来草原最后一批牛羊。','犒赏三军',-25,0,14,'留作军粮',0,70],
 ['古堰失修','若让水车日夜不停，能多收一季。','买木修堰',-45,160,'先守水口',0,0,7],
 ['九州商旅','商队愿换一面通关的令旗。','收取关税',85,0,'让出驿道',0,36,0,1],
 ['流民入城','山路上来了一群携家带口的木匠。','屯田安置',0,75,'编入工营',0,-28,9,1],
 ['星落古渡','陨铁坠入浅水，铁匠提议为军中铸一批新器。','铸兵器',-25,0,12,'售与商旅',65,0],
 ['飞骑传檄','三百里之外，大队商旅正等待你派人护送。','取道官驿',70,0,'征用快马',0,-30,0,2],
 ['丰年大集','城中文会与秋市撞在同一天。','开仓收粮',0,95,'延请贤士',0,0,0,1]
];
// 行文中省略的尾项补零，供界面预览与执行共用。
function options(index){
 const row=events[index], cut=row.findIndex((x,i)=>i>2&&typeof x==='string');
 return [row.slice(2,cut),row.slice(cut)].map(([label,silver=0,food=0,troops=0,orders=0])=>({label,silver,food,troops,orders}));
}
const ours=s=>sites.filter(t=>s.cities[t.id].owner===s.player);
const caps=s=>ours(s).filter(t=>t.id%7===0).length;
const held=(s,id)=>s.cities[id]?.owner===s.player;
const front=(s,id)=>sites[id].links.some(j=>!held(s,j));
const date=s=>Math.ceil(s.turn/4)+' 年 · '+'春夏秋冬'[(s.turn-1)%4];
const log=(s,msg)=>{s.log.unshift(date(s)+'　'+msg);s.log.length=Math.min(s.log.length,60)};
const clamp=(x,hi=99999)=>Math.max(0,Math.min(hi,x));
function need(ok,msg){if(!ok)throw Error(msg)}
function role(h){
 const kind=h?.a;
 if(['scholar','strategist','poet','literati','scientist','reformer','diplomat'].includes(kind))return '军师';
 if(['general','warrior'].includes(kind))return '守将';
 if(['monarch','titan','explorer'].includes(kind))return '都督';
 return '猛将';
}
function power(h,post){
 if(!h)return 0;
 const fit=[['猛将','都督'],['军师'],['守将','都督']][post].includes(role(h));
 return Math.min(12,3+Math.floor((h.hp||4)/2)+(fit?4:0));
}
function officer(s,i,heroes){return heroes.get(s.officers[i])}
function bonuses(s,heroes){
 const [a,b,c]=posts.map((_,i)=>power(officer(s,i,heroes),i));
 return {attack:a+6*s.tech[3],discount:b*2+(s.player===3?15:0),stipend:c*2};
}
function income(s,heroes){
 const v=ShanWorld113.income(s), {stipend}=bonuses(s,heroes);
 return {...v,silver:v.silver+stipend,stipend};
}
function fresh(player,scenario,difficulty,seed,heroes){
 need(nations[player]&&scenarios[scenario]&&ranks[difficulty],'请先选择剧本与势力');
 const s=ShanWorld113.create(player,scenario,difficulty,seed);
 const officers=[],pool=[...heroes.values()];
 for(let i=0;i<3;i++){
  const best=pool.filter(h=>!officers.includes(h.id)).sort((a,b)=>power(b,i)-power(a,i))[0];
  officers.push(best?.id||0);
 }
 return Object.assign(s,{officers,wins:0,built:0,focus:player*7,crowned:false,supplied:0,
  edict:null,battle:null,guide:true,entropy:seed%events.length});
}
function cost(s,key,heroes,id=s.focus){
 if(typeof key==='number')return {silver:Math.ceil([90,155,250][s.tech[key]]*(100-bonuses(s,heroes).discount)/100),food:0};
 if(key==='levy')return {silver:35,food:22};
 return {silver:[40,65,100][s.cities[id][key]],food:0};
}
function pay(s,silver,food,orders=1){
 need(s.orders>=orders,'本季军令已用尽，请推进一季');
 need(s.silver>=silver,'军银不足');need(s.food>=food,'军粮不足');
 s.silver-=silver;s.food-=food;s.orders-=orders;
}
function develop(s,id,key,heroes){
 need(held(s,id),'只能经营我方城池');
 const c=s.cities[id], research=typeof key==='number',levy=key==='levy';
 need(levy?c.troops<99:research?s.tech[key]<3:Object.hasOwn(buildings,key)&&c[key]<3,'已达上限');
 const {silver,food}=cost(s,key,heroes,id);
 pay(s,silver,food);
 let desc;
 if(levy){
  const n=Math.min(s.player===7?15:12,99-c.troops);c.troops+=n;desc='招募 '+n+' 兵';
 }else{
  s.built++;
  if(research)desc='研习'+tech[key][0]+'至 '+(++s.tech[key])+' 级';
  else desc='扩建'+buildings[key][0]+'至 '+(++c[key])+' 级';
 }
 log(s,(research?'':sites[id].name+' · ')+desc);return desc;
}
function exchange(s,i){
 need(nations[i]&&i!==s.player&&!s.pacts[i]&&s.cities.some(c=>c.owner===i),'暂不能缔约');
 const quote=ShanWorld113.relations(s,i);
 pay(s,quote.price,0);s.pacts[i]=4;
 s.offers=(s.offers||[]).filter(o=>o.nation!==i);
 log(s,'与'+nations[i].name+'通商停战四季，支付 '+quote.price+' 银');
}
function assign(s,i,hid,heroes){
 need(posts[i]&&heroes.has(hid),'该武将当前无法出仕');
 const old=s.officers.indexOf(hid);
 if(old!==-1)s.officers[old]=s.officers[i];
 s.officers[i]=hid;log(s,'拜'+heroes.get(hid).n+'为'+posts[i]);
}
// 从己方城池经连通的驿道调兵，能一令直达前线。出兵进攻只能走邻接边。
function routes(s,id){
 if(!held(s,id))return [];
 const at={[id]:0},q=[id];
 for(const k of q)for(const j of sites[k].links){
  if(!held(s,j)||j in at)continue;
  at[j]=at[k]+1;q.push(j);
 }
 return q.slice(1).map(j=>({id:j,steps:at[j]}));
}
function targets(s,id,attack){
 if(!held(s,id))return [];
 if(attack&&s.cities[id].joined===s.turn)return [];
 return attack?sites[id].links.filter(j=>!held(s,j)&&!s.pacts[s.cities[j].owner]):
  routes(s,id).filter(t=>s.cities[t.id].troops<99).map(t=>t.id);
}
function march(s,id,j,n){
 const attack=!held(s,j),hops=attack?1:routes(s,id).find(k=>k.id===j)?.steps;
 return {attack,hops,max:Math.min(s.cities[id].troops-1,attack?99:99-s.cities[j].troops),
  rate:attack ? .65 : (s.player===0 ? .06 : .11)*hops,
  food:Math.ceil(n*(attack ? .65 : (s.player===0 ? .06 : .11)*hops))};
}
function move(s,id,j,n,heroes,portrait){
 const {attack,max,food}=march(s,id,j,n);
 need(!attack||s.cities[id].joined!==s.turn,'新城需整备一季，仍可调兵增援');
 need(targets(s,id,attack).includes(j),'驿道未通或双方已停战');
 need(Number.isInteger(n)&&n>0&&n<=max,'请至少留一兵守城');
 pay(s,0,food);s.cities[id].troops-=n;s.focus=id;
 const city=sites[j].name,b=s.cities[j];
 if(!attack){
  b.troops+=n;log(s,sites[id].name+'增援'+city+' '+n+' 兵');s.focus=j;return;
 }
 const h=officer(s,0,heroes);
 const spec={city,from:sites[id].name,terrain:sites[j].terrain,attacker:nations[s.player].name,
  defender:nations[b.owner]?.name||'守军',general:h?.n||'乡勇校尉',role:role(h),portrait:portrait(h),
  troops:n,enemy:b.troops,wall:b.wall,support:ShanWorld113.support(s,j),bonus:bonuses(s,heroes).attack,
  seed:1+((s.seed>>>0)+s.turn*517+j*3689+s.orders*71)%2147483646};
 s.battle={from:id,to:j,data:ShanBattle113.start(spec)};
}
function fight(s,choice){
 const b=s.battle;
 need(b,'没有正在进行的战斗');
 b.data=choice==='auto'?ShanBattle113.auto(b.data):ShanBattle113.play(b.data,choice);
 if(!b.data.result)return null;
 const {win,left,enemy}=b.data.result,c=s.cities[b.to],defeated=nations[c.owner]?.name;
 if(win){
  c.owner=s.player;c.joined=s.turn;c.troops=left;c.wall=Math.max(0,c.wall-1);s.focus=b.to;s.wins++;
 }else{
  c.troops=enemy;s.cities[b.from].troops+=left;s.focus=b.from;
 }
 const text=(win?'攻克':'未克')+sites[b.to].name+'，我军余 '+left+' 兵，守军余 '+enemy+' 兵';
 s.battle=null;log(s,text);
 if(win&&defeated&&!s.cities.some(k=>nations[k.owner]?.name===defeated))log(s,defeated+'已覆灭');
 return {win,text};
}
function next(s,heroes){
 need(!s.battle&&s.edict===null,'请先处理当季军务');
 const {stipend}=bonuses(s,heroes);
 const report=ShanWorld113.advance(s,stipend);
 if(!held(s,s.focus))s.focus=ours(s).sort((a,b)=>s.cities[b.id].troops-s.cities[a.id].troops)[0]?.id??-1;
 if(s.focus>=0&&s.turn%2===0)s.edict=(s.entropy+(s.turn/2-1)*5)%events.length;
 return report;
}
function resolve(s,i){
 const v=options(s.edict)[i],c=s.cities[s.focus];
 need(v&&s.silver+v.silver>=0&&s.food+v.food>=0,'军资不足，改用另一策');
 s.silver=clamp(s.silver+v.silver);s.food=clamp(s.food+v.food);s.orders+=v.orders;
 c.troops=clamp(c.troops+v.troops,99);
 log(s,events[s.edict][0]+' · '+v.label);s.edict=null;
}
function support(s,id,i){
 need(i===0||i===1,'未选择军需');
 need(s.supplied!==s.turn,'本季已调运过军需');
 need(held(s,id),'请选取一座己方城池');
 if(i===0){s.silver=clamp(s.silver+80);s.food=clamp(s.food+80)}
 else{s.orders++;s.cities[id].troops=clamp(s.cities[id].troops+18,99)}
 s.supplied=s.turn;log(s,sites[id].name+' · '+supplies[i][0]);
}
// 首达奖励随主档保存，覆盖战役槽也不能重领。每日奖在三个剧本间共用。
function awards(book,s,today,win){
 const grant={gold:0,rep:0,pick:0,swap:0,titles:[]};
 if(!s.crowned&&ours(s).length>=32&&caps(s)>=6)s.crowned=true;
 if(book.daily?.day!==today)book.daily={day:today,count:0};
 if(win&&book.daily.count<3){
  book.daily.count++;grant.gold+=40;grant.rep+=8;grant.titles.push('今日攻城 '+book.daily.count+'/3');
 }
 milestones.forEach(([title,_,check,gold,rep,pick,swap],i)=>{
  const key=s.scenario+'-'+i;
  if(book.medals[key]||!check(s))return;
  book.medals[key]=today;grant.gold+=gold;grant.rep+=rep;grant.pick+=pick;grant.swap+=swap;grant.titles.push(title);
 });
 return grant;
}
globalThis.ShanRule113={scenarios,ranks,posts,tech,buildings,milestones,supplies,events,options,ours,caps,held,front,date,role,power,
 officer,bonuses,income,fresh,cost,develop,exchange,assign,routes,targets,march,move,fight,next,resolve,support,awards};
})();
