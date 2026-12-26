window.Skins89=(()=>{
const themes='鹤归云阙 金陵秋水 长安夜宴 关山行旅 上元花市 曲水流觞 剑阁云栈 铁马冰河 白石王城 雪境之歌 樱落故园 赤城暮火 霄汉机枢 大漠星河 霓虹幻境 桃花春信 绿荷听雨 寒江雪影 燃灯长街 云龙九霄 青龙破晓 苍海遗珠 雷池惊蛰 紫电凌霄 苍梧凤栖 赤金帝阙 雪域龙吟 暮色沉璧 墨海游龙 风雷无量 云中锦书 紫金宝匣 鸣玉金阶 龙腾盛世 玉京星雨 松风棋局 烟雨长桥 燕山月照 繁华如梦 风起长林'.split(' ');
const mats=['赤霞','月白','青黛','乌金','绛紫'],marks=['团莲','星芒','回纹','金羽','海棠'],colors=['#ffb391','#ceefff','#86f9e6','#ffe09a','#ebcaff'],inks=['#591930','#153555','#003a41','#16131b','#36144e'];
const ranks=['基础','精良','史诗','传说','神话','至臻'];
function skin(id){
 id=Number.isInteger(id)&&id>=0&&id<1000?id:0;
 const theme=Math.floor(id/25),m=Math.floor(id/5)%5,k=id%5,u=(id*137)%1000,tier=id===0?0:u<100?0:u<350?1:u<600?2:u<800?3:u<950?4:5;
 return {id,theme,m,k,tier,quality:ranks[tier],name:themes[theme]+' · '+mats[m]+marks[k],price:Credit89.config.skins[tier]}
}
function owned(c,id){return skin(id).tier===0||c.skins.includes(id)}
function card(c,id=c.skin,big=false,back=false){
 const s=skin(id),{k,m,theme}=s,n=c.issued?String(c.number).replace(/\D/g,'').slice(0,16).replace(/(\d{4})(?=\d)/g,'$1 '):'✦  尚未开卡  ✦';
 const d=['M0 0Q-29-25 0-58Q29-25 0 0Z','M0 0L-9-22L0-64L9-22Z','M-13-8V-50H13V-21H-4V-40H4V-29','M0 0Q-14-40 19-63Q20-18 0 0L13-48','M0 0C-36-19-22-61 0-45C22-61 36-19 0 0'][k];
 const a=[8,12,6,16,5][k];
 return '<span class="card89 mat'+m+' motif'+k+'" style="--art89:url(ink/'+'card89-'+Math.floor(theme/10)+'.webp);--metal:'+colors[m]+';--tone:'+inks[m]+';--crop:'+((theme%2?85:11)+k*1.5)+'% '+(.6+Math.floor(theme%10/2)*24.7)+'%;--tilt:'+((theme%8)*12)+'deg">'+
 '<svg viewBox="-76 -76 152 152" aria-hidden="true"><circle r="70"/><circle r="65" stroke-dasharray="2 4"/>'+Array.from({length:a},(_,j)=>'<path transform="rotate('+360*j/a+')" d="'+d+'"/>').join('')+'<circle r="10" fill="currentColor"/></svg>'+
 (back?'<span class="stripe89"></span><small>万界狂想曲 · 仅限游戏内使用<br>不具备真实金融功能</small>':'<b>凌霄　/　'+themes[theme]+'</b><i></i><strong>'+(big?n:'WSS　·　'+String(id+1).padStart(4,'0'))+'</strong><small>'+mats[m]+' '+marks[k]+'　✦　'+s.quality+'</small>')+'</span>'
}
return {skin,card,owned,themes,ranks}
})();
