/* 玩家学堂与掌印试炼。教学只记录章节进度，试炼不写入会籍和战绩。 */
window.Lab89=(()=>{
'use strict';
const C=Credit89,$=id=>document.getElementById(id),make=id=>{const el=document.createElement('dialog');el.id=id;document.body.append(el);return el};
const guide=make('guide89'),lab=make('labBox89');
const btn=(cmd,t,cls='')=>'<button data-g89="'+cmd+'" class="'+cls+'">'+t+'</button>';
const chapters=[
 ['初入万史','大厅顶部可查看元宝、钻石、信用卡和来信。金色礼物可一次领取多项奖励。','领取版本补偿，先打开哪里？','邮箱','钱庄','主公收信，四档 RTX 各 1,280 张，另有 288 额度。'],
 ['基础牌局','用临时借将学习出牌、谋略与技能。16 步实战有独立的聚光灯指引。','想用锦囊补两张牌，选哪张？','无中生有','闪','先补牌再出杀。点击下方按钮即可进入原版 16 步引导。'],
 ['进阶谋略','谋略点数可以重铸和发出战术指令。技能窗口展示武将的发动条件及觉醒进度。','手中有一张暂时不需要的牌，如何换牌？','重铸','结束回合','横屏时轻触谋略可展开指令，点技能查看发动条件。'],
 ['天机招募','直接点显卡切换。5070 只出小道具。5070 Ti 最高出精良武将，神话卡 5080 最高出史诗武将。5090 每 128 抽保底，出将后至臻概率 0.05%。抽到至臻仅得凭证，须在图鉴达标后付钻招募。','想抽至臻招募凭证，选哪一档？','RTX 5090','RTX 5080','不同档位分别扣库存与记录保底。'],
 ['点将换将','选将时，点将卡允许指定已解锁且未被封禁的主将，换将卡可以刷新候选。','想直接选心仪武将，用哪种卡？','点将卡','换将卡','在行囊可预览道具和获得渠道。'],
 ['凌霄金库','进入百宝箱的 VIP 中心，免费申领虚拟卡，选择 16 位游戏编号和独立的 6 位游戏密码。仅开卡后计时。','五人存活的一整轮常规局计入多少额度？','0.500','0.100','每轮每位存活玩家折算 1 分钟，额外回合不计。点顶部缩略图可翻面。'],
 ['模拟充值','演练余额 100 CNY。钻石每档每月首充双倍，买 10 送 10。本次演练不使用真实存档。','选择 68 档，首充可得几颗钻石？','2 钻','1 钻','模拟到账 2 钻，演练余额 32。实际购买需验证游戏密码。'],
 ['会员权益','招募月卡原价 1,744,400 元宝加 36 额度。演练账户有 1,444,400 元宝，差额 300,000 按 6 换 60,000 的比例换算。','此次共需多少额度？','66 CNY','36 CNY','第一步确认补差 30，第二步确认合计 66 并输入游戏密码。单项不超过 360 天。'],
 ['九州钱庄','存款有不同期限。单年定存年利率为 15%，提前支取前先看结算提示。','本金 10,000 存满一年，利息是多少？','1,500 元宝','150 元宝','留足对局和购买道具所需的可用元宝。'],
 ['一纸风云','简化身份局选用精简技能与牌库，独立于常规玩法。身份目标显示在战场。','进入简化局会改动常规技能吗？','保留原技能','永久化简','点选头像可查本局技能。电脑也遵守封将规则。'],
 ['群英扑克馆','先选玩法和牌桌，再看倍率与结算条件。斗地主失利会扣元宝。','提高倍率会影响什么？','输赢金额','发牌顺序','会籍增加奖励，不改变牌序。'],
 ['鹤影潮生','选将或暂停时可切换化简版，自动成长，每 10 级自选进阶。敌弹赤金黑边，己方蓝紫光带。','迎面出现赤金弹幕时怎么做？','侧移或借墙','原地接住','闪身冷却 11 秒，可缩短至 8 秒。每局最多使用 3 张复活卡。'],
 ['神兵进阶','开局 5 个栏位，每 20 级加一栏，主武器不可替换。','装备满了，仍想保留当前组合？','放弃替换','卸下主武器','按 F 保留装备，仍获本次升级基础成长。'],
 ['山海远征','常驻敌军不断补充，密集波次额外涌来。每五波注意旗卫，沿箭头夺旗。首领两位一组，每波自动存档。','易、中、难委托分别有多少波？','80 / 140 / 288','8 / 14 / 28','清理首领、完成双目标和夺旗。续战沿用复活次数。'],
 ['祥学赐福','牌堆固定一张。使用后原将手牌、装备与判定区封存。孙宏祥满血出阵，摸到手牌上限。','变身后能否使用原来的牌？','不能','可以','使用当轮计入三轮，期满或化身体力耗尽立即恢复原角色。'],
 ['万象奇物','从行囊进入奇物阁。旧物可熔铸、战备可携带，接力委托可跨模式完成。','如何打造金翎扇？','集齐四象印','重复领取旧邮件','每天各馆前三胜可获对应印记。两枚相同印记可换一枚相邻印记。'],
 ['书信归档','邮箱保留本次山海劫补给和三封高额补偿。','在哪里领取节礼和累签礼？','万史历','钱庄','在万史历打开活动与结算，按礼单所示的期限领取。']
];
const head=t=>'<header><h2>'+t+'</h2>'+btn('close','✕')+'</header>';
let chapter=-1,host,battle=null,demo,live=false;
const mark=()=>PROFILE.guide89||[];
function school(n=-1,msg=''){
 host=PROFILE;chapter=n;
 const row=chapters[n];
 if(!row)guide.innerHTML=head('万史学堂')+'<div class="body89"><div class="school89">研习进度　'+mark().length+' / '+chapters.length+'</div><p>任意选章练习。每章首通得 8,888 元宝、88 声望、点将卡、换将卡和 RTX 5090。全章通关另有钻石奖励。演练不会扣除道具或信用额度。</p><div class="chapters89">'+chapters.map(([t],i)=>btn('lesson:'+i,(mark().includes(i)?'✓ ':String(i+1).padStart(2,'0')+'　')+t)).join('')+'</div></div>';
 else{
 const ok=msg==='ok',answers=[btn('correct',row[3]),btn('wrong',row[4])];if(n%3!==0)answers.reverse();
 guide.innerHTML=head((n+1)+' · '+row[0])+'<div class="body89"><div class="school89">'+row[0]+'</div><p>'+row[1]+'</p><h3>'+row[2]+'</h3>'+
 (ok?'<p>'+row[5]+'</p>'+([6,7].includes(n)?btn('demo','收银台演练','primary89'):n===1?btn('actual','实战 16 步','primary89'):''):'<div class="buttons89 focus89">'+answers.join('')+'</div><p>'+msg+'</p>')+
 '<div class="buttons89">'+btn('lesson:'+(n-1),'上一步')+btn('lesson:-1','目录')+btn('lesson:'+(n+1),ok?'下一章':'跳过')+'</div></div>'
 }
 if(!guide.open)guide.showModal();guide.scrollTop=0
}
function exercise(phase){
 const sub=chapter===7;
 guide.innerHTML=head('模拟收银 · 仅首通奖励入账')+'<div class="body89">'+Skins89.card({issued:true,number:'0000000000000089'},0,true)+
 (phase===0&&sub?'<p>缺少 300,000 元宝。使用 30 额度补差？</p>'+btn('trial:1','确认等比兑换','primary89'):phase===2?'<div class="victory89"><strong>成</strong><p>'+(sub?'演示会籍生效 · 剩余 34':'演示到账 2 钻 · 剩余 32')+'</p></div>':'<p>演示余额 100，'+(sub?'会籍 36 ＋ 补差 30，共 66。':'首充 68 额度，获得 2 钻。')+'使用演示密码，无需输入个人信息。</p>'+btn('trial:2','演示密码 ••••••　确认','primary89'))+btn('lesson:'+chapter,'返回')+'</div>'
}
guide.onclick=e=>{
 const el=e.target.closest('[data-g89]');if(!el)return;const [k,v]=el.dataset.g89.split(':');
 if(k==='close'||host!==PROFILE)return guide.close();
 if(k==='lesson')school(+v);
  if(k==='correct'&&chapters[chapter]){
  const r=WssScholar119.settle({guide89:[...new Set([...mark(),chapter])]});
  school(chapter,r.ok?'ok':r.note);
  if(r.ok&&r.note){const el=document.createElement('p');el.textContent=r.note;el.style.color='#ffda88';guide.querySelector('.body89 .school89')?.after(el)}
 }
 if(k==='wrong')school(chapter,'再看看上面的提示，重新试一次。');
 if(k==='actual'){guide.close();$('admin-modal').classList.add('hidden');$('btn-rules-launch-tut').click()}
 if(k==='demo')exercise(0);
 if(k==='trial'){
  exercise(+v);
  if(+v===2&&(chapter===6||chapter===7)){
   const r=WssScholar119.settle({checkout119:[...new Set([...(PROFILE.checkout119||[]),chapter-6])]});
   const msg=document.createElement('p');msg.textContent=r.note||'本项首通奖励已领。';msg.style.color='#ffda88';
   guide.querySelector('.victory89')?.after(msg)
  }
 }
};
document.addEventListener('click',e=>{if(e.target.closest('[data-guide89]')){$('wss-toolbox-pop').classList.add('hidden');school()}});
const input=(id,v,max=1000000)=>'<input id="'+id+'" type="number" min="0" max="'+max+'" value="'+v+'" inputmode="decimal" step="any">';
const pick=(id,arr)=>'<select id="'+id+'">'+arr.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select>';
const num=(id,max=1000000,min=0)=>Math.min(max,Math.max(min,Math.trunc(+$(id).value||0)));
function paintLab(){
 const c=live?C.read():demo.credit89;
 lab.innerHTML=head('掌印 · 凌霄试炼')+'<div class="body89"><div class="buttons89">'+btn('temp','临时演练',live?'':'primary89')+btn('live','正式修改',live?'primary89':'')+'</div><p id="labStatus89">'+(live?'每次操作会改变当前存档。':'当前为独立副本，关闭即丢弃。战场设置仅用于试炼局。')+'</p>'+
 '<small id="labSummary89">当前额度 '+C.fmt(c.balance+c.pending)+'</small><details open><summary>金库与信用卡</summary>'+input('quota89',288)+
 '<div class="buttons89">'+btn('add','增加')+btn('sub','减少')+btn('set','设定')+'</div>'+
 (!live?btn('fake','快速开测试卡')+btn('new','重置测试卡'):'')+
 pick('charge89',[...C.config.gems.map(x=>x[0]+' · '+x[1]+' 钻'),...C.config.gold.map(x=>x[0]+' · '+x[1]+' 元宝')])+
 btn('pack','模拟档位发放')+btn('first','重置月首充')+'<p>卡面编号 1 – 1000</p>'+input('skin89',1,1000)+btn('unlock','解锁并切换')+btn('all','全部卡面')+btn('clear','还原卡面')+'</details>'+
 '<details><summary>会籍、退款、补偿</summary>'+pick('pass89',Club82.plans.map(p=>p.name))+'剩余天数'+input('days89',450,36000)+btn('join','设置会籍')+btn('full','全部开通')+btn('refund','预览超期退款')+btn('reward','演练补偿领取')+'</details>'+
 '<details><summary>万象奇物</summary>'+pick('oddKind891',Relics891.names)+input('oddQty891',1,50)+btn('oddGive','添加奇物')+'</details>'+
 '<details><summary>定向招募</summary><p>仅作用于 5090。武将编号优先，填 0 关闭定向。正式修改持续到取消。</p>'+pick('force89',['按原概率','凡品','精良','史诗','传说','神话','至臻'])+input('hero89',0)+btn('force','确定规则')+btn('off','取消指定')+'</details>'+
 '<details><summary>鹤影潮生 · 临时试炼</summary><p>仅下一局生效，无战绩、奖励和存档。指定起始波仅限闯关与无尽。</p>武器编号 1–1500，0 关闭'+input('weapon89',0,1500)+'初始栏位'+input('cap89',5,64)+'攻击倍率'+input('attack89',1,20)+'起始波'+input('wave89',1,288)+['无敌','冷却归零','无限刷新','召唤首领'].map((s,i)=>'<label><input type="checkbox" id="check89'+i+'">'+s+'</label>').join('')+btn('battle','设置下一局')+btn('stop','取消试炼')+'</details>'+
 '<details><summary>万史学堂</summary>'+pick('lesson89',chapters.map(s=>s[0]))+btn('jump','跳转教学')+btn('reset','重置研习进度')+'</details><div class="labRead89" aria-live="polite"></div></div>'
}
function init(){host=PROFILE;live=false;demo={credit89:C.copy(),club82:structuredClone(PROFILE.club82||{}),yuanbao:PROFILE.yuanbao,diamonds:PROFILE.diamonds||0};paintLab();lab.showModal()}
$('lab89').onclick=init;
lab.addEventListener('close',()=>{demo=null;live=false});
lab.onclick=e=>{
 const el=e.target.closest('[data-g89]');if(!el)return;
 const k=el.dataset.g89,out=lab.querySelector('.labRead89');
 function say(s){out.textContent=s;out.scrollIntoView({block:'nearest'})}
 if(host!==PROFILE||k==='close')return lab.close();
 if(k==='temp'||k==='live'){live=k==='live';paintLab();return}
 if(k==='jump'){school(num('lesson89',chapters.length-1));return}
 if(k==='stop'){battle=null;return say('已取消试炼')}
 if(k==='battle'){
  const [god,fast,roll,boss]=[0,1,2,3].map(j=>$('check89'+j).checked);
  battle={god,fast,roll,boss,weapon:num('weapon89',1500),wave:num('wave89',288,1),cap:num('cap89',64,5),power:num('attack89',20,1),owner:C.who()};return say('下一场新战斗已设置为试炼。续战不受影响。')
 }
 const p=live?PROFILE:demo,c=structuredClone(p.credit89||C.fresh()),patch={},n=Math.round(Math.min(1e8,Math.max(0,+$('quota89').value||0))*1000);
 const d=Club82.today(),plan=Club82.plans[num('pass89',5)],days=num('days89',36000),idx=num('skin89',1000,1)-1;
 let msg='已处理',change=false;
 switch(k){
  case 'set':case 'add':case 'sub':{const field=c.issued?'balance':'pending',old=c[field];c[field]=k==='set'?n:Math.max(0,old+(k==='sub'?-n:n));C.trace(c,'掌印调整',c[field]-old);change=true;break}
  case 'fake':if(!live){c.issued=true;c.number=C.random();c.balance+=c.pending;c.pending=0;change=true;msg=c.number}break;
  case 'new':if(!live)patch.credit89=C.fresh();break;
  case 'first':c.first={};change=true;break;
  case 'pack':{
   const j=num('charge89',10),o=C.charge(j<5?'gems':'gold',j<5?j:j-5,c);
   if(j<5){patch.diamonds=(p.diamonds||0)+o.bonus+o.qty;patch.source81='掌印测试';c.first={...c.first,[j]:o.month}}else patch.yuanbao=p.yuanbao+o.qty;
   change=true;msg=o.label;break}
  case 'unlock':if(!Skins89.owned(c,idx))c.skins.push(idx);c.skin=idx;change=true;break;
  case 'clear':c.skin=0;c.skins=[];change=true;break;
  case 'all':c.skins=Array.from({length:1000},(_,i)=>i).filter(i=>Skins89.skin(i).tier);change=true;break;
  case 'refund':return say(C.refund({[plan.key]:{start:d,end:d+days-1}},d,[plan])?.text||'未超过 360 天，无需退款。');
  case 'reward':if(live)return say('领取演练请切换至临时副本。');if(p.claimed)return say('该副本已领取');patch.claimed=true;c[c.issued?'balance':'pending']+=288000;change=true;patch.bag=Gifts813.bagWith(C.letters().find(l=>l.id==='comp89').items);msg='四档各 1,280 张 · 288 额度';break;
  case 'join':case 'full':patch.club82={...p.club82};for(const x of k==='full'?Club82.plans:[plan]){
   if(!days)delete patch.club82[x.key];else patch.club82[x.key]={start:d,end:d+Math.min(360,days)-1,paid:d,v821:true,bonus:d,boxDay:d}
  }msg='剩余 '+Math.min(days,360)+' 天';break;
  case 'off':patch.lab89={};break;
  case 'force':{const forceHero=num('hero89'),quality=['','fine','rare','epic','legendary','mythic','prestige'][num('force89',6)];
   if(forceHero&&!gachaHeroPool().some(h=>h.id===forceHero))return say('请选择尚未拥有且未取得凭证的武将编号');
   patch.lab89={forceHero,quality};msg='定向 '+(forceHero||quality||'已停止');break}
  case 'oddGive':{
    const key=Relics891.base()+num('oddKind891',15),qty=num('oddQty891',50,1);
    const bag=patch.bag={...p.bag,items:{...p.bag?.items}};
    bag.items[key]=(bag.items[key]||0)+qty;msg=WSS_ITEMS.get(key).name+' × '+bag.items[key];break
  }
  case 'reset':patch.guide89=[];break;
  default:return
 }
 if(change){c.revision++;patch.credit89=c}
 if(live){if(!confirm('确认修改当前正式存档？此操作无法自动撤销。'))return;if(!C.check()||!W81.persist(patch))return say('保存失败');Club82.refresh()}
 else Object.assign(demo,patch);
 const v=p.credit89||C.fresh();$('labSummary89').textContent='额度 '+C.fmt(v.balance+v.pending);
 if(k==='pack'){out.innerHTML='<div class="victory89"><strong>赏</strong><p>'+msg+'</p></div>';out.scrollIntoView({block:'nearest'})}
 else say(msg+' · '+(live?'正式存档':'临时副本')+' · 额度 '+C.fmt(v.balance+v.pending)+' · 皮肤 '+(v.skins.length+100))
};
window.addEventListener('wss-entered',()=>{battle=null;lab.close();guide.close()});
return {get battle(){return battle?.owner===C.who()?battle:null},take(){const temp=this.battle;battle=null;return temp},get testing(){return lab.open||guide.open||!!window.testWave89?.()}}
})();
