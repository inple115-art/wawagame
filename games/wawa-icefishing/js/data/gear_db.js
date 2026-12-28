/* ==========================================================================
   《와와의 얼음낚시》 장비·공구·텐트(6단계, 아이스박스 연동)·미끼·주먹밥·화로대 요리 DB (개편)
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

  // 6단계 텐트 베이스캠프 (개편: 휴식 5분 체온 유지 버프의 방한 경감 + 아이스박스 용량 연동)
  // 가격·보스 증표 해금은 현행 유지. buffCut = 5분 버프 중 체온 감소 경감률, boxCap = 아이스박스 칸수
  TENTS: [
    { id:"tn1", tier:1, spots:"1~2",   price:0,     reqToken:null,  boxCap:5,  buffCut:0.00, name:{ko:"간이 천막", en:"Simple Tarp Shelter", ja:"簡易テント"} },
    { id:"tn2", tier:2, spots:"3~4",   price:240,   reqToken:"s2",  boxCap:10, buffCut:0.15, name:{ko:"튼튼한 천막", en:"Sturdy Tarp Tent", ja:"丈夫なテント"} },
    { id:"tn3", tier:3, spots:"5~6",   price:840,   reqToken:"s4",  boxCap:15, buffCut:0.30, name:{ko:"빙상 텐트", en:"Icefield Tent", ja:"氷上テント"} },
    { id:"tn4", tier:4, spots:"7~8",   price:2200,  reqToken:"s6",  boxCap:20, buffCut:0.45, name:{ko:"튼튼한 빙상 텐트", en:"Sturdy Icefield Tent", ja:"丈夫な氷上テント"} },
    { id:"tn5", tier:5, spots:"9~10",  price:5200,  reqToken:"s8",  boxCap:25, buffCut:0.58, name:{ko:"단열 돔 텐트", en:"Insulated Dome Tent", ja:"断熱ドームテント"} },
    { id:"tn6", tier:6, spots:"11~12", price:11600, reqToken:"s10", boxCap:30, buffCut:0.72, name:{ko:"극지 단열 돔 텐트", en:"Polar Insulated Dome Tent", ja:"極地断熱ドームテント"} }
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

  // 상점 간편음식: 주먹밥 (허기 +20%, 소화 60초) · 육포 (허기 +10%, 소화 30초, 가격 1/2). 체온 회복 없음.
  FOODS: [
    { id:"f1", price:40, full:20, digestSec:60, name:{ko:"주먹밥", en:"Rice Ball", ja:"おにぎり"} },
    { id:"jk1", price:20, full:10, digestSec:30, name:{ko:"육포", en:"Jerky", ja:"ジャーキー"} }
  ],

  // 화로대 즉석 요리 (T2부터 해금, 아이스박스 물고기 사용, 소화 쿨타임 120초). 체온 회복 없음.
  // T2~T3 꼬치구이: 물고기 1마리, 허기 +50% / T4~T6 스프: 물고기 3마리, 허기 +100%
  COOKING: {
    SKEWER: { minTent:2, maxTent:3, fish:1, full:50, digestSec:120 },
    SOUP:   { minTent:4, maxTent:6, fish:3, full:100, digestSec:120 }
  }
};
