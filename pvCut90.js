/* 双片高燃动作分镜 · 上篇《霓城猎龙令》 + 下篇《破界死战》 · 各句起点以镜头首格为零 */
window.FilmCut90=(()=>{
'use strict';
const story=[
 [
  "孤城潜袭",
  "chase",
  0,
  [
   [
    "ops_roof",
    180,
    [
     10,
     "凯特琳",
     "紫霄龙只是诱饵，幕后总闸就在黑市深处。"
    ]
   ],
   [
    "ops_pact",
    180,
    [
     12,
     "金克丝",
     "少废话，门锁归我，后背归你。"
    ]
   ],
   [
    "ops_pry",
    180,
    [
     10,
     "金克丝",
     "搞定——欢迎来到地狱派对！"
    ]
   ]
  ]
 ],
 [
  "剑影破阵",
  "flood",
  0,
  [
   [
    "blade_ambush",
    220,
    [
     12,
     "凯特琳",
     "有埋伏！守住桥口，别让他们合围！"
    ]
   ],
   [
    "vi_drop",
    220,
    [
     10,
     "蔚",
     "妹妹，这种大场面怎么能少了我？"
    ]
   ],
   [
    "vi_smash",
    220,
    [
     8,
     "金克丝",
     "来得正好——把这道死门砸烂！"
    ]
   ]
  ]
 ],
 [
  "绝地反杀",
  "bell",
  0,
  [
   [
    "boss_return",
    200,
    [
     10,
     "凯特琳",
     "它突破封锁了！常规火力打不穿龙鳞！"
    ]
   ],
   [
    "coin_toss",
    220,
    [
     8,
     "金克丝",
     "那就炸碎它！我往上抛，敢不敢一枪打爆？"
    ]
   ],
   [
    "sniper_shot",
    300,
    [
     8,
     "凯特琳",
     "抛稳了。我只开一枪。"
    ],
    [
     145,
     "凯特琳",
     "锁定——击穿！"
    ]
   ]
  ]
 ],
 [
  "焚天终局",
  "phoenix",
  0,
  [
   [
    "phoenix_rise",
    240,
    [
     12,
     "金克丝",
     "哈哈！这发烟花够不够劲？"
    ]
   ],
   [
    "final_stand",
    240,
    [
     10,
     "凯特琳",
     "别太得意……下一场硬仗，马上开始。"
    ]
   ]
  ]
 ]
];
const intro=[
 [
  "霓城夜追",
  "intro",
  0,
  [
   [
    "neon_chase",
    200,
    [
     10,
     "凯特琳",
     "金克丝！立刻停车，把封印核心交出来！"
    ]
   ],
   [
    "neon_drift",
    200,
    [
     12,
     "金克丝",
     "追得上我的尾灯再说吧，警官！"
    ]
   ],
   [
    "neon_leap",
    200,
    [
     15,
     "凯特琳",
     "前面是断桥，你无路可逃了！"
    ]
   ]
  ]
 ],
 [
  "紫霄龙醒",
  "intro",
  1,
  [
   [
    "dragon_bell",
    180,
    [
     12,
     "金克丝",
     "喂……那口钟怎么自己炸了？！"
    ]
   ],
   [
    "dragon_claw",
    180,
    [
     10,
     "凯特琳",
     "封印碎了！紫霄魔龙正在苏醒！"
    ]
   ],
   [
    "dragon_roar",
    180,
    [
     12,
     "金克丝",
     "这大家伙可不在今晚的计划里！"
    ]
   ]
  ]
 ],
 [
  "双枪死盟",
  "intro",
  2,
  [
   [
    "ally_lock",
    180,
    [
     8,
     "凯特琳",
     "先停战！再不拦住它，整座城都要陪葬！"
    ]
   ],
   [
    "ally_aim",
    240,
    [
     6,
     "金克丝",
     "早说嘛！你狙龙眼，我炸核心——"
    ],
    [
     130,
     "凯特琳",
     "听我口令。三、二——"
    ]
   ],
   [
    "ally_burst",
    210,
    [
     4,
     "金克丝",
     "开火！！"
    ]
   ],
   [
    "ally_title",
    150
   ]
  ]
 ]
];
const parts=[['crossing',0,4]];
const fps=60;
const seating=Object.freeze({金克丝:'左前',蔚:'中锋',凯特琳:'右后'});
const cast=Object.freeze({金克丝:'蓝辫、鱼骨头重炮、爆裂金环',凯特琳:'高礼帽、海克斯狙击枪',蔚:'粉短发、海克斯重拳'});
const ledger={
 neon_chase:["跟拍","霓虹夜追",{},{phase:"追缉"}],
 neon_drift:["近景","雨夜漂移",{phase:"追缉"},{phase:"逼停"}],
 neon_leap:["全景","飞跃满月",{phase:"逼停"},{phase:"断桥"}],
 dragon_bell:["全景","紫雷巨钟炸裂",{phase:"断桥"},{boss:"解封"}],
 dragon_claw:["特写","龙爪聚雷",{boss:"解封"},{boss:"降临"}],
 dragon_roar:["正面","紫霄魔龙咆哮",{boss:"降临"},{boss:"咆哮"}],
 ally_lock:["双人","停战结盟",{boss:"咆哮"},{pact:"死盟"}],
 ally_aim:["双人","重炮与狙击齐瞄",{pact:"死盟"},{pact:"锁定"}],
 ally_burst:["全景","齐射引爆火凤",{pact:"锁定"},{pact:"击退"}],
 ally_title:["落版","万史杀 · 霓城猎龙令",{pact:"击退"},{done:true}],

 ops_roof:["跟拍","雨夜屋脊潜入",{},{ops:"潜入"}],
 ops_pact:["双人","黑市巷口汇合",{ops:"潜入"},{ops:"盟约"}],
 ops_pry:["特写","扑克牌硬撬金库",{ops:"盟约"},{ops:"破门"}],
 blade_ambush:["全景","水桥剑客埋伏",{ops:"破门"},{ops:"合围"}],
 vi_drop:["中景","蔚从天而降救援",{ops:"合围"},{sisters:"汇合"}],
 vi_smash:["全景","海克斯重拳破阵",{sisters:"汇合"},{ops:"突破"}],
 boss_return:["全景","紫霄魔龙卷土重来",{ops:"突破"},{boss:"终战"}],
 coin_toss:["近景","凌空高抛爆裂金环",{boss:"终战"},{coin:"升空"}],
 sniper_shot:["双人","超视距一枪引爆",{coin:"升空"},{boss:"击穿"}],
 phoenix_rise:["全景","丹凤焚天湮灭雷云",{boss:"击穿"},{dawn:true}],
 final_stand:["落版","万史杀 · 破界死战",{dawn:true},{done:true}]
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
 first,end,src:key+'90.mp4?v=100pv',start:feature.scenes[first].first/fps,stop:feature.scenes[end-1].end/fps
}));
return {fps,feature,short,reels,cast,seating}
})();
