/* 十六渡 · 一封迟到的信 | 关卡、周历与纯回合规则。回放只用章号、出发选项和动作序列。 */
(function(scope){
'use strict';
const ports=['函谷关','未央宫','赤壁渡','长安城','汴水桥','午门','雅典港','圣堂','远洋港','北站','双城桥','初生林','不朽堡','秘银城','青莲渡','临安'];
const pos=[[12,82],[27,62],[25,45],[23,29],[54,46],[13,13],[54,15],[74,9],[84,41],[91,32],[81,51],[70,28],[89,8],[94,23],[72,69],[85,82]];
const acts=['雁书','雪轮','逆刻','潮门'],paint=['pass','tiger','midnight','storm'];
const tools=[
 ['踏风靴','可额外飞跃两次，跨过中间一格。','wind'],
 ['铜鳞甲','两层护甲，每层抵消一次受击。','hull'],
 ['停云针','可定住巡守与机关两次，同时走一步或等待。','clock'],
 ['油纸灯','截止时间延长三步，出发时带一层护甲。','lamp']
];
// S 出发，E 城门，# 山石，g 竹丛，m 信卷，b 纸舟，l 灯，k 晶钥，x 锁，o 传送，C 车，X 车位，? 宝箱，~ 潮汐，= 危桥。
const chapters=[
 {title:'雁封出关',map:['..g..#E','.###...','..m..g.','.#...#.','...#.?g','S.g#...'],limit:16,
  units:[['guard','D3 E3','LR']],
  aim:'取回桥上的信卷，赶在封关前抵达城门。',
  rule:'先看红格。巡守每步换向，竹丛可以避开攻击。脚下的等待可以让追兵先动。',
  scene:'引航人阿汀从江里捞起一只金纸船。拆开一看，信上写的竟是她家十六年前的旧址。',
  lines:['阿汀','师傅，您造的传信舟，怎么还在水里打转？','乔师傅','南门要封了。先替我把桥上那封捡回来，我路上告诉你。'],
  choice:[['抢过索桥',0,'你抢在吊桥收起前抓住了他的手。'],['替师傅挡箭',1,'甲片上多了两道白痕，信纸一角都没湿。']],
  found:'信里只有一句家常话，叫在城里读书的儿子多带件衣裳。落款已是十六年前。',stamp:'关牒'},
 {title:'不落款的灯',map:['l..#.gE','.#.x..#','.?g#...','..k..#.','.##..gl','S...#..'],limit:21,
  units:[['bow','D6','U_LR'],['guard','F3 F2','LD']],
  aim:'拾起晶钥，点亮东西两盏灯，再从宫门离开。',
  rule:'青色晶钥解除朱锁。弩手沿直线射击，山石会挡箭。此后每一章都可按「指路」看下一步。',
  scene:'宵禁的宫城里，一座空信房还在给无人认领的信盖戳。铜臂机械地落下，又抬起。',
  lines:['掌灯人','灯灭了，水驿便算无人。无论里头等了多少人。','阿汀','我去把它们点起来。谁守西灯？'],
  choice:[['请掌灯人争取时间',3,'旧更鼓连响三下，替水驿多留了一刻。'],['借师傅的停云针',2,'铜臂在半空停了下来，你看清了信上的水印。']],
  found:'两盏灯照出同一枚印。十六处驿站的退信，都流向赤壁渡。',stamp:'双灯'},
 {title:'火里的家书',map:['#..b..E','..~#.#.','g.~g...','.#.~#..','b.~..?.','S.#..g.'],limit:18,
  units:[['bow','G4','L_UL'],['guard','E2 E3','DL']],
  aim:'收起两艘金纸舟，穿过潮线，送到上游城门。',
  rule:'潮格隔一拍涨水一次。明亮的红浪会造成伤害，等潮或飞跃都能避开。',
  scene:'烧过的江堤上，几百只纸船挤在铁索下。江对岸，一个老兵提着鞋站在水里。',
  lines:['老兵','若见一只折歪了的，那是我娘折的。她的拇指伸不直。','乔师傅','我的机槽只认边角齐的船。十六年前，我怎就没想到呢。'],
  choice:[['乘风追舟',0,'你用靴尖挑回一只歪歪扭扭的小船。'],['涉水寻舟',1,'你从泡涨的纸背，摸出一针针补好的鞋样。']],
  found:'老人穿上按鞋样新做的鞋，笑得像个孩子。他把一张长安夜市的请帖送给你。',stamp:'江索'},
 {title:'上元灯次',map:['...l.gE','.g...#.','l.#.#..','..g...l','.#..?g.','S..#...'],order:[1,0,2],limit:23,
  units:[['bow','C6','UR_U'],['guard','E2 D2','LD']],
  aim:'依次点亮标号一、二、三的灯，再到城门见工匠。',
  rule:'走过非当前灯位不会点亮它。最后一灯亮起后，全部弩手停火。',
  scene:'夜市上，乔师傅打开红漆匣，里面躺着一只走得飞快的星盘。卖灯的都叫他乔疯子。',
  lines:['乔师傅','灯火是这张水驿图的针脚。按旧时辰点，才找得回去路。','阿汀','从前我只见你修钟。你究竟造过什么？'],
  choice:[['照旧谱点灯',3,'油纸灯照亮了图上被涂去的第一条支流。'],['把更鼓停在子时',2,'星盘在寂静中一连弹开了十六道小门。']],
  found:'锁住退信的机房埋在冰下。乔师傅合上匣子，说这趟他亲自去。',stamp:'星盘'},
 {title:'桥上空车',map:['..g...E','.#..g..','..C.X..','.#.#.#.','S.g...?', '...#...'],limit:15,
  units:[['bow','F1','D_LD'],['guard','C6 B6','RU']],
  aim:'从左侧把木车推入蓝色车位，再去桥头城门。',
  rule:'走向相邻的车就能推一格。木车只走平地，不能拉回，也不能用飞跃推动。入位后会锁定。',
  scene:'汴水桥头横着一辆旧驿车。车底藏了两件小蓑衣，叠得一丝不乱。',
  lines:['摆渡人','旧水驿关了，城里连送信的马也散了。车就借给二位吧。','阿汀','那我们带上你这一路没送出去的信。'],
  choice:[['从桥脚绕行',0,'一过桥，空车便装满了剪好的信笺。'],['顶着箭雨推车',1,'你在车沿上刻下一道记号，记下第一个愿意回来的人。']],
  found:'车轴里藏着冰城的通行钥匙。结冰的齿痕很新，还有人住在城里。',stamp:'驿轮'},
 {title:'冰下虎符',map:['.?...xE','.#.=.#.','k..#...','..=.g.k','.#..#..','S..g...'],limit:19,
  units:[['tiger','E2 E3 E4 E3','LDLU'],['guard','B3 B4','UD']],
  aim:'取齐两颗晶钥，解除冰城闸锁，抵达城门。',
  rule:'两颗晶钥能让机关虎停机。虎爪扫前方三格与侧翼。薄冰上有裂纹，离开后无法再次落脚。',
  scene:'冰封的铜虎低下头，眼睛里映出乔师傅腰间的旧徽记。它仍守着离城那天接到的命令。',
  lines:['乔师傅','金甲，认不认得我了？','阿汀','别过去。它的弦还绷着。让我试试星盘。'],
  choice:[['用停云针松弦',2,'机关虎在你脚边趴下。脚掌下压着一小堆没化的雪。'],['以铜甲引开虎爪',1,'它隔着甲闻了闻你手里的匣子，收起了爪。']],
  found:'虎腹的铜筒里还卡着一封旧令。末尾盖着乔师傅自己的指印。',stamp:'铜虎'},
 {title:'两岸潮门',map:['..#..mE','.o#.#..','g.#.?~.','..#.~..','b.#..o.','S.#g...'],limit:16,
  units:[['bow','G5','LU_U'],['guard','B4 B3','RU']],
  aim:'收拢纸舟和信卷，穿过青色潮门到达港口。',
  rule:'停在潮门上会瞬间抵达另一扇门。预警、受伤和拾取都按最后落点判定。',
  scene:'大理石柱下有两扇一模一样的水门。相隔半座海的船，只消一眨眼就从一扇到了另一扇。',
  lines:['译员','这些异乡的船为什么都找你？','阿汀','因为想家的人会把纸折成同一个样子。'],
  choice:[['借顺风走捷径',0,'海风把旧令吹开，露出背后密密的航线。'],['请译员逐字辨认',3,'你认出了十六种写法的同一句话，盼平安。']],
  found:'旧令要求水门保全主航道。下令的那一夜，支流里还有整整一船人。',stamp:'海门'},
 {title:'钟楼倒影',map:['l.#.?.E','..=.##.','.##.g..','..k..#l','.g#.=..','S..x...'],limit:23,
  units:[['bow','B1','DL_D'],['tiger','D3 D2 D3 D4','LDDU']],
  aim:'断开虎符，点亮两盏灯，在钟楼合闸前离开。',
  rule:'晶钥能解除机关虎，点亮全部灯可以终止弩击。鸣钟前后要留意危桥能否回头。',
  scene:'钟楼的墙上拓着一道长长的水线。水线下，有人用小刀划了十六只歪船。',
  lines:['乔师傅','那年我只顾抢救城里的大钟。闸一关，潮水便拐进了南边的河。','阿汀','南边……那是我家。'],
  choice:[['帮他把钟停下',2,'你们第一次听清了钟楼下的水声。'],['先护住两岸的灯',1,'灯亮后，水线上方又浮现了一排小字。']],
  found:'墙上写道，南岸的孩子已被送到远洋港。阿汀认得母亲的字。',stamp:'钟影'},


 {title:'漂来的名册',map:['.m..#gE','.#g.#..','..~..m.','#.=.#..','b..g.~?','S#...#.'],limit:22,
  units:[['bow','G4','LUL_'],['guard','D1 D2 D3 D2','DRUL']],
  aim:'在两处仓库取回名册，再带上纸舟赶到出口。',
  rule:'仓库必须亲自经过。潮水会同时拍上两道栈桥，巡守换位前，空心方标示他将占据的地方。',
  scene:'港外是一片白帆。清点当年获救者的名册上，阿汀的小名后头添了一只蓝鸟。',
  lines:['水手','你娘给每个走失的孩子都画了记号，好叫各家认领。','阿汀','她自己呢？'],
  choice:[['登桅寻船',0,'桅顶的鸟一路飞向北站，又折回来等你。'],['逐张核对名册',3,'余下的名册都由一位名叫柳素的女工带去了北站。']],
  found:'柳素。阿汀已经许多年没听人叫过这个名字。',stamp:'白帆'},
 {title:'错过的末班车',map:['...m.#E','.##..g.','g...#..','.C..X..','.....?g','S#..~..'],limit:21,
  units:[['bow','C1','DRDL'],['guard','F3 G3','DL']],
  aim:'把旧驿车推上站台，带着工单离开。',
  rule:'车轮只能在平地或车位上落下，推车时你的落脚处才会受击。站台边的枪尖每一步都在换向。',
  scene:'末班车已经开走。灯下的值夜人交出一张工单，换掉大钟最后一枚齿的人，正是柳素。',
  lines:['乔师傅','她想把钟拨回封闸那天。我说机器办不到。','阿汀','所以她才来问你，能不能把没寄出去的信重新发一次。'],
  choice:[['停住钟摆',2,'你听见金属里藏着的裂声。'],['顶着巡逻推上站台',1,'车底碰落了小半截断齿。']],
  found:'工单上写着双城桥的编号。断裂的齿轮要到总钟楼才能配齐。',stamp:'车票'},
 {title:'缺了一齿',map:['k..#.oE','.##.g#.','g..=...','..#.##.','.?o..#k','S.#....'],limit:22,
  units:[['bow','B4','RU_L'],['tiger','G3 F3 E3 F3','DLLU']],
  aim:'收回两段晶齿，借潮门抄近路，回到钟楼门口。',
  rule:'两处晶齿分居桥的两端。潮门不消耗额外步数，桥中央的裂纹只容一次通行。',
  scene:'船坞的钟在午夜忽然往回走了一格。乔师傅看着手心的断齿，摘下眼镜，第一次哭了。',
  lines:['乔师傅','你娘修好了送信的轮子。是我怕认这笔账，十六年不敢让它转。','阿汀','剩下这一齿，咱们一起装。'],
  choice:[['一起校准机芯',2,'两只沾满机油的手终于把轮齿扣在了一起。'],['先把信送出去',0,'第一只纸船过桥时，钟声正好又响了一下。']],
  found:'钟楼里不是回声。有人从初生林的另一个水门敲了回来。',stamp:'断齿'},
 {title:'林中的回音',map:['..m.g.E','.g#..#.','...#lb.','##g..~#','.?..#g.','S.l..g.'],order:true,limit:23,
  units:[['guard','B3 C3 B3 A3','RLDU'],['bow','F6','UL_U'],['bow','E2','DLUR']],
  aim:'依次重燃两盏灯，取下树上的信卷与金舟，去见守林人。',
  rule:'竹丛能掩护落点。两盏灯亮后弩手停火，草间的巡守仍会来回走动。',
  scene:'翠鸟停在树洞口，脚上系着一枚磨平的玉扣。林中一位上了年纪的女人，把耳朵贴在铜管上。',
  lines:['柳素','别出声，我等一声回信。','阿汀','娘，信到了。'],
  choice:[['从林冠越过',0,'翠鸟认出你的脚步声，向林子里叫了两声。'],['在竹丛中等她转身',3,'她转身时把灯举得很高，像从前在门口等你。']],
  found:'母亲守了十六年的水门在漏。上游的沉信堆满了河床，洪峰已经逼近。',stamp:'玉扣'},
 {title:'熔城逆水',map:['l..~#kE','.#=.#..','..g.~..','....gx.','g~.?.#l','S.#....'],limit:25,
  units:[['tiger','D3 D2 D3 D4','LDRU'],['bow','F6','ULUL'],['guard','A3 B3','DR']],
  aim:'用晶钥解除虎令，重燃两盏堤灯，赶到火山闸口。',
  rule:'这一段的涨潮提前一拍。竹丛能藏身，挡不住潮水。虎令解除后，机关虎会撤离。',
  scene:'熔城的堤坝被水推得发抖。水里腾起一条青龙，鳞片全是未曾打开的信。',
  lines:['柳素','它不是要淹城。它只是在找回家的河。','乔师傅','把虎令给我。金甲，这回换你来拉闸。'],
  choice:[['披甲稳住绞盘',1,'铜鳞和虎爪一同扣住锁链，火星从齿缝里炸开。'],['停针错开洪峰',2,'十六座钟短暂地停了一拍，给两岸挪出一口气。']],
  found:'闸门升起半尺，信却还流不出去。另一侧的冰墙封着秘银城。',stamp:'龙鳞',early:1},
 {title:'银城裂隙',map:['...#l.E','.o===#.','k.#..g.','..?##..','.g..=ok','S.#l...'],limit:27,
  units:[['bow','C1','RDLU'],['tiger','F3 E3 D3 E3','ULDR'],['guard','F4 G4','RU']],
  aim:'穿过环形水门，取齐两枚冰核，点亮两盏灯后开城。',
  rule:'碎冰会在离开时塌陷。传送可以绕过大片裂隙，也可以用飞跃跨过一块失去的落点。',
  scene:'冰里的光一闪一灭。柳素把手贴上去说，有人正在另一侧敲冰。',
  lines:['柳素','把灯都举起来，让他们看见我们的影子。','阿汀','师傅，别把那枚断齿丢了。它还可以作凿子。'],
  choice:[['借风渡冰',0,'你把断齿送到最高的冰棱上。'],['给敲冰的人留灯',3,'穿过冰壁的第一线光十分微弱，随后是成片灯火。']],
  found:'冰墙里面的人已用小船搭起浮桥。第一封信顺着桥洞，飘向青莲渡。',stamp:'冰烛'},
 {title:'灯尽有时',map:['.l.#..E','.#..~l.','..g#...','l.=..?g','.#.#...','S..g.l.'],order:[2,0,1,3],limit:30,
  units:[['guard','C3 C2','DR'],['bow','A5','RUDR'],['bow','F1','DL_D']],
  aim:'沿着灯号依次点亮四座引航灯，再折返渡口。',
  rule:'错序的灯会等你回来。最后一盏灯吸收弩击，涨潮和巡守仍在。留一次飞跃可少走回头路。',
  scene:'水退到台阶下，长长的堤上却只剩四个人。四盏灯一明，河面就多出一道可以渡水的光。',
  lines:['乔师傅','我这双手，还能做一件补救的事吗？','阿汀','把收信人的名字一个个读出来。别再拿号码代替。'],
  choice:[['借针延长灯火',2,'每一声名字都从对岸得到了回答。'],['沿堤传灯',3,'一盏灯交到另一双手里，灯火竟没有尽头。']],
  found:'最后一个信封的收信人是乔师傅。寄信时间，正是他关闭水闸那天。',stamp:'荷灯'},
 {title:'寄往今天',map:['.k..#lE','.#.o..#','m..g...','##=.#..','l.?b.~k','S#.o~..'],limit:30,
  units:[['tiger','F3 E3 D3 E3','LLUR'],['bow','D1','DR_D'],['guard','B3 C3','LD']],
  aim:'取信卷、纸舟和两颗晶钥，点亮双灯，将最后一封信交到城门。',
  rule:'灯火制弩、晶钥制虎。所有物件都要送达，收信时间由你决定。守住体力，带回宝箱可获三星。',
  scene:'临安的小桥下，金色纸舟像一条银河。信封上没有一句责备，只有一张折船的图。',
  lines:['乔师傅','这封信晚了十六年。你说，还该拆吗？','阿汀','收信的人还在，就还来得及。'],
  choice:[['递上未拆的信',1,'他戴上眼镜，在桥边拆开了信。'],['把信重新折成舟',0,'纸船绕了小半圈，停在他伸出的掌心。']],
  found:'「若是水退了，请替我做些能装歪船的机槽。」柳素看着他笑，十六年前就该如此。',stamp:'归舟'}
];


const W=7,H=6,M=W*H,axis='URDL',walk=[-W,1,W,-1,0];
const ix=(x,y)=>x>=0&&x<W&&y>=0&&y<H?x+W*y:-1;
const col=i=>i%W,row=i=>Math.floor(i/W),coord=i=>'ABCDEFG'[col(i)]+(row(i)+1);
function to(i,d){return ix(col(i)+[0,1,0,-1,0][d],row(i)+[-1,0,1,0,0][d])}
const jumps=Array.from({length:M},(_,i)=>walk.map((_,d)=>to(i,d)));
const next=(i,d)=>i<0?-1:jumps[i][d];
const weekKey=day=>Math.floor((Date.parse(day+'T12:00:00Z')/86400000+3)/7);
const rotate=(x,n)=>(x%n+n)%n;
const skies=['晨雾','暮雪','回波','星火'];
function weekly(day){
 const key=weekKey(day),variant=1+rotate(Math.floor(key/4)+key,3);
 const first=rotate(key*5,16),d=rotate(Math.floor(key/16),4);
 return {key,start:new Date((key*7-3)*86400000).toISOString().slice(0,10),set:[first,(first+4+d)%16,(first+9+d)%16],variant,phase:1+rotate(key,3),label:skies[rotate(key,4)]}
}
function build(id,pick=0,opt={}){
 if(!Number.isInteger(id)||id<0||id>=16||![0,1].includes(pick))throw Error('未知渡口或出发选项');
 const c=chapters[id],ability=c.choice[pick][1],cells=Array(M),mirror=opt.mirror|0;
 const flat=c.map.join(''),map=i=>ix(mirror&1?W-1-col(i):col(i),mirror&2?H-1-row(i):row(i));
 const direction=k=>k==='_'?-1:axis.indexOf(!mirror?k:['','ULDR','DRUL','DLUR'][mirror][axis.indexOf(k)]);
 const goals=[],cracks=[],gates=[],lock=[],hazard=[],lanterns=[],offset=opt.phase|0,slot=Array(M).fill(0),bit=Array(M).fill(0);
 let required=0,letters=0,lamps=0,keys=0,chest=0,cart=-1;
 for(let i=0;i<flat.length;i++){
  const a=map(i),v=flat[i];cells[a]=v;
  if('lmkb?'.includes(v)){
   const f=1<<goals.length;goals.push(a);bit[a]=f;
   if(v==='?')chest|=f;else required|=f;
   if(v==='m'||v==='b')letters|=f;
   if(v==='l'){lamps|=f;lanterns.push(a)}
   if(v==='k')keys|=f
  }
  if(v==='='){slot[a]=1<<cracks.length;cracks.push(a)}
  if(v==='o')gates.push(a);
  if(v==='x')lock.push(a);
  if(v==='C')cart=a;
  if(v==='~')hazard.push(a)
 }
 if(Array.isArray(c.order))lanterns.splice(0,lanterns.length,...c.order.map(i=>lanterns[i]));
 const units=c.units.map(([kind,s,d])=>({
  kind,path:s.split(' ').map(q=>map(ix(q.charCodeAt(0)-65,+q.slice(1)-1))),dir:d.split('').map(direction)
 }));
 const cross=cells.indexOf('X'),limit=c.limit+(ability===3?3:0);
 const base={p:cells.indexOf('S'),round:0,beat:0,hp:3,hits:0,ward:(ability===1?2:ability===3?1:0)+(opt.bonus>=1?1:0),dash:(ability===0?3:1)+(opt.bonus>=2?1:0),slow:ability===2?2:0,taken:0,cracked:0,cart};
 const end=cells.indexOf('E');
 return {id,pick,c,cells,mirror,offset,limit,units,base,required,chest,keys,lamps,letters,cracks,goals,gates,lanterns,hazard,lock,slot,bit,end,cross,ability,stamp:new Map()}
}
const all=(s,mask)=>(s.taken&mask)===mask;
const cartOK=(g,s)=>s.cart===g.cross;
const complete=(g,s)=>all(s,g.required)&&cartOK(g,s);
function grade(g,s){
 if(s.hp===0)return -1;
 if(s.p===g.end&&complete(g,s))return 1+Number(!s.hits)+Number(all(s,g.chest));
 return s.round>=g.limit?-1:0
}
// 每步落地时结算当前标出的红区，结算后巡守才换位。当前点和下一占位都不能落脚。
function forecast(g,s,hold=false){
 const dark=g.lamps&&all(s,g.lamps),sleep=g.keys&&all(s,g.keys);
 const tick=s.beat+g.offset,code=((tick%12)<<3)+(dark?1:0)+(sleep?2:0)+(hold?4:0);
 if(g.stamp.has(code))return g.stamp.get(code);
 const block=new Uint8Array(M),hit=new Uint8Array(M),units=[],red=[];
 const danger=(i,reason)=>{
  if(i<0||g.cells[i]==='#'||g.cells[i]==='g')return;
  if(!hit[i])red.push(i);hit[i]|=reason
 };
 if((tick+(g.c.early||0))%2===1)for(const i of g.hazard)danger(i,8);
 for(const actor of g.units){
  const {kind,path,dir}=actor;
  if(kind==='tiger'&&sleep)continue;
  const p=path[tick%path.length],d=dir[tick%dir.length],n=path[(tick+Number(!hold))%path.length];
  const disabled=kind==='bow'&&dark;
  block[p]|=1;block[n]|=2;
  units.push({kind,p,n,d:disabled?-1:d,off:!!disabled});
  if(d<0||disabled)continue;
  const reach=kind==='bow'?7:kind==='tiger'?3:1;
  let u=p;
  for(let j=0;j<reach;j++){
   u=next(u,d);if(u<0||g.cells[u]==='#'||g.cells[u]==='x'&&!sleep)break;
   danger(u,kind==='bow'?2:kind==='tiger'?4:1);
   if(kind==='tiger'&&j===0){
    danger(next(u,(d+1)%4),4);danger(next(u,(d+3)%4),4)
   }
  }
 }
 const v={block,hit,units,red,tick};g.stamp.set(code,v);return v
}
function locked(g,s,q){
 const a=g.cells[q];return q<0||q>=M||a==='#'||a==='x'&&!all(s,g.keys)||!!(g.slot[q]&s.cracked)
}
// 0..3 相邻，4 等待，5..8 飞跃，9..13 停云后走一步或等待。飞跃只结算落点。
function play(g,s,a){
 if(!Number.isInteger(a)||a<0||a>13||grade(g,s))return null;
 const flying=a>=5&&a<=8,hold=a>=9,d=hold?a-9:flying?a-5:a;
 if(flying&&!s.dash||hold&&!s.slow)return null;
 const f=forecast(g,s,hold),adj=next(s.p,d),land=flying?next(adj,d):adj;
 if(locked(g,s,land)||f.block[land])return null;
 let p=land,cart=s.cart;
 if(p===cart){
  if(flying||cartOK(g,s))return null;
  const q=next(cart,d);
  if(q<0||!'.SXCg'.includes(g.cells[q])||f.block[q])return null;
  // 车不能堵住巡守往后的巡逻路线。
  if(g.units.some(u=>u.path.includes(q)))return null;
  cart=q
 }
 if(p!==s.p&&g.cells[p]==='o'){
  p=g.gates[0]===p?g.gates[1]:g.gates[0];
  if(f.block[p]||locked(g,s,p))return null
 }
 const incoming=!!f.hit[p],harm=Number(incoming&&!s.ward);
 let taken=s.taken|g.bit[p];
 if(g.c.order&&g.cells[p]==='l'&&g.lanterns.find(q=>!(s.taken&g.bit[q]))!==p)taken=s.taken;
 const breakage=s.cracked|(p===s.p?0:g.slot[s.p]);
 return {p,round:s.round+1,beat:s.beat+Number(!hold),hp:s.hp-harm,hits:s.hits+harm,
  ward:s.ward-Number(incoming&&s.ward>0),dash:s.dash-Number(flying),slow:s.slow-Number(hold),
  taken,cracked:breakage,cart}
}
function replay(g,path){
 if(!Array.isArray(path)||path.length>g.limit)return null;
 let s=g.base;for(const a of path){s=play(g,s,a);if(!s)return null}
 return s
}
function describe(g,s,t){
 const v=g.cells[t.p],text=[];
 if(s.p!==t.p&&v==='o')text.push('潮门送至 '+coord(t.p));
 if(s.cart!==t.cart)text.push(cartOK(g,t)?'木车已入位':'推车至 '+coord(t.cart));
 if(t.taken!==s.taken)text.push(({l:'灯火亮起',b:'收起纸舟',m:'取得信卷',k:'取得晶钥','?':'找到宝箱'})[v]);
 if(v==='l'&&g.c.order&&!(t.taken&g.bit[t.p]))text.push('灯序未到');
 if(t.hp<s.hp)text.push('受击 −1');
 else if(t.ward<s.ward)text.push('护甲挡下这次攻击');
 if(t.p===g.end&&!complete(g,t))text.push('还缺任务物件');
 if(t.cracked!==s.cracked)text.push('脚后薄冰塌陷');
 if(grade(g,t)>0)text.push('送达');
 return text.join(' · ')||(s.p===t.p?'原地待机':'平安抵达 '+coord(t.p))
}
const api={chapters,ports,pos,acts,paint,tools,build,play,weekKey,weekly,grade,forecast,complete,cartOK,describe,coord,locked,replay,col,row,next,W,H,M};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else scope.RiverTales=Object.freeze(api)
})(globalThis);


