window.Weapons89=(()=>{
'use strict';
const families='飞剑 铳炮 光束 元素 机关 法阵 弹射 毒雾 虚空 神话'.split(' ');
const names=[
 '龙吟 青霜 断水 玄铁 星痕 碧落 流萤 斩月 游燕 天问',
 '火铳 轰雷 玄炮 铁雨 赤焰 贯日 蛟怒 神机 猎隼 天崩',
 '光棱 极昼 蓝移 冰镜 量子 熔核 磁轨 辉光 星轨 电弧',
 '火莲 冰魄 惊雷 风涡 沧浪 烬雨 霜潮 赤电 天岚 龙息',
 '灵狐 朱鸟 霜狼 飞鸢 玉兔 灵猫 丹鹤 白鹿 玄蜂 鳞龙',
 '金钟 八卦 月轮 白虹 封灵 宿星 太极 甘露 星斗 两仪',
 '风轮 飞星 镰月 燕返 玉环 新月 雷梭 星盘 碎羽 回光',
 '蚀露 曼陀 翠瘴 蛇吻 夜兰 腐叶 瘟针 毒藤 蝶梦 幽蛊',
 '星门 坍缩 暗潮 时隙 星渊 天枢 虹桥 浮屠 封界 归墟',
 '女娲 东皇 伏羲 神农 盘古 共工 应龙 后羿 夸父 精卫'
].map(x=>x.split(' '));
const runes=['流星','双生','千叶','镇岳','回澜'],list=Array.from({length:500},(_,id)=>{
 const f=Math.floor(id/50),j=Math.floor(id/5)%10,v=id%5;
 const cd=([.67,.92,1.18,1.36,.79,1.47,.94,1.31,1.51,1.64][f])*(.8+j*.044)*[.79,1.04,1.17,1.35,1.08][v];
 const speed=385+j*23,range=76+4*j,shots=[1,2,3,1,2][v],dmg=+(cd*[22,20,18,17,22,17,21,15,16,18][f]*[1,.68,.51,1.18,.69][v]).toFixed(2);
 return {id:50000+id,art89:id,f,j,v,name:runes[v]+' · '+names[f][j],i:[3,0,1,11,7,14,6,12,19,9][f],k:v===3?2:-1,e:f===7?3:f===3?[0,1,2,4,9][j%5]:-1,form:0,dmg,cd,shots,range,speed,r:1,
 info:families[f]+' · '+['追踪飞剑','弹头爆破','贯穿射线','延迟落印','环绕召唤','近身法阵','回旋两击','持续腐蚀','牵引敌群','神雷跳跃'][f]+' · '+['快速施放','双重齐发','三重散射','扩域重击','交替回响'][v]}
});
list.push(...Forge91.list);
const cap=r=>Math.max(r.arms.length,(r.baseSlots91||(r.solo89?1:Math.max(5,r.lab89?.cap||5)))+Math.floor(r.level/20));
function weapon(id,q=1){
 const w=list[id];return {...w,r:q,dmg:+(w.dmg*(1+q*.19)).toFixed(2)}
}
function icon(w){
 if(w.art89>=500)return Forge91.icon(w);
 if(w.art89==null)return WSSLand88.icon(w.i);
 const id=Math.floor(w.art89/5)%50;
 return '<i aria-hidden="true" class="relic89" style="background-image:url(ink/relic89-'+Math.floor(w.f/5)+'.webp);background-position:'+id%10/9*100+'% '+Math.floor(id/10)*25+'%;filter:hue-rotate('+w.v*24+'deg)"></i>'
}
function cast(w,r,t,a,k,shot,api){
 if(w.art89>=500)return Forge91.cast(w,r,t,a,k,shot,api);
 const {fx,point,angle,dist,warn,strike}=api;
 const size=w.range*k,c=w.color;
 const d=w.dmg*Math.min(1,4.7/Math.max(1,r.arms.length-1));
 const targets=w.f===9?r.enemies.filter(b=>b.hp>0&&dist(b,t)<size*2).sort((b,h)=>dist(t,b)-dist(t,h)).slice(0,7):[];
 const orb=point(r,r.t*2.6+w.j*2.4,61+w.j*2);
 for(let z=0;z<w.shots;z++){
  const offset=w.v===4?(w.count%2?-1:1)*z*.38:(z-(w.shots-1)/2)*(.17+w.j*.013);
  const dir=a+offset,scale=d/w.dmg;
  switch(w.f){
   case 0:shot(offset,w.speed,1.15,w.j%3,6,point(r,dir+1.57,(z-1)*28),scale);break;
   case 1:shot(offset,w.speed*.85,1.55,0,9+w.j*.3,r,scale);break;
   case 2:{
    const len=380+w.j*28;fx('beam',r,c,len,.28,dir,{weapon:1,width92:9*k});let hits=0;
    for(const b of r.enemies){const x=b.x-r.x,y=b.y-r.y,l=x*Math.cos(dir)+y*Math.sin(dir);
    if(b.hp>0&&l>0&&l<len&&Math.abs(x*Math.sin(dir)-y*Math.cos(dir))<b.rad+9*k){strike(b,w,d);if(++hits>=7)break}}
    break}
   case 3:warn(point(t,dir+1.57,offset*190),size*.79,.17+z*.09,d,w);break;
   case 4:shot(angle(orb,t)-a+offset,w.speed,1.2,1,7,orb,scale);fx('muzzle92',orb,c,20,.2,dir,{weapon:7});break;
   case 5:warn(point(r,dir,40+z*27),size*1.23,.09+z*.13,d,w);break;
   case 6:shot(offset,w.speed,.95,4,11,r,scale*.81);break;
   case 7:shot(offset,w.speed*.88,1.54,1,10,r,scale);break;
   case 8:{
    const o=point(t,dir+1.57,offset*125);fx('spin',o,c,size,.34,dir,{spread:Math.PI});warn(o,size*.83,.3+z*.09,d,w);
    for(const b of r.enemies)if(!b.boss&&!b.standard89&&b.hp>0&&dist(b,o)<size*1.2){Object.assign(b,point(b,angle(b,o),Math.min(17,dist(b,o))));api.probe(b,b.rad,true)}
    break}
   case 9:{let prev=r;for(const b of targets.slice(0,3+w.j%4)){if(b.hp<=0)continue;fx('spark',prev,c,dist(prev,b),.21,angle(prev,b),{weapon:18});strike(b,w,d*(prev===r?1:.55));prev=b}break}
  }
 }
}
return {weapon,icon,list,cap,cast,families}
})();
