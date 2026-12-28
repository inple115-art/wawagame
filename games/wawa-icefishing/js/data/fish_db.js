/* ==========================================================================
   《와와의 얼음낚시》 전 어종 데이터베이스 (총 52종: 일반/대박/보스 40종 + 스테이지별 희귀 12종)
   - 실제 자연 크기(cm) 고증 반영, 용(아이스 드래곤) 제외
   - 보스(BOSS) & 희귀(✨) 포함 52종 전원 은관(1.2~1.45x) · 금관(1.5~1.85x) 적용
   ========================================================================== */
window.ICE_FISH_DB = (function () {
  // [id, lv, spots[], type('normal'|'jackpot'|'boss'|'hidden'), time('all'|'day'|'night'),
  //  avgCm, baseGold, baseExp, sil('small'|'mid'|'large'|'weird'), spriteKey|null, palette[body,belly,fin],
  //  {ko,en,ja}, {ko,en,ja} desc]
  const RAW = [
    // --- 기본·지역·대박·전설 40종 ---
    ["smelt", 1, ["s1"], "normal", "all", 12, 18, 12, "small", "smelt", ["#b8d8e8","#eef8ff","#7ea8c4"],
      {ko:"빙어", en:"Pond Smelt", ja:"ワカサギ"},
      {ko:"겨울 얼음낚시의 대표 작은 은빛 물고기. (평균 12cm)", en:"Classic silver winter ice-fishing smelt. (Avg 12cm)", ja:"冬の氷釣りを代表する銀色の小魚。(平均12cm)"}],
    ["minnow", 3, ["s1","s2"], "normal", "day", 14, 24, 15, "small", "minnow", ["#8ea48c","#dce6d8","#60785e"],
      {ko:"피래미", en:"Pale Chub", ja:"オイカワ"},
      {ko:"맑은 낮 수면 아래를 재빠르게 헤엄치는 민물고기. (평균 14cm)", en:"Nimble daytime freshwater chub. (Avg 14cm)", ja:"昼の澄んだ水面を素早く泳ぐ川魚。(平均14cm)"}],
    ["sleeper", 4, ["s1","s2"], "normal", "night", 15, 30, 18, "small", "sleeper", ["#7a6248","#c4ae8c","#4e3c28"],
      {ko:"동사리", en:"Korean Dark Sleeper", ja:"ドンコ"},
      {ko:"밤에 바위 바닥에서 활발히 움직이는 먹보 어종. (평균 15cm)", en:"Nocturnal bottom-dwelling freshwater sleeper. (Avg 15cm)", ja:"夜に岩陰で活発になる底生魚。(平均15cm)"}],
    ["coreoperca", 5, ["s2"], "normal", "day", 18, 42, 24, "mid", "coreoperca", ["#6b8e58","#cfd8a8","#3f5c34"],
      {ko:"꺽지", en:"Korean Perch", ja:"コウライオヤニラミ"},
      {ko:"아가미에 선명한 눈알 무늬가 있는 텃세 강한 어종. (평균 18cm)", en:"Territorial perch with distinct gill spots. (Avg 18cm)", ja:"エラに目玉模様がある縄張り意識の強い魚。(平均18cm)"}],
    ["catfish", 7, ["s2","s3"], "normal", "night", 42, 68, 34, "mid", "catfish", ["#4c5042","#a8a48c","#2e3228"],
      {ko:"메기", en:"Amur Catfish", ja:"ナマズ"},
      {ko:"긴 수염으로 밤물 속 먹이를 찾는 묵직한 바닥 어종. (평균 42cm)", en:"Whiskered nocturnal ambush catfish. (Avg 42cm)", ja:"長いヒゲで夜に獲物を探す底魚。(平均42cm)"}],
    ["crucian", 9, ["s3"], "normal", "all", 24, 82, 42, "mid", "crucian_carp", ["#a88c52","#e8d8a0","#7a6234"],
      {ko:"붕어", en:"Crucian Carp", ja:"フナ"},
      {ko:"30cm를 넘기면 진짜 월척이라 불리는 낚시꾼의 로망. (평균 24cm)", en:"Beloved carp; over 30cm is a true trophy. (Avg 24cm)", ja:"30cm超えで尺ブナと呼ばれる釣り人の憧れ。(平均24cm)"}],
    ["sweetfish", 10, ["s3"], "normal", "day", 20, 95, 48, "small", "sweetfish", ["#78a888","#d8f0e0","#528062"],
      {ko:"은어", en:"Ayu Sweetfish", ja:"アユ"},
      {ko:"수박 향이 은은하게 난다는 청정 수역의 미인어. (평균 20cm)", en:"Clean-water sweetfish prized for its aroma. (Avg 20cm)", ja:"スイカの香りがするという清流の女王。(平均20cm)"}],
    ["bullhead", 11, ["s3","s4"], "normal", "night", 22, 110, 56, "mid", "bullhead", ["#8e7838","#d4c278","#5c4a20"],
      {ko:"빠가사리", en:"Korean Bullhead", ja:"ギギ"},
      {ko:"잡히면 '빠각빠각' 소리를 내는 노란빛 야행성 물고기. (평균 22cm)", en:"Yellowish nocturnal bullhead that grunts when caught. (Avg 22cm)", ja:"釣り上げると鳴く夜行性の魚。(平均22cm)"}],
    ["barbel", 13, ["s4"], "normal", "all", 38, 138, 68, "mid", "barbel", ["#9ea89e","#dce4dc","#6c786c"],
      {ko:"누치", en:"Barbel Steed", ja:"ニゴイ"},
      {ko:"힘이 좋아 릴을 꽤 당기게 만드는 날렵한 중형어. (평균 38cm)", en:"Strong-fighting slender freshwater steed. (Avg 38cm)", ja:"引きが強く手応えのある中型魚。(平均38cm)"}],
    ["sky_gazer", 15, ["s4","s5"], "normal", "day", 34, 165, 82, "mid", "sky_gazer", ["#8ea4b8","#dce8f2","#566c80"],
      {ko:"끄리", en:"Korean Piscivorous Chub", ja:"ハス"},
      {ko:"입이 뾰족하고 사냥 본능이 강한 낮 시간의 추격자. (평균 34cm)", en:"Swift daytime predator with a sharp jaw. (Avg 34cm)", ja:"鋭い口で獲物を追う昼のハンター。(平均34cm)"}],
    ["cherry_salmon", 16, ["s4","s5"], "normal", "all", 26, 195, 96, "mid", "cherry_salmon", ["#6e9eb8","#e8d8cc","#d86858"],
      {ko:"산천어", en:"Cherry Salmon", ja:"ヤマメ"},
      {ko:"옆구리의 선명한 파마크 무늬가 아름다운 계곡의 보석. (평균 26cm)", en:"Jewel of cold mountain streams with vivid parr marks. (Avg 26cm)", ja:"美しいパーマークを持つ渓流の宝石。(平均26cm)"}],
    ["bass", 17, ["s5"], "normal", "day", 36, 220, 112, "mid", "bass", ["#4e7442","#c8d8b0","#304c28"],
      {ko:"배스", en:"Largemouth Bass", ja:"ブラックバス"},
      {ko:"거친 입질과 화끈한 바늘털이로 유명한 스포츠 피쉬. (평균 36cm)", en:"Hard-hitting sport fish famous for fierce strikes. (Avg 36cm)", ja:"激しい引きで人気のスポーツフィッシュ。(平均36cm)"}],
    ["bluegill", 18, ["s5"], "normal", "day", 20, 205, 105, "small", "bluegill", ["#4c6c84","#d49844","#2e4458"],
      {ko:"블루길", en:"Bluegill", ja:"ブルーギル"},
      {ko:"둥글납작한 몸매로 낮에 떼 지어 몰려드는 녀석. (평균 20cm)", en:"Flat-bodied panfish that schools aggressively by day. (Avg 20cm)", ja:"昼間に群れで食いつく丸い体型の魚。(平均20cm)"}],
    ["mirror_carp", 19, ["s5"], "normal", "all", 48, 265, 132, "large", "mirror_carp", ["#9c7648","#e2c898","#6e4e2a"],
      {ko:"향어", en:"Mirror Carp", ja:"カガミゴイ"},
      {ko:"체고가 높고 육중한 무게감으로 낚싯대를 휘게 만든다. (평균 48cm)", en:"Deep-bodied heavy carp that bends rods hard. (Avg 48cm)", ja:"体高が高く重厚な引きを誇る大型鯉。(平均48cm)"}],
    ["swamp_eel", 22, ["s6"], "normal", "night", 52, 320, 165, "weird", "swamp_eel", ["#6e5838","#b89c68","#483820"],
      {ko:"드렁허리", en:"Asian Swamp Eel", ja:"タウナギ"},
      {ko:"수초 사이를 미끄러지듯 누비는 야행성 장어형 어종. (평균 52cm)", en:"Slippery nocturnal eel weaving through frozen weeds. (Avg 52cm)", ja:"水草の間をすり抜ける夜行性の細長い魚。(平均52cm)"}],
    ["mandarin", 24, ["s6"], "normal", "all", 35, 390, 195, "mid", "mandarin_fish", ["#b89448","#e8d490","#6c5220"],
      {ko:"쏘가리", en:"Golden Mandarin Fish", ja:"コウライケツギョ"},
      {ko:"민물의 제왕! 50cm를 넘기면 전설급 대물로 친다. (평균 35cm)", en:"King of freshwater; 50cm+ is legendary. (Avg 35cm)", ja:"淡水魚の王者。50cm超えは伝説級。(平均35cm)"}],
    ["lenok", 25, ["s6","s7"], "normal", "all", 40, 430, 215, "mid", "lenok", ["#6a7868","#d4c8b0","#445044"],
      {ko:"열목어", en:"Lenok Trout", ja:"コクチマス"},
      {ko:"찬물에서만 사는 빙하기의 유물. 붉은 반점이 은은하다. (평균 40cm)", en:"Ice-age coldwater relic speckled with subtle spots. (Avg 40cm)", ja:"冷水域にのみ生息する氷河期の生き残り。(平均40cm)"}],
    ["snow_rabbit", 24, ["s6"], "jackpot", "all", 38, 950, 280, "weird", "snow_rabbit", ["#eef4f8","#ffffff","#f4a8b8"],
      {ko:"눈토끼 (대박)", en:"Snow Rabbit (Jackpot)", ja:"雪ウサギ (大当たり)"},
      {ko:"얼음 구멍에서 갑자기 튀어나온 행운의 대박 손님! (평균 38cm)", en:"A lucky surprise jackpot popping out of the hole! (Avg 38cm)", ja:"氷穴から飛び出す幸運の大当たりゲスト！(平均38cm)"}],
    ["goby", 27, ["s7"], "normal", "day", 36, 480, 245, "mid", "goby", ["#7c6e58","#c8be9e","#4c4234"],
      {ko:"풀망둑", en:"Yellowfin Goby", ja:"ハゼクチ"},
      {ko:"차가운 기수 바닥을 지키는 큼직한 망둑어. (평균 36cm)", en:"Large cold-estuary goby with strong bursts. (Avg 36cm)", ja:"冷たい汽水域の底に潜む大型ハゼ。(平均36cm)"}],
    ["frozen_bungeo", 10, ["s1","s2","s3","s4","s5","s6","s7","s8","s9","s10","s11","s12"], "jackpot", "all", 22, 1250, 340, "weird", "frozen_bungeoppang", ["#d49844","#f2cc80","#8c5a20"],
      {ko:"얼어붙은 붕어빵 (대박)", en:"Frozen Bungeoppang (Jackpot)", ja:"凍ったたい焼き (大当たり)"},
      {ko:"누가 얼음 속에 빠뜨린 걸까? 바삭하게 언 와와표 대박! (평균 22cm)", en:"Who dropped this in the ice? Crispy frozen Wawa jackpot! (Avg 22cm)", ja:"誰が落とした？サクサクに凍ったワワ印の大当たり！(平均22cm)"}],
    ["halfbeak", 29, ["s7"], "normal", "day", 30, 520, 275, "small", "halfbeak", ["#88b8d4","#e8f6ff","#4e7c9c"],
      {ko:"학공치", en:"Japanese Halfbeak", ja:"サヨリ"},
      {ko:"바늘처럼 긴 아래턱이 특징인 은빛 고속 어종. (평균 30cm)", en:"Needle-jawed silver speedster of icy waters. (Avg 30cm)", ja:"針のように長い下顎を持つ銀色の高速魚。(平均30cm)"}],
    ["lamprey", 30, ["s7","s8"], "normal", "night", 46, 580, 310, "weird", "lamprey", ["#525868","#a2a8b8","#2e3240"],
      {ko:"칠성장어", en:"Arctic Lamprey", ja:"カワヤツメ"},
      {ko:"밤에 깊은 얼음 밑을 배회하는 기묘한 원시 어종. (평균 46cm)", en:"Ancient nocturnal jawless eel prowling deep ice. (Avg 46cm)", ja:"夜の氷下を徘徊する奇妙な原始魚。(平均46cm)"}],
    ["dace", 32, ["s8"], "normal", "day", 38, 640, 355, "mid", "dace", ["#a87c44","#e8c88c","#784e22"],
      {ko:"황어", en:"Big-scaled Redfin", ja:"ウグイ"},
      {ko:"붉은 혼인색이 번뜩이는 튼튼한 중대형 어종. (평균 38cm)", en:"Sturdy red-striped dace built for icy currents. (Avg 38cm)", ja:"赤い婚姻色が映えるたくましい魚。(平均38cm)"}],
    ["rainbow_trout", 34, ["s8"], "normal", "all", 50, 760, 410, "mid", "rainbow_trout", ["#5e8ca4","#e8d0d8","#d46888"],
      {ko:"무지개송어", en:"Rainbow Trout", ja:"ニジマス"},
      {ko:"몸 옆의 무지갯빛 띠가 찬란한 얼음 호수의 스타! (평균 50cm)", en:"Star of frozen lakes with a dazzling rainbow stripe. (Avg 50cm)", ja:"体側の虹色バンドが美しい氷湖のスター！(平均50cm)"}],
    ["sturgeon", 36, ["s8","s9"], "normal", "all", 145, 940, 490, "large", "sturgeon", ["#5a6870","#c4cdd2","#364048"],
      {ko:"철갑상어", en:"Siberian Sturgeon", ja:"チョウザメ"},
      {ko:"단단한 골판 비늘을 두른 살아 있는 화석. (평균 145cm)", en:"Armored living fossil with immense pulling power. (Avg 145cm)", ja:"硬い鱗を纏った生きた化石。(平均145cm)"}],
    ["carp", 37, ["s9"], "normal", "day", 62, 1020, 540, "large", "carp", ["#9c7c48","#e2cfa0","#6c5024"],
      {ko:"잉어", en:"Common Carp", ja:"コイ"},
      {ko:"묵직한 체급으로 릴을 거칠게 끌어내리는 호수의 터줏대감. (평균 62cm)", en:"Heavyweight lake veteran that tests your drag. (Avg 62cm)", ja:"ずっしりとした重量級でリールを鳴らす湖の主。(平均62cm)"}],
    ["snakehead", 39, ["s9"], "normal", "all", 72, 1180, 620, "large", "snakehead", ["#4c5a3c","#b8c098","#2c3822"],
      {ko:"가물치", en:"Northern Snakehead", ja:"ライギョ"},
      {ko:"1m를 넘기면 괴물로 불리는 얼음 밑 최상위 포식자. (평균 72cm)", en:"Ferocious apex ambush predator; 100cm+ is monstrous. (Avg 72cm)", ja:"1m超えは怪物級の獰猛な捕食者。(平均72cm)"}],
    ["ice_turtle", 39, ["s9"], "jackpot", "all", 55, 2200, 720, "weird", "ice_turtle", ["#4e8878","#a8e0d0","#2a584c"],
      {ko:"거북이 (대박)", en:"Frost Turtle (Jackpot)", ja:"氷ガメ (大当たり)"},
      {ko:"만년 복을 가져다준다는 빙산의 대박 거북이! (평균 55cm)", en:"A glacier jackpot turtle said to bring endless fortune! (Avg 55cm)", ja:"万年の福をもたらす氷山の大当たりガメ！(平均55cm)"}],
    ["giant_catfish", 41, ["s9","s10"], "normal", "night", 110, 1380, 710, "large", "giant_catfish", ["#3a3e38","#8e9284","#202420"],
      {ko:"대왕메기", en:"Giant Ice Catfish", ja:"オオナマズ"},
      {ko:"밤 깊은 빙산 아래에서 웅크린 거대한 괴물 메기. (평균 110cm)", en:"Colossal nocturnal catfish lurking beneath giant icebergs. (Avg 110cm)", ja:"夜の氷山下に潜む巨大な怪物ナマズ。(平均110cm)"}],
    ["sky_carp", 42, ["s10"], "normal", "day", 68, 1520, 790, "large", "sky_carp", ["#8ea0b0","#dce6ee","#546678"],
      {ko:"강준치", en:"Predatory Carp", ja:"カワヒラ"},
      {ko:"은빛 칼날처럼 수중을 가로지르는 대형 육식 잉어. (평균 68cm)", en:"Silver-blade predatory carp slicing icy canyons. (Avg 68cm)", ja:"銀の刃のように氷峡を駆ける大型肉食魚。(平均68cm)"}],
    ["seabass", 44, ["s10","s11"], "normal", "all", 78, 1750, 910, "large", "seabass", ["#6e8494","#d8e4ec","#3e5262"],
      {ko:"농어", en:"Japanese Sea Bass", ja:"スズキ"},
      {ko:"거친 빙하 협곡 물살을 거슬러 오르는 강인한 투사. (평균 78cm)", en:"Powerful fighter surging up glacial canyon currents. (Avg 78cm)", ja:"氷河峡谷の激流を遡る力強いファイター。(平均78cm)"}],
    ["arctic_char", 45, ["s10","s11"], "normal", "night", 60, 1880, 980, "mid", "arctic_char", ["#4e6c7c","#e87848","#2c4452"],
      {ko:"북극곤들매기", en:"Arctic Char", ja:"ホッキョクイワナ"},
      {ko:"극지 밤바다와 빙하 호수에서만 모습을 드러내는 진홍빛 배의 미어. (평균 60cm)", en:"Polar beauty with a glowing crimson belly under night ice. (Avg 60cm)", ja:"極地の夜に紅い腹を輝かせる美しいイワナ。(平均60cm)"}],
    ["salmon", 46, ["s10","s11"], "normal", "all", 82, 2050, 1080, "large", "salmon", ["#5a7c8c","#e49080","#38505c"],
      {ko:"연어", en:"Chum Salmon", ja:"シロザケ"},
      {ko:"거센 물결을 뚫고 올라온 묵직한 은빛 연어. (평균 82cm)", en:"Mighty silver salmon pushing through freezing waters. (Avg 82cm)", ja:"極寒の流れを遡る力強い銀鮭。(平均82cm)"}],
    ["golden_carp", 48, ["s11"], "normal", "day", 76, 2650, 1280, "large", "golden_carp", ["#e8b838","#fff0a0","#b87818"],
      {ko:"황금잉어", en:"Golden Carp", ja:"黄金ゴイ"},
      {ko:"신비의 옹달샘에서 황금빛 비늘을 뽐내는 귀한 영물. (평균 76cm)", en:"Radiant golden carp dwelling in the Mystic Spring. (Avg 76cm)", ja:"神秘の泉に棲む黄金の鱗を持つ霊魚。(平均76cm)"}],
    ["mountain_spirit", 48, ["s11"], "jackpot", "all", 120, 4800, 1650, "weird", "mountain_spirit", ["#dce8f8","#ffffff","#88b4e8"],
      {ko:"산신령 (대박)", en:"Mountain Spirit (Jackpot)", ja:"山の神様 (大当たり)"},
      {ko:"'허허, 착한 치와와로구나!' 옹달샘에서 행운을 내려 주는 대박! (평균 120cm)", en:"'Ho-ho, a brave little dog!' Mystic Spring ultimate jackpot! (Avg 120cm)", ja:"「ほっほ、健気な犬じゃのう」泉の究極大当たり！(平均120cm)"}],
    // --- 12번 심연의 얼음 동굴 전설 5종 (용 제외) ---
    ["crystal_sturgeon", 51, ["s12"], "normal", "all", 195, 3400, 1650, "large", "crystal_sturgeon", ["#7cc8e8","#e4f8ff","#428cb8"],
      {ko:"수정 철갑상어", en:"Crystal Sturgeon", ja:"クリスタルチョウザメ"},
      {ko:"얼음 수정처럼 투명한 골판을 지닌 동굴의 수호자. (평균 195cm)", en:"Cave guardian plated in crystal-clear glacial armor. (Avg 195cm)", ja:"氷晶の装甲を纏う洞窟の守護者。(平均195cm)"}],
    ["glacier_kingcrab", 53, ["s12"], "normal", "night", 130, 3900, 1900, "weird", "glacier_kingcrab", ["#c85848","#f0b898","#7c2c24"],
      {ko:"빙하 킹크랩", en:"Glacier King Crab", ja:"氷河タラバガニ"},
      {ko:"집게발 한 번에 얼음을 부수는 심연의 거대 갑각류. (평균 130cm)", en:"Colossal abyssal crab whose claws crush solid ice. (Avg 130cm)", ja:"ハサミ一撃で氷を砕く深淵の巨大蟹。(平均130cm)"}],
    ["aurora_salmon", 55, ["s12"], "normal", "all", 140, 4600, 2250, "large", "aurora_salmon", ["#68d8b8","#e0f8f0","#8868d8"],
      {ko:"오로라 대왕연어", en:"Aurora King Salmon", ja:"オーロラ大王鮭"},
      {ko:"오로라 빛이 비늘에 일렁이는 극지 최상위 대왕연어. (평균 140cm)", en:"Polar sovereign shimmering with northern lights. (Avg 140cm)", ja:"鱗にオーロラが揺らめく極地の大王鮭。(平均140cm)"}],
    ["coelacanth", 57, ["s12"], "normal", "night", 165, 5800, 2750, "large", "coelacanth", ["#38587c","#8eb4d4","#203450"],
      {ko:"고대 실러캔스", en:"Ancient Coelacanth", ja:"古代シーラカンス"},
      {ko:"수억 년의 시간을 얼음 심연에서 견뎌 온 태고의 어류. (평균 165cm)", en:"Prehistoric relic enduring eons beneath the abyssal ice. (Avg 165cm)", ja:"数億年の時を氷の深淵で生き抜いた太古の魚。(平均165cm)"}],
    ["greenland_shark", 59, ["s12"], "boss", "all", 440, 12000, 4800, "large", "greenland_shark", ["#4c5a66","#9aa8b4","#2a343c"],
      {ko:"고대 그린란드 빙하상어", en:"Ancient Greenland Glacier Shark", ja:"古代グリーンランド氷河ザメ"},
      {ko:"【최종 보스】 수백 년을 살아온 심연 얼음 동굴의 절대 지배자! (평균 440cm)", en:"[FINAL BOSS] Centuries-old apex ruler of the Abyssal Ice Cave! (Avg 440cm)", ja:"【最終ボス】数百年を生きる深淵氷洞の絶対支配者！(平均440cm)"}],

    // --- 스테이지별 진지한 희귀 12종 (맵당 1종 · ✨ 별빛 마크) ---
    ["boss_s2_gold_mirror", 13, ["s3"], "hidden", "all", 62, 420, 175, "large", "boss_s2_gold_mirror", ["#c4963a","#e8c878","#8a5a22"],
      {ko:"금빛 향어", en:"Golden Mirror Carp", ja:"金色カガミゴイ"},
      {ko:"【3번 희귀】 큰 금빛 거울비늘이 빛을 받아 번쩍이는 수초지대의 금빛 향어. (평균 62cm)", en:"[Spot 3 Rare] Golden mirror carp of the weed bed, its large golden mirror scales flashing in the light. (Avg 62cm)", ja:"【3番レア】大きな金色の鏡鱗が光を受けて輝く、水草帯の金色カガミゴイ。(平均62cm)"}],
    ["boss_s4_silver_carp", 17, ["s4"], "hidden", "all", 78, 620, 250, "large", "boss_s4_silver_carp", ["#b8bcc0","#ece6d4","#7a7e84"],
      {ko:"은빛 대두어", en:"Silver Bighead Carp", ja:"銀色ハクレン"},
      {ko:"【4번 희귀】 넓은 은빛 몸으로 저수지 깊은 물을 가르는 희귀 대두어. (평균 78cm)", en:"[Spot 4 Rare] Rare silver bighead carp cutting through deep reservoir waters. (Avg 78cm)", ja:"【4番レア】広い銀色の体で貯水池の深い水を裂く希少ハクレン。(平均78cm)"}],
    ["boss_s6_rock_catfish", 27, ["s6"], "hidden", "all", 96, 1280, 520, "large", "boss_s6_rock_catfish", ["#7d8288","#b8bcc2","#4a4e54"],
      {ko:"바위메기", en:"Rock Catfish", ja:"イワナマズ"},
      {ko:"【6번 희귀】 돌빛 회색 몸에 바위 같은 얼룩 무늬를 두르고 북쪽 바위 계곡 바닥에 숨는 돌빛 얼룩 바위메기. (평균 96cm)", en:"[Spot 6 Rare] Stone-mottled rock catfish with a stone-gray body and rocky patches, hiding on the Northern Rocky Valley floor. (Avg 96cm)", ja:"【6番レア】石のような灰色の体に岩模様のまだらをまとい、北の岩渓谷の底に潜むイワナマズ。(平均96cm)"}],
    ["boss_s8_mandarin", 37, ["s8"], "hidden", "all", 72, 2450, 1020, "large", "boss_s8_mandarin", ["#e8eef2","#f8f8f6","#8ea0b0"],
      {ko:"백사 쏘가리", en:"White-Serpent Mandarin", ja:"白蛇ケツギョ"},
      {ko:"【8번 희귀】 순백의 몸에 옅은 회청색 줄무늬를 두른 신비로운 환상 쏘가리. (평균 72cm)", en:"[Spot 8 Rare] A mysterious phantom mandarin with a pure white body and pale gray-blue bands. (Avg 72cm)", ja:"【8番レア】純白の体に淡い灰青色の縞をまとった神秘的な幻のケツギョ。(平均72cm)"}],
    ["boss_s10_glacier_char", 47, ["s10"], "normal", "all", 88, 2600, 1200, "large", "boss_s10_glacier_char", ["#5a7c98","#e07038","#d06030"],
      {ko:"빙하 곤들매기", en:"Glacier Char", ja:"氷河イワナ"},
      {ko:"빙하 협곡의 보스. 푸른 등과 주황 지느러미가 얼음빛 물에서 드러난다. (평균 88cm)", en:"Boss of the Glacier Canyon. A blue back and orange fins show in icy water. (Avg 88cm)", ja:"氷河峡谷のボス。青い背と橙色のひれが氷の水に浮かぶ。(平均88cm)"}],
    ["h_white_smelt", 5, ["s1"], "hidden", "all", 16, 180, 75, "small", "h_white_smelt", ["#e8f6ff","#ffffff","#98d4f0"],
      {ko:"백빙어", en:"Albino Ice Smelt", ja:"白ワカサギ"},
      {ko:"【1번 희귀】 눈처럼 순백으로 빛나는 희귀 빙어. (평균 16cm)", en:"[Spot 1 Rare] Pure snow-white rare smelt. (Avg 16cm)", ja:"【1番レア】雪のように純白に輝く希少ワカサギ。(平均16cm)"}],
    ["h_gold_minnow", 9, ["s2"], "hidden", "day", 18, 280, 115, "small", "h_gold_minnow", ["#f2c848","#fff4b0","#c88c18"],
      {ko:"황금 피래미", en:"Golden Pale Chub", ja:"黄金オイカワ"},
      {ko:"【2번 희귀】 햇살을 머금은 듯 황금빛으로 반짝이는 피래미. (평균 18cm)", en:"[Spot 2 Rare] Sun-kissed golden chub. (Avg 18cm)", ja:"【2番レア】陽光を纏う黄金のオイカワ。(平均18cm)"}],
    ["h_silk_carp", 8, ["s2"], "normal", "all", 32, 180, 80, "mid", "h_silk_carp", ["#e85848","#fff4e8","#d89838"],
      {ko:"비단 붕어", en:"Brocade Crucian", ja:"錦ブナ"},
      {ko:"햇살 호수가의 보스. 홍백 비단 무늬를 두르고 호숫가를 지키는 비단 붕어. (평균 32cm)", en:"Boss of the Sunlit Lakeshore. A brocade crucian guarding the shore in crimson-and-white patterns. (Avg 32cm)", ja:"日差し湖畔のボス。紅白の錦模様をまとい、湖畔を守る錦ブナ。(平均32cm)"}],
    ["h_gold_perch", 17, ["s4"], "normal", "all", 24, 420, 180, "mid", "h_gold_perch", ["#b8242e","#f0585e","#5e1018"],
      {ko:"붉은 꺽지", en:"Crimson Perch", ja:"紅オヤニラミ"},
      {ko:"저수지 중앙의 보스. 진홍빛 몸에 어두운 붉은 줄무늬를 두르고 바위틈 깊은 곳을 지키는 붉은 꺽지. (평균 24cm)", en:"Boss of the Reservoir Center. A crimson perch with dark red bands guarding the deep rock crevices. (Avg 24cm)", ja:"貯水池中央のボス。深紅の体に暗い赤の縞をまとい、岩の裂け目の奥を守る紅オヤニラミ。(平均24cm)"}],
    ["h_crimson_salmon", 22, ["s5"], "hidden", "all", 34, 880, 360, "mid", "h_crimson_salmon", ["#d83848","#ffd0d4","#901828"],
      {ko:"붉은 산천어", en:"Crimson Cherry Salmon", ja:"紅ヤマメ"},
      {ko:"【5번 희귀】 단풍처럼 붉게 타오르는 절벽 아래 환상어. (평균 34cm)", en:"[Spot 5 Rare] Autumn-crimson phantom cherry salmon. (Avg 34cm)", ja:"【5番レア】紅葉のように紅く燃える幻のヤマメ。(平均34cm)"}],
    ["h_white_snakehead", 25, ["s6"], "normal", "all", 86, 1100, 360, "large", "h_white_snakehead", ["#dce6e8","#ffffff","#98b0b8"],
      {ko:"백사 가물치", en:"White-Serpent Snakehead", ja:"白蛇ライギョ"},
      {ko:"북쪽 바위 계곡의 보스. 순백의 몸으로 고드름 협곡의 깊은 물을 가르는 백사 가물치. (평균 86cm)", en:"Boss of the Northern Rocky Valley. A white-serpent snakehead whose pure white body cuts through the deep water of the icicle gorge. (Avg 86cm)", ja:"北の岩渓谷のボス。純白の体でつららの渓谷の深い水を裂く白蛇ライギョ。(平均86cm)"}],
    ["h_gold_mandarin", 32, ["s7"], "hidden", "all", 48, 1850, 760, "mid", "golden_mandarin", ["#f8c838","#fff8b8","#c88010"],
      {ko:"황금 쏘가리", en:"Golden Mandarin", ja:"黄金ケツギョ"},
      {ko:"【7번 희귀】 전설로만 전해지던 황금빛 민물의 황제! (평균 48cm)", en:"[Spot 7 Rare] Mythic golden emperor of freshwater! (Avg 48cm)", ja:"【7番レア】伝説にのみ語られる黄金の淡水皇帝！(平均48cm)"}],
    ["h_blue_trout", 33, ["s8"], "normal", "all", 62, 1600, 620, "large", "h_blue_trout", ["#4498e8","#c8ecff","#1c58a8"],
      {ko:"푸른 무지개송어", en:"Sapphire Rainbow Trout", ja:"蒼のニジマス"},
      {ko:"산맥 강 하류의 보스. 빙하빛 사파이어 비늘로 하류의 거센 물살을 가르는 푸른 무지개송어. (평균 62cm)", en:"Boss of the Mountain River Lower. A sapphire rainbow trout cutting through the strong lower-river currents with glacial-blue scales. (Avg 62cm)", ja:"山脈川・下流のボス。氷河の蒼いサファイア鱗で下流の速い流れを裂く蒼のニジマス。(平均62cm)"}],
    ["h_silver_emperor", 42, ["s9"], "hidden", "day", 92, 3200, 1380, "large", "h_silver_emperor", ["#c8d8e8","#ffffff","#7890a8"],
      {ko:"은빛 황제잉어", en:"Silver Emperor Carp", ja:"銀帝ゴイ"},
      {ko:"【9번 희귀】 거대 빙산 아래 군림하는 백은의 황제. (평균 92cm)", en:"[Spot 9 Rare] Platinum-silver emperor beneath the iceberg. (Avg 92cm)", ja:"【9番レア】巨大氷山の下に君臨する白銀の皇帝。(平均92cm)"}],
    ["h_eternal_lenok", 47, ["s10"], "hidden", "night", 68, 4200, 1850, "large", "h_eternal_lenok", ["#78c8b8","#e4fff8","#387c70"],
      {ko:"만년 열목어", en:"Millennial Lenok", ja:"万年コクチマス"},
      {ko:"【10번 희귀】 만년 빙하 협곡을 지켜온 영롱한 비취빛 열목어. (평균 68cm)", en:"[Spot 10 Rare] Jade-gleaming ancient lenok of the canyon. (Avg 68cm)", ja:"【10番レア】万年氷河を守り続ける翡翠色の霊魚。(平均68cm)"}],
    ["h_century_sturgeon", 51, ["s11"], "hidden", "all", 230, 5600, 2450, "large", "h_century_sturgeon", ["#a8b8c8","#eef4fa","#5a6c80"],
      {ko:"백년 대왕철갑상어", en:"Centennial Giant Sturgeon", ja:"百年大王チョウザメ"},
      {ko:"【11번 희귀】 백 년 넘게 옹달샘 심층을 지켜 온 거대 영물. (평균 230cm)", en:"[Spot 11 Rare] Century-old titan guarding the Mystic Spring. (Avg 230cm)", ja:"【11番レア】百年以上泉の深層を守る巨大霊魚。(平均230cm)"}],
    ["h_colossal_squid", 52, ["s11"], "normal", "all", 780, 7200, 3000, "weird", "h_colossal_squid", ["#a83058","#f8b8c8","#581430"],
      {ko:"심연의 대왕오징어", en:"Abyssal Colossal Squid", ja:"深淵のダイオウイカ"},
      {ko:"눈보라 호수의 보스. 오로라와 눈보라 아래 깊은 물에서 거대한 다리로 얼음 밑을 휘젓는 심연의 괴수! (평균 780cm)", en:"Boss of Blizzard Lake. An abyssal monster whose giant arms churn the deep water beneath the aurora and blizzard ice! (Avg 780cm)", ja:"吹雪の湖のボス。オーロラと吹雪の下の深い水で、巨大な腕を振るう深淵の怪獣！(平均780cm)"}]
  ];

  const LIST = RAW.map(r => ({
    id: r[0], lv: r[1], spots: r[2], type: r[3], time: r[4],
    avgCm: r[5], baseGold: r[6], baseExp: r[7], sil: r[8],
    spriteKey: r[9], palette: r[10], name: r[11], desc: r[12]
  }));

  const BY_ID = Object.fromEntries(LIST.map(f => [f.id, f]));

  // 3단계 크기 & 은관/금관 계산 (52종 전원 — 보스·희귀 포함!)
  function rollSizeAndCrown(fish, bonusCrownRate = 0) {
    const B = window.ICE_BALANCE.CROWN;
    const r = Math.random();
    const goldRate = B.GOLD_CHANCE + bonusCrownRate * 0.35;
    const silverRate = B.SILVER_CHANCE + bonusCrownRate;
    let crown = 'none';
    let mult = 1.0;
    if (r < goldRate) {
      crown = 'gold';
      mult = B.GOLD_MIN + Math.random() * (B.GOLD_MAX - B.GOLD_MIN);
    } else if (r < goldRate + silverRate) {
      crown = 'silver';
      mult = B.SILVER_MIN + Math.random() * (B.SILVER_MAX - B.SILVER_MIN);
    } else {
      mult = B.NORMAL_MIN + Math.random() * (B.NORMAL_MAX - B.NORMAL_MIN);
    }
    const cm = Math.max(5, Math.round(fish.avgCm * mult * 10) / 10);
    const valMult = crown === 'gold' ? B.GOLD_VALUE_MULT : crown === 'silver' ? B.SILVER_VALUE_MULT : (0.85 + mult * 0.15);
    const expMult = crown === 'gold' ? B.GOLD_EXP_MULT : crown === 'silver' ? B.SILVER_EXP_MULT : 1.0;
    return {
      cm,
      crown,
      gold: Math.round(fish.baseGold * valMult),
      exp: Math.round(fish.baseExp * expMult)
    };
  }

  const STAGE_BOSSES = {
    s2: "h_silk_carp",
    s4: "h_gold_perch",
    s6: "h_white_snakehead",
    s8: "h_blue_trout",
    s10: "boss_s10_glacier_char",
    s11: "h_colossal_squid",
    s12: "greenland_shark"
  };
  for (const [stId, fid] of Object.entries(STAGE_BOSSES)) {
    if (BY_ID[fid]) BY_ID[fid].bossStage = stId;
  }
  return { LIST, BY_ID, STAGE_BOSSES, rollSizeAndCrown };
})();
