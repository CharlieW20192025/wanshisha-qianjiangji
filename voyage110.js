/* 山河行旅。渲染和按钮不决定胜负。棋谱只记航道与收帆指令，恢复时逐手重演。 */
(function(scope){
'use strict';
const ports=[
 ['函谷关','关河初照','送第一封羽书穿过晨雾，关门会在日落前开启。',44],
 ['未央宫','汉水归舟','宫门已点起引航灯，追上载着锦书的使船。',45],
 ['赤壁渡','横江借风','火光映红了江面。沿着灯标，护送粮船离开战场。',46],
 ['长安城','上元灯市','万家灯火沿河铺开。赶在鼓声停歇前，把花灯送往西市。',47],
 ['汴水桥','汴河春晓','虹桥下船来船往，替画师找回散落水面的画卷。',48],
 ['午门','雪霁宫阙','雪水初融，载着第一批春茶的官船即将入城。',49],
 ['雅典港','白帆听潮','海风吹散云层。神殿下的商队在等一船橄榄油。',50],
 ['圣堂','古堡钟声','循着钟声驶过石桥，修道院的信使就在彼岸。',51],
 ['远洋港','千帆落日','潮水正退。跟上远航的船队，赶在退潮前驶出港湾。',52],
 ['北站','暮色汽笛','钟塔鸣响，沿河赶上最后一班列车。',53],
 ['双城桥','流金水道','穿过齿轮投下的阴影，把晶石送到桥的另一侧。',55],
 ['初生林','花雨澄心','水面尽是落英，顺着漂来的花灯去寻林中渡口。',56],
 ['不朽堡','烬河夜渡','趁着夜色穿过河谷，把急报交到守关人手里。',57],
 ['秘银城','银瀑长歌','在瀑布的轰鸣声中，护送白石船队驶入内港。',58],
 ['青莲渡','一舟明月','诗人已在亭中等候。采几盏流灯，为他照亮水路。',62],
 ['临安','烟雨江南','细雨落在乌篷上。绕过石桥，赴一场久违的茶会。',63]
];
const winds=[
 ['春汛','遇绿洲可修复 1 点船体，满血时补 1 面帆。'],
 ['东风','每第 3 段有横流，靠右岸时留意向左的回流。'],
 ['礁林','暗礁成对出现。可以升帆跨两道，避开礁群。'],
 ['潮眼','漩涡会损伤 2 点船体，必要时下锚稳船。'],
 ['洄澜','每第 3 段横流密集，绿洲还能多补 1 枚锚。'],
 ['灯河','金灯和河灯一样计入目标，拾起金灯还可得 1 面帆。']
];
const perks=[
 ['铁甲','出发时船体 +1','hull'],['云帆','出发时风帆 +1','sail'],
 ['引灯','出发时河灯 +1','lamp'],['定锚','出发时船锚 +1','anchor']
];
const tiles={
 '.':['静水','平安通过'],'*':['河灯','河灯 +1'],'+':['绿洲','修船，满血补帆'],
 '!':['暗礁','船体 −1'],'#':['漩涡','船体 −2'],'L':['左流','移至左侧水道'],'R':['右流','移至右侧水道'],
 'o':['金灯','河灯 +1，风帆 +1'],'s':['风帆','风帆 +1']
};
function dice(seed){
 let x=(seed^0x73da93b1)>>>0;
 return n=>{x=(Math.imul(1664525,x)+1013904223)>>>0;return Math.floor(x/4294967296*n)}
}
function makeRoute(day){
 const j=Math.floor(Date.parse(day+'T12:00:00Z')/86400000),r=dice(j*1531+11);
 const land=((j*7)%16+16)%16;
 const eventKind=[0,2,3,4,5,6,7,8,10,11][r(10)],eventId=eventKind*96+land*6+1+r(4);
 const k=['poker','trial','crane','ink','star','tide','chase','relay','main'][j%9];
 const a=r(2),b=r(2);
 return {day,land,seed:j+100000,legs:[
  [{hall:'festival',mode:eventId,perk:a},{hall:'arcade',mode:1+r(1000),perk:1-a}],
  [{hall:'sky',mode:1+r(10000),perk:2+b},{hall:k,mode:null,perk:3-b}]
 ]}
}
const dirs=['一','二','三','四','五'];
function trip(seed,cargo=[]){
 const wind=seed%6,len=8+(Math.floor(seed/6)%3),rand=dice(seed+601);
 const deck=Array.from({length:len},(_,y)=>{
  const row=['.','.','.','.','.'],order=[0,1,2,3,4];
  const get=()=>order.splice(rand(order.length),1)[0];
  if((y+1)%4!==0||y===len-1)row[get()]=wind===5&&y%3===1?'o':'*';
  const eddy=wind===3&&y>0||y>=4&&rand(4)===0;
  row[get()]=eddy?'#':'!';
  if(wind===2||y%4===3||y&&rand(4)===0)row[get()]='!';
  if(order.length>1&&(y%4===2||rand(5)===1))row[get()]=rand(4)?'+':'s';
  const cross=(wind===4||wind===1)&&y%3===2;
  const n=cross?order.length:rand(2);
  for(let z=0;z<n;z++){const x=get();row[x]=x===4?'L':!x||wind===1||rand(2)?'R':'L'}
  return row.join('')
 });
 // The standard route is calibrated without any equipment. Added gear can only broaden the legal choices.
 const base={lane:2,hp:3,max:3,sail:1,anchor:1,lights:0,y:0,hits:0};
 const board={deck,wind,seed,len,base};
 const max=potential(board);
 board.goal=Math.max(2,max-1);
 if(cargo.includes(0)){base.hp++;base.max++}
 if(cargo.includes(1))base.sail++;
 if(cargo.includes(2))base.lights++;
 if(cargo.includes(3))base.anchor++;
 return board
}
function step(b,s,move){
 if(!Number.isInteger(move)||move<0||move>9||s.hp<=0||s.y>=b.len)return null;
 const x=move%5,d=Math.abs(x-s.lane),anchor=move>=5,c=b.deck[s.y][x];
 if(d>2||d===2&&!s.sail||anchor&&(!s.anchor||!'!#LR'.includes(c)))return null;
 const m={...s,y:s.y+1,lane:x},effect=[];
 if(d===2){m.sail--;effect.push('升帆')}
 if(anchor){m.anchor--;effect.push('下锚避开'+tiles[c][0])}
 else switch(c){
  case '!':case '#':{const loss=c==='!'?1:2;m.hp-=loss;m.hits+=loss;effect.push('船体 −'+loss);break}
  case '*':case 'o':m.lights++;if(c==='o')m.sail++;effect.push(tiles[c][1]);break;
  case '+':if(m.hp<m.max){m.hp++;effect.push('船体 +1')}else{m.sail++;effect.push('风帆 +1')}
   if(b.wind===4){m.anchor++;effect.push('船锚 +1')}break;
  case 's':m.sail++;effect.push('风帆 +1');break;
  case 'L':case 'R':m.lane+=c==='L'?-1:1;effect.push('横流推至第'+dirs[m.lane]+'道');break;
  default:effect.push('平安通过')
 }
 m.note=effect.join(' · ');
 return m
}
// A no-damage route for the basic boat. Dominance by (lane, hull, sails, anchors) keeps this search small on a phone.
// For an identical resource state only the largest light count matters.
function potential(b){
 let states=[b.base];
 for(let y=0;y<b.len;y++){
  const m=new Map();
  for(const s of states)for(let x=0;x<5;x++){
   const c=b.deck[y][x],cost=c==='#'?2:c==='!'?1:0;
   const d=Math.abs(x-s.lane);if(d>2||d===2&&!s.sail)continue;
   for(let z=0;z<=(s.anchor&&'!#LR'.includes(c)?1:0);z++){
    const lane=z?x:x+(c==='R'?1:c==='L'?-1:0);
    let hp=s.hp-(z?0:cost),sail=s.sail-(d===2?1:0),anchor=s.anchor-z;
    if(hp<s.hp)continue; // 三星基准必须有无伤解
    if(c==='s'||c==='o')sail++;
    if(c==='+'){if(hp<3)hp++;else sail++;if(b.wind===4)anchor++}
    const lights=s.lights+(c==='*'||c==='o'?1:0);
    const k=lane+5*(hp+4*(sail+16*anchor));
    if(!m.has(k)||lights>m.get(k).lights)m.set(k,{lane,hp,anchor,sail,lights})
   }
  }
  states=m.values()
 }
 let max=0;for(const s of states)max=Math.max(max,s.lights);
 return max
}
function result(b,s){
 const end=s.hp<=0||s.y===b.len,won=end&&s.hp>0&&s.lights>=b.goal;
 const stars=won?1+Number(s.lights>b.goal)+Number(!s.hits):0;
 return {end,won,stars}
}
function replay(b,moves){
 let s=b.base;
 if(!Array.isArray(moves)||moves.length>b.len)return null;
 for(const x of moves){s=step(b,s,x);if(!s)return null}
 return {...s,...result(b,s)}
}
const api={trip,step,replay,makeRoute,ports,perks,winds,tiles,dirs};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else scope.Voyage110=Object.freeze(api)
})(globalThis);

