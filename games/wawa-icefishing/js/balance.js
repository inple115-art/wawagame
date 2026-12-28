/* ==========================================================================
   《와와의 얼음낚시》 마스터 밸런스 설정 (v0.2)
   모든 시간·생존·얼음깨기·힘겨루기·크기(은관/금관)·경제·랭킹 수치를 한 곳에서 관리
   ========================================================================== */
window.ICE_BALANCE = {
  // 1. 2배 빠른 하루 시계 (현실 7.5분 = 게임 내 24시간, 총 450초)
  CLOCK: {
    DAY_TOTAL_SEC: 450,         // 7.5분 = 게임 내 24시간 (06:00 -> 다음날 06:00)
    START_HOUR: 7.0,            // 새 게임 / 아침 기상 07:00
    NIGHT_SLEEP_HOUR: 20.0,     // 밤 낚시 취침 시 20:00 점프
    // 구간 경계 (0~450초 기준): 낮 3.5분(210s) -> 노을 45초(45s) -> 밤 2.75분(165s) -> 새벽 30초(30s)
    PHASE_DAY_END: 206.25,      // 17:00 노을
    PHASE_SUNSET_END: 281.25,   // 21:00 밤
    PHASE_NIGHT_END: 450,       // 06:00 낮. 새벽 구간 없음
    MORNING_JUMP_SEC: 15,       // 07:00 근처
    NIGHT_JUMP_SEC: 262.5       // 20:00 근처 (밤 시작 직후)
  },

  // 2. 생존 게이지 (개편: 체력 HP 삭제 → 체온 · 허기 + LP)
  SURVIVAL: {
    BASE_MAX_FULLNESS: 100,
    BASE_MAX_TEMP: 100,
    MAX_LP: 100,
    HUNGRY_BLOCK_PCT: 30,       // 허기 30% 미만 시 새 낚시 불가
    HUNGRY_WARN_PCT: 50,        // 허기 50% 이하 시 「배고픕니다」 알림
    COLD_BLOCK_PCT: 30,         // 체온 30% 미만 시 새 낚시 불가 (강제 귀환 없음)
    TEMP_DRAIN_START_ORDER: 3,  // 1~2지역 체온 감소 0, 3지역부터 감소
    TEMP_DRAIN_BASE: 0.04,      // 3~12지역 초당 기본 체온 감소
    TEMP_DRAIN_QUAD: 0.00095,   // + 0.00095 × (|기온| - 6)^2
    TEMP_DRAIN_REF_DEG: 6,
    NO_BUFF_DRAIN_MULT: 3.0,    // 5분 버프 미적용·종료 시 방한 해제 + ×3.0 급감
    TEMP_BUFF_SEC: 300,         // 텐트 휴식 / 지역 이동 시 5분 체온 유지 버프
    TEMP_BUFF_WARN_SEC: 30,     // 버프 30초 이하 주황색 강조
    REST_FULLNESS_COST: 30,     // 일반 휴식 허기 -30%
    SLEEP_FULLNESS_COST: 50,    // 낮까지/밤까지 휴식 허기 -50%
    FULLNESS_DRAIN_PER_CAST: 2.0, // 낚시 1마리당 허기 -2.0%
    RELIEF_RICEBALLS: 1         // 데드락 구제 무료 구호 주먹밥
  },

  // 3. 얼음 깨기 (2단 타이밍: 가로 노란구간 -> 세로 파워)
  ICE_BREAK: {
    CRIT_MULTIPLIER: 1.4,       // 노란 구간 완벽 타격 1.4배
    BASE_CRIT_ZONE: 0.18,       // 기본 노란 구간 폭 (0~1)
    DEFLECT_DUR_COST: 0.67,        // ATK <= DEF 반사 시 내구도 2 소모
    HIT_DUR_COST: 0.33,
    OVER_TIER_DUR_MULT: 0.5,    // 하위 공구 상위 맵 도전 시 내구도 소모 가중
    BAR_SPEED_X: 1.55,          // 가로 바 왕복 속도
    BAR_SPEED_Y: 1.90           // 세로 파워 바 속도
  },

  // 4. 힘겨루기 (릴 감기 + 방향 반격 + 4종 표정)
  FIGHT: {
    BASE_TENSION_UP: 26,        // 릴 감기 시 초당 기본 텐션 상승
    BASE_TENSION_DOWN: 22,      // 릴 놓을 시 초당 텐션 하락
    ANGRY_TENSION_MULT: 2.35,   // 화난 버티기(💢) 중 릴 감기 시 텐션 폭증 & 거리 0
    BASE_PULL_SPEED: 14,        // 초당 기본 끌어올리기(%)
    GROGGY_PULL_MULT: 1.45,     // 그로기(@_@) 시 끌어올리기 배율 (v0.2 하향 조정: 2.1 -> 1.45)
    COUNTER_BASE_WINDOW: 0.78,  // 좌/우 [!] 기본 반격 유예 시간(초)
    COUNTER_GRADES: {
      PERFECT: { maxRatio: 0.32, groggySec: 1.8, tensionDrop: 22, bonusPull: 4.0 },
      NICE:    { maxRatio: 0.62, groggySec: 1.4, tensionDrop: 15, bonusPull: 2.5 },
      GOOD:    { maxRatio: 1.00, groggySec: 1.0, tensionDrop: 9,  bonusPull: 1.0 },
      BAD:     { groggySec: 0,   tensionAdd: 18, pushBack: 7 }
    },
    // 어종 등급/힘별 끌어올리기 속도 계수 (그로기 중에도 동일 적용)
    GRADE_PULL_MULT: {
      normal: 1.00,
      silver: 0.85,
      rare: 0.72,
      gold: 0.68,
      stageBoss: 0.64,
      boss: 0.55
    },
    ESCAPE_DISTANCE: 100,       // 거리 100 도달 시 도주
    SNAP_TENSION: 100,          // 부하(텐션) 100 도달 시 낚싯대가 버티지 못함 (v0.3.7: 줄 끊김 폐지)
    ROD_STRAIN_DUR_LOSS: 6,     // 낚싯대가 버티지 못할 때마다 낚싯대 내구도 -6
    ROD_HOLD_BASE: 0.92,        // 낚싯대 버팀: 부하 상승 ÷ (ROD_HOLD_BASE + ROD_HOLD_PER_TIER × 단계)
    ROD_HOLD_PER_TIER: 0.08,

    // 째기 찬스 바 (v0.3.7): 왼→오 초록 0.5초 / 노랑 1.0초 / 빨강 0.5초, 합 2초. 지나쳐도 별도 패널티 없음
    CHANCE_BAR: {
      GREEN_END: 0.5,
      YELLOW_END: 1.5,
      RED_END: 2.0,
      GREEN_STUN: 1.5,
      YELLOW_STUN: 1.0,
      RED_STUN: 0.5
    },

    // 빼기(좌/우 째기) 반격 판정 — 빼기가 뜬 순간부터 커맨드 입력까지의 경과 시간(초)
    PULL_GRADES: {
      PERFECT_SEC: 1.0,
      NICE_SEC: 2.0,
      GOOD_SEC: 3.0
    },
    PULL_SLIP_PER_SEC: 6.5,     // 빼기 지속 중 초당 거리 밀림(기본)
    PULL_TENSION_PER_SEC: 3.0   // 빼기 지속 중 초당 텐션 상승(기본)
  },

  // 4-1. 수중 줄 내리기 (항상 수심 0.0m 시작)
  DEPTH: {
    HOOK_TOP_Y: 194,
    HOOK_BOTTOM_Y: 492,
    MAX_DEPTH_M: 12,
    DROP_SPEED: 96,
    RAISE_SPEED: 120,
    NEAR_RANGE: 34,
    MID_RANGE: 70,
    FAR_RANGE: 110,
    APPROACH_SPEED: 16
  },

  // 5. 크기 & 3단계 왕관 공식 (52종 전 어종 공통)
  CROWN: {
    NORMAL_MIN: 0.80,
    NORMAL_MAX: 1.15,
    SILVER_MIN: 1.20,           // 은관 (대어)
    SILVER_MAX: 1.45,
    SILVER_CHANCE: 0.14,
    GOLD_MIN: 1.50,             // 금관 (월척)
    GOLD_MAX: 1.85,
    GOLD_CHANCE: 0.025,
    SILVER_VALUE_MULT: 1.45,
    SILVER_EXP_MULT: 1.35,
    GOLD_VALUE_MULT: 2.60,
    GOLD_EXP_MULT: 2.20
  },

  // 5-1. 럭키포인트(피버) 방생 획득량 (겹치면 더 높은 쪽 적용, 최대 100)
  LP_RELEASE: {
    NORMAL: 4,                  // 일반 방생 +4% (25마리 = 100%)
    RARE: 8,                    // 희귀
    GOLD: 10,                   // 금관
    BOSS: 15                    // 보스
  },
  // LP 100% 달성 시 다음 입질 확정 등장 (파이팅 돌입 시 소비)
  LP_GUARANTEE: {
    RARE_CHANCE: 0.70,
    BOSS_CHANCE: 0.30
  },

  // 6. 레벨 & 경험치 (Lv.1~60, 총 60 SP: 시작 1 SP + 레벨업당 1 SP)
  LEVEL: {
    MAX_LV: 60,
    START_SP: 1,
    EXP_TABLE: (function () {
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
    SPECIES_PTS: 300,
    SILVER_PTS: 150,
    GOLD_PTS: 600,
    LEVEL_PTS: 120,
    BOSS_CM_MULT: 2,
    MAX_CLOUD_SCORE: 100000
  }
};
