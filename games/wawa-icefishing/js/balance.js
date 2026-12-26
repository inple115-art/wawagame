/* ==========================================================================
   《와와의 얼음낚시》 마스터 밸런스 설정 (Phase 3 튜닝용 단일 파일)
   모든 시간·생존·얼음깨기·힘겨루기·크기(은관/금관)·경제·랭킹 수치를 한 곳에서 관리
   ========================================================================== */
window.ICE_BALANCE = {
  // 1. 스타듀밸리식 15분 하루 시계 (초 단위, 총 900초)
  CLOCK: {
    DAY_TOTAL_SEC: 900,         // 15분 = 게임 내 24시간 (06:00 -> 다음날 06:00)
    START_HOUR: 7.0,            // 새 게임 / 아침 기상 07:00
    NIGHT_SLEEP_HOUR: 20.0,     // 밤 낚시 취침 시 20:00 점프
    // 구간 경계 (0~900초 기준): 낮 7분(420s) -> 노을 1.5분(90s) -> 밤 5.5분(330s) -> 새벽 1분(60s)
    PHASE_DAY_END: 420,
    PHASE_SUNSET_END: 510,
    PHASE_NIGHT_END: 840,
    // 게임 내 시계 표시 매핑 (06:00 ~ 30:00)
    MORNING_JUMP_SEC: 30,       // 07:00 근처
    NIGHT_JUMP_SEC: 525         // 20:00 근처 (밤 시작 직후)
  },

  // 2. 생존 5대 게이지
  SURVIVAL: {
    BASE_MAX_HP: 100,
    BASE_MAX_FULLNESS: 100,
    BASE_MAX_FATIGUE: 100,
    BASE_MAX_TEMP: 100,
    MAX_LP: 100,
    HUNGRY_BLOCK_PCT: 30,       // 포만감 30% 미만 시 낚시 불가
    TEMP_DRAIN_BASE: 0.38,      // 초당 기본 체온 감소 계수 (-5°C 기준)
    TEMP_DRAIN_PER_DEG: 0.035,  // 영하 1도 추가당 체온 감소 가중
    FULLNESS_DRAIN_PER_CAST: 2.2,
    FATIGUE_DRAIN_PER_HIT: 0.9,
    FATIGUE_DRAIN_PER_FIGHT: 4.0,
    FROSTBITE_HP_DRAIN: 3.5,    // 체온 0% 시 초당 HP 감소
    SLEEP_FULLNESS_COST: 50,    // 텐트 취침 시 포만감 -50 (음식 없는 무한 취침 방지)
    RETIRE_BILL_RATE: 0.12,     // 병원비: 보유 골드 12% (최소 50G, 최대 1500G)
    RETIRE_BILL_MIN: 50,
    RETIRE_BILL_MAX: 1500,
    RECOVERY_TURNS: 20,         // '회복 중' 디버프 20회 낚시
    RECOVERY_PENALTY: 0.20      // 최대 체력·포만감·피로도 -20%
  },

  // 3. 얼음 깨기 (2단 타이밍: 가로 노란구간 -> 세로 파워)
  ICE_BREAK: {
    CRIT_MULTIPLIER: 1.4,       // 노란 구간 완벽 타격 1.4배
    BASE_CRIT_ZONE: 0.18,       // 기본 노란 구간 폭 (0~1)
    DEFLECT_DUR_COST: 2,        // ATK <= DEF 반사 시 내구도 2 소모
    HIT_DUR_COST: 1,
    OVER_TIER_DUR_MULT: 1.5,    // 하위 공구 상위 맵 도전 시 내구도 소모 가중
    BAR_SPEED_X: 1.55,          // 가로 바 왕복 속도
    BAR_SPEED_Y: 1.90           // 세로 파워 바 속도
  },

  // 4. 힘겨루기 (릴 감기 + 방향 반격 + 4종 표정)
  FIGHT: {
    BASE_TENSION_UP: 26,        // 릴 감기 시 초당 기본 텐션 상승
    BASE_TENSION_DOWN: 22,      // 릴 놓을 시 초당 텐션 하락
    ANGRY_TENSION_MULT: 2.35,   // 화난 버티기(💢) 중 릴 감기 시 텐션 폭증 & 거리 0
    BASE_PULL_SPEED: 14,        // 초당 기본 끌어올리기(%)
    GROGGY_PULL_MULT: 2.1,      // 그로기(@_@) 시 끌어올리기 배율
    COUNTER_BASE_WINDOW: 0.78,  // 좌/우 [!] 기본 반격 유예 시간(초)
    COUNTER_GRADES: {
      PERFECT: { maxRatio: 0.32, groggySec: 2.0, tensionDrop: 24, bonusPull: 9 },
      NICE:    { maxRatio: 0.62, groggySec: 1.5, tensionDrop: 16, bonusPull: 5 },
      GOOD:    { maxRatio: 1.00, groggySec: 1.0, tensionDrop: 10, bonusPull: 2 },
      BAD:     { groggySec: 0,   tensionAdd: 18, pushBack: 7 }
    },
    ESCAPE_DISTANCE: 100,       // 거리 100 도달 시 도주
    SNAP_TENSION: 100,          // 텐션 100 도달 시 줄 끊김

    // 빼기(좌/우 째기) 반격 판정 — 빼기가 뜬 순간부터 커맨드 입력까지의 경과 시간(초)
    // 입력 전까지 빼기는 계속 유지되고, 3초를 넘겨 입력하거나 방향이 틀리면 BAD
    PULL_GRADES: {
      PERFECT_SEC: 1.0,         // dt <= 1.0s  PERFECT
      NICE_SEC: 2.0,            // dt <= 2.0s  NICE
      GOOD_SEC: 3.0             // dt <= 3.0s  GOOD / dt > 3.0s BAD
    },
    PULL_SLIP_PER_SEC: 6.5,     // 빼기 지속 중 초당 거리 밀림(기본)
    PULL_TENSION_PER_SEC: 3.0   // 빼기 지속 중 초당 텐션 상승(기본)
  },

  // 4-1. 수중 줄 내리기 (꾹 누르는 동안 내려가고, 떼면 그 수심에서 입질 대기)
  DEPTH: {
    HOOK_TOP_Y: 194,            // 얼음 구멍 바로 아래 (수심 0m) 캔버스 y
    HOOK_BOTTOM_Y: 492,         // 바닥 근처 (최대 수심) 캔버스 y
    MAX_DEPTH_M: 12,            // 표시용 최대 수심(m)
    DROP_SPEED: 96,             // 줄 내리기 속도 (px/초) — 바닥까지 약 3.1초
    RAISE_SPEED: 120,           // 줄 올리기 속도 (px/초)
    NEAR_RANGE: 34,             // 이 거리(px) 안 수심의 물고기는 적극적으로 접근·입질
    MID_RANGE: 70,              // 이 거리까지는 가끔 입질
    FAR_RANGE: 110,             // 이 거리 밖은 거의 관심 없음
    APPROACH_SPEED: 16          // 같은 수심대 물고기가 미끼 쪽으로 다가오는 속도(px/초)
  },

  // 5. 크기 & 3단계 왕관 공식 (52종 전 어종 공통 — 보스·히든 포함!)
  CROWN: {
    NORMAL_MIN: 0.80,
    NORMAL_MAX: 1.15,
    SILVER_MIN: 1.20,           // 은관 (대어)
    SILVER_MAX: 1.45,
    SILVER_CHANCE: 0.14,        // 기본 14%
    GOLD_MIN: 1.50,             // 금관 (월척 · 기록급 괴물, 1.5배 이상!)
    GOLD_MAX: 1.85,
    GOLD_CHANCE: 0.025,         // 기본 2.5% (극희귀!)
    SILVER_VALUE_MULT: 1.45,
    SILVER_EXP_MULT: 1.35,
    GOLD_VALUE_MULT: 2.60,
    GOLD_EXP_MULT: 2.20
  },

  // 6. 레벨 & 경험치 (Lv.1~60, 총 60 SP: 시작 1 SP + 레벨업당 1 SP)
  LEVEL: {
    MAX_LV: 60,
    START_SP: 1,
    EXP_TABLE: (function () {
      // Lv.1(0) ~ Lv.60(130000) 부드러운 곡선
      var arr = [0, 0];
      for (var lv = 2; lv <= 60; lv++) {
        var req = Math.round(70 + Math.pow(lv - 1, 2.02) * 34);
        arr.push(req);
      }
      return arr;
    })()
  },

  // 7. 허브 메인 랭킹 종합 낚시 점수 공식
  RANKING: {
    SPECIES_PTS: 300,           // 도감 1종당 300점
    SILVER_PTS: 150,            // 은관 1개당 150점
    GOLD_PTS: 600,              // 금관 1개당 600점
    LEVEL_PTS: 120,             // 레벨당 120점
    BOSS_CM_MULT: 2,            // 보스·히든 최대어 cm * 2점
    MAX_CLOUD_SCORE: 100000
  }
};
