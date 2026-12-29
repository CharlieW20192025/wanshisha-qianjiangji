/* 山海交锋 · 分解姿态、关节和兵器轨迹。动效没有写入权限，不读写战斗随机序列。 */
'use strict';
(function(S){
 const palette=['#ff945a','#7dd6ff','#89ffb8','#86e8ff','#ffa844','#ffd795','#cca5ff','#eed799','#6ee1ff','#ffe786','#ff8b6b','#e4b3ff','#b8f4ff','#ffa356','#9af6d3','#d4adff'];
 const reduced=()=>document.hidden||window.Motion136?.still()||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
 const assets=new Map();
 const url=(base,key,hero)=>base+'art/'+(hero>=12?'lady'+(hero-12):key+(1+Math.floor(hero/4)))+'.webp';
 function warm(base,hero){
  if(reduced())return;
  prime();
  for(const act of ['guard','strike','spell']){
   const src=url(base,act,hero);if(assets.has(src))continue;
   const im=new Image();assets.set(src,im);im.decoding='async';im.src=src;
   im.decode().catch(()=>assets.delete(src))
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
 const hands=Array.from('SHTJLBEKD$PbMQVG');
 const tips=[[97,42],[95,51],[81,32],[91,31],[94,31],[96,30],[95,27],[86,63],[83,32],[89,33],[96,39],[86,25],[94,31],[88,33],[92,35],[93,39]];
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
  return {seq,wrist,close,beats}
 }
 function rig(i){
  const d=S.foes[i],j=d.sigil?.art??i;
  const row=mounts[j],num=k=>+row.slice(k,k+2);
  return {score:foesById[i],key:row[0],joint:[num(1),num(3)],tip:[num(5),num(7)],plate:j,ink:keel[d.area],slot:d.sigil?.slot,chief:d.rank==='首领'}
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
 function before(main,r,a,k,aim){
  const focus=a==='aim'?aim:r.b?.target;if(a==='aim')a='play';
  if(reduced()||!r.b||!['end','play','reserve','interrupt','assist','potion','clock','delay','steal'].includes(a))return null;
  const arena=main.querySelector('.stage');if(!arena)return null;
  const rect=arena.getBoundingClientRect(),b=r.b,c=a==='reserve'?S.sorcery.forms[k]:a==='play'||a==='delay'?b.hand[k]:null;
  const actor={},live=S.alive(r),target=live.find(e=>e.i===focus)||live[0];
  if(!target)return null;
  for(const i of [-1,...live.map(e=>e.i)]){
   const el=arena.querySelector('.u'+i+' .sprite');if(!el)continue;
   const copy=el.cloneNode(true);copy.style.removeProperty('visibility');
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
  z.panel.remove();
  if(z.canvas)sheets?.give(z.canvas);
  for(const el of z.hidden)el.style.removeProperty('visibility')
 }
 anim()?.onClear(stop);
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
 function articulate(node,model,move,t,wrist){
  const frame=node.firstElementChild,body=frame.querySelector('.runeBody')||frame;
  if(!CSS.supports('clip-path','polygon(0 0,100% 0,0 100%)'))return;
  const arm=body.cloneNode(false),[x,y]=model.joint,[u,v]=model.tip,key=model.key;
  const dx=u-x,dy=v-y,d=Math.hypot(dx,dy),a=dx/d,b=dy/d;
  const broad='GFWNRZb'.includes(key),width=broad?23:'CSBPHM'.includes(key)?13:16;
  const pt=(i,j)=>+(x+i*a-j*b).toFixed(2)+'% '+(+(y+i*b+j*a).toFixed(2))+'%';
  // Transparent areas of the atlas remain transparent. Only the limb moves.
  const cut=(h,w)=>[pt(h,-w*.5),pt(12,-w),pt(84,-w*1.32),pt(84,w*1.32),pt(12,w),pt(h,w*.5),pt(h-3,0),pt(h,-w*.5)];
  arm.style.clipPath='polygon('+cut(-5,width+1)+')';
  body.style.clipPath='polygon(evenodd,'+[pt(-160,-160),pt(-160,160),pt(160,160),pt(160,-160),pt(-160,-160),...cut(3,width-2)].join(',')+')';
  arm.style.transformOrigin=x+'% '+y+'%';arm.dataset.joint=key;
  body.after(arm);
  const wind=(v<y-12&&u>x?-1:1)*(broad?16:'HSMAC'.includes(key)?27:19);
  const seq=wrist.map(f=>pose(f.offset,0,0,f.angle*wind));
  move(arm,seq,660,t);
  return seq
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
  const scene=active={panel,ids,hidden:new Set(),replay:z.replay,demo:z.demo};sync(main);
  let end=660,clock;
  function move(el,frames,duration,delay=0){
   if(!el)return;
   end=max(end,delay+duration);
   const step=el.animate(frames.map(({offset,x,y,angle,k,opacity})=>({offset,opacity,
    transform:'translate3d('+x+'px,'+y+'px,0) rotate('+angle+'deg) scale('+k+')'})),
    {duration:duration*speed,delay:delay*speed,fill:'both',easing:'linear'});
   if(!clock)clock=step
  }
  function swing(id,to,t,model,count,cast,self,effects){
   const node=fig[id],A=at[id],B=at[to]||A,side=id<0?1:-1;
   const {key,score}=model;
   const {seq,wrist,close,beats:repeats}=conduct(score,A,B,rect,side,cast,self,count);
   node.dataset.steps=score.steps;node.dataset.ink=score.ink;
   node.style.zIndex=3;
   node.dataset.move=self?'ward':cast?'spell':key;
   node.dataset.style=key;node.dataset.effect=effects.join('');
   move(node,seq,660,t);
   const wheel=node.querySelector('.runeWheel');
   if(wheel)move(wheel,[pose(0),pose(.23,0,0,16,.9,.82),pose(.46,0,0,cast?-58:-24,cast?.86:.52,.38),pose(.78,0,0,-7,.83,.74),pose(1)],660,t);
   const foot=node.querySelector('.runeBase');
   if(foot)move(foot,[pose(0),pose(.28,0,0,0,.8,0),pose(.68,0,0,0,.8,0),pose(1)],660,t);
   const joint=id>=0&&model.joint?articulate(node,model,move,t,wrist):null;
   jobs.push({A,B,seq,key,model,effects,joint,t,side,self,cast,close,count,beats:repeats});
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
  const type=card?.type,ward=type==='御'&&!targets.length;
  const heroAct=incoming||ward?'guard':type==='锋'?'strike':'spell';
  let lastPose='',prior=hero.style.backgroundImage,origin=hero.style.backgroundPosition;
  function change(ms){
   if(z.a==='assist')return;
   const key=ms>(incoming?end-106:526)?'idle':heroAct==='strike'&&ms<121?'guard':heroAct;
   if(lastPose===key)return;
   if(key==='idle'){hero.style.backgroundImage=prior;hero.style.backgroundPosition=origin;lastPose=key;return}
   const src=url(base,key,z.hero);if(!assets.get(src)?.naturalWidth)return;
    if(z.hero>=12)hero.style.backgroundPosition=key==='guard'?'100% 0%':key==='strike'?'0% 100%':'100% 100%';
   hero.style.backgroundImage='url("'+src+'")';lastPose=key
  }
  if(incoming){
   for(const [j,m] of marks.entries()){
    const t=202*j,model=rig(z.actor[m.index].id),index=events.indexOf(m);
    const effects=events.slice(index+1,j+1<marks.length?events.indexOf(marks[j+1]):undefined).filter(e=>e.index===-1);
    const wounds=effects.some(e=>e.type==='hit'),dodge=!wounds&&effects.some(e=>e.n==='闪避');
    const spell=m.spell==null?null:S.sorcery.arts[m.spell],cast=spell&&events.some(e=>e.index===m.index&&e.n===spell.name)?spell.code:'';
    const keys=[m.effect,...cast].filter(Boolean).map(s=>glyph(arcane,s)).filter(Boolean);
    const local=!m.n&&!/[弱惧毒锚烧阻迷掠溺篡蚀摧蝶散断噤冰焦破藏裂箭迟锁丧钝扰税剥缄没怯禁耗溃埋压拆a-x]/.test((m.effect||'')+cast);
    if(m.guard)keys.push('H');
    swing(m.index,local?m.index:-1,t,model,m.n,!m.n,local,[...new Set(keys)]);
    const job=jobs.at(-1);job.magic=!!cast;job.block=m.n&&!wounds&&!dodge;job.dodge=dodge;
    if(m.n)recoil(-1,t+(dodge?164:294),!wounds,!arena&&j===marks.length-1,dodge);
    if(targets.includes(m.index))job.counter=true
   }
   if(!marks.length)move(fig[-1],[pose(0),pose(.4,0,A.s*.035,-5,.95),pose(1)],375);
  }else{
   const action=z.a,attack=targets.length||['interrupt','clock','steal'].includes(action);
   const key=hands[z.hero],ink=palette[z.hero],model={key,pilot:z.hero,tip:tips[z.hero],ink,score:captains[3*z.hero+(heroAct==='strike'?0:ward?1:2)]};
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
   for(const id of targets)recoil(id,294,!hit.some(e=>e.index===id&&e.type==='hit'),!arena?.querySelector('.u'+id));
  }
  const paint=jobs.length?illustrate(scene,rect,jobs):null;
  const start=performance.now(),frame=anim()?.frame||requestAnimationFrame;
  const mobile=window.matchMedia?.('(pointer:coarse)').matches;
  let lastDraw=-100;
  function tick(now){
   if(active!==scene)return;
   if(reduced()||z.demo&&!z.demo.isConnected||!panel.isConnected||!main.isConnected){stop();return}
   const ms=(clock?.currentTime??max(0,now-start))/speed;
   if(ms>=end){stop();return}
   change(ms);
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
   actor[i]={el:el.cloneNode(true),box:el.getBoundingClientRect(),id:e.id};
   const old=i<0?prev.hero:prev.crew[i];if(!old)continue;
   if(e.hp<old.hp)events.push({index:i,type:'hit',n:old.hp-e.hp});
   else if(e.armor<old.armor)events.push({index:i,type:'block',n:old.armor-e.armor})
  }
  if(attack)events.unshift({type:'swing',index:action.actor,n:action.hits??Number(action.hit>0),effect:action.effect,guard:action.guard});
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
  const dpr=min(devicePixelRatio||1,lean?1.12:1.7,Math.sqrt((lean?168000:490000)/(w*h)));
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
    stamp(key,0,0,r*(.4+q*.38),0,tint)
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
    brush(wind,a,b,r*(.32+.63*u),u,ink,facing,0)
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
    brush(shot,px,py,r*(self?.51:.66),at,color,side,rotating?angle:0)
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
    brush(mark,mx+delta*side,my-delta*.71,r*(.46+sin(u*PI)*.74)*(j===2?1:.79),u,tints[mark]||ink,side,0)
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
  function draw(job,ms){
   const {A,B,model,seq,joint,side,key:k,close,self,cast,beats,effects,block}=job;
   const f=(ms-job.t)/660;if(f<=0||f>=1)return;
   const p=sample(seq,f),cx=A.x+p.x,cy=A.y+p.y;
   const r=max(16,min((model.chief?.53:.43)*min(A.s,B.s),h*.31,94)),unit=A.s*p.k/100;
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
    if(model.pilot!=null&&!self&&!job.secondary)solo(model.pilot,f,a,b,end,ey,r,ink)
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
 function preview(main,base,hero,enemy,mode){
  if(reduced())return;
  const area=main.querySelector('.practiceDeck');if(!area)return;
  const actor={},d=S.foes[enemy];
  for(const id of [-1,0]){
   const el=area.querySelector('.u'+id+' .sprite');if(!el)return;
   const copy=el.cloneNode(true);copy.style.removeProperty('visibility');
   actor[id]={el:copy,box:el.getBoundingClientRect(),id:id===0?enemy:hero}
  }
  const z={a:mode<2?'end':'play',demo:area,actor,aim:0,hero};
  const events=[];
  if(mode<2){
   const move=d.moves.find(m=>mode?m.effect:m.attack)||d.moves[0],art=mode&&S.sorcery.arts[d.artId];
   events.push({type:'swing',index:0,n:mode?0:move.hits||1,guard:move.guard,effect:move.effect,spell:art?art.id:null});
   if(art)events.push({type:'word',index:0,n:art.name});
   if(!mode)events.push({type:'hit',index:-1})
  }else{
   z.card={type:['锋','御','术'][mode-2]};
   events.push(mode===3?{type:'shield',index:-1}:{type:'hit',index:0});
   if(mode===4)events.push({type:'word',index:-1,n:S.heroes[hero].skill})
  }
  actors(main,base,z,events)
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
 S.motion={warm,preview,before,run,replay,reduced,sync,stop}
})(globalThis.ShanhaiLib);
