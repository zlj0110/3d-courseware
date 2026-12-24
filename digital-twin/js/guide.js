// Shared by the school homepage and the original digital-twin URL.
(()=>{
'use strict';
const base=new URL('../',document.currentScript.src);
const asset=path=>new URL(path,base).href;
const guideData={"rooms":[{"id":"m1-01","b":"m","f":1,"name":"室内体育馆","p":[[108,200],[248,200],[248,416],[108,416]],"door":[248,316]},{"id":"m1-02","b":"m","f":1,"name":"音乐教室","p":[[341,189],[484,189],[484,254],[341,254]],"door":[361,254]},{"id":"m1-03","b":"m","f":1,"name":"化学实验室（二）","p":[[553,189],[711,189],[711,254],[553,254]],"door":[573,254]},{"id":"m1-04","b":"m","f":1,"name":"化学实验室（一）","p":[[711,189],[869,189],[869,254],[711,254]],"door":[731,254]},{"id":"m1-05","b":"m","f":1,"name":"合班教室","p":[[869,189],[1009,189],[1009,254],[869,254]],"door":[889,254]},{"id":"m1-06","b":"m","f":1,"name":"预留教室","p":[[276,357],[388,357],[388,426],[276,426]],"door":[296,357]},{"id":"m1-07","b":"m","f":1,"name":"预留办公室","p":[[388,357],[500,357],[500,426],[388,426]],"door":[408,357]},{"id":"m1-08","b":"m","f":1,"name":"舞蹈教室","p":[[500,357],[613,357],[613,426],[500,426]],"door":[520,357]},{"id":"m1-09","b":"m","f":1,"name":"教师办公室（九）","p":[[684,357],[846,357],[846,426],[684,426]],"door":[704,357]},{"id":"m1-10","b":"m","f":1,"name":"物理实验室（一）","p":[[846,357],[987,357],[987,426],[846,426]],"door":[866,357]},{"id":"p1-01","b":"p","f":1,"name":"报告厅","p":[[101,745],[220,745],[220,961],[101,961]],"door":[220,925]},{"id":"p1-02","b":"p","f":1,"name":"音乐教室","p":[[345,734],[457,734],[457,793],[345,793]],"door":[365,793]},{"id":"p1-03","b":"p","f":1,"name":"舞蹈教室","p":[[457,734],[555,734],[555,793],[457,793]],"door":[477,793]},{"id":"p1-04","b":"p","f":1,"name":"教工之家","p":[[611,734],[720,734],[720,793],[611,793]],"door":[631,793]},{"id":"p1-05","b":"p","f":1,"name":"美术教室","p":[[790,734],[890,734],[890,793],[790,793]],"door":[810,793]},{"id":"p1-06","b":"p","f":1,"name":"安防监控室","p":[[329,820],[426,820],[426,889],[329,889]],"door":[349,820]},{"id":"p1-07","b":"p","f":1,"name":"安全保卫主任办公室","p":[[426,820],[527,820],[527,889],[426,889]],"door":[504,820]},{"id":"p1-08","b":"p","f":1,"name":"团队室","p":[[295,913],[366,913],[366,971],[295,971]],"door":[315,913]},{"id":"p1-09","b":"p","f":1,"name":"留观室","p":[[366,913],[436,913],[436,971],[366,971]],"door":[386,913]},{"id":"p1-10","b":"p","f":1,"name":"接待室","p":[[436,913],[528,913],[528,946],[436,946]],"door":[456,913]},{"id":"p1-11","b":"p","f":1,"name":"门卫室","p":[[436,946],[528,946],[528,971],[436,971]],"door":[528,958]},{"id":"p1-12","b":"p","f":1,"name":"机器人教室","p":[[614,913],[717,913],[717,971],[614,971]],"door":[634,913]},{"id":"p1-13","b":"p","f":1,"name":"预留教室","p":[[717,913],[799,913],[799,971],[717,971]],"door":[737,913]},{"id":"p1-14","b":"p","f":1,"name":"预留教室","p":[[799,913],[881,913],[881,971],[799,971]],"door":[819,913]},{"id":"a1-01","b":"a","f":1,"name":"图书阅览室","p":[[1196,273],[1359,311],[1284,636],[1121,599]],"door":[1148,481]},{"id":"a1-02","b":"a","f":1,"name":"预留教师办公室","p":[[1139,686],[1266,716],[1244,810],[1117,781]],"door":[1121,764]},{"id":"m2-01","b":"m","f":2,"name":"电教室","p":[[128,187],[235,187],[235,256],[128,256]],"door":[148,256]},{"id":"m2-02","b":"m","f":2,"name":"教师办公室（十一）","p":[[235,187],[390,187],[390,256],[235,256]],"door":[255,256]},{"id":"m2-03","b":"m","f":2,"name":"预留教室","p":[[390,187],[501,187],[501,256],[390,256]],"door":[410,256]},{"id":"m2-04","b":"m","f":2,"name":"生物实验室（二）","p":[[597,187],[745,187],[745,256],[597,256]],"door":[617,256]},{"id":"m2-05","b":"m","f":2,"name":"生物实验室（一）","p":[[745,187],[893,187],[893,256],[745,256]],"door":[765,256]},{"id":"m2-06","b":"m","f":2,"name":"预留教室","p":[[893,187],[1017,187],[1017,256],[893,256]],"door":[913,256]},{"id":"m2-07","b":"m","f":2,"name":"七年级六班","p":[[145,354],[254,354],[254,424],[145,424]],"door":[165,354]},{"id":"m2-08","b":"m","f":2,"name":"七年级五班","p":[[254,354],[363,354],[363,424],[254,424]],"door":[274,354]},{"id":"m2-09","b":"m","f":2,"name":"七年级四班","p":[[363,354],[471,354],[471,424],[363,424]],"door":[383,354]},{"id":"m2-10","b":"m","f":2,"name":"七年级三班","p":[[471,354],[580,354],[580,424],[471,424]],"door":[491,354]},{"id":"m2-11","b":"m","f":2,"name":"七年级二班","p":[[580,354],[689,354],[689,424],[580,424]],"door":[600,354]},{"id":"m2-12","b":"m","f":2,"name":"七年级一班","p":[[689,354],[798,354],[798,424],[689,424]],"door":[709,354]},{"id":"m2-13","b":"m","f":2,"name":"会议室","p":[[871,354],[1013,354],[1013,424],[871,424]],"door":[891,354]},{"id":"p2-01","b":"p","f":2,"name":"二年级三班","p":[[273,732],[420,732],[420,802],[273,802]],"door":[293,802]},{"id":"p2-02","b":"p","f":2,"name":"计算机教室","p":[[420,732],[568,732],[568,802],[420,802]],"door":[440,802]},{"id":"p2-03","b":"p","f":2,"name":"科学实验室（二）","p":[[586,732],[734,732],[734,802],[586,802]],"door":[606,802]},{"id":"p2-04","b":"p","f":2,"name":"科学实验室（一）","p":[[734,732],[881,732],[881,802],[734,802]],"door":[754,802]},{"id":"p2-05","b":"p","f":2,"name":"预留教室","p":[[115,899],[240,899],[240,969],[115,969]],"door":[135,899]},{"id":"p2-06","b":"p","f":2,"name":"教师办公室（十五）","p":[[289,899],[440,899],[440,969],[289,969]],"door":[309,899]},{"id":"p2-07","b":"p","f":2,"name":"一年级一班","p":[[516,899],[612,899],[612,969],[516,969]],"door":[536,899]},{"id":"p2-08","b":"p","f":2,"name":"一年级二班","p":[[612,899],[707,899],[707,969],[612,969]],"door":[632,899]},{"id":"p2-09","b":"p","f":2,"name":"二年级一班","p":[[707,899],[803,899],[803,969],[707,969]],"door":[727,899]},{"id":"p2-10","b":"p","f":2,"name":"二年级二班","p":[[803,899],[899,899],[899,969],[803,969]],"door":[823,899]},{"id":"a2-01","b":"a","f":2,"name":"党员活动室","p":[[1197,262],[1362,299],[1345,373],[1180,335]],"door":[1189,299]},{"id":"a2-02","b":"a","f":2,"name":"预留办公室","p":[[1180,335],[1345,373],[1333,423],[1169,385]],"door":[1175,360]},{"id":"a2-03","b":"a","f":2,"name":"财务室（会计、出纳）","p":[[1169,385],[1333,423],[1322,473],[1157,435]],"door":[1163,410]},{"id":"a2-04","b":"a","f":2,"name":"副校长室（二）（五）","p":[[1157,435],[1322,473],[1310,523],[1146,485]],"door":[1152,460]},{"id":"a2-05","b":"a","f":2,"name":"副校长室（四）","p":[[1146,485],[1310,523],[1299,573],[1134,534]],"door":[1140,510]},{"id":"a2-06","b":"a","f":2,"name":"行政服务中心主任室","p":[[1134,534],[1299,573],[1287,622],[1123,584]],"door":[1129,559]},{"id":"a2-07","b":"a","f":2,"name":"校长室","p":[[1123,584],[1287,622],[1276,672],[1111,634]],"door":[1117,609]},{"id":"a2-08","b":"a","f":2,"name":"副校长室（一）（三）","p":[[1111,634],[1276,672],[1265,722],[1100,683]],"door":[1106,659]},{"id":"a2-09","b":"a","f":2,"name":"书记室","p":[[1100,683],[1265,722],[1253,771],[1088,733]],"door":[1094,708]},{"id":"a2-10","b":"a","f":2,"name":"会客室（二）","p":[[1088,733],[1253,771],[1242,821],[1077,783]],"door":[1083,758]},{"id":"a2-11","b":"a","f":2,"name":"会客室（一）","p":[[1077,783],[1242,821],[1231,871],[1065,833]],"door":[1071,808]},{"id":"a2-12","b":"a","f":2,"name":"教师办公室（一）","p":[[1065,833],[1231,871],[1219,921],[1054,883]],"door":[1060,858]},{"id":"m3-01","b":"m","f":3,"name":"物理实验室（二）","p":[[190,191],[355,191],[355,260],[190,260]],"door":[210,260]},{"id":"m3-02","b":"m","f":3,"name":"预留教室","p":[[355,191],[474,191],[474,260],[355,260]],"door":[375,260]},{"id":"m3-03","b":"m","f":3,"name":"预留教室","p":[[551,191],[669,191],[669,260],[551,260]],"door":[571,260]},{"id":"m3-04","b":"m","f":3,"name":"预留教室","p":[[669,191],[788,191],[788,260],[669,260]],"door":[689,260]},{"id":"m3-05","b":"m","f":3,"name":"美术教室","p":[[788,191],[906,191],[906,260],[788,260]],"door":[808,260]},{"id":"m3-06","b":"m","f":3,"name":"预留教室","p":[[906,191],[1025,191],[1025,260],[906,260]],"door":[926,260]},{"id":"m3-07","b":"m","f":3,"name":"八年级四班","p":[[160,358],[247,358],[247,428],[160,428]],"door":[180,358]},{"id":"m3-08","b":"m","f":3,"name":"八年级三班","p":[[247,358],[335,358],[335,428],[247,428]],"door":[267,358]},{"id":"m3-09","b":"m","f":3,"name":"八年级二班","p":[[335,358],[423,358],[423,428],[335,428]],"door":[355,358]},{"id":"m3-10","b":"m","f":3,"name":"八年级一班","p":[[423,358],[511,358],[511,428],[423,428]],"door":[443,358]},{"id":"m3-11","b":"m","f":3,"name":"七年级十班","p":[[511,358],[599,358],[599,428],[511,428]],"door":[531,358]},{"id":"m3-12","b":"m","f":3,"name":"七年级九班","p":[[599,358],[686,358],[686,428],[599,428]],"door":[619,358]},{"id":"m3-13","b":"m","f":3,"name":"七年级八班","p":[[686,358],[774,358],[774,428],[686,428]],"door":[706,358]},{"id":"m3-14","b":"m","f":3,"name":"七年级七班","p":[[774,358],[862,358],[862,428],[774,428]],"door":[794,358]},{"id":"m3-15","b":"m","f":3,"name":"教师办公室（十二）","p":[[862,358],[986,358],[986,428],[862,428]],"door":[882,358]},{"id":"p3-01","b":"p","f":3,"name":"科创教室","p":[[271,736],[419,736],[419,806],[271,806]],"door":[291,806]},{"id":"p3-02","b":"p","f":3,"name":"劳动实践教室","p":[[419,736],[566,736],[566,806],[419,806]],"door":[439,806]},{"id":"p3-03","b":"p","f":3,"name":"预留教室","p":[[566,736],[714,736],[714,806],[566,806]],"door":[586,806]},{"id":"p3-04","b":"p","f":3,"name":"三年级一班","p":[[105,904],[181,904],[181,973],[105,973]],"door":[125,904]},{"id":"p3-05","b":"p","f":3,"name":"三年级二班","p":[[181,904],[257,904],[257,973],[181,973]],"door":[201,904]},{"id":"p3-06","b":"p","f":3,"name":"四年级一班","p":[[257,904],[333,904],[333,973],[257,973]],"door":[277,904]},{"id":"p3-07","b":"p","f":3,"name":"四年级二班","p":[[333,904],[409,904],[409,973],[333,973]],"door":[353,904]},{"id":"p3-08","b":"p","f":3,"name":"教师办公室（十六）","p":[[409,904],[527,904],[527,973],[409,973]],"door":[429,904]},{"id":"p3-09","b":"p","f":3,"name":"五年级一班","p":[[564,904],[640,904],[640,973],[564,973]],"door":[584,904]},{"id":"p3-10","b":"p","f":3,"name":"五年级二班","p":[[640,904],[716,904],[716,973],[640,973]],"door":[660,904]},{"id":"p3-11","b":"p","f":3,"name":"六年级一班","p":[[716,904],[792,904],[792,973],[716,973]],"door":[736,904]},{"id":"p3-12","b":"p","f":3,"name":"六年级二班","p":[[792,904],[868,904],[868,973],[792,973]],"door":[812,904]},{"id":"a3-01","b":"a","f":3,"name":"预留办公室","p":[[1078,223],[1161,243],[1148,299],[1065,279]],"door":[1159,253]},{"id":"a3-02","b":"a","f":3,"name":"预留办公室","p":[[1065,279],[1148,299],[1134,354],[1051,334]],"door":[1146,309]},{"id":"a3-03","b":"a","f":3,"name":"渭一之声校园广播站","p":[[1051,334],[1134,354],[1121,410],[1038,390]],"door":[1132,364]},{"id":"a3-04","b":"a","f":3,"name":"后勤保障中心办公室","p":[[1038,390],[1121,410],[1108,465],[1025,445]],"door":[1119,420]},{"id":"a3-05","b":"a","f":3,"name":"团委书记大队辅导员室","p":[[1283,256],[1367,275],[1354,331],[1270,312]],"door":[1281,265]},{"id":"a3-06","b":"a","f":3,"name":"教师发展中心主任办公室","p":[[1270,312],[1354,331],[1341,386],[1258,367]],"door":[1268,321]},{"id":"a3-07","b":"a","f":3,"name":"课程教学中心主任办公室","p":[[1258,367],[1341,386],[1329,442],[1245,423]],"door":[1256,376]},{"id":"a3-08","b":"a","f":3,"name":"后勤保障中心主任室","p":[[1245,423],[1329,442],[1316,497],[1233,478]],"door":[1243,432]},{"id":"a3-09","b":"a","f":3,"name":"教师办公室（三）","p":[[1225,513],[1308,532],[1291,604],[1208,585]],"door":[1223,522]},{"id":"a3-10","b":"a","f":3,"name":"教师办公室（四）","p":[[1208,585],[1291,604],[1275,676],[1192,657]],"door":[1206,594]},{"id":"a3-11","b":"a","f":3,"name":"教师办公室（五）","p":[[1192,657],[1275,676],[1259,748],[1176,729]],"door":[1190,666]},{"id":"a3-12","b":"a","f":3,"name":"教师办公室（六）","p":[[1176,729],[1259,748],[1242,820],[1159,801]],"door":[1174,738]},{"id":"a3-13","b":"a","f":3,"name":"课程教学中心办公室／教师发展中心办公室","p":[[1159,801],[1242,820],[1225,892],[1142,873]],"door":[1157,810]},{"id":"m4-01","b":"m","f":4,"name":"预留教室","p":[[214,188],[364,188],[364,258],[214,258]],"door":[234,258]},{"id":"m4-02","b":"m","f":4,"name":"计算机教室（二）","p":[[424,188],[579,188],[579,258],[424,258]],"door":[444,258]},{"id":"m4-03","b":"m","f":4,"name":"计算机教室（一）","p":[[579,188],[734,188],[734,258],[579,258]],"door":[599,258]},{"id":"m4-04","b":"m","f":4,"name":"预留教室","p":[[734,188],[884,188],[884,258],[734,258]],"door":[754,258]},{"id":"m4-05","b":"m","f":4,"name":"教师办公室（十三）","p":[[946,188],[1088,188],[1071,258],[946,258]],"door":[965,258]},{"id":"m4-06","b":"m","f":4,"name":"八年级十班","p":[[157,356],[250,356],[250,425],[157,425]],"door":[177,356]},{"id":"m4-07","b":"m","f":4,"name":"八年级九班","p":[[250,356],[343,356],[343,425],[250,425]],"door":[270,356]},{"id":"m4-08","b":"m","f":4,"name":"八年级八班","p":[[343,356],[435,356],[435,425],[343,425]],"door":[363,356]},{"id":"m4-09","b":"m","f":4,"name":"八年级七班","p":[[435,356],[528,356],[528,425],[435,425]],"door":[455,356]},{"id":"m4-10","b":"m","f":4,"name":"八年级六班","p":[[528,356],[621,356],[621,425],[528,425]],"door":[548,356]},{"id":"m4-11","b":"m","f":4,"name":"八年级五班","p":[[621,356],[713,356],[713,425],[621,425]],"door":[641,356]},{"id":"m4-12","b":"m","f":4,"name":"九年级十二班","p":[[713,356],[806,356],[806,425],[713,425]],"door":[733,356]},{"id":"m4-13","b":"m","f":4,"name":"九年级十一班","p":[[806,356],[899,356],[899,425],[806,425]],"door":[826,356]},{"id":"m4-14","b":"m","f":4,"name":"九年级十班","p":[[899,356],[991,356],[991,425],[899,425]],"door":[919,356]},{"id":"p4-01","b":"p","f":4,"name":"预留教室","p":[[154,900],[227,900],[227,970],[154,970]],"door":[174,900]},{"id":"p4-02","b":"p","f":4,"name":"预留教室","p":[[227,900],[300,900],[300,970],[227,970]],"door":[247,900]},{"id":"p4-03","b":"p","f":4,"name":"预留教室","p":[[300,900],[373,900],[373,970],[300,970]],"door":[320,900]},{"id":"p4-04","b":"p","f":4,"name":"预留教室","p":[[373,900],[445,900],[445,970],[373,970]],"door":[393,900]},{"id":"p4-05","b":"p","f":4,"name":"预留教室","p":[[445,900],[518,900],[518,970],[445,970]],"door":[465,900]},{"id":"p4-06","b":"p","f":4,"name":"心理发展指导中心","p":[[591,900],[675,900],[675,970],[591,970]],"door":[611,900]},{"id":"p4-07","b":"p","f":4,"name":"留守儿童看护中心／团队心理辅导室","p":[[675,900],[761,900],[761,970],[675,970]],"door":[695,900]},{"id":"p4-08","b":"p","f":4,"name":"学生成长中心办公室（一）","p":[[761,900],[824,900],[824,970],[761,970]],"door":[781,900]},{"id":"p4-09","b":"p","f":4,"name":"教师办公室（十七）","p":[[824,900],[892,900],[892,970],[824,970]],"door":[844,900]},{"id":"a4-01","b":"a","f":4,"name":"学生成长中心主任办公室","p":[[1174,537],[1301,568],[1284,641],[1156,611]],"door":[1172,547]},{"id":"m5-01","b":"m","f":5,"name":"预留教室","p":[[232,189],[405,189],[405,258],[232,258]],"door":[252,258]},{"id":"m5-02","b":"m","f":5,"name":"预留教室","p":[[488,189],[627,189],[627,258],[488,258]],"door":[508,258]},{"id":"m5-03","b":"m","f":5,"name":"预留教室","p":[[627,189],[766,189],[766,258],[627,258]],"door":[647,258]},{"id":"m5-04","b":"m","f":5,"name":"预留教室","p":[[766,189],[894,189],[894,258],[766,258]],"door":[786,258]},{"id":"m5-05","b":"m","f":5,"name":"教师办公室（十四）","p":[[942,189],[1086,189],[1069,258],[942,258]],"door":[962,258]},{"id":"m5-06","b":"m","f":5,"name":"九年级一班","p":[[114,356],[202,356],[202,425],[114,425]],"door":[134,356]},{"id":"m5-07","b":"m","f":5,"name":"九年级二班","p":[[202,356],[289,356],[289,425],[202,425]],"door":[222,356]},{"id":"m5-08","b":"m","f":5,"name":"九年级三班","p":[[289,356],[377,356],[377,425],[289,425]],"door":[309,356]},{"id":"m5-09","b":"m","f":5,"name":"九年级四班","p":[[377,356],[465,356],[465,425],[377,425]],"door":[397,356]},{"id":"m5-10","b":"m","f":5,"name":"九年级五班","p":[[465,356],[553,356],[553,425],[465,425]],"door":[485,356]},{"id":"m5-11","b":"m","f":5,"name":"九年级六班","p":[[553,356],[640,356],[640,425],[553,425]],"door":[573,356]},{"id":"m5-12","b":"m","f":5,"name":"九年级七班","p":[[640,356],[728,356],[728,425],[640,425]],"door":[660,356]},{"id":"m5-13","b":"m","f":5,"name":"九年级八班","p":[[728,356],[816,356],[816,425],[728,425]],"door":[748,356]},{"id":"m5-14","b":"m","f":5,"name":"九年级九班","p":[[816,356],[904,356],[904,425],[816,425]],"door":[836,356]},{"id":"a5-01","b":"a","f":5,"name":"行政档案室（一）","p":[[1177,570],[1290,598],[1275,662],[1162,634]],"door":[1175,579]},{"id":"a5-02","b":"a","f":5,"name":"行政档案室（二）","p":[[1134,762],[1247,790],[1232,855],[1119,827]],"door":[1132,771]},{"id":"a5-03","b":"a","f":5,"name":"行政档案室（三）","p":[[1119,827],[1232,855],[1217,920],[1104,892]],"door":[1117,836]}],"clubs":[{"n":1,"name":"明德法社","place":"七1班","teacher":"魏荷蓉","role":"课程展示"},{"n":2,"name":"英语戏剧社","place":"七2班","teacher":"彭刚","role":"课程展示"},{"n":3,"name":"嘤鸣朗诵社","place":"阅览室","teacher":"柴佳豪、周椰","role":"课程展示"},{"n":4,"name":"挥曜棒垒社","place":"操场","teacher":"刘佳龙","role":"课程展示"},{"n":5,"name":"渭一径赛社","place":"操场","teacher":"张锐","role":"课程展示"},{"n":6,"name":"渭一田赛社","place":"操场","teacher":"白瑞红","role":"课程展示"},{"n":7,"name":"乒乓球","place":"操场西北","teacher":"刘强/魏永利","role":"课程展示"},{"n":8,"name":"格子画社团","place":"小学美术教室1","teacher":"曹碧琳","role":"课程展示、布展"},{"n":9,"name":"趣味数学","place":"二2班","teacher":"彭凡","role":"课程展示"},{"n":10,"name":"雏鹰航模","place":"航模教室","teacher":"李兴瑞/刘文军","role":"课程展示"},{"n":11,"name":"少儿篮球","place":"操场","teacher":"吴静","role":"课程展示"},{"n":12,"name":"渭一聚篮社","place":"篮球馆","teacher":"史旭阳","role":"课程展示"},{"n":13,"name":"排球社","place":"排球场","teacher":"蒲涛","role":"课程展示"},{"n":14,"name":"历史春秋社","place":"物理实验室2","teacher":"龚小龙、王亚莉","role":"课程展示、布展"},{"n":15,"name":"地理探索家","place":"七3班","teacher":"黎霞","role":"课程展示"},{"n":16,"name":"英语话剧社","place":"七4班","teacher":"刘娟娟","role":"课程展示"},{"n":17,"name":"百变扭扭棒","place":"一2班","teacher":"段文静","role":"课程展示"},{"n":18,"name":"生物工坊","place":"生物实验室1","teacher":"高丹/屈丹妮","role":"课程展示"},{"n":19,"name":"路漫书法社（中学）","place":"书法教室","teacher":"李燕青","role":"课程展示、布展"},{"n":20,"name":"星钻萌趣工坊","place":"三1班","teacher":"王彦","role":"课程展示、布展"},{"n":21,"name":"柒弦吉他社","place":"图书馆旁教室","teacher":"刘磊","role":"课程展示"},{"n":22,"name":"地理科学探究","place":"物理实验室1","teacher":"刘致远","role":"课程展示"},{"n":23,"name":"科学实验探索","place":"生物实验室2","teacher":"张泽宇","role":"课程展示"},{"n":24,"name":"田径小健将","place":"小操场","teacher":"高敏","role":"课程展示"},{"n":25,"name":"动漫插画","place":"小学X2-27","teacher":"张文婷","role":"课程展示、布展"},{"n":26,"name":"小龙虾AI科创社","place":"小学计算机教室","teacher":"郭玉彤","role":"课程展示"},{"n":27,"name":"格物实验社","place":"小学科学实验室1","teacher":"冯岚","role":"课程展示"},{"n":28,"name":"多米诺骨牌数学阵","place":"小学科学实验室2","teacher":"孔瑞娟/石文莉","role":"课程展示"},{"n":29,"name":"钩织寄梦坊","place":"小学科创2","teacher":"范萍","role":"课程展示、布展"},{"n":30,"name":"科学与工程创新实践","place":"小学劳技室","teacher":"翟珑竣","role":"课程展示"},{"n":31,"name":"创意美术","place":"小学美术教室2","teacher":"任亚妮","role":"课程展示、布展"},{"n":32,"name":"少儿足球","place":"小足球场","teacher":"李嘉琪","role":"课程展示"},{"n":33,"name":"彩纸变变变","place":"一1班","teacher":"吕佳豪","role":"课程展示、布展"},{"n":34,"name":"渭一羽球社","place":"小操场","teacher":"王强","role":"课程展示"},{"n":35,"name":"锦绣文学社","place":"阅览室","teacher":"王静雯、柴佳豪","role":"课程展示"},{"n":36,"name":"AI硬件编程科创社","place":"中学计算机教室1","teacher":"张瑞星","role":"课程展示"},{"n":37,"name":"意蕴寻根-非遗美术","place":"中学三楼美术室","teacher":"马志达","role":"课程展示、布展"},{"n":38,"name":"陶笛乐坊","place":"中学评课教室","teacher":"杨芳","role":"课程展示"},{"n":39,"name":"炽芒街舞社","place":"中学舞蹈教室","teacher":"张美博","role":"开场节目"},{"n":40,"name":"非洲鼓社","place":"小学音乐教室","teacher":"沙婷婷","role":"课程展示"},{"n":41,"name":"寻声流行音乐","place":"中学音乐教室","teacher":"毛婷","role":"课程展示"},{"n":42,"name":"初中足球社","place":"足球场","teacher":"陈延鹏","role":"课程展示"},{"n":43,"name":"FCB街舞社","place":"中学舞蹈教室","teacher":"赵雨轩","role":"课程展示"},{"n":44,"name":"AIGC游戏社团","place":"中学计算机教室2","teacher":"白晨敏","role":"课程展示"},{"n":45,"name":"动画书香社","place":"图书馆","teacher":"郑有金","role":"课程展示"},{"n":46,"name":"海豚音乐剧社团","place":"小学音乐教室","teacher":"田羿琳","role":"开场表演"},{"n":47,"name":"童画大王","place":"小学美术教室1","teacher":"刘格垚","role":"布展、解说"},{"n":48,"name":"渭一之声","place":"图书馆/报告厅","teacher":"林泓孜","role":"展位讲解、开场节目"},{"n":49,"name":"灵悦舞蹈瑜伽","place":"小学舞蹈教室","teacher":"郑华","role":"开场舞"}],"marks":[null,"floor-maps/marks-1.png","floor-maps/marks-2.png","floor-maps/marks-3.png"],"plans":[null,"floor-maps/plans-1.png","floor-maps/plans-2.png","floor-maps/plans-3.png","floor-maps/plans-4.png","floor-maps/plans-5.png"],"indexes":[null,"floor-maps/indexes-1.png","floor-maps/indexes-2.png","floor-maps/indexes-3.png","floor-maps/indexes-4.png","floor-maps/indexes-5.png"]};
/* The supplied escape plans describe relative room positions, not surveyed dimensions.
   Keep every room polygon and door in its original wing. Scale that wing into the
   campus shell. A room's label and its pickable floor have the same projection. */
(()=>{
const westEdge=z=>59-(z+45)*15/85;
const left=(b,f)=>b==='m'?(f===1?-79:-25):f===1?-80:f===2?-10:-42;
const limits=(b,f)=>b==='m'?[-45,-15]:b==='p'?[13,40]:[f===5?-15:-45,40];
window.interiorXZ=(b,f,[x,y])=>{
  if(b==='a'){
    const z=-45+(y-188)*85/783;
    const u=(x-(1087-(y-188)*187/783))/(300+(y-188)*8/783);
    return [westEdge(z)+23*u,z];
  }
  const m=b==='m', bounds=limits(b,f), X=left(b,f);
  const z=bounds[0]+(bounds[1]-bounds[0])*(y-(m?[0,189,187,191,188,189][f]:[0,734,732,736,733][f]))/237;
  const end=m?1087:958;
  const split=m?248:220, splitX=m?-45:-43;
  const xx=f===1?(x<split?X+(x-78)*(splitX-X)/(split-78):splitX+(x-split)*(westEdge(bounds[0])-splitX)/(end-split)):X+(x-78)*(westEdge(bounds[0])-X)/(end-78);
  return [Math.min(xx,westEdge(z)),z]
};
window.makeInterior=(T,rooms,level,zone='all',selected='',active=[])=>{
  const group=new T.Group(), targets=[], centers={}, hot=new Set(active), base=(level-1)*3.9+.35;
  group.name='Floor '+level+' '+zone;
  const verts=[], colors=[], indices=[], palette=new Map();
  function rgb(hex){
    if(!palette.has(hex)) palette.set(hex,new T.Color(hex).convertSRGBToLinear().toArray());
    return palette.get(hex)
  }
  const pt=([x,z],h)=>[x,base+h,z];
  const lerp=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])];
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const scale=(a,b,d)=>lerp(a,b,d/Math.max(.0001,dist(a,b)));
  function face(a,b,c,d,color){
    const n=verts.length/3, p=rgb(color);
    verts.push(...a,...b,...c,...d);colors.push(...p,...p,...p,...p);
    indices.push(n,n+1,n+2,n,n+2,n+3)
  }
  // Clockwise in the plan, seen from above. Geometry is stored once per floor.
  function block(p,bottom,top,body,lid=body){
    const up=p.map(v=>pt(v,top));
    face(up[0],up[3],up[2],up[1],lid);
    if(top<=bottom) return;
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      face(pt(p[i],bottom),up[i],up[j],pt(p[j],bottom),body)
    }
  }
  function strip(a,b,width,y,h,tone,top=tone,offset=0){
    const length=dist(a,b);if(length<.001)return;
    const vx=(a[1]-b[1])/length, vz=(b[0]-a[0])/length;
    const side=(p,k)=>[p[0]+vx*k,p[1]+vz*k];
    block([side(a,offset-width/2),side(b,offset-width/2),side(b,offset+width/2),side(a,offset+width/2)],y,y+h,tone,top)
  }
  for(const b of ['m','p','a']){
    if((zone!=='all'&&zone!==b)||(level===5&&b==='p'))continue;
    const [n,s]=limits(b,level),x=left(b,level);
    const slab=b==='a'?[[westEdge(n),n],[westEdge(n)+23,n],[westEdge(s)+23,s],[westEdge(s),s]]:
                          [[x,n],[westEdge(n),n],[westEdge(s),s],[x,s]];
    block(slab,-.34,0,0x718b91,0xd7e3e4);
    face(...slab.map(v=>pt(v,-.34)),0x718b91);
    for(let i=0;i<4;i++){
      const a=slab[i],c=slab[(i+1)%4];
      // Give the slab a dark reveal and a pale, low rim along the open sides.
      if(zone==='all'&&b!=='a'&&i===1&&level!==5)continue;
      if(zone==='all'&&b==='a'&&i===3&&level<5){
        strip([westEdge(-15),-15],[westEdge(13),13],.2,0,.33,0x89aaad,0xf6f8f7);
        continue
      }
      strip(a,c,.25,-.28,.28,0x59727b,0x6b8792);
      strip(a,c,.18,0,.33,0x8aa2ab,0xf8faf9);
    }
    const step=Math.max(1,Math.ceil(dist(slab[0],slab[1])/2.4));
    const depth=Math.ceil((s-n)/2.4);
    for(let i=1;i<step;i++)strip(lerp(slab[0],slab[1],i/step),lerp(slab[3],slab[2],i/step),.022,.006,0,0xc3d3d5);
    for(let i=1;i<depth;i++)strip(lerp(slab[0],slab[3],i/depth),lerp(slab[1],slab[2],i/depth),.022,.006,0,0xc3d3d5)
  }
  function furnish(room,p,isChosen,club){
    // Minimal indicative furniture. Do not add fixtures to spaces marked as reserved.
    const name=room.name;
    if(/预留/.test(name))return;
    const point=(u,v)=>lerp(lerp(p[0],p[1],u),lerp(p[3],p[2],u),v);
    const w=Math.min(dist(p[0],p[1]),dist(p[2],p[3])),d=Math.min(dist(p[0],p[3]),dist(p[1],p[2]));
    const plate=(u,v,dx,dz,y,h,body,top=body)=>{
      const a=dx/2/w,b=dz/2/d;
      block([point(u-a,v-b),point(u+a,v-b),point(u+a,v+b),point(u-a,v+b)],y,y+h,body,top)
    };
    const wood=0xdebb8c, timber=0xa68963, fabric=club?0x3e7d78:0x668296, stone=0x94a9ad;
    const desk=(u,v,dx,dz,monitor=false)=>{
      plate(u,v,dx*.86,dz*.75,.05,.57,stone);
      plate(u,v,dx,dz,.62,.10,timber,wood);
      if(monitor)plate(u,v-dz*.26/d,Math.min(dx*.70,.71),.10,.72,.4,0x385863,0x607b81);
    };
    if(/体育馆/.test(name)){
      const a=.135,b=.092;
      if(!isChosen&&!club)plate(.5,.5,w*.82,d*.88,.047,.007,0xd7b688);
      const line=(a,b,c,e)=>strip(point(a,b),point(c,e),.096,.07,0,0xfff9eb);
      line(a,b,1-a,b);line(a,1-b,1-a,1-b);line(a,b,a,1-b);line(1-a,b,1-a,1-b);line(a,.5,1-a,.5);
      for(const y of [.5,.24,.76]){
        for(let k=0;k<32;k++){
          const a=k*Math.PI/16,c=(k+1)*Math.PI/16;
          line(.5+2.4*Math.cos(a)/w,y+2.4*Math.sin(a)/d,.5+2.4*Math.cos(c)/w,y+2.4*Math.sin(c)/d)
        }
      }
      for(const k of [-1,1]){
        const v=.5+k*(.5-b);
        line(.39,v,.39,v-k*.168);line(.61,v,.61,v-k*.168);line(.39,v-k*.168,.61,v-k*.168);
        plate(.5,v,2.2,.24,.065,1.1,0xfafbf5,0xda6746)
      }
    }else if(/报告厅/.test(name)){
      plate(.5,.14,w*.8,d*.19,.045,.43,timber,wood);
      plate(.5,.084,w*.53,.22,.48,1.03,0xf3f4ee,0x526c74);
      for(const x of [.28,.72])for(let i=0;i<9;i++){
        plate(x,.32+i*.065,w*.353,.8,.05,.38,0x846052,0xbe705d);
        plate(x,.32+i*.065+.34/d,w*.353,.13,.43,.35,0xac6350)
      }
    }else if(/阅览室|档案室/.test(name)){
      for(const u of [.7,.84])for(const v of [.32,.68])plate(u,v,.63,d*.29,.045,.88,timber,wood);
      if(/阅览/.test(name))for(let i=0;i<5;i++)desk(.37,.16+i*.17,w*.28,1.18);
    }else if(/舞蹈|音乐/.test(name)){
      plate(.5,.135,w*.7,.28,.045,.94,0x7e999f,0xe0f1f5);
      if(/音乐/.test(name)){plate(.8,.71,1.75,.91,.045,.84,0x344652);plate(.8,.71-.34/d,1.41,.26,.9,.05,0xfefdf4)}
    }else if(/班|实验|计算机|电教|科创|劳动|机器人|美术/.test(name)){
      const lab=/实验|科创|劳动|机器人|美术/.test(name), pc=/计算机|电教/.test(name);
      const rows=lab?2:3,cols=Math.max(2,Math.min(5,Math.floor((w-1.2)/(lab?2.9:1.9))));
      plate(.5,.080,Math.min(w*.7,4),.2,.15,1.05,0x305d57,0x346962);
      for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
        const u=.12+.76*(i+.5)/cols,v=.24+.62*(j+.5)/rows;
        const width=Math.min(.57*w/cols,lab?2.1:1.4);
        desk(u,v,width,lab?.91:.62,pc);
        if(!lab)plate(u,v+.57/d,.52,.42,.045,.44,fabric,0x7fa2af);
      }
    }else if(/会客|会议|接待/.test(name)){
      desk(.5,.5,w*.53,Math.min(1.32,d*.26));
      for(const v of [.23,.77])for(const u of [.32,.50,.68])plate(u,v,.55,.45,.06,.45,fabric)
    }else{
      const n=w>8?2:1;
      for(let j=0;j<n;j++){
        const u=n===2?.32+j*.36:.49;
        desk(u,.49,Math.min(w*.38,1.85),.75,/安防|广播/.test(name));
        plate(u,.49+.73/d,.59,.51,.045,.48,0x52757b)
      }
      if(d>4)plate(.88,.5,.45,d*.55,.05,.86,timber,wood);
    }
  }
  for(const room of rooms){
    if(room.f!==level||(zone!=='all'&&zone!==room.b)) continue;
    const xz=v=>window.interiorXZ(room.b,level,v), p=room.p.map(xz), door=xz(room.door);
    const id=room.id, chosen=id===selected, marked=hot.has(id);
    const center=lerp(lerp(p[0],p[1],.5),lerp(p[3],p[2],.5),.5);
    centers[id]=pt(center,1.2);
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p.flatMap(v=>pt(v,.04)),3));
    geo.setIndex([0,3,2,0,2,1]);geo.computeVertexNormals();
    const hue=chosen?0xffad47:marked?0x9ee0c7:/预留/.test(room.name)?0xd8dfe4:0xeff1ed;
    const tile=new T.Mesh(geo,new T.MeshBasicMaterial({color:hue,side:T.DoubleSide}));
    tile.userData.room=id;tile.name=id+' '+room.name;tile.receiveShadow=true;
    group.add(tile);targets.push(tile);
    // Keep an open threshold on the edge that contains the mapped doorway.
    let nearest=Infinity, index=0, opening=0;
    for(let i=0;i<4;i++){
      const a=p[i],c=p[(i+1)%4],l=dist(a,c);
      const k=Math.min(1,Math.max(0,((door[0]-a[0])*(c[0]-a[0])+(door[1]-a[1])*(c[1]-a[1]))/(l*l)));
      const gap=dist(door,lerp(a,c,k));
      if(gap<nearest){nearest=gap;index=i;opening=k*l}
    }
    const accent=chosen?0xe77713:marked?0x198775:0x638696;
    const cap=chosen?0xffad47:marked?0x5cc3a8:0xe8f1f2;
    for(let i=0;i<4;i++){
      const a=p[i],c=p[(i+1)%4],l=dist(a,c),from=t=>scale(a,c,t);
      function wall(start,end){
        if(end-start<.04)return;
        const u=from(start),v=from(end);
        strip(u,v,.16,.045,1.20,0xb2c6cb,0xc1d0d6,.087);
        strip(u,v,.21,1.245,.094,accent,cap,.112);
        strip(u,v,.065,.045,.105,accent,accent,.19);
        if(chosen)strip(u,v,.21,.061,0,0xffe7b3,0xffe7b3,.33)
      }
      if(i!==index){wall(0,l);continue}
      const gap=Math.min(l*.43,chosen?2.04:1.64),mid=Math.max(gap/2+.18,Math.min(l-gap/2-.18,opening));
      const start=mid-gap*.5,end=mid+gap*.5;
      wall(0,start);wall(end,l);
      strip(from(start),from(end),.53,.056,.012,accent);
      for(const k of [start,end])strip(from(k-.055),from(k+.055),.28,.055,1.32,accent,accent,.08);
      if(chosen)strip(from(start),from(end),.52,.056,.015,0xf18c21,0xf18c21,-.51);
    }
    furnish(room,p,chosen,marked);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const shell=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  shell.name='Corridors, walls and fittings';shell.receiveShadow=true;shell.castShadow=true;group.add(shell);
  return {group,targets,centers}
}
})();
document.addEventListener("DOMContentLoaded",()=>{
(()=>{
 const $=q=>document.querySelector(q);
 const layer=$('#clubLayer'),svg=layer.querySelector('svg'),box=$('#badges'),map=$('#map');
 const ns='http://www.w3.org/2000/svg';
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const hit=(a,b,g=0)=>a.l<b.r+g&&a.r>b.l-g&&a.t<b.b+g&&a.b>b.t-g;
 const mk=(x,y,w,h)=>({l:x,t:y,r:x+w,b:y+h});
 let cfg,items=[],projFn,frame=0;
 function setup(opts,events){
  cfg=opts;projFn=null;
  items=[];box.replaceChildren();svg.replaceChildren();
  layer.hidden=!opts.bubbles||!!opts.dest;
  if(layer.hidden)return;
  const selected=opts.selected;
  layer.dataset.mode=opts.view==='campus'?'outdoor':opts.zone==='all'&&!selected?'all':'wing';
  for(const {spot:r,acts} of events){
    if(selected&&r.id!==selected)continue;
    const card=document.createElement('div');
    card.className='clubBadge';card.setAttribute('role','group');card.setAttribute('aria-label',r.name+'的社团');
    card.dataset.spot=r.id;
    if(selected)card.classList.add('chosen');
    for(const a of acts){
     const btn=document.createElement('button');
     btn.dataset.fromPin=String(a.n);btn.dataset.spot=r.id;btn.textContent=a.name;
     btn.title=r.name+' · '+a.name+' · '+a.teacher;
     btn.setAttribute('aria-label',a.name+'，'+r.name+'，查看路线');
     card.append(btn)
    }
    const g=document.createElementNS(ns,'g');
    g.innerHTML='<path class="outline"/><path class="leader"/><circle r="3.5"/>';
    svg.append(g);
    card.onpointerenter=()=>{g.classList.add('hover')};
    card.onpointerleave=()=>{g.classList.remove('hover')};
    box.append(card);card.style.visibility='hidden';
    items.push({spot:r,card,g})
  }
 }
 function draw(mode,proj){
  if(!cfg||cfg.view!==mode||layer.hidden||!items.length)return;
  projFn=proj;
  if(frame)return;
  frame=requestAnimationFrame(()=>{frame=0;if(projFn&&!layer.hidden)arrange(projFn)})
 }
 function arrange(proj){
  const root=map.getBoundingClientRect(),W=root.width,H=root.height;
  if(!W||!H)return;
  let compact=W<630||H<470,all=cfg.zone==='all'&&!cfg.selected,home=cfg.view==='campus';
  const mini=compact&&all;
  const rect=e=>{const b=e.getBoundingClientRect();return mk(b.x-root.x,b.y-root.y,b.width,b.height)};
  const controls=['#mapswitch','#bubbleToggle','#sheets','#levels','#zones','#caption','#tools','#loading'].map($).filter(e=>e.offsetWidth).map(rect);
  const blocked=[...controls],faces=[];
  const sep=compact?4:8;
  const gap=compact?11:all?14:Math.min(35,Math.max(20,H*.035));
  const elTags={};
  for(const e of map.querySelectorAll('#pins .tag')){
    if(e.style.visibility==='hidden'||!e.offsetWidth)continue;
    const a=rect(e);elTags[e.dataset.poi]=a;blocked.push(a)
  }
  if(cfg.view==='floor'){
    for(const e of map.querySelectorAll('.fp-unit polygon,#plan svg > g > text')){
     const a=rect(e);
     if(a.r>=0&&a.b>=0&&a.t<=H&&a.l<=W)faces.push(a)
    }
  }
  const visible=[];
  for(const item of items){
    const {spot:r,card}=item;
    let bounds,x,y,vis=true;
    if(home){
     [x,y,vis]=proj(r);
     bounds=elTags[r.id]||mk(x-4,y-4,8,8);
    }else{
     const pts=r.p.map(p=>proj(r,p)),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
     bounds={l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)};
     x=(bounds.l+bounds.r)/2;y=(bounds.t+bounds.b)/2;
     vis=pts.every(v=>v[2]);
    }
    item.hide=!vis||bounds.r<-1||bounds.l>W+1||bounds.b<0||bounds.t>H;
    if(item.hide)continue;
    const label=elTags[r.id];
    let face={...bounds};
    if(label&&r.id!=='a1-02')face={l:Math.min(bounds.l,label.l),r:Math.max(bounds.r,label.r),t:Math.min(bounds.t,label.t),b:Math.max(bounds.b,label.b)};
    let dir;
    if(home)dir=({yard:'e',small:'s',volley:'e',mini:'s',nw:'n'})[r.id];
    else if(r.b==='a')dir='e';
    else if(r.id==='m1-01')dir='s';
    else if(r.id==='p1-01')dir='n';
    else dir=(r.door[1]<(r.b==='m'?306:850))?'n':'s';
    if(mini&&!home&&cfg.level===1){
       // Keep the north and south bands clear of the middle courtyard.
       if(['m1-01','m1-08','m1-10','a1-01'].includes(r.id))dir='n';
       if(['p1-01','a1-02'].includes(r.id))dir='s';
    }
    const group=home?r.id:r.b+dir;
    const w=card.offsetWidth,h=card.offsetHeight;
    Object.assign(item,{bounds,face,x,y,dir,group,w,h,ideal:x});
    visible.push(item);if(!home)faces.push(bounds)
  }
  const packs=new Map();
  for(const it of visible){
   if(!packs.has(it.group))packs.set(it.group,[]);
   packs.get(it.group).push(it)
  }
  // Space adjacent labels around their own row, preserving the west-to-east order.
  for(const row of packs.values()){
    if(row[0].dir==='e')continue;
    row.sort((a,b)=>a.x-b.x);
    const left=compact?12:18,right=compact&&row[0].dir==='s'?W-47:W-left;
    if(row.reduce((n,t)=>n+t.w,0)+(row.length-1)*sep>right-left)continue;
    const chunks=[];
    for(const b of row){
      chunks.push({parts:[b],width:b.w,center:b.x});
      while(chunks.length>1){
       const r=chunks.at(-1),l=chunks.at(-2);
       if(l.center+l.width/2+sep<=r.center-r.width/2)break;
       let parts=l.parts.concat(r.parts),width=l.width+sep+r.width,off=-width/2,center=0;
       for(const v of parts){center+=v.x-off-v.w/2;off+=v.w+sep}
       chunks.splice(-2,2,{parts,width,center:center/parts.length})
      }
    }
    let edge=right;
    for(const chunk of chunks.reverse()){
      chunk.left=Math.min(edge-chunk.width,chunk.center-chunk.width/2);edge=chunk.left-sep;
    }
    edge=left;
    for(const ch of chunks.reverse()){
      let x0=Math.max(edge,ch.left);
      for(const v of ch.parts){v.ideal=x0+v.w/2;x0+=v.w+sep}
      edge=x0;
    }
  }
  const dense=mini&&!home&&cfg.level===1;
  const order=['a1-01','m1-01','m1-02','m1-08','m1-10','m1-07','p1-02','p1-05','p1-03','a1-02','p1-01','p1-12','p1-13','p1-14'];
  const pref=a=>dense?order.indexOf(a.spot.id):a.spot.b==='a'?0:a.spot.b==='o'?-a.h:1;
  visible.sort((a,b)=>pref(a)-pref(b)||a.group.localeCompare(b.group)||a.x-b.x);
  const taken=[],leaders=[];
  // Prefer short, unobstructed paths from the classroom to each label.
  function crosses(a,b,c,d) {
    const side=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);
    return side(a,b,c)*side(a,b,d)<0&&side(c,d,a)*side(c,d,b)<0
  }
  function through(p,q,r){
    if(Math.max(p[0],q[0])<r.l||Math.min(p[0],q[0])>r.r||Math.max(p[1],q[1])<r.t||Math.min(p[1],q[1])>r.b)return false;
    const tl=[r.l,r.t],tr=[r.r,r.t],bl=[r.l,r.b],br=[r.r,r.b];
    return crosses(p,q,tl,tr)||crosses(p,q,bl,br)||crosses(p,q,tl,bl)||crosses(p,q,tr,br)
  }
  for(const it of visible){
   const {bounds:d,face:f,x,y,dir,w,h,ideal}=it;
   let best=null;
   const margin=compact?6:9;
   const put=(tx,ty,side,cost)=>{
    const l=clamp(tx,margin,W-margin-w),t=clamp(ty,margin,H-(W<790?15:margin)-h);
    let score=cost+Math.abs(tx-l)+Math.abs(ty-t);
    if(best&&score>=best.score)return;
    let a=mk(l,t,w,h);
    if(blocked.some(b=>hit(a,b,compact?2:4))||taken.some(b=>hit(a,b,compact?3:6)))return;
    if(faces.some(b=>hit(a,b,1)))return;
    const up=side==='n',west=side==='w',vertical=up||side==='s';
    let ax=vertical?x:west?d.l:d.r,ay=vertical?(up?d.t:d.b):y;
    if(home){ax=x;ay=y}
    const tag=elTags[it.spot.id];
    if(tag&&!home){
      if(vertical){ay=up?Math.min(ay,tag.t-1):Math.max(ay,tag.b+1)}
      else ax=west?Math.min(ax,tag.l-1):Math.max(ax,tag.r+1)
    }
    if(vertical&&(up?a.b>ay-3:a.t<ay+3))return;
    if(!vertical&&(west?a.r>ax-3:a.l<ax+3))return;
    if(!home&&it.spot.b==='a'&&!vertical){
      const trailing=it.spot.p[west?0:1],leading=it.spot.p[west?3:2];
      ax=(proj(it.spot,trailing)[0]+proj(it.spot,leading)[0])/2;
      if(tag)ax=west?Math.min(ax,tag.l-1):Math.max(ax,tag.r+1)
    }
    ax=clamp(ax,2,W-2);ay=clamp(ay,2,H-2);
    const bx=vertical?clamp(ax,a.l+12,a.r-12):(west?a.r:a.l);
    const by=vertical?(up?a.b:a.t):clamp(ay,a.t+9,a.b-9);
    score+=Math.hypot(ax-bx,ay-by)*.34;
    if(dense){
      const p=[ax,ay],q=[bx,by];
      if(leaders.some(([u,v])=>through(u,v,a))||taken.some(b=>through(p,q,b)))score+=190;
      if(blocked.some(b=>b!==tag&&through(p,q,b)))score+=145;
      if(leaders.some(([u,v])=>crosses(u,v,p,q)))score+=125;
    }
    if(!best||score<best.score)best={a,ax,ay,bx,by,score,vertical,side}
   };
   if(dense&&visible.length===order.length&&visible.every(it=>order.includes(it.spot.id))){
     // Pin each group to its nearest edge in the default portrait view.
     const byID=id=>visible.find(a=>a.spot.id===id);
     const topEdge=Math.min(byID('m1-01').face.t,byID('m1-02').face.t);
     const lowEdge=Math.max(...visible.map(v=>v.face.b));
     const midEdge=Math.min(...visible.filter(v=>v.spot.b==='p').map(v=>v.face.t));
     const id=it.spot.id;
     const row=(ids,left,right,y,side)=>{
      if(!ids.includes(id))return;
      const space=ids.reduce((n,k)=>n+byID(k).w,0);
      const sep=(right-left-space)/(ids.length-1);
      if(sep<2.5)return;
      for(const k of ids){
        if(k===id){put(left,side==='n'?y-h:y,side,-350);break}
        left+=byID(k).w+sep;
      }
     }
     if(byID('m1-01').x<byID('m1-10').x&&byID('m1-02').y<byID('p1-02').y){
       const a=byID('a1-01'),gap=W-a.w-12;
       row(['m1-01','m1-02','m1-08','m1-10'],Math.max(6,gap-302),gap,topEdge-9,'n');
       if(id==='a1-01')put(W-w-6,Math.max(92,f.t-h-6),'n',-370);
       if(id==='a1-02')put(W-w-6,f.b+8,'s',-350);
       if(id==='m1-07')put(Math.min(90,W*.18),f.b+5,'s',-350);
       if(id==='p1-03')put(x-w/2,midEdge-h-6,'n',-350);
       if(id==='p1-02')put(x-w/2-10,f.b+8,'s',-350);
       if(id==='p1-05')put(x+12,f.b+10,'s',-350);
       row(['p1-01','p1-12','p1-13','p1-14'],W*.12,W-50,lowEdge+8,'s');
     }
   }
   const ys=compact?[0,14,30,50,70]:[0,16,34,54,78,110];
   const offsets=compact?[0,-16,16,-35,35,-58,58,-85,85]:[0,-20,20,-42,42,-68,68,-102,102,-135,135];
   for(const side of [...new Set([dir,dir==='n'?'s':'n','e','w','s'])]){
    const vertical=side==='n'||side==='s',bias=side===dir?0:it.spot.b==='a'&&side==='w'?50:90;
    if(best&&best.score<=bias)continue;
    for(const extension of ys){
     if(best&&best.score<extension+bias)break;
     for(const off of offsets){
       const cost=bias+extension+Math.abs(off)*.9;
       if(best&&cost>best.score)continue;
       if(vertical)put(ideal-w/2+off,side==='n'?f.t-gap-extension-h:f.b+gap+extension,side,cost);
       else put(side==='w'?f.l-gap-extension-w:f.r+gap+extension,y-h/2+off,side,cost);
     }
    }
    if(!best||best.score>20){
     for(let off of [0,-18,18,-40,40]){
      if(vertical)put(ideal-w/2+off,side==='n'?f.t-6-h:f.b+6,side,bias+18+Math.abs(off));
      else put(side==='w'?f.l-w-7:f.r+7,y-h/2+off,side,bias+18+Math.abs(off))
     }
    }
   }
   if(!best||(dense&&best.score>135)){
     const step=compact?8:15;
     for(let j=0;j<(dense?25:16);j++){
       for(let sign of (j?[1,-1]:[1])){
        const shift=step*j*sign;
        for(let k=0;k<=(dense?23:9);k++){
          const len=k*step+6,pen=130+Math.abs(shift)+len;
          if(best&&best.score<pen)break;
          put(x-w/2+shift,f.t-h-len,'n',pen);
          put(x-w/2+shift,f.b+len,'s',pen);
          put(f.l-w-len,y-h/2+shift,'w',pen);
          put(f.r+len,y-h/2+shift,'e',pen);
        }
       }
     }
   }
   it.result=best;it.hide=!best;
   if(best){taken.push(best.a);leaders.push([[best.ax,best.ay],[best.bx,best.by]])}
  }
  for(const it of items){
   const {card,g}=it;
   card.style.visibility=it.hide?'hidden':'';g.style.display=it.hide?'none':'';
   if(it.hide)continue;
   const {a,ax,ay,bx,by,vertical}=it.result;
   card.style.transform='translate('+Math.round(a.l)+'px,'+Math.round(a.t)+'px)';
   const d='M'+ax.toFixed(1)+' '+ay.toFixed(1)+'L'+bx.toFixed(1)+' '+by.toFixed(1);
   g.children[0].setAttribute('d',d);g.children[1].setAttribute('d',d);
   g.lastChild.setAttribute('cx',ax);g.lastChild.setAttribute('cy',ay);
  }
 }
 window.clubPins={setup,draw}
})();

/* 楼层导览。坐标沿用各层疏散图像素值，走廊中段只作方向参照。 */
(() => {
  'use strict';
  const root=document.getElementById('plan');
  const ns='http://www.w3.org/2000/svg';
  const ink='#18383a', green='#008470', orange='#ffad47';
  const areaNames={m:'中学部',p:'小学部',a:'行政楼'};
  const clamp=(n,l,h)=>Math.max(l,Math.min(h,n));
  const svg=(parent,tag,attrs={},text)=>{
    const el=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attrs)) el.setAttribute(k,String(v));
    if(text!==undefined) el.textContent=text;
    parent.append(el);
    return el;
  };
  root.style.background='#f0f5f4';
  root.style.overflow='hidden';
  const paper=svg(root,'svg',{width:'100%',height:'100%',role:'group','aria-label':'楼层平面图，北向上'});
  paper.style.cssText='display:block;width:100%;height:100%;touch-action:none;user-select:none;cursor:grab;overflow:hidden;font-family:"Microsoft YaHei","PingFang SC",sans-serif';
  svg(paper,'style',{},`
    #plan .fp-unit{cursor:pointer;outline:none}
    #plan .fp-unit text,#plan .fp-mark{pointer-events:none}
    #plan .fp-unit:focus-visible polygon,#plan .fp-unit:hover polygon{stroke:#006958;stroke-width:3.5px}
    #plan .fp-unit:hover text{font-weight:700}
    #plan .fp-direction{stroke-dasharray:5 17;animation:fp-flow 1.7s linear infinite}
    @keyframes fp-flow{to{stroke-dashoffset:-44}}
    @media(prefers-reduced-motion:reduce){#plan .fp-direction{animation:none}}
  `);
  const defs=svg(paper,'defs');
  const grid=svg(defs,'pattern',{id:'fp-dotgrid',width:24,height:24,patternUnits:'userSpaceOnUse'});
  svg(grid,'circle',{cx:1,cy:1,r:1,fill:'#d5e2e0'});
  svg(paper,'rect',{width:'100%',height:'100%',fill:'url(#fp-dotgrid)'});
  const map=svg(paper,'g');
  let state=null, box, center, ratio=1, scale=1, fit=1, selection=null;
  let width=0,height=0,frame=null;
  const canvas=document.createElement('canvas').getContext('2d');
  canvas.font='600 100px "Microsoft YaHei","PingFang SC",sans-serif';
  function label(parent,x,y,txt,size,weight=600,color=ink,extra={}){
    return svg(parent,'text',{x,y,'text-anchor':'middle',dy:'.35em','font-size':size,'font-weight':weight,fill:color,...extra},txt);
  }
  const widths=new Map();
  function measure(text){
    if(!widths.has(text)) widths.set(text,Math.max(.5,canvas.measureText(text).width/100));
    return widths.get(text);
  }
  function arrange(name,w,h){
    const variants=[[name]];
    if(name.includes('／'))variants.push(name.split('／'));
    const cls=name.match(/^(.+年级)(.+班)$/);
    if(cls) variants.push(cls.slice(1));
    let m=name.match(/^(.+?)(（.+）)$/);
    if(m) variants.push(m.slice(1));
    const chars=Array.from(name);
    for(let n=2;n<=Math.min(7,chars.length);n++){
      const lines=[];
      for(let i=0;i<n;i++){
        const str=chars.slice(Math.round(chars.length*i/n),Math.round(chars.length*(i+1)/n)).join('');
        lines.push(str);
      }
      if(lines.every(x=>!/^（?$|^[）／、]|[（／、]$/.test(x))) variants.push(lines);
    }
    let best={score:-Infinity};
    for(const lines of variants){
      const size=Math.min(23,(w-10)/Math.max(...lines.map(measure)),(h-8)/(lines.length*1.18));
      const natural=lines.length===1 || lines[0].endsWith('年级') || lines[1]?.startsWith('（') || name.includes('／')&&lines.length===2;
      const score=size*(natural?1.09:1)-lines.length*.5;
      if(score>best.score) best={size,lines,score};
    }
    return best;
  }
  function roomShape(r,live,hot){
    const g=svg(map,'g',{'class':'fp-unit',tabindex:0,role:'button','data-room':r.id,'aria-label':areaNames[r.b]+r.f+'楼 '+r.name,'aria-pressed':hot});
    svg(g,'title',{},r.name);
    const corners=r.p;
    const middle=[0,1].map(i=>corners.reduce((s,p)=>s+p[i],0)/4);
    const shrink=corners.map(([x,y])=>[x+Math.sign(middle[0]-x)*1.6,y+Math.sign(middle[1]-y)*1.6]);
    const fill=hot?orange:live?'#b6edda':'#fff';
    svg(g,'polygon',{points:shrink.join(' '),fill,stroke:hot?'#c17416':live?'#329d82':'#a2bcb9','stroke-width':hot?3:1.6,'stroke-linejoin':'round'});
    const len=(p,q)=>Math.hypot(q[0]-p[0],q[1]-p[1]);
    const w=Math.min(len(corners[0],corners[1]),len(corners[2],corners[3]));
    const h=Math.min(len(corners[0],corners[3]),len(corners[1],corners[2]));
    const {lines,size}=arrange(r.name,w-4,h-4);
    const [cx,cy]=middle;
    const angle=r.b==='a'?Math.atan2(corners[1][1]-corners[0][1],corners[1][0]-corners[0][0])*180/Math.PI:0;
    const text=svg(g,'g',{transform:'translate('+cx+' '+cy+') rotate('+angle+')'});
    lines.forEach((line,i)=>label(text,0,(i-(lines.length-1)/2)*size*1.18,line,size,hot||live?700:500,hot?'#3c260e':live?'#095c4b':ink));
    const [x,y]=r.door;
    let a=angle;
    if(r.b==='a'||['p1-01','p1-11','m1-01'].includes(r.id))a+=90;
    const door=svg(g,'g',{transform:'translate('+x+' '+y+') rotate('+a+')'});
    svg(door,'line',{x1:-6,y1:0,x2:6,y2:0,stroke:hot?'#944907':live?green:'#6e8e8c','stroke-width':3.4,'stroke-linecap':'round'});
    g.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();window.pickRoom(r.id)}
    });
    g.addEventListener('click',e=>{if(e.detail===0)window.pickRoom(r.id)});
  }
  function corridor(r){
    const [x,y]=r.door;
    if(r.b==='a'){
      const start=r.f===5?687:565;
      const centerY=r.f===3?1281:r.f===2?1192:1215;
      const at=t=>centerY-.23*t;
      const bend=y-.22*(x-at(y));
      return [[at(start),start],[at(bend),bend],[x,y]];
    }
    if(r.b==='m')return [[530,306],[x,306],[x,y]];
    if(r.f!==1)return [[510,850],[x,850],[x,y]];
    // 一层小学部的中部有办公室，按其外侧南北两条通道绕行。
    const path=[[510,806]];
    if(y<=820)path.push([x,806]);
    else if(r.id==='p1-01')path.push([271,806],[271,y]);
    else if(r.id==='p1-11')path.push([568,806],[568,y]);
    else{
      const side=x<529?278:568;
      path.push([side,806],[side,901],[x,901]);
    }
    path.push([x,y]);
    return path;
  }
  function route(r){
    const pts=corridor(r);
    const [sx,sy]=pts[0],[x,y]=r.door;
    const g=svg(map,'g',{'class':'fp-mark','aria-hidden':'true'});
    const line=(stroke,width,attrs={})=>svg(g,'polyline',{points:pts.join(' '),fill:'none','stroke-width':width,stroke,'stroke-linecap':'round','stroke-linejoin':'round',...attrs});
    line('#fff',11);line(green,7);line('#a2f7d9',2.7,{'class':'fp-direction'});
    svg(g,'circle',{cx:sx,cy:sy,r:7,fill:'white',stroke:green,'stroke-width':4});
    svg(g,'circle',{cx:x,cy:y,r:8,fill:orange,stroke:'#fff','stroke-width':3});
    svg(g,'circle',{cx:x,cy:y,r:8.5,fill:'none',stroke:'#b86b13','stroke-width':1.4});
  }
  function draw(){
    const {level,zone,selected,active,rooms}=state;
    const all=zone==='all', five=level===5;
    const visible=rooms.filter(r=>r.f===level&&(all||r.b===zone));
    selection=visible.find(r=>r.id===selected);
    map.replaceChildren();
    const areas={
      m:[[78,189],[1087,189],[1030,426],[78,426]],
      p:[[78,734],[956,734],[900,971],[78,971]],
      a:five?[[1030,426],[1329,426],[1207,971],[900,971]]:[[1087,189],[1387,189],[1207,971],[900,971]]
    };
    const keys=['m','p','a'].filter(k=>(all||k===zone)&&(!five||k!=='p'));
    for(const key of keys){
      svg(map,'polygon',{points:areas[key].join(' '),fill:key==='a'?'#dee9e8':'#e1ecea',stroke:'#789c99','stroke-linejoin':'round','stroke-width':2.1});
      let [x,y]=key==='m'?[79,152]:key==='p'?[79,695]:five?[1041,385]:[1093,152];
      svg(map,'rect',{x,y:y-15,width:7,height:31,rx:3,fill:green});
      label(map,x+20,y,areaNames[key],28,700,ink,{'text-anchor':'start'});
      label(map,x+123,y+2,key==='m'?'北楼':key==='p'?'南楼':'东侧',20,500,'#587778',{'text-anchor':'start'});
    }
    if(all&&!five){
      label(map,495,572,'中  庭',27,500,'#8ba7a4',{'letter-spacing':10});
      for(const x of [370,572])svg(map,'line',{x1:x,y1:572,x2:x+46,y2:572,stroke:'#bad1cf','stroke-width':2});
    }
    if(!visible.length)return;
    const members=new Set(active||[]);
    visible.forEach(r=>roomShape(r,members.has(r.id),r.id===selected));
    if(selection)route(selection);
    const pts=keys.flatMap(k=>areas[k]);
    const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
    box={x:Math.min(...xs)-5,y:Math.min(...ys)-74,w:Math.max(...xs)-Math.min(...xs)+10,h:Math.max(...ys)-Math.min(...ys)+80};
    const compass=svg(map,'g',{transform:'translate('+(box.x+box.w-32)+' '+(box.y+39)+')','aria-hidden':'true'});
    svg(compass,'path',{d:'M-10 12 0-15 10 12 0 6Z',fill:ink});
    label(compass,-28,1,'北',19,700,ink);
    paper.setAttribute('aria-label',level+'层'+(all?'':areaNames[zone])+'平面图，北向上。点击房间查看位置。');
  }
  function redraw(){
    if(!frame||!center)return;
    scale=fit*ratio;
    const extra=Math.min(frame.w,frame.h)*.13;
    function cap(min,len,size,c){
      const allowance=Math.min(len*.42,Math.max(0,(size/2-extra)/scale));
      return clamp(c,min+allowance,min+len-allowance);
    }
    center.x=cap(box.x,box.w,frame.w,center.x);
    center.y=cap(box.y,box.h,frame.h,center.y);
    map.setAttribute('transform','translate('+frame.cx+' '+frame.cy+') scale('+scale+') translate('+(-center.x)+' '+(-center.y)+')');
    if(root.clientWidth)window.clubPins.draw('floor',(room,[x,y])=>[frame.cx+scale*(x-center.x),frame.cy+scale*(y-center.y),true]);
  }
  function fitMap(focus){
    width=root.clientWidth; height=root.clientHeight;
    if(!state||!box||!width||!height)return;
    const compact=width<610||height<465;
    const airy=state.bubbles&&!selection&&state.zone!=='a';
    const t=compact?Math.min(85,height*.245):Math.min(airy?150:114,height*.235);
    const b=compact?Math.min(62,height*.18):Math.min(airy?139:76,height*.2);
    const l=compact?42:68,r=compact?45:72;
    frame={w:Math.max(120,width-l-r),h:Math.max(120,height-t-b),cx:(width+l-r)/2,cy:(height+t-b)/2};
    fit=Math.min(frame.w/box.w,frame.h/box.h);
    center={x:box.x+box.w/2,y:box.y+box.h/2};
    ratio=1;
    if(focus&&selection&&fit<.91){
      const points=[...corridor(selection),...selection.p];
      const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);
      const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);
      const required=Math.min(frame.w/(x1-x0+74),frame.h/(y1-y0+74),1.16);
      ratio=Math.max(1,required/fit);
      if(ratio>1.055)center={x:(x0+x1)/2,y:(y0+y1)/2};
    }
    redraw();
  }
  function zoom(factor,at=frame && {x:frame.cx,y:frame.cy}){
    if(!frame||!at||!state||!Number.isFinite(factor))return;
    const change=clamp(ratio*factor,1,Math.max(5,3/fit));
    const delta=1/scale-1/(fit*change);
    center.x+=(at.x-frame.cx)*delta;
    center.y+=(at.y-frame.cy)*delta;
    ratio=change;
    if(ratio===1)fitMap(false);else redraw();
  }
  const mouse=new Map();
  let drag=null;
  function pos(e){
    const b=paper.getBoundingClientRect();
    return {x:e.clientX-b.left,y:e.clientY-b.top};
  }
  function midpoint(){
    const [a,b]=Array.from(mouse.values());
    if(!b)return a;
    return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,dist:Math.hypot(a.x-b.x,a.y-b.y)};
  }
  paper.addEventListener('pointerdown',e=>{
    if(e.button!==0||!frame)return;
    const point=pos(e);
    mouse.set(e.pointerId,point);
    paper.setPointerCapture(e.pointerId);
    drag={at:point,id:e.target.closest('[data-room]')?.dataset.room,moved:mouse.size>1};
    paper.style.cursor='grabbing';
  });
  paper.addEventListener('pointermove',e=>{
    if(!mouse.has(e.pointerId)||!drag)return;
    const before=midpoint();
    mouse.set(e.pointerId,pos(e));
    const after=midpoint();
    if(Math.hypot(drag.at.x-after.x,drag.at.y-after.y)>5) drag.moved=true;
    if(!drag.moved)return;
    center.x-=(after.x-before.x)/scale;
    center.y-=(after.y-before.y)/scale;
    if(before.dist>1&&after.dist>1)zoom(after.dist/before.dist,after);
    else redraw();
  });
  function up(e){
    if(!mouse.delete(e.pointerId))return;
    if(!mouse.size){
      const pick=drag?.id&&!drag.moved&&e.type==='pointerup'?drag.id:null;
      paper.style.cursor='grab';drag=null;
      if(pick)window.pickRoom(pick);
    }
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(key=>paper.addEventListener(key,up));
  paper.addEventListener('wheel',e=>{
    e.preventDefault();zoom(Math.exp(clamp(-e.deltaY*.0018,-.44,.44)),pos(e));
  },{passive:false});
  new ResizeObserver(()=>{
    if(state&&(width!==root.clientWidth||height!==root.clientHeight))fitMap(true);
  }).observe(root);
  window.floorPlan={
    show(next){
      state=next;draw();fitMap(true);
    },
    corridor,zoom,reset(){fitMap(false)}
  };
})();

(()=>{
const $=s=>document.querySelector(s),world=$('#world'),pins=$('#pins'),track=$('#track');
const places={
 south:[-17,2,52,'正门'],m:[13,21,-32,'中学部'],p:[10,16,31,'小学部'],a:[65,21,0,'行政楼'],gym:[-57,12,-31,'体育馆'],hall:[-49,9,34,'报告厅'],yard:[-145,2,0,'大操场'],mini:[-197,2,77,'小足球场'],nw:[-181,2,-53,'操场西北'],small:[-134,2,77,'小操场'],volley:[-206.5,2,40.5,'排球场']
};
const c=[[-17,52],[-14,40],[-14,32],[-10,18],[-10,0]],west=[...c,[-97,0]];
const walks={m:[...c,[-10,-13]],p:[...c.slice(0,3),[-9,32]],a:[...c,[52,0]],hall:[...c.slice(0,2),[-22,40]],gym:[...c,[-49,0],[-49,-12]],yard:west,nw:[...west,[-98,-49],[-112,-66],[-146,-69],[-181,-57]],volley:[...west,[-100,50],[-105,61],[-117,66],[-145,66.7],[-177,66],[-196,65],[-196,55],[-203,53.3]],small:[...west,[-100,50],[-105,61],[-117,66],[-130,68],[-134,74]],mini:[...west,[-100,50],[-105,61],[-117,66],[-145,66.7],[-177,66],[-196,65],[-196,77]]};
const tags={m:'北楼',p:'南楼',a:'东侧'};
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
let exteriorReady=false;
let state={view:'campus'},w=0,h=0,simple=true,inner=null,rt=[],labels=[],mode='campus',view3d;
const svgNS='http://www.w3.org/2000/svg';
function addLabel(id,pos,name,style='',priority=0){
 const el=document.createElement('button');el.className='tag '+style;el.dataset.poi=id;
 const span=document.createElement('span');span.textContent=name;el.append(span);
 el.onclick=()=>window.visitPOI(id);
 pins.append(el);labels.push({el,pos,priority});
}
function refreshLabels(){
 pins.replaceChildren();labels=[];rt=[];track.innerHTML='';
 if(mode==='cut' && inner){
  const rooms=state.rooms.filter(r=>inner.centers[r.id]).sort((a,b)=>a.id.localeCompare(b.id));
  for(const r of rooms){
   const sel=r.id===state.selected,act=state.active.includes(r.id),nm=r.name;
   addLabel(r.id,inner.centers[r.id],nm,'roomTag '+(sel?'focus':act?'activeRoom':''),sel?20:act?3:1);
   const tag=labels.at(-1).el;
   if(sel&&r.id==='a1-02'&&state.zone==='a')tag.dataset.callout='right';
   if(state.zone==='a'&&[2,3].includes(state.level)){
    const i=Number(r.id.split('-')[1]);
    tag.dataset.callout=state.level===2?(i%2?'left':'right'):i<=4?'left':i<9?'right':i%2?'left':'right';
   }
   if(act&&!sel&&state.bubbles)tag.dataset.density=state.zone==='all'?'overview':'normal';
   if(r.classCode){
    if(!sel)labels.at(-1).priority=2;
    tag.dataset.classCode=r.classCode;
    tag.title=nm;tag.setAttribute('aria-label',nm);
    tag.querySelector('span').textContent=nm.replace('年级','年级\n')
   }
   const nmbr=nm.match(/^(.+?)(（.*）)$/);
   if(act&&state.bubbles&&!sel&&(state.zone==='all'||w<700)){
    let s=nm.match(/^(.+年级)(.+班)$/)||nm.match(/^(.*?)(?:教室)?(（.+）)$/);
    if(s&&/年级/.test(s[1]))tag.querySelector('span').textContent=s[1]+'\n'+s[2];
   }
   if(nmbr&&nm.length>=7&&!tag.dataset.callout)tag.querySelector('span').textContent=nmbr[1]+'\n'+nmbr[2];
  }
  if(state.selected&&inner.centers[state.selected]&&window.interiorXZ){
   const d=state.rooms.find(r=>r.id===state.selected),[x,y]=d.door;
   rt=window.floorPlan.corridor(d).map(p=>{const [a,b]=window.interiorXZ(d.b,d.f,p);return [a,(d.f-1)*3.9+.78,b]});
  }
 }else{
  let dest=state.dest,walk=walks[dest];
  if(walk){
   rt=walk.map(([x,z])=>[x,.56,z]);
   addLabel('south',rt[0],'正门','gate',10);
   const end=rt.at(-1),title=state.title||places[dest][3];
   addLabel(dest,end,title,'destination',12);
  }else{
   for(let id of ['south','m','p','a','yard','gym','hall','mini','small','volley']){
    let [x,y,z,n]=places[id];
    if(state.bubbles&&w<610&&!['yard','mini','small','volley','south'].includes(id))continue;
    addLabel(id,[x,y,z],n,id==='south'?'gate':tags[id]?'building':'minor',id==='south'?6:tags[id]?5:id==='yard'?4:2);
   }
  }
 }
 labels.sort((a,b)=>b.priority-a.priority);
 if(rt.length){
  track.innerHTML='<path class="whiteRoad"/><path class="greenRoad"/><path class="flow"/><circle r="6" fill="white" stroke="#00776a" stroke-width="3"/><circle r="7" fill="#ffac40" stroke="white" stroke-width="3"/>';
 }
 for(const l of labels){l.w=l.el.offsetWidth;l.h=l.el.offsetHeight;}
}
function projectLabels(proj){
 const used=[];
 for(let l of labels){
  let [x,y,vis]=proj(l.pos),e=l.el,r=e.classList.contains('roomTag'),pw=l.w||e.offsetWidth||70,ph=l.h||e.offsetHeight||30;
  let stem=w<650?10:16;
  if(!r&&w<780&&!state.dest){
    const order={m:Math.min(40,Math.max(11,y-ph-53)),p:18,a:8,south:3,gym:19,hall:3,mini:5,small:8,yard:10,volley:20};
    stem=order[e.dataset.poi]||stem;
  }
  let top=r?y-ph/2:y-ph-stem,left=x-pw/2;
  if(!r&&w<780&&!state.dest){
   if(e.dataset.poi==='a')left=x-10;
   if(e.dataset.poi==='mini')left=x-pw+12;
   if(e.dataset.poi==='p')left=x-pw+9;
   if(e.dataset.poi==='hall')left=x-pw+(w<370?1:6);
  }
  const side=e.dataset.callout;
  if(side){let pad=Math.max(13,Math.min(w*.095,70));left=side==='left'?x-pw-pad:x+pad;}
  let hide=!vis||x<-3||x>w+3||y>h+8||y<0;
  if(!hide){
   left=Math.max(3,Math.min(w-pw-3,left));
   top=Math.max(4,Math.min(h-ph-5,top));
   const clashes=()=>used.some(([x1,y1,x2,y2])=>left<x2&&left+pw>x1&&top<y2&&top+ph>y1);
   if(!r){
    if(clashes()&&e.dataset.poi==='hall'){
     const save=left;
     for(let d=4;d<=22;d+=3){
      left=save-d;
      if(left>2&&!clashes())break;
      left=save
     }
    }
    if(clashes()&&top>ph+42){
      let orig=top;
      for(let j=0;j<3&&clashes();j++)top-=ph+5;
      if(top<45)top=orig;
    }
    e.style.setProperty('--stem',Math.max(2,y-top-ph)+'px');
   }
   if(side){
    const end=side==='left'?left+pw:left;
    e.style.setProperty('--leader',Math.abs(end-x)+'px');
    if((end>x)!==(side==='right'))hide=true;
   }
   if(e.dataset.classCode&&l.priority===2){
    const anchor=top;
    if(clashes()){
     for(const dy of [-ph-3,ph+3]){
      top=anchor+dy;
      if(top>=4&&top+ph<h-4&&!clashes())break;
      top=anchor
     }
    }
    const stem=top===anchor?'':top<anchor?'down':'up';
    if((e.dataset.stem||'')!==stem)e.dataset.stem=stem
   }
   if(r&&l.priority===3&&clashes()){
    const baseX=left,baseY=top;
    for(const [dx,dy] of [[5,0],[10,0],[16,0],[-10,0],[0,-ph-4],[0,ph+4],[22,0]]){
      left=baseX+dx;top=baseY+dy;
      if(left>=1&&left+pw<w-1&&top>0&&top+ph<h&&!clashes())break
    }
   }
   if(l.priority<8&&clashes())hide=true;
   if(!hide)used.push([left-2,top-2,left+pw+2,top+ph+2]);
  }
  e.style.visibility=hide?'hidden':'';
  if(!hide){e.style.transform='translate('+Math.round(left)+'px,'+Math.round(top)+'px)';if(!r)e.style.setProperty('--edge',(x-left)+'px')}
 }
 if(world.clientWidth){
   if(mode==='cut'&&inner)window.clubPins.draw('cut',(room,point)=>{
     const [x,z]=window.interiorXZ(room.b,room.f,point);
     return proj([x,(room.f-1)*3.9+1.5,z])
   });
   else if(mode==='campus')window.clubPins.draw('campus',spot=>proj(places[spot.id]))
 }
 if(!rt.length)return;
 let a=rt.map(proj);track.style.visibility=a.some(t=>!t[2])?'hidden':'';
 const line=a.map(([x,y],i)=>(i?'L':'M')+x.toFixed(2)+' '+y.toFixed(2)).join(' ');
 track.querySelectorAll('path').forEach(p=>p.setAttribute('d',line));
 track.querySelectorAll('circle').forEach((p,i)=>{let pt=i?a.at(-1):a[0];p.setAttribute('cx',pt[0]);p.setAttribute('cy',pt[1])});
}
const loading=$('#loading'),progress=$('#loadProgress'),map=$('#map');
let failed=false;
$('#reload3d').onclick=()=>location.reload();
function fail3D(title,hint,error){
 console.warn(title,error);
 failed=true;
 $('#loadTitle').textContent=title;
 $('#loadHint').textContent=hint;
 progress.hidden=true;
 $('#reload3d').hidden=false;
 if(!world.hidden&&state.view==='campus')show(state)
}
function fallback(error){
 exteriorReady=false;view3d=null;
 $('[data-view=cut]').hidden=true;
 fail3D('无法启动 3D 校园','请检查网络和浏览器的 WebGL 支持，也可查看楼层平面图。',error);
 window.no3d?.()
}
function measure(){
 w=world.clientWidth;h=world.clientHeight;
 if(!w||!h)return;
 for(const l of labels){l.w=l.el.offsetWidth;l.h=l.el.offsetHeight}
 if(view3d&&!simple)view3d.resize()
}
function show(next){
 state=next;
 mode=next.view;
 simple=!view3d||(!exteriorReady&&mode==='campus');
 $('#gl').hidden=simple;
 loading.hidden=!simple;
 $('#north').hidden=$('#top').hidden=simple;
 map.dataset.status=simple?(failed?'failed':'loading'):'ready';
 if(simple){
  pins.replaceChildren();track.replaceChildren();labels=[];rt=[];
  return
 }
 w=world.clientWidth;h=world.clientHeight;
 view3d.show()
}
function zoom(k){if(!simple)view3d.zoom(k)}
function reset(top=false){if(!simple)view3d.reset(top)}
window.campus={show,zoom,reset,get simple(){return !view3d}};
const points=new Map();let dragged=false;
world.oncontextmenu=e=>e.preventDefault();
world.onpointerdown=e=>{
 if(simple)return;
 // A drag can start on a building label, while a short tap keeps its native click.
 const label=e.target.closest('#pins button');
 if(!label&&e.target.closest('button'))return;
 (label||world).setPointerCapture(e.pointerId);
 points.set(e.pointerId,[e.clientX,e.clientY]);
 dragged=points.size>1;world.classList.add('held')
};
world.addEventListener('click',e=>{
 if(dragged&&e.detail&&e.target.closest('#pins button')){
  e.stopPropagation();e.preventDefault()
 }
},true);
world.onpointermove=e=>{
 if(!points.has(e.pointerId))return;
 let [x,y]=points.get(e.pointerId),dx=e.clientX-x,dy=e.clientY-y;
 if(!dragged&&Math.abs(dx)+Math.abs(dy)<4)return;
 dragged=true;
 if(points.size>1){
  let [a,b]=[...points.entries()].find(([k])=>k!==e.pointerId)[1];
  zoom(Math.hypot(e.clientX-a,e.clientY-b)/Math.max(1,Math.hypot(x-a,y-b)))
 }else if(!simple)view3d?.drag(dx,dy,e.buttons===2||e.shiftKey||mode==='cut');
 points.set(e.pointerId,[e.clientX,e.clientY])
};
world.onpointercancel=world.onpointerup=e=>{
 if(!points.has(e.pointerId))return;
 if(e.type==='pointerup'&&!dragged&&!simple&&!e.target.closest('#pins button'))view3d?.pick(e);
 points.delete(e.pointerId);if(!points.size)world.classList.remove('held')
};
world.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(-Math.max(-120,Math.min(120,e.deltaY))*.0019))},{passive:false});
new ResizeObserver(measure).observe(world);
async function init(){
 $('[data-view=cut]').hidden=true;
 if(!window.THREE)await new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  const limit=setTimeout(()=>reject(Error('3D 引擎加载超时')),60000);
  script.src=asset('js/three.min.js');script.onload=()=>{clearTimeout(limit);resolve()};script.onerror=e=>{clearTimeout(limit);reject(e)};
  document.head.appendChild(script)
 });
 const T=window.THREE;
const canvas = $('#gl');
const renderer = new T.WebGLRenderer({canvas, antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
renderer.outputEncoding = T.sRGBEncoding;

const scene=new T.Scene();scene.background=new T.Color(0xbdd9ec);scene.fog=new T.FogExp2(0xd9e8f1,.0011);
const cam=new T.PerspectiveCamera(42,1,.4,2100);

// Load the full original campus.glb. The .gz copy has identical geometry and materials.
// Slow GitHub Pages connections can stall mid-transfer. Retry only the affected
// byte ranges and assemble the unmodified gzip stream before creating the scene.
async function downloadRanges(path){
 const url=asset('assets/'+path);
 const step=256*1024;
 let total=0,received=0,cursor=step,output;
 const controller=new AbortController();
 async function read(start){
  const end=total?Math.min(start+step,total)-1:step-1;
  for(let retry=0;;retry++){
   const request=new AbortController();
   const cancel=()=>request.abort();
   const timer=setTimeout(cancel,45000);
   controller.signal.addEventListener('abort',cancel);
   try{
    const r=await fetch(url+'?part='+(start/step)+'&v='+retry,{
     signal:request.signal,headers:{Range:'bytes='+start+'-'+end}
    });
    if(start===0&&r.status===200)return await r.arrayBuffer();
    const match=/^bytes (\d+)-(\d+)\/(\d+)$/.exec(r.headers.get('Content-Range')||'');
    if(r.status!==206||!match||+match[1]!==start||+match[2]!==end||
       (total&&total!==+match[3])||+match[3]>64*1024*1024)throw Error('Unexpected model range');
    const data=new Uint8Array(await r.arrayBuffer());
    if(data.length!==end-start+1)throw Error('Incomplete model range');
    if(!output){
     total=+match[3];
     output=new Uint8Array(total);
     progress.max=total
    }
    output.set(data,start);
    progress.value=received+=data.length;
    $('#loadTitle').textContent='正在加载 3D 校园 '+Math.floor(received/total*100)+'%';
    return null
   }catch(error){
    if(controller.signal.aborted||retry>=2)throw error
   }finally{
    clearTimeout(timer);
    controller.signal.removeEventListener('abort',cancel)
   }
  }
 }
 try{
  const entire=await read(0);
  if(entire)return entire;
  async function next(){
   while(cursor<total&&!controller.signal.aborted){
    const start=cursor;cursor+=step;
    await read(start)
   }
  }
  await Promise.all(Array.from({length:5},next));
  if(received!==total)throw Error('Incomplete campus file');
  return output.buffer
 }finally{controller.abort()}
}
async function downloadModel(path){
 const abort=new AbortController();
 let timer;
 function arm(){clearTimeout(timer);timer=setTimeout(()=>abort.abort(),45000)}
 arm();
 try{
  const res=await fetch(asset('assets/'+path),{signal:abort.signal,priority:'high'});
  if(!res.ok)throw Error('Model HTTP '+res.status);
  const size=Number(res.headers.get('Content-Length'));
  if(!res.body||!size||res.headers.get('Content-Encoding'))return await res.arrayBuffer();
  const reader=res.body.getReader(),chunks=[];
  progress.max=size;progress.value=0;
  for(;;){
   const {done,value}=await reader.read();
   if(done)break;
   arm();chunks.push(value);
   progress.value+=value.byteLength;
   $('#loadTitle').textContent='正在加载 3D 校园 '+Math.floor(progress.value/size*100)+'%';
  }
  return await new Blob(chunks).arrayBuffer()
 }finally{clearTimeout(timer)}
}
async function loadGLB(path){
 let buf;
 if(path.endsWith('.gz')&&location.hostname.endsWith('.github.io')){
  try{buf=await downloadRanges(path)}
  catch(e){console.warn('改用整文件下载',e)}
 }
 if(!buf)buf=await downloadModel(path);
 $('#loadTitle').textContent='正在绘制 3D 校园';
 const magic=new Uint8Array(buf);
 if(magic[0]===31&&magic[1]===139){
  buf=await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 }
 const head=new DataView(buf);
 if(head.getUint32(0,true)!==0x46546c67||head.getUint32(8,true)!==buf.byteLength)throw Error('Invalid GLB');

  const dv = new DataView(buf); let off = 12, json, bin;
  while(off < buf.byteLength){ const len = dv.getUint32(off, true), type = dv.getUint32(off+4, true);
    if(type === 0x4E4F534A) json = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, off+8, len))); else bin = buf.slice(off+8, off+8+len);
    off += 8 + len; }
  const CT = {5126:Float32Array, 5123:Uint16Array, 5125:Uint32Array, 5121:Uint8Array};
  const NC = {SCALAR:1, VEC2:2, VEC3:3, VEC4:4};
  const acc = i=>{ const a = json.accessors[i], bv = json.bufferViews[a.bufferView]; const C = CT[a.componentType];
    let arr = new C(bin, (bv.byteOffset||0) + (a.byteOffset||0), a.count*NC[a.type]);
    if(a.normalized){ const mx = a.componentType===5123 ? 65535 : 255; const f = new Float32Array(arr.length); for(let k=0;k<arr.length;k++) f[k] = arr[k]/mx; arr = f; }
    return {arr, n:NC[a.type]}; };
  const out = {};
  json.nodes.forEach(nd=>{ if(nd.mesh==null) return; const me = json.meshes[nd.mesh];
    out[nd.name] = me.primitives.map(p=>{ const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(acc(p.attributes.POSITION).arr, 3));
      if(p.attributes.NORMAL!=null) g.setAttribute('normal', new T.BufferAttribute(acc(p.attributes.NORMAL).arr, 3));
      if(p.attributes.COLOR_0!=null){ const C = acc(p.attributes.COLOR_0); g.setAttribute('acol', new T.BufferAttribute(C.arr, C.n)); }
      if(p.indices!=null) g.setIndex(new T.BufferAttribute(acc(p.indices).arr, 1));
      g.computeBoundingSphere();
      const mt = json.materials[p.material]; const bc = (mt.pbrMetallicRoughness && mt.pbrMetallicRoughness.baseColorFactor) || [1,1,1,1];
      return {geo:g, mat:mt.name, color:new T.Color(bc[0], bc[1], bc[2])}; }); });
  return out;
}

const THREEV=(x,y,z)=>new T.Vector3(x,y,z),clamp=T.MathUtils.clamp;
const campusRoot=new T.Group(),court=new T.Group();scene.add(campusRoot);campusRoot.add(court);
const day=new T.HemisphereLight(0xddefff,0xc2b9b1,.77),key=new T.DirectionalLight(0xffebcf,1.04);
key.position.set(-135,154,120);key.target.position.set(-52,0,2);campusRoot.add(day,key,key.target);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
function shadow(l,w,h,size){l.castShadow=true;Object.assign(l.shadow.camera,{left:-w,right:w,top:h,bottom:-h,near:.4,far:w*4+20});l.shadow.camera.updateProjectionMatrix();l.shadow.mapSize.setScalar(Math.min(size,renderer.capabilities.maxTextureSize));l.shadow.normalBias=w*.00094;l.shadow.bias=-.00014}
shadow(key,190,151,2048);const mats={},glassList=[],floors={north:[],south:[]},pickCampus=[],trees=[[-221.245, -96, 1.16], [-221.104, -89, 1.111], [-221.182, -82, 1.174], [-221.145, -75, 1.122], [-221.089, -68, 1.044], [-221.086, -61, 1.23], [-221.015, -54, 1.33], [-221.042, -47, 1.282], [97.22, -47, 0.84], [-221.037, -40, 1.146], [97.22, -40, 0.828], [-221.21, -33, 1.251], [97.22, -33, 0.825], [-221.07, -26, 1.343], [97.22, -26, 0.975], [-221.127, -19, 1.141], [97.22, -19, 0.83], [-221.186, -12, 1.142], [97.22, -12, 0.888], [-220.975, -5, 1.086], [97.22, -5, 0.798], [-221.202, 2, 1.062], [97.22, 2, 0.984], [-221.218, 9, 1.111], [97.22, 9, 0.912], [-221.159, 16, 1.34], [97.22, 16, 0.816], [-221.126, 23, 0.983], [97.22, 23, 0.761], [-221.143, 30, 1.274], [97.22, 30, 1.023], [-221.241, 37, 1.016], [97.22, 37, 0.764], [-221.05, 44, 1.109], [97.22, 44, 0.98], [-221.196, 51, 1.152], [97.22, 51, 0.88], [-221.199, 58, 1.299], [97.22, 58, 1.048], [-221.091, 65, 1.259], [97.22, 65, 1.044], [-221.118, 72, 0.969], [97.22, 72, 0.867], [-221.132, 79, 1.257], [97.22, 79, 0.833], [-237.8, -145, 1.126], [118.1, -145, 0.883], [-237.8, -137, 1.08], [118.1, -137, 1.02], [-237.8, -129, 1.12], [118.1, -129, 1.003], [-237.8, -121, 1.032], [118.1, -121, 1.204], [-237.8, -113, 1.072], [118.1, -113, 0.927], [-237.8, -105, 1.017], [118.1, -105, 1.207], [-237.8, -97, 1.308], [118.1, -97, 1.0], [-237.8, -89, 0.986], [118.1, -89, 1.206], [-237.8, -81, 1.269], [118.1, -81, 1.2], [-237.8, -73, 1.033], [-237.8, -65, 0.993], [-237.8, -57, 1.118], [118.1, -57, 0.937], [-237.8, -49, 1.134], [118.1, -49, 1.174], [-237.8, -41, 0.917], [118.1, -41, 1.043], [-237.8, -33, 1.189], [118.1, -33, 1.138], [-237.8, -25, 0.927], [118.1, -25, 0.978], [-237.8, -17, 1.145], [118.1, -17, 1.135], [-237.8, -9, 1.211], [118.1, -9, 1.14], [-237.8, -1, 1.101], [118.1, -1, 0.883], [-237.8, 7, 0.934], [118.1, 7, 1.136], [-237.8, 15, 1.128], [118.1, 15, 1.078], [-237.8, 23, 1.429], [118.1, 23, 1.129], [-237.8, 31, 0.919], [118.1, 31, 1.147], [-237.8, 39, 1.048], [118.1, 39, 1.036], [-237.8, 47, 1.324], [118.1, 47, 0.98], [-237.8, 55, 0.931], [118.1, 55, 0.957], [-237.8, 63, 1.317], [118.1, 63, 1.077], [-237.8, 71, 1.406], [118.1, 71, 0.988], [-237.8, 79, 1.301], [118.1, 79, 1.144], [-237.8, 87, 1.022], [118.1, 87, 1.267], [-237.8, 95, 1.032], [118.1, 95, 1.147], [-237.8, 103, 1.039], [118.1, 103, 1.264], [-237.8, 111, 1.293], [118.1, 111, 1.25], [-237.8, 119, 0.967], [118.1, 119, 1.129], [-237.8, 127, 1.305], [118.1, 127, 0.911], [-237.8, 135, 1.092], [118.1, 135, 1.0], [-216, 80.22, 1.195], [-214.45, 95.85, 1.02], [-216, -101.5, 0.84], [-209, 80.22, 0.884], [-207.45, 95.85, 0.992], [-209, -101.5, 1.168], [-202, 80.22, 1.114], [-200.45, 95.85, 1.387], [-202, -101.5, 0.845], [-195, 80.22, 1.083], [-193.45, 95.85, 1.223], [-195, -101.5, 0.959], [-188, 80.22, 1.136], [-186.45, 95.85, 1.257], [-188, -101.5, 1.157], [-181, 80.22, 0.942], [-179.45, 95.85, 1.357], [-181, -101.5, 0.926], [-174, 80.22, 1.165], [-172.45, 95.85, 1.086], [-174, -101.5, 0.951], [-167, 80.22, 1.161], [-165.45, 95.85, 1.055], [-167, -101.5, 0.946], [-160, 80.22, 1.065], [-158.45, 95.85, 1.094], [-160, -101.5, 0.925], [-153, 80.22, 1.01], [-151.45, 95.85, 1.276], [-153, -101.5, 0.83], [-146, 80.22, 1.109], [-144.45, 95.85, 1.296], [-146, -101.5, 0.818], [-139, 80.22, 1.105], [-137.45, 95.85, 1.338], [-139, -101.5, 1.06], [-132, 80.22, 1.087], [-130.45, 95.85, 1.223], [-132, -101.5, 0.86], [-125, 80.22, 1.169], [-123.45, 95.85, 1.029], [-125, -101.5, 0.822], [-118, 80.22, 1.089], [-116.45, 95.85, 1.242], [-118, -101.5, 0.904], [-111, 80.22, 1.177], [-109.45, 95.85, 1.094], [-111, -101.5, 1.165], [-104, 80.22, 1.012], [-102.45, 95.85, 1.228], [-104, -101.5, 0.829], [-97, 80.22, 1.043], [-95.45, 95.85, 1.046], [-97, -101.5, 1.039], [-90, 80.22, 1.083], [-88.45, 95.85, 1.214], [-83, 80.22, 0.994], [-81.45, 95.85, 1.328], [-83, -58.17, 0.839], [-76, 80.22, 0.916], [-74.45, 95.85, 1.097], [-76, -58.17, 1.059], [-69, 80.22, 0.934], [-67.45, 95.85, 1.021], [-69, -58.17, 0.866], [-62, 80.22, 0.976], [-60.45, 95.85, 1.316], [-62, -58.17, 1.033], [-55, 80.22, 1.196], [-53.45, 95.85, 1.15], [-55, -58.17, 1.045], [-48, 80.22, 1.112], [-46.45, 95.85, 1.357], [-48, -58.17, 0.979], [-41, 80.22, 1.168], [-39.45, 95.85, 1.184], [-41, -58.17, 0.925], [-34, 80.22, 0.981], [-32.45, 95.85, 1.371], [-27, 80.22, 1.219], [-25.45, 95.85, 1.308], [-20, 80.22, 1.153], [-18.45, 95.85, 1.282], [-13, 80.22, 1.011], [-11.45, 95.85, 0.993], [-6, 80.22, 0.946], [-4.45, 95.85, 1.044], [1, 80.22, 0.945], [2.55, 95.85, 1.096], [8, 80.22, 1.022], [9.55, 95.85, 1.307], [15, 80.22, 0.928], [16.55, 95.85, 1.21], [22, 80.22, 1.206], [23.55, 95.85, 1.097], [29, 80.22, 1.13], [30.55, 95.85, 1.023], [29, -58.17, 0.866], [36, 80.22, 1.104], [37.55, 95.85, 1.294], [36, -58.17, 0.865], [43, 80.22, 1.026], [44.55, 95.85, 1.16], [43, -58.17, 0.931], [50, 80.22, 1.105], [51.55, 95.85, 1.222], [50, -58.17, 1.015], [57, 80.22, 0.951], [58.55, 95.85, 1.39], [57, -58.17, 0.867], [64, 80.22, 0.913], [65.55, 95.85, 1.263], [64, -58.17, 0.946], [71, 80.22, 1.193], [72.55, 95.85, 1.352], [71, -58.17, 0.954], [78, 80.22, 1.054], [79.55, 95.85, 1.239], [78, -58.17, 0.97], [85, 80.22, 0.942], [86.55, 95.85, 1.287], [85, -58.17, 0.917], [92, 80.22, 1.071], [93.55, 95.85, 1.043], [92, -58.17, 0.906], [-210, -118.38, 1.048], [-203, -118.38, 1.192], [-196, -118.38, 1.194], [-189, -118.38, 1.139], [-182, -118.38, 1.355], [-175, -118.38, 1.205], [-168, -118.38, 1.284], [-161, -118.38, 1.202], [-154, -118.38, 1.383], [-147, -118.38, 1.109], [-140, -118.38, 1.27], [-133, -118.38, 1.368], [-126, -118.38, 0.978], [-119, -118.38, 1.078], [-112, -118.38, 1.114], [-105, -118.38, 1.324], [-98, -118.38, 1.307], [-76, -78.35, 0.99], [-69, -78.35, 1.31], [-62, -78.35, 1.272], [-55, -78.35, 1.109], [-48, -78.35, 1.079], [-41, -78.35, 1.302], [8, -78.35, 1.045], [15, -78.35, 0.893], [22, -78.35, 0.938], [29, -78.35, 1.03], [36, -78.35, 0.984], [43, -78.35, 1.103], [50, -78.35, 1.302], [57, -78.35, 0.994], [64, -78.35, 1.176], [71, -78.35, 0.923], [78, -78.35, 1.007], [85, -78.35, 0.969], [92, -78.35, 1.277], [-87.41, -99, 0.923], [-87.41, -93, 0.952], [-87.41, -87, 1.109], [-87.41, -81, 0.78], [-87.41, -75, 0.894], [-87.41, -69, 1.013], [-87.41, -63, 0.795], [-70.6, -88, 1.164], [-70.6, -74, 1.387], [-70.6, -67, 1.192], [-209, -61, 0.923], [-212, -63, 0.827], [-179, -55, 0.816], [-183, -60, 0.96], [-178, -63, 0.83], [-170, -63, 0.762], [-120, -63, 0.786], [-116, -59, 0.867], [-113, -63, 0.748], [-110, -55, 0.869], [-108, -47, 0.865], [-181, 54, 0.844], [-178, 60, 0.752], [-176, 65, 0.894], [-166, 69, 0.872], [-166, 73, 0.767], [-133, 73, 0.998], [-128, 70, 0.783], [-119, 66, 0.836], [-112, 63, 0.793], [-217, 66, 0.949], [-212, 68, 0.858], [-209, 63, 0.884], [-204, 65, 0.729], [-199, 69, 1.001], [-243.25, -93.235, 1.119], [-244.414, -85.418, 1.415], [-244.546, -78.985, 1.182], [-242.802, -69.171, 1.097], [-244.404, -61.649, 1.73], [-244.19, -53.348, 1.335], [-245.074, -45.761, 1.548], [-245.099, -38.571, 1.324], [-244.928, -29.56, 1.234], [-243.525, -22.107, 1.408], [-242.854, -13.926, 1.54], [-243.593, -5.377, 1.771], [-243.747, 2.775, 1.257], [-242.835, 9.804, 1.077], [-242.814, 17.887, 1.516], [-243.806, 25.792, 1.612], [-242.979, 33.224, 1.202], [-244.256, 42.365, 1.772], [-244.112, 49.102, 1.255], [-245.084, 57.483, 1.725], [-243.123, 65.692, 1.538], [-183, 105.403, 1.195], [-172, 102.852, 1.134], [-161, 102.353, 1.189], [-150, 105.332, 1.335], [-139, 105.022, 0.966], [-128, 104.268, 1.08], [-117, 105.378, 1.28], [-106, 104.609, 1.158], [-95, 103.76, 1.295], [-84, 102.386, 1.419], [-73, 103.07, 1.435], [-73, -113.251, 1.246], [-62, 103.637, 1.405], [-62, -111.178, 1.315], [-51, 102.612, 1.1], [-51, -111.512, 1.295], [-40, 103.669, 1.395], [-40, -111.037, 1.393], [-29, 105.515, 1.034], [-18, 105.491, 1.252], [-7, 104.592, 1.011], [4, 103.581, 1.106], [15, 102.813, 1.261], [15, -114.351, 1.319], [26, 104.22, 0.995], [26, -112.376, 0.95], [37, 102.876, 1.364], [37, -114.181, 1.371], [48, 104.21, 1.382], [48, -113.376, 1.044], [59, 105.044, 1.44], [59, -114.907, 1.087], [70, 103.08, 1.049], [70, -111.938, 0.955], [81, 104.48, 1.365], [81, -112.096, 1.004], [-86, -14, 1.04], [-78, -16, 1.04], [-71, -14, 1.04], [-63, -12, 0.76], [-55, -13, 0.9], [-47, -12, 0.9], [-36, -9, 0.76], [-23, -9, 0.9], [-78, 7, 0.9], [-58, 7, 0.76], [-43, 7, 0.76], [4, -7, 0.76], [17, -7, 0.9], [33, 4, 0.9], [40, 1, 1.04], [4, -46, 0.76], [16, -46, 0.76], [27, -46, 1.04], [37, -46, 0.76], [45, -46, 1.04], [57, -45, 0.76], [69, -45, 0.76]],buildings=new T.Group();campusRoot.add(buildings);
function exterior(p){
  const n=p.mat;if(mats[n])return mats[n];
  let gl=/window|glazing|glass/i.test(n), m=new T.MeshPhongMaterial({color:p.color,specular:gl?0x667081:0x080808,shininess:gl?38:8,side:T.DoubleSide});
  if(gl){glassList.push(m);m.onBeforeCompile=sh=>{
    sh.vertexShader='varying vec3 vPos;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nvPos=(modelMatrix*vec4(transformed,1.)).xyz;');
    sh.fragmentShader='varying vec3 vPos;\n'+sh.fragmentShader.replace('#include <output_fragment>', '#include <output_fragment>').replace('#include <tonemapping_fragment>',`
    vec3 w=normalize(cameraPosition-vPos);
    float fac=.09+.15*pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);
    gl_FragColor.rgb+=fac*vec3(.42,.69,.9)*(.5+smoothstep(0.,.35,-w.y)+.17*sin(vPos.x*1.28+vPos.z*.59));
    #include <tonemapping_fragment>`);};
  }
  if(!gl&&/^(WB_|Site_|Hall_|Track_)/.test(n)){
    const stone=/granite|tile|stone|ground|pav|concrete|brick|asphalt|road|turf|grass|lawn/i.test(n);
    const mottled=/turf|grass|lawn|sod/i.test(n),leaves=/bloom|crown|canopy|petal/i.test(n);
    m.customProgramCacheKey=()=>leaves?'foliage':mottled?'green':stone?'stone':'fine';
    m.onBeforeCompile=sh=>{
      sh.vertexShader='varying vec3 coord;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoord=position;');
      sh.fragmentShader='varying vec3 coord;\n'+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec3 q=coord*72.;float grain=fract(52.982*fract(dot(floor(q),vec3(0.06711,0.00584,0.07137))));
      float tone=(grain-.52)*${stone?'.155':'.054'};
      tone+=.014*sin(coord.x*23.7+sin(coord.z*5.2)+coord.y*4.3);
      ${mottled?'tone+=.075*sin(coord.x*3.8+sin(coord.z*2.61)+sin(coord.x*7.31))+.107*sin(coord.z*.62+sin(coord.x*1.8)*.73);':''}
      ${leaves?'tone+=(.18*sin(q.y*.68+sin(q.z+sin(q.x)*1.5))+.15*sin(q.x*.7+sin(q.z*.5)))+.32*(grain-.52);':''}
      diffuseColor.rgb*=1.+tone;
      `);
    }
  }
  if(n==='WB_rail'){m.transparent=true;m.depthWrite=false;m.opacity=.44}
  return mats[n]=m;
}
const staticObj=new T.Object3D();
function buildCampus(M){
  planting(M);
  for(let [name,prims] of Object.entries(M)){
    if(/^(Room|Desk|Chair|Books|Screen|Body_|Head_|Staff_|Flora_|Pupil_)/.test(name))continue;
    const fl=name.match(/^(North|South)_(\d)$/),g=new T.Group();g.name=name;
    if(fl){floors[fl[1].toLowerCase()][+fl[2]-1]=g;buildings.add(g)}else court.add(g);
    for(const p of prims){
      let m;
      if(name==='Blossom'){
        const grove=[[-28,-48,1.47],[-2,-46,1.27],[7,-51,1.32],[23,-50,1.24],[17,-49,1.36],[32,-50,1.4],[-78,-8,1.12],[-72,-8,1.12],[-60,-8,1.1],[-51,-8,1.1],[-30,-9,1.14],[9,-7,1.1],[36,-6,1.1],[-86,7,1.23],[-97,57,1.41],[-100,-52,1.25],[-186,55,1.3]];
        m=new T.InstancedMesh(p.geo,exterior(p),grove.length);grove.forEach(([x,y,s],i)=>{staticObj.position.set(x,.09,-y);staticObj.rotation.y=i*1.4;staticObj.scale.setScalar(s);staticObj.updateMatrix();m.setMatrixAt(i,staticObj.matrix)});
      }else if(name.startsWith('Site_Tree')){
        const loc=trees.filter((a,i)=>i%3===+name.slice(-1));m=new T.InstancedMesh(p.geo,exterior(p),loc.length);
        loc.forEach(([x,y,s],i)=>{staticObj.position.set(x,.05,-y);staticObj.rotation.y=(x*34+y*17)%6.28;staticObj.scale.setScalar(s);staticObj.updateMatrix();m.setMatrixAt(i,staticObj.matrix)});
      }else m=new T.Mesh(p.geo,exterior(p));
      m.castShadow=true;m.receiveShadow=true;g.add(m);
      if(fl){m.userData={b:fl[1].toLowerCase(),f:+fl[2]};pickCampus.push(m)}
      else if(name.startsWith('Athletics_')||name.startsWith('Hall_')||name==='Library'){m.userData.poi=name.startsWith('Athletics_')?'field':name==='Library'?'court':'west';pickCampus.push(m)}
    }
  }
}
const metal=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x080708,shininess:11});
function combined(prims){
 let count=0,size=0;
 for(let {geo:g} of prims){count+=g.attributes.position.count;size+=g.index?.count||g.attributes.position.count}
 const pos=new Float32Array(count*3),norm=new Float32Array(count*3),col=new Float32Array(count*3),idx=new Uint32Array(size);
 let off=0,io=0;
 for(let {geo:g,color:c} of prims){
  let n=g.attributes.position.count,co=g.attributes.acol;pos.set(g.attributes.position.array,off*3);
  if(!g.attributes.normal)g.computeVertexNormals();norm.set(g.attributes.normal.array,off*3);
  for(let i=0;i<n;i++){let k=(off+i)*3;col[k]=c.r*(co?co.getX(i):1);col[k+1]=c.g*(co?co.getY(i):1);col[k+2]=c.b*(co?co.getZ(i):1)}
  for(let i=0;i<(g.index?.count||n);i++)idx[io++]=off+(g.index?g.index.array[i]:i);
  off+=n;
 }
 const out=new T.BufferGeometry();
 for(const [s,a] of Object.entries({position:pos,normal:norm,color:col}))out.setAttribute(s,new T.BufferAttribute(a,3));
 out.setIndex(new T.BufferAttribute(idx,1));return out;
}
function planting(M){
 const loc=Array.from({length:5},()=>[]),r=rng(18278);
 function sprig(i,x,y,z,s){loc[i].push([x,y,z,s])}
 for(let x=-28;x<6;x+=2)sprig((x/2+15)%4,x,-56.94,.523,1.06);
 for(let x=-18;x<=-6;x+=2)sprig(3,x,-55.54,.455,.51);
 for(let i=0;i<26;i++)sprig(i%4<2?1:0,-17.94+i*.47,-55.16,.356,.71);
 for(let x=-86;x<-20;x+=9)for(let y of [-4,4])sprig((x+86)%4,x,y,.502,1.08);
 for(let [x,y,n] of [[-85,6.98,23],[-66,-7.5,14],[-40,-6.78,14],[2,-5,10],[30,-7,7],[3,-49.8,20],[53,-48,12]]){
  for(let i=0;i<n;i++)sprig(i%7<=2?i%3:4,x+i*1.34,y+r()*.8,.264,1.63+r()*.7)
 }
 for(let i=0;i<5;i++){
  const mesh=new T.InstancedMesh(combined(M['Flora_'+i]),metal,loc[i].length);
  loc[i].forEach(([x,y,z,s],j)=>{staticObj.position.set(x,z,-y);staticObj.rotation.y=r()*6.28;staticObj.scale.set(s,s*(.84+.38*r()),s);staticObj.updateMatrix();mesh.setMatrixAt(j,staticObj.matrix)});
  mesh.castShadow=mesh.receiveShadow=true;court.add(mesh)
 }
}
function rng(seed){ let s = seed >>> 0 || 1; return ()=>((s = (s*1664525 + 1013904223) >>> 0) / 4294967296); }

 const ray=new T.Raycaster(),v=new T.Vector3();
 let cur=null,tween=0,raf=0,topDown=false,updating=false,dirty=true;
 function resize(){
  if(!w||!h)return;
  renderer.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()
 }
 function orient([x,y,z,r,th,ph]){
  cam.position.set(x+r*Math.sin(ph)*Math.sin(th),y+r*Math.cos(ph),z+r*Math.sin(ph)*Math.cos(th));
  cam.lookAt(x,y,z);cam.updateMatrixWorld();
  $('#north svg').style.transform='rotate('+(-th)+'rad)'
 }
 function proj(pt){
  v.set(...pt).project(cam);return [(1+v.x)*w/2,(1-v.y)*h/2,v.z<1&&v.z>-1]
 }
 function paint(){
  if(simple||!cur||!w||!h||!world.clientWidth)return;
  orient(cur);renderer.render(scene,cam);projectLabels(proj);
 }
 function draw(){if(!raf)raf=requestAnimationFrame(()=>{raf=0;paint()})}
 function go(next,animate=true){
  cancelAnimationFrame(tween);
  if(!cur||!animate||reduce){cur=next;draw();return}
  let start=performance.now(),prev=cur.slice();prev[4]=next[4]+Math.atan2(Math.sin(prev[4]-next[4]),Math.cos(prev[4]-next[4]));
  function step(now){
   let t=Math.min(1,(now-start)/650),k=t*t*(3-2*t);
   cur=next.map((d,i)=>prev[i]+(d-prev[i])*k);paint();
   if(t<1)tween=requestAnimationFrame(step);
  }tween=requestAnimationFrame(step)
 }
 function fit(x,y,z,dx,dz,th,ph,lo=40){
  let ch=Math.abs(Math.cos(th)),sh=Math.abs(Math.sin(th));
  let xsize=ch*dx+sh*dz,zsize=sh*dx+ch*dz,edge=w<650?52:80,vert=mode==='cut'?(h<440?118:201):(h<440?80:136);
  const scale=Math.max(xsize/(Math.max(180,w-edge)),(zsize*Math.cos(ph)+7)/Math.max(108,h-vert));
  return [x,y,z,Math.max(lo,h*scale/(2*Math.tan(cam.fov*Math.PI/360))+zsize*.29*Math.sin(ph)),th,ph]
 }
 function viewpoint(){
  if(mode==='cut'&&inner){
   let selected=inner.centers[state.selected],z=state.zone,f=state.level;
   let bbox=new T.Box3().setFromObject(inner.group),cen=bbox.getCenter(new T.Vector3()),extent=bbox.getSize(new T.Vector3());
   let x=cen.x,y=cen.y,z0=cen.z,dx=extent.x+2,dz=extent.z+2;
   if(selected&&z!=='all'&&dx/Math.max(w,1)>.095){
     dx=Math.min(dx,Math.max(41,w*.094));x=clamp(selected[0],bbox.min.x+dx/2,bbox.max.x-dx/2);
   }
   if(selected&&z==='a'&&h<600){dz=34;z0=selected[2];x=selected[0]}
   const frame=fit(x,y,z0,dx,dz,0,topDown?.005:.41,52);
   if(state.bubbles&&!selected&&z!=='a'&&w>=610&&h>470){
     const margin=z==='all'?256:201;
     frame[3]*=Math.max(1,Math.min(1.28,(h-201)/(h-margin)));
     frame[2]-=frame[3]*.77*(z==='all'?12:16)/h
   }
   if(state.bubbles&&!selected&&z!=='a'&&w<610){
     frame[2]-=frame[3]*.77*(z==='all'?12:13)/h
   }
   return frame
  }
  if(state.dest&&walks[state.dest]){
   let arr=walks[state.dest],target=places[state.dest];
   let xs=[...arr.map(p=>p[0]),target[0]],zs=[...arr.map(p=>p[1]),target[2]];
   let x=(Math.max(...xs)+Math.min(...xs))/2,z=(Math.max(...zs)+Math.min(...zs))/2;
   return fit(x,5,z,Math.max(70,Math.max(...xs)-Math.min(...xs)+54),Math.max(69,Math.max(...zs)-Math.min(...zs)+41),0,topDown?.006:.39,138)
  }
  return fit(-64,3,topDown?8:15,w<650?283:300,176,topDown?0:w<650?-.08:-.23,topDown?.004:w<650?.52:.80,238)
 }
 function reset(top=false){topDown=top;go(viewpoint())}
 function zoom(k){if(!cur)return;cancelAnimationFrame(tween);cur[3]=clamp(cur[3]/k,24,Math.max(780,viewpoint()[3]*1.4));draw()}
 function drag(dx,dy,move){
  if(!cur)return;cancelAnimationFrame(tween);
  if(move){
   let q=cur[3]*.78/Math.max(1,h),ct=Math.cos(cur[4]),st=Math.sin(cur[4]);
   cur[0]-=q*(ct*dx+st*dy);cur[2]-=q*(ct*dy-st*dx)
  }else{cur[4]-=dx*.006;cur[5]=clamp(cur[5]-dy*.005,.006,1.41)}
  draw()
 }
 function pick(e){
  let r=world.getBoundingClientRect();
  ray.setFromCamera(new T.Vector2(2*(e.clientX-r.left)/w-1,1-2*(e.clientY-r.top)/h),cam);
  let obj=ray.intersectObjects(mode==='cut'&&inner?inner.targets:pickCampus,false)[0]?.object;
  if(!obj)return;let d=obj.userData,id=d.room||(d.b==='north'?'m':d.b==='south'?'p':d.poi==='court'?'a':d.poi==='field'?(obj.parent.name.includes('Futsal')?'mini':obj.parent.name.includes('South_sprint')?'small':obj.parent.name.includes('Doubles_courts')?'volley':'yard'):d.poi==='west'?(obj.parent.name.includes('Auditorium')?'hall':'gym'):'');
  if(id)window.visitPOI(id)
 }
 function setScene(){
  resize();topDown=false;
  let cut=mode==='cut',wasCut=!!inner;
  if(inner){
   campusRoot.remove(inner.group);
   let gs=new Set(),ms=new Set();
   inner.group.traverse(q=>{if(q.geometry)gs.add(q.geometry);if(q.material)[q.material].flat().forEach(m=>ms.add(m))});
   gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());inner=null
  }
  showExterior(!cut);
  if(cut){
   inner=window.makeInterior(T,state.rooms,state.level,state.zone,state.selected,state.active);
   campusRoot.add(inner.group);
  }
  renderer.shadowMap.needsUpdate=true;
  refreshLabels();go(viewpoint(),wasCut===cut);draw()
 }
 function showExterior(visible){
  const cut=!visible;
  buildings.visible=visible;
  for(let g of court.children)if(/^(Hall_|Library|Courtyard|Streetscape|Planters|Blossom|Site_Tree)/.test(g.name)||g.isInstancedMesh)g.visible=!cut;
 }
 view3d={show:setScene,draw,zoom,reset,drag,pick,resize(){resize();if(cur)go(viewpoint(),false)}};
 $('[data-view=cut]').hidden=false;
 if(world.clientWidth)show(state);
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback('WebGL context lost')});

 try{
  let exterior;
  if(typeof DecompressionStream==='function'){
   try{exterior=await loadGLB('campus.glb.gz')}
   catch(error){console.warn('正在改用原始 GLB 文件',error)}
  }
  if(!exterior){
   progress.removeAttribute('value');
   $('#loadTitle').textContent='正在加载完整 3D 校园';
   exterior=await loadGLB('campus.glb')
  }
  if(!view3d)return;
  buildCampus(exterior);
  exteriorReady=true;
  renderer.shadowMap.needsUpdate=true;
  if(mode==='cut'){
   showExterior(false);draw()
  }else if(!world.hidden)show(state);
 }catch(error){
  fail3D('校园模型未能加载','请检查网络后重试，楼层剖面和平面图仍可查看。',error)
 }
}
measure();init().catch(fallback);
})();
(()=>{
'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const {rooms,clubs,plans,indexes,marks}=guideData;
const labels={'m1-07':'中学评课教室','p1-05':'美术教室1','p1-12':'航模教室','p1-13':'书法教室','p1-14':'美术教室2','p2-05':'小学X-27','p3-03':'小学科创2'};
const printed=Object.fromEntries(rooms.map(r=>[r.id,r.name]));
for(let r of rooms)if(labels[r.id])r.name=labels[r.id];
rooms.find(r=>r.id==='a1-02').name='图书馆旁教室';
const original=Object.fromEntries(rooms.map(r=>[r.id,r.name])),rm=Object.fromEntries(rooms.map(r=>[r.id,r]));
const area={all:'全层',m:'中学部',p:'小学部',a:'行政楼',o:'室外'},floors=['','一层','二层','三层','四层','五层'],out={yard:'大操场',mini:'小足球场',small:'小操场',volley:'排球场',nw:'操场西北侧'};
const raw=["","m2-12","m2-11","a1-01","yard","yard","yard","nw","p1-05","p2-10","p1-12","yard","m1-01","volley","m3-01","m2-10","m2-09","p2-08","m2-05","p1-13","p3-04","a1-02","m1-10","m2-04","small","p2-05","p2-02","p2-04","p2-03","p3-03","p3-02","p1-14","mini","p2-07","small","a1-01","m4-03","m3-05","m1-07","m1-08","p1-02","m1-02","yard","m1-08","m4-02","a1-01","p1-02","p1-05","a1-01,p1-01","p1-03"];

const icons={
calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4M17 3v4M3 10h18M8 15h3',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5',
full:'M3 9V4h6m6 0h6v5M3 15v5h6m6 0h6v-5',
box:'m12 2 9 5v10l-9 5-9-5V7zm0 20V12M3 7l9 5 9-5',
layers:'m12 3 10 5-10 5L2 8Zm-10 9 10 5 10-5M2 16l10 5 10-5',
cut:'m2 9 10-5 10 5-10 5ZM2 9v6l10 5 10-5V9M12 14v6M7 11.5l10-5',
image:'M5 4h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V6q0-2 2-2ZM3 16l5-5 6 6 3-3 4 4M16 9a1 1 0 1 0 0 .1',
top:'M2 12l10-6 10 6-10 6ZM12 2v4m0 12v4',
plus:'M12 5v14M5 12h14',minus:'M5 12h14',focus:'M12 1v3m0 16v3M1 12h3m16 0h3M4 12a8 8 0 1 0 16 0 8 8 0 1 0-16 0M10 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
back:'m10 5-7 7 7 7M3 12h18',right:'m9 6 6 6-6 6',x:'M6 6l12 12M6 18 18 6',
zoom:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l5 5M7 10.5h7m-3.5-3.5v7',
route:'M5 16V8a4 4 0 0 1 8 0v8a3 3 0 0 0 6 0V8M2 16h6v5H2Zm14-9 3-4 3 4',
move:'M12 3v18M3 12h18m-6-6-3-3-3 3m6 12-3 3-3-3M6 9l-3 3 3 3m12-6 3 3-3 3'
};
function ic(k){return '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[k]+'"/></svg>'}
all('[data-ic]').forEach(i=>i.outerHTML=ic(i.dataset.ic));
const esc=x=>String(x??'').replace(/[&<>"']/g,k=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[k]));
const nn=n=>('0'+n).slice(-2);
const state={names:true,outside:false,tab:'room',cat:'all',view:'campus',zone:'all',level:1,filter:0,pending:false,sel:null,scroll:0};
const qs=$('#query');
const sheet=$('aside'),toggle=$('#sheetToggle'),media=matchMedia('(max-width:950px) and (orientation:portrait),(max-width:790px) and (min-height:631px)');
let expanded=false,restoreList=false;
function expandSheet(on){
 expanded=media.matches&&on;
 document.body.classList.toggle('expanded',expanded);
 toggle.setAttribute('aria-expanded',String(expanded));
 toggle.querySelector('span').textContent=expanded?'显示地图':state.sel?'展开详情':'展开列表';
 $('#map').inert=expanded;
 if(!expanded&&document.activeElement===qs)qs.blur()
}
toggle.addEventListener('click',()=>expandSheet(!expanded));
qs.addEventListener('focus',()=>expandSheet(true));
media.addEventListener('change',()=>expandSheet(false));
let touch=null;
sheet.addEventListener('touchstart',e=>{
 const t=e.touches[0];
 touch=e.touches.length===1?{y:t.clientY,x:t.clientX,handle:!!e.target.closest('#sheetToggle,#filters,#backRow')}:null
},{passive:true});
sheet.addEventListener('touchmove',e=>{
 if(!touch||!media.matches||e.touches.length!==1)return;
 const t=e.touches[0],dy=t.clientY-touch.y;
 if(Math.abs(dy)<32||Math.abs(dy)<Math.abs(t.clientX-touch.x))return;
 if(!expanded&&dy<0)expandSheet(true);
 else if(expanded&&dy>0&&touch.handle)expandSheet(false);
 touch=null
},{passive:true});
sheet.addEventListener('touchend',()=>touch=null,{passive:true});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&expanded&&!$('dialog[open]')){
  e.stopImmediatePropagation();expandSheet(false);toggle.focus()
 }
},true);
expandSheet(false);
let active=[],time;
function toast(msg){$('#toast').textContent=msg;$('#toast').hidden=false;clearTimeout(time);time=setTimeout(()=>$('#toast').hidden=true,3400)}
function updateData(){
 for(let c of clubs){
   c.ids=raw[c.n].split(',');
   c.areas=c.ids.map(id=>rm[id]?.b||(out[id]?'o':''));
 }
 active=[...new Set(clubs.flatMap(c=>c.ids).filter(id=>rm[id]))]
}
const loc=r=>area[r.b]+' · '+floors[r.f];
const synonyms=id=>({'a1-02':'吉他社 图书馆旁教室 图书阅览室旁教室 阅览室旁教室','a1-01':'图书馆 阅览室 图书阅览室','m1-01':'篮球馆 体育馆 室内体育馆','p2-05':'小学X-27 小学X2-27','p3-02':'小学劳技室 劳技教室','p1-12':'机器人教室 航模教室'}[id]||'');
const title=id=>rm[id]?loc(rm[id])+' '+rm[id].name:out[id]||'位置待确认';
const links=id=>clubs.filter(c=>id&&c.ids.includes(id));
function side(r){
 let [x,y]=r.door;
 if(r.id==='m1-01'||r.id==='p1-01')return '走廊西端';
 if(r.id==='p1-11')return '接待室南侧';
 if(r.b==='a')return y<460?'北段':y>680?'南段':'中段';
 if(r.b==='p'&&r.f===1&&y===820)return '中部';
 return (x<(r.b==='m'?408:340)?'西段':x>(r.b==='m'?697:655)?'东段':'中段')+((r.b==='m'?y<305:y<850)?'北侧':'南侧')
}
function near(r){
 let [x,y]=r.door;
 if(r.b==='a')return '';
 const same=rooms.filter(o=>o!==r&&r.b===o.b&&r.f===o.f&&Math.abs(o.door[1]-y)<20&&o.name!==r.name)
 .sort((a,b)=>Math.abs(a.door[0]-x)-Math.abs(b.door[0]-x));
 const q=same.find(o=>!o.name.startsWith('预留'))||same[0];return q&&Math.abs(q.door[0]-x)<205?'，在'+q.name+(q.door[0]<x?'以东':'以西'):''
}
const normalize=x=>x.normalize('NFKC').toLowerCase().replace(/十([一二三四五六七八九])/g,(_,k)=>String(10+'〇一二三四五六七八九'.indexOf(k))).replace(/[一二三四五六七八九十]/g,k=>String('〇一二三四五六七八九十'.indexOf(k))).replace(/年级|层|楼|班|[\s\-·()（）/]/g,'');
function match(str){return qs.value.trim().split(/\s+/).every(v=>normalize(str).includes(normalize(v)))}
// A full class number should point to one room even when other rooms share its prefix.
function requestedClass(text){
 const s=text.normalize('NFKC').trim();
 if(/^[七八九789]年级$/.test(s))return normalize(s);
 const m=s.match(/^([七八九789])\s*(?:年级|[.·\-（(])?\s*(十[一二]?|[一二三四五六七八九]|\d{1,2})\s*\)?班?$/);
 return m?normalize(m[1])+normalize(m[2]):'';
}
function list(){
 let is=state.tab==='room';
 all('[data-tab]').forEach(e=>e.classList.toggle('on',e.dataset.tab===state.tab));
 qs.placeholder=is?'搜教室、班级或社团':'搜社团、授课老师或场地';
 $('#cats').innerHTML=(is?['all','m','p','a']:['all','m','p','a','o']).map(z=>'<button data-cat="'+z+'" class="'+(z===state.cat?'on':'')+'">'+(z==='all'?'全部':area[z])+'</button>').join('');
 $('#pending').hidden=is||clubs.every(c=>c.ids[0]);$('#pending').classList.toggle('on',state.pending);
 $('#pending').textContent=state.pending?'查看全部':'待确认 '+clubs.filter(c=>!c.ids[0]).length;
 $('#levelFilter').hidden=!is;$('#levelFilter').innerHTML='<select aria-label="按楼层筛选" id="filterFloor">'+['所有楼层',...floors.slice(1)].map((t,i)=>'<option value="'+i+'" '+(i===state.filter?'selected':'')+'>'+t+'</option>').join('')+'</select>';
 $('#filterFloor').onchange=e=>{
  state.filter=+e.target.value;if(state.filter){state.level=state.filter;if(state.level===5&&state.cat==='p')state.cat='all';state.zone=state.cat;state.view=innerView();renderMap()}else{state.view='campus';renderMap()}list()
 };
 let lines=[],i=0,last='',num=0;
 if(is){
  const targetClass=requestedClass(qs.value);
  for(let r of rooms){
   if((state.filter&&state.filter!==r.f)||(state.cat!=='all'&&state.cat!==r.b))continue;
   let acts=links(r.id);
   if(targetClass){
    const roomKey=normalize(r.name);
    if(!r.name.endsWith('班')||(targetClass.length===1?roomKey[0]:roomKey)!==targetClass)continue;
   }else if(!match([loc(r),r.name,original[r.id],printed[r.id],synonyms(r.id),...acts.map(c=>c.name+' '+c.teacher+' '+c.place)].join(' ')))continue;
   let group=loc(r);
   if(group!==last){lines.push('<div class="group"><span>'+area[r.b]+'</span>'+floors[r.f]+'</div>');last=group}
   let sub=acts.length?acts.map(c=>c.name).join('、'):order(r)||side(r);
   lines.push('<button class="line" data-room="'+r.id+'"><span class="num '+(acts.length?'live':'')+'">'+r.f+'F</span><div><b>'+esc(r.name)+'</b><small>'+esc(sub)+'</small></div>'+(acts.length?'<em>'+acts.length+' 场</em>':'')+ic('right')+'</button>');num++
  }
 }else{
  for(let c of clubs){
   if((state.cat!=='all'&&!c.areas.includes(state.cat))||(state.pending&&c.ids[0]))continue;
   if(!match([c.name,c.teacher,c.place,c.n,...c.ids.map(title),...c.ids.map(synonyms),...c.ids.map(id=>printed[id]||'')].join(' ')))continue;
   let badge=c.ids[0]?c.ids.length>1?'两处':rm[c.ids[0]]?area[c.areas[0]]+' '+rm[c.ids[0]].f+'F':'室外':'待确认';
   lines.push('<button class="line" data-club="'+c.n+'"><span class="num">'+nn(c.n)+'</span><div><b>'+esc(c.name)+'</b><small>'+esc(c.place)+' · '+esc(c.teacher)+'</small></div><em class="'+(!c.ids[0]?'warn':'')+'">'+badge+'</em>'+ic('right')+'</button>');num++
  }
 }
 $('#howMany').textContent=(is?'教室与功能区':'展示活动')+'  '+num;
 $('#list').innerHTML=lines.join('')||'<div class="empty">没有匹配的'+(is?'房间':'活动')+'<br><button id="clearQuery">重置筛选</button></div>';
 $('#list').scrollTop=0;
 if($('#clearQuery'))$('#clearQuery').onclick=()=>switchTab(state.tab)
}
function switchTab(t,cat='all'){
 state.tab=t;state.cat=cat;state.filter=0;state.pending=false;qs.value='';state.sel=null;drawSide();list()
}
function innerView(){return window.campus.simple||state.view==='floor'?'floor':'cut'}
function current(){let c=clubs[(state.sel?.num||0)-1],idx=state.sel?.index||0,id=c?c.ids[idx]:state.sel?.id||'',r=rm[id];return {id,r,c,idx}}
function renderMap(){
 let {r,id,c}=current(),s=state,fl=s.view==='floor',home=s.view==='campus',o=s.zone;
 if(s.level===5&&o==='p')s.zone=o='all';
 let chosen=(r&&r.f===s.level&&(o==='all'||r.b===o))?id:'';
 let dest=home?(id==='p1-01'?'hall':id==='m1-01'?'gym':r?.b||id):'';
 let name=r?(dest==='hall'||dest==='gym'?r.name:area[r.b]+' '+r.f+'F'):out[id];
 $('#map').dataset.view=s.view;if(fl)$('#map').dataset.status='ready';$('#plan').hidden=!fl;$('#world').hidden=fl;
 for(let el of all('[data-view]'))el.classList.toggle('on',el.dataset.view===s.view);
 $('#zones').hidden=$('#levels').hidden=home;
 $('#zones').innerHTML=['all','m','p','a'].filter(k=>k!=='p'||s.level!==5).map(z=>'<button data-zone="'+z+'" class="'+(z===o?'on':'')+'">'+area[z]+'</button>').join('');
 $('#levels').innerHTML=[5,4,3,2,1].map(f=>'<button data-f="'+f+'" class="'+(f===s.level?'on':'')+'">'+f+'F</button>').join('');
 $('#north').hidden=$('#top').hidden=fl||window.campus.simple;
 const spots=home?Object.entries(out).map(([id,name])=>({id,name,b:'o'})):rooms.filter(v=>v.f===s.level&&(o==='all'||v.b===o));
 const events=spots.map(v=>({spot:v,acts:links(v.id)})).filter(e=>e.acts.length);
 const total=new Set(events.flatMap(e=>e.acts.map(a=>a.n))).size;
 const pins=home?s.outside:s.names;
 const opts={rooms,level:s.level,zone:s.zone,selected:chosen,active,view:s.view,dest,title:name,bubbles:pins&&total>0};
 const tog=$('#bubbleToggle');tog.hidden=!total||!!(home&&dest);
 tog.querySelector('span').textContent=home?'室外社团':'社团名称';
 tog.setAttribute('aria-pressed',String(pins));tog.title=(pins?'隐藏':'显示')+(home?'室外社团':'社团名称');
 $('#map').dataset.clubLayout=!pins||!total||chosen||dest?'':home?'out':o==='all'?'all':'wing';
 const showList=()=>{const dlg=$('#clubBook');
  dlg.querySelector('h2').textContent=(home?'室外':(o==='all'?'':area[o])+floors[s.level])+' · '+total+' 个社团';
  $('#bookList').innerHTML=events.map(({spot:v,acts})=>'<div class="bookGroup"><h3>'+esc(area[v.b]+' · '+v.name)+'</h3>'+acts.map(a=>'<button data-from-pin="'+a.n+'" data-spot="'+v.id+'">'+esc(a.name)+ic('right')+'</button>').join('')+'</div>').join('');
  dlg.showModal();$('#bookList').scrollTop=0
 };
 let caption=home?dest?ic('route')+'正门出发 · '+(r&&dest===r.b?'前往'+area[r.b]+'入口':id==='yard'?'前往操场东侧':'前往'+esc(name)):ic('move')+(matchMedia('(pointer:coarse),(max-width:790px)').matches?'拖动旋转 · 双指缩放':'拖动旋转 · 滚轮缩放 · 点楼栋看教室'):
  chosen?'<i class="dot orange"></i>'+esc(r.name)+'<span class="split"></span>'+(fl?'走廊中段起 · 门侧示意':'楼层剖面示意'):
  '<i class="dot"></i>社团场地<span class="split"></span>点教室看路线';
 if(!chosen&&(!home||s.outside&&!dest)){
  caption=total?'<button id="seeClubs"><i class="dot"></i>'+(home?'室外':'本层')+'社团 · '+total+ic('right')+'</button>':'本层暂无社团展示';
 }
 $('#caption').innerHTML=caption;
 if($('#seeClubs'))$('#seeClubs').onclick=showList;
 window.clubPins.setup(opts,events);
 if(fl)window.floorPlan.show(opts);else window.campus.show(opts);
}
function openSel(sel,how){
 if(!state.sel){state.scroll=$('#list').scrollTop;restoreList=expanded}
 state.sel=sel;expandSheet(false);
 let {r,id}=current();
 if(r){state.level=r.f;state.zone=r.b}
 state.view=r?(how||innerView()):'campus';
 if(state.view==='cut'&&window.campus.simple)state.view='floor';
 drawSide();renderMap()
}
window.no3d=()=>{if(state.view==='cut')state.view='floor';drawSide();renderMap()};
window.pickRoom=id=>openSel({id},'floor');
window.visitPOI=id=>{
 if(rm[id])openSel({id},'cut');
 else if(['m','p','a'].includes(id)){
  if(state.sel&&current().r?.b===id){setView(innerView());return}
  switchTab('room',id);state.view=innerView();state.zone=id;state.level=state.filter=1;list();renderMap();
 }else if(id==='gym'||id==='hall')openSel({id:id==='gym'?'m1-01':'p1-01'},innerView());
 else if(out[id])openSel({id},'campus');
 else if(id==='south'){if(state.sel)renderMap();else toast('南侧正门是本导览的参考起点。选择教室或社团后可查看路线。')}
};
function setView(view){
 const {r,id}=current();
 if(view!=='campus'&&state.sel&&!r){state.sel=null;drawSide()}
 if(view!=='campus'&&r){state.level=r.f;state.zone=r.b}
 if(!state.sel&&state.tab==='room'){
  if(view==='campus'){state.filter=0;state.cat='all'}
  else{state.filter=state.level;state.cat=state.zone}
  list()
 }
 state.view=view;drawSide();renderMap()
}
function changeFloor(f,z){
 let keep=state.sel&&current().r?.f===f&&(z==='all'||current().r.b===z);
 if(!keep){switchTab('room',z);state.filter=f;list()}
 state.level=f;state.zone=z;drawSide();renderMap()
}
function closeSel(){state.sel=null;expandSheet(restoreList);restoreList=false;drawSide();list();$('#list').scrollTop=state.scroll;renderMap()}
function step(n,heading,desc){return '<li><span>'+n+'</span><div><strong>'+esc(heading)+'</strong><p>'+esc(desc)+'</p></div></li>'}
function pathTo(r,id){
 const start='从南侧正门进入';
 if(!r){
  if(id==='volley')return step(1,start,'沿通道进中庭，面向北方左转，向西走到大操场东侧。')+step(2,'沿跑道外侧向南','到达小操场后，沿跑道南边向西走，经过小足球场北侧。')+step(3,'排球场','在大操场西南角转向北。小足球场北侧、篮球场南侧并排的两块浅蓝色场地就是排球场。');
  let target=id==='nw'?'沿跑道外侧向北绕至西北角，按现场标识找乒乓球场地。':id==='mini'?'从大操场东侧向南，到最南侧后沿场边向西走，找到小足球场。':id==='small'?'沿大操场东侧向南，走到最南侧的运动区。小操场在正门西边，靠近小足球场。':'在跑道东侧按活动标识找到展示区。';
  return step(1,start,'进校后沿通道走到中庭，面向北方左转，向西到大操场东侧。')+step(2,out[id],target)
 }
 let b=r.b,[x,y]=r.door;
 let lane=b==='a'?'沿中庭向东，到东侧斜向的行政楼。':b==='m'?'沿通道向北经过中庭，前往对面的中学部。':'进入南侧小学部，按楼内标识找到走廊。';
 if(id==='m1-01')lane='穿过中庭后向西，前往中学部西端的体育馆。';
 if(id==='p1-01')lane='进门后向西，前往小学部西端的报告厅。';
 let rise=r.f===1?'在一层找到'+area[b]+'的走廊，按门牌辨认房间。':'按现场指引从开放楼梯上至'+floors[r.f]+'，找到本层走廊中段。';
 let cx=b==='m'?530:510,dir=b==='a'?(y<520?'向北':y>640?'向南':'在中段'):Math.abs(x-cx)<40?'在中段':x<cx?'向西':'向东';
 let walk=b==='a'?(dir==='在中段'?'在行政楼走廊中段':'沿行政楼走廊'+dir+'到'+side(r))+'，'+(order(r)?'找到'+order(r)+'，':'')+'核对门牌。':'从走廊中段'+(dir==='在中段'?'就近查看':dir+'走')+'，目标在'+(order(r)||side(r))+near(r)+'。';
 if(id==='p1-01'||id==='m1-01')walk='沿本层走廊向西到尽头，按入口标识进入。';
 if(id==='p1-12')walk='从走廊中段往东，找到南侧连续三间活动教室。第一间是航模教室，紧邻书法教室。';
 if(id==='p1-13')walk='沿走廊往东看南侧一排，书法教室在航模教室与美术教室2之间。';
 if(id==='p1-14')walk='往东走到南侧教室的尽头。经过航模教室、书法教室后就是美术教室2。';
 if(id==='p1-05')walk='沿走廊向东，在北侧找到美术教室1。美术教室2在对面南侧。';
 if(id==='p2-05')walk='沿走廊向西走到尽头，南侧最西边的一间就是小学X-27，在教师办公室（十五）西侧。';
 if(id==='p3-03')walk='从走廊中段向东看北侧一排，劳动实践教室东边一间就是小学科创2。';
 if(id==='m1-07')walk='从走廊中段向西看南侧一排，舞蹈教室西侧相邻的一间就是中学评课教室。';
 if(id==='a1-02'){
  rise='进入行政楼一层，找到图书阅览室（图书馆）。';
  walk='沿走廊向南，往小学部方向走。图书阅览室南侧相邻的第一间就是'+r.name+'。';
 }
 if(id==='p1-11')walk='门卫室与接待室相邻，请在正门附近按标识查找。';
 return step(1,start,lane)+step(2,loc(r),rise)+step(3,r.name,walk)
}
function drawSide(){
 if(!expanded)toggle.querySelector('span').textContent=state.sel?'展开详情':'展开列表';
 $('#browse').hidden=!!state.sel;$('#detail').hidden=!state.sel;if(!state.sel)return;
 let {id,r,c,idx}=current();
 let heading=c?.name||r?.name||out[id],s='<div class="detailMeta">'+(c?'展示 '+nn(c.n)+'  /  '+esc(c.role):r?loc(r):'室外运动区')+'</div><h2>'+esc(heading)+'</h2>';
 if(c)s+='<p class="teacher">'+esc(c.teacher)+'　·　安排表地点 '+esc(c.place)+'</p>';
 if(c?.ids.length>1)s+='<div class="twoplaces segment">'+c.ids.map((p,i)=>'<button data-place="'+i+'" class="'+(idx===i?'on':'')+'">'+esc(c.place.split('/')[i])+'</button>').join('')+'</div>';
 if(!id){
  s+='<div class="uncertain"><strong>场地待现场确认</strong></div>';
 }else{
  s+='<div class="location">'+ic('pin')+'<div><b>'+esc(r?loc(r):'室外运动区')+'</b><span>'+esc(r?r.name+(order(r)?' · '+order(r):''):out[id])+'</span></div></div>';
  if(id==='a1-02')s+='<p class="alias">在图书阅览室南侧，原楼层图标为“'+esc(printed[id])+'”。</p>';
  if(r&&labels[id]){
   let extra=id==='p2-05'?'安排表写作“小学X2-27”，老师标注为“小学X-27”。':id==='p1-13'?'书法社面向中学，教室按老师标注设在小学部。':id==='p1-12'?'原图标为机器人教室，本次展示使用航模教室名称。':'';
   s+='<button class="verified" data-mark="'+r.f+'">'+ic('image')+'查看老师标注'+ic('right')+'</button>'+(extra?'<p class="alias">'+extra+'</p>':'')
  }
  if(c||['m1-01','a1-01'].includes(id)){
   let alt=id==='a1-01'?'图书馆和阅览室是同一地点，都在行政楼一层。':c?.n===30?'“小学劳技室”按原图中的劳动实践教室导引，请到场核对门牌。':id==='m1-01'?'篮球馆即室内体育馆，位于中学部一层西端。':id==='volley'?'位于大操场西侧，在篮球场和小足球场之间。':id==='mini'||id==='small'?'小操场和小足球场都在正门西侧、大操场最南端。按现场标识找到活动区域。':'';
   if(alt)s+='<p class="alias">'+alt+'</p>'
  }
  s+='<div class="actions"><button class="'+(state.view==='campus'?'primary':'secondary')+'" data-go="campus">'+ic('route')+'从正门走</button>'+(r?'<button class="'+(state.view!=='campus'?'primary':'secondary')+'" data-go="floor">'+ic('layers')+'查看本层</button>':'')+'</div>';
  s+='<h3>怎么走</h3><ol>'+pathTo(r,id)+'</ol><p class="note">访客从南侧正门进入，开放通道以现场指引为准。'+(r?'室内线从走廊中段起示意，门位和陈设仅供参考。':'请按场地标识通行。')+'</p>';
  const others=links(id).filter(v=>v!==c);
  if(others.length)s+='<h3>'+(c?'同一地点的活动':'本处活动')+'</h3>'+others.map(a=>'<button class="related" data-club="'+a.n+'" data-index="'+a.ids.indexOf(id)+'">'+esc(a.name)+ic('right')+'</button>').join('');
 }
 $('#detailBody').innerHTML=s;$('#detailBody').scrollTop=0
}

function order(r){
 const peers=rooms.filter(t=>t.b===r.b&&t.f===r.f&&original[t.id]===original[r.id]);
 if(peers.length<2)return '';
 const north=r.door[1]<(r.b==='m'?306:850),a=r.b==='a';
 const matches=peers.filter(t=>a||(t.door[1]<(r.b==='m'?306:850))===north)
 .sort((l,t)=>l.door[a?1:0]-t.door[a?1:0]);
 return (a?'西排':north?'北排':'南排')+(matches.length>1?(a?'自北':'自西')+'第'+(matches.indexOf(r)+1)+'间':'')
}
function clickOn(el,fn){$(el).onclick=fn}
document.addEventListener('click',e=>{
 let btn=e.target.closest('button');if(!btn)return;
 let d=btn.dataset;
 if(d.close!==undefined)btn.closest('dialog').close();
 if(d.fromPin){
  const activity=clubs[+d.fromPin-1],index=activity.ids.indexOf(d.spot);
  btn.closest('dialog')?.close();
  if(index>=0)openSel({num:activity.n,index},state.view);
  return
 }
 if(d.room)openSel({id:d.room},state.view==='campus'?(window.campus.simple?'floor':'cut'):state.view);
 if(d.club)openSel({num:+d.club,index:+d.index||0},'campus');
 if(d.place!==undefined)openSel({num:state.sel.num,index:+d.place},'campus');
 if(d.tab){expandSheet(true);switchTab(d.tab);state.view='campus';state.zone='all';state.level=1;renderMap()}
 if(d.cat){
  state.cat=d.cat;
  if(state.tab==='show'&&d.cat==='o'){state.view='campus';state.outside=true;renderMap()}
  if(state.tab==='room'){
   if(state.filter===5&&d.cat==='p')state.filter=0;
   state.zone=d.cat;state.level=state.filter||1;
   state.view=d.cat==='all'&&!state.filter?'campus':innerView();renderMap()
  }
  list()
 }
 if(d.view)setView(d.view);
 if(d.go){expandSheet(false);setView(d.go)}
 if(d.f)changeFloor(+d.f,state.zone==='p'&&d.f==='5'?'all':state.zone);
 if(d.zone)changeFloor(state.level,d.zone);
 if(d.sheet)picture(d.sheet);if(d.mark){$('#srcLevel').value=d.mark;picture('marks');$('#sources').showModal()}
});
qs.oninput=list;qs.onkeydown=e=>{if(e.key==='Enter')$('#list button.line')?.click()};
clickOn('#pending',()=>{state.pending=!state.pending;state.cat='all';qs.value='';list()});
clickOn('#back',closeSel);
clickOn('#bubbleToggle',()=>{
 const key=state.view==='campus'?'outside':'names';
 state[key]=!state[key];renderMap()
});
clickOn('#full',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('当前浏览器不支持全屏，可使用浏览器的全屏功能。')}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('dialog[open]')&&!document.fullscreenElement&&state.sel)closeSel()});
for(let [k,f] of [['#zin',1.25],['#zout',.8]])clickOn(k,()=>state.view==='floor'?window.floorPlan.zoom(f):window.campus.zoom(f));
clickOn('#reset',()=>state.view==='floor'?window.floorPlan.reset():window.campus.reset());
$('#top').onclick=$('#north').onclick=()=>window.campus.reset(true);
let which='plans';
$('#srcLevel').innerHTML=floors.map((t,i)=>i?'<option value="'+i+'">'+t+'</option>':'').join('');
function classNotice(f){
 if(f<3)return '';
 const groups=new Map();
 for(const r of rooms.filter(r=>r.b==='m'&&r.f===f&&r.door[1]>306).sort((a,b)=>a.door[0]-b.door[0])){
  const cls=r.name.match(/^(.+年级)(.+)班$/);
  if(!cls)continue;
  if(!groups.has(cls[1]))groups.set(cls[1],[]);
  groups.get(cls[1]).push(normalize(cls[2]));
 }
 const row=[...groups].map(([grade,nums])=>grade+nums.join('、')+'班').join('，');
 return row?'中学部南排班级已更新，从西向东依次为'+row+'。':'';
}
function picture(k){
 const f=+$('#srcLevel').value;
 $('[data-sheet=marks]').hidden=!marks[f];
 if(k==='marks'&&!marks[f])k='plans';
 $('#imageNote').textContent=classNotice(f)+(k==='marks'?'红色箭头为老师标注的教室位置，绿色箭头为紧急疏散方向。':k==='indexes'?(f>=3?'此图为校方原版，当前班级位置请以导览为准。':'楼层索引为校方原版，更新的教室名称请查看老师标注。'):'原图中的绿色箭头是疏散方向。日常参观请按现场指引通行。');
 which=k;
 let box=$('#photo'),img=$('#photo img');box.classList.remove('actual');box.scrollTop=box.scrollLeft=0;
 img.src=asset((k==='plans'?plans:k==='marks'?marks:indexes)[+$('#srcLevel').value]);
 all('[data-sheet]').forEach(b=>b.classList.toggle('on',b.dataset.sheet===k))
}
clickOn('#sheets',()=>{$('#srcLevel').value=state.level;picture(marks[state.level]?'marks':'plans');$('#sources').showModal()});
$('#srcLevel').onchange=()=>picture(which);
$('#photoZoom').onclick=$('#photo img').onclick=()=>$('#photo').classList.toggle('actual');
for(const r of rooms){
 if(r.b==='m'&&r.f>=3&&r.name.endsWith('班')){
  r.classCode=r.name.split('年级').map(normalize).join('.');
 }
}
updateData();list();renderMap();
})();
});
})();
