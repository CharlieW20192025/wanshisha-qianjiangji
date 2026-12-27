/* 同舟 · 手动交换 WebRTC 临时邀请，或使用独立版的局域网席位码。
 * 房主负责结算，只同步本局操作和信号。访客在本地重演。 */
'use strict';
(function(S){
 const C=S.chronicle,F=S.fleet;
 const marks=['先破甲','需要掩护','准备集火','留住号角','改走支路','可以收势'];
 const version=C.version+'-'+S.oracle?.name;
 const requireOK=(ok,msg='邀请码或回应码不匹配')=>{if(!ok)throw Error(msg)};
 // 仅独立版随附的房间服务会写入该标签，双击游戏和主大厅不发网络请求。
 const lan=typeof document!=='undefined'&&document.querySelector('meta[name="shanhai-lan"]')?.content==='1';
 const supported=()=>lan||typeof RTCPeerConnection==='function';
 async function post(data){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),data.op==='wait'?16500:6500);
  try{
   const answer=await fetch('/__qf/crew',{method:'POST',cache:'no-store',credentials:'omit',signal:ctrl.signal,
    headers:{'Content-Type':'application/json'},body:JSON.stringify(data),keepalive:data.op==='drop'});
   const msg=answer.status===410?'席位码已过期或已使用。':answer.status===409?'游戏版本不同。':answer.status===429?'房间忙，请稍候。':'无法连接同舟房间。';
   requireOK(answer.ok,msg);return await answer.json()
  }finally{clearTimeout(timer)}
 }
 const dropRoom=id=>{if(id)post({op:'drop',id}).catch(()=>{})};
 // 发送和拉取各有单调序号。回复丢失后以同一个序号重试，不会再次打出同一张牌。
 function stream(id){
  let stopped=false,ack=0,seq=0,queue=Promise.resolve();
  async function request(msg){
   for(let attempt=0;attempt<3&&!stopped;attempt++){
    try{
     const data=await post({...msg,id});
     if(data.closed){lost();return null}
     return data
    }catch{if(attempt<2)await new Promise(resolve=>setTimeout(resolve,250*(attempt+1)))}
   }
   lost();return null
  }
  function lost(){if(stopped)return;close();ch.onclose?.()}
  function close(){if(stopped)return;stopped=true;ch.readyState='closed';dropRoom(id)}
  async function pump(){
   while(!stopped){
    const batch=await request({op:'wait',ack});
    if(stopped||!batch)return;
    if(!Array.isArray(batch.events)||batch.events.length>0&&batch.last!==ack+batch.events.length)return lost();
    for(const item of batch.events){
     if(stopped)return;
     ack++;
     if(ack===1&&item==='open'){ch.readyState='open';ch.onopen?.()}
     else if(ch.readyState==='open')ch.onmessage?.({data:item});
     else return lost()
    }
   }
  }
  const ch={readyState:'connecting',bufferedAmount:0,close,
   send(data){
    if(ch.readyState!=='open')throw Error('已离线');
    const n=++seq;ch.bufferedAmount+=data.length;
    queue=queue.then(async()=>{
     if(stopped)return;
     const result=await request({op:'send',seq:n,data});
     ch.bufferedAmount-=data.length;
     if(result?.sent!==n)lost()
    }).catch(lost)
   }};
  queueMicrotask(()=>pump().catch(lost));return ch
 }
 const token=()=>Array.from(crypto.getRandomValues(new Uint32Array(3)),v=>v.toString(36)).join('-');
 function encode(s,kind,local){
  return 'SEA.'+btoa(JSON.stringify([version,kind,s.id,s.seat,local.sdp]))
 }
 function decode(code,kind){
  const str=String(code).trim();
  requireOK(str.length<32000&&str.startsWith('SEA.'));
  const payload=JSON.parse(atob(str.slice(4)));
  requireOK(Array.isArray(payload)&&payload.length===5);
  const [ver,type,id,seat,sdp]=payload;
  requireOK(ver===version,'两端的山海劫规则版本不同');
  requireOK(type===kind&&Number.isInteger(seat)&&seat>=1&&seat<=3&&typeof id==='string'&&/^[a-z0-9-]{4,48}$/.test(id));
  requireOK(typeof sdp==='string'&&sdp.startsWith('v=0')&&sdp.includes('m=application ')&&!/m=(audio|video) /.test(sdp));
  return {id,seat,description:{type:kind,sdp}}
 }
 function gathered(pc){
  if(pc.iceGatheringState==='complete')return Promise.resolve();
  return new Promise(resolve=>{
   const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',test);resolve()};
   const test=()=>{if(pc.iceGatheringState==='complete')done()};
   const timer=setTimeout(done,4600);
   pc.addEventListener('icegatheringstatechange',test)
  })
 }
 function connect(ui){
  const slots=new Map();
  let guest=null,busy=false,role='none',lastPing=0,ownSeat=0;
  const recent=[];
  const room=()=>ui.getRun();
  const open=x=>x?.ch?.readyState==='open';
  const notify=()=>ui.onChange?.();
  function drop(slot){
   if(!slot)return;
   slot.closed=true;clearTimeout(slot.timer);slot.ch?.close();slot.pc?.close();
   if(guest===slot)guest=null;
   if(slots.get(slot.seat)===slot)slots.delete(slot.seat)
  }
  function reset(){
   for(const s of slots.values())drop(s);
   drop(guest);guest=null;role='none';busy=false;lastPing=0;ownSeat=0;recent.length=0
  }
  function fail(p,why){
   if(p.closed)return;
   const client=p===guest;
   drop(p);
   if(client){role=p.rev<0?'none':'dropped';busy=false}
   if(role==='host'&&!slots.size)role='none';
   notify();ui.report(why||(client?'房主已离线，请返回主页并重新加入。':'第 '+(p.seat+1)+' 席已断开，可由房主接管。'))
  }
  function send(p,payload){
   if(!open(p))return false;
   try{
    const text=JSON.stringify(payload);
    if(text.length>15000||p.ch.bufferedAmount>524288)throw Error();
    p.ch.send(text);return true
   }catch{fail(p,'同步中断，请重新邀请。');return false}
  }
  function emit(msg){for(const p of slots.values())if(open(p))send(p,msg)}
  function snapshot(p){
   const r=room();
   if(!r?.fleet||!r.tape||r.tape.full)return fail(p,'该航程不支持继续同步。');
   const code=C.share(r.tape);
   send(p,['start',code.length]);
   for(let i=0;i<code.length;i+=10000)send(p,['part',code.slice(i,i+10000)]);
   send(p,['end',r.tape.count]);
   p.rev=r.tape.count
  }
  function pulse(from,n){
   if(Number.isInteger(from)&&from>=0&&from<4&&Number.isInteger(n)&&marks[n])ui.report((from+1)+' 席 · '+marks[n])
  }
  function hosting(p,[op,n,x]){
   const r=room();
   if(!r?.fleet||!r.tape||!r.fleet.seats[p.seat]||!ui.available())return fail(p,'房间已关闭。');
   if(op==='hello'||op==='sync'){
    if(!p.sent||performance.now()-p.sent>500){p.sent=performance.now();snapshot(p)}
    else send(p,['retry',r.tape.count]);
    return
   }
   if(op==='ping'){
    if(p.ping&&performance.now()-p.ping<500)return;
    p.ping=performance.now();pulse(p.seat,n);emit(['ping',p.seat,n]);return
   }
   if(op!=='act'||!Number.isSafeInteger(n)||typeof x!=='string'||x.length>15)return fail(p,'收到了不支持的房间消息。');
   const rows=C.parse(x,1);requireOK(rows.length===1);
   const cmd=rows[0],at=r.tape.count;
   if(n!==at){
    // 不同席位的支援、投票或换令可以同时发出。只有同一阶段、其他席位的同类动作可以顺延。
    const delta=at-n,intervening=recent.slice(-delta);
    const parallel=delta>0&&delta<=3&&intervening.length===delta&&['signal','ballot','rig'].includes(cmd[0])
     &&intervening.every((a,k)=>a.n===n+k+1&&a.type===cmd[0]&&a.seat!==p.seat);
    if(!parallel){snapshot(p);return}
   }
   if(C.action(...cmd)!==x||!F.permit(r,p.seat,...cmd)||cmd[0]==='quit'){send(p,['denied',n]);return}
   // 验证合法性时使用副本。网络消息不能半途修改本地战局。
   const trial=structuredClone(r);
   if(!C.tryAct(trial,cmd)){send(p,['denied',n]);return}
   ui.command(cmd,p.seat);
   if(r.tape.count===at)send(p,['denied',n])
  }
  function visiting(p,[op,n,x]){
   if(op==='ping'){pulse(n,x);return}
   if(op==='denied'){busy=false;p.pending=null;ui.report('该动作当前不可用。');return}
   if(op==='retry'){busy=false;p.pending=null;ui.report('请稍候再同步。');return}
   if(op==='start'){
    requireOK(Number.isSafeInteger(n)&&n>0&&n<=100096);
    p.size=n;p.code='';return
   }
   if(op==='part'){
    requireOK(typeof n==='string'&&p.size&&p.code.length+n.length<=p.size);
    p.code+=n;return
   }
   if(op==='end'){
    requireOK(p.size>0&&p.code.length===p.size);
    const tape=C.readCode(p.code);p.code=null;p.size=0;
    requireOK(tape.start.custom&&tape.start.crew.length>p.seat&&tape.count===n);
    const r=C.resume(tape,true);
    p.rev=n;p.pending=null;ownSeat=p.seat;role='guest';busy=false;ui.receive(r,true);return
   }
   if(op!=='step'||role!=='guest'||!Number.isSafeInteger(n)||typeof x!=='string'||x.length>15)return fail(p,'数据不同步。');
   const r=room();
   if(!r?.tape||r.tape.count!==n||p.rev!==n){send(p,['sync']);return}
   const cmds=C.parse(x,1);requireOK(cmds.length===1);
   if(!C.tryAct(r,cmds[0])){send(p,['sync']);return}
   p.rev=r.tape.count;if(x===p.pending){busy=false;p.pending=null}
   ui.receive(r,false)
  }
  function deadline(p,ms){
   clearTimeout(p.timer);
   p.timer=setTimeout(()=>{if(!open(p))fail(p,'等待连接超时。可重新邀请，或从离线包启动局域网房间。')},ms)
  }
  function attach(p,ch,host){
   ch.onopen=()=>{
    if(p.closed)return;
    clearTimeout(p.timer);p.online=true;
    if(!host)send(p,['hello']);
    else{notify();ui.report('第 '+(p.seat+1)+' 席已连接。')}
   };
   ch.onmessage=e=>{
    if(p.closed)return;
    try{
     requireOK(typeof e.data==='string'&&e.data.length<15000);
     const msg=JSON.parse(e.data);requireOK(Array.isArray(msg)&&msg.length<=3);
     if(host)hosting(p,msg);else visiting(p,msg)
    }catch{fail(p,'消息不适用，已安全断开。')}
   };
   ch.onclose=()=>fail(p);
   ch.onerror=()=>fail(p,'直连出错，请重新交换邀请。');
   p.ch=ch
  }
  function slot(seat,id,host){
   if(lan)return {seat,id,host,online:false,rev:-1,closed:false};
   const pc=new RTCPeerConnection({iceServers:[]});
   const p={pc,seat,id,rev:-1,host,online:false,closed:false};
   pc.onconnectionstatechange=()=>{
    if(pc.connectionState==='connected')clearTimeout(p.timer);
    if(pc.connectionState==='disconnected'){
     clearTimeout(p.timer);p.timer=setTimeout(()=>{if(pc.connectionState==='disconnected')fail(p)},11000)
    }
    if(['failed','closed'].includes(pc.connectionState))fail(p,'直连失败。请在可信局域网使用短码房间，或改用同屏轮换。')
   };
   if(host)attach(p,pc.createDataChannel('voyage',{ordered:true}),true);
   else pc.ondatachannel=e=>{
    if(p.ch||e.channel.label!=='voyage'){e.channel.close();return}
    attach(p,e.channel,false)
   };
   return p
  }
  async function offer(i){
   requireOK(supported(),'此浏览器不支持直连。');
   const r=room();
   requireOK(['none','host'].includes(role)&&r?.fleet&&r.tape&&!r.tape.full&&r.fleet.seats[i]&&i!==0,'此席位不可邀请。');
   requireOK(!open(slots.get(i)),'这个席位已有队友。');
   drop(slots.get(i));
   const p=slot(i,token(),true);role='host';slots.set(i,p);
   try{
    if(lan){
     const a=await post({op:'offer',seat:i,version});
     if(p.closed){dropRoom(a.id);throw Error('邀请已取消。')}
     attach(p,stream(a.id),true);return p.offer=a.code
    }
    await p.pc.setLocalDescription(await p.pc.createOffer());await gathered(p.pc);
    requireOK(!p.closed,'邀请已取消。');
    return p.offer=encode(p,'offer',p.pc.localDescription)
   }catch(e){drop(p);if(!slots.size)role='none';throw e}
  }
  async function accept(code){
   requireOK(supported()&&role==='none','此时无法加入。');
   if(lan){
    const key=String(code).replace(/[\s-]/g,'').toUpperCase();
    requireOK(/^[2-9A-HJ-NP-Z]{10}$/.test(key),'请填写 10 位席位码。');
    const p=guest=slot(-1,token(),false);role='joining';
    try{
     const a=await post({op:'join',code:key,version});
     if(p.closed){dropRoom(a.id);throw Error('已取消加入。')}
     p.seat=a.seat;attach(p,stream(a.id),false);deadline(p,25000);return
    }catch(e){if(p===guest)reset();throw e}
   }
   const q=decode(code,'offer'),p=guest=slot(q.seat,q.id,false);role='joining';
   try{
    await p.pc.setRemoteDescription(q.description);
    await p.pc.setLocalDescription(await p.pc.createAnswer());await gathered(p.pc);
    requireOK(!p.closed,'已取消加入。');
    deadline(p,180000);return p.answer=encode(p,'answer',p.pc.localDescription)
   }catch(e){if(guest===p)reset();throw e}
  }
  async function complete(code){
   const q=decode(code,'answer'),p=slots.get(q.seat);
   requireOK(p&&p.id===q.id&&!p.pc.remoteDescription);
   await p.pc.setRemoteDescription(q.description);
   if(!open(p)){deadline(p,26000);ui.report('正在配对，等待设备建立直连…')}
   return q.seat
  }
  function after(r,cmd){
   if(role!=='host'||!r?.tape)return;
   const n=r.tape.count;
   if(r.tape.full){reset();ui.report('航程过长，已切回同屏。');return}
   recent.push({n,type:cmd[0],seat:cmd[1]});if(recent.length>3)recent.shift();
   for(const p of slots.values()){
    if(!open(p)||p.rev<0)continue;
    if(p.rev!==n-1){snapshot(p);continue}
    if(send(p,['step',n-1,C.action(...cmd)]))p.rev=n
   }
  }
  function permit(i){
   if(role==='host')return !open(slots.get(i));
   if(role==='guest')return guest?.seat===i;
   return role==='none'
  }
  function ask(r,cmd){
   if(role!=='guest'||busy||!guest||!r?.tape||!F.permit(r,guest.seat,...cmd))return false;
   guest.pending=C.action(...cmd);busy=send(guest,['act',r.tape.count,guest.pending]);return busy
  }
  function ping(i){
   if(!marks[i]||performance.now()-lastPing<500&&lastPing)return;
   lastPing=performance.now();
   if(role==='guest')send(guest,['ping',i]);
   if(role==='host'){pulse(0,i);emit(['ping',0,i])}
  }
  function release(i){
   if(!slots.has(i))return;
   drop(slots.get(i));if(!slots.size)role='none'
  }
  globalThis.addEventListener?.('pagehide',e=>{if(!e.persisted)reset()});
  return {supported,lan,paired:i=>!!slots.get(i)?.pc?.remoteDescription,offer,accept,complete,reset,release,permit,ask,ping,after,refresh:()=>send(guest,['sync']),
   get role(){return role},get me(){return guest?.seat??ownSeat},get busy(){return busy},get answer(){return guest?.answer},
   invite:i=>slots.get(i)?.offer,active:i=>open(slots.get(i)),marks}
 }
 S.bridge={connect,decode,version}
})(globalThis.ShanhaiLib);
