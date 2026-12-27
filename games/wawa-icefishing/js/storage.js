/* ==========================================================================
   《와와의 얼음낚시》 자동저장 · 클라우드 동기화(wawa-ranking) · 4탭 랭킹 모듈
   - 모든 주요 행동 후 localStorage 저장 + WawaAccount 클라우드 동기화
   - 허브 메인 랭킹용 종합 낚시 점수 계산 + 인게임 4탭 상세 랭킹 제공
   ========================================================================== */
window.ICE_STORAGE = (function () {
  const SAVE_KEY = 'wawa_icefishing_save_v1';
  // GM DEV 모드 전용 저장 키 — DEV 중 부풀린 값(9999999 등)이 실제 진행 세이브를 덮어쓰지 않게 분리
  const DEV_SAVE_KEY = 'wawa_icefishing_save_dev_v1';

  function isDevMode() {
    try {
      return !!(window.WawaAccount && typeof window.WawaAccount.isDevMode === 'function' && window.WawaAccount.isDevMode());
    } catch {
      return false;
    }
  }
  // 이 페이지가 DEV로 열렸으면, 도중에 DEV가 꺼져도 실제 세이브에는 쓰지 않는다
  const openedInDev = isDevMode();
  function useDevSlot() { return openedInDev || isDevMode(); }
  const RANK_KEY = 'wawa_icefishing_local_ranks_v1';
  const CLOUD_URL = (typeof window.WAWA_CLOUD_API_URL === 'string')
    ? window.WAWA_CLOUD_API_URL
    : 'https://wawa-ranking.apps.grok.bot';

  let saveToastEl = null;
  let toastTimer = null;

  function showSaveBadge() {
    if (!saveToastEl) saveToastEl = document.getElementById('autoSaveBadge');
    if (!saveToastEl) return;
    saveToastEl.textContent = window.ICE_I18N.t('autoSaved');
    saveToastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => saveToastEl.classList.remove('show'), 1400);
  }

  function computeMetrics(state) {
    const B = window.ICE_BALANCE.RANKING;
    const dex = state.dex || {};
    const speciesIds = Object.keys(dex);
    const speciesCount = speciesIds.length;
    const dexPct = Math.round((speciesCount / window.ICE_FISH_DB.LIST.length) * 1000) / 10;
    let silverCount = 0;
    let goldCount = 0;
    let bossHiddenMaxCm = 0;

    for (const id of speciesIds) {
      const rec = dex[id];
      if (!rec) continue;
      if (rec.silver) silverCount++;
      if (rec.gold) goldCount++;
      const f = window.ICE_FISH_DB.BY_ID[id];
      if (f && (f.type === 'boss' || f.type === 'hidden')) {
        if ((rec.maxCm || 0) > bossHiddenMaxCm) bossHiddenMaxCm = rec.maxCm;
      }
    }
    const totalScore = Math.min(
      B.MAX_CLOUD_SCORE,
      speciesCount * B.SPECIES_PTS +
      silverCount * B.SILVER_PTS +
      goldCount * B.GOLD_PTS +
      (state.lv || 1) * B.LEVEL_PTS +
      Math.round(bossHiddenMaxCm * B.BOSS_CM_MULT)
    );
    return { totalScore, speciesCount, dexPct, silverCount, goldCount, bossHiddenMaxCm };
  }

  function save(state, silent = false) {
    try {
      const metrics = computeMetrics(state);
      const payload = {
        ...state,
        metrics,
        savedAt: Date.now()
      };
      if (useDevSlot()) {
        // DEV 저장은 별도 키에만. 실제 세이브·로컬 랭킹·클라우드 동기화는 건드리지 않는다
        localStorage.setItem(DEV_SAVE_KEY, JSON.stringify(payload));
        if (!silent) showSaveBadge();
        return true;
      }
      localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
      updateLocalRankings(state, metrics);
      if (!silent) showSaveBadge();
      // WawaAccount가 로드되어 있으면 자동 저장 훅이 storage/hook으로 클라우드 동기화
      if (window.WawaAccount && typeof window.WawaAccount.saveNow === 'function') {
        try { window.WawaAccount.saveNow(); } catch {}
      }
      return true;
    } catch {
      return false;
    }
  }

  function load() {
    try {
      if (useDevSlot()) {
        // DEV 전용 저장이 있으면 그걸, 없으면 실제 세이브를 읽기만 해서 이어서 테스트
        const devRaw = localStorage.getItem(DEV_SAVE_KEY);
        if (devRaw) return JSON.parse(devRaw);
      }
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }

  function clear() {
    try { localStorage.removeItem(useDevSlot() ? DEV_SAVE_KEY : SAVE_KEY); } catch {}
  }

  function currentUserId() {
    try {
      if (window.WawaAccount && typeof window.WawaAccount.getUser === 'function') {
        const u = window.WawaAccount.getUser();
        if (u && (u.id || u.username || u.name)) return u.id || u.username || u.name;
      }
      const sess = localStorage.getItem('wawa_account_session_v1');
      if (sess) return sess;
    } catch {}
    return 'Wawa';
  }

  function updateLocalRankings(state, metrics) {
    try {
      const raw = localStorage.getItem(RANK_KEY);
      const list = raw ? JSON.parse(raw) : [];
      const uid = currentUserId();
      const idx = list.findIndex(r => r.id === uid);
      const row = {
        id: uid,
        totalScore: metrics.totalScore,
        dexPct: metrics.dexPct,
        speciesCount: metrics.speciesCount,
        crowns: metrics.silverCount + metrics.goldCount,
        silverCount: metrics.silverCount,
        goldCount: metrics.goldCount,
        bossHiddenMaxCm: metrics.bossHiddenMaxCm,
        lv: state.lv || 1,
        updatedAt: Date.now()
      };
      if (idx >= 0) list[idx] = row; else list.push(row);
      localStorage.setItem(RANK_KEY, JSON.stringify(list));
    } catch {}
  }

  async function fetchRankings(tab = 'total') {
    let rows = [];
    try {
      const raw = localStorage.getItem(RANK_KEY);
      if (raw) rows = JSON.parse(raw);
    } catch {}

    // 클라우드 서버 조회 시도 (실패/CORS 시 로컬 기록으로 자연 폴백)
    if (CLOUD_URL) {
      try {
        const ctrl = new AbortController();
        const tm = setTimeout(() => ctrl.abort(), 2200);
        const res = await fetch(CLOUD_URL + '/api/ranking?game=wawa-icefishing', { signal: ctrl.signal });
        clearTimeout(tm);
        if (res.ok) {
          const ct = res.headers.get('content-type') || '';
          if (ct.includes('application/json')) {
            const data = await res.json();
            if (Array.isArray(data.rows) && data.rows.length > 0) {
              // 병합
              const map = new Map(rows.map(r => [r.id, r]));
              for (const r of data.rows) {
                const prev = map.get(r.id);
                if (!prev || (r.totalScore || r.score || 0) >= (prev.totalScore || 0)) {
                  map.set(r.id, {
                    id: r.id || r.username || 'Player',
                    totalScore: r.totalScore || r.score || 0,
                    dexPct: r.dexPct || 0,
                    speciesCount: r.speciesCount || 0,
                    crowns: r.crowns || 0,
                    silverCount: r.silverCount || 0,
                    goldCount: r.goldCount || 0,
                    bossHiddenMaxCm: r.bossHiddenMaxCm || 0,
                    lv: r.lv || 1
                  });
                }
              }
              rows = [...map.values()];
            }
          }
        }
      } catch {}
    }

    const sortKey = tab === 'dex' ? 'dexPct'
      : tab === 'crowns' ? 'crowns'
      : tab === 'maxcm' ? 'bossHiddenMaxCm'
      : 'totalScore';

    rows.sort((a, b) => (b[sortKey] || 0) - (a[sortKey] || 0));
    return rows.slice(0, 30);
  }

  return { SAVE_KEY, DEV_SAVE_KEY, isDevMode, save, load, clear, computeMetrics, fetchRankings, currentUserId };
})();
