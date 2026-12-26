/* 追鹤令。封面入口与活动跳转。 */
window.CoverRelay=(()=>{
'use strict';
const $=s=>document.getElementById(s),splash=$('title-splash-screen'),frame=splash.querySelector('.wss-cover-frame');
const root=document.createElement('div');root.id='relay93';frame.append(root);
const start=document.createElement('button');start.type='button';start.id='relayStart';
start.innerHTML='<i>新</i> 追鹤令　<span>接力挑战 ›</span>';root.append(start);
start.onclick=()=>window.LanternPlay?.open('relay');
const end=frame.querySelector('.classic-end');
/* Move the actual controls, retaining all original handlers and tab stops. */
const top=splash.querySelector('.pv-top'),startButton=$('btn-start-game-hero');
const main=document.createElement('div'),cards=document.createElement('button');
main.id='coverMenu93';cards.type='button';cards.id='deck93';cards.textContent='将牌';
cards.setAttribute('aria-expanded','false');
cards.onclick=()=>cards.setAttribute('aria-expanded',String(frame.classList.toggle('decks93')));
top.prepend(main);top.querySelector('nav').prepend(cards);
function arrange(){
 const classic=splash.classList.contains('classic-open');
 const compact=classic;
 if(compact){
  main.append($('pv-mode'),$('epic89'),startButton,$('chase89'),$('relayStart'));
  top.querySelector('nav').append($('sakura81'));
 }else{
  if(classic)frame.querySelector('.classic-center').append(startButton);
  const left=top.querySelector('.pv-left');
  left.append($('pv-mode'),$('sakura81'));end.prepend($('chase89'),$('epic89'));root.prepend($('relayStart'))
 }
 top.classList.toggle('compact93',compact)
}
new MutationObserver(arrange).observe(splash,{attributes:true,attributeFilter:['class']});arrange();

window.ArcCover=(id,mode)=>{
 if(id!=='relay'&&id!=='chase')return false;
 const n=Number(mode)||1;if(!Number.isInteger(n)||n<1||n>4)return false;
 if(splash.classList.contains('title-hidden'))$('btn-back-to-title').click();
 if(!splash.classList.contains('classic-open'))$('pv-mode').click();
 window.LanternPlay?.open(id,n-1);return true
};
return {get running(){return $('show89')?.open&&$('show89').dataset.game==='relay'}}
})();
