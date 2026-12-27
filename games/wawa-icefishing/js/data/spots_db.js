/* ==========================================================================
   《와와의 얼음낚시》 12개 낚시 포인트 DB (북부 빙하 원정 구역)
   - 2D 지도 좌표(x, y: 0~100%), 해금 레벨, 기온(°C), 얼음 두께(mm), 방어력(DEF)
   - S11~S12에는 원정 온 기무라(까마귀 양아치) 상주
   ========================================================================== */
window.ICE_SPOTS_DB = [
  { id:"s1", order:1, reqLv:1, tempC:-5, mm:10, def:1, mapX:18, mapY:78, npcId:"bear", hasKimura:false, theme:"pier",
    name:{ko:"곰아저씨 앞 나루터", en:"Bear's Pier", ja:"クマおじさんの船着場"},
    desc:{ko:"원정 캠프 바로 앞 잔잔한 빙판. 곰아저씨가 첫 포크를 쥐여 주는 입문 포인트.", en:"Calm frozen pier right by expedition camp. Bear Shopkeeper hands you your first fork here.", ja:"遠征キャンプ目の前の穏やかな氷上。クマおじさんから最初のフォークをもらう入門ポイント。"} },
  { id:"s2", order:2, reqLv:4, tempC:-6, mm:14, def:2, mapX:34, mapY:72, npcId:"penguin", hasKimura:false, theme:"lake",
    name:{ko:"햇살 호수가", en:"Sunlit Lakeshore", ja:"日差し湖畔"},
    desc:{ko:"겨울 햇살이 반짝이는 얕은 호수가. 펭귄 꼬마가 구멍 뚫기 승부를 걸어온다.", en:"Sunlit frozen shore where Little Penguin challenges you to an ice-drilling match.", ja:"冬の陽が輝く湖畔。ペンギン坊やが穴掘り勝負を挑んでくる。"} },
  { id:"s3", order:3, reqLv:8, tempC:-8, mm:18, def:3, mapX:50, mapY:64, npcId:"otter", hasKimura:false, theme:"center",
    name:{ko:"저수지 중앙", en:"Reservoir Center", ja:"貯水池の中央"},
    desc:{ko:"수심이 깊어지기 시작하는 저수지 한가운데. 붕어와 은어가 떼로 다닌다.", en:"Deeper center of the frozen reservoir teeming with crucian carp and sweetfish.", ja:"水深が深くなる貯水池の中央。フナやアユが群れている。"} },
  { id:"s4", order:4, reqLv:12, tempC:-10, mm:23, def:3, mapX:68, mapY:68, npcId:"raccoon", hasKimura:false, theme:"rock",
    name:{ko:"갈라진 바위틈", en:"Cracked Rock Crevice", ja:"割れた岩の隙間"},
    desc:{ko:"얼어붙은 바위 절벽 아래. 너구리 대장장이가 공구 시험을 지켜본다.", en:"Beneath icy boulders where Raccoon Smith tests your breaking tools.", ja:"凍った岩壁の下。タヌキ鍛冶屋が工具の腕前を見守る。"} },
  { id:"s5", order:5, reqLv:16, tempC:-12, mm:30, def:6, mapX:82, mapY:54, npcId:"fox", hasKimura:false, theme:"cliff",
    name:{ko:"동쪽 고드름 절벽", en:"East Icicle Cliff", ja:"東のつらら絶壁"},
    desc:{ko:"거대한 고드름이 드리운 동쪽 절벽. 여우 누나가 대물 의뢰를 맡긴다.", en:"Eastern cliff draped in giant icicles. Fox Sis posts big-catch commissions here.", ja:"巨大なつららが垂れる東の絶壁。キツネお姉さんが大物依頼を出す。"} },
  { id:"s6", order:6, reqLv:21, tempC:-14, mm:36, def:9, mapX:64, mapY:46, npcId:"local_s6", hasKimura:false, theme:"weeds",
    name:{ko:"얼어붙은 수초지대", en:"Frozen Weed Bed", ja:"凍った水草帯"},
    desc:{ko:"얼음 밑으로 수초가 빽빽한 포인트. 쏘가리와 행운의 눈토끼가 출몰한다.", en:"Dense frozen weeds hiding mandarin fish and the lucky Snow Rabbit.", ja:"氷の下に水草が茂るポイント。ケツギョや幸運の雪ウサギが現れる。"} },
  { id:"s7", order:7, reqLv:26, tempC:-16, mm:44, def:12, mapX:38, mapY:48, npcId:"local_s7", hasKimura:false, theme:"west_wall",
    name:{ko:"서쪽 칼바람 빙벽", en:"West Gale Icewall", ja:"西の寒風氷壁"},
    desc:{ko:"칼바람이 몰아치는 서쪽 빙벽. 단단한 보온 장비와 공구 업글이 필수다.", en:"Biting gales sweep this western icewall. Warmth gear and strong tools are essential.", ja:"寒風が吹き荒れる西の氷壁。防寒具と工具強化が必須。"} },
  { id:"s8", order:8, reqLv:31, tempC:-18, mm:52, def:15, mapX:20, mapY:42, npcId:"local_s8", hasKimura:false, theme:"reeds",
    name:{ko:"눈보라 갈대밭", en:"Blizzard Reed Marsh", ja:"吹雪の葦原"},
    desc:{ko:"눈보라가 흩날리는 갈대밭. 무지개송어와 철갑상어가 얼음 아래를 누빈다.", en:"Snow-swept reeds where rainbow trout and sturgeon patrol beneath thick ice.", ja:"吹雪が舞う葦原。ニジマスやチョウザメが厚い氷の下を泳ぐ。"} },
  { id:"s9", order:9, reqLv:36, tempC:-20, mm:64, def:19, mapX:36, mapY:28, npcId:"local_s9", hasKimura:false, theme:"iceberg",
    name:{ko:"남쪽 거대 빙산", en:"Southern Giant Iceberg", ja:"南の巨大氷山"},
    desc:{ko:"거대한 빙산이 떠 있는 영하 20도의 혹한 구역. 가물치와 대왕메기가 웅크린다.", en:"Sub-20°C glacial basin with hulking icebergs, snakeheads, and giant catfish.", ja:"氷点下20度の巨大氷山エリア。ライギョやオオナマズが潜む。"} },
  { id:"s10", order:10, reqLv:41, tempC:-23, mm:76, def:23, mapX:58, mapY:26, npcId:"local_s10", hasKimura:false, theme:"canyon",
    name:{ko:"빙하 협곡 좁은길", en:"Glacier Canyon Pass", ja:"氷河峡谷の狭道"},
    desc:{ko:"푸른 빙벽 사이 좁은 물길. 전동 얼음 오거 이상 공구가 빛을 발한다.", en:"Narrow frozen pass between blue ice walls. Electric ice augers shine here.", ja:"青い氷壁に挟まれた狭い水路。電動アイスオーガー以上の工具が活躍する。"} },
  { id:"s11", order:11, reqLv:45, tempC:-25, mm:88, def:28, mapX:76, mapY:20, npcId:"kimura", hasKimura:true, theme:"spring",
    name:{ko:"신비의 옹달샘", en:"Mystic Frost Spring", ja:"神秘の湧き水"},
    desc:{ko:"얼지 않는 신비한 기운이 감도는 고지대 옹달샘. 원정 온 기무라가 담배를 피우며 낚시 중이다.", en:"Highland frost spring pulsing with mystic energy. Kimura is squatting by the ice smoking.", ja:"神秘の気が漂う高地の湧き水。遠征中の木村がヤンキー座りで一服している。"} },
  { id:"s12", order:12, reqLv:50, tempC:-30, mm:100, def:34, mapX:86, mapY:10, npcId:"kimura", hasKimura:true, theme:"cave",
    name:{ko:"심연의 얼음 동굴", en:"Abyssal Ice Cave", ja:"深淵の氷洞窟"},
    desc:{ko:"두께 100mm, 영하 30도의 최종 엔드게임 동굴. 고대 그린란드 빙하상어와 심연의 대왕오징어가 잠들어 있다.", en:"100mm ice at -30°C. Final endgame cavern home to the Ancient Greenland Shark and Abyssal Colossal Squid.", ja:"氷厚100mm・氷点下30度の最終エンドゲーム洞窟。古代グリーンランド氷河ザメと深淵のダイオウイカが眠る。"} }
];
