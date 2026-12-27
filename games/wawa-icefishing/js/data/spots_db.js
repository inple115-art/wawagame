/* ==========================================================================
   《와와의 얼음낚시》 12개 낚시 포인트 DB (북부 빙하 원정 구역, v0.2)
   - 2D 지도 좌표, 해금 레벨, 기온(°C), 권장 텐트(reqTent), 얼음 두께(mm), 방어력(DEF)
   - 1~2스테이지는 기본 텐트(T1)로 충분, 3스테이지부터 텐트 업그레이드가 필요한 혹한
   ========================================================================== */
window.ICE_SPOTS_DB = [
  { id:"s1", order:1, reqLv:1, tempC:-5, reqTent:1, mm:10, def:1, mapX:18, mapY:78, npcId:"bear", hasKimura:false, theme:"pier",
    name:{ko:"곰아저씨 앞 나루터", en:"Bear's Pier", ja:"クマおじさんの船着場"},
    desc:{ko:"원정 캠프 바로 앞 잔잔한 빙판. 곰아저씨가 첫 포크를 쥐여 주는 입문 포인트.", en:"Calm frozen pier right by expedition camp. Bear Shopkeeper hands you your first fork here.", ja:"遠征キャンプ目の前の穏やかな氷上。クマおじさんから最初のフォークをもらう入門ポイント。"} },
  { id:"s2", order:2, reqLv:4, tempC:-6, reqTent:1, mm:14, def:2, mapX:34, mapY:72, npcId:"penguin", hasKimura:false, theme:"lake",
    name:{ko:"햇살 호수가", en:"Sunlit Lakeshore", ja:"日差し湖畔"},
    desc:{ko:"겨울 햇살이 반짝이는 얕은 호수가. 기본 텐트로도 거뜬하며, 보스 메기 증표로 T2 텐트를 올릴 수 있다.", en:"Sunlit frozen shore comfortable with a T1 tent. Catch the stage boss Catfish to upgrade to a T2 tent.", ja:"冬の陽が輝く湖畔。基本テントでも快適で、ボスナマズの証でT2テントへ強化できる。"} },
  { id:"s3", order:3, reqLv:8, tempC:-9, reqTent:2, mm:18, def:3, mapX:50, mapY:64, npcId:"otter", hasKimura:false, theme:"center",
    name:{ko:"저수지 중앙", en:"Reservoir Center", ja:"貯水池の中央"},
    desc:{ko:"본격적인 찬바람이 불어오는 저수지 중앙. T2 방풍 텐트가 있어야 체온을 버티기 쉽다.", en:"Chilly reservoir center where wind picks up. A T2 Windproof Tent helps endure the cold.", ja:"本格的な寒風が吹く貯水池中央。T2防風テントがあると体温を保ちやすい。"} },
  { id:"s4", order:4, reqLv:12, tempC:-11, reqTent:2, mm:23, def:3, mapX:68, mapY:68, npcId:"raccoon", hasKimura:false, theme:"rock",
    name:{ko:"갈라진 바위틈", en:"Cracked Rock Crevice", ja:"割れた岩の隙間"},
    desc:{ko:"얼어붙은 바위 절벽 아래. 너구리 대장장이가 공구와 텐트 강화를 관리한다.", en:"Beneath icy boulders where Raccoon Smith oversees tools and tent upgrades.", ja:"凍った岩壁の下。タヌキ鍛冶屋が工具とテント強化を管理している。"} },
  { id:"s5", order:5, reqLv:16, tempC:-14, reqTent:3, mm:30, def:6, mapX:82, mapY:54, npcId:"fox", hasKimura:false, theme:"cliff",
    name:{ko:"동쪽 고드름 절벽", en:"East Icicle Cliff", ja:"東のつらら絶壁"},
    desc:{ko:"거대한 고드름이 드리운 동쪽 절벽. T3 단열 돔 텐트로 혹한에 대비하자.", en:"Eastern cliff draped in giant icicles. Prepare a T3 Insulated Dome Tent for the chill.", ja:"巨大なつららが垂れる東の絶壁。T3断熱ドームテントで寒さに備えよう。"} },
  { id:"s6", order:6, reqLv:21, tempC:-16, reqTent:3, mm:36, def:9, mapX:64, mapY:46, npcId:"local_s6", hasKimura:false, theme:"weeds",
    name:{ko:"얼어붙은 수초지대", en:"Frozen Weed Bed", ja:"凍った水草帯"},
    desc:{ko:"얼음 밑으로 수초가 빽빽한 포인트. 쏘가리와 6스테이지 보스 눈토끼가 출몰한다.", en:"Dense frozen weeds hiding mandarin fish and the Stage 6 boss Snow Rabbit.", ja:"氷の下に水草が茂るポイント。ケツギョやステージ6ボスの雪ウサギが現れる。"} },
  { id:"s7", order:7, reqLv:26, tempC:-19, reqTent:4, mm:44, def:12, mapX:38, mapY:48, npcId:"local_s7", hasKimura:false, theme:"west_wall",
    name:{ko:"서쪽 칼바람 빙벽", en:"West Gale Icewall", ja:"西の寒風氷壁"},
    desc:{ko:"칼바람이 몰아치는 서쪽 빙벽. T4 단단한 이글루와 공구 업글이 필수다.", en:"Biting gales sweep this western icewall. A T4 Sturdy Igloo and strong tools are essential.", ja:"寒風が吹き荒れる西の氷壁。T4頑丈イグルーと工具強化が必須。"} },
  { id:"s8", order:8, reqLv:31, tempC:-21, reqTent:4, mm:52, def:15, mapX:20, mapY:42, npcId:"local_s8", hasKimura:false, theme:"reeds",
    name:{ko:"눈보라 갈대밭", en:"Blizzard Reed Marsh", ja:"吹雪の葦原"},
    desc:{ko:"눈보라가 흩날리는 갈대밭. 무지개송어, 철갑상어, 얼어붙은 붕어빵이 얼음 아래를 누빈다.", en:"Snow-swept reeds where rainbow trout, sturgeon, and Frozen Bungeoppang patrol.", ja:"吹雪が舞う葦原。ニジマスやチョウザメ、凍ったたい焼きが氷の下を泳ぐ。"} },
  { id:"s9", order:9, reqLv:36, tempC:-24, reqTent:5, mm:64, def:19, mapX:36, mapY:28, npcId:"local_s9", hasKimura:false, theme:"iceberg",
    name:{ko:"남쪽 거대 빙산", en:"Southern Giant Iceberg", ja:"南の巨大氷山"},
    desc:{ko:"거대한 빙산이 떠 있는 영하 24도의 혹한 구역. T5 호화 극지 쉼터가 힘을 발휘한다.", en:"Sub-24°C glacial basin with hulking icebergs. A T5 Luxury Polar Lodge shines here.", ja:"氷点下24度の巨大氷山エリア。T5豪華極地ロッジが真価を発揮する。"} },
  { id:"s10", order:10, reqLv:41, tempC:-27, reqTent:5, mm:76, def:23, mapX:58, mapY:26, npcId:"local_s10", hasKimura:false, theme:"canyon",
    name:{ko:"빙하 협곡 좁은길", en:"Glacier Canyon Pass", ja:"氷河峡谷の狭道"},
    desc:{ko:"푸른 빙벽 사이 좁은 물길. 10스테이지 보스 연어 증표로 최종 T6 텐트를 완성하자.", en:"Narrow frozen pass between blue ice walls. Earn the Stage 10 boss Salmon token for the T6 tent.", ja:"青い氷壁に挟まれた狭い水路。ステージ10ボス鮭の証で最終T6テントを完成させよう。"} },
  { id:"s11", order:11, reqLv:45, tempC:-30, reqTent:6, mm:88, def:28, mapX:76, mapY:20, npcId:"kimura", hasKimura:true, theme:"spring",
    name:{ko:"신비의 옹달샘", en:"Mystic Frost Spring", ja:"神秘の湧き水"},
    desc:{ko:"엔드 콘텐츠 구역! 원정 온 기무라가 담배를 피우며 낚시 중이다. T6 텐트로 혹한을 버텨라.", en:"Endgame frost spring where Kimura squats smoking. T6 tent recommended against -30°C cold.", ja:"エンドコンテンツの湧き水。木村が一服中。T6テントで極寒に耐えろ。"} },
  { id:"s12", order:12, reqLv:50, tempC:-34, reqTent:6, mm:100, def:34, mapX:86, mapY:10, npcId:"kimura", hasKimura:true, theme:"cave",
    name:{ko:"심연의 얼음 동굴", en:"Abyssal Ice Cave", ja:"深淵の氷洞窟"},
    desc:{ko:"두께 100mm, 영하 34도의 최종 엔드게임 동굴. 고대 그린란드 빙하상어와 심연의 대왕오징어가 잠들어 있다.", en:"100mm ice at -34°C. Final endgame cavern home to the Ancient Greenland Shark and Abyssal Colossal Squid.", ja:"氷厚100mm・氷点下34度の最終エンドゲーム洞窟。古代グリーンランド氷河ザメと深淵のダイオウイカが眠る。"} }
];
