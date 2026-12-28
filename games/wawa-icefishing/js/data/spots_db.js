/* ==========================================================================
   《와와의 얼음낚시》 12개 낚시 포인트 DB (북부 빙하 원정 구역, v0.3)
   - 가로 탑다운 월드맵 좌표(물길 연속 1~11 + 동굴 별도 분리 12)
   - 지역별 고정 텐트 단계: 1~2 T1, 3~4 T2, 5~6 T3, 7~8 T4, 9~10 T5, 11~12 T6
   - 3지역은 입장 후 너구리 텐트(T2) 업그레이드 제안, 5·7·9·11지역은 너구리 입장 차단(이전 짝수 보스 증표+골드)
   ========================================================================== */
window.ICE_SPOTS_DB = [
  { id:"s1", order:1, reqLv:1, tempC:-5, reqTent:1, mm:32, def:1, mapX:40.4, mapY:82.7, npcId:"bear", hasKimura:false, theme:"pier",
    name:{ko:"낚시 가게 앞 나루터", en:"Tackle Shop Pier", ja:"釣具屋前の船着場"},
    desc:{ko:"곰아저씨 낚시 가게 바로 앞 잔잔한 나루터 빙판. 첫 포크로 얼음낚시를 시작하는 입문 거점.", en:"Calm frozen pier right outside Bear's tackle shop. The starting base for ice fishing.", ja:"クマおじさんの釣具屋すぐ前の穏やかな船着場。氷上釣りを始める最初の拠点。"} },
  { id:"s2", order:2, reqLv:4, tempC:-6, reqTent:1, mm:66, def:2, mapX:58.6, mapY:88.9, npcId:"penguin", hasKimura:false, theme:"lake",
    name:{ko:"햇살 호수가", en:"Sunlit Lakeshore", ja:"日差し湖畔"},
    desc:{ko:"겨울 햇살이 반짝이는 얕은 호수가. 펭귄과 구멍 뚫기 연습을 하고 보스 증표로 다음 텐트를 준비하자.", en:"Sunlit frozen shore with Penguin. Catch the stage boss to earn the token for T2 camp.", ja:"冬の陽が輝く湖畔。ペンギンと穴掘りを練習し、ボス証で次のテントを準備しよう。"} },
  { id:"s3", order:3, reqLv:8, tempC:-9, reqTent:2, mm:58, def:3, mapX:47.4, mapY:69.3, npcId:"raccoon", hasKimura:false, theme:"weeds",
    name:{ko:"얼어붙은 수초지대", en:"Frozen Weed Bed", ja:"凍った水草帯"},
    desc:{ko:"서리 낀 수초 사이 너구리 공방이 자리한 포인트. 본격적으로 추워지니 T2 텐트와 돌판 모닥불을 갖추자.", en:"Frosty reed marsh beside Raccoon's workshop. Upgrade to T2 camp & stone campfire to endure the chill.", ja:"霜の降りた水草とタヌキ工房のポイント。本格的に冷えるのでT2テントと石板焚き火を整えよう。"} },
  { id:"s4", order:4, reqLv:12, tempC:-11, reqTent:2, mm:107, def:3, mapX:52.9, mapY:48, npcId:"otter", hasKimura:false, theme:"center",
    name:{ko:"저수지 중앙", en:"Reservoir Center", ja:"貯水池の中央"},
    desc:{ko:"탁 트인 저수지 한가운데. 수달 할머니가 음식과 방생(LP)의 지혜를 전해 준다.", en:"Wide open center of the frozen reservoir, where Grandma Otter shares stew tips and release wisdom.", ja:"見晴らしの良い貯水池の中央。カワウソおばあちゃんが料理と放流(LP)の知恵を教えてくれる。"} },
  { id:"s5", order:5, reqLv:16, tempC:-14, reqTent:3, mm:132, def:6, mapX:24.4, mapY:50, npcId:"rabbit", hasKimura:false, theme:"rock",
    name:{ko:"바위 계곡", en:"Rocky Valley", ja:"岩の渓谷"},
    desc:{ko:"눈 덮인 바위 절벽이 물길을 감싼 계곡. 바위 계곡 토끼가 따뜻한 보온병을 들고 반겨 준다.", en:"Snow-dusted granite valley walls flanking the frozen stream, where a friendly mountain rabbit fishes.", ja:"雪化粧の岩壁が水路を囲む渓谷。親切なウサギの釣り人が迎えてくれる。"} },
  { id:"s6", order:6, reqLv:21, tempC:-16, reqTent:3, mm:107, def:9, mapX:25.1, mapY:34.3, npcId:"fox", hasKimura:false, theme:"cliff",
    name:{ko:"붉은 바위 계곡", en:"Red Rock Valley", ja:"赤い岩の渓谷"},
    desc:{ko:"고드름이 드리운 가파른 붉은 암벽 협곡. 붉은 여우 누님이 산책하며 대물과 희귀 어종의 자취를 쫓고 있다.", en:"Steep crimson-cliff gorge draped in icicles where Red Fox Sis strolls while tracking trophy and rare catches.", ja:"つららが垂れる険しい赤い岩壁の渓谷。赤いキツネお姉さんが散歩しながら大物やレア魚の気配を追っている。"} },
  { id:"s7", order:7, reqLv:26, tempC:-19, reqTent:4, mm:140, def:12, mapX:19.9, mapY:20.6, npcId:"local_s7", hasKimura:false, theme:"rock_lake",
    name:{ko:"바위 호수", en:"Rocky Lake", ja:"岩の湖"},
    desc:{ko:"거대한 암벽으로 둘러싸인 깊은 산간 호수. T4 쉼터와 돌판 난로 없이는 버티기 힘든 혹한이다.", en:"Deep alpine lake ringed by dark boulders. Requires T4 shelter and a stone-base stove to endure.", ja:"巨大な岩場に囲まれた深い山間湖。T4シェルターと石板ストーブなしでは耐え難い極寒だ。"} },
  { id:"s8", order:8, reqLv:31, tempC:-21, reqTent:4, mm:115, def:15, mapX:76.7, mapY:62.3, npcId:"local_s8", hasKimura:false, theme:"river_low",
    name:{ko:"산맥 강 하류", en:"Mountain River Lower", ja:"山脈川・下流"},
    desc:{ko:"거대한 설산에서 흘러내린 얼음 강 하류. 물길이 넓고 힘센 회유어들이 모여든다.", en:"Lower stretch of the frozen mountain river where strong migratory fish gather beneath thick ice.", ja:"雪山から流れる氷の川の下流。水路が広く力強い回遊魚が集まる。"} },
  { id:"s9", order:9, reqLv:36, tempC:-24, reqTent:5, mm:148, def:19, mapX:73.1, mapY:41.7, npcId:"local_s9", hasKimura:false, theme:"river_up",
    name:{ko:"산맥 강 상류", en:"Mountain River Upper", ja:"山脈川・上流"},
    desc:{ko:"얼어붙은 폭포와 가파른 협곡이 이어지는 상류 구간. 두꺼운 빙판을 뚫을 상위 공구가 필수다.", en:"Steep upper river gorge lined with frozen waterfalls. High-tier ice tools are essential here.", ja:"凍った滝と険しい峡谷が続く上流区間。厚い氷を破る上位工具が必須だ。"} },
  { id:"s10", order:10, reqLv:41, tempC:-27, reqTent:5, mm:190, def:23, mapX:91.2, mapY:28.9, npcId:"local_s10", hasKimura:false, theme:"canyon",
    name:{ko:"빙하 협곡", en:"Glacier Canyon", ja:"氷河峡谷"},
    desc:{ko:"푸른 빙벽이 하늘을 가리는 극지 협곡. 190mm 빙판 아래 거대 빙하 어종이 잠들어 있다.", en:"Polar canyon walled by towering blue glaciers. Giant glacial beasts lurk beneath 190mm of ice.", ja:"青い氷壁が空を覆う極地峡谷。190mmの氷の下に巨大な氷河魚が潜む。"} },
  { id:"s11", order:11, reqLv:45, tempC:-30, reqTent:6, mm:148, def:28, mapX:57.1, mapY:31.2, npcId:"kimura", hasKimura:true, theme:"blizzard",
    name:{ko:"눈보라 호수", en:"Blizzard Lake", ja:"吹雪の湖"},
    desc:{ko:"오로라와 눈보라가 몰아치는 북쪽 끝 호수. 전설의 낚시꾼 기무라가 묵묵히 낚싯대를 드리우고 있다.", en:"Windswept northern lake beneath auroras, where the legendary angler Kimura awaits.", ja:"オーロラと吹雪が荒れ狂う北の果ての湖。伝説の釣り人・木村が静かに竿を垂れている。"} },
  { id:"s12", order:12, reqLv:50, tempC:-34, reqTent:6, mm:200, def:34, mapX:56.1, mapY:8.5, npcId:"kimura", hasKimura:true, theme:"cave",
    name:{ko:"얼음 동굴", en:"Ice Cave", ja:"氷の洞窟"},
    desc:{ko:"주 물길과 분리된 설산 깊은 곳의 지하 빙하 동굴. 200mm 최강 빙판 아래 심연의 주인이 기다린다.", en:"Secluded subterranean ice cavern apart from the main river. Abyssal legends await under 200mm ice.", ja:"本流から離れた雪山奥の地下氷洞窟。200mm最強の氷の下に深淵の主が待つ。"} }
];
