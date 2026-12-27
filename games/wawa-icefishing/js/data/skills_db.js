/* ==========================================================================
   《와와의 얼음낚시》 3계통 스킬 트리 (v0.2: 생존 / 낚시 / 행운, 액티브 3종 1회 투자)
   - 패시브 1/5만 찍어도 다음 노드·액티브로 통과 가능 (1/5 pass-through)
   - 액티브 3종(강타 브레이크, 텐션 릴리즈, 황금빛 대박)은 1회만 투자
   ========================================================================== */
window.ICE_SKILLS_DB = [
  // Branch 1: 생존 (16 SP)
  { id:"sk_ice_pow", branch:1, kind:"passive", maxLv:5, req:null, icon:"pick",
    name:{ko:"얼음 파워", en:"Ice Power", ja:"氷砕パワー"},
    desc:{ko:"공구 ATK +1~+6 · 노란 크리 구간 +4%~+20%", en:"Tool ATK +1~+6 · Crit zone +4%~+20%", ja:"工具ATK +1~+6 · 黄色クリ幅 +4%~+20%"},
    vals:[{atk:1,crit:0.04},{atk:2,crit:0.08},{atk:3,crit:0.12},{atk:4,crit:0.16},{atk:6,crit:0.20}] },
  { id:"sk_vital", branch:1, kind:"passive", maxLv:5, req:"sk_ice_pow", icon:"heart",
    name:{ko:"단단한 체력", en:"Sturdy Vigor", ja:"タフネス"},
    desc:{ko:"최대 체력 +15~+90 · 포만감 감소 -6%~-30%", en:"Max HP +15~+90 · Hunger drain -6%~-30%", ja:"最大体力 +15~+90 · 満腹減少 -6%~-30%"},
    vals:[{hp:15,hung:0.06},{hp:30,hung:0.12},{hp:45,hung:0.18},{hp:65,hung:0.24},{hp:90,hung:0.30}] },
  { id:"sk_smash", branch:1, kind:"active", maxLv:1, req:"sk_vital", fatCost:12, cdSec:15, useIn:"ice", icon:"bolt",
    name:{ko:"★ 강타 브레이크", en:"★ Power Break", ja:"★ 強打ブレイク"},
    desc:{ko:"다음 1타 현재 공구 데미지 1.5배 확정 크리 + 내구도 소모 0", en:"Next strike deals 1.5x current tool damage crit, 0 DUR cost", ja:"次の1撃が現在工具の1.5倍確定クリ + 耐久消費0"},
    vals:[{mult:1.5}] },
  { id:"sk_cold", branch:1, kind:"passive", maxLv:5, req:"sk_vital", icon:"flame",
    name:{ko:"추위 버티기", en:"Frost Endurance", ja:"耐寒の心得"},
    desc:{ko:"체온 감소 -8%~-38% · 보온품 지속 +10%~+50%", en:"Temp drain -8%~-38% · Warmth duration +10%~+50%", ja:"体温減少 -8%~-38% · 防寒持続 +10%~+50%"},
    vals:[{cold:0.08,warm:0.10},{cold:0.15,warm:0.20},{cold:0.22,warm:0.30},{cold:0.30,warm:0.40},{cold:0.38,warm:0.50}] },

  // Branch 2: 낚시 (16 SP)
  { id:"sk_reel", branch:2, kind:"passive", maxLv:5, req:null, icon:"reel",
    name:{ko:"릴 감기 힘", en:"Reel Torque", ja:"リール巻力"},
    desc:{ko:"감기 속도 +8%~+45% · 그로기 감기 +10%~+50%", en:"Reel speed +8%~+45% · Groggy pull +10%~+50%", ja:"巻き速度 +8%~+45% · グロッキー時 +10%~+50%"},
    vals:[{pull:0.08,grog:0.10},{pull:0.16,grog:0.20},{pull:0.24,grog:0.30},{pull:0.33,grog:0.40},{pull:0.45,grog:0.50}] },
  { id:"sk_tension", branch:2, kind:"passive", maxLv:5, req:"sk_reel", icon:"shield",
    name:{ko:"텐션 안정", en:"Steady Tension", ja:"テンション安定"},
    desc:{ko:"텐션 상승 -6%~-32% · 화난 버티기 페널티 -15%~-55%", en:"Tension rise -6%~-32% · Angry brace penalty -15%~-55%", ja:"張力上昇 -6%~-32% · 怒りペナルティ -15%~-55%"},
    vals:[{ten:0.06,ang:0.15},{ten:0.12,ang:0.25},{ten:0.18,ang:0.35},{ten:0.25,ang:0.45},{ten:0.32,ang:0.55}] },
  { id:"sk_release", branch:2, kind:"active", maxLv:1, req:"sk_tension", fatCost:10, cdSec:20, useIn:"fight", icon:"cool",
    name:{ko:"★ 텐션 릴리즈", en:"★ Tension Release", ja:"★ 張力リリース"},
    desc:{ko:"즉시 텐션 -55% + 2.5초간 텐션 상승 정지", en:"Instant tension -55% + 2.5s tension freeze", ja:"即時張力-55% + 2.5秒間上昇停止"},
    vals:[{drop:55,freeze:2.5}] },
  { id:"sk_counter", branch:2, kind:"passive", maxLv:5, req:"sk_tension", icon:"counter",
    name:{ko:"반격 달인", en:"Counter Master", ja:"カウンター達人"},
    desc:{ko:"좌/우 반격 유예 +0.06~+0.30초 · 그로기 +0.15~+0.75초", en:"Counter window +0.06~+0.30s · Groggy +0.15~+0.75s", ja:"反撃猶予 +0.06~+0.30秒 · グロッキー +0.15~+0.75秒"},
    vals:[{win:0.06,gdur:0.15},{win:0.12,gdur:0.30},{win:0.18,gdur:0.45},{win:0.24,gdur:0.60},{win:0.30,gdur:0.75}] },

  // Branch 3: 행운 (16 SP)
  { id:"sk_gold", branch:3, kind:"passive", maxLv:5, req:null, icon:"coin",
    name:{ko:"황금 손", en:"Golden Touch", ja:"黄金の手"},
    desc:{ko:"어종 판매가 +6%~+35% · 상점 소모품 -4%~-20%", en:"Fish sell price +6%~+35% · Consumables -4%~-20%", ja:"魚売値 +6%~+35% · 消耗品 -4%~-20%"},
    vals:[{sell:0.06,disc:0.04},{sell:0.12,disc:0.08},{sell:0.18,disc:0.12},{sell:0.25,disc:0.16},{sell:0.35,disc:0.20}] },
  { id:"sk_hunter", branch:3, kind:"passive", maxLv:5, req:"sk_gold", icon:"trophy",
    name:{ko:"대물 사냥꾼", en:"Trophy Hunter", ja:"大物ハンター"},
    desc:{ko:"대물·히든·보스 출현 +15%~+90% · EXP +5%~+25%", en:"Rare/Boss spawn +15%~+90% · Catch EXP +5%~+25%", ja:"大物・ヒドゥン率 +15%~+90% · EXP +5%~+25%"},
    vals:[{rare:0.15,exp:0.05},{rare:0.30,exp:0.10},{rare:0.48,exp:0.15},{rare:0.68,exp:0.20},{rare:0.90,exp:0.25}] },
  { id:"sk_jackpot", branch:3, kind:"active", maxLv:1, req:"sk_hunter", fatCost:20, cdSec:90, useIn:"wait", icon:"star",
    name:{ko:"★ 황금빛 대박", en:"★ Golden Jackpot", ja:"★ 黄金の大当たり"},
    desc:{ko:"60초간 어군 집결·입질 대기 -50% + 히든·보스 확률 2.5배 + 첫 포획 1.5배가", en:"60s school lure (-50% bite wait) + 2.5x Hidden/Boss rate + next catch 1.5x gold", ja:"60秒間魚群集結・ヒット待機-50% + ヒドゥン・ボス2.5倍 + 次捕獲1.5倍額"},
    vals:[{dur:60,fast:0.50,mult:2.5}] },
  { id:"sk_release_lp", branch:3, kind:"passive", maxLv:5, req:"sk_hunter", icon:"clover",
    name:{ko:"행운의 방생", en:"Lucky Release", ja:"幸運の放流"},
    desc:{ko:"방생 LP +20%~+110% · LP 100 시 대박·보스·히든 대폭 UP", en:"Release LP +20%~+110% · Huge Big/Boss/Hidden fever at 100 LP", ja:"放流LP +20%~+110% · LP100で大物・ボス・ヒドゥン大幅UP"},
    vals:[{lp:0.20},{lp:0.40},{lp:0.62},{lp:0.85},{lp:1.10}] }
];
