/* 千帆卷 · 每位领航人四册，按获得概率分为寻常、珍奇、传说。 */
'use strict';
(function(S){
// 快刀
S.addSet(0,0,`
破晓拔刀 锋1 hit5|7 lead?focus2
错步 御0 armor2|3 swift?light1
贴身斩 锋1 twice2|3 bare?pierce3
速诀 术1/0 lead?qi1 finddef exhaust
旋腕 锋0 hit2|3 bunker?blade1
雨点破 锋1 hit3|5 chain?triple1
落步听雷 御1 armor4|6 late?draw1,focus2
刹那千里 锋2 hit8|11 late?rush2
反握 锋1 pierce4|6 bunker?recall1
竹影急 术1 blade1 @free:armor2|3 exhaust
破空燕 锋1 hit5|7 lead?sealblade
剑心通明 术1 @attack:focus2|3 light1 exhaust
一气绝尘 锋2 hit7|10 echohit2 exhaust
飞鸿踏雪 术2/1 @free:draw1,focus1 first exhaust
`);
// 飞羽
S.addSet(0,1,`
袖底锋 锋1 pierce4|6 blade1
铁羽披风 御1 armor4|6 blade?thorns1 exhaust
燕尾镖 锋0 hit2|3 blade?mark2
掀帘 术0 blade1 light1|2 exhaust
藏针 御1 armor4|5 >impact:blade1|2
一石双鸟 锋1 hit4|6 splash4|6
解囊 术1 cadence?draw1 blade2|3
换羽 御0 purge1 armor3|4 kindled?blade2
雁门飞雪 锋2 all6|8 blade?twice3
金丝倒钩 术1 fish2|3 light1
猩红天幕 御2 armor8|10 >free:parry4|6,blade1
千羽楼 术2 @turn:blade1 @free:mark1|2 exhaust
一羽化三 锋1 hit4|6 blade?echo1,blade1 exhaust
断线风筝 术1 blade3|4 >burn:sky1,draw1 exhaust
`);
// 孤锋
S.addSet(0,2,`
孤鹤立 锋1 hit4|6 alone?weak1
刃上青霜 锋1 hit4|6 fresh?open2
不留行 术0 bank1 last?draw1|2 exhaust
落日孤城 御1 armor5|7 alone?parry3
挑灯决 锋1 hit4|6 heavy?cut3
封喉式 锋1 pierce4|6 execute5|7
剑鞘格挡 御1 armor3|5 swing?focus3
千丈悬崖 锋2 hit8|10 bare?missing10
横刀对月 术1 alone?echo1 open1|2 exhaust
回身一笑 御1 armor5|7 fallen?qi1 >kill:heal2
鹤唳 锋1 hit4|5 frail?twice2,disarm1
天地无声 术2/1 @kill:focus4,draw1 stun exhaust
独闯龙门 锋2 pierce10|13 giant?cut4,mark2
封山收剑 御2 armor9|12 alone?vanish1 exhaust
`);
// 回旋
S.addSet(0,3,`
转蓬 锋1 all3|4 group?draw1
流风袖 御1 armor4|5 group?toss1,armor2
四散刃 锋1 wild3|4 wild3|4
摘叶拈花 锋0 hit2|3 spell?sky1
穿林步 术0 tuck1 blade1|2 exhaust
返刃 锋1 hit4|6 cadence?fish1
熄烽 御1 armor4|6 swing?seal
雁过留痕 锋1 all3|5 marked?splash3
曳光环 术1 sky1|2 >attack:blade1,focus1
转刀盾 御1 parry3|4 >block:all2
十步一杀 锋2 twin6|8 fallen?all6
醉舞千秋 术1 @kill:blade1,qi1 focus2|3 exhaust
横扫六合 锋3 all9|12 group?pair3 exhaust
飞雪连天 锋2 pair3|4 fallen?echo1,draw2 exhaust
`);
// 城防
S.addSet(1,0,`
补砖 御0 bare?armor2 armor2|3
守夜人 御1 armor4|6 dusk?draw1
石门闭 御1 armor4|6 bunker?keep
夯土 锋1 hit4|5 safe?armor3
青铜护额 术0 shield4|6 first exhaust
借东墙 御1 armor4|5 full?plate2
披坚执锐 锋1 hit4|6 wall?focus3
八门金锁 御2 armor9|11 clean?ward1
卸甲换阵 术0 spend4|6 draw1 exhaust
背城一战 锋1 bash60|90 crisis?armor5
叠嶂 御1 plate2|3 >defend:shield4
百年壁垒 术2 @turn:armor2|3 @defend:ward1 exhaust
地动山摇 锋2 hit6|8 shatter50|70
拒海孤城 御2 armor8|11 >turn:armor6,keep exhaust
`);
// 荆棘
S.addSet(1,1,`
钉板 御1 armor4|6 >block:bolt3
逆鳞割 锋1 hit4|6 retort?open1
荆棘编 御1 armor3|5 parry2 first
满地钩 术0 cut2|3 flurry?snare2 exhaust
藤甲蓑衣 御1 armor5|7 venomed?thorns1 exhaust
铁刺猬 锋1 hit4|6 shell2
反甲片 术1 thorns1|2 ward1 exhaust
钻心钉 锋2 pierce8|11 shell3
锯齿盾 御1 armor4|6 flurry?thorns1 exhaust
铁衣开花 御2 armor8|10 retort?parry4,draw1
破矛桩 术1 >impact:thorns1,armor3|5 exhaust
铁蒺城 术2 @block:bolt3|5 thorns1 exhaust
血蔷薇 锋2 hurt2 all7|9 thorns2 exhaust
刺林如狱 御2 thorns2|3 >hurt:all5,armor5 exhaust
`);
// 反击
S.addSet(1,2,`
借力打力 锋1 swing?returnfire50|70 armor3
回马枪 锋1 hit4|6 hitback?pierce4
城上擂木 御1 armor4|6 riposte4
低头掩面 御0 flurry?armor4|6 cut1
静候破绽 术0 >block:open1,draw1|2 exhaust
盾沿撞 锋1 hit4|6 swing?cut2
见招拆招 御1 armor4|6 chanting?push
滴水不漏 御1 armor4|6 perfect?riposte5
退半步 术1 weak1 >impact:armor4|6
斜斩断弦 锋1 hit5|7 flurry?seal,cut2
白刃空手 御1 bare?vanish1 armor2|4 exhaust
铜雀台 术2 @impact:armor2|3 @block:mark2 exhaust
镇山河 御2 armor7|10 heavy?stun,focus4 exhaust
还君一击 锋2 hit7|10 returnfire75 exhaust
`);
// 摧城
S.addSet(1,3,`
凿石斧 锋1 pierce5|7 plated?break4
缴械索 术1 weak1 steal4|6
夺寨 锋1 steal3|5 hit4|6
攻心鼓 锋1 all3|4 giant?open1
碎盾车 锋2 break7|10 hit8|10
开山劲 术0 shred focus2|4 exhaust
盾墙前推 御1 armor4|6 plated?steal4
攻城梯 锋2 hit8|11 naked?armor4,draw1
抛石令 术1 pike8|11 bank1
油瓮 锋1 all3|5 >attack:all2,open1
断粮 锋1 hit5|7 chanting?seal,weak1
飞城锁 术2 @attack:steal4|6 @defend:focus2 exhaust
铜山压顶 锋3 hit12|16 bash70|90 shred exhaust
破阵夺旗 锋2 steal8|12 bash75 hit5|7 exhaust
`);
// 百毒
S.addSet(2,0,`
蛇涎针 锋1 pierce3|5 fresh?poison3
附骨草 术1 poison2|3 venomed?weak1
绿萼 御1 armor4|6 venomed?draw1
封脉 锋1 hit4|6 toxic?seal
煨毒 术0 poison1|2 brew1 exhaust
薄荷烟 御0 armor3|4 toxic?repair exhaust
脆骨散 锋1 hit4|6 venomed?open1
缠蛇手 锋1 poison2|3 graft1
试药人 术0 sap2 poison4|5 draw1 exhaust
青鳞雨 锋2 twice3|4 venomed?poison4,cut2
守株 御1 armor4|6 >poison:armor4,mark1
百足不僵 术1 @poison:armor2|3 poison2 exhaust
酿鸩 术2 poison4|6 burst1 weak1 exhaust
毒龙噬 锋2 hit6|8 spike6|8 exhaust
`);
// 灵药
S.addSet(2,1,`
煎药 御1 armor4|6 pulse?draw1
艾熏 术0 repair reserve1|2 exhaust
回春针 锋1 hit4|6 regen1 exhaust
尝百草 术1 sap1 regen2|3 draw1 exhaust
竹节水 御1 armor5|7 clean?heal1 exhaust
刮骨 锋1 hurt1 hit7|9 repair
止血草 御0 armor2|3 wound?heal3 exhaust
杏林春 锋1 hit5|7 treat2
以毒养身 术1 serum3|5 armor4 exhaust
易筋汤 御1 armor5|6 pulse?dex1 exhaust
滋补丸 术1 regen2|3 >turn:repair,draw1 exhaust
扁鹊方 术2 @hurt:regen1 heal3|5 exhaust
悬壶济世 御2 armor8|11 >block:heal5,ward1 exhaust
命悬一线 锋2 leech5|7 crisis?regen3,cut3 exhaust
`);
// 疫潮
S.addSet(2,2,`
瘴风 锋1 all3|4 venomed?spray2
撒网 术1 venom2|3 group?slow1
蜂针阵 御1 armor4|6 >impact:poison2
飞蝗 锋1 wild2|3 venom1|2
青烟帐 御1 armor3|5 group?venom2
瘟符 术0 poison1|2 >kill:venom3 exhaust
苦莲瓣 锋1 hit4|5 fallen?venom4
一传十 术1 spray4|6 poison2
五色蛛 锋2 all5|7 venomed?burst1
百花障 御2 armor8|11 brew3
烂柯 锋1 venomed?disarm1 hit4|6 exhaust
疫潮铃 术2 @close:venom1|2 ward1 exhaust
万蛊归巢 术2 venom3|4 spray5 burst1 exhaust
药山崩 锋2 all7|9 toxic?double,splash5 exhaust
`);
// 移花
S.addSet(2,3,`
接枝 御1 armor4|6 sick?mirror
七伤藤 锋1 sap1 hit7|9 weak1
解厄汤 术1 cleanse1|2 repair draw1
蝎尾刺 锋1 hit4|6 frail?poison3
苦肉方 御0 sap2 armor6|8
乌头 术0 sick?poison3|4 mirror exhaust
黄连 锋1 hit4|6 sick?weak2,repair
灵蛇换皮 御1 armor5|7 mirror exhaust
移花针 锋1 mirror pierce5|7 exhaust
枯木逢春 术1 cleanse2 kindled?regen3|4 exhaust
以毒制毒 术1 sap2 mirror burst1|2 exhaust
草木皆兵 术2 @debuff:mirror,armor3|5 sap1 exhaust
替身蛊 御1 vanish1 bewitch1 ward1|2 exhaust
生死同根 锋2 hurt2 leech5|7 venom3|4 repair exhaust
`);
// 听雨
S.addSet(3,0,`
听泉 锋1 hit4|6 drew?reserve1
雨打芭蕉 御1 armor4|6 still?draw1,toss1
随风入夜 术0 tuck1 draw2|3 exhaust
三叠 锋1 hit4|5 full?twice2
空弦 御1 last?armor3 armor4|6
采莲 术1 draw2|3 full?discount1
松花落 锋1 hit3|5 hand1
雨丝织网 御2 armor7|9 drew?cut3,draw1
闻笛下马 术0 draw1|2 >discard:armor3 exhaust
弦雨阵 锋2 all5|7 hand1
新雨后 术1 replace1|2 cadence?ward1 exhaust
空谷回音 术2 @draw:armor3|4 @discard:focus2 exhaust
急雨断岸 锋2 draw2|3 drawhit2 hand1 exhaust
万籁俱寂 御2 armor8|11 full?seal,vanish1 exhaust
`);
// 归流
S.addSet(3,1,`
回港 锋1 hit4|6 back1
拾音 术0 salvaged?draw1 back1|2 exhaust
系舟 御1 armor3|5 bank1 recall1
一苇渡江 术0 toss1 drift?qi1 draw1|2 exhaust
逆流破 锋1 hit5|7 cycle?pierce3
洗尘 御1 armor4|6 bury2
水下月 锋1 hit4|6 drift?mark2,draw1
拍岸 锋2 all6|8 haul2
顺风归帆 术1 back2|3 light1
流觞曲水 术1 cycle draw2|3 >shuffle:qi1
旋涡护体 御1 armor4|6 salvaged?keep,toss1
潮来潮往 术2 @shuffle:qi1,draw1|2 @discard:armor2 exhaust
倒卷江河 锋2 haul3 all5|7 cycle draw1 exhaust
锦鲤还乡 御2 armor8|11 recall2 light1 cycle exhaust
`);
// 悬音
S.addSet(3,2,`
沉音 术0 reserve1|2 tuck1
抛梭 锋1 hit4|6 pike3
明朝曲 御1 armor3|5 shield4
舷边候潮 锋1 hit4|6 bound?draw1,armor2
蓄声 术1 charge1 focus3|5 bank1
候风铃 御0 shield3|5 later?draw1 exhaust
隔江回响 锋2 hit7|10 later?twice4
寄雁书 术1 post draw1|2
音断潮生 御1 armor4|6 bound?hurry,reserve1
拾遗 术0 fates draw1|2 exhaust
先声夺人 锋1 hit4|6 bound?sealblade,focus2
三更渔火 术1 @delay:draw1,shield3|5 first exhaust
今夕何夕 术2 charge2 >turn:echo1,draw1|2 exhaust
风来满楼 锋2 all6|8 later?stun,sky2 exhaust
`);
// 借风
S.addSet(3,3,`
东风渡 术1 findspell discount1 >magic:armor2|4 exhaust
断竹声 锋1 hit4|6 spell?cut2
疾风袍 御1 armor4|6 spare?light1
平沙落雁 锋1 hit4|6 gasp?draw1,charge1
借势 术0 reset draw1|2
小楼听风 御0 armor2|3 bridge?sealward exhaust
一曲破阵 锋2 hit8|10 ritual?expose1,draw1
浪子回头 术1 toss2 cadence?qi1,armor2|4 exhaust
倒吹笛 术1 meter1 reserve1|2 exhaust
绕梁三日 御2 armor8|10 >magic:armor4,sealspell
无风起浪 锋1 hit3|5 surplus3
琴瑟和鸣 术2 @chant:draw1,armor3|4 sealspell exhaust
虚怀若谷 御1 armor4|6 gasp?qi1,draw2 exhaust
长风万里 锋3/2 all9 spare?surplus4 charge1 exhaust
`);
// 赤血
S.addSet(4,0,`
燃指 锋0 hurt1 hit4|5
献血灯 术1 hurt2 draw2|3 harden1
烫伤痕 御1 armor4|6 wound?armor3
燃筋 锋1 hurt1 hit5|7 wound?focus2
赤脚过炭 术0 hurt2 light1|2 bank1 exhaust
虎啸拳 锋1 hit5|7 scars?weak1
血线 御1 hurt1 armor7|9 >hurt:draw1
引火上身 术1 hurt2 feint2|3 draw1 exhaust
洗髓 锋1 health4|6 repair hit3|4
炽烈双掌 锋2 hurt2 twice6|7 wound?charge1
舍身相护 御1 hurt3 armor9|12 together1
赤心诀 术2 @hurt:feint2|3,armor3 exhaust
怒火燎原 锋2 hurt3 all7|10 rage2 exhaust
浴血战歌 术2 hurt4 strength2|3 @hurt:draw1 exhaust
`);
// 余烬
S.addSet(4,1,`
灰衣 御1 armor4|6 bewitch1 keep
拾炭 锋1 hit4|6 curse?pierce4
火塘 术0 cinder1 charge1|2 exhaust
吐焰 锋1 all5|7 cinder1
余温 术0 purge1 kindled?heal2|3 exhaust
守炉人 御1 armor4|6 curse?parry4
破瓦 锋1 hit4|6 outcast3
火尽星生 锋2 cinder1 hit10|12 >burn:mark3
焰心护身 御1 cleanse2 armor4|6 kindled?regen2 exhaust
送葬火 术1 exile2 draw1|2 burned1 exhaust
聚灰成刃 锋1 hit4|6 ash1 curse?blade1
炉火不灭 术1 @burn:heal1,armor2|3 cinder2 exhaust
劫火纹 御2 armor7|10 after1 outcast3 exhaust
灰飞烟灭 锋3 all11|14 cleanse3 kindled?slow2,draw2 exhaust
`);
// 野火
S.addSet(4,2,`
萤火拳 锋1 hit4|6 naked?mark2
长烟 术0 weak1 cinder1 focus3|5 exhaust
烽火连营 锋2 all7|9 fallen?charge1
赤阳铠 御1 armor4|6 power?parry3
烈火索 锋1 hit4|5 group?weak1,splash2
罡风 术1 feint1|2 blade1
烟雾弹 御0 armor3|4 lead?slow1 exhaust
油火箭 锋1 hit4|6 >kill:all4
火舞旋风 锋2 all6|8 power?pair2
百里焦土 术2 storm3|4 cinder1 open1 exhaust
点狼烟 御1 armor5|7 >attack:splash3,cut2
三阳开泰 锋3 all8|10 triple3 exhaust
天地洪炉 术2 @close:bolt3|5 @attack:feint1 exhaust
朱雀降世 锋2 all7|9 fallen?heal4,qi1 exhaust
`);
// 还阳
S.addSet(4,3,`
舔舐伤口 术0 wound?heal3|5 draw1 exhaust
抱薪 御1 armor4|6 crisis?regen2 exhaust
逆命 锋1 hit4|6 crisis?leech4 exhaust
饮火 术1 sick?repair,heal4 reserve1|2 exhaust
温血掌 锋1 hit4|6 wound?heal2 exhaust
垂死一跃 锋2 hit9|12 crisis?vanish1 exhaust
回光衣 御1 armor4|6 hitback?ward1
红药 术1 heal3|5 >hurt:heal3 first exhaust
反扑 锋1 hit3|5 hitback?rage2,weak1
薪火相传 术0 hurt2 together2|3 >ally:heal4 exhaust
九死一生 御2 armor8|11 crisis?keep,regen2 exhaust
不死鸟 术2 @turn:regen1 >hurt:heal5|7 exhaust
夺生 锋2 leech5|7 missing12 wiped?heal4 exhaust
踏破鬼门 御1 crisis?vanish1,draw2 armor4|6 exhaust
`);
// 连弩
S.addSet(5,0,`
弩机校准 术0 aim focus2|4 draw1 exhaust
飞蝗弩 锋1 wild2 wild2|3 built?wild2
交叉火力 锋1 hit3|5 drone1 group?splash2
火门闩 御1 armor4|6 >gear:shield3
双轨箭 锋1 twice2|3 aim
定星弩 锋1 mark1 hit4|6 marked?aim
半月匣 术1 forge1 tuck1 draw1|2
连发簧 术1 turret2|3 drone1 exhaust
隔山取火 锋2 pierce7|9 aim drone1
重型排弩 锋2 triple3|4 plant?drone1,cut1
铜片雨 御1 armor4|6 >gear:all3,mark1
雷火连射 锋2 hit6|8 drone2 turret2 exhaust
神机营 术2 @turn:oil1|2 @gear:armor3 exhaust
千里追魂 锋2 aim hit5|7 marked?drone3 exhaust
`);
// 改装
S.addSet(5,1,`
八角扳手 锋1 hit4|6 built?oil2
青铜外骨 御1 armor4|6 motor1
铜钉补缀 御0 armor2|3 built?shield2
换芯 术1 toss1 forge1|2
拧紧 术0 oil2|3 >gear:focus2 exhaust
临时支架 御1 armor4|6 oil2
蓄力匣 锋1 hit4|6 plant?charge1
炮膛预热 术1 oil3|4 turret2 aim exhaust
玉轴承 术1 forge1|2 >gear:draw1,shield2 exhaust
蒸汽喷射 锋1 all3|5 oil1 drone1 exhaust
拆装熟练 御1 armor3|5 >discard:forge1,draw1
百变机关箱 术2 @discard:forge1 @turn:toss1|2 exhaust
移山甲 御2 armor7|10 motor2 keep exhaust
一夜筑城 术3/2 barrier3 forge2 @gear:shield1 exhaust
`);
// 拆卸
S.addSet(5,2,`
弃械 锋0 built?salvage2 hit2|4 exhaust
零件回收 术0 scrap2|3 oil1 exhaust
退火盾 御1 armor4|6 rebuild1
卸载机芯 锋1 hit5|7 scrap1
过载器 术0 spark1|2 cinder1 exhaust
飞铆钉 锋1 pierce4|6 built?spark1 exhaust
破铜烂铁 御0 bewitch1 armor4|6 oil1
弹出座舱 御1 rebuild2 draw1|2 >turn:forge1 exhaust
废料弹 锋2 all5|7 salvage2 draw1 exhaust
逆拆 锋1 steal3|5 plated?forge1 hit3|5
回炉重铸 术1 salvage2 >turn:forge2|3 exhaust
止损阀 御1 plant?vanish1 rebuild1 armor4|6 exhaust
机关献祭 锋2 drone1 salvage3|4 burst1 exhaust
百废俱兴 术1 @burn:oil2|3 @shuffle:forge1 exhaust
`);
// 蜂巢
S.addSet(5,3,`
铜蜂 锋1 hit3|5 poison2 built?mark1
蜂蜡 御1 armor4|6 venomed?forge1
筑巢 术1 forge1|2 >turn:armor3
蜂拥 锋2 all5|7 plant?sky2,drone1
引香 术0 poison2|3 aim exhaust
蜇刺 锋1 hit3|5 marked?poison3
工蜂 御0 oil1 built?armor3|4 exhaust
蜂巢共振 锋1 hit4|6 venomed?drone1,mark1
蜂蜜陷阱 术1 weak1 venom2|3 >gear:poison1
女王指令 术1 forge1 aim >gear:venom2|3 exhaust
蜂翼甲 御1 armor4|6 plant?thorns1,ward1 exhaust
千巢万穴 术2 @gear:poison1|2 @poison:shield2 exhaust
破茧穿星 锋2 mark2 pierce7|10 plant?burst1,drone1 exhaust
蜂王苏醒 术2 forge2|3 venom2 @turn:aim exhaust
`);
// 星弦
S.addSet(6,0,`
引弓锁星 锋1 hit4|6 mark1 first
夜行袍 御1 armor4|6 marked?cut2
织星线 术0 mark1|2 trail exhaust
射日矢 锋1 pierce5|7 marked?focus2
星屑纷飞 锋1 all3|5 fated?arc2
藏星石 御0 shield3|4 arrow1 exhaust
拈弦 术1 sky1 orbit1 light1|2 exhaust
二星连珠 锋1 mark1 twice2|3 split?mark1
蔽月弓 锋2 all6|8 marked?open1,arc2
月轮盾 御1 armor4|6 catch1
北天门 术1 arrow2|3 focus3 >star:draw1 exhaust
璇玑图 术2 @turn:mark1|2 @star:armor2 exhaust
银河倒挂 锋2 sky2 all6|8 orbit1 exhaust
弦断星沉 锋3 hit12|16 detonate3 wiped?qi1 exhaust
`);
// 放电
S.addSet(6,1,`
贯云雷 锋1 mark1 bolt4|6
霹雳火 术0 detonate2|3 sky1 exhaust
雷鳞 御1 armor4|6 >star:parry2
落地闪 锋1 hit4|6 naked?bolt2
传导 术1 sky1 arc2|3 draw1
电蛇 锋1 wild3|4 marked?splash4
惊蛰 御0 armor2|3 mark1 >impact:bolt2 exhaust
震雷诀 术1 fated?stun detonate2|3 exhaust
雷锁 锋1 hit4|6 fated?weak2,cut2
地脉放电 锋2 all4|6 meteor2
避雷塔 御1 armor5|7 catch1 trail exhaust
雷车 术2 @star:bolt3|4 @turn:arrow1 exhaust
天罚 锋3 sky2|3 all8 meteor2 exhaust
电闪雷鸣 锋2 twice4|5 fated?stun,detonate2 exhaust
`);
// 挽月
S.addSet(6,2,`
月影 锋1 hit4|6 dusk?mark2
逐光 术0 bank1 light1 dawn?focus2|3 exhaust
盈亏 御1 armor4|6 dawn?arrow1 dusk?draw1
落霞箭 锋1 hit4|6 dusk?pierce3
观月台 术1 reserve1 sky1|2 first exhaust
清辉 御0 mark1 clean?armor3|4 exhaust
弯月镰 锋1 hit4|6 arc1 dusk?blade1
望舒 术1 trail draw2|3 marked?discount1 exhaust
寒宫桂影 御1 armor4|6 dusk?weak1,mark1
月华凝霜 锋2 pierce8|10 dusk?chill3 dawn?sky2
掬月 术0 recall1 held?mark2|3 trail exhaust
金乌西坠 锋2 hit8|10 dawn?mark3 dusk?detonate3 exhaust
斗转星移 术1 mapstar trail >turn:sky2|3 exhaust
万月潮 御2 armor8|10 sky1 catch2 orbit1 exhaust
`);
// 追猎
S.addSet(6,3,`
探路箭 锋0 hit2|3 fresh?mark1
追踪粉 术0 mark2|3 >kill:arrow2 exhaust
草丛伏击 锋1 marked?focus2 hit5|7
鹰眼 术1 seek mark1|2 light1 exhaust
截击 御1 armor4|6 swing?mark1,cut1
穷追不舍 锋1 hit4|6 near?stars2
试探步 御0 armor2|3 alone?arrow1 exhaust
白狼啸 锋1 hit5|7 marked?weak1,splash3
围猎 术1 expose1|2 group?sky2,draw1 exhaust
逐鹿原 锋2 hit9|12 wiped?arrow3,draw2
流火弹 锋1 pierce5|7 fated?execute8
百步穿杨 锋2 mark1 pierce9|12 fated?echo1 exhaust
枭首星 术1 @kill:sky2|3,qi1 arrow2 exhaust
天罗地网 御2 armor7|10 fated?stun mapstar trail exhaust
`);
// 焚书
S.addSet(7,0,`
烧纸钱 术0 purge1 kindled?gift4|7 exhaust
烫金笔 锋1 hit4|6 kindled?focus3
竹简成灰 御1 armor4|5 exile1
投薪 锋1 sink1 hit6|8
火漆印 术1 purge1 charge1|2 exhaust
篝火旁 御1 armor4|6 kindled?reserve1
纸上刀 锋0 hit2|3 blade1 curse?purge1 exhaust
卷入炉 术1 exile2 draw2|3 >burn:focus2 exhaust
焚琴 锋2 all6|8 purge1 kindled?sky1
浓墨护身 御2 armor7|10 sink1 after1
添柴加火 术0 sink2 burned1 reserve1|2 exhaust
文火慢炖 术2 @turn:exile1 @burn:armor3|4 exhaust
燃尽余生 锋2 hurt2 purge2 hit8|11 ash2 exhaust
无尽藏 御2 armor7|9 @burn:shield2|3 cleanse2 exhaust
`);
// 墨痕
S.addSet(7,1,`
泼墨山 锋1 all3|5 bunker?weak1
砚台 御1 armor4|6 spell?armor2,focus1
干笔 锋1 hit5|7 last?open1
点睛笔 术1 mark2|3 polish1 exhaust
笔走龙蛇 锋1 twice2|3 spell?mark2
挥毫 御0 armor2|3 focus2 exhaust
墨池 术1 bury2 draw2|3
墨色深处 锋1 hit4|6 salvaged?ash2
枯笔藏锋 御1 armor5|7 last?echo1 exhaust
飞白 锋1 pierce4|6 kindled?light1,draw1
腕下生风 术0 tuck1 >attack:focus2|3,blade1 exhaust
画地为牢 御1 armor4|6 marked?stun,lock exhaust
龙飞凤舞 锋2 all6|8 spell?blade2,echo1 exhaust
江山入画 术2 @magic:all2|3 @attack:armor2 exhaust
`);
// 回魂
S.addSet(7,2,`
招魂幡影 术1 revive1|2 bank1 exhaust
纸鹤还巢 御1 armor4|6 kindled?back1
往生帖 锋1 hit5|7 wiped?revive1
残篇 术0 exile1 revive1 focus1|2 exhaust
旧墨痕 御1 armor4|6 embers?keep
归魂灯 锋1 hit4|5 embers?leech3
补遗 术1 back1 revive1|2 exhaust
落花重开 术1 revive1 polish1 light1|2 exhaust
纸马过门 锋2 hit8|11 revive1 kindled?focus2
引魂香 御1 armor5|7 >burn:revive1 exhaust
再版 术0 exile1 >turn:revive1|2 exhaust
借尸还魂 锋2 hit8|11 wiped?revive2,qi1 exhaust
死生簿 术2 @turn:revive1 @burn:bolt2|3 exhaust
倒流时光 御2 armor8|10 revive2 cycle shield3 exhaust
`);
// 劫字
S.addSet(7,3,`
误笔 锋1 bewitch1 hit7|10
涂抹 御1 armor4|6 cleanse1
废稿 术0 bewitch1 draw2|3 exhaust
落款 锋1 hit4|6 curse?mark2,weak1
污纸 术0 curse?draw2|3 purge1
抹除 锋1 cleanse1 hit4|6 kindled?bolt3
红批 御1 armor4|6 outcast2
封笔 锋2 hit10|13 bewitch1 chanting?seal
书蠹 术1 bury3 cleanse2 draw1|2
避讳 御0 curse?armor6|8 ward1 exhaust
篡史 术1 bewitch2 echo1 charge1|2 exhaust
万卷皆空 术2 cleanse5 @burn:all2|3 exhaust
判官勾魂 锋2 outcast4 hit8|11 curse?execute12 exhaust
改命丹书 御2 armor8|11 cleanse3 kindled?heal5,charge1 exhaust
`);
// 望潮
S.addSet(8,0,`
月牙斩 锋1 hit4|6 high?pierce2 ebb?flood
海螺盾 御1 armor4|6 ebb?shield2
起舞 术0 flip draw1|2 exhaust
踏潮步 锋1 flood hit5|7
潮汛令 术1 flood focus3|5 seek
浪涌拳 锋1 hit4|6 surge?open1
迎风披帛 御1 armor4|6 high?mark2
鳍光 锋0 pierce2|3 high?cut1
踏歌行 术1 high?draw2|3 bank1 light1
升龙水 锋2 hit8|11 high?all4
抱潮月 御1 armor5|7 high?surflock
浪峰折首 锋2 high?shred hit10|13 wiped?surflock
碧鳞织浪 术1 flood sky1|2 >attack:draw1 exhaust
凌空月轮 锋1 high?twice2 pierce3|5 exhaust
弓背跃 御1 armor4|6 high?vanish1 drain exhaust
龙吸水 术2 @change:all2|3 flood draw1 exhaust
一线潮 锋2 high?echo1 all6|8 drain exhaust
天河开闸 锋3 flood all8|11 foam2 surflock exhaust
`);
// 海退
S.addSet(8,1,`
浅滩 御1 drain armor5|7
拾贝 术0 ebb?chip1 back1|2 exhaust
回流踢 锋1 hit4|6 ebb?armor3
沉沙 御1 armor4|6 ebb?weak1
潜游 锋1 pierce4|6 drain
水下呼吸 术1 drain reserve1|2 repair
近岸 御1 armor4|6 ebb?keep
沉珠 术0 drain tuck1 shield2|4 exhaust
礁岩步 锋1 hit5|7 ebb?steal3
半湾寂静 术1 ebb?vanish1 light1|2 exhaust
深水镜 御2 armor7|10 ebb?mirror,ward1
珊瑚林 御1 armor4|6 ebb?thorns1,bank1 exhaust
退千军 锋2 all6|8 ebb?slow1,charge1
息潮香 术1 drain regen2|3 surflock exhaust
藏海 御1 armor4|6 ebb?tuck1,draw2
不见底 御2 armor8|11 drain springs2 keep exhaust
明月无波 术2 @turn:drain @defend:armor2|3 exhaust
千帆已过 锋2 hit7|9 ebb?foam2,stun exhaust
`);
// 流转
S.addSet(8,2,`
双弧 锋1 hit3|5 flip surge?hit3
翻浪衣 御1 armor4|6 flip
汐刻 术0 flip reset focus2|4 exhaust
双鱼环 锋1 high?mark1 ebb?weak1 hit4|6 flip
溅玉 锋1 hit4|6 surge?splash3
回身拜月 御1 flip surge?armor2 armor3|5
倒影曲 术1 flip toss1 draw1|2
逆潮刃 锋2 hit7|9 foam2
往复 御1 armor3|5 springs1
海天一色 术1 flip surge?light1|2,draw1 flip exhaust
潮鸣 术1 @change:mark1|2 reserve1 exhaust
沧浪回 术0 flip bound?charge1|2 exhaust
高低手 锋1 high?hit3 ebb?armor3 flip hit4|6
白虹贯潮 锋2 foam2 flip pierce6|9
碧波双盾 御2 armor7|10 flip >change:keep,draw1
海眼 术2 @change:qi1,draw1|2 >turn:flip exhaust
满月回环 锋2 high?all5 ebb?armor6 flip foam2 hit4|6 exhaust
潮起千重 御2 springs2 flip @change:shield4|6 exhaust
`);
// 隔浪
S.addSet(8,3,`
留潮符 御1 armor4|6 surflock
水袖遥击 锋1 hit4|6 later?splash5
送月 术1 post shield3|5
下一朵浪 锋1 pike4|6 high?draw1
潮间歇 御0 armor2|4 bound?bank1 exhaust
海鸟投书 术0 post draw1|2 exhaust
暗潮来袭 锋1 hit4|6 bound?foam1
蓄浪 御1 shield4|6 later?keep armor2
月影迟 术0 reserve1|2 later?qi1 exhaust
蓝灯引路 术1 hurry bound?focus4|6 draw1
隔岸拍涛 锋2 hit8|11 bound?pike6
信潮 术1 post flip >delay:draw1|2 exhaust
留声潮 御1 armor4|6 fates light1 exhaust
夜渡 锋2 pierce8|10 later?cut4,arrow2
逆时沙漏 术1 fates charge1|2 surflock exhaust
万里潮书 术2 @delay:flip,armor4|6 post exhaust
潮来赴约 锋2 all6|9 later?echo1,draw1 flip exhaust
月沉复生 御2 armor8|11 >delay:heal4,charge1 drain exhaust
`);
// 聚宝
S.addSet(9,0,`
撒钱镖 锋1 cash1 hit3|5 poor?chip1
钱袋护心 御1 armor4|6 rich?ward1
开张 术0 chip1|2 draw1 exhaust
存金 锋1 hit4|6 poor?chip2
铜钱串 御1 armor4|6 chip1
讨彩头 术0 dicegift6|9 chip1 exhaust
守财奴 御1 armor5|7 rich?shield3
小本生意 锋1 hit4|6 profit1
渔利 术1 chip2|3 >kill:gift5 exhaust
积少成多 术1 chip1|2 >turn:chip2 exhaust
珠光宝气 御1 armor4|6 chip1 rich?draw1
日进斗金 锋2 hit7|10 profit1 rich?mark2
宝钞换银 术1 chip2 bewitch1 qi1|2 exhaust
揽客 锋1 hit4|6 fresh?chip2,gift4 exhaust
滚利 术1 invest3|4 draw1 bank1 exhaust
聚宝盆 术2 @turn:chip1|2 >pay:gift8 exhaust
富可敌国 锋2 hit6|9 profit2 rich?weak1 exhaust
万贯金身 御2 armor7|10 rich?barrier2,ward2 exhaust
`);
// 倾囊
S.addSet(9,1,`
掷金 锋1 cash1 hit4|6
买路钱 术0 bid2|3 exhaust
宝船船甲 御1 fund2 armor3|5
孤注 锋0 dice5|7 poor?hurt1 exhaust
解囊相助 术0 fund1 together2|3 exhaust
散财童子 锋1 cash2 splash3|5
挥霍 术1 chip1 buy2 draw1|2 exhaust
换药 术1 trade4|6 draw1 exhaust
千金一掷 锋2 cash4|5 paid?open1
余款 御1 armor5|7 paid?chip1,bank1
打点 术1 bid2 light1|2 focus2 exhaust
账房刀 锋1 hit4|6 paid?twice2
厚礼 御2 fund3|4 repair >turn:chip1 exhaust
雇佣 术1 buy1 paid?soldier2|3 exhaust
金雨漫天 锋2 all5|7 cash2 paid?splash4
酒肉穿肠 术1 @pay:shield3|5 chip2 exhaust
挥金如土 锋2 cash5|6 labor1 poor?qi1 exhaust
舍财免灾 御1 fund2 paid?vanish1,draw1|2 exhaust
`);
// 借贷
S.addSet(9,2,`
借条 术0 debt2|3 focus2 exhaust
短债 锋1 debt1 hit6|8
赊甲 御1 debt1 armor7|9
免息 术0 payoff2|3 draw1 exhaust
欠债还钱 锋1 hit4|6 owed?chip2
写欠契 术0 debt2 bid2|3 exhaust
预付 御1 armor4|6 invest2
抵押 锋1 debt2 cash1 hit4|6
还本 术1 chip1|2 payoff2 reserve1
套现 术1 debt3 buy2 draw1|2 exhaust
利滚利 锋2 hit7|9 owed?profit2,cut2
以物抵债 御1 purge1 payoff3 armor6|8
典当行 术1 bewitch1 payoff4 chip3|4 exhaust
白条兵符 术1 debt2 soldier2|3 guardline exhaust
追债人 锋1 hit4|6 owed?leech3,payoff1 exhaust
一笔勾销 术2 payoff7 repair @pay:draw1|2 exhaust
空手套金 锋1 debt4 cash3|4 poor?chip2 exhaust
金蝉脱壳 御2 armor6|9 owed?vanish1,payoff7 chip1 exhaust
`);
// 市舶
S.addSet(9,3,`
船税 锋1 hit4|6 coin3
验货 术1 polish1|2 draw1
行船险 御1 diceguard8|11 >hurt:chip2 exhaust
押大小 锋1 dice8|11 drew?chip1
路引 术0 dial1 bank1|2 exhaust
水手酬金 御1 armor4|6 paid?together2
捞偏门 锋0 dice4|6 gift2 cinder1 exhaust
压舱货 御1 armor4|6 salvaged?chip2
蛮夷珍货 术1 chip1 dicegift8|12 ward1 exhaust
走私道 锋2 pierce8|10 primed?cash2,draw1
开仓赈济 术1 fund3|4 paid?regen2 exhaust
大掌柜 锋2 hit8|11 labor1 chip1
舵盘赌局 术0 diceguard6|9 dice5|7 exhaust
行商驼队 术1 >turn:chip2|3,draw1 dial1 exhaust
逆市 御1 armor5|7 poor?chip2,discount1 exhaust
万商来朝 术2 @ally:chip2|3,qi1 @pay:together1 exhaust
黄金航线 锋2 coin6 hit7|10 wiped?gift18 exhaust
海市蜃楼 御2 diceguard14|18 >turn:chip2,draw2 vanish1 exhaust
`);
// 先锋
S.addSet(10,0,`
破军枪 锋1 hit4|6 front?muster1
据阵 御1 guardline armor4|6
举旗 术0 stance soldier1|2 exhaust
先登 锋1 vanguard hit5|7
敢死士 锋1 send1 hit4|6
前军护腕 御1 armor4|6 front?parry2
鼓噪 术1 soldier1 front?focus3|5
散兵箭 锋1 hit3|5 line?splash3
枪林 锋1 pierce4|6 army?weak1
右翼突袭 锋2 hit8|10 front?send2
背旗甲 御1 armor5|7 front?rally2 exhaust
挑战书 术0 vanguard open1|2 bait2 exhaust
长驱 锋1 vanguard muster2|3 lead?draw1
戟破天 锋2 shred hit8|10 front?muster1
先锋之志 术1 vanguard >kill:soldier2|3,armor4 exhaust
万人敌 锋2 all6|8 front?muster2,weak1 exhaust
大军压境 术2 @turn:soldier1 @attack:muster1|2 vanguard exhaust
风卷残云 锋3 all9|12 send3 wiped?rally3 exhaust
`);
// 屯守
S.addSet(10,1,`
盾兵 御1 soldier1 armor3|5
长枪拒马 锋1 hit4|6 rear?cut2
结寨 御1 armor4|6 rear?shield3
静旗 术0 guardline bank1|2 draw1 exhaust
弓手掩护 锋1 wild3|5 cover1
重盾步 御1 armor3|5 cover1
修寨兵 术1 repair rally1|2 armor2
守望相助 御0 rear?armor4|6 together1 exhaust
反冲锋 锋2 hit8|10 rear?bash50
号角长鸣 术1 rear?ward1 rally2|3 exhaust
盾后藏锋 御1 armor5|7 rear?blade1,focus2
虎牢阵 御2 guardline armor7|10 cover2 exhaust
拒敌于外 锋1 hit4|6 rear?chill3,mark1
合围 御1 armor4|6 army?slow1,keep exhaust
铁甲连环 术1 guardline >block:armor4|6,soldier1 exhaust
壁垒森严 术2 @defend:cover1 @block:rally1|2 exhaust
军令如山 御2 armor8|11 rear?cover2,ward2 keep exhaust
背水军 锋2 hit7|10 rear?muster2,bash50 exhaust
`);
// 变阵
S.addSet(10,2,`
阵前换马 锋1 stance hit4|6 line?mark1
重排 御1 stance armor4|6
左右开弓 锋1 front?pierce3 rear?armor3 stance hit3|5
换防令 术0 stance toss1|2 exhaust
雁行阵 锋1 hit4|6 march?draw1
折冲 御1 armor4|6 march?parry3
急行 术1 stance march?discount1,draw1|2 exhaust
步骑交替 锋2 hit7|10 stance march?muster1
鱼鳞阵 御2 armor7|10 rear?plate2 stance
锥形阵 锋2 vanguard hit8|10 march?open2,pierce3
鹤翼阵 术1 stance march?sky2|3,draw1 exhaust
梅花阵 御1 cover1 stance >march:shield4|6 exhaust
回马令 术0 stance >attack:stance,focus2|4 exhaust
金鼓齐鸣 锋1 muster1 stance cover1 draw1|2 exhaust
虚实阵 御1 armor4|6 stance march?push,cut1
八阵图 术2 @march:draw1|2,qi1 stance exhaust
风林火山 锋2 front?all5 rear?armor6 stance muster2|3 exhaust
首尾相顾 御2 guardline cover2|3 >impact:vanguard,muster2 exhaust
`);
// 征召
S.addSet(10,3,`
点兵 术1 soldier2|3 first exhaust
募乡勇 锋1 hit4|6 line?rally1
辎重队 御1 armor4|6 rally1
老卒还乡 术0 retire2|3 exhaust
磨枪 锋0 hit2|3 army?focus3
战地驿站 术1 together1 soldier1|2 draw1 exhaust
卒伍冲杀 锋1 send2|3 wiped?soldier1
伤兵营 御1 armor4|6 retire1 heal2 exhaust
军粮 术1 rally1|2 >soldier:armor4,draw1 exhaust
教头 锋1 hit4|6 >soldier:focus3
开拔 锋2 soldier1 hit7|10 army?muster1
援军夜至 御2 armor7|10 rally2 >turn:guardline exhaust
投石小队 锋2 send2 all4|6 group?mark2
击楫 术0 hurt2 soldier2|3 light1 exhaust
解甲归田 术1 retire2 rear?heal3|5 ward1 exhaust
四海从军 术2 @kill:soldier2 @soldier:armor2|3 soldier1 exhaust
虎贲出征 锋2 muster2|3 send3 >turn:soldier2 exhaust
烽火不息 御2 armor8|10 @turn:soldier1 @march:shield2 exhaust
`);
// 化蝶
S.addSet(11,0,`
蝶刃 锋1 hit4|6 choir?awaken1 butterfly1
入茧 御1 armor4|6 cocoon1
唤梦 术0 awaken1 draw1|2 exhaust
采梦花 术1 butterfly2|3 exhaust
蛹衣 御1 armor4|6 soul?ward1 exhaust
飞梦 锋0 hit2|3 soul?mark1 exhaust
月下笼 术1 cocoon2|3 reserve1 exhaust
绸翼 御1 armor4|6 butterfly1
满庭芳 锋1 hit4|6 choir?sky1
蝶引 术0 butterfly1 bank1|2 exhaust
茧中丝 御1 armor4|6 choir?weak1,keep
化形 锋1 hit3|5 phantom1
卵石滩 锋2 hit8|10 butterfly2 choir?shield3
振翅 术1 butterfly1 phantomdraw2|3 exhaust
梦里花落 御2 armor7|9 cocoon2 >turn:ward1 exhaust
四时蝶谷 术2 @turn:butterfly1|2 @wake:armor3 exhaust
蝶海无边 锋2 all6|8 phantom2 choir?trail exhaust
羽化登仙 御2 armor7|10 butterfly2 choir?vanish1 exhaust
`);
// 惊梦
S.addSet(11,1,`
晨钟 锋1 awaken1 hit4|6
惊醒 术0 awaken2|3 wake?reserve1 exhaust
骤雨惊蝶 锋1 all3|5 awaken1
浅眠 御1 armor4|6 sleep1
梦中响箭 锋1 hit4|6 wake?open1
晨雾 御0 sleep1 ward1|2 exhaust
搅梦 术1 toss1 awaken1|2
夜惊 锋1 hit4|6 swing?awaken1,cut1
抱枕 御1 armor4|6 wake?draw1
醒魂钉 锋1 pierce4|6 wake?disarm1 exhaust
铃下魂 术1 awaken2 >wake:draw1|2,shield3 exhaust
叫更 御1 armor4|6 >impact:awaken2 exhaust
庄生梦 锋2 hit7|10 awaken2 wake?cocoon1
冷水沐面 术0 awaken1 wake?qi1,repair focus2|3 exhaust
三声鼓 御2 sleep3 armor6|9 >turn:awaken1 exhaust
长夜尽头 术2 @wake:draw1|2,qi1 butterfly1 exhaust
万梦齐鸣 锋2 phantom1 awaken6 wake?splash5|7 exhaust
魂归甲胄 御2 sleep5 armor5|8 >turn:cocoon2,keep exhaust
`);
// 魂渡
S.addSet(11,2,`
招蝶纸 术0 purge1 butterfly1|2 exhaust
烛照灵台 御1 armor4|6 kindled?butterfly1
转世 锋1 exile1 hit4|6 kindled?cocoon1
过桥人 术1 dream1 draw1|2 exhaust
坟前花 锋1 hit4|6 embers?awaken2
舍梦 御0 purge1 sleep1 armor2|4 exhaust
魂渡舟 术1 exile1 revive1 butterfly1|2 exhaust
旧影挥剑 锋1 hit4|6 twins?ash2
纸蝶障 御1 armor4|6 twins?after1,ward1 exhaust
梦回旧日 术1 dream2|3 light1 exhaust
引路烛 术0 sink1 cocoon1|2 draw1 exhaust
棺中之刃 锋2 pierce8|10 dream1 kindled?focus2
命轮 御2 armor8|10 purge1 kindled?sleep2
前世因 术1 bury2 >burn:butterfly2|3 back1 exhaust
还愿 术1 dream1 twins?heal3|5,ward1 exhaust
灵魂摆渡 术2 @burn:butterfly1 @wake:revive1|2 exhaust
生死一瞬 锋2 ash2 awaken2|3 wiped?revive2 exhaust
轮回不息 御2 armor7|10 dream2 butterfly2 >hurt:regen2 exhaust
`);
// 夜蛊
S.addSet(11,3,`
夜毒针 锋1 hit4|6 dust1
迷魂香 术1 poison2|3 butterfly1
蛾粉 御1 armor4|6 veil1
蓝斑蝶 锋1 poison2 hit3|5 soul?cut1
噬蛊 术0 serum2 butterfly1|2 exhaust
迷雾衣 御1 armor4|6 venomed?cocoon2
幻毒 锋1 hit3|5 venom1 wake?poison2
暮色瓶 术0 sap1 butterfly2|3 exhaust
毒茧 御1 sleep1 poison2|3 armor3
噬梦蛾 锋1 hit4|6 toxic?awaken2,heal1 exhaust
香消 术1 dust1 awaken1|2 >wake:weak1 exhaust
月蚀蛊 锋2 pierce8|10 venomed?phantom2 exhaust
鬼面盾 御1 veil2 armor5|7 toxic?parry3
幽谷回春 术1 poison2|3 >poison:butterfly2,heal2 exhaust
梦魇刺 锋2 hit7|10 dust1 toxic?pierce5
紫蝶瘴 术2 @wake:venom2|3 @poison:cocoon1 exhaust
月沉花海 锋2 venom2|3 phantom1 burst1 sleep2 exhaust
既生亦灭 术2 butterfly2|3 dust1 awaken3 serum4 exhaust
`);
// 江湖
S.addSet(-1,0,`
草鞋快马 术0 bank1 draw1|2 exhaust
挑衅 锋0 bait2 hit4|6
断锁 锋1 shred pierce4|6
金疮散 御1 armor4|6 hitback?heal2 exhaust
并刀 锋1 twice2|3 held?focus3
陌路义士 御1 armor4|6 together1
包扎 术0 wound?repair,regen2 reserve1|2 exhaust
石子问路 锋0 dice4|6 chanting?draw1 exhaust
赤膊上阵 锋1 bare?feint1 hit5|7
雇刀客 术1 coin5 blade2|3 exhaust
犬牙交错 锋1 hit4|6 group?arc2,weak1
冷面 御1 armor5|7 clean?parry3
挑灯看剑 术1 seek polish1|2 exhaust
探囊取物 锋1 hit4|6 marked?gift7,steal3 exhaust
放下屠刀 御0 purge1 armor4|6 >burn:ward1 exhaust
百战一心 术2 @heavy:draw1|2,focus2 first exhaust
刀剑无眼 锋2 wild5|7 wild5|7 shed exhaust
万家灯火 御2 armor8|11 together2 >ally:heal4 exhaust
`);
// 航行
S.addSet(-1,1,`
海图残片 术0 dial1 tuck1 draw1|2 exhaust
涨水桨 锋1 hit4|6 flip high?open1
紧帆 御1 armor4|6 start?charge1
压浪石 锋1 dice7|9 bound?cut3
渡口茶 术1 repair chip1|2 bank1
双桅 御1 armor3|5 sealward
探海钩 锋1 hit4|6 fish1
装船 术0 tuck2 reserve2|3 exhaust
海盐罐 御1 armor4|6 sick?ward1,draw1
风暴眼 术1 primed?stun push draw1|2 exhaust
走舸快船 锋1 hit4|6 bound?together2,bank1
星盘校正 术1 >needle:draw2|3,qi1 dial1 exhaust
水手长 御1 armor4|6 >ally:soldier2,focus2 exhaust
逆风行舟 锋2 hit8|10 later?dial1,charge1 exhaust
篷布 御1 armor4|6 post retain
海上长城 御2 armor7|10 @ally:keep,shield4 exhaust
指南神车 术2 @needle:sky2|3,draw1 dial2 exhaust
鲸落万物生 锋3 all10|13 wiped?heal5,dial1 exhaust
`);
// 卜算
S.addSet(-1,2,`
签筒 术0 diceguard5|7 toss1 exhaust
抛贝 锋1 dice8|11 mark1
水镜占 御1 diceguard9|12 bank1
卦变 术1 flip stance draw2|3 exhaust
雷火签 锋1 dice9|12 cinder1 blade1
签外签 术0 lead?draw1 dicegift8|12 exhaust
天机难测 锋1 wild3|4 dice5|7
紫微光 御1 armor4|6 fated?charge1
迟来福 术1 dicegift9|14 >turn:draw2,ward1 exhaust
险中生 御1 diceguard9|12 crisis?keep,draw1
正反两面 锋1 dawn?pierce5|7 dusk?weak2 dice4|6
因果线 术1 >hurt:bolt5|7 >block:draw2 exhaust
卜星 锋2 sky1 dice10|14 orbit1
诸事皆宜 术1 mixed?qi2,armor4 diceguard5|7 exhaust
绝处逢生 御1 armor4|6 crisis?diceguard8,regen2 exhaust
天书改命 术2 @turn:diceguard5|7 >hurt:repair,heal3 exhaust
卜天问地 锋2 dice11|15 diceguard9|12 >kill:gift12 exhaust
乾坤再造 术2 replace2|3 polish2 light2 exhaust
`);
// 异宝
S.addSet(-1,3,`
梦蝶玉 御1 armor4|6 butterfly1 soul?bank1
九环刀 锋1 hit4|6 ready?blade1,focus2
风雷翅 术1 forge1 arrow2|3 aim exhaust
葫芦藤 术1 regen2|3 sap1 venom1 exhaust
折扇挡 御1 armor4|6 chip1 paid?cut2
白骨笛 锋1 hit4|6 purge1 soul?awaken1
火浣布 御1 armor4|6 >burn:repair,regen1 exhaust
北辰箭 锋2 mark2 pierce8|11 arrow1
锁魂瓶 术1 >kill:butterfly2|3,draw2 weak1 exhaust
阴阳刀 锋2 high?leech4 ebb?poison4 hit6|9 flip exhaust
金丝甲 御2 armor8|11 rich?fund2,keep exhaust
通天梯 术1 polish2|3 light1 >heavy:draw1 exhaust
兽面铜牌 御1 armor4|6 >impact:vanguard,muster2 soldier1 exhaust
莲台 术2 @turn:ward1 @defend:heal1|2 exhaust
照夜珠 术1 mark2|3 butterfly2 >star:awaken1 exhaust
镇魂古钟 御2 armor7|10 slow1 cleanse3 >block:all4 exhaust
穿界梭 锋2 pierce8|11 later?stun,draw1 post exhaust
山海归一 术3/2 @chant:sky1,shield3 @delay:draw1,focus2 sealspell exhaust
`);
})(globalThis.ShanhaiLib);
