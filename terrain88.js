/* 山海地志 · 每个地块按世界坐标计算，存档、回溯、画幅变化均保持原位 */
window.terrain92=(()=>{
'use strict';
const names=`灯楼 醒狮鼓 凤檐 火药桶 牡丹坛
天柱 圣泉 王旗墙 日晷 蔷薇庭
铸炉 巨剑砧 棘铁墙 熔隙 炽炭池
钟塔 汽罐 铜管垒 齿轮盘 蓝焰机
石狮 古钟 朱墙 太极坛 金香炉
樱树 狐祠 竹篱 花吹雪 狐灯
垂柳 树屋 绿篱 荷池 四叶草
丹枫 鬼面 鸟居 枫径 幽火
伞菇 风车 荆棘 萤菇 毒沼
灯树 白鹿 苔墙 金蕊 蕨庭
冰柱 雪屋 冰墙 浮冰 雪莲
雪松 狼碑 木寨 兽夹 霜纹
珊瑚 珠贝 礁墙 海眼 海葵
灯塔 锚岩 沉船 潮池 涌泉
鲸骨 企鹅 鱼桶 海蜇 金沙滩
日碑 椰树 砂垒 流沙 仙人掌
星晶 月殿 星柱廊 紫门 星图
夜鸦 枯枝 铁栅 蛛网 烛台
盘龙 云松 玉栏 云阶 灵泉
妖塔 魔眼 骨墙 血印 暗涡
拉面塔 光猫 霓虹栅 光斑道 矢量板
天线楼 贩卖机 涂鸦箱 回路 激光网
反应堆 机械臂 离子盾 漏电池 护盾台
巡逻车 信号灯 路障 警示带 轮迹
水母塔 电子鲸 水族箱 等离子池 霓莲
飞艇 望远镜 机簧墙 风口 罗盘
雷塔 电容 雷云 雷痕 闪电纹
毒罐 烧瓶 书架 酸池 炼金阵
机巧猫 惊喜盒 发条车 机关夹 齿盘
井架 矿车 矿道 矿坑 晶簇
许愿树 玉兔 彩灯架 彩纸毯 铜钱纹
青花瓶 锦鲤泉 石桥 鲤池 莲叶
金凤 白鹤 云栏 凤巢 月华
金牛 战鼓 盾墙 箭丛 刀阵
月洞门 梅树 竹简 鸢尾 玉莲
黑曜塔 锁魂石 刃墙 影渊 血蔷薇
巫像 犄角 鬼门 魂阱 鬼烛
火山 炎龙 玄岩墙 熔涡 赤莲
蛙像 食人花 芦苇 瘴池 流萤
浮屠 孤舟 栈栏 涟漪 河灯`.split(/\s+/);
// 主景、辅景、点景、阵型与地块边长。每境五行图谱分别指定实体、地表与留白。
const layouts=[
 [0,30,20,'灯市长街',224,'23412 1.4.0 03240 2.1.2 44031'],
 [9,6,34,'鹿径花溪',237,'03.14 .21.4 40.32 1.04. 324.0'],
 [1,32,4,'王庭十字',216,'20212 14.30 4...3 03.41 21202'],
 [14,10,13,'鲸湾浮岛',245,'023.4 1..43 .41.0 2.01. 34.12'],
 [2,37,29,'铁城炉巷',225,'2.123 13.04 402.2 2.431 34.02'],
 [15,29,1,'沙海回廊',251,'12220 4.3.4 3.0.1 14.3. 03224'],
 [6,38,31,'曲水荷洲',232,'4.230 04.12 3.041 23.04 1.423'],
 [5,34,7,'樱庭双径',229,'02020 3.4.1 1.0.3 4.3.4 21212'],
 [33,2,11,'盾列缺口',222,'22.21 34.03 .140. 02.22 1.430'],
 [24,12,22,'霓光环礁',238,'043.1 21.43 3.0.4 14.32 0.413'],
 [17,21,35,'长街暗哨',220,'12.02 34.43 21.02 14.31 02.12'],
 [11,10,14,'霜牙斜谷',244,'0.341 20.34 120.4 4130. .4201'],
 [4,34,32,'钟殿方阵',227,'02120 4...3 1.0.1 3.4.3 02220'],
 [18,31,32,'云水栈道',239,'4.2.0 13.14 021.3 3.140 .4201'],
 [7,5,17,'枫林错阵',230,'01043 1.2.0 30.41 .120. 4.301'],
 [32,18,4,'天阶折返',221,'022.4 43.11 2.302 10.43 4.220'],
 [16,25,21,'悬月星轨',247,'..431 .0204 13.21 4020. 134..'],
 [38,6,8,'雨塘跳石',243,'3.403 .1.2. 43.14 0.2.3 314.0'],
 [28,3,22,'齿轮工坊',216,'21340 3.2.4 04.31 4.2.3 04312'],
 [21,17,20,'霓虹迷巷',218,'2.214 1.324 304.1 23.02 14.32'],
 [10,11,26,'雪岭垭口',246,'20031 43.10 ..4.. 01.34 13002'],
 [12,16,24,'镜环水道',239,'342.1 1.03. 24.14 .31.2 0.423'],
 [13,14,10,'港湾堤岸',231,'222.1 34.41 .1.03 4.022 10234'],
 [26,25,23,'高塔风洞',224,'10324 .2.31 40.03 13.2. 42301'],
 [31,18,39,'龙门三渡',232,'3.1.4 20202 .4.3. 12021 4.0.3'],
 [30,4,33,'金阙御道',228,'21012 4.3.4 0.4.0 1.3.1 22022'],
 [39,36,13,'幽渡残桥',235,'3.201 4..21 02.43 134.. 2.104'],
 [8,27,9,'萤火密径',221,'10.40 3.142 01.03 24.10 0.431'],
 [19,35,36,'魔眼禁环',227,'02321 14.40 3.1.3 04.41 12320'],
 [34,32,18,'鹤羽云阵',242,'0.4.1 .130. 24.32 1.0.4 32.21']
];
const effects=['挡弹','流风','缚足','灼阵','护体','缓弹','引玉'];
const tips=['阻挡敌弹和行走，己方攻击可以穿过','移动提速 28%','追兵移速降低 48%','红圈合拢时造成伤害','受到伤害降低 35%','敌弹减速 45%','扩大光玉拾取距离'];
const colors=['#ffdf99','#63faff','#99fa6a','#ff524e','#74ceff','#c8acff','#ffe273'];
const floor=[3,4,3,1,4,1,2,1,5,6,1,3,5,2,5,2,5,2,1,3,1,6,3,1,5,1,3,3,2,2,6,2,4,3,5,5,3,3,2,5];
const parts=Array.from({length:500},(_,id)=>{
 const k=id%5,f=Math.floor(id%200/5),g=Math.floor(id/200),base=id%200;
 const alt=(f*5+(g===2?100:f%2?-5:5)+200)%200;
 const other=alt+[2,0,1,4,3][k];
 const effect=k<3?0:g===0?(k===3?floor[f]:[6,4,3,1,4,5,1,3,3,1,4,5,2,1,6,6,4,6,6,2,1,3,4,1,6,6,1,4,1,6,6,1,4,1,4,3,4,6,6,1][f]):1+(floor[f]+k+g*2)%6;
 const name=g?names[base]+'·'+names[other]+(g===2?'阵':''):names[base];
 return {id,k,g,base,other,effect,name,span:k===2?(g?42:32):g?27:0,radius:k>=3?54+g*6:k===2?18:g?21:29}
});
const imgs=[],cache=new Map();
let layout,grid,cell,sid;
function texture(j){
 if(imgs[j])return imgs[j];
 const im=new Image();im.src='ink/atlas88-'+j+'.webp';imgs[j]=im;return im
}
function warm(o){texture(Math.floor(o.base/25));if(o.g)texture(Math.floor(o.other/25))}
function prepare(s){
 if(grid&&sid===s)return;
 sid=s;layout=layouts[s];cell=layout[4];grid=[];
 const mask=layout[5].replace(/ /g,'');
 for(let y=0;y<25;y++)for(let x=0;x<25;x++){
  const m=mask[(y%5)*5+x%5];
  const hash=((x*73856093)^(y*19349663)^(s*83492791))>>>0;
  const f=layout[(hash%10<5?0:hash%10<8?1:2)];
  const g=Math.floor(hash/101)%(f<20?3:2);
  const p=parts[f*5+Number(m)+g*200];
  if(p)warm(p);
  grid.push(p?{...p,dx:hash%21-10,dy:Math.floor(hash/31)%21-10}:null);
 }
}
const tile=(x,y)=>grid[(y%25+25)%25*25+(x%25+25)%25];
function probe(p,rad,resolve=false,steer=false){
 const i=Math.floor(p.x/cell),j=Math.floor(p.y/cell),o=tile(i,j);
 if(!o)return 0;
 let x=p.x-((i+.5)*cell+o.dx),y=p.y-((j+.5)*cell+o.dy);
 x-=Math.max(-o.span,Math.min(o.span,x));
 const R=o.radius+(o.effect?0:rad),d2=x*x+y*y;
 if(d2>=R*R)return 0;
 if(o.effect)return o.effect;
 if(resolve){
  const d=Math.sqrt(d2)||.001;
  if(!x&&!y)y=.001;
  const slide=steer?Math.min(5,(R-d)*.9):0;
  const side=(p.phase||0)<Math.PI?1:-1;
  p.x+=(x*(R-d)-slide*y*side)/d;p.y+=(y*(R-d)+slide*x*side)/d
 }
 return -1
}
function icon(c,id,x,y,size){
 const im=texture(Math.floor(id/25));if(!im?.naturalWidth)return false;
 const w=im.naturalWidth/5,h=im.naturalHeight/5;
 c.drawImage(im,Math.round(id%5*w),Math.round(Math.floor(id%25/5)*h),Math.floor(w),Math.floor(h),x-size/2,y-size/2,size,size);return true
}
function compose(c,o){
 const k=o.k,g=o.g,low=k>2;
 if(!g)return icon(c,o.base,0,low?0:k===2?-8:-18,low?113:k===2?116:96);
 if(low){
  icon(c,o.base,0,0,122);
  for(const a of g===2?[0,2.094,4.189]:[.55,3.69])icon(c,o.other,44*Math.cos(a),41*Math.sin(a),54);
 }else if(k===2){
  icon(c,o.base,0,-5,111);for(const s of [-1,1])icon(c,o.other,s*44,-15,g===1?57:67);
  if(g===2)icon(c,o.base,0,8,64)
 }else if(g===1){
  icon(c,o.other,-19,-6,83);icon(c,o.base,20,-14,79)
 }else{
  for(const s of [-1,1])icon(c,o.other,s*35,-7,56);
  icon(c,o.base,0,-23,93)
 }
 return !!imgs[Math.floor(o.other/25)].naturalWidth&&!!imgs[Math.floor(o.base/25)].naturalWidth
}
function stamp(c,o){
 let im=cache.get(o.id);
 if(!im){
  im=document.createElement('canvas');im.width=im.height=256;
  const a=im.getContext('2d');a.translate(128,128);a.scale(1.65,1.65);
  if(compose(a,o)){if(cache.size>=76)cache.delete(cache.keys().next().value);cache.set(o.id,im)}
 }
 if(!cache.has(o.id)){
  c.save();c.fillStyle='#14243c';c.strokeStyle=colors[o.effect];c.lineWidth=2;c.beginPath();c.roundRect(-28,-17,56,32,8);c.fill();c.stroke();c.fillStyle=colors[o.effect];c.textAlign='center';c.font='bold 13px '+window.WssLetter.face;c.fillText(names[o.base],0,3);c.restore();return
 }
 c.drawImage(im,-78,-78,156,156)
}
function draw(c,r,w,h){
 const t=r.t;
 for(let j=Math.floor((r.y-h/2-78)/cell);j<=Math.floor((r.y+h/2+78)/cell);j++)
 for(let i=Math.floor((r.x-w/2-78)/cell);i<=Math.floor((r.x+w/2+78)/cell);i++){
  const o=tile(i,j);if(!o)continue;
  const x=(i+.5)*cell+o.dx,y=(j+.5)*cell+o.dy,ef=o.effect;
  c.save();c.translate(x,y);c.lineWidth=2;
  c.beginPath();c.roundRect(-o.span-o.radius,-o.radius,2*(o.span+o.radius),2*o.radius,o.radius);
  c.fillStyle=ef?colors[ef]+'30':'#0b142d85';c.fill();c.strokeStyle=colors[ef]+(ef?'90':'68');c.stroke();
  c.globalAlpha=ef?.81:.96;stamp(c,o);
  if(ef){
   c.globalAlpha=1;c.rotate(t*.54);c.strokeStyle=colors[ef];
   for(let a=0;a<6.25;a+=Math.PI/2){c.beginPath();c.arc(0,0,o.radius,a,a+.58);c.stroke()}
   if(ef===3){c.lineWidth=3;c.beginPath();c.arc(0,0,o.radius*(1-t%3/3),0,Math.PI*2);c.stroke()}
   c.rotate(-t*.54);
   c.fillStyle='#08142be6';c.beginPath();c.roundRect(-20,26,40,19,7);c.fill();
   c.textAlign='center';c.font='bold 14px '+window.WssLetter.face;c.fillStyle=colors[ef];c.fillText(effects[ef],0,41)
  }
  c.restore()
 }
}
return {ready:(list)=>Promise.allSettled((list?[...new Set(list.flatMap(o=>o.g?[o.base,o.other]:[o.base]).map(x=>Math.floor(x/25)))].map(texture):imgs.filter(Boolean)).map(i=>i.decode())),prepare,parts,layouts,draw,probe,stamp,colors,effects,tips,block:(p,d)=>probe(p,d)<0,get grid(){return grid}};
})();
