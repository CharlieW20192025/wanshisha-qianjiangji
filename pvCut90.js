/* 双片分镜 · 各句起点以镜头首格为零，独立于影片分卷。 */
window.FilmCut90=(()=>{
'use strict';
const story=[
 ["停钟之夜","race",0,[
   ["tower",215,[24,"金克丝","十，十一……咦，谁偷了最后一响？"]],
   ["prologue",219,[2,"母亲","阿禾，手给娘！"],[144,"阿禾","娘！"]],
   ["foldPier",189,[36,"阿禾","码头去哪儿了？"]],
   ["release",157,[16,"阿禾","小鹤，替我找娘。"]],
   ["fuse",225,[6,"金克丝","敲不响？添点火药。"],[149,"金克丝","喂，躲开！"]],
   ["snare",280,[14,"金克丝","啧，翅膀破了。"],[151,"金克丝","别乱动，我会补。"]],
   ["escape",77,[1,"金克丝","还没补完！"]]
 ]],
 ["桥上追影","race",1,[
   ["clue",172,[6,"凯特琳","翅尖沾着金粉。它往桥下去了。"]],
   ["tiles",207,[11,"凯特琳","金克丝！那块瓦是松的！"]],
   ["ledge",341,[7,"凯特琳","把手给我。"],[132,"金克丝","小蛋糕，瞧瞧底下。"]],
   ["catchHand",177,[1,"凯特琳","不许松手！"],[98,"金克丝","有雨棚！"]],
   ["grip",39],
   ["awning",92]
 ]],
 ["桥下的门","race",2,[
   ["orange",204,[24,"金克丝","……刚才还有的。"]],
   ["stand",89,[10,"金克丝","橘子算她的！"]],
   ["trail",149,[14,"凯特琳","那道金粉，断在门缝里。"]],
   ["pry",301,[6,"金克丝","让我挑一把钥匙……黑桃。"],[157,"凯特琳","你拿扑克牌撬锁？"]],
   ["tavern",151,[14,"金克丝","要不怎么进扑克馆？"]],
   ["aisle",64],
   ["curtain",88,[0,"凯特琳","嘘。听。"]]
 ]],
 ["扑克馆 · 一枚金币","poker",0,[
   ["room",122,[9,"崔斯特","最后一手。开牌？"]],
   ["wager",148,[7,"金克丝","赌一枚金币，他又出千了。"]],
   ["match",104,[6,"厄运小姐","跟。抓现行才算。"]],
   ["slam",165,[21,"格雷福斯","怎么又是这对破牌？！"]],
   ["ripple",76]
 ]],
 ["哪只袖子","poker",1,[
   ["peek",129],
   ["realize",102,[15,"格雷福斯","红桃Ａ？"]],
   ["grasp",160,[3,"格雷福斯","崔斯特，把袖子抖一抖。"]],
   ["which",99,[24,"崔斯特","哪只？"]],
   ["other",104]
 ]],
 ["船长认得这枚钱","poker",2,[
   ["hands",103,[0,"格雷福斯","你还养了一窝？！"]],
   ["scoop",68],
   ["uproar",143,[2,"金克丝","两只！钱归我啦！"]],
   ["origin",185,[10,"厄运小姐","慢着。翻过来……是我的渡钱。"]],
   ["passenger",158,[5,"厄运小姐","今晚，阿禾拿它换了两张船票。"]],
   ["quay",145,[0,"厄运小姐","她娘刚上船，北街就没了。"]]
 ]],
 ["第三只鹤","poker",3,[
   ["deal",167,[1,"崔斯特","这只翅膀破了。可不是我的。"]],
   ["streetPop",178,[17,"金克丝","北街！谁把它折进牌里了？"]],
   ["audience",95,[0,"厄运小姐","别沾那水！"]],
   ["route",101,[0,"崔斯特","看准河道。"]],
   ["stream",98,[0,"崔斯特","跟那只鹤走。"]],
   ["window",81,[0,"凯特琳","往桥上走！"]],
   ["exitSteps",56]
 ]],
 ["桥边验路","table",0,[
   ["shutter",168,[6,"凯特琳","刚才牌里的河，城图上也有。"]],
   ["tokenMap",181,[6,"凯特琳","四个渡口，只有一个通北街。"]],
   ["cheat",277,[5,"金克丝","换两个位置，咱们就赢了。"],[157,"凯特琳","别动。"]],
   ["print",262,[4,"凯特琳","这行脚印是湿的。"],[128,"凯特琳","水正从桥底往上流。"]]
 ]],
 ["桥上的老人","table",1,[
   ["crowd",173,[2,"凯特琳","谁刚从河里上来？"]],
   ["boots",192,[15,"金克丝","这双靴子能养鱼啦。"]],
   ["bread",355,[15,"凯特琳","大爷，先吃口热的。"],[164,"凯特琳","在哪儿翻的船？"]]
 ]],
 ["第十道桥洞","table",2,[
   ["keeper",222,[8,"守桥人","第十个桥洞。我正给船打结。"]],
   ["water",225,[1,"守桥人","十一响，河倒流。"],[106,"守桥人","十二响，潮才退。"]],
   ["fall",165,[3,"守桥人","钟再不响，北街就沉了！"]],
   ["dive",108,[0,"金克丝","水里有人！"]]
 ]],
 ["桥头渡索","squad",0,[
   ["guard",158,[2,"德莱厄斯","守住桥头，让百姓先过！"]],
   ["blade",205,[4,"艾瑞莉娅","踩稳刀背，往前走！"]],
   ["ropebow",357,[0,"金克丝","把绳子捎过去。够得着吗？"],[169,"艾希","对岸，接绳！"]]
 ]],
 ["纸鹤的主人","squad",1,[
   ["gale",264,[7,"亚索","这阵风，我挡。"]],
   ["catchRope",180,[0,"亚索","攥紧绳子。一个一个过。"]],
   ["grabLine",94,[0,"金克丝","抓牢我！"]],
   ["fold",276,[13,"亚索","脚踩到地，再松手。"],[135,"阿禾","小鹤！你找到娘了吗？"]],
   ["carry",194,[0,"阿禾","姐姐，翅膀里藏着娘的船票。"]]
 ]],
 ["九州钱庄","gold",0,[
   ["unfold",237,[0,"金克丝","咦？票背印着九州钱庄。"],[127,"凯特琳","那就有底单。"]],
   ["bankDoor",129,[2,"凯特琳","查北街的末班船。"]],
   ["ledger",298,[0,"凯特琳","阿禾。两张票。"],[126,"金克丝","到岸的时辰呢？"]],
   ["locked",185,[4,"凯特琳","得把最后这页打开。"]]
 ]],
 ["凌霄金库","gold",1,[
   ["insert",212,[14,"凯特琳","试试票根。正好对得上。"]],
   ["tooth",185,[4,"凯特琳","钟楼的副盘，也停在十一。"]],
   ["wheel",98,[0,"凯特琳","断了根销子。"]],
   ["bored",323,[8,"金克丝","那明天可就永远不来了。"],[187,"金克丝","我跟我姐约了早饭！"]]
 ]],
 ["天机阁 · 四印","gold",2,[
   ["four",154,[1,"金克丝","四个槽。给我四块漂亮石头。"]],
   ["fill",250,[0,"金克丝","绿的，蓝的……听，里面有动静！"]],
   ["amethyst",199,[9,"凯特琳","按住紫的。金的会弹出来。"]],
   ["overwind",270,[8,"凯特琳","半圈就够了！"],[132,"金克丝","从哪半圈开始算？"]]
 ]],
 ["没有寄出的信","table",3,[
   ["archiveCut",225,[15,"金克丝","哇。谁把信都关这儿了？"]],
   ["dates",202,[4,"凯特琳","都是没送出去的。这封给阿禾。"]],
   ["motherSeal",173,[4,"凯特琳","阿禾，你认得她吗？"]],
   ["waiting",293,[7,"阿禾","娘！她每到一站就给我画张画。"],[173,"亚索","画里能找到那艘船吗？"]]
 ]],
 ["灯下候船","squad",2,[
   ["memory",182,[5,"阿狸","一笔墨，也能留住一段记忆。"]],
   ["listNames",214,[0,"凯特琳","北街的末班船。"],[119,"阿狸","看船头的灯。"]],
   ["path",204,[6,"阿狸","灯还亮着。船困在水门后。"]],
   ["helm",135,[3,"母亲","快让开！船要撞上去了！"]],
   ["stairs",324,[0,"拉克丝","走亮起来的台阶！"],[150,"卡特琳娜","路清了。开门去。"]]
 ]],
 ["城上鸦影","squad",3,[
   ["ravens",195,[3,"斯维因","水门下，还有东西往上爬。"]],
   ["rooftop",220,[0,"劫","影子，留给我。"],[98,"阿卡丽","屋顶归我。"]],
   ["gate",305,[2,"蔚","桥下的人，快往里撤！"],[150,"蔚","等会儿……那条蓝辫子？"]]
 ]],
 ["城门口的姐妹","squad",4,[
   ["call",125,[0,"蔚","金克丝！跳！"]],
   ["landing",136,[5,"蔚","接住你了。"]],
   ["sisters",157,[2,"金克丝","我就知道你接得住，姐。"]],
   ["tease",228,[0,"蔚","说吧，这回炸了什么？"],[111,"金克丝","还没。门留给你了。"]],
   ["brace",210,[5,"蔚","那早饭你请。站远点。"]]
 ]],
 ["再来一拳","squad",5,[
   ["knock",155,[7,"蔚","给我开！"]],
   ["rewind",200,[3,"艾克","慢着！锁舌错了一格。"],[116,"蔚","能倒回去吗？"]],
   ["bolt",92,[2,"艾克","帮我顶住。"]],
   ["secondhit",123,[10,"艾克","就现在！"]],
   ["punch",365,[24,"金克丝","哈！我姐的拳头比钥匙快！"],[171,"凯特琳","船过来了！把人接上岸！"]]
 ]],
 ["过水门","squad",6,[
   ["dockGate",124,[1,"盖伦","把旗子递过来！"]],
   ["flag",153,[0,"盖伦","拉紧，给他们当扶手！"]],
   ["defend",337,[0,"李青","右边。听见了吗？"],[138,"锐雯","半截剑，也够了。"]],
   ["froth",230,[0,"凯特琳","当心船底！"],[127,"金克丝","两条龙？！"]]
 ]],
 ["真假龙影","race",3,[
   ["chain",225,[2,"乐芙兰","哪条才是真的呢？"]],
   ["undertow",245,[0,"娜美","把水掀开，不就知道了！"]],
   ["belltown",249,[2,"凯特琳","它咬住了钟舌！"],[130,"金克丝","喂！还欠我一响呢！"]],
   ["snag",135,[0,"凯特琳","钟舌断了。"]]
 ]],
 ["第十二响","race",4,[
   ["tether",94,[2,"金克丝","借枚渡钱。"]],
   ["coinflip",200,[1,"金克丝","最后一趟，送它上楼！"],[112,"凯特琳","再高一点。"]],
   ["chime",228,[2,"凯特琳","瞄准钟沿。"],[115,"金克丝","走你！"]],
   ["impact",102],
   ["clapper",292,[21,"凯特琳","听。"],[126,"金克丝","……十二。"]]
 ]],
 ["北街的清晨","end",0,[
   ["refold",173,[10,"阿禾","看！娘的船！"]],
   ["dockFoot",76,[3,"阿禾","娘！"]],
   ["reunion",231,[7,"母亲","阿禾！"],[116,"阿禾","我就知道你会回来。"]],
   ["home",150,[0,"蔚","刚才那一声，你干的？"]],
   ["breakfast",243,[6,"金克丝","我可有证人。"],[131,"凯特琳","我们一人一半。"]],
   ["receiptEnd",327,[1,"金克丝","那你也付一半早饭钱嘛。"],[166,"蔚","少来，你还赢了一枚呢！"]],
   ["coinEnd",187,[4,"阿禾","姐姐，送给你！"],[99,"金克丝","这回，收好。"]]
 ]]
];
const intro=[
 ["飞牌追缉","intro",0,[
   ["inkRun",122,[4,"凯特琳","金克丝！那张牌封着书！"]],
   ["inkJump",111,[0,"金克丝","追上我就还你。"]],
   ["inkHand",89,[0,"凯特琳","别松手！"]],
   ["fling",173,[0,"金克丝","接好喽！"]],
   ["scrollBook",106],
   ["page",180,[6,"凯特琳","封牌掉进画里了。"]],
   ["world",234,[0,"金克丝","嘿，画里的河在流！"]],
   ["scrollRiver",138,[17,"凯特琳","抓住我！"]],
   ["scrollSlip",53]
 ]],
 ["白鹤来迎","intro",1,[
   ["inkCrane",185,[0,"金克丝","小蛋糕，咱俩谁会飞？"]],
   ["inkFly",167,[0,"孙宏祥","往左！踩稳鹤背！"]],
   ["scrollLift",124,[14,"金克丝","呼……你谁啊？"]],
   ["inkDeck",147,[0,"孙宏祥","孙宏祥。这卷书归我管。"]]
 ]],
 ["墨龙破卷","intro",2,[
   ["scrollDrop",140,[0,"孙宏祥","封牌一掉，墨就活了。"]],
   ["scrollLatch",86,[4,"孙宏祥","快把封牌捡回来！"]],
   ["inkDragon",193,[3,"金克丝","你管这家伙叫墨？"]],
   ["scrollLand",124,[0,"孙宏祥","上桥！"]],
   ["inkDodge",187,[0,"凯特琳","低头！"],[77,"孙宏祥","两个人一起按住牌！"]],
   ["scrollRetrieve",65],
   ["scrollTouch",133,[8,"凯特琳","按稳了。瞄准它。"]]
 ]],
 ["合击","intro",3,[
   ["aim",119,[0,"凯特琳","数到三就开火。一……"]],
   ["wink",136,[0,"金克丝","三！"]],
   ["blast",141],
   ["inkImpact",148,[4,"金克丝","哈！回纸上去！"]],
   ["scrollWhisk",114]
 ]],
 ["归卷","intro",4,[
   ["inkWake",150,[2,"凯特琳","你把二落在书里了。"]],
   ["inkFinal",136,[0,"金克丝","下次进去找呗。"]],
   ["scrollReturn",151,[0,"说书人","这一回，得把书封好。"]],
   ["title",137,[8,"说书人","下一局，轮到你了。"]]
 ]]
];
const parts=[["lantern",0,3],["table",3,7],["chase",7,9],["arches",9,10],["flood",10,14],["letter",14,18],["sisters",18,19],["return",19,22],["dawn",22,24]];
const fps=60;
// Only mutations are authored. Every insert inherits off-screen props and positions.
const seating=Object.freeze({金克丝:'左前',格雷福斯:'左后',崔斯特:'右后',厄运小姐:'右前'});
const cast=Object.freeze({金克丝:'蓝辫、粉黑手套',格雷福斯:'棕色长外套、红领',崔斯特:'宽檐帽、金边袖口',厄运小姐:'红发、羽饰三角帽'});
// camera, eye line or subject, prerequisite at cut, state at exit
const ledger={
 room:['全景','牌桌',{}, {gold:0,hand:'held',birds:0,grip:false,purse:0,place:'扑克馆'}],
 wager:['双人','金克丝向右',{gold:0},{gold:1}],
 match:['中近','船长向左',{gold:1},{gold:2}],
 slam:['双人','格雷福斯向右',{hand:'held'},{hand:'pairOnFelt'}],
 ripple:['插入','杯沿',{hand:'pairOnFelt'},{}],
 peek:['特写','绣口',{birds:0},{birds:1}],
 realize:['反应','格雷福斯右下',{birds:1},{}],
 grasp:['双人','格雷福斯向右',{hand:'pairOnFelt',grip:false},{grip:true}],
 which:['近景','崔斯特左看',{grip:true},{}],
 other:['插入','另一个袖口',{birds:1,grip:true},{birds:2}],
 hands:['双人','松手',{grip:true,birds:2},{grip:false}],
 scoop:['俯拍','桌面',{gold:2},{gold:0,purse:2}],
 uproar:['双人','金克丝向右',{purse:2},{}],
 origin:['双人','船长左下',{purse:2},{token:'船钱'}],
 passenger:['回忆','渡口',{token:'船钱'},{place:'渡口回忆'}],
 quay:['回忆','码头',{place:'渡口回忆'},{}],
 deal:['回桌','崔斯特的手',{grip:false,birds:2},{place:'扑克馆',guide:'破翅纸鹤'}],
 exitSteps:['远景','门外',{guide:'破翅纸鹤'},{place:'桥下'}],
 carry:['中近','阿禾',{guide:'破翅纸鹤'},{ticket:true}],
 unfold:['近景','票背',{ticket:true},{seal:'九州钱庄'}],
 insert:['插入','锁眼',{seal:'九州钱庄'},{time:11}],
 landing:['双人','蔚左，金克丝右',{}, {sisters:'蔚左'}],
 sisters:['近景','金克丝向左',{sisters:'蔚左'},{}],
 punch:['广角','水门',{time:11},{gate:'open'}],
 snag:['特写','钟舌',{gate:'open'},{bell:'broken'}],
 tether:['近景','渡钱',{bell:'broken',purse:2},{purse:1}],
 clapper:['远景','金线落定',{purse:1,time:11},{time:12}],
 reunion:['双人','母女相拥',{time:12},{}],
 receiptEnd:['群像','早餐钱',{purse:1},{}],
 inkRun:['跟拍','封牌',{}, {seal:'手中'}],
 fling:['近景','飞牌',{seal:'手中'},{seal:'落入书中'}],
 scrollLatch:['插入','封印',{seal:'落入书中'},{ink:'游离'}],
 scrollTouch:['插入','合手',{ink:'游离'},{seal:'归位'}],
 inkImpact:['远景','墨龙',{seal:'归位'},{ink:'入画'}],
 scrollReturn:['中景','说书人',{ink:'入画'},{}]
};
function compile(chapters){
 let cursor=0,state=Object.freeze({});
 const cuts=[],seen=new Set();
 const scenes=chapters.map(([title,type,variant,shots],id)=>{
  const first=cursor,lines=[];
  for(const [key,count,...cues] of shots){
   if(!Number.isSafeInteger(count)||count<1||seen.has(key))throw Error('非法镜头 '+key);
   seen.add(key);
   const [lens,subject,need,delta]=ledger[key]||['原机位','',{},{}];
   for(const prop of Object.keys(need))if(state[prop]!==need[prop])throw Error(key+' 道具不连贯 '+prop);
   const before=state;
   state=Object.freeze({...state,...delta});
   cuts.push(Object.freeze({key,first:cursor,end:cursor+count,id,lens,subject,before,after:state}));
   for(const [n,speaker,text] of cues){
    if(!speaker||!text||n<0||n>=count||lines.at(-1)?.frame>=cursor+n)throw Error(key+' 字幕错误');
    lines.push({frame:cursor+n,speaker,text,shot:key})
   }
   cursor+=count
  }
  lines.forEach((line,i)=>{
   const limit=lines[i+1]?.frame??cursor;
   const read=Math.max(88,Math.min(230,Math.round([...line.text].length*9.3+39)));
   line.until=Math.min(limit-2,line.frame+read);
   if(line.until<=line.frame)throw Error(line.shot);
   Object.freeze(line)
  });
  return Object.freeze({id,title,type,variant,first,end:cursor,lines,shots})
 });
 function lookup(list,frame){
  let a=0,b=list.length-1;
  while(a<b){const m=(a+b)>>1;if(frame<list[m].end)b=m;else a=m+1}
  return list[a]
 }
 const at=frame=>lookup(scenes,frame),shotAt=frame=>lookup(cuts,frame);
 const cue=(frame,scene=at(frame))=>scene.lines.find(l=>frame>=l.frame&&frame<l.until);
 return Object.freeze({scenes,frames:cursor,duration:cursor/fps,at,cue,shotAt,cuts:Object.freeze(cuts)})
}
const feature=compile(story),short=compile(intro);
const reels=parts.map(([key,first,end])=>({
 first,end,src:key+'90.mp4?v=90cut1',start:feature.scenes[first].first/fps,stop:feature.scenes[end-1].end/fps
}));
return {fps,feature,short,reels,cast,seating}
})();