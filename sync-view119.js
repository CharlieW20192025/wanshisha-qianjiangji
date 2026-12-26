/* 同账号设备入口。只将公开玩家编号编码为站内锚点。 */
(function(root){
 'use strict';
 const home='https://charliew20192025.github.io/wanshisha-qianjiangji/';
 const valid=id=>typeof id==='string'&&/^[1-9]\d{15}$/.test(id);
 const link=id=>{if(!valid(id))throw Error('玩家 ID 格式异常');return home+'#wss-login='+id};
 // QR Model 2, fixed version 5-L (one block), byte mode. No remote QR service.
 function qr(text){
  const data=new TextEncoder().encode(text);
  if(!data.length||data.length>106)throw RangeError('链接过长');
  const bits=[],append=(v,k)=>{for(let i=k-1;i>=0;i--)bits.push((v>>i)&1)};
  append(4,4);append(data.length,8);for(const byte of data)append(byte,8);
  append(0,4);while(bits.length%8)bits.push(0);
  const bytes=[];for(let j=0;j<bits.length;j+=8)bytes.push(bits.slice(j,j+8).reduce((s,v)=>2*s+v,0));
  for(let i=0;bytes.length<108;i++)bytes.push(i%2?17:236);
  const mul=(a,b)=>{let v=0;while(b){if(b&1)v^=a;a=(a<<1)^(a&128?285:0);b>>=1}return v};
  let gen=[1],alpha=1;
  for(let i=0;i<26;i++){
   const next=Array(gen.length+1).fill(0);
   gen.forEach((n,k)=>{next[k]^=n;next[k+1]^=mul(n,alpha)});
   gen=next;alpha=mul(alpha,2)
  }
  const check=Array(26).fill(0);
  for(const b of bytes){const f=b^check.shift();check.push(0);for(let i=0;i<26;i++)check[i]^=mul(gen[i+1],f)}
  bits.length=0;for(const b of bytes.concat(check))append(b,8);
  const n=37,grid=Array.from({length:n},()=>Array(n).fill(null));
  const put=(x,y,v)=>{if(x>=0&&y>=0&&x<n&&y<n)grid[y][x]=+v};
  for(let i=0;i<n;i++){put(i,6,i%2===0);put(6,i,i%2===0)}
  for(const [x,y] of [[3,3],[n-4,3],[3,n-4],[30,30]]){
   const a=x===30?2:4;
   for(let u=-a;u<=a;u++)for(let v=-a;v<=a;v++){
    const d=Math.max(Math.abs(u),Math.abs(v));put(x+u,y+v,a===2?d!==1:d!==2&&d!==4)
   }
  }
  const f=i=>(0x77c4>>i)&1;
  for(let i=0;i<6;i++)put(8,i,f(i));put(8,7,f(6));put(8,8,f(7));put(7,8,f(8));
  for(let i=9;i<15;i++)put(14-i,8,f(i));
  for(let i=0;i<8;i++)put(n-1-i,8,f(i));
  for(let i=8;i<15;i++)put(8,n-15+i,f(i));put(8,n-8,1);
  let j=0,up=true;
  for(let x=n-1;x>0;x-=2){
   if(x===6)x--;
   for(let i=0;i<n;i++)for(let c=x;c>=x-1;c--){
    const y=up?n-1-i:i;
    if(grid[y][c]===null)put(c,y,(bits[j++]||0)^((y+c+1)%2))
   }
   up=!up
  }
  return grid
 }
 if(typeof module!=='undefined'&&module.exports){module.exports={qr,link};return}
 const $=id=>document.getElementById(id);
 const pair=document.createElement('dialog');
 pair.id='pair119';
 pair.setAttribute('aria-labelledby','pairTitle119');
 pair.innerHTML='<div><header><h2 id="pairTitle119">在另一台设备登录</h2><button type="button" aria-label="关闭" data-close>×</button></header>'+
 '<div class="pairGrid119"><canvas width="315" height="315" aria-label="登录入口二维码"></canvas><div><p>用手机相机扫码，在游戏里输入原密码。</p><p>已安装客户端？打开「账号」输入下方 ID 和原密码。</p>'+
 '<strong></strong><button type="button" data-link>复制登录链接</button></div></div><small role="status">二维码只含官网地址和玩家 ID。请仅在自己的设备上使用。</small></div>';
 document.body.append(pair);
 pair.querySelector('[data-close]').onclick=()=>pair.close();
 pair.addEventListener('click',e=>{if(e.target===pair)pair.close()});
 pair.addEventListener('close',()=>{pair.querySelector('strong').textContent='';pair.querySelector('canvas').width=315;pair.querySelector('[data-link]').onclick=null});
 function openPair(){
  const id=document.querySelector('#account-modal .id96 b').textContent.trim();
  if(!valid(id))return;
  const url=link(id),ctx=pair.querySelector('canvas').getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,315,315);ctx.fillStyle='#061529';
  qr(url).forEach((row,y)=>row.forEach((v,x)=>{if(v)ctx.fillRect(28+x*7,28+y*7,7,7)}));
  const note=pair.querySelector('small');
  note.textContent='二维码只含官网地址和玩家 ID。请仅在自己的设备上使用。';
  pair.querySelector('strong').textContent=id;
  pair.querySelector('[data-link]').onclick=async()=>{
   try{await navigator.clipboard.writeText(url);note.textContent='已复制。用另一台设备打开，输入原密码后登录。'}
   catch{note.textContent=url}
  };
  pair.showModal()
 }
 function paint(pid,cloud,conflict){
  const panel=$('account-modal');if(!panel)return;
  panel.dataset.owner=valid(pid)?'yes':'no';
  panel.dataset.cloud=cloud?'yes':'no';
  panel.dataset.conflict=conflict?'yes':'no';
  $('pairOpen119').hidden=!cloud;
  $('pairOpen119').disabled=conflict||!navigator.onLine||$('live101').dataset.state==='pending';
  $('pairOpen119').title=conflict?'请先核对两份存档':!navigator.onLine?'联网后再扫码':'打开另一台设备的登录入口';
  if(!pid)status('','')
 }
 function status(message,state){
  const badge=!message?'':state==='hold'?(/冲突/.test(message)?'冲突':/离线|中断/.test(message)?'离线':'待核对'):state==='pending'||/正在/.test(message)?'传输中':'已连接';
  for(const id of ['btn-header-account','btn-mnav-acct','btn-title-account','title-acct-label']){
   const e=$(id);if(!e)continue;
   if(badge){e.dataset.sync119=state||'live';e.title='账号 · '+message}
   else{delete e.dataset.sync119;if(e.title.startsWith('账号 · '))e.removeAttribute('title')}
  }
  const b=$('pairOpen119');
  if(b&&!b.hidden)b.disabled=state==='pending'||state==='hold'||!navigator.onLine;
  const net=$('net100');if(net)net.dataset.tone=state
 }
 function compare(local,remote,rows){
  const a=local.profile,b=remote.profile;
  const row=(name,x,y)=>{if(x!==y)rows.push([name,x,y])};
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const n=x=>x?.length||0;
  const total=x=>Array.isArray(x)?x.reduce((s,v)=>s+(Number(v)||0),0):0;
  const count=x=>Object.keys(x||{}).length;
  const pack=(name,x,y,describe)=>{
   if(eq(x,y))return;
   const values=[x,y].map(v=>v==null?'无':describe?.(v)??'已记录');
   if(values[0]===values[1])rows.push([name,'本机记录','云端有别']);
   else rows.push([name,...values])
  };
  const lr=a.modes119||{},rr=b.modes119||{};
  row('灯会 · 默契总值',total(lr.lantern?.bond),total(rr.lantern?.bond));
  row('灯会 · 游园奖牌',total(lr.lantern?.medals),total(rr.lantern?.medals));
  row('鹤刃行 · 试刃',lr.edge?.lesson?'已通过':'未完成',rr.edge?.lesson?'已通过':'未完成');
  row('鹤刃行 · 影谱',n(lr.edge?.library),n(rr.edge?.library));
  pack('灯会 · 搭档与收藏',lr.lantern,rr.lantern,v=>(v.races||0)+' 场');
  pack('双城追逐 · 纪录',lr.chase,rr.chase,v=>count(v)+' 项');
  pack('鹤刃行 · 战局与解锁',lr.edge,rr.edge,v=>(v.conquests||0)+' 胜');
  pack('模式学堂',a.school119,b.school119,v=>n(v)+' 课');
  pack('实战研习',a.lessons119,b.lessons119,v=>n(v)+' 课');
  pack('星门与远征',local.star93,remote.star93,v=>count(v.stars)+' 关');
  pack('对战记录',local.matches,remote.matches,v=>n(v)+' 局');
  pack('游玩记录',local.plays,remote.plays,v=>n(v)+' 项');
  for(const [k,label] of Object.entries({stats:'战绩',achievements:'成就',journey67:'征程录',shanhai:'山海劫',cinema109:'放映厅',twins83:'鹤影潮生',daily82:'每日进度',events:'万史历',finance:'钱庄明细',poker:'扑克馆',alias92:'昵称',gachaUsedToday:'今日招募',repProjects:'声望工程',bag:'背包与装备',shan113:'万史山河',wishes:'祈愿'}))pack(label,a[k],b[k],v=>typeof v==='number'||typeof v==='string'?String(v):undefined);
  if(!rows.length){
   const norm=p=>({...p,lastFinanceSettleTs:0,credit89:p.credit89&&{...p.credit89,revision:0,ledger:undefined,remainders:{}}});
   const aa=norm(a),bb=norm(b);
   const diff=new Set([...Object.keys(aa),...Object.keys(bb)].filter(k=>!eq(aa[k],bb[k])));
   if(diff.size)rows.push(['其他进度 · '+diff.size+' 项','本机记录','云端有别'])
  }
  return rows
 }
 function opened(){
  const panel=$('account-modal');panel.firstElementChild.scrollTop=0;
  if(!pair.open)$('tools100').open=false;
 }
 $('pairOpen119').onclick=openPair;
 root.WssSyncView119={paint,status,compare,opened,qr};
})(globalThis);
