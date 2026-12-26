/* 房间邀请只带临时房号，与账号登录二维码分开。 */
(function(root){
 'use strict';
 const $=id=>document.getElementById(id),dialog=document.createElement('dialog');
 const valid=id=>/^[A-Z2-9]{8}$/.test(id);
 const address=id=>{if(!valid(id))throw Error('房号无效');return 'https://charliew20192025.github.io/wanshisha-qianjiangji/#room='+id};
 dialog.id='invite119';dialog.setAttribute('aria-labelledby','inviteHead119');
 dialog.innerHTML='<div><div class="inviteTitle119"><b id="inviteHead119">扫码加入好友对战</b><button type="button" aria-label="关闭邀请">×</button></div>'+
 '<div class="inviteBody119"><canvas width="315" height="315" aria-label="好友对战二维码"></canvas><div>'+
 '<p>请好友用手机相机扫码，在游戏里进入你的房间。</p><small>已安装游戏？打开「联机」，输入房间号。</small>'+
 '<strong></strong><p>只分享给对战好友。离开后本房号失效。</p></div></div></div>';
 document.body.append(dialog);
 const can=dialog.querySelector('canvas'),code=dialog.querySelector('strong');
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onkeydown=e=>e.stopPropagation();
 dialog.onclose=()=>{can.width=315;code.textContent=''};
 function show(id){
  if(!valid(id)||$('room-invite').hidden)return;
  const ctx=can.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,315,315);ctx.fillStyle='#081526';
  WssSyncView119.qr(address(id)).forEach((row,y)=>row.forEach((v,x)=>{if(v)ctx.fillRect(28+7*x,28+7*y,7,7)}));
  code.textContent=id;if(!dialog.open)dialog.showModal()
 }
 function clear(){if(dialog.open)dialog.close()}
 $('room-qr119').onclick=()=>show($('room-code').textContent.trim());
 root.WssRooms119={address,clear};
})(globalThis);
