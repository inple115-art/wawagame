/* ==========================================================================
   《와와의 얼음낚시》 코어 게임 엔진 & UI 컨트롤러 (Phase 1 프로토타입)
   ========================================================================== */
window.ICE_ENGINE = (function () {
  const B = () => window.ICE_BALANCE;
  const I = () => window.ICE_I18N;
  const G = () => window.ICE_GEAR_DB;
  const F = () => window.ICE_FISH_DB;
  const S = () => window.ICE_SPOTS_DB;
  const SK = () => window.ICE_SKILLS_DB;
  const Q = () => window.ICE_QUESTS_DB;
  const A = () => window.ICE_AUDIO;
  const R = () => window.ICE_RENDERER;
  const ST = () => window.ICE_STORAGE;

  let screen = 'title'; // 'title' | 'above' | 'ice_break' | 'underwater'
  let modalOpen = null; // null | 'map' | 'shop' | 'tent' | 'skills' | 'dex' | 'quests' | 'ranking' | 'settings' | 'pause' | 'catch' | 'hospital' | 'dialogue' | 'icebox'
  let st = null;
  let lastTs = 0;

  // 일시 플레이 상태
  let ib = { step: 1, posX: 0, dirX: 1, posY: 0, dirY: 1, remMm: 10, critWidth: 0.18, lockedX: 0.5, smashActive: false };
  // linePhase: 'ready'(구멍 바로 아래 대기) | 'dropping'(꾹 눌러 내리는 중) | 'raising'(올리는 중) | 'waiting'(멈춘 수심에서 입질 대기)
  let uw = { hookY: 194, linePhase: 'ready', silhouettes: [], biting: false, biteFish: null, biteTimer: 0, spawnTimer: 0 };
  let dropHeld = false;   // 줄 내리기 버튼/키 누르고 있는 중
  let raiseHeld = false;  // 줄 올리기 버튼 누르고 있는 중
  let fight = null;
  let iceFx = null;
  let haul = null;
  let pendingCatch = null;
  let activeRankTab = 'total';
  let activeShopTab = 'buy';
  let activeShopBuySub = 'rods';
  let shopDetail = null;
  let equipPrompt = null; // v0.61 장비 구매 직후 장착 확인 팝업
  let shopQtyOpen = false;
  let shopQty = 1;
  let itemDetail = null;
  let charGearPick = null;
  let iceboxPick = null;
  let aquaPick = null;
  let aquaListOpen = false;
  let dexFrom = null;
  let aquaRaf = 0;
  let followIdx = -1;
  let aquaZoom = 1;
  let aquaCamX = 140;
  let aquaCamY = 160;
  const AQUA_CAP = 15;
  function aquaIsFull() { return Array.isArray(st.aquarium) && st.aquarium.length >= AQUA_CAP; }
  let activeDexTab = 'all';
  let dexDetailId = null;
  let hotbarPickItem = null;
  let hbEditing = false;      // 단축창 편집 모드
  let hbEditIdx = -1;         // 편집 중 선택한 단축칸
  let reelMode = 'drop';      // 릴 옆 버튼 상태: 'drop'(검정, 내리기) | 'raise'(주황, 올리기)
  let reelSideActive = null;  // 꾹 누르는 중인 릴 버튼: 'raise' | 'drop' | 'pull' | null
  let activeQuestTab = 'main';
  let selectedMapSpotId = 's1';
  let reelSfxCd = 0;
  let toastTimer = null;

  function defaultState() {
    return {
      lv: 1,
      exp: 0,
      sp: B().LEVEL.START_SP,
      gold: 150,
      spotId: 's1',
      holeOpen: false,
      holeRemMm: 10,
      smashReady: false,
      day: 1,
      clockSec: B().CLOCK.MORNING_JUMP_SEC,
      fullness: 100,
      temp: 100,
      lp: 0,
      // 개편: 5분 체온 유지 버프 남은 초 / 소화 쿨타임 남은 초
      tempBuffSec: 0,
      digestCd: 0,
      // 장착
      toolId: 't1',
      toolDur: 15,
      ownedTools: ['t1'],
      rodId: 'r1',
      ownedRods: ['r1'],
      rodDur: { r1: 30 },   // 낚싯대별 남은 내구도 (v0.3.7)
      reelId: 'rl1',
      ownedReels: ['rl1'],
      gearV2: true,
      tentTier: 1,
      baitId: 'b1',
      baits: { b1: 15 },
      foods: { f1: 2, jk1: 0 },
      foodSel: 'f1',
      // 시간제 버프 (남은 초) — 액티브 스킬 집어·행운
      lureBuffSec: 0,
      lureFast: 0,
      luckBuffSec: 0,
      luckRare: 0,
      // 보스 증표 (2/4/6/8/10/12 스테이지 보스)
      bossTokens: {},
      // 스킬
      skills: {},
      skillCds: {},
      // 아이스박스 보관 물고기
      icebox: [],
      aquarium: [],
      // 도감 { [fishId]: { count, maxCm, silver, gold } }
      dex: {},
      // 퀘스트 & 통계
      claimedQuests: {},
      claimedChallenges: {},
      stats: {
        smeltCaught: 0,
        bearMovedToHut: false,
        bearHutTold: false,
        totalCatches: 0,
        spotCatches: {},
        releases: 0,
        perfectCounters: 0,
        seenBearIntro: false,
        seenFinaleCookie: false,
        seenS3SurvivalIntro: false
      }
    };
  }

  // ===== GM DEV 모드 (허브 상단바 GM DEV ON, window.WawaAccount.isDevMode) =====
  const DEV_AMOUNT = 9999999;
  function isDevMode() {
    return !!(ST() && typeof ST().isDevMode === 'function' && ST().isDevMode());
  }
  // DEV: 골드와 소모품(미끼·음식·보온품) 수량을 9999999로. 레벨은 건드리지 않는다.
  function applyDevBoost() {
    if (!st || !isDevMode()) return;
    st.gold = DEV_AMOUNT;
    const fill = (bag, list) => {
      const out = { ...(bag || {}) };
      for (const it of list) out[it.id] = DEV_AMOUNT;
      return out;
    };
    st.baits = fill(st.baits, G().BAITS);
    st.foods = fill(st.foods, G().FOODS);
    st.bossTokens = { ...(st.bossTokens || {}), s2: 99, s4: 99, s6: 99, s8: 99, s10: 99, s11: 99, s12: 99 };
    if (!st.baits[st.baitId]) st.baitId = G().BAITS[0].id;
  }
  // DEV: 장소 잠금 및 장비 레벨 제한 해제 (실제 레벨은 올리지 않음)
  function spotLocked(sp) {
    // 장소별 레벨 제한 제거. 맵 잠금은 텐트 단계(너구리 관문)만 본다.
    if (!sp) return false;
    if (isDevMode()) return false;
    return (sp.reqTent || 1) >= 3 && (st.tentTier || 1) < sp.reqTent;
  }
  function gearLvLocked(reqLv) {
    if (isDevMode()) return false;
    return st.lv < (reqLv || 1);
  }
  // 세이브 마이그레이션: 삭제된 스킬 SP 환불, 액티브 1회 제한 환불, 도감 TOP3, 보스 증표, 단축바
  function migrateState(s) {
    if (!s.bossTokens) s.bossTokens = {};
    if (!Array.isArray(s.aquarium)) s.aquarium = [];
    migrateGearV2(s);
    return migrateRest(s);
  }
  // v0.3.7 낚싯대·릴 개편: 옛 낚싯대 5종 / 낚싯줄 5종 보유를 새 8단계로 옮긴다
  function migrateGearV2(s) {
    const rods = G().RODS;
    const reels = G().REELS;
    const oldRodMap = { r1: 'r1', r2: 'r3', r3: 'r4', r4: 'r6', r5: 'r5' }; // 대나무, 카본, 티타늄, 다이아, 미스릴
    const oldLineMap = { l1: 'rl1', l2: 'rl3', l3: 'rl4', l4: 'rl6', l5: 'rl8' };
    if (!s.gearV2) {
      const owned = Array.isArray(s.ownedRods) ? s.ownedRods : ['r1'];
      s.ownedRods = Array.from(new Set(owned.map(id => oldRodMap[id] || id)));
      s.rodId = oldRodMap[s.rodId] || s.rodId || 'r1';
      const ol = Array.isArray(s.ownedLines) ? s.ownedLines : ['l1'];
      s.ownedReels = Array.from(new Set(ol.map(id => oldLineMap[id] || (String(id).startsWith('rl') ? id : 'rl1'))));
      s.reelId = oldLineMap[s.lineId] || (String(s.lineId || '').startsWith('rl') ? s.lineId : 'rl1');
      s.gearV2 = true;
    }
    if (!Array.isArray(s.ownedRods) || !s.ownedRods.length) s.ownedRods = ['r1'];
    s.ownedRods = s.ownedRods.filter(id => rods.some(r => r.id === id));
    if (!s.ownedRods.includes('r1')) s.ownedRods.unshift('r1');
    if (!s.ownedRods.includes(s.rodId)) s.rodId = 'r1';
    if (!Array.isArray(s.ownedReels) || !s.ownedReels.length) s.ownedReels = ['rl1'];
    s.ownedReels = s.ownedReels.filter(id => reels.some(r => r.id === id));
    if (!s.ownedReels.includes('rl1')) s.ownedReels.unshift('rl1');
    if (!s.ownedReels.includes(s.reelId)) s.reelId = 'rl1';
    if (!s.rodDur || typeof s.rodDur !== 'object') s.rodDur = {};
    for (const id of s.ownedRods) {
      const r = rods.find(x => x.id === id);
      if (typeof s.rodDur[id] !== 'number') s.rodDur[id] = rodMaxDur(r);
    }
    if (!s.stats) s.stats = {};
    if (typeof s.stats.smeltCaught !== 'number') {
      const d1 = s.dex && s.dex.smelt ? (s.dex.smelt.count || 0) : 0;
      const d2 = s.dex && s.dex.h_white_smelt ? (s.dex.h_white_smelt.count || 0) : 0;
      s.stats.smeltCaught = d1 + d2;
    }
    // 곰아저씨 동선: 빙어 3마리를 이미 잡은 기존 세이브는 곰이 오두막으로 간 상태로 본다
    if (typeof s.stats.bearMovedToHut !== 'boolean') {
      s.stats.bearMovedToHut = s.stats.smeltCaught >= 3 || !!(s.claimedQuests && s.claimedQuests.q_s1);
      s.stats.bearHutTold = s.stats.bearMovedToHut;
    }
  }
  // 개편 세이브 정리: 삭제된 체력·피로·장작·밑밥·난로·옆 화로·구 음식·단축바 키를 안전하게 제거
  function migrateSurvivalV7(s) {
    for (const k of ['hp', 'fatigue', 'recoveryTurns', 'warmths', 'groundbaits', 'warmthBuffSec', 'warmthBuffCut',
      'chumBuffSec', 'chumBiteMult', 'chumRareBonus', 'brazierFuelId', 'brazierRareBonus', 'jackpotBuffSec',
      'jackpotMult', 'jackpotNextGold', 'hotbar', 'iceboxTier', 'stove', 'sideBrazier']) {
      if (k in s) delete s[k];
    }
    // 음식: 주먹밥(f1)만 유지. 삭제된 음식(f2~f4)은 보유 수만큼 주먹밥으로 바꿔 준다.
    const oldFoods = (s.foods && typeof s.foods === 'object') ? s.foods : {};
    let rice = Math.max(0, Math.floor(Number(oldFoods.f1) || 0));
    for (const [fid, cnt] of Object.entries(oldFoods)) {
      if (fid !== 'f1' && fid !== 'jk1') rice += Math.max(0, Math.floor(Number(cnt) || 0));
    }
    // v0.61: 육포(jk1)는 그대로 유지
    s.foods = { f1: rice, jk1: Math.max(0, Math.floor(Number(oldFoods.jk1) || 0)) };
    if (s.foodSel !== 'f1' && s.foodSel !== 'jk1') s.foodSel = 'f1';
    if (typeof s.fullness !== 'number' || !isFinite(s.fullness)) s.fullness = 100;
    if (typeof s.temp !== 'number' || !isFinite(s.temp)) s.temp = 100;
    s.fullness = Math.max(0, Math.min(100, s.fullness));
    s.temp = Math.max(0, Math.min(100, s.temp));
    if (typeof s.lp !== 'number' || !isFinite(s.lp)) s.lp = 0;
    s.lp = Math.max(0, Math.min(100, s.lp));
    if (typeof s.tempBuffSec !== 'number' || !isFinite(s.tempBuffSec)) s.tempBuffSec = 0;
    s.tempBuffSec = Math.max(0, Math.min(B().SURVIVAL.TEMP_BUFF_SEC || 300, s.tempBuffSec));
    if (typeof s.digestCd !== 'number' || !isFinite(s.digestCd)) s.digestCd = 0;
    s.digestCd = Math.max(0, s.digestCd);
    if (typeof s.luckBuffSec !== 'number') s.luckBuffSec = 0;
    if (typeof s.luckRare !== 'number') s.luckRare = 0;
    if (typeof s.lureBuffSec !== 'number') s.lureBuffSec = 0;
    if (typeof s.lureFast !== 'number') s.lureFast = 0;
    if (!s.stats || typeof s.stats !== 'object') s.stats = {};
    if (typeof s.stats.seenS3SurvivalIntro !== 'boolean') s.stats.seenS3SurvivalIntro = false;
    if (!Array.isArray(s.icebox)) s.icebox = [];
    s.tentTier = Math.max(1, Math.min(6, Math.floor(Number(s.tentTier) || 1)));
    if (!s.skillCds || typeof s.skillCds !== 'object') s.skillCds = {};
  }
  function migrateRest(s) {
    migrateSurvivalV7(s);
    if (!s.skills) s.skills = {};
    const validMap = new Map(SK().map(x => [x.id, x]));
    let refund = 0;
    for (const [sid, lv] of Object.entries({ ...s.skills })) {
      const def = validMap.get(sid);
      if (!def) {
        refund += (Number(lv) || 0);
        delete s.skills[sid];
      } else if (lv > def.maxLv) {
        refund += (lv - def.maxLv);
        s.skills[sid] = def.maxLv;
      }
    }
    if (refund > 0) s.sp = (s.sp || 0) + refund;
    // 도감 TOP3 & 금관 기록 마이그레이션
    if (s.dex) {
      for (const rec of Object.values(s.dex)) {
        if (!rec) continue;
        if (!Array.isArray(rec.top3)) {
          rec.top3 = rec.maxCm > 0 ? [{ cm: rec.maxCm, crown: rec.gold ? 'gold' : rec.silver ? 'silver' : 'none' }] : [];
        }
        if (rec.gold && !rec.goldMaxCm && rec.maxCm > 0) {
          rec.goldMaxCm = rec.maxCm;
        }
      }
    }
    return s;
  }
  function updateDevBadge() {
    const el = document.getElementById('devBadge');
    if (!el) return;
    const on = isDevMode();
    el.hidden = !on;
    if (on) el.textContent = I().t('devBadge');
  }

  // ===== 스탯 & 스킬 보너스 계산 =====
  function skLv(id) { return (st && st.skills && st.skills[id]) || 0; }
  function skVal(id, key, def = 0) {
    const lv = skLv(id);
    if (!lv) return def;
    const defObj = SK().find(x => x.id === id);
    if (!defObj || !defObj.vals[lv - 1]) return def;
    return defObj.vals[lv - 1][key] ?? def;
  }

  function maxStats() {
    const full = Math.round(B().SURVIVAL.BASE_MAX_FULLNESS);
    return { full, temp: 100 };
  }

  function curSpot() { return S().find(s => s.id === st.spotId) || S()[0]; }
  function curTool() { return G().TOOLS.find(t => t.id === st.toolId) || G().TOOLS[0]; }
  function curRod()  { return G().RODS.find(r => r.id === st.rodId) || G().RODS[0]; }
  function curReel() { return (G().REELS || []).find(l => l.id === st.reelId) || G().REELS[0]; }
  function rodMaxDur(r) { return (r && r.dur) || 30; }
  function rodRepairCost(r) {
    const missing = Math.max(0, rodMaxDur(r) - rodDurOf(r.id));
    if (missing <= 0 || !r.repairCost) return 0;
    return Math.max(10, Math.ceil(r.repairCost * missing / rodMaxDur(r)));
  }
  function rodDurOf(id) {
    const r = G().RODS.find(x => x.id === id) || G().RODS[0];
    if (!st.rodDur) st.rodDur = {};
    if (typeof st.rodDur[r.id] !== 'number') st.rodDur[r.id] = rodMaxDur(r);
    return st.rodDur[r.id];
  }
  // 부하 100: 낚싯대가 버티지 못함 → 내구도 감소, 0이면 부러짐 (대나무 낚싯대는 곰아저씨가 새로 줌)
  function rodStrainFail() {
    const rod = curRod();
    const loss = B().FIGHT.ROD_STRAIN_DUR_LOSS || 6;
    if (!st.rodDur) st.rodDur = {};
    const left = Math.max(0, rodDurOf(rod.id) - loss);
    st.rodDur[rod.id] = left;
    let msg;
    if (left > 0) {
      msg = I().t('rodGaveWay').replace('{n}', String(Math.ceil(left))).replace('{m}', String(rodMaxDur(rod)));
    } else if (rod.id === 'r1') {
      st.rodDur.r1 = rodMaxDur(rod);
      msg = I().t('rodBrokeFree');
    } else {
      st.ownedRods = st.ownedRods.filter(id => id !== rod.id);
      delete st.rodDur[rod.id];
      // 남아 있는 낚싯대 중 가장 좋은 것으로 교체
      const best = G().RODS.filter(r => st.ownedRods.includes(r.id)).sort((a, b) => b.tier - a.tier)[0] || G().RODS[0];
      st.rodId = best.id;
      msg = I().t('rodBroke').replace('{rod}', I().nameOf(rod.name)).replace('{next}', I().nameOf(best.name));
    }
    ST().save(st);
    return msg;
  }

  // 낚싯대 버팀 계수: 단계가 높을수록 부하가 천천히 오른다
  function rodHold(r) {
    const F0 = B().FIGHT;
    return (F0.ROD_HOLD_BASE || 0.92) + (F0.ROD_HOLD_PER_TIER || 0.08) * ((r && r.tier) || 1);
  }
  function curTent() { return G().TENTS[Math.min(G().TENTS.length - 1, Math.max(0, (st.tentTier || 1) - 1))]; }
  function spotShelterTier(spot) {
    const req = (spot && spot.reqTent) || 1;
    if (isDevMode()) return req;
    return Math.min(st.tentTier || 1, req);
  }
  function curSpotTent(spot) {
    const t = spotShelterTier(spot || curSpot());
    return G().TENTS[Math.min(G().TENTS.length - 1, Math.max(0, t - 1))];
  }
  // 텐트 단계별 5분 버프 방한 경감률
  function tentBuffCut(tier) {
    const tn = G().TENTS[Math.min(G().TENTS.length - 1, Math.max(0, (tier || 1) - 1))];
    return (tn && tn.buffCut) || 0;
  }
  // 아이스박스 용량은 텐트 단계에 연동 (T1 5칸 ~ T6 30칸)
  function curBox() {
    const tn = curTent();
    return { tier: tn.tier, cap: tn.boxCap || 5, name: { ko: '아이스박스', en: 'Ice Box', ja: 'クーラーボックス' } };
  }

  function performTentUpgrade(tier) {
    const tn = G().TENTS[tier - 1];
    const hasTok = !tn || !tn.reqToken || ((st.bossTokens && st.bossTokens[tn.reqToken]) || 0) > 0;
    if (!tn || tier !== st.tentTier + 1 || st.gold < tn.price || !hasTok) return false;
    st.gold -= tn.price;
    if (tn.reqToken) st.bossTokens[tn.reqToken] = Math.max(0, (st.bossTokens[tn.reqToken] || 1) - 1);
    st.tentTier = tier;
    // 텐트 업그레이드 시 아이스박스 용량 자동 증가 (텐트 연동)
    A().sfx('gold_crown');
    ST().save(st);
    showToast(I().t('tentAutoBoxToast', { tier, name: I().nameOf(tn.name), box: curBox().cap }), 3000);
    return true;
  }

  function openRaccoonTentDialogue(sp, isGateBlock) {
    const reqTier = Math.max(2, sp.reqTent || 2);
    const tn = G().TENTS[reqTier - 1];
    if (!tn) return;
    const tokSpotId = tn.reqToken || 's2';
    const prevSp = S().find(x => x.id === tokSpotId);
    const bossId = F().STAGE_BOSSES ? F().STAGE_BOSSES[tokSpotId] : null;
    const bossFish = bossId ? F().BY_ID[bossId] : null;
    const bossName = bossFish ? I().nameOf(bossFish.name) : tokSpotId.toUpperCase();
    const prevSpotName = prevSp ? I().nameOf(prevSp.name) : tokSpotId.toUpperCase();
    const tokCnt = (st.bossTokens && st.bossTokens[tokSpotId]) || 0;
    const canUpNow = reqTier === st.tentTier + 1 && tokCnt > 0 && st.gold >= tn.price;
    const vars = {
      tier: reqTier,
      spot: I().nameOf(sp.name),
      prevSpot: prevSpotName,
      boss: bossName,
      gold: tn.price.toLocaleString()
    };
    const speaker = isGateBlock ? I().t('gateBlockTitle', vars) : I().t('s3ColdTitle', vars);
    const text = isGateBlock
      ? I().t(canUpNow ? 'gateReadyText' : 'gateBlockText', vars)
      : I().t(canUpNow ? 's3ReadyText' : 's3ColdText', vars);
    const actionsHtml = (canUpNow
      ? `<button type="button" class="px-btn sm primary" data-mact="upgrade_tent_vn" data-tier="${reqTier}" data-spot="${sp.id}">${I().t('upgradeNowBtn', vars)}</button>`
      : `<button type="button" class="px-btn sm" data-mact="open_tent_shop">${I().t('openTentShopBtn')}</button>`)
      + `<button type="button" class="px-btn sm" data-mact="close">${I().t('confirm')} ▶</button>`;
    openModal('dialogue', {
      npcId: 'raccoon',
      speaker: '🦝 ' + speaker,
      text: text.replace(/\n/g, '<br>'),
      actionsHtml
    });
  }

  function getClockPhase() {
    const C = B().CLOCK;
    const s = st.clockSec;
    if (s < C.PHASE_DAY_END) return 'day';
    if (s < C.PHASE_SUNSET_END) return 'sunset';
    return 'night';
  }

  function isNightTime() {
    const ph = getClockPhase();
    return ph === 'night' || ph === 'dawn';
  }

  function formatClock() {
    // 0~900초 -> 06:00 ~ 다음날 06:00
    const totalMin = Math.floor((st.clockSec / B().CLOCK.DAY_TOTAL_SEC) * 24 * 60);
    const h = (6 + Math.floor(totalMin / 60)) % 24;
    const m = Math.floor((totalMin % 60) / 5) * 5; // v0.6 표시만 5분 단위
    return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
  }

  function showToast(msg, dur = 2200) {
    const el = document.getElementById('gameToast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), dur);
  }

  // ===== 경험치 & 레벨업 =====
  function gainExp(amount) {
    if (!amount || st.lv >= B().LEVEL.MAX_LV) return;
    const mult = 1 + skVal('sk_hunter', 'exp', 0);
    st.exp += Math.round(amount * mult);
    let leveled = false;
    while (st.lv < B().LEVEL.MAX_LV) {
      const req = B().LEVEL.EXP_TABLE[st.lv + 1] || 999999;
      if (st.exp >= req) {
        st.lv++;
        st.sp++;
        leveled = true;
      } else break;
    }
    if (leveled) {
      A().sfx('gold_crown');
      showToast(`🎉 LEVEL UP! Lv.${st.lv} (+1 SP)`, 2800);
    }
  }

  // ===== 퀘스트 진행도 헬퍼 =====
  function questProgress(q) {
    const g = q.goal;
    if (g.type === 'catch_any') return Math.min(g.target, st.stats.totalCatches || 0);
    if (g.type === 'catch_spot') return Math.min(g.target, (st.stats.spotCatches && st.stats.spotCatches[g.spot]) || 0);
    if (g.type === 'release_any') return Math.min(g.target, st.stats.releases || 0);
    if (g.type === 'catch_species') return (st.dex[g.speciesId] && st.dex[g.speciesId].count) ? 1 : 0;
    if (g.type === 'total_catches') return Math.min(g.target, st.stats.totalCatches || 0);
    if (g.type === 'dex_count') return Math.min(g.target, Object.keys(st.dex).length);
    if (g.type === 'silver_count') return Math.min(g.target, Object.values(st.dex).filter(d => d.silver).length);
    if (g.type === 'gold_count') return Math.min(g.target, Object.values(st.dex).filter(d => d.gold).length);
    if (g.type === 'hidden_count') return Math.min(g.target, Object.keys(st.dex).filter(id => F().BY_ID[id]?.type === 'hidden').length);
    if (g.type === 'perfect_counters') return Math.min(g.target, st.stats.perfectCounters || 0);
    return 0;
  }

  function npcView() {
    const sp = curSpot();
    return {
      bubble: npcBubbleMark(sp.id),
      hideNpc: sp.id === 's1' && bearInHut(),
      hutBubble: (sp.id === 's1' && bearInHut()) ? npcBubbleMark('s1') : ''
    };
  }

  function bearInHut() {
    return !!(st && st.stats && st.stats.bearMovedToHut);
  }

  function openBearDialogue() {
    const q = Q().MAIN.find(item => item.spot === 's1');
    let text = q ? (q.dialogueKey ? I().t(q.dialogueKey) : I().nameOf(q.dialogue)) : '';
    if (q && !st.claimedQuests[q.id] && questProgress(q) >= q.goal.target) text = I().t('bearReportReady');
    else if (q && st.claimedQuests[q.id]) text = I().t('bearAfterQuest');
    openModal('dialogue', {
      npcId: 'bear',
      speaker: '🐻 ' + I().nameOf({ ko: '곰아저씨', en: 'Bear Shopkeeper', ja: 'クマおじさん' }),
      text
    });
  }

  // 말풍선: ! 받을 수 있음 / ... 진행 중 / ? 완료 보고
  function npcBubbleMark(spotId) {
    const q = Q().MAIN.find(item => item.spot === spotId);
    if (!q || st.claimedQuests[q.id]) return '';
    const prog = questProgress(q);
    if (prog >= q.goal.target) return '?';
    if (prog > 0) return '...';
    return '!';
  }

  function spotHasQuestMarker(spotId) {
    return Q().MAIN.some(q => q.spot === spotId && !st.claimedQuests[q.id]);
  }

  function getToolMode(toolId) {
    if (toolId === 't5' || toolId === 't6') return 'drill';
    if (toolId === 't7') return 'laser';
    return 'stab';
  }

  function resetHoleForSpot(spot) {
    st.holeOpen = false;
    st.holeRemMm = (spot || curSpot()).mm;
  }

  // ===== 빙판 위 직접 얼음 깨기 (찍기 도구: 위아래 푹푹 / 드릴 도구: 고속 회전 + 얼음가루 / 레이저) =====
  function strikeIceAbove(mult = 1) {
    if ((screen !== 'above' && screen !== 'ice_break') || modalOpen || st.holeOpen) return;
    A().ensure();
    const spot = curSpot();
    if (typeof st.holeRemMm !== 'number' || st.holeRemMm <= 0) st.holeRemMm = spot.mm;

    const tool = curTool();
    const mode = getToolMode(tool.id);
    const atk = tool.atk + skVal('sk_ice_pow', 'atk', 0);
    const baseDmg = atk - spot.def;
    const HR = R().holeRectFor ? R().holeRectFor(spot) : R().HOLE_RECT;
    const hcx = HR.x + HR.w / 2;
    const hcy = HR.y + HR.h / 2;

    iceFx = {
      mode,
      toolId: tool.id,
      timer: mode === 'drill' ? 0.34 : mode === 'laser' ? 0.30 : 0.55,
      maxTimer: mode === 'drill' ? 0.34 : mode === 'laser' ? 0.30 : 0.55,
      crit: false
    };

    if (baseDmg <= 0 && !st.smashReady) {
      st.toolDur = Math.max(0, st.toolDur - B().ICE_BREAK.DEFLECT_DUR_COST);
      A().sfx('ice_deflect');
      R().triggerShake(5, 0.2);
      R().spawnParticles(hcx, hcy, '#facc15', 10, 95);
      R().spawnFloatText(hcx, hcy - 18, 'DEFLECT!', '#fca5a5');
      showToast(I().t('iceDeflect'));
    } else {
      const effectiveBase = Math.max(2, baseDmg);
      const critChance = 0.22 + skVal('sk_ice_pow', 'crit', 0);
      const isCrit = st.smashReady || Math.random() < critChance;
      let dmg = effectiveBase * (0.9 + Math.random() * 0.22) * (mult || 1);
      if (st.smashReady) {
        dmg = effectiveBase * skVal('sk_smash', 'mult', 1.5);
      } else if (isCrit) {
        dmg *= B().ICE_BREAK.CRIT_MULTIPLIER;
      }

      if (mode === 'drill') {
        A().sfx(isCrit ? 'ice_drill_crit' : 'ice_drill');
        R().triggerShake(isCrit ? 4.5 : 2.5, 0.24);
        R().spawnParticles(hcx, hcy, '#ffffff', isCrit ? 26 : 18, 130, { spray: true, small: true, spread: 22, gravity: 170, shard: true });
        R().spawnParticles(hcx, hcy, '#bae6fd', 10, 105, { spray: true, small: true, spread: 16, gravity: 190, shard: true });
      } else if (mode === 'laser') {
        A().sfx('ice_laser');
        R().triggerShake(3, 0.20);
        R().spawnParticles(hcx, hcy, '#38bdf8', 16, 120, { spray: true, small: true, spread: 18, gravity: 80, shard: true });
        R().spawnParticles(hcx, hcy, '#fef08a', 10, 100, { spray: true, small: true, spread: 14, gravity: 60 });
      } else {
        A().sfx(isCrit ? 'ice_stab_crit' : 'ice_stab');
        R().triggerShake(isCrit ? 6 : 3.2, isCrit ? 0.22 : 0.14);
        R().spawnParticles(hcx, hcy, isCrit ? '#fde047' : '#e0f2fe', isCrit ? 18 : 12, isCrit ? 140 : 100, { shard: true });
        R().spawnParticles(hcx, hcy, '#7dd3fc', 8, 95, { shard: true });
      }

      if (iceFx) iceFx.crit = !!isCrit;
      st.holeRemMm = Math.max(0, st.holeRemMm - dmg);
      R().spawnFloatText(hcx, hcy - 20, (isCrit ? 'CRIT! -' : '-') + Math.max(1, Math.round(dmg)) + 'mm', isCrit ? '#fde047' : '#e0f2fe');

      if (!st.smashReady) {
        const durCost = tool.tier < Math.ceil(spot.order / 1.6) ? B().ICE_BREAK.OVER_TIER_DUR_MULT : B().ICE_BREAK.HIT_DUR_COST;
        st.toolDur = Math.max(0, st.toolDur - durCost);
      }
      st.smashReady = false;
    }

    if (st.toolDur <= 0 && st.holeRemMm > 0) {
      if (tool.id === 't1') {
        st.toolDur = tool.dur;
        showToast(I().t('forkFree'), 3200);
      } else {
        st.ownedTools = st.ownedTools.filter(id => id !== tool.id);
        st.toolId = 't1';
        st.toolDur = G().TOOLS[0].dur;
        A().sfx('fail');
        showToast(I().t('toolBroken'), 3200);
        ST().save(st);
        updateHud();
        return;
      }
    }

    if (st.holeRemMm <= 0) {
      st.holeOpen = true;
      st.holeRemMm = 0;
      A().sfx('ice_break');
      R().triggerShake(8, 0.35);
      R().spawnParticles(hcx, hcy, '#e0f2fe', 26, 165);
      R().spawnParticles(hcx, hcy, '#38bdf8', 16, 140);
      R().spawnFloatText(hcx, hcy - 24, 'OPEN!', '#86efac');
      showToast(I().t('iceHoleReady'), 2400);
      ST().save(st);
    }

    updateHud();
  }

  // ===== 얼음 깨기 시작 & 입력 =====
  function startIceBreak() {
    if (screen !== 'above' || modalOpen || st.holeOpen) return;
    const spot = curSpot();
    ib = {
      step: 1,
      posX: 0.1, dirX: 1,
      posY: 0.1, dirY: 1,
      remMm: spot.mm,
      critWidth: B().ICE_BREAK.BASE_CRIT_ZONE + skVal('sk_ice_pow', 'crit', 0),
      lockedX: 0.5,
      smashActive: false
    };
    screen = 'ice_break';
    A().playBgm('calm');
    updateHud();
  }

  function handleIceBreakTap() {
    if (screen !== 'ice_break' || modalOpen) return;
    A().ensure();
    const dist = Math.abs((ib.posX || 0) - 0.5);
    const mult = dist <= 0.08 ? 1.2 : dist <= 0.22 ? 1 : 0.55;
    strikeIceAbove(mult);
    if (st.holeOpen) {
      screen = 'above';
      updateHud();
      return;
    }
    ib.step = 1;
    ib.posX = 0.08;
    ib.dirX = 1;
    updateHud();
    return;
    A().ensure();
    if (ib.step === 1) {
      ib.lockedX = ib.posX;
      ib.step = 2;
      ib.posY = 0.08;
      ib.dirY = 1;
      A().sfx('click');
      updateActionBar();
      return;
    }
    // 2단계 내려치기!
    const spot = curSpot();
    const tool = curTool();
    const atk = tool.atk + skVal('sk_ice_pow', 'atk', 0);
    const baseDmg = atk - spot.def;
    const inCrit = Math.abs(ib.lockedX - 0.5) <= (ib.critWidth / 2);
    const powerFactor = 0.55 + ib.posY * 0.55;


    if (baseDmg <= 0 && !ib.smashActive) {
      st.toolDur = Math.max(0, st.toolDur - B().ICE_BREAK.DEFLECT_DUR_COST);
      A().sfx('ice_deflect');
      R().triggerShake(5, 0.2);
      R().spawnParticles(180, 210, '#facc15', 10, 90);
      showToast(I().t('iceDeflect'));
    } else {
      const effectiveBase = Math.max(2, baseDmg);
      let dmg = effectiveBase * powerFactor;
      if (ib.smashActive) {
        dmg = effectiveBase * skVal('sk_smash', 'mult', 1.8);
        A().sfx('ice_crit');
        R().triggerShake(7, 0.26);
        R().spawnParticles(180, 220, '#38bdf8', 22, 140);
      } else if (inCrit) {
        dmg *= B().ICE_BREAK.CRIT_MULTIPLIER;
        A().sfx('ice_crit');
        R().triggerShake(5, 0.2);
        R().spawnParticles(180, 220, '#fde047', 16, 120);
      } else {
        A().sfx('ice_hit');
        R().triggerShake(2.5, 0.12);
        R().spawnParticles(180, 220, '#e0f2fe', 10, 85);
      }
      ib.remMm -= dmg;
      if (!ib.smashActive) {
        const durCost = tool.tier < Math.ceil(spot.order / 1.6) ? B().ICE_BREAK.OVER_TIER_DUR_MULT : B().ICE_BREAK.HIT_DUR_COST;
        st.toolDur = Math.max(0, st.toolDur - durCost);
      }
      ib.smashActive = false;
    }

    // 내구도 0 파손 체크
    if (st.toolDur <= 0 && ib.remMm > 0) {
      if (tool.id === 't1') {
        st.toolDur = tool.dur;
        showToast(I().t('forkFree'), 3200);
      } else {
        // 공구 파손 -> 포크로 자동 복귀 & 파손 공구 소유 해제(재구매 필요)
        st.ownedTools = st.ownedTools.filter(id => id !== tool.id);
        st.toolId = 't1';
        st.toolDur = G().TOOLS[0].dur;
        screen = 'above';
        A().sfx('fail');
        showToast(I().t('toolBroken'), 3200);
        ST().save(st);
        updateHud();
        return;
      }
    }

    // 관통 완료!
    if (ib.remMm <= 0) {
      st.holeOpen = true;
      A().sfx('ice_break');
      R().triggerShake(8, 0.35);
      R().spawnParticles(180, 240, '#e0f2fe', 28, 160);
      showToast(I().t('iceBroken'));
      enterUnderwater();
      return;
    }

    ib.step = 1;
    updateHud();
  }

  // ===== 1:2 수중 단면 진입 & 어군 스폰 =====
  function pickSpotFishPool() {
    const spotId = st.spotId;
    const night = isNightTime();
    return F().LIST.filter(f =>
      f.spots.includes(spotId) &&
      (f.time === 'all' || (night ? f.time === 'night' : f.time === 'day'))
    );
  }

  function lpReady() { return !!st && (st.lp || 0) >= 100; }
  function isBossFish(f) { return !!f && (f.type === 'boss' || !!f.bossStage); }
  function isRareFish(f) { return !!f && !isBossFish(f) && (f.type === 'hidden' || f.type === 'jackpot'); }
  function pickLpGuaranteedFish(pool) {
    const LG = B().LP_GUARANTEE || { RARE_CHANCE: 0.70, BOSS_CHANCE: 0.30 };
    const rares = pool.filter(isRareFish);
    const bosses = pool.filter(isBossFish);
    let wantBoss = Math.random() < (LG.BOSS_CHANCE || 0.30);
    let list = wantBoss ? bosses : rares;
    if (!list.length) list = wantBoss ? rares : bosses;
    if (!list.length) return null;
    return list[Math.floor(Math.random() * list.length)];
  }

  function spawnSilhouette() {
    const pool = pickSpotFishPool();
    if (!pool.length) return;
    const bait = G().BAITS.find(b => b.id === st.baitId) || G().BAITS[0];
    const rareBoost = 1 + skVal('sk_hunter', 'rare', 0) + (bait.rareBonus || 0) + (st.luckBuffSec > 0 ? (st.luckRare || 0) : 0);

    const weights = pool.map(f => {
      if (f.type === 'boss' || f.bossStage) return 0.08 * rareBoost;
      if (f.type === 'hidden') return 0.07 * rareBoost;
      if (f.type === 'jackpot') return 0.10 * rareBoost;
      return 1.0;
    });
    const total = weights.reduce((a, b) => a + b, 0);
    let r = Math.random() * total;
    let chosen = pool[0];
    for (let i = 0; i < pool.length; i++) {
      r -= weights[i];
      if (r <= 0) { chosen = pool[i]; break; }
    }
    const dir = Math.random() < 0.5 ? 1 : -1;
    // LP 100%: 다음 입질은 희귀 70% / 보스 30% 확정 (파이팅 돌입 시 소비)
    if (lpReady() && !uw.silhouettes.some(x => x.lpForced)) chosen = pickLpGuaranteedFish(pool) || chosen;
    const lpForced = lpReady() && !uw.silhouettes.some(x => x.lpForced);
    const bonusCrown = skVal('sk_hunter', 'rare', 0) * 0.08;
    const preRoll = F().rollSizeAndCrown(chosen, bonusCrown);
    uw.silhouettes.push({
      fish: chosen,
      lpForced,
      sil: chosen.sil,
      preRoll,
      crown: preRoll.crown,
      sizeVar: 0.94 + Math.random() * 0.12,
      x: dir > 0 ? -40 : R().W + 40,
      y: 230 + Math.random() * 240,
      dir,
      speed: (26 + Math.random() * 28) * (chosen.sil === 'small' ? 1.25 : 0.9) * 0.7, // v0.3.8 수중 이동 약 30% 느리게
      interest: Math.random() < 0.72,
      aiState: 'swim',
      nibblesLeft: 0,
      aiTimer: 0,
      nudgePulse: 0,
      nudgeHit: false
    });
  }

  // ===== 수심 계산 & 줄 내리기/올리기 =====
  function depthCfg() {
    const D = B().DEPTH;
    const extra = (R() && R().botPad) || 0;
    if (!extra) return D;
    return Object.assign({}, D, { HOOK_BOTTOM_Y: D.HOOK_BOTTOM_Y + extra });
  }
  function hookDepthM(y = uw.hookY) {
    const D = depthCfg();
    const r = (y - D.HOOK_TOP_Y) / (D.HOOK_BOTTOM_Y - D.HOOK_TOP_Y);
    return Math.max(0, Math.min(1, r)) * D.MAX_DEPTH_M;
  }
  function stopReelLoops() {
    if (A().stopLoop) A().stopLoop();
  }
  function beginDrop() {
    if (screen !== 'underwater' || fight || modalOpen) return;
    if (uw.linePhase === 'standby') return; // 찌 빠진 대기: 화면 터치로만 시작
    if (uw.linePhase === 'dropping') return;
    if (uw.hookY >= depthCfg().HOOK_BOTTOM_Y - 0.5) return; // 이미 바닥
    A().ensure();
    uw.linePhase = 'dropping';
    if (uw.activeBiter) { uw.activeBiter.aiState = 'flee'; uw.activeBiter = null; }
    uw.biting = false; uw.biteFish = null; uw.hookPullX = 0; uw.hookPullY = 0;
    A().startLoop('unspool');
    updateActionBar();
  }
  function endDrop() {
    dropHeld = false;
    if (uw.linePhase !== 'dropping') { A().stopLoop('unspool'); return; }
    A().stopLoop('unspool');
    // 멈춘 자리에서 바로 입질 대기 시작
    uw.linePhase = 'waiting';
    updateActionBar();
  }
  function beginRaise() {
    if (screen !== 'underwater' || fight || modalOpen) return;
    if (uw.linePhase === 'standby') return;
    if (uw.hookY <= depthCfg().HOOK_TOP_Y + 0.5) return;
    A().ensure();
    uw.linePhase = 'raising';
    if (uw.activeBiter) { uw.activeBiter.aiState = 'flee'; uw.activeBiter = null; }
    uw.biting = false; uw.biteFish = null; uw.hookPullX = 0; uw.hookPullY = 0;
    A().startLoop('wind');
    updateActionBar();
  }
  function endRaise() {
    raiseHeld = false;
    if (uw.linePhase !== 'raising') { return; }
    A().stopLoop('wind');
    uw.linePhase = uw.hookY <= depthCfg().HOOK_TOP_Y + 0.5 ? 'ready' : 'waiting';
    updateActionBar();
  }
  function startReelWind() {
    if (!fight) return;
    fight.reeling = true;
    A().startLoop('wind');
  }
  function stopReelWind() {
    if (fight) fight.reeling = false;
    A().stopLoop('wind');
  }

  function boxIsFull() {
    return st.icebox.length >= curBox().cap;
  }

  function enterUnderwater() {
    if (boxIsFull()) {
      showToast(I().t('boxFullBlock'), 2800);
      screen = 'above';
      updateHud();
      return;
    }
    const lock = fishingLockReason();
    if (lock) {
      showToast(I().t(lock === 'temp' ? 'coldLockToast' : 'hungryLockToast'), 2800);
      screen = 'above';
      updateHud();
      return;
    }
    screen = 'underwater';
    fight = null;
    stopReelLoops();
    dropHeld = false; raiseHeld = false;
    // 바늘은 항상 구멍 바로 아래(수심 0.0m)에서 시작 + 풍덩 입수 연출
    uw = { hookY: depthCfg().HOOK_TOP_Y, linePhase: 'ready', plungeTimer: 0.5, silhouettes: [], biting: false, biteFish: null, biteTimer: 0, spawnTimer: 0.4, ripples: [], hookTwitch: 0, hookPullX: 0, hookPullY: 0, activeBiter: null };
    for (let i = 0; i < 4; i++) {
      spawnSilhouette();
      uw.silhouettes[i].x = 60 + Math.random() * 240;
    }
    A().sfx('splash');
    R().spawnParticles(180, 176, '#e0f2fe', 16, 110);
    R().spawnParticles(180, 176, '#38bdf8', 10, 90);
    A().playBgm('calm');
    updateHud();
  }

  function startFight(fish, spawnedPreRoll) {
    // 미끼 1개 소모 (0이면 기본 지렁이 없이도 약한 입질 허용)
    if (st.baits[st.baitId] > 0) st.baits[st.baitId]--;
    const hungCut = 1 - skVal('sk_hunger', 'hung', 0);
    setFullness(st.fullness - B().SURVIVAL.FULLNESS_DRAIN_PER_CAST * hungCut);
    // LP 100% 확정 등장은 파이팅 돌입 시 소비
    if (lpReady()) st.lp = 0;

    const bonusCrown = skVal('sk_hunter', 'rare', 0) * 0.08;
    const preRoll = spawnedPreRoll || F().rollSizeAndCrown(fish, bonusCrown);
    const GPM = B().FIGHT.GRADE_PULL_MULT || { normal: 1, silver: 0.85, rare: 0.72, gold: 0.68, stageBoss: 0.64, boss: 0.55 };
    let gradePullMult = GPM.normal;
    if (fish.type === 'boss') gradePullMult = GPM.boss;
    else if (fish.bossStage) gradePullMult = GPM.stageBoss;
    else if (preRoll.crown === 'gold') gradePullMult = GPM.gold;
    else if (fish.type === 'hidden' || fish.type === 'jackpot') gradePullMult = GPM.rare;
    else if (preRoll.crown === 'silver') gradePullMult = GPM.silver;

    const diffScale = 0.72 + (fish.lv / 60) * 1.15 + (fish.type === 'boss' ? 0.35 : fish.type === 'hidden' ? 0.22 : fish.bossStage ? 0.16 : 0);
    fight = {
      fish,
      preRoll,
      gradePullMult,
      distance: 58,       // 0에 도달하면 포획, 100이면 도주
      tension: 24,        // 100이면 줄 끊김
      reeling: false,
      state: 'fierce',    // 'fierce' | 'angry' | 'dart_l' | 'dart_r' | 'groggy'
      stateTimer: 1.6,
      counterWindow: 0,
      counterTimer: 0,
      tensionFreeze: 0,
      diffScale,
      feedbackText: '',
      feedbackColor: '#fde047',
      feedbackTimer: 0
    };
    uw.biting = false;
    stopReelLoops();
    dropHeld = false; raiseHeld = false;
    A().playBgm('fight');
    A().sfx('bite');
    R().triggerShake(4, 0.16);
    updateHud();
  }

  function handleHookTap() {
    if (screen !== 'underwater' || fight || modalOpen) return;
    A().ensure();
    if (uw.biting && uw.biteFish && uw.linePhase === 'waiting') {
      startFight(uw.biteFish, uw.activeBiter ? uw.activeBiter.preRoll : null);
    }
  }

  function isPullAway() {
    return !!fight && (fight.state === 'dart_l' || fight.state === 'dart_r');
  }

  // 그로기 찬스 실패: 스턴 없음, 별도 패널티 없음 (v0.3.7)
  function applyBadCounter() {
    fight.state = 'fierce';
    fight.stateTimer = 1.2;
    fight.feedbackText = I().t('chanceMiss');
    fight.feedbackColor = '#fca5a5';
    fight.feedbackTimer = 0.9;
    A().sfx('counter_bad');
  }

  function handleCounter(dir) {
    if (!fight || modalOpen) return;
    if (!isPullAway()) return;
    A().ensure();
    const expected = fight.state === 'dart_l' ? 'right' : 'left';
    const CB = B().FIGHT.CHANCE_BAR || { GREEN_END: 0.5, YELLOW_END: 1.5, RED_END: 2.0, GREEN_STUN: 1.5, YELLOW_STUN: 1.0, RED_STUN: 0.5 };
    const extraGrog = skVal('sk_counter', 'gdur', 0);
    // 빼기가 뜬 순간부터 입력까지의 경과 시간
    const elapsed = Math.max(0, fight.pullElapsed || 0);
    fight.lastPullElapsed = elapsed;
    if (dir === expected && elapsed <= CB.RED_END) {
      let grade, stun, col, drop;
      if (elapsed <= CB.GREEN_END) {
        grade = 'GREEN!'; stun = CB.GREEN_STUN; col = '#4ade80'; drop = 22;
        st.stats.perfectCounters = (st.stats.perfectCounters || 0) + 1;
      } else if (elapsed <= CB.YELLOW_END) {
        grade = 'YELLOW!'; stun = CB.YELLOW_STUN; col = '#fde047'; drop = 15;
      } else {
        grade = 'RED!'; stun = CB.RED_STUN; col = '#fb7185'; drop = 9;
      }
      fight.state = 'groggy';
      fight.stateTimer = stun + extraGrog;
      fight.tension = Math.max(0, fight.tension - drop);
      fight.distance = Math.max(0, fight.distance - (stun >= 1.5 ? 4 : stun >= 1.0 ? 2.5 : 1));
      fight.grogPhys = null;
      fight.feedbackText = grade;
      fight.feedbackColor = col;
      fight.feedbackTimer = 1.0;
      A().sfx(grade === 'GREEN!' ? 'counter_perfect' : 'counter_good');
      R().triggerShake(grade === 'GREEN!' ? 6 : 3, 0.18);
      R().spawnParticles(180, 320, col, 16, 120);
    } else {
      // 방향이 틀렸거나 2초 찬스 구간을 지나 입력 -> 그로기 찬스 실패 (패널티 없음)
      applyBadCounter();
    }
    updateActionBar();
    updateHud();
  }

  function calcReleaseLp(fish, crown) {
    const LP = B().LP_RELEASE || { NORMAL: 10, RARE: 20, GOLD: 25, BOSS: 30 };
    let base = LP.NORMAL;
    if (fish && (fish.type === 'hidden' || fish.type === 'jackpot')) base = Math.max(base, LP.RARE);
    if (crown === 'gold') base = Math.max(base, LP.GOLD);
    if (fish && (fish.type === 'boss' || fish.bossStage)) base = Math.max(base, LP.BOSS);
    return Math.round(base * (1 + skVal('sk_release_lp', 'lp', 0)) * 10) / 10;
  }

  function finishCatch(fish) {
    const roll = (fight && fight.preRoll) ? fight.preRoll : F().rollSizeAndCrown(fish, skVal('sk_hunter', 'rare', 0) * 0.08);
    fight = null;
    stopReelLoops();
    const goldVal = Math.round(roll.gold * (1 + skVal('sk_gold', 'sell', 0)));

    const isNew = !st.dex[fish.id];
    const prev = st.dex[fish.id] || { count: 0, maxCm: 0, silver: false, gold: false, top3: [], goldMaxCm: 0 };
    const isRecord = !isNew && roll.cm > (prev.maxCm || 0);
    prev.count++;
    if (roll.cm > prev.maxCm) prev.maxCm = roll.cm;
    if (roll.crown === 'silver') prev.silver = true;
    if (roll.crown === 'gold') {
      prev.gold = true;
      prev.silver = true;
      if (roll.cm > (prev.goldMaxCm || 0)) prev.goldMaxCm = roll.cm;
    }
    if (!Array.isArray(prev.top3)) prev.top3 = [];
    prev.top3.push({ cm: roll.cm, crown: roll.crown });
    prev.top3.sort((a, b) => b.cm - a.cm);
    prev.top3 = prev.top3.slice(0, 3);
    st.dex[fish.id] = prev;

    // 보스 물고기 증표 획득
    let gotToken = null;
    if (fish.bossStage) {
      st.bossTokens = st.bossTokens || {};
      st.bossTokens[fish.bossStage] = (st.bossTokens[fish.bossStage] || 0) + 1;
      gotToken = fish.bossStage;
    }

    st.stats.totalCatches = (st.stats.totalCatches || 0) + 1;
    if (fish.id === 'smelt' || fish.id === 'h_white_smelt') {
      st.stats.smeltCaught = (st.stats.smeltCaught || 0) + 1;
      if (st.stats.smeltCaught >= 3 && !st.stats.bearMovedToHut) st.stats.bearHutPending = true;
    }
    st.stats.spotCatches = st.stats.spotCatches || {};
    st.stats.spotCatches[st.spotId] = (st.stats.spotCatches[st.spotId] || 0) + 1;

    gainExp(roll.exp);
    const landGrade = fish.type === 'boss'
      ? 'boss'
      : (roll.crown === 'gold' || fish.type === 'hidden' || fish.type === 'jackpot' || fish.sil === 'large')
        ? 'big'
        : 'normal';
    // 등급별 랜딩 길이: 일반 1.8초 / 희귀·월척·대물 1.5배(2.7초) / 보스 2배 이상(3.8초)
    const landDur = landGrade === 'boss' ? 3.80 : landGrade === 'big' ? 2.70 : 1.80;

    A().playBgm('calm');
    A().playLandingSfx(landGrade);
    R().triggerShake(landGrade === 'boss' ? 6 : landGrade === 'big' ? 4 : 2, 0.25);

    pendingCatch = { fish, cm: roll.cm, crown: roll.crown, gold: goldVal, exp: roll.exp, isNew, isRecord, gotToken };
    ST().save(st);

    // 등급별 랜딩 연출 (일반 / 월척·희귀 / 보스) -> 완료 후 포획 성공창
    screen = 'haul';
    haul = { fish, crown: roll.crown, grade: landGrade, timer: landDur, duration: landDur };
    updateHud();
  }

  // ===== 액티브 스킬 사용 (순수 쿨타임제: 체력·허기 소모 없음, 등급 성장형) =====
  function useActiveSkill(skillId) {
    const sk = SK().find(x => x.id === skillId);
    const lv = skLv(skillId);
    if (!sk || sk.kind !== 'active' || lv <= 0) return;
    if ((st.skillCds[skillId] || 0) > 0) return;
    if (screen !== 'underwater') return;
    if (sk.useIn === 'fight' && !fight) return;
    if (sk.useIn === 'wait' && fight) return;
    A().ensure();
    st.skillCds[skillId] = sk.cdSec;
    A().sfx('skill');
    R().spawnParticles(180, 280, '#fde047', 24, 150);
    R().triggerSkillBanner((window.ICE_ASSETS.SKILL_EMOJI[sk.icon] || '★') + ' ' + I().nameOf(sk.name).replace('★ ', ''), '#fde047');

    if (skillId === 'sk_lure') {
      st.lureBuffSec = Math.max(st.lureBuffSec || 0, skVal('sk_lure', 'dur', 30));
      st.lureFast = Math.max(st.lureFast || 0, skVal('sk_lure', 'fast', 0.30));
      if (uw.linePhase !== 'standby') spawnSilhouette();
      showToast(I().t('skillLureOn'));
    } else if (skillId === 'sk_luck') {
      st.luckBuffSec = Math.max(st.luckBuffSec || 0, skVal('sk_luck', 'dur', 30));
      st.luckRare = Math.max(st.luckRare || 0, skVal('sk_luck', 'rare', 0.6));
      showToast(I().t('skillLuckOn'));
    } else if (skillId === 'sk_release' && fight) {
      fight.tension = Math.max(0, fight.tension - skVal('sk_release', 'drop', 40));
      fight.tensionFreeze = skVal('sk_release', 'freeze', 1.5);
      fight.feedbackText = 'COOL!';
      fight.feedbackColor = '#38bdf8';
      fight.feedbackTimer = 1.0;
    } else if (skillId === 'sk_wind' && fight) {
      fight.distance = Math.max(0.5, fight.distance - skVal('sk_wind', 'pull', 14));
      fight.state = 'groggy';
      fight.stateTimer = skVal('sk_wind', 'grog', 0.8) + skVal('sk_counter', 'gdur', 0);
      fight.grogPhys = null;
      fight.feedbackText = 'POWER!';
      fight.feedbackColor = '#f97316';
      fight.feedbackTimer = 1.1;
      R().triggerShake(6, 0.22);
    }
    updateHud();
  }

  // ===== 개편 생존 헬퍼 =====
  function tempDrainPerSec(spot) {
    const SV = B().SURVIVAL;
    if (!spot || spot.order < (SV.TEMP_DRAIN_START_ORDER || 3)) return 0;
    const d = Math.abs(spot.tempC) - (SV.TEMP_DRAIN_REF_DEG || 6);
    let drain = (SV.TEMP_DRAIN_BASE || 0.04) + (SV.TEMP_DRAIN_QUAD || 0.00095) * d * d;
    if ((st.tempBuffSec || 0) > 0) drain *= (1 - tentBuffCut(st.tentTier || 1));
    else drain *= (SV.NO_BUFF_DRAIN_MULT || 3.0);
    drain *= (1 - skVal('sk_cold', 'cold', 0));
    return drain;
  }
  function fullnessPct() { return (st.fullness / maxStats().full) * 100; }
  // 새 낚시 잠금 사유: 'temp' | 'hunger' | null (체온 우선)
  function fishingLockReason() {
    if (!st) return null;
    if (st.temp < (B().SURVIVAL.COLD_BLOCK_PCT || 30)) return 'temp';
    if (fullnessPct() < (B().SURVIVAL.HUNGRY_BLOCK_PCT || 30)) return 'hunger';
    return null;
  }
  function setFullness(v) {
    const before = st.fullness;
    st.fullness = Math.max(0, Math.min(maxStats().full, v));
    const warn = B().SURVIVAL.HUNGRY_WARN_PCT || 50;
    if (before > warn && st.fullness <= warn) showToast(I().t('hungryWarn'), 2400);
    checkDeadlockRelief();
  }
  // 데드락 구제: 골드 0 + 주먹밥 0 + 아이스박스 물고기 0 + 허기 30% 미만 → 무료 구호 주먹밥 1개
  function checkDeadlockRelief() {
    if (!st) return false;
    const rice = snackTotal();
    if ((st.gold || 0) <= 0 && rice <= 0 && (!st.icebox || st.icebox.length === 0) &&
        fullnessPct() < (B().SURVIVAL.HUNGRY_BLOCK_PCT || 30)) {
      st.foods = { ...(st.foods || {}), f1: B().SURVIVAL.RELIEF_RICEBALLS || 1 };
      showToast(I().t('reliefRiceball'), 3600);
      ST().save(st);
      return true;
    }
    return false;
  }
  function showColdRapidWarn() {
    showToast(I().t('coldRapidWarn'), 3200);
    coldArrowUntil = performance.now() + 12000;
  }
  let coldArrowUntil = 0;

  // ===== 메인 프레임 루프 =====
  function step(dt) {
    if (screen === 'title' || modalOpen) {
      R().render(dt, { screen, st: st || defaultState(), spot: st ? curSpot() : S()[0], ib, uw, fight, iceFx, haul, npcView: st ? npcView() : null });
      return;
    }

    if (screen === 'haul' && haul) {
      haul.timer -= dt;
      R().render(dt, { screen, st, spot: curSpot(), ib, uw, fight, iceFx, haul, npcView: st ? npcView() : null });
      if (haul.timer <= 0) {
        const wasGold = haul.crown === 'gold' || (haul.fish && haul.fish.type === 'boss');
        haul = null;
        screen = 'underwater';
        uw.hookY = depthCfg().HOOK_TOP_Y;
        uw.linePhase = 'ready';
        A().sfx(wasGold ? 'gold_crown' : 'catch');
        openModal('catch');
      }
      return;
    }

    const spot = curSpot();
    const mx = maxStats();

    // 1. 15분 스타듀 시계 (메뉴/모달 없을 때만 흐름)
    st.clockSec += dt * 2; // v0.6 하루 시간 흐름 2배 (실시간 dt는 그대로)
    if (st.clockSec >= B().CLOCK.DAY_TOTAL_SEC) {
      st.clockSec -= B().CLOCK.DAY_TOTAL_SEC;
      st.day++;
    }

    // 2. 버프 & 쿨타임 감소
    const buffBefore = st.tempBuffSec || 0;
    if (st.tempBuffSec > 0) st.tempBuffSec = Math.max(0, st.tempBuffSec - dt);
    if (buffBefore > 0 && st.tempBuffSec <= 0 && spot.order >= (B().SURVIVAL.TEMP_DRAIN_START_ORDER || 3)) {
      // 5분 버프 종료: 방한 해제 + 급감 경고
      showColdRapidWarn();
    }
    if (st.digestCd > 0) st.digestCd = Math.max(0, st.digestCd - dt);
    if (st.lureBuffSec > 0) st.lureBuffSec = Math.max(0, st.lureBuffSec - dt);
    if (st.lureBuffSec <= 0) st.lureFast = 0;
    if (st.luckBuffSec > 0) st.luckBuffSec = Math.max(0, st.luckBuffSec - dt);
    if (st.luckBuffSec <= 0) st.luckRare = 0;
    if (iceFx && iceFx.timer > 0) { iceFx.timer = Math.max(0, iceFx.timer - dt); }
    for (const k of Object.keys(st.skillCds)) {
      if (st.skillCds[k] > 0) st.skillCds[k] = Math.max(0, st.skillCds[k] - dt);
    }

    // 3. 체온 감소 (개편 공식)
    // 1~2지역 0 / 3~12지역 0.04 + 0.00095×(|기온|-6)^2
    // 5분 버프 중: 텐트 방한 경감 적용 / 버프 없음: 방한 해제 + ×3.0 급감
    // 얼음 깨기 중에는 체온 감소 일시 정지
    if (screen !== 'ice_break') {
      const drain = tempDrainPerSec(spot);
      if (drain > 0) st.temp = Math.max(0, st.temp - drain * dt);
    }

    // 4. 얼음 깨기 게이지 왕복
    if (screen === 'ice_break') {
      if (ib.step === 1) {
        ib.posX += ib.dirX * B().ICE_BREAK.BAR_SPEED_X * dt;
        if (ib.posX >= 1) { ib.posX = 1; ib.dirX = -1; }
        else if (ib.posX <= 0) { ib.posX = 0; ib.dirX = 1; }
      } else {
        ib.posY += ib.dirY * B().ICE_BREAK.BAR_SPEED_Y * dt;
        if (ib.posY >= 1) { ib.posY = 1; ib.dirY = -1; }
        else if (ib.posY <= 0) { ib.posY = 0; ib.dirY = 1; }
      }
    }

    // 5. 수중: 줄 내리기/올리기 & 멈춘 수심에서 입질 대기
    if (screen === 'underwater' && !fight) {
      if (uw.plungeTimer > 0) uw.plungeTimer = Math.max(0, uw.plungeTimer - dt);
      const D = depthCfg();
      const fastMult = (st.lureBuffSec > 0 ? (1 + st.lureFast) : 1);
      uw.spawnTimer -= dt * fastMult;
      if (uw.spawnTimer <= 0 && uw.silhouettes.length < 5) {
        spawnSilhouette();
        uw.spawnTimer = 2.0 + Math.random() * 1.8;
      }

      if (uw.linePhase === 'dropping') {
        uw.hookY = Math.min(D.HOOK_BOTTOM_Y, uw.hookY + D.DROP_SPEED * dt);
        if (uw.hookY >= D.HOOK_BOTTOM_Y) {
          // 바닥 도달 -> 그 자리에서 멈춤
          A().stopLoop('unspool');
          uw.linePhase = 'waiting';
          updateActionBar();
        }
      } else if (uw.linePhase === 'raising') {
        uw.hookY = Math.max(D.HOOK_TOP_Y, uw.hookY - D.RAISE_SPEED * dt);
        if (uw.hookY <= D.HOOK_TOP_Y) {
          A().stopLoop('wind');
          uw.linePhase = 'ready';
          updateActionBar();
        }
      }
      const waiting = uw.linePhase === 'waiting';

      if (uw.hookTwitch > 0) uw.hookTwitch = Math.max(0, uw.hookTwitch - dt);
      if (uw.ripples && uw.ripples.length) {
        for (let r = uw.ripples.length - 1; r >= 0; r--) {
          uw.ripples[r].life -= dt;
          if (uw.ripples[r].life <= 0) uw.ripples.splice(r, 1);
        }
      }
      if (uw.biting) {
        uw.biteTimer -= dt;
        if (uw.biteTimer <= 0 || !waiting) {
          if (uw.activeBiter) { uw.activeBiter.aiState = 'flee'; uw.activeBiter = null; }
          uw.biting = false;
          uw.biteFish = null;
          uw.hookPullX = 0; uw.hookPullY = 0;
          updateActionBar();
        }
      }
      for (let i = uw.silhouettes.length - 1; i >= 0; i--) {
        const sh = uw.silhouettes[i];
        const fishHalf = sh.sil === 'large' ? 34 : sh.sil === 'weird' ? 27 : sh.sil === 'mid' ? 23 : 15;
        if (sh.nudgePulse > 0) sh.nudgePulse = Math.max(0, sh.nudgePulse - dt * 3.5);

        if (sh.aiState === 'flee') {
          sh.x += sh.dir * sh.speed * 2.5 * dt;
        } else if (sh.aiState === 'chomp') {
          if (!uw.biting || !waiting) {
            sh.aiState = 'flee';
          } else {
            sh.x = 180 - sh.dir * (fishHalf * 0.85);
            sh.y = uw.hookY + 10;
          }
        } else if (sh.aiState === 'nibble') {
          if (!waiting) {
            sh.aiState = 'flee';
            if (uw.activeBiter === sh) uw.activeBiter = null;
          } else {
            sh.aiTimer += dt;
            const cycle = 0.52 / 0.7; // v0.3.8 입질 톡톡 약 30% 느리게
            const p = Math.min(1, sh.aiTimer / cycle);
            const standX = 180 - sh.dir * (fishHalf + 14);
            const lunge = p < 0.35 ? (p / 0.35) : p < 0.65 ? 1 - ((p - 0.35) / 0.30) : 0;
            sh.x = standX + sh.dir * lunge * 13;
            sh.y += (uw.hookY - sh.y) * Math.min(1, dt * 8);
            if (p >= 0.32 && !sh.nudgeHit) {
              sh.nudgeHit = true;
              sh.nudgePulse = 1;
              uw.hookTwitch = 0.22;
              uw.ripples.push({ x: 180, y: uw.hookY, r: 5, life: 0.45, maxLife: 0.45, big: false });
              A().sfx('nibble');
            }
            if (sh.aiTimer >= cycle) {
              sh.aiTimer = 0;
              sh.nudgeHit = false;
              sh.nibblesLeft--;
              if (sh.nibblesLeft <= 0) {
                sh.aiState = 'chomp';
                uw.biting = true;
                uw.biteFish = sh.fish;
                uw.biteTimer = 2.0;
                uw.hookPullX = -sh.dir * 8;
                uw.hookPullY = 12;
                uw.ripples.push({ x: 180, y: uw.hookY, r: 8, life: 0.65, maxLife: 0.65, big: true });
                R().spawnParticles(180, uw.hookY, '#e0f2fe', 14, 95);
                R().triggerShake(3.5, 0.22);
                A().sfx('bite');
                updateActionBar();
              }
            }
          }
        } else if (sh.aiState === 'approach') {
          if (!waiting) {
            sh.aiState = 'swim';
            if (uw.activeBiter === sh) uw.activeBiter = null;
          } else {
            const standX = 180 - sh.dir * (fishHalf + 14);
            const dx = standX - sh.x;
            const dy = uw.hookY - sh.y;
            const dist = Math.hypot(dx, dy);
            const step = Math.max(46, sh.speed * 1.45) * dt;
            if (dist <= step + 2) {
              sh.x = standX; sh.y = uw.hookY;
              sh.aiState = 'nibble';
              sh.nibblesLeft = 1 + Math.floor(Math.random() * 3);
              sh.aiTimer = 0;
              sh.nudgeHit = false;
            } else {
              sh.x += (dx / dist) * step;
              sh.y += (dy / dist) * step;
            }
          }
        } else {
          sh.x += sh.dir * sh.speed * dt;
          const dy = Math.abs(sh.y - uw.hookY);
          if (waiting && sh.interest && dy < D.MID_RANGE && dy > 2) {
            sh.y += Math.sign(uw.hookY - sh.y) * Math.min(dy, D.APPROACH_SPEED * dt);
          }
          if (waiting && !uw.biting && !uw.activeBiter && sh.interest && Math.abs(sh.x - 180) < 76 && dy < D.FAR_RANGE) {
            const bait = G().BAITS.find(b => b.id === st.baitId) || G().BAITS[0];
            const depthMult = dy < D.NEAR_RANGE ? 1.8 : dy < D.MID_RANGE ? 0.9 : 0.16;
            if (Math.random() < (0.045 + bait.biteBonus * 0.08) * fastMult * depthMult) {
              sh.dir = sh.x <= 180 ? 1 : -1;
              sh.aiState = 'approach';
              uw.activeBiter = sh;
            }
          }
        }
        if (sh.x < -75 || sh.x > R().W + 75) {
          if (uw.activeBiter === sh) uw.activeBiter = null;
          uw.silhouettes.splice(i, 1);
        }
      }
    }

    // 6. 힘겨루기 (4종 표정 상태 머신)
    if (screen === 'underwater' && fight) {
      if (fight.feedbackTimer > 0) fight.feedbackTimer = Math.max(0, fight.feedbackTimer - dt);
      if (fight.tensionFreeze > 0) fight.tensionFreeze = Math.max(0, fight.tensionFreeze - dt);

      const rodNow = curRod();
      const rodPow = rodNow.power * (1 + skVal('sk_reel', 'pull', 0));
      // 릴 인장강도 × 텐션 안정 스킬 × 낚싯대 버팀(내구 단계)
      const lineRes = curReel().tensile * (1 + skVal('sk_tension', 'ten', 0)) * rodHold(rodNow);
      // 낚싯대 힘: 힘이 센 낚싯대일수록 같은 물고기를 끌 때 부하가 덜 오른다
      const rodEase = 1 / Math.sqrt(Math.max(0.5, rodNow.power));

      fight.stateTimer -= dt;
      if (isPullAway()) {
        // 빼기 찬스 바가 끝(RED_END)을 지나면 입력 없이 찬스를 넘기고 힘싸움으로 돌아간다.
        fight.pullElapsed = (fight.pullElapsed || 0) + dt;
        const chanceEnd = ((B().FIGHT.CHANCE_BAR && B().FIGHT.CHANCE_BAR.RED_END) || 2.0);
        if (fight.pullElapsed > chanceEnd) {
          applyBadCounter();
          updateActionBar();
        }
        const slip = B().FIGHT.PULL_SLIP_PER_SEC * fight.diffScale;
        fight.distance += slip * dt;
        if (fight.tensionFreeze <= 0) fight.tension += B().FIGHT.PULL_TENSION_PER_SEC * fight.diffScale * rodEase * dt / Math.sqrt(lineRes);
      } else if (fight.stateTimer <= 0) {
        // 다음 행동 패턴 선택 (화난 버티기 / 좌·우 빼기 / 기세등등)
        const r = Math.random();
        if (r < 0.34) {
          fight.state = 'angry';
          fight.stateTimer = 1.5 + Math.random() * 0.9;
        } else if (r < 0.76) {
          fight.state = Math.random() < 0.5 ? 'dart_l' : 'dart_r';
          fight.pullElapsed = 0;
          fight.counterWindow = B().FIGHT.PULL_GRADES.GOOD_SEC;
          fight.counterTimer = fight.counterWindow;
          fight.stateTimer = 999;
        } else {
          fight.state = 'fierce';
          fight.stateTimer = 1.3 + Math.random() * 0.8;
        }
        updateActionBar();
      }


      if (fight.reeling) {

        if (fight.state === 'angry') {
          // 화난 버티기 중 릴 감기 -> 거리 0, 텐션 폭증!
          const angPen = 1 - skVal('sk_tension', 'ang', 0);
          const up = (B().FIGHT.BASE_TENSION_UP * B().FIGHT.ANGRY_TENSION_MULT * fight.diffScale * angPen * rodEase) / lineRes;
          if (fight.tensionFreeze <= 0) fight.tension += up * dt;
        } else {
          const grogMult = fight.state === 'groggy' ? (B().FIGHT.GROGGY_PULL_MULT + skVal('sk_reel', 'grog', 0)) : 1.0;
          const gradeMult = fight.gradePullMult || 1.0;
          fight.distance -= (B().FIGHT.BASE_PULL_SPEED * rodPow * grogMult * gradeMult / Math.max(0.7, fight.diffScale * 0.85)) * dt;
          if (fight.tensionFreeze <= 0) {
            const tenUp = (B().FIGHT.BASE_TENSION_UP * fight.diffScale * (fight.state === 'groggy' ? 0.35 : 1.0) * rodEase) / lineRes;
            fight.tension += tenUp * dt;
          }
        }
      } else {
        // 릴 놓으면 텐션 하락, 물고기는 조금씩 도망
        fight.tension = Math.max(0, fight.tension - B().FIGHT.BASE_TENSION_DOWN * Math.sqrt(lineRes) * dt);
        const flee = fight.state === 'groggy' ? 1.5 : (5.5 * fight.diffScale);
        fight.distance += flee * dt;
      }

      // 승패 판정
      if (fight.tension >= B().FIGHT.SNAP_TENSION) {
        fight = null;
        stopReelLoops();
        A().playBgm('calm');
        A().sfx('fail');
        R().triggerShake(6, 0.25);
        showToast(rodStrainFail(), 2800);
        updateHud();
      } else if (fight.distance >= B().FIGHT.ESCAPE_DISTANCE) {
        fight = null;
        stopReelLoops();
        A().playBgm('calm');
        A().sfx('fail');
        showToast(I().t('fishEscaped'), 2200);
        updateHud();
      } else if (fight.distance <= 0) {
        finishCatch(fight.fish);
      }
    }

    R().render(dt, { screen, st, spot, ib, uw, fight, iceFx, haul, npcView: st ? npcView() : null });
    updateLiveBars();
  }

  function loop(ts) {
    const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
    lastTs = ts;
    step(dt);
    requestAnimationFrame(loop);
  }

  // ===== HUD & UI 갱신 =====
  function updateLiveBars() {
    if (!st || screen === 'title') return;
    const mx = maxStats();
    setBar('gTemp', st.temp);
    setBar('gFull', (st.fullness / mx.full) * 100);
    setBar('gLp', st.lp);
    const lpBox = document.getElementById('lpFeverBox');
    const lpTag = document.getElementById('lpFeverTag');
    const isFever = st.lp >= 100;
    if (lpBox) lpBox.classList.toggle('fever-max', isFever);
    if (lpTag) lpTag.textContent = isFever ? I().t('lpReadyBadge') : Math.floor(st.lp) + '%';

    const clk = document.getElementById('hudClock');
    if (clk) {
      clk.textContent = `D${st.day} ${formatClock()} ${I().t('dayPhase.' + getClockPhase())}`;
    }
    // 체온 유지 버프 타이머 (5:00 형식, 30초 이하 주황 강조)
    const bt = document.getElementById('tempBuffTimer');
    if (bt) {
      const left = st.tempBuffSec || 0;
      const coldZone = curSpot().order >= (B().SURVIVAL.TEMP_DRAIN_START_ORDER || 3);
      if (left > 0) {
        const sec = Math.ceil(left);
        bt.hidden = false;
        bt.textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
        bt.classList.toggle('warn', left <= (B().SURVIVAL.TEMP_BUFF_WARN_SEC || 30));
        bt.classList.remove('off');
      } else if (coldZone) {
        bt.hidden = false;
        bt.textContent = I().t('tempBuffOff');
        bt.classList.remove('warn');
        bt.classList.add('off');
      } else {
        bt.hidden = true;
      }
    }
    const tempEl = document.getElementById('gTemp');
    if (tempEl) tempEl.classList.toggle('low', st.temp < (B().SURVIVAL.COLD_BLOCK_PCT || 30));
    const fullEl = document.getElementById('gFull');
    if (fullEl) fullEl.classList.toggle('low', fullnessPct() < (B().SURVIVAL.HUNGRY_BLOCK_PCT || 30));
    syncStandbyCue();
    syncTentArrow();
    refreshFishBarLive();

    // 줄 내리는 동안 실시간 수심 표시
    if (screen === 'underwater' && !fight) {
      const tag = document.querySelector('#actionBar .depth-tag');
      if (tag) tag.textContent = ' · ' + I().t('depthLabel') + ' ' + hookDepthM().toFixed(1) + I().t('depthUnit');
    }

    const fBars = document.getElementById('fightBars');
    if (fBars) {
      // 째기는 화살표만 추가한다. 낚아올리는 현황(PULL/TENS)은 째기 중에도 유지.
      fBars.hidden = !fight;
      if (fight) {
        setBar('fDistBar', Math.max(0, 100 - fight.distance));
        setBar('fTenBar', fight.tension);
        const stTxt = document.getElementById('fightExprText');
        if (stTxt) {
          const map = { fierce:'exprFierce', angry:'exprAngry', dart_l:'exprDartL', dart_r:'exprDartR', groggy:'exprGroggy' };
          stTxt.textContent = I().t(map[fight.state] || 'exprFierce');
        }
      }
    }
  }

  function setBar(id, pct) {
    const el = document.getElementById(id);
    if (el) el.style.width = Math.max(0, Math.min(100, pct)) + '%';
  }

  function updateHud() {
    const titleEl = document.getElementById('titleOverlay');
    const playHud = document.getElementById('playHud');
    const bottomDock = document.getElementById('bottomDock');
    const isTitle = screen === 'title';
    fitStageCanvas();

    if (titleEl) titleEl.hidden = !isTitle;
    if (playHud) playHud.hidden = isTitle;
    if (bottomDock) bottomDock.hidden = isTitle;

    if (isTitle) {
      const hasSave = !!ST().load();
      const btnCont = document.getElementById('btnContinue');
      if (btnCont) btnCont.hidden = !hasSave;
      { const tm = document.getElementById('titleMain'); tm.textContent = I().t('gameTitle'); tm.dataset.text = tm.textContent; }
      document.getElementById('titleSub').textContent = I().t('gameSubtitle');
      document.getElementById('titleZone').textContent = I().t('expeditionTag');
      document.getElementById('btnContinue').textContent = I().t('continueGame');
      document.getElementById('btnNewGame').textContent = I().t('newGame');
      document.getElementById('btnTitleSettings').textContent = '⚙ ' + I().t('settings');
      document.getElementById('btnTitleHub').textContent = I().t('backToHub');
      document.querySelectorAll('#titleLang button').forEach(b => b.classList.toggle('on', b.dataset.lang === I().getLang()));
      return;
    }

    const spot = curSpot();
    document.getElementById('hudSpot').textContent = `${spot.order}. ${I().nameOf(spot.name)} (${spot.tempC}°C)`;
    document.getElementById('hudLvGold').textContent = `${I().t('lv')}${st.lv} · ${st.gold.toLocaleString()}${I().t('gold')} · ${I().t('sp')} ${st.sp}`;
    const isFishing = (screen === 'underwater' || screen === 'haul' || screen === 'ice_break');
    const navGrid = document.getElementById('navGrid');
    if (navGrid) navGrid.hidden = isFishing;
    const stopBtn = document.getElementById('btnStopFish');
    if (stopBtn) {
      stopBtn.hidden = !(screen === 'underwater' || screen === 'ice_break');
      stopBtn.textContent = I().t('stopFishing');
    }

    const tool = curTool();
    const hudGear = document.getElementById('hudGear');
    if (hudGear) {
      hudGear.textContent = isFishing
        ? `🧊 ${st.icebox.length}/${curBox().cap}`
        : `⛏ ${I().nameOf(tool.name)} (${Math.ceil(st.toolDur)}/${tool.dur}) · 🧊 ${st.icebox.length}/${curBox().cap}`;
    }

    // 게이지 라벨
    ['temp','full','lp'].forEach(k => {
      const el = document.getElementById('lbl_' + k);
      if (el) el.textContent = I().t('gauges.' + k);
    });

    // 하단 2줄 4칸 메뉴 버튼 라벨
    const navMap = {
      btnNavChar: '👤 ' + I().t('charInfo'),
      btnNavSkills: '⭐ ' + I().t('skills') + (st.sp > 0 ? `(${st.sp})` : ''),
      btnNavShop: '🏪 ' + I().t('shop'),
      btnNavMap: '🗺 ' + I().t('worldMap'),
      btnNavQuests: '📜 ' + I().t('quests'),
      btnNavBox: '🧊 ' + I().t('icebox'),
      btnNavDex: '🐟 ' + I().t('tank')
    };
    for (const [id, txt] of Object.entries(navMap)) {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    }

    updateActionBar();
    updateLiveBars();
  }

  // ===== 수중 하단 바 (개편) =====
  // 입질 대기·찌 빠진 대기: [대기 스킬 2칸(집어·행운) | 주먹밥 · 미끼 변경]
  // 파이팅 중: [파이팅 스킬 2칸(텐션 완화·감기 강화)]
  let fishBarSig = '';
  function fishSkillBtnHtml(id) {
    const sk = SK().find(x => x.id === id);
    if (!sk) return '';
    const lv = skLv(id);
    const cd = Math.ceil(st.skillCds[id] || 0);
    const emo = window.ICE_ASSETS.SKILL_EMOJI[sk.icon] || '★';
    const locked = lv <= 0;
    return '<button type="button" class="fish-slot skill' + (locked ? ' locked' : '') + (cd > 0 ? ' on-cd' : '') + '" data-act="skill" data-id="' + id + '" data-skill-slot="' + id + '"' + (locked ? ' disabled' : '') + '>' +
      '<span class="fs-ico">' + (locked ? '🔒' : emo) + '</span>' +
      '<span class="fs-name">' + skShortName(sk) + (locked ? '' : ' ' + lv) + '</span>' +
      '<span class="fs-sub" data-cd-for="' + id + '">' + (locked ? I().t('skillLockedShort') : (cd > 0 ? cd + 's' : I().t('skillReadyShort'))) + '</span></button>';
  }
  function renderFishBarHtml() {
    if (fight) {
      return '<div class="fish-bar fight-mode">' + fishSkillBtnHtml('sk_release') + fishSkillBtnHtml('sk_wind') + '</div>';
    }
    const food = curSnack();
    const rice = snackCount(food.id);
    const dcd = Math.ceil(st.digestCd || 0);
    const bait = G().BAITS.find(b => b.id === st.baitId) || G().BAITS[0];
    const riceSub = dcd > 0 ? I().t('digestShort').replace('{sec}', String(dcd)) : 'x' + rice;
    const canSwap = snackTotal() > 0 && G().FOODS.some(f => f.id !== food.id && snackCount(f.id) > 0);
    return '<div class="fish-bar wait-mode">' + fishSkillBtnHtml('sk_lure') + fishSkillBtnHtml('sk_luck') +
      '<span class="fish-bar-div" aria-hidden="true"></span>' +
      '<span class="fish-food-wrap"><button type="button" class="fish-slot food' + (rice <= 0 || dcd > 0 ? ' on-cd' : '') + '" data-act="eat_rice">' +
        '<span class="fs-ico" data-food-ico>' + snackIco(food.id) + '</span><span class="fs-name" data-food-name>' + I().nameOf(food.name) + '</span><span class="fs-sub" data-rice-sub>' + riceSub + '</span></button>' +
        (canSwap ? '<button type="button" class="food-swap" data-act="food_swap" aria-label="' + I().t('foodSwap') + '">⇄</button>' : '') + '</span>' +
      '<button type="button" class="fish-slot bait" data-act="bait_change">' +
        '<span class="fs-ico">🪱</span><span class="fs-name">' + I().t('baitChange') + '</span><span class="fs-sub" data-bait-sub>' + I().nameOf(bait.name) + ' x' + ((st.baits && st.baits[bait.id]) || 0) + '</span></button>' +
      '</div>';
  }
  function fishBarSignature() {
    const ids = fight ? ['sk_release', 'sk_wind'] : ['sk_lure', 'sk_luck'];
    return [screen, fight ? 'f' : 'w', st.baitId, curSnack().id, snackTotal(), I().getLang()].concat(ids.map(id => id + skLv(id) + (((st.skillCds[id] || 0) > 0) ? 'c' : 'r'))).join('|');
  }
  function refreshFishBarLive() {
    if (screen !== 'underwater' || !st) return;
    const bar = document.getElementById('actionBar');
    if (!bar || !bar.querySelector('.fish-bar')) return;
    if (fishBarSignature() !== fishBarSig) { updateActionBar(); return; }
    bar.querySelectorAll('[data-cd-for]').forEach(el => {
      const id = el.dataset.cdFor;
      if (skLv(id) <= 0) return;
      const cd = Math.ceil(st.skillCds[id] || 0);
      el.textContent = cd > 0 ? cd + 's' : I().t('skillReadyShort');
      const btn = el.closest('.fish-slot');
      if (btn) btn.classList.toggle('on-cd', cd > 0);
    });
    const rs = bar.querySelector('[data-rice-sub]');
    if (rs) {
      const rice = snackCount(curSnack().id);
      const dcd = Math.ceil(st.digestCd || 0);
      rs.textContent = dcd > 0 ? I().t('digestShort').replace('{sec}', String(dcd)) : 'x' + rice;
      rs.closest('.fish-slot').classList.toggle('on-cd', rice <= 0 || dcd > 0);
    }
    const bs = bar.querySelector('[data-bait-sub]');
    if (bs) {
      const bait = G().BAITS.find(b => b.id === st.baitId) || G().BAITS[0];
      bs.textContent = I().nameOf(bait.name) + ' x' + ((st.baits && st.baits[bait.id]) || 0);
    }
  }
  // v0.61 간편음식: 주먹밥(f1) · 육포(jk1)
  function snackCount(id) { return (st.foods && st.foods[id]) || 0; }
  function snackTotal() { return G().FOODS.reduce((a, f) => a + snackCount(f.id), 0); }
  function snackIco(id) { return id === 'jk1' ? '🥩' : '🍙'; }
  function curSnack() {
    let id = st.foodSel === 'jk1' ? 'jk1' : 'f1';
    // 고른 음식이 없고 다른 간편음식이 있으면 그쪽을 보여 준다
    if (snackCount(id) <= 0) {
      const other = G().FOODS.find(f => f.id !== id && snackCount(f.id) > 0);
      if (other) id = other.id;
    }
    return G().FOODS.find(x => x.id === id) || G().FOODS[0];
  }
  function swapSnack() {
    const cur = curSnack();
    const other = G().FOODS.find(f => f.id !== cur.id && snackCount(f.id) > 0);
    if (!other) return;
    st.foodSel = other.id;
    A().sfx('click'); ST().save(st);
    updateActionBar();
  }
  // 간편음식 먹기 (주먹밥 허기 +20%·소화 60초 / 육포 허기 +10%·소화 30초, 체온 회복 없음)
  function eatRiceball(foodId) {
    const f = foodId ? (G().FOODS.find(x => x.id === foodId) || curSnack()) : curSnack();
    if (!f) return false;
    if ((st.digestCd || 0) > 0) { showToast(I().t('digestWait').replace('{sec}', String(Math.ceil(st.digestCd))), 2200); return false; }
    if (snackCount(f.id) <= 0) { showToast(I().t('noFoodInBag')); checkDeadlockRelief(); return false; }
    if (st.fullness >= maxStats().full) { showToast(I().t('fullAlready'), 2000); return false; }
    st.foods[f.id]--;
    setFullness(st.fullness + f.full);
    st.digestCd = f.digestSec || 60;
    playEatFx(snackIco(f.id), I().nameOf(f.name) + ' +' + f.full + '%');
    A().sfx('click'); ST().save(st);
    checkDeadlockRelief();
    return true;
  }
  function cycleBait() {
    const owned = G().BAITS.filter(b => ((st.baits && st.baits[b.id]) || 0) > 0);
    if (!owned.length) { showToast(I().t('noBaitOwned'), 2200); return; }
    const idx = owned.findIndex(b => b.id === st.baitId);
    const next = owned[(idx + 1) % owned.length];
    st.baitId = next.id;
    A().sfx('click'); ST().save(st);
    showToast('🪱 ' + I().nameOf(next.name) + ' x' + st.baits[next.id], 1600);
    updateActionBar();
  }
  // 먹기 연출
  let eatFxTimer = null;
  function playEatFx(ico, text) {
    const stage = document.querySelector('.stage-wrap');
    if (!stage) return;
    let el = document.getElementById('eatFx');
    if (!el) {
      el = document.createElement('div');
      el.id = 'eatFx';
      el.className = 'eat-fx';
      stage.appendChild(el);
    }
    el.innerHTML = '<span class="eat-fx-ico">' + ico + '</span><span class="eat-fx-txt">' + text + '</span>';
    el.classList.remove('show');
    void el.offsetWidth;
    el.classList.add('show');
    clearTimeout(eatFxTimer);
    eatFxTimer = setTimeout(() => el.classList.remove('show'), 1500);
  }

  // ===== 포획 후 찌 빠진 대기 & 30% 미만 잠금 =====
  function enterCatchStandby() {
    if (screen !== 'underwater') return;
    fight = null;
    stopReelLoops();
    dropHeld = false; raiseHeld = false;
    uw.linePhase = 'standby';
    uw.hookY = depthCfg().HOOK_TOP_Y;
    uw.plungeTimer = 0;
    uw.biting = false; uw.biteFish = null;
    if (uw.activeBiter) { uw.activeBiter.aiState = 'flee'; uw.activeBiter = null; }
    uw.hookPullX = 0; uw.hookPullY = 0;
    checkDeadlockRelief();
    updateHud();
  }
  function handleStandbyTap() {
    if (screen !== 'underwater' || fight || modalOpen || uw.linePhase !== 'standby') return;
    A().ensure();
    const lock = fishingLockReason();
    if (lock) {
      // 강제 귀환 없음: 터치하면 빙판 대기 화면으로 돌아가 텐트 휴식·요리를 하도록 안내
      screen = 'above';
      stopReelLoops();
      A().playBgm('calm');
      if (lock === 'temp') coldArrowUntil = performance.now() + 15000;
      updateHud();
      showToast(I().t(lock === 'temp' ? 'coldLockBack' : 'hungryLockBack'), 3000);
      checkDeadlockRelief();
      return;
    }
    if (boxIsFull()) {
      screen = 'above';
      updateHud();
      showToast(I().t('boxFullBlock'), 2800);
      return;
    }
    // 찌 투입 · 새 낚시 시작
    uw.linePhase = 'ready';
    uw.hookY = depthCfg().HOOK_TOP_Y;
    uw.plungeTimer = 0.5;
    A().sfx('splash');
    R().spawnParticles(180, 176, '#e0f2fe', 16, 110);
    updateHud();
  }
  function syncStandbyCue() {
    const stage = document.querySelector('.stage-wrap');
    if (!stage) return;
    let el = document.getElementById('standbyCue');
    const show = !!st && screen === 'underwater' && !fight && !modalOpen && uw && uw.linePhase === 'standby';
    if (!el) {
      if (!show) return;
      el = document.createElement('div');
      el.id = 'standbyCue';
      el.className = 'standby-cue';
      stage.appendChild(el);
    }
    el.hidden = !show;
    if (!show) return;
    const lock = fishingLockReason();
    const key = lock === 'temp' ? 'standbyColdLock' : lock === 'hunger' ? 'standbyHungryLock' : 'standbyTouch';
    const txt = I().t(key);
    if (el.textContent !== txt) el.textContent = txt;
    el.classList.toggle('locked', !!lock);
    el.dataset.lock = lock || '';
  }
  // 텐트 방향 화살표: 빙판 화면에서 버프 없이 급감 중이거나 체온 30% 미만일 때
  function syncTentArrow() {
    const stage = document.querySelector('.stage-wrap');
    if (!stage) return;
    let el = document.getElementById('tentArrow');
    const coldZone = !!st && curSpot().order >= (B().SURVIVAL.TEMP_DRAIN_START_ORDER || 3);
    const rapid = coldZone && (st.tempBuffSec || 0) <= 0;
    const show = !!st && screen === 'above' && !modalOpen && (rapid || st.temp < (B().SURVIVAL.COLD_BLOCK_PCT || 30)) && curSpot().order >= 3;
    if (!el) {
      if (!show) return;
      el = document.createElement('div');
      el.id = 'tentArrow';
      el.className = 'tent-arrow';
      stage.appendChild(el);
    }
    el.hidden = !show;
    if (!show) return;
    const tr = R().tentRectFor ? R().tentRectFor(curSpot()) : R().TENT_RECT;
    const stageEl = stage;
    const m = stageSceneMap(stageEl);
    const lx = tr.x + (tr.size || 112) * 0.5;
    const ly = tr.y - 6;
    el.style.left = (m.ox + lx * m.scale) + 'px';
    el.style.top = (m.oy + (m.pad + ly) * m.scale) + 'px';
    el.innerHTML = '<span class="tent-arrow-ico">⬇</span><span class="tent-arrow-txt">' + I().t('tentArrowLabel') + '</span>';
  }

  // ===== 3지역 목수 너구리 체온·허기 튜토리얼 (1회) =====
  let s3IntroStep = -1;
  let s3IntroSpot = null;
  function maybeS3SurvivalIntro(sp) {
    if (!st || !st.stats || st.stats.seenS3SurvivalIntro) return false;
    st.stats.seenS3SurvivalIntro = true;
    ST().save(st);
    s3IntroStep = 0;
    s3IntroSpot = sp;
    showS3Intro();
    return true;
  }
  function showS3Intro() {
    const keys = ['s3Intro1', 's3Intro2', 's3Intro3', 's3Intro4'];
    const last = s3IntroStep >= keys.length - 1;
    openModal('dialogue', {
      npcId: 'raccoon',
      speaker: '🦝 ' + I().nameOf({ ko: '목수 너구리', en: 'Carpenter Raccoon', ja: '大工のタヌキ' }),
      text: I().t(keys[Math.max(0, s3IntroStep)]),
      actionsHtml: `<button type="button" class="px-btn sm primary" data-mact="s3_intro_next">${last ? I().t('confirm') : I().t('nextBtn')} ▶</button>`
    });
  }
  function advanceS3Intro() {
    s3IntroStep++;
    if (s3IntroStep < 4) { showS3Intro(); return; }
    s3IntroStep = -1;
    closeModal();
    const sp = s3IntroSpot;
    s3IntroSpot = null;
    if (sp && sp.id === 's3' && !isDevMode() && (st.tentTier || 1) < 2) openRaccoonTentDialogue(sp, false);
  }

  function updateStageOverlays() {
    const hookBtn = document.getElementById('btnStageHook');
    const cL = document.getElementById('btnCounterLeft');
    const cR = document.getElementById('btnCounterRight');
    const showHook = (screen === 'underwater' && !fight && !modalOpen && uw.biting && uw.linePhase === 'waiting');
    // v0.3.8 HOOKING ! 버튼은 띄우지 않는다. 입질 중 화면 아무 데나 터치하면 후킹되는 동작은 유지.
    if (hookBtn) hookBtn.hidden = true;
    // 반격 화살표 버튼은 째기(dart) 발동 중에만 보이고, 발동이 꺼지면 사라진다
    const showFight = (screen === 'underwater' && !!fight && !modalOpen && isPullAway());
    const rigEl = document.getElementById('reelRig');
    if (rigEl) {
      rigEl.classList.toggle('dart-on', showFight);
      const needLeft = showFight && fight.state === 'dart_r';
      const needRight = showFight && fight.state === 'dart_l';
      rigEl.classList.toggle('need-left', !!needLeft);
      rigEl.classList.toggle('need-right', !!needRight);
      rigEl.classList.toggle('fight-angry', !!(fight && fight.state === 'angry' && screen === 'underwater' && !modalOpen));
    }
    if (cL && cR) {
      cL.hidden = !showFight;
      cR.hidden = !showFight;
      if (showFight) {
        // 반격은 물고기가 가는 방향의 반대! 왼쪽 째기(dart_l) -> 오른쪽 반격(cR), 오른쪽 째기(dart_r) -> 왼쪽 반격(cL)
        const needLeft = fight.state === 'dart_r';
        const needRight = fight.state === 'dart_l';
        cL.className = 'dot-btn counter-btn left' + (needLeft ? ' warn' : '');
        cR.className = 'dot-btn counter-btn right' + (needRight ? ' warn' : '');
      }
    }
  }


  // ===== 수중 릴 조작 (릴 + 옆 세로 버튼 + 릴 위 좌우 반격) =====
  function updateReelRig() {
    const rig = document.getElementById('reelRig');
    if (!rig) return;
    const show = screen === 'underwater' && !modalOpen;
    rig.hidden = !show;
    const raiseBtn = document.getElementById('btnReelRaise');
    const dropBtn = document.getElementById('btnReelDrop');
    const body = document.getElementById('btnReelBody');
    if (!raiseBtn || !dropBtn) return;
    const D = depthCfg();
    const canBite = !fight && uw.biting && uw.linePhase === 'waiting';
    raiseBtn.hidden = !!fight;
    dropBtn.hidden = !!fight;
    raiseBtn.disabled = !!canBite || (!fight && uw.hookY <= D.HOOK_TOP_Y + 0.5);
    dropBtn.disabled = !!canBite || (!fight && uw.hookY >= D.HOOK_BOTTOM_Y - 0.5);
    raiseBtn.classList.toggle('pressed', reelSideActive === 'raise');
    dropBtn.classList.toggle('pressed', reelSideActive === 'drop');
    raiseBtn.setAttribute('aria-label', I().t('reelRaiseLabel'));
    raiseBtn.title = I().t('reelRaiseLabel');
    dropBtn.setAttribute('aria-label', I().t('reelDropLabel'));
    dropBtn.title = I().t('reelDropLabel');
    const pull = document.getElementById('btnReelPull');
    if (pull) {
      pull.hidden = !fight;
      pull.setAttribute('aria-label', I().t('pullBtn'));
      pull.title = I().t('pullBtn');
      pull.classList.toggle('pressed', reelSideActive === 'pull');
    }
    rig.classList.toggle('fighting', !!fight);
    if (body) {
      body.classList.toggle('winding', !!reelSideActive || !!(fight && fight.reeling));
    }
    const reelN = Math.min(8, Math.max(1, parseInt(String(st.reelId || 'rl1').replace(/\D/g, ''), 10) || 1));
    const bodyImg = document.getElementById('imgReelBody');
    const upImg = document.getElementById('imgReelRaise');
    const downImg = document.getElementById('imgReelDrop');
    const bodySrc = 'assets/baitreel_rl' + reelN + '.png?v=0.5.3';
    const upSrc = 'assets/reel_btn_up_rl' + reelN + '.png?v=0.5.3';
    const downSrc = 'assets/reel_btn_down_rl' + reelN + '.png?v=0.5.3';
    if (bodyImg && bodyImg.getAttribute('src') !== bodySrc) bodyImg.setAttribute('src', bodySrc);
    if (upImg && upImg.getAttribute('src') !== upSrc) upImg.setAttribute('src', upSrc);
    if (downImg && downImg.getAttribute('src') !== downSrc) downImg.setAttribute('src', downSrc);
  }

  // kind: 'raise' | 'drop' | 'pull'
  function reelSidePress(kind) {
    if (screen !== 'underwater' || modalOpen) return false;
    A().ensure();
    if (fight) {
      if (kind !== 'pull') return false;
      startReelWind();
      reelSideActive = 'pull';
    } else if (kind === 'raise') {
      raiseHeld = true; beginRaise();
      reelSideActive = 'raise';
    } else if (kind === 'drop') {
      dropHeld = true; beginDrop();
      reelSideActive = 'drop';
    } else return false;
    updateReelRig();
    return true;
  }

  function reelSideRelease() {
    if (!reelSideActive) return;
    const kind = reelSideActive;
    reelSideActive = null;
    if (kind === 'pull' || fight) stopReelWind();
    if (dropHeld) endDrop();
    if (raiseHeld) endRaise();
    updateReelRig();
  }

  // ===== 단축창 편집 모드 =====
  function syncHotbarEditUi() {
    const dim = document.getElementById('hbEditDim');
    if (dim) dim.hidden = true;
    const ov = document.getElementById('hotbarPickOverlay');
    if (ov) ov.hidden = true;
  }

  // v0.3.13 화면 자동맞춤: 360x540 그림이 잘리지 않게 스테이지 안에 통째로 들어가는 최대 크기로 캔버스 상자를 잡는다.
  function fitStageCanvas() {
    const stage = document.querySelector('.stage-wrap');
    if (!stage) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (!sw || !sh) return;
    // v0.61 핫픽스: 9:16 고정 프레임에서도 캔버스는 항상 360:540(2:3) 비율 그대로 스테이지 안에 통째로 맞춘다 (늘림·논리 높이 확장 없음).
    // 타이틀 화면만 예외: 논리 높이를 스테이지 비율(9:16)에 맞춰 늘리고 캔버스를 스테이지 전체에 깔아, 위아래 어두운 여백 없이 꽉 채운다.
    if (screen === 'title') {
      const logicalH = Math.max(540, Math.round(360 * sh / sw));
      if (R() && R().setViewHeight) R().setViewHeight(logicalH);
      stage.style.setProperty('--fit-w', sw + 'px');
      stage.style.setProperty('--fit-h', sh + 'px');
      stage.style.setProperty('--fit-ox', '0px');
      stage.style.setProperty('--fit-bottom', '0px');
      return;
    }
    if (R() && R().setViewHeight) R().setViewHeight(540);
    const scale = Math.min(sw / 360, sh / 540);
    const dw = 360 * scale;
    const dh = 540 * scale;
    stage.style.setProperty('--fit-w', dw + 'px');
    stage.style.setProperty('--fit-h', dh + 'px');
    stage.style.setProperty('--fit-ox', ((sw - dw) * 0.5) + 'px');
    stage.style.setProperty('--fit-bottom', ((sh - dh) * 0.5) + 'px');
  }

  function stageSceneMap(stage) {
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const pad = (R() && R().topPad) || 0;
    const logicalH = (R() && R().H) || 540;
    if (logicalH > 540 && Math.abs(sw / sh - 360 / logicalH) < 0.02) {
      const scale = sw / 360;
      return { scale, ox: 0, oy: 0, pad };
    }
    const scale = Math.min(sw / 360, sh / 540);
    const dw = 360 * scale;
    const dh = 540 * scale;
    return { scale, ox: (sw - dw) * 0.5, oy: (sh - dh) * 0.5, pad: 0 };
  }

  function placeIceStageBtn(btn) {
    if (!btn || btn.hidden) return;
    const stage = btn.parentElement;
    if (!stage) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (!sw || !sh) return;
    // 기준 그림(left 58%, top 41%)이 보이던 배치에서 그림 속 얼음 좌표로 고정. 그림 전체 맞춤(contain) 기준.
    const lx = 208.6;
    const ly = 227.0;
    const m = stageSceneMap(stage);
    btn.style.left = (m.ox + lx * m.scale) + 'px';
    btn.style.top = (m.oy + (m.pad + ly) * m.scale) + 'px';
  }

  function placeHoleTouchCue(cue) {
    if (!cue || cue.hidden) return;
    const stage = cue.parentElement;
    if (!stage) return;
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    if (!sw || !sh) return;
    const h = R().holeRectFor ? R().holeRectFor(curSpot()) : R().HOLE_RECT;
    const lx = h.x + h.w * 0.5;
    const ly = h.y - 4;
    const m = stageSceneMap(stage);
    cue.style.left = (m.ox + lx * m.scale) + 'px';
    cue.style.top = (m.oy + (m.pad + ly) * m.scale) + 'px';
  }

  function syncStartIceBtn() {
    const cue = document.getElementById('holeTouchCue');
    const brk = document.getElementById('btnBreakIce');
    const showStart = screen === 'above' && st && st.holeOpen && !modalOpen;
    const showBreak = false; // 얼음 깨기 버튼 제거. 구멍 터치로 깬다.
    if (cue) {
      cue.hidden = !showStart;
      placeHoleTouchCue(cue);
    }
    if (brk) {
      brk.hidden = !showBreak;
      if (showBreak && st) {
        const sp = curSpot();
        const rem = Math.max(0, Math.ceil(typeof st.holeRemMm === 'number' ? st.holeRemMm : sp.mm));
        const tMode = getToolMode(st.toolId);
        const breakIcon = tMode === 'drill' ? '🌀' : tMode === 'laser' ? '⚡' : '⛏';
        const breakLabel = tMode === 'drill' ? I().t('drillIceBtn') : tMode === 'laser' ? I().t('laserIceBtn') : I().t('breakIceBtn');
        brk.textContent = breakIcon + ' ' + breakLabel + ' (' + rem + 'mm)';
      }
      placeIceStageBtn(brk);
    }
  }

  function updateActionBar() {
    const bar = document.getElementById('actionBar');
    updateStageOverlays();
    syncStartIceBtn();
    updateReelRig();
    if (!bar || !st) return;

    if (screen === 'underwater') {
      // 수중: 대기/파이팅 스위칭 바
      bar.hidden = false;
      bar.innerHTML = renderFishBarHtml();
      fishBarSig = fishBarSignature();
    } else if (screen === 'haul') {
      bar.hidden = false;
      bar.innerHTML = `<div class="action-hint">🎣 ${I().t('haulSuccess')}</div>`;
    } else {
      // 일반(빙판)·얼음 깨기 화면 하단 단축바 삭제
      bar.hidden = true;
      bar.innerHTML = '';
    }
    syncHotbarEditUi();
  }


  // ===== v0.61 핫픽스: 브라우저/폰 뒤로가기 방어 =====
  // 진입 시 히스토리 가드를 심고, 뒤로가기가 오면: 종료 확인창 → 안쪽 팝업(상세·확인 팝업) → 모달 순으로 한 단계씩만 닫고,
  // 열린 게 없으면 종료 확인창을 띄운다. 매번 가드를 다시 올려 두어 페이지가 바로 꺼지지 않게 한다.
  let backGuardArmed = false;
  let backGuardBypass = false;
  function backGuardPush() {
    try {
      if (history.state && history.state.wawaIceGuard) { backGuardArmed = true; return; }
      history.pushState({ wawaIceGuard: true }, '', location.href);
      backGuardArmed = true;
    } catch (e) {}
  }
  function backExitOpen() {
    const ov = document.getElementById('backExitOverlay');
    return !!(ov && !ov.hidden);
  }
  function backExitRender() {
    const set = (id, key) => { const el = document.getElementById(id); if (el) el.textContent = I().t(key); };
    set('backExitTitle', 'backExitTitle');
    set('backExitDesc', 'backExitDesc');
    set('btnBackExitLeave', 'backExitLeave');
    set('btnBackExitCancel', 'backExitCancel');
  }
  function backExitShow() {
    let ov = document.getElementById('backExitOverlay');
    if (!ov) {
      ov = document.createElement('div');
      ov.className = 'modal-overlay back-exit-overlay';
      ov.id = 'backExitOverlay';
      ov.setAttribute('role', 'dialog');
      ov.setAttribute('aria-modal', 'true');
      ov.innerHTML = '<div class="modal-box back-exit-box"><h3 id="backExitTitle"></h3><p id="backExitDesc" class="back-exit-desc"></p>'
        + '<div class="m-actions back-exit-actions"><button type="button" class="px-btn primary" id="btnBackExitCancel"></button><button type="button" class="px-btn warn" id="btnBackExitLeave"></button></div></div>';
      (document.getElementById('cabinet') || document.body).appendChild(ov);
      ov.addEventListener('click', (e) => { if (e.target === ov) backExitHide(); });
      document.getElementById('btnBackExitCancel').addEventListener('click', () => { A().sfx('click'); backExitHide(); });
      document.getElementById('btnBackExitLeave').addEventListener('click', () => {
        backGuardBypass = true;
        backExitHide();
        location.href = '../../index.html?lang=' + I().getLang();
      });
    }
    backExitRender();
    ov.hidden = false;
  }
  function backExitHide() {
    const ov = document.getElementById('backExitOverlay');
    if (ov) ov.hidden = true;
  }
  // 열려 있는 팝업을 가장 안쪽부터 한 단계 닫는다. 닫은 게 있으면 true.
  function backCloseOneLayer() {
    const box = document.getElementById('modalBody');
    const pickOv = document.getElementById('hotbarPickOverlay');
    if (pickOv && !pickOv.hidden) { pickOv.hidden = true; return true; }
    if (hbEditing) {
      hbEditing = false; hbEditIdx = -1;
      const cab = document.getElementById('cabinet'); if (cab) cab.classList.remove('hb-editing');
      syncHotbarEditUi();
      return true;
    }
    const tip = document.getElementById('skillTip');
    if (tip && !tip.hidden && modalOpen === 'skills') { hideSkillTip(); return true; }
    if (!modalOpen) return false;
    if (equipPrompt) { equipPrompt = null; renderShopModal(box); return true; }
    if (modalOpen === 'shop' && shopQtyOpen) { shopQtyOpen = false; shopQty = 1; renderShopModal(box); return true; }
    if (modalOpen === 'shop' && shopDetail) { shopDetail = null; shopQtyOpen = false; shopQty = 1; renderShopModal(box); return true; }
    if (itemDetail) { itemDetail = null; if (modalOpen === 'items') renderItemsModal(box); return true; }
    if (charGearPick) { charGearPick = null; renderCharModal(box); return true; }
    if (iceboxPick != null && modalOpen === 'icebox') { iceboxPick = null; renderIceboxModal(box); return true; }
    if (modalOpen === 'aqua' && aquaPick != null) { aquaPick = null; renderAquaModal(box); return true; }
    if (modalOpen === 'aqua' && aquaListOpen) { aquaListOpen = false; renderAquaModal(box); return true; }
    if (dexDetailId && modalOpen === 'dex') {
      dexDetailId = null;
      if (dexFrom === 'box') { openModal('icebox'); return true; }
      renderDexModal(box);
      return true;
    }
    if (modalOpen === 'dex' && dexFrom === 'aqua') { dexDetailId = null; dexFrom = null; openModal('aqua'); return true; }
    closeModal();
    return true;
  }
  function onBackGuardPop() {
    if (backGuardBypass) return;
    backGuardArmed = false;
    backGuardPush(); // 가드 복구
    if (backExitOpen()) { backExitHide(); return; }
    if (backCloseOneLayer()) return;
    backExitShow();
  }
  function setupBackGuard() {
    backGuardPush();
    window.addEventListener('popstate', onBackGuardPop);
    window.addEventListener('pageshow', () => { if (!backGuardBypass) backGuardPush(); });
    // 일부 모바일 브라우저는 사용자 조작 전 히스토리 조작을 무시할 수 있어 첫 터치/클릭 때 한 번 더 확인
    const rearm = () => { if (!backGuardBypass) backGuardPush(); };
    window.addEventListener('pointerdown', rearm, { capture: true, passive: true });
    window.addEventListener('touchstart', rearm, { capture: true, passive: true });
    window.addEventListener('click', rearm, true);
  }

  // ===== 모달 렌더링 =====
  function openModal(type, extra = {}) {
    if (hbEditing) { hbEditing = false; hbEditIdx = -1; }
    modalOpen = type;
    if (type !== 'char') charGearPick = null;
    if (type !== 'dex') { dexFrom = null; dexDetailId = null; }
    stopReelLoops();
    if (fight) fight.reeling = false;
    if (uw.linePhase === 'dropping') uw.linePhase = 'waiting';
    if (uw.linePhase === 'raising') uw.linePhase = uw.hookY <= depthCfg().HOOK_TOP_Y + 0.5 ? 'ready' : 'waiting';
    dropHeld = false; raiseHeld = false;
    const ov = document.getElementById('modalOverlay');
    const box = document.getElementById('modalBody');
    ov.hidden = false;
    A().sfx('click');
    box.classList.toggle('skills-modal', type === 'skills');
    ov.classList.toggle('vn-overlay', type === 'dialogue');
    box.classList.toggle('vn-box', type === 'dialogue');
    if (type !== 'skills') hideSkillTip();

    updateStageOverlays();
    updateReelRig();
    syncHotbarEditUi();
    if (type === 'char') renderCharModal(box);
    else if (type === 'items') renderItemsModal(box);
    else if (type === 'map') renderMapModal(box);
    else if (type === 'spot_info') renderSpotInfoModal(box);
    else if (type === 'shop') renderShopModal(box);
    else if (type === 'tent') renderTentModal(box);
    else if (type === 'brazier') renderBrazierModal(box);
    else if (type === 'skills') renderSkillsModal(box);
    else if (type === 'dex') renderDexModal(box);
    else if (type === 'aqua') renderAquaModal(box);
    else if (type === 'quests') renderQuestsModal(box);
    else if (type === 'ranking') renderRankingModal(box);
    else if (type === 'icebox') renderIceboxModal(box);
    else if (type === 'settings') renderSettingsModal(box);
    else if (type === 'pause') renderPauseModal(box);
    else if (type === 'dev') renderDevModal(box);
    else if (type === 'catch') renderCatchModal(box);
    else if (type === 'hospital') renderHospitalModal(box, extra);
    else if (type === 'dialogue') renderDialogueModal(box, extra);
  }

  function closeModal() {
    equipPrompt = null;
    const was = modalOpen;
    modalOpen = null;
    stopAquaSwim();
    hideSkillTip();
    const ov = document.getElementById('modalOverlay');
    ov.hidden = true;
    ov.classList.remove('vn-overlay');
    const mb = document.getElementById('modalBody');
    if (mb) mb.classList.remove('vn-box');
    updateHud();
    if (was === 'catch') maybeBearLeaves();
  }

  // 빙어 3마리: 곰아저씨가 뒤 오두막으로 가라고 하고 빙판에서 빠진다
  function maybeBearLeaves() {
    if (!st || !st.stats || !st.stats.bearHutPending || st.stats.bearMovedToHut) return;
    st.stats.bearHutPending = false;
    st.stats.bearMovedToHut = true;
    st.stats.bearHutTold = true;
    ST().save(st);
    openModal('dialogue', {
      npcId: 'bear',
      speaker: '🐻 ' + I().nameOf({ ko: '곰아저씨', en: 'Bear Shopkeeper', ja: 'クマおじさん' }),
      text: I().t('bearGoHut')
    });
  }

  function modalHeader(title) {
    return `<div class="m-head"><h3>${title}</h3><button class="px-btn sm" data-mact="close">✕</button></div>`;
  }


  function renderSpotInfoModal(box) {
    const sel = S().find(s => s.id === selectedMapSpotId) || curSpot();
    const all = F().LIST.filter(f => f.spots.includes(sel.id) || f.bossStage === sel.id);
    const tags = all.map(f => {
      const isBoss = f.type === 'boss' || f.bossStage === sel.id;
      let kind = '';
      if (isBoss) kind = '<span class="spot-fish-tag boss">boss</span>';
      else if (f.type === 'hidden') kind = '<span class="spot-fish-tag rare">rare</span>';
      const url = window.ICE_ASSETS.getFishDataUrl(f);
      return `<span class="spot-fish-icon" title="${I().nameOf(f.name)}"><img src="${url}" alt="${I().nameOf(f.name)}" class="px-img">${kind}</span>`;
    }).join('');
    box.innerHTML = modalHeader('ℹ ' + sel.order + '. ' + I().nameOf(sel.name)) + `
      <div class="spot-preview">
        <div class="sp-title"><strong>${sel.order}. ${I().nameOf(sel.name)}</strong> <span class="badge">${sel.tempC}°C</span> <span class="badge">${sel.mm}mm (DEF ${sel.def})</span>${sel.order >= (B().SURVIVAL.HIGH_SPOT_START_ORDER || 7) ? ` <span class="badge cold-warn-badge">${I().t('warmthPackNeedBadge')}</span>` : ''}</div>
        <p class="sp-desc">${I().nameOf(sel.desc)}</p>
        <div class="sp-sub">${I().t('spotAllFish')}:</div>
        <div class="fish-pills">${tags}</div>
        <div class="m-actions">
          <button class="px-btn" data-mact="spot_info_back">🗺 ${I().t('spotInfoBack')}</button>
        </div>
      </div>
    `;
  }

  // --- 2D 월드맵 (12포인트 + 노란 ! 마커 + 스포일러 방지 일반 어종 미리보기 팝업) ---
  function renderMapModal(box) {
    const sel = S().find(s => s.id === selectedMapSpotId) || curSpot();
    const locked = spotLocked(sel);
    // 스포일러 방지: 일반 어종(type === 'normal')만 표시!
    const normals = F().LIST.filter(f => f.spots.includes(sel.id) && f.type === 'normal');
    const pins = S().map(s => {
      const isCur = s.id === st.spotId;
      const isSel = s.id === sel.id;
      const isLk = spotLocked(s);
      const hasQ = !isLk && spotHasQuestMarker(s.id);
      return `<button class="map-pin ${isCur ? 'cur' : ''} ${isSel ? 'sel' : ''} ${isLk ? 'lk' : ''}" style="left:${s.mapX}%;top:${s.mapY}%" data-mact="sel_spot" data-id="${s.id}" aria-label="${s.order}">
        ${hasQ ? '<span class="q-bang">!</span>' : ''}
      </button>`;
    }).join('');

    const fishTags = normals.map(f => {
      const tTag = f.time === 'day' ? I().t('timeDay') : f.time === 'night' ? I().t('timeNight') : I().t('timeAll');
      return `<span class="fish-pill">${I().nameOf(f.name)} <small>${tTag}</small></span>`;
    }).join('');

    box.innerHTML = modalHeader('🗺 ' + I().t('worldMap') + ' · ' + I().t('expeditionTag')) + `
      <div class="world-map-board">${pins}</div>
      <div class="spot-preview">
        <div class="sp-head-row">
          <img src="${window.ICE_ASSETS.getSpotBgUrl(sel.id)}" alt="" class="sp-thumb px-img">
          <div class="sp-head-info">
            <div class="sp-title"><strong>${sel.order}. ${I().nameOf(sel.name)}</strong> <span class="badge">${sel.tempC}°C</span> <span class="badge">${sel.mm}mm (DEF ${sel.def})</span>${sel.order >= (B().SURVIVAL.HIGH_SPOT_START_ORDER || 7) ? ` <span class="badge cold-warn-badge">${I().t('warmthPackNeedBadge')}</span>` : ''}</div>
            <p class="sp-desc">${I().nameOf(sel.desc)}</p>
          </div>
        </div>
        <div class="sp-sub">${I().t('normalResidents')}:</div>
        <div class="fish-pills">${fishTags}</div>
        <div class="m-actions">
          <button class="px-btn" data-mact="spot_info" data-id="${sel.id}">ℹ ${I().t('spotInfo')}</button>
          <button class="px-btn primary" data-mact="enter_spot" data-id="${sel.id}">
            ${locked ? I().t('gateDeniedBadge', { tier: sel.reqTent }) : '❄ ' + I().t('enterSpot')}
          </button>
        </div>
      </div>
    `;
  }

  // --- 상점 ---
  function hbBindCtrlHtml(type, id) { return ''; }
  function _hbBindCtrlHtmlOld(type, id) {
    const inSlot = Array.isArray(st.hotbar) ? st.hotbar.findIndex(x => x && x.type === type && x.id === id) : -1;
    return `<div class="hb-bind-ctrl">
      <button type="button" class="px-btn sm ${inSlot >= 0 ? 'warn' : ''}" data-mact="hb_bind_open" data-type="${type}" data-id="${id}">${I().t('hotbarRegister')}${inSlot >= 0 ? ' #' + (inSlot + 1) : ''}</button>
    </div>`;
  }

  // --- 캐릭터 정보 + 장비창 (도구 & 내구도 포함) ---
  function renderCharModal(box) {
    const mx = maxStats();
    const sp = curSpot();
    const spotTn = curSpotTent(sp);
    const bossEntries = Object.entries(F().STAGE_BOSSES || {}).map(([stId, fid]) => {
      const f = F().BY_ID[fid];
      const cnt = (st.bossTokens && st.bossTokens[stId]) || 0;
      if (!f || cnt <= 0) return '';
      return `<span class="token-pill">🏆 ${stId.toUpperCase()} ${I().nameOf(f.name)} x${cnt}</span>`;
    }).filter(Boolean).join('');

    const gearIcon = (kind, id) => {
      if (kind === 'tool') return `<img class="shop-gear-ico" src="assets/shop/tool_${id}.png?v=0.5.2" alt="">`;
      if (kind === 'rod') return `<img class="shop-gear-ico" src="assets/shop/rod_${id}.png?v=0.3.15" alt="">`;
      return `<img class="shop-gear-ico" src="assets/shop/reel_${id}.png?v=0.3.15" alt="">`;
    };
    const equippedSlot = (kind, id, name, note) => `<button type="button" class="shop-slot inv-slot owned" data-mact="char_gear" data-kind="${kind}" data-id="${id}">
        ${gearIcon(kind, id)}
        <span class="shop-slot-name">${name}</span>
        <span class="shop-slot-price">${note}</span>
      </button>`;
    const tool = curTool();
    const rod = curRod();
    const reel = curReel();
    const gearHtml = `<div class="shop-slot-grid inv-grid char-gear-grid">
      ${equippedSlot('tool', tool.id, I().nameOf(tool.name), 'ATK ' + tool.atk)}
      ${equippedSlot('rod', rod.id, I().nameOf(rod.name), 'PWR x' + rod.power.toFixed(2))}
      ${equippedSlot('reel', reel.id, I().nameOf(reel.name), I().t('reelGear'))}
    </div>`;

    const coldWarn = sp.reqTent && (st.tentTier || 1) < sp.reqTent
      ? `<div class="warn-txt">❄️ ${I().t('reqTentWarn').replace('{n}', String(sp.reqTent))}</div>` : '';

    box.innerHTML = modalHeader('👤 ' + I().t('charStatsTitle')) + `
      <div class="m-scroll">
        <div class="char-summary-grid">
          <div class="char-stat-box">${I().t('lv')} / EXP<strong>Lv.${st.lv} · ${st.exp} EXP</strong></div>
          <div class="char-stat-box">GOLD / SP<strong>${st.gold.toLocaleString()}G · SP ${st.sp}</strong></div>
          <div class="char-stat-box">⛺ ${I().t('tent')}<strong>T${spotTn.tier} ${I().nameOf(spotTn.name)}</strong></div>
          <div class="char-stat-box">🔥 ${I().t('tempBuffLabel')}<strong>${(st.tempBuffSec || 0) > 0 ? Math.ceil(st.tempBuffSec) + I().t('skSec') + ' · -' + Math.round(tentBuffCut(st.tentTier) * 100) + '%' : I().t('tempBuffOff')}</strong></div>
          <div class="char-stat-box">🧊 ${I().t('icebox')}<strong>${I().nameOf(curBox().name)} (${st.icebox.length}/${curBox().cap})</strong></div>
          <div class="char-stat-box">🌡 ${I().t('gauges.temp')} / 🍙 ${I().t('gauges.full')}<strong>${Math.ceil(st.temp)}/100 · ${Math.ceil(st.fullness)}/${mx.full}</strong></div>
          <div class="char-stat-box">🍀 LP<strong>${Math.floor(st.lp)}/100</strong></div>
        </div>
        ${coldWarn}
        <h4>🏆 ${I().t('bossTokensTitle')}</h4>
        <div class="token-pills">${bossEntries || `<small style="color:#a8957e">${I().t('noBossTokens')}</small>`}</div>
        <h4>🎒 ${I().t('equipTab')}</h4>
        ${gearHtml}
      </div>
      ${charGearHtml()}
    `;
  }

  function charGearHtml() {
    if (!charGearPick) return '';
    const kind = charGearPick.kind;
    const list = kind === 'tool' ? G().TOOLS.filter(t => st.ownedTools.includes(t.id))
      : kind === 'rod' ? G().RODS.filter(r => st.ownedRods.includes(r.id))
      : G().REELS.filter(l => st.ownedReels.includes(l.id));
    const equippedId = kind === 'tool' ? st.toolId : kind === 'rod' ? st.rodId : st.reelId;
    const gearIcon = (id) => {
      if (kind === 'tool') return `<img class="shop-gear-ico" src="assets/shop/tool_${id}.png?v=0.5.2" alt="">`;
      if (kind === 'rod') return `<img class="shop-gear-ico" src="assets/shop/rod_${id}.png?v=0.3.15" alt="">`;
      return `<img class="shop-gear-ico" src="assets/shop/reel_${id}.png?v=0.3.15" alt="">`;
    };
    const infoOf = (it) => {
      if (kind === 'tool') return `ATK ${it.atk} · ${I().t('dur')} ${it.id === st.toolId ? Math.ceil(st.toolDur) : it.dur}/${it.dur}`;
      if (kind === 'rod') return `${I().t('rodDurLabel')} ${Math.ceil(rodDurOf(it.id))}/${rodMaxDur(it)} · PWR x${it.power.toFixed(2)}`;
      return `${I().t('tensileLabel')} x${it.tensile.toFixed(2)}`;
    };
    if (charGearPick.mode !== 'replace') {
      const it = list.find(x => x.id === equippedId) || list[0];
      if (!it) return '';
      return `<div class="shop-detail-pop" data-mact="char_gear_close">
        <div class="shop-detail-card">
          <div class="shop-detail-ico">${gearIcon(it.id)}</div>
          <strong>${I().nameOf(it.name)}</strong>
          <p>${infoOf(it)}</p>
          <div class="m-actions">
            <button class="px-btn primary sm" data-mact="char_gear_replace">${I().t('gearReplace')}</button>
            <button class="px-btn sm" data-mact="char_gear_close">${I().t('close')}</button>
          </div>
        </div>
      </div>`;
    }
    const slots = list.map(it => `<button type="button" class="shop-slot inv-slot ${it.id === equippedId ? 'owned' : ''}" data-mact="char_gear_equip" data-kind="${kind}" data-id="${it.id}">
        ${gearIcon(it.id)}
        <span class="shop-slot-name">${I().nameOf(it.name)}</span>
        <span class="shop-slot-price">${it.id === equippedId ? I().t('equipped') : I().t('equip')}</span>
      </button>`).join('');
    return `<div class="shop-detail-pop" data-mact="char_gear_close">
      <div class="shop-detail-card char-gear-replace">
        <strong>${I().t('gearOwned')}</strong>
        <div class="shop-slot-grid inv-grid">${slots}</div>
        <div class="m-actions"><button class="px-btn sm" data-mact="char_gear_close">${I().t('close')}</button></div>
      </div>
    </div>`;
  }

  // --- 아이템창 (소모품: 미끼 / 집어제 / 음식 / 보온품 + 단축바 등록) ---
  function itemIconHtml(kind, id) {
    return `<img class="inv-ico" src="assets/items/${kind}_${id}.png?v=0.3.17" alt="">`;
  }

  function itemDetailHtml() {
    if (!itemDetail) return '';
    const kind = itemDetail.kind;
    const id = itemDetail.id;
    let name = '', info = '', actions = '';
    if (kind === 'bait') {
      const b = G().BAITS.find(x => x.id === id);
      if (!b) return '';
      name = I().nameOf(b.name);
      const cnt = st.baits[b.id] || 0;
      info = I().t('baitInfo').replace('{bite}', String(Math.round(b.biteBonus * 100))).replace('{rare}', String(Math.round(b.rareBonus * 100))).replace('{cnt}', String(cnt));
      actions = st.baitId === b.id ? `<span class="eq-tag">${I().t('equipped')}</span>` : `<button class="px-btn sm" data-mact="equip_bait" data-id="${b.id}">${I().t('equip')}</button>`;
    } else if (kind === 'food') {
      const f = G().FOODS.find(x => x.id === id);
      if (!f) return '';
      name = I().nameOf(f.name);
      const cnt = st.foods[f.id] || 0;
      info = I().t('foodInfo').replace('{full}', String(f.full)).replace('{sec}', String(f.digestSec || 60)).replace('{cnt}', String(cnt));
      const dcd = Math.ceil(st.digestCd || 0);
      actions = `<button class="px-btn sm primary" data-mact="use_food" data-id="${f.id}" ${cnt <= 0 || dcd > 0 ? 'disabled' : ''}>${dcd > 0 ? I().t('digestShort').replace('{sec}', String(dcd)) : I().t('use')}</button>`;
    } else return '';
    return `<div class="shop-detail-pop" data-mact="item_detail_close">
      <div class="shop-detail-card">
        <div class="shop-detail-ico">${itemIconHtml(kind, id)}</div>
        <strong>${name}</strong>
        <p>${info}</p>
        <div class="m-actions">${actions}<button class="px-btn sm" data-mact="item_detail_close">${I().t('close')}</button></div>
      </div>
    </div>`;
  }

  // --- 화로대 즉석 요리 (T2~T3 꼬치구이 1마리 / T4~T6 스프 3마리) ---
  let cookSel = [];
  function cookRecipe() {
    const tier = st.tentTier || 1;
    const C = G().COOKING;
    if (tier >= C.SOUP.minTent) return Object.assign({ kind: 'soup' }, C.SOUP);
    if (tier >= C.SKEWER.minTent) return Object.assign({ kind: 'skewer' }, C.SKEWER);
    return null;
  }
  function cookDishName(sel) {
    const rc = cookRecipe();
    if (!rc) return '';
    const ids = sel.map(i => st.icebox[i] && st.icebox[i].fishId);
    const nm = (fid) => { const f = F().BY_ID[fid]; return f ? I().nameOf(f.name) : fid; };
    if (rc.kind === 'skewer') return I().t('dishSkewer').replace('{name}', nm(ids[0]));
    const same = ids.length > 0 && ids.every(x => x === ids[0]);
    return same ? I().t('dishSoup').replace('{name}', nm(ids[0])) : I().t('dishMixedSoup');
  }
  function renderBrazierModal(box) {
    const rc = cookRecipe();
    if (!rc) {
      box.innerHTML = modalHeader('🔥 ' + I().t('brazierCookTitle')) + `<p class="m-note">${I().t('cookLockedT1')}</p>`;
      return;
    }
    cookSel = cookSel.filter(i => st.icebox[i]);
    const dcd = Math.ceil(st.digestCd || 0);
    const list = st.icebox.map((item, idx) => {
      const f = F().BY_ID[item.fishId];
      const cr = item.crown === 'gold' ? '👑' : item.crown === 'silver' ? '🥈' : '';
      const url = f ? window.ICE_ASSETS.getFishDataUrl(f) : '';
      const on = cookSel.includes(idx);
      return `<button type="button" class="shop-row icebox-pick cook-pick ${on ? 'sel' : ''}" data-mact="cook_pick" data-idx="${idx}">
        <div class="icebox-pick-main">${url ? `<img class="icebox-fish-ico px-img" src="${url}" alt="">` : ''}<strong>${on ? '☑' : '☐'} ${I().nameOf(f?.name)} ${cr}</strong> <small>${item.cm}cm</small></div>
      </button>`;
    }).join('') || `<p class="empty">${I().t('iceboxEmpty')}</p>`;
    const ready = cookSel.length === rc.fish && dcd <= 0 && st.fullness < maxStats().full;
    const dish = cookSel.length === rc.fish ? cookDishName(cookSel) : (rc.kind === 'soup' ? I().t('dishSoupGeneric') : I().t('dishSkewerGeneric'));
    const status = dcd > 0 ? I().t('digestWait').replace('{sec}', String(dcd))
      : I().t(rc.kind === 'soup' ? 'cookSoupHint' : 'cookSkewerHint').replace('{n}', String(cookSel.length)).replace('{m}', String(rc.fish));
    box.innerHTML = modalHeader('🔥 ' + I().t('brazierCookTitle')) + `
      <p class="m-note">${rc.kind === 'soup' ? '🍲' : '🍢'} ${dish} · ${I().t('cookEffect').replace('{full}', String(rc.full)).replace('{sec}', String(rc.digestSec))}</p>
      <p class="m-note ${dcd > 0 ? 'warn-txt' : ''}">${status}</p>
      <div class="m-scroll">${list}</div>
      <div class="m-actions"><button class="px-btn primary" data-mact="cook_do" ${ready ? '' : 'disabled'}>${I().t('cookAndEat')}</button></div>`;
  }
  function doCook() {
    const rc = cookRecipe();
    if (!rc || cookSel.length !== rc.fish) return;
    if ((st.digestCd || 0) > 0) { showToast(I().t('digestWait').replace('{sec}', String(Math.ceil(st.digestCd))), 2200); return; }
    if (st.fullness >= maxStats().full) { showToast(I().t('fullAlready'), 2000); return; }
    const name = cookDishName(cookSel);
    const idxs = cookSel.slice().sort((a, b) => b - a);
    for (const i of idxs) st.icebox.splice(i, 1);
    cookSel = [];
    setFullness(st.fullness + rc.full);
    st.digestCd = rc.digestSec || 120;
    A().sfx('skill');
    ST().save(st);
    closeModal();
    playCookFx(rc.kind === 'soup' ? '🍲' : '🍢', name, rc.full);
    checkDeadlockRelief();
    updateHud();
  }
  // 요리 연출 → 먹는 연출
  function playCookFx(ico, name, full) {
    playEatFx('🔥', I().t('cookingFx').replace('{dish}', name));
    setTimeout(() => playEatFx(ico, name + ' +' + full + '%'), 1100);
  }

  // --- 아이템창 (인벤토리 아이콘 칸) ---
  function renderItemsModal(box) {
    const slot = (kind, id, name, qty, cls) => `<button type="button" class="shop-slot inv-slot ${cls || ''}" data-mact="item_slot" data-kind="${kind}" data-id="${id}">
        ${itemIconHtml(kind, id)}
        <span class="shop-slot-name">${name}</span>
        <span class="inv-qty">${qty}</span>
      </button>`;
    const grid = (html) => `<div class="shop-slot-grid inv-grid">${html}</div>`;

    const baitsHtml = grid(G().BAITS.map(b => {
      const cnt = st.baits[b.id] || 0;
      const eq = st.baitId === b.id;
      return slot('bait', b.id, I().nameOf(b.name), 'x' + cnt, (eq ? 'owned ' : '') + (cnt <= 0 ? 'empty' : ''));
    }).join(''));
    const foodsHtml = grid(G().FOODS.map(f => {
      const cnt = st.foods[f.id] || 0;
      return slot('food', f.id, I().nameOf(f.name), 'x' + cnt, cnt <= 0 ? 'empty' : '');
    }).join(''));

    box.innerHTML = modalHeader('🎒 ' + I().t('items')) + `
      <div class="m-scroll inv-scroll">
        <h4>🪱 ${I().t('baitTitle')}</h4>${baitsHtml}
        <h4>🍙 ${I().t('foodTitle')}</h4>${foodsHtml}
      </div>
      ${itemDetailHtml()}
    `;
  }

  // --- 상점 (구입 / 판매 / 텐트·수리) ---


  function shopUnitPrice(kind, id, disc) {
    const list = kind === 'bait' ? G().BAITS : G().FOODS;
    const it = list.find(x => x.id === id);
    return it ? Math.round(it.price * disc) : 0;
  }

  function shopQtyHtml(kind, id, disc) {
    const unit = shopUnitPrice(kind, id, disc);
    const total = unit * shopQty;
    const pack = kind === 'bait' ? (G().BAITS.find(x => x.id === id)?.pack || 1) : 1;
    const got = shopQty * pack;
    const note = I().t('shopQtyGot').replace('{got}', String(got));
    return `<div class="shop-qty">
      <div class="shop-qty-note">${note}</div>
      <div class="shop-qty-row">
        <button type="button" class="px-btn sm" data-mact="shop_qty" data-delta="-10">-10</button>
        <button type="button" class="px-btn sm" data-mact="shop_qty" data-delta="-1">-1</button>
        <strong class="shop-qty-num">${shopQty}</strong>
        <button type="button" class="px-btn sm" data-mact="shop_qty" data-delta="1">+1</button>
        <button type="button" class="px-btn sm" data-mact="shop_qty" data-delta="10">+10</button>
      </div>
      <div class="shop-qty-total">${I().t('shopQtyTotal').replace('{gold}', total.toLocaleString())}</div>
      <div class="m-actions">
        <button type="button" class="px-btn primary sm" data-mact="shop_qty_buy" data-kind="${kind}" data-id="${id}">${I().t('buy')} · ${total.toLocaleString()}G</button>
        <button type="button" class="px-btn sm" data-mact="shop_qty_cancel">${I().t('close')}</button>
      </div>
    </div>`;
  }

  function shopDetailHtml(disc) {
    if (!shopDetail || activeShopTab !== 'buy') return '';
    const kind = shopDetail.kind;
    const id = shopDetail.id;
    const gearIco = (kind, id) => {
      if (kind === 'rod') return `<img class="shop-gear-ico" src="assets/shop/rod_${id}.png?v=0.3.15" alt="">`;
      if (kind === 'reel') return `<img class="shop-gear-ico" src="assets/shop/reel_${id}.png?v=0.3.15" alt="">`;
      return null;
    };
    let ico = gearIco(kind, id) || '🎣', name = '', info = '', action = '';
    let priceTxt = '', gearOwned = false;
    const isGearKind = ['rod', 'reel', 'tool'].includes(kind);
    if (kind === 'rod') {
      const r = G().RODS.find(x => x.id === id);
      if (!r) return '';
      name = I().nameOf(r.name);
      const owned = st.ownedRods.includes(r.id);
      const eq = st.rodId === r.id;
      const locked = gearLvLocked(r.reqLv);
      info = `Lv.${r.reqLv} · ${I().t('rodDurLabel')} ${owned ? Math.ceil(rodDurOf(r.id)) + '/' : ''}${rodMaxDur(r)} · PWR x${r.power.toFixed(2)}`;
      priceTxt = owned ? '' : r.price.toLocaleString() + 'G';
      gearOwned = owned;
      action = owned ? (eq ? `<span class="eq-tag">${I().t('equipped')}</span>` : `<button class="px-btn primary sm" data-mact="equip_rod" data-id="${r.id}">${I().t('equip')}</button>`)
        : `<button class="px-btn primary sm" data-mact="buy_rod" data-id="${r.id}" ${locked ? 'disabled' : ''}>${I().t('buy')}</button>`;
    } else if (kind === 'reel') {
      const l = G().REELS.find(x => x.id === id);
      if (!l) return '';
      name = I().nameOf(l.name);
      const owned = st.ownedReels.includes(l.id);
      const eq = st.reelId === l.id;
      const locked = gearLvLocked(l.reqLv);
      info = `Lv.${l.reqLv} · ${I().t('tensileLabel')} x${l.tensile.toFixed(2)}`;
      priceTxt = owned ? '' : l.price.toLocaleString() + 'G';
      gearOwned = owned;
      action = owned ? (eq ? `<span class="eq-tag">${I().t('equipped')}</span>` : `<button class="px-btn primary sm" data-mact="equip_reel" data-id="${l.id}">${I().t('equip')}</button>`)
        : `<button class="px-btn primary sm" data-mact="buy_reel" data-id="${l.id}" ${locked ? 'disabled' : ''}>${I().t('buy')}</button>`;
    } else if (kind === 'tool') {
      const tl = G().TOOLS.find(x => x.id === id);
      if (!tl) return '';
      ico = `<img class="shop-gear-ico" src="assets/shop/tool_${tl.id}.png?v=0.5.2" alt="">`;
      name = I().nameOf(tl.name);
      const owned = st.ownedTools.includes(tl.id);
      const eq = st.toolId === tl.id;
      info = `ATK ${tl.atk} · ${I().t('dur')} ${eq ? Math.ceil(st.toolDur) : tl.dur}/${tl.dur}`;
      priceTxt = owned ? '' : tl.price.toLocaleString() + 'G';
      gearOwned = owned;
      action = owned ? (eq ? `<span class="eq-tag">${I().t('equipped')}</span>` : `<button class="px-btn primary sm" data-mact="equip_tool" data-id="${tl.id}">${I().t('equip')}</button>`)
        : `<button class="px-btn primary sm" data-mact="buy_tool" data-id="${tl.id}">${I().t('buy')}</button>`;
    } else if (kind === 'bait') {
      const b = G().BAITS.find(x => x.id === id);
      if (!b) return '';
      ico = '🪱';
      name = I().nameOf(b.name);
      const p = Math.round(b.price * disc);
      info = I().t('baitInfo').replace('{bite}', String(Math.round(b.biteBonus * 100))).replace('{rare}', String(Math.round(b.rareBonus * 100))).replace('{cnt}', String(st.baits[b.id] || 0));
      action = `<button class="px-btn primary sm" data-mact="shop_qty_open" data-kind="bait" data-id="${b.id}">${I().t('buy')} · ${p.toLocaleString()}G</button>`;
    } else if (kind === 'food') {
      const f = G().FOODS.find(x => x.id === id);
      if (!f) return '';
      ico = snackIco(f.id);
      name = I().nameOf(f.name);
      const p = Math.round(f.price * disc);
      info = I().t('foodInfo').replace('{full}', String(f.full)).replace('{sec}', String(f.digestSec || 60)).replace('{cnt}', String(st.foods[f.id] || 0));
      action = `<button class="px-btn primary sm" data-mact="shop_qty_open" data-kind="food" data-id="${f.id}">${I().t('buy')} · ${p.toLocaleString()}G</button>`;
    } else return '';
    if (isGearKind) {
      // v0.61 큰 이미지 상세 구매 팝업: 큰 이미지 · 이름 · 금액 · 능력치 · 구매/취소 (보유 시 장착/장착중 · 닫기)
      return `<div class="shop-detail-pop gear-detail-pop" data-mact="shop_detail_close">
      <div class="shop-detail-card gear-detail-card">
        <div class="shop-detail-ico gear-detail-ico">${ico}</div>
        <strong>${name}</strong>
        <p>${info}</p>
        ${priceTxt ? `<div class="gear-detail-price">🪙 ${priceTxt}</div>` : ''}
        <div class="m-actions">${action}<button class="px-btn sm" data-mact="shop_detail_close">${gearOwned ? I().t('close') : I().t('cancel')}</button></div>
      </div>
    </div>`;
    }
    return `<div class="shop-detail-pop" data-mact="shop_detail_close">
      <div class="shop-detail-card">
        <div class="shop-detail-ico">${ico}</div>
        <strong>${name}</strong>
        <p>${info}</p>
        ${shopQtyOpen && ['bait','food'].includes(kind) ? shopQtyHtml(kind, id, disc) : `<div class="m-actions">${action}<button class="px-btn sm" data-mact="shop_detail_close">${I().t('close')}</button></div>`}
      </div>
    </div>`;
  }

  function renderShopModal(box) {
    const disc = 1 - skVal('sk_gold', 'disc', 0);
    if (!['buy', 'sell', 'tent_repair'].includes(activeShopTab)) activeShopTab = 'buy';
    const tabs = [
      ['buy', '🛒 ' + I().t('shopBuy')],
      ['sell', '🪙 ' + I().t('shopSell')],
      ['tent_repair', '⛺ ' + I().t('shopTentRepair')]
    ];
    let body = '';

    if (activeShopTab === 'buy') {
      // v0.61 구입 탭: 낚시장비(낚싯대+릴) · 도구 · 미끼 · 간편음식
      if (activeShopBuySub === 'rods' || activeShopBuySub === 'reels') activeShopBuySub = 'gear';
      if (activeShopBuySub === 'consumables') activeShopBuySub = 'bait';
      if (!['gear', 'tools', 'bait', 'food'].includes(activeShopBuySub)) activeShopBuySub = 'gear';
      const subTabs = [
        ['gear', '🎣 ' + I().t('shopSubGear')],
        ['tools', '⛏ ' + I().t('shopSubTools')],
        ['bait', '🪱 ' + I().t('shopSubBait')],
        ['food', '🍙 ' + I().t('shopSubFood')]
      ];
      body += `<div class="shop-subtabs">${subTabs.map(([k, lb]) => `<button type="button" class="shop-subtab ${activeShopBuySub === k ? 'on' : ''}" data-mact="shop_buy_sub" data-id="${k}">${lb}</button>`).join('')}</div>`;;
      const slot = (kind, id, ico, name, price, cls) => `<button type="button" class="shop-slot compact-slot ${cls || ''}" data-mact="shop_slot" data-kind="${kind}" data-id="${id}">
          <span class="shop-slot-ico">${ico}</span>
          <span class="shop-slot-name">${name}</span>
          <span class="shop-slot-price">${price}</span>
        </button>`;;
      const grid = (html) => `<div class="shop-slot-grid compact-grid">${html}</div>`;;
      const img = (src) => `<img class="compact-slot-img" src="${src}" alt="">`;;

      if (activeShopBuySub === 'gear') {
        body += `<h4 class="shop-sec-title">🎣 ${I().t('shopSubRods')}</h4>` + grid(G().RODS.map(r => {
          const owned = st.ownedRods.includes(r.id);
          const locked = gearLvLocked(r.reqLv);
          const price = owned ? (st.rodId === r.id ? I().t('equipped') : I().t('shopOwned')) : r.price.toLocaleString() + 'G';
          return slot('rod', r.id, img(`assets/shop/rod_${r.id}.png?v=0.5.3`), I().nameOf(r.name), price, (owned ? 'owned ' : '') + (locked && !owned ? 'locked' : ''));
        }).join(''));
        body += `<h4 class="shop-sec-title">🌀 ${I().t('shopSubReels')}</h4>` + grid(G().REELS.map(l => {
          const owned = st.ownedReels.includes(l.id);
          const locked = gearLvLocked(l.reqLv);
          const price = owned ? (st.reelId === l.id ? I().t('equipped') : I().t('shopOwned')) : l.price.toLocaleString() + 'G';
          return slot('reel', l.id, img(`assets/shop/reel_${l.id}.png?v=0.5.3`), I().nameOf(l.name), price, (owned ? 'owned ' : '') + (locked && !owned ? 'locked' : ''));
        }).join(''));
      } else if (activeShopBuySub === 'tools') {
        body += grid(G().TOOLS.map(tl => {
          const owned = st.ownedTools.includes(tl.id);
          const price = owned ? (st.toolId === tl.id ? I().t('equipped') : I().t('shopOwned')) : tl.price.toLocaleString() + 'G';
          return slot('tool', tl.id, img(`assets/shop/tool_${tl.id}.png?v=0.5.3`), I().nameOf(tl.name), price, owned ? 'owned' : '');
        }).join(''));
      } else if (activeShopBuySub === 'bait') {
        body += grid(G().BAITS.map(b => {
          const p = Math.round(b.price * disc);
          return slot('bait', b.id, '🪱', I().nameOf(b.name), p.toLocaleString() + 'G', st.baitId === b.id ? 'owned' : '');
        }).join(''));
      } else {
        body += grid(G().FOODS.map(f => {
          const p = Math.round(f.price * disc);
          return slot('food', f.id, snackIco(f.id), I().nameOf(f.name), p.toLocaleString() + 'G · x' + snackCount(f.id), '');
        }).join(''));
      }
    } else if (activeShopTab === 'sell') {
      const boxVal = st.icebox.reduce((s, x) => s + x.gold, 0);
      body += `<div class="sell-banner"><span>🧊 ${I().t('icebox')} (${st.icebox.length}/${curBox().cap})</span>
        ${st.icebox.length > 0 ? `<button class="px-btn warn sm" data-mact="sell_all">${I().t('sellAll')} (+${boxVal.toLocaleString()}G)</button>` : ''}</div>`;
      if (st.icebox.length === 0) {
        body += `<div class="empty">${I().t('iceboxEmpty')}</div>`;
      } else {
        body += st.icebox.map((item, idx) => {
          const f = F().BY_ID[item.fishId];
          const crown = item.crown === 'gold' ? '👑' : item.crown === 'silver' ? '🥈' : '';
          return `<div class="shop-row"><div><strong>${crown} ${f ? I().nameOf(f.name) : item.fishId}</strong><small>${item.cm}cm · ${item.gold.toLocaleString()}G</small></div>
            <button class="px-btn warn sm" data-mact="sell_box" data-idx="${idx}">${I().t('sell')} (+${item.gold}G)</button></div>`;
        }).join('');
      }
    } else {
      // 텐트/수리 — 너구리 대장장이 관리
      const smithUrl = window.ICE_ASSETS.getNpcUrl('raccoon');
      body += `<div class="smith-banner">
        ${smithUrl ? `<img src="${smithUrl}" alt="" class="px-img">` : ''}
        <div><strong>🦝 ${I().t('tentUpgradeTitle')}</strong><small>${I().t('tentAutoBox')}</small><small>🔥 ${I().t('tentBuffSummary', { cut: Math.round(tentBuffCut(st.tentTier) * 100) })}</small></div>
      </div>`;

      body += `<h4>${I().t('tentUpgradeHeader')}</h4>` + G().TENTS.map(tn => {
        const done = st.tentTier >= tn.tier;
        const isNext = tn.tier === st.tentTier + 1;
        const tokFishId = tn.reqToken && F().STAGE_BOSSES ? F().STAGE_BOSSES[tn.reqToken] : null;
        const tokFish = tokFishId ? F().BY_ID[tokFishId] : null;
        const tokCnt = tn.reqToken ? ((st.bossTokens && st.bossTokens[tn.reqToken]) || 0) : 1;
        const tokName = tokFish ? `${tn.reqToken.toUpperCase()} ${I().nameOf(tokFish.name)}` : '';
        const hasTok = !tn.reqToken || tokCnt > 0;
        const canUp = isNext && st.gold >= tn.price && hasTok;
        return `<div class="shop-row ${isNext ? 'highlight' : ''}">
          <div>
            <strong>T${tn.tier} ${I().nameOf(tn.name)} <span style="opacity:.75;font-size:.85em">(${I().t('tentRegionTag', { spots: tn.spots || '' })})</span></strong>
            <small>🧊 ${I().t('icebox')} ${tn.boxCap}${I().t('slotUnit')} · 🔥 ${I().t('tentBuffCutShort', { cut: Math.round(tn.buffCut * 100) })}${tn.reqToken ? ` · ${I().t('needBossToken').replace('{name}', tokName)} (${tokCnt > 0 ? '✔' : '0/1'})` : ''}</small>
          </div>
          ${done ? `<span class="eq-tag">${st.tentTier === tn.tier ? I().t('equipped') : '✓'}</span>`
            : isNext ? `<button class="px-btn primary sm" data-mact="buy_tent" data-tier="${tn.tier}" ${canUp ? '' : 'disabled'}>${tn.price.toLocaleString()}G</button>`
            : `<span class="prog-tag">T${tn.tier - 1} →</span>`}
        </div>`;
      }).join('');

      const curT = curTool();
      body += '<h4>🔧 공구 수리 / Tool Repair</h4>';
      if (curT.repairCost > 0 && st.toolDur < curT.dur) {
        body += `<div class="shop-row highlight"><div><strong>🔧 ${I().nameOf(curT.name)} ${I().t('repair')}</strong><small>${Math.ceil(st.toolDur)}/${curT.dur}</small></div>
          <button class="px-btn primary sm" data-mact="repair_tool">${curT.repairCost}G</button></div>`;
      } else {
        body += `<div class="shop-row"><div><strong>⛏ ${I().nameOf(curT.name)}</strong><small>${I().t('dur')} ${Math.ceil(st.toolDur)}/${curT.dur}</small></div><span class="eq-tag">OK</span></div>`;
      }
      const curR = curRod();
      const rCost = rodRepairCost(curR);
      body += '<h4>🎣 ' + I().t('rodRepairTitle') + '</h4>';
      if (rCost > 0) {
        body += `<div class="shop-row highlight"><div><strong>🔧 ${I().nameOf(curR.name)} ${I().t('repair')}</strong><small>${I().t('rodDurLabel')} ${Math.ceil(rodDurOf(curR.id))}/${rodMaxDur(curR)}</small></div>
          <button class="px-btn primary sm" data-mact="repair_rod" ${st.gold >= rCost ? '' : 'disabled'}>${rCost}G</button></div>`;
      } else {
        body += `<div class="shop-row"><div><strong>🎣 ${I().nameOf(curR.name)}</strong><small>${I().t('rodDurLabel')} ${Math.ceil(rodDurOf(curR.id))}/${rodMaxDur(curR)}</small></div><span class="eq-tag">OK</span></div>`;
      }
    }

    const detailHtml = shopDetailHtml(disc);
    box.innerHTML = modalHeader(`🏪 ${I().t('shop')} · ${st.gold.toLocaleString()}G`) + `
      <div class="scene-banner shop-scene" aria-hidden="true"></div>
      <div class="tab-bar">${tabs.map(([k, lb]) => `<button class="tab-btn ${activeShopTab === k ? 'on' : ''}" data-mact="shop_tab" data-id="${k}">${lb}</button>`).join('')}</div>
      <div class="m-scroll">${body}</div>
      ${detailHtml}
      ${equipPromptHtml()}
    `;
  }

  // v0.61: 장비(낚싯대·릴·얼음 도구) 구매 직후 장착 확인 팝업 (인게임 모달 스타일)
  function equipPromptName(ep) {
    const list = ep.kind === 'rod' ? G().RODS : ep.kind === 'reel' ? G().REELS : G().TOOLS;
    const it = list.find(x => x.id === ep.id);
    return it ? I().nameOf(it.name) : ep.id;
  }
  function equipPromptHtml() {
    if (!equipPrompt) return '';
    const name = equipPromptName(equipPrompt);
    const ico = equipPrompt.kind === 'tool'
      ? '<img class="shop-gear-ico" src="assets/shop/tool_' + equipPrompt.id + '.png?v=0.5.2" alt="">'
      : '<img class="shop-gear-ico" src="assets/shop/' + equipPrompt.kind + '_' + equipPrompt.id + '.png?v=0.3.15" alt="">';
    const q = I().t('equipAsk').replace('{name}', name);
    return '<div class="shop-detail-pop equip-ask-pop" id="equipAskPop" role="dialog" aria-modal="true">' +
      '<div class="shop-detail-card">' +
        '<div class="shop-detail-ico">' + ico + '</div>' +
        '<strong class="equip-ask-text">' + q + '</strong>' +
        '<div class="m-actions">' +
          '<button type="button" class="px-btn primary sm" data-mact="equip_bought">' + I().t('equip') + '</button>' +
          '<button type="button" class="px-btn sm" data-mact="equip_bought_cancel">' + I().t('cancel') + '</button>' +
        '</div>' +
      '</div>' +
    '</div>';
  }

  // --- 텐트 베이스캠프 ---
  // --- 텐트 베이스캠프 (개편: 휴식 = 체온 100% + 5분 체온 유지 버프, 허기 차감) ---
  function renderTentModal(box) {
    const tn = curTent();
    const cut = Math.round((tn.buffCut || 0) * 100);
    const SV = B().SURVIVAL;
    box.innerHTML = modalHeader('⛺ ' + I().t('tentTitle')) + `
      <div class="tent-scene">
        <div class="tent-overlay">
          <div class="tent-title">T${tn.tier} ${I().nameOf(tn.name)}</div>
          <div class="tent-sub">${I().t('tentRestDesc', { cut })}</div>
          <div class="tent-sub">🌡 ${I().t('gauges.temp')} ${Math.ceil(st.temp)}% · 🍙 ${I().t('gauges.full')} ${Math.ceil(st.fullness)}%</div>
        </div>
      </div>
      <div class="m-actions col">
        <button class="px-btn primary" data-mact="rest_normal">${I().t('tentRestNormal', { cost: SV.REST_FULLNESS_COST || 30 })}</button>
        <button class="px-btn warn" data-mact="sleep_morning">${I().t('tentRestMorning', { cost: SV.SLEEP_FULLNESS_COST || 50 })}</button>
        <button class="px-btn warn" data-mact="sleep_night">${I().t('tentRestNight', { cost: SV.SLEEP_FULLNESS_COST || 50 })}</button>
      </div>
    `;
  }
  // 휴식 공통: 체온 100% + 5분 버프, 허기 차감 (부족해도 허용, 최저 0%)
  function doTentRest(kind) {
    const SV = B().SURVIVAL;
    const cost = kind === 'normal' ? (SV.REST_FULLNESS_COST || 30) : (SV.SLEEP_FULLNESS_COST || 50);
    if (kind === 'morning') { st.day++; st.clockSec = B().CLOCK.MORNING_JUMP_SEC; resetHoleForSpot(); }
    else if (kind === 'night') { st.clockSec = B().CLOCK.NIGHT_JUMP_SEC; }
    st.temp = 100;
    st.tempBuffSec = SV.TEMP_BUFF_SEC || 300;
    setFullness(st.fullness - cost);
    coldArrowUntil = 0;
    A().sfx('sleep');
    ST().save(st);
    closeModal();
    showToast(I().t('tentRested', { cost }), 2800);
    checkDeadlockRelief();
  }

  // --- 스킬 트리 (60 SP: 20+20+20, 1/5 pass-through) · RPG 노드 그래프 + 설명 툴팁 ---
  let skillBranchTab = 1;
  let skillSelId = null;
  let skillLastPointer = 'mouse';
  let skillResizeBound = false;
  // 단일 트리: 위에서 아래로 지그재그 배치 (보드 기준 %)
  const SK_POS = (function () {
    const o = {};
    const n = SK().length;
    for (let i = 0; i < n; i++) o[i] = { x: i % 2 === 0 ? 32 : 68, y: ((i + 0.5) / n) * 100 };
    return o;
  })();
  const SK_STAT_PCT = new Set(['crit','hung','cold','warm','pull','grog','ten','ang','sell','disc','rare','exp','fast','lp']);

  function skTier(s) {
    let t = 1, cur = s;
    while (cur && cur.req) { cur = SK().find(x => x.id === cur.req); t++; }
    return t;
  }
  function skSpent(branch) {
    return SK().filter(s => !branch || s.branch === branch).reduce((a, s) => a + skLv(s.id), 0);
  }
  function skState(s) {
    const lv = skLv(s.id);
    const reqOk = !s.req || skLv(s.req) >= 1;
    if (lv >= s.maxLv) return 'maxed';
    if (!reqOk) return 'locked';
    if (lv > 0) return 'learned';
    return 'available';
  }
  function skCanUp(s) {
    const lv = skLv(s.id);
    return st.sp > 0 && (!s.req || skLv(s.req) >= 1) && lv < s.maxLv;
  }
  function skFmtVals(s, idx) {
    const v = s.vals[idx];
    if (!v) return '';
    return Object.entries(v).map(([k, val]) => {
      const label = I().t('skStat_' + k);
      let txt;
      if (SK_STAT_PCT.has(k) && !(k === 'grog' && s.kind === 'active')) txt = '+' + Math.round(val * 100) + '%';
      else if (k === 'mult') txt = '×' + val;
      else if (k === 'win' || k === 'gdur' || k === 'freeze' || k === 'dur' || k === 'grog') txt = val + I().t('skSec');
      else if (k === 'drop' || k === 'temp') txt = (k === 'temp' ? '+' : '-') + val + '%';
      else txt = '+' + val;
      // 감소 계열은 -로 표기
      if (['hung','cold','ten','ang','disc'].includes(k)) txt = '-' + Math.round(val * 100) + '%';
      return label + ' ' + txt;
    }).join(' · ');
  }
  function skIconSvg(s) {
    const emo = window.ICE_ASSETS.SKILL_EMOJI[s.icon] || '★';
    return '<span class="sk-emblem' + (s.kind === 'active' ? ' act' : '') + '"><span class="sk-emo">' + emo + '</span></span>';
  }
  function skShortName(s) { return I().nameOf(s.name).replace(/^★\s*/, ''); }

  function skDetailHtml(s, withBtn) {
    const lv = skLv(s.id);
    const state = skState(s);
    const brName = I().t('skBranch' + s.branch);
    const req = s.req ? SK().find(x => x.id === s.req) : null;
    const reqOk = !req || skLv(req.id) >= 1;
    let reqTxt;
    if (!req) reqTxt = I().t('skReqNone');
    else if (reqOk) reqTxt = '✔ ' + I().t('skReqOk') + ' (' + skShortName(req) + ' Lv.' + skLv(req.id) + ')';
    else reqTxt = '🔒 ' + I().t('skReqNeed').replace('{name}', skShortName(req));
    const cur = lv > 0 ? skFmtVals(s, lv - 1) : I().t('skNotLearned');
    const next = lv < s.maxLv ? skFmtVals(s, lv) : '—';
    const canUp = skCanUp(s);
    let status = '';
    if (lv >= s.maxLv) status = I().t('skMaxed');
    else if (!reqOk) status = I().t('skLocked');
    else if (st.sp <= 0) status = I().t('skNoSp');
    else status = I().t('skClickHint');
    const meta = [];
    if (s.kind === 'active') {
      meta.push(I().t('skActive') + ' · ' + I().t(s.useIn === 'fight' ? 'skUseFight' : 'skUseWait') + ' · ' + I().t('skCooldown') + ' ' + s.cdSec + I().t('skSec'));
    } else meta.push(I().t('skPassive'));
    return '<div class="sk-tip-head br' + s.branch + '">' + skIconSvg(s) +
        '<div class="sk-tip-title"><strong>' + skShortName(s) + '</strong>' +
        '<small>' + brName + ' · ' + I().t('skTier') + ' ' + skTier(s) + ' · ' + (lv >= s.maxLv ? 'MAX' : 'Lv.' + lv + '/' + s.maxLv) + '</small></div>' +
        '<span class="sk-tip-lv ' + state + '">' + (lv >= s.maxLv ? 'MAX' : lv + '/' + s.maxLv) + '</span></div>' +
      '<p class="sk-tip-desc">' + I().nameOf(s.desc) + '</p>' +
      '<div class="sk-tip-meta">' + meta.join('') + '</div>' +
      '<div class="sk-tip-eff"><span>' + I().t('skCurrent') + '</span><b>' + cur + '</b></div>' +
      '<div class="sk-tip-eff next"><span>' + I().t('skNext') + '</span><b>' + next + '</b></div>' +
      '<div class="sk-tip-req ' + (reqOk ? 'ok' : 'no') + '">' + reqTxt + '</div>' +
      '<div class="sk-tip-foot"><span class="sk-tip-status ' + (canUp ? 'can' : '') + '">' + status + '</span>' +
        '<div class="row-btns">' +
        (withBtn && s.kind === 'active' && lv > 0 ? hbBindCtrlHtml('skill', s.id) : '') +
        (withBtn ? '<button type="button" class="px-btn sm ' + (canUp ? 'primary' : '') + '" data-mact="up_skill" data-id="' + s.id + '" ' + (canUp ? '' : 'disabled') + '>' + I().t('skLearnBtn') + '</button>' : '') +
        '</div>' +
      '</div>';
  }

  function renderSkillsModal(box) {
    const spentAll = skSpent(0);
    skillBranchTab = 1;
    const tabs = '<div class="sk-tab br2 on sk-single-title"><span class="sk-tab-name">' + I().t('skSingleTree') + '</span><span class="sk-tab-sp">' + spentAll + ' SP</span></div>';

    const nodes = SK().slice();
    const idxOf = new Map(nodes.map((s, i) => [s.id, i]));
    const edges = nodes.filter(s => s.req && idxOf.has(s.req)).map(s => {
      const a = SK_POS[idxOf.get(s.req)], b = SK_POS[idxOf.get(s.id)];
      const unlocked = skLv(s.req) >= 1;
      const lit = unlocked && skLv(s.id) > 0;
      const my = (a.y + b.y) / 2;
      const d = Math.abs(a.x - b.x) < 0.1
        ? 'M' + a.x + ' ' + a.y + ' L' + b.x + ' ' + b.y
        : 'M' + a.x + ' ' + a.y + ' L' + a.x + ' ' + my + ' L' + b.x + ' ' + my + ' L' + b.x + ' ' + b.y;
      return '<path class="sk-edge br' + s.branch + (unlocked ? ' on' : ' off') + (lit ? ' lit' : '') + '" data-edge="' + s.req + '>' + s.id + '" d="' + d + '" vector-effect="non-scaling-stroke"></path>';
    }).join('');

    const nodeHtml = nodes.map((s, i) => {
      const p = SK_POS[i] || { x: 50, y: 50 };
      const lv = skLv(s.id);
      const state = skState(s);
      const canUp = skCanUp(s);
      const badge = lv >= s.maxLv ? 'MAX' : lv + '/' + s.maxLv;
      return '<button type="button" class="sk-node br' + s.branch + ' ' + state + (canUp ? ' can' : '') + (s.kind === 'active' ? ' act' : '') + (skillSelId === s.id ? ' sel' : '') + '"' +
        ' data-skill="' + s.id + '" style="left:' + p.x + '%;top:' + p.y + '%" aria-label="' + skShortName(s) + ' ' + badge + '">' +
        '<span class="sk-dot-lv">' + (lv >= s.maxLv ? 'M' : lv) + '</span>' +
        (state === 'locked' ? '<span class="sk-lock">🔒</span>' : '') +
        (s.kind === 'active' ? '<span class="sk-act-mark">★</span>' : '') +
        skIconSvg(s) +
        '<span class="sk-name">' + skShortName(s) + '</span>' +
        '<span class="sk-lv ' + state + '">' + badge + '</span>' +
      '</button>';
    }).join('');

    const sel = skillSelId ? SK().find(s => s.id === skillSelId) : null;
    const detail = sel
      ? skDetailHtml(sel, true)
      : '<div class="sk-detail-hint">' + I().t('skSelectHint') + '</div>';

    box.classList.add('skills-modal');
    box.innerHTML = modalHeader('⭐ ' + I().t('skills')) +
      '<div class="sk-sp-bar">' +
        '<span class="sk-sp-have">' + I().t('skHaveSp') + ' <b>' + st.sp + '</b></span>' +
        '<span class="sk-sp-used">' + I().t('skSpent') + ' <b>' + spentAll + '</b> / 60 SP</span>' +
      '</div>' +
      '<div class="sk-tabs">' + tabs + '</div>' +
      '<div class="m-scroll sk-scroll">' +
        '<div class="sk-tree sk-single br' + skillBranchTab + '" id="skTree" style="height:' + (nodes.length * 62 + 30) + 'px">' +
          '<svg class="sk-edges" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">' + edges + '</svg>' +
          nodeHtml +
        '</div>' +
      '</div>' +
      '<div class="sk-detail br' + skillBranchTab + '" id="skDetail">' + detail + '</div>';
    hideSkillTip();
    layoutSkillEdges(box);
    bindSkillTree(box);
  }

  // 연결선: 부모 노드 아래 가장자리 → 자식 노드 위 가장자리 (노드에 가려지지 않게 실측 좌표로 그림)
  function layoutSkillEdges(box) {
    const tree = box.querySelector('#skTree');
    const svg = tree && tree.querySelector('.sk-edges');
    if (!tree || !svg) return;
    const tr = tree.getBoundingClientRect();
    if (!tr.width || !tr.height) return;
    svg.setAttribute('viewBox', '0 0 ' + tr.width + ' ' + tr.height);
    svg.querySelectorAll('.sk-edge').forEach(path => {
      const [from, to] = (path.dataset.edge || '').split('>');
      const pn = tree.querySelector('.sk-node[data-skill="' + from + '"]');
      const cn = tree.querySelector('.sk-node[data-skill="' + to + '"]');
      if (!pn || !cn) return;
      const a = pn.getBoundingClientRect(), b = cn.getBoundingClientRect();
      const ax = a.left + a.width / 2 - tr.left, ay = a.bottom - tr.top - 1;
      const bx = b.left + b.width / 2 - tr.left, by = b.top - tr.top + 1;
      let d;
      if (Math.abs(ax - bx) < 2) d = 'M' + ax + ' ' + ay + ' L' + bx + ' ' + by;
      else {
        const my = Math.max(ay + 6, Math.min(by - 6, (ay + by) / 2));
        d = 'M' + ax + ' ' + ay + ' L' + ax + ' ' + my + ' L' + bx + ' ' + my + ' L' + bx + ' ' + by;
      }
      path.setAttribute('d', d);
    });
  }

  function skillTipEl() {
    let tip = document.getElementById('skillTip');
    if (!tip) {
      tip = document.createElement('div');
      tip.id = 'skillTip';
      tip.className = 'sk-tip';
      tip.hidden = true;
      document.body.appendChild(tip);
    }
    return tip;
  }
  function hideSkillTip() {
    const tip = document.getElementById('skillTip');
    if (tip) tip.hidden = true;
  }
  function placeSkillTip(tip, rect) {
    // 툴팁은 스킬 모달(없으면 뷰포트) 안에 항상 들어오도록 배치하고, 가리킨 노드는 가리지 않게 빈 쪽을 고른다
    const pad = 6;
    const vw = window.innerWidth, vh = window.innerHeight;
    let bx1 = pad, by1 = pad, bx2 = vw - pad, by2 = vh - pad;
    const modal = document.getElementById('modalBody');
    if (modal && modal.classList.contains('skills-modal')) {
      const m = modal.getBoundingClientRect();
      bx1 = Math.max(bx1, m.left + pad); by1 = Math.max(by1, m.top + pad);
      bx2 = Math.min(bx2, m.right - pad); by2 = Math.min(by2, m.bottom - pad);
    }
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    // 데스크톱처럼 게임 화면(캐비닛) 옆에 빈 공간이 있으면 그 바깥쪽에 띄워 노드를 전혀 가리지 않는다
    const cab = document.getElementById('cabinet');
    if (cab) {
      const c = cab.getBoundingClientRect();
      const cy = Math.max(pad, Math.min(rect.top, vh - pad - th));
      if (c.right + 10 + tw <= vw - pad) {
        tip.style.left = Math.round(c.right + 10) + 'px';
        tip.style.top = Math.round(cy) + 'px';
        return;
      }
      if (c.left - 10 - tw >= pad) {
        tip.style.left = Math.round(c.left - 10 - tw) + 'px';
        tip.style.top = Math.round(cy) + 'px';
        return;
      }
    }
    const clampX = x => Math.max(bx1, Math.min(x, bx2 - tw));
    const clampY = y => Math.max(by1, Math.min(y, by2 - th));
    const cands = [
      { x: rect.right + 8, y: rect.top },
      { x: rect.left - tw - 8, y: rect.top },
      { x: rect.left + rect.width / 2 - tw / 2, y: rect.bottom + 8 },
      { x: rect.left + rect.width / 2 - tw / 2, y: rect.top - th - 8 }
    ];
    let best = null;
    for (const c of cands) {
      const x = clampX(c.x), y = clampY(c.y);
      const fits = Math.abs(x - c.x) < 0.5 && Math.abs(y - c.y) < 0.5;
      const ow = Math.max(0, Math.min(x + tw, rect.right) - Math.max(x, rect.left));
      const oh = Math.max(0, Math.min(y + th, rect.bottom) - Math.max(y, rect.top));
      const score = ow * oh; // 가리킨 노드와 겹치는 면적이 가장 작은 자리
      if (!best || score < best.score) best = { x, y, score };
      if (score === 0) break;
    }
    tip.style.left = Math.round(best.x) + 'px';
    tip.style.top = Math.round(best.y) + 'px';
  }
  function showSkillTip(node, px, py) {
    const s = SK().find(x => x.id === node.dataset.skill);
    if (!s) return;
    const tip = skillTipEl();
    tip.className = 'sk-tip br' + s.branch;
    tip.innerHTML = skDetailHtml(s, false);
    tip.hidden = false;
    placeSkillTip(tip, node.getBoundingClientRect(), px, py);
  }

  function bindSkillTree(box) {
    // 입력 종류는 pointerType으로만 판단 (헤드리스·하이브리드 기기에서 hover 미디어쿼리가 틀릴 수 있음)
    let lastHoverPt = null;
    box.querySelectorAll('.sk-node').forEach(node => {
      node.addEventListener('pointerdown', (e) => { skillLastPointer = e.pointerType || 'mouse'; });
      node.addEventListener('pointerenter', (e) => {
        if ((e.pointerType || 'mouse') !== 'mouse') return;
        showSkillTip(node, e.clientX, e.clientY);
      });
      node.addEventListener('pointermove', (e) => {
        if ((e.pointerType || 'mouse') !== 'mouse') return;
        const tip = document.getElementById('skillTip');
        if (tip && !tip.hidden) placeSkillTip(tip, node.getBoundingClientRect(), e.clientX, e.clientY);
        else showSkillTip(node, e.clientX, e.clientY);
      });
      node.addEventListener('pointerleave', (e) => {
        if ((e.pointerType || 'mouse') !== 'mouse') return;
        hideSkillTip();
      });
      node.addEventListener('focus', () => { if (skillLastPointer !== 'touch' && skillLastPointer !== 'pen') showSkillTip(node); });
      node.addEventListener('blur', () => hideSkillTip());
      node.addEventListener('click', (e) => {
        const id = node.dataset.skill;
        const touch = skillLastPointer === 'touch' || skillLastPointer === 'pen';
        skillSelId = id;
        if (!touch) {
          // 데스크톱: 노드 클릭으로 바로 투자
          const s = SK().find(x => x.id === id);
          if (s && skCanUp(s)) {
            investSkill(id);
            const again = document.querySelector('.sk-node[data-skill="' + id + '"]');
            if (again) showSkillTip(again);
            return;
          }
        }
        // 터치/선택: 설명만 갱신 (SP 소모 없음)
        refreshSkillSelection();
        if (!touch) showSkillTip(node, e.clientX || undefined, e.clientY || undefined);
      });
    });
    const scroll = box.querySelector('.sk-scroll');
    if (scroll) scroll.addEventListener('scroll', hideSkillTip, { passive: true });
    if (!skillResizeBound) {
      skillResizeBound = true;
      window.addEventListener('resize', () => {
        if (modalOpen === 'skills') layoutSkillEdges(document.getElementById('modalBody'));
      });
    }
  }

  function refreshSkillSelection() {
    const box = document.getElementById('modalBody');
    box.querySelectorAll('.sk-node').forEach(n => n.classList.toggle('sel', n.dataset.skill === skillSelId));
    const detail = document.getElementById('skDetail');
    const sel = skillSelId ? SK().find(s => s.id === skillSelId) : null;
    if (detail) detail.innerHTML = sel ? skDetailHtml(sel, true) : '<div class="sk-detail-hint">' + I().t('skSelectHint') + '</div>';
  }

  function investSkill(id) {
    const sk = SK().find(x => x.id === id);
    if (!sk) return false;
    const lv = skLv(id);
    const reqOk = !sk.req || skLv(sk.req) >= 1;
    if (st.sp > 0 && reqOk && lv < sk.maxLv) {
      st.sp--;
      st.skills[id] = lv + 1;
      skillSelId = id;
      skillBranchTab = sk.branch;
      A().sfx('skill');
      ST().save(st);
      renderSkillsModal(document.getElementById('modalBody'));
      updateHud();
      return true;
    }
    return false;
  }


  function stopAquaSwim() {
    if (aquaRaf) cancelAnimationFrame(aquaRaf);
    aquaRaf = 0;
  }

  function startAquaSwim() {
    stopAquaSwim();
    followIdx = -1;
    aquaZoom = 1;
    aquaCamX = 140;
    aquaCamY = 160;
    const canvas = document.getElementById('aquaCanvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const count = (st.aquarium || []).length;
    // 마릿수가 많으면 스프라이트를 조금씩 줄여 서로 덜 가리게 한다.
    const sizeK = count <= 6 ? 1 : count <= 10 ? 0.86 : 0.74;
    const fish = (st.aquarium || []).map((item) => {
      const f = F().BY_ID[item.fishId];
      const img = new Image();
      img.src = f ? window.ICE_ASSETS.getFishDataUrl(f) : '';
      const ang = Math.random() * Math.PI * 2;
      const spd = 0.28 + Math.random() * 0.34;
      // 대부분 원본 그림은 오른쪽을 본다. 북극곤들매기만 왼쪽을 본다.
      const artLeft = !!(f && (f.spriteKey || f.id) === 'arctic_char');
      return {
        img,
        artLeft,
        x: 30 + Math.random() * Math.max(20, canvas.width - 60),
        y: 26 + Math.random() * Math.max(20, canvas.height - 52),
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.8,
        spd,
        face: 1,
        turnIn: 40 + Math.random() * 120,
        phase: Math.random() * 6.28
      };
    });
    const faceFor = (o, goingRight) => {
      // scale 1 keeps the art as drawn. Flip when travel direction disagrees with the art.
      if (o.artLeft) return goingRight ? -1 : 1;
      return goingRight ? 1 : -1;
    };
    fish.forEach((o) => { o.face = faceFor(o, o.vx >= 0); });
    let last = 0;
    const tick = (now) => {
      if (modalOpen !== 'aqua' || !document.getElementById('aquaCanvas')) { aquaRaf = 0; return; }
      const w = canvas.width, h = canvas.height;
      const dt = last ? Math.min(3, (now - last) / 16.67) : 1;
      last = now;
      const g = ctx.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, '#1d6f9a');
      g.addColorStop(1, '#0b3a58');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);

      const target = followIdx >= 0 ? fish[followIdx] : null;
      const wantZoom = target ? 2.35 : 1;
      aquaZoom += (wantZoom - aquaZoom) * Math.min(1, 0.08 * dt);
      if (target) {
        aquaCamX += (target.x - aquaCamX) * Math.min(1, 0.12 * dt);
        aquaCamY += (target.y - aquaCamY) * Math.min(1, 0.12 * dt);
      } else {
        aquaCamX += (w / 2 - aquaCamX) * Math.min(1, 0.1 * dt);
        aquaCamY += (h / 2 - aquaCamY) * Math.min(1, 0.1 * dt);
      }
      const viewW = w / aquaZoom;
      const viewH = h / aquaZoom;
      aquaCamX = Math.max(viewW / 2, Math.min(w - viewW / 2, aquaCamX));
      aquaCamY = Math.max(viewH / 2, Math.min(h - viewH / 2, aquaCamY));

      ctx.save();
      ctx.translate(w / 2, h / 2);
      ctx.scale(aquaZoom, aquaZoom);
      ctx.translate(-aquaCamX, -aquaCamY);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(180, 230, 255, 0.18)';
      for (let i = 0; i < 8; i++) {
        const bx = (i * 53 + now * 0.02) % w;
        const by = h - ((now * 0.03 + i * 40) % h);
        ctx.beginPath();
        ctx.arc(bx, by, 2 + (i % 3), 0, Math.PI * 2);
        ctx.fill();
      }
      fish.forEach((o) => {
        // 가끔 방향을 새로 골라 위아래·대각선으로도 헤엄친다.
        o.turnIn -= dt;
        if (o.turnIn <= 0) {
          const cur = Math.atan2(o.vy, o.vx);
          const ang = cur + (Math.random() - 0.5) * 2.6;
          o.spd = 0.24 + Math.random() * 0.42;
          o.vx = Math.cos(ang) * o.spd;
          o.vy = Math.sin(ang) * o.spd * 0.9;
          o.turnIn = 45 + Math.random() * 140;
        }
        const wob = 1 + Math.sin(now / 700 + o.phase) * 0.18;
        o.x += o.vx * wob * dt;
        o.y += (o.vy * wob + Math.sin(now / 380 + o.phase) * 0.06) * dt;
        let iw = 42 * sizeK;
        let ih = 28 * sizeK;
        if (o.img.complete && o.img.naturalWidth) ih = iw * (o.img.naturalHeight / o.img.naturalWidth);
        const hw = iw / 2 + 2;
        const hh = ih / 2 + 2;
        if (o.x < hw) { o.x = hw; o.vx = Math.abs(o.vx); }
        if (o.x > w - hw) { o.x = w - hw; o.vx = -Math.abs(o.vx); }
        if (o.y < hh) { o.y = hh; o.vy = Math.abs(o.vy); }
        if (o.y > h - hh) { o.y = h - hh; o.vy = -Math.abs(o.vy); }
        if (o.vx > 0.04) o.face = faceFor(o, true);
        else if (o.vx < -0.04) o.face = faceFor(o, false);
        if (o.img.complete && o.img.naturalWidth) {
          ctx.save();
          ctx.translate(o.x, o.y);
          // 진행 방향 유지. 위아래로 갈 때만 살짝 기울인다.
          const tilt = Math.max(-0.18, Math.min(0.18, o.vy * 0.35)) * (o.face >= 0 ? 1 : -1);
          ctx.rotate(tilt);
          ctx.scale(o.face, 1);
          ctx.imageSmoothingEnabled = false;
          // 몸통은 통째로 그리고, 꼬리 쪽(뒤 28%)만 1px 안에서 살짝 흔든다. 미역처럼 몸 전체가 휘지 않게.
          const tailSrc = Math.max(1, Math.round(o.img.naturalWidth * 0.28));
          const tailDst = iw * (tailSrc / o.img.naturalWidth);
          const sh = o.img.naturalHeight;
          const bodySrc = o.img.naturalWidth - tailSrc;
          const tailLeft = !o.artLeft; // 로컬 좌표에서 꼬리가 왼쪽인지 (오른쪽을 보는 그림은 꼬리가 왼쪽)
          const wag = Math.round(Math.sin(now / 150 + o.phase));
          if (tailLeft) {
            ctx.drawImage(o.img, tailSrc, 0, bodySrc, sh, -iw / 2 + tailDst, -ih / 2, iw - tailDst, ih);
            ctx.drawImage(o.img, 0, 0, tailSrc, sh, -iw / 2, -ih / 2 + wag, tailDst + 0.4, ih);
          } else {
            ctx.drawImage(o.img, 0, 0, bodySrc, sh, -iw / 2, -ih / 2, iw - tailDst, ih);
            ctx.drawImage(o.img, bodySrc, 0, tailSrc, sh, iw / 2 - tailDst, -ih / 2 + wag, tailDst + 0.4, ih);
          }
          ctx.restore();
        }
      });
      ctx.restore();
      aquaRaf = requestAnimationFrame(tick);
    };
    const onPick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = ((e.clientX - rect.left) / rect.width) * canvas.width;
      const cy = ((e.clientY - rect.top) / rect.height) * canvas.height;
      const wx = aquaCamX + (cx - canvas.width / 2) / aquaZoom;
      const wy = aquaCamY + (cy - canvas.height / 2) / aquaZoom;
      let hit = -1;
      let best = 1e9;
      fish.forEach((o, idx) => {
        let iw = 42 * sizeK;
        let ih = 28 * sizeK;
        if (o.img.complete && o.img.naturalWidth) ih = iw * (o.img.naturalHeight / o.img.naturalWidth);
        const dx = Math.abs(wx - o.x);
        const dy = Math.abs(wy - o.y);
        if (dx <= iw / 2 + 6 && dy <= ih / 2 + 6) {
          const d = dx * dx + dy * dy;
          if (d < best) { best = d; hit = idx; }
        }
      });
      if (hit < 0 || hit === followIdx) followIdx = -1;
      else followIdx = hit;
    };
    canvas.addEventListener('pointerdown', onPick);
    aquaRaf = requestAnimationFrame(tick);
  }

  function renderAquaModal(box) {
    if (!Array.isArray(st.aquarium)) st.aquarium = [];
    const list = st.aquarium.map((item, idx) => {
      const f = F().BY_ID[item.fishId];
      const cr = item.crown === 'gold' ? '👑' : item.crown === 'silver' ? '🥈' : '';
      const url = f ? window.ICE_ASSETS.getFishDataUrl(f) : '';
      return `<button type="button" class="shop-row icebox-pick" data-mact="aqua_pick" data-idx="${idx}">
        <div class="icebox-pick-main">${url ? `<img class="icebox-fish-ico px-img" src="${url}" alt="">` : ''}<strong>${I().nameOf(f?.name)} ${cr}</strong> <small>${item.cm}cm · ${item.gold}G</small></div>
      </button>`;
    }).join('') || `<p class="empty">${I().t('tankEmpty')}</p>`;
    const listPanel = aquaListOpen ? `<div class="aqua-list">
        <strong>${I().t('tankList')} (${st.aquarium.length}/${AQUA_CAP})</strong>
        <div class="m-scroll">${list}</div>
      </div>` : '';
    let pick = '';
    if (aquaPick != null && st.aquarium[aquaPick]) {
      const item = st.aquarium[aquaPick];
      const f = F().BY_ID[item.fishId];
      pick = `<div class="shop-detail-pop" data-mact="aqua_pick_close">
        <div class="shop-detail-card">
          <strong>${I().nameOf(f?.name)}</strong>
          <p>${item.cm}cm · ${item.gold}G</p>
          <div class="m-actions">
            <button class="px-btn primary sm" data-mact="aqua_remove" data-idx="${aquaPick}">${I().t('tankRemove')}</button>
            <button class="px-btn warn sm" data-mact="aqua_sell" data-idx="${aquaPick}">${I().t('sell')}</button>
          </div>
          <div class="m-actions"><button class="px-btn sm" data-mact="aqua_pick_close">${I().t('close')}</button></div>
        </div>
      </div>`;
    }
    box.innerHTML = modalHeader(`🐟 ${I().t('tank')} (${st.aquarium.length}/${AQUA_CAP})`) + `
      <div class="aqua-layout">
        <canvas id="aquaCanvas" class="aqua-canvas" width="280" height="320"></canvas>
        <div class="aqua-side">
          <button class="px-btn sm" data-mact="aqua_list">${I().t('tankList')}</button>
          <button class="px-btn sm" data-mact="aqua_dex">📖 ${I().t('dex')}</button>
        </div>
        ${listPanel}
      </div>
      ${pick}
    `;
    startAquaSwim();
  }

  // --- 도감 (모든 어종 / 희귀 어종 / 보스 + 상세 정보 & TOP 3) ---
  function renderDexModal(box) {
    if (!['all', 'rare', 'boss'].includes(activeDexTab)) activeDexTab = 'all';
    const caughtCnt = Object.keys(st.dex).length;

    if (dexDetailId) {
      const f = F().BY_ID[dexDetailId];
      let rec = f ? st.dex[f.id] : null;
      if (f) {
        rec = rec || { count: 0, maxCm: 0, silver: false, gold: false, top3: [], goldMaxCm: 0 };
        const url = window.ICE_ASSETS.getFishDataUrl(f);
        const minCm = (f.avgCm * B().CROWN.NORMAL_MIN).toFixed(1);
        const maxCm = (f.avgCm * B().CROWN.GOLD_MAX).toFixed(1);
        const habitat = (f.spots || []).map(sid => {
          const sp = S().find(x => x.id === sid);
          return sp ? `${sp.order}. ${I().nameOf(sp.name)}` : sid;
        }).join(', ');
        const timeTxt = f.time === 'day' ? I().t('timeDay') : f.time === 'night' ? I().t('timeNight') : I().t('timeAll');
        const top3 = Array.isArray(rec.top3) && rec.top3.length > 0
          ? rec.top3
          : (rec.maxCm > 0 ? [{ cm: rec.maxCm, crown: rec.gold ? 'gold' : rec.silver ? 'silver' : 'none' }] : []);
        const goldRec = rec.goldMaxCm ? `👑 ${rec.goldMaxCm} cm` : (rec.gold ? `👑 ${rec.maxCm} cm` : I().t('dexNoRecord'));
        const badge = (f.type === 'boss' || f.bossStage) ? '<span class="b-boss">BOSS</span>' : f.type === 'hidden' ? '<span class="b-hid">✨</span>' : '';

        box.innerHTML = modalHeader(`📖 ${I().nameOf(f.name)}`) + `
          <div class="m-scroll">
            <div class="dex-detail-card">
              <div>${badge}</div>
              <img src="${url}" alt="" class="dex-detail-img px-img">
              <div class="catch-name">${I().nameOf(f.name)}</div>
              <p class="catch-desc">${I().nameOf(f.desc)}</p>
              <div class="dex-info-table">
                <div class="dex-info-cell"><small>${I().t('dexSizeRange')}</small><strong>${minCm} ~ ${maxCm} cm</strong></div>
                <div class="dex-info-cell"><small>${I().t('dexTime')}</small><strong>${timeTxt}</strong></div>
                <div class="dex-info-cell" style="grid-column:1 / -1"><small>${I().t('dexHabitat')}</small><strong>${habitat}</strong></div>
              </div>
              <div class="dex-top3">
                <h4>📏 ${I().t('dexTop3')}</h4>
                ${[0, 1, 2].map(i => {
                  const r = top3[i];
                  const cr = r ? (r.crown === 'gold' ? '👑' : r.crown === 'silver' ? '🥈' : '') : '';
                  if (i === 0) {
                    return `<div class="dex-top3-row"><span class="dex-medal gold" aria-label="#1">1</span><strong>${r ? `${r.cm} cm` : '—'}</strong></div>`;
                  }
                  return `<div class="dex-top3-row"><span>#${i + 1}</span><strong>${r ? `${r.cm} cm ${cr}` : '—'}</strong></div>`;
                }).join('')}
                <div class="dex-top3-row" style="margin-top:4px;border-top:1px solid #6a4327;padding-top:5px;">
                  <span>👑 ${I().t('dexGoldRecord')}</span><strong>${goldRec}</strong>
                </div>
              </div>
            </div>
            <div class="m-actions">
              <button class="px-btn primary" data-mact="dex_back">← ${dexFrom === 'box' ? I().t('icebox') : dexFrom === 'aqua' ? I().t('tank') : I().t('dex')}</button>
            </div>
          </div>
        `;
        return;
      }
      dexDetailId = null;
    }

    const filtered = F().LIST.filter(f => {
      if (activeDexTab === 'rare') return f.type === 'hidden';
      if (activeDexTab === 'boss') return f.type === 'boss' || !!f.bossStage;
      return true;
    });

    const body = `<div class="dex-grid">` + filtered.map(f => {
      const rec = st.dex[f.id];
      const badge = (f.type === 'boss' || f.bossStage) ? '<span class="b-boss">BOSS</span>' : f.type === 'hidden' ? '<span class="b-hid">✨</span>' : '';
      if (!rec) {
        return `<div class="dex-card unk"><div class="dex-sil">?</div><div class="dex-name">??? ${badge}</div><small>Lv.${f.lv}</small></div>`;
      }
      const url = window.ICE_ASSETS.getFishDataUrl(f);
      const crowns = (rec.gold ? '👑' : rec.silver ? '🥈' : '');
      return `<div class="dex-card" data-mact="dex_detail" data-id="${f.id}"><img src="${url}" alt="" class="px-img"><div class="dex-name">${I().nameOf(f.name)} ${badge}</div><small>${rec.maxCm}cm ${crowns} (${rec.count})</small></div>`;
    }).join('') + `</div>`;

    box.innerHTML = modalHeader(`📖 ${I().t('dex')} (${caughtCnt}/${F().LIST.length})`) + `
      <div class="tab-bar">
        <button class="tab-btn ${activeDexTab === 'all' ? 'on' : ''}" data-mact="dex_tab" data-id="all">${I().t('dexAll')}</button>
        <button class="tab-btn ${activeDexTab === 'rare' ? 'on' : ''}" data-mact="dex_tab" data-id="rare">${I().t('dexRare')}</button>
        <button class="tab-btn ${activeDexTab === 'boss' ? 'on' : ''}" data-mact="dex_tab" data-id="boss">${I().t('dexBoss')}</button>
      </div>
      <div class="m-scroll">${body}</div>
      ${dexFrom === 'aqua' ? `<div class="m-actions"><button class="px-btn" data-mact="dex_to_aqua">← ${I().t('tank')}</button></div>` : ''}
    `;
  }

  // --- 퀘스트 & 도전/업적 ---
  function renderQuestsModal(box) {
    let body = '';
    if (activeQuestTab === 'main') {
      body = Q().MAIN.map(q => {
        const claimed = !!st.claimedQuests[q.id];
        const prog = questProgress(q);
        const done = prog >= q.goal.target;
        const npcUrl = window.ICE_ASSETS.getNpcUrl(q.spot);
        return `<div class="q-card ${claimed ? 'done' : ''}">
          ${npcUrl ? `<img src="${npcUrl}" alt="" class="npc-ava px-img">` : ''}
          <div class="q-info"><strong>[${q.spot.toUpperCase()}] ${I().nameOf(q.title)}</strong> <small>(${I().nameOf(q.npc)})</small>
          <p>${I().nameOf(q.desc)}</p>
          <small>${I().t('progressLabel')}: ${prog}/${q.goal.target} · ${I().t('rewardLabel')}: ${q.rewardGold.toLocaleString()}G / ${q.rewardExp} EXP</small></div>
          <div class="q-btns">
            <button class="px-btn sm" data-mact="talk_q" data-id="${q.id}">💬</button>
            ${claimed ? `<span class="eq-tag">${I().t('completed')}</span>`
              : done ? `<button class="px-btn primary sm" data-mact="claim_q" data-id="${q.id}">${I().t('claimReward')}</button>`
              : `<span class="prog-tag">${I().t('inProgress')}</span>`}
          </div>
        </div>`;
      }).join('');
    } else {
      body = Q().CHALLENGES.map(c => {
        const claimed = !!st.claimedChallenges[c.id];
        const prog = questProgress(c);
        const done = prog >= c.goal.target;
        return `<div class="q-card ${claimed ? 'done' : ''}">
          <div class="q-info"><strong>🏆 ${I().nameOf(c.title)}</strong>
          <small>${I().t('progressLabel')}: ${prog}/${c.goal.target} · ${I().t('rewardLabel')}: ${c.rewardGold.toLocaleString()}G / ${c.rewardExp} EXP</small></div>
          ${claimed ? `<span class="eq-tag">${I().t('completed')}</span>`
            : done ? `<button class="px-btn warn sm" data-mact="claim_ch" data-id="${c.id}">${I().t('claimReward')}</button>`
            : `<span class="prog-tag">${prog}/${c.goal.target}</span>`}
        </div>`;
      }).join('');
    }
    box.innerHTML = modalHeader('📜 ' + I().t('quests')) + `
      <div class="tab-bar">
        <button class="tab-btn ${activeQuestTab === 'main' ? 'on' : ''}" data-mact="q_tab" data-id="main">${I().t('tabQuestMain')}</button>
        <button class="tab-btn ${activeQuestTab === 'chal' ? 'on' : ''}" data-mact="q_tab" data-id="chal">${I().t('tabQuestChal')}</button>
      </div>
      <div class="m-scroll">${body}</div>
    `;
  }

  // --- 4탭 상세 랭킹 ---
  function renderRankingModal(box) {
    const tabs = ['total', 'dex', 'crowns', 'maxcm'];
    const m = ST().computeMetrics(st);
    box.innerHTML = modalHeader('🏆 ' + I().t('ranking')) + `
      <div class="my-rank-bar">${I().t('myTotalScore')}: <strong>${m.totalScore.toLocaleString()}</strong> · ${I().t('dex')} ${m.dexPct}% · 🥈${m.silverCount} 👑${m.goldCount}</div>
      <div class="tab-bar">${tabs.map(k => `<button class="tab-btn ${activeRankTab === k ? 'on' : ''}" data-mact="rank_tab" data-id="${k}">${I().t('rankTabs.' + k)}</button>`).join('')}</div>
      <div class="m-scroll" id="rankRows">Loading…</div>
    `;
    ST().fetchRankings(activeRankTab).then(rows => {
      const el = document.getElementById('rankRows');
      if (!el) return;
      if (!rows.length) { el.innerHTML = `<p class="empty">${I().t('noRankRecords')}</p>`; return; }
      el.innerHTML = rows.map((r, i) => {
        const val = activeRankTab === 'dex' ? `${r.dexPct}% (${r.speciesCount}/52)`
          : activeRankTab === 'crowns' ? `👑${r.goldCount} · 🥈${r.silverCount}`
          : activeRankTab === 'maxcm' ? `${r.bossHiddenMaxCm || 0}cm`
          : `${(r.totalScore || 0).toLocaleString()} pts`;
        return `<div class="shop-row"><div><strong>#${i + 1} ${r.id}</strong> <small>Lv.${r.lv || 1}</small></div><strong>${val}</strong></div>`;
      }).join('');
    });
  }

  // --- 아이스박스 ---
  function renderIceboxModal(box) {
    const cap = curBox().cap;
    const totalVal = st.icebox.reduce((s, x) => s + x.gold, 0);
    const list = st.icebox.map((item, idx) => {
      const f = F().BY_ID[item.fishId];
      const cr = item.crown === 'gold' ? '👑' : item.crown === 'silver' ? '🥈' : '';
      const url = f ? window.ICE_ASSETS.getFishDataUrl(f) : '';
      return `<button type="button" class="shop-row icebox-pick" data-mact="icebox_pick" data-idx="${idx}">
        <div class="icebox-pick-main">${url ? `<img class="icebox-fish-ico px-img" src="${url}" alt="">` : ''}<strong>${I().nameOf(f?.name)} ${cr}</strong> <small>${item.cm}cm · ${item.gold}G</small></div>
      </button>`;
    }).join('') || `<p class="empty">${I().t('iceboxEmpty')}</p>`;

    box.innerHTML = modalHeader(`🐠 ${I().nameOf(curBox().name)} (${st.icebox.length}/${cap})`) + `
      ${st.icebox.length ? `<div class="sell-banner"><span>${I().t('totalSellLabel')} ${totalVal.toLocaleString()}G</span><button class="px-btn warn sm" data-mact="sell_all">${I().t('sellAll')}</button></div>` : ''}
      <div class="m-scroll">${list}</div>
      ${iceboxPickHtml()}
    `;
  }

  function iceboxPickHtml() {
    if (iceboxPick == null || !st.icebox[iceboxPick]) return '';
    const item = st.icebox[iceboxPick];
    const f = F().BY_ID[item.fishId];
    const url = f ? window.ICE_ASSETS.getFishDataUrl(f) : '';
    return `<div class="shop-detail-pop" data-mact="icebox_pick_close">
      <div class="shop-detail-card">
        ${url ? `<div class="shop-detail-ico"><img class="px-img" src="${url}" alt=""></div>` : ''}
        <strong>${I().nameOf(f?.name)}</strong>
        <p>${item.cm}cm · ${item.gold}G</p>
        <div class="m-actions icebox-four">
          <button class="px-btn primary sm" data-mact="icebox_to_tank" data-idx="${iceboxPick}">${I().t('tankPut')}</button>
          <button class="px-btn sm" data-mact="icebox_info" data-idx="${iceboxPick}">${I().t('tankInfo')}</button>
          <button class="px-btn warn sm" data-mact="sell_box" data-idx="${iceboxPick}">${I().t('sell')}</button>
          <button class="px-btn sm" data-mact="rel_box" data-idx="${iceboxPick}">${I().t('release')}</button>
        </div>
        <div class="m-actions"><button class="px-btn sm" data-mact="icebox_pick_close">${I().t('close')}</button></div>
      </div>
    </div>`;
  }

  // --- 포획 성공 창: 줄에 세로로 매달린 물고기 (소/중/대) + 줄·물고기 한 덩어리 흔들림 ---
  function catchHangSize(fish) {
    const sil = fish && fish.sil;
    if (sil === 'small' || sil === 'mid' || sil === 'large') return sil;
    const cm = (fish && fish.avgCm) || 30;
    if (cm < 25) return 'small';
    if (cm >= 100) return 'large';
    return 'mid';
  }
  function catchHangHtml(fish, fallbackUrl) {
    const key = (fish && (fish.spriteKey || fish.id)) || 'smelt';
    const size = catchHangSize(fish);
    const src = `assets/fish_hang/${key}.png?v=0.4.4`;
    return `<div class="catch-hang hang-${size}" data-size="${size}">
          <div class="catch-swing">
            <span class="catch-line" aria-hidden="true"></span>
            <img src="${src}" alt="" class="catch-hang-fish px-img" draggable="false" onerror="this.onerror=null;this.src='${fallbackUrl}'">
          </div>
        </div>`;
  }

  // --- 포획 결과 모달 ---
  function renderCatchModal(box) {
    if (!pendingCatch) { closeModal(); return; }
    const { fish, cm, crown, gold, exp, isNew, isRecord, gotToken } = pendingCatch;
    const url = window.ICE_ASSETS.getFishDataUrl(fish);
    const full = st.icebox.length >= curBox().cap;
    const isBoss = fish.type === 'boss' || !!fish.bossStage;
    let gradeHtml = '';
    if (isBoss) gradeHtml = `<span class="catch-grade boss">boss</span>`;
    else if (crown === 'gold') gradeHtml = `<span class="catch-grade gold">${I().t('gradeTrophy')}</span>`;
    else if (crown === 'silver') gradeHtml = `<span class="catch-grade silver">${I().t('gradeBig')}</span>`;
    else if (fish.type === 'hidden') gradeHtml = `<span class="catch-grade rare">[${I().t('badgeHidden').replace('✨ ', '')}]</span>`;
    const crownMark = (crown === 'gold' || crown === 'silver')
      ? `<span class="catch-crown ${crown}" aria-hidden="true"><i></i><i></i><i></i></span>` : '';
    const markWord = isNew ? 'New' : (isRecord ? 'record' : '');
    const markHtml = markWord
      ? `<div class="catch-mark ${isNew ? 'is-new' : 'is-record'}"><span class="catch-mark-word">${markWord}</span><span class="catch-mark-cm">${cm}cm</span></div>`
      : '';

    box.innerHTML = `
      <div class="catch-card ${crown} ${isBoss ? 'is-boss' : fish.type === 'hidden' ? 'is-hidden' : ''}">
        <h3>${I().t('caughtTitle')}</h3>
        <div class="catch-stage ${crown}">${crownMark}${catchHangHtml(fish, url)}${markHtml}</div>
        <div class="catch-name">${I().nameOf(fish.name)} ${gradeHtml}</div>
        ${gotToken ? `<div class="crown-banner gold">${I().t('bossTokenGot').replace('{name}', I().nameOf(fish.name))}</div>` : ''}
        <div class="catch-meta">📏 <strong>${cm} cm</strong> · 🪙 ${gold.toLocaleString()}G · ✨ +${exp} EXP</div>
        <p class="catch-desc">${I().nameOf(fish.desc)}</p>
        ${full ? `<div class="warn-txt">${I().t('boxFull')}</div>` : ''}
        <div class="m-actions">
          ${!full ? `<button class="px-btn primary" data-mact="catch_keep">🧊 ${I().t('keepFish')}</button>` : ''}
          <button class="px-btn warn" data-mact="catch_sell">🪙 ${I().t('sell')} (+${gold}G)</button>
          <button class="px-btn" data-mact="catch_release">🍀 ${I().t('release')}</button>
          <button class="px-btn" data-mact="catch_aqua">🐟 ${I().t('tankPut')}</button>
        </div>
      </div>
    `;
  }

  // --- 병원 리타이어 모달 ---
  function renderHospitalModal(box, extra) {
    box.innerHTML = modalHeader('🏥 ' + I().t('hospitalTitle')) + `
      <div class="hosp-body">
        <div class="scene-banner hosp-scene" aria-hidden="true"></div>
        <p>${I().t('hospitalDesc')}</p>
        <p class="warn-txt">${I().t('hospitalBill', { g: extra.bill || 0 })}</p>
        <button class="px-btn primary" data-mact="close">${I().t('confirm')}</button>
      </div>
    `;
  }

  // --- 대화 모달 (곰아저씨 / 기무라 / 2부 바다낚시 쿠키!) ---
  function renderDialogueModal(box, extra) {
    const npcUrl = extra.npcId ? window.ICE_ASSETS.getNpcUrl(extra.npcId) : null;
    box.innerHTML = `
      <div class="vn-stage" ${extra.actionsHtml ? '' : 'data-mact="close"'}>
        ${npcUrl ? `<img src="${npcUrl}" alt="" class="vn-portrait px-img">` : ''}
        <div class="vn-panel">
          <div class="vn-nameplate">${extra.speaker || 'NPC'}</div>
          <p class="vn-text">${extra.text || ''}</p>
          <div class="vn-foot">
            ${extra.actionsHtml || `<button type="button" class="px-btn sm primary" data-mact="close">${I().t('confirm')} ▶</button>`}
          </div>
        </div>
      </div>
    `;
  }

  // --- 설정 & 일시정지 ---
  function renderSettingsModal(box) {
    const bv = Math.round(A().getBgmVol() * 100);
    const sv = Math.round(A().getSfxVol() * 100);
    box.innerHTML = modalHeader('⚙ ' + I().t('settings')) + `
      <div class="set-body">
        <label>${I().t('bgmVol')} (<span id="bvLbl">${bv}%</span>)<input type="range" id="rngBgm" min="0" max="100" value="${bv}"></label>
        <label>${I().t('sfxVol')} (<span id="svLbl">${sv}%</span>)<input type="range" id="rngSfx" min="0" max="100" value="${sv}"></label>
        <div class="set-ver-row"><span>${I().t('versionLabel')}</span><span class="ver-badge">v0.61</span></div>
        <div class="set-credit"><small>${I().t('creditsTitle')}: ${I().t('creditReel')}</small></div>
        <div class="set-lang">
          <span>${I().t('language')}</span>
          <div class="lang-pills">
            <button class="px-btn sm ${I().getLang()==='ko'?'primary':''}" data-mact="set_lang" data-id="ko">한국어</button>
            <button class="px-btn sm ${I().getLang()==='en'?'primary':''}" data-mact="set_lang" data-id="en">EN</button>
            <button class="px-btn sm ${I().getLang()==='ja'?'primary':''}" data-mact="set_lang" data-id="ja">日本語</button>
          </div>
        </div>
        <div class="m-actions">
          <button class="px-btn" data-mact="go_hub">${I().t('backToHub')}</button>
          <button class="px-btn primary" data-mact="close">${I().t('confirm')}</button>
        </div>
      </div>
    `;
    document.getElementById('rngBgm').addEventListener('input', e => {
      A().setBgmVol(e.target.value / 100);
      document.getElementById('bvLbl').textContent = e.target.value + '%';
    });
    document.getElementById('rngSfx').addEventListener('input', e => {
      A().setSfxVol(e.target.value / 100);
      document.getElementById('svLbl').textContent = e.target.value + '%';
    });
  }


  function renderDevModal(box) {
    if (!isDevMode()) { renderPauseModal(box); return; }
    box.innerHTML = modalHeader('🛠 ' + I().t('devSettings')) + `
      <div class="m-actions col">
        <div class="shop-row"><div><strong>${I().t('devAllTokens')}</strong></div><span class="eq-tag">${I().t('devOn')}</span></div>
        <div class="shop-row"><div><strong>${I().t('devAllRegions')}</strong></div><span class="eq-tag">${I().t('devOn')}</span></div>
        <button class="px-btn warn" data-mact="dev_quest_reset">${I().t('devQuestReset')}</button>
        <button class="px-btn" data-mact="open_pause">${I().t('close')}</button>
      </div>
    `;
  }

  function renderPauseModal(box) {
    box.innerHTML = modalHeader('⏸ ' + I().t('pause')) + `
      <div class="m-actions col">
        <button class="px-btn primary" data-mact="close">${I().t('resume')}</button>
        <button class="px-btn" data-mact="open_settings">⚙ ${I().t('settings')}</button>
        ${isDevMode() ? `<button class="px-btn" data-mact="open_dev">🛠 ${I().t('devSettings')}</button>` : ''}
        <button class="px-btn" data-mact="go_title">${I().t('toTitle')}</button>
        <button class="px-btn" data-mact="go_hub">${I().t('backToHub')}</button>
      </div>
    `;
  }

  // ===== 모달 클릭 이벤트 디스패처 =====
  function onModalClick(e) {
    const btn = e.target.closest('[data-mact]');
    if (!btn) return;
    const act = btn.dataset.mact;
    const id = btn.dataset.id;
    const disc = 1 - skVal('sk_gold', 'disc', 0);

    if (act === 'close') { if (modalOpen === 'dex' && dexFrom === 'aqua') { dexDetailId = null; dexFrom = null; openModal('aqua'); return; } closeModal(); return; }
    if (act === 'go_hub') { location.href = '../../index.html?lang=' + I().getLang(); return; }
    if (act === 'go_title') { closeModal(); screen = 'title'; A().playBgm('title'); updateHud(); return; }
    if (act === 'open_settings') { openModal('settings'); return; }
    if (act === 'open_dev') { if (isDevMode()) openModal('dev'); return; }
    if (act === 'open_pause') { openModal('pause'); return; }
    if (act === 'dev_quest_reset') {
      if (!isDevMode()) return;
      st.claimedQuests = {};
      st.claimedChallenges = {};
      ST().save(st);
      showToast(I().t('devQuestResetDone'));
      renderDevModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'char_gear') { charGearPick = { kind: btn.dataset.kind, mode: 'detail' }; renderCharModal(document.getElementById('modalBody')); return; }
    if (act === 'char_gear_replace') { if (charGearPick) charGearPick.mode = 'replace'; renderCharModal(document.getElementById('modalBody')); return; }
    if (act === 'char_gear_close') {
      if (e.target.closest('.shop-detail-card') && btn.classList.contains('shop-detail-pop')) return;
      charGearPick = null;
      renderCharModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'char_gear_equip') {
      const kind = btn.dataset.kind;
      if (kind === 'tool' && st.ownedTools.includes(id)) { const t = G().TOOLS.find(x => x.id === id); st.toolId = id; if (t) st.toolDur = t.dur; }
      else if (kind === 'rod' && st.ownedRods.includes(id)) { st.rodId = id; }
      else if (kind === 'reel' && st.ownedReels.includes(id)) { st.reelId = id; }
      ST().save(st);
      charGearPick = null;
      renderCharModal(document.getElementById('modalBody'));
      updateHud();
      return;
    }

    if (act === 'set_lang') { I().setLang(id); openModal('settings'); updateHud(); return; }

    // 지도
    if (act === 'sel_spot') { selectedMapSpotId = id; renderMapModal(document.getElementById('modalBody')); return; }
    if (act === 'spot_info') {
      if (id) selectedMapSpotId = id;
      openModal('spot_info');
      return;
    }
    if (act === 'spot_info_back') { openModal('map'); return; }
    if (act === 'enter_spot') {
      const sp = S().find(x => x.id === id);
      if (sp) {
        // reqTent >= 3 지역: 너구리가 막고 입장 거부 (해당 텐트 업그레이드 전 입장 불가)
        if (!isDevMode() && sp.reqTent >= 3 && (st.tentTier || 1) < sp.reqTent) {
          openRaccoonTentDialogue(sp, true);
          return;
        }
        const moved = st.spotId !== sp.id;
        st.spotId = sp.id;
        resetHoleForSpot(sp);
        screen = 'above';
        // 지역 이동 시 첫 5분 체온 유지 버프 자동 적용 (체온 100% 회복은 텐트 휴식 전용 → 이동 꼼수 방지)
        if (moved) { st.tempBuffSec = B().SURVIVAL.TEMP_BUFF_SEC || 300; coldArrowUntil = 0; }
        ST().save(st);
        closeModal();
        showToast(`❄ ${I().nameOf(sp.name)}` + (moved && sp.order >= 3 ? ' · ' + I().t('moveBuffToast') : ''));
        // 3지역 첫 입장: 목수 너구리 체온·허기 튜토리얼 (1회)
        if (sp.id === 's3' && maybeS3SurvivalIntro(sp)) {
          // 튜토리얼 대화 표시
        } else if (sp.id === 's3' && !isDevMode() && (st.tentTier || 1) < 2) {
          // 3지역은 열려 있음: 도착 후 T2 미보유 시 와와 추위 호소 + 너구리 T2 업그레이드(2지역 보스 증표+골드) 제안
          openRaccoonTentDialogue(sp, false);
        }
      }
      return;
    }
    if (act === 'open_tent_shop') {
      activeShopTab = 'tent';
      openModal('shop');
      return;
    }
    if (act === 'upgrade_tent_vn') {
      const tier = Number(btn.dataset.tier);
      const targetSpotId = btn.dataset.spot;
      if (performTentUpgrade(tier)) {
        const sp = S().find(x => x.id === targetSpotId);
        if (sp && st.spotId !== sp.id) {
          st.spotId = sp.id;
          resetHoleForSpot(sp);
          screen = 'above';
          st.tempBuffSec = B().SURVIVAL.TEMP_BUFF_SEC || 300;
          ST().save(st);
        }
        if (sp && sp.id === 's3') maybeS3SurvivalIntro(sp);
        closeModal();
      }
      return;
    }

    // 상점 탭 & 거래
    if (act === 'shop_tab') { activeShopTab = id; shopDetail = null; shopQtyOpen = false; shopQty = 1; renderShopModal(document.getElementById('modalBody')); return; }
    if (act === 'shop_buy_sub') { activeShopBuySub = id; shopDetail = null; shopQtyOpen = false; shopQty = 1; renderShopModal(document.getElementById('modalBody')); return; }
    if (act === 'shop_slot') { shopDetail = { kind: btn.dataset.kind, id }; shopQtyOpen = false; shopQty = 1; renderShopModal(document.getElementById('modalBody')); return; }
    if (act === 'shop_qty_open') {
      shopDetail = { kind: btn.dataset.kind, id };
      shopQtyOpen = true;
      shopQty = 1;
      renderShopModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'shop_qty') {
      shopQty = Math.max(1, Math.min(99, shopQty + Number(btn.dataset.delta || 0)));
      renderShopModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'shop_qty_cancel') { shopQtyOpen = false; shopQty = 1; renderShopModal(document.getElementById('modalBody')); return; }
    if (act === 'shop_qty_buy') {
      const kind = btn.dataset.kind;
      const disc2 = 1 - skVal('sk_gold', 'disc', 0);
      const unit = shopUnitPrice(kind, id, disc2);
      const total = unit * shopQty;
      if (st.gold < total) { showToast(I().t('notEnoughGold')); return; }
      st.gold -= total;
      if (kind === 'bait') {
        const b = G().BAITS.find(x => x.id === id);
        st.baits[id] = (st.baits[id] || 0) + (b.pack || 1) * shopQty;
        st.baitId = id;
      } else if (kind === 'food') {
        st.foods[id] = (st.foods[id] || 0) + shopQty;
      }
      A().sfx('click');
      ST().save(st);
      shopDetail = null;
      shopQtyOpen = false;
      shopQty = 1;
      updateHud();
      renderShopModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'item_slot') { itemDetail = { kind: btn.dataset.kind, id }; renderItemsModal(document.getElementById('modalBody')); return; }
    if (act === 'item_detail_close') { itemDetail = null; renderItemsModal(document.getElementById('modalBody')); return; }
    if (act === 'shop_detail_close') {
      if (e.target.closest('.shop-detail-card') && btn.classList.contains('shop-detail-pop')) return;
      shopDetail = null; shopQtyOpen = false; shopQty = 1; renderShopModal(document.getElementById('modalBody')); return;
    }
    if (act === 'repair_tool') {
      const t = curTool();
      if (st.gold >= t.repairCost) { st.gold -= t.repairCost; st.toolDur = t.dur; A().sfx('click'); ST().save(st); renderShopModal(document.getElementById('modalBody')); }
      return;
    }
    if (act === 'buy_tool') {
      const t = G().TOOLS.find(x => x.id === id);
      if (!t) return;
      if (st.ownedTools.includes(t.id)) { st.toolId = t.id; ST().save(st); renderShopModal(document.getElementById('modalBody')); return; }
      if (st.gold < t.price) { showToast(I().t('notEnoughGold')); return; }
      st.gold -= t.price; st.ownedTools.push(t.id); equipPrompt = { kind: 'tool', id: t.id }; A().sfx('catch'); ST().save(st);
      shopDetail = null; shopQtyOpen = false; shopQty = 1;
      renderShopModal(document.getElementById('modalBody'));
      return;
    }
    const refreshCurModal = () => {
      const box = document.getElementById('modalBody');
      if (modalOpen === 'char') renderCharModal(box);
      else if (modalOpen === 'items') renderItemsModal(box);
      else if (modalOpen === 'shop') renderShopModal(box);
      else if (modalOpen === 'icebox') renderIceboxModal(box);
      else if (modalOpen === 'brazier') renderBrazierModal(box);
      updateHud();
    };
    if (act === 'equip_tool') {
      const t = G().TOOLS.find(x => x.id === id);
      if (t) { st.toolId = t.id; st.toolDur = t.dur; ST().save(st); refreshCurModal(); }
      return;
    }
    if (act === 'buy_rod') {
      const r = G().RODS.find(x => x.id === id);
      if (r && st.gold < r.price) { showToast(I().t('notEnoughGold')); return; }
      if (r && st.gold >= r.price && !gearLvLocked(r.reqLv)) { st.gold -= r.price; st.ownedRods.push(r.id); equipPrompt = { kind: 'rod', id: r.id }; if (!st.rodDur) st.rodDur = {}; st.rodDur[r.id] = rodMaxDur(r); A().sfx('catch'); ST().save(st); shopDetail = null; shopQtyOpen = false; shopQty = 1; refreshCurModal(); }
      return;
    }
    if (act === 'equip_bought') {
      const ep = equipPrompt;
      equipPrompt = null;
      if (ep) {
        if (ep.kind === 'rod' && st.ownedRods.includes(ep.id)) st.rodId = ep.id;
        else if (ep.kind === 'reel' && st.ownedReels.includes(ep.id)) st.reelId = ep.id;
        else if (ep.kind === 'tool' && st.ownedTools.includes(ep.id)) {
          const t = G().TOOLS.find(x => x.id === ep.id);
          st.toolId = ep.id;
          if (t) st.toolDur = t.dur;
        }
        A().sfx('click'); ST().save(st);
      }
      refreshCurModal();
      return;
    }
    if (act === 'equip_bought_cancel') { equipPrompt = null; refreshCurModal(); return; }
    if (act === 'equip_rod') { st.rodId = id; ST().save(st); refreshCurModal(); return; }
    if (act === 'buy_reel') {
      const l = G().REELS.find(x => x.id === id);
      if (l && st.gold < l.price) { showToast(I().t('notEnoughGold')); return; }
      if (l && st.gold >= l.price && !gearLvLocked(l.reqLv) && !st.ownedReels.includes(l.id)) { st.gold -= l.price; st.ownedReels.push(l.id); equipPrompt = { kind: 'reel', id: l.id }; A().sfx('catch'); ST().save(st); shopDetail = null; shopQtyOpen = false; shopQty = 1; refreshCurModal(); }
      return;
    }
    if (act === 'equip_reel') { if (st.ownedReels.includes(id)) st.reelId = id; ST().save(st); refreshCurModal(); return; }
    if (act === 'repair_rod') {
      const r = curRod();
      const cost = rodRepairCost(r);
      if (cost > 0 && st.gold >= cost) {
        st.gold -= cost;
        if (!st.rodDur) st.rodDur = {};
        st.rodDur[r.id] = rodMaxDur(r);
        A().sfx('catch'); ST().save(st); refreshCurModal();
      }
      return;
    }
    if (act === 'buy_tent') {
      const tier = Number(btn.dataset.tier);
      if (performTentUpgrade(tier)) refreshCurModal();
      return;
    }
    if (act === 'buy_bait') {
      const b = G().BAITS.find(x => x.id === id);
      const p = Math.round(b.price * disc);
      if (st.gold >= p) { st.gold -= p; st.baits[id] = (st.baits[id] || 0) + b.pack; st.baitId = id; A().sfx('click'); ST().save(st); shopDetail = null; shopQtyOpen = false; shopQty = 1; renderShopModal(document.getElementById('modalBody')); }
      return;
    }
    if (act === 'equip_bait') { st.baitId = id; ST().save(st); refreshCurModal(); return; }
    if (act === 'buy_food') {
      const f = G().FOODS.find(x => x.id === id);
      const p = Math.round(f.price * disc);
      if (st.gold >= p) { st.gold -= p; st.foods[id] = (st.foods[id] || 0) + 1; A().sfx('click'); ST().save(st); shopDetail = null; shopQtyOpen = false; shopQty = 1; renderShopModal(document.getElementById('modalBody')); }
      return;
    }
    if (act === 'use_food') {
      if (eatRiceball(id)) { refreshCurModal(); updateHud(); }
      return;
    }
    if (act === 'sell_all') {
      const sum = st.icebox.reduce((s, x) => s + x.gold, 0);
      st.gold += sum;
      st.icebox = [];
      A().sfx('catch');
      ST().save(st);
      if (modalOpen === 'shop') renderShopModal(document.getElementById('modalBody'));
      else renderIceboxModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'sell_box') {
      const idx = Number(btn.dataset.idx);
      const [item] = st.icebox.splice(idx, 1);
      if (item) st.gold += item.gold;
      A().sfx('click'); ST().save(st); refreshCurModal();
      return;
    }
    if (act === 'rel_box') {
      const idx = Number(btn.dataset.idx);
      const [item] = st.icebox.splice(idx, 1);
      if (item) {
        const f = F().BY_ID[item.fishId];
        const lpGain = calcReleaseLp(f, item.crown);
        st.lp = Math.min(100, st.lp + lpGain);
        st.stats.releases = (st.stats.releases || 0) + 1;
        if (st.lp >= 100) showToast(I().t('lpReadyToast'), 2600);
      }
      A().sfx('skill'); ST().save(st); refreshCurModal();
      return;
    }

    // 텐트 휴식: 일반(허기 -30%) / 낮까지·밤까지(허기 -50%) → 체온 100% + 5분 버프
    if (act === 'rest_normal') { doTentRest('normal'); return; }
    if (act === 'sleep_morning') { doTentRest('morning'); return; }
    if (act === 'sleep_night') { doTentRest('night'); return; }

    // 화로대 요리
    if (act === 'cook_pick') {
      const idx = Number(btn.dataset.idx);
      const rc = cookRecipe();
      if (!rc || !st.icebox[idx]) return;
      const at = cookSel.indexOf(idx);
      if (at >= 0) cookSel.splice(at, 1);
      else {
        if (cookSel.length >= rc.fish) cookSel.shift();
        cookSel.push(idx);
      }
      A().sfx('click');
      renderBrazierModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'cook_do') { doCook(); return; }
    if (act === 's3_intro_next') { advanceS3Intro(); return; }

    // 스킬 투자
    if (act === 'up_skill') { investSkill(id); return; }
    if (act === 'skill_branch') {
      skillBranchTab = Number(id) || 1;
      skillSelId = null;
      renderSkillsModal(document.getElementById('modalBody'));
      return;
    }

    // 도감 / 퀘스트 / 랭킹 탭
    if (act === 'dex_tab') { activeDexTab = id; dexDetailId = null; renderDexModal(document.getElementById('modalBody')); return; }
    if (act === 'dex_detail') { dexDetailId = id; renderDexModal(document.getElementById('modalBody')); return; }
    if (act === 'dex_back') { dexDetailId = null; if (dexFrom === 'box') { openModal('icebox'); return; } renderDexModal(document.getElementById('modalBody')); return; }
    if (act === 'icebox_pick') { iceboxPick = Number(btn.dataset.idx); renderIceboxModal(document.getElementById('modalBody')); return; }
    if (act === 'icebox_pick_close') {
      if (btn.classList.contains('shop-detail-pop') && e.target.closest('.shop-detail-card')) return;
      iceboxPick = null;
      renderIceboxModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'icebox_to_tank') {
      const idx = Number(btn.dataset.idx);
      if (!Array.isArray(st.aquarium)) st.aquarium = [];
      if (aquaIsFull()) { showToast(I().t('tankFull'), 2600); return; }
      const [item] = st.icebox.splice(idx, 1);
      if (item) {
        if (!Array.isArray(st.aquarium)) st.aquarium = [];
        st.aquarium.push(item);
      }
      iceboxPick = null;
      ST().save(st);
      renderIceboxModal(document.getElementById('modalBody'));
      updateHud();
      return;
    }
    if (act === 'icebox_info') {
      const item = st.icebox[Number(btn.dataset.idx)];
      if (!item) return;
      dexFrom = 'box';
      dexDetailId = item.fishId;
      openModal('dex');
      return;
    }
    if (act === 'aqua_list') { aquaListOpen = !aquaListOpen; aquaPick = null; renderAquaModal(document.getElementById('modalBody')); return; }
    if (act === 'aqua_dex') { dexFrom = 'aqua'; dexDetailId = null; openModal('dex'); return; }
    if (act === 'dex_to_aqua') { dexFrom = null; openModal('aqua'); return; }
    if (act === 'aqua_pick') { aquaPick = Number(btn.dataset.idx); renderAquaModal(document.getElementById('modalBody')); return; }
    if (act === 'aqua_pick_close') {
      if (btn.classList.contains('shop-detail-pop') && e.target.closest('.shop-detail-card')) return;
      aquaPick = null;
      renderAquaModal(document.getElementById('modalBody'));
      return;
    }
    if (act === 'aqua_remove') {
      const idx = Number(btn.dataset.idx);
      if (st.icebox.length >= curBox().cap) { showToast(I().t('boxFull')); return; }
      const [item] = st.aquarium.splice(idx, 1);
      if (item) st.icebox.push(item);
      aquaPick = null;
      ST().save(st);
      renderAquaModal(document.getElementById('modalBody'));
      updateHud();
      return;
    }
    if (act === 'aqua_sell') {
      const idx = Number(btn.dataset.idx);
      const [item] = st.aquarium.splice(idx, 1);
      if (item) st.gold += item.gold;
      aquaPick = null;
      A().sfx('click');
      ST().save(st);
      renderAquaModal(document.getElementById('modalBody'));
      updateHud();
      return;
    }

    if (act === 'q_tab') { activeQuestTab = id; renderQuestsModal(document.getElementById('modalBody')); return; }
    if (act === 'rank_tab') { activeRankTab = id; renderRankingModal(document.getElementById('modalBody')); return; }

    if (act === 'talk_q') {
      const q = Q().MAIN.find(x => x.id === id);
      if (q) {
        const txt = q.dialogueKey ? I().t(q.dialogueKey) : I().nameOf(q.dialogue);
        openModal('dialogue', { npcId: q.spot, speaker: I().nameOf(q.npc), text: txt });
      }
      return;
    }
    if (act === 'claim_q') {
      const q = Q().MAIN.find(x => x.id === id);
      if (q && !st.claimedQuests[id] && questProgress(q) >= q.goal.target) {
        st.claimedQuests[id] = true;
        st.gold += q.rewardGold;
        gainExp(q.rewardExp);
        A().sfx('gold_crown');
        ST().save(st);
        renderQuestsModal(document.getElementById('modalBody'));
      }
      return;
    }
    if (act === 'claim_ch') {
      const c = Q().CHALLENGES.find(x => x.id === id);
      if (c && !st.claimedChallenges[id] && questProgress(c) >= c.goal.target) {
        st.claimedChallenges[id] = true;
        st.gold += c.rewardGold;
        gainExp(c.rewardExp);
        A().sfx('gold_crown');
        ST().save(st);
        renderQuestsModal(document.getElementById('modalBody'));
      }
      return;
    }

    // 포획 후 선택
    if (act === 'catch_keep' || act === 'catch_sell' || act === 'catch_release' || act === 'catch_aqua') {
      if (!pendingCatch) { closeModal(); return; }
      if (act === 'catch_aqua') {
        if (!Array.isArray(st.aquarium)) st.aquarium = [];
        if (aquaIsFull()) { showToast(I().t('tankFull'), 2600); return; }
        const pca = pendingCatch;
        pendingCatch = null;
        st.aquarium.push({ fishId: pca.fish.id, cm: pca.cm, crown: pca.crown, gold: pca.gold });
        ST().save(st);
        closeModal();
        enterCatchStandby();
        showToast(I().t('tankPutDone'), 2000);
        updateHud();
        if ((pca.fish.id === 'greenland_shark' || pca.fish.id === 'h_colossal_squid') && !st.stats.seenFinaleCookie) {
          st.stats.seenFinaleCookie = true;
          ST().save(st);
          openModal('dialogue', { npcId: 'kimura', speaker: I().t('kimuraEndingTitle'), text: I().t('kimuraCookie') });
        }
        return;
      }
      const pc = pendingCatch;
      pendingCatch = null;
      if (act === 'catch_keep' && st.icebox.length < curBox().cap) {
        st.icebox.push({ fishId: pc.fish.id, cm: pc.cm, crown: pc.crown, gold: pc.gold });
      } else if (act === 'catch_release') {
        const lpGain = calcReleaseLp(pc.fish, pc.crown);
        st.lp = Math.min(100, st.lp + lpGain);
        st.stats.releases = (st.stats.releases || 0) + 1;
        if (st.lp >= 100) showToast(I().t('lpReadyToast'), 2600);
      } else {
        st.gold += pc.gold;
      }
      ST().save(st);
      closeModal();
      enterCatchStandby();
      // 최종 보스(고대 그린란드 빙하상어) 또는 진 희귀(심연의 대왕오징어) 첫 포획 시 기무라 2부 바다낚시 쿠키 엔딩!
      if ((pc.fish.id === 'greenland_shark' || pc.fish.id === 'h_colossal_squid') && !st.stats.seenFinaleCookie) {
        st.stats.seenFinaleCookie = true;
        ST().save(st);
        openModal('dialogue', { npcId: 'kimura', speaker: I().t('kimuraEndingTitle'), text: I().t('kimuraCookie') });
      }
      return;
    }
  }

  // ===== 새 게임 / 이어하기 =====
  function startNewGame() {
    A().ensure();
    st = defaultState();
    applyDevBoost();
    screen = 'above';
    ST().save(st, true);
    A().playBgm('calm');
    updateHud();
    // 곰아저씨 오프닝 퀘스트 대사
    const q1 = Q().MAIN[0];
    st.stats.seenBearIntro = true;
    openModal('dialogue', { npcId: 'bear', speaker: '🐻 ' + I().nameOf(q1.npc), text: I().nameOf(q1.dialogue) });
  }

  function continueGame() {
    A().ensure();
    const saved = ST().load();
    st = migrateState(saved ? { ...defaultState(), ...saved, gearV2: !!saved.gearV2 } : defaultState());
    applyDevBoost();
    if (isDevMode()) ST().save(st, true);
    if (!st.holeOpen && (typeof st.holeRemMm !== 'number' || st.holeRemMm <= 0)) st.holeRemMm = curSpot().mm;
    screen = 'above';
    checkDeadlockRelief();
    A().playBgm('calm');
    updateHud();
  }

  // ===== 초기화 & 이벤트 바인딩 =====
  function init() {
    const cvs = document.getElementById('gameCanvas');
    R().init(cvs);

    // HIT ! 상태에서는 설정·일시정지·하단 메뉴·단축창·모달을 제외한 게임 화면 어디를 눌러도 1회 후킹
    const cabinetEl = document.getElementById('cabinet');
    if (cabinetEl) {
      cabinetEl.addEventListener('pointerdown', (e) => {
        if (screen !== 'underwater' || fight || modalOpen || hbEditing) return;
        if (!(uw.biting && uw.biteFish && uw.linePhase === 'waiting')) return;
        const t = e.target;
        if (t && t.closest && t.closest('#btnSettings, #btnPause, #btnStopFish, .bottom-dock, .nav-grid, .hotbar-wrap, #hbEditPop, #hbEditDim, #hotbarPicker, .modal, .modal-overlay, #titleOverlay')) {
          return;
        }
        e.preventDefault();
        e.stopPropagation();
        handleHookTap();
      }, true);
    }

    // 캔버스 클릭 (텐트 / 기무라 / 얼음깨기 / 챔질)
    cvs.addEventListener('pointerdown', (e) => {
      if (screen === 'title' || modalOpen) return;
      A().ensure();
      const rect = cvs.getBoundingClientRect();
      const lx = ((e.clientX - rect.left) / rect.width) * R().W;
      const ly = ((e.clientY - rect.top) / rect.height) * R().H - ((R().topPad) || 0);
      if (screen === 'above') {
        const br = R().WARMTH_RECT;
        if (br && lx >= br.x && lx <= br.x + br.w && ly >= br.y && ly <= br.y + br.h) {
          openModal('brazier');
          return;
        }
        const t = R().tentRectFor ? R().tentRectFor(curSpot()) : R().TENT_RECT;
        if (lx >= t.x && lx <= t.x + t.w && ly >= t.y && ly <= t.y + t.h) {
          openModal('tent');
          return;
        }
        const sp = curSpot();
        const k = R().KIMURA_RECT;
        if (sp.hasKimura && lx >= k.x && lx <= k.x + k.w && ly >= k.y && ly <= k.y + k.h) {
          openModal('dialogue', {
            npcId: 'kimura',
            speaker: '🕶 ' + I().nameOf({ ko: '기무라', en: 'Kimura', ja: '木村' }),
            text: I().t(sp.id === 's12' ? 'kimuraGreet12' : 'kimuraGreet11')
          });
          return;
        }
        const hut = R().HUT_RECT;
        if (sp.id === 's1' && bearInHut() && hut && lx >= hut.x && lx <= hut.x + hut.w && ly >= hut.y && ly <= hut.y + hut.h) {
          openBearDialogue();
          return;
        }
        const nRect = R().npcRectFor ? R().npcRectFor(sp) : R().NPC_RECT;
        const bearHere = !(sp.id === 's1' && bearInHut());
        if (!sp.hasKimura && bearHere && nRect && lx >= nRect.x - 10 && lx <= nRect.x + nRect.w + 10 && ly >= nRect.y - 10 && ly <= nRect.y + nRect.h + 10) {
          if (sp.id === 's3' && !isDevMode() && (st.tentTier || 1) < 2) {
            openRaccoonTentDialogue(sp, false);
            return;
          }
          const q = Q().MAIN.find(item => item.spot === sp.id);
          if (q) {
            const txt = q.dialogueKey ? I().t(q.dialogueKey) : I().nameOf(q.dialogue);
            openModal('dialogue', {
              npcId: sp.id,
              speaker: I().nameOf(q.npc),
              text: txt
            });
            return;
          }
        }
        const h = R().holeRectFor ? R().holeRectFor(curSpot()) : R().HOLE_RECT;
        if (lx >= h.x - 16 && lx <= h.x + h.w + 16 && ly >= h.y - 24 && ly <= h.y + h.h + 18) {
          if (st.holeOpen) {
            if (boxIsFull()) { showToast(I().t('boxFullBlock'), 2800); return; }
            const lock = fishingLockReason();
            if (lock) { showToast(I().t(lock === 'temp' ? 'coldLockIce' : 'hungryLockIce'), 2800); return; }
            enterUnderwater();
          } else {
            startIceBreak();
          }
          return;
        }
      } else if (screen === 'ice_break') {
        handleIceBreakTap();
      } else if (screen === 'underwater' && !fight) {
        if (uw.linePhase === 'standby') { handleStandbyTap(); return; }
        handleHookTap();
      }
    });

    // 타이틀 버튼
    document.getElementById('btnContinue').addEventListener('click', continueGame);
    document.getElementById('btnNewGame').addEventListener('click', () => {
      if (ST().load() && !confirm(I().t('resetConfirm'))) return;
      startNewGame();
    });
    document.getElementById('btnTitleSettings').addEventListener('click', () => openModal('settings'));
    document.getElementById('btnTitleHub').addEventListener('click', () => { location.href = '../../index.html?lang=' + I().getLang(); });
    document.querySelectorAll('#titleLang button').forEach(b => {
      b.addEventListener('click', () => { I().setLang(b.dataset.lang); updateDevBadge(); updateHud(); });
    });

    // 상단 메뉴 버튼
    document.getElementById('btnPause').addEventListener('click', () => openModal('pause'));
    document.getElementById('btnSettings').addEventListener('click', () => openModal('settings'));
    const btnStopFish = document.getElementById('btnStopFish');
    if (btnStopFish) {
      btnStopFish.addEventListener('click', () => {
        if (screen !== 'underwater' && screen !== 'ice_break') return;
        fight = null;
        stopReelLoops();
        dropHeld = false; raiseHeld = false;
        screen = 'above';
        A().playBgm('calm');
        updateHud();
      });
    }

    // 하단 2줄 4칸 도크 버튼
    document.getElementById('btnNavChar').addEventListener('click', () => openModal('char'));
    document.getElementById('btnNavSkills').addEventListener('click', () => openModal('skills'));
    document.getElementById('btnNavShop').addEventListener('click', () => openModal('shop'));
    document.getElementById('btnNavMap').addEventListener('click', () => { selectedMapSpotId = st.spotId; openModal('map'); });
    document.getElementById('btnNavQuests').addEventListener('click', () => openModal('quests'));
    document.getElementById('btnNavBox').addEventListener('click', () => openModal('icebox'));
    document.getElementById('btnNavDex').addEventListener('click', () => { aquaPick = null; aquaListOpen = false; openModal('aqua'); });

    // 스테이지 위 HOOKING ! 및 좌우 화살표 반격 버튼
    document.getElementById('btnStageHook').addEventListener('click', handleHookTap);
    document.getElementById('btnCounterLeft').addEventListener('click', () => handleCounter('left'));
    document.getElementById('btnCounterRight').addEventListener('click', () => handleCounter('right'));

    // 릴 옆 세로 버튼: 왼쪽 꾹 = 올리기, 오른쪽 꾹 = 내리기 / 후킹 뒤 당기기 버튼 꾹 = 당기기
    const reelSideButtons = [document.getElementById('btnReelRaise'), document.getElementById('btnReelDrop'), document.getElementById('btnReelPull')].filter(Boolean);
    let reelSidePtr = null;
    const reelSideUp = (e) => {
      if (reelSidePtr === null || (e && e.pointerId !== reelSidePtr)) return;
      reelSidePtr = null;
      reelSideRelease();
    };
    reelSideButtons.forEach(reelSide => {
      reelSide.addEventListener('pointerdown', (e) => {
        if (reelSide.disabled || hbEditing) return;
        e.preventDefault();
        try { reelSide.setPointerCapture(e.pointerId); } catch {}
        reelSidePtr = e.pointerId;
        reelSidePress(reelSide.id === 'btnReelPull' ? 'pull' : reelSide.dataset.reel);
      });
      reelSide.addEventListener('lostpointercapture', reelSideUp);
      reelSide.addEventListener('contextmenu', (e) => e.preventDefault());
    });
    window.addEventListener('pointerup', reelSideUp);
    window.addEventListener('pointercancel', reelSideUp);
    window.addEventListener('blur', () => { reelSidePtr = null; reelSideRelease(); });

    // 단축창 편집 아이콘 / 팝업 / 배경
    const hbEditBtn = document.getElementById('btnHotbarEdit');
    if (hbEditBtn && typeof setHotbarEdit === 'function') hbEditBtn.addEventListener('click', () => {
      A().sfx('click');
      setHotbarEdit(!hbEditing);
    });
    const hbEditDim = document.getElementById('hbEditDim');
    if (hbEditDim && typeof setHotbarEdit === 'function') hbEditDim.addEventListener('click', () => setHotbarEdit(false));
    const hbEditPop = document.getElementById('hbEditPop');
    if (hbEditPop && typeof setHotbarEdit === 'function') hbEditPop.addEventListener('click', (e) => {
      const b = e.target.closest('[data-hbedit]');
      if (!b || hbEditIdx < 0) return;
      const k = b.dataset.hbedit;
      if (k === 'delete') { clearHotbarSlot(hbEditIdx); return; }
      setHotbarEdit(false);
      openModal(k === 'skills' ? 'skills' : 'items');
    });

    // 단축바 등록 선택 오버레이
    { const c = document.getElementById('btnHotbarPickCancel'); if (c) c.addEventListener('click', () => { const ov = document.getElementById('hotbarPickOverlay'); if (ov) ov.hidden = true; }); }
    (document.getElementById('hotbarPickSlots') && typeof bindHotbarSlot === 'function' ? document.getElementById('hotbarPickSlots') : { addEventListener() {} }).addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act="hb_pick"]');
      if (btn) bindHotbarSlot(Number(btn.dataset.idx));
    });

    // 줄 내리기 / 줄 올리기 꾹 누르기 (포인터 위임 — 액션 바가 다시 그려져도 유지)
    const abar = document.getElementById('actionBar');
    let dropPointerId = null;
    let raisePointerId = null;
    const holdKind = (e) => {
      const btn = e.target.closest && e.target.closest('[data-hold]');
      return btn && !btn.disabled ? btn.dataset.hold : null;
    };
    abar.addEventListener('pointerdown', (e) => {
      const kind = holdKind(e);
      if (!kind) return;
      e.preventDefault();
      A().ensure();
      try { e.target.closest('[data-hold]').setPointerCapture(e.pointerId); } catch {}
      if (kind === 'drop') { dropPointerId = e.pointerId; dropHeld = true; beginDrop(); }
      else if (kind === 'raise') { raisePointerId = e.pointerId; raiseHeld = true; beginRaise(); }
    });
    const releasePointer = (e) => {
      if (dropPointerId !== null && e.pointerId === dropPointerId) { dropPointerId = null; endDrop(); }
      if (raisePointerId !== null && e.pointerId === raisePointerId) { raisePointerId = null; endRaise(); }
    };
    window.addEventListener('pointerup', releasePointer);
    window.addEventListener('pointercancel', releasePointer);
    abar.addEventListener('pointerleave', (e) => {
      // 캡처가 안 된 경우에만 leave로 해제 (캡처 중엔 버튼 밖으로 나가도 유지)
      const btn = e.target.closest && e.target.closest('[data-hold]');
      if (!btn) return;
      let captured = false;
      try { captured = btn.hasPointerCapture(e.pointerId); } catch {}
      if (!captured) releasePointer(e);
    });
    abar.addEventListener('contextmenu', (e) => { if (e.target.closest && e.target.closest('.hold-btn, #btnReelHold')) e.preventDefault(); });
    window.addEventListener('blur', () => {
      if (dropHeld) endDrop();
      if (raiseHeld) endRaise();
      stopReelWind();
    });

    // 액션 바 이벤트
    const holeCue = document.getElementById('holeTouchCue');
    if (holeCue) holeCue.addEventListener('click', (e) => {
      e.stopPropagation();
      A().ensure();
      if (screen !== 'above' || !st || !st.holeOpen || modalOpen) return;
      if (boxIsFull()) { showToast(I().t('boxFullBlock'), 2800); return; }
      const lock = fishingLockReason();
      if (lock) { showToast(I().t(lock === 'temp' ? 'coldLockIce' : 'hungryLockIce'), 2800); return; }
      enterUnderwater();
    });

    const breakIce = document.getElementById('btnBreakIce');
    if (breakIce) breakIce.addEventListener('click', (e) => {
      e.stopPropagation();
      if (screen !== 'above' || !st || st.holeOpen) return;
      strikeIceAbove();
    });

    fitStageCanvas();
    window.addEventListener('resize', () => { fitStageCanvas(); syncStartIceBtn(); });
    window.addEventListener('orientationchange', () => { setTimeout(() => { fitStageCanvas(); syncStartIceBtn(); }, 60); });
    if (window.visualViewport) window.visualViewport.addEventListener('resize', () => { fitStageCanvas(); syncStartIceBtn(); });
    if (typeof ResizeObserver === 'function') {
      const stageEl = document.querySelector('.stage-wrap');
      if (stageEl) new ResizeObserver(() => { fitStageCanvas(); syncStartIceBtn(); }).observe(stageEl);
    }

    document.getElementById('actionBar').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-act]');
      if (!btn) return;
      const act = btn.dataset.act;
      if (act === 'break_ice') {
        strikeIceAbove();
      } else if (act === 'start_fish') {
        if (boxIsFull()) { showToast(I().t('boxFullBlock'), 2800); return; }
        const lock = fishingLockReason();
        if (st.holeOpen && lock) { showToast(I().t(lock === 'temp' ? 'coldLockIce' : 'hungryLockIce'), 2800); return; }
        if (st.holeOpen) enterUnderwater(); else strikeIceAbove();
      } else if (act === 'stop_fish') {
        fight = null;
        stopReelLoops();
        dropHeld = false; raiseHeld = false;
        screen = 'above';
        A().playBgm('calm');
        updateHud();
      } else if (act === 'ice_tap') handleIceBreakTap();
      else if (act === 'hook_tap') handleHookTap();
      else if (act === 'counter_l') handleCounter('left');
      else if (act === 'counter_r') handleCounter('right');
      else if (act === 'skill') useActiveSkill(btn.dataset.id);
      else if (act === 'eat_rice') { eatRiceball(); updateHud(); }
      else if (act === 'food_swap') { swapSnack(); }
      else if (act === 'bait_change') cycleBait();
      else if (act === 'quick_eat') {
        const fid = Object.keys(st.foods).find(k => st.foods[k] > 0);
        if (!fid) { showToast(I().t('noFoodInBag')); return; }
        const f = G().FOODS.find(x => x.id === fid);
        st.foods[fid]--;
        const mx = maxStats();
        st.fullness = Math.min(mx.full, st.fullness + f.full);
        A().sfx('click'); ST().save(st); updateHud();
        showToast(`🍙 ${I().nameOf(f.name)} (포만+${f.full})`);
      }
    });

    // 모달 이벤트
    document.getElementById('modalBody').addEventListener('click', onModalClick);
    document.getElementById('modalOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'modalOverlay' && modalOpen !== 'catch' && modalOpen !== 'hospital') { if (modalOpen === 'dex' && dexFrom === 'aqua') { dexDetailId = null; dexFrom = null; openModal('aqua'); } else closeModal(); }
    });

    // 키보드 조작 (스페이스: 얼음깨기/챔질/릴, 화살표/AD: 좌우 반격, ESC: 모달닫기/일시정지)
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (modalOpen && modalOpen !== 'catch' && modalOpen !== 'hospital') { if (modalOpen === 'dex' && dexFrom === 'aqua') { dexDetailId = null; dexFrom = null; openModal('aqua'); } else closeModal(); }
        else if (!modalOpen && screen !== 'title') openModal('pause');
        return;
      }
      if (modalOpen || screen === 'title') return;
      if (e.code === 'Space' || e.code === 'ArrowDown') {
        e.preventDefault();
        if (e.repeat) return;
        if (e.code === 'Space' && screen === 'ice_break') handleIceBreakTap();
        else if (screen === 'underwater' && !fight) {
          if (uw.linePhase === 'standby' && e.code === 'Space') handleStandbyTap();
          else if (uw.biting && uw.linePhase === 'waiting' && e.code === 'Space') handleHookTap();
          else { dropHeld = true; beginDrop(); }
        }
        else if (fight) startReelWind();
      } else if (fight && (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A')) {
        handleCounter('left');
      } else if (fight && (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D')) {
        handleCounter('right');
      } else if (screen === 'underwater' && !fight && e.code === 'ArrowUp') {
        e.preventDefault();
        if (!e.repeat) { raiseHeld = true; beginRaise(); }
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'ArrowDown') {
        if (fight) stopReelWind();
        if (dropHeld) endDrop();
      }
      if (e.code === 'ArrowUp' && raiseHeld) endRaise();
    });

    setupBackGuard();
    document.documentElement.lang = I().getLang();
    updateDevBadge();
    updateHud();
    requestAnimationFrame(loop);
  }

  return {
    init,
    getState: () => st,
    isDevMode,
    // 검증용 디버그 뷰
    debug: () => ({ screen, modalOpen, uw, fight, dropHeld, raiseHeld, depthM: uw ? hookDepthM() : 0, loop: A().getLoop ? A().getLoop() : null }),
    debugForcePull: (dir) => { if (fight) { fight.state = dir === 'left' ? 'dart_l' : 'dart_r'; fight.pullElapsed = 0; fight.stateTimer = 999; updateActionBar(); } },
    debugForceBite: () => {
      if (screen === 'underwater' && !fight) {
        uw.linePhase = 'waiting';
        if (uw.hookY < 260) uw.hookY = 330;
        const sh = uw.silhouettes[0];
        if (sh) {
          sh.dir = 1;
          sh.aiState = 'chomp';
          sh.x = 160;
          sh.y = uw.hookY + 10;
          uw.activeBiter = sh;
        }
        uw.biting = true;
        uw.biteFish = (sh && sh.fish) || F().LIST[0];
        uw.biteTimer = 6;
        uw.hookPullX = -8;
        uw.hookPullY = 12;
        uw.ripples = [{ x: 180, y: uw.hookY, r: 10, life: 0.6, maxLife: 0.6, big: true }];
        R().spawnParticles(180, uw.hookY, '#e0f2fe', 16, 90);
        updateActionBar();
      }
    },
    debugStartFight: () => { const f = (uw.silhouettes[0] && uw.silhouettes[0].fish) || F().LIST[0]; uw.linePhase = 'waiting'; startFight(f); },
    _debug: () => ({ get screen() { return screen; }, get st() { return st; }, get uw() { return uw; }, get fight() { return fight; }, get haul() { return haul; }, enterUnderwater, startFight, finishCatch, handleCounter, openModal, closeModal, updateHud })
  };
})();

window.addEventListener('DOMContentLoaded', () => window.ICE_ENGINE.init());
