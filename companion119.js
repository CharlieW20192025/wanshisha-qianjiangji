/* 将各玩法按账号分开的记录带进原有加密存档。声音、手势偏好、视频缓存和本机回放不随账号走。 */
(function(root){
'use strict';
const record=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const fields=['lantern','chase','edge'];
const exclude={lantern:['sound','quiet','showHints','help','guestView'],edge:['sound','still','hints'],chase:[]};
const names={lantern:'双城灯会',chase:'双城追逐',edge:'鹤刃行'};
function keys(user){
 // The historical guest key and an account literally named guest must never share a slot.
 const name=String(user),part=encodeURIComponent(name);
 return {lantern:'wss_lantern1_'+(name==='guest'?'user:guest':part),
  chase:'wss_chase89_'+(name==='local'?'user:local':name),edge:'wss_edge_v1_user:'+part}
}
function valid(name,data){
 if(!record(data))return false;
 if(name==='edge')return data.version===1&&['deck','library','pages','recent','setList','wins'].every(k=>!own(data,k)||Array.isArray(data[k]));
 if(name==='chase')return Object.entries(data).every(([k,v])=>/^[0-3]-[01]-[0-2]-[0-5]$/.test(k)?record(v)&&Number.isFinite(v.score)&&v.score>=0:true);
 return ['hero','bond','found','relics','boss','relayWins','relay','gifts','garden','wins','medals','routes','wish'].every(k=>!own(data,k)||Array.isArray(data[k]));
}
function check(x){
 if(x==null)return;
 if(!record(x))throw Error('玩法存档格式异常，未覆盖原档');
 for(const name of fields)if(own(x,name)&&!valid(name,x[name]))throw Error(names[name]+'记录不完整，保留了原档');
}
function read(store,key,name){
 const text=store.getItem(key);
 if(!text)return;
 let value;
 try{value=JSON.parse(text)}catch{}
 if(!valid(name,value))throw Error('本机'+names[name]+'记录损坏，未覆盖，请先备份');
 return value
}
function portable(name,obj){
 const result={...obj};
 for(const k of exclude[name])delete result[k];
 return result
}
function capture(user,profile,store=root.localStorage){
 if(!user||!profile)return profile;
 const local=keys(user),x={...profile.modes119};
 for(const name of fields){
  const v=read(store,local[name],name);if(v)x[name]=portable(name,v);
 }
 if(!Object.keys(x).length)return profile;
 return {...profile,modes119:x}
}
// Prepare values first, then write them in the same rollback transaction as the profile and account slot.
function restore(user,profile,store=root.localStorage){
 const local=keys(user),x=profile?.modes119,values={};check(x);
 if(!x)return values;
 for(const name of fields){
  if(!own(x,name))continue;
  const prev=read(store,local[name],name),extra={};
  for(const k of exclude[name])if(prev&&own(prev,k))extra[k]=prev[k];
  const next={...portable(name,x[name]),...extra};
  if(JSON.stringify(next)!==JSON.stringify(prev))values[local[name]]=next
 }
 return values
}
function saved(key){
 const u=root.__WSS_CURRENT_USER;
 if(!u||!Object.values(keys(u)).includes(key)||root.__wssCanWrite81?.()===false)return;
 root.__wssScheduleAccountSync?.()
}
function invalidate(){
 root.LanternKit?.resetAccount?.()
}
function busy(){
 const doc=root.document;if(!doc)return false;
 return !!doc.querySelector('#lampGarden[open],#show89.lampArcade[open],#crane-edge[open],#seaGate[open],#screen109[open],#labBox89[open],#academy112[open],#guide89[open],#pavilion67[open],#twins83[open],#school119[open][data-active="true"]')
}
const api={keys,capture,restore,check,invalidate,saved,busy};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.WssSide119=api
})(globalThis);
