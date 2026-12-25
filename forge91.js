window.Forge91=(()=>{
const names=[
 '鹤翎 赤隼 青虬 星坠 月牙 蔷薇 金蝶 乌铁 奔雷 寒竹',
 '燎原 孔翎 弯月 萤机 鹏翼 紫晶 珊瑚 象牙 墨金 霜弦',
 '炎狮 雪熊 冰狼 血蝠 雷豹 夜鸦 皎月 碧麟 绯牙 震鼓',
 '桃心 金蛇 苍龙 牡丹 星雪 紫莲 凤火 观潮 玄天 日轮',
 '丹枫 蓝翎 紫藤 红樱 雀屏 霜花 烈羽 珠蚌 夜蔷 锦鲤',
 '飞星 双鲨 残月 翠玉 烬环 海眼 蟠龙 六芒 燕尾 银钩',
 '赤蛇 龙吼 翠筒 狮口 雪崩 星云 粉焰 天轨 骨铳 虎啸',
 '金鹰 花狮 沧鲸 蝶梦 木枭 玄蝎 星盘 流萤 灵龟 火猴',
 '鬼灯 沙漏 明鉴 丹炉 狐面 翡翠 罗盘 秘卷 香铃 夜巡',
 '绿绮 海歌 云鼓 盘螭 凤鸣 箜篌 螺音 玉笛 琵琶 禅钟'
].map(x=>x.split(' '));
const families='剑 弓 斧 杖 扇 轮 炮 偶 符 乐'.split(' ');
const styles='直贯 夹射 扇舞 环击 回旋 追魂 远印 侧袭 背刺 蓄爆'.split(' ');
const colors='7afaff fac05d ff85ab 99ff95 ccb6ff 64bdff ffa285 ffea83 6bf9c7 ff6656'.split(' ');
const effects='无 冰冻 推退 连电 扩域 腐蚀 处决 汲血 破军 碎爆'.split(' ');
const list=Array.from({length:1000},(_,id)=>{
 const f=Math.floor(id/100),j=Math.floor(id/10)%10,v=id%10,cd=(.66+f*.064+j*.031)*[.8,1,1.22,1.38,1.24,.95,1.42,1,1,1.16][v];
 const shots=[1,2,4,8,2,1,1,2,2,1][v],speed=390+j*23,range=68+j*5;
 return {id:50500+id,art89:500+id,f,j,v,i:[2,7,15,9,1,12,18,5,13,8][f],e:[-1,1,4,2,-1,3,8,5,7,0][f],k:f===4?2:-1,
 name:names[f][j]+families[f]+' · '+styles[v],info:styles[v]+' · '+effects[f]+' · '+(v===6?'落印半径 '+range:shots+' 发 · 弹速 '+speed),
 dmg:+(cd*(f===7?17:22)/Math.pow(shots,.64)).toFixed(2),cd,shots,speed,range,r:1,form:0,color:'#'+colors[v]}
});
function icon(w){
 const p=w.f%2*10+w.j;
 return '<i class="relic89 seal91" style="display:inline-block;position:relative;background-size:500% 400%;background-image:url(ink/forge91-'+Math.floor(w.f/2)+'.webp);background-position:'+p%5*25+'% '+Math.floor(p/5)*100/3+'%;box-shadow:inset 0 0 0 1px '+w.color+';border-radius:12%"><b style="position:absolute;bottom:0;right:0;line-height:1.25;font-size:11px;padding:1px 3px;border-radius:6px 0;background:#090e21;color:'+w.color+'">'+styles[w.v][0]+'</b></i>'
}
function cast(w,r,t,a,k,shot,{point,warn,fx}){
 const v=w.v,s=w.speed;
 if(v===6){warn(t,w.range*k,.36,w.dmg,w);return}
 if(v===9&&w.count%3===0)fx('burst',r,w.color,65);
 for(let j=0;j<w.shots;j++){
  const offset=[0,.09*(2*j-1),.21*(j-1.5),j*Math.PI/4,.18*(2*j-1),0,0,0,j*Math.PI,0][v];
  const origin=v===7?point(r,a+(j?1:-1)*Math.PI/2,42):r;
  shot(offset,s,v===4?1.6:1.24,[5,1,1,2,3,2,0,2,4,2][v],6+w.f*.55,origin,v===9&&w.count%3===0?2.8:1);
  const b=r.shots.at(-1);
  if(v===4)b.return91=true;
  if(v===5)b.seek91=true;
 }
}
return {list,icon,cast,families}
})();
