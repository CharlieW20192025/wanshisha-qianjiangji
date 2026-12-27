/* Offline account storage. Keep existing keys and plain JSON until the browser
 * runs out of room. Only the private account/restore slots and the price cache
 * have a packed representation. Other modules still receive ordinary objects. */
(function(root){
'use strict';
const TAG='{"wssArchive130":1,',MARKET='wanshisha_market_v5';
const archive=k=>/^(wss_acct_save_v27|wss_before_restore|wss_union95_before)::/.test(k);
const managed=k=>k===MARKET||archive(k);
const packed=x=>typeof x==='string'&&x.startsWith(TAG);
const quota=e=>e?.name==='QuotaExceededError'||e?.name==='NS_ERROR_DOM_QUOTA_REACHED'||e?.code===22||e?.code===1014;
const bad=()=>Error('本机存档校验未通过，已停止写入。请保留原文件和浏览器数据。');
const limit=16*1024*1024,cap=0xc000,offset=0x1000;
// LZW over UTF-8. A bounded dictionary and one non-surrogate code unit per
// symbol keep the format synchronous on file: URLs and on older WebViews.
function check(bytes){
 let a=1,b=0;
 for(let i=0;i<bytes.length;){
  const end=Math.min(i+5552,bytes.length);
  while(i<end){a+=bytes[i++];b+=a}
  a%=65521;b%=65521;
 }
 return b*65536+a;
}
function encode(bytes){
 const keys=new Int32Array(1<<17),codes=new Uint16Array(keys.length);
 const buf=new Uint16Array(8192),pieces=[];
 let n=0,next=256,c=bytes[0];
 for(let i=1;i<bytes.length;i++){
  const b=bytes[i],key=1+(c<<8)+b;
  let j=Math.imul(key,0x9e3779b1)>>>15;
  while(keys[j]&&keys[j]!==key)j=(j+1)&131071;
  if(keys[j]){c=codes[j];continue}
  if(next<cap){keys[j]=key;codes[j]=next++}
  buf[n++]=c+offset;c=b;
  if(n===buf.length){pieces.push(String.fromCharCode(...buf));n=0}
 }
 buf[n++]=c+offset;pieces.push(String.fromCharCode(...buf.subarray(0,n)));
 return pieces.join('');
}
function unpack(text){
 if(!packed(text))return text;
 try{
  const {size,sum,data}=JSON.parse(text);
  if(!Number.isSafeInteger(size)||size<1||size>limit||typeof data!=='string'||!data.length||data.length>size)throw bad();
  const bytes=new Uint8Array(size),starts=new Uint32Array(cap),lengths=new Uint16Array(cap);
  let n=0,next=256,prev=0;
  for(let i=0;i<data.length;i++){
   const c=data.charCodeAt(i)-offset,start=n;
   if(c<0||c>=cap||c>next||n>=size)throw bad();
   if(c<256)bytes[n++]=c;
   else if(c===next){
    if(!i||n+(n-prev)+1>size)throw bad();
    bytes.copyWithin(n,prev,n);n+=n-prev;bytes[n++]=bytes[prev];
   }else{
    const len=lengths[c],pos=starts[c];
    if(!len||pos+len>n||n+len>size)throw bad();
    bytes.copyWithin(n,pos,pos+len);n+=len;
   }
   if(i&&next<cap){starts[next]=prev;lengths[next++]=start-prev+1}
   prev=start;
  }
  if(n!==size||check(bytes)!==sum)throw bad();
  return new TextDecoder('utf-8',{fatal:true}).decode(bytes);
 }catch{throw bad()}
}
function compact(raw){
 if(!raw||raw.length<2048||packed(raw)||typeof TextEncoder!=='function'||typeof TextDecoder!=='function')return raw;
 const bytes=new TextEncoder().encode(raw);
 if(bytes.length>limit)return raw;
 const data=encode(bytes);
 if(data.length+96>=raw.length)return raw;
 const text=JSON.stringify({wssArchive130:1,size:bytes.length,sum:check(bytes),data});
 // Never install a shorter encoding unless the whole original string survives.
 return text.length<raw.length&&unpack(text)===raw?text:raw;
}
function read(store,k){
 const v=store.getItem(k);
 return v==null?null:JSON.parse(managed(k)?unpack(v):v);
}
const write=(store,k,v)=>v===null?store.removeItem(k):store.setItem(k,v);
function apply(store,rows){
 // Replacing a smaller value before growing another avoids a temporary peak.
 // Publish the login session only after all expanding writes succeed.
 rows=rows.filter(r=>r.old!==r.val);
 if(typeof store.batch130==='function'&&rows.length)return store.batch130(rows);
 const priority=r=>r.bytes<=0?0:r.k==='wss_device_session_v8'?2:1;
 rows.sort((a,b)=>priority(a)-priority(b)||a.bytes-b.bytes);
 let i=0;
 try{
  for(;i<rows.length;i++){
   const {k,old,val}=rows[i];
   if(store.getItem(k)!==old)throw Error('其他页面已更新存档，请重新登录。');
   write(store,k,val);
  }
 }catch(e){
  let conflict=false;
  while(i--){
   const {k,old,val}=rows[i];
   try{if(store.getItem(k)===val)write(store,k,old);else conflict=true}catch{conflict=true}
  }
  if(conflict)throw Error('本机存储状态发生变化，请保留浏览器数据，关闭重复窗口后再打开。');
  throw e;
 }
}
const units=(k,v)=>v===null?0:k.length+v.length;
const row=(k,old,val)=>({k,old,val,bytes:units(k,val)-units(k,old)});
function plan(store,values){
 const rows=[];
 for(const [k,obj] of Object.entries(values)){
  const old=store.getItem(k);
  let val=null;
  if(obj!=null){
   try{val=JSON.stringify(obj);if(val===undefined)throw Error()}
   catch{throw Error('本机存档无法序列化，已取消本次写入。')}
  }
  if(managed(k)&&packed(old)){
   const prior=unpack(old);
   if(val!=null&&typeof store.batch130!=='function')val=val===prior?old:compact(val);
  }
  rows.push(row(k,old,val));
 }
 return rows;
}
function shrink(rows,includeMarket){
 for(const r of rows){
  if(!archive(r.k)&&!(includeMarket&&r.k===MARKET))continue;
  const val=compact(r.val);
  if(val!==r.val){r.val=val;r.bytes=units(r.k,val)-units(r.k,r.old)}
 }
}
function appendOld(store,rows,includeMarket){
 const seen=new Set(rows.map(r=>r.k));
 for(let i=0;i<store.length;i++){
  const k=store.key(i);
  if(seen.has(k)||!archive(k)&&!(includeMarket&&k===MARKET))continue;
  const old=store.getItem(k);
  if(!old||old.length<2048||packed(old))continue;
  // Ignore unknown / damaged old records. Nothing outside these slots is evicted.
  let o;try{o=JSON.parse(old)}catch{continue}
  if(!o||typeof o!=='object'||Array.isArray(o))continue;
  if(k===MARKET?!o.market:!o.profile&&!k.startsWith('wss_union95_before::'))continue;
  const val=compact(old);
  if(val!==old)rows.push(row(k,old,val));
 }
}
function commit(store,values){
 try{
  const rows=plan(store,values);
  try{apply(store,rows);return}catch(e){if(!quota(e))throw e}
  shrink(rows,false);
  try{apply(store,rows);return}catch(e){if(!quota(e))throw e}
  appendOld(store,rows,true);shrink(rows,true);
  apply(store,rows);
 }catch(e){
  if(quota(e))throw Error('浏览器给本游戏的存储额度已满，压缩后仍放不下。已保留原存档，请不要清除网站数据。');
  if(e?.name==='SecurityError'||e?.name==='NotAllowedError')throw Error('浏览器禁止保存本机数据，请允许本地存储后重试。');
  throw e;
 }
}
function organize(store){
 const rows=[];appendOld(store,rows,true);apply(store,rows);
 return rows.reduce((n,r)=>n-r.bytes,0);
}
const api=Object.freeze({read,commit,organize});
if(typeof module!=='undefined'&&module.exports)module.exports=api;
else root.WssDisk130=api;
})(globalThis);

