/* 双片分镜 · 各句起点以镜头首格为零，独立于影片分卷。 */
window.FilmCut90=(()=>{
'use strict';
const story=[
 [
  "错过的渡船",
  "river",
  0,
  [
   [
    "prologue",
    206,
    [
     5,
     "娘",
     "阿禾，第十二响就靠岸！"
    ],
    [
     111,
     "阿禾",
     "钟只响了十一下！"
    ]
   ],
   [
    "release",
    189,
    [
     7,
     "阿禾",
     "小鹤，替我把娘找回来。"
    ]
   ]
  ]
 ],
 [
  "追捕",
  "race",
  0,
  [
   [
    "snare",
    155,
    [
     3,
     "凯特琳",
     "金克丝，放下它。你被捕了。"
    ]
   ],
   [
    "tiles",
    144,
    [
     0,
     "金克丝",
     "来追呀！"
    ],
    [
     68,
     "凯特琳",
     "当心！"
    ]
   ],
   [
    "hear",
    196,
    [
     0,
     "阿禾",
     "娘，你听得见吗？"
    ]
   ]
  ]
 ],
 [
  "折返",
  "race",
  1,
  [
   [
    "turn",
    134,
    [
     2,
     "凯特琳",
     "你还敢回来？"
    ]
   ],
   [
    "give",
    217,
    [
     0,
     "金克丝",
     "听。那孩子还在等钟响。"
    ],
    [
     112,
     "凯特琳",
     "先救人。渡钱在哪？"
    ]
   ],
   [
    "pry",
    148,
    [
     6,
     "金克丝",
     "门里。替我望风，警官。"
    ]
   ]
  ]
 ],
 [
  "袖中藏鹤",
  "table",
  0,
  [
   [
    "grasp",
    160,
    [
     3,
     "格雷福斯",
     "别藏了！把孩子的渡钱还来！"
    ]
   ],
   [
    "origin",
    211,
    [
     0,
     "厄运小姐",
     "拿渡钱敲钟，船才会回来。"
    ],
    [
     127,
     "金克丝",
     "我来。"
    ]
   ]
  ]
 ],
 [
  "第十二响",
  "bell",
  0,
  [
   [
    "coinflip",
    264,
    [
     6,
     "金克丝",
     "我往上抛，你敢打吗？"
    ],
    [
     140,
     "凯特琳",
     "抛稳了。我只开一枪。"
    ]
   ],
   [
    "chime",
    330,
    [
     6,
     "金克丝",
     "打它的边，让它撞上钟。"
    ],
    [
     143,
     "凯特琳",
     "等它翻过来……"
    ],
    [
     234,
     "凯特琳",
     "现在！"
    ]
   ],
   [
    "strike",
    114,
    [
     50,
     "阿禾",
     "十二！"
    ]
   ],
   [
    "reunion",
    296,
    [
     6,
     "阿禾",
     "娘！"
    ],
    [
     108,
     "娘",
     "这回，娘抓紧了。"
    ]
   ]
  ]
 ]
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
   ["scrollRiver",138,[17,"凯特琳","抓住我的手，别管那张牌！"]],
   ["scrollSlip",53]
 ]],
 ["白鹤来迎","intro",1,[
   ["inkCrane",185,[0,"金克丝","小蛋糕，咱俩谁会飞？"]],
   ["inkFly",167,[0,"孙宏祥","往左！踩稳鹤背！"]],
   ["scrollLift",124,[9,"金克丝","刚才……谢啦，小蛋糕。"]],
   ["inkDeck",147,[0,"孙宏祥","孙宏祥。这卷书归我管。"]]
 ]],
 ["墨龙破卷","intro",2,[
   ["scrollDrop",140,[0,"孙宏祥","封牌一掉，墨就活了。"]],
   ["scrollLatch",86,[4,"孙宏祥","快把封牌捡回来！"]],
   ["inkDragon",193,[3,"金克丝","牌我弄丢的，我去捡。你掩护！"]],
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
const parts=[['crossing',0,5]];
const fps=60;
// Only mutations are authored. Every insert inherits off-screen props and positions.
const seating=Object.freeze({金克丝:'左前',格雷福斯:'左后',崔斯特:'右后',厄运小姐:'右前'});
const cast=Object.freeze({金克丝:'蓝辫、粉黑手套',格雷福斯:'棕色长外套、红领',崔斯特:'宽檐帽、金边袖口',厄运小姐:'红发、羽饰三角帽'});
// camera, eye line or subject, prerequisite at cut, state at exit
const ledger={
 clue:['追视','凯特琳跟踪引信',{}, {pact:'追捕',cuff:'在腰间'}],
 catchHand:['近景','接住金克丝',{pact:'追捕'},{rescue:'接住'}],
 passage:['远景','金克丝向左跑',{rescue:'接住'},{route:'巷口'}],
 shard:['插入','纸翅与靴尖',{route:'巷口'},{shard:'水洼'}],
 hear:['近景','听见求救',{shard:'水洼'},{shard:'金克丝'}],
 turn:['双人','折返',{shard:'金克丝',pact:'追捕'},{route:'橘摊',cuff:'取出'}],
 give:['双人','交出纸翅',{route:'橘摊',shard:'金克丝'},{shard:'共同查验'}],
 cuffs:['插入','收起铐子',{shard:'共同查验',cuff:'取出'},{cuff:'在腰间'}],
 terms:['近景','凯特琳向左',{cuff:'在腰间'},{pact:'提出条件'}],
 smile:['反打','金克丝向右',{pact:'提出条件'},{pact:'暂时联手'}],
 trail:['特写','残翅金粉',{pact:'暂时联手'},{shard:'留证'}],
 grabLine:['近景','握住孩子的手',{pact:'暂时联手'},{pact:'共救阿禾'}],
 chime:['双人','分工射击',{pact:'共救阿禾'},{pact:'交托'}],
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
Object.assign(ledger,{"prologue":["全景","阿禾在岸，母亲在船",{},{"clock":11,"boat":"离岸","paper":"阿禾"}],"release":["近景","阿禾",{"paper":"阿禾"},{"paper":"飞往街上"}],"snare":["跟拍","屋脊",{"paper":"飞往街上"},{"paper":"金克丝","pact":"追捕"}],"tiles":["双人","失足",{"pact":"追捕"},{"runner":"停步"}],"hear":["近景","呼救",{"paper":"金克丝","runner":"停步"},{"heard":true}],"turn":["双人","折返",{"heard":true},{"runner":"折返"}],"give":["近景","金翼",{"runner":"折返"},{"pact":"救人优先"}],"pry":["特写","挑锁",{"pact":"救人优先"},{"place":"扑克馆"}],"grasp":["中景","格雷福斯左，崔斯特右",{"place":"扑克馆"},{"grip":true}],"origin":["双人","厄运小姐右，金克丝左",{"grip":true},{"coin":"金克丝"}],"coinflip":["近景","抛向空中",{"coin":"金克丝"},{"coin":"空中"}],"chime":["双人","瞄准渡钱",{"pact":"救人优先","coin":"空中"},{"coin":"飞向铜钟"}],"strike":["特写","撞钟",{"coin":"飞向铜钟","clock":11},{"clock":12}],"reunion":["近景","母女相拥",{"clock":12,"boat":"离岸"},{"boat":"靠岸"}]});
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
 first,end,src:key+'90.mp4?v=90cut8',start:feature.scenes[first].first/fps,stop:feature.scenes[end-1].end/fps
}));
return {fps,feature,short,reels,cast,seating}
})();
