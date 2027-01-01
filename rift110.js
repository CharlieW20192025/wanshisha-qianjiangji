/* 万界狂想曲 | 星门防线 · 裂星远征 */
(function(S,V){
'use strict';
if(!S||!V)return;
const {W,H,TAU,ix,tile,point,clamp,byId,kb,biomes,officers,levels,goals,difficulties,perks,mods,skills,tech,enemies,buildTabs}=S;
const css=":host{display:block;background:#040c15;color:#e5f2f9;font:14px/1.5 \"Microsoft YaHei UI\",\"PingFang SC\",\"Noto Sans CJK SC\",system-ui,sans-serif;--a:#ffbd60;--aa:#ffe5ae;--teal:#76ece0;--cold:#8acbff;--ink:#06111c;--deep:#091925;--soft:#a4bcce;--edge:#2c455b;--plate:linear-gradient(165deg,#172f43ee,#0a1b2afb);--pad:clamp(16px,4vw,80px);--cut:polygon(0 0,calc(100% - 10px) 0,100% 10px,100% 100%,10px 100%,0 calc(100% - 10px));width:100%;height:100%;text-align:left;letter-spacing:normal;color-scheme:dark;isolation:isolate;-webkit-font-smoothing:antialiased}\n*{box-sizing:border-box;scrollbar-width:thin;scrollbar-color:#41617a #0c1b29;-webkit-tap-highlight-color:transparent}\n[hidden]{display:none!important}\nbutton,div,header,section{min-width:0}\nbutton{font:inherit;color:inherit;cursor:pointer;position:relative;display:flex;align-items:center;justify-content:center;gap:.52em;line-height:1.3;padding:9px 14px;text-align:center;min-height:38px;background:var(--plate);border:1px solid #3e5970;border-radius:4px;user-select:none;touch-action:manipulation;transition:border-color .14s,background-color .14s,box-shadow .14s,filter .14s}\nbutton:disabled{cursor:default;opacity:.55}button>*{pointer-events:none}\nbutton:focus-visible,textarea:focus-visible{outline:2px solid #edfffb;outline-offset:-3px}\nbutton.active{color:var(--teal);border-color:#62e2d8;box-shadow:inset 0 0 16px #25acaf47;background:linear-gradient(175deg,#15424a,#0c2335)}\nbutton.primary{border:0;font-weight:900;letter-spacing:.07em;clip-path:var(--cut);border-radius:0;color:#321c0c;background:linear-gradient(110deg,#ffe2a6 1%,#ffc262 47%,#fdae4d);box-shadow:inset 0 1px 0 #fff9dfda,inset 0 -2px 0 #bf6a12}\n@media(hover:hover){button:enabled:hover{filter:brightness(1.22);border-color:#8dd5d4}button.primary:enabled:hover{filter:brightness(1.12) saturate(1.25)}.region:hover .chapterArt{transform:scale(1.08)}}\nbutton:enabled:active{filter:brightness(.84)}\nb,strong{font-weight:800}i,em{font-style:normal}\ncanvas{display:block;max-width:100%;min-height:0}small{display:block;color:var(--soft);font-size:12px;line-height:1.5}\nh1,h2,h3,p{margin:0}h2{font-size:clamp(20px,1.45vw,28px);letter-spacing:.06em}p{color:#c6d9e6;line-height:1.75}h3{font-size:16px}\nbutton.link{background:none;border-color:transparent;color:var(--teal);padding:6px;min-height:28px}\n.ico{width:1.29em;height:1.29em;flex:none;vertical-align:middle}.square{min-height:0;width:40px;height:40px;padding:0;flex:none}.square .ico{width:20px;height:20px}\n.ore,.gas,.pop,.energy,.muted{font-variant-numeric:tabular-nums;color:var(--soft)}.ore{color:#70dcff}.gas{color:#82f3ae}.energy,.stars{color:var(--a)}.population{color:#dbddff}\nspan.ore,span.gas{display:inline-flex;align-items:center;line-height:1.2;vertical-align:middle;gap:.18em;font-weight:700;white-space:nowrap}\n.ore .ico,.gas .ico{width:1.1em;height:1.1em}.ore+.gas{margin-left:.5em}\n.stars{white-space:nowrap;font-size:14px;letter-spacing:.06em}.stars i{color:#556f81}\n#app,#page{height:100%;width:100%;min-height:0;position:relative;overflow:hidden;overscroll-behavior:none;user-select:none;-webkit-user-select:none}\n#app{background:linear-gradient(130deg,#0b2033,#050e19 48%,#0a1723);padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}\n#page{display:flex;flex-direction:column}\n.mast,.brand,.end,.homeBottom,.ribbon,.kicker,.online,.foot,.rulebar,.pair,.tools,.editbar{display:flex;align-items:center}\n.mast,.foot{padding:0 var(--pad);min-height:clamp(65px,8.5vh,90px);justify-content:space-between;flex:none;border-bottom:1px solid #84bbdd2c;background:linear-gradient(180deg,#091623ee,#06131b5e);z-index:2}\n.brand,.end{gap:12px}.brand b{font-size:19px;letter-spacing:.1em;line-height:1.2}.brand small{font-size:10px;letter-spacing:.22em;margin-top:2px}\n.brand>.ico{width:40px;height:40px;color:var(--a);stroke-width:1.4}.online{color:#bcd6dc;font-size:12px;gap:9px;margin-right:14px;letter-spacing:.06em}\n.online i{width:6px;height:6px;border-radius:50%;background:#70f9ce;box-shadow:0 0 8px 1px #3ad69389}\n.exit{height:40px}\n.home{--pad:clamp(22px,5.5vw,120px)}\n.home #page{isolation:isolate}\n.poster,.glints{position:absolute;inset:0;z-index:-2;pointer-events:none}\n.poster{background:linear-gradient(90deg,#030e19bf,#06101d80 24%,transparent 66%),linear-gradient(0deg,#030b14da,transparent 25%,transparent 84%,#04132399),url(\"ink/frontier110/overture.webp\") 60% 47%/cover}\n.glints{z-index:-1;overflow:hidden}\n.glints i{position:absolute;left:calc(1% + var(--i)*6.3%);bottom:-12px;width:2px;height:4px;background:#ffcd90;border-radius:100%;box-shadow:0 0 6px 2px #ff904588;opacity:0;animation:sparks calc(10s + var(--i)*.25s) linear infinite;animation-delay:calc(var(--i)*-6.15s)}\n@keyframes sparks{12%{opacity:.9}80%{opacity:0}to{transform:translate(120px,-65vh)}}\n.home .mast{border:0;background:linear-gradient(#0311209e,transparent)}\n.home .mast button,.classic,.jump button{background:linear-gradient(165deg,#132b3ce6,#081727e3);border-color:#9ac2da59}\n.welcome{width:min(480px,42vw);margin:auto 0 auto var(--pad);padding:2vh 0;animation:enter .35s ease-out both}\n.kicker{font-size:clamp(12px,1vw,17px);font-weight:700;letter-spacing:.26em;gap:14px;color:#ffdaa0;text-shadow:0 2px 9px #06101d}\n.kicker span{width:clamp(24px,3vw,48px);height:6px;background:repeating-linear-gradient(110deg,var(--a) 0 6px,transparent 6px 9px)}\nh1{font-size:clamp(48px,6.4vw,124px);font-family:\"Microsoft YaHei\",\"PingFang SC\",sans-serif;font-weight:1000;white-space:nowrap;letter-spacing:.045em;line-height:1.4;margin-left:-.05em;color:#fff7db;transform:skew(-6deg);text-shadow:0 3px 0 #5e707e,0 8px 22px #020c1bd6}\n.underline{height:2px;background:linear-gradient(90deg,#ffd28c 0 16%,#dfedff40 16.2%,transparent)}\n.ribbon{margin:clamp(12px,2.8vh,38px) 0 clamp(18px,4.8vh,70px);color:#c8dbe7;gap:10px;font-size:13px}\n.ribbon b{font-size:20px;color:#e7f8ff}.ribbon i{font-size:14px;color:#bfd1d9;font-weight:500}\n.ribbon span{width:1px;height:13px;background:#8eadbd99;margin:0 10px}\n.launchHome{padding:16px 26px;width:100%;justify-content:space-between;text-align:left;min-height:clamp(70px,9vh,100px);--cut:polygon(0 0,calc(100% - 17px) 0,100% 17px,100% 100%,17px 100%,0 calc(100% - 17px))}\n.launchHome b{font-size:clamp(20px,1.6vw,30px);letter-spacing:.14em}.launchHome small{color:#653a0e;font-weight:500;margin-top:3px;letter-spacing:.07em}.launchHome .ico{width:33px;height:33px}\n.jump{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-top:12px}\n.jump button{font-weight:700;min-height:54px;padding:6px 0}.jump .ico{color:var(--teal)}\n.homeBottom{padding:0 var(--pad) clamp(18px,4.5vh,64px);flex:none;gap:20px}\n.classic{text-align:left;gap:12px;margin-right:auto;padding:10px 18px}\n.classic .ship{font-size:20px;color:var(--a)}.classic .arrow{color:#8ab4d3;margin-left:10px}.classic small{font-size:11px;margin-top:2px}\n.homeBottom .muted{font-size:12px}.homeBottom .muted b{font-size:15px;color:white;padding:0 2px}\n.homeBottom button.link{color:#ffe1ad}\n@keyframes enter{from{opacity:0;transform:translateY(8px)}}\n.officer{display:block;aspect-ratio:1;flex:none;background:#152639 url(\"ink/frontier110/officers.webp\") var(--x) center/300% 100%}\n.chapterArt{position:absolute;inset:0;background:#0b2135 url(\"ink/frontier110/chapters.webp\") var(--px) var(--py)/200% 200%;z-index:-2;transition:transform .3s ease;pointer-events:none}\n.briefScroll{overflow:auto;padding:clamp(12px,2vh,22px) var(--pad) 24px;min-height:0;flex:1;scroll-padding:15px}\n.sectors,.briefGrid{display:grid;gap:14px;max-width:1640px;margin:auto}\n.sectors{grid-template-columns:repeat(4,1fr);margin-bottom:clamp(12px,2vh,24px)}\n.region,.debrief{position:relative;isolation:isolate;overflow:hidden;align-items:flex-end}\n.region{height:clamp(76px,12vh,156px);padding:14px 18px;justify-content:flex-start;gap:12px;letter-spacing:.06em}\n.region:before,.debrief:before{content:\"\";background:linear-gradient(0deg,#020c15ec 0%,#07172180 52%,#040a1526);position:absolute;inset:0;z-index:-1}\n.region strong{color:#fdfbff;font-size:clamp(14px,1.2vw,22px)}\n.region small{font-weight:700;color:var(--accent);font-size:14px}\n.region.active{border-color:var(--accent);box-shadow:inset 0 -3px var(--accent)}\n.briefGrid{grid-template-columns:minmax(215px,.76fr) minmax(315px,1.7fr) minmax(306px,1fr);align-items:start;gap:clamp(12px,1.5vw,26px)}\n.stages,.setup{display:flex;flex-direction:column;gap:9px}\n.caption{display:flex;align-items:center;color:#a6c7db;font-size:13px;letter-spacing:.12em;font-weight:700;margin:1px 0 3px}\n.caption:before{content:\"\";width:3px;height:13px;background:#5ce3de;margin-right:9px;transform:skew(-16deg)}\n.caption i{margin-left:auto;font-size:12px;color:var(--a)}\n.stage{text-align:left;justify-content:start;gap:14px;min-height:clamp(66px,9vh,92px);padding:12px}\n.stage em{font-size:18px;color:#7b9eb7;font-weight:600}.stage.active em{color:var(--teal)}\n.stage div{margin-right:auto}.stage b{font-size:15px;letter-spacing:.04em}.stage small{margin-top:5px;font-size:11px}\n.stage .stars{font-size:13px}.stage>.ico{color:#739baf}\n.intel,.setup{border:1px solid var(--edge);border-radius:6px;overflow:hidden;background:#0e2030}\n.mapPreview{position:relative;background:#050c16;overflow:hidden}\n#recon{width:100%;max-height:40vh;object-fit:contain}\n.mapPreview span{position:absolute;top:0;left:0;font-size:11px;padding:5px 12px;background:#05141dd9;color:#d9e9f2;letter-spacing:.08em}\n.intelText{padding:clamp(13px,1.5vw,24px)}\n.intelText p,.trait{font-size:13px}.intelText p{margin:6px 0 10px}\n.objective,.warning{font-size:13px;line-height:1.65}\n.objective{display:flex;align-items:center;margin:6px 0;gap:8px}.objective .target{color:var(--teal)}\n.warning{border-top:1px solid #324757;padding-top:12px;margin-top:12px;color:#b7cede}.warning b{color:var(--a)}\n.setup{padding:clamp(14px,1.2vw,24px);gap:12px}\n.leaders,.difficulty{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}\n.leaders button{padding:0;display:block;isolation:isolate;overflow:hidden;border-width:2px}\n.leaders span:last-child{position:absolute;bottom:0;left:0;width:100%;padding:9px 0 5px;font-size:13px;font-weight:700;background:linear-gradient(transparent,#041223e8 55%)}\n.leaders button:not(.active) .officer{filter:saturate(.7) brightness(.83)}\n.trait,.article{display:flex;gap:12px;align-items:center;line-height:1.6}\n.trait{min-height:69px}.trait canvas{width:52px;flex:none;border:1px solid #68819c;border-radius:6px}\n.trait b{color:var(--teal)}.trait p{line-height:1.62}\n.difficulty{grid-template-columns:repeat(4,1fr);margin-bottom:10px}\n.difficulty button{padding:8px 2px}\n.techLine{text-align:left;justify-content:flex-start;font-size:12px;color:#bad2e1;padding:12px 10px}\n.techLine b{color:var(--aa);white-space:nowrap}.techLine .arrow{margin-left:auto}\n.foot{min-height:clamp(68px,9vh,90px);border-top:1px solid #375069;border-bottom:0;background:#0d2030;gap:14px;color:#acc8dc}\n.foot button{min-width:clamp(205px,22vw,320px);min-height:46px;font-size:17px}\n#shade{position:absolute;inset:0;z-index:50;display:grid;place-items:center;padding:12px;background:linear-gradient(145deg,#000914b3,#011120d1);backdrop-filter:blur(5px)}\n#pop{max-height:100%;width:min(95vw,650px);background:linear-gradient(135deg,#112a3d,#081623 55%,#091b27);border:1px solid #658da4;box-shadow:0 24px 110px #000d,0 0 48px #5edff213;overflow:auto;overscroll-behavior:contain;animation:enter .19s both;border-radius:8px}\n#pop.narrow{width:min(94vw,435px)}#pop.wide{width:min(96vw,890px)}\n#pop>header{display:flex;align-items:center;gap:16px;justify-content:space-between;border-bottom:1px solid #456078;padding:12px 20px;background:linear-gradient(110deg,#19394e,#0c1c2c);position:sticky;top:0;z-index:3}\n#popTitle{font-size:clamp(17px,1.4vw,23px)}#pop>header .square{width:32px;height:32px;min-height:32px}\n.popBody{display:flex;flex-direction:column;padding:18px 20px 22px;gap:16px}.popBody button{min-height:44px}\n.article canvas{width:105px;flex:none}\n.log h3{color:var(--aa);letter-spacing:.06em;margin:4px 0 6px}\n.log p{margin:0 0 14px}.log p:last-child{margin:0}\n.menuList,.techGrid,.report,.choices{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}\n.menuList button{padding:14px 6px}.ruleGrid{display:grid;grid-template-columns:1fr;gap:9px}\n.ruleGrid button,.techLine{justify-content:flex-start;text-align:left}.ruleGrid button b{white-space:nowrap}.ruleGrid button.primary{justify-content:center}.ruleGrid button canvas{width:40px}\n.rulebar{gap:8px;flex-wrap:wrap}.rulebar button{min-height:36px;flex:1;padding:6px 8px;text-align:center;justify-content:center;white-space:nowrap}\n.briefScroll>.rulebar{max-width:600px;margin:0 auto 14px}.pair{justify-content:flex-end;gap:10px}.pair button{flex:1;min-height:44px;padding-inline:8px}\n.techGrid button,.enemyRow{display:flex;align-items:center;justify-content:flex-start;gap:14px;padding:12px;text-align:left}\n.enemyRow{background:#102536;border:1px solid #35546a;border-radius:5px}\n.techGrid canvas{width:72px;flex:none;border-radius:4px}\n.techGrid b{color:var(--aa)}.techGrid small{margin-top:4px;font-size:13px;color:#bfdaeb}\n.choices{grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}\n.choices .choice{flex-direction:column;justify-content:flex-start;padding:14px;gap:10px;overflow:hidden}\n.choice canvas{width:100%;max-width:min(175px,29vh);border-radius:6px;border:1px solid #7da8bb}.choice b{font-size:17px;color:var(--aa)}.choice p{font-size:13px}\n.debrief{border:1px solid #567385;border-radius:6px;padding:20px;background:#132838;display:flex;justify-content:space-between;height:clamp(90px,20vh,210px)}\n.debrief h3{font-size:23px}.debrief .stars{font-size:24px}\n.report{grid-template-columns:repeat(5,1fr);text-align:center;font-size:12px;color:var(--soft)}\n.report b{display:block;color:var(--teal);font-size:19px;margin-bottom:3px;font-variant-numeric:tabular-nums}\n.mapLine{display:flex;align-items:center;gap:10px;padding:8px;border-radius:4px;background:#0d263a}\n.mapLine canvas{width:98px;flex:none;border-radius:3px}.mapLine div{margin-right:auto}\n.mapLine button{min-height:32px;flex:none;padding:6px 10px}\n#code{width:100%;background:#07141f;color:#b6e3ee;border:1px solid #3d6381;display:block;border-radius:4px;padding:10px;font:15px/1.45 monospace;user-select:text;-webkit-user-select:text}\n#toast,#tip,#mapStatus,#prompt,#banner,#boss,#label{position:absolute;pointer-events:none;box-shadow:0 5px 12px #0003;background:#04101ded;color:#e8f6fb;border:1px solid #608fa0a3;border-radius:4px;letter-spacing:.03em}\n#toast,#mapStatus,#prompt,#banner,#boss,#label{left:50%;transform:translateX(-50%);text-align:center;max-width:91%;width:max-content}\n#toast{top:13%;font-size:14px;z-index:100;padding:11px 19px;color:#ffde98;border-color:#cfa36399}\n#tip{position:fixed;font-size:13px;width:min(300px,90vw);z-index:55;line-height:1.75;padding:14px}#tip b{color:#fff2cf;font-size:15px}\n#mapStatus,#label,#boss,#banner{top:10px;padding:6px 14px}\n#prompt{bottom:8px;padding:5px 12px;font-size:13px;line-height:1.4;border-color:#81dbe385}\n#label{color:var(--teal);font-weight:800}\n#boss{background:linear-gradient(90deg,#8f281ffa var(--pct),#220e12ef var(--pct));border-color:#eb8660a3;font-size:13px;width:min(38%,380px);color:#fff7da;font-weight:800}\n#label:not([hidden])+#boss{top:52px}\n.warn{color:#ffb392!important}\n.field,.workfield{position:relative;min-height:0;flex:1;overflow:hidden;background:#071120}\n#arena{width:100%;height:100%;touch-action:none;outline:none;cursor:crosshair}\n.editbar{flex:none;gap:12px;justify-content:space-between;padding:12px 16px;background:#0e2030;border-top:1px solid var(--edge);flex-wrap:wrap}\n.tools{gap:6px}.tools canvas{width:36px;flex:none}.tools button{height:52px;padding:5px 10px}\n.tools .square{height:40px}.reverse .ico{transform:scaleX(-1)}\n.battle{--line:#395569;--rail:clamp(8px,1.18vw,24px);--unit:clamp(44px,4.6vw,86px);--deck:clamp(134px,17.5vh,176px)}\n.combatHead,.intelStrip,.res,.hp,.look,.squads,#tabs,#rack,#detail,.skills,.scout{display:flex;align-items:center}\n.combatHead,.intelStrip,.command{padding:0 var(--rail);flex:none;z-index:3}\n.combatHead{height:clamp(48px,6.3vh,65px);gap:12px;justify-content:space-between;background:linear-gradient(#12283bea,#07141e);border-bottom:1px solid var(--line)}\n.combatHead button,.intelStrip button{background:none;border-color:transparent;min-height:0;padding:0}\n.combatHead button:not(.square),.intelStrip button{height:100%}\n.combatHead .square,.look .square,.squads button{width:35px;height:35px;min-height:0;border:1px solid #6f90a454;background:#0d2034de;box-shadow:0 1px 4px #020e19a6;border-radius:4px;padding:0}\n.combatHead .speed{color:var(--aa);font-size:16px;font-weight:800}\n.combatHead .op{display:block;text-align:left;line-height:1.25;flex:none}\n.op small{font-size:11px;color:#96bfd5}.op b{font-size:16px;letter-spacing:.07em}\n.res{height:100%;justify-content:center;gap:clamp(8px,2.3vw,54px);margin:0 auto}\n.res b{font-size:clamp(15px,1.2vw,23px);font-weight:800;letter-spacing:.04em}.res span{font-size:12px;color:#b8ccdc}\n.res .ico{width:20px;height:20px}\n.clock{color:#d0e4f2;font-size:14px;font-weight:700;font-variant-numeric:tabular-nums;letter-spacing:.05em}\n.intelStrip{height:32px;justify-content:space-between;gap:10px;background:linear-gradient(90deg,#133442,#0c2236 60%,#39252c);border-bottom:1px solid #88c6db66;font-size:13px;box-shadow:0 4px 14px #02070d63}\n.hp,.scout{gap:8px;white-space:nowrap;flex:none;font-variant-numeric:tabular-nums}\n.hp{color:#94f7ce}.hp i{height:5px;width:clamp(50px,10vw,190px);background:#061519;transform:skewX(-20deg);overflow:hidden}\n.hp em{display:block;height:100%;background:linear-gradient(90deg,#1ca487,#9bf9bd);transition:width .15s}\n.scout{color:#ffddae;font-weight:700}.scout i{color:#ff9e82;font-size:12px}\n#target{color:#e2f4fc;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}\n.look,.squads{position:absolute;flex-direction:column;gap:5px;top:10px}\n.look{right:10px}.squads{left:10px}\n.look .ico,.squads .ico{width:18px;height:18px}\n.squads button{font-size:12px;font-weight:700}.squads .squad{font:700 14px/1.2 inherit}\n.squads button:first-child span{display:none}\n.squad.saved:after{content:\"\";width:6px;height:6px;position:absolute;top:3px;right:3px;background:var(--a);border-radius:50%}\n.squads button.active,.look button.active{color:var(--teal);border-color:var(--teal);background:#12484eee}\n#mini{position:absolute;bottom:8px;left:8px;width:min(17%,205px);border:1px solid #6eb1bf;cursor:pointer;touch-action:none}\n.command{height:var(--deck);background:linear-gradient(178deg,#11283afa,#06121dfc 70%);border-top:1px solid #59819c;box-shadow:0 -4px 15px #030b165c;display:grid;grid-template-columns:minmax(190px,1fr) minmax(0,3.25fr) minmax(185px,1.02fr);gap:var(--rail);padding-block:9px}\n.command>div{min-height:0}\n#detail{gap:12px;align-self:stretch}\n.portrait{width:min(39%,var(--deck) - 30px);flex:none;position:relative;overflow:hidden;background:radial-gradient(#265069,#06131f);border:1px solid #557b92;clip-path:var(--cut)}\n.portrait canvas{width:100%}.portrait .officer{width:100%}\n.copy b{font-size:clamp(13px,1vw,17px);color:var(--aa);line-height:1.3;display:block;margin-bottom:6px}\n.copy small{font-size:clamp(11px,.86vw,14px);line-height:1.5;color:#b3d0e2}\n.copy button{font-size:12px;margin-top:4px;padding:2px 0;justify-content:flex-start}\n.center,.right{display:flex;flex-direction:column;gap:6px;height:100%;min-height:0}\n#tabs{flex:none;height:27px;gap:5px}\n#tabs button{min-height:0;height:100%;flex:1;max-width:110px;font-size:13px;padding:0;border-radius:3px;border-color:#354b5e;color:#bfd4e3;letter-spacing:.08em}\n#tabs button.active{color:#8cfaf0;box-shadow:inset 0 -2px var(--teal);border-color:#4aa19f}\n#tabs .clear{margin-left:auto;flex:none;width:32px;color:#ffe8c8}\n#rack{flex:1;min-height:0;align-items:stretch;gap:5px;overflow-x:auto;overflow-y:hidden;overscroll-behavior:contain;scrollbar-width:thin}\n#rack button{padding:2px 0 3px;display:flex;flex-direction:column;justify-content:center;gap:2px;border-radius:4px;min-width:clamp(65px,5vw,90px);max-width:123px;flex:1;background:radial-gradient(ellipse at 50% 20%,#2d5165 0%,#0b1a27 78%);border:1px solid #395669;min-height:0;overflow:hidden}\n#rack button.task{min-width:80px;gap:5px;background:var(--plate)}\n#rack b{font-size:clamp(12px,.88vw,15px);line-height:1.25;white-space:nowrap}\n#rack canvas{height:min(59%,var(--unit));object-fit:contain;flex:1}\n#rack kbd,.skills kbd{position:absolute;top:2px;left:3px;color:#b9d6e6;font:600 10px/1.1 Arial;text-shadow:0 1px 3px #041019}\n#rack small{display:flex;align-items:center;font-size:clamp(10px,.75vw,13px);line-height:1.1;white-space:nowrap}\n#rack .ore+.gas{margin-left:4px}\n#rack .task>.ico{width:25px;height:25px;color:#8ce4e0}\n#rack button.active,.skills button.active{border-color:var(--a);box-shadow:inset 0 0 14px #ffb14066,inset 0 -3px var(--a);color:var(--aa)}\n.dim canvas{filter:saturate(.47) brightness(.7)}#rack .dim b{color:#9bb8c8}\n.right{justify-content:center;gap:8px}\n.skills{gap:5px;justify-content:space-between}\n.skill{overflow:hidden;aspect-ratio:1;flex:1;min-height:0;padding:0;border:1px solid #678fa2;max-width:calc(var(--deck)*.48);background:#132735}\n.skill canvas{width:100%}\n.skill em,.skill kbd,.cool{text-shadow:0 1px 1px black}\n.skill kbd,.skill em{padding:1px 3px;background:#07131fc4;border-radius:2px}\n.skill em{position:absolute;bottom:0;right:0;color:#ffdfae;font-size:11px;font-weight:800}\n.cool{position:absolute;inset:0;display:grid;place-items:center;background:#08111a9c;font-size:18px;color:#fff;font-weight:800}\n.launch{font-size:clamp(14px,1.1vw,20px);height:40%;max-height:54px;letter-spacing:.12em}\n.launch.running{background:linear-gradient(105deg,#285876,#194053);box-shadow:inset 0 0 0 1px #6b9aaf;color:#daf3ff}\n\n@media(max-height:780px) and (min-width:941px){\n .brief{--pad:2.6vw}.brief .mast,.brief .foot{min-height:55px}.briefScroll{padding-top:12px}\n .setup{gap:8px;padding:12px 14px}.leaders .officer{max-height:12vh;background-size:300% auto;width:100%}\n .region{height:10vh;padding:10px 14px}.stage{min-height:65px}\n .intelText{padding:12px 16px}.intelText p{margin:3px 0}.intelText p,.objective,.warning{font-size:12px}.warning{padding-top:6px;margin-top:6px}\n #recon{max-height:33vh}.trait{min-height:59px}.trait canvas{width:46px}.trait p{font-size:12px}\n .foot button{min-height:39px;font-size:15px}\n}\n@media(max-width:1130px){\n :host{--pad:2.4vw}.briefGrid{grid-template-columns:203px 1.37fr 1fr;gap:10px}.stage{gap:7px;padding:9px}.stage .stars{font-size:12px}.stage b{font-size:14px}\n .setup{padding:12px}.trait canvas{width:44px}.trait{gap:8px}.trait p{font-size:12px}.difficulty button{font-size:13px}\n .command{grid-template-columns:minmax(150px,.94fr) minmax(0,3.3fr) minmax(160px,1fr)}.portrait{width:32%}#detail{gap:7px}\n .res{gap:16px}#rack button{min-width:63px}\n .editbar{gap:6px;justify-content:center;padding:7px}.tools button{font-size:13px;padding:5px 9px;height:43px}.tools canvas{width:28px}\n}\n@media(max-width:940px){\n .briefGrid{grid-template-columns:1.2fr 1fr;gap:13px}\n .stages{grid-column:1/-1;display:grid;grid-template-columns:repeat(4,1fr);gap:6px}\n .stages .caption{display:none}.stages button:not(.stage){grid-column:1/-1;min-height:30px;padding:4px;font-size:12px}\n .stage{min-height:53px;gap:6px}.stage em{font-size:14px}.stage small{margin:1px 0 0;font-size:10px}\n .stage .stars{position:absolute;right:6px;bottom:7px;font-size:10px}.stage .ico{display:none}\n .sectors{gap:7px}.region{padding:7px;gap:5px;height:clamp(54px,10vw,90px)}\n .region small{font-size:11px}.region strong{font-size:14px}\n .battle{--rail:7px;--deck:123px}\n .command{grid-template-columns:minmax(0,1fr) 155px;padding-block:6px}\n #detail{display:none}#tabs{gap:4px;height:27px}#tabs button{font-size:12px}#rack{gap:4px;scrollbar-width:none;scroll-snap-type:x proximity}#rack button{scroll-snap-align:start;min-width:63px}\n #rack canvas{height:55%}#rack b{font-size:11px}#rack kbd,.skill kbd{display:none}\n .combatHead{gap:8px;height:43px}.intelStrip{font-size:12px;height:27px}#target{font-size:12px}\n .res{gap:15px}.res span{display:none}.op small{font-size:10px}.op b{font-size:14px}.combatHead .square{width:32px;height:32px}\n .right .launch{min-height:33px}.look,.squads{gap:3px;top:7px}\n .look{right:6px}.squads{left:6px}.look button.square,.squads button{width:30px;height:30px;font-size:11px}\n .look .ico,.squads .ico{width:16px;height:16px}\n #prompt{font-size:12px;padding:4px 8px;bottom:5px}\n .mast,.foot{min-height:56px}.mast .square,.exit{height:36px;min-height:36px}.foot{font-size:12px}.foot button{min-height:39px;font-size:15px}\n .home{--pad:4vw}.welcome{width:46vw}.jump{gap:5px}.jump button{font-size:13px;min-height:44px;gap:4px}\n .jump .ico{width:16px;height:16px}\n}\n@media(max-aspect-ratio:9/10){\n .home{--pad:6vw}.welcome{width:min(82vw,530px);margin-top:auto;margin-bottom:6vh}\n .home .poster{background-image:linear-gradient(0deg,#020b14 0%,#040f1ef0 16%,#04111c8a 44%,#05132500 72%,#05142399),url(\"ink/frontier110/overture.webp\");background-position:72% top;background-size:auto 100%,auto 78%;background-repeat:no-repeat}\n .home h1{font-size:clamp(46px,12vw,96px)}\n .home .kicker{font-size:12px}.ribbon{margin:10px 0 3vh}.homeBottom{gap:9px;padding-bottom:3vh}\n .homeBottom .muted{display:none}\n .glints{display:none}\n}\n@media(max-width:670px){\n :host{--pad:12px;font-size:13px}\n .mast{min-height:54px}.end,.brand{gap:7px}.brand b{font-size:16px}.brand small{font-size:9px}.brand>.ico{width:28px;height:28px}.online{display:none}.exit{padding:0 10px}.exit span{display:none}\n .mast .square,.mast .exit{width:34px;min-height:34px;height:34px}.square .ico{width:18px;height:18px}\n .home .welcome{width:min(88vw,450px);margin-bottom:3vh}.home .mast{margin-top:8px}\n .launchHome{padding:12px 19px;min-height:66px;max-height:81px}.launchHome b{font-size:20px}.launchHome small{font-size:12px}\n .ribbon{gap:7px;font-size:12px}.ribbon b{font-size:17px}.ribbon i{font-size:12px}\n .homeBottom .link{font-size:13px}.classic{padding:9px 12px;gap:7px}.classic .arrow{margin-left:0}.classic .ship{font-size:17px}\n .briefScroll{padding:10px var(--pad) 14px}.sectors{gap:5px;margin-bottom:10px}.region{height:59px;align-items:flex-start;justify-content:flex-end;flex-direction:column;gap:0;padding:6px}.region strong{font-size:12px}.region small{font-size:10px}\n .briefGrid{grid-template-columns:1fr;gap:10px}.stages{gap:5px}.stage{display:block;min-height:52px;text-align:center;padding:6px 1px}.stage em,.stage small{display:none}\n .stage b{font-size:12px;letter-spacing:0}.stage .stars{display:block;position:static;margin-top:3px;font-size:10px}.stages button.link{display:none}\n .setup{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9px}\n .setup .caption,.setup .techLine,.difficulty{grid-column:1/-1}.setup .caption{margin:0;font-size:12px}.setup .trait canvas{display:none}.trait p{font-size:11px}\n .leaders{gap:3px;align-items:center}.leaders span:last-child{font-size:10px;padding:12px 0 2px}\n .leaders .officer{width:100%;min-height:60px;background-size:300% 100%}\n .difficulty{margin:0}.difficulty button{min-height:34px}\n .intelText{padding:12px}.intelText h2{font-size:17px}.intelText p,.objective,.warning{font-size:12px}.intelText p{margin:2px 0 5px}.objective{margin:3px 0}.warning{padding-top:6px;margin-top:5px}\n .foot{gap:6px;min-height:60px;font-size:11px;line-height:1.45}.foot button{min-width:min(40%,180px);max-height:46px;font-size:14px}\n .combatHead{height:44px;gap:4px}.combatHead .op,.clock{display:none}\n .res{gap:clamp(3px,2.2vw,12px);margin:0 auto;max-width:100%}.res button{gap:2px}\n .res b{font-size:clamp(11px,3vw,15px);letter-spacing:0}.res .ico{width:15px;height:15px}\n .combatHead .square{width:29px;height:32px;font-size:13px}\n .intelStrip{gap:4px;height:27px}.hp,.scout{gap:3px;font-size:11px}.scout i,#target{font-size:10px}\n .hp i{display:none}\n .look{right:4px}.squads{left:4px}\n .battle{--deck:171px;--rail:5px}.command{display:flex;flex-direction:column;padding:5px 5px 6px;gap:5px}\n .center{flex:1;gap:4px}.right{flex:none;width:100%;height:44px;flex-direction:row;align-items:stretch;gap:10px}\n .skills{flex:1;height:100%;max-width:265px;gap:6px}\n .skill{height:100%;max-width:51px;aspect-ratio:auto}.skill canvas{height:100%;width:100%;object-fit:cover}\n .right .launch{font-size:15px;width:39%;height:100%;gap:3px;letter-spacing:0;padding-inline:3px}\n #rack b{font-size:11px}#rack small{font-size:10px}#rack button{min-width:62px}#rack button.task{min-width:71px;gap:3px}\n #rack .task>.ico{width:19px;height:19px}\n #prompt{max-width:94%;font-size:11px}#boss,#label{font-size:11px;padding:5px 8px;width:max-content;max-width:76%}\n #mini{width:87px}\n .editbar{gap:5px;padding:6px 4px;flex-wrap:nowrap;flex-direction:column}.tools{width:100%;gap:4px}.tools button{padding:3px;gap:0;font-size:11px;flex:1;min-height:33px;height:38px;white-space:nowrap}\n .tools:first-child button{flex-direction:column;height:52px}.tools .square{width:33px;flex:none}.tools .ico{width:14px;height:14px}\n #mapStatus{font-size:11px}\n #shade{padding:8px}#pop>header{padding:9px 12px}\n .popBody{gap:10px;padding:12px}.popBody p{font-size:13px}.rulebar{gap:4px}\n .rulebar button{font-size:12px;padding:7px 4px}.ruleGrid button{font-size:12px;flex-wrap:wrap;padding:8px}.ruleGrid button b{color:var(--aa)}\n .techGrid{grid-template-columns:1fr;gap:6px}.techGrid canvas{width:55px}.techGrid button,.enemyRow{gap:10px;padding:9px}\n .menuList{gap:7px}.choices{grid-template-columns:1fr;gap:8px}.choices .choice{display:grid;grid-template-columns:63px 1fr;gap:3px 10px;text-align:left;padding:9px}\n .choice canvas{grid-row:1/3;max-width:63px}.choice b{font-size:15px}.choice p{line-height:1.4;font-size:12px}\n .report{gap:4px;font-size:11px}.report b{font-size:13px}.pair{gap:5px}.pair button{padding-inline:4px;font-size:13px}\n .mapLine{gap:5px;font-size:11px;padding:4px}.mapLine canvas{width:57px}.mapLine small{font-size:10px}\n .mapLine button{padding:5px;min-height:36px;width:auto}.mapLine .square{height:36px}\n .debrief{height:90px}.debrief h3{font-size:18px}\n #toast{font-size:13px;padding:9px 14px;top:16%}\n}\n@media(max-height:550px) and (orientation:landscape){\n :host{--pad:2.4vw;font-size:12px}.home{--pad:4vw}\n .mast,.foot{min-height:44px}.mast .square,.mast .exit{height:30px;min-height:30px;width:32px;padding:0}.mast .exit span,.online{display:none}\n .brand>.ico{width:28px;height:28px}.brand b{font-size:14px}.brand small{font-size:9px}\n .welcome,.home .welcome{width:min(42vw,350px);padding:0;margin-block:auto}.kicker{font-size:10px;gap:7px}\n h1{font-size:clamp(32px,10.6vh,53px);line-height:1.32}\n .ribbon{gap:6px;font-size:11px;margin:5px 0 10px}.ribbon b{font-size:14px}.ribbon i{font-size:11px}\n .launchHome{min-height:45px;max-height:56px;padding:5px 16px}.launchHome b{font-size:16px}.launchHome small{font-size:10px;margin:0}.launchHome .ico{width:23px}\n .jump{margin-top:6px;gap:5px}.jump button{min-height:34px;font-size:11px;gap:4px}.jump .ico{width:14px}\n .homeBottom{gap:10px;padding-bottom:8px}.classic{padding:5px 10px;font-size:12px;min-height:30px}.classic small{display:none}.classic .ship{font-size:14px}\n .briefScroll{padding-top:7px}.sectors{margin-bottom:7px}.region{height:48px;padding:6px}.stage{min-height:44px;padding:6px}.stages button:not(.stage){display:none}.briefGrid{gap:8px}\n .foot button{min-height:33px;font-size:13px}.foot{font-size:11px}\n .battle{--deck:91px;--rail:4px}\n .command{display:grid;grid-template-columns:minmax(0,1fr) clamp(128px,19vw,190px);gap:6px;padding:4px 5px}\n #detail{display:none}#tabs{height:23px;gap:4px}#tabs button{font-size:11px}#rack button{min-width:53px;gap:0;padding:1px 0}\n #rack .task>.ico{width:17px;height:17px}#rack button.task{min-width:65px;gap:2px}\n #rack kbd,.skill kbd{display:none}#rack b{font-size:10px;line-height:1.22}#rack small{font-size:9px}#rack .ore+.gas{margin-left:1px}\n .center,.right{gap:3px;height:100%;flex-direction:column}.right{justify-content:space-evenly}\n .skills{max-height:42px;gap:4px}.skill{min-height:26px;aspect-ratio:1}.right .launch{width:100%;min-height:26px;height:33px;font-size:13px;padding:0}.skills em{font-size:9px}\n .combatHead{height:34px;gap:7px}.combatHead .square{width:29px;height:28px;font-size:12px}\n .op small{display:none}.op b{font-size:12px}.clock,.res b{font-size:12px}.res span{display:none}.res button{gap:3px}.res .ico{width:15px;height:15px}\n .intelStrip{height:22px;font-size:11px}#target,.scout i{font-size:10px}.hp i{height:3px}\n .look,.squads{top:4px;gap:2px}.look button.square,.squads button{width:28px;height:clamp(22px,6.5vh,31px)}\n #label,#boss,#prompt{padding:3px 8px;font-size:10px}\n .tools{gap:4px;width:auto}.editbar{gap:5px;flex-direction:row;flex-wrap:wrap;padding:4px}\n .tools button,.tools .square,.tools:first-child button{min-height:31px;height:32px;font-size:11px;padding:3px 5px;flex-direction:row;white-space:nowrap}.tools canvas{width:20px}\n #pop>header{padding:5px 12px}.popBody{padding:12px}.techGrid canvas{width:51px}\n .choices{grid-template-columns:repeat(3,1fr)}.choices .choice{display:flex;padding:9px;gap:6px;text-align:center}.choice canvas{max-width:65px}.choice b{font-size:13px}.choice p{font-size:11px}\n}\n@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}\n\n.home .jump .redJump{color:#ffddd0;border-color:#ce8d77a3;background:linear-gradient(145deg,#4d2a28ea,#1d191eec)}\n.redText,.jump .redJump .ico{color:#ff9878!important}\n.home .moreMode{padding:8px 0;font-size:12px;color:#bedee8}\n.officer.red{background-image:url('ink/frontier110/adversaries.webp')}\n.battleTypes{max-width:1640px;margin:auto auto 16px;display:grid;grid-template-columns:repeat(4,1fr);gap:12px}\n.battleTypes button{min-height:46px;font-size:clamp(13px,1vw,17px);letter-spacing:.05em}\n.warMaps{display:grid;gap:8px}\n.warMaps button{padding:0;justify-content:start;height:clamp(48px,6.5vh,80px);font-size:clamp(13px,1.07vw,18px);gap:10px;overflow:hidden}\n.warMaps button>span{position:relative;height:100%;width:34%;isolation:isolate;overflow:hidden}\n.warMaps button small{margin-left:auto;font-size:13px;padding-right:10px;font-variant-numeric:tabular-nums}\n.crew{gap:10px}\n.crew .leaders button{border-width:1px}\n.crew .leaders .active:has(.red){border-color:#ff9878;color:#ffb385}\n.crew p{font-size:13px;line-height:1.5}.crew p b{color:var(--teal)}\n.crew .redText:before{background:#ff9575}\n.crew .difficulty{margin:3px 0}\n.crew .pair button{font-size:13px;padding:5px}\n.personal{margin-top:15px;color:#91d8da;letter-spacing:.03em;font-size:13px}\n.clashResult{display:flex;align-items:center;justify-content:space-between;gap:9px}\n.clashResult>div{text-align:center}\n.clashResult .officer,.article .officer{width:clamp(62px,9vw,98px);clip-path:var(--cut)}\n.telemetry{border:1px solid #365971;border-radius:4px;background:#03121fd1;padding:14px}\n.telemetry>div{display:flex;align-items:center;justify-content:space-between;gap:6px}\n.telemetry svg{margin:8px auto;width:100%;max-height:220px;display:block}\n.telemetry span{font-size:11px;color:#a6c4da}.telemetry b{color:#68f8d8;font-size:13px}\n@media(max-width:940px){\n .warMaps{grid-column:1/-1;grid-template-columns:repeat(4,1fr);gap:5px}\n .warMaps .caption{display:none}.warMaps button{height:43px;font-size:12px;gap:6px}\n .warMaps button small{display:none}.battleTypes{gap:7px;margin-bottom:10px}\n .crew .pair{gap:5px}.crew .pair button{font-size:12px}\n .crew p{font-size:12px}\n}\n@media(max-width:670px){\n .warMaps button{justify-content:center;isolation:isolate;position:relative;height:40px}\n .warMaps button>span{position:absolute;inset:0;width:100%;filter:brightness(.46);z-index:-1}\n .warMaps button.active{border:2px solid var(--teal)}\n .warMaps button b{text-shadow:0 2px 3px #000}\n .battleTypes button{font-size:12px;letter-spacing:0;padding:2px;min-height:36px}\n .battleTypes .ico{display:none}.crew .pair{grid-column:1/-1}\n .crew .leaders .officer{height:62px}\n .crew .pair button{min-height:34px}\n .crew p{font-size:11px}\n .personal{font-size:12px}\n .clashResult h3{font-size:14px}.clashResult p,.clashResult small{font-size:11px}\n .clashResult .officer{width:52px}\n}\n@media(max-height:520px) and (orientation:landscape){\n .home .moreMode{height:25px;padding:0;font-size:11px}\n .battleTypes button,.warMaps button{min-height:30px;height:35px;padding-block:2px}\n .crew .leaders .officer{max-height:75px}\n .warMaps{display:flex;grid-column:1/-1;overflow:auto;scrollbar-width:none}\n .warMaps button{min-width:85px;justify-content:center;flex:1}\n .warMaps button>span{display:none}.warMaps button{min-height:31px;height:31px}\n .clashResult .officer{width:50px}.telemetry svg{height:83px}.telemetry{padding:6px}\n}\n\n.mapPreview .storyArt,.debrief .storyArt{position:absolute;inset:0;display:block;pointer-events:none;background-image:var(--scene);background-color:#0a1a26;background-size:201% 201%;background-position:var(--xx) var(--yy);padding:0}\n.debrief .storyArt{z-index:-2}.debrief:before{z-index:-1}.debrief:has(.storyArt){height:auto;aspect-ratio:16/7;max-height:32vh}\n.mapPreview .flipArt{position:absolute;bottom:10px;right:10px;min-height:32px;letter-spacing:.04em;font-size:12px;background:#05111de8;border-color:#8eb6be8c;color:#def9ff;padding:6px 10px;box-shadow:0 4px 10px #01070f5c}\n.battle #toast{top:auto;bottom:calc(var(--deck) + 52px);max-width:80%}\n.battle #shade:not([hidden])~#toast{bottom:auto;top:13%}\n.battle #shade:not([hidden])~#toast:has(+*){display:none}\n@media(max-height:520px){.battle #toast{bottom:calc(var(--deck) + 35px);font-size:11px;padding:6px 9px}.mapPreview .flipArt{font-size:11px}}\n@media(min-width:671px) and (max-width:1040px){.brief .setup .leaders .officer{width:100%}}\n\n\n.editing [data-cmd=\"biome\"]{flex:1.24;min-width:5.6em;font-size:clamp(10px,1.35vw,13px)}\n@media(max-width:350px){.editing .tools:nth-child(2) button{padding-inline:1px;font-size:10px}.editing .tools:nth-child(2) .ico{display:none}}\n#linkStrike{position:absolute;z-index:1;pointer-events:none;top:7px;left:50%;transform:translateX(-50%);display:flex;white-space:nowrap;align-items:center;gap:5px;background:#041221db;border:1px solid #62859680;border-radius:4px;padding:5px 9px;font-size:12px;color:#d1efff;letter-spacing:.04em}\n#linkStrike i{display:grid;place-items:center;color:#f4d28a;background:#72593236;border:1px solid currentColor;font:700 10px/1.35 monospace;width:18px;border-radius:2px}\n#linkStrike [data-side=\"1\"]{color:#6fffe8;background:#1368586b}\n#linkStrike [data-side=\"-1\"]{color:#ff8c6f;background:#7b333765}\n#linkStrike[hidden]{display:none}\n#linkStrike.danger{color:#ffb9a7;border-color:#ff956f}\n#linkStrike.firing{color:#75fbe9;border-color:#47cddd}\n@media(max-height:500px),(max-width:570px){#linkStrike{top:3px;font-size:10px;gap:3px;padding:2px 6px}#linkStrike i{font-size:9px;width:14px}}\n.genOpen{color:#f6d595;gap:5px;padding:6px 11px;border-color:#cc955e88;background:#66472145;font-weight:700}\n.cartograph{display:grid;grid-template-columns:1.15fr 1fr;align-items:center;gap:20px}\n.cartograph small{display:block;color:#acc5d9;font-size:12px;text-align:center}\n#draft{display:block;width:100%;background:#06121c;border:1px solid #60859888;border-radius:5px;margin-bottom:10px}\n.genOptions{display:grid;gap:14px}\n.genOptions p{min-height:3em;margin:0}\n.mapAmounts,.sculpt,.seedLine{display:flex;align-items:center;gap:8px;justify-content:space-between}\n.sculpt{flex:1;font-size:13px;gap:4px}\n.sculpt .square{width:32px;height:34px;min-height:34px;padding:4px}\n.seedLine{color:#cee6f8;font-size:14px}\n.seedLine input{flex:1;min-width:45px;width:0;height:37px;padding:0 10px;color:#98eeff;font-size:16px;font-family:monospace;letter-spacing:2px;background:#071221;border:1px solid #325269;outline-color:#5accaa}\n.seedLine button{height:37px;padding:0 12px}\n@media(max-width:720px) and (orientation:portrait){\n .cartograph{grid-template-columns:1fr;gap:10px}.genOptions{gap:10px}.genOptions p{min-height:auto}\n #draft{max-height:29vh;width:auto;max-width:100%;margin-inline:auto}\n}\n@media(max-width:750px),(max-height:470px){\n .genOpen{font-size:12px;padding:4px 9px;height:34px}.genOpen .ico{display:none}\n .cartograph{gap:9px;grid-template-columns:minmax(0,1fr) minmax(277px,1fr)}\n .genOptions{gap:6px}.genOptions .rulebar{flex-wrap:nowrap}.genOptions .rulebar button{padding-inline:3px;font-size:12px}\n .genOptions p{min-height:auto;font-size:12px}\n .sculpt{font-size:12px}.sculpt .square{width:29px;min-height:30px;height:30px}.genOptions .pair button{min-height:34px}\n}\n@media(max-width:620px),(max-width:750px) and (orientation:portrait){.cartograph{display:flex;flex-direction:column}.genOptions{width:100%}}\n";
const pad=n=>String(n).padStart(2,'0'),fmt=n=>Math.floor(n).toLocaleString('zh-CN');
const safe=x=>String(x??'').replace(/[&<>"']/g,t=>'&#'+t.charCodeAt(0)+';');
const num=(v,n,m)=>Math.max(n,Math.min(m,Math.floor(+v)||0));
const letters=['A','B','C','D','E'];
const assault121=['正面推进。守住弯道，准备迎战首领。','盾甲与刃翼提前加入，留出防空火力。','标兵锁定强火力塔。击破金框标兵，或在红圈里开屏障。','标兵炮击后还有侧翼空降。在紫圈施放天眼扫描阻断空降。'];
const rival121=['侦察前线，依指挥官风格进兵。','侦察更密，增援提前抵达。','侦察炮塔分布，分兵绕侧翼。','同时强攻与截击补给，保护采集机和供电。'];
const tag=(a,label,cls='',title='',disabled=false)=>'<button type="button" class="'+cls+'" data-cmd="'+a+'"'+(title?' title="'+title+'" aria-label="'+title+'"':'')+(disabled?' disabled':'')+'>'+label+'</button>';
const svg=(path,cls='')=>'<svg class="ico '+cls+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+path+'"/></svg>';
const symbols={
 mark:'M12 2 2 20l10-5 10 5L12 2Zm0 0v13M7 20l5-2 5 2',
 cap:'M4 4h16v16H4zM2 9h3m14 0h3M2 15h3m14 0h3M8 6v12M16 6v12',
 back:'m13 5-7 7 7 7M6 12h15',
 leave:'M11 3H4v18h7M8 12h14m-5-5 5 5-5 5',
 right:'M4 12h16m-6-6 6 6-6 6',
 planet:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM6 11C-4 22 4 21 13 16S26 3 17 6',
 book:'M12 6C8 3 4 4 2 5v14c3-1 7-2 10 1 4-3 7-2 10-1V5c-3-1-7-2-10 1Zm0 0v14',
 play:'M7 4v16l13-8L7 4Z',pause:'M8 5v14M16 5v14',
 sound:'M11 3 5 9H2v6h3l6 6V3ZM15 8a6 6 0 0 1 0 8M18 4a11 11 0 0 1 0 16',
 mute:'M11 3 5 9H2v6h3l6 6V3Zm5 6 6 6m0-6-6 6',
 target:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM12 1v7m0 8v7M1 12h7m8 0h7',
 grid:'M3 3h18v18H3zM9 3v18M15 3v18M3 9h18M3 15h18',
 arrow:'M9 5l7 7-7 7',pencil:'M4 16 17 3l4 4L8 20l-5 1 1-5ZM14 6l4 4M4 16l4 4',
 tech:'m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 0v7m-9 8 6-4m12 4-6-4M9 10l3-1.5 3 1.5v4l-3 1.5L9 14Z',
 bolt:'m14 2-10 12h7l-1 8 10-13h-7l1-7Z',
 guard:'m12 2 9 4-2 10-7 6-7-6L3 6l9-4Zm-4 10 3 3 5-6',
 people:'M4 20v-3q0-3 5-3t5 3v3M12 7a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0Zm4-3q6 3 0 7m1 3q4 0 4 4v2',
 close:'M6 6l12 12M18 6 6 18',plus:'M4 12h16M12 4v16',minus:'M4 12h16',
 center:'M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5m-1-9a3 3 0 1 0-6 0 3 3 0 1 0 6 0',
 more:'M4 6h16M4 12h16M4 18h16',fast:'m3 5 8 7-8 7V5Zm10 0 8 7-8 7V5Z',
 radio:'M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0ZM8 6a7 7 0 0 0 0 12M16 6a7 7 0 0 1 0 12M5 3a11 11 0 0 0 0 18M19 3a11 11 0 0 1 0 18',
 ship:'M12 2l4 9 5 4v3l-7-2v3l2 2H8l2-2v-3l-7 2v-3l5-4Z',
 pin:'M7 3h10l-1 8 4 3v1H4v-1l4-3-1-8Zm5 12v7',
 crystal:'m12 2 7 7-3 10-4 3-4-3L5 9l7-7Zm0 0-2 7 2 13 2-13-2-7ZM5 9h14',
 fuel:'m8 3-5 9 5 9h8l5-9-5-9ZM8 3l4 9m4-9-4 9m-9 0h18m-9 0v9',
 stars:'m12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z',
 check:'m4 12 5 5L20 6',undo:'M9 5 3 10l6 5M3 10h11a6 6 0 0 1 0 12',
 save:'M4 3h13l4 4v14H3V3Zm3 0v6h9V3m0 18v-7H8v7'
};
const ic=n=>svg(symbols[n]||symbols.mark,n);
const art=(name,i,fill=false)=>'<canvas width="154" height="154" aria-hidden="true" '+(fill?'data-fill ':'')+'data-art="'+name+'/'+i+'"></canvas>';
const picture=k=>art(kb[k].img,kb[k].i);
const officer=i=>'<span class="officer" style="--x:'+i*50+'%"></span>';
const chapter=i=>'style="--px:'+(i%2)*100+'%;--py:'+Math.floor(i/2)*100+'%;--accent:'+biomes[i][4]+'"';
const star=n=>'<span class="stars">'+'★'.repeat(n)+'<i>'+'★'.repeat(3-n)+'</i></span>';
const time=t=>pad(Math.floor(t/60))+':'+pad(Math.floor(t%60));
const money=(c,f=0)=>'<span class="ore">'+ic('crystal')+fmt(c)+'</span>'+(f?'<span class="gas">'+ic('fuel')+fmt(f)+'</span>':'');
function create(host,api){
 const root=host.shadowRoot||host.attachShadow({mode:'open'});
 const $=q=>root.querySelector(q),all=q=>root.querySelectorAll(q);
 const profile=api.profile,p=profile.frontier110??=S.meta(),snd=V.sound(p);
 let screen='home',g=p.run,ui={},render=null,popup='',from='home',nextAction=null,handbook='play',pageInfo=0;
 let raf=0,prev=0,simTime=0,hudTime=0,lastSave=0,lastFrame=0,clock=0,paused=false,active=true,selectionKey='',toaster=0,hoverTimer=0,mark=0;
 let dragState=null,touches=new Map(),pinch=null,lastAction={i:0,ms:0},brush='rocks',editor=null,history=[],redo=[],picking=false;
 const cleared=()=>Object.keys(p.stars).filter(i=>p.stars[i]>0).length;
 const sumStars=()=>Object.values(p.stars).reduce((s,v)=>s+v,0);
 const finished=()=>g&&['lost','won'].includes(g.phase);
 const resumable=()=>g&&!finished();
 const nextLevel=()=>levels.findIndex((_,i)=>!p.stars[i]);
 const levelName=a=>a.mode==='versus'?S.strongpoints[a.duel?.index??a.arena][0]:a.mode==='story'?levels[a.level][0]:a.mode==='endless'?'无尽围城':a.sandbox?'自由演练':'自定遭遇战';
 let cfg={mode:'story',level:g?.mode==='story'&&!finished()?g.level:Math.max(0,nextLevel()),officer:p.officer,difficulty:p.difficulty,perk:p.perk,waves:8,mods:[],sandbox:false,custom:null};
 root.innerHTML=(window.WssLetter?.shadow||'')+'<style>'+css+'</style><div id="app"><div id="page"></div><div id="shade" hidden><section role="dialog" aria-modal="true" aria-labelledby="popTitle" id="pop"></section></div><div id="tip" hidden></div><div id="toast" role="status" aria-live="polite" hidden></div></div>';
 const note=(s,ms=2450)=>{
  clearTimeout(toaster);const el=$('#toast');if(!el)return;
  el.textContent=s;el.hidden=!s;toaster=setTimeout(()=>{el.hidden=true},ms)
 };
 const save=()=>{
  if(!active)return false;
  p.run=g;lastSave=performance.now();
  if(!api.save()){note('进度未写入，请检查本机空间或账号状态',4500);return false}
  return true
 };
 function stop(){if(raf)(globalThis.Motion136?.cancel||cancelAnimationFrame)(raf);raf=0;prev=simTime=0}
 function shut(){
  save();active=false;stop();resize.disconnect();clearTimeout(toaster);clearTimeout(hoverTimer);
  snd.close();V.release();root.replaceChildren();g=null;render=null;touches.clear();
  controller.abort()
 }
 const sendBack=(classic=false)=>{shut();classic?api.classic():api.exit()};
 function text(id,s){const a=$('#'+id);if(a&&a.textContent!==String(s))a.textContent=s}
 function toggle(id,on){const el=$('#'+id);if(el)el.hidden=!on}
 function setPage(name,html){
  stop();resize.disconnect();screen=name;popup='';nextAction=null;render=null;touches.clear();dragState=pinch=null;
  $('#shade').hidden=true;$('#pop').replaceChildren();$('#tip').hidden=true;$('#toast').hidden=true;
  $('#app').className=name;$('#page').innerHTML=html;
  $('#page').inert=false;$('#page').scrollTop=0;V.icon($('#page'))
 }
 function pop(id,title,html,cls=''){
  stop();popup=id;$('#tip').hidden=true;$('#page').inert=true;
  const a=$('#pop');a.className=cls;
  a.innerHTML='<header><h2 id="popTitle">'+title+'</h2>'+(!['supply','result'].includes(id)?tag('dismiss',ic('close'),'square','关闭'):tag('home','返回指挥部','small'))+'</header><div class="popBody">'+html+'</div>';
  $('#shade').hidden=false;V.icon(a);a.scrollTop=0;
  a.querySelector('button')?.focus({preventScroll:true})
 }
 function dismiss(){
  if(['supply','result'].includes(popup))return;
  popup='';$('#shade').hidden=true;$('#page').inert=false;$('#pop').replaceChildren();
  if(render){hud();syncBar();wake()}
 }
 function confirm(title,message,label,action){
  nextAction=action;
  pop('confirm',title,'<p>'+message+'</p><div class="pair">'+tag('dismiss','取消')+tag('yes',label,'primary')+'</div>','narrow')
 }
 function audioBtn(){return tag('sound',ic(p.sfx?'sound':'mute'),'square sound',p.sfx?'关闭音效':'打开音效')}
 function mast(title=''){
  return '<header class="mast"><div class="brand">'+(title?tag('home',ic('back'),'square','返回指挥部'):ic('mark'))+'<div><b>'+(title||'星门防线')+'</b><small>'+(title?'星际塔防':'万界狂想曲')+'</small></div></div><div class="end">'+(title?'':'<span class="online"><i></i>指挥链就绪</span>')+(title==='地图工坊'?tag('generate',ic('planet')+'生成','genOpen','战场生成器'):'')+audioBtn()+tag('info',ic('book'),'square','作战手册')+tag('exit',ic('leave')+'<span>返回大厅</span>','exit','存档并返回大厅')+'</div></header>'
 }
 function home(){
  paused=false;
  if(screen==='battle')save();
  const next=nextLevel(),cont=resumable(),name=cont?levelName(g):next<0?'自由选择战区':pad(next+1)+'　'+levels[next][0];
  setPage('home','<div class="poster"></div><div class="glints">'+Array.from({length:16},(_,i)=>'<i style="--i:'+i+'"></i>').join('')+'</div>'+mast()+
    '<div class="welcome"><div class="kicker"><span></span> 远征舰队　/　地表作战群</div><h1>裂星远征</h1><div class="underline"></div>'+
    '<div class="ribbon"><b>'+cleared()+'<i> / 16</i></b> 战役　<span></span>'+ic('stars')+'<b>'+sumStars()+'<i> / 48</i></b> 星章</div>'+
    tag(cont?'resume':'mission','<div><b>'+(cont?'继续作战':'进入战役')+'</b><small>'+name+(cont?'　·　'+runText(g):'')+'</small></div>'+ic('right'),'primary launchHome')+
    '<div class="jump">'+tag(cont?'mission':'custom',ic('planet')+(cont?'战役星图':'遭遇战'))+tag('versus',ic('target')+'黑曜战线','redJump')+tag('editor',ic('pencil')+'地图工坊')+'</div>'+(cont?tag('custom','自定遭遇战 '+ic('arrow'),'link moreMode'):'')+'</div>'+
    '<div class="homeBottom">'+tag('classic',ic('ship')+'<div><b>经典星门</b><small>48 关　·　星港　·　靶场</small></div>'+ic('arrow'),'classic')+
    '<span class="muted">无尽纪录　<b>'+p.best+'</b> 波</span>'+tag('infinite','无尽围城 '+ic('arrow'),'link')+'</div>')
 }
 function sectors(){
  const i=cfg.level>>2;
  return '<div class="sectors">'+biomes.map(([name],n)=>'<button data-cmd="region '+n+'" class="region '+(i===n&&!cfg.custom?'active':'')+'" '+chapter(n)+'><span class="chapterArt"></span><small>0'+(n+1)+'</small><strong>'+name+'</strong></button>').join('')+'</div>'
 }
 let viz='scene';
 const vignette=l=>'<span class="storyArt" aria-hidden="true" style="--scene:url(ink/frontier110/chapter'+['one','two','three','four'][l>>2]+'.webp);--xx:'+(l%2?'100%':'0%')+';--yy:'+(l%4>=2?'100%':'0%')+'"></span>';
 function briefing(){
  const oldTop=$('.briefScroll')?.scrollTop||0;
  const l=cfg.level,i=l>>2,story=cfg.mode==='story',reg=cfg.custom?cfg.custom.bio:i;
  const mission=levels[l],m=cfg.custom||S.mapFor(l);
  if(!story)m.spots=[];
  const sub=story?mission[3]:cfg.mode==='endless'?'每 5 波迎战巨兽，敌军持续增强。纪录按完整守住的波数结算。':'自定战场与异变条件，测试防线。演练和遭遇战不消耗战役进度，也不发放星章。';
  const ch=officers[cfg.officer],can=perks.filter(t=>t[2]<=sumStars());
  setPage('brief',mast(story?'战役星图':'遭遇战')+
   '<div class="briefScroll">'+(story?'':'<div class="rulebar">'+tag('custom','遭遇战',cfg.mode==='custom'?'active':'')+tag('infinite','无尽围城',cfg.mode==='endless'?'active':'')+tag('editor',ic('pencil')+'地图工坊')+'</div>')+
   sectors()+'<div class="briefGrid"><div class="stages"><div class="caption">'+(story?'战区任务':'基础布局')+' <i>0'+(i+1)+'</i></div>'+
   levels.slice(i*4,i*4+4).map(([n,kind,w],j)=>{
    const x=i*4+j;
    return tag('level '+x,'<em>'+pad(x+1)+'</em><div><b>'+n+'</b><small>'+ (story?[{hold:'防守',outpost:'前哨',relay:'占领',siege:'强袭',escort:'护送'}[kind],w+' 波'].join('　·　'):'虫洞 '+S.mapFor(x).doors.length+' 个')+'</small></div>'+(story?star(p.stars[x]||0):ic('arrow')),'stage '+(l===x&&!cfg.custom?'active':''))
   }).join('')+
   (!story?tag('maps','我的地图（'+p.maps.length+'）',cfg.custom?'active':''):tag('classic','经典星门　48 关 '+ic('arrow'),'link'))+'</div>'+
   '<section class="intel"><div class="mapPreview"><canvas width="780" height="425" id="recon"></canvas>'+(story&&viz==='scene'?vignette(l):'')+'<span>'+biomes[reg][0]+'　/　'+m.doors.length+' 个虫洞</span>'+(story?tag('flipArt',ic(viz==='scene'?'grid':'planet')+(viz==='scene'?'查看地形':'剧情插画'),'flipArt'):'')+'</div>'+
   '<div class="intelText"><h2>'+(story?mission[0]:cfg.custom?'自建战场':biomes[i][0])+'</h2><p>'+sub+'</p>'+
   (story?'<div class="objective">'+ic('target')+goals[mission[1]]+'</div><div class="objective">'+ic('stars')+'额外星章　'+S.sideGoal({level:l,buildings:[{hp:1,max:1}],units:[],tech:[]}).label+'</div>':'')+
   '<div class="warning"><b>'+biomes[reg][2]+'</b>　'+biomes[reg][3]+'</div></div></section>'+
   '<section class="setup"><div class="caption">指挥官</div><div class="leaders">'+officers.map((o,n)=>tag('leader '+n,officer(n)+'<span>'+o[0]+'</span>',n===cfg.officer?'active':'')).join('')+
   '</div><div class="trait">'+art('powers',ch[4],true)+'<p><b>'+ch[1]+'　·　'+ch[3]+'</b><br>'+ch[2]+'</p></div>'+
   '<div class="caption">作战难度</div><div class="difficulty">'+difficulties.map((a,n)=>tag('diff '+n,a[0],n===cfg.difficulty?'active':'')).join('')+'</div>'+
   '<small class="warning">'+assault121[cfg.difficulty]+'</small>'+
   '<div class="caption">出征补给 <i>'+sumStars()+' ★</i></div>'+tag('traits','<b>'+perks[cfg.perk][0]+'</b>　'+perks[cfg.perk][1]+ic('arrow'),'techLine')+
   (!story?tag('settings',ic('tech')+'规则设置　'+(cfg.mode==='custom'?cfg.waves+' 波　':'')+cfg.mods.length+' 异变 '+ic('arrow'),'techLine'):'')+
   '</section></div></div>'+
   '<div class="foot"><div>'+(resumable()?'当前存档　'+levelName(g)+' · '+runText(g):story?'完成任务、保留 60% 基地耐久、达成支线，各得 1 星。':'自定地图可以保存和分享。')+'</div>'+tag('start',ic('play')+'开始作战','primary')+'</div>');
  $('.briefScroll').scrollTop=oldTop;
  const preview=$('#recon');V.load(m,'preview').then(()=>{if(preview.isConnected)V.preview(preview.getContext('2d'),m)})
 }
 function settings(){
  const free=cfg.mode==='custom';
  pop('setup','交战规则','<div class="ruleGrid">'+(free?'<div class="rulebar"><b>守卫波次</b>'+[5,8,12,20,30,40].map(n=>tag('waves '+n,n,n===cfg.waves?'active':'')).join('')+'</div>':'')+
   mods.map(([n,s],i)=>tag('mod '+i,ic(cfg.mods.includes(i)?'check':'plus')+'<b>'+n+'</b>　'+s,cfg.mods.includes(i)?'active':'')).join('')+
   (free?tag('rich',ic(cfg.sandbox?'check':'plus')+'自由演练　开局 99,999 晶矿和燃料',cfg.sandbox?'active':''):'')+tag('ready','应用设置','primary')+'</div>','medium')
 }
 function traits(){
  pop('traits','出征补给　·　'+sumStars()+' ★','<p>每次出击可携带一项补给。累计星章可解锁新选项，不消耗星章。</p><div class="ruleGrid">'+perks.map(([n,s,t],i)=>tag('perk '+i,'<b>'+n+'</b>　'+s+'　'+(t>sumStars()?t+' ★ 解锁':cfg.perk===i?'已携带':''),cfg.perk===i?'active':'','',t>sumStars())).join('')+'</div>','medium')
 }

 function chooseMap(m){
  cfg.custom=JSON.parse(JSON.stringify(m));cfg.level=m.bio*4;
  if(cfg.mode==='story')cfg.mode='custom';briefing()
 }
 function maps(){
  pop('maps','我的地图　'+p.maps.length+' / 12','<p>每份战场代码只包含地形。可以复制给好友，也可以导入再编辑。</p><div class="ruleGrid">'+p.maps.map((s,i)=>{
   const a=S.parseMap(s);
   return '<div class="mapLine"><canvas width="190" height="104" data-map="'+i+'"></canvas><div><b>'+pad(i+1)+'　'+biomes[a.bio][0]+'</b><small>虫洞 '+a.doors.length+'　矿点 '+a.ore.length+'</small></div>'+tag('usemap '+i,'迎战','primary')+tag('editmap '+i,'编辑')+tag('dropmap '+i,ic('close'),'square','移除这份自建图')+'</div>'
  }).join('')+tag('import','导入战场代码')+tag('editor','新建地图','primary')+'</div>','medium');
  all('[data-map]').forEach(a=>{
   const m=S.parseMap(p.maps[+a.dataset.map]);
   V.load(m,'preview').then(()=>{if(a.isConnected)V.preview(a.getContext('2d'),m)})
  })
 }
 function addMap(){
  const fail=S.checkMap(editor);if(fail)return note(fail);
  const s=S.serializeMap(editor);
  if(p.maps.includes(s))return note('该地图已在我的地图中');
  if(p.maps.length>=12)return note('已保存 12 张地图，可先导出或移除一张');
  p.maps.push(s);
  if(save())note('已保存至我的地图　'+p.maps.length+' / 12')
 }
 function editMap(m){
  editor=JSON.parse(JSON.stringify(m||cfg.custom||S.mapFor(cfg.level)));editor.spots=[];
  brush='rocks';history=[];redo=[];
  setPage('editing',mast('地图工坊')+
   '<div class="workfield"><canvas id="arena" aria-label="地图编辑区，选择画笔后点击或拖动"></canvas><div id="mapStatus"></div></div>'+
   '<div class="editbar"><div class="tools">'+[['rocks','障碍'],['ore','矿点'],['core','基地'],['doors','虫洞'],['erase','擦除']].map(([b,l],i)=>tag('brush '+b,(i===0?art('geology',1):i===1?art('props',0):i===2?picture('hq'):i===3?art('armory',7):ic('close'))+l,b===brush?'active':'')).join('')+
   tag('undo',ic('undo'),'square','撤销')+tag('redo',ic('undo'),'square reverse','重做')+'</div><div class="tools">'+
   tag('biome',biomes[editor.bio][0],'','切换地貌')+tag('wipe','清场')+tag('maps','图库')+tag('export','代码')+tag('mapSave',ic('save')+'保存')+tag('testMap',ic('play')+'试玩','primary')+'</div></div>');
  ui={editor:true,cell:-1,ids:[]};mountBoard();checkEditor();wake()
 }
 function checkEditor(){
  const fail=S.checkMap(editor);
  text('mapStatus',fail||'通路正常　·　虫洞 '+editor.doors.length+' / 5　·　矿点 '+editor.ore.length+' / 8');
  $('#mapStatus').classList.toggle('warn',!!fail);
  $('[data-cmd="biome"]').textContent=biomes[editor.bio][0]+(editor.alternate?' Ⅱ':' Ⅰ');
  $('[data-cmd="undo"]').disabled=!history.length;$('[data-cmd="redo"]').disabled=!redo.length;
  const biomeKey=editor.bio+(editor.alternate?4:0);
  if(ui.biomeKey!==biomeKey){
   ui.biomeKey=biomeKey;
   const v=render;V.load(editor,'preview').then(()=>{if(v===render&&active){v.invalidate();wake()}})
  }
  render.invalidate();wake()
 }
 function brushApply(i,erasing=false){
  if(i<0||i===editor.core)return;
  const k=erasing?'erase':brush;
  if(k!=='core'&&k!=='erase'&&editor[k].includes(i))return;
  if((k==='rocks'&&editor.rocks.length>=110)||(k==='ore'&&editor.ore.length>=8)||(k==='doors'&&editor.doors.length>=5))return note('该类地形已达上限');
  for(const key of ['doors','rocks','ore'])editor[key]=editor[key].filter(v=>v!==i);
  if(k==='core')editor.core=i;
  else if(k!=='erase')editor[k].push(i);
  checkEditor()
 }
 function snapshot(){
  if(history.length>=50)history.shift();history.push(JSON.stringify(editor));redo=[]
 }
 function goHistory(forward){
  const src=forward?redo:history,dst=forward?history:redo;
  if(src.length){dst.push(JSON.stringify(editor));editor=JSON.parse(src.pop());checkEditor()}
 }
 function begin(){
  const go=()=>{
   p.officer=cfg.officer;p.difficulty=cfg.difficulty;p.perk=cfg.perk;
   g=S.game({...cfg,map:cfg.mode==='story'?null:cfg.custom,legacy:cfg.mode==='versus'?[0,0,0]:profile.tech});
   p.run=g;save();battle()
  };
  if(resumable())confirm('开始新的远征？','将替换「'+levelName(g)+'」'+runText(g)+' 的远征存档。战役星章、地图与经典星门进度均保留。','开始新战局',go);
  else go()
 }
 const skillList=()=>[0,1,2,g.officer+3];
 function battle(){
  S.network(g);ui={cell:-1,build:null,move:null,skill:null,ids:[],enemy:0,b:null,tab:0,grid:false,showRange:false,routes:false,mode:'advance',time:g.time,invalid:'',multi:false};
  paused=g.phase==='live';clock=g.time;hudTime=lastFrame=0;selectionKey='';picking=false;
  const story=g.mode==='story';shownChart=1;
  if(g.duel)duelOpt={arena:g.duel.index,rival:g.duel.style,rule:g.duel.rule,fog:g.duel.shroud};
  setPage('battle',
   '<header class="combatHead">'+tag('menu',ic('more'),'square','作战菜单')+
   '<button class="op" data-cmd="objectives"><small>'+(story?'战役 '+pad(g.level+1):difficulties[g.difficulty][0])+'　/　'+biomes[g.map.bio][0]+'</small><b>'+levelName(g)+'</b></button>'+
   '<div class="res">'+[['ore','crystal','晶矿'],['gas','fuel','燃料'],['population','people','人口'],['energy','bolt','能量']].map(([k,i,n])=>'<button class="'+k+'" data-cmd="economy">'+ic(i)+'<span>'+n+'</span><b id="'+k+'">0</b></button>').join('')+'</div>'+
   '<div class="clock" id="clock"></div>'+tag('speed','','square speed','切换 1 倍、2 倍或 3 倍速度')+tag('pause',ic('pause'),'square','战术暂停或继续')+'</header>'+
   '<div class="intelStrip"><button class="hp" data-cmd="hq">'+ic('guard')+'<b id="hp"></b><i><em id="hpFill"></em></i></button>'+
   '<button id="target" data-cmd="objectives"></button>'+tag('intel','<span id="intelWave"></span><i id="threat"></i>'+ic('arrow'),'scout','查看敌情与战令')+'</div>'+
   '<div class="field"><canvas tabindex="0" id="arena" aria-label="远征战场，选择图纸后部署，拖动框选队伍"></canvas>'+
   '<div id="label" hidden></div><div id="boss" hidden></div>'+
   (g.duel?'<div id="linkStrike" hidden><i>A</i><i>B</i><i>C</i><b id="fireCount"></b></div>':'')+
   '<div class="look">'+[['zoomIn','plus','放大'],['zoomOut','minus','缩小'],['reset','center','全景'],['grid','grid','显示网格与路线'],['range','target','射程与供电']].map(([a,b,n])=>tag(a,ic(b),'square',n)).join('')+'</div>'+
   '<div class="squads">'+tag('army',ic('people')+'<span>全军</span>','','选择全部战斗部队')+tag('multi','多选','','逐个添加部队')+
    [0,1,2,3].map(n=>tag('group '+n,n+1,'squad','第 '+(n+1)+' 编队，按住保存或点选召回')).join('')+'</div>'+
   '<canvas id="mini" width="230" height="130" hidden></canvas><div id="prompt" hidden></div><div id="banner" hidden></div></div>'+
   '<div class="command"><div id="detail"></div><div class="center"><div id="tabs"></div><div id="rack"></div></div>'+
   '<div class="right"><div class="skills">'+skillList().map((i,j)=>tag('skill '+i,art('powers',skills[i][4],true)+'<kbd>'+'QWER'[j]+'</kbd><em>'+skills[i][1]+'</em><span class="cool"></span>','skill',skills[i][0]+'　'+skills[i][5])).join('')+'</div>'+tag('launch','迎击','primary launch')+'</div></div>');
  mountBoard();syncBar(true);hud();wake();
  if(g.phase==='pick'||finished())endPanel();
  else if(!g.duel&&!p.helpSeen&&g.wave===0&&g.buildings.length===1){ui.lesson=true;syncBar(true)}
 }
 function lesson(){
  if(g.duel&&g.phase==='plan')return '先布防，建反应堆保护中枢。点「交锋」后派兵占领信标';
  if(!ui.lesson||g.wave!==0)return '';
  if(g.buildings.length===1)return ui.build?'点绿色供电区内空地，放下第一座塔':'先选「脉冲双炮」，在进攻路线旁布防';
  if(!S.building(g,'mine'))return '切到「基地」，把采掘场建在蓝矿上，或直接迎击';
  return '点「迎击」开战。选择机甲后点地面，可以调动它'
 }
 function endPanel(){
  if(g.phase==='pick'){
   pop('supply','第 '+g.wave+' 波已清除','<p>'+(g.orders129?safe(g.orders129.last)+'。':'')+'前线补给已抵达，选择一项。本局持续生效。</p><div class="choices">'+g.choice.map(i=>{
    const [n,desc,img]=S.cards[i];return tag('take '+i,art('powers',img,true)+'<b>'+n+'</b><p>'+desc+'</p>','choice')
   }).join('')+'</div>','wide');return
  }
  const win=g.phase==='won',story=g.mode==='story',s=S.sideGoal(g),n=S.stars(g);
  if(!g.settled&&api.owner()){
   const award=S.reward(p,g);
   profile.coins+=award;
   if(save()){
    if(story&&win)api.victory(g,false);
    snd.cue(win?'won':'lost')
   }
  }
  if(g.duel)return finalStats();
  const tip=g.reason==='运输车被击毁'?'优先派战机靠近运输车，使用屏障保护，尽快清除沿路敌军。':g.reason==='前沿哨所陷落'?'前哨也能供电。在它周围建维修站和火力网。':'打开下波预报，根据空军和重甲比例调整火力。防线断电时及时补充反应堆。';
  pop('result',win?'战区肃清':g.mode==='endless'?'围城结束':'作战失利',
    '<div class="debrief" '+chapter(g.map.bio)+'>'+(story?vignette(g.level):'<span class="chapterArt"></span>')+'<h3>'+levelName(g)+'</h3>'+(story&&win?star(n):'<b>'+safe(g.reason)+'</b>')+'</div>'+
    (g.orders129?'<p>完成挑战 '+(Number(g.orders129.cleared)||0)+' 次 · 剩余战令 '+Number(g.orders129.points)+'</p>':'')+'<div class="report">'+[['守住波次',g.completed],['歼敌',g.kills],['开采晶矿',fmt(g.mined)],['战损',g.losses],['用时',time(g.time)]].map(([l,v])=>'<div><b>'+v+'</b>'+l+'</div>').join('')+'</div>'+
    (win&&story?'<p>本次新增 '+(g.reward||0)+' 枚星章，同步计入经典科研。'+(n<3?'未完成　'+[g.buildings[0].hp<g.buildings[0].max*.6?'保留 60% 基地耐久':'',s.met?'':s.label].filter(Boolean).join('、'):'已达成全部目标。')+'</p>':!win?'<p>'+tip+'</p>':'')+
    '<div class="pair">'+tag('again','再战一次')+tag('mission','战役星图')+(story&&win&&g.level<15?tag('next','下一关 '+ic('right'),'primary'):tag('home','指挥部','primary'))+'</div>','medium')
 }
 function frame(now){
  raf=0;if(!active||document.hidden||!render||popup)return;
  const dt=prev?Math.min(.105,(now-prev)/1000):0;prev=now;clock+=paused?0:dt;
  let battleOn=screen==='battle',live=battleOn&&g.phase==='live'&&!paused;
  if(live){
   const beforeKills=g.kills;
   simTime+=dt*g.speed;
   while(simTime>=S.STEP&&g.phase==='live'){S.tick(g,S.STEP,render.fx);simTime-=S.STEP}
   if(g.kills>beforeKills)WssRoom.hit('star',g.kills-beforeKills);
   if(g.phase!=='live'){
    if(ui.skill!=null)clear();
    if(g.mode==='endless'&&g.completed>=5&&!g.badge&&api.owner()){
     g.badge=true;if(save())api.victory(g,true)
    }
    if(g.phase==='plan'){save();note(g.orders129?.last||'已守住第 '+g.completed+' 波　·　补给到账')}
    if(g.phase==='pick')save();
    simTime=0;syncBar(true);hud()
   }
   if(now-lastSave>4700)save()
  }
  if(battleOn){
   ui.time=g.time;
   if(now-hudTime>=135){hudTime=now;hud();syncBar()}
  }
  if(!live&&prev&&now-lastFrame<32&&!paused&&battleOn&&g.phase==='plan'){wake();return}
  render.draw(battleOn?g:{map:editor,weather:[]},ui,clock,lastFrame?Math.min(.12,(now-lastFrame)/1000):0);lastFrame=now;
  if(battleOn&&(g.phase==='pick'||finished())){endPanel();return}
  if(battleOn&&!paused)wake()
 }
 function wake(){if(active&&render&&!popup&&!raf&&!document.hidden)raf=(globalThis.Motion136?.frame||requestAnimationFrame)(frame)}
 function resetZoom(){render.zoom(1);toggle('mini',false);wake()}
 const resize=new ResizeObserver(()=>{if(render){render.refresh();wake()}});
 function mountBoard(){
  const a=$('#arena');render=V.make(a,$('#mini'),snd,p);render.reset();resize.observe(a);
  const v=render;
  const editing=screen==='editing';
  V.load(editing?editor:g.map,editing?'preview':g.duel?'duel':'battle').then(results=>{
   if(v!==render||!active)return;
   v.invalidate();wake();
   if(results.some(x=>!x))note('部分原画尚未载入，已启用简化标记',2800)
  });
  bindBoard(a)
 }

 function hud(){
  if(!g||screen!=='battle')return;
  const h=g.buildings[0],fight=g.phase==='live';
  text('hp',Math.ceil(h.hp)+'/'+h.max);
  $('#hpFill').style.width=clamp(h.hp/h.max*100,0,100)+'%';
  text('ore',fmt(g.ore));text('gas',fmt(g.gas));text('energy',Math.floor(g.energy));text('clock',time(g.time));
  text('population',S.pop(g)+'/'+g.capacity);
  text('target',S.progress(g));
  if(g.duel){
   text('intelWave',time(Math.max(0,720-g.time)));
   text('threat',g.foes.filter(u=>!u.hidden).length+' 敌');
   const salvo=$('#linkStrike');salvo.hidden=!fight||paused;
   if(!salvo.hidden){
    const blue=g.nodes.filter(n=>n.side===1).length,red=g.nodes.filter(n=>n.side===-1).length;
    g.nodes.forEach((n,i)=>{const el=salvo.children[i];if(el.dataset.side!==String(n.side))el.dataset.side=n.side});
    salvo.classList.toggle('danger',red>=2);salvo.classList.toggle('firing',blue>=2);
    text('fireCount',(red>=2?'敌军齐射 ':blue>=2?'我军齐射 ':'夺两座齐射 ')+time(Math.ceil(Math.max(0,g.duel.lance-g.time))))
   }
   const msg=g.duel.signals[0];
   if(msg&&msg.t!==mark&&g.time-msg.t<2.5){mark=msg.t;note(msg.str)}
  }else{
   text('intelWave','第 '+(fight?g.wave:g.wave+1)+(g.limit?' / '+g.limit:'')+' 波');
   const n=fight?g.queue.length+g.foes.length:S.wave(g).length;
   text('threat',S.orders129.enabled(g)?n+'敌 · 战令'+(g.orders129?.points||0):n+' 敌')
  }
  const boss=!g.duel&&g.foes.find(e=>e.kind===8);
  toggle('boss',boss);
  if(boss){text('boss',['炎冠','冰脊','噬日者','终焉之兽'][g.map.bio]+'　'+Math.ceil(boss.hp)+' / '+boss.max);$('#boss').style.setProperty('--pct',boss.hp/boss.max*100+'%')}
  const prompt=g.overtime?'清扫战场目标，后续援军正在赶来':lesson();
  const message=ui.invalid||ui.tip||prompt;
  text('prompt',message);toggle('prompt',message);$('#prompt').classList.toggle('warn',!!ui.invalid);
  const act=$('[data-cmd="launch"]'),label=paused?'继续作战':fight?'战术暂停':g.duel?'交锋':'迎击　'+pad(g.wave+1);
  if(act.dataset.label!==label){
   act.dataset.label=label;act.innerHTML=ic(fight&&!paused?'pause':'play')+label;
   act.classList.toggle('running',fight&&!paused);
   $('[data-cmd="pause"]').innerHTML=ic(paused?'play':'pause')
  }
  const speed=$('.speed');speed.textContent=g.speed+' 倍速';
  toggle('label',paused);text('label','战术暂停　·　仍可下达指令');
  for(const el of all('.skill')){
   const i=+el.dataset.cmd.split(' ')[1];
   el.classList.toggle('dim',!fight||g.energy<skills[i][1]||g.cool[i]>.01);
   el.classList.toggle('active',i===ui.skill);
   const a=el.querySelector('.cool');a.textContent=g.cool[i]>.01?Math.ceil(g.cool[i]):'';a.hidden=!a.textContent
  }
  for(const el of all('[data-purchase]')){
   const k=el.dataset.purchase;
   el.classList.toggle('dim',kb[k].mobile?!!S.trainErr(g,k,ui.producer):g.ore<S.price(g,k)||g.gas<kb[k].f||!!kb[k].req&&!S.building(g,kb[k].req))
  }
  for(const [i,b] of Array.from(all('.squad')).entries()){
   const matching=g.groups[i].filter(id=>g.units.some(u=>u.uid===id));
   b.classList.toggle('saved',!!matching.length);b.classList.toggle('active',!!matching.length&&matching.every(n=>ui.ids.includes(n))&&matching.length===ui.ids.length)
  }
  if(ui.ids.length&&$('#queueCount')){
   const depth=Math.max(0,...g.units.filter(u=>ui.ids.includes(u.uid)).map(u=>u.orders?.length||0));
   text('queueCount',depth?depth+' / 8':ui.append?'已开启':'途经点')
  }
  if(ui.b&&ui.b.hp>0)text('vitals',Math.ceil(ui.b.hp)+' / '+ui.b.max+'　·　歼敌 '+ui.b.kills);
  if(ui.b?.jobs.length)text('factoryTime',Math.ceil(ui.b.jobs[0].remain)+'s');
  for(const a of all('[data-timer]')){
   const k=a.dataset.timer,units=g.units.filter(u=>ui.ids.includes(u.uid)&&u.k===k);
   const cd=Math.ceil(Math.min(...units.map(u=>(u.ready||0)-g.time)));
   a.textContent=cd>0&&g.phase==='live'?cd+' 秒':'就绪'
  }
  const foe=ui.enemy&&enemyBy(ui.enemy);
  if(foe)text('foeLife','耐久 '+Math.ceil(foe.hp)+' / '+foe.max);
  const sel=g.units.find(u=>ui.ids.includes(u.uid));if(sel)text('unitLife',ui.ids.length===1?'耐久 '+Math.ceil(sel.hp)+' / '+sel.max:'已选择 '+ui.ids.length+' 个单位')
 }
 function enemyBy(id){const e=byId(g.foes,id)||byId(g.spots,id);return e&&!e.hidden?e:null}
 function desc(k){
  const m=kb[k];
  return (m.src?'由'+kb[m.src].n+'生产　人口 '+m.pop+'　':'')+(m.hit?'攻击 '+m.hit+'　射程 '+m.r+'　':'')+(m.req?'需'+kb[m.req].n+'　':'')+m.desc+(S.specialities[k]?' '+S.specialities[k][0]+'（'+S.specialities[k][1]+' 秒）'+S.specialities[k][2]:'')
 }
 function infoTile(pic,title,line,extra=''){
  return '<div class="portrait">'+pic+'</div><div class="copy"><b>'+title+'</b><small>'+line+'</small>'+extra+'</div>'
 }
 const tabNames=['防御','基地','部队','兵营','科技'];
 function tabs(){
  return tabNames.map((s,i)=>tag('tab '+i,s,ui.tab===i?'active':'')).join('')+tag('intel',ic('radio')+'敌情')+tag('clear',ic('close'),'clear','取消选择')
 }
 function squadText(){
  const modes={advance:'进攻移动 · 遇敌时停下接战',move:'强制移动 · 直达指定地点',patrol:'巡逻 · 往返当前位置与目标点',focus:'集火 · 追击指定目标',hold:'原地防御 · 自动开火'};
  return modes[ui.mode]||modes.advance
 }
 function syncBar(force=false){
  if(screen!=='battle')return;
  if(ui.b&&!g.buildings.includes(ui.b)){clear();note('选中的建筑已被摧毁')}
  if(ui.move&&!g.buildings.includes(ui.move))clear();
  if(ui.enemy&&(!enemyBy(ui.enemy)||enemyBy(ui.enemy).hp<=0))clear();
  if(ui.ids.length){ui.ids=ui.ids.filter(id=>g.units.some(u=>u.uid===id&&u.hp>0));if(!ui.ids.length)clear()}
  const b=ui.b,ids=ui.ids,m=b&&kb[b.k],a=g.units.find(u=>ids.includes(u.uid)),e=ui.enemy&&enemyBy(ui.enemy);
  const branch=b&&m.gun&&b.lv===2;
  const key=[ui.tab,ui.mode,ui.producer,ids.join('.'),b?.uid,b?.lv,b?.stance,b?.open,b?.on,b?.jobs.length,b?.rally,e?.uid,ui.build,ui.move?.uid,ui.skill,ui.tip,ui.multi,ui.append,g.formation,a?.fixed,a?.lv,ui.warp].join('_');
  if(!force&&selectionKey===key)return;selectionKey=key;
  $('[data-cmd="multi"]').classList.toggle('active',ui.multi);
  $('#tabs').innerHTML=tabs();
  const detail=$('#detail'),rack=$('#rack');
  let actions='';
  const action=(cmd,label,iconName='target',hint='',off=false,active=false)=>tag(cmd,ic(iconName)+'<b>'+label+'</b>'+(hint?'<small>'+hint+'</small>':''),'task'+(active?' active':''),'',off);
  if(ui.move){
   detail.innerHTML=infoTile(picture(ui.move.k),'迁移 · '+kb[ui.move.k].n,'点选新的供电地块');
   actions=action('clear','取消迁移','close')
  }else if(b){
   detail.innerHTML=infoTile(picture(b.k),m.n+'　Lv.'+b.lv,'<span id="vitals">'+Math.ceil(b.hp)+' / '+b.max+'</span>',m.hit?'<small>攻击 '+Math.round(S.firepower(g,b))+'　射程 '+S.range(g,b).toFixed(1)+'</small>':'<small>'+(b.on?m.desc:'电网中断，请补建反应堆。')+'</small>');
   if(m.gun||b.k==='hq')actions+=action('stance','索敌','target',S.stance[b.stance]);
   if(b.spent&&b.lv<3){
    const [c,f]=S.upgradeCost(b),price=money(c,f);
    actions+=branch?action('up 1','穿甲强化','bolt',price)+action('up 2','射速增程','fast',price):action('up 0','升级','plus',price)
   }
   if(b.k==='lab')actions+=action('tech','研发','tech',g.tech.length+' / 6');
   if(b.k==='wall')actions+=action('wall',b.open?'落闸':'开闸','grid');
   if(b.k==='pad')actions+=action('warp','折跃','bolt','范围 2.35');
   if(['hq','works','port','camp'].includes(b.k)){
    actions+=action('produce','生产','ship','队列 '+b.jobs.length+'/5');
    if(b.k!=='hq')actions+=action('rally','集结点','pin',b.rally!=null?'已设置':'未设置');
    if(b.jobs.length)actions+=action('queue','队列','fast','<span id="factoryTime"></span>')
   }
   actions+=action('repair','维修','guard',money(35));
   if(b.spent){
    if(b.k!=='mine')actions+=action('moveB','迁移','pin',g.phase==='plan'?'免费':money(20));
    actions+=action('sell','回收','undo',money(Math.floor(b.spent*(g.perk===4?.9:.7))))
   }
   actions+=action('unitInfo '+b.k,'详情','book')
  }else if(a){
   const worker=a.k==='drone',car=a.k==='rover';
   detail.innerHTML=infoTile(picture(a.k),ids.length===1?kb[a.k].n+(kb[a.k].hero?' Lv.'+a.lv:''):'联合编队','<span id="unitLife"></span>','<small>'+(worker?'点蓝色矿点改派采集机':car?'靠近清场，护送至基地':squadText())+'</small>');
   if(worker)actions+=action('autoMine','自动采矿','crystal');
   if(!worker&&!car){
    const options=[...new Set(g.units.filter(u=>ids.includes(u.uid)&&S.specialities[u.k]).map(u=>u.k))];
    for(const k of options){
     const d=S.specialities[k],unit=g.units.find(u=>u.k===k&&ids.includes(u.uid));
     const c=k==='ram'?(unit.fixed?'收起炮架':'展开炮架'):d[0];
     actions+=action('active '+k,c,'bolt','<span data-timer="'+k+'"></span>',false,unit.fixed)
    }
    for(const [id,t,i] of [['advance','进攻','target'],['move','移动','pin'],['hold','坚守','guard'],['patrol','巡逻','radio']])actions+=action('order '+id,t,i,'',false,ui.mode===id);
    actions+=action('chain','追加','pin','<span id="queueCount"></span>',false,ui.append);
    actions+=action('formation','阵型','grid',['方阵','横列','楔形'][g.formation])+action('storeGroup','编队','people')+action('army','全选','ship')
   }
   if(ids.length===1)actions+=action('repair','维修','guard',money(35))+action('unitInfo '+a.k,'详情','book')
  }else if(e){
   const name=S.enemyName(e);
   detail.innerHTML=infoTile(art(...S.enemyIcon(e)),name,'<span id="foeLife"></span>');
   actions=action('focus','全军集火','target')+action('intel','情报','book')
  }else if(ui.skill!=null){
   const [n,cost,cd,r,img,d]=skills[ui.skill];
   detail.innerHTML=infoTile(art('powers',img,true),n,ic('bolt')+cost+'　冷却 '+cd+' 秒','<small>'+d+'</small>');
   actions=action('clear','取消施放','close')
  }else{
   if(ui.build)detail.innerHTML=infoTile(picture(ui.build),kb[ui.build].n,money(S.price(g,ui.build),kb[ui.build].f),'<small>'+kb[ui.build].desc+'</small>');
   else detail.innerHTML=infoTile(officer(g.officer),officers[g.officer][0]+'　·　'+officers[g.officer][1],'<span>'+officers[g.officer][2]+'</span>',tag('objectives','作战目标 '+ic('arrow'),'link'));
   const list=S.armory(g,ui.tab)||buildTabs[0];
   actions=list.map((k,i)=>{
    const m=kb[k],klass=ui.build===k?'active':'';
    return '<button class="blueprint '+klass+'" data-cmd="buy '+k+'" data-purchase="'+k+'" aria-label="'+m.n+'"><kbd>'+((i+1)%10)+'</kbd>'+picture(k)+'<b>'+m.n+'</b><small>'+money(S.price(g,k),m.f)+'</small></button>'
   }).join('')
  }
  const slot=ui.move?'move':b?'b'+b.uid:a?'u'+ids.join('.') :e?'enemy':ui.skill!=null?'skill':'tab'+ui.tab;
  const offsets=ui.offsets??={};
  if(ui.lastSlot)offsets[ui.lastSlot]=rack.scrollLeft;
  ui.lastSlot=slot;
  rack.innerHTML=actions;V.icon(rack);V.icon(detail);
  rack.scrollLeft=offsets[slot]||0;
  rack.classList.toggle('context',!!rack.querySelector('.task'));
  hud()
 }
 function techPanel(){
  pop('tech','战地科技　·　'+g.tech.length+' / 6','<p>'+(S.building(g,'lab')?'研究即时生效，持续至本场作战结束。':'在「基地」建造一座接通电网的研究院即可研发。')+'　'+money(g.ore,g.gas)+'</p><div class="techGrid">'+tech.map(([n,d,c,f,pic],i)=>tag('research '+i,art('powers',pic,true)+'<div><b>'+n+'</b><small>'+d+'</small><small>'+(g.tech.includes(i)?'已研发':money(c,f))+'</small></div>',g.tech.includes(i)?'active':'','',g.tech.includes(i))).join('')+'</div>','wide')
 }
 function economy(){
  const drones=g.units.filter(u=>u.k==='drone');
  pop('economy','资源与生产','<div class="log"><h3>'+money(g.ore,g.gas)+'</h3><p>采集机 '+drones.length+' / 8　·　人口 '+S.pop(g)+' / '+g.capacity+'　·　已采集 '+fmt(g.mined)+' 晶矿</p><p>交战期间，采集机自动把蓝色晶矿运回基地。在矿点建采掘场，就地卸货并提高产量。采集机受击会坠毁，可在「部队」补充。</p><p>中枢和前哨提供基础电网。建造反应堆可延伸电网、补充人口与燃料。灰色断电设施停止工作，闸墙不耗电。升级人口建筑可扩容。</p><p>每次击杀恢复少量指挥能量。筹备阶段可直接训练，战斗中按队列训练。生产设施升级能提高训练速度。</p></div><div class="pair">'+tag('tab 1','基地建设')+tag('tab 2','训练部队','primary')+'</div>','medium')
 }
 function intel(){
  if(g.duel)return clashIntel();
  const data=g.phase==='live'?[...g.foes.map(e=>({k:e.kind})),...g.queue]:S.wave(g),rows=enemies.map((e,k)=>[e,k,data.filter(v=>v.k===k).length]).filter(a=>a[2]>0);
  pop('intel',(g.phase==='live'?'本波剩余':'下波来袭')+'　·　'+data.length+' 只',(S.orders129.enabled(g)?tag('ops129','战令　'+S.orders129.status(g)+(g.phase==='plan'?'　选择挑战':'　临场支援'),'primary'):'')+'<p class="warning">'+difficulties[g.difficulty][0]+' · '+assault121[g.difficulty]+'</p><div class="techGrid">'+rows.map(([e,k,n])=>'<div class="enemyRow">'+art('hostiles',k)+'<div><b>'+e[0]+' · '+n+' 个'+'</b><small>'+e[6]+'</small></div></div>').join('')+'</div><p>'+biomes[g.map.bio][2]+'　'+biomes[g.map.bio][3]+'</p>','wide')
 }
 function objectivePanel(){
  if(g.duel)return clashObjectives();
  const side=S.sideGoal(g),story=g.mode==='story';
  pop('objectives',levelName(g),' <div class="log"><h3>'+S.progress(g)+'</h3><p>'+goals[g.kind]+'。'+(story?levels[g.level][3]:'')+'</p>'+
   ({escort:'清除运输车周围的敌人，车队会自动驶回基地。留出通向基地的道路。',relay:'派机动部队在金色光圈内驻留数秒，清除圈内敌军。占领后获得晶矿并提高燃料收入。',outpost:'前哨能为周围设施供电，失守会立刻战败。',siege:'选择机动部队后点红色母巢集火。末波清完仍有母巢时，敌军将不断增援。'}[g.kind]||'')+
   '<p><b>'+biomes[g.map.bio][2]+'</b>　'+biomes[g.map.bio][3]+'</p>'+
   (story?'<p>★ 完成主目标<br>★ 基地保留至少 60% 耐久<br>★ '+side.label+'　'+(side.met?'已达成':'当前 '+side.value)+'</p>':'')+
   '<p>当前补给　'+(g.bonus.map((v,i)=>v?S.cards[i][0]+' '+v+' 张':'').filter(Boolean).join('、')||'每两波选择一次')+'</p></div><div class="pair">'+tag('info','指挥手册')+tag('dismiss','返回战场','primary')+'</div>','medium')
 }

 function clear(keep=false){
  ui.b=null;ui.ids=[];ui.enemy=0;ui.skill=null;ui.build=ui.move=null;ui.mode='advance';ui.rally=false;ui.warp=false;
  ui.tip='';ui.invalid='';ui.cell=-1;ui.producer=0;ui.append=false;
  if(!keep)ui.multi=false
 }
 function squad(ids){
  clear(true);ui.ids=ids;ui.mode='advance';
  if(ids.length){
   const u=activeUnit(),ability=u&&S.specialities[u.k];
   ui.tip=ids.length===1&&ability?kb[u.k].n+'　·　'+ability[2]:'点地面进攻移动，点敌军集火。长按编队数字可保存'
  }
  syncBar(true);wake()
 }
 function group(i,bind=false){
  const selected=g.units.filter(u=>ui.ids.includes(u.uid)&&S.liveUnit(u)).map(u=>u.uid);
  const saved=g.units.filter(u=>g.groups[i].includes(u.uid)&&S.liveUnit(u)).map(u=>u.uid);
  if(bind||(!saved.length&&selected.length)){
   if(!selected.length)return note('先选择要编组的战斗部队');
   g.groups[i]=selected;save();note('已保存编队 '+(i+1)+'　·　'+selected.length+' 个单位');hud()
  }else if(saved.length)squad(saved);
  else note('选择部队后点空编队保存，长按可重编')
 }
 function activeUnit(){
  return g.units.find(u=>ui.ids.includes(u.uid))
 }
 function dispatchOrder(p,foe=null,shift=false){
  const mode=foe?'focus':ui.mode==='hold'||ui.mode==='focus'?'advance':ui.mode;
  const msg=S.order(g,ui.ids,mode,p,foe?.uid,g.formation,ui.append||shift);
  if(msg)return note(msg);
  render.fx('order',p,null,foe?'#ff6b48':'#69fed9',.74);
  ui.mode=mode;ui.tip=ui.append?'追加中　·　继续点选途经点，坚守可清空指令':foe?'锁定目标 · '+S.enemyName(foe):squadText();syncBar();save();wake()
 }
 function tap(hit,e){
  const i=hit.i;
  if(i<0||popup)return;
  if(screen==='editing'){snapshot();brushApply(i,e.button===2);return}
  const p=point(i),right=e.button===2,selected=activeUnit();
  let unit=null,foe=null;
  const ds=o=>Math.hypot(o.x-hit.x,o.y-hit.y);
  for(const o of g.units)if(ds(o)<.65&&(!unit||ds(o)<ds(unit)))unit=o;
  for(const v of [...g.foes,...g.spots])if(v.hp>0&&!v.hidden&&ds(v)<(v.kind>=8?1.04:.59)&&(!foe||ds(v)<ds(foe)))foe=v;
  const b=S.busy(g,i);
  if(right&&!ui.ids.length){clear();syncBar();wake();return}
  if(ui.build||ui.move){
   const moved=ui.move,k=ui.build;
   const result=moved?S.moveB(g,moved,i):S.deploy(g,k,i);
   if(typeof result==='string'&&result){ui.invalid=result;hud();note(result);wake();return}
   render.fx('build',p,null,'#52f2e0',.98);
   clear();
   if(!moved&&(k==='wall'||e.shiftKey)){ui.build=k;ui.tip='连续部署中　·　按 × 结束'}
   save();syncBar(true);wake();return
  }
  if(ui.skill!=null){
   const err=S.cast(g,ui.skill,p);if(err)return note(err);
   render.fx('order',p,null,'#ffdc80',1.15);clear();save();syncBar(true);wake();return
  }
  if(ui.warp&&ui.b){
   const err=S.warp(g,ui.b,b,render.fx);
   if(err)return note(err);
   clear();save();syncBar(true);note('折跃完成');wake();return
  }
  if(ui.rally&&ui.b){
   if(S.nav(g).main[i]<0)return note('请将集结点放在可通行的地面');
   ui.b.rally=i;ui.rally=false;ui.tip='';render.fx('order',p,null,'#ffdc80',.7);note('已设集结点');save();syncBar(true);wake();return
  }
  if(selected?.k==='drone'&&g.map.ore.includes(i)){
   S.assign(g,selected,i);note('已改派采集机');save();return
  }
  if(selected&&S.liveUnit(selected)&&(right||foe||!b&&!unit||g.map.spots.includes(i)&&!unit)){
   dispatchOrder(p,foe,e.shiftKey);return
  }
  if(right){clear();syncBar();wake();return}
  const now=performance.now(),double=lastAction.i===i&&now-lastAction.ms<315;
  lastAction={i,ms:now};
  if(unit&&(!b||ds(unit)<.38)){
   const prev=ui.ids,add=e.shiftKey||ui.multi;
   if(S.liveUnit(unit)){
    if(double&&!add)squad(g.units.filter(u=>u.k===unit.k&&u.hp>0).map(u=>u.uid));
    else if(add){const ids=prev.filter(id=>g.units.some(u=>u.uid===id&&S.liveUnit(u)));
     squad(ids.includes(unit.uid)?ids.filter(id=>id!==unit.uid):ids.concat([unit.uid]))
    }else squad([unit.uid])
   }else{clear();ui.ids=[unit.uid];ui.tip=unit.k==='drone'?'点选任一蓝矿改派采集机':'清除周围敌人，运输车将自动撤回'}
  }else if(b){clear();ui.b=b}
  else if(foe){clear();ui.enemy=foe.uid;ui.tip=foe.red?S.enemyName(foe)+'　·　'+duelDesc(foe):foe.kind===9?'选中机动部队后点此集火。':enemies[foe.kind][6]}
  else if(g.map.ore.includes(i)){clear();chooseBlueprint('mine');ui.cell=i;ui.tip='再次点击蓝矿建造采掘场'}
  else if(g.map.doors.includes(i)){intel();return}
  else{clear();if(g.nodes.some(o=>tile(o)===i))note('派机动部队进入占领范围并清除敌军')}
  syncBar(true);wake()
 }
 function showCell(hit){
  if(hit.i===ui.cell)return;
  ui.cell=hit.i;
  if(ui.build&&hit.i>=0)ui.invalid=S.errorAt(g,ui.build,hit.i);
  else ui.invalid='';
  if(screen==='battle')hud();wake()
 }
 function bindBoard(a){
  const xy=e=>{const z=a.getBoundingClientRect();return {x:e.clientX-z.left,y:e.clientY-z.top}};
  const measure=()=>{const [l,r]=Array.from(touches.values());return {x:(l.x+r.x)/2,y:(l.y+r.y)/2,d:Math.max(2,S.len(l,r))}};
  a.tabIndex=-1;a.focus({preventScroll:true});
  a.oncontextmenu=e=>e.preventDefault();
  a.onpointerdown=e=>{
   if(popup||e.button>2)return;e.preventDefault();if(root.activeElement!==a)a.focus({preventScroll:true});try{a.setPointerCapture(e.pointerId)}catch{}
   const o=xy(e);touches.set(e.pointerId,o);
   if(touches.size>=2){pinch=measure();dragState=null;ui.box=null;return}
   const hit=render.hit(o.x,o.y),editing=screen==='editing',pan=e.button===1||e.altKey||(e.pointerType!=='mouse'&&render.cam.z>1);
   dragState={...o,first:o,hit,id:e.pointerId,paint:editing&&!pan,moving:false,pan,button:e.button,erase:e.button===2};
   if(dragState.paint){snapshot();brushApply(hit.i,dragState.erase)}
   showCell(hit)
  };
  a.onpointermove=e=>{
   if(dragState&&dragState.id===e.pointerId&&e.pointerType==='mouse'&&!(e.buttons&[1,4,2][dragState.button])){up(e);return}
   const o=xy(e);
   if(touches.has(e.pointerId))touches.set(e.pointerId,o);
   if(pinch&&touches.size>=2){
    const n=measure();render.zoom(render.cam.z*n.d/pinch.d,n.x,n.y);render.pan(n.x-pinch.x,n.y-pinch.y);pinch=n;
    toggle('mini',render.cam.z>1);wake();return
   }
   const hit=render.hit(o.x,o.y);
   if(!dragState){if(e.pointerType==='mouse')showCell(hit);return}
   const d=dragState;
   if(S.len(d.first,o)>5)d.moving=true;
   if(d.moving){
    if(d.pan){render.pan(o.x-d.x,o.y-d.y);wake()}
    else if(d.paint){if(hit.i!==d.hit.i){brushApply(hit.i,d.erase);d.hit=hit}}
    else if(!ui.build&&!ui.move&&ui.skill==null&&!d.erase){
     ui.box={x:d.first.x,y:d.first.y,w:o.x-d.first.x,h:o.y-d.first.y};wake()
    }
    d.x=o.x;d.y=o.y
   }
   showCell(hit)
  };
  const up=e=>{
   touches.delete(e.pointerId);if(touches.size<2)pinch=null;
   if(!dragState||dragState.id!==e.pointerId)return;
   const d=dragState,o=xy(e);dragState=null;
   if(ui.box){
    const b=ui.box;ui.box=null;
    const ids=g.units.filter(u=>{
     const p=render.pos(u);
     return S.liveUnit(u)&&(p.x-b.x)*(p.x-b.x-b.w)<=0&&(p.y-b.y)*(p.y-b.y-b.h)<=0
    }).map(u=>u.uid);
    if(ids.length)squad(e.shiftKey?[...new Set([...ui.ids,...ids])]:ids);else{clear();syncBar()}
   }else if(!d.paint&&(!d.pan||!d.moving)&&d.button!==1)tap(render.hit(o.x,o.y),{button:d.button,shiftKey:e.shiftKey});
   wake()
  };
  a.onpointerup=up;
  a.onpointercancel=a.onlostpointercapture=e=>{
   if(!touches.has(e.pointerId)&&dragState?.id!==e.pointerId)return;
   ui.box=null;touches.clear();dragState=pinch=null;wake()
  };
  a.onpointerleave=()=>{if(!dragState)showCell({i:-1})};
  a.onwheel=e=>{
   e.preventDefault();const p=xy(e);
   render.zoom(render.cam.z*Math.exp(-.002*e.deltaY),p.x,p.y);toggle('mini',render.cam.z>1);wake()
  };
  const mini=$('#mini');
  if(mini)mini.onpointerdown=e=>{
   if(e.button!==0)return;
   const r=mini.getBoundingClientRect();render.center({x:(e.clientX-r.left)*W/r.width-.5,y:(e.clientY-r.top)*H/r.height-.5});wake()
  }
 }
 function chooseBlueprint(k){
  const a=kb[k],prod=ui.producer;hideTip();
  if(!a)return;
  if(a.mobile){
   const err=S.trainErr(g,k,prod);
   if(err){
    const missing=!S.building(g,a.src)?a.src:a.req&&!S.building(g,a.req)?a.req:'';
    if(missing)pop('missing','需要'+kb[missing].n,'<div class="article">'+picture(k)+'<p>'+desc(k)+'</p></div><p>'+err+'。</p>'+tag('gotoBuild '+missing,'选择'+kb[missing].n,'primary'),'narrow');
    else note(err);
    return
   }
   const b=S.producer(g,k,prod);S.train(g,k,prod);render.fx('build',b,null,'#ffcc83',.79);save();
   note(a.n+(g.phase==='plan'?'已就绪':'进入队列　'+b.jobs.length+' / 5'));syncBar(true);wake();return
  }
  if(a.req&&!S.building(g,a.req)){
   pop('missing','需要研究院','<div class="article">'+picture(k)+'<p>'+desc(k)+'</p></div>'+tag('gotoBuild lab','选择研究院','primary'),'narrow');return
  }
  const before=ui.build;clear();
  if(before!==k){
   ui.build=k;
   ui.tip=k==='mine'?'点蓝色矿点建采掘场':k==='wall'?'点地面改变路线，可连续放置':a.n+'　·　点绿色区域部署';
   if(g.ore<S.price(g,k)||g.gas<a.f)note('资源不足，可以先预览位置')
  }
  syncBar(true);wake()
 }
 function skill(i){
  if(g.phase!=='live')return note('开战后可施放　·　'+skills[i][0]);
  if(g.cool[i]>.01||g.energy<skills[i][1])return note(g.cool[i]>.01?'还需冷却 '+Math.ceil(g.cool[i])+' 秒':'指挥能量不足');
  const before=ui.skill;clear();
  if(before!==i){ui.skill=i;ui.tip=skills[i][0]+'　·　点选战场目标'}
  syncBar(true);wake()
 }
 function battleMenu(){
  pop('menu','作战菜单','<div class="menuList">'+tag('dismiss',ic('play')+'返回战场','primary')+(S.orders129.enabled(g)?tag('ops129','星门战令'):'')+tag('objectives',ic('target')+'作战目标')+tag('info',ic('book')+'指挥手册')+
   tag('again',ic('undo')+'重新开始')+tag('shake',ic('bolt')+'震屏　'+(p.shake?'开':'关'))+tag('sound',ic(p.sfx?'sound':'mute')+'音效　'+(p.sfx?'开':'关'))+
   tag('home',ic('save')+'存档回指挥部')+tag('exit',ic('leave')+'存档回大厅')+'</div>','medium')
 }
 function help(page='play'){
  handbook=page;
  const html=page==='play'?'<div class="log">'+[
   ['起步','在「防御」选脉冲双炮，点虚线附近的供电地面部署。配合重炮清群，猎空火箭防飞翼。准备好后点「迎击」。筹备时不计时，不产资源。'],
   ['改道与供电','炮塔和建筑会挡路。选「基地」里的合金闸墙，让敌军绕行，无法完全封路。反应堆连接中枢或前哨，扩大电网。脱离供电的设施会停工。筹备时可免费迁移。'],
   ['资源与生产','采集机自动往返。把采掘场盖在蓝矿上，减少运输时间。建重工厂生产装甲部队，建星港造飞机，建研究院解锁高级科技。升级生产设施可以加速生产。'],
   ['指挥','点选单位，再点空地进攻移动，点敌人或母巢集火。拖框多选或按多选逐个点人。强制移动不会停下接敌。对建筑可以切换索敌、升级专精、维修和回收。'],
   ['连续指令','选中机动部队后开启「追加」，或按住 Shift 再点地面、敌人。最多追加 8 段指令。部队到达途经点后自动前往下一处，巡逻只在最后一段持续。用坚守清空路线。'],
   ['兵营与座机','在「基地」部署远征兵营后，打开「兵营」训练步兵和指挥官座机。选中部队可使用独立技能。座机累计造成 800、2550 伤害各晋升一级，阵亡后需整备 30 秒才能重建。'],
   ['阵地与折跃','工兵可预埋感应雷。炮车停驻展开后射程达到 7.2 格，收起炮架才能移动。建造两座通电折跃台，选起点再点终点，可转移周围部队。'],
   ['视角与编队','双指或滚轮缩放。放大后滑动、鼠标中键或 Alt 拖动平移，点小地图定位。长按战场编队数字写入选择，短按召回。点准星检视火网与电网。'],
   ['键盘','空格迎击或暂停，数字 1～9 和 0 选当前栏图纸，Q W E R 选技能。F2 全军，Ctrl 加数字 1～4 编队，Shift 加数字 1～4 召回。F5 刷新。Esc 取消选择或打开菜单。'],
   ['黑曜战线','攻破敌军基地，或在信标战和矿权战中抢先达标。点击目标栏可随时查看时间、信标与战场情报。'],
   ['存档','打开菜单会冻结战局。远征和经典星门分别保留一局，远征内改玩其他地图会先提示。完成远征战役可获科研星章并计入塔防首胜。指定经典关卡的任务仍在经典星门完成。']
  ].map(([t,d])=>'<h3>'+t+'</h3><p>'+d+'</p>').join('')+'</div>':
  '<div class="techGrid">'+(page==='enemy'?enemies.map((a,i)=>'<div class="enemyRow">'+art('hostiles',i)+'<div><b>'+a[0]+'</b><small>'+a[6]+'</small></div></div>'):(page==='3'?[...buildTabs[3],...S.eliteUnits.slice(1)]:buildTabs[+page]).map(k=>'<div class="enemyRow">'+picture(k)+'<div><b>'+kb[k].n+'</b><small>'+desc(k)+'</small></div></div>')).join('')+'</div>';
  pop('help','指挥手册','<div class="rulebar sticky">'+[['play','操作'],['0','防御'],['1','基地'],['2','部队'],['3','兵营'],['enemy','敌军']].map(([id,n])=>tag('chapter '+id,n,id===page?'active':'')).join('')+'</div>'+html,'wide')
 }
 // 锦囊直接读取当前价格、前置建筑和生产队列，悬停不进入训练或购买路径。
 window.WssInkTips?.register(root,({el})=>{
  const k=el.dataset.purchase,m=kb[k];if(!m||!g||popup)return;
  const price=S.price(g,k),cost='晶矿 '+price+(m.f?' · 燃料 '+m.f:'');
  const reason=m.mobile?S.trainErr(g,k,ui.producer):m.req&&!S.building(g,m.req)?'需要先建造'+kb[m.req].n:g.ore<price?'还差 '+Math.ceil(price-g.ore)+' 晶矿':g.gas<m.f?'还差 '+Math.ceil(m.f-g.gas)+' 燃料':'';
  return {title:m.n,lead:desc(k),meta:'裂星远征 · '+cost,seal:m.mobile?'训练':'建造',image:'ink/bg_ev_expedition.webp',
   body:reason?[{text:String(reason),tone:'bad'}]:[],foot:m.mobile?'轻点下达训练指令。':'轻点选择蓝图，再在可用位置部署。'}
 });
 function hideTip(){clearTimeout(hoverTimer);if($('#tip'))$('#tip').hidden=true}
 function tooltip(button){
  if(!button||!button.isConnected||popup)return;
  const k=button.dataset.purchase;
  if(!k)return;
  const a=$('#tip'),m=kb[k],r=button.getBoundingClientRect();
  a.innerHTML='<b>'+m.n+'</b>　'+money(S.price(g,k),m.f)+'<br>'+desc(k);a.hidden=false;
  a.style.left=clamp(r.left,6,innerWidth-a.offsetWidth-6)+'px';a.style.top=Math.max(5,r.top-a.offsetHeight-8)+'px'
 }

 let draftSeed=1,draftStyle=0,draftCount=3,draftOre=5,draftMap=null;
 function generator(fresh=false){
  if(fresh)draftSeed=1+Math.floor(Math.random()*9999999);
  const modes=S.landscapes.map(([n],j)=>tag('shape '+j,n,j===draftStyle?'active':'')).join('');
  const cycle=(type,label,v)=>'<div class="sculpt">'+tag(type+' -1',ic('minus'),'square','减少'+label)+'<b>'+label+' '+v+'</b>'+tag(type+' 1',ic('plus'),'square','增加'+label)+'</div>';
  pop('terrain','战场生成器','<div class="cartograph"><div><canvas id="draft" width="760" height="415"></canvas><small id="distance"></small></div>'+
   '<div class="genOptions"><div class="rulebar">'+modes+'</div><p>'+S.landscapes[draftStyle][1]+'</p>'+
   '<div class="mapAmounts">'+cycle('doors','虫洞',draftCount)+cycle('ores','矿点',draftOre)+'</div>'+
   '<label class="seedLine">种子<input id="mapSeed" type="text" inputmode="numeric" maxlength="7" value="'+draftSeed+'" autocomplete="off">'+tag('roll','换一张')+'</label>'+
   '<div class="pair">'+tag('dismiss','取消')+tag('stamp','采用地形','primary')+'</div><small>应用后可撤销。导出战场代码即可分享。</small></div></div>','wide');
  const a=$('#draft'),input=$('#mapSeed');
  const refresh=()=>{
   const valid=/^[1-9][0-9]{0,6}$/.test(input.value);
   $('[data-cmd="stamp"]').disabled=!valid;
   if(!valid){text('distance','请输入 1 至 9999999 的整数');return}
   draftSeed=Number(input.value);
   const m=draftMap=S.generateMap({seed:draftSeed,style:draftStyle,count:draftCount,ore:draftOre,bio:editor.bio,alternate:editor.alternate});
   const routes=S.paths({map:m,buildings:[]});
   text('distance',biomes[m.bio][0]+'　·　进攻路线 '+routes.map(p=>p.length-1).join(' / ')+' 格');
   V.load(m,'preview').then(()=>{if(a.isConnected&&draftMap===m)V.preview(a.getContext('2d'),m,false,true)})
  };
  input.oninput=refresh;refresh()
 }

 const {strongpoints,rivals,doctrines}=S;
 let duelOpt={arena:0,rival:0,rule:0,fog:true},shownChart=1;
 const duelFace=(i,enemy)=>'<span class="officer'+(enemy?' red':'')+'" style="--x:'+i*50+'%"></span>';
 const duelDesc=e=>e.site!=null?S.redSites[e.site][5]:S.redTroops[e.kind][6];
 const runText=a=>a.duel?time(a.time):'第 '+Math.max(1,a.wave)+' 波';
 function duelSetup(next={}){
  const top=$('.briefScroll')?.scrollTop||0;
  Object.assign(duelOpt,next);
  const {arena:i,rule,rival,fog}=duelOpt,[name,bio,desc]=strongpoints[i];
  const foe=rivals[rival],friend=officers[cfg.officer];
  const card=p.duels?.[[i,rule,rival].join('-')];
  const mains=(enemy,arr,k)=>'<div class="leaders">'+arr.map(([n],a)=>tag((enemy?'foe ':'blue ')+a,duelFace(a,enemy)+'<span>'+n+'</span>',a===k?'active':'')).join('')+'</div>';
  const arenaBtn=(a,j)=>tag('arena '+j,'<span '+chapter(a[1])+'><i class="chapterArt"></i></span><b>'+a[0]+'</b><small>'+pad(j+1)+'</small>',i===j?'active':'');
  setPage('brief',mast('黑曜战线')+'<div class="briefScroll duelSetup">'+
   '<div class="battleTypes">'+doctrines.map(([n],j)=>tag('rule '+j,ic(['guard','radio','crystal'][j])+n,j===rule?'active':'')).join('')+tag('redbook',ic('book')+'敌军图鉴')+'</div>'+
   '<div class="briefGrid"><section class="warMaps"><div class="caption">作战区域 <i>0'+(i+1)+' / 08</i></div>'+strongpoints.map(arenaBtn).join('')+'</section>'+
   '<section class="intel"><div class="mapPreview"><canvas width="780" height="425" id="recon"></canvas><span>'+biomes[bio][0]+'　/　实时攻防</span></div>'+
   '<div class="intelText"><h2>'+name+'</h2><p>'+desc+'</p>'+
   '<div class="objective">'+ic('target')+doctrines[rule][1]+'</div>'+
   '<div class="warning"><b>'+biomes[bio][2]+'</b>　'+biomes[bio][3]+'</div>'+
   '<div class="personal">'+(card?card.wins+' 胜 / '+card.games+' 场　'+(card.wins?'最快 '+time(card.best)+'　最高难度 '+difficulties[card.rank][0]:'待首胜'):'等待首场交锋')+'</div></div></section>'+
   '<section class="setup crew"><div class="caption">我方指挥官</div>'+mains(false,officers,cfg.officer)+'<p><b>'+friend[1]+'</b>　'+friend[2]+'</p>'+
   '<div class="caption redText">敌方指挥官</div>'+mains(true,rivals,rival)+'<p><b class="redText">'+foe[1]+'</b>　'+foe[2]+'</p>'+
   '<div class="difficulty">'+difficulties.map(([n],j)=>tag('hard '+j,n,j===cfg.difficulty?'active':'')).join('')+'</div>'+
   '<p>'+rival121[cfg.difficulty]+'</p>'+
   '<div class="pair">'+tag('fog',ic(fog?'check':'plus')+'战争迷雾',fog?'active':'')+tag('duelHelp',ic('book')+'交战规则')+'</div></section></div></div>'+
   '<div class="foot"><div>'+(resumable()?'当前存档　'+levelName(g)+' · '+runText(g):'单人对抗电脑　·　局内实时生产　·　最长 12 分钟')+'</div>'+tag('clash',ic('play')+'部署前线','primary')+'</div>');
  $('.briefScroll').scrollTop=top;
  const a=$('#recon');V.load(S.arenaFor(i),'rival').then(()=>{if(a.isConnected)V.preview(a.getContext('2d'),S.arenaFor(i),true)})
 }
 function duelStart(){
  cfg={...cfg,...duelOpt,level:duelOpt.arena,mode:'versus',custom:null,sandbox:false,mods:[],perk:0};
  begin()
 }
 function redbook(){
  const grid=(arr,img,id)=>'<div class="techGrid">'+arr.map((a,j)=>'<div class="enemyRow">'+art(img,j)+'<div><b>'+a[0]+'</b><small>基础耐久 '+a[1]+'　'+a[id]+'</small></div></div>').join('')+'</div>';
  pop('redbook','黑曜军团　·　作战档案','<h3>基地设施</h3>'+grid(S.redSites,'arsenal',5)+'<h3>机动部队</h3>'+grid(S.redTroops,'invaders',6),'wide')
 }
 function duelManual(){
  pop('duelHelp','前线作战手册','<div class="log">'+[
    ['开战准备','双方中枢分别位于地图两端。先在己方半场布防。建议建双炮、兵营或重工厂和采掘场。点击「交锋」开始生产、移动与交火，随时可暂停指挥。'],
    ['中枢攻防','开局 68 秒内，敌方有炼金厂、我方有反应堆时，各自中枢减伤 68%。先拆炼金厂，或绕开防线打掉采集机和工厂。失去燃料，敌军难以生产高阶部队。'],
    ['情报与侦察','开启迷雾后，视野外仅保留敌建筑最后已知的位置。斥候、信标、雷达与天眼扫描能扩大视野。敌人也会侦察并调整生产结构。'],
    ['矿线争夺','蓝色为普通矿，金色富矿运量翻倍。摧毁敌方矿站后可占用空出的矿点。矿权竞赛只计算采集机运回的晶矿。'],
    ['信标与终局','派部队驻留，在圈内没有敌军时占领。信标提供视野、资源和积分。从 02:25 开始每 32 秒，握有至少两座的一方会直接削减对方中枢初始耐久的 16%，其中 11% 无法修复。最长 12 分钟，比较双方中枢耐久比例，相同则比较信标积分。'],
    ['对抗记录','黑曜战线使用独立胜场和用时记录。双方都从基础科技出发，固定携带应急补给。胜负不改动战役星章。']
   ].map(([h,s])=>'<h3>'+h+'</h3><p>'+s+'</p>').join('')+'</div><div class="pair">'+tag('redbook','敌军图鉴')+tag('dismiss','了解','primary')+'</div>','medium')
 }
 function clashIntel(){
  const d=g.duel,foe=rivals[d.style];
  const visible=[...g.foes,...g.spots].filter(o=>!o.hidden&&o.hp>0);
  const groups={};for(const e of visible){const n=S.enemyName(e);(groups[n]??={count:0,u:e}).count++}
  const rows=Object.entries(groups).map(([n,{count,u}])=>'<div class="enemyRow">'+art(...S.enemyIcon(u))+'<div><b>'+n+' · '+count+' 个'+'</b><small>'+duelDesc(u)+'</small></div></div>').join('');
  pop('intel','战场侦察　·　'+foe[0],'<div class="article">'+duelFace(d.style,true)+'<p><b class="redText">'+foe[1]+'</b>　'+foe[2]+'<br>'+(!d.fog?'对手库存　'+money(d.ore,d.gas):'视野内 '+visible.length+' 个目标　·　发现建筑 '+d.memory.length+' 处')+'</p></div>'+
    (rows?'<div class="techGrid">'+rows+'</div>':'<p>尚未侦察到敌人。使用天眼扫描或在兵营训练斥候。</p>')+
    '<div class="pair">'+tag('redbook','完整图鉴')+tag('dismiss','返回战场','primary')+'</div>','wide')
 }
 function clashObjectives(){
  const d=g.duel;
  pop('objectives',doctrines[d.rule][0],'<div class="log"><h3>'+S.progress(g)+'</h3><p>'+doctrines[d.rule][1]+'</p><p>已控制 '+g.nodes.filter(n=>n.side===1).length+' / 3 座信标　·　距离下轮轨道齐射 '+time(Math.max(0,d.lance-g.time))+'</p><h3>指挥记录</h3>'+
    (d.signals.length?d.signals.map(s=>'<p>'+time(s.t)+'　'+safe(s.str)+'</p>').join(''):'<p>中枢可在开局 68 秒内获得减伤，优先建设反应堆。部署完成后点「交锋」。</p>')+
    '</div><div class="pair">'+tag('duelHelp','查看规则')+tag('intel','查看敌情')+tag('dismiss','返回战场','primary')+'</div>','medium')
 }
 function finalStats(){
  const d=g.duel,win=g.phase==='won';
  const intel=win?'已击败 '+rivals[d.style][0]:'对手　'+rivals[d.style][0];
  const rows=d.record.slice(),values=S.budget(g);
  rows.push([Math.ceil(g.time),g.mined,d.income,values[0],values[1],...d.score.map(Math.floor)]);
  if(!rows.length||rows[0][0]>0)rows.unshift([0,0,0,0,0,0,0]);
  const last=rows.at(-1),high=Math.max(1,...rows.map(a=>Math.max(a[shownChart],a[shownChart+1])));
  const maxT=Math.max(1,last[0]);
  const path=(id,color)=>'<polyline points="'+rows.map(a=>[8+a[0]*580/maxT,138-129*a[id]/high].join(',')).join(' ')+'" stroke="'+color+'" stroke-width="2.4" fill="none" stroke-linejoin="round"/>';
  const chart='<div class="telemetry"><div><b>我方 '+fmt(last[shownChart])+'</b><span>峰值 '+fmt(high)+'</span><b class="redText">敌方 '+fmt(last[shownChart+1])+'</b></div><svg viewBox="0 0 600 149" role="img" aria-label="双方对比折线图"><path d="M8 10H588M8 74H588M8 138H588" stroke="#284558"/>'+path(shownChart+1,'#ff865e')+path(shownChart,'#68f8d8')+'</svg><div><span>00:00</span><span>每 5 秒记录</span><span>'+time(g.time)+'</span></div></div>';
  pop('result',win?'战线突破':'防线失守','<div class="clashResult">'+duelFace(g.officer,false)+'<div><h3>'+intel+'</h3><p>'+safe(g.reason)+'</p><small>歼敌 '+g.kills+'　摧毁设施 '+d.downs+'　战损 '+g.losses+'</small></div>'+duelFace(d.style,true)+'</div>'+
   '<div class="rulebar">'+['累计开采','军备价值','信标积分'].map((t,i)=>tag('chart '+(1+i*2),t,shownChart===1+i*2?'active':'')).join('')+'</div>'+chart+
   (shownChart===3?'<small>军备价值为存活作战单位和火力设施的晶矿造价总和。</small>':'')+
   '<div class="pair">'+tag('versus','切换战场')+tag('again','再战一次','primary')+'</div>','medium')
 }
 function hold(force){
  if(screen!=='battle'||finished()||g.phase==='pick')return;
  paused=force??!paused;prev=0;
  if(paused)save();
  hud();wake()
 }
 function loadout(){
  cfg={...(g.duel?{arena:g.duel.index,rival:g.duel.style,rule:g.duel.rule,fog:g.duel.shroud}:{}),mode:g.mode,level:g.level,difficulty:g.difficulty,officer:g.officer,perk:Math.max(0,g.perk),custom:g.mode==='story'||g.duel?null:g.map,mods:g.mods.slice(),sandbox:g.sandbox,waves:g.limit||8}
 }
 function pickLevel(i,mode=cfg.mode){
  cfg.level=i;cfg.mode=mode;cfg.custom=null;
  if(mode!=='custom')cfg.sandbox=false;
  briefing()
 }
 function mapCode(share){
  if(share&&S.checkMap(editor))return note(S.checkMap(editor));
  pop('code',share?'导出战场':'导入战场','<p>'+(share?'将下方代码发给好友，对方可以在地图工坊中导入。':'请粘贴 RF1 开头的战场代码。导入后可编辑、保存或直接试玩。')+'</p><textarea id="code" rows="5" maxlength="320" spellcheck="false" aria-label="战场代码" '+(share?'readonly':'')+'>'+(share?S.serializeMap(editor):'')+'</textarea><div class="pair">'+tag('dismiss','返回')+tag(share?'copy':'read',share?'复制代码':'导入至工坊','primary')+'</div>','medium');
  $('#code').focus();$('#code').select()
 }
 function showQueue(b){
  if(!b.jobs.length){dismiss();return}
  pop('queue',kb[b.k].n+'　生产队列','<p>取消训练将返还全部费用。</p><div class="ruleGrid">'+b.jobs.map((j,i)=>tag('cancelJob '+i,picture(j.k)+kb[j.k].n+'　'+Math.ceil(j.remain)+' 秒　·　取消训练')).join('')+'</div>','medium')
 }
 function action(raw){
  if(!active||!raw)return;
  const [type,k]=raw.split(' '),i=+k,b=ui.b,el=cmd=>$('[data-cmd="'+cmd+'"]');
  const flag=(cmd,state)=>{el(cmd)?.classList.toggle('active',state);wake()};
  const result=(error,ok='')=>{
   if(error)return note(error);
   if(ok)note(ok);save();syncBar(true);wake()
  };
  const army=()=>g.units.filter(S.liveUnit).map(u=>u.uid);
  hideTip();snd.wake();if(type!=='sound')snd.cue('click');
  switch(type){
   case 'exit':return sendBack();
   case 'classic':return sendBack(true);
   case 'home':return home();
   case 'sound':p.sfx=!p.sfx;
    if(p.sfx){snd.wake();snd.cue('click')}else snd.pause();
    save();if(popup==='menu')battleMenu();else if(el(type))el(type).outerHTML=audioBtn();return;
   case 'info':return help();
   case 'chapter':return help(k);
   case 'dismiss':return dismiss();
   case 'yes':{const f=nextAction;nextAction=null;if(f)f();return}
   case 'mission':return pickLevel(g&&g.mode==='story'?g.phase==='won'?Math.min(15,g.level+1):g.level:cfg.level,'story');
   case 'versus':return duelSetup();
   case 'rule':return duelSetup({rule:i});
   case 'arena':return duelSetup({arena:i});
   case 'foe':return duelSetup({rival:i});
   case 'blue':cfg.officer=i;return duelSetup();
   case 'hard':cfg.difficulty=i;return duelSetup();
   case 'fog':return duelSetup({fog:!duelOpt.fog});
   case 'clash':return duelStart();
   case 'redbook':return redbook();
   case 'duelHelp':return duelManual();
   case 'chart':shownChart=i;return finalStats();
   case 'custom':case 'infinite':
    cfg.mode=type==='custom'?'custom':'endless';if(cfg.mode==='endless')cfg.sandbox=false;
    return briefing();
   case 'region':return pickLevel(i*4);
   case 'level':return pickLevel(i);
   case 'flipArt':viz=viz==='scene'?'map':'scene';return briefing();
   case 'leader':cfg.officer=i;return briefing();
   case 'diff':cfg.difficulty=i;return briefing();
   case 'perk':if(perks[i][2]>sumStars())return;cfg.perk=i;return briefing();
   case 'traits':return traits();
   case 'settings':return settings();
   case 'mod':cfg.mods=cfg.mods.includes(i)?cfg.mods.filter(j=>i!==j):cfg.mods.concat([i]);return settings();
   case 'waves':cfg.waves=i;return settings();
   case 'rich':cfg.sandbox=!cfg.sandbox;return settings();
   case 'ready':return briefing();
   case 'start':return begin();
   case 'resume':if(g){loadout();battle()}return;
   case 'again':loadout();return begin();
   case 'next':return pickLevel(Math.min(g.level+1,15),'story');
   case 'editor':return editMap();
   case 'generate':case 'roll':return generator(true);
   case 'shape':draftStyle=i;return generator();
   case 'doors':draftCount=clamp(draftCount+i,1,5);return generator();
   case 'ores':draftOre=clamp(draftOre+i,1,8);return generator();
   case 'stamp':
    if(!draftMap||S.checkMap(draftMap))return note('该地图无法使用');
    snapshot();editor=draftMap;draftMap=null;dismiss();checkEditor();return note('地形已应用　·　可撤销');
   case 'maps':return maps();
   case 'import':return mapCode(false);
   case 'export':return mapCode(true);
   case 'read':{
    const m=S.parseMap($('#code').value);
    if(!m)return note('代码无效，或地图通路不完整');
    editMap(m);note('导入成功　·　点「保存」写入图库');return
   }
   case 'copy':{
    const a=$('#code');a.focus();a.select();a.setSelectionRange(0,a.value.length);
    const fallback=()=>{let ok=false;try{ok=document.execCommand('copy')}catch{}note(ok?'已复制':'代码已选中，请手动复制')};
    if(navigator.clipboard?.writeText)navigator.clipboard.writeText(a.value).then(()=>note('已复制战场代码'),fallback);
    else fallback();return
   }
   case 'editmap':return editMap(S.parseMap(p.maps[i]));
   case 'usemap':return chooseMap(S.parseMap(p.maps[i]));
   case 'dropmap':return confirm('移除自建地图？','仅移除图库中的第 '+(i+1)+' 张地图，进行中的战局不受影响。','移除',()=>{p.maps.splice(i,1);save();maps()});
   case 'mapSave':return addMap();
   case 'testMap':if(S.checkMap(editor))return note(S.checkMap(editor));return chooseMap(editor);
   case 'undo':case 'redo':return goHistory(type==='redo');
   case 'brush':brush=k;all('[data-cmd^="brush "]').forEach(el=>el.classList.toggle('active',el.dataset.cmd===raw));return;
   case 'biome':snapshot();if(editor.alternate)editor.bio=(editor.bio+1)%4;editor.alternate=!editor.alternate;return checkEditor();
   case 'wipe':snapshot();editor.rocks=[];editor.ore=[];editor.doors=[];return checkEditor();
   case 'menu':return battleMenu();
   case 'shake':p.shake=!p.shake;save();return battleMenu();
   case 'intel':return intel();
   case 'ops129':
    if(!S.orders129.enabled(g)||!['plan','live'].includes(g.phase))return;
    return pop('ops129','星门战令',S.orders129.panel(g)+tag('intel','返回敌情'),'medium');
   case 'order129':{
    if(popup!=='ops129')return;
    const msg=S.orders129.order(g,i);if(!msg)return;
    dismiss();save();note(msg);return
   }
   case 'objectives':return objectivePanel();
   case 'economy':return economy();
   case 'tech':return techPanel();
   case 'research':{
    const err=S.research(g,i);
    if(err)return note(err);save();techPanel();note('已完成　'+tech[i][0]);return
   }
   case 'take':{
    const err=S.take(g,i);if(err)return note(err);
    save();popup='';dismiss();note(S.cards[i][0]+'　已生效');return
   }
   case 'pause':return hold();
   case 'launch':
    if(paused||g.phase==='live')return hold();
    if(S.launch(g))return;
    ui.lesson=false;if(!g.duel)p.helpSeen=true;
    if(ui.build||ui.move||ui.rally)clear();
    if(S.orders129.enabled(g))note('第 '+g.wave+' 波 · '+S.orders129.status(g));snd.cue('launch');prev=0;save();syncBar(true);wake();return;
   case 'speed':g.speed=g.speed%3+1;hud();wake();return;
   case 'zoomIn':case 'zoomOut':render.zoom(render.cam.z*(type==='zoomIn'?1.4:1/1.4));toggle('mini',render.cam.z>1);wake();return;
   case 'reset':return resetZoom();
   case 'range':ui.showRange=!ui.showRange;return flag(type,ui.showRange);
   case 'grid':ui.routes=ui.grid=!ui.grid;return flag(type,ui.grid);
   case 'hq':clear();ui.b=g.buildings[0];render.center(ui.b);syncBar(true);wake();return;
   case 'army':{const ids=army();if(!ids.length)return note('尚无战斗部队，可先训练');return squad(ids)}
   case 'multi':ui.multi=!ui.multi;if(ui.multi)note('多选已开启　·　逐个点选部队');return flag(type,ui.multi);
   case 'group':return group(i);
   case 'storeGroup':return pop('groups','保存编队','<p>选择一个编号，原有编组将被替换。</p><div class="menuList">'+g.groups.map((a,j)=>tag('bind '+j,'编队 '+(j+1)+'　·　'+a.filter(id=>g.units.some(u=>u.uid===id)).length+' 人')).join('')+'</div>','medium');
   case 'bind':dismiss();return group(i,true);
   case 'clear':clear();syncBar(true);wake();return;
   case 'tab':
    if(i===4)return techPanel();
    if(popup)dismiss();clear();ui.tab=i;syncBar(true);wake();return;
   case 'buy':return chooseBlueprint(k);
   case 'gotoBuild':dismiss();clear();ui.tab=1;return chooseBlueprint(k);
   case 'skill':return skill(i);
   case 'active':{
    const fail=S.activate(g,ui.ids,k,render.fx);
    if(!fail&&k==='ram')ui.tip=activeUnit()?.fixed?'炮架展开　·　停止移动，射程 7.2 格':'炮架收起　·　可以移动';
    return result(fail,S.specialities[k][0]+'　已发动')
   }
   case 'warp':ui.warp=!ui.warp;ui.tip=ui.warp?'点另一座已供电的折跃台　·　传送附近部队':'';syncBar(true);wake();return;
   case 'chain':
    ui.append=!ui.append;
    ui.tip=ui.append?'追加中　·　继续点选途经点，坚守可清空指令':squadText();
    syncBar(true);return wake();
   case 'order':
    if(k==='hold')ui.append=false;
    ui.mode=k;ui.tip=squadText();
    if(k==='hold')return result(S.order(g,ui.ids,'hold',activeUnit()));
    syncBar(true);wake();return;
   case 'formation':g.formation=(g.formation+1)%3;note('下一条移动指令使用'+['方阵','横列','楔形'][g.formation]);return result('');
   case 'focus':{
    const enemy=enemyBy(ui.enemy);if(!enemy||enemy.hp<=0)return;
    const ids=army();if(!ids.length)return note('尚无战斗部队，请先训练');
    squad(ids);return dispatchOrder(enemy,enemy)
   }
   case 'autoMine':{
    const u=activeUnit();if(u?.k!=='drone')return;
    u.manual=false;
    u.ore=g.map.ore.slice().sort((a,b)=>S.miningWeight(g,u,a)-S.miningWeight(g,u,b))[0];
    return result('','采集机已切回自动分配')
   }
   case 'unitInfo':return pop('unit',kb[k].n,'<div class="article">'+picture(k)+'<p>'+desc(k)+'</p></div><p>基础耐久 '+kb[k].h+'　'+(kb[k].c?money(kb[k].c,kb[k].f):'')+'</p>','narrow');
   case 'up':{
    const err=S.upgrade(g,b,i);if(!err)render.fx('build',b,null,'#ffbf62',1.3);
    return result(err,'已升级至 Lv.'+b.lv)
   }
   case 'repair':return result(S.repair(g,b||activeUnit()),'已维修');
   case 'stance':b.stance=(b.stance+1)%S.stance.length;return result('','优先攻击　'+S.stance[b.stance]);
   case 'wall':return result(S.toggleGate(g,b));
   case 'rally':ui.rally=!ui.rally;ui.tip=ui.rally?'点地面设置新部队的集结点':'';syncBar(true);wake();return;
   case 'sell':return confirm('回收'+kb[b.k].n+'？','返还已投入资源的 '+(g.perk===4?90:70)+'%，队列中的单位全额退款。','确认回收',()=>{const err=S.resell(g,b);clear();dismiss();result(err,'已回收')});
   case 'moveB':clear();ui.move=b;ui.tip='点选新的位置　·　× 取消迁移';syncBar(true);wake();return;
   case 'produce':clear();ui.tab=b.k==='camp'?3:2;ui.producer=b.uid;syncBar(true);wake();return;
   case 'queue':return showQueue(b);
   case 'cancelJob':{
    const err=S.cancelJob(g,b,i);if(err)return note(err);
    save();showQueue(b);return
   }
  }
 }

 function escape(){
  hideTip();
  if(popup)return ['supply','result'].includes(popup)?home():dismiss();
  if(screen==='battle'){
   if(ui.b||ui.build||ui.move||ui.enemy||ui.ids.length||ui.skill!=null||ui.multi)return action('clear');
   return battleMenu()
  }
  if(screen==='home')return sendBack();
  home()
 }
 function hidden(){
  if(!active)return;
  if(screen==='battle'&&g.phase==='live')paused=true;
  if(screen==='battle'){save();hud()}
  stop();snd.pause()
 }
 function visible(){
  if(!active||document.hidden)return;
  lastFrame=0;wake()
 }
 const controller=new AbortController(),{signal}=controller;
 const on=(el,n,f)=>el.addEventListener(n,f,{signal});
 let longPress=0,ignoreNext=null,startAt;
 const release=()=>{clearTimeout(longPress);longPress=0};
 on(root,'click',e=>{
  const a=e.target.closest('[data-cmd]');
  if(!a){if(e.target===$('#shade'))dismiss();return}
  if(a.disabled||!a.isConnected||a===ignoreNext||a.closest('[inert]'))return;
  e.preventDefault();e.stopPropagation();action(a.dataset.cmd)
 });
 on(root,'contextmenu',e=>{if(e.target.tagName!=='TEXTAREA')e.preventDefault()});
 on(root,'pointerdown',e=>{
  if(e.button!==0)return;
  hideTip();release();ignoreNext=null;startAt={x:e.clientX,y:e.clientY};
  const a=e.target.closest('button');
  if(!a||popup||screen!=='battle')return;
  if(a.matches('.squad')||(!window.WssInkTips&&e.pointerType!=='mouse'&&a.dataset.purchase)){
   longPress=setTimeout(()=>{
    if(!active||!a.isConnected||popup)return;
    ignoreNext=a;
    if(a.matches('.squad'))group(+a.dataset.cmd.split(' ')[1],true);else tooltip(a)
   },420)
  }
 });
 on(root,'pointermove',e=>{if(longPress&&Math.abs(e.clientX-startAt.x)+Math.abs(e.clientY-startAt.y)>10)release()});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])on(root,n,release);
 signal.addEventListener('abort',release);
 on(root,'pointerover',e=>{
  const a=e.target.closest('[data-purchase]');
  if(!window.WssInkTips&&e.pointerType==='mouse'&&a&&!a.contains(e.relatedTarget)){hideTip();hoverTimer=setTimeout(()=>tooltip(a),350)}
 });
 on(root,'pointerout',e=>{
  const a=e.target.closest('[data-purchase]');
  if(a&&e.pointerType==='mouse'&&!a.contains(e.relatedTarget))hideTip()
 });
 // 画布按下后焦点有时留在宿主；控件与宿主的按键都在此结算一次。
 on(host,'keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(!e.repeat)escape();return}
  if(popup||e.isComposing||e.altKey||e.metaKey||e.composedPath()[0]?.closest?.('textarea,input,select,[contenteditable=true]'))return;
  const k=e.key.toLowerCase(),val=Number(k);
  if(screen==='editing'&&e.ctrlKey&&['y','z'].includes(k)){
   e.preventDefault();action(k==='y'||e.shiftKey?'redo':'undo');return
  }
  if(screen!=='battle')return;
  if(e.code==='KeyJ'&&!e.repeat&&S.orders129.enabled(g)){e.preventDefault();action('ops129');return}
  let cmd='';
  if(e.ctrlKey&&val>=1&&val<=4)cmd='bind '+(val-1);
  else if(!e.ctrlKey){
   if(e.shiftKey&&/^Digit[1-4]$/.test(e.code))cmd='group '+(+e.code.slice(-1)-1);
   else if(k===' ')cmd='launch';
   else if(/^[0-9]$/.test(k)&&S.armory(g,ui.tab)?.[(val||10)-1])cmd='buy '+S.armory(g,ui.tab)[(val||10)-1];
   else if(/^[qwer]$/.test(k))cmd='skill '+skillList()['qwer'.indexOf(k)];
   else if(k==='f2')cmd='army';
   else if(/^f[678]$/.test(k))cmd='group '+(+k[1]-5);
   else if(k==='g')cmd='grid';
   else if(k==='t')cmd='tech';
   else if(k==='h')cmd='hq'
  }
  if(!cmd)return;
  e.preventDefault();e.stopPropagation();if(!e.repeat)action(cmd)
 });
 on(document,'visibilitychange',()=>document.hidden?hidden():visible());
 on(window,'pagehide',hidden);
 on(window,'pageshow',visible);
 on(window,'blur',()=>{touches.clear();dragState=pinch=null;if(ui)ui.box=null;release();if(screen==='battle'&&g.phase==='live'&&!paused)hidden()});
 on(window,'focus',visible);
 home();
 V.icon(root);
 function creditMode(){
  if(!active||screen!=='battle'||!g)return null;
  return !popup&&!paused&&!g.sandbox&&['plan','live'].includes(g.phase)?'tower':''
 }
 return {escape,hidden,visible,save,creditMode,inField:()=>active&&!popup&&(screen==='editing'||screen==='battle'&&!paused&&['plan','live'].includes(g?.phase)),close:()=>sendBack()}
}
window.Rift110={create};
})(window.RiftSim,window.RiftView);
