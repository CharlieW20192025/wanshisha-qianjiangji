// 万界狂想曲 | 主程序和影片一起更新。仅管理本游戏的缓存。
const CACHE_NAME = 'wanshisha-v136-crisp-storage1-win1-web-hd2177-universe134-origin134-origin134b-origin134c-origin134d-origin134e-origin134f-gate134-mail4-album2-brocade487a7e31b3-lp54aa5df6dd-qf516b185da6-cache';
// Refresh only the revised Gemini portraits, retaining other cached art.
const PORTRAIT_REVISION = '76-hd2';
const isUpdatedPortrait = path => /^portraits\/wss_gm_\d+\.webp$/.test(path);
const MEDIA='wanshisha-portraits-v1';
const MOVIE='heyin-duet.mp4';
const onlineHD=[MOVIE];
const onlineLite=onlineHD.map(n=>n.replace('.mp4','-lite.mp4'));
const filmArt=p=>/^ink\/(?:heyin(?:109|114)|double109|crossing109|strip(?:109|114))\.webp$/.test(p);
const shanhaiFresh=new Set(["shanhai/art/foe13.webp","shanhai/art/foe8.webp"]);
const filmFile=p=>onlineHD.includes(p)||onlineLite.includes(p)||p==='ink/heyin109.mp4';
const INK=["ink/bg_autumn.webp", "ink/bg_classical.webp", "ink/bg_ev_expedition.webp", "ink/bg_ev_market.webp", "ink/bg_ev_quiz.webp", "ink/bg_ev_trial.webp", "ink/bg_ev_war.webp", "ink/bg_lol_demacia.webp", "ink/bg_lol_freljord.webp", "ink/bg_lol_ionia.webp", "ink/bg_lol_noxus.webp", "ink/bg_lol_piltover.webp", "ink/bg_lol_shurima.webp", "ink/bg_prestige_neon.webp", "ink/bg_spring.webp", "ink/bg_summer.webp", "ink/bg_winter.webp", "ink/cait-fire.webp", "ink/cait-leap.webp", "ink/cait-run.webp", "ink/chase.webp", "ink/city.webp", "ink/dragon_1.webp", "ink/dragon_10.webp", "ink/dragon_2.webp", "ink/dragon_3.webp", "ink/dragon_4.webp", "ink/dragon_5.webp", "ink/dragon_6.webp", "ink/dragon_7.webp", "ink/dragon_8.webp", "ink/dragon_9.webp", "ink/ico_chest.webp", "ink/ico_key.webp", "ink/ico_material.webp", "ink/ico_relic.webp", "ink/ico_shard.webp", "ink/ico_talisman.webp", "ink/ico_token.webp", "ink/ico_voucher.webp", "ink/jinx-kiss.webp", "ink/jinx-leap.webp", "ink/jinx-run.webp", "ink/jinx-slide.webp", "ink/shot.webp"];
const ART=["ahri.webp","alexander.webp","bg_autumn.webp","bg_classical.webp","bg_ev_expedition.webp","bg_ev_market.webp","bg_ev_quiz.webp","bg_ev_trial.webp","bg_ev_war.webp","bg_lol_demacia.webp","bg_lol_freljord.webp","bg_lol_ionia.webp","bg_lol_noxus.webp","bg_lol_piltover.webp","bg_lol_shurima.webp","bg_prestige_neon.webp","bg_spring.webp","bg_summer.webp","bg_winter.webp","caesar.webp","caocao.webp","chase_caitlyn_angry.webp","chase_caitlyn.webp","chase_jinx_taunt.webp","chase_jinx.webp","classical_general.webp","classical_monarch.webp","classical_philosopher.webp","classical_queen.webp","cover_5a_dreamcore.webp","diaochan.webp","dragon_1.webp","dragon_10.webp","dragon_2.webp","dragon_3.webp","dragon_4.webp","dragon_5.webp","dragon_6.webp","dragon_7.webp","dragon_8.webp","dragon_9.webp","dufu.webp","east_assassin.webp","east_craftsman.webp","east_dark_strategist.webp","east_explorer.webp","east_female_general.webp","east_monk_sage.webp","east_musician.webp","east_titan.webp","east_tyrant.webp","einstein.webp","enlight_general.webp","enlight_musician.webp","enlight_philosopher.webp","genghis.webp","guanyu.webp","h_1.webp","h_10.webp","h_100.webp","h_1000.webp","h_1001.webp","h_1003.webp","h_1004.webp","h_1005.webp","h_1006.webp","h_1007.webp","h_1008.webp","h_1009.webp","h_101.webp","h_1010.webp","h_1011.webp","h_1012.webp","h_1013.webp","h_1014.webp","h_1015.webp","h_1016.webp","h_1017.webp","h_1018.webp","h_1019.webp","h_102.webp","h_1020.webp","h_1021.webp","h_1022.webp","h_1023.webp","h_1024.webp","h_1025.webp","h_1026.webp","h_1027.webp","h_1028.webp","h_1029.webp","h_103.webp","h_1030.webp","h_1031.webp","h_1032.webp","h_1033.webp","h_1034.webp","h_1035.webp","h_1036.webp","h_1037.webp","h_1038.webp","h_1039.webp","h_104.webp","h_1040.webp","h_1041.webp","h_1042.webp","h_1043.webp","h_1044.webp","h_1045.webp","h_1046.webp","h_1047.webp","h_1048.webp","h_1049.webp","h_105.webp","h_1050.webp","h_1051.webp","h_1052.webp","h_1053.webp","h_1054.webp","h_1055.webp","h_1056.webp","h_1057.webp","h_1058.webp","h_1059.webp","h_106.webp","h_1060.webp","h_1061.webp","h_1062.webp","h_1063.webp","h_1064.webp","h_1065.webp","h_1066.webp","h_1067.webp","h_1068.webp","h_1069.webp","h_1070.webp","h_1071.webp","h_1072.webp","h_1073.webp","h_1074.webp","h_1075.webp","h_1076.webp","h_1077.webp","h_1078.webp","h_1079.webp","h_1080.webp","h_1081.webp","h_1082.webp","h_1083.webp","h_1084.webp","h_1085.webp","h_1086.webp","h_1087.webp","h_1088.webp","h_1089.webp","h_1090.webp","h_1091.webp","h_1092.webp","h_1093.webp","h_1094.webp","h_1095.webp","h_1096.webp","h_1097.webp","h_1098.webp","h_1099.webp","h_11.webp","h_1100.webp","h_1101.webp","h_1102.webp","h_1103.webp","h_1104.webp","h_1105.webp","h_1106.webp","h_1107.webp","h_1108.webp","h_1109.webp","h_1110.webp","h_1111.webp","h_1112.webp","h_1113.webp","h_1114.webp","h_1115.webp","h_1116.webp","h_1117.webp","h_1118.webp","h_1119.webp","h_112.webp","h_1120.webp","h_1121.webp","h_1122.webp","h_1123.webp","h_1124.webp","h_1125.webp","h_1126.webp","h_1127.webp","h_1128.webp","h_1129.webp","h_113.webp","h_1130.webp","h_1131.webp","h_1132.webp","h_1133.webp","h_1134.webp","h_1135.webp","h_1136.webp","h_1137.webp","h_1138.webp","h_1139.webp","h_114.webp","h_1140.webp","h_1141.webp","h_1142.webp","h_1143.webp","h_1144.webp","h_1145.webp","h_1146.webp","h_1147.webp","h_1148.webp","h_1149.webp","h_115.webp","h_1150.webp","h_1151.webp","h_1152.webp","h_1153.webp","h_1154.webp","h_1155.webp","h_1156.webp","h_1157.webp","h_1158.webp","h_1159.webp","h_116.webp","h_1160.webp","h_1162.webp","h_1163.webp","h_1164.webp","h_1165.webp","h_1166.webp","h_1167.webp","h_1168.webp","h_1169.webp","h_1170.webp","h_1171.webp","h_1172.webp","h_1173.webp","h_1174.webp","h_1175.webp","h_1176.webp","h_1177.webp","h_1179.webp","h_118.webp","h_1180.webp","h_1181.webp","h_1182.webp","h_1184.webp","h_1185.webp","h_1188.webp","h_1189.webp","h_119.webp","h_1190.webp","h_1191.webp","h_1194.webp","h_1197.webp","h_12.webp","h_120.webp","h_1206.webp","h_1209.webp","h_121.webp","h_1212.webp","h_1215.webp","h_1217.webp","h_1218.webp","h_1219.webp","h_122.webp","h_1221.webp","h_1223.webp","h_1224.webp","h_1229.webp","h_123.webp","h_1230.webp","h_1233.webp","h_1234.webp","h_1237.webp","h_1239.webp","h_124.webp","h_1243.webp","h_1245.webp","h_1247.webp","h_1248.webp","h_1251.webp","h_1252.webp","h_1253.webp","h_1257.webp","h_1259.webp","h_126.webp","h_1261.webp","h_1266.webp","h_1267.webp","h_1268.webp","h_1269.webp","h_127.webp","h_1270.webp","h_1271.webp","h_1272.webp","h_1275.webp","h_1278.webp","h_128.webp","h_1281.webp","h_1282.webp","h_1283.webp","h_1289.webp","h_1290.webp","h_1292.webp","h_1293.webp","h_1299.webp","h_13.webp","h_130.webp","h_1300.webp","h_1301.webp","h_1302.webp","h_1304.webp","h_1305.webp","h_1307.webp","h_1308.webp","h_131.webp","h_1310.webp","h_1311.webp","h_1312.webp","h_1314.webp","h_1316.webp","h_1317.webp","h_1319.webp","h_132.webp","h_1320.webp","h_1323.webp","h_1324.webp","h_1325.webp","h_1326.webp","h_133.webp","h_1330.webp","h_1332.webp","h_1335.webp","h_1338.webp","h_1339.webp","h_1341.webp","h_1342.webp","h_1343.webp","h_1344.webp","h_1345.webp","h_1346.webp","h_1347.webp","h_1350.webp","h_1351.webp","h_1353.webp","h_1354.webp","h_1355.webp","h_1358.webp","h_1363.webp","h_1364.webp","h_1365.webp","h_1368.webp","h_1371.webp","h_1373.webp","h_1376.webp","h_1377.webp","h_1380.webp","h_1381.webp","h_1383.webp","h_1385.webp","h_1389.webp","h_139.webp","h_1391.webp","h_1394.webp","h_1395.webp","h_1396.webp","h_1398.webp","h_1399.webp","h_14.webp","h_1401.webp","h_1403.webp","h_1404.webp","h_1405.webp","h_1406.webp","h_1407.webp","h_1409.webp","h_1410.webp","h_1411.webp","h_1412.webp","h_1413.webp","h_1414.webp","h_1416.webp","h_1417.webp","h_1419.webp","h_142.webp","h_1420.webp","h_1425.webp","h_1428.webp","h_143.webp","h_1430.webp","h_1431.webp","h_1434.webp","h_1435.webp","h_1437.webp","h_1438.webp","h_144.webp","h_1440.webp","h_1441.webp","h_1443.webp","h_1446.webp","h_1447.webp","h_1449.webp","h_145.webp","h_1450.webp","h_1451.webp","h_1452.webp","h_1455.webp","h_1456.webp","h_1457.webp","h_1458.webp","h_146.webp","h_1461.webp","h_1463.webp","h_1464.webp","h_1467.webp","h_147.webp","h_1470.webp","h_1471.webp","h_1472.webp","h_1473.webp","h_1477.webp","h_1478.webp","h_1479.webp","h_148.webp","h_1480.webp","h_1482.webp","h_1485.webp","h_1486.webp","h_1488.webp","h_149.webp","h_1490.webp","h_1491.webp","h_1494.webp","h_1497.webp","h_1498.webp","h_15.webp","h_150.webp","h_1500.webp","h_1503.webp","h_1504.webp","h_1506.webp","h_1507.webp","h_1508.webp","h_1509.webp","h_151.webp","h_1510.webp","h_1511.webp","h_1512.webp","h_1513.webp","h_1518.webp","h_152.webp","h_1521.webp","h_1522.webp","h_1523.webp","h_1524.webp","h_1526.webp","h_1527.webp","h_1530.webp","h_1532.webp","h_1533.webp","h_1534.webp","h_1535.webp","h_1536.webp","h_1537.webp","h_1539.webp","h_1541.webp","h_1542.webp","h_1543.webp","h_1545.webp","h_1546.webp","h_1548.webp","h_1551.webp","h_1554.webp","h_1556.webp","h_1557.webp","h_156.webp","h_1560.webp","h_1562.webp","h_1563.webp","h_1564.webp","h_1566.webp","h_1568.webp","h_1569.webp","h_1572.webp","h_1575.webp","h_1577.webp","h_1578.webp","h_158.webp","h_1581.webp","h_1584.webp","h_1585.webp","h_1587.webp","h_1590.webp","h_1593.webp","h_1595.webp","h_1596.webp","h_1598.webp","h_1599.webp","h_16.webp","h_1602.webp","h_1603.webp","h_1605.webp","h_1608.webp","h_161.webp","h_1610.webp","h_1611.webp","h_1612.webp","h_1613.webp","h_1614.webp","h_1617.webp","h_162.webp","h_1620.webp","h_1623.webp","h_1626.webp","h_1627.webp","h_1629.webp","h_1632.webp","h_1635.webp","h_1637.webp","h_1638.webp","h_1639.webp","h_164.webp","h_1641.webp","h_1643.webp","h_1644.webp","h_1647.webp","h_1649.webp","h_1650.webp","h_1652.webp","h_1653.webp","h_1656.webp","h_1657.webp","h_1659.webp","h_166.webp","h_1662.webp","h_167.webp","h_1677.webp","h_1683.webp","h_1684.webp","h_169.webp","h_1693.webp","h_1695.webp","h_1696.webp","h_1698.webp","h_17.webp","h_170.webp","h_1700.webp","h_1701.webp","h_1702.webp","h_1703.webp","h_1704.webp","h_1705.webp","h_1708.webp","h_171.webp","h_1711.webp","h_1712.webp","h_1714.webp","h_1717.webp","h_1719.webp","h_1722.webp","h_1726.webp","h_173.webp","h_1734.webp","h_1735.webp","h_1737.webp","h_1740.webp","h_1746.webp","h_1748.webp","h_1751.webp","h_1752.webp","h_1754.webp","h_1755.webp","h_1757.webp","h_1758.webp","h_1759.webp","h_1760.webp","h_1761.webp","h_1764.webp","h_1765.webp","h_1767.webp","h_177.webp","h_1770.webp","h_1773.webp","h_1776.webp","h_1778.webp","h_1779.webp","h_1782.webp","h_1785.webp","h_1788.webp","h_1791.webp","h_1794.webp","h_1797.webp","h_1798.webp","h_1799.webp","h_180.webp","h_1800.webp","h_1801.webp","h_1802.webp","h_1803.webp","h_1804.webp","h_1806.webp","h_1809.webp","h_1812.webp","h_1814.webp","h_1815.webp","h_182.webp","h_183.webp","h_1831.webp","h_1832.webp","h_1839.webp","h_184.webp","h_1840.webp","h_1841.webp","h_185.webp","h_1858.webp","h_186.webp","h_1865.webp","h_1871.webp","h_188.webp","h_1887.webp","h_19.webp","h_1910.webp","h_1914.webp","h_1920.webp","h_1939.webp","h_195.webp","h_1966.webp","h_1967.webp","h_1975.webp","h_198.webp","h_1981.webp","h_1990.webp","h_1995.webp","h_2.webp","h_20.webp","h_200.webp","h_2003.webp","h_2009.webp","h_2017.webp","h_2025.webp","h_204.webp","h_2041.webp","h_2053.webp","h_208.webp","h_209.webp","h_2091.webp","h_2092.webp","h_210.webp","h_2108.webp","h_212.webp","h_2125.webp","h_213.webp","h_214.webp","h_215.webp","h_216.webp","h_2163.webp","h_2166.webp","h_2169.webp","h_217.webp","h_2172.webp","h_2175.webp","h_2176.webp","h_218.webp","h_219.webp","h_22.webp","h_220.webp","h_222.webp","h_224.webp","h_226.webp","h_227.webp","h_228.webp","h_229.webp","h_23.webp","h_230.webp","h_231.webp","h_232.webp","h_233.webp","h_234.webp","h_237.webp","h_238.webp","h_24.webp","h_240.webp","h_241.webp","h_242.webp","h_243.webp","h_244.webp","h_245.webp","h_247.webp","h_248.webp","h_249.webp","h_25.webp","h_250.webp","h_252.webp","h_253.webp","h_254.webp","h_256.webp","h_257.webp","h_26.webp","h_267.webp","h_268.webp","h_270.webp","h_271.webp","h_273.webp","h_275.webp","h_276.webp","h_279.webp","h_28.webp","h_281.webp","h_282.webp","h_284.webp","h_285.webp","h_29.webp","h_290.webp","h_292.webp","h_293.webp","h_294.webp","h_297.webp","h_3.webp","h_30.webp","h_300.webp","h_301.webp","h_302.webp","h_303.webp","h_304.webp","h_305.webp","h_306.webp","h_307.webp","h_308.webp","h_309.webp","h_31.webp","h_311.webp","h_313.webp","h_316.webp","h_318.webp","h_319.webp","h_32.webp","h_320.webp","h_321.webp","h_322.webp","h_323.webp","h_324.webp","h_328.webp","h_330.webp","h_331.webp","h_332.webp","h_334.webp","h_335.webp","h_336.webp","h_338.webp","h_34.webp","h_340.webp","h_342.webp","h_343.webp","h_344.webp","h_345.webp","h_346.webp","h_347.webp","h_348.webp","h_350.webp","h_351.webp","h_354.webp","h_355.webp","h_357.webp","h_359.webp","h_36.webp","h_360.webp","h_361.webp","h_362.webp","h_363.webp","h_364.webp","h_365.webp","h_366.webp","h_367.webp","h_368.webp","h_369.webp","h_37.webp","h_370.webp","h_371.webp","h_372.webp","h_373.webp","h_374.webp","h_376.webp","h_377.webp","h_378.webp","h_379.webp","h_38.webp","h_380.webp","h_381.webp","h_382.webp","h_383.webp","h_385.webp","h_387.webp","h_388.webp","h_39.webp","h_390.webp","h_391.webp","h_393.webp","h_397.webp","h_398.webp","h_399.webp","h_4.webp","h_40.webp","h_400.webp","h_401.webp","h_402.webp","h_403.webp","h_406.webp","h_407.webp","h_408.webp","h_409.webp","h_41.webp","h_410.webp","h_411.webp","h_412.webp","h_413.webp","h_414.webp","h_415.webp","h_416.webp","h_419.webp","h_42.webp","h_420.webp","h_421.webp","h_422.webp","h_423.webp","h_424.webp","h_425.webp","h_426.webp","h_43.webp","h_431.webp","h_433.webp","h_434.webp","h_435.webp","h_436.webp","h_437.webp","h_438.webp","h_439.webp","h_44.webp","h_442.webp","h_443.webp","h_444.webp","h_446.webp","h_449.webp","h_450.webp","h_451.webp","h_453.webp","h_46.webp","h_460.webp","h_464.webp","h_466.webp","h_467.webp","h_47.webp","h_470.webp","h_474.webp","h_475.webp","h_476.webp","h_477.webp","h_478.webp","h_479.webp","h_48.webp","h_480.webp","h_481.webp","h_482.webp","h_483.webp","h_484.webp","h_485.webp","h_486.webp","h_487.webp","h_488.webp","h_489.webp","h_49.webp","h_490.webp","h_491.webp","h_492.webp","h_493.webp","h_494.webp","h_495.webp","h_496.webp","h_497.webp","h_498.webp","h_5.webp","h_50.webp","h_500.webp","h_501.webp","h_502.webp","h_503.webp","h_504.webp","h_51.webp","h_510.webp","h_512.webp","h_513.webp","h_514.webp","h_516.webp","h_517.webp","h_518.webp","h_52.webp","h_520.webp","h_521.webp","h_523.webp","h_526.webp","h_529.webp","h_53.webp","h_530.webp","h_534.webp","h_535.webp","h_536.webp","h_538.webp","h_539.webp","h_54.webp","h_540.webp","h_541.webp","h_542.webp","h_543.webp","h_544.webp","h_545.webp","h_546.webp","h_547.webp","h_548.webp","h_549.webp","h_55.webp","h_550.webp","h_551.webp","h_552.webp","h_553.webp","h_554.webp","h_555.webp","h_557.webp","h_558.webp","h_56.webp","h_562.webp","h_565.webp","h_566.webp","h_567.webp","h_569.webp","h_57.webp","h_570.webp","h_571.webp","h_572.webp","h_573.webp","h_574.webp","h_576.webp","h_58.webp","h_581.webp","h_582.webp","h_584.webp","h_585.webp","h_586.webp","h_587.webp","h_588.webp","h_589.webp","h_59.webp","h_590.webp","h_591.webp","h_592.webp","h_593.webp","h_594.webp","h_595.webp","h_596.webp","h_599.webp","h_6.webp","h_60.webp","h_601.webp","h_602.webp","h_605.webp","h_606.webp","h_607.webp","h_608.webp","h_609.webp","h_61.webp","h_610.webp","h_611.webp","h_612.webp","h_613.webp","h_614.webp","h_616.webp","h_617.webp","h_618.webp","h_619.webp","h_62.webp","h_620.webp","h_621.webp","h_622.webp","h_623.webp","h_624.webp","h_625.webp","h_626.webp","h_627.webp","h_629.webp","h_63.webp","h_630.webp","h_632.webp","h_633.webp","h_636.webp","h_637.webp","h_638.webp","h_639.webp","h_64.webp","h_640.webp","h_641.webp","h_642.webp","h_643.webp","h_644.webp","h_645.webp","h_646.webp","h_647.webp","h_648.webp","h_649.webp","h_65.webp","h_650.webp","h_651.webp","h_653.webp","h_654.webp","h_657.webp","h_659.webp","h_66.webp","h_660.webp","h_662.webp","h_666.webp","h_667.webp","h_668.webp","h_669.webp","h_67.webp","h_670.webp","h_671.webp","h_672.webp","h_673.webp","h_674.webp","h_675.webp","h_678.webp","h_68.webp","h_680.webp","h_681.webp","h_682.webp","h_683.webp","h_684.webp","h_685.webp","h_687.webp","h_688.webp","h_689.webp","h_69.webp","h_690.webp","h_691.webp","h_692.webp","h_693.webp","h_694.webp","h_695.webp","h_696.webp","h_698.webp","h_699.webp","h_7.webp","h_70.webp","h_701.webp","h_704.webp","h_705.webp","h_706.webp","h_71.webp","h_711.webp","h_712.webp","h_713.webp","h_714.webp","h_716.webp","h_717.webp","h_718.webp","h_72.webp","h_720.webp","h_722.webp","h_723.webp","h_725.webp","h_727.webp","h_729.webp","h_73.webp","h_730.webp","h_731.webp","h_732.webp","h_733.webp","h_734.webp","h_735.webp","h_736.webp","h_737.webp","h_739.webp","h_74.webp","h_740.webp","h_741.webp","h_742.webp","h_745.webp","h_746.webp","h_748.webp","h_749.webp","h_75.webp","h_750.webp","h_752.webp","h_753.webp","h_754.webp","h_755.webp","h_756.webp","h_757.webp","h_758.webp","h_759.webp","h_760.webp","h_761.webp","h_764.webp","h_766.webp","h_77.webp","h_770.webp","h_771.webp","h_772.webp","h_773.webp","h_774.webp","h_776.webp","h_777.webp","h_779.webp","h_78.webp","h_780.webp","h_783.webp","h_784.webp","h_786.webp","h_787.webp","h_788.webp","h_789.webp","h_790.webp","h_791.webp","h_792.webp","h_793.webp","h_794.webp","h_798.webp","h_799.webp","h_8.webp","h_80.webp","h_801.webp","h_802.webp","h_803.webp","h_804.webp","h_805.webp","h_806.webp","h_807.webp","h_808.webp","h_810.webp","h_811.webp","h_812.webp","h_813.webp","h_814.webp","h_815.webp","h_817.webp","h_818.webp","h_819.webp","h_82.webp","h_820.webp","h_821.webp","h_822.webp","h_823.webp","h_824.webp","h_826.webp","h_83.webp","h_830.webp","h_831.webp","h_832.webp","h_834.webp","h_835.webp","h_836.webp","h_837.webp","h_838.webp","h_839.webp","h_840.webp","h_844.webp","h_845.webp","h_846.webp","h_847.webp","h_848.webp","h_850.webp","h_853.webp","h_854.webp","h_855.webp","h_856.webp","h_857.webp","h_858.webp","h_859.webp","h_860.webp","h_861.webp","h_862.webp","h_863.webp","h_864.webp","h_865.webp","h_866.webp","h_868.webp","h_869.webp","h_870.webp","h_871.webp","h_872.webp","h_873.webp","h_874.webp","h_875.webp","h_876.webp","h_877.webp","h_878.webp","h_879.webp","h_88.webp","h_880.webp","h_881.webp","h_882.webp","h_883.webp","h_884.webp","h_885.webp","h_886.webp","h_887.webp","h_888.webp","h_889.webp","h_89.webp","h_890.webp","h_891.webp","h_892.webp","h_893.webp","h_894.webp","h_895.webp","h_896.webp","h_897.webp","h_898.webp","h_9.webp","h_900.webp","h_901.webp","h_902.webp","h_903.webp","h_904.webp","h_905.webp","h_906.webp","h_907.webp","h_908.webp","h_910.webp","h_911.webp","h_912.webp","h_913.webp","h_914.webp","h_916.webp","h_918.webp","h_920.webp","h_921.webp","h_922.webp","h_923.webp","h_924.webp","h_925.webp","h_928.webp","h_93.webp","h_935.webp","h_936.webp","h_938.webp","h_939.webp","h_94.webp","h_940.webp","h_941.webp","h_942.webp","h_943.webp","h_944.webp","h_945.webp","h_946.webp","h_947.webp","h_948.webp","h_949.webp","h_95.webp","h_950.webp","h_951.webp","h_952.webp","h_954.webp","h_955.webp","h_956.webp","h_957.webp","h_958.webp","h_959.webp","h_960.webp","h_961.webp","h_962.webp","h_963.webp","h_964.webp","h_965.webp","h_966.webp","h_967.webp","h_968.webp","h_969.webp","h_970.webp","h_971.webp","h_972.webp","h_973.webp","h_974.webp","h_975.webp","h_976.webp","h_977.webp","h_978.webp","h_979.webp","h_98.webp","h_980.webp","h_981.webp","h_982.webp","h_983.webp","h_984.webp","h_985.webp","h_986.webp","h_987.webp","h_988.webp","h_989.webp","h_99.webp","h_990.webp","h_991.webp","h_992.webp","h_993.webp","h_994.webp","h_995.webp","h_996.webp","h_997.webp","h_998.webp","hanwei_literati.webp","hanwudi.webp","ico_chest.webp","ico_key.webp","ico_material.webp","ico_relic.webp","ico_shard.webp","ico_talisman.webp","ico_token.webp","ico_voucher.webp","jintang_empress.webp","jintang_general.webp","jintang_monarch.webp","jinx_mid.webp","jinx.webp","kangxi.webp","kongzi.webp","libai.webp","liqingzhao.webp","lishimin.webp","liubei.webp","lol_demacia.webp","lol_freljord.webp","lol_ionia_blade.webp","lol_mage_celestial.webp","lol_noxus.webp","lol_piltover_zaun.webp","lol_shadow_assassin.webp","lol_shurima_bilgewater.webp","lol_void_titan.webp","lvbu.webp","medieval_heroine.webp","medieval_king.webp","medieval_knight.webp","medieval_scholar.webp","mingqing_general.webp","mingqing_literati.webp","mingqing_monarch.webp","mingqing_official.webp","modern_general.webp","modern_inventor.webp","modern_statesman.webp","mulan.webp","napoleon.webp","newton.webp","powder.webp","qinhan_general.webp","qinhan_monarch.webp","qinhan_scholar.webp","qinhan_strategist.webp","renaiss_artist.webp","renaiss_explorer.webp","renaiss_noble.webp","renaiss_queen.webp","rig_cait_atlas.webp","rig_jinx_atlas.webp","samurai_shogun.webp","sanguo_beauty.webp","sanguo_general.webp","sanguo_strategist.webp","sci_astronomer.webp","sci_biologist.webp","sci_female.webp","sci_physicist.webp","shakespeare.webp","simayi.webp","song_ci_female.webp","song_ci_graceful.webp","song_general.webp","song_monarch.webp","sun_hx.webp","sunquan.webp","sushi.webp","tang_poet_heroic.webp","tang_poet_pastoral.webp","west_assassin.webp","west_tyrant.webp","west_writer_female.webp","west_writer_male.webp","wuzetian.webp","xiangyu.webp","xianqin_assassin.webp","xianqin_beauty.webp","xianqin_general.webp","xianqin_monarch.webp","xianqin_sage.webp","xinqiji.webp","yasuo.webp","yingzheng.webp","yuan_warlord.webp","yuefei.webp","zhaoyun.webp","zhouyu.webp","zhugeliang.webp","zhuyuanzhang.webp","wss_gm_1178.webp","wss_gm_1186.webp","wss_gm_1187.webp","wss_gm_1195.webp","wss_gm_1196.webp","wss_gm_1198.webp","wss_gm_1199.webp","wss_gm_1200.webp","wss_gm_1201.webp","wss_gm_1202.webp","wss_gm_1203.webp","wss_gm_1204.webp","wss_gm_1205.webp","wss_gm_1207.webp","wss_gm_1208.webp","wss_gm_1210.webp","wss_gm_1211.webp","wss_gm_1213.webp","wss_gm_1214.webp","wss_gm_1220.webp","wss_gm_1225.webp","wss_gm_1228.webp","wss_gm_1817.webp","wss_gm_1818.webp","wss_gm_1820.webp","wss_gm_1821.webp","wss_gm_1823.webp","wss_gm_1824.webp","wss_gm_1825.webp","wss_gm_1826.webp","wss_gm_1842.webp","wss_gm_1844.webp","wss_gm_1845.webp","wss_gm_1846.webp","wss_gm_1847.webp","wss_gm_1848.webp","wss_gm_1849.webp","wss_gm_1850.webp","wss_gm_1851.webp","wss_gm_1852.webp","wss_gm_1853.webp","wss_gm_1854.webp","wss_gm_1855.webp","wss_gm_1856.webp","wss_gm_1857.webp","wss_gm_1859.webp","wss_gm_1860.webp","wss_gm_1861.webp","wss_gm_1862.webp","wss_gm_1863.webp","wss_gm_1864.webp","wss_gm_1867.webp","wss_gm_1868.webp","wss_gm_1869.webp","wss_gm_1870.webp","wss_gm_1872.webp","wss_gm_1873.webp","wss_gm_1874.webp","wss_gm_1875.webp","wss_gm_1876.webp","wss_gm_1877.webp","wss_gm_1878.webp","wss_gm_1879.webp","wss_gm_1880.webp","wss_gm_1881.webp","wss_gm_2011.webp","wss_gm_2012.webp","wss_gm_2013.webp","wss_gm_2014.webp","wss_gm_2015.webp","wss_gm_2016.webp","wss_gm_2018.webp","wss_gm_2019.webp","wss_gm_2020.webp","wss_gm_2021.webp","wss_gm_2022.webp","wss_gm_2023.webp","wss_gm_2024.webp","wss_gm_2026.webp","wss_gm_2028.webp","wss_gm_2029.webp","wss_gm_2030.webp","wss_gm_2031.webp","wss_gm_2032.webp","wss_gm_2033.webp","wss_gm_2034.webp","wss_gm_2035.webp","wss_gm_2036.webp","wss_gm_2037.webp","wss_gm_2038.webp","wss_gm_2039.webp","wss_gm_2040.webp","wss_gm_2042.webp","wss_gm_2043.webp","wss_gm_2044.webp","wss_gm_2046.webp","wss_gm_2047.webp","wss_gm_2048.webp","wss_gm_2049.webp","wss_gm_1318.webp","wss_gm_1321.webp","wss_gm_1392.webp","wss_gm_1720.webp","wss_gm_1249.webp","wss_gm_1250.webp","wss_gm_1991.webp","wss_gm_1992.webp","wss_gm_1988.webp","wss_gm_1989.webp","wss_gm_1442.webp","wss_gm_1444.webp","wss_gm_1445.webp","wss_gm_1899.webp","wss_gm_1192.webp","wss_gm_1193.webp","wss_gm_1970.webp","wss_gm_1971.webp","wss_gm_1972.webp","wss_gm_1771.webp","wss_gm_1772.webp","wss_gm_2165.webp","wss_gm_2173.webp","wss_gm_1768.webp","wss_gm_1769.webp","wss_gm_1774.webp","wss_gm_743.webp","wss_gm_751.webp","wss_gm_1331.webp","wss_gm_1333.webp","wss_gm_597.webp","wss_gm_598.webp","wss_gm_2161.webp","wss_gm_2160.webp","wss_gm_583.webp","wss_gm_1646.webp","wss_gm_1766.webp","wss_gm_762.webp","wss_gm_603.webp","wss_gm_604.webp","wss_gm_697.webp","wss_gm_631.webp","wss_gm_628.webp","wss_gm_634.webp","wss_gm_635.webp","wss_gm_658.webp","wss_gm_665.webp","wss_gm_652.webp","wss_gm_676.webp","wss_gm_677.webp","wss_gm_700.webp","wss_gm_655.webp","wss_gm_656.webp","wss_gm_663.webp","wss_gm_664.webp","wss_gm_679.webp","wss_gm_686.webp","wss_gm_721.webp","wss_gm_728.webp","wss_gm_707.webp","wss_gm_708.webp","wss_gm_709.webp","wss_gm_715.webp","wss_gm_724.webp","wss_gm_702.webp","wss_gm_703.webp","wss_gm_710.webp","wss_gm_719.webp","wss_gm_726.webp","wss_gm_744.webp","wss_gm_615.webp","wss_gm_747.webp","wss_gm_763.webp","wss_gm_800.webp","wss_gm_768.webp","wss_gm_769.webp","wss_gm_785.webp","wss_gm_778.webp","wss_gm_781.webp","wss_gm_782.webp","wss_gm_765.webp","wss_gm_767.webp","wss_gm_775.webp","wss_gm_930.webp","wss_gm_932.webp","wss_gm_849.webp","wss_gm_852.webp","wss_gm_1753.webp","wss_gm_1756.webp","wss_gm_1715.webp","wss_gm_90.webp","wss_gm_91.webp","wss_gm_274.webp","wss_gm_286.webp","wss_gm_289.webp","wss_gm_296.webp","wss_gm_394.webp","wss_gm_396.webp","wss_gm_447.webp","wss_gm_448.webp","wss_gm_456.webp","wss_gm_462.webp","wss_gm_312.webp","wss_gm_395.webp","wss_gm_454.webp","wss_gm_455.webp","wss_gm_461.webp","wss_gm_469.webp","wss_gm_471.webp","wss_gm_472.webp","wss_gm_452.webp","wss_gm_458.webp","wss_gm_459.webp","wss_gm_463.webp","wss_gm_465.webp","wss_gm_468.webp","wss_gm_473.webp","wss_gm_1682.webp","wss_gm_1686.webp","wss_gm_1688.webp","wss_gm_1690.webp","wss_gm_1679.webp","wss_gm_1681.webp","wss_gm_1687.webp","wss_gm_1689.webp","wss_gm_1691.webp","wss_gm_1680.webp","wss_gm_1379.webp","wss_gm_1378.webp","wss_gm_738.webp","wss_gm_2171.webp","wss_gm_1750.webp","wss_gm_2164.webp","wss_gm_2162.webp","wss_gm_2170.webp","wss_gm_2168.webp","wss_gm_2167.webp","wss_gm_1468.webp","wss_gm_809.webp","wss_gm_841.webp","wss_gm_842.webp","wss_gm_843.webp","wss_gm_825.webp","wss_gm_827.webp","wss_gm_828.webp","wss_gm_829.webp","wss_gm_833.webp","wss_gm_851.webp","wss_gm_915.webp","wss_gm_919.webp","wss_gm_927.webp","wss_gm_929.webp","wss_gm_931.webp","wss_gm_917.webp","wss_gm_1540.webp","wss_gm_1558.webp","wss_gm_1783.webp","wss_gm_1531.webp","wss_gm_1547.webp","wss_gm_1811.webp","wss_gm_1592.webp","wss_gm_1594.webp","wss_gm_1604.webp","wss_gm_1606.webp","wss_gm_1615.webp","wss_gm_1609.webp","wss_gm_1561.webp","wss_gm_1570.webp","wss_gm_1565.webp","wss_gm_1571.webp","wss_gm_1573.webp","wss_gm_1567.webp","wss_gm_1582.webp","wss_gm_1583.webp","wss_gm_1579.webp","wss_gm_1580.webp","wss_gm_1588.webp","wss_gm_1589.webp","wss_gm_18.webp","wss_gm_21.webp","wss_gm_33.webp","wss_gm_81.webp","wss_gm_84.webp","wss_gm_87.webp","wss_gm_107.webp","wss_gm_108.webp","wss_gm_110.webp","wss_gm_175.webp","wss_gm_191.webp","wss_gm_192.webp","wss_gm_211.webp","wss_gm_221.webp","wss_gm_223.webp","wss_gm_225.webp","wss_gm_235.webp","wss_gm_236.webp","wss_gm_239.webp","wss_gm_251.webp","wss_gm_258.webp","wss_gm_259.webp","wss_gm_260.webp","wss_gm_261.webp","wss_gm_262.webp","wss_gm_263.webp","wss_gm_264.webp","wss_gm_265.webp","wss_gm_266.webp","wss_gm_287.webp","wss_gm_337.webp","wss_gm_339.webp","wss_gm_417.webp","wss_gm_1835.webp","wss_gm_1288.webp","wss_gm_531.webp","wss_gm_1598.webp","wss_gm_1648.webp","wss_gm_1618.webp","wss_gm_1600.webp","wss_gm_1616.webp","wss_gm_1654.webp","wss_gm_933.webp","wss_gm_934.webp","wss_gm_937.webp","wss_gm_999.webp","wss_gm_1633.webp","wss_gm_926.webp","wss_gm_1619.webp","wss_gm_1601.webp","wss_gm_1625.webp","wss_gm_1642.webp","wss_gm_1630.webp","wss_gm_1631.webp","wss_gm_1762.webp","wss_gm_1763.webp","wss_gm_797.webp","wss_gm_795.webp","wss_gm_796.webp","wss_gm_1713.webp","wss_gm_1810.webp","wss_gm_1805.webp","wss_gm_1781.webp","wss_gm_1795.webp","wss_gm_1784.webp","wss_gm_1517.webp","wss_gm_533.webp","wss_gm_559.webp","wss_gm_563.webp","wss_gm_564.webp","wss_gm_600.webp","wss_gm_575.webp","wss_gm_578.webp","wss_gm_579.webp","wss_gm_580.webp","wss_gm_560.webp","wss_gm_561.webp","wss_gm_568.webp","wss_gm_505.webp","wss_gm_506.webp","wss_gm_507.webp","wss_gm_508.webp","wss_gm_509.webp","wss_gm_519.webp","wss_gm_525.webp","wss_gm_527.webp","wss_gm_528.webp","wss_gm_515.webp","wss_gm_537.webp","wss_gm_532.webp","wss_gm_1837.webp","wss_gm_1838.webp","wss_gm_1433.webp","wss_gm_1888.webp","wss_gm_2089.webp","wss_gm_1819.webp","wss_gm_1830.webp","wss_gm_1828.webp","wss_gm_1451.webp","wss_gm_392.webp","wss_gm_168.webp","wss_gm_1685.webp","wss_gm_1829.webp","wss_gm_1718.webp","wss_gm_1749.webp","wss_gm_76.webp","wss_gm_85.webp","wss_gm_86.webp","wss_gm_96.webp","wss_gm_97.webp","wss_gm_1352.webp","wss_gm_1386.webp","wss_gm_1382.webp","wss_gm_109.webp","wss_gm_111.webp","wss_gm_134.webp","wss_gm_135.webp","wss_gm_136.webp","wss_gm_137.webp","wss_gm_138.webp","wss_gm_140.webp","wss_gm_141.webp","wss_gm_154.webp","wss_gm_155.webp","wss_gm_157.webp","wss_gm_163.webp","wss_gm_165.webp","wss_gm_176.webp","wss_gm_187.webp","wss_gm_189.webp","wss_gm_190.webp","wss_gm_193.webp","wss_gm_199.webp","wss_gm_280.webp","wss_gm_283.webp","wss_gm_291.webp","wss_gm_298.webp","wss_gm_299.webp","wss_gm_129.webp","wss_gm_288.webp","wss_gm_314.webp","wss_gm_356.webp","wss_gm_384.webp","wss_gm_310.webp","wss_gm_315.webp","wss_gm_325.webp","wss_gm_326.webp","wss_gm_327.webp","wss_gm_341.webp","wss_gm_352.webp","wss_gm_353.webp","wss_gm_386.webp","wss_gm_404.webp","wss_gm_405.webp","wss_gm_427.webp","wss_gm_429.webp","wss_gm_430.webp","wss_gm_440.webp","wss_gm_441.webp","wss_gm_499.webp","wss_gm_1216.webp","wss_gm_1222.webp","wss_gm_1226.webp","wss_gm_1227.webp","wss_gm_1882.webp","wss_gm_1285.webp","wss_gm_1286.webp","wss_gm_1287.webp","wss_gm_27.webp","wss_gm_246.webp","wss_gm_522.webp","wss_gm_79.webp","wss_gm_92.webp","wss_gm_1356.webp","wss_gm_1357.webp","wss_gm_1359.webp","wss_gm_1360.webp","wss_gm_1361.webp","wss_gm_1362.webp","wss_gm_1366.webp","wss_gm_1367.webp","wss_gm_1369.webp","wss_gm_1370.webp","wss_gm_1372.webp","wss_gm_1374.webp","wss_gm_1387.webp","wss_gm_1393.webp","wss_gm_1397.webp","wss_gm_1400.webp","wss_gm_1402.webp","wss_gm_1408.webp","wss_gm_1415.webp","wss_gm_1418.webp","wss_gm_1421.webp","wss_gm_1422.webp","wss_gm_1423.webp","wss_gm_1424.webp","wss_gm_1426.webp","wss_gm_1427.webp","wss_gm_1429.webp","wss_gm_1436.webp","wss_gm_1448.webp","wss_gm_1885.webp","wss_gm_1886.webp","wss_gm_1889.webp","wss_gm_1890.webp","wss_gm_1891.webp","wss_gm_1892.webp","wss_gm_1893.webp","wss_gm_1894.webp","wss_gm_1895.webp","wss_gm_1896.webp","wss_gm_1897.webp","wss_gm_1898.webp","wss_gm_1900.webp","wss_gm_1901.webp","wss_gm_1902.webp","wss_gm_1903.webp","wss_gm_1904.webp","wss_gm_1905.webp","wss_gm_1906.webp","wss_gm_1907.webp","wss_gm_1908.webp","wss_gm_1909.webp","wss_gm_1911.webp","wss_gm_1912.webp","wss_gm_1913.webp","wss_gm_1915.webp","wss_gm_1916.webp","wss_gm_125.webp","wss_gm_172.webp","wss_gm_196.webp","wss_gm_197.webp","wss_gm_153.webp","wss_gm_159.webp","wss_gm_174.webp","wss_gm_178.webp","wss_gm_179.webp","wss_gm_181.webp","wss_gm_194.webp","wss_gm_333.webp","wss_gm_349.webp","wss_gm_389.webp","wss_gm_255.webp","wss_gm_269.webp","wss_gm_272.webp","wss_gm_277.webp","wss_gm_278.webp","wss_gm_295.webp","wss_gm_2050.webp","wss_gm_2051.webp","wss_gm_2052.webp","wss_gm_2054.webp","wss_gm_2055.webp","wss_gm_2056.webp","wss_gm_2057.webp","wss_gm_2058.webp","wss_gm_2059.webp","wss_gm_2061.webp","wss_gm_2062.webp","wss_gm_2063.webp","wss_gm_2064.webp","wss_gm_2065.webp","wss_gm_2066.webp","wss_gm_2067.webp","wss_gm_2068.webp","wss_gm_2069.webp","wss_gm_2070.webp","wss_gm_2071.webp","wss_gm_2072.webp","wss_gm_2073.webp","wss_gm_2074.webp","wss_gm_2075.webp","wss_gm_2076.webp","wss_gm_2077.webp","wss_gm_2078.webp","wss_gm_2079.webp","wss_gm_2080.webp","wss_gm_2081.webp","wss_gm_2082.webp","wss_gm_2083.webp","wss_gm_2084.webp","wss_gm_2085.webp","wss_gm_2086.webp","wss_gm_2087.webp","wss_gm_2090.webp","wss_gm_1183.webp","wss_gm_1238.webp","wss_gm_1240.webp","wss_gm_1241.webp","wss_gm_1822.webp","wss_gm_1843.webp","wss_gm_1866.webp","wss_gm_1941.webp","wss_gm_2027.webp","wss_gm_2045.webp","wss_gm_2060.webp","wss_gm_2088.webp","wss_gm_1231.webp","wss_gm_1232.webp","wss_gm_1235.webp","wss_gm_1236.webp","wss_gm_1242.webp","wss_gm_1244.webp","wss_gm_1246.webp","wss_gm_1254.webp","wss_gm_1255.webp","wss_gm_1256.webp","wss_gm_1258.webp","wss_gm_1260.webp","wss_gm_1262.webp","wss_gm_1263.webp","wss_gm_1264.webp","wss_gm_1265.webp","wss_gm_1273.webp","wss_gm_1274.webp","wss_gm_1279.webp","wss_gm_1284.webp","wss_gm_1833.webp","wss_gm_1834.webp","wss_gm_1836.webp","wss_gm_1883.webp","wss_gm_1884.webp","wss_gm_1917.webp","wss_gm_1918.webp","wss_gm_1919.webp","wss_gm_1921.webp","wss_gm_1922.webp","wss_gm_1923.webp","wss_gm_1924.webp","wss_gm_1925.webp","wss_gm_1926.webp","wss_gm_1927.webp","wss_gm_1928.webp","wss_gm_1929.webp","wss_gm_1930.webp","wss_gm_1931.webp","wss_gm_1932.webp","wss_gm_1933.webp","wss_gm_1934.webp","wss_gm_1935.webp","wss_gm_1936.webp","wss_gm_1937.webp","wss_gm_1938.webp","wss_gm_1940.webp","wss_gm_1942.webp","wss_gm_1943.webp","wss_gm_1944.webp","wss_gm_1945.webp","wss_gm_1946.webp","wss_gm_1947.webp","wss_gm_1948.webp","wss_gm_1949.webp","wss_gm_1950.webp","wss_gm_1951.webp","wss_gm_1952.webp","wss_gm_1953.webp","wss_gm_1954.webp","wss_gm_1955.webp","wss_gm_1956.webp","wss_gm_1957.webp","wss_gm_1958.webp","wss_gm_1959.webp","wss_gm_1960.webp","wss_gm_1961.webp","wss_gm_1962.webp","wss_gm_1963.webp","wss_gm_1964.webp","wss_gm_1965.webp","wss_gm_1968.webp","wss_gm_1969.webp","wss_gm_1973.webp","wss_gm_1974.webp","wss_gm_1976.webp","wss_gm_1977.webp","wss_gm_1978.webp","wss_gm_1979.webp","wss_gm_1980.webp","wss_gm_1982.webp","wss_gm_1983.webp","wss_gm_1984.webp","wss_gm_1985.webp","wss_gm_1986.webp","wss_gm_1987.webp","wss_gm_1993.webp","wss_gm_1994.webp","wss_gm_1996.webp","wss_gm_1997.webp","wss_gm_1998.webp","wss_gm_1999.webp","wss_gm_2000.webp","wss_gm_2001.webp","wss_gm_2002.webp","wss_gm_2004.webp","wss_gm_2005.webp","wss_gm_2006.webp","wss_gm_2007.webp","wss_gm_2008.webp","wss_gm_2010.webp","wss_gm_2093.webp","wss_gm_2094.webp","wss_gm_2095.webp","wss_gm_2096.webp","wss_gm_2097.webp","wss_gm_2098.webp","wss_gm_2099.webp","wss_gm_2100.webp","wss_gm_2101.webp","wss_gm_2102.webp","wss_gm_2103.webp","wss_gm_2104.webp","wss_gm_2105.webp","wss_gm_2106.webp","wss_gm_2107.webp","wss_gm_2109.webp","wss_gm_418.webp","wss_gm_428.webp","wss_gm_445.webp","wss_gm_511.webp","wss_gm_524.webp","wss_gm_2117.webp","wss_gm_1291.webp","wss_gm_1294.webp","wss_gm_1295.webp","wss_gm_1296.webp","wss_gm_1297.webp","wss_gm_1298.webp","wss_gm_1303.webp","wss_gm_1306.webp","wss_gm_1309.webp","wss_gm_1313.webp","wss_gm_1315.webp","wss_gm_1322.webp","wss_gm_1327.webp","wss_gm_1328.webp","wss_gm_1329.webp","wss_gm_1334.webp","wss_gm_1336.webp","wss_gm_1337.webp","wss_gm_1340.webp","wss_gm_1348.webp","wss_gm_1349.webp","wss_gm_2110.webp","wss_gm_2111.webp","wss_gm_2112.webp","wss_gm_2113.webp","wss_gm_2114.webp","wss_gm_2115.webp","wss_gm_2116.webp","wss_gm_2118.webp","wss_gm_2119.webp","wss_gm_2120.webp","wss_gm_2121.webp","wss_gm_2122.webp","wss_gm_2123.webp","wss_gm_2124.webp","wss_gm_2126.webp","wss_gm_2127.webp","wss_gm_2128.webp","wss_gm_2129.webp","wss_gm_2130.webp","wss_gm_2131.webp","wss_gm_2132.webp","wss_gm_2133.webp","wss_gm_2134.webp","wss_gm_2135.webp","wss_gm_2136.webp","wss_gm_2137.webp","wss_gm_2138.webp","wss_gm_2139.webp","wss_gm_2140.webp","wss_gm_2141.webp","wss_gm_2142.webp","wss_gm_2143.webp","wss_gm_2144.webp","wss_gm_2145.webp","wss_gm_2146.webp","wss_gm_2147.webp","wss_gm_2148.webp","wss_gm_2149.webp","wss_gm_2150.webp","wss_gm_2151.webp","wss_gm_2152.webp","wss_gm_2153.webp","wss_gm_2154.webp","wss_gm_2155.webp","wss_gm_2156.webp","wss_gm_2157.webp","wss_gm_2158.webp","wss_gm_2159.webp","wss_gm_1375.webp","wss_gm_1384.webp","wss_gm_1388.webp","wss_gm_1390.webp","wss_gm_1432.webp","wss_gm_1439.webp","wss_gm_1276.webp","wss_gm_1277.webp","wss_gm_1280.webp","wss_gm_1655.webp","wss_gm_1661.webp","wss_gm_1663.webp","wss_gm_1665.webp","wss_gm_1667.webp","wss_gm_1669.webp","wss_gm_1671.webp","wss_gm_1673.webp","wss_gm_1675.webp","wss_gm_1697.webp","wss_gm_1699.webp","wss_gm_1707.webp","wss_gm_1709.webp","wss_gm_1721.webp","wss_gm_1723.webp","wss_gm_1725.webp","wss_gm_1727.webp","wss_gm_1729.webp","wss_gm_1731.webp","wss_gm_1733.webp","wss_gm_1739.webp","wss_gm_1741.webp","wss_gm_1743.webp","wss_gm_1745.webp","wss_gm_1747.webp","wss_gm_1658.webp","wss_gm_1660.webp","wss_gm_1664.webp","wss_gm_1666.webp","wss_gm_1668.webp","wss_gm_1670.webp","wss_gm_1672.webp","wss_gm_1674.webp","wss_gm_1676.webp","wss_gm_1678.webp","wss_gm_1692.webp","wss_gm_1694.webp","wss_gm_1706.webp","wss_gm_1710.webp","wss_gm_1716.webp","wss_gm_1724.webp","wss_gm_1728.webp","wss_gm_1730.webp","wss_gm_1732.webp","wss_gm_1736.webp","wss_gm_1738.webp","wss_gm_1742.webp","wss_gm_1744.webp","wss_gm_1453.webp","wss_gm_1454.webp","wss_gm_1459.webp","wss_gm_1460.webp","wss_gm_1462.webp","wss_gm_1499.webp","wss_gm_1505.webp","wss_gm_1515.webp","wss_gm_1529.webp","wss_gm_1538.webp","wss_gm_1553.webp","wss_gm_1555.webp","wss_gm_1586.webp","wss_gm_2174.webp","wss_gm_1465.webp","wss_gm_1466.webp","wss_gm_1469.webp","wss_gm_1475.webp","wss_gm_1476.webp","wss_gm_1481.webp","wss_gm_1483.webp","wss_gm_1487.webp","wss_gm_1496.webp","wss_gm_1501.webp","wss_gm_1502.webp","wss_gm_1780.webp","wss_gm_1786.webp","wss_gm_1787.webp","wss_gm_1474.webp","wss_gm_1484.webp","wss_gm_1519.webp","wss_gm_1520.webp","wss_gm_1528.webp","wss_gm_1544.webp","wss_gm_1550.webp","wss_gm_1552.webp","wss_gm_1559.webp","wss_gm_1574.webp","wss_gm_1576.webp","wss_gm_1516.webp","wss_gm_1525.webp","wss_gm_1549.webp","wss_gm_899.webp","wss_gm_953.webp","wss_gm_1514.webp","wss_gm_1489.webp","wss_gm_1492.webp","wss_gm_1493.webp","wss_gm_1495.webp","wss_gm_1591.webp","wss_gm_1607.webp","wss_gm_1621.webp","wss_gm_1622.webp","wss_gm_1645.webp","wss_gm_1624.webp","wss_gm_1640.webp","wss_gm_1775.webp","wss_gm_1789.webp","wss_gm_1790.webp","wss_gm_1796.webp","wss_gm_1813.webp","wss_gm_1628.webp","wss_gm_1634.webp","wss_gm_1636.webp","wss_gm_1651.webp","wss_gm_1777.webp","wss_gm_1792.webp","wss_gm_1793.webp","wss_gm_1807.webp","wss_gm_1808.webp","wss_gm_1816.webp"];
const LAUNCH_ICONS=['icon-192.png','icon-512.png','apple-touch-icon.png','app_5a.ico','worlds-maskable.png'];
const WORLD_ART=['ink/worlds-title.webp','ink/worlds-small.webp','ink/worlds-avatar.webp','ink/worlds-sky.webp','ink/worlds-tall.webp'];
const CORE=['motion136.js','origin136.js','origin136.css','storage130.js','saga129.js','saga-view129.js','saga129.css','ink/terrain125.webp','card-drag.js','card-drag.css','diamond-shop.js','super104.js','puzzle104.js','vista104.css','exchange91.js','forge91.js','arts91.js','arcade91.js','fair91.css',...Array.from({length:5},(_,i)=>'ink/forge91-'+i+'.webp'),...["credit89.js","draw89.js","folio89.js","guide89.js","prologue89.js","skins89.js","vault89.js","weapons89.js","credit89.css","mobile89.css","prologue89.css","ink/card89-0.webp","ink/card89-1.webp","ink/card89-2.webp","ink/card89-3.webp","ink/relic89-0.webp","ink/relic89-1.webp","ink/channel89.webp","ink/gpu89.webp","ink/ma89.woff2","ink/MaShanZheng-OFL.txt","ink/palace89.webp","ink/act189.webp","ink/act289.webp","ink/act389.webp","ink/act489.webp","ink/act589.webp","ink/players89.webp","ink/chip89.webp","ink/watch89.webp","ink/act689.webp","ink/act789.webp","ink/act889.webp","ink/act989.webp","ink/act1089.webp","ink/act1189.webp"],'land88.js','ink/floor88-0.webp','ink/floor88-1.webp','ink/skills88.webp','terrain88.js','barrage88.js',...Array.from({length:8},(_,i)=>'ink/atlas88-'+i+'.webp'),'silk88.js','orders86.js','orders86.css','ink/orders86.webp','honor85.js','honor85.css','ink/pavilion85.webp','twins83.js','twins83.css',...['classical','summer','lol_piltover','ev_market','lol_freljord','prestige_neon','winter','lol_demacia','lol_ionia','lol_shurima','ev_war','spring','lol_noxus','ev_trial'].map(k=>'portraits/bg_'+k+'.webp'),'bones84.js','motion84.js',...Array.from({length:20},(_,i)=>'ink/puppet84-'+i+'.webp'),'ink/mobs88.webp','ink/boss88.webp','loot822.js','ink/atlas822-A.webp','ink/atlas822-B.webp','ink/atlas822-C.webp','ink/atlas822-D.webp','court821.js','scroll821.js','tianji821.css','ink/dragon821.webp','ink/poker821.webp','ink/ink821.webp','ink/back821.webp','ink/gold821.webp','ink/chest821.webp',...INK,'poker.css','poker-wardrobe.js','quick-card.js','card-show.js','poker-art/court.webp','poker-art/crests.webp','index.html','peerjs-1.5.5.min.js','manifest.webmanifest',...LAUNCH_ICONS,...WORLD_ART,'worlds.css',MOVIE,'portraits/rig_cait_atlas.webp','portraits/rig_jinx_atlas.webp','portraits/h_1021.webp','portraits/h_2176.webp','portraits/zhaoyun.webp','portraits/lvbu.webp','portraits/h_1174.webp','portraits/h_1070.webp'];
CORE.push('economy104.js','economy104.css','ink/city.webp');
CORE.push('clearing101.js','clearing101.css','ink/port892.webp');
CORE.push('trade97.js','locale97.js','ocean97.css','ink/bg_ev_market.webp');
CORE.push(...Array.from({length:8},(_,i)=>'ink/acting89/'+(101+i)+'.webp'));
CORE.push('river94.js','waterlines94.js',...["keeper","undertow","leap","turn","ledge","watch","water","evac","flight","sweep","cutwind","knot"].map(id=>'ink/river94/'+id+'.webp'));
CORE.push('timing93.js','contours93.js',...['ahri', 'akali', 'ashe', 'cait', 'darius', 'ekko', 'fate', 'fortune', 'garen', 'graves', 'irelia', 'jhin', 'jinx', 'kata', 'leblanc', 'lee', 'lux', 'nami', 'riven', 'samira', 'swain', 'vi', 'yasuo', 'zed'].map(id=>'ink/reel93/'+id+'.webp'));
CORE.push('motion93.js','reel93.js','relay93.js','blocking892.js','stage892.js',...['crane','lock','ticket','map','rope','ledger','dial','gems','letters','bell','clock','salon','machine','storm','dawn','bridge','gate','archive','port','roofs'].map(k=>'ink/'+k+'892.webp'));
CORE.push('celbook89.js','celcore89.js','gallery89.js','scenery89.css','scenery89.js','relics891.js',
 ...['horizon89','venues89','blessing891','sigils891','relics891','pavilion891','field891'].map(k=>'ink/'+k+'.webp'));
// 首屏图鉴在未滚动时就会请求这 24 张头像。首次更新后断网也能显示。
for(let id=1;id<=24;id++)CORE.push('portraits/'+([18,21].includes(id)?'wss_gm_':'h_')+id+'.webp');
// 战场形象与选人头像可离线读取。
CORE.push('portraits/ahri.webp','portraits/yasuo.webp',...[1055,1048,1026,1130,1011,1062,1078,1151,1030,1168,1003,1039,1071,1112,1054,1089].map(id=>'portraits/h_'+id+'.webp'));
for(const id of ['caocao','liubei','sunquan','guanyu','lishimin','napoleon','yingzheng','h_204','mingqing_literati','zhugeliang','sun_hx']){
 const file='portraits/'+id+'.webp';
 if(!CORE.includes(file))CORE.push(file);
}
CORE.push(...['inkRun','inkHand','wink','inkWake','scrollReturn','tower','snare','room','wager','match','slam','ripple','peek','realize','grasp','which','other','hands','scoop','origin','window','keeper','sisters','tease','chime','reunion','coinEnd','white2','glassA','thunder2','gold1'].map(k=>'ink/stills90/'+k+'.webp'));
CORE.push('scene92.css',...Array.from({length:72},(_,i)=>'ink/scene92-'+i+'-s.webp'));
CORE.push(...onlineLite);
CORE.push('ink/heyin109.mp4','ink/crossing109.mp4');
CORE.push('ink/strip114.webp','ink/heyin114.webp','cinema109.js','cinema109.css','ink/heyin109.webp','ink/crossing109.webp','ink/strip109.webp');
CORE.push('ink/reel131-0.webp','ink/reel131-1.webp','ink/reel131-2.webp','ink/reel131-3.webp');
CORE.push('crossing90.mp4','crossing-p1.mp4','crossing-p2.mp4','crossing-p3.mp4','director90.js','screen90.css','pvCut90.js','ritual90.js','keys90.js','pvGifts90.js','pursuit90.mp4','crane90.mp4','tempest90.mp4','phoenix90.mp4');
CORE.push('market99.js','market99.css','wishes.js','wishes.css');
CORE.push('cross96.js');
CORE.push('regular110.css','ink/table110.webp',...Array.from({length:5},(_,i)=>'ink/back110-'+i+'.webp'),...Array.from({length:16},(_,i)=>'ink/print110-'+i+'.webp'));
CORE.push('ink/orbit95.webp','ink/gates95.webp');
const riftArt=["ink/frontier110/adversaries.webp", "ink/frontier110/armory.webp", "ink/frontier110/arsenal.webp", "ink/frontier110/badlands.webp", "ink/frontier110/blasts.webp", "ink/frontier110/chapterfour.webp", "ink/frontier110/chapterone.webp", "ink/frontier110/chapters.webp", "ink/frontier110/chapterthree.webp", "ink/frontier110/chaptertwo.webp", "ink/frontier110/citadel.webp", "ink/frontier110/fieldkit.webp", "ink/frontier110/foundry.webp", "ink/frontier110/geology.webp", "ink/frontier110/glacial.webp", "ink/frontier110/guns.webp", "ink/frontier110/hostiles.webp", "ink/frontier110/ice.webp", "ink/frontier110/infantry.webp", "ink/frontier110/invaders.webp", "ink/frontier110/jungle.webp", "ink/frontier110/officers.webp", "ink/frontier110/orchid.webp", "ink/frontier110/overture.webp", "ink/frontier110/powers.webp", "ink/frontier110/props.webp", "ink/frontier110/riftfloor.webp", "ink/frontier110/skyline.webp", "ink/frontier110/species.webp", "ink/frontier110/taskforce.webp"];
CORE.push('rift-sim110.js','rift-view110.js','rift110.js',...riftArt);
CORE.push('ink/tide-fx94-0.webp','ink/tide-fx94-1.webp','star93.js','unite95.css','unite95.js','ink/floor94.webp','ink/banner94.webp','ink/theatre94.webp');
// 鹤影潮生会轮换预览全部二十位武将，离线预热只补首张动作表，启动不等待。
CORE.push('ink/scene92-40.webp','ink/acting89/34.webp','ink/acting89/45.webp',
 ...[1,4,...Array.from({length:18},(_,i)=>10+i)].map(i=>'ink/acting89/'+i+'.webp'));
const shanArt=['ink/ink821.webp', 'ink/bg_ev_war.webp', 'ink/bg_ev_expedition.webp', 'ink/field891.webp', 'ink/relics891.webp', 'ink/bg_classical.webp', 'ink/map892.webp', 'ink/roofs892.webp', 'ink/dragon821.webp', 'ink/gate892.webp', 'ink/city.webp'];
CORE.push(...['shan-map113.css', 'shan-battle113.css', 'shan113.css', 'shan-map113.js', 'shan-world113.js', 'shan-battle113.js', 'shan-rule113.js','shan-time113.js', 'shan113.js'],...shanArt);
const lampArt=["festival/beasts.webp","festival/clock.webp","festival/fair.webp","festival/gifts.webp","festival/harbor.webp","festival/lantern.webp","festival/night.webp","festival/platform.webp","festival/terrace.webp","festival/traps.webp"];
CORE.push(...["lantern-art.js","lantern-foyer.css","lantern-foyer.js","lantern-garden.css","lantern-garden.js","lantern-kit.js","lantern-menu.css","lantern-menu.js","lantern-play.css","lantern-play.js","lantern-rules.js"],...lampArt);
CORE.push('baigong113.js','atlas-bag113.js','treasury113.js','locks113.js','roads-bag113.js','bag-ui113.js','bag-ui113.css',...Array.from({length:18},(_,i)=>'ink/baigong/'+i+'.webp'));
CORE.push(...["shanhai/MaShanZheng-OFL.txt","shanhai/art/atlas0.webp","shanhai/art/atlas1.webp","shanhai/art/atlas2.webp","shanhai/art/atlas3.webp","shanhai/art/atlas4.webp","shanhai/art/atlas5.webp","shanhai/art/card0.webp","shanhai/art/card1.webp","shanhai/art/card10.webp","shanhai/art/card11.webp","shanhai/art/card2.webp","shanhai/art/card3.webp","shanhai/art/card4.webp","shanhai/art/card5.webp","shanhai/art/card6.webp","shanhai/art/card7.webp","shanhai/art/card8.webp","shanhai/art/card9.webp","shanhai/art/crew1.webp","shanhai/art/crew2.webp","shanhai/art/crew3.webp","shanhai/art/duet.webp","shanhai/art/foe0.webp","shanhai/art/foe1.webp","shanhai/art/foe10.webp","shanhai/art/foe11.webp","shanhai/art/foe12.webp","shanhai/art/foe13.webp","shanhai/art/foe14.webp","shanhai/art/foe15.webp","shanhai/art/foe16.webp","shanhai/art/foe17.webp","shanhai/art/foe18.webp","shanhai/art/foe19.webp","shanhai/art/foe2.webp","shanhai/art/foe20.webp","shanhai/art/foe21.webp","shanhai/art/foe22.webp","shanhai/art/foe23.webp","shanhai/art/foe24.webp","shanhai/art/foe25.webp","shanhai/art/foe26.webp","shanhai/art/foe27.webp","shanhai/art/foe28.webp","shanhai/art/foe29.webp","shanhai/art/foe3.webp","shanhai/art/foe30.webp","shanhai/art/foe31.webp","shanhai/art/foe32.webp","shanhai/art/foe33.webp","shanhai/art/foe34.webp","shanhai/art/foe35.webp","shanhai/art/foe36.webp","shanhai/art/foe37.webp","shanhai/art/foe38.webp","shanhai/art/foe39.webp","shanhai/art/foe4.webp","shanhai/art/foe40.webp","shanhai/art/foe41.webp","shanhai/art/foe42.webp","shanhai/art/foe43.webp","shanhai/art/foe44.webp","shanhai/art/foe45.webp","shanhai/art/foe46.webp","shanhai/art/foe47.webp","shanhai/art/foe48.webp","shanhai/art/foe49.webp","shanhai/art/foe5.webp","shanhai/art/foe50.webp","shanhai/art/foe51.webp","shanhai/art/foe52.webp","shanhai/art/foe53.webp","shanhai/art/foe54.webp","shanhai/art/foe55.webp","shanhai/art/foe56.webp","shanhai/art/foe57.webp","shanhai/art/foe58.webp","shanhai/art/foe59.webp","shanhai/art/foe6.webp","shanhai/art/foe7.webp","shanhai/art/foe8.webp","shanhai/art/foe9.webp","shanhai/art/garrison.webp","shanhai/art/guard1.webp","shanhai/art/guard2.webp","shanhai/art/guard3.webp","shanhai/art/horizon.webp","shanhai/art/leaf12.webp","shanhai/art/leaf13.webp","shanhai/art/leaf14.webp","shanhai/art/leaf15.webp","shanhai/art/leaf16.webp","shanhai/art/leaf17.webp","shanhai/art/leaf18.webp","shanhai/art/leaf19.webp","shanhai/art/leaf20.webp","shanhai/art/leaf21.webp","shanhai/art/leaf22.webp","shanhai/art/leaf23.webp","shanhai/art/leaf24.webp","shanhai/art/leaf25.webp","shanhai/art/leaf26.webp","shanhai/art/leaf27.webp","shanhai/art/leaf28.webp","shanhai/art/leaf29.webp","shanhai/art/leaf30.webp","shanhai/art/leaf31.webp","shanhai/art/leaf32.webp","shanhai/art/leaf33.webp","shanhai/art/leaf34.webp","shanhai/art/leaf35.webp","shanhai/art/leaf36.webp","shanhai/art/leaf37.webp","shanhai/art/leaf38.webp","shanhai/art/leaf39.webp","shanhai/art/leaf40.webp","shanhai/art/leaf41.webp","shanhai/art/leaf42.webp","shanhai/art/leaf43.webp","shanhai/art/leaf44.webp","shanhai/art/leaf45.webp","shanhai/art/leaf46.webp","shanhai/art/leaf47.webp","shanhai/art/leaf48.webp","shanhai/art/leaf49.webp","shanhai/art/leaf50.webp","shanhai/art/leaf51.webp","shanhai/art/leaf52.webp","shanhai/art/leaf53.webp","shanhai/art/leaf54.webp","shanhai/art/leaf55.webp","shanhai/art/leaf56.webp","shanhai/art/leaf57.webp","shanhai/art/leaf58.webp","shanhai/art/leaf59.webp","shanhai/art/leaf60.webp","shanhai/art/leaf61.webp","shanhai/art/leaf62.webp","shanhai/art/mirrorsea.webp","shanhai/art/regent0.webp","shanhai/art/regent1.webp","shanhai/art/regent2.webp","shanhai/art/regent3.webp","shanhai/art/sea0.webp","shanhai/art/sea1.webp","shanhai/art/sea10.webp","shanhai/art/sea11.webp","shanhai/art/sea12.webp","shanhai/art/sea13.webp","shanhai/art/sea14.webp","shanhai/art/sea15.webp","shanhai/art/sea16.webp","shanhai/art/sea17.webp","shanhai/art/sea18.webp","shanhai/art/sea19.webp","shanhai/art/sea2.webp","shanhai/art/sea20.webp","shanhai/art/sea21.webp","shanhai/art/sea22.webp","shanhai/art/sea23.webp","shanhai/art/sea3.webp","shanhai/art/sea4.webp","shanhai/art/sea5.webp","shanhai/art/sea6.webp","shanhai/art/sea7.webp","shanhai/art/sea8.webp","shanhai/art/sea9.webp","shanhai/art/spell1.webp","shanhai/art/spell2.webp","shanhai/art/spell3.webp","shanhai/art/strike1.webp","shanhai/art/strike2.webp","shanhai/art/strike3.webp","shanhai/art/treasure0.webp","shanhai/art/treasure1.webp","shanhai/art/treasure2.webp","shanhai/art/treasure3.webp","shanhai/art/treasure4.webp","shanhai/art/treasure5.webp","shanhai/art/voyage.webp","shanhai/atlas.js","shanhai/battle.js","shanhai/bridge.js","shanhai/cards.js","shanhai/cases.js","shanhai/chart.js","shanhai/chronicle.js","shanhai/council.js","shanhai/fit.css","shanhai/fleet.js","shanhai/garrison.js","shanhai/gate.css","shanhai/harbor.js","shanhai/hub.css","shanhai/ink-guides.js","shanhai/ink-tips.js","shanhai/ink-voyage.js","shanhai/lore.js","shanhai/ma89.woff2","shanhai/marshal.js","shanhai/motion.js","shanhai/omen-roll.js","shanhai/omens.js","shanhai/oracle.js","shanhai/outpost.js","shanhai/port.js","shanhai/pursuit-ui.js","shanhai/pursuit.js","shanhai/realms.js","shanhai/retake.js","shanhai/riddles.js","shanhai/run.js","shanhai/sea.css","shanhai/tides.css","shanhai/trade-ui.js","shanhai/trade.js","shanhai/ui.js","shanhai/voyages.css","shanhai/watch.css","shanhai/watch.js","shanhai/world.js"]);
const deltaArt=["ink/delta110/atlas-s.webp","ink/delta110/atlas.webp","ink/delta110/bazaar-s.webp","ink/delta110/bazaar.webp","ink/delta110/fleet.webp","ink/delta110/heron-s.webp","ink/delta110/heron.webp","ink/delta110/insignia.webp","ink/delta110/letters-s.webp","ink/delta110/letters.webp","ink/delta110/midnight-s.webp","ink/delta110/midnight.webp","ink/delta110/morning-s.webp","ink/delta110/morning.webp","ink/delta110/orrery-s.webp","ink/delta110/orrery.webp","ink/delta110/pass-s.webp","ink/delta110/pass.webp","ink/delta110/pieces.webp","ink/delta110/plaza.webp","ink/delta110/storm-s.webp","ink/delta110/storm.webp","ink/delta110/tiger-s.webp","ink/delta110/tiger.webp","ink/delta110/water.webp"];
CORE.push('chronicle110.js','voyage110.js','riverTales.js','trailHints.js','ferry110.js','ferry110.css','event110.css',...deltaArt,
 ...Array.from({length:72},(_,i)=>'ink/scene92-'+i+'.webp'));
const edgeArt=['cover','maple','snow','ember','blade','pike','bow','guard','shadow','lords','seals','relics','powder','marshal','quay','grove','sands','glacier','foundry','clouds','riverland','riverguard','highguard','rivereign','skyeign','lampworks','twins','maul','sickle','warfan','moonring','zither','bulwark','heirloom','jadeplate','armory','dusk'].map(k=>'ink/crane-edge/'+k+'.webp');
CORE.push('crane-smith.js','crane-tactics.js','crane-arms.js','crane-armory.js','crane-armory.css','crane-entry.css','crane-edge.css','crane-road.css','crane-selection.css','crane-road.js','crane-horizon.js','crane-core.js','crane-view.js','crane-vault.js','crane-edge.js',...edgeArt);
CORE.push('spectrum110.js',...["ink/cel110-0.webp","ink/cel110-1.webp","ink/cel110-2.webp","ink/cel110-3.webp","ink/cel110-4.webp","ink/cel110-5.webp","ink/cel110-6.webp","ink/cel110-7.webp","ink/cel110-8.webp","ink/cel110-9.webp","ink/cel110-10.webp","ink/cel110-11.webp","ink/cel110-12.webp","ink/cel110-13.webp","ink/cel110-14.webp","ink/cel110-15.webp","ink/cel110-16.webp","ink/cel110-17.webp","ink/cel110-18.webp","ink/cel110-19.webp","ink/cel110-20.webp","ink/cel110-21.webp","ink/cel110-22.webp","ink/cel110-23.webp","ink/cel110-24.webp","ink/cel110-25.webp","ink/cel110-26.webp","ink/cel110-27.webp","ink/cel110-28.webp","ink/cel110-29.webp","ink/cel110-30.webp","ink/cel110-31.webp","ink/cel110-32.webp","ink/cel110-33.webp","ink/cel110-34.webp","ink/cel110-35.webp","ink/cel110-36.webp","ink/cel110-37.webp","ink/cel110-38.webp","ink/cel110-39.webp","ink/cel110-40.webp","ink/cel110-41.webp","ink/cel110-42.webp","ink/cel110-43.webp","ink/cel110-44.webp","ink/cel110-45.webp","ink/cel110-46.webp","ink/cel110-47.webp","ink/cel110-48.webp","ink/cel110-49.webp","ink/cel110-50.webp","ink/cel110-51.webp","ink/cel110-52.webp","ink/cel110-53.webp","ink/cel110-54.webp","ink/cel110-55.webp","ink/cel110-56.webp","ink/cel110-57.webp","ink/cel110-58.webp","ink/cel110-59.webp","ink/cel110-60.webp","ink/cel110-61.webp","ink/cel110-62.webp","ink/cel110-63.webp","ink/cel110-64.webp","ink/cel110-65.webp","ink/cel110-66.webp","ink/cel110-67.webp","ink/cel110-68.webp","ink/cel110-69.webp","ink/cel110-70.webp","ink/cel110-71.webp","ink/cel110-72.webp","ink/cel110-73.webp","ink/cel110-74.webp","ink/cel110-75.webp","ink/cel110-76.webp","ink/cel110-77.webp","ink/cel110-78.webp","ink/cel110-79.webp","ink/cel110-80.webp","ink/cel110-81.webp","ink/mat110-0.webp","ink/mat110-1.webp","ink/mat110-2.webp","ink/mat110-3.webp","ink/mat110-4.webp","ink/mat110-5.webp","ink/mat110-6.webp","ink/mat110-7.webp","ink/mat110-8.webp","ink/mat110-9.webp","ink/mat110-10.webp","ink/mat110-11.webp","ink/mat110-12.webp","ink/mat110-13.webp","ink/mat110-14.webp","ink/mat110-15.webp","ink/mat110-16.webp","ink/mat110-17.webp","ink/mat110-18.webp","ink/mat110-19.webp","ink/mat110-20.webp","ink/mat110-21.webp","ink/mat110-22.webp","ink/mat110-23.webp","ink/mat110-24.webp","ink/mat110-25.webp","ink/mat110-26.webp","ink/mat110-27.webp","ink/mat110-28.webp","ink/mat110-29.webp","ink/mat110-30.webp","ink/mat110-31.webp","ink/mat110-32.webp","ink/mat110-33.webp","ink/mat110-34.webp","ink/mat110-35.webp","ink/mat110-36.webp","ink/mat110-37.webp","ink/mat110-38.webp","ink/mat110-39.webp","ink/mat110-40.webp","ink/mat110-41.webp","ink/mat110-42.webp","ink/mat110-43.webp","ink/mat110-44.webp","ink/mat110-45.webp","ink/mat110-46.webp","ink/mat110-47.webp","ink/mat110-48.webp","ink/mat110-49.webp"]);
CORE.push('world-art.js','world-gallery.js','world-gallery.css',...["ink/realms/vol01.webp","ink/realms/vol02.webp","ink/realms/vol03.webp","ink/realms/vol04.webp","ink/realms/vol05.webp","ink/realms/vol06.webp","ink/realms/vol07.webp","ink/realms/vol08.webp","ink/realms/vol09.webp","ink/realms/vol10.webp","ink/realms/vol11.webp","ink/realms/vol12.webp","ink/realms/vol13.webp","ink/realms/vol14.webp","ink/realms/vol15.webp","ink/realms/vol16.webp","ink/realms/vol17.webp","ink/realms/vol18.webp","ink/realms/vol19.webp","ink/realms/vol20.webp","ink/realms/vol21.webp","ink/realms/vol22.webp","ink/realms/vol23.webp","ink/realms/vol24.webp","ink/realms/vol25.webp","ink/realms/vol26.webp","ink/realms/vol27.webp","ink/realms/vol28.webp","ink/realms/vol29.webp","ink/realms/vol30.webp","ink/realms/vol31.webp","ink/realms/vol32.webp","ink/realms/vol33.webp","ink/realms/vol34.webp","ink/realms/vol35.webp","ink/realms/vol36.webp","ink/realms/vol37.webp","ink/realms/vol38.webp","ink/realms/vol39.webp","ink/realms/vol40.webp"]);
const inkPrograms={"arcade91.js":"Credit89?.watch?.(","card-show.js":"WssLetter.face","chronicle110.js":"Credit89?.watch?.(","cinema109.js":"WssLetter.face","crane-edge.js":"Credit89?.watch?.(","crane-view.js":"WssLetter.face","credit89.css":".clock89-grid","credit89.js":"function mergeTime(","event110.css":"Chiling,WanjieInk,","ferry110.js":"Credit89?.watch?.(","lantern-art.js":"WssLetter.face","lantern-garden.js":"Credit89?.watch?.(","lantern-play.js":"Credit89?.watch?.(","reel93.js":"WssLetter.face","rift-view110.js":"WssLetter.face","rift110.js":"WssLetter?.shadow","shan-map113.js":"WssLetter.face","shan113.js":"Credit89?.watch?.(","shanhai/ui.js":"Credit89?.watch?.(","stage892.js":"WssLetter.face","star93.js":"Credit89?.watch?.(","super104.js":"Credit89?.watch?.(","terrain88.js":"WssLetter.face","twins83.js":"Credit89?.watch?.(","unite95.js":"Credit89.mergeTime(","vault89.js":"function clockHTML()","index.html":"id=\"wss-ink-type\""};
const inkFonts=['ink/ma89.woff2','ink/wanjie-ink.woff2'];
CORE.push(...inkFonts,'ink/WanjieInk-OFL.txt');
const lobbyArt1181=['ink/scene92-40.webp', 'ink/bg_ev_war.webp', 'ink/crane-edge/cover.webp', 'shanhai/art/voyage.webp', 'ink/sigils891.webp', 'ink/bg_prestige_neon.webp', 'ink/poker821.webp', 'ink/bg_lol_demacia.webp', 'ink/pavilion85.webp', 'ink/frontier110/overture.webp', 'ink/gates95.webp', 'ink/bg_ev_expedition.webp', 'ink/venues89.webp', 'ink/card89-0.webp', 'portraits/napoleon.webp', 'portraits/yasuo.webp', 'portraits/h_204.webp', 'portraits/h_1174.webp', 'portraits/yingzheng.webp'];
CORE.push(...lobbyArt1181);
CORE.push(...["companion119.js","scholar119.js","union119.js","sync-view119.js","sync-view119.css","school-data119.js","school119.js","school119.css","mobile119.css","connect119.js"]);
const volumes120=["locale120.js","celadon120.css","ink/editions120/coral-mini.webp","ink/editions120/coral.webp","ink/editions120/court-mini.webp","ink/editions120/court.webp","ink/editions120/fjord-mini.webp","ink/editions120/fjord.webp","ink/editions120/forest-mini.webp","ink/editions120/forest.webp","ink/editions120/library-mini.webp","ink/editions120/library.webp","ink/editions120/mill1-mini.webp","ink/editions120/mill1.webp","ink/editions120/mill2-mini.webp","ink/editions120/mill2.webp","ink/editions120/mill3-mini.webp","ink/editions120/mill3.webp","ink/editions120/mill4-mini.webp","ink/editions120/mill4.webp","ink/editions120/neon-mini.webp","ink/editions120/neon.webp","ink/editions120/orbit-mini.webp","ink/editions120/orbit.webp","ink/editions120/whale-mini.webp","ink/editions120/whale.webp"];
CORE.push(...volumes120);
const base=self.registration.scope;
const absolute=p=>new URL(p,base).href;
// 主程序、界面字体和首屏关键图一起就绪，其余插画可稍后重试。
CORE.push('portraits/jinx_origin_card.webp','portraits/jinx_origin_hd.jpg');
const artwork=p=>/\.(webp|jpg|png|ico|woff2|txt)$/.test(p);
const assets=[...new Set(CORE.filter(artwork))];
const prior=k=>/^wanshisha-v[0-9]+(?:\.[0-9]+)*(?:-[a-z0-9]+)*-cache$/.test(k)&&k!==CACHE_NAME;
const sameArt=k=>/^wanshisha-v(9[1-9]|[1-9]\d\d)(?:\.|-)/.test(k);
let preparing;
async function pool(files,limit,task){
 let i=0;
 await Promise.all(Array.from({length:limit},async()=>{
   while(i<files.length)await task(files[i++])
 }))
}
// 更新期间如碰到旧静态资源，保留原缓存直到本次操作与战斗组件全部就绪。
const inputRevision={
 "card-drag.js": "if(!d.touch&&!(e.buttons&1))",
 "index.html": "id=\"game-input-120\"",
 "storage130.js": "root.WssDisk130=api",
 "keys90.js": "function mousePair(",
 "crane-armory.css": ".sm-head",
 "crane-armory.js": "window.CraneArmory=",
 "crane-arms.js": "function rhythm(",
 "crane-smith.js": "function pressure(",
 "crane-road.js": "function resolveCounter(",
 "crane-tactics.js": "function counterseal(",
 "crane-road.css": ".hr-gates",
 "crane-horizon.js": "window.CraneHorizon=",
 "crane-core.js": "function redAlert(",
 "crane-edge.css": "#guard.evade",
 "crane-edge.js": "simpleOption()",
 "crane-vault.js": "simple:true",
 "crane-view.js": "if(e.elite)badge(",
 "lantern-play.js": "Keys90.mousePair",
 "lantern-menu.js": "左键跃起、右键射击",
 "lantern-garden.js": "Keys90.field(",
 "twins83.js": "function quickCast(",
 "star93.js": "fleets120",
 "rift-sim110.js": "const rank=g.difficulty;",
 "rift110.js": "inField:()=>",
 "school-data119.js": "简易操作下按住左键"
};
const tacticRevision={
 "index.html": "杏坛宗师",
 "manifest.webmanifest": "V136 梦羽长明",
 "crane-edge.css": ".sparLayout121",
 "crane-core.js": "function crossfire121(",
 "crane-edge.js": "function recap121(",
 "crane-view.js": "z.smart121",
 "twins83.js": "function advanceHunt121(",
 "star93.js": "function convoy121(",
 "rift-sim110.js": "function siege121(",
 "rift-view110.js": "function warnings122(",
 "rift110.js": "const assault121",
 "locale120.js": "V136 梦羽长明",
 "school-data119.js": "双环预示追击"
};
const tideAssets={'star93.js':'const orders129=','rift-sim110.js':'const orders129=','rift110.js':'S.orders129.panel(','school119.js':"tome:'tome'",'saga129.js':'const Saga129=','saga-view129.js':'function burnArt129','saga129.css':'button[data-s129="use:drum"]','union119.js':'q.saga129','twins83.js':'function showKit121(','twins83.css':'.pauseBody121','exchange91.js':'Layout121?.market(','locale120.js':'V136 梦羽长明','guide89.js':'切换化简版','school-data119.js':'守关将接战','locale97.js':'万妖夜渡','index.html':'V136 梦羽长明','manifest.webmanifest':'V136 梦羽长明'};
async function download951(url){
 const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),30000);
 try{
   const res=await fetch(url,{cache:'reload',signal:abort.signal});
   if(res.status!==200||res.redirected)throw Error('下载失败 '+url);
   if(url.endsWith('.html')||url.endsWith('.js')||url.endsWith('.css')||url.endsWith('/manifest.webmanifest')){
     const code=await res.clone().text();
     const proof136={"card-drag.js":"Motion136","card-show.js":"cardPixels136","crane-edge.js":"Motion136","director90.js":"Motion136","ferry110.js":"Motion136","gallery89.js":"Motion136","lantern-garden.js":"Motion136","lantern-play.js":"Motion136","orders86.js":"Motion136","prologue89.js":"Motion136","rift110.js":"Motion136","saga-view129.js":"Motion136","scenery89.js":"Motion136","scroll821.js":"Motion136","shan-map113.js":"Motion136","silk88.js":"Motion136","spectrum110.js":"trailPixels136","star93.js":"Motion136","twins83.js":"selectFighter136","twins83.css":"lock136","world-gallery.js":"Motion136","shanhai/motion.js":"Motion136","index.html":"origin136.css?v=136e","motion136.js":"sampleCount","origin136.js":"grid.dataset.cast136","origin136.css":"[data-cast136]"}[url.slice(base.length)];
     if(proof136&&!code.includes(proof136))throw Error('V136 '+url);
     const flow135={"crane-edge.js":"crane-selection.css?v=crisp134","crane-vault.js":"function updateSlot(","crane-core.js":"每五层大幅强化","crane-horizon.js":"crest133","crane-road.js":"function baseLeg(","crane-road.css":".fivePath .surge","crane-smith.js":"s.mode===6","crane-armory.js":"连战六将","union119.js":"e.journeys","index.html":"bindScene135","crane-selection.css":"--brush134","event110.css":".claimable110>span","silk88.js":"wss-crane-visibility","spectrum110.js":"function projectileLayer(","card-show.js":"function markArea(","card-drag.js":"function point(d,boxes)","mobile89.css":"data-scene135","vista104.css":"data-scene135","bag-ui113.css":"data-scene135","cinema109.css":"data-scene135","clearing101.css":"data-scene135","crane-entry.css":"data-scene135","ocean97.css":"data-scene135","prologue89.css":"data-scene135","twins83.css":"data-scene135","shanhai/gate.css":"data-scene135"}[url.slice(base.length)];
     if(flow135&&!code.includes(flow135))throw Error("梦羽长明更新尚未就绪 "+url);
     if(url.endsWith('/index.html')&&!code.includes('shanhai/motion.js?v=qf516b185da6'))throw Error('山海劫入口尚未同步');
     const touchProof={"world-gallery.js":"function pay134(b,holder,account)","world-gallery.css":"#waTrade134","vault89.js":"选购大厅背景","locale97.js":"金克丝（觉醒）","guide89.js":"在哪里领取节礼和累签礼？","rift110.js":"锦囊直接读取当前价格","star93.js":"function starTip(m,unit,pos)","shan-map113.js":"WssInkTips?.held(e)","lantern-garden.js":"WssInkTips?.held(e)","lantern-foyer.js":"WssInkTips?.held(e)","puzzle104.js":" 行 '+n+' 列","school-data119.js":"首阶就有设伏","shan113.js":"点将卡 1 张","twins83.js":"// 寰宇绝品 · 2177","diamond-shop.js":"// 寰宇绝品 · 2177","wishes.js":"// 寰宇绝品 · 2177","honor85.js":"// 寰宇绝品 · 2177","scroll821.js":"// 寰宇绝品 · 2177","bag-ui113.js":"// 寰宇绝品 · 2177","treasury113.js":"// 寰宇绝品 · 2177","baigong113.js":"// 寰宇绝品 · 2177","draw89.js":"// 寰宇绝品 · 2177","shanhai/omens.js":"S.bindOmens=load","shanhai/omen-roll.js":"globalThis.ShanhaiLib.bindOmens","shanhai/battle.js":"function pursuitHit(r)","shanhai/marshal.js":"const tier=S.rank(r)","shanhai/world.js":"windName","shanhai/chronicle.js":"const version='QH5'","shanhai/ink-tips.js":"wss-whisper","shanhai/ink-guides.js":"K.guide(getHint)","shanhai/ink-voyage.js":"S.voyageGuide","shanhai/cards.js":"function hitWords(","lantern-play.js":"function pace(ms,now,eco)","lantern-art.js":"function viewport(on,tier,eco)","lantern-play.css":"--route-ink","silk88.js":"const selfPainted=modal","shanhai/ui.js":"S.incomingForecast(r)","shanhai/voyages.css":"[data-plate]","shanhai/fit.css":".topright","shanhai/port.js":"hunt","shanhai/pursuit.js":"S.pursuit"}[url.slice(base.length)];if((url.endsWith('/index.html')&&(!code.includes('const coolInk=')||!code.includes('jinx_origin_hd.jpg')||!code.includes('universe134-style')||!code.includes('q-badge-universe')||!code.includes('origin_blue')||!code.includes('OriginArt134')||!code.includes('uniBadgeSweep')||!code.includes('syncNames')||!code.includes('const lostHp=')||!code.includes('sk-fmt')||!code.includes('renderTip')||!code.includes('失 1 血换 1 伤')||!code.includes('Dream134.lostHp(p) + 1')||!code.includes('MAX_SHIELD=4')||!code.includes('金克丝（觉醒）')||!code.includes('Jinx（origin）')||!code.includes('WorldGallery.valid134')||!code.includes('storm134')||!code.includes('credit:135000,gems:2')||!code.includes('万境画签 · album2')||!code.includes('&lp=lp54aa5df6dd')))||(touchProof&&!code.includes(touchProof)))throw Error('移动组件尚未同步 '+url);
     const markers={'card-drag.js':'const CardDrag=', 'card-drag.css':'#card-flight','diamond-shop.js':'window.DiamondShop=','guide89.js':'WssScholar119',"companion119.js":"WssSide119=api","scholar119.js":"WssScholar119=api","union119.js":"WssUnion119=api","sync-view119.js":"WssSyncView119=","school-data119.js":"WssCourses119=","school119.js":"WssSchool119=","connect119.js":"WssRooms119=","sync-view119.css":"#pair119","school119.css":"#learnAwards119","mobile119.css":"#room-qr119",'worlds.css':'.worlds-sign','world-art.js':'const WssAlbums=','world-gallery.js':'const WorldGallery=','world-gallery.css':'#worldGallery','spectrum110.js':'const TablePaint110=','card-show.js':'function battleLandscape(root)','poker-wardrobe.js':'--bx110','regular110.css':'#turn110',"crane-edge.js":"WssScholar119",'crane-core.js':'root.CraneCombat',"crane-vault.js":"WssSide119",'crane-view.js':'window.CraneView','crane-entry.css':'#gate-edge','crane-edge.css':'.viewClip','ferry110.js':'window.Ferry110=', 'ferry110.css':'.weekRows', 'riverTales.js':'RiverTales','trailHints.js':'window.TrailHints=', 'voyage110.js':'Voyage110','chronicle110.js':'window.Atlas110=', 'event110.css':'.fleet110','baigong113.js':'BG113','treasury113.js':'Treasury113','atlas-bag113.js':'AtlasBag113','locks113.js':'Locks113','roads-bag113.js':'RoadBag113','bag-ui113.js':'function offerActionLabel(','bag-ui113.css':'.bg-object','loot822.js':'AtlasBag113','draw89.js':'Treasury113','relics891.js':'Treasury113','shan-battle113.css': '#sb113', 'shan-map113.css': '.sm113', 'shan113.css': '#gate-shan113', 'shan-battle113.js': 'ShanBattle113', 'shan-map113.js': 'ShanMap113', 'shan-rule113.js': 'ShanRule113', 'shan-time113.js': 'ShanTime113', 'shan-world113.js': 'ShanWorld113', 'shan113.js': 'gate-shan113','lantern-art.js':'window.LanternArt=', 'lantern-play.js':'window.LanternPlay=', 'lantern-foyer.js':'give(moved?target:who,g.n)', 'lantern-foyer.css':'#lfGive[data-tab=gifts]', "lantern-kit.js":"resetAccount()", 'lantern-menu.js':'window.LanternMenu=', 'lantern-garden.js':'window.LanternGarden=', 'lantern-rules.js':'function initRace(','rift-sim110.js':'root.RiftSim=api','rift-view110.js':'window.RiftView=', 'rift110.js':'window.Rift110=','wishes.js':'function registerWin(', 'wishes.css':'wishCheckout','market99.js':'wishDelivery','credit89.js':'Wishes.matches','cross96.js':'recipes:()=>rare.map','trade97.js':'Wishes?.fight','cinema109.js':'premiere109','cinema109.css':'#screen109','pvCut90.js':'meridian1','economy104.css':'.econNav','economy104.js':'window.Economy104=', 'clearing101.js':'mods.cycle=Economy104','locale97.js':'资产与时钟','star93.js':'openRift()','super104.js':'function consolation(', 'puzzle104.js':'window.Sky104=', 'vista104.css':'#arc104-open',"arcade91.js":"practice119",'relay93.js':'LanternPlay?.open(id,n-1)','prologue89.js':"LanternPlay?.open('chase')",'twins83.js':'function previewHand109(', 'twins83.css':'.route109','unite95.js':'s.frontier110','arts91.js':'*.7).toFixed(2)','motion84.js':'resHD101','keys90.js':'鹤刃行','silk88.js':'#ritual90,#star93'};
     const dragFiles={'index.html':'card-drag.js','card-show.js':'function dragBrush(', 'shanhai/sea.css':'sea-drag-card','shanhai/ui.js':'sea-drag-card','lantern-foyer.js':'CardShow.dragBrush','star93.js':'CardDrag.trail','twins83.js':'CardDrag.bind','spectrum110.js':'dataset.brush'};
     const dragMarker=dragFiles[url.slice(base.length)];
     if(dragMarker&&!code.includes(dragMarker))throw Error('拖牌组件尚未就绪 '+url);
     const marker125={'crane-view.js':'playerPin130','crane-edge.js':'preview133','crane-vault.js':'mask&63','crane-core.js':'mix133','crane-edge.css':'.profession132','union119.js':'rank:map(x.rank,y.rank,max)','shan-map113.js':'terrain125.webp','twins83.js':'touch125','card-drag.js':'makeFlight','card-show.js':'dragBrush','shanhai/ui.js':'sea-drag-card'}[url.slice(base.length)];
     if(marker125&&!code.includes(marker125))throw Error('移动端组件尚未就绪 '+url);
     const fresh120={"arcade91.js":"searchStage121","world-gallery.js":"galleryText121","world-gallery.css":"--focus120","twins83.js":"w.count%5===0","school-data119.js":"trialSteps","union119.js":"bgPref.galleryStars","celadon120.css":"V123.4 配图","locale120.js":"输入 16 位玩家 ID 和密码，登录时会自动读取最新云档。","locale97.js":"WssLex120","school119.js":"matches120(","school119.css":"data-complete="}[url.slice(base.length)];
     if(fresh120&&!code.includes(fresh120))throw Error("版本尚未就绪 "+url);
     const marker=markers[url.slice(base.length)];
     const reelMarker={'index.html':'pv-quality','cinema109.css':'.qualityPV','cinema109.js':'踏墨合拍','director90.js':'window.MeridianPV','pvGifts90.js':'meridian1','school-data119.js':'踏墨合拍','locale120.js':'光影剧场'}[url.slice(base.length)];
     if(reelMarker&&!code.includes(reelMarker))throw Error('剧场更新尚未就绪 '+url);
     const tactical=tacticRevision[url.slice(base.length)];
     if(tactical&&!code.includes(tactical))throw Error('战术更新尚未就绪 '+url);
     if(url.endsWith('/school-data119.js')&&!code.includes('天书乱斗|mode:tome'))throw Error('天书守岁课程尚未就绪');
    if(url.endsWith('/index.html')&&(!code.includes('id="win-cover130"')||!code.includes('storage130.js?v=130a')||!code.includes('crane-tactics.js?v=steps27-22808413a')||!code.includes('V136 梦羽长明')))throw Error('梦羽长明尚未就绪');
     const mark131={'index.html':'每十连另赠 7 件','mobile89.css':'target132','celadon120.css':'V132.1 · 万境星途','keys90.js':'#btn-gacha-draw640','ritual90.js':'race131a','scroll821.js':'goto131','super104.js':'arc132','draw89.js':'selectTarget','loot822.js':'provisions132','locale120.js':'V136 梦羽长明'}[url.slice(base.length)];
     if(mark131&&!code.includes(mark131))throw Error('天机阁资源尚未同步');
     if(url.endsWith('/index.html')&&(!code.includes('saga129.js')||!code.includes('saga-view129.js')||!code.includes('saga129.css')))throw Error('天书守岁入口尚未就绪');
    const tideMarker=tideAssets[url.slice(base.length)];
     if(tideMarker&&!code.includes(tideMarker))throw Error('鹤影潮生更新尚未就绪 '+url);
     const oldTide={'twins83.js':'function tideAutoRise(','twins83.css':'.tideChoice','index.html':'id="layout121"'}[url.slice(base.length)];
     if(oldTide&&!code.includes(oldTide))throw Error('布局组件尚未就绪 '+url);
     const controlMarker=inputRevision[url.slice(base.length)];
     if(controlMarker&&!code.includes(controlMarker))throw Error("战斗组件尚未就绪 "+url);
     const inkMarker=inkPrograms[url.slice(base.length)];
     if(inkMarker&&!code.includes(inkMarker))throw Error('界面更新尚未就绪 '+url);
     if(url.endsWith('/lantern-foyer.js')&&(!code.includes('双人合击与送鹤')||!code.includes('coverPaint1181')))throw Error('灯会尚未就绪');
   if(['market99.js','cross96.js','twins83.js'].includes(url.slice(base.length))&&!code.includes('Treasury113'))throw Error('行囊组件尚未就绪 '+url);
     if(url.endsWith('/index.html')&&(!code.includes('diamond-shop.js?v=1')||!code.includes('accountHint122')||!code.includes('celadon120.css')||!code.includes('btn-settings-home')||!code.includes('BagUI113.install()')))throw Error('行囊入口尚未就绪 '+url);
     if((url.endsWith('/silk88.js')&&(!code.includes('skyPaint1181')||!code.includes('function nightRiver(t)')||!code.includes('function silk(j,t,col)')))||(marker&&!code.includes(marker))||!code.trim()||(!url.endsWith('.html')&&/^\s*(?:<!doctype html|<html)/i.test(code))||
        (url.endsWith('/index.html')&&(!code.includes('heyin-duet.mp4?v=meridian1')||!code.includes('enterHall1181')||!code.includes('worlds1125')||!code.includes('chase-shot1125')||!code.includes('ink/worlds-title.webp')||!code.includes('ferry110.js?v=river110')||!code.includes('companion119.js')||!code.includes('lantern-play.js')||!code.includes('rift110.js?v=rift112.1')||!code.includes('wishes.js?v=hire2')||!code.includes('crane-edge.js')||!code.includes('shan113.js')||!code.includes('cinema109.js?v=meridian1')||!code.includes('function listen101()')||!code.includes('id="apk-native104"')||!code.includes('function enterAuto()')||!code.includes('twins83.js?v=125')||!code.includes('card-drag.js?v=125')||!code.includes('s.canDrop=(c,cmd)=>')||!code.includes('id="settings-version" class="text-amber-200">V'+CACHE_NAME.match(/-v([\d.]+)/)[1]+'</strong>'))))throw Error('版本尚未就绪 '+url);
   }
   return res
 }finally{clearTimeout(timer)}
}
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(CACHE_NAME);
 // The first offline launch must show both leads and the whole chibi roster,
 // even if background artwork preparation has not started yet.
 const titleArt=new Set(['portraits/jinx_origin_card.webp','ink/terrain125.webp',...volumes120.filter(p=>p.endsWith("-mini.webp")||p.endsWith("/court.webp")),...lobbyArt1181,...WORLD_ART,...LAUNCH_ICONS,...['jinx-run','jinx-kiss','jinx-slide','jinx-leap','cait-fire','cait-run','cait-leap','shot'].map(n=>'ink/'+n+'.webp'),...CORE.filter(p=>/^ink\/(?:back110-|print110-|mat110-0\.|table110\.|cel110-0\.)/.test(p)),...edgeArt,...deltaArt,...lampArt,...INK.filter(p=>/^ink\/(cait|jinx)-/.test(p)),...riftArt,...shanArt,'ink/city.webp','ink/banner94.webp',...Array.from({length:20},(_,i)=>'ink/puppet84-'+i+'.webp')]);
 const previous=await Promise.all((await caches.keys()).filter(k=>prior(k)&&sameArt(k)).reverse().map(k=>caches.open(k)));
 const required=[...new Set(CORE)].filter(p=>inkFonts.includes(p)||titleArt.has(p)||!artwork(p)&&!p.endsWith('.mp4'));
 await pool(required,6,async p=>{
   const url=absolute(p);
   if(titleArt.has(p)&&!LAUNCH_ICONS.includes(p)&&!filmArt(p)&&!shanhaiFresh.has(p))for(const old of previous){
     const hit=await old.match(url);
     if(hit?.status===200&&hit.headers.get('content-type')?.startsWith('image/')){await cache.put(url,hit);return}
   }
   for(let n=0;;n++){
     try{
       const res=await download951(url);
       if(inkFonts.includes(p)&&res.headers.get('content-type')?.includes('text/html'))throw Error('字体尚未就绪 '+p);
       if(titleArt.has(p)&&!res.headers.get('content-type')?.startsWith('image/')&&!(p.endsWith('.ico')&&res.headers.get('content-type')?.startsWith('application/octet-stream')))throw Error('封面下载失败 '+p);
       await cache.put(url,res);break
     }
     catch(err){if(n>=2)throw err;await new Promise(r=>setTimeout(r,500*(n+1)))}
   }
 });
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
async function prepareArt(){
 const cache=await caches.open(CACHE_NAME);
 const done=absolute('__offline_art_done__');
 if(await cache.match(done))return true;
 const keys=await caches.keys(),index=keys.indexOf(CACHE_NAME);
 if(index<0)return false;
 const names=keys.slice(0,index).filter(prior).reverse();
 const previous=await Promise.all(names.filter(sameArt).map(k=>caches.open(k)));
 const saved=async url=>{
   for(const c of previous){const hit=await c.match(url);if(hit?.status===200)return hit}
 };
 let errors=0;
 await pool(assets,4,async p=>{
   const url=absolute(p);
   try{
     if(await cache.match(url))return;
     const res=(!LAUNCH_ICONS.includes(p)&&!filmArt(p)&&!shanhaiFresh.has(p)&&await saved(url))||await download951(url);
     if(p.endsWith('.webp')&&!res.headers.get('content-type')?.startsWith('image/'))throw Error();
     await cache.put(url,res)
   }catch{errors++}
 });
 // 继承已下载的同版影片和场景。新资源未齐时仍保留旧缓存。
 for(const [i,c] of previous.entries()){
   const oldName=names.filter(sameArt)[i];
   for(const req of await c.keys()){
     if(!req.url.startsWith(base))continue;
     const p=req.url.slice(base.length);
     if(!(p.endsWith('.mp4')&&CORE.includes(p))&&!/^ink\/scene92-\d+\.webp$/.test(p))continue;
     if(p.endsWith('.mp4')&&/^wanshisha-v91[.-]/.test(oldName))continue;
     if(filmFile(p)&&!oldName.includes('-meridian1-'))continue;
     if(['crane90.mp4','pursuit90.mp4','tempest90.mp4','phoenix90.mp4'].includes(p)&&!oldName.includes('-race131a-'))continue;
      try{
       if(await cache.match(req))continue;
       const res=await c.match(req);if(res?.status===200)await cache.put(req,res)
     }catch{errors++}
   }
 }
 if(errors)return false;
 await cache.put(done,new Response('ok'));
 for(const k of names)await caches.delete(k);
 return true
}
function warm951(){
 if(!preparing)preparing=prepareArt().catch(()=>false).finally(()=>{preparing=null});
 return preparing
}

async function portrait(path, refresh=false){
  const key=absolute(path),c=await caches.open(MEDIA);
  const revised=isUpdatedPortrait(path);
  const cached=await c.match(key);
  if(cached&&(!revised||cached.headers.get('X-WSS-Portrait-Revision')===PORTRAIT_REVISION))return cached;
  try{
    const res=await fetch(revised?key+'?art='+PORTRAIT_REVISION:key);
    if(res.status!==200||!res.headers.get('Content-Type')?.startsWith('image/')){
      return !refresh&&cached?cached:res;
    }
    if(!revised){
      try{await c.put(key,res.clone())}catch{}
      return res;
    }
    const headers=new Headers(res.headers);
    headers.delete('Content-Encoding');
    headers.delete('Content-Length');
    headers.set('X-WSS-Portrait-Revision',PORTRAIT_REVISION);
    const stamped=new Response(res.clone().body,{headers});
    try{await c.put(key,stamped)}catch{}
    return res;
  }catch(error){
    if(cached&&!refresh)return cached;
    throw error;
  }
}
async function core(path,req){
  const cache=await caches.open(CACHE_NAME),res=await cache.match(absolute(path));
  if(!res){
    if(path.endsWith('109.mp4')&&!req.headers.has('Range')){
      const fresh=await fetch(req);
      if(fresh.status===200&&fresh.headers.get('content-type')?.includes('video/mp4'))try{await cache.put(absolute(path),fresh.clone())}catch{}
      return fresh
    }
    if(artwork(path)){
      if(!LAUNCH_ICONS.includes(path)&&!filmArt(path)&&!shanhaiFresh.has(path))for(const k of (await caches.keys()).reverse().filter(k=>prior(k)&&sameArt(k))){
        const old=await (await caches.open(k)).match(absolute(path));if(old)return old
      }
      const response=await fetch(req);
      if(response.status===200)try{await cache.put(absolute(path),response.clone())}catch{}
      return response
    }
    return fetch(req)
  }
  const range=req.headers.get('range');
  if(!path.endsWith('.mp4')||!range)return res;
  const m=/^bytes=(\d*)-(\d*)$/i.exec(range);
  if(!m||!(m[1]||m[2]))return res;
  const blob=await res.blob(),n=blob.size;
  const start=m[1]?+m[1]:Math.max(0,n-Number(m[2]));
  const end=m[1]&&m[2]?Math.min(+m[2],n-1):n-1;
  if(start>end||start>=n)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+n}});
  return new Response(blob.slice(start,end+1,'video/mp4'),{status:206,headers:{
    'Content-Type':'video/mp4','Accept-Ranges':'bytes','Content-Range':'bytes '+start+'-'+end+'/'+n,'Content-Length':String(end-start+1)
  }});
}
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method==='GET'&&r.url.startsWith('https://raw.githubusercontent.com/CharlieW20192025/wanshisha-qianjiangji/a0f141c7fde506737d91afb95aff1865d635112f/ink/cels90/')){
    e.respondWith((async()=>{
      const cache=await caches.open(CACHE_NAME),hit=await cache.match(r);
      if(hit)return hit;
      const res=await fetch(r.url,{mode:'cors',credentials:'omit',referrerPolicy:'no-referrer'});
      if(res.ok&&res.headers.get('content-type')?.startsWith('image/')){
       try{
         const stored=await cache.keys();
         const art=stored.filter(req=>req.url.startsWith('https://raw.githubusercontent.com/CharlieW20192025/wanshisha-qianjiangji/a0f141c7fde506737d91afb95aff1865d635112f/'));
         while(art.length>=32)await cache.delete(art.shift());
         await cache.put(r,res.clone());
       }catch{}
      }
      return res;
    })());return;
  }
  if(r.method!=='GET'||!r.url.startsWith(base))return;
  const path=r.url.slice(base.length).split('?')[0]||'index.html';
  if(/^ink\/realms\/\d{4}\.webp$/.test(path)){
    e.respondWith((async()=>{
      let db;const key=absolute(path);
      try{
        db=await caches.open('wanshisha-realms-v1');
        const hit=await db.match(key);if(hit)return hit
      }catch{}
      const res=await fetch(r);
      if(db&&res.status===200&&res.headers.get('content-type')?.startsWith('image/')){
        try{await db.put(key,res.clone())}catch{}
      }
      return res
    })());return;
  }
  if(CORE.includes(path))e.respondWith(core(path,r));
  else if(/^ink\/(?:scene92-\d+|acting89\/\d+|cels90\/[a-zA-Z0-9_-]+)\.webp$/.test(path))e.respondWith((async()=>{
    const c=await caches.open(CACHE_NAME),key=absolute(path),hit=await c.match(key);
    if(hit)return hit;
    const img=await fetch(r);
    if(img.ok&&img.headers.get('content-type')?.startsWith('image/')){
      try{await c.put(key,img.clone())}catch{} // devices with little storage can still play
    }
    return img
  })());
  else if(path.startsWith('portraits/')&&path.endsWith('.webp'))e.respondWith(portrait(path));
});
self.addEventListener('message',e=>{
  if(e.data==='version951'){
    e.ports[0]?.postMessage({cache:CACHE_NAME,autoSave:true,version:'V'+CACHE_NAME.match(/-v([\d.]+)/)[1]});return
  }
  if(e.data==='art951'){
    e.waitUntil(warm951().then(ok=>e.ports[0]?.postMessage({ok})));return
  }
  if((e.data==='film92'||e.data==='film92-eco')&&e.ports[0]){
    const port=e.ports[0];
    e.waitUntil((async()=>{
      let count=0,failed=0;
      const cache=await caches.open(CACHE_NAME);
      // Keep the existing feature reels, but only save one resolution of the prologue.
      const selected=e.data==='film92-eco'?onlineLite:onlineHD;
      const movies=[...new Set([...selected,...CORE.filter(p=>p.endsWith('.mp4')&&(!filmFile(p)||p.startsWith('ink/')))])];
      for(const file of movies){
        const url=absolute(file);
        try{
         if(!(await cache.match(url))){
          const response=await fetch(filmFile(file)?url+'?v=meridian1':url,{cache:'no-cache'});
          if(response.status!==200||!response.headers.get('content-type')?.includes('video/mp4'))throw Error('media');
          await cache.put(url,response)
         }
        }catch{failed++}
        port.postMessage({count:++count,total:movies.length,failed,done:count===movies.length})
      }
    })());
    return
  }
  if(e.data!=='pack-art'||!e.ports[0])return;
  e.waitUntil((async()=>{
    const port=e.ports[0],c=await caches.open(MEDIA);
    let next=0,count=0,failed=0;
    const report=done=>port.postMessage({done,count,failed,total:ART.length});
    report(false);
    async function download(){
      while(next<ART.length){
        const path='portraits/'+ART[next++];
        try{
          if(!CORE.includes(path)){
            const res=await portrait(path,true);
            const stored=await c.match(absolute(path));
            if(!res.ok||!stored||(isUpdatedPortrait(path)&&stored.headers.get('X-WSS-Portrait-Revision')!==PORTRAIT_REVISION))failed++;
          }
        }catch{failed++}
        if(++count%10===0)report(false);
      }
    }
    await Promise.all(Array.from({length:5},download));
    report(true);
  })());
});

// 关闭游戏页后仍可完成已提交的加密存档。只在处理该事件的内存中使用凭证。
const savingAuto=new Map();
self.addEventListener('message',event=>{
 if(event.data?.type!=='wss-autosave')return;
 const source=event.source,port=event.ports[0];
 if(!source?.url||!port||![base,absolute('index.html')].includes(source.url.split(/[?#]/)[0]))return;
 const {id,rev,key,crypt,plain,op,stamp,baseline}=event.data;
 if(!/^[1-9]\d{15}$/.test(id)||!Number.isSafeInteger(rev)||rev<1||![key,crypt,op].every(v=>/^[0-9a-f]{64}$/.test(v))||
    typeof plain!=='string'||plain.length>4300000||typeof stamp!=='string'||stamp.length>4300000){port.postMessage({ok:false,code:'BAD'});return}
 const slot=source.id+'-'+id,prior=savingAuto.get(slot);
 const work=(async()=>{
   const bytes=s=>new TextEncoder().encode(s);
   const base64=b=>{let s='';for(let i=0;i<b.length;i+=16384)s+=String.fromCharCode(...b.subarray(i,i+16384));return btoa(s)};
   const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes(stamp))),v=>v.toString(16).padStart(2,'0')).join('');
   const last=await prior;
   if(last?.ok&&last.start===rev&&last.hash===hash)return last;
   const expected=last?.ok&&last.start===rev?last.rev:rev;
   if(expected===rev&&hash===baseline)return {ok:true,skipped:true,start:rev,rev,hash};
   const aes=await crypto.subtle.importKey('raw',Uint8Array.from(crypt.match(/../g),s=>parseInt(s,16)),'AES-GCM',false,['encrypt']);
   const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes(id)},aes,bytes(plain));
   const payload=base64(iv)+'.'+base64(new Uint8Array(cipher));
   const abort=new AbortController(),limit=setTimeout(()=>abort.abort(),35000);
   try{
     const r=await fetch('https://wanshisha-account-sync.sincereion1.chatgpt.site/account',{
       method:'POST',credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',signal:abort.signal,
       body:JSON.stringify({action:'push',id,rev:expected,key,payload,op})
     });
     const answer=await r.json();
     return {ok:answer.ok,code:answer.code,rev:answer.rev,updated:answer.updated,hash,start:rev}
   }finally{clearTimeout(limit)}
 })().catch(()=>({ok:false,code:'OFFLINE'}));
 savingAuto.set(slot,work);
 event.waitUntil(work.then(answer=>{
   if(savingAuto.get(slot)===work)savingAuto.delete(slot);
   port.postMessage(answer)
 }))
});
