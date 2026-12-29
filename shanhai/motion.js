/* 山海交锋 · 分解姿态、关节和兵器轨迹。动效没有写入权限，不读写战斗随机序列。 */
'use strict';
(function(S){
 const palette=['#ff945a','#7dd6ff','#89ffb8','#86e8ff','#ffa844','#ffd795','#cca5ff','#eed799','#6ee1ff','#ffe786','#ff8b6b','#e4b3ff','#b8f4ff','#ffa356','#9af6d3','#d4adff','#89ceff','#ff637d','#67ffd0','#ff9945','#ffc05d','#ff9ebe','#7be9fc','#d299ff'];
 const reduced=()=>document.hidden||window.Motion136?.still()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const assets=new Map();
 const url=(base,key,hero)=>base+'art/'+(hero>=12?'lady'+(hero-12):key+(1+Math.floor(hero/4)))+'.webp';
 // Prepare the active captain at presentation size while the hand is idle.
 // A CSS background can trigger another full atlas decode on its first GPU layer.
 let warmedPilot=null;
 function cachePose(base,hero,act,im){
  const bank=warmedPilot;
  if(!bank||bank.hero!==hero||bank.base!==base||bank[act])return;
  bank[act]=true;
  const queue=window.Motion136?.until||((fn)=>setTimeout(fn,20));
  const prepare=()=>queue(()=>{
   if(warmedPilot!==bank||reduced()||!im.naturalWidth){delete bank[act];return}
   const n=hero<12?hero%4:1+['guard','strike','spell'].indexOf(act);
   const width=im.naturalWidth/2,height=im.naturalHeight;
   const cut=(n%2===1&&[600,606,593][hero-16]||627)*height/1254;
   const w=Math.min(width,devicePixelRatio>1.5?384:304);
   const c=document.createElement('canvas');
   c.width=c.height=w;c.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
   const ctx=c.getContext('2d');
   if(!ctx){delete bank[act];return}
   ctx.drawImage(im,width*(n%2),n>=2?cut:0,width,n>=2?height-cut:cut,0,0,w,w);
   bank[act]=c
  },480);
  if(im.complete&&im.naturalWidth)prepare();
  else im.addEventListener('load',prepare,{once:true})
 }
 function warm(base,hero,battle){
  if(reduced())return;
  prime();warmFoes(base,battle);
  if(battle)warmFilm(base,hero,battle.enemies);
  if(!warmedPilot||hero!==warmedPilot.hero||base!==warmedPilot.base)warmedPilot={hero,base};
  for(const act of ['guard','strike','spell']){
   const src=url(base,act,hero);if(assets.has(src)){cachePose(base,hero,act,assets.get(src));continue}
   const im=new Image();assets.set(src,im);im.decoding='async';im.src=src;
   cachePose(base,hero,act,im);
   im.decode().catch(()=>{assets.delete(src);if(warmedPilot?.hero===hero)delete warmedPilot[act]})
  }
  if(assets.size>6)for(const [key] of assets){if(assets.size<=6)break;if(!['guard','strike','spell'].some(m=>key===url(base,m,hero)))assets.delete(key)}
 }
 // Each plate stores the striking limb, its pivot and tip in a 100-unit tile.
 // 0–59 near seas, 60–119 outer fleets, 120–239 deep seas, 240 mirror.
 const mounts=`
 C40482062 S46460419 F45402132 A53631587 M39390725 B42390240 V46371013 H59786111 L49331862 W48291861
 D48340921 W52402136 Y40580384 B45310248 H53432655 H49361220 N43340752 R45362406 I44221729 H53570558
 T46452340 b47599103 T42473527 Z54321843 S45302041 O51561534 O45301523 O46371329 E42281353 E48441074
 H46451034 J46360937 b49598505 X50453035 S41451645 P46480251 G55439213 W48460768 L48331016 H47430763
 Q46431518 B45271124 Z51332225 P44330428 N46410863 K51441044 K53221523 H47401446 Z55331433 R45342006
 L45331154 W43410937 R46311818 Z44311222 F43260747 J46323312 X51311539 G51441413 F49340625 K45341545
 Q45450745 Y45541176 Y45412633 P49310510 F45300431 W49330940 P46320432 D42314109 Y41330809 W41321236
 D44340922 L44320938 G45449307 H46349023 $48331217 Q43421148 R48310943 O50491428 M44381069 G45439613
 G44419508 R45311707 H43431272 I42311034 I45200845 T46411232 G52459604 Y46340638 T45310222 H45400652
 G44468605 O43421719 Q43471454 L49341757 N56411622 J52448617 E47410672 E45321125 E46420843 E47331023
 X48330929 G41539615 K47411338 J44360653 G44509927 G42439309 L45310664 L46360422 H45370852 N41331042
 X48460932 P43340364 M46410568 H46330441 F44331335 K44240539 A46311354 K44351613 S49420490 K47440831
 H48470889 F48480543 F44450557 F45461056 P52440055 G51439010 A45230916 F47250837 G52329308 F44281379
 $45250952 C44431075 S43417159 Z44331920 W42430827 G43429205 $46431618 L44311053 N46300862 F44310915
 S47320131 P50301135 L46270921 G45448407 J46391518 P49330414 S46260470 R42471527 L44341011 S45400634
 b42421519 O44311064 L48411955 O43331305 b45448508 U44360618 b46418511 M47300835 b48410513 b44300414
 N47290350 X47300540 H49300922 C46491343 N47471233 G44338309 C48340748 L43411951 Z43270828 O45311109
 G47330441 D41301612 S47400569 H48460980 F44300540 K45370644 K46341213 D46341624 Z49331615 X45240928
 S44290283 N44330444 S46410635 G43339506 N43320956 H48301668 P48320529 P43320127 S45331236 S43310761
 R46331715 I43301845 B46321422 I45331920 M43320476 R44311512 H47311066 L48338222 I45330725 W48410754
 C44320774 F46440848 Y47451634 T48281015 F42320657 C45460884 P44320933 T45442543 L45420739 P46350368
 P43330412 K47300910 W44310831 U42300458 N45310562 U44331030 D45330628 H50371533 U45300612 D44320837
 T44440929 H51542217 F44321150 Z46311038 J46331525 Z44331419 Y43300724 W44341548 Z50350925 F46301441
 L47300541 G48336703 Q42311259 O44321914 O44322170 L46311313 K45330638 P46310667 O46281038 Z48321033
 X48320731`.trim().split(/\s+/);
 const keel=['#6ce1fe','#8ce678','#ff9873','#ffbf65','#a5eaff','#b6ed61','#cbb0ff','#ffe978','#ffa2dd','#ff7441','#68ffdf','#acbaff','#8addff','#ffda78','#ff815c','#d6a1ff','#84e4da','#f6a6cf','#b2d7ff','#c4eeff','#ff787f','#ebbe81','#71ffdb','#ffdb7a'];
 const hands=Array.from('SHTJLBEKD$PbMQVGRYNFAXWC');
 const tips=[[97,42],[95,51],[81,32],[91,31],[94,31],[96,30],[95,27],[86,63],[83,32],[89,33],[96,39],[86,25],[94,31],[88,33],[92,35],[93,39],[83,62],[88,30],[93,35],[90,25],[90,48],[81,35],[95,40],[87,39]];
 // A score has two independent voices. Body letters describe poses, not whole
 // moves. Brush letters describe individual, spatially staged weapon strokes.
 const readScore=text=>text.replace(/\/\/.*/g,'').trim().split(/\s+/).map(pair=>{
  const [steps,ink]=pair.split('.');return {steps,ink}
 });
 const foesById=readScore(`
// Individual choreography, aligned with permanent foe IDs (not atlas cells).
// Lowercase = body / attacking limb, uppercase = ordered brush strokes.
// The third last body cue makes contact. The last two catch and recover.
// 0–47 coastal encounters
cbglmr.CSW rihtez.VFB cfojvxr.FZD brhqkcm.YAH nrbuwx.MDS
dcgtpy.BGV qyiszea.VTG cdrajkmh.HQR inyqzrh.LJU ebrfwgc.NLW
hyosuxn.DVM mrjvkcf.RJN qnxptgd.YPQ yribtex.GEB ncdhklb.LHP
mbryuplc.HPR cdyjlfb.WNI rhagpmd.RFI qxihtzy.IJO nchoakgr.QIW
mciotnd.TFJ ibywvxi.GTU cnhyzhd.TCV oibflua.ZPY
ncbjslmh.DSI ixoayzr.OXM rkyitbx.KOE mricoakb.OHQ
ndgfuwr.ESW yxjaveh.GEO bniuqzm.JXE mraukln.JHA
riyhswx.XGD cryiotx.XUY dwbhlgn.WXS bnrgupcm.PMI
xryjvfb.GLO nbdlfkm.LNW chbztix.LVY rmcbgkwd.RHQ
qeihpzr.QFN nhbytdi.BFA rgioavny.ZAG dmbfluh.YPS
nbjfgwh.NWK oqyrzte.UKD dthizyn.KYT qmyroukh.JUX
// 48–59 lords
cxrysavgn.ZFRP mhijuxco.RTGJ rbsychzai.LVGX qmbohgkcr.HCLQ
nbxarjvfi.IRGO imuoyzdb.TZCV cfixahkny.FOAH bdhqjpkw.JEHR
mrxiozch.XUDM hdbsyvxa.GVLO crmogkby.HAFY qybojwux.ZKUS
// 60–119 outer fleet
imcdtpr.FQP cbrmzed.HFY xiyqohtn.YFJ cbqfukmr.PFD rhyxoutm.FZV
nbxguwf.WTM mbrgepl.QPH rbiytvx.VTJ ndchyszm.TYR mbyjwvgr.GWS
yiqoszxb.DYG cnrgteb.LPJ dxiovyr.GJL brnfluk.QSL ocqihzme.JVX
ncrfpdm.YQC mdcgrkpn.HRQ brfojswy.MQD cmrbyklh.APS iqxyavgb.OGE
iydbvtg.GIN bcojupn.IGJ bmerykfo.QHI qhbiyzxt.IYO ncraflwmd.NFI
omdnhtc.TYF iyxrwtg.GTZ creizhq.UYT yqmsito.JTV crmhyukbd.THN
hyriwvb.GXB omrhptz.OKY cedfngo.QOY xyrizhn.OJG bmchouwi.ZOX
cebhutg.JEV mcbgufx.EWN nryizht.GKE cbrjvlm.RWE myxhotqz.EJP
yrqizbx.XJV iedjwfy.GEX dbguwpn.WUX rnyhots.VJX cqiawsry.XOG
hibyvrg.GLW dbcfgun.WLF rimsozg.LDJ mqhcokpb.LHQ drcgyvuk.LRN
mcbnqzi.HKU nbgrlwh.PSC ydhouwr.RFT qrcbikme.HAY nrxasvuy.ZTF
cofidpt.TKU nhrixwy.KFZ mbqotzr.UXK dyrnklt.AKS xiohqyzm.KUG
// 120–169 falls, dunes, war, dream, wreck
nchrjkmf.FHQ yhigvbx.GFD rcmtznu.FJV dcfplog.NFQ mbrhkgd.QPA
yxnijva.GPS brfyukmo.AYA cbiyrzta.VFJ nrjgavwh.RGP hbiqoszm.OFZ
cdenlpb.WQY nmbfpkx.CQF rbihwtm.PVB coqfluh.ZYD mbyerkt.JHQ
ixybvge.GMB nrdhoty.XJK efcglwu.MJB cbmyuvnk.RHC brhioqzap.FVA
mcblpfr.SQH dnrglwx.PWG ribgtyn.LBA ydjvowb.GPQ mrqhtzm.JPY
bcmhklp.NSY nybjulmf.MSD rcmfgkpa.RQW iqrhyvub.LSP mbythzgr.GHR
cmqyozi.YIX rhcdgup.NUO ihoqzmy.JUT deiytcr.UVY xhyswbi.GXU
byqirozt.YKV niyjawx.GYD mncbrpk.HUN qrdohzma.UOJ ixbayswr.TGX
nofgjwb.NFZ bmcnitu.CFY dcrgulm.PKA cbyhkfn.YNC ndfetir.TQZ
hybavdx.GNA mcrogklh.CHA dqihozbr.JFU cnibqvkm.NAH ybozihtr.YJK
// 170–219 lost city, sword, winter, crimson sea, shadow play
yjhegwr.GXS rdoibzx.XYK bixenpv.GPB mnrcptg.QXG fhbyiuw.FXO
brdxplo.WXV cmhbaykg.HUX oxryjswh.DGX iqybhuvl.ZXJ mhqoxzri.XVO
byrculg.SMP ncfdplr.MWB mrbpqtn.HSB iydjvwh.GSM crmplkd.NCQ
drbjukn.MFA yboigwpx.SVB rxdclfgu.PDS mhyasvlb.OSQ nrcbyuwh.MKS
dbcjufx.IGK ibrytwg.JIW nrmpglc.PHI myoqhzt.LIJ cedfwub.FIN
rhcbjvkm.RIQ mndfgpl.HIS ryqhtmn.JIP xbyiqzrn.VIO crjahkmb.HIR
nobfpdg.CLQ rchiduw.NPF iqryzbh.YFL cmdnqtl.TLY xhfjvwa.GNY
bmyrkfn.RLQ nyrbpgt.BAL iqochzy.LTF edcjoumw.FLM myhcukga.ZLP
nbrfgwx.PKG qidohtv.KFX dmcbjln.WNK rhyzotp.YTB cnxdglw.NKU
yqnijvr.YGA rbyoswh.XVD mbcugkl.HCW dihyxzqr.UYG ohbyjwsr.VKX
// 220–240 ancient wells and dawn
dcnhjut.FTB crmfosy.HFD efdcpgn.NBQ bmyguwk.ZHQ byriqzt.JFO
noicful.ZFT rcnypgt.YAP mdcrajkf.QHF cohyagur.ZRF qibsozym.FVJ
iqncztb.LJK hyrdjvx.GOJ cmboepl.HXO riyhzqo.OVL ncgdwux.WXE
dihyozt.XKL rbmyukg.KDS mcxeulp.POY qbriavuh.ZOXM imyxoqzn.OJL
qdxajwukm.XZYOG
// 241 潮生湾
dcrfwlm.FCS xbofijwr.FVG ycrjath.OFI ibohqzr.YFZ mcwfulp.SDH rhmykcn.AQY
qmrjakpb.JHC nxeigwp.EBV dyihzvf.GFO cnjufrx.IQM bnrhotc.XHY xycifpg.YMP
brmnepl.YCS cyohjswt.GVF rncfhuv.LFO imeqptd.OQB
dmcrjuwa.RAS rbmfykln.YFP qxiohkgm.OAN dngbrtux.BPG
crdoxajwuf.ZFMA mqbyigszh.XVFR
// 263 青筠渡
dcbrufl.WFF iqxrgot.TFV mcxfuyd.OGW bmzhwxi.YPH nryjgwm.MVQ brmfcuk.HMS
xnbhotr.JVB ryicpwg.EGT cbmyilg.GTW ehdfgux.IHP mynbitq.XVT qdbsulg.MYS
mrinhpg.YBS hyndovw.VGZ qrciewu.LTW nyisvga.OMT
cobifyur.RTZ rmdhfgkl.YHJ ibrhznqx.OTY dbnryukp.BHR
xyonagwmi.GRWY rqmbyisua.XRTF
// 285 万灯津
oyrjflb.FVD hibfoag.DFG cnymjtr.LOJ xrydiwt.GJY brmntwu.MJL dcyeukg.HNL
rybohzx.JDM ndsgviw.EDK qihctmn.GJLX bocyrwu.IGT inqxmht.XLJ cndbgpl.NSW
myxrotf.YVD ciysahw.VDZ drbchzk.LVJ eihqrzt.OLG
mdcyjkup.RHN ybfgcvl.YSP qrcmaxkb.OJR dbenrhlw.BMS
iocndhyswt.ZDVL qbmrxhoui.XJVH
// 307 赤铜关
nfcgbyr.FYC mrbuknf.FRQ dcwefol.SQO crybhxi.YTZ ibqyapt.MBG mrcykop.HAQ
dnmqhtr.JYC bdcngkw.ERH cimorhw.GDQ mygdunx.IYC rqbtimi.XBE dcnplkq.PHS
bmrpfyn.YQS nrjcauml.GRH irfldwq.LDM bqiytog.OGY
mrcbdjuk.RPA bmcuqhkn.YAHJ qmibkhgw.OAP xcmbrypu.BRJ
dryhsawiu.GEQK cmrbahkuq.XHCJ
// 329 霜照川
nyduflg.FIS myrfkgu.FHA brcdjwx.ION cbjyihx.YRV irhgptd.MIO yxmdawv.HGI
dncbhtu.JIG rcmeukp.EHQ irxbgrw.GNW oferjun.IRN mbqhzin.XIJ iydcgux.GIM
ebuygro.YIK dcnharl.GHQ ndrbpfw.LNI crjyfwg.ORG
mdcgroku.RIQY ybqixzhe.YIJ qnbdjukr.OHW irymbtx.BIV
mryxgiavub.RIGN dcnoajswh.XFNQ
// 351 百毒泽
cmyfuzt.FTY erojhpn.FJT yibnqow.OGT qxchimz.YVT mxrpdnu.MFT irvyfck.HTG
dmocqht.JTY qrbchut.ETJ xiybroz.GTV nyrteld.ITD oimbrzt.XJT dexifgp.GMS
mrcxpuz.YTM iycnofh.GFT drbmtlo.LGT syincuw.OGF
bqcnriuh.RJV rmcfbguw.YZN oxiryzht.OJT dycbrept.BZT
mnrchijka.HNTF cqibrsyvm.XZTV
// 373 星陨台
nbxrfgw.FDS iobcryh.OFX drhtiuq.OXK hciyrwa.GYV rmnbglx.MPO demfruk.HQO
cnjoyth.JSD brioqzt.EOX qdyhoxu.GOK nxibwjf.IGP mtyrnzh.XOJ rdcflwp.QMS
bmnpego.YDM cioahzry.GOX iqrmbth.LKJ yeixwpd.OGB
cbmryaklp.RQH bhiqxuot.YOJ mcqbdkju.OHO xrbymtp.BOJ
idfhjoakmr.FORQ cyqnxbiwz.XONZ
// 395 雷音寺
xrdifvw.FEG qicmrot.JFE nrbyiwg.OEV bdfgcpl.YNW rimbohu.MEK cmrbjfku.HWN
ibyquth.JEG xrchyip.ERJ iychnzt.GEJ dcfewru.IWE qmhrojt.XEJ crndbglp.WME
myndetp.YGE cbryosjt.GJE inyrhpt.LEV bxhjiwf.OEW
rmcdhyul.RJE mrbuofkn.YJQ qixbrakw.ORN dmcrhypg.BJH
oymqirhazu.EJRP mcbjhrykv.XEHO
// 417 镜花宫
rbcdlwu.FMS iomhrty.FXJ yiwcgob.OXG nxiebfq.YWK hyriwsb.MGD mybicuk.HXX
cenyhpg.JSM nqiyrzbo.EXU obxihvw.GXG edfngcw.IWK mxythzo.XGV ncibfyw.XSM
qbmdelr.YSW yqbihux.GXQ cihoaqt.LXG nirxgvo.OGK
brmchjup.RXP rnbyhmto.YJV qrdigwka.OXP ibxrotp.BYX
cirdyohswv.XVMG yboxijwur.XGTD
// 439 焚天阙
dyxfbvg.FGL hrncjou.FNL nqymhtr.OLD ixcbyva.YLG dbrcugf.MNL qmcyhnk.HLT
irbynwt.JGL dcnbgeu.ELW iycrshx.GDL xbfcjwv.ILG mcorybp.XLW erchbdt.LSPY
mybchwp.YGL dchajlf.GNL oqrihgz.LJD iymxevg.OLW
cmrybjuk.RHL rbmfdgkl.YQR iqmcylkh.OHL dcmbrgnp.BRQ
cbmyxojkua.RLHQ ryxiabshv.XGLD
// 461 龙眠渊
mnbgulf.FPS octyjwi.FTR mcneyrp.OQF ibxrhwt.YBG qimcwgl.MZG cnomrbk.HKF
rbmcuht.JPS eifcwbx.ERT nribyzt.GQF dcbhpte.IBF mcrhyoz.XAZ cxnifpo.HMK
dcbrpug.YPSB yhijowr.GRT iymcztq.LQF ornyitx.OBF
ncrdgjlu.RSP bmyikzto.YAK qdfywhkr.OPS xdbmhtpl.BKA
cmyrahukgf.AFHZ oicdyzjwa.XZRF
// 483 归墟海
bmiczpg.FKU ofcnbgw.FKW iyrqoht.OKU cdxhyir.YKVU nrbefpu.MKT cmorduk.HFK
qyxmbth.JUK rcnjulf.EKW bihxozq.GUK dcreptw.IKX mihrqzt.XKU cdgynwp.KMF
nrmbylp.YKS yicjawf.GKW qiocxth.LUK oifhryz.OUK
drmyublk.RSK mcqihzbo.YJU byrnxahk.OKS mdbrypgu.BJK
hyxobriqsz.KOVU cqmrjaufw.XZKU
// 505 千尺瀑
rbcnjfl.FQH yiobfwx.FGF qmrhtyn.OFJ dxbigwf.YNF mrcglbu.MQA hrxyvak.HGS
mnchryt.JFQ ricywvp.EFG yihobxt.GFJ dcngolf.INF mbhyprq.XQH xncriwu.GPSM
bmdferp.YQH hyiqjav.GFDX cnrobzt.LFJ ycxmiev.OGN
bymcfjuk.RAY ocqihxzt.YFV mdryckga.OAQ ixbrputm.BFV
rychjaguwf.RFGP ioydxhzqm.XFVA
// 527 金砂埠
cfembgw.FCC ryofhgv.FVP iqydorz.OYZ oxcnhgt.YJH byxavgw.MGB cfrbgnk.HWQ
mbrycot.JCQ rmdbtpg.EVP cyiqhox.GYZ dcmfoyu.IJH yqirbtm.XGB necbpgu.WQM
drmcpfo.YCM oixyjwg.GVP qbniyht.LYZ dyjhert.OGJ
bxcgfjou.RMB qmyrhtpz.YJX cqxorwki.OMB dnribptg.BXJ
ybiqarzhwc.FVGP mcdrhjakl.XRCH
// 549 断戟原
dncyfpt.FLB yricvaj.FGP mqbntho.OJH xrcibgw.YSPK cmbruwg.MSH ndmcfgk.HGP
cbrmhtl.JBL bxngwip.EGP iymrqhz.GJH drbcpul.ISY mnyegtr.XMS dbnfrgp.PMG
mycproj.YLB yriajfx.GPBO qrbiozt.LJH inecrhl.OSY
drbycjul.RMS cmndrgkl.YRH iqxobukw.OMS rbmcedlp.BHRQ
rxbyagjwuo.LPVS mqiybrhzp.XPHK
// 571 栖蝶乡
hbycwtf.FUY siryofw.FDG qihmxob.OYT ycriohz.YIU brcnlfu.MNU miqrhzn.HJU
qrxibth.JUY doiajwg.EDG ichybvz.GYT dncufio.IUY mxchrqt.XUN efniryw.JMU
bmnqetx.YUS hxrbojw.GDV ryqohit.LYK ioceymz.OGU
mcdbrjuw.RNH qyhixzot.YGU nmykbahr.OUN ibrytdxq.BGU
doyihrswxa.GTUV mqxobchzi.XUNJ
// 593 白骨礁
ncmofgw.FTN hiyfrwb.FGA cnryhqt.ONF brxygvi.YFC dcmguwl.MPK ncmbjfk.HYN
obricth.JTN fyxjgwp.EGA mcynirz.GNF dmecfpn.ICF bnrygpt.XPK cbdfolp.YMN
rncegup.YTQ ioyahwv.GAF qrybnht.LNF iencyrh.OCF
dmcbgyuk.RCA xbyimhzo.YJF iqnbhckr.OCH rdynoptg.BFU
mcobrfajku.NQAF qrxiyohzp.XKJY
// 615 蜃楼城
bdeufgx.FWV ryijofw.FXG imrhqby.OYX cihdxwg.YPG mbcyglt.MXQ coyfruk.HOF
ymbrotp.JWV ixbnyga.EGX ryxhioq.GXY dcxwepl.IGB mnbyrth.XXQ ebnofwu.FMO
cndbrpw.YWV yhcojaw.GSX dqihrzt.LXY hiynegp.OBG
cyroxjwu.RDG mbqxhktu.YXQ qxbhiwza.ODG dcrmbypl.BQX
xioybhaswq.XGVO nrcoijaul.FXZR
// 637 葬剑峡
cnbdfwl.FSM ryoijgw.FWM mqrytpn.OHB bxichyva.YGS crdmugl.MNQ mcrfbgk.HAM
drcohjt.JMS ibcdlpg.EWM bniqhyz.GHB exrjufw.ISG mycbrpt.XNQ dnbfglp.AMQ
brmnulp.YMS ibhjoaw.GMW qcmroht.LHB yixdrvh.OGS
cbdryjwu.RSV rmxdogul.YPSK imrbcakh.OSV dbncmepg.BPS
ryhaxojvlw.SOGM ocmygbusr.XMKS
// 659 听雪驿
rcdfuwg.FJI mryofgn.FHP ioycrzt.OIL xbidhwf.YIF mycbglu.MRI dcnbfgk.HIG
brconyh.JIWG cnmxpgw.EHI yiqbroh.GIL dmnfoug.IFN mcryptd.XRI cdxfjpl.IMG
brnempf.YIW ycnhajg.GHP ricmyth.LIL ineoyhx.OGI
mcqrbhut.RIJ cmdbngkl.YSH qxiyroch.OIJ bmrcedpg.BHS
dmcrhjaulk.HRGI qiyohrzmx.XIRV
// 681 赤鲸腹
iyfncwp.FYL oribfyw.FLT hixrjqz.ONG mnxcyrh.YLR cmdgulw.MCL rncfbgk.HNP
ybcihtm.JYL cdngbpw.ELT rixyhow.GYN cmebrlp.ILR mnybcqt.XCL bdcfepg.NMP
qbnrput.YLS ohyxjaw.GLT cniryhz.LGN hoiefwy.ORL
drmbgcul.RBA cyqirhzt.YLT inmbykha.OBA rmydxpgt.BTL
dyhcrjoawv.FMLQ ibqymuhrk.XLZF
// 703 傀儡坊
bxciufw.FYK rofjayw.FNK byriqoh.OYG ixnbcgw.YKP cmdbuwg.MKV micfrjk.HWK
qbnrcyt.JYK rdcjplg.ENK xiohywr.GKY bdnfgue.IPK mcyrqth.XKV ceobfpl.WMK
mbncper.YKT hioryjf.GNK qiocryn.LGY ynibevg.OKP
mcrdbjuk.RHCW qriybzht.YVK mnxcyukh.OHC dxryiptg.BVK
obrhyjwsix.VKDG mqirbyzho.XYUG
// 725 九龙井
qbrncfw.FJO icorbyu.FTZ mbynjht.OTF dycorwg.YHD bcrmgul.MNQH mcfrbjk.HZQ
rncybht.JOF cxgdwip.EZT ibynqro.GTF dmnocuf.IHD mchrqtp.XNB cbnfepw.ZMQ
mbycnpu.YOF cyhibow.GZT qrcnoht.LFT einydrg.OGH
rybmcjul.RYP cmrndgkl.YHF qmchnkba.OYP brdcmelp.BFH
ocbrifjuwa.ZFRH qmyiorhzp.XJFO
// 747 长明界
ydrcfgw.FXL qycoirz.FJL ybhrivt.OGJO xbidcmg.YHO dcbmuwt.MOL mcnrfjk.HEX
rmbqcyt.JXL iyrnbpt.EJL bixhoaw.GJO edcflnu.IHO mbyrcqt.XOL ndbcegp.WMX
bmrnytp.YXL iyqojwa.GJLZ rqcinht.LGO oerimhy.OHQG
cmrbdjug.RPO mbqriylk.YKD iqxmrakh.OPO dbrcmupg.BKS
coyhirajvw.ZOXL qmbxrahzt.XJOL
 `);
 const captains=readScore(`
// Captains — attack, guard, spell; no hero shares a score.
dbcluwr.SGD rnmhqr.HGSR rhboytx.GSP
mcbrgkpn.HAP brmcnqd.HYJ qrmhuot.RHQJ
rychitb.TZP cmnyhro.THV yirbozq.TYFT
inybotr.JFB crihyzm.FJG yxbqiut.JVO
dcfbjux.LWS mcyrgin.LHR rbcoahkt.LQP
mnrbgpt.BEP qbmnpte.PJH xrihpty.GBE
xyqrbta.EGO rnyxoli.GHX iqyratu.OEB
hxbguwr.KSM bmcozyd.KVH rnohyzti.UKV
croyjuwf.DFS nirfoym.FHD oxybijza.FJGK
nrbhtwg.VBX dmyrzoq.XHV qhrixot.JVOX
dcmrgpln.PQS rbmcphu.HPRG ybrhzgt.GJP
iyxdbtw.GUT cbirqhy.TUX hyoqswzi.GTY
drbfjulx.MSDI bceyrhn.DIH rqyjotx.IBM
cohywtg.DLV mrycozi.LHV hyqrszib.OLDV
mxroptb.JVBT cniyorm.VTH byqhiuzm.TJF
edcqgbpt.PZY mxbryzn.YHX nyriqzut.GYO
cnhmkzrb.RJEH rbmciqzy.HJR hbroyozq.JERE
iqobpfyr.YBKT cxhyqorz.KYH bjixyoqt.KYUV
rdcjfplem.PWGX omcrhnyb.WPH yrjaosut.GWPI
dmoctpry.BLRQ nyqbmcrh.QHL bnohyztr.LBZE
cbjrgwmx.AMQG rmbcqog.HAXM cqyijosq.AUVL
yixroptz.XTJD nmbriqz.XHIO ciyxouzt.TXGX
ndcyrkvj.WAPJ cmdoryqh.WFHA iyoqbztf.WJZG
mxdcbgpt.CQSP crmbniq.CWHI coijtyrs.CXIF
 `);
 // Special finishers in crew order. The recovery often steps off the line of attack.
 const novas=readScore(`
crjduwsex.SGMWS mnborzkuq.HARPH idybqiuoz.TJYTF rhioqzyui.FJOVK
cmbyajvlz.LVRLT rbybhtpgn.BEBQP ioyijzhtx.OEGIX mxcoqhury.KULHJ
bhjfosuxn.FDSWO coyrbwtzm.XBLVO bnmrdgjkl.PQHBR xoyidqwtu.GYUTO
dbjcwusvr.MDWSI yoirbfwsx.DLVMO qbrohyizt.JVTBG icodyjglx.PZYGS
ncmhjbkzq.JERHO xbryoptyw.YKBMU cyujawlem.GWPSI mcbqrptoz.LBEQA
rcdbjswtx.AMGXW xiocytruz.XOTJI mhbdjvwkx.WPFZJ bcriygfzu.CYQSG
 `);
 // reach, height (in actor widths), torso angle, size, forelimb, time weight
 const poses={
  a:[.59,.37,17,.94,-.75,10], // airborne crest
  b:[-.15,.045,-23,1.04,1.23,15], // pull behind shoulder
  c:[-.05,-.142,-9,.81,.84,13], // coil
  d:[-.24,-.016,-13,.96,-.66,11], // withdraw
  e:[.13,-.057,20,.96,-.92,7], // feint
  f:[.62,-.12,16,.86,.41,9], // sweep under
  g:[.71,.025,12,1,-.27,6], // burst
  h:[.04,.26,-12,1.05,.74,15], // lift
  i:[-.09,.16,5,.96,-.35,13], // hover
  j:[.36,.34,-24,.92,1.19,12], // launch
  k:[.92,-.139,21,1.13,-1.24,7], // ground break
  l:[1,.01,21,1.05,-.78,8], // extend
  m:[-.012,-.067,6,1.07,-.23,14], // brace
  n:[.07,-.112,-18,.94,-1.04,11], // gather below
  o:[.19,.06,-29,.96,1.38,14], // wind around
  p:[.86,.094,7,1.075,-1.28,5], // thrust
  q:[-.025,.1,-3,1.14,.34,18], // focus
  r:[-.045,.042,-16,1.03,1.06,12], // draw
  s:[.39,.17,34,.9,-1.32,11], // pivot
  t:[.34,.102,18,1.12,-1.01,7], // loose
  u:[.84,.226,-12,1.06,1.12,8], // rising cut
  v:[.96,-.04,29,.99,-.87,7], // dive
  w:[1.13,.17,3,.9,-.67,6], // pass
  x:[-.2,.224,13,.89,1.16,12], // backflip
  y:[.13,.177,-8,1.12,1.35,12], // wings
  z:[.023,.073,3,1.18,-1.33,9] // radiate
 };
 function conduct(score,A,B,rect,side,cast,self,count){
  const keys=score.steps,contact=keys.length-3;
  const distance=B.x-A.x,room=abs(distance),size=A.s;
  const cap=side>0||self?1:min(1,.99*B.s/max(1,size)+.23),gap=.414*(size*cap+B.s);
  const reach=max(0,room-gap),strike=poses[keys[contact]][0];
  const close=!cast&&!self&&strike>=.55;
  const forward=close?reach:min(reach*(cast?.12:.23),size*.56);
  const rise=min(size,rect.height*.68,A.y*1.45),seq=[pose(0)],wrist=[pose(0)];
  const beats=min(3,max(0,count-1)),relax=.445+beats*.075;
  const push=(key,offset,strength=1)=>{
   const [dx,h,turn,k,arm]=poses[key],edge=dx<0?size:forward;
   const f=offset<=.445?offset/.445:1-(offset-.445)/.555;
   // Lift from the back foot. Don't cross the arena and snap back for
   // each accent. Follow-through carries the weight through the impact.
   const landing=offset>.445&&offset<=relax;
   const takeoff=clamp(offset/.445);
   let step=dx*edge*strength;
   if(close){
    const peak=forward*min(1.045,strike);
    if(offset<.445){
     const q=takeoff*takeoff;
     step=peak*q*q*.57+min(size*.35,max(-size*.22,step))*(1-q)
    }else if(offset===.445||landing){
     step=peak-(strength<1?size*.105:0)
    }else{
     const q=(offset-relax)/(1-relax);
     step=peak*(1-q*q*(3-2*q))+max(-size*.12,min(size*.12,step))
    }
   }
   const x=max(-A.x+size*.34,min(rect.width-A.x-size*.34,step*side));
   const head=min(rect.height*.485,size*.48*k),foot=min(rect.height*.46,size*.44*k);
   const y=max(-A.y+head,min(rect.height-A.y-foot,(close?clamp(step/max(1,forward))*(B.y-A.y):0)-rise*h*(cast?1.15:1)*strength));
   seq.push(pose(offset,x,y,side*turn*strength*(cast?.82:1),mix(1,k,strength)*mix(1,cap,f)));
   wrist.push(pose(offset,0,0,arm*strength))
  };
  let units=0;
  for(let i=0;i<=contact;i++)units+=poses[keys[i]][5];
  for(let i=0,passed=0;i<=contact;i++){
   const key=keys[i];passed+=poses[key][5];
   push(key,i===contact?.445:.445*passed/units)
  }
  for(let j=0;j<beats;j++){
   const start=.445+.075*j;
   push(keys[contact-j-1]||keys[1],start+.034,.84);
   push(keys[contact],start+.075)
  }
  const catchPose=keys[contact+1],returnPose=keys[contact+2];
  const tail=(1-relax)/(poses[catchPose][5]+poses[returnPose][5]+10);
  push(catchPose,relax+poses[catchPose][5]*tail,.78);
  push(returnPose,1-tail*10,.56);
  seq.push(pose(1));wrist.push(pose(1));
  // Let the authored hold and release decide the tempo, including multihits.
  const duration=max(556,min(836,382+units*3+poses[keys[contact]][5]*4+beats*31+(cast?41:0)));
  return {seq,wrist,close,beats,duration}
 }
 // 24 coasts each have a plate of 16. Groups of six elites per coast share
 // nine other sheets. Chart, gallery, replay and battle use the same index.
 function plate(id){
  const n=id-241,sea=Math.floor(n/22),slot=n%22,t=sea*6+slot-16;
  return slot<16?{atlas:sea,cell:slot}:{atlas:24+Math.floor(t/16),cell:t%16}
 }
 const marked=`
C41401378 S47401052 O48251154 W45321246 S43490686 F46320431 J45554316 E42430334 W47260654 I42351752 A47291638 P43322282 B48400968 N47361443 L55351060 T47441252
B42400266 V45240742 N52370852 H47421854 L45271140 M41350781 J49388323 V46440951 N44441773 I45320851 A47391562 P54311023 K37413276 B47430658 L44331074 T43341249
S45350660 M43410759 L48381032 b36262073 B44220665 V45311850 G48350642 E48301767 T46451068 I41371628 A47341062 N47280847 P46310754 Y42321935 L47401546 L48361753
C48490778 N47471033 M57470865 N47341186 B53220450 H58421468 J55555718 E43480923 R53481473 I42370677 P47450458 L47410783 C48411765 N45340742 L51250932 E49361374
M42350961 H48372119 N43441468 E45312520 I47230924 H43311853 J46320564 E46310827 C47440668 G43401145 A47311362 P44350871 B45270748 W47381012 O48441168 T45241838
M44330649 H48372777 b42241144 N43410761 Z42301047 T41371152 J44380965 E47360541 K45311754 I47360948 A45341361 P45300857 B45330728 V49262564 L45391668 T47390519
M46411436 O51353212 L49321525 W47440742 X47391148 E46491754 J41341456 E47294321 R48351326 G53310654 A47311858 N46300952 S40450775 F45371123 L45321031 E44450547
E49311773 H53401038 M43360681 E45311163 R50271625 N43230814 J44330973 Y48401229 B47381756 I43340870 A47320944 S47460881 B43270445 O43331788 L43411462 E44361343
F43370960 L45320953 U47380643 K41310545 b43391669 H50424673 J49321645 I43321751 N42310863 B45320745 A44291673 X53342068 P47210557 V46351740 L46341659 K47451728
L45340761 C46430672 L44201147 G50440944 N42390874 L45381858 J43311679 I44320868 R45410937 G45270646 A51311912 V43361432 B45480736 W45450759 L38351727 T42331147
M47440528 T47400961 N39210442 B47201136 Z45301050 N46431037 J44331417 E46320629 R51290949 I45340849 A43281066 M44230468 B42360943 Y45320932 L43390745 P43281041
H48311836 F42301442 W45440521 K46320941 N43330977 E48430847 J49302461 E45290957 K47470853 V47341634 A45321562 S44410739 K43371216 N47400633 L47391038 G49372025
F43380963 F43310826 L44270645 Z48350862 M44371816 A42391781 J48331155 E52300847 W44371129 I45390943 A45291054 P44310466 B43321252 F45230763 L45301056 T43361044
C39341182 S47370835 N41400746 J41310941 G43371148 $47271626 J49371655 S44450866 N44241421 R43340726 A45331571 P43320758 B46430653 Y44341038 L45356641 T47310927
L46370944 G46420946 H47271354 S43480677 S46490587 B44390937 J43351769 E45350663 H47371861 I46400868 A47300859 C40311052 B40340648 G46300661 L45411370 T44230849
F47300534 b41341358 K47350839 O43311567 N44440659 J45421227 M47370819 E47321460 D44420764 I45340555 A51260962 W42331039 B47321025 G45450554 L46341282 T43230649
N47330762 G45460746 N43440651 O47353852 P48311626 C46421379 J51312374 E47300845 R53322055 I44351263 A47291271 P46311147 B44361244 G42330736 L43480556 T49323369
V48410841 G48350828 O41371242 Y47480846 N48401242 F45340446 J47360941 E43260848 S47350437 G44291213 A43321461 C41440676 B47330646 W43380945 L47241565 T46370918
S49390682 S53380833 K45350747 W47300621 N47340544 M46410742 S47341593 E44380563 H47311045 G43310957 A44341058 M52378408 S47300782 S46331032 L43281258 G44270641
N46360961 P47420572 L49432857 G47300773 W43400525 N42400748 J43321259 B46300738 R43351864 I47410689 G42311342 P45330682 F47321746 W43421045 L44341516 T44310637
F47320963 N46310648 W51241179 T43350664 C48431066 N43310555 J47313662 E47310537 N43370674 I41300934 A48321360 P45340669 B40391132 F42330745 L47302222 T45400751
B46301136 N45290744 K44310643 P46300724 F45320658 N44320866 J46301261 E45351053 R42301732 P45380616 A45320544 C44320679 B43420636 N45330641 L42321358 T46290757
P46310451 Z41300435 O47310747 C44350665 B45340554 M46300632 J48327632 E43310647 N44320745 I43331736 A45341062 P40320631 B43370952 W46420828 L43364246 T44380544
H47321054 L47332911 W43420642 Z45300849 X45361239 N44320853 J47302352 E43320841 W44310743 I42340649 A47291252 P43360766 B46311449 F47350858 L43371462 T43350656
A52401679 M45401018 O40313322 B48310737 Z42380828 P52301222 Z46420925 T43350835 O39331116 B47320743 R43311441 G45321331 L47350847 J44311269 L42340844 B44300941
L42360967 $47281026 H47451963 A43200663 L50392122 B43241125 G43290635 N42350631 I46341631 I45310929 X48321447 B44350433 E44300633 N43250457 J43491215 M46360646
H46362257 B45341036 T43341162 Z46301237 L45301648 J43301457 O44310942 B43300731 F43270726 N43331334 E45393677 J47341047 O44280758 B45360535 E46370831 J44270654
P44310532 Y42331148 I45311239 B42340633 X44301039 b46320863 L43341514 M45301257 O43391720 B44320331 N43300839 L45360929 P42300724 A44432182 E41320524 P43260945
N46340841 P43310832 K47381025 K49361135 R44341625 B45310627 G43411252 K49360653 A51440962 F47311529 H47391234 B45320836 W43330733 F43401889 S44370424 $47341862
K44311151 B45330639 P45300623 G46341664 M47351218 H48321375 M44311835 B44320533 L46381071 P46320833 R40311211 b39310736 E44331217 B44310731 V45330634 O45310932
C47340529 J43321066 O47332362 B43340637 N49350659 R44281624 V43330848 H44340763 O45291919 B44320742 A42300834 O43381336 S46300981 M47330678 O43321038 B43300639
S45330686 S45300767 H45322349 M45312378 J48352163 B47302024 G46440618 O45231721 P45480542 T46300828 P46381054 B43330531 I46421418 P43350526 Z47310518 K42360931
O47321241 B42320835 K44321033 K48321837 P44340543 C45301563 T47330556 P43320814 Z46260927 F44320828 P45380621 J46351458 O45371927 B44300334 L44375065 P43320533`.trim().split(/\s+/);
 // Separate forward-kinematic poses for the invocation, then two ink gestures.
 // 0..240 in catalogue order, then one line per sea (16 creatures & 6 chiefs).
 const rituals=`
mnbkCQ rdoySY cyazGO qhbkAF enfsMT cnhiKY gyxtVW bmdzHR yqotLJ nihwLZ roytVI mrnkRN
miczQT robpBG nhbkLH qmbzPH dncrNI rhyjIW yqotIG cohkZH qmykTL yxjiFG ciztTN noqvNZ
cjurDM xyoqOE byotOO qmbkRH ricuER ihypEG rqyzOX dmbzJE youhGV qrihXY ohfwSK mrhzQH
ijvfGL ncfpNL ryzkLY cbrkHQ hqyzQF hritFB nqiuDZ ombkAP dnvyNC bqitKU rohtUK mqrzHK
coazZR ijytGT oxhzLO mrbkRQ hjquIG qoiwTZ myazOF qnhkEJ ryizXV ixwlGL nimzHA xoytKZ
qnizQX mhyfFH rhyiYF cgswPS roxzDF nnylTK mrupPT hiqtVT dmykJT dgbvWR jbhoYK qczlOL
yotxLG bprvSL mqyzOX ndckCL cmfpHN iyosDR mrhkXA yajtGR xjtiIG hcijJL nmfkIH rqyzIJ
nhjzIW mncgTZ hyurTG qbrsNT rxyhTJ cohzUZ hyjtOG mriyKO ciswQF ybqtLO crwhZN nmicEZ
nduzET bgyzER bmnkNH hrozJE qyozXI ihvwGW crutPK qoytVU xhziGV uivrLG dcujLZ rysoLD
nhokLH mlfzRL bmqhKX dgnlPC qnztQF mqhuKA rojzFO cngwUK dxguWF brhzUK rihkKU xbzyYO
bmzkFR ioypFD nqytLF fcizTY qbrkHM hyxoGA rmcwAP rjyiIF hxitWF mcdyAF ngyrTK drnfCQ
riwvMS hyotYZ mcorOJ iohwGW mrixOK rciwDJ bqhkRN mrhoYG tfubPS bnphPL hoykLJ jyfpBG
qzpkJH ncruQS dbfsMD dmvwHR icywLO qrhtHK chyoYO mnqiTJ bhyzJO cxwoJU jofyVG rozyYB
xyitGY qkrtKH riqzUX yixzGV dqfwNF ngrlCZ dgujPL nvgtQT cmhrNT hiwvWG nqkcCL rmitFJ
mrfzRQ ibyqKU ybjuGW hyqoXD jhutKV mrhgAH xfyiFT oqwiXV qbokPH roisVY uoyzZO iqryXK
yovtSM nbfzMS mbqpKP hyisWT cnmkNS qrbvMH roywSQ iuftPS biutSO rdysSM ydcwIG yoqtJI
ndrjFP yqihJL cfwvIN jhboWG ncgfQF iqnzJL horyIO mrhzEH cnvzCL rdhnNL imgzFL cyhiTZ
ijuoWL rbpgPQ myhpBP zchyVT niqzLO rdorZJ ybgfKU nrhiTI dykpNH hroaYB dmfjNK qnyiYV
rbzsVK cmhkHP yoqzKX yhotVP cnyzTF dqrfDM ngvyNI mxzrHZ yihkJO ncrwZF bmrlPA mcizHF
qyuqZF irogFX yqorLO xjhiGW mjloQL qrzyUO duihIN hzrqXK orbhUO bvxsJP oqyzRO myxzZY
yrixOX
rnckUF yhioFY joqtOK bnizAQ hmpwKF ryohFP hobhFJ bcwpEG xmjyWF nixtIU qhydOH yxbiAJ byplBX oixjXF yrqtJL yxvzFT cmriAF fcbzQS rqymFH mgbzHP eywkRF iyoxAQ
dcbpMT hbyxVK mwkfRN myqzHP qroiLT rbogTM nqiuTJ yxawGP omnrNL bdufIG hyqxAV rmcgPV oylpBI qgyrXT cdhvLJ jysoGT nkxyUF rhgtPK mnyjWT qmfzHQ brekJT ozyxYG
royvSL jxybDG niqwLO yjiuGB hqfzJL cbwjLV yxptGI hyksEL byofJU rqoiIK yqrxAJ iuftXS biykLP sxryYV oytpLC hmqzLO rchvJU qorxXP flziLV yegbFR qovwXL yjoxGH
mzigCU dcfvHN oystML ncbrAQ bretKB mcbhJR hmutJZ nclwEN rgyoLH mbyvIM jqopAB chopLP fiwoCQ xnybWH hspyAD qmryLX bmphCE hgbzHZ njyzRU brqkQL gyuvLZ yjorHR
irejMF rcmkIH ciyfNF yqjuWI qbhzIZ rmjiIG mhztCJ phzxEW bgdnQY hfxvFQ ryohAX xbylPG bhiqIX iyhkWG ciuvJL rqyiTF qhxyIW ndozUQ ixqmFH bfydXP hqtyIM miqoIF
chbtTR qmckJP uizxGT cfyhNZ rdhuTZ hrypTK hmqyJO xmuvQE jylfYU hnsyIF qixmAJ inrfPB rigtBU cyrhTN xiulLJ qoybZF mnjuTY rczpUC yxotET nbjhZH yijwGT mruvZN
nbwrMW rqoyOR byxhOK yuqfWG cqhtVP icrgMQ yhnkJD hrvzEO yoxsKY yuxwGI hybzAO xgvpNQ cyijDL yxvqFO hriqLO oyuzEG iqxzMU ynhzHQ rhyuOP rcxkOX jmzyOF hyvzYK
yipwGA qmorER nefvMA dczlNE ryoxUE ngrwER hbywGJ ymjfEP rqypBU cihvQI myrzAH inwyMV jupqBG ohunXO dqovJL ibupET cmgzET yhxtBR hmvqRO nmohJU oqzeJH hiyzEZ
oxgwKS riyzXR jxawUG rhijPK xvioGV cmhyXI rqhtAJ xyniFX hsyuKY rqbfKI hyroAO cyakMX qhrtUB yjvxVM nyoqJL xypfKU rohbUM ijykBX mjzoKI ymchXQ yzhxVK ibzyYD
ywjxLG ngpfML rqhuLO vxjtLG cmizNL rohkLL ryctJG icgpIE qmyhKR hcjiGL xnumAO rbtwVO oqbpBL rjgoXF mbrzLH hqsyTL dmwjLY ruykHM osriLI gbywGV yovrFD jxyzLR
bgdkMQ xhroKT yqzoQU rboiFB iclhZA nyshKW hmbuJE yqxfET noqzNA rbqtIB xoyrAO bmhrPH bsyvPB ixufFX fyjrJL qhtwTB mhytQV inukPA cyiqFK nmygNZ ibwyHF xroyUF
nbylKH cipuNG ixujWK cqrbPK joxkQU oyrgFK hmziJB qotjGS rvyqYK yovxIV hbntAK mfrwPK rgbtUX nyfwFX rijvLH hxugGT ymxzUI qbdyUK niyhHX qymkFP rhvyXU yiozKY
cbmkFR yijrWF mhqgLB fnyoTZ hwovQM gxytGW rbhzAJ xquyFI myhjWR qnhyIG crbzAH jhipXP bthyBF oysuFG cjitLH qjizTG hmazWP dcoxKI rcizOH iqykSA ybwtFH mozyFP
ndclCT rbwvMS oihiNZ mqchAJ hjojGV rbopKU himqJO dgljEM yroyNW inugFG mqthAB cbspQP bhmqBC cyioVX hjoyLZ nrltTJ hbxzWM yriuSZ ncyqDU nhszQP vbqzMO rqyzZK
mrhpLB xjuySG qhmsOH drwcPS hbfjMS cmjlWP rqhwJH mvygEP mcybHN yufjIS bmgqAK cnhuZS rbopBP jlywWG royqLL xhopTJ gmkzQH nirmHN myoxOK rhktMH ohwtPS yrbhJR
nqyjXF xjyvYG rqotYB znrhUY ndgfNW myqtJL yhfrJD xqjuGY xixoUD mhyzUF cmitAJ boiyPB rhyfBU ixygWV yrhjLO rmozTY cmrhUL royiBP cmzyOH bptzJQ hytxKY qyioGV
rnygUZ yjxgWQ cfbkNU bmyrHQ ynjwPS chgpCZ xotyZJ jvruWG mywkQN rcbhIU nryoAM oyhkCP ofybBK yxyuFG chymLO cnrfTX cohuGW qmrxZN hnipFK mcwjQA iqyhFU njoyQZ
ybgwVD hguxWR rqjyOU yixwPX mytpFG rjoyFL yqhuJR xgijGE nmklPF iqyxIG qjhwAY nbwfUM boipBY yvxfWV hqoxJL rywbTF hrixMV cnmyGB yqkuOK qgiuPH oxjrFZ yiuhXV
orjtSM qchgMP yroxPK ijhwWG ncvrNZ hmscMQ rmwhJQ yisjEP qrmyHK xbozIG nyhqAH ocyvSP rwvpBQ cjuwMG oqotJL xigjTG nbjrMS yomsGK nizyPO yrufPM roxsSQ ihoyMK
jclyIF gbmtPF ytqmJL dvfwIQ rjxhWG cixlNI myrjJL hqgpBE yroxKU nbwsIF yvhlAG qmdvPK ogyrXB xincFG hnupLN byiqTH gkhtIG nhryEJ yqxfOI cmgiAQ irybGF xbzoZI
yqfiUL ocnhZG yujwGW hroaTI ndsfCQ chulNF hjybFJ xopjEP igozWF rhnwIQ mftrAC nwjuPK oluxBY yjgsFZ rqykLO cmhwTF oiyiWV nmywPX rbmiOF qjgkLH hqoyLJ ihuzRF
byfkUB cmuwNK ruyjYJ hcnwPQ yrfwKT qnsmTH hrixJM whrvGE irpoKU jnsyIM ryhbAK bctfPS ruktBY ycluFG yqhjLK cmutTN yjotKR hqvuBX oqwyXG mrgvUH ryoxYK ijtzPV
qhtyJF nuyfZF cnklTL ojosDM cmfzFN cthuZK iyzgJO xqnyZE yqrtKT cqhiIW byqvAF cnsiPV hfopBT rjovFZ jyqhLR nfrjTQ mnuyWO ndqiPF yqoyZH nrkmAZ riuwQF yxyrFX
xrojXK qnizJL yjwoWG cbnkQK iqrtPO jyfhNY mhzyJR xifhEL yoqpKU rngyIM rzhqAO ibwjPX oybrBK yrisFG jvylLG xfrqTO ihxwGW rqioPK yimhOH nrfoTZ mtyoRD qyozZO`.trim().split(/\s+/);
 // Tail or loose cloth: longitudinal pivot, height and span, read from each
 // painted silhouette at build time. No pixel readback in the animation loop.
 const hems=`
687222 717422 711922 712722 725822 716422 723022 668122 672322 698122 724122 718122 716422 696922 716322 713322
698122 668122 681922 688122 717822 716322 718122 698122 726022 712822 728122 723722 697022 661922 693222 691922
668122 697422 714022 691922 711922 727322 723122 717022 694122 722222 732322 711922 698122 711922 722022 718122
697822 722722 717822 718122 713422 687022 721922 717822 718122 728022 718122 717822 673922 715022 735622 688122
725822 722622 718122 716122 726822 728122 726322 691922 691922 685822 712722 715422 717022 673722 694722 681922
712022 678122 698122 698122 722622 717222 711922 716722 715022 718122 698122 696422 698122 724922 722222 691922
725819 711922 738022 727122 678122 712222 732922 728122 717822 641922 712422 711922 733922 727722 714922 718122
717022 688122 724222 723322 696022 718122 717422 691922 681919 697822 682722 712722 698122 712320 732722 723122
721919 727122 718122 717822 726222 668122 737922 691920 698122 713222 717822 688122 698122 648122 693222 712920
682122 716922 691922 717822 712822 723922 694622 724822 737522 675322 735722 688122 611922 724322 731922 722122
682222 714821 591922 716422 698122 722217 727422 728122 695822 648122 641922 691922 718122 728122 711922 724622
726422 712322 717422 723822 723422 727222 638122 541918 734722 697322 726222 721922 735622 717022 738122 727222
688122 696222 725822 718122 727822 696122 718122 728122 697422 725019 728022 713122 725322 668122 718122 723622
736322 726422 725222 718122 727422 698122 717822 725822 722122 728122 691922 726722 717022 717822 717222 697922
697122 698122 678122 717722 678122 728022 675722 728122 698122 717922 726722 717322 735922 723722 728122 692322
635822 718122 713422 712922 694222 718122 718122 727522 712822 691922 694022 698122 723222 711922 713422 711922
683122 698122 713022 688122 717822 716822 717922 715122 727422 698122 728122 722922 726422 716722 713622 728022
715722 715922 698122 737222 723322 711922 721922 727922 712122 718122 717722 718122 658122 711922 687922 696822
711922 723922 721922 717922 691922 721922 671922 727422 723322 711922 724322 723322 726022 692122 712322 698122
711922 695122 696022 691922 717822 696722 726022 661922 698122 718122 717922 694922 716022 691922 728122 695322
681922 727322 681922 718122 712322 661922 718122 711922 727422 717122 717322 712822 727020 718122 698122 726522
715422 726922 728122 727422 711922 716522 721922 728022 725922 696322 718122 726022 718122 717522 717322 688122
717722 691922 728122 717722 723022 698122 716322 722222 718122 728122 661922 692022 724222 661922 718122 726722
727922 717922 712022 716822 718122 688122 715722 728122 698122 712422 717722 714822 681922 718122 735322 718122
726422 668122 718122 725722 711922 692222 711922 723222 718122 712022 733722 711922 713922 697122 685322 711922
696822 651922 711922 677922 685722 717722 718122 711922 712322 718122 691922 712022 711922 688122 717322 723022
724122 718022 688122 681922 713222 691922 687122 724022 727922 681922 712922 711922 716322 716522 711922 691922
688122 712822 688122 717122 718122 717922 681922 711922 696922 713622 713922 691922 726922 711922 722922 698122
671922 726222 718122 691922 712422 726322 721922 717022 727822 717922 692922 713122 651922 726322 697422 683622
715822 697722 717822 718122 688122 686422 712922 692922 717222 723122 691922 714422 712622 681922 698122 661922
711922 716522 718122 717722 726922 714022 718122 716122 697522 716322 726522 711922 718122 691922 621922 712722
691922 725022 717222 726922 717722 718122 718122 721922 714222 712822 712122 681922 687222 718122 681922 736222
712311 727922 735822 712622 721922 718122 714622 717022 711922 698122 688122 728122 718122 711922 728122 697522
712422 698022 718122 717822 714722 696322 688122 717916 718122 711922 718122 697922 713722 717922 698122 712822
727222 693422 717522 711922 711922 678122 718122 681922 718022 712722 711922 722722 691922 697422 717822 711922
711922 668122 711922 681922 621922 711922 711922 718022 728122 722422 671922 718122 692222 718122 697822 725922
698122 717222 571922 728122 717322 697522 698122 727822 711922 698122 724922 718122 681922 691922 718122 698122
718122 688122 681922 686522 696022 691922 696522 685622 691922 687422 676022 697322 696722 734122 681922 691922
687922 712322 712022 726422 722822 711922 718122 716722 696122 717522 718122 718122 691922 712622 717522 734222
737222 713222 711922 698122 691922 717722 712022 711922 718122 691922 713922 698122 711922 717222 716122 696322
692122 718122 714022 718122 698122 691922 736822 726822 678122 717522 726122 723822 711922 737522 691922 698122
711922 713722 728122 682722 714222 694422 717022 688122 737722 725722 717222 711922 682422 698122 688122 712422
725722 692222 716522 722722 717922 717422 716422 712022 712722 718122 688122 713022 698122 728122 723922 628122
722222 698122 698122 688122 712922 726522 737222 713422 718122 718122 728122 727522 715322 718122 722822 723122
718122 727022 711922 727422 711922 722422 697522 718122 698122 726022 691922 718022 722622 725022 712622 717822
718122 718022 697222 691922 717422 716122 688122 688122 718122 715722 697922 727122 713222 713822 718122 724122
718122 712222 712222 728122 717922 723822 727422 716922 671922 718122 711922 714222 698119 687922 728122 717022
698122 698122 725722 718122 714322 698122 726522 727922 712222 698122 681922 711922 698122 713122 713022 724122
698122`.trim().split(/\s+/);
 function rig(i,spell=false){
  const d=S.foes[i],j=d.sigil?.art??i,slot=plate(i);
  const row=i>=241?marked[slot.atlas*16+slot.cell]:mounts[i],num=k=>+row.slice(k,k+2);
  const strike=foesById[i],call=rituals[i],hem=hems[i];
  const score=spell?{steps:call.slice(0,4)+strike.steps.slice(-2),ink:call.slice(4)+strike.ink.slice(0,3)}:strike;
  return {score,key:row[0],joint:[num(1),num(3)],tip:[num(5),num(7)],tail:[+hem.slice(0,2),+hem.slice(2,4),+hem.slice(4)],plate:j,id:i,ink:keel[d.area],slot:d.sigil?.slot,chief:d.rank==='首领'}
 }
 const {min,max,sin,cos,PI,abs}=Math,tau=PI*2,white='#fff9dc',shade='#112035';
 const clamp=t=>max(0,min(1,t)),mix=(a,b,t)=>a+(b-a)*t;
 const anim=()=>window.Motion136;
 const short=()=>!!anim()?.small(),throttle=()=>short()||anim()?.tier()<2||innerWidth<720||window.matchMedia?.('(pointer:coarse)').matches;
 const sheets=anim()?.surfaces(1);
 const arcane=[
  [/毒|蚀/,'T'],[/锚|溺|篡|焦|[a-x]/,'U'],[/冰|封/,'I'],[/蝶/,'b'],[/烧|血|饮/,'L'],
  [/断|散|摧|破|藏|裂|钝|刺|箭|剥|拆/,'Q'],[/银|税|掠|夺/,'$'],[/逆|迷|镜|耀|隐|判/,'X'],
  [/阻|惧|弱|噤|缄|迟|乱|锁|压|禁|耗|扰|怯|丧|寂|溃|埋|没/,'Y'],[/潮|浪|雨/,'F'],
  [/势|擂|响|放|逐|狼|猎|力|强|鼓/,'E'],[/星|炼/,'O'],[/援|阵/,'P'],
  [/疗|愈|泉|净|续|息/,'+'],[/甲|壳|磐|护|叠/,'H']
 ];
 const motifs=[
  [/poison|venom|sap|serum|graft|brew/,'T'],[/butterfly|dream|phantom|cocoon/,'b'],[/orbit|stars|meteor|detonate/,'O'],
  [/arrow|turret|pike|drone/,'B'],[/spark|bolt|storm|stun/,'E'],[/blood|fury|cinder|burned|rage|leech/,'L'],
  [/muster|soldier|rally|vanguard/,'P'],[/dice|cash|invest|payoff|coin/,'$'],[/flow|flood|foam|flip|surf/,'F'],
  [/heal|regen|treat|revive|repair/,'+'],[/mirror|echo|vanish/,'X'],[/bash|thorns|harden|plate|barrier/,'H'],
  [/shred|pierce|shatter|spike/,'Q'],[/seal|weak|sleep|slow/,'Y'],[/draw|seek|tuck|recall/,'K']
 ];
 const glyph=(table,s)=>table.find(([p])=>p.test(s))?.[1];
 // Every full-body portrait has a separate rest performance. An entry owns the
 // active actor's painted drawings, not an RAF or a timer for every character.
 // Markers encode gutter offsets, measured foot placement and trim scale.
// 天候只按场景时间绘制，绝不借用航图或战斗的随机源。
// 顺序对应二十四片海域和镜海外境。近物和远物分别按景深取尺度与速度。
 const skyways=[
  ['gull','spray','#ffeac4','#93edff'],['leaf','spray','#b4dd69','#c8fff6'],
  ['lantern','firework','#ff8452','#ffdd83'],['ash','ember','#ffbb51','#ff8164'],
  ['snow','gull','#e7fdff','#bee5ff'],['butterfly','star','#ffd9fa','#9beeff'],
  ['meteor','star','#ffdc89','#bdbdff'],['rain','spark','#c6edfa','#ffffc8'],
  ['maple','petal','#f35434','#ff9d9c'],['ember','ash','#ff6423','#ffd377'],
  ['bubble','shoal','#b4f9ff','#56e1ee'],['script','star','#fada80','#fff0ca'],
  ['spray','gull','#92fffe','#fff9de'],['gull','lantern','#ffedce','#ffb25f'],
  ['ash','maple','#f5b66e','#e26534'],['petal','butterfly','#fedbff','#cbb0ff'],
  ['wisp','gull','#b7f0ff','#c5d9cd'],['petal','lantern','#ffbab8','#ffda99'],
  ['leaf','maple','#ffdf79','#df893c'],['snow','lantern','#e7f2ff','#ffb466'],
  ['ember','meteor','#ffaf78','#ff752c'],['lantern','ash','#ff904c','#ffc262'],
  ['rain','bubble','#bce4ec','#bcfffc'],['star','meteor','#fff2b7','#cfdfed'],
  ['shard','star','#c9f8ff','#ffd989']
 ];
 function skyBrush(ground,old){
  const id=+ground.dataset.sky,deck=ground.querySelector('.windTea');
  if(!deck||!skyways[id]||short())return null;
  if(old?.id===id){
   if(deck!==old.el)deck.replaceWith(old.el);
   return old
  }
  const g=deck.getContext('2d',{alpha:true});if(!g)return null;
  const [one,two,primary,detail]=skyways[id];
  const dense=throttle(),W=deck.width=dense?672:1072,H=deck.height=dense?192:352;
  const cap=dense?12:21,motions=[];
  const unit=(dense?.69:1)*.95;
  for(let k=0;k<cap;k++){
   const u=((k+1)*.61803+id*.091)%1,d=((k+9)*.243+id*.017)%1,key=k%3===0?two:one;
   const large=['gull','shoal','meteor','firework','script','lantern','butterfly','spark'].includes(key);
   if(large&&motions.filter(v=>v.key===key).length>=(key==='firework'||key==='spark'?1:key==='gull'?4:3))continue;
   motions.push({key,u,d,phase:k*1.8+id*.2,size:unit*(.59+.66*d),color:k%3?primary:detail})
  }
  const mark=(x,y,r)=>{
   g.beginPath();g.moveTo(x-r*1.6,y);g.quadraticCurveTo(x,y,x,y-r*2.3);
   g.quadraticCurveTo(x,y,x+r*1.6,y);g.quadraticCurveTo(x,y,x,y+r*2.3);g.quadraticCurveTo(x,y,x-r*1.6,y);g.fill()
  };
  function draw(item,t){
   const {key,u,d,phase,size,color}=item;
   const rise=(u+t*(.047+.046*d))%1,f=sin(t*1.4+phase),h=cos(t*1.15+phase);
   const a=(.46+.36*d)*min(1,rise*8,(1-rise)*7);
   let x=(t*(.024+.035*d)+u+.18*d)%1,y=d*.54+.12;
   g.save();
   g.globalAlpha=a;g.fillStyle=g.strokeStyle=color;g.lineWidth=.85*unit;
   switch(key){
    case 'gull':{
     const v=(t*.037+u*.18)%1;
     g.translate(W*(1.07-1.16*v),H*(.22+d*.13+.08*sin(4*v)+.028*f));g.scale(size,size);
     const wing=sin(t*4.8+phase)*5;
     g.fillStyle=id===0||id===12||id===13?'#133041':color;
     g.beginPath();g.moveTo(-10,-wing);g.quadraticCurveTo(-6,-3-wing*.75,0,0);
     g.quadraticCurveTo(6,-4-wing*.75,10,-wing);g.quadraticCurveTo(5,-2-wing*.6,0,2);
     g.quadraticCurveTo(-5,-2-wing*.6,-10,-wing);g.fill();break
    }
    case 'shoal':{
     g.translate(W*(1.07-1.16*x),H*(.27+.07*d+.025*f));g.scale(size,size);
     g.rotate(.11*h);g.fillStyle='#08374a';
     const tail=2.3*sin(9*t+phase);g.beginPath();g.moveTo(3,0);g.quadraticCurveTo(0,-4,-7,0);
     g.quadraticCurveTo(0,4,3,.2);g.lineTo(7,tail+3);g.lineTo(7,tail-3);g.fill();break
    }
    case 'lantern':{
     g.translate(W*(.09+.8*d+.019*f),H*(.6-rise*.76));g.rotate(f*.13);g.scale(size,size);
     g.fillStyle='#ff6827';g.beginPath();g.ellipse(0,0,4.3,6,0,0,tau);g.fill();
     g.fillStyle='#ffdb84';g.fillRect(-2,-4,4,7);g.fillStyle='#572017';g.fillRect(-2,4,4,1.6);
     g.fillStyle=color;g.fillRect(-.5,5,1,3);break
    }
    case 'firework':{
     const p=(t*.35+u)%1;if(p>.74)break;
     g.globalAlpha=.95*(1-p/.74);g.translate(W*(.27+.4*sin(phase+Math.floor(t*.35+u))**2),H*.28);
     for(let n=0;n<17;n++){
      const angle=(n/17)*tau,len=H*.18*(1-(1-p)**3)*(n%2?.76:1);
      g.beginPath();g.moveTo(cos(angle)*len*.82,sin(angle)*len*.82+p*p*H*.095);
      g.lineTo(cos(angle)*len,sin(angle)*len+p*p*H*.12);g.stroke()
     }break
    }
    case 'rain':{
     const p=(t*(.69+.34*d)+u)%1;
     g.translate((1.04-x)*W-p*48,p*H*.85);g.globalAlpha=.38*sin(p*PI);g.beginPath();g.moveTo(0,0);g.lineTo(-5,15);g.stroke();break
    }
    case 'meteor':{
     const p=(t*.16+u)%1;if(p>.22)break;
     g.translate((.95-d*.25-p*1.68)*W,p*H*2);
     g.globalAlpha=.71*sin(p/.22*PI);g.beginPath();g.moveTo(0,0);g.lineTo(57*size,-21*size);g.lineTo(.4,1.7);g.fill();mark(0,0,2.8*size);break
    }
    case 'spark':{
     const p=(t*.13+u)%1;if(p>.045)break;
     g.globalAlpha=.58*sin(p/.045*PI);
     g.translate(W*(.11+.65*((Math.floor(t*.13+u)*.432+d)%1)),0);g.beginPath();g.moveTo(0,0);g.lineTo(-15,H*.14);g.lineTo(-6,H*.13);g.lineTo(-28,H*.29);g.stroke();break
    }
    case 'bubble':case 'spray':{
     g.translate((d+.018*f)*W,(key==='spray'?.62-.18*rise:.77-.85*rise)*H);
     g.globalAlpha=a*.72;g.beginPath();g.arc(0,0,(key==='spray'?1.4:3.4)*size,0,tau);
     if(key==='spray')g.fill();else{g.stroke();g.fillRect(-1.3*size,-1.6*size,1.4*size,1.2*size)}break
    }
    case 'maple':case 'leaf':case 'petal':case 'script':{
     g.translate(W*(1.05-x*1.12),H*(rise-.11+.07*h));g.rotate(t*(1+d)+phase);g.scale(size*(.55+.44*h),size);
     g.beginPath();
     if(key==='leaf'){g.moveTo(-8,0);g.quadraticCurveTo(-2,-5,9,1);g.quadraticCurveTo(-2,1,-8,0)}
     if(key==='maple'){g.moveTo(-5,-3);g.lineTo(-1,-2);g.lineTo(0,-6);g.lineTo(2,-2);g.lineTo(5,-3);g.lineTo(4,1);g.lineTo(0,4);g.lineTo(-4,1)}
     if(key==='petal'){g.moveTo(-4,0);g.bezierCurveTo(2,-6,6,-1,3,0);g.bezierCurveTo(5,4,0,4,-4,0)}
     if(key==='script'){g.moveTo(-3,-7);g.lineTo(3,-7);g.lineTo(2,7);g.lineTo(-2,7)}
     g.fill();break
    }
    case 'butterfly':{
     g.translate(W*x,H*(.38+.11*f+.12*h));g.scale(size,size);g.rotate(.25*h);
     for(const side of [-1,1]){
      g.beginPath();g.ellipse(side*.9,0,2.2+2*cos(t*13+phase),5,side*.47,0,tau);g.fill()
     }break
    }
    default:{
     const glow=key==='star',heat=key==='ember'||key==='ash'||key==='wisp';
     g.translate(W*(d+.022*f),H*(glow?.14+.45*u+.019*h:.79-.81*rise));
     if(glow||key==='shard'){g.globalAlpha=.66*(.5+.5*f);mark(0,0,size*(glow?2.8:3.5))}
     else if(heat){g.globalAlpha=a*.91;g.rotate(f*.9);g.fillRect(-size,-size,size*1.6,size*(key==='ash'?2.2:3.6))}
    }
   }
   g.restore()
  }
  let then=0;
  return {id,el:deck,paint(now,scrub=false){
   const step=dense?66:44;
   if(now-then>=step||scrub&&now!==then){
    then=now;g.clearRect(0,0,W,H);
    for(const v of motions)draw(v,now*.001)
   }
   return max(14,step-now+then)
  }}
 }

 const breathing=(()=>{
  const unusual={},guides=["f4CAgICAgICAgICAgICAd4SJfYOJgYSGh4SDeYJ/foSBgoJ8h4R2eIN5fYN6g4N3iIN3eYV7f4WEhoWFiYWFjw==","gICAgICAgICAgICAgICAf4SAgIR/f4R/f4R9f4R+gYWAgoWAgoWAgIaBgoWBgoaBgIaBf4WCfoWAf4WAgIWAkg==","gICAgIB9gIB+gICAgICAfIFyf4F0hIF2iIF+foKEg4SGhYKMiYKNfIaOgYaMgIaIg4aCe4R+foR7gIR4f4R6kA==","gICAgICAgICAgICAgICAfYR+f4R9gYR8hoR9e4d+fIeAgIeAgYeCfIqBgIqBgYqEgIqBeYyBfot/gYuAgYuBkQ==","gICAgICAgICAgICAgICAgJR9gJSKgJSWf5SRgJOHf5N8f5N5fpN1gJR2gJV6gZR+gZSGgpOJgJOFgZOBgJN/mA==","gICAgICAgICAgICAgICAe4Z/gISDhISGh4SIhYWIgYSCgYSAgYR8gIR9gIR9foSAf4R/gISAgISAfoSAfYR/kQ==","gICAgICAgICAgICAgICAgY1+gY2AgY2EgY2GgY2FgY2FgI2Ff42Cfo2Afo1+e41+e41/foyAfox+gYx+gIx/mA==","gICAgICAgIB6gICAgICAc4aGeYaFgIaDhYZ/eIqEf4qGhop+jYp+gY1+g41+iI19jI19fY19f42Bf42DgI2DmA==","gH6AgICAgICAgICAgICAjoaBjYeEiYeDhIiCgoeDgoeFgod/folvfIhsfYhsfohsfohtfodvfod5foeFioeHjA==","gICAgICAgICAgICAgICAeoSAfYSAgIR/foSAfYaAf4aCgYaFgoaEgIeCgYeCgYeCgYeCf4Z+gYZ+gIZ/gIZ/kQ==","gICAgICAgICAgICAgICAgIGFgYKEgIF/f4F5fIB7fYB6f4F7f4CBfYJ+gIJ/gYKBgYJ/goGBgYGFgYGBgIGFjQ==","gICAgICAgICAgICAgICAfox/gIx/gIyAgYyDfY2FfIyEf42CgYyAfo2Dfo2GgY1/g41zgoxvgoxtgIyAhIyAkQ==","gICAgICAgICAgICAgICAeIR7e4R9fISHfYSYeoWNfYWDgYWBg4WAgISAgYSCg4SBgYR8gIWAf4V7gIV6goV7lA==","eYCAgICAgICAgICAgICAg45/fI5/f45/f46Cfo2EgI13go10go1tgY52fo6Hf46BgI6CgI2Df42Bg42Bgo1/iw==","gICAgICAgICAgICAgICAfoh7gIh8g4h8hIiAgomBgYmBgYmAgYmAf4iAf4iCfYiCfoiCfomCgYmBgIl/fol9lg==","gICAgICAgICAgICAgICAe4N9f4ODf4ORfYOTfoSDf4R+gYR5gYR4gYN3goR4gYN5g4N7hYKCg4SHgoKFfYKCjw==","foCAgICAgICAgICAgICAg4R+gYZ+fYaCfIaDfoaDe4aCfYZ3f4ZufoZ0foaDg4aEhIaKhIWBgYV/hIV/goV/iw==","gICAgICAgICAgICAgICAfoZ/foaAfoaBf4Z/gIZ/gIaAgYaAgYaAgYaBgYaDgYaGgYaFgoaEgoaBf4aAfoaAkw==","gICAgICAgICAgICAgICAhIN+hoSBhIJ/hoKChISAg4R/gYSAgYSAgISBgIaCgYSBg4SBg4SAhYSAhISAg4R/lQ==","gICAgICAgICAgICAgICAdod/eYaCf4aBhoeBeomBfoqBg4p/h4qBeI2BgI2AhI2Aho1/fI9+gI+Ag4+AhI9/mA==","gICAgICAgICAgICAgICAfYFzeoF6e4GBe4GGe4CHf4CBgIB+gIB3gIFvgYF/hYGLioGXh4CUhICFgoB8fIB0jA==","gICAgICAgICAgICAgICAfIZ+foZ+gIZ+gIZ+gIaAgIaAgIaAf4aAf4aAgIaAgYaAgYaAgYaAgYaAfIaAfIV/jg==","gICAgICAgICAgICAgICAf46AgI5/gI+BgI5/gI+AgI+AgY+AgI+AgY+BgI+AgI+Bf4+AgY+BgI+Af4+Af49/mA==","gICAgICAgICAgICAgICAgIaMfoaNfYaNfIZ4eoZ1eoZ0foZzgIZyf4dygYdzgod0hoeKioeIh4eIhYeJgIaIjQ==","gICAgICAgICAgICAgICAf4x/f4x/gY2Agox/gYx/gY2AgY2AgI1/gI6BgI6BgI2AgI2Af4x/f4yAfoyAf4yAlw==","gH+AgICAgICAgICAgICAgIZ/f4Z/f4Z/foaBfYaCgIaIgIaQgIaSgIaOgYaFgoaBgoZ8goZ+gIZ+gIZ/gIZ/iw==","gICAgICAgICAgICAgICAgId+gYd+god/gYd+gYd/gIeAf4eEgIeDf4eAf4eAf4eCgId/gImAgImBgYmBgImAkA==","f3JtgHuAgICAgICAgICAdZaAm4CjhZqNf5qAmICXgpiXfZh7o4ehg5mSgL2AvIa5gL+Y","gICAgICAgICAgICAgICAgKqAp4CpfqmYgJaAloGVfpSYgKGCpXengKCYeqyArIareqyY","fFpRgICAgICAgICAgG+JfJmAmYCTg6KYgbh7vH+7gbqVfc+C0n7XhdCYgM6A1IW7e9qJ","gICAgICAgICAgICAgICAdZJ+lYKcg5aYgZJ/ln+UhJKWfo1+j4aRgo6YgJ1+ooqagJ2Y","gICAgICAgICAgHuAgHiAfpV/mIaagZeNdpOBloCTgJSWgJx9moWdgJmQcZN/loORgZCT","cXJrgICAgHeFgICAgICAeYp9jYSMg4yUgZ6DoH+jfaKBe6qBq3+ug6yYgJx+m4CehZuN","gIB5gICAgICAgICAgICAfJZ+mYKihpiYdpt6mnqggZuYgKaAp36kgaqYgLN/t4C3g7iY","gIBkgICAgICAgG+AgHmAc5JzkYWTi5GYdpZ9koOaiZaYdLx6uIa+h7yFa7N+t4i4grWW","fIB+gICAgICAgICAgICAcI5nk4CWepGVdJx/moGfgpaYeJiCl3ybipmYgKCAsYmgf6SY","gG1UgHOAgICDgICAgICAcId+jY+JgoyTgJqAnXafhKGNeq6As4CwhLCYfaB/oYSqgaOA","e3x+gICAgICAgHaAgH2Ae4h8i4GLh4yRgKaAs4Kzf6KYgpmBmX+VfpmLgah/rIKcfqeT","eHFygICAgICAgICAgICAfoZ/iYGKhYeUfo98mYqVgp6QeJl+mYSfgpqSfqZ+mYKOgq2H","gICAgICAgICAgICAgICAe6x/roa2gayYgcOAwYDEesqYfLGAsYKpgLOYgK+Asne8gLSX","gIB6gIB6gICAgICAgICAgJd/m4CijpeYgJyAnXajjJ+YfrCAt4OogLWWgqV9tH64iqmY","gICAgICAgHyAgICAgICAfqCBmYCIgJeTgK2AvHnKgLWFf7l9u4bCgcGYfaiBqX+ogaiY","eIB7gICAgICAgICAgICAe6NxpYCngqiYfKWDo32hhKCYgZ1/p4agf5yYerh+yoi/gr6Y","gIBkgICAgICAgICAgHxzf4iBiXaRiIqUfpKCl36dhpuYgMKAyXrJg8mYc5F7mYiehY+E","gIB+gICAgICAgICAgICAeY1/kIKMgY2YgJyAnnmjgp6YfJd+loKTg5SYf5OBlH+agZWW","gHyAgICAgICAgICAgHWAgI2EkICUfI+YgYyBjHOPf46Ugox/jHyOgYyPgKeHqYCrf7GY","gICAgICAgICAgICAgICAgImAjX+NgIyYgJR/loCXgJSYgK+Cq4CufqqYfp6Cn4Gif52X","gXyAgICAgICAgICAgICAcXh+fXuDjnuLdIt9kIOXhImYeaWAqYCmhaiYdZd/nIicgZuY","gICAgICAgICAgICAgICAep99oYKif6CYgKN/oIWcgJ+Yg4x/jX+OgY6Vf56BooGlf6CY","gICAgICAgICAgICAgICAfZiDloWZfY2YfZuBmH+ZgZuYgJ2BoH2kgJ2YfayEp4Oifa2Y","gG1ugICAgICAgICAgICAepB+kIWSgpWWgKCApYCfgqOYf8d+wYHCgsqYfp+Dm4CjgJ6R","f2Z/gICAgICAgICAgICAg4p9jXuMhIiNgKSAonqihKWYgY9/j4GWfo+HgKGBpn6WgKuY","gIB+gICAgICAgICAgICAfId+hoKOg4WVgK2AqX6ugKqYe55+n4KghaGWf6p9rYmnga+Y","gICAgICAgICAgICAgICAgIZ+hYCEg4mYgaF/kIGFdJuYgZiCmH+YfpiYhLV8s3K0hLKY","gH18gICAgICAgICAgICAgIuEkICVgIuXe6OAo4Cdg6SYf5CAkICUipGUfJiDl4GQf5qS","gICAgICAgICAgICAgH2AfZl6m4WOg5uYgI+GlYCVfI6Wfq9+u4KxhbCYfKqCrYKgfq6R","gHl5gICAgICAgICAgICAfoOChX2MiISWeZl8m4ighJqYe66AroCygrGYep1+mYafgpmW","gHZ7gICAgICAgICAgICAfZ59n4Org6SYgKyAs3+6hrGYebCCsYKxfq+TgrR+u3u6g7iY","gHBogICAgH6AgH2AgICAf41+lIaZgZyYfZ19mYOTg5iTebJ8vonAhLGYf7h8v4G4hLqY","fIB3gICAgHyAgICAgICAfop+joKQiI2YfJeAmIGcgJqYfbGDuoXAe7uYf5uAnIKggJuV","f3togICAgH6AgICAgICAdZ98pIelhKGYeqN/pIOkgaaVf7SFtHqzgbOWfJx/nIabgZ2K","gGx6gICAgICAgICAgHyAf52BnH+jiZyYfpt/m4GdgZyYf6iBrYWkfqmPf7WDt4GffbeY","foCAgHKAgICAgICAgICAeJ1+oYSjgqGCfIx/joGMgY6QfpOEo4Gof5qYe6KDon+lgaCY","gIB+gH6AgICAgICAgICAfZCDg4qFfIuSgaODnn+efp+YfpV8lYKWgpaYg5d/j3+RgZqR","gHmAgICAgICAgHqAgICAf52Dp4GjfqSYe4V/iYGLg4iTf42BiouVfYuTe6t/sIPPfa6U","eXGAgICAgICAgH6AgH2AfpSBl4CZgJSXgKOCn4Caf6KXg6aEqXylfaeTf5SBj4SPfZKT","gH55gICAgICAgICAgICAfI+CloGff42Xgqx8roGpf6yXgJV8lYGWgJSVgoeCjXyMfo2P","fHVggICAgHuAgICAgHuAfox7lIKaiJCYfJl+l4eZgpmXgNB/zIDAg9WYdquEmYOWfa6C","gIB3gICAgICAgH+AgICAdYOBhHmBeIOMg5OBln6af5aYf6mBqn6wgqePg5R8koSLfZSL","gH6AgICAgICAgICAgICAf5qBnH6NgpiReJGBi4KRf42We450k3qLf5WNfK2BqX+Wg6iY","gICAgICAgICAgICAgICAfIaBh4KRf42Yf4mAjYCLgoyUf6p7sIOsgbeYgJCAkYeRfY6Y","gHZ4gICAgICAgICAgHWFgnd9eH6AhHeVe5qCmX+jgZmYgKB9poOegKSUepd/l4SZgZiJ","gHt9gH+AgICAgIB3gICAfZ2DnHyliJ2KfKCBn3+igp+Yd5l8mYSghZmVfKB8o4SrhaST","gH+AgICAgICAgICAgICAgZGCl3+SfJSVfouBjIGNf4uTfZOBkoGef5CYgaqAqYCnfKWY","foB3gICAgICAgICAgICAhYOBg3+HeoqVgpCAjYCIf5CNfqmBoYGkf6qWfYaEiIGOf42L","gICAgICAgICAgICAgHyAgZB/j3qUgY+YgbN/rna9hdWYf52CoX2jgaCYeL+CwoGwf7+P","gICAgICAgICAgICAgICAfYmCi36OiYuXgJKAmIKkgJ6YfJeBmoOgf5mSfsGCwIK2iMmY","gGRTgICAgICAgICAgIB/fpt+moaugpyYgcR9x3/HicOYd9OA04DahNKYe71/vIG/iLmO","gH+AgICAgICAgICAgH+Af5B9kIGUg5CYf6N+nIGXgqaYf5uBnICggJ2Yco5zkXCSdJGC","gHV+gICAgICAgICAgICAe598pYSthaKYfKV+poKggqWYfaF+p4aegp+Tfpt/nYGkgZuY","gICAgICAgICAgICAgH2Afoh4iIuSgoyYgZ6Cn32gf56Yg7F+t3+8gbKSe4yDj4OTfY2V","fmmAgICAgICAgICAgG6AeYqAkoCYhJKYfZSBl3+dgZaYc4l7kYiNhYuDe51/noeggaGP","f4CAgICAgICAgHGAgICAepuAnoKqgJqYfpOCkn6Yg5KXfrOCt4m0e7aYfZd+mHyYgJeY","f3+AgICAgICAgICAgICAeIZ5iIqHgYiTfph+nIKTgpiWg4t/iXmKgYqOgYV9hYKGf4SO","gIB0gICAgICAgH2AgICAgIKCgnqLgIaTfYOAgoCNhIKUfpCCkIKRfZSYf5OBnIaRfpSL","gICAgICAgICAgICAgICAf4eAiICOioiYgZaBmH+cf5iYgp1/nnudgZyYf4yAjICMhYyS","foCAgICAgICAgICAgICAfImDjIKOfo2YgaV8lYmTf6OVf4+Bj36NgpCUg5WAl3iYgJWY","gH2AgICAgICAgICAgICAfYeCiHSLhoaVfpyFpX6dgpeWeot8jHyPgIuPf5+Bm3+Zgp2Y","clZdgICAgICAgICAgICAfKV8oX+uiaKYgKx6r4C0iK2YfruBuoi+f7yOgat/pX2ogauI","gHyAgICAgICAgICAgICAfIB8hX2Eg4COf7aBtX66gbSYfp1+oIKjg5+YeJN/mYiTgZWW","gICAgICAgICAgICAgICAeYh9h4CHf4iYe5KAkoCSg5KYgYh9iYCLgImUfNOB1IHZf9SY","cn57gICBgICIgICAgICAgpF+k3qXhJKYgZiAnoC0fpiIfcKCw3+jgb2Yf6CBpH+jgaWY","gICAgICAgICAgICAgICDgoGHgniLfoCWgqSIpn6ifa+Yf56Bn4Wle6GYf5SDloGaf5eV","gICAgICAgICAgICAgICAfqh8pIKagqaYgJh/mYGVgJiYgZJ/k3+QgZKVf6SApYKlgKSY","gGpigICAgHyAgH2AgICAgZl7m3+ehJqYg8GBv3/De76YgMGAvYnCfsKYf7WAu4S/gLiY","eX6AgICAgICAgICAgICAf5B9kIGNh46Yf52ArIKkgKWYg5V9lX2Og5eSg5F/kX6NgZGT","gIB7gICAgICAgICAgICAgJ1+m4CigJuYgKB+ooKXgJ+YfqJ5pYaYgqWYhamCpH2RfqWT","gIB+gICAgICAgICAgICAeIR2hXyKgoiUgqCBoX+Pf6GTe6F+pIKghKWYfKp5oXeQf6aR","gH+AgICAgICAgICAgICAf4WAg4CLgoSMfJR/mYGagqOYf5R/kYaSgZiWe4uCi4mNfpGU","fICAgICAgICAgIB9gICAf5eAmoCbgJuYfqV1pnqphaKYcpV+lISYgpWTd5N8l4GXf5aY","gH2AgICAgIB/gICAgIB3fKV6p4SuhaSYgJeAmXyejZaXeqZ/pIOfgaSYdaB+pIKkgqGU","gIB1gICDgICCgICAgICAeYyCjX6Sh4yWf56Fn4CRgJyVgZt+mYGcf5iYf5KBl4GZf5SR","gGJGgICAgICAgICAgICAcZKAk4eSgJyYdLl8v4a+hLqYfMiAyIjLgMqYfa2AqomtgKqB","gICAgICEgICAgICAgHqAdZeAmICegpiYeJaApYCZgJeYfKGAoISRgJ2UfZ9/o4GfgqWI","gICAgICAgICAgHKAgICAepZ9m4qKg52XepyAnYCeiJ2YfJ99nIScg52DeJiEnn+XgZiY","gHqAgICAgH2AgICAgHWAeYZ/jYORgYiYepl+ooWWgpuYeJR9l4aZg5SVdKl+rISkgqqY","gHaAgICAgICAgICAgICAgJJ9lYCYgZKXgKl+p4SngKeYg5B+k4GXf5KPgZh/mXydgZiV","gG1rgICAgICAgICAgICAd4p+j4SQgpCVgKB/pIClhKKYfZyAnoWtgJSVfqt9qoKrhayT","gHt5gICAgICAgICAgICAe5GDlX2WgJOYeah/pISegayYfZqApofkgJqXf6d5qYSkgaSY","gHuAgICAgICAgICAgICAfpSAj4GSgI2WgJSAln6XgJGWg5J8loKYfpSTgLKAsICog62Y","emlngICAgICAgICAgICAe5eAlXuTgpaYfZt/nIGihJ6YebeAuYa6gLaYgbOIt3+4frSW","gH57gH2AgICAgICAgICAeYp+ioaKgomSgrOCuH26fryXf659rom6ga+Yf5mBnn+kgpeY","gICAgICAgICAgH2AgICAgIh9h4CMhImYgKmAqYGmgKqXgI2AjoCNg4yPgMSE0X7FgMiX","fYCAgICAgICAgICAgICAkYGBg3qGf3+Qe418lHeigJSYgJSBmICdfJWYfqWCroeifKuV","e315f3yAgICAgICAgICAfJ2CmXubgqGYgK5/s4C0g62Yf5t+oIGnhZ2YgKGCnnyfgKCY","fn6AgICAgICAgICAgHmAeYh/iISGgYaVgIx8kIGUgI2Wfqp/r4GqgqqYfp19pYOqgp+U","gHt6gICAgICAgHuAgHKAdJt7oIqThZ2Yf5p9moGUhpiWfat+soSrgqyXe6KAo4GYgKOW","gH+AgICAgICAgICAgICAgY5/kYGTfI+WfK2ArYStgK2YdaZ4p36ffKaYfKV9pXyifqSY","e3+AgICAgICAgICAgICAfpCAkoaQgJCUgZh8mYWQf5iSe6qAq4GrgKqYgaKBoXyZf6OY","fXyAgICAgICAgICAgICAfYWDhG+HhISUe41/joGPgo6SepV/joWRgY6TfpaCmn6ahZeY","gH98gICAgICAgHyAgICAf4+Bj4WQfo+YgaOBpX+mfqOYgK6Cr3+vgLGJdqWAp4CpgamY","gX2AgICAgICAgICAgICAe4eBhn+CgXiOgLmAvXu/hLqYgJGAkX6RhpCSgLOAtHmggrKY","gHd5gHqAgICAgICAgHyAf4qAh4OIgIiRfJ2Dmn+UgZyYgKB7l4CZgqCVd6qFtYOwfbKX","gIB9gICAgICAgICAgICAfIN/hYKFgYSXgZB/kXyUgo+Wf5GBlH+UgZWYfYaBh4OGf4WL","gICAgICAgH6AgICAgICAd4tzjICJeouSfJN+mIKUgo6YgY5+jYCNgI6QeYl+ioOMgoqR","f3iAgICAgICAgICAgICAgIeBiICMgIeVfomFi3yOgoqSf5J+lYGVhpOVgJCAk3uPgY+T","gH2AgICAgICAgICAgICAfZqAmoCghJeYepyAn4CQhJ2YfJx+moKihJiYgIyDi4COfo2U","gH5/gICAgICAgICAgICAgZGAoHmhgJ2YgZZ6mH+jhZiYgpaAnH6egJmYgI2CjX+PgI2U","gICAgICAgICAgICAgICAfXuCgH+KgYWSeIOBhICIgIWVf5Z/j4GiipuYfq6Bq4C9gKqR","gH55gICAgICAgICAgHyAgImAjXyZiYiYfZOAk4KagJOYeZGAloiYgJSYe4aBjISPf46P","gHBqgICAgICAgICAgHGAfpaCkoKWfpuYgKmAuIC3gKmYg7R/uoG/frqYgraCtH62erZ7","gHx5gICAgICAgICAgICAgIaAiH+LgomUf4d+iIGMgoiUgJGDkn+XgJKUfZSAlIOXgJSR","gHt6gICAgICAgICAgICAdot3jXmQfo2Xf5N+koGchZKYfJl+moGefJuYfYeBh3+JfoaL","gICAgICAgICAgICAd4CAgJl7l4KagJeYfJd/lYGMhJiTfZh7l4WRg5eYf5+FnX6bgZ2M","e4CAgICAgICAgIB/gHyAgp1+nXqjg56Yf4iBin+RgY2ReoeAh4CJgYaRe4mAjYCIgomU","gH6AgH+AgICAgG6AgICAgI9/lYCaho+UfYp9iYOLg4iSfaKDnXqdfaCGgIh8iICLgYiQ","foB2gICAgICAgICAgIB5gol+iHqMgomThp6An4CUf6KUgZ+AnXOjgJ6YgKF5ooCVhJ6K","eoCAgICAgICAgICAgICAf4eBhoSGf4aUeYZ9g3uJf4qQgJiAl3+Vh5aYgI2CjH6QgI2V","gIBzgICAgICAgICAgH+Af4+Al4STgJmYgJV/noCug5qYf52BoX+XgZ+YgYyEjH6Of4+K","gH+AgICAgICAgICAgICAf5uDnYCfgJuYgZSAk36ZgJaYgYyCjn2Wf4yXgKSCqHajgKWL","gH6AgICAgICAgHuAgICAfY6AjoWPgI6XfImDi4GMf4yVeJOAlIGTgJKLgaiCmX2Vf6SY","gIB9gICAgICAgICAgICAgZF6loCWgJOQepGBkIORf4+VgI2DkH2RgIyYgImAiIKKeIqO","eYCAgICAgICAgICAgICAfI1/jYSTgY2YgYmAjH+RgI6Pe5x4nnmfe5uYhI98kYCOgJCY","f4B+gICAgICAgICAgICAent9foOFg4WSfoh8iYeJgomPfpOAk4GWgJSYfZ+CnoOkfp+Y","gHeAgICAgICAgICAgICAe3p/fIGDgn2Mfo+CkXqShpCYgJx/nICkg6CYeY+AkoGUgJSW","gICAgICAgICAgICAgICAgpZ9k3+VgZaYf5GCkoGRfJKYgJR9lICXgZOYgqiGrnm1fqSY","fnd7gICAgICAgICAgICAeJF4k36WfZSYfJiCmX6bgpqYfKCAnYSdgJ2Uf5iBmYGae5mW","gICAgICAgICAgICAgH+AgqB+pH6khaGYhZ9+oXaQgqGYgLSBt320gLWYf5SCloGYf5aY","gICAgICAgICAgH2AgHiAe6CAmYCbhpuYeZJ7koWTh5OYe6OBpYWmf6KYf6SEpHyngaWB","f315gICAgICAgHqAgHyAe4F9goWMg4OTfouEiXuQgoqSeot/iYGJgYuJgJ2Bn4CafqCT","f4CAgICAgHiAgICAgICAe5B9lISQg5CYe5OAkoCShJKQfot9jIKLg4qSeoZ+iIKKfomT","gICAgICAgICAgICAgICAfJx+n4KUgp6YgZ1/noCggJ2YgKKApIOlf6OWfaOAnISmgJ2Y","gHyAgICAgH+AgICAgICAho9/joCQgI+Wf6GDn4CkgJ2WgJmDmoCbfZeXe5WBlYCQgJWX","gH6AgICAgICAgICAgICAfId3i3qQf4yUfpZ/lIOUgZOYfKGAooGngKqYeZGAkYSPgI+V","gISAgICAgICAgICAgICAe358goWBhICTe4yAkImAgIuKfJaCkoKPfpKYgI5/kYCLg5GV","gH+AgICAgICGgICAgICAeoyGjIGOf4yWgoyFjX6MfYyOfouBiIeKf4qPf4uBin2Nho2T","gICAgICAgICAgICAgHeAeIZ2iHiNe4mSfKJ+ooOwgpuYeZeBmoCkgJiYgJuAmYqefZqP","gIB/gICAgICAgICAgICAfX5+gYKDgoGOgIuAioSIf4uQe5SClH+TgZSYfYh/iIKJgYiS","gHZZgICAgICAgICAgIB3fod+hoKOiIaQepR/lISZgZeYeK+Cr3+xga6YeYqBh3+RhI97","bXJlgICAgICAgICAgICAgJt9noWfgJqYg518qH2shpyXga59rH+ohrKXgpGBlH6df56H","gHp7gICAgICAgICAgICAeZJ+j4SLgJKYf6J/oYakgaOYgJR9l4CZhZSUgI9/kIGWgI+T","gICAgICAgICAgICAgICAdYF9gYOGjICNf6qBoX2UhJiYepF7koWRiJOYfpB6koSVgo6Y","gGZegHyAgH6AgICAgICAd59+qYOlgqSTd7mAvoCzgr2UebZ8vIS9hbuYc7qAu4C+grqW","fXZ3gICAgICAgICAgICAfp6Co3ujgp+YgqOEo32ofqOSepuBnIKcf5uSgJF+k4GSgJGR","e4CAgICAgICAgICAgICAfaR/oYOjgaOYgIuAhoCGgYSJf4aAhYGBgIaQf4uBkICRgIyW","fHmAgIB/gH+AgHp/gHyAdoZ9hoiIg4eTf6p8sYCdhqeVeYx8jYSHho2JgI9+kYGSgI+Q","gICAgICAgICAgICAgICAeJt7mIPPgZWYfpmAm4CchZmYfpd6l4KagpeYfId9iYOKg4iS","gICAgICAgICAgICAgICAfIaChH6GhIeVfIN/i4KKgYqPf56CpIGnfJ2YfpWIjIGPf5aU","gHyAgICAgICAgICAgICAeZKGkX+ZgZWYgbiBt3+2ermYf5F9j4OYgY+VgI+AloOLfpCY","f3d0gICAgICBgICAgICAfKWBooCSgKWYeqZ+p4OkgqGNgad/pXuigaeWdaF6soC2gK2Y","dXyAgICAgICAgICAgH2AeK5/r4SxgbCYe6d/roGPgqeJdph+l4WSgpSRfI+CkISQfpGY","gH1lgICAgICAgICAgH2AgYt8jX+Rho2YgKl9qoGqgKmYfa5+rYKxg6+YfbF/tYK8gbaY","gH2AgICAgICAgICAgICAf42BkX6Yh5KYe4d8iIWJhImQgLeCuH6ngLSYfJmAm4SagJmY","gICAgICAgICAgICAgICAf4KBgoSEf4OReoiBiISMf4iWgKmApn2rgZ+YgJN/loCSgJaU","f3lzgICAgICAgICAgICAe66AsICzgrKYfr2FvoLBfbyTf6OBrIC0gKaYha6Bs323f7GY","hXlwgICAgICAgH+AgICAenyAfYB8gnuIgM2AyYS+gMmYe5yAl4Cbi5uOfoiBhoiHf4SF","eIB3gHqHgICAgH6AgICAfpaAloKXgJWMgZx+on+igZ2YfqeEpICpgKaQg6OAo4CkfaSX","gHOAgICAgICAgICAgICAf5V/m4GSgpmSe6J+oYWggqGYfZ5/nYSegZyTfcuBy4LOfcyY","gHVjgICAgICAgHmAgICAfb2Bx3+5gseYfbF8roOug66Yfad+rYe5gqGQe7iAwIDIgMGY","dnp/gICAgH2AgICAgICAe5d/kIGahZqYfK5/s4SigbCTfqV/ooOmgaeYgKF+o4GjgKKU","gHSAgICAgICAgICAgICAgJp+o4CmgKCYf8uBzYHQf8uYf7KFxX/CgbGYgKF+o4CtgKWY","gICAgICAgICAgICAgICAeoF9g4OFhoCSf42Cj3+PgY6YgaeAuHqSgL+YfoR/hYiGgYSP","cGt8gICAgICAgICAgICAe7R/toG3g7aTfKR/pX+oiaWYd599nIOYg5uJerB9soi2g7GY","gICAgICAgICAgICAgICAgKx+r4C1g62YdpKBm4Kef5KYebl+uoK8hbiYepd/loGWhJWY","fH95gICAgICAgICAgICAfYB8hIOShIWQfqh/rIGcha2Xf5+Bn3yVgZ+VgI2BkX+OgJGN","fneAgICAgICAgICAgICAd41+loWego2YfZx/oYGWgZ6WfrV3toazgrWYe5d8lomQhJiY","gHpzgICAgICAgICAgICAgJOAk3mWgJOYhKl+qoCugKmWgbOAsnyzgLOYgKOApn+igKSS","gH6AgICAgICAgICAgICAf5aDlHqVgZaYgJt/nICagpyYf5B9k4STgZOTgJSAmHiXg5eY","gGh3gICAgICAgICAgICAfJaBl4OZf5yYfpl/mIKagZmYeYqBjH+ThouIgZ1/n36PgZuO","gICAgICAgICAgHmAgICAfpJ/k4GggZKYg6d8oX+hgaGYg52AoHukgJ2Jgep+7IDvgOiY","gIB4gICAgICAgICAgICAf5GAk4CUiJGYepqAm4CXg52Ye5iAmICagpaYf459iISIgYmJ","gICAgICAgH2BgICAgICAgJR/noKYgJqYeJV/l4GXgpmQgJN9koSUgJOYfoyClH6gg4+Y","gICAgICAgICAgICAgICAfIZ/ioqOgYmYgI9+kICVgo+YfaB7oX2fiJ+Ygr1+t3WZg76R","gIB8gICAgHGAgICAgICAfoCBf3+Ggn+RfZODloWafZWEg7uDw3zAfbuYfomAi4CRhYeS","c3t4gIB8gICAgIB6gIB+dpB7k4eWhYiRfomCkXuQi4iMb4p6jZKRhoyQdpSBpH+khJeY","gICAgICAgIB2gIB+gICAf4CBgISCf4CNdIt6inuRdoWJd4+CkoaNfpKKf6+Av4OngKqY","gHyAgICBgICAgICAgICAgYF/hnuMh4OUg5x/nHuYf5uYe51+nn2jgJ2YgbV+tX++grWY","cYCAgICAgICAgICAgICAeaZ8qYeohKiYeop8jYCRi4iMfpeBrH+RiqGYfIuAi4COiIuT","fX2AgICAgICAgICAgICAgqeAt4CvfbWYf6aAqoWjgKeVfpOAlIaVgJaSe5KDjoWQfZGU","gHyAgICAgICAgICAgICAfaiDtnmrjK+YfcOAv4O0gL+YgJaAmoGcgJiWfp6AnYGggJ+Y","gHt7gICAgICAgICAgICAgKSApXudgKGYgat/o4SkfK2YgLCDq3eqgK6IfpKClnuYgpSU","gHCAgICAgICAgICAgICAgZN7k36Rf5eXgI9/k4eVgI+WgaV/oXyRhKWLgY95j4CXgJGY","gHFngICAgICAgICAgICAgIF9hIKMf4mXfrKDuH+3ga2Yfa2Eun+lga2UfpeAmYCZgZiG","gHmAgICAgICAgICAgICAeoR8hX6LgISUf5KCl4CYgJOXgoyAi4CXfJGTgIqAi36MhIqR","gG+AgHyAgICAgICAgICAerV/tH6ufamQfNF70XvQgM+YgZ+Bo36gf6GQha+HvoqVir6Y","bYCAgICAgICAgH2AgHOAepSBloSUf5OYgot/jYGUf4uJe4aAioaOgIyQgIZ8h4CMg4eP","f3t6gICAgHGAgICAgHl/d4N5hICDhoSNe4+AjYOXgJKQdZt/nIG6g5eYe5t/n4GogaGT","gIBngICAgICAgHaAgICAe4V8gYSBhYGRgJKAknqZhZCYeLeBvorAf7mOdZ59pIOhhKiK","foCAgICAgICAgH6AgICAeLmAuIS1gLmYgLJ6tIK3gLCWfqB+ooeigqCOfaGCqH+egZ+Y","gHx8gICAgICAgICBgICAfZyBoYKnf5yYfciAv4C4g8SYfp+Bn4GNf5qOfJSAmIWXgJWV","gIBtgICAgH6AgICAgHyAfqKAuIKTgKmYeK2Crn6qgqyRf6aBp4KnfqqYfLB/soG4grOO","fICAgICAgICAgICAgHyAfZJ/loKZgZWXgJh/mYecgJqYfph6moOdgpeYf5N+lIKWgZSY","gICAgICAgICAgICAgICAe7Z/uoG4g7eYebZ4snqtfrSYetmA2IDcgNeYgJeAnoOdfZuY","gICAgICAgICAgH2AgICAgIp+ioCNg4qUfpmCmYOYfJmYgJOAk36Wg5SYf4uBi32PgY2T","gHR9gICAgICAgHeAgH2AfKGAqIOqgKSYf7J/sIOugbGYfqGAooibfqONgJWHkn2UgJSW","f4CAgICAgICAgICAgICAhId/hICHgIaYfpSCl4iVfJuVfZR+k3mWgZSSgZmArICcf56T","gHtqgICAgH6AgICAgICAfo2AkoCUgY2YfZ1+nYKdgp2UfqN+poKphaaYf5iAnIKWgJaI","X29UgICAgICAgICAgICAdrd+vYLAgryYfq2CsHu3gq6Xer9+unTEfr2YgJ9+pYCogp+F","gHmAgICAgICAgICAgICAfZl7mYOYhZiYfquCqXushKqWfpN/k4GVg5WQhod/iYCLgI2S"];
  const library=new Map();
  let sceneWind=null;
  let cast=new Map(),main=null,site='',set=null,paused=false,timer=0,raf=0,playback=null,resume=false,lastBattle=null;
  const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const cadence=[
   152,208,186,189,133,138,158,162,168,151,160,190,141,171,191,175,129,145,172,153,137,174,184,164,207,138,186
  ];
  // Timing accents are relative holds. The pictures themselves carry the
  // changes of grip, stance, costume, gaze and follow-through.
  const score=[
   '2211111221121122','2111121132121122','2111211232111112','2111112122211112',
   '2111211123111112','2111211131112112','2111111223111112','2211211112211112',
   '2111111132111112','2111211111211122','2111111131211112','2111111123111112',
   '2111112122112112','2111111122211112','2111211112121112','2111111232111112',
   '2111111111211212','2111111221121112','2111111232111112','2111111132112112',
   '2111112212111112','2111211112311112','2111111131211112','2111111221211112',
   '2112111212221112','2111111221111112','2111111132111112'
  ];
  function describe(code){
   const id=Number(code.slice(1)),e=code[0]==='e',m=code[0]==='m';
   if(e&&id!==240){
    const {atlas,cell}=impact(id),slot=atlas*4+(cell>>2);
    return {book:27+slot,name:'wake'+slot,row:(slot===3?cell+1:cell)&3,enemy:true,id}
   }
   const book=m?25+id:e?24:id;
   return {book,name:'breath'+book,row:-1,mate:m,enemy:e,id}
  }
  function timeline(v,copy){
   const seed=v.id*71+copy*113+(v.enemy?19:v.mate?73:0),full=v.row<0;
   const frames=[],span=full?cadence[v.book]:(139+(seed*31)%59);
   let length=0;
   function pose(frame,time){length+=time;frames.push({frame,until:length})}
   if(full){
    // Drawn mini-action. Each actor has a different point of emphasis.
    const holds=score[v.book];
    for(let i=0;i<16;i++)pose(i,Math.round(span*(.72+.33*(holds[i]-1))));
    // Gather back into a ready stance before performing again.
    for(let i of [0,1,2,1,0,15,14,15])pose(i,span*(1+(i%3)*.12))
   }else{
    const knee=seed%5,edge=(seed*7)%5;
    pose(0,span*1.32);pose(1,span*(.90+knee*.073));pose(2,span*(1.15+edge*.11));pose(3,span*.99);
    pose(0,span*1.72);pose(1,span*1.38);pose(0,span*1.66);
    if(seed%3){pose(3,span*1.04);pose(2,span*1.22);pose(1,span*.82)}
    pose(0,span*1.12);pose(1,span*1.31);
    if(seed%3===0){pose(2,span*1.44);pose(3,span*.94)}
   }
   return {frames,length,phase:((seed*47)%217)*.001}
  }
  function stopClock(){
   if(timer)clearTimeout(timer);
   if(raf)(anim()?.cancel||cancelAnimationFrame)(raf);
   timer=raf=0
  }
  function discard(entry){
   entry.controller?.abort();
   entry.image?.close?.();entry.image=null;library.delete(entry.name)
  }
  function release(actor){
   if(actor.el)delete actor.el.dataset.living;
   actor.canvas?.remove();actor.canvas=actor.ctx=actor.el=null
  }
  function clear(){
   stopClock();playback=null;resume=false;
   for(const actor of cast.values())release(actor);
   for(const entry of library.values())discard(entry);
   cast.clear();sceneWind=null;lastBattle=set=main=null
  }
  function prepare(entry){
   if(library.get(entry.name)!==entry||entry.busy||entry.image||reduced())return;
   entry.busy=true;entry.retryAt=0;
   const accept=im=>{
    entry.busy=false;
    if(!im)entry.retryAt=performance.now()+8000;
    if(!im||library.get(entry.name)!==entry){im?.close?.();return}
    entry.image=im;
    if(!entry.crop){entry.w=im.naturalWidth||im.width;entry.h=im.naturalHeight||im.height}
    if(!entry.w||!entry.h){entry.image=null;return}
    if(!paused&&set?.isConnected&&!reduced())paint(performance.now(),true)
   };
   const url=site+'art/'+entry.name+'.webp';
   const fallback=()=>{
    if(library.get(entry.name)!==entry)return;
    entry.crop=null;
    const im=new Image();im.decoding='async';im.onload=()=>accept(im);im.onerror=()=>accept(null);im.src=url
   };
   if(!window.createImageBitmap||!/^https?:/.test(url))return fallback();
   entry.controller=window.AbortController?new AbortController():null;
   fetch(url,{signal:entry.controller?.signal,priority:entry.mate?'low':'auto'})
    .then(r=>r.ok?r.blob():null).then(b=>{
     if(!b||library.get(entry.name)!==entry){accept(null);return}
     // Request just the rows in this encounter. A 16-drawing sheet for
     // four different enemies should not sit uncut in mobile GPU memory.
     const [w,h]=unusual[entry.book]||[1254,1254],range=entry.range;
     const k=entry.mate?128:short()?180:throttle()?244:320;
     if(!range&&k>=w/4)return createImageBitmap(b).then(accept);
     const edge=y=>Math.round(h*y/4)+(y===0||y===4?0:entry.markers[y-1]);
     const start=range?edge(range[0]):0,stop=range?edge(range[1]+1):h;
     const height=stop-start,W=min(w,k*4),H=Math.round(height*W/w);
     return createImageBitmap(b,0,start,w,height,{resizeWidth:W,resizeHeight:H,resizeQuality:'medium'}).then(im=>{
      entry.w=w;entry.h=h;
      entry.crop={x:im.width/w,y:im.height/height,top:start};
      accept(im)
     })
    }).catch(fallback)
  }
  function acquire(spec,range){
   let entry=library.get(spec.name);
   if(entry&&range&&entry.range&&(range[0]<entry.range[0]||range[1]>entry.range[1])){
    discard(entry);entry=null
   }
   if(entry){if(entry.retryAt&&performance.now()>=entry.retryAt)prepare(entry);return entry}
   const s=guides[spec.book];
   if(!s)return null;
   const markers=Array.from(atob(s),c=>c.charCodeAt(0)-128);
   entry={name:spec.name,book:spec.book,markers,mate:spec.mate,range};
   library.set(spec.name,entry);prepare(entry);
   return entry
  }
  function frameRect(entry,index,full){
   const a=entry.markers,r=index>>2,c=index&3,w=entry.w/4,h=entry.h/4;
   const x=Math.round(c*w)+(c?a[2+3*r+c]:0)+1,y=Math.round(r*h)+(r?a[r-1]:0)+1;
   const right=Math.round((c+1)*w)+(c<3?a[3+3*r+c]:0)-1,bottom=Math.round((r+1)*h)+(r<3?a[r]:0)-1;
   const j=full?15+3*index:15+r*9+2*c;
   const scale=(1+a[full?63:23+r*9]/200)*(full?1+a[j+2]/600:1);
   const clip=entry.crop;
   const left=clip?x*clip.x:x,top=clip?(y-clip.top)*clip.y:y;
   return [left,top,(right-x)*(clip?.x??1),(bottom-y)*(clip?.y??1),.5+((x/w-c)-.5+a[j]/380)*scale,1+(y/h-r-1+a[j+1]/380)*scale,
    (right-x)/w*scale,(bottom-y)/h*scale]
  }
  function draw(actor,frame){
   const {el,entry,spec}=actor;
   if(!entry?.image||!el?.isConnected||el.style.visibility==='hidden'||actor.frame===frame&&actor.canvas?.parentNode===el)return;
   const full=spec.row<0,index=full?frame:4*spec.row+frame;
   if(!actor.canvas){
    const canvas=document.createElement('canvas');
    canvas.className='livingCel';canvas.setAttribute('aria-hidden','true');
    const n=spec.mate?(short()?80:132):short()?180:throttle()?248:328;
    canvas.width=canvas.height=n;
    const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
    actor.canvas=canvas;actor.ctx=ctx;
   }
   const canvas=actor.canvas,g=actor.ctx,n=canvas.width;
   const rects=entry.rects||(entry.rects=[]);
   const [x,y,w,h,dx,dy,dw,dh]=rects[index]||(rects[index]=frameRect(entry,index,full));
   g.clearRect(0,0,n,n);
   g.drawImage(entry.image,x,y,w,h,dx*n,dy*n,dw*n,dh*n);
   actor.frame=frame;canvas.dataset.cel=index;
   if(canvas.parentNode!==el){el.appendChild(canvas);el.dataset.living=''}
  }
  function schedule(delay){
   if(!raf&&!timer&&!paused&&cast.size&&(!playback||!playback.paused&&playback.t<1)){
    timer=setTimeout(()=>{timer=0;raf=(anim()?.frame||requestAnimationFrame)(t=>{raf=0;paint(t)})},Math.max(delay,0))
   }
  }
  function paint(now,force=false){
   if(paused||reduced()||!set?.isConnected||!main?.isConnected){stopClock();return}
   const show=playback;
   let wait=show?48:275,hasImage=false;
   if(show){
    if(!show.paused&&show.t<1&&show.then!=null)show.t=min(1,show.t+max(0,now-show.then)*show.rate/show.ms);
    show.then=now
   }
   for(const v of cast.values()){
    if(!v.entry?.image)continue;
    hasImage=true;
    if(v.el.style.visibility==='hidden'||v.el.closest('.gone')){v.then=now;v.wasHidden=true;continue}
    const delta=max(0,min(330,now-(v.then??now)));v.then=now;
    if(v.wasHidden){v.time=0;v.wasHidden=false}
    if(!show)v.time=(v.time+delta*v.speed)%v.length;
    const t=show?show.t*v.length:v.time;
    const f=v.frames.find(k=>k.until>t)||v.frames[v.frames.length-1];
    draw(v,f.frame);
    if(!show)wait=min(wait,(f.until-t)/v.speed)
   }
   if(show&&hasImage&&show===playback){
    if(!show.finished){show.finished=show.t>=1;show.update(show.t,show.finished)}
   }else if(show&&!hasImage)show.then=null;
   if(sceneWind&&!show&&!active&&anim()?.tier()!==0){wait=min(wait,sceneWind.paint(now));hasImage=true}
   if(show&&hasImage&&sceneWind&&anim()?.tier()!==0)sceneWind.paint(show.t*show.ms,true);
   if(!hasImage||show!==playback)return;
   if(force)stopClock();
   schedule(max(short()?63:32,wait-11))
  }
  function bind(host,base,r,enabled,modal){
   const stage=host.querySelector('.practiceDeck')||host.querySelector('.watchIntro,.watchField,.fight .stage,section.setup');
   if(!stage||!enabled){clear();return}
   if(site!==base)clear();
   stopClock();playback=null;site=base;main=host;set=stage;lastBattle=r;
   paused=!!modal&&!stage.closest('.veil');
   if(reduced()){suspend();return}
   resume=false;
   const ground=stage.querySelector('.horizonLayers');
   sceneWind=ground?skyBrush(ground,sceneWind):null;
   const living=new Map(),copies={},needed=new Set();
   const selector=stage.matches('section.setup')?'.heroart [data-cast],.duet [data-cast]':'[data-cast]';
   const roles=[],ranges=new Map();
   for(const el of stage.querySelectorAll(selector)){
    if(el.closest('.gone'))continue;
    const code=el.dataset.cast,spec=describe(code);
    roles.push({el,code,spec});
    if(spec.row>=0){
     const a=ranges.get(spec.name)||[3,0];
     ranges.set(spec.name,[min(a[0],spec.row),max(a[1],spec.row)])
    }
   }
   for(const {el,code,spec} of roles){
    const copy=copies[code]||0;copies[code]=copy+1;
    const key=code+'#'+copy;
    let v=cast.get(key);
    needed.add(spec.name);
    if(!v){
     const arc=timeline(spec,copy);
     v={spec,...arc,time:copy?arc.length*(.21+arc.phase):spec.enemy?arc.length*arc.phase:0,frame:-1}
    }
    v.entry=acquire(spec,ranges.get(spec.name));
    v.speed=1;
    if(stage.matches('.stage')&&r?.b){
     if(spec.enemy){
      const unit=el.closest('.unit'),i=Number(unit?.dataset.a?.split(':')[2]);
      const e=r.b.enemies.find(n=>n.i===i);
      v.speed=e?.skip ? .57 : e&&e.hp*3<=e.max ? 1.23 : unit?.classList.contains('target') ? 1.12 : .96
     }else if(spec.mate)v.speed=r.b.link>=3?1.24:.91;
     else v.speed=r.hp*4<=r.max?1.22:1
    }
    if(el!==v.el){
     if(v.el)delete v.el.dataset.living;
     v.el=el;
     if(v.canvas){el.appendChild(v.canvas);el.dataset.living=''}
    }
    living.set(key,v)
   }
   for(const [key,v] of cast)if(!living.has(key))release(v);
   for(const entry of library.values())if(!needed.has(entry.name))discard(entry);
   cast=living;
   if(!paused)paint(performance.now())
  }
  function theater(viewer){
   if(!set||!cast.size||reduced())return null;
   stopClock();paused=false;
   const q=playback={ms:4280,rate:viewer.rate,paused:viewer.paused,t:viewer.position,update:viewer.update};
   paint(performance.now(),true);
   return {
    seek(p){if(playback!==q)return;q.paused=true;q.t=clamp(p);q.finished=false;paint(performance.now(),true)},
    rate(v){q.rate=v},
    pause(p){if(playback!==q)return;q.then=null;q.paused=p;paint(performance.now(),true)}
   }
  }
  function leave(){
   if(playback){playback=null;stopClock();if(cast.size&&!paused)paint(performance.now())}
  }
  function resident(){
   const sizes=[...library.values()].filter(e=>e.image).map(e=>[e.name,e.image.width,e.image.height]);
   return {tiles:sizes,bytes:sizes.reduce((n,[,w,h])=>n+w*h*4,0),active:cast.size,running:!!(raf||timer)}
  }
  function wake(){
   if(!set||!set.isConnected||reduced())return;
   if(resume){
    // The reel controls own this object. Preserve their playhead and pause state.
    const q=playback;
    bind(main,site,lastBattle,true,paused);
    if(q){playback=q;q.then=null;paint(performance.now(),true)}
    return
   }
   for(const v of cast.values())v.then=null;
   for(const entry of library.values())prepare(entry);
   if(playback)playback.then=null;
   paint(performance.now(),true)
  }
  function suspend(force=false){
   stopClock();
   if(!force&&!reduced()){wake();return}
   for(const v of cast.values()){if(v.el)delete v.el.dataset.living;v.canvas?.remove();v.canvas=v.ctx=null;v.frame=-1}
   for(const entry of library.values())discard(entry);
   resume=true
  }
  window.document?.addEventListener?.('visibilitychange',()=>document.hidden?suspend():wake());
  media?.addEventListener?.('change',()=>reduced()?suspend():wake());
  anim()?.onClear(cause=>{if(cause==='page'||cause==='hide')suspend(true);else if(cause==='prefs')suspend()});
  addEventListener('online',wake,{passive:true});
  addEventListener('pageshow',wake,{passive:true});
  return {bind,clear,theater,leave,describe,resident}
 })();
 function actorCopy(el){
  const copy=el.cloneNode(true);
  copy.querySelector('.livingCel')?.remove();
  delete copy.dataset.living;
  copy.style.removeProperty('visibility');
  return copy
 }

 function before(main,r,a,k,aim){
  const focus=a==='aim'?aim:r.b?.target;if(a==='aim')a='play';
  if(reduced()||!r.b||!['end','play','reserve','interrupt','assist','potion','clock','delay','steal','surpass'].includes(a))return null;
  const arena=main.querySelector('.stage');if(!arena)return null;
  const rect=arena.getBoundingClientRect(),b=r.b,c=a==='reserve'?S.sorcery.forms[k]:a==='play'||a==='delay'?b.hand[k]:null;
  const actor={},live=S.alive(r),target=live.find(e=>e.i===focus)||live[0];
  if(!target)return null;
  for(const i of [-1,...live.map(e=>e.i)]){
   const el=arena.querySelector('.u'+i+' .sprite');if(!el)continue;
   const copy=actorCopy(el);
   actor[i]={el:copy,box:el.getBoundingClientRect(),id:i<0?r.hero:live.find(e=>e.i===i).id}
  }
  const mates=Array.from(arena.querySelectorAll('.mateBox'),v=>v.getBoundingClientRect());
  return {a,k,card:S.cards[c?.id],actor,rect,mates,aim:a==='interrupt'?b.ritual?.i??target.i:target.i,hero:r.hero,turn:b.turn,name:S.foes[target.id].name}
 }
 let active=null;
 function stop(){
  if(!active)return;
  const z=active;active=null;clearTimeout(z.end);
  if(z.raf)(anim()?.cancel||cancelAnimationFrame)(z.raf);
  z.held?.remove();for(const c of z.layers)c.remove();z.panel.remove();
  if(z.canvas)sheets?.give(z.canvas);
  for(const el of z.hidden)el.style.removeProperty('visibility')
 }
 anim()?.onClear(cause=>{stop();if(cause==='page'||cause==='hide'){assets.clear();tiles.clear();sequences.clear();warmedPilot=null}});
 addEventListener('resize',stop,{passive:true});
 function sync(main){
  if(!active)return;
  if(active.demo?!active.demo.isConnected:active.replay?!main.querySelector('.watchFilm'):!main.querySelector('.fight')){stop();return}
  for(const id of active.ids){
   const el=(active.demo||main).querySelector((active.demo?'.u':active.replay?'.watchField .u':'.stage .u')+id+' .sprite');
   if(el&&!active.hidden.has(el)){active.hidden.add(el);el.style.visibility='hidden'}
  }
 }
 const pose=(offset,x=0,y=0,angle=0,k=1,opacity=1)=>({offset,x,y,angle,k,opacity});
 function sample(seq,t){
  let a=seq[0];
  for(let i=1;i<seq.length;i++){
   const b=seq[i];if(t<=b.offset){
    const p=clamp((t-a.offset)/(b.offset-a.offset));
    return {x:mix(a.x,b.x,p),y:mix(a.y,b.y,p),angle:mix(a.angle,b.angle,p),k:mix(a.k,b.k,p)}
   }a=b
  }
  return a
 }
 // Disjoint forelimb and torso. The overlapping socket stays under the shoulder.
 // Rasterize only the visible opponent's moving parts at rest, never the whole
 // bestiary. Tiles are released together on combat exit or a visibility change.
 const tiles=new Map();
 function warmFoes(base,battle){
  if(!battle||short()){tiles.clear();return}
  if(!window.Motion136?.texture||!window.Motion136?.until)return;
  const ids=battle.enemies.filter(e=>e.hp>0&&e.id!==240).map(e=>e.id).slice(0,4);
  for(const id of tiles.keys())if(!ids.includes(id))tiles.delete(id);
  for(const id of ids){
   if(tiles.has(id))continue;
   const {atlas,cell}=plate(id),slot=id>=241?cell:id%4,cols=id>=241?4:2;
   const src=base+'art/'+(id>=241?'shoal'+atlas:'foe'+Math.floor(id/4))+'.webp';
   const entry={};tiles.set(id,entry);
   window.Motion136.texture(src,im=>{
    if(tiles.get(id)!==entry)return;
    if(!im){tiles.delete(id);return}
    window.Motion136.until(()=>{
     if(tiles.get(id)!==entry||reduced()||short()){if(tiles.get(id)===entry)tiles.delete(id);return}
     const masks=sockets(rig(id)),w=im.naturalWidth/cols,h=im.naturalHeight/cols;
     const size=min(288,Math.floor(w)),pieces=[];
     for(const shape of [masks.path,masks.hand,masks.fold]){
      if(!shape)continue;
      const c=document.createElement('canvas');c.width=c.height=size;
      c.style.cssText='display:block;width:100%;height:100%;pointer-events:none';
      const g=c.getContext('2d',{willReadFrequently:true});
      if(!g)return;
      g.beginPath();for(const [x,y]of shape)g.lineTo(size*x*.01,size*y*.01);
      g.closePath();g.clip('evenodd');
      g.drawImage(im,w*(slot%cols),h*Math.floor(slot/cols),w,h,0,0,size,size);
      pieces.push(c)
     }
     entry.pieces=pieces
    },740)
   })
  }
 }
 const polygon=points=>'polygon(evenodd,'+points.map(([x,y])=>x+'% '+y+'%').join(',')+')';
 function sockets(model){
  const [x,y]=model.joint,[u,v]=model.tip,key=model.key;
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy),a=dx/d,b=dy/d;
  const broad='GFWNRZb'.includes(key),width=broad?23:'CSBPHM'.includes(key)?13:16;
  const pt=(i,j)=>[+(x+i*a-j*b).toFixed(2),+(y+i*b+j*a).toFixed(2)];
  const cut=(h,w)=>[pt(h,-w*.5),pt(12,-w),pt(84,-w*1.32),pt(84,w*1.32),pt(12,w),pt(h,w*.5),pt(h-3,0),pt(h,-w*.5)];
  const [px,py,sw]=model.tail;
  const hinged=px>=54&&u<x+4&&x<px-6&&!short();
  const flap=n=>[[px-n,py],[px+7-n,py-sw*.61-n],[103,py-sw-n],[103,py+sw+n],[px+7-n,py+sw*.61+n],[px-n,py]];
  const corner=pt(-160,-160);
  const path=[corner,pt(-160,160),pt(160,160),pt(160,-160),corner,...cut(3,width-2)];
  if(hinged)path.push(corner,...flap(-2),corner);
  return {path,hand:cut(-5,width+1),fold:hinged?flap(2):null,broad}
 }
 function articulate(node,model,move,t,wrist,duration){
  const frame=node.firstElementChild,body=frame.querySelector('.runeBody')||frame;
  const arm=body.cloneNode(false),[x,y]=model.joint,[u,v]=model.tip,key=model.key;
  const [px,py]=model.tail;
  const {path,hand,fold,broad}=sockets(model),follow=fold?body.cloneNode(false):null;
  const pieces=tiles.get(model.id)?.pieces;
  if(pieces&&pieces.length===(follow?3:2)&&!pieces[0].isConnected){
   for(const [i,el] of [body,arm,follow].entries())if(el){
    el.style.backgroundImage='none';el.append(pieces[i]);active.layers.push(pieces[i])
   }
  }else{
   if(!CSS.supports('clip-path','polygon(0 0,100% 0,0 100%)'))return;
   body.style.clipPath=polygon(path);arm.style.clipPath=polygon(hand);
   if(follow)follow.style.clipPath=polygon(fold)
  }
  if(follow){
   follow.style.transformOrigin=px+'% '+py+'%';follow.dataset.joint='hem';
   const rate=(py<46?-1:1)*(broad?16:10);
   let inertia=0;
   const trail=wrist.map((v,i)=>{
    const last=wrist[i-1]||v;
    inertia=inertia*.31+last.angle*.6-v.angle*.28;
    return pose(v.offset,0,0,i===wrist.length-1?0:rate*inertia)
   });
   body.after(follow);move(follow,trail,duration,t)
  }

  arm.style.transformOrigin=x+'% '+y+'%';arm.dataset.joint=key;
  body.after(arm);
  const wind=(v<y-12&&u>x?-1:1)*(broad?16:'HSMAC'.includes(key)?27:19);
  const seq=wrist.map(f=>pose(f.offset,0,0,f.angle*wind));
  move(arm,seq,duration,t);
  return seq
 }

 // 每位船长一张分镜图。前四行依次存起手、招式、受力、施术。
 // 每行给出常击起步、追击时机、收势，接着是御、术、绝技的动作顺序。
 // 切换画格和武器共用同一只时钟，画格不改变战斗时序或回放数据。
 const choreography=[
  '0123 5 5670 18980 cd3ef70 12c3d4ef70', // 沈照 · 拔刀后腾空
  '01823 b 5760 289980 8cde9f0 18cd94ef70', // 岳铮
  '01c23 d 5670 28970 1cdeef0 1c2d3e5f70', // 青蘅
  '0c123 3 5670 81980 c1deef0 c1d23e6f70', // 白澜
  '01223 5 5670 128990 2c3def0 21cd3e45f70', // 灼华
  '01123 3 5670 18970 1cde670 1c2d3e4f70', // 陆砚
  '01233 2 5670 28910 2cd3ef0 21c3de5f70', // 星野
  '0c213 b 56170 18920 1cdbef0 1dc23ebf70', // 墨隐
  '0c123 5 56570 18960 1c2def0 12c3de6f70', // 汐音
  '01213 3 5670 18c990 cd2eff0 1cd3de5f70', // 金不换
  '08123 b 5670 28890 2cde670 12cd3e47f0', // 秦惊旗
  '0c123 5 56710 189c0 c1d3ef0 c12d3e5f70', // 桑眠
  '0123 b 56b70 128990 1c3def0 12cd3e4bf70', // 凌霜
  '01c23 5 56710 18960 1c2de70 1c23de5f70', // 绯罗
  '0c123 3 56f70 81990 c1de670 c12d3e6f70', // 阮清商
  '0c213 d 5670 18c90 1cd3ef0 1c2d3e6f70', // 夜翎
  '01233 b 5670 189970 1c2de70 21cd3e45f0', // 魏霆岚
  '01c23 5 56c70 28910 c1d2ef0 12c3de5f70', // 唐砚秋
  '01223 b 56710 12890 1c3def0 1c2d3e4f70', // 云舒
  '01123 3 56710 28970 1cd3e70 12c3de45f70', // 海莲娜
  '01c23 5 56b70 128970 21cdef0 1c2d3e45f70', // 寒骁
  '0c123 d 56710 189c70 c1d3ef0 1c2d3e56f70', // 绮镜
  '01233 b 5670 128990 c12def0 12c3de4f70', // 沧溟
  '08123 5 56170 18970 1cd2ef0 21c3de45f70' // 听雨
 ].map(row=>row.split(' '));
 const edits={"form0":[0,0,0,0,0,0,11,14,0,0,-2,0,0,0,0],"form1":[0,0,0,0,0,0,0,0,0,0,-3,0,0,-2,-3],"form10":[0,0,-8,0,0,0,27,0,0,0,0,0,0,0,0],"form11":[0,0,0,0,0,0,0,0,0,0,0,0,0,-1,0],"form12":[0,0,0,0,0,0,1,0,0,0,0,0,0,0,0],"form13":[0,0,0,0,0,0,0,-3,0,0,-13,0,0,-20,-1],"form16":[0,0,0,0,0,0,0,0,0,0,0,0,0,-3,0],"form17":[0,0,0,0,0,0,0,0,0,-1,0,0,-1,-1,0],"form18":[0,0,-14,0,0,0,0,0,0,0,0,0,0,0,0],"form19":[-1,-1,-1,0,0,0,0,0,0,0,-2,0,0,-3,0],"form20":[0,0,0,0,0,0,2,0,0,0,0,0,0,-3,15],"form21":[0,-1,-3,0,0,0,6,0,0,-1,0,0,0,-2,0],"form23":[0,0,-3,0,0,0,0,0,0,0,0,0,0,0,7],"form3":[0,0,0,0,0,0,0,0,0,0,0,-1,0,0,0],"form5":[0,0,0,0,0,0,0,0,0,0,0,0,0,-1,-6],"form7":[0,0,0,0,0,0,-2,0,0,0,0,0,-1,0,0],"rush0":[0,0,0,0,0,0,0,-1,0,0,-1,0,0,0,0],"rush1":[0,0,0,0,0,0,0,-2,0,0,0,0,0,0,0],"rush10":[0,0,0,11,0,-13,5,0,0,0,0,-10,4,0,-11],"rush11":[0,0,0,0,0,0,0,-2,0,0,0,0,0,0,0],"rush12":[0,0,0,2,0,-6,5,0,0,1,0,0,0,0,0],"rush13":[0,0,0,0,0,0,0,-1,-3,0,0,-3,0,0,0],"rush14":[0,0,-1,0,-1,0,0,0,0,-3,0,0,0,-2,0],"rush19":[0,0,0,0,0,0,0,-1,0,0,0,0,0,0,0],"rush20":[0,0,0,0,0,0,0,0,0,-2,-3,0,-2,0,0],"rush21":[0,0,0,0,0,0,0,0,0,-2,0,0,0,0,0],"rush22":[0,0,0,0,0,0,0,-2,0,0,0,0,0,0,0],"rush24":[0,0,0,0,0,0,0,0,-1,0,-3,0,-3,0,0],"rush26":[0,0,0,0,0,0,0,0,-1,0,0,0,0,0,0],"rush27":[0,0,0,0,-3,-2,0,-2,-1,-3,-1,0,-1,0,-3],"rush29":[0,-1,0,0,0,0,0,0,0,0,-1,0,0,0,0],"rush30":[0,0,0,0,0,0,0,0,0,-1,-1,0,0,0,0],"rush32":[0,0,0,0,0,0,0,0,0,0,0,-1,0,0,0],"rush34":[0,0,-6,0,0,0,0,0,0,0,0,0,0,-3,-3],"rush35":[0,0,0,0,0,0,0,0,0,0,0,0,0,-5,0],"rush37":[0,0,0,0,0,-2,0,0,-2,0,0,0,0,-7,-2],"rush38":[0,-3,0,0,0,0,0,0,0,0,0,0,0,0,0],"rush39":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,-2],"rush4":[0,0,0,0,0,0,0,0,0,0,-2,0,0,0,0],"rush42":[0,0,-3,0,-2,-5,-1,0,-11,-4,0,-11,-4,-5,-4],"rush44":[0,0,0,0,0,0,0,0,0,0,0,-1,0,0,0],"rush45":[0,0,0,0,0,0,0,0,0,0,0,0,-1,0,0],"rush46":[0,0,0,0,0,0,0,0,-1,0,0,-2,0,0,-3],"rush47":[0,0,0,0,-2,-8,0,0,-5,-3,0,-2,0,0,-3],"rush5":[0,0,0,0,0,0,0,-1,0,0,0,0,0,0,0],"rush7":[0,0,0,-1,0,0,0,0,0,0,0,0,0,0,0],"soul1":[0,0,0,0,0,0,0,0,0,-4,-9,-1,0,-6,-9],"soul2":[0,0,0,0,0,0,0,-3,-3,0,-4,-3,0,0,0],"soul3":[0,0,-2,0,0,0,0,0,0,0,0,0,0,0,0],"soul4":[0,0,0,0,0,0,-2,0,0,0,0,0,0,0,0]};
 function cellRect(name,im,cell){
  const row=cell>>2,col=cell&3,cut=edits[name];
  const h=(im.naturalHeight||im.height)/4,w=(im.naturalWidth||im.width)/4;
  const y=row*h+(cut?.[row-1]||0),x=col*w+(col?cut?.[3+row*3+col-1]||0:0);
  const x1=(col+1)*w+(col<3?cut?.[3+row*3+col]||0:0),y1=(row+1)*h+(row<3?cut?.[row]||0:0);
  return [Math.round(x)+1,Math.round(y)+1,Math.round(x1)-Math.round(x)-2,Math.round(y1)-Math.round(y)-2]
 }
 function impact(id){
  return id===240?{atlas:48,cell:4}:id<240?{atlas:33+(id>>4),cell:id%16}:plate(id)
 }
 const sequences=new Map();
 function warmFilm(base,hero,enemies=[]){
  if(!window.Image||reduced())return [];
  const names=new Set(['form'+hero]);
  for(const e of enemies)if(e.hp>0&&names.size<5)names.add('rush'+impact(e.id).atlas);
  names.add('soul'+(hero>>2));
  for(const [key,item] of sequences)if(item.base!==base||!names.has(key))sequences.delete(key);
  return [...names].map(name=>{
   if(sequences.has(name))return sequences.get(name).loading;
   const entry={base,name};sequences.set(name,entry);
   const src=base+'art/'+name+'.webp';
   entry.loading=new Promise(resolve=>{
    const accept=im=>{
     if(sequences.get(name)===entry){
      if(im?.naturalWidth||im?.width){
       entry.image=im;
       entry.rects=Array.from({length:16},(_,i)=>cellRect(name,im,i));
       // On a narrow screen the single monster exposure is much smaller
       // than its 16-cell source. Bake only live enemies while the hand is idle.
       if(throttle()&&name.startsWith('rush')&&name!=='rush48'&&anim()?.until){
        const jobs=enemies.filter(v=>v.hp>0).map(v=>impact(v.id)).filter(v=>'rush'+v.atlas===name);
        const store=entry.focus=new Map();
        anim().until(()=>{
         if(sequences.get(name)!==entry||reduced())return;
         for(const {cell} of jobs){
          if(store.has(cell))continue;
          const tile=document.createElement('canvas'),n=tile.width=tile.height=short()?184:244;
          const g=tile.getContext('2d',{willReadFrequently:true});
          if(!g)break;
          g.drawImage(im,...entry.rects[cell],0,0,n,n);store.set(cell,tile)
         }
        },610)
       }
      }else sequences.delete(name)
     }
     resolve()
    };
    const fallback=()=>{
     if(sequences.get(name)!==entry){resolve();return}
     if(anim()?.texture){anim().texture(src,accept);return}
     const im=new Image();im.decoding='async';
     im.onerror=()=>accept(null);im.onload=()=>accept(im);im.src=src
    };
    // HTMLImageElement.decode() can still defer the first GPU raster until
    // a hit lands. Decode the pilot and skill strips off the main thread.
    if((!name.startsWith('rush')||name==='rush48')&&window.createImageBitmap&&/^https?:/.test(src)){
     fetch(src).then(res=>res.ok?res.blob():null).then(blob=>{
      if(!blob||sequences.get(name)!==entry)return fallback();
      return createImageBitmap(blob).then(bitmap=>{
       if(sequences.get(name)!==entry){bitmap.close();resolve();return}
       accept(bitmap)
      })
     }).catch(fallback)
    }else fallback();
   });
   return entry.loading
  })
 }
 function exposures(node,book,side){
  if(!book?.image)return;
  const layer=document.createElement('canvas');
  const q=layer.width=layer.height=short()?184:throttle()?244:310;
  const ctx=layer.getContext('2d',{alpha:true});
  if(!ctx)return;
  layer.className='actionCel';
  if(book.name==='form22'||book.name==='rush44')layer.style.transform='scale('+(book.name==='form22'?1.23:1.12)+')';
  let last=-1;
  return frame=>{
   if(last===frame)return;
   if(frame<0){
    layer.remove();delete node.dataset.leap;last=-1;return
   }
   if(last<0){
    if(side<0){node.style.backgroundImage='none';node.append(layer)}
    else{node.dataset.leap='';node.appendChild(layer)}
   }
   last=frame;layer.dataset.cel=frame;
   ctx.clearRect(0,0,q,q);
   const ready=book.focus?.get(frame);
   if(ready)ctx.drawImage(ready,0,0,q,q);
   else ctx.drawImage(book.image,...book.rects[frame],0,0,q,q)
  }
 }
 function phaseOf(strip,t){return parseInt(strip[min(strip.length-1,Math.floor(strip.length*clamp(t)))],16)}
 function place(strip,contact,t){
  const slot=strip.indexOf(contact),a=(slot+.5)/strip.length;
  const u=t<.445?a*t/.445:a+(1-a)*(t-.445)/.555;
  return phaseOf(strip,u)
 }
 function bodyFrame(row,mode,t,hits){
  if(mode===0){
   if(t<.38)return phaseOf(row[0],t/.38);
   if(t<.505+hits*.075){
    const u=(t-.445)/.075;
    return u>0&&u<hits&&u%1>.23&&u%1<.72?parseInt(row[1],16):4
   }
   return phaseOf(row[2],1-(1-t)/(.495-hits*.075))
  }
  // 8: brace, 9: parry, a: hurt, b: riposte, c..f: unique technique.
  return place(row[2+mode],mode===1?'9':'e',t)
 }
 function performanceStrip(z,fig,jobs,hero,mode){
  const row=choreography[z.hero],own=exposures(hero,sequences.get('form'+z.hero),-1);
  const incoming=z.a==='end',foes=[];
  if(incoming)for(const job of jobs){
   const {model,index,cast,beats}=job,loc=impact(model.id);
   const show=exposures(fig[index],sequences.get('rush'+loc.atlas),1);
   if(!show)continue;
   // Expose the new extended pose from the last wind-up until recovery.
   // A slow beak strike and a hooked low sweep release on different beats.
   const keys=model.score.steps,w=poses[keys.at(-4)],tail=poses[keys.at(-2)];
   const from=(cast?.25:.365)-w[5]*.004,until=.51+tail[5]*.007+beats*.075;
   foes.push(ms=>{
    const t=(ms-job.t)/job.duration;
    if(model.id===240)show(t<.035||t>.96?-1:place(cast?'0cdddeeff70':'01233445670',cast?'e':'4',t));
    else show(t<from||t>=until||beats&&t>.47&&t<.445+.075*beats&&((t-.445)%.075)<.047?-1:loc.cell)
   })
  }
  const release=jobs.reduce((v,j)=>max(v,j.t+j.duration),0);
  return ms=>{
   for(const draw of foes)draw(ms);
   if(!own||z.a==='assist')return false;
   if(!incoming){
    own(bodyFrame(row,mode,ms/(jobs[0]?.duration||660),jobs[0]?.beats||0));return true
   }
   let cel=8;
   for(const job of jobs){
    const t=(ms-job.t)/job.duration;
    if(job.self||t<.365||t>.91)continue;
    if(t<.43)cel=job.dodge?2:8;
    else if(t<.61+.075*job.beats)cel=job.dodge?3:job.cast?8:job.block?9:10;
    else cel=job.counter?11:job.dodge?6:8
   }
   if(ms<52||ms>release-72)cel=0;
   own(cel);return true
  }
 }
 function actors(main,base,z,events){
  stop();if(!z.actor[-1])return;
  const arena=z.demo||main.querySelector(z.replay?'.watchField':'.stage'),rect=arena?.getBoundingClientRect()||z.rect;
  if(rect.width<20||rect.height<20||!main.isConnected)return;
  const light=short(),speed=light?.59:z.replay?(z.a==='end'?.89:.67):1,root=main.getRootNode();
  const panel=document.createElement('div');panel.className='clash1381';panel.setAttribute('aria-hidden','true');
  Object.assign(panel.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px',overflow:'hidden'});
  const marks=events.filter(t=>t.type==='swing'&&z.actor[t.index]),hit=events.filter(t=>t.index>=0&&(t.type==='hit'||t.type==='block'));
  const incoming=z.a==='end',targets=[...new Set(hit.map(e=>e.index))].filter(i=>z.actor[i]);
  const ids=[-1,...new Set([...targets,...marks.map(e=>e.index),...(!incoming&&z.actor[z.aim]?[z.aim]:[])])];
  const fig={},at={},jobs=[];
  for(const id of ids){
   const {el,box}=z.actor[id],next=arena?.querySelector('.u'+id+' .sprite')?.getBoundingClientRect()||box;
   const x=next.left-rect.left,y=next.top-rect.top,w=next.width,h=next.height;
   const f=document.createElement('div');f.className='fighter1381';f.dataset.actor=id;
   Object.assign(f.style,{width:w+'px',height:h+'px',left:x+'px',top:y+'px',transformOrigin:'50% 50%'});
   f.appendChild(el);panel.appendChild(f);fig[id]=f;
   at[id]={x:x+w*.5,y:y+h*.5,s:min(w,h)}
  }
  if(z.demo)panel.style.zIndex=80;
  root.appendChild(panel);
  const scene=active={panel,ids,layers:[],hidden:new Set(),replay:z.replay,demo:z.demo};sync(main);
  let end=0,clock;const tracks=[];
  function move(el,frames,duration,delay=0){
   if(!el)return;
   end=max(end,delay+duration);
   const step=el.animate(frames.map(({offset,x,y,angle,k,opacity})=>({offset,opacity,
    transform:'translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) scale('+k+')'})),
    {duration:duration*speed,delay:delay*speed,fill:'both',easing:'linear'});
   if(z.viewer){step.pause();tracks.push(step)}
   if(!clock)clock=step
  }
  function swing(id,to,t,model,count,cast,self,effects){
   const node=fig[id],A=at[id],B=at[to]||A,side=id<0?1:-1;
   const {key,score}=model;
   const {seq,wrist,close,beats:repeats,duration:span}=conduct(score,A,B,rect,side,cast,self,count);
   node.dataset.steps=score.steps;node.dataset.ink=score.ink;
   node.style.zIndex=3;
   node.dataset.move=self?'ward':cast?'spell':key;
   node.dataset.style=key;node.dataset.effect=effects.join('');
   const duration=model.nova?1020:span;
   node.dataset.tempo=duration;
   move(node,seq,duration,t);
   const joint=id>=0&&model.joint?articulate(node,model,move,t,wrist,duration):null;
   jobs.push({index:id,A,B,seq,key,model,effects,joint,t,side,self,cast,close,count,duration,beats:repeats});
   if(model.nova){
    const flag=document.createElement('div');flag.className='artFlag';flag.style.cssText='--hue:'+model.ink;
    flag.textContent=S.ultimates[z.hero].name;panel.appendChild(flag);
    move(flag,[pose(0,-64,0,-5,.82,0),pose(.13,6,0,0,1.05),pose(.26),pose(.74),pose(1,42,0,0,1,0)],duration,t)
   }
  }
  function recoil(id,t,blocked,down,dodge=false){
   const node=fig[id];if(!node)return;
   const u=at[id].s,dir=id<0?-1:1,room=dir===1?rect.width-at[id].x:at[id].x;
   const shift=dir*min(u*(blocked?.09:.19),max(3,room-u*.52));
   const seq=dodge?[pose(0),pose(.44,shift,-.22*u,dir*13,.91,.45),pose(1)]:
    [pose(0),pose(.16,shift,-u*.055,dir*(blocked?4:13),1.04),pose(.34,shift*.51,0,dir*4,.98),pose(.56,shift*.72,-u*.026,dir*6,1.02),
     down?pose(1,shift*1.45,u*.3,dir*29,.72,0):pose(1)];
   move(node.firstElementChild,seq,down?317:205,t);
  }
  const A=at[-1],hero=fig[-1].firstElementChild,card=z.card,foe=(targets.includes(z.aim)||!targets.length)?z.aim:targets[0];
  const nova=z.a==='surpass',type=card?.type,ward=type==='御'&&!targets.length;
  const heroAct=incoming||ward?'guard':type==='锋'?'strike':'spell';
  let lastPose='',prior=hero.style.backgroundImage,origin=hero.style.backgroundPosition,scale=hero.style.backgroundSize;
  function change(ms){
   if(z.a==='assist')return;
   const local=ms/(jobs[0]?.duration||660);
   const key=(incoming?ms>end-106:local>.83)?'idle':nova?(local<.18?'guard':local<.4||local>.61?'spell':targets.length?'strike':'spell'):heroAct==='strike'&&local<.17?'guard':heroAct;
   if(lastPose===key)return;
   const art=warmedPilot?.base===base&&warmedPilot.hero===z.hero&&warmedPilot[key];
   if(scene.held){scene.held.remove();scene.held=null}
   if(art&&art!==true){
    hero.style.backgroundImage='none';hero.append(art);scene.held=art;lastPose=key;return
   }
   if(key==='idle'){hero.style.backgroundImage=prior;hero.style.backgroundPosition=origin;hero.style.backgroundSize=scale;lastPose=key;return}
   const src=url(base,key,z.hero);if(!assets.get(src)?.naturalWidth)return;
   if(z.hero>=12){
    // The tips of the raised spears and sticks sit just above the geometric midpoint.
    const cut=[600,606,593][z.hero-16]||627;
    hero.style.backgroundSize=key==='strike'?scale:'200% '+125400/(key==='guard'?cut:1254-cut)+'%';
    hero.style.backgroundPosition=key==='guard'?'100% 0%':key==='strike'?'0% 100%':'100% 100%'
   }
   hero.style.backgroundImage='url("'+src+'")';lastPose=key
  }
  if(incoming){
   for(const [j,m] of marks.entries()){
    const t=202*j,model=rig(z.actor[m.index].id,!m.n),index=events.indexOf(m);
    const effects=events.slice(index+1,j+1<marks.length?events.indexOf(marks[j+1]):undefined).filter(e=>e.index===-1);
    const wounds=effects.some(e=>e.type==='hit'),dodge=!wounds&&effects.some(e=>e.n==='闪避');
    const spell=m.spell==null?null:S.sorcery.arts[m.spell],cast=spell&&events.some(e=>e.index===m.index&&e.n===spell.name)?spell.code:'';
    const keys=[m.effect,...cast].filter(Boolean).map(s=>glyph(arcane,s)).filter(Boolean);
    const local=!m.n&&!/[弱惧毒锚烧阻迷掠溺篡蚀摧蝶散断噤冰焦破藏裂箭迟锁丧钝扰税剥缄没怯禁耗溃埋压拆a-x]/.test((m.effect||'')+cast);
    if(m.guard)keys.push('H');
    if(m.n&&cast){
     // A damaging attack that also casts carries its invocation on release.
     const spellScore=rig(model.id,true).score;
     model.score={steps:model.score.steps,ink:model.score.ink.slice(0,3)+spellScore.ink.slice(0,2)}
    }
    swing(m.index,local?m.index:-1,t,model,m.n,!m.n,local,[...new Set(keys)]);
    const job=jobs.at(-1);job.magic=!!cast;job.block=m.n&&!wounds&&!dodge;job.dodge=dodge;
    if(m.n)recoil(-1,t+job.duration*(dodge?.25:.445),!wounds,!arena&&j===marks.length-1,dodge);
    if(targets.includes(m.index))job.counter=true
   }
   if(!marks.length)move(fig[-1],[pose(0),pose(.4,0,A.s*.035,-5,.95),pose(1)],375);
  }else{
   const action=z.a,attack=targets.length||['interrupt','clock','steal'].includes(action);
   const key=hands[z.hero],ink=palette[z.hero],model={key,pilot:z.hero,tip:tips[z.hero],ink,nova,score:nova?novas[z.hero]:captains[3*z.hero+(heroAct==='strike'?0:ward?1:2)]};
   const mods=card?.ops?.map(o=>o[0]).join(' ')||'';
   const keys=[action==='interrupt'?'X':action==='clock'?'O':action==='delay'?'K':action==='steal'?'$':action==='potion'?'+':glyph(motifs,mods)];
   if(events.some(e=>e.type==='heal'))keys.push('+');
   if(ward||events.some(e=>e.type==='shield'))keys.push('H');
   if(action==='assist'){
    z.mates.forEach((box,i)=>{
     if(z.k===1-i)return;
     const src={x:box.left-rect.left+box.width*.5,y:box.top-rect.top+box.height*.5,s:min(box.width,box.height)};
     for(const target of targets.length?targets:[-1])jobs.push({A:src,B:at[target],model:{key:i?'E':'B',ink:i?'#71dbff':'#ffc475',tip:[65,50]},effects:[],key:i?'E':'B',side:1,t:i*53,seq:[pose(0),pose(1)],beats:0})
    })
   }else{
    swing(-1,attack?foe:-1,0,model,hit.filter(e=>e.index===foe).length,type!=='锋',!attack,[...new Set(keys.filter(Boolean))]);
    for(const id of targets)if(id!==foe)jobs.push({...jobs[0],B:at[id],secondary:true,close:false});
    if(action==='interrupt')jobs[0].shatter=true;
    jobs[0].magic=events.some(e=>e.type==='word'&&e.index===-1&&e.n===S.heroes[z.hero].skill)
   }
   for(const id of targets)recoil(id,(jobs[0]?.duration||660)*.445,!hit.some(e=>e.index===id&&e.type==='hit'),!arena?.querySelector('.u'+id));
  }
  if(!end)end=660;
  const strip=performanceStrip(z,fig,jobs,hero,nova?3:ward?1:heroAct==='strike'?0:2);
  const paint=jobs.length?illustrate(scene,rect,jobs):null;
  const start=performance.now(),frame=anim()?.frame||requestAnimationFrame;
  const mobile=window.matchMedia?.('(pointer:coarse)').matches;
  if(z.viewer){
   // Step by the same millisecond on all body, cloth and effect layers, including
   // the delayed victim recoil. Scrubbing must not replay any game events.
   const v=z.viewer;
   let time=end*v.position,rate=v.rate,paused=v.paused,then;
   const running=()=>scene===active&&!reduced()&&z.demo.isConnected&&panel.isConnected;
   function display(complete=false){
    for(const layer of tracks)layer.currentTime=time*speed;
    if(!strip(time))change(time);
    paint?.(time);v.update(time/end,complete)
   }
   function pulse(now){
    scene.raf=null;
    if(!running()){if(scene===active)stop();return}
    if(paused)return;
    time=min(end,time+(then==null?0:Math.max(0,now-then))*rate);then=now;
    display(time===end);schedule()
   }
   function schedule(){if(!paused&&time<end&&!scene.raf&&running())scene.raf=frame(pulse)}
   display();schedule();
   return {
    rate(n){rate=n},
    seek(p){if(running()){paused=true;time=end*clamp(p);display()}},
    pause(p){paused=p;then=null;schedule()}
   }
  }
  let lastDraw=-100;
  function tick(now){
   if(active!==scene)return;
   if(reduced()||z.demo&&!z.demo.isConnected||!panel.isConnected||!main.isConnected){stop();return}
   // A finished Web Animation freezes currentTime while the next actor is moving.
   const ms=(clock?.playState==='finished'?max(0,now-start):clock?.currentTime??max(0,now-start))/speed;
   if(ms>=end){stop();return}
   if(!strip(ms))change(ms);
   // Keep native body motion at panel refresh. Bound only the translucent paint pass.
   if(!mobile||now-lastDraw>=15){paint?.(ms);lastDraw=now}
   scene.raf=frame(tick)
  }
  tick(start);
  scene.end=setTimeout(()=>{if(active===scene)stop()},Math.ceil(end*speed)+96)
 }
 function run(main,base,z,events,won){
  if(!z||reduced())return;
  actors(main,base,z,events);
  if(won&&!short()){
   const ribbon=document.createElement('div');ribbon.className='victoryInk';
   ribbon.style.setProperty('--signature',palette[z.hero]);
   ribbon.textContent='破阵　'+z.name;main.appendChild(ribbon);setTimeout(()=>ribbon.remove(),720)
  }
 }

 function replay(main,base,{action,prev}){
  if(!action||action.kind==='end'||action.stop||reduced())return;
  const arena=main.querySelector('.watchFilm .watchField');if(!arena)return;
  const {hero,crew}=action.state,actor={},events=[],attack=action.kind==='guard';
  for(const e of [hero,...crew]){
   const i=e===hero?-1:e.i,el=arena.querySelector('.u'+i+' .sprite');
   if(!el)continue;
   el.style.animation='none';
   actor[i]={el:actorCopy(el),box:el.getBoundingClientRect(),id:e.id};
   const old=i<0?prev.hero:prev.crew[i];if(!old)continue;
   if(e.hp<old.hp)events.push({index:i,type:'hit',n:old.hp-e.hp});
   else if(e.armor<old.armor)events.push({index:i,type:'block',n:old.armor-e.armor})
  }
  if(attack)events.unshift({type:'swing',index:action.actor,n:action.hits??Number(action.hit>0),effect:action.effect,guard:action.guard});
  warmFilm(base,hero.id,crew);
  if(actor[-1])actors(main,base,{actor,replay:true,a:attack?'end':'play',aim:action.target,hero:hero.id,card:S.cards[action.id]},events)
 }

 // 40 unit brush stamps. Cut edge, inlay and moving halves are drawn separately.
 const strokes={
 S:'M-18 13 Q14 7 19 -15 Q17 13 -18 13 M-14 17 Q9 15 16 5 Q10 17 -14 17',
 H:'M-16 -11 L0 -18 16 -11 13 7 0 19 -13 7 Z M0 -12 L-10 -7 -8 5 0 12 8 5 10 -7 Z M0 -7 L4 0 0 7 -4 0Z',
 T:'M-16 12 Q-13 -9 17 -17 Q18 13 -16 12 L10 -10 Q-7 -1 -16 12',
 J:'M-10 9 Q-5 7 -6 -5 Q0 -17 6 -5 Q5 7 10 9 Z M-4 13 Q0 19 4 13Z',
 L:'M-18 7 Q-5 7 -7 -15 Q-2 -7 0 -10 L6 -18 Q17 -11 17 0 Q13 16 -13 15 Q-4 11 -3 5 Q-10 10 -18 7 M12 1 Q7 -4 5 -7 Q4 4 0 9 Q9 10 12 1',
 B:'M-20 -5 L-12 -1 7 -1 4 -6 21 0 4 6 7 1 -12 1 -20 5 -17 0 Z',
 E:'M-18 4 L5 -16 1 -5 17 -7 -8 17 -3 4 Z',
 K:'M-16 -9 Q-8 -19 3 -10 L14 -14 10 6 Q-5 1 -7 13 L-17 15 Z M-10 -5 L7 -7 -5 -8 Z M-11 1 L5 -1 -6 -2Z',
 D:'M-17 -10 Q-10 17 16 -12 Q5 17 -17 11Z M-10 -8 Q-5 0 14 -17 Q1 6 -10 -8',
 '$':'M-14 0 A14 14 0 1 0 14 0 A14 14 0 1 0 -14 0 M-5 -5 H5 V5 H-5Z',
 P:'M-19 0 L7 -7 21 0 7 7 Z M-19 0 L9 0 6 4 Z M-14 -7 Q-21 -13 -26 -7 L-17 -3Z',
 b:'M0 0 Q15 -20 19 -13 Q21 1 5 3 Q20 6 12 14 Q3 17 0 0 M4 -1 L15 -10 8 -2Z',
 C:'M-13 4 C-21 -12 4 -21 18 -3 Q8 -7 6 -2 L3 -5 -2 1 -6 -2Z',
 M:'M-12 12 Q-11 -24 19 -16 Q0 -12 -5 16 L-8 4Z',
 G:'M-15 5 Q-7 -5 18 -16 L9 -5 13 -6 5 2 9 1 Q-7 17 -15 5',
 R:'M-11 18 Q-6 2 -15 -12 L-7 -6 -4 -19 1 -6 11 -12 7 -1 18 -5 Q1 10 -11 18',
 A:'M-3 -14 L3 -14 2 -7 10 -7 10 -4 2 -4 2 10 11 5 8 3 17 -1 14 10 12 8 0 18 -12 8 -14 10 -17 -1 -8 3 -11 5 -2 10 -2 -4 -10 -4 -10 -7 -2 -7Z',
 W:'M-15 -7 Q-2 -5 18 -16 Q-7 3 -15 -7 M-10 0 Q-2 3 18 -6 Q-3 12 -10 0 M-8 7 Q-2 12 16 4 Q-3 20 -8 7',
 N:'M-16 -5 Q-6 -17 18 -8 L14 10 8 -5 4 1 0 -4 -7 15 -10 -5Z',
 Z:'M-20 11 C-1 10 -18 -16 6 -9 L16 -17 13 -7 21 -3 9 5 1 -3 Q-2 17 -20 11 M9 -3 L13 -5 10 0Z',
 I:'M0 -20 L5 -4 16 -10 10 1 18 10 5 6 0 20 -5 6 -17 10 -10 0 -16 -10 -5 -4 Z M0 -10 L-2 0 0 10 2 0 Z',
 X:'M0 -19 L14 0 0 19 -14 0Z M0 -12 L-9 0 0 12 9 0 Z M0 -8 L4 0 0 8 -4 0Z',
 Q:'M-17 11 L-4 -10 -4 1 14 -15 6 3 19 -3 7 12 Z',
 O:'M0 -20 L4 -5 18 0 4 5 0 20 -4 5 -18 0 -4 -5Z',
 U:'M-13 -14 L6 -17 13 13 -6 17Z M-6 -9 L-1 10 7 9 2 -10 Z M-3 2 L2 -5 1 -1 5 -1 -1 6 0 2Z',
 Y:'M-17 1 Q-8 -12 4 -4 Q16 6 14 -5 Q23 12 3 4 Q-11 -4 -13 10Z',
 V:'M-5 12 L-16 -8 Q2 -23 18 0 L-5 12 M-4 8 L0 -11 2 -9 Z M0 9 L10 -5 11 -3Z',
 F:'M-19 12 Q-10 11 -7 -2 Q0 -22 18 -4 Q6 -8 11 2 Q4 0 5 6 Q13 11 19 6 Q11 20 -19 12',
 '+':'M-5 -15 H5 V-5 H15 V5 H5 V15 H-5 V5 H-15 V-5 H-5Z'
 };
 let stamps;
 const tints={T:'#8de669',I:'#9ceaff',L:'#ff8638',E:'#c9afff',X:'#b1faff',Y:'#dd8bff',U:'#bd7eff',H:'#83eaff',b:'#f9a5ff',K:'#efbf6a','$':'#ffc543','+':'#84febc',F:'#6de9ff'};
 function illustrate(scene,rect,jobs){
  const w=rect.width,h=rect.height,lean=throttle(),quick=short();
  const canvas=sheets?.take()||document.createElement('canvas');
  const ctx=canvas.getContext('2d');if(!ctx||!window.Path2D)return;
  stamps??=Object.fromEntries(Object.entries(strokes).map(([k,v])=>[k,new Path2D(v)]));
  const dpr=min(devicePixelRatio||1,lean?1.12:1.7,Math.sqrt((scene.demo?(lean?286000:1030000):lean?168000:490000)/(w*h)));
  const pw=Math.ceil(w*dpr),ph=Math.ceil(h*dpr);
  if(anim())anim().fit(canvas,pw,ph);else{canvas.width=pw;canvas.height=ph}
  canvas.style.cssText='position:absolute;inset:0;z-index:5;width:100%;height:100%;pointer-events:none';
  canvas.className='weaponInk';scene.canvas=canvas;scene.panel.append(canvas);
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.lineJoin='round';ctx.lineCap='round';
  const colors=new Map();
  function stamp(k,x,y,r,a,tint,spin=1){
   const path=stamps[k]||stamps.O;if(r<.2)return;
   ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(r/18*spin,r/18);
   if(!colors.has(tint)){
    const g=ctx.createLinearGradient(-8,-14,6,14);g.addColorStop(0,white);g.addColorStop(.33,tint);g.addColorStop(.83,tint);g.addColorStop(1,white);colors.set(tint,g)
   }
   ctx.lineWidth=2.4;ctx.strokeStyle='#08243aae';ctx.stroke(path);ctx.fillStyle=colors.get(tint);ctx.fill(path,'evenodd');
   ctx.lineWidth=1.2;ctx.strokeStyle=white;ctx.stroke(path);ctx.restore()
  }
  function line(x,y,u,v,width,col){
   ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()
  }
  function arc(x,y,r,angle,span,width,col,aspect=1,tilt=0){
   ctx.beginPath();ctx.ellipse(x,y,r,r*aspect,tilt,angle,angle+span);ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()
  }

  function crest(k,x,y,r,a,col,f){
   if(k==='b'||k==='C'||k==='N'){
    const wing=k==='b',s=wing?.64+.35*cos(f*22):.74;
    for(const d of [-1,1]){
     ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.scale(wing?d:1,wing?1:d);
     const open=wing?0:1-clamp((f-.36)*10);
     stamp(k,0,wing?0:-r*(open*.36+.04),r*(wing?.78:1),-open*.37,col,s);ctx.restore()
    }
   }else stamp(k,x,y,r,a,col)
  }
  // Actual impact shape follows the branch and is separate from the travelling weapon.
  function strike(key,x,y,r,u,tint,side){
   ctx.save();ctx.translate(x,y);ctx.scale(side,1);ctx.globalAlpha=clamp(1.42-u*1.45);
   const q=1-(1-u)**3;
   if(!quick&&!lean){
    const halo=ctx.createRadialGradient(0,0,0,0,0,r*(.51+q));
    halo.addColorStop(0,'#fffdecbd');halo.addColorStop(.25,tint+'88');halo.addColorStop(1,tint+'00');
    ctx.fillStyle=halo;ctx.fillRect(-r*1.52,-r*1.52,r*3.04,r*3.04)
   }
   if('SDMW'.includes(key)){
    const a=key==='D'?1.1:-1.26;
    ctx.rotate(a);
    for(let j=0;j<(key==='W'?3:key==='D'?2:1);j++){
     const s=r*(.72+q*.81);ctx.translate(0,j*r*.27);
     ctx.beginPath();ctx.moveTo(-s,0);ctx.quadraticCurveTo(0,-s*.43,s,0);ctx.quadraticCurveTo(s*.25,-s*(.18+u*.22),-s,0);
     ctx.fillStyle=tint;ctx.fill();ctx.strokeStyle=white;ctx.lineWidth=1.5;ctx.stroke()
    }
   }else if('EIO'.includes(key)){
    const n=key==='E'?5:7;
    for(let j=0;j<n;j++){
     const a=j*tau/n+.3+q*.2;
     const x=r*cos(a),y=r*sin(a);
     if(key==='E'){
      line(0,0,x*.49-y*.21,y*.49+x*.21,2.2,tint);line(x*.49-y*.21,y*.49+x*.21,x*q,y*q,1.5,white)
     }else stamp(key,x*q,y*q,r*(.13+q*.19),a+1.57,tint)
    }
   }else if('HJA'.includes(key)){
    arc(0,r*.38,r*(.26+q),u*tau,6.22,2.3,tint,.32);
    arc(0,r*.52,r*(.2+q*1.22),-u*tau,5.47,1.5,white,.3);
    stamp(key,0,0,r*(.32+q*.24),0,tint)
   }else crest(key,0,0,r*(.21+q*.39),.2-u*.54,tint,u*.21+.439);
   ctx.restore();
   if(quick)return;
   ctx.globalAlpha=1-u;
   for(let i=0;i<(lean?6:12);i++){
    const a=i*2.4+.64,v=r*(.6+.35*(i%3)),s=max(0,q-.18);
    line(x+v*cos(a)*q,y+v*sin(a)*q+r*u*u*.51,x+v*cos(a)*s,y+v*sin(a)*s+r*u*u*.43,(i%3)*.6+1.15,i%2?tint:white)
   }
  }
  // Each brush has its own path through the field and its own drawing
  // operation. A raise, a travelling cut and the finishing strokes overlap.
  // Control points are fractions along the weapon line and offsets in radii.
  const curves={
   A:[.75,-2.1,1,-1.8], B:[.27,.04,.74,-.08], C:[.56,.54,.93,.61],
   D:[.01,-1.98,.84,.87], E:[.25,-.8,.84,.37], F:[.17,1.41,.68,.12],
   G:[.05,.84,.72,-1.81], H:[.08,.58,.59,.63], I:[.91,-.17,.82,-1.71],
   J:[.39,-1.43,.63,-1.21], K:[.5,-1.92,.46,.57], L:[.38,.02,.91,1.13],
   M:[.84,.69,.56,-.73], N:[.68,-.47,1.17,-.03], O:[.32,-2.18,.97,-2.25],
   P:[.06,.17,.61,.14], Q:[.34,.99,.96,.81], R:[.56,-.93,.67,.71],
   S:[.15,-.29,.65,-.55], T:[.44,1.46,.7,-1.22], U:[-.12,-1.45,1.14,-.91],
   V:[.36,-1.57,.69,-.11], W:[.62,.41,.56,-1.18], X:[.8,-1.6,.31,1.65],
   Y:[.11,.89,.9,.66], Z:[.21,-1.14,.91,1.44]
  };
  function brush(mark,x,y,r,u,tint,dir,rotation){
   const p=1-(1-u)**2,a=PI*p,c=white;
   ctx.save();ctx.translate(x,y);ctx.rotate(rotation);ctx.scale(r*dir,r);
   const stroke=(x,y,b,d,w=.07,t=tint)=>line(x,y,b,d,w,t);
   const ring=(x,y,k,a,l,w=.077,t=tint,h=1,d=0)=>arc(x,y,k,a,l,w,t,h,d);
   const seal=(key,x,y,n,angle=0,color=tint)=>stamp(key,x,y,n,angle,color);
   function ribbon(x,y,b,d,m,n,w,color=tint){
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(b,d,m,n);
    ctx.quadraticCurveTo(b,d+w,x,y);ctx.fillStyle=color;ctx.fill();
    ctx.strokeStyle=c;ctx.lineWidth=.031;ctx.stroke()
   }
   switch(mark){
   case 'A': // chain paying out and grapnel
    for(let j=1;j<=4;j++)ring(0,-j*p*.29,.12,.1,6.28,.049,j%2?c:tint,.57,j%2);
    seal('A',0,.5*p-.19,.63,-.36+.56*p);break;
   case 'B':
    stroke(-1,-.27,-.4+p*.5,0,.068,c);stroke(-1,.27,-.4+p*.5,0,.068,c);
    seal('B',p*.59-.28,0,.81);break;
   case 'C':
    for(let d of [-1,1]){
     ctx.save();ctx.scale(1,d);ctx.rotate((p-1)*.96);
     ribbon(-.77,.06,.28,-1.14,.9,-.08,.5);stroke(.24,-.47,.52,-.21,.084,c);ctx.restore()
    }break;
   case 'D':
    ctx.rotate(a*1.55);
    ribbon(-1,0,-.08,-1.49,1,0,.7);ribbon(-.63,.08,.05,-.82,.74,.27,.29,c);break;
   case 'E':
    for(let d of [-1,1]){
     let jx=-.86,jy=0;
     for(let j=1;j<=6;j++){
      const xx=j*.312-.86,yy=d*(j===6?0:.29*sin(j*4+u*19));
      stroke(jx,jy,xx,yy,.092,tint);stroke(jx,jy,xx,yy,.033,c);jx=xx;jy=yy
     }
    }break;
   case 'F':
    ring(-.1,.17,.68,-2.95+a*.35,4.6,.17,tint,.8);seal('F',.1,-p*.27,.72,p*.35);
    ribbon(-1,.45,-.06,.94,1,.23,-.24,c);break;
   case 'G':
    for(let j=-1;j<=1;j++)seal('G',.28-abs(j)*.55,j*(.21+.4*p),.54,.37+j*.49);
    break;
   case 'H':
    for(let d of [-1,1])ring(0,.14,.81,p*d*PI,2.47,.058,c,1.1);
    seal('H',0,.23-p*.26,.63);break;
   case 'I':
    ctx.rotate(-a*.36);
    for(let j=0;j<6;j++){
     ctx.rotate(PI/3);stroke(.12,0,p,0,.084);stroke(.41,0,.52,.21,.044,c);stroke(.41,0,.52,-.21,.044,c)
    }seal('I',0,0,.43);break;
   case 'J':
    for(let j=0;j<3;j++)ring(0,.07+j*.18,.35+p*(.31+j*.19),.1,3,.068-j*.012,j===0?c:tint,.35);
    seal('J',0,-.34,.58,sin(a*2)*.57);break;
   case 'K':
    ctx.rotate(-.45+p*.98);
    for(let j=-1;j<=1;j++)seal('K',j*.48,.29*cos(j*2+.91*a),.49,.38*j);break;
   case 'L':
    for(let j=-1;j<=1;j++)seal('L',j*.39,.2+abs(j)*.24-.53*p,.73-.28*abs(j),j*.34);
    break;
   case 'M':
    ctx.rotate(a*1.49);stroke(-.8,.33,.8,-.47,.074,c);
    ribbon(-1,-.25,.28,-1.36,.81,.5,-.47);break;
   case 'N':
    for(let d of [-1,1])for(let j=-1;j<=1;j++){
     const x=.52*j,y=d*(1.02-.58*p);
     ribbon(x-.26,y,x+.15,y-.2*d,x+.14,y-d*.66,.79*d)
    }break;
   case 'O':
    ribbon(-1.25,-1.16,-.5,-.33,0,0,-.54);seal('O',0,0,.79,.34*a);
    seal('O',-.17,-.71,.21,-a,c);break;
   case 'P':
    stroke(-1.51,0,.24,0,.111);stroke(-1.35,0,.38,0,.036,c);seal('P',p-.43,0,.72);
    ribbon(-.27,0,-.91,-.6,-1.36,.29,.32);break;
   case 'Q':
    for(let j=-1;j<=1;j++){
     const x=j*.49;
     ribbon(x-.32,.57,x,.3,x+.24*j,-p*(1.17-abs(j)*.58),.66)
    }break;
   case 'R':
    for(let d of [-1,1]){
     ribbon(0,.61,d*.55,-.13,d*.54,-p,.35);
     stroke(d*.34,0,d*.92,-.38*p,.1);stroke(d*.5,-.42,d*.83,-p,.05,c)
    }break;
   case 'S':
    ctx.rotate(-1.22+p*1.84);
    ribbon(-1.27,.35,.34,-.91,1.2,-.18,.34);stroke(-.98,.39,.42,-.21,.029,c);break;
   case 'T':
    for(let d of [-1,1]){
     ribbon(-.64,.88,d*1.22,-.55,.62,-p*.94,.23);seal('T',d*.52,.21-p*.46,.43,d*p)
    }break;
   case 'U':
    ctx.rotate(-.54+a*.4);
    for(let j=-1;j<=1;j++)seal('U',j*(1-.48*p),.2*abs(j),.58,j*.46);
    break;
   case 'V':
    for(let j=-2;j<=2;j++){
     const b=j*(.08+p*.48);
     stroke(0,.4,sin(b),.4-cos(b),.054,c);seal('G',sin(b)*.92,.4-cos(b)*.94,.38,b-.83)
    }break;
   case 'W':
    ctx.rotate(.36-p*1.26);
    for(let j=-1;j<=1;j++)ribbon(-1,.4*j+.27,.21,.38*j-.4,1,.41*j-.19,.22);
    break;
   case 'X':
    for(let j=-1;j<=1;j++)seal('X',j*(.85-p*.38),0,.84-.38*abs(j),j*(1.5-p),j?tint:c);
    break;
   case 'Y':
    for(let j=-3;j<=3;j++)ring(j*.3,.48*sin(j*.84+a),.217,0,6.28,.071,j%2?c:tint,.51,cos(j*.84+a));
    break;
   case 'Z':
    ribbon(-1,.08,.05,-1.08,.02,0,.38);
    ribbon(0,0,.31,.94,.9,-.29,-.38);seal('Z',.37,0,.61,-p*.91);break
   }
   ctx.restore()
  }
  function phrases(job,f,a,b,cx,cy,x,y,r,ink){
   const {side,self,model,secondary,dodge}=job;
   const [wind,shot,hit,echo,finale]=model.score.ink;
   const color=tints[shot]||ink;
   const facing=side<0?-1:1;
   if(!secondary&&f<.5){
    const u=clamp(f/.49);
    ctx.globalAlpha=sin(u*PI);
    brush(wind,a,b,r*(.25+.48*u),u,ink,facing,0)
   }
   if(self){x=cx;y=cy}
   const at=clamp((f-.145)/.3);
   if(f>.145&&f<.593){
    const [u,v,w,z]=curves[shot],[,pre,,post]=curves[wind];
    const ax=self?cx-side*r:a,ay=self?cy:b;
    const bx=self?cx+side*r:x,by=y;
    const X=ax+(bx-ax)*u,Y=ay+(by-ay)*u+r*(v+pre*.29);
    const U=ax+(bx-ax)*w,V=ay+(by-ay)*w+r*(z+post*.32);
    const path=t=>{
     const d=1-t,k=3*t*d;
     const zig=shot==='E'?sin(t*31)*r*.24:shot==='Z'||shot==='F'?sin(t*14)*r*d*.6:0;
     return [d*d*d*ax+k*(d*X+t*U)+t*t*t*bx,d*d*d*ay+k*(d*Y+t*V)+t*t*t*by+zig]
    };
    const tail=max(0,at-.74+(f>.445?(f-.445)*4.5:0)),n=lean?7:11;
    let [px,py]=path(tail),angle=0;
    ctx.globalAlpha=clamp((.59-f)*7);
    ctx.beginPath();ctx.moveTo(px,py);
    for(let j=1;j<=n;j++){
     const [gx,gy]=path(mix(tail,at,j/n));ctx.lineTo(gx,gy);
     if(j===n)angle=Math.atan2(gy-py,(gx-px)*side);
     px=gx;py=gy
    }
    ctx.lineWidth=max(2.5,r*.114);ctx.strokeStyle=ink;ctx.stroke();
    ctx.lineWidth=max(.84,r*.037);ctx.strokeStyle=white;ctx.stroke();
    const rotating='BPGES'.includes(shot);
    brush(shot,px,py,r*(self?.47:.5),at,color,side,rotating?angle:0)
   }
   if(dodge||f<.36)return;
   for(let j=2;j<model.score.ink.length;j++){
    const mark=j===2?hit:j===3?echo:finale;
    const u=(f-.36-(j-2)*.098)/.432;
    if(u<=0||u>=1)continue;
    const ally=self||mark==='H'||(j===3&&'DVGY'.includes(mark));
    const mx=ally?cx:x,my=ally?cy:y;
    const delta=j===2?0:(j===3?1:-1)*r*.53;
    ctx.globalAlpha=sin(u*PI)*(j===2?.97:.86);
    brush(mark,mx+delta*side,my-delta*.71,r*(.27+sin(u*PI)*.44)*(j===2?1:.78),u,tints[mark]||ink,side,0)
   }
   if(job.magic&&f>.4&&f<.96){
    // An unsealed technique returns its own sign along the reverse arc.
    const u=(f-.4)/.56,rr=r*(1.47-.43*u);
    ctx.globalAlpha=sin(u*PI);
    arc(x,y,rr,u*6,4.75,1.65,ink,.51,.38);
    for(let j=0;j<3;j++){
     const e=j*tau/3+u*4;
     crest(job.effects[0]||wind,x+rr*cos(e),y+rr*.59*sin(e),r*.28,e,ink,f)
    }
   }
  }
  function solo(id,f,a,b,x,y,r,ink){
   const t=clamp((f-.16)/.32),wave=sin(PI*t);
   if(f<.13||f>.91)return;
   ctx.globalAlpha=min(1,(f-.13)*6,(.91-f)*5);
   switch(id){
    case 0:{ // 雁回
     const q=clamp((f-.17)/.68),d=sin(q*PI),u=mix(a,x,d),v=mix(b,y,d)-r*sin(q*tau);
     for(const w of [-1,1]){arc(u,v,r*.42,w>0?.32:3.42,2.2,2,'#ffd594',.4,w*.47);stamp('G',u+w*r*.25,v,r*.28,q*8,ink)}break
    }
    case 1:{ // 不动
     for(const d of [-1,1])stamp('H',mix(a,x,t)+d*r*(1-t)*.67,mix(b,y,t),r*.58,d*(1-t)*.9,'#f2c47d');
     if(f>.39)arc(x,y+r*.35,r*(.46+f),0,6.26,2,ink,.18);break
    }
    case 2:{ // 引蛊
     const u=mix(a,x,t),v=mix(b,y,t);
     for(let j=0;j<4;j++){
      const k=j*PI/2+t*8;
      stamp('T',u+cos(k)*r*.53,v+sin(k)*r*.53,r*.34,k,ink)
     }
     if(f>.39)stamp('T',x,y-r*(f-.39),r*.29,0,'#daffae');break
    }
    case 3:{ // 余音
     for(let j=0;j<4;j++){
      const q=clamp(t-j*.125);
      arc(mix(a,x,q),mix(b,y,q),r*(.39+.64*q),-.44*PI,.88*PI,1.9,j%2?ink:white,.69,-.27)
     }break
    }
    case 4:{ // 炼心
     for(const d of [-1,1]){
      const u=mix(a,x,t),v=mix(b,y,t)+d*r*.83*wave;
      stamp('L',u,v,r*.56,PI*.5+d*wave,'#fa502d');
      arc(u,v,r*.51,d*3+f*10,3.4,3.3,'#ffce4c',.78,d*.66)
     }break
    }
    case 5:{ // 百工
     for(let j=0;j<6;j++){
      const q=t*5+j*PI/3;
      line(a+cos(q)*r*.36,b+sin(q)*r*.36,a+cos(q)*r*.57,b+sin(q)*r*.57,3,ink)
     }
     for(let j=-1;j<=1;j++){
      const k=clamp((f-.17-.05*j)/.26);
      stamp('B',mix(a,x,k),mix(b,y,k)+j*r*.34,r*.48,-j*.08,white)
     }break
    }
    case 6:{ // 落星
     let px=a,py=b;
     for(let j=0;j<5;j++){
      const q=(j+1)*.2,u=mix(a,x,q*t),v=mix(b,y,q*t)-sin(q*PI)*r*(j%2?.49:1);
      line(px,py,u,v,1.25,ink);stamp('O',u,v,r*.21,q+f*4,white);px=u;py=v
     }break
    }
    case 7:{ // 点睛
     for(let j=0;j<3;j++){
      const q=clamp((f-.17-.042*j)/.28);
      stamp('K',mix(a,x,q)+r*.52*(j-1),mix(b,y,q)-sin(q*PI)*r*(1+j*.18),r*.45,1-q,ink)
     }
     if(f>.41)stamp('X',x,y,r*.51,.16,'#d33f31');break
    }
    case 8:{ // 弦月
     for(const d of [-1,1]){
      const q=t*PI+(d>0?PI:0);
      stamp('D',mix(a,x,t)+cos(q)*r*.6,mix(b,y,t)+sin(q)*r,r*.63,q,ink)
     }break
    }
    case 9:{ // 开市
     for(let j=0;j<4;j++){
      const q=clamp((f-.16-.044*j)/.24);
      stamp('$',mix(a,x,q),mix(b,y,q)-sin(q*PI)*r*(.45+j*.35)+r*(j-1.5)*.3,r*.35,f*5,ink,cos(f*23+j))
     }break
    }
    case 10:{ // 旗鼓
     for(const j of [-1,0,1]){
      const u=mix(a,x,t)+r*(j?-.37:0),v=mix(b,y,t)+j*r*.42;
      line(u-r*1.3,v+.18*r,u,v,2.33,'#fec68a');stamp('P',u,v,r*.58,-.11,ink)
     }break
    }
    case 11:{ // 化生
     for(let j=0;j<3;j++){
      const q=j*tau/3+f*9;
      crest('b',mix(a,x,t)+cos(q)*r*.7,mix(b,y,t)+sin(q)*r*.74,r*.45,q*.18,'#e092ff',f)
     }break
    }
    case 12:{ // two independent cutting edges cross and pull apart
     for(let i of [-1,1]){
      const dx=mix(a,x,t),dy=mix(b,y,t)+i*r*(.68-1.39*t);
      ctx.save();ctx.translate(dx,dy);ctx.rotate(i*(t*2.27-1.29));
      ctx.beginPath();ctx.moveTo(-r,.18*r);ctx.quadraticCurveTo(r,-r,r*1.46,-r*.28);
      ctx.quadraticCurveTo(r,-r*.61,-r,.18*r);ctx.fillStyle=i>0?'#e1fdff':'#81ccff';ctx.fill();ctx.restore()
     }break
    }
    case 13:{ // chakram flies home below the launch line
     const q=clamp((f-.135)/.744),s=sin(PI*q),cx=mix(a,x,s),cy=mix(b,y,s)-sin(q*tau)*r*.75;
     arc(cx,cy,r*.47,q*tau,6.26,r*.135,'#ffac32',.65,q*3);arc(cx,cy,r*.4,q*tau,6.26,1.46,white,.65,q*3);
     for(let j=0;j<7;j++){const k=j*tau/7+q*14;stamp('O',cx+r*.46*cos(k),cy+r*.46*sin(k),r*.123,k,white)}break
    }
    case 14:{ // the pipa glissando travels along four plucked strings
     for(let j=0;j<4;j++){
      const h=(j-1.5)*r*.23,w=r*.94*sin(f*24+j*.64)*(1-f);
      ctx.beginPath();ctx.moveTo(a,b+h*.48);ctx.bezierCurveTo(mix(a,x,.29),b+h+w,mix(a,x,.75),y+h-w,x,y+h);
      ctx.strokeStyle=j%2?'#ffe7af':ink;ctx.lineWidth=1.42;ctx.stroke();
      stamp('T',mix(a,x,t),mix(b,y,t)+h+w*wave,r*.23,j+f*8,'#ffbab6')
     }break
    }
    case 16:{ // marching drum: two beats travel with staggered arcs of lightning
     for(let j=0;j<2;j++){
      const u=clamp((f-.15-j*.13)/.34),px=mix(a,x,u),py=mix(b,y,u);
      if(!u)continue;
      const s=r*(.35+.65*u);
      arc(px,py,s,0,tau-.01,3,ink,.4+j*.35,.87);
      arc(px,py,s*.76,0,tau-.01,1.4,white,.4+j*.35,.87);
      let last=[px,py-s];
      for(let k=1;k<=7;k++){
       const to=[px+sin(k*11+u*9)*r*.24,py+s*(2*k/7-1)];
       line(...last,...to,1.8,'#fff6b7');last=to
      }
     }break
    }
    case 17:{ // red silks reel a wooden puppet back across the target
     const u=sin(clamp((f-.14)/.75)*PI),X=mix(a,x,u),Y=mix(b,y,u)+r*.28*sin(f*19);
     for(const dir of [-1,1]){
      const l=X+dir*r*.36,ey=Y+dir*.26*r*sin(f*21);
      ctx.beginPath();ctx.moveTo(a,b+dir*r*.1);ctx.quadraticCurveTo(mix(a,X,.41),b+r*dir*(1-u),l,ey);
      ctx.strokeStyle='#ff5161';ctx.lineWidth=1.8;ctx.stroke();
      line(l,ey,X,Y,2.5,'#fed484');line(X,Y,l,Y+r*.55,3,'#de4c43')
     }
     stamp('X',X,Y-r*.21,r*.22,f*7,white);break
    }
    case 18:{ // spear pierces a fan of white feathers
     const X=mix(a,x,t),Y=mix(b,y,t)-wave*r*.46;
     for(const s of [-1,1])for(let j=0;j<3;j++){
      const q=f*5-j*.55,w=(1+j*.3)*sin(q)*r;
      stamp('G',X-r*(j*.32+.17),Y+s*w*.62,r*(.4-.06*j),s*sin(q)*1.63,'#defcf4',s)
     }
     line(X-1.6*r,Y,X,Y,3,'#edce89');stamp('P',X,Y,r*.64,0,'#76ffe3');break
    }
    case 19:{ // a hot brass shell skips off the water, then fragments
     for(let i=0;i<2;i++){
      const u=clamp((f-.12-.15*i)/.32),X=mix(a,x,u),Y=mix(b,y,u)-abs(sin(u*PI*1.8))*r*.64;
      if(!u)continue;
      if(u<1){
       stamp('L',X-r*.32,Y,r*.42,-PI*.58,ink);arc(X,Y,r*.23,0,6.27,r*.25,'#4d3647');
       arc(X,Y,r*.33,0,6.27,1.8,'#ffdf84')
      }else for(let j=0;j<6;j++){
       const q=j*tau/6+i,v=r*clamp((f-.45-.15*i)*3.5);
       line(X+.36*v*cos(q),Y+.36*v*sin(q),X+v*cos(q),Y+v*sin(q),2.5,j%2?'#ffc356':'#ffece2')
      }
     }break
    }
    case 20:{ // Hook follows a slack catenary; the chain straightens at contact.
     const v=clamp((f-.13)/.67),q=sin(v*PI),X=mix(a,x,q),Y=mix(b,y,q)-sin(v*tau)*r*1.2;
     const span=1.3*r*(1-q);
     let px=a,py=b;
     for(let i=1;i<=9;i++){
      const u=i/9,l=mix(a,X,u),h=mix(b,Y,u)+sin(PI*u)*span;
      line(px,py,l,h,2.8,'#52352f');line(px,py,l,h,1.3,'#ffd77a');
      if(i%2)arc(l,h,r*.103,0,6.27,1.4,ink,.54,v*5+i);
      px=l;py=h
     }
     stamp('M',X,Y+r*.23,r*.38,q*8,ink);arc(X,Y+r*.23,r*.55,v*6,2.8,2.7,ink,.88);break
    }
    case 21:{ // A pair of mirrors multiply the incident ray into falling petals.
     for(const dir of [-1,1]){
      const u=mix(a,x,t)+dir*r*.53*wave,v=mix(b,y,t)-r*dir*.92*wave;
      arc(u,v,r*(.35+.36*wave),0,6.275,2.3,ink,.62,dir*f*6);
      line(a,b,u,v,1.4,white);line(u,v,mix(u,x,t),mix(v,y,t),2.2,ink);
      for(let i=0;i<4;i++){
       const k=dir*(f*7+i*1.68),l=r*clamp((f-.35)*3.2);
       stamp('T',u+cos(k)*l,v+sin(k)*l+r*f*f,r*(.22+.09*cos(k)),k,dir===1?'#ff88af':white)
      }
     }break
    }
    case 22:{ // Undertow and spindrift
     const u=clamp((f-.14)/.58),X=mix(a,x,u),Y=mix(b,y,u)+r*.64;
     for(let i=0;i<4;i++){
      const n=X-r*i*.4;
      arc(n,Y+r*(.21+.12*i),r*(.64+i*.2),.15,2.6,1.7,i===1?white:ink,.44);
      const h=sin((i+1)*u*4.3)*r*.52;
      stamp('D',n,Y-h,r*.19,u*3.8,i%2?ink:white)
     }break
    }
    case 23:{ // Eight moving parasol ribs catch, then cast a curtain of rain
     const X=mix(a,x,t),Y=mix(b,y,t)-.65*r*wave,R=r*(.27+.76*sin(f*PI));
     for(let i=0;i<8;i++){
      const k=f*8+i*PI/4,u=X+R*cos(k),v=Y+.69*R*sin(k);
      line(X,Y,u,v,1.5,white);arc(X,Y,R,k,PI/4,2.8,ink,.69);
      const h=clamp((f-.28-.042*i)*3.2);
      if(h>0&&h<1)line(u+r*h*.5,v+r*(1.7*h-.6),u+r*(h*.5-.24),v+r*(1.7*h-.1),1.6,'#b8edff')
     }
     stamp('X',X,Y,r*.26,f*4,white);break
    }
    case 15:{ // the shadow raven folds its wings into the flame
     const dx=mix(a,x,t),dy=mix(b,y,t)-wave*r*.85;
     ctx.save();ctx.translate(dx,dy);ctx.scale(r,r);ctx.rotate(-.28+.66*t);
     for(let j of [-1,1]){
      ctx.save();ctx.scale(1,j);const k=.42+.62*abs(cos(f*17));
      ctx.beginPath();ctx.moveTo(.38,0);ctx.lineTo(.02,-k*.67);ctx.lineTo(-1,-k);
      ctx.lineTo(-.6,-k*.64);ctx.lineTo(-.86,-k*.58);ctx.lineTo(-.48,-k*.39);ctx.lineTo(-.64,-k*.31);ctx.lineTo(0,0);
      ctx.fillStyle='#553b92';ctx.strokeStyle='#fbdeff';ctx.lineWidth=.035;ctx.fill();ctx.stroke();ctx.restore()
     }
     stamp('G',.13,0,.58,.67,ink);ctx.restore();break
    }
   }
  }
  // The spirit follows its own route in stage coordinates. X spans the two
  // combatants and height is measured relative to a body, so no long thin
  // sprites on wide screens. The four art exposures follow the action beats.
  function spirit(job,f,cx,cy,x,y,r,ink){
   const i=job.model.pilot,book=sequences.get('soul'+(i>>2));
   if(!book?.image||f<.135||f>.905)return;
   const {A,B,self}=job,t=clamp((f-.135)/.77),bow=sin(t*PI);
   const u=clamp(t*1.68),go=u*u*(3-2*u),lift=sin(u*PI),full=job.model.nova;
   let X=go,Y=0,a=0,size=1,turn=false,step=min(3,Math.floor(t*4.6));
   switch(i){
    case 0:X=1.03*bow;Y=sin(t*tau)*.84;a=-.53*cos(t*tau);turn=t>.52;break;
    case 1:X=.08+.21*sin(t*PI);Y=.1+sin(PI*3*t)*.19;size=1.16;break;
    case 2:X=.88*go;Y=.49*sin(9*t)-.13;a=cos(t*9)*.35;break;
    case 3:X=.44+.35*cos(t*tau);Y=-.7*sin(t*tau);a=.62*cos(t*tau);turn=t<.5;break;
    case 4:X=clamp(1.26*go-.18);Y=.98*lift-.19;a=.65*(go-.6);break;
    case 5:X=.96*u;Y=1.3*(1-u*u)-.24;a=.18+.66*u;size=.92;break;
    case 6:X=.87*go;Y=.63*abs(sin(u*PI*2));a=-.24*cos(u*PI*2);break;
    case 7:X=.33+.54*t;Y=.08+1.03*sin(t*7);a=sin(t*7-1.6);size=1.11;break;
    case 8:X=go;Y=-.54*sin(PI*2*u);a=.5*cos(PI*2*u);break;
    case 9:X=.18+.63*go;Y=1.02*lift-.31;a=.6*(go-.25);break;
    case 10:X=go;Y=-.22+.24*abs(sin(u*8));a=.12*cos(8*u);size=1.08;break;
    case 11:X=.47+.31*sin(1.5*tau*t);Y=1.72*t-.64;a=.47*sin(t*8);step=[0,1,2,3,2,3,2,1][min(7,Math.floor(t*8))];break;
    case 12:X=u;Y=.29*lift-.24;a=.12*cos(u*PI);break;
    case 13:X=.22+.65*sin(t*PI);Y=.82*cos(t*tau);a=.54*sin(t*tau);turn=t>.59;break;
    case 14:X=.8*u;Y=1.14*sin(u*PI)-.5;a=-1+u*1.86;break;
    case 15:X=.81*go;Y=1.05-.91*go+.35*sin(9*t);a=.44-.37*cos(t*12);break;
    case 16:X=clamp((u-.21)*1.17);Y=-.31+.08*cos(22*t);a=.12*cos(13*t);size=1.07;break;
    case 17:X=.97*bow;Y=.48*abs(sin(3*PI*t))-.26;turn=t>.5;a=cos(t*11)*.22;break;
    case 18:X=.13+.83*u;Y=1.08*u-.18;a=-.26-.18*lift;break;
    case 19:X=.15+.51*go;Y=-.13+.19*sin(13*t);a=.12*cos(t*9);size=1.12;break;
    case 20:X=.95*go;Y=-.31+.72*lift;a=.54*(go-.5);break;
    case 21:X=.27+.39*go;Y=.13+.34*sin(2*PI*t);a=.26*cos(2*PI*t);break;
    case 22:X=.1+.84*go;Y=-.62+1.37*sin(PI*t);a=-.71+1.26*t;size=1.21;break;
    case 23:X=.12+.82*bow;Y=.92-t*1.41+.35*cos(10*t);a=.23+sin(7*t)*.49;turn=t>.54;break
   }
   const span=self?max(0,min(A.s*.85,w-A.x-A.s*.5)):B.x-A.x;
   const d=min((full?3.15:1.84)*r*size,h*.76,w*.37)*(.7+.3*bow);
   const px=max(d*.52,min(w-d*.52,A.x+span*(full?X:.15+.6*X)));
   const py=max(d*.54,min(h-d*.54,mix(A.y,y,X)-Y*r));
   ctx.save();
   ctx.globalAlpha=(full?.99:.79)*clamp(min(t*5.2,(1-t)*4.9));
   ctx.translate(px,py);ctx.rotate(a);if(turn)ctx.scale(-1,1);
   if(full){
    const wake=(t*3)%1;
    arc(-d*.18,d*.03,d*(.25+.15*wake),1.47,3.11,max(.8,2-1.5*wake),ink,.55);
    arc(-d*.15,0,d*.27,1.98,1.46,1.4,white,.84)
   }
   ctx.drawImage(book.image,...book.rects[(i%4)*4+step],-d/2,-d/2,d,d);ctx.restore()
  }
  function draw(job,ms){
   const {A,B,model,seq,joint,side,key:k,close,self,cast,beats,effects,block}=job;
   const f=(ms-job.t)/(job.duration||660);if(f<=0||f>=1)return;
   const p=sample(seq,f),cx=A.x+p.x,cy=A.y+p.y;
   const r=max(16,min((model.chief?.47:.397)*min(A.s,B.s),h*.31,94)),unit=A.s*p.k/100;
   const angle=p.angle*PI/180,grow=clamp(f*5),alpha=min(grow,clamp((1-f)*4));
   const ink=model.ink,hero=side>0;
   let [tx,ty]=model.tip;
   if(joint){
    const [jx,jy]=model.joint,a=sample(joint,f).angle*PI/180,x=tx-jx,y=ty-jy;
    tx=jx+cos(a)*x-sin(a)*y;ty=jy+sin(a)*x+cos(a)*y
   }
   const a=cx+((tx-50)*cos(angle)-(ty-50)*sin(angle))*unit,b=cy+((tx-50)*sin(angle)+(ty-50)*cos(angle))*unit;
   const end=B.x-side*B.s*.13,ey=B.y-B.s*.035;
   ctx.globalAlpha=alpha;
   if(!job.secondary&&(!model.score||f<.35)){
    // Back swing, bow string, shield brace, rotating sigil and conductor rings.
    const pull=sin(PI*clamp(f/.44));
    if('BE'.includes(k)&&f<.49){
     const e=a-side*r*.34,y=r*(.51+pull*.32),hand=e-side*r*pull;
     for(const d of [-1,1]){
      line(hand,b,e,b+y*d,1.25,white);line(e,b+y*d,a,b,2.4,ink)
     }
     stamp('B',a-side*r*pull*.48,b,r*.65,side<0?PI:0,ink)
    }else if('SMAPCDHNW'.includes(k)&&!cast&&f<.71){
     ctx.save();ctx.translate(a,b);ctx.scale(side,1);
     const theta=mix(-2.45,.83,clamp((f-.14)/.36));
     for(let i=0;i<2;i++)arc(-r*.38,0,r*(.79+i*.125),theta-1.5,1.52,i?1.4:3.6,i?white:ink);
     crest(k,0,0,r*(k==='C'?.38:.3),theta*.57,ink,f);
     ctx.restore()
    }else{
     for(let i=0;i<2;i++)arc(a,b,r*(.32+.25*pull),i*PI+f*8,2.65,1.65,i?white:ink,k==='J'?.62:1);
     crest(k,a,b,r*(.16+.23*grow),k==='K'?f*3:0,ink,f)
    }
   }
   const first=job.shatter?'X':k;
   if(model.score){
    phrases(job,f,a,b,cx,cy,end,ey,r,ink);
    if(model.pilot!=null&&(!self||model.nova)&&!job.secondary)solo(model.pilot,f,a,b,self?cx:end,self?cy:ey,r*(model.nova?.86:.82),ink);
    if(model.nova&&f>.14&&f<.82){
     const t=(f-.14)/.68;
     ctx.globalAlpha=.77*sin(t*PI);
     const nx=self?cx:end,ny=self?cy:ey;
     for(let j=0;j<5;j++){
      const q=j*tau/5+t*PI*.73,R=r*(1.58-.47*sin(t*PI));
      stamp(model.score.ink[j],nx+cos(q)*R,ny+sin(q)*R*.71,r*.29,q+.16,ink)
     }
    }
   }else if(!self&&f<.51){
    const q=clamp((f-.14)/.305);
    crest(k,mix(a,end,q),mix(b,ey,q)-sin(q*PI)*r*.44,r*.53,0,ink,f)
   }
   if(!self&&!job.dodge){
    for(let i=0;i<=beats;i++){
     const u=(f-.445-i*.075)/(beats?.23:.42);
     if(u<0||u>1)continue;
     strike(block?'H':first,end,ey+(i%2)*r*.32,r*(block||!model.score?1:.68),u,block?'#8bedff':ink,side)
    }
   }
   if(job.counter&&f>.54){
    const p=clamp((f-.54)*4.3);
    ctx.globalAlpha=alpha;stamp('S',mix(end,cx,p),mix(ey,cy,p)-r*sin(p*PI)*.6,r*.49,PI*p,white)
   }
   if(hero&&model.pilot!=null&&!job.secondary&&(job.magic||model.nova||cast&&!self))spirit(job,f,cx,cy,end,ey,r,ink);
   // Buffs stay at the caster, debuffs reach the victim. Sealed arts never emit a mark.
   const symbols=effects.length?effects:self?[k]:[];
   for(const [i,key] of symbols.entries()){
    const u=(f-.28-i*.067)/.55;if(u<=0||u>=1)continue;
    const ally=self||'H+'.includes(key)||(!hero&&'P'.includes(key));
    const x=ally?cx:end,y=ally?cy:ey,s=r*(.49+.51*sin(PI*u)),color=tints[key]||ink;
    ctx.globalAlpha=min(1,u*6,(1-u)*4);
    if(key==='H'||key==='X'){
     const q=key==='H'?1:-1;
     for(let j=0;j<4;j++)arc(x,y,s*1.1,j*PI/2+u*2.8*q,1.23,1.9,j%2?white:color,.93);
    }
    const sideX=x+(ally?side:-side)*r*(1.08-i*.43);
    crest(key,sideX,y+r*(.38-u*1.32),s*.36,(u-.5)*.6,color,f);
    if(key==='U'&&!quick)stamp(key,sideX+r*.21,y+r*(.35-u*1.11),s*.24,.48,color)
   }
  }
  return ms=>{
   ctx.clearRect(0,0,w,h);
   for(const job of jobs)draw(job,ms)
  }
 }
 // Demonstration uses the same actor paths and visible weapon joints as a
 // fight. It deliberately has no battle, save data, RNG or turn progression.
 function preview(main,base,hero,enemy,mode,viewer){
  if(reduced())return;
  const area=main.querySelector('.practiceDeck');if(!area)return;
  const actor={},d=S.foes[enemy];
  for(const id of [-1,0]){
   const el=area.querySelector('.u'+id+' .sprite');if(!el)return;
   const copy=actorCopy(el);
   actor[id]={el:copy,box:el.getBoundingClientRect(),id:id===0?enemy:hero}
  }
  const parry=mode===6;if(parry)mode=0;
  const z={viewer,a:mode<2?'end':mode===5?'surpass':'play',demo:area,actor,aim:0,hero};
  const events=[];
  if(mode<2){
   const move=d.moves.find(m=>mode?m.effect:m.attack)||d.moves[0],art=mode&&S.sorcery.arts[d.artId];
   events.push({type:'swing',index:0,n:mode?0:move.hits||1,guard:move.guard,effect:move.effect,spell:art?art.id:null});
   if(art)events.push({type:'word',index:0,n:art.name});
   if(parry)events.push({type:'block',index:-1},{type:'hit',index:0});
   else if(!mode)events.push({type:'hit',index:-1})
  }else{
   z.card={type:['锋','御','术'][mode-2]};
   events.push(mode===3||mode===5&&[3,7].includes(hero)?{type:'shield',index:-1}:{type:'hit',index:0});
   if(mode===4||mode===5)events.push({type:'word',index:-1,n:S.heroes[hero].skill})
  }
  return actors(main,base,z,events)
 }
 let warmed=false;
 function prime(){
  if(warmed||!sheets||!window.Path2D||!anim()?.until)return;
  warmed=true;
  anim().until(()=>{
   if(active||reduced()){warmed=false;return}
   const scene={panel:document.createElement('div')};
   const model=rig(0),A={x:300,y:54,s:92},B={x:65,y:54,s:98},rect={width:340,height:112};
   try{
    const plan=conduct(model.score,A,B,rect,-1,false,false,1);
    const paint=illustrate(scene,rect,[{A,B,model,...plan,side:-1,t:0,key:model.key,effects:['U']}]);
    paint?.(199);paint?.(348)
   }finally{if(scene.canvas)sheets.give(scene.canvas)}
  },700)
 }
 S.motion={warm,warmFilm,breathing,impact,plate,preview,before,run,replay,reduced,sync,stop}
})(globalThis.ShanhaiLib);
