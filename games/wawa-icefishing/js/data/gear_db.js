/* ==========================================================================
   《와와의 얼음낚시》 장비·공구·텐트(6단계)·아이스박스·미끼·집어제·음식·보온품 DB (v0.2)
   ========================================================================== */
window.ICE_GEAR_DB = {
  // 8단계 얼음 깨기 공구 (T1 포크 무료 지급 -> T8 빙하 브레이커)
  TOOLS: [
    { id:"t1", tier:1, atk:5,  dur:15, price:0,     repairCost:0,   name:{ko:"포크", en:"Fork", ja:"フォーク"}, desc:{ko:"곰아저씨가 놀리며 던져 준 첫 공구. 부러지면 무료 재지급!", en:"Starter fork tossed by Bear. Free replacement if snapped!", ja:"クマおじさんがくれた最初の工具。折れても無料支給！"} },
    { id:"t2", tier:2, atk:10, dur:24, price:350,   repairCost:60,  name:{ko:"모종삽", en:"Trowel", ja:"移植ごて"}, desc:{ko:"초반 호수가·저수지 얼음을 깔끔하게 파쇄.", en:"Cleanly breaks early lakeshore and reservoir ice.", ja:"序盤の湖畔・貯水池の氷をサクサク砕く。"} },
    { id:"t3", tier:3, atk:16, dur:34, price:1100,  repairCost:160, name:{ko:"강철 끌", en:"Steel Chisel", ja:"鋼鉄ノミ"}, desc:{ko:"중반 바위틈·동쪽 절벽 진입용 강철 끌.", en:"Steel chisel for mid-game rock and cliff spots.", ja:"中盤の岩場・絶壁エリア向けの鋼鉄ノミ。"} },
    { id:"t4", tier:4, atk:22, dur:44, price:2600,  repairCost:350, name:{ko:"곡괭이", en:"Pickaxe", ja:"つるはし"}, desc:{ko:"수초지대~서쪽 칼바람 빙벽 주력 곡괭이.", en:"Sturdy pickaxe for weed beds and the west gale icewall.", ja:"水草帯〜西の氷壁の主力つるはし。"} },
    { id:"t5", tier:5, atk:29, dur:56, price:5500,  repairCost:700, name:{ko:"수동 얼음오거", en:"Hand Ice Auger", ja:"手動アイスオーガー"}, desc:{ko:"갈대밭~거대 빙산을 안정적으로 뚫는 나선형 오거.", en:"Spiral hand auger for blizzard reeds and icebergs.", ja:"吹雪の葦原〜巨大氷山を安定貫通。"} },
    { id:"t6", tier:6, atk:37, dur:70, price:12000, repairCost:1400,name:{ko:"전동 얼음 오거", en:"Electric Ice Auger", ja:"電動アイスオーガー"}, desc:{ko:"빙하 협곡·신비의 옹달샘을 쾌속 관통!", en:"Motorized drill tearing through canyon & spring ice.", ja:"氷河峡谷・神秘の泉を高速貫通！"} },
    { id:"t7", tier:7, atk:46, dur:85, price:25000, repairCost:2800,name:{ko:"레이저 커터", en:"Laser Ice Cutter", ja:"レーザーカッター"}, desc:{ko:"200mm 얼음 동굴 입문용 고출력 열선 커터.", en:"High-output thermal cutter for entering the 200mm Abyss Cave.", ja:"200mm氷洞窟に挑む高出力カッター。"} },
    { id:"t8", tier:8, atk:58, dur:100,price:55000, repairCost:5000,name:{ko:"빙하 브레이커", en:"Glacier Breaker", ja:"氷河ブレイカー"}, desc:{ko:"최종 공구! 200mm 얼음 동굴도 호쾌하게 쪼개 버린다.", en:"Ultimate tool! Shatters 200mm abyssal ice with ease.", ja:"最終工具！200mm氷洞窟も豪快に粉砕。"} }
  ],

  // 8단계 낚싯대 (v0.3.7 개편) — 역할: 내구도(버티는 힘) / 레벨. 부하(텐션) 100이면 낚싯대가 버티지 못하고 내구도 감소, 0이면 부러짐
  // 순서: 대나무 → 유리섬유 → 카본 → 티타늄 → 미스릴 → 다이아 → 빙정 → 오로라
  RODS: [
    { id:"r1", tier:1, reqLv:1,  power:1.00, dur:30,  price:0,     repairCost:0,   name:{ko:"대나무 낚싯대", en:"Bamboo Rod", ja:"竹の釣竿"} },
    { id:"r2", tier:2, reqLv:5,  power:1.15, dur:42,  price:600,   repairCost:80,  name:{ko:"유리섬유 낚싯대", en:"Fiberglass Rod", ja:"グラスロッド"} },
    { id:"r3", tier:3, reqLv:10, power:1.32, dur:56,  price:1600,  repairCost:180, name:{ko:"카본 낚싯대", en:"Carbon Rod", ja:"カーボンロッド"} },
    { id:"r4", tier:4, reqLv:16, power:1.52, dur:72,  price:3600,  repairCost:380, name:{ko:"티타늄 낚싯대", en:"Titanium Rod", ja:"チタンロッド"} },
    { id:"r5", tier:5, reqLv:22, power:1.75, dur:90,  price:7500,  repairCost:750, name:{ko:"미스릴 낚싯대", en:"Mythril Rod", ja:"ミスリルロッド"} },
    { id:"r6", tier:6, reqLv:28, power:2.00, dur:110, price:14000, repairCost:1400,name:{ko:"다이아 낚싯대", en:"Diamond Rod", ja:"ダイヤロッド"} },
    { id:"r7", tier:7, reqLv:35, power:2.28, dur:132, price:24000, repairCost:2400,name:{ko:"빙정 낚싯대", en:"Ice Crystal Rod", ja:"氷晶ロッド"} },
    { id:"r8", tier:8, reqLv:42, power:2.60, dur:156, price:40000, repairCost:4000,name:{ko:"오로라 낚싯대", en:"Aurora Rod", ja:"オーロラロッド"} }
  ],

  // 8단계 릴 (v0.3.7 개편: 기존 낚싯줄 5종을 대체) — 역할: 인장강도. 릴을 감을 때 낚싯대 부하(텐션) 상승을 억제
  REELS: [
    { id:"rl1", tier:1, reqLv:1,  tensile:1.00, price:0,     name:{ko:"대나무 릴", en:"Bamboo Reel", ja:"竹リール"} },
    { id:"rl2", tier:2, reqLv:5,  tensile:1.16, price:450,   name:{ko:"유리섬유 릴", en:"Fiberglass Reel", ja:"グラスリール"} },
    { id:"rl3", tier:3, reqLv:10, tensile:1.34, price:1300,  name:{ko:"카본 릴", en:"Carbon Reel", ja:"カーボンリール"} },
    { id:"rl4", tier:4, reqLv:16, tensile:1.55, price:3000,  name:{ko:"티타늄 릴", en:"Titanium Reel", ja:"チタンリール"} },
    { id:"rl5", tier:5, reqLv:22, tensile:1.78, price:6200,  name:{ko:"미스릴 릴", en:"Mythril Reel", ja:"ミスリルリール"} },
    { id:"rl6", tier:6, reqLv:28, tensile:2.04, price:11500, name:{ko:"다이아 릴", en:"Diamond Reel", ja:"ダイヤリール"} },
    { id:"rl7", tier:7, reqLv:35, tensile:2.32, price:20000, name:{ko:"빙정 릴", en:"Ice Crystal Reel", ja:"氷晶リール"} },
    { id:"rl8", tier:8, reqLv:42, tensile:2.64, price:34000, name:{ko:"오로라 릴", en:"Aurora Reel", ja:"オーロラリール"} }
  ],

  // 6단계 텐트 베이스캠프 (너구리 대장장이 업그레이드: 골드 + 2/4/6/8/10 스테이지 보스 증표)
  TENTS: [
    { id:"tn1", tier:1, spots:"1~2",   price:0,     reqToken:null,  name:{ko:"낡은 천막", en:"Worn Tarp Tent", ja:"ボロ天幕"} },
    { id:"tn2", tier:2, spots:"3~4",   price:240,   reqToken:"s2",  name:{ko:"방풍 텐트", en:"Windproof Tent", ja:"防風テント"} },
    { id:"tn3", tier:3, spots:"5~6",   price:840,   reqToken:"s4",  name:{ko:"단열 돔 텐트", en:"Insulated Dome Tent", ja:"断熱ドームテント"} },
    { id:"tn4", tier:4, spots:"7~8",   price:2200,  reqToken:"s6",  name:{ko:"단단한 이글루", en:"Sturdy Igloo", ja:"頑丈イグルー"} },
    { id:"tn5", tier:5, spots:"9~10",  price:5200,  reqToken:"s8",  name:{ko:"호화 극지 쉼터", en:"Luxury Polar Lodge", ja:"豪華極地ロッジ"} },
    { id:"tn6", tier:6, spots:"11~12", price:11600, reqToken:"s10", name:{ko:"빙하 요새 베이스캠프", en:"Glacier Fortress Basecamp", ja:"氷河要塞ベースキャンプ"} }
  ],

  // 6단계 지역별 옆 화로 (야외 보온은 텐트가 아니라 그 지역 옆 화로가 담당 · T5~T6 외형은 미확정이라 T4 난로 유지)
  SIDE_BRAZIERS: [
    { tier:1, warmthCut:0.00, visualKey:null,        name:{ko:"화로 없음", en:"No Brazier", ja:"火鉢なし"} },
    { tier:2, warmthCut:0.20, visualKey:"warmth_t2", name:{ko:"돌판 모닥불", en:"Stone-Base Campfire", ja:"石板焚き火"} },
    { tier:3, warmthCut:0.36, visualKey:"warmth_t3", name:{ko:"돌판 드럼통 모닥불", en:"Stone-Base Oil-Drum Fire", ja:"石板ドラム缶焚き火"} },
    { tier:4, warmthCut:0.52, visualKey:"warmth_t4", name:{ko:"돌판 난로", en:"Stone-Base Stove Heater", ja:"石板ストーブ"} },
    { tier:5, warmthCut:0.68, visualKey:"warmth_t4", name:{ko:"돌판 난로 (T5)", en:"Stone-Base Stove (T5)", ja:"石板ストーブ (T5)"} },
    { tier:6, warmthCut:0.82, visualKey:"warmth_t4", name:{ko:"돌판 난로 (T6)", en:"Stone-Base Stove (T6)", ja:"石板ストーブ (T6)"} }
  ],

  // 5단계 아이스박스 (보관 칸수 확장)
  ICEBOXES: [
    { id:"ib1", tier:1, cap:8,  price:0,     name:{ko:"낡은 양동이", en:"Old Bucket", ja:"ボロバケツ"} },
    { id:"ib2", tier:2, cap:16, price:600,   name:{ko:"스티로폼 박스", en:"Foam Cooler", ja:"発泡スチロール箱"} },
    { id:"ib3", tier:3, cap:28, price:2400,  name:{ko:"하드 아이스박스", en:"Hard Ice Box", ja:"ハードクーラー"} },
    { id:"ib4", tier:4, cap:45, price:7800,  name:{ko:"대형 쿨러", en:"Large Expedition Cooler", ja:"大型クーラー"} },
    { id:"ib5", tier:5, cap:70, price:22000, name:{ko:"극지 원정용 빙하 아이스박스", en:"Polar Glacier Ice Box", ja:"極地遠征・氷河クーラー"} }
  ],

  // 미끼 (입질 보너스 + 대물/희귀 확률)
  BAITS: [
    { id:"b1", price:20,  pack:1, biteBonus:0.05, rareBonus:0.00, name:{ko:"구더기", en:"Maggots", ja:"ウジ"} },
    { id:"b2", price:65,  pack:1, biteBonus:0.15, rareBonus:0.04, name:{ko:"지렁이", en:"Earthworms", ja:"ミミズ"} },
    { id:"b3", price:180, pack:1, biteBonus:0.25, rareBonus:0.10, name:{ko:"민물새우", en:"Freshwater Shrimp", ja:"川エビ"} },
    { id:"b4", price:450, pack:1, biteBonus:0.35, rareBonus:0.18, name:{ko:"특제빙어", en:"Special Smelt", ja:"特製ワカサギ"} },
    { id:"b5", price:1100,pack:1, biteBonus:0.45, rareBonus:0.30, name:{ko:"특제 크릴 미끼", en:"Special Krill Bait", ja:"特製オキアミ"} },
    { id:"b6", price:2200,pack:1, biteBonus:0.55, rareBonus:0.40, name:{ko:"극지 발광미끼", en:"Polar Glow Bait", ja:"極地発光エサ"} }
  ],

  // 시간제 집어제 (밑밥 2~4분: 출현/입질 빈도 UP)
  GROUNDBAITS: [
    { id:"gb1", price:120, durSec:120, biteMult:1.35, rareBonus:0.05, name:{ko:"옥수수 밑밥 (2분)", en:"Corn Chum (2m)", ja:"コーン撒き餌 (2分)"} },
    { id:"gb2", price:380, durSec:180, biteMult:1.60, rareBonus:0.12, name:{ko:"크릴 집어제 (3분)", en:"Krill Groundbait (3m)", ja:"オキアミ集魚剤 (3分)"} },
    { id:"gb3", price:950, durSec:240, biteMult:1.95, rareBonus:0.24, name:{ko:"극지 특제 집어제 (4분)", en:"Polar Special Chum (4m)", ja:"極地特製集魚剤 (4分)"} }
  ],

  // 음식 (포만감 + 체력 회복)
  FOODS: [
    { id:"f1", price:40,  full:35, hp:15, name:{ko:"사각김밥", en:"Triangle Kimbap", ja:"おにぎり"} },
    { id:"f2", price:110, full:60, hp:30, name:{ko:"뜨끈한 컵라면", en:"Hot Cup Ramen", ja:"熱々カップ麺"} },
    { id:"f3", price:280, full:85, hp:55, name:{ko:"와와표 붕어빵 세트", en:"Wawa's Bungeoppang Set", ja:"ワワのたい焼きセット"} },
    { id:"f4", price:650, full:100,hp:100,name:{ko:"특제 매운탕 정식", en:"Spicy Fish Stew Feast", ja:"特製メウンタン定食"} }
  ],

  // 시간제 보온품 (즉시 체온 + 추위 감소 버프)
  WARMTH: [
    { id:"w1", price:50,   temp:35,  durSec:120, coldCut:0.35, rareBonus:0,    name:{ko:"잔가지 장작", en:"Twig Firewood", ja:"小枝の薪"} },
    { id:"w2", price:160,  temp:55,  durSec:180, coldCut:0.55, rareBonus:0,    name:{ko:"마른 장작", en:"Dry Firewood", ja:"乾いた薪"} },
    { id:"w3", price:420,  temp:75,  durSec:240, coldCut:0.72, rareBonus:0,    name:{ko:"참나무 장작", en:"Oak Firewood", ja:"ナラの薪"} },
    { id:"w4", price:1050, temp:100, durSec:300, coldCut:0.88, rareBonus:0.20, name:{ko:"행운의 장작", en:"Lucky Firewood", ja:"幸運の薪"} },
    { id:"w5", price:2200, temp:120, durSec:360, coldCut:0.95, rareBonus:0.40, name:{ko:"황금 행운 장작", en:"Golden Lucky Firewood", ja:"黄金の幸運の薪"} }
  ]
};
